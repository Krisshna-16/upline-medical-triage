// authStore.js — Offline-first authentication using IndexedDB

const DB_NAME = 'upline_auth';
const DB_VERSION = 1;
const USERS_STORE = 'users';
const SESSION_KEY = 'upline_session';

function openAuthDB() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(USERS_STORE)) {
                const store = db.createObjectStore(USERS_STORE, { keyPath: 'username' });
                store.createIndex('username', 'username', { unique: true });
            }
        };
        req.onsuccess = (e) => resolve(e.target.result);
        req.onerror = (e) => reject(e.target.error);
    });
}

export async function registerUser(username, pin) {
    const db = await openAuthDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(USERS_STORE, 'readwrite');
        const store = tx.objectStore(USERS_STORE);
        const userId = `user_${Date.now()}`;
        const req = store.add({ username, pin, userId, createdAt: Date.now(), hasCompletedOnboarding: false });
        req.onsuccess = () => {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username, userId }));
            resolve({ username, userId });
        };
        req.onerror = () => reject(new Error('Username already exists.'));
    });
}

export async function loginUser(username, pin) {
    const db = await openAuthDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(USERS_STORE, 'readonly');
        const store = tx.objectStore(USERS_STORE);
        const req = store.get(username);
        req.onsuccess = (e) => {
            const user = e.target.result;
            if (!user) return reject(new Error('User not found.'));
            if (user.pin !== pin) return reject(new Error('Incorrect PIN.'));
            sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username, userId: user.userId, hasCompletedOnboarding: user.hasCompletedOnboarding }));
            resolve(user);
        };
        req.onerror = () => reject(new Error('Login failed.'));
    });
}

export async function markOnboardingComplete(username) {
    const db = await openAuthDB();
    return new Promise((resolve) => {
        const tx = db.transaction(USERS_STORE, 'readwrite');
        const store = tx.objectStore(USERS_STORE);
        const req = store.get(username);
        req.onsuccess = (e) => {
            const user = e.target.result;
            if (user) {
                user.hasCompletedOnboarding = true;
                store.put(user);
                const session = getSession();
                if (session) {
                    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, hasCompletedOnboarding: true }));
                }
            }
            resolve();
        };
    });
}

export function getSession() {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
}

export function logout() {
    sessionStorage.removeItem(SESSION_KEY);
}
