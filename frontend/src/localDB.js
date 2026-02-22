// IndexedDB Wrapper for UPLINE with AES-256 Encryption
import { encryptData, decryptData } from './cryptoHelper';
const DB_NAME = 'UplineDB';
const DB_VERSION = 1;

export const initDB = () => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;

            // Store rule updates/overrides from backend
            if (!db.objectStoreNames.contains('rules')) {
                db.createObjectStore('rules', { keyPath: 'id' });
            }

            // Store user emergency history locally
            if (!db.objectStoreNames.contains('history')) {
                db.createObjectStore('history', { keyPath: 'id', autoIncrement: true });
            }
        };

        request.onsuccess = (event) => resolve(event.target.result);
        request.onerror = (event) => reject('Database error: ' + event.target.error);
    });
};

export const saveHistory = async (record) => {
    const db = await initDB();
    const encryptedRecord = await encryptData(record);

    return new Promise((resolve, reject) => {
        if (!encryptedRecord) return reject('Encryption Failed');

        const transaction = db.transaction(['history'], 'readwrite');
        const store = transaction.objectStore('history');
        const request = store.add({ payload: encryptedRecord, timestamp: new Date().toISOString() });

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const getHistory = async () => {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['history'], 'readonly');
        const store = transaction.objectStore('history');
        const request = store.getAll();

        request.onsuccess = async () => {
            const results = request.result;
            const decryptedResults = [];
            for (const res of results) {
                if (res.payload) {
                    const dec = await decryptData(res.payload);
                    if (dec) decryptedResults.push({ ...dec, timestamp: res.timestamp, id: res.id });
                }
            }
            resolve(decryptedResults);
        };
        request.onerror = () => reject(request.error);
    });
};
