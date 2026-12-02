/**
 * Exporta todas as coleções do Firebase Firestore para backend/local-db.json
 * Uso: node backend/scripts/export_firestore_to_json.js
 */
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });
dotenv.config();

function initAdmin() {
    if (admin.apps.length) return admin.firestore();
    let serviceAccount;
    if (process.env.FIREBASE_CREDENTIALS) {
        serviceAccount = JSON.parse(process.env.FIREBASE_CREDENTIALS);
    } else {
        serviceAccount = require('../geo-mundo-c3b24-firebase-adminsdk-fbsvc-eb43e50248.json');
    }
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.project_id
    });
    return admin.firestore();
}

function serializeValue(val) {
    if (val === null || val === undefined) return val;
    if (typeof val.toDate === 'function') {
        return val.toDate().toISOString();
    }
    if (val instanceof Date) {
        return val.toISOString();
    }
    if (Array.isArray(val)) {
        return val.map(serializeValue);
    }
    if (typeof val === 'object') {
        const out = {};
        for (const [k, v] of Object.entries(val)) {
            if (typeof v !== 'function') {
                out[k] = serializeValue(v);
            }
        }
        return out;
    }
    return val;
}

async function exportAll() {
    const db = initAdmin();

    // Descobre todas as coleções raiz diretamente no Firestore + garante coleções conhecidas
    const listedCols = await db.listCollections();
    const colNames = new Set(listedCols.map(c => c.id));
    [
        'alunos', 'alunos_usage', 'atividades', 'atividades_enviadas',
        'banco_provas', 'detetive_partidas', 'escolas', 'jogo_pontuacoes',
        'jogos', 'notificacoes', 'professores', 'prova_questoes',
        'prova_respostas', 'provas', 'provas_enviadas', 'quiz_perguntas',
        'quiz_respostas', 'quizzes', 'quizzes_enviados', 'salas',
        'visualizacoes_atividades'
    ].forEach(c => colNames.add(c));

    const dump = {
        _meta: {
            exportedAt: new Date().toISOString(),
            source: 'firebase-firestore',
            collectionsCount: 0,
            totalDocuments: 0
        },
        collections: {}
    };

    const sortedNames = [...colNames].sort();
    for (const colName of sortedNames) {
        const snap = await db.collection(colName).get();
        const docsObj = {};
        snap.forEach(doc => {
            docsObj[doc.id] = serializeValue(doc.data());
        });
        dump.collections[colName] = docsObj;
        dump._meta.totalDocuments += snap.size;
        console.log(`  ✓ ${colName}: ${snap.size} documento(s)`);
    }

    dump._meta.collectionsCount = sortedNames.length;

    const outPath = path.join(__dirname, '..', 'local-db.json');
    fs.writeFileSync(outPath, JSON.stringify(dump, null, 2), 'utf8');
    console.log(`\n✅ Backup salvo em: ${outPath}`);
    console.log(`📊 Total: ${dump._meta.collectionsCount} coleções, ${dump._meta.totalDocuments} documentos.`);
    process.exit(0);
}

exportAll().catch(err => {
    console.error('❌ Erro ao exportar Firestore:', err);
    process.exit(1);
});
