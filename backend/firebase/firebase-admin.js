const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const { LocalJsonFirestore, DEFAULT_DB_PATH } = require('./local-json-db');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });
dotenv.config();

// Banco local em JSON (usado como fallback automático se o Firebase falhar ou se USE_LOCAL_DB=true)
const localDb = new LocalJsonFirestore(DEFAULT_DB_PATH);
const FORCE_LOCAL_DB = String(process.env.USE_LOCAL_DB || '').toLowerCase() === 'true';

// Estado do circuit-breaker para fallback automático sem travar cada requisição
let firebaseInitialized = false;
let fallbackUntil = 0; // timestamp ms até quando manter o modo local antes de tentar Firebase de novo
let fallbackReason = '';
const FALLBACK_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutos após falha de cota/rede
const FIREBASE_TIMEOUT_MS = parseInt(process.env.FIREBASE_TIMEOUT_MS, 10) || 6000; // 6s máximo antes de acionar fallback local

function withFirebaseTimeout(promise) {
    let timer;
    return Promise.race([
        promise.finally(() => clearTimeout(timer)),
        new Promise((_, reject) => {
            timer = setTimeout(() => {
                const err = new Error(`Tempo limite excedido ao conectar ao Firestore (${FIREBASE_TIMEOUT_MS}ms)`);
                err.code = 4; // DEADLINE_EXCEEDED
                reject(err);
            }, FIREBASE_TIMEOUT_MS);
        })
    ]);
}

// Inicializar Firebase Admin (somente se não estiver forçando modo 100% local)
if (FORCE_LOCAL_DB) {
    console.log('💾 Modo banco local ativado (USE_LOCAL_DB=true) usando backend/local-db.json');
} else {
    try {
        if (!admin.apps.length) {
            let serviceAccount;
            if (process.env.FIREBASE_CREDENTIALS) {
                serviceAccount = JSON.parse(process.env.FIREBASE_CREDENTIALS);
            } else {
                try {
                    serviceAccount = require('../geo-mundo-c3b24-firebase-adminsdk-fbsvc-eb43e50248.json');
                } catch (e) {
                    console.warn('⚠️ Credenciais do Firebase não encontradas. Usando banco JSON local (backend/local-db.json).');
                }
            }

            if (serviceAccount) {
                admin.initializeApp({
                    credential: admin.credential.cert(serviceAccount),
                    projectId: serviceAccount.project_id
                });
                firebaseInitialized = true;
            }
        } else {
            firebaseInitialized = true;
        }
    } catch (error) {
        console.error('❌ Erro ao inicializar o Firebase. Ativando fallback para backend/local-db.json:', error.message);
    }
}

const rawDb = firebaseInitialized ? admin.firestore() : null;

function shouldUseLocalNow() {
    if (FORCE_LOCAL_DB || !rawDb) return true;
    if (fallbackUntil > Date.now()) return true;
    return false;
}

function isFirestoreFailure(err) {
    if (!err) return false;
    const code = err.code;
    const msg = String(err.message || '').toLowerCase();
    // Códigos gRPC do Firestore: 4=DEADLINE_EXCEEDED, 7=PERMISSION_DENIED, 8=RESOURCE_EXHAUSTED (cota!), 13=INTERNAL, 14=UNAVAILABLE, 16=UNAUTHENTICATED
    if ([4, 7, 8, 13, 14, 16].includes(code)) return true;
    if (
        msg.includes('quota') ||
        msg.includes('resource_exhausted') ||
        msg.includes('unavailable') ||
        msg.includes('deadline') ||
        msg.includes('econn') ||
        msg.includes('enotfound') ||
        msg.includes('etimedout') ||
        msg.includes('network') ||
        msg.includes('getaddrinfo') ||
        msg.includes('credential') ||
        msg.includes('unauthenticated') ||
        msg.includes('failed to fetch') ||
        msg.includes('socket')
    ) {
        return true;
    }
    return true; // Qualquer erro inesperado do Firestore ativa o fallback local com segurança
}

function activateFallback(err) {
    const alreadyActive = fallbackUntil > Date.now();
    const isQuota = err && (err.code === 8 || String(err.message || '').toLowerCase().includes('quota') || String(err.message || '').toLowerCase().includes('resource_exhausted'));
    // Se for erro de cota diária, mantém fallback por 30 minutos; outros erros por 10 minutos
    const duration = isQuota ? 30 * 60 * 1000 : FALLBACK_COOLDOWN_MS;
    fallbackUntil = Date.now() + duration;
    fallbackReason = err ? (err.message || String(err)) : 'Firestore indisponível';

    if (!alreadyActive) {
        const hasBackup = fs.existsSync(DEFAULT_DB_PATH);
        console.warn(`\n⚠️ [Firebase -> Fallback JSON] Erro no Firestore: ${fallbackReason}`);
        if (hasBackup) {
            console.warn(`💾 Alternando automaticamente para o banco local em backend/local-db.json!`);
        } else {
            console.warn(`⚠️ backend/local-db.json ainda não existe; operando em banco local temporário.`);
        }
    }
}

function getDatabaseStatus() {
    return {
        mode: shouldUseLocalNow() ? 'local-json' : 'firebase',
        forceLocal: FORCE_LOCAL_DB,
        firebaseInitialized,
        fallbackActive: fallbackUntil > Date.now(),
        fallbackReason: fallbackUntil > Date.now() ? fallbackReason : null,
        localFileExists: fs.existsSync(DEFAULT_DB_PATH),
        localFilePath: DEFAULT_DB_PATH
    };
}

// ============================================================================
// Camada de Cache em Memória com Deduplicação e Invalidação Automática
// Reduz drasticamente o consumo de leituras diárias da cota gratuita do Firestore
// ============================================================================
const CACHE_TTL_MS = 120 * 1000; // 2 minutos de cache para leituras repetidas
const collectionCaches = new Map();
const inFlightQueries = new Map();

function getColCache(colName) {
    if (!collectionCaches.has(colName)) {
        collectionCaches.set(colName, new Map());
    }
    return collectionCaches.get(colName);
}

function invalidateCollection(colName) {
    if (collectionCaches.has(colName)) {
        collectionCaches.get(colName).clear();
    }
}

function invalidateAllCollections() {
    for (const cache of collectionCaches.values()) {
        cache.clear();
    }
}

function getCached(colName, key) {
    const colCache = collectionCaches.get(colName);
    if (!colCache) return null;
    const entry = colCache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
        colCache.delete(key);
        return null;
    }
    return entry.value;
}

function setCached(colName, key, value, ttl = CACHE_TTL_MS) {
    const colCache = getColCache(colName);
    colCache.set(key, { value, expiresAt: Date.now() + ttl });
}

function fetchWithCache(colName, key, fetcher, fallbackFetcher, onSuccess) {
    if (shouldUseLocalNow()) {
        return fallbackFetcher();
    }

    const cached = getCached(colName, key);
    if (cached !== null) {
        return Promise.resolve(cached);
    }

    const globalKey = `${colName}::${key}`;
    if (inFlightQueries.has(globalKey)) {
        return inFlightQueries.get(globalKey);
    }

    const promise = withFirebaseTimeout(fetcher())
        .then(result => {
            setCached(colName, key, result);
            if (onSuccess) onSuccess(result);
            inFlightQueries.delete(globalKey);
            return result;
        })
        .catch(err => {
            inFlightQueries.delete(globalKey);
            if (isFirestoreFailure(err)) {
                activateFallback(err);
                return fallbackFetcher();
            }
            throw err;
        });

    inFlightQueries.set(globalKey, promise);
    return promise;
}

function runLocalQuery(colName, ops) {
    let q = localDb.collection(colName);
    for (const op of ops) {
        if (op[0] === 'w') q = q.where(op[1], op[2], op[3]);
        else if (op[0] === 'o') q = q.orderBy(op[1], op[2]);
        else if (op[0] === 'l') q = q.limit(op[1]);
    }
    return q.get();
}

function wrapQuery(colName, realQuery, ops = []) {
    return {
        where(field, op, val) {
            const nextReal = realQuery ? realQuery.where(field, op, val) : null;
            return wrapQuery(colName, nextReal, [...ops, ['w', field, op, val]]);
        },
        orderBy(field, dir = 'asc') {
            const nextReal = realQuery ? realQuery.orderBy(field, dir) : null;
            return wrapQuery(colName, nextReal, [...ops, ['o', field, dir]]);
        },
        limit(n) {
            const nextReal = realQuery ? realQuery.limit(n) : null;
            return wrapQuery(colName, nextReal, [...ops, ['l', n]]);
        },
        get() {
            const key = ops.length === 0 ? 'query:ALL' : `query:${JSON.stringify(ops)}`;
            return fetchWithCache(
                colName,
                key,
                () => realQuery.get(),
                () => runLocalQuery(colName, ops),
                (snap) => {
                    if (snap && Array.isArray(snap.docs)) {
                        for (const docSnap of snap.docs) {
                            if (docSnap && docSnap.id) {
                                setCached(colName, `doc:${docSnap.id}`, docSnap);
                            }
                        }
                    }
                }
            );
        }
    };
}

function wrapDocRef(colName, realDocRef, docId) {
    const localRef = localDb.collection(colName).doc(docId || (realDocRef && realDocRef.id));
    const effectiveId = localRef.id;

    return {
        id: effectiveId,
        path: `${colName}/${effectiveId}`,
        __colName: colName,
        __docId: effectiveId,
        __realRef: realDocRef,
        get() {
            return fetchWithCache(
                colName,
                `doc:${effectiveId}`,
                () => realDocRef.get(),
                () => localRef.get()
            );
        },
        async set(data, options) {
            if (shouldUseLocalNow() || !realDocRef) {
                invalidateCollection(colName);
                return localRef.set(data, options);
            }
            try {
                const res = await withFirebaseTimeout(options ? realDocRef.set(data, options) : realDocRef.set(data));
                invalidateCollection(colName);
                return res;
            } catch (err) {
                if (isFirestoreFailure(err)) {
                    activateFallback(err);
                    invalidateCollection(colName);
                    return localRef.set(data, options);
                }
                throw err;
            }
        },
        async update(data) {
            if (shouldUseLocalNow() || !realDocRef) {
                invalidateCollection(colName);
                return localRef.update(data);
            }
            try {
                const res = await withFirebaseTimeout(realDocRef.update(data));
                invalidateCollection(colName);
                return res;
            } catch (err) {
                if (isFirestoreFailure(err)) {
                    activateFallback(err);
                    invalidateCollection(colName);
                    return localRef.update(data);
                }
                throw err;
            }
        },
        async delete() {
            if (shouldUseLocalNow() || !realDocRef) {
                invalidateCollection(colName);
                return localRef.delete();
            }
            try {
                const res = await withFirebaseTimeout(realDocRef.delete());
                invalidateCollection(colName);
                return res;
            } catch (err) {
                if (isFirestoreFailure(err)) {
                    activateFallback(err);
                    invalidateCollection(colName);
                    return localRef.delete();
                }
                throw err;
            }
        }
    };
}

const db = {
    collection(colName) {
        const realCol = (!shouldUseLocalNow() && rawDb) ? rawDb.collection(colName) : null;
        const queryWrapper = wrapQuery(colName, realCol, []);

        return {
            id: colName,
            where: queryWrapper.where,
            orderBy: queryWrapper.orderBy,
            limit: queryWrapper.limit,
            get: queryWrapper.get,
            doc(docId) {
                const realDoc = (!shouldUseLocalNow() && rawDb)
                    ? (docId ? rawDb.collection(colName).doc(docId) : rawDb.collection(colName).doc())
                    : null;
                const resolvedId = docId || (realDoc && realDoc.id);
                return wrapDocRef(colName, realDoc, resolvedId);
            },
            async add(data) {
                if (shouldUseLocalNow() || !rawDb) {
                    invalidateCollection(colName);
                    return localDb.collection(colName).add(data);
                }
                try {
                    const res = await withFirebaseTimeout(rawDb.collection(colName).add(data));
                    invalidateCollection(colName);
                    return res;
                } catch (err) {
                    if (isFirestoreFailure(err)) {
                        activateFallback(err);
                        invalidateCollection(colName);
                        return localDb.collection(colName).add(data);
                    }
                    throw err;
                }
            }
        };
    },

    batch() {
        const queuedOps = [];
        const useLocalInitial = shouldUseLocalNow() || !rawDb;
        const realBatch = !useLocalInitial ? rawDb.batch() : null;

        return {
            set(docRef, data, options) {
                queuedOps.push({ type: 'set', docRef, data, options });
                if (realBatch && docRef && docRef.__realRef) {
                    if (options) realBatch.set(docRef.__realRef, data, options);
                    else realBatch.set(docRef.__realRef, data);
                }
                return this;
            },
            update(docRef, data) {
                queuedOps.push({ type: 'update', docRef, data });
                if (realBatch && docRef && docRef.__realRef) {
                    realBatch.update(docRef.__realRef, data);
                }
                return this;
            },
            delete(docRef) {
                queuedOps.push({ type: 'delete', docRef });
                if (realBatch && docRef && docRef.__realRef) {
                    realBatch.delete(docRef.__realRef);
                }
                return this;
            },
            async commit() {
                const replayLocal = async () => {
                    const lb = localDb.batch();
                    for (const op of queuedOps) {
                        const colName = op.docRef.__colName;
                        const docId = op.docRef.__docId || op.docRef.id;
                        const lRef = localDb.collection(colName).doc(docId);
                        if (op.type === 'set') lb.set(lRef, op.data, op.options);
                        else if (op.type === 'update') lb.update(lRef, op.data);
                        else if (op.type === 'delete') lb.delete(lRef);
                    }
                    const r = await lb.commit();
                    invalidateAllCollections();
                    return r;
                };

                if (shouldUseLocalNow() || !realBatch) {
                    return replayLocal();
                }

                try {
                    const res = await withFirebaseTimeout(realBatch.commit());
                    invalidateAllCollections();
                    return res;
                } catch (err) {
                    if (isFirestoreFailure(err)) {
                        activateFallback(err);
                        return replayLocal();
                    }
                    throw err;
                }
            }
        };
    }
};

const auth = firebaseInitialized ? admin.auth() : {
    verifyIdToken: async () => ({ uid: 'mock-user-id' })
};

module.exports = {
    admin,
    db,
    auth,
    localDb,
    getDatabaseStatus,
    invalidateCollection,
    invalidateAllCollections
};
