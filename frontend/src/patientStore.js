// patientStore.js — Patient data CRUD using IndexedDB

const DB_NAME = 'upline_patient';
const DB_VERSION = 1;

function openPatientDB() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('profiles')) {
                db.createObjectStore('profiles', { keyPath: 'userId' });
            }
            if (!db.objectStoreNames.contains('triageLog')) {
                const logStore = db.createObjectStore('triageLog', { keyPath: 'id', autoIncrement: true });
                logStore.createIndex('userId', 'userId');
            }
            if (!db.objectStoreNames.contains('medicines')) {
                db.createObjectStore('medicines', { keyPath: 'userId' });
            }
            if (!db.objectStoreNames.contains('medicineLog')) {
                const medLog = db.createObjectStore('medicineLog', { keyPath: 'id', autoIncrement: true });
                medLog.createIndex('userId', 'userId');
            }
        };
        req.onsuccess = (e) => resolve(e.target.result);
        req.onerror = (e) => reject(e.target.error);
    });
}

// ─── PATIENT PROFILE ─────────────────────────────────────────────────
export async function saveProfile(userId, profile) {
    const db = await openPatientDB();
    return new Promise((resolve) => {
        const tx = db.transaction('profiles', 'readwrite');
        tx.objectStore('profiles').put({ userId, ...profile, updatedAt: Date.now() });
        tx.oncomplete = () => resolve();
    });
}

export async function getProfile(userId) {
    const db = await openPatientDB();
    return new Promise((resolve) => {
        const tx = db.transaction('profiles', 'readonly');
        const req = tx.objectStore('profiles').get(userId);
        req.onsuccess = (e) => resolve(e.target.result || null);
        req.onerror = () => resolve(null);
    });
}

// ─── TRIAGE LOG ────────────────────────────────────────────────────
export async function logTriageEvent(userId, result) {
    const db = await openPatientDB();
    return new Promise((resolve) => {
        const tx = db.transaction('triageLog', 'readwrite');
        tx.objectStore('triageLog').add({ userId, ...result, timestamp: Date.now() });
        tx.oncomplete = () => resolve();
    });
}

export async function getTriageHistory(userId) {
    const db = await openPatientDB();
    return new Promise((resolve) => {
        const tx = db.transaction('triageLog', 'readonly');
        const index = tx.objectStore('triageLog').index('userId');
        const req = index.getAll(userId);
        req.onsuccess = (e) => resolve((e.target.result || []).reverse());
        req.onerror = () => resolve([]);
    });
}

// ─── MEDICINES ─────────────────────────────────────────────────────
export async function saveMedicines(userId, medicines) {
    const db = await openPatientDB();
    return new Promise((resolve) => {
        const tx = db.transaction('medicines', 'readwrite');
        tx.objectStore('medicines').put({ userId, medicines, updatedAt: Date.now() });
        tx.oncomplete = () => resolve();
    });
}

export async function getMedicines(userId) {
    const db = await openPatientDB();
    return new Promise((resolve) => {
        const tx = db.transaction('medicines', 'readonly');
        const req = tx.objectStore('medicines').get(userId);
        req.onsuccess = (e) => resolve(e.target.result?.medicines || []);
        req.onerror = () => resolve([]);
    });
}

// ─── MEDICINE ADHERENCE LOG ────────────────────────────────────────
export async function saveMedicineTaken(userId, dateKey, medicineId, taken) {
    const db = await openPatientDB();
    return new Promise((resolve) => {
        const tx = db.transaction('medicineLog', 'readwrite');
        const store = tx.objectStore('medicineLog');
        const req = store.index('userId').getAll(userId);
        req.onsuccess = async (e) => {
            const all = e.target.result || [];
            const existing = all.find(r => r.dateKey === dateKey && r.medicineId === medicineId);
            const writeTx = db.transaction('medicineLog', 'readwrite');
            const writeStore = writeTx.objectStore('medicineLog');
            if (existing) {
                writeStore.put({ ...existing, taken });
            } else {
                writeStore.add({ userId, dateKey, medicineId, taken, timestamp: Date.now() });
            }
            writeTx.oncomplete = () => resolve();
        };
    });
}

export async function getMedicineLog(userId) {
    const db = await openPatientDB();
    return new Promise((resolve) => {
        const tx = db.transaction('medicineLog', 'readonly');
        const req = tx.objectStore('medicineLog').index('userId').getAll(userId);
        req.onsuccess = (e) => resolve(e.target.result || []);
        req.onerror = () => resolve([]);
    });
}
