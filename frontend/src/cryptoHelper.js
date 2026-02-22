// Web Crypto API Helper for Offline Security

const generateKey = async () => {
    return await window.crypto.subtle.generateKey(
        { name: "AES-GCM", length: 256 },
        true,
        ["encrypt", "decrypt"]
    );
};

const getOrSetOfflineKey = async () => {
    // Simplistic approach for hackathon: store crypto key in local storage.
    // In production, derive key from an offline PIN using PBKDF2.
    const storedJwk = localStorage.getItem('upline_enc_key');
    if (storedJwk) {
        return await window.crypto.subtle.importKey(
            "jwk",
            JSON.parse(storedJwk),
            { name: "AES-GCM" },
            true,
            ["encrypt", "decrypt"]
        );
    } else {
        const key = await generateKey();
        const jwk = await window.crypto.subtle.exportKey("jwk", key);
        localStorage.setItem('upline_enc_key', JSON.stringify(jwk));
        return key;
    }
};

export const encryptData = async (dataObj) => {
    try {
        const key = await getOrSetOfflineKey();
        const encoder = new TextEncoder();
        const encodedData = encoder.encode(JSON.stringify(dataObj));

        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        const encryptedBuffer = await window.crypto.subtle.encrypt(
            { name: "AES-GCM", iv: iv },
            key,
            encodedData
        );

        // Convert Buffer to Base64 to store easily in IndexedDB
        const encryptedArray = Array.from(new Uint8Array(encryptedBuffer));
        const encryptedBase64 = btoa(String.fromCharCode.apply(null, encryptedArray));
        const ivBase64 = btoa(String.fromCharCode.apply(null, Array.from(iv)));

        return { data: encryptedBase64, iv: ivBase64 };
    } catch (e) {
        console.error("Encryption Failure", e);
        return null;
    }
};

export const decryptData = async (encryptedObj) => {
    try {
        const key = await getOrSetOfflineKey();

        const encryptedArray = new Uint8Array(atob(encryptedObj.data).split("").map(c => c.charCodeAt(0)));
        const ivArray = new Uint8Array(atob(encryptedObj.iv).split("").map(c => c.charCodeAt(0)));

        const decryptedBuffer = await window.crypto.subtle.decrypt(
            { name: "AES-GCM", iv: ivArray },
            key,
            encryptedArray
        );

        const decoder = new TextDecoder();
        return JSON.parse(decoder.decode(decryptedBuffer));
    } catch (e) {
        console.error("Decryption Failure", e);
        return null;
    }
};
