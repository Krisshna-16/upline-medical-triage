import { useEffect, useRef, useState } from 'react';
import { BrowserQRCodeSvgWriter } from '@zxing/browser';
import { ShieldAlert } from 'lucide-react';

export default function MedicalQR({ triageResult, symptoms }) {
    const containerRef = useRef(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (triageResult && containerRef.current) {
            try {
                const summary = {
                    level: triageResult.level,
                    symptoms: symptoms.map(s => s.id),
                    time: new Date().toISOString(),
                    // In a real app, this would be encrypted or linked to a highly secure offline ID
                };

                const writer = new BrowserQRCodeSvgWriter();
                // Clear previous
                containerRef.current.innerHTML = '';
                writer.writeToDom(containerRef.current, JSON.stringify(summary), 200, 200);
            } catch (err) {
                console.error('QR Gen Error:', err);
                setError(true);
            }
        }
    }, [triageResult, symptoms]);

    if (!triageResult) return null;

    return (
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)', width: '100%', justifyContent: 'center' }}>
                <ShieldAlert size={20} />
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Offline Medical ID</h3>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', margin: 0 }}>
                Show this QR code to medical personnel for instant offline history access.
            </p>

            {error ? (
                <div style={{ color: 'var(--emergency-red)' }}>Failed to generate QR Code.</div>
            ) : (
                <div ref={containerRef} style={{ background: 'white', padding: '10px', borderRadius: '8px' }}></div>
            )}
        </div>
    );
}
