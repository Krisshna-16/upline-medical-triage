import { useState, useCallback, useRef } from 'react';

export const useSmsSos = (emergencyContacts = ['108', '112']) => {
    const [isPressing, setIsPressing] = useState(false);
    const [pressProgress, setPressProgress] = useState(0);
    const timerRef = useRef(null);
    const intervalRef = useRef(null);

    const HOLD_DURATION = 3000; // 3 seconds
    const INTERVAL_SPEED = 50;

    const triggerSms = async () => {
        let locationText = "Location unavailable.";
        let batteryText = "";

        // Fetch Geolocation
        if ('geolocation' in navigator) {
            try {
                const pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 }));
                locationText = `Lat: ${pos.coords.latitude.toFixed(5)}, Lon: ${pos.coords.longitude.toFixed(5)}`;
            } catch (e) {
                console.warn("GPS failed for SMS", e);
            }
        }

        // Fetch Battery
        if ('getBattery' in navigator) {
            try {
                const rootNav = navigator;
                const battery = await rootNav.getBattery();
                batteryText = `Battery: ${Math.round(battery.level * 100)}%`;
            } catch (e) { }
        }

        const message = `SOS! I need emergency assistance.\n${locationText}\n${batteryText}\n- Sent via UPLINE Offline UI`;

        // Construct SMS URI
        // Note: Android uses ?body=, iOS uses &body= typically, but ?body= is widely supported in modern browsers for standard SMS intents.
        const uri = `sms:${emergencyContacts.join(',')}?body=${encodeURIComponent(message)}`;

        // Trigger native SMS app
        window.location.href = uri;
    };

    const startPress = useCallback(() => {
        setIsPressing(true);
        setPressProgress(0);

        // Add haptic feedback if supported
        if ('vibrate' in navigator) navigator.vibrate(50);

        const startTime = Date.now();

        intervalRef.current = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min((elapsed / HOLD_DURATION) * 100, 100);
            setPressProgress(progress);
        }, INTERVAL_SPEED);

        timerRef.current = setTimeout(() => {
            clearInterval(intervalRef.current);
            if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
            triggerSms();
            setIsPressing(false);
            setPressProgress(0);
        }, HOLD_DURATION);

    }, [emergencyContacts]);

    const endPress = useCallback(() => {
        setIsPressing(false);
        setPressProgress(0);
        if (timerRef.current) clearTimeout(timerRef.current);
        if (intervalRef.current) clearInterval(intervalRef.current);
    }, []);

    return {
        isPressing,
        pressProgress,
        handlers: {
            onMouseDown: startPress,
            onMouseUp: endPress,
            onMouseLeave: endPress,
            onTouchStart: startPress,
            onTouchEnd: endPress,
        }
    };
};
