import React, { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default Leaflet icon not loading in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const DEFAULT_CENTER = [20.5937, 78.9629];

export default function EmergencyMap() {
    const mapRef = useRef(null);
    const mapInstance = useRef(null);
    const [location, setLocation] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        if (!mapInstance.current && mapRef.current) {
            // Initialize map safely within the ref
            mapInstance.current = L.map(mapRef.current).setView(DEFAULT_CENTER, 5);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; OpenStreetMap'
            }).addTo(mapInstance.current);
        }

        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const coords = [pos.coords.latitude, pos.coords.longitude];
                    setLocation(coords);

                    if (mapInstance.current) {
                        mapInstance.current.setView(coords, 15);

                        // Add My Location Marker
                        L.marker(coords).addTo(mapInstance.current)
                            .bindPopup(`<strong>Your Current Location</strong><br />Lat: ${coords[0].toFixed(4)}<br />Lng: ${coords[1].toFixed(4)}`)
                            .openPopup();

                        // Add Mocked Drop Pins
                        L.marker([coords[0] + 0.005, coords[1] + 0.005]).addTo(mapInstance.current)
                            .bindPopup('<strong>🏥 Medical Camp</strong> <br />Verified: 10 mins ago');

                        L.marker([coords[0] - 0.003, coords[1] - 0.004]).addTo(mapInstance.current)
                            .bindPopup('<strong>💧 Clean Water Drop</strong> <br />Verified: 1 hour ago');
                    }
                },
                (err) => {
                    console.error("Geolocation error:", err);
                    setErrorMsg('Unable to retrieve your location');
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        } else {
            setErrorMsg('Geolocation not supported by this browser');
        }

        return () => {
            if (mapInstance.current) {
                mapInstance.current.remove();
                mapInstance.current = null;
            }
        };
    }, []);

    return (
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <div ref={mapRef} style={{ width: '100%', minHeight: '450px', flex: 1, borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border)', zIndex: 1 }} />

            {/* Offline indicator for Maps */}
            {!navigator.onLine && (
                <div style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(255,255,255,0.9)', padding: '4px 8px', borderRadius: '4px', zIndex: 1000, fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--emergency-red)' }}>
                    Offline Mode (Showing Cached Tiles)
                </div>
            )}
            {errorMsg && (
                <div style={{ position: 'absolute', bottom: 20, left: 20, background: 'rgba(239, 68, 68, 0.9)', padding: '8px 12px', borderRadius: '8px', zIndex: 1000, fontSize: '0.85rem', fontWeight: 'bold', color: 'white' }}>
                    {errorMsg}
                </div>
            )}
        </div>
    );
}
