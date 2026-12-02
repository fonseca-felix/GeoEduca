/**
 * Motor de Banco de Dados Local em JSON compatível com a API do Firebase Firestore.
 * Usado automaticamente como fallback quando o Firestore excede a cota diária,
 * está offline ou quando USE_LOCAL_DB=true está definido no .env.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_DB_PATH = path.join(__dirname, '..', 'local-db.json');

function deepClone(obj) {
    if (obj === null || obj === undefined) return obj;
    return JSON.parse(JSON.stringify(obj));
}

function generateDocId() {
    return crypto.randomBytes(15).toString('base64url').replace(/[^a-zA-Z0-9]/g, '').slice(0, 20).padEnd(20, '0');
}

function getFieldValue(obj, fieldPath) {
    if (!obj || typeof obj !== 'object') return undefined;
    if (Object.prototype.hasOwnProperty.call(obj, fieldPath)) return obj[fieldPath];
    const parts = String(fieldPath).split('.');
    let cur = obj;
    for (const part of parts) {
        if (cur === null || cur === undefined || typeof cur !== 'object') return undefined;
        cur = cur[part];
    }
    return cur;
}

function setNestedField(obj, fieldPath, value) {
    const parts = String(fieldPath).split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
        const p = parts[i];
        if (!cur[p] || typeof cur[p] !== 'object' || Array.isArray(cur[p])) {
            cur[p] = {};
        }
        cur = cur[p];
    }
    cur[parts[parts.length - 1]] = deepClone(value);
}

function deepMerge(target, source) {
    const out = deepClone(target || {});
    for (const [k, v] of Object.entries(source || {})) {
        if (v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
            out[k] = deepMerge(out[k], v);
        } else {
            out[k] = deepClone(v);
        }
    }
    return out;
}

function matchesWhere(docData, field, op, value) {
    const actual = getFieldValue(docData, field);
    switch (op) {
        case '==':
            return actual === value;
        case '!=':
            return actual !== value;
        case '<':
            return actual !== undefined && actual !== null && actual < value;
        case '<=':
            return actual !== undefined && actual !== null && actual <= value;
        case '>':
            return actual !== undefined && actual !== null && actual > value;
        case '>=':
            return actual !== undefined && actual !== null && actual >= value;
        case 'in':
            return Array.isArray(value) && value.includes(actual);
        case 'not-in':
            return Array.isArray(value) && !value.includes(actual);
        case 'array-contains':
            return Array.isArray(actual) && actual.includes(value);
        case 'array-contains-any':
            return Array.isArray(actual) && Array.isArray(value) && actual.some(item => value.includes(item));
        default:
            return false;
    }
}

function compareValues(a, b, dir) {
    const factor = String(dir).toLowerCase() === 'desc' ? -1 : 1;
    if (a === b) return 0;
    if (a === undefined || a === null) return 1 * factor;
    if (b === undefined || b === null) return -1 * factor;
    if (typeof a === 'number' && typeof b === 'number') {
        return (a - b) * factor;
    }
    return String(a).localeCompare(String(b)) * factor;
}

class LocalJsonFirestore {
    constructor(filePath = DEFAULT_DB_PATH) {
        this.filePath = filePath;
        this.store = { _meta: {}, collections: {} };
        this.loaded = false;
    }

    ensureLoaded() {
        if (this.loaded) return;
        this.reload();
    }

    reload() {
        try {
            if (fs.existsSync(this.filePath)) {
                const raw = fs.readFileSync(this.filePath, 'utf8');
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    if (parsed.collections && typeof parsed.collections === 'object') {
                        this.store = parsed;
                    } else {
                        this.store = { _meta: {}, collections: parsed };
                    }
                }
            } else {
                this.store = {
                    _meta: { createdAt: new Date().toISOString(), source: 'local-json-init' },
                    collections: {}
                };
            }
        } catch (err) {
            console.error('❌ Erro ao ler banco JSON local:', err.message);
            this.store = { _meta: {}, collections: {} };
        }
        this.loaded = true;
    }

    persist() {
        try {
            this.store._meta = {
                ...(this.store._meta || {}),
                lastModifiedAt: new Date().toISOString()
            };
            const tmpPath = `${this.filePath}.tmp`;
            fs.writeFileSync(tmpPath, JSON.stringify(this.store, null, 2), 'utf8');
            fs.renameSync(tmpPath, this.filePath);
        } catch (err) {
            // Fallback direto se rename falhar por lock no Windows
            try {
                fs.writeFileSync(this.filePath, JSON.stringify(this.store, null, 2), 'utf8');
            } catch (e2) {
                console.error('⚠️ Não foi possível persistir local-db.json:', e2.message);
            }
        }
    }

    getCollectionMap(colName) {
        this.ensureLoaded();
        if (!this.store.collections[colName]) {
            this.store.collections[colName] = {};
        }
        return this.store.collections[colName];
    }

    makeDocSnapshot(colName, id, rawData) {
        const exists = rawData !== undefined && rawData !== null;
        const ref = this.makeDocRef(colName, id);
        return {
            id,
            exists,
            ref,
            data: () => (exists ? deepClone(rawData) : undefined)
        };
    }

    makeDocRef(colName, docId) {
        const self = this;
        const id = docId || generateDocId();
        return {
            id,
            path: `${colName}/${id}`,
            __colName: colName,
            __docId: id,
            async get() {
                const col = self.getCollectionMap(colName);
                return self.makeDocSnapshot(colName, id, col[id]);
            },
            async set(data, options = {}) {
                const col = self.getCollectionMap(colName);
                if (options && options.merge && col[id]) {
                    col[id] = deepMerge(col[id], data);
                } else {
                    col[id] = deepClone(data);
                }
                self.persist();
                return {};
            },
            async update(data) {
                const col = self.getCollectionMap(colName);
                if (!col[id]) {
                    const err = new Error(`Documento não encontrado em ${colName}/${id}`);
                    err.code = 5;
                    throw err;
                }
                const updated = deepClone(col[id]);
                for (const [k, v] of Object.entries(data || {})) {
                    setNestedField(updated, k, v);
                }
                col[id] = updated;
                self.persist();
                return {};
            },
            async delete() {
                const col = self.getCollectionMap(colName);
                if (Object.prototype.hasOwnProperty.call(col, id)) {
                    delete col[id];
                    self.persist();
                }
                return {};
            }
        };
    }

    executeQuery(colName, ops = []) {
        const col = this.getCollectionMap(colName);
        let entries = Object.entries(col);

        for (const op of ops) {
            if (op[0] === 'w') {
                const [, field, operator, val] = op;
                entries = entries.filter(([, data]) => matchesWhere(data, field, operator, val));
            }
        }

        const orderOps = ops.filter(op => op[0] === 'o');
        if (orderOps.length > 0) {
            entries.sort(([, dataA], [, dataB]) => {
                for (const [, field, dir] of orderOps) {
                    const cmp = compareValues(getFieldValue(dataA, field), getFieldValue(dataB, field), dir);
                    if (cmp !== 0) return cmp;
                }
                return 0;
            });
        }

        const limitOp = ops.find(op => op[0] === 'l');
        if (limitOp) {
            entries = entries.slice(0, limitOp[1]);
        }

        const docs = entries.map(([id, data]) => this.makeDocSnapshot(colName, id, data));
        return {
            empty: docs.length === 0,
            size: docs.length,
            docs,
            forEach(cb) {
                docs.forEach(cb);
            }
        };
    }

    makeQuery(colName, ops = []) {
        const self = this;
        return {
            where(field, operator, value) {
                return self.makeQuery(colName, [...ops, ['w', field, operator, value]]);
            },
            orderBy(field, dir = 'asc') {
                return self.makeQuery(colName, [...ops, ['o', field, dir]]);
            },
            limit(n) {
                return self.makeQuery(colName, [...ops, ['l', n]]);
            },
            async get() {
                return self.executeQuery(colName, ops);
            }
        };
    }

    collection(colName) {
        const self = this;
        const baseQuery = this.makeQuery(colName, []);
        return {
            id: colName,
            doc(id) {
                return self.makeDocRef(colName, id);
            },
            async add(data) {
                const ref = self.makeDocRef(colName);
                await ref.set(data);
                return ref;
            },
            where: baseQuery.where,
            orderBy: baseQuery.orderBy,
            limit: baseQuery.limit,
            get: baseQuery.get
        };
    }

    batch() {
        const self = this;
        const ops = [];
        return {
            set(docRef, data, options = {}) {
                ops.push({ type: 'set', colName: docRef.__colName, docId: docRef.__docId || docRef.id, data, options });
                return this;
            },
            update(docRef, data) {
                ops.push({ type: 'update', colName: docRef.__colName, docId: docRef.__docId || docRef.id, data });
                return this;
            },
            delete(docRef) {
                ops.push({ type: 'delete', colName: docRef.__colName, docId: docRef.__docId || docRef.id });
                return this;
            },
            async commit() {
                for (const op of ops) {
                    const col = self.getCollectionMap(op.colName);
                    if (op.type === 'set') {
                        if (op.options && op.options.merge && col[op.docId]) {
                            col[op.docId] = deepMerge(col[op.docId], op.data);
                        } else {
                            col[op.docId] = deepClone(op.data);
                        }
                    } else if (op.type === 'update') {
                        if (col[op.docId]) {
                            const updated = deepClone(col[op.docId]);
                            for (const [k, v] of Object.entries(op.data || {})) {
                                setNestedField(updated, k, v);
                            }
                            col[op.docId] = updated;
                        }
                    } else if (op.type === 'delete') {
                        delete col[op.docId];
                    }
                }
                self.persist();
                return [];
            }
        };
    }
}

module.exports = { LocalJsonFirestore, DEFAULT_DB_PATH };
