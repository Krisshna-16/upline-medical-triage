import { useState } from 'react';
import { Wifi } from 'lucide-react';

export default function PeerMesh() {
    const [isScanning, setIsScanning] = useState(false);
    const [messages, setMessages] = useState([]);

    // Mocking WebRTC / Web Bluetooth Discovery for the prototype
    // In a real offline scenario, this would use the browser's Bluetooth API or WebRTC Data channels over a local network.
    const scanForPeers = () => {
        setIsScanning(true);
        setTimeout(() => {
            setIsScanning(false);
            setMessages([{ id: Date.now(), text: "Nearby Volunteer 'Raj' is 100m away. Sent SOS signal." }]);
        }, 3000);
    };

    return (
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', marginTop: '1rem', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', width: '100%', justifyContent: 'center' }}>
                <Wifi size={20} />
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Local Mesh Network</h3>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', margin: 0 }}>
                Attempt to broadcast emergency data to nearby devices via WebRTC/Bluetooth.
            </p>

            <button
                onClick={scanForPeers}
                disabled={isScanning}
                style={{
                    padding: '10px 20px',
                    borderRadius: '20px',
                    border: 'none',
                    background: isScanning ? 'var(--text-muted)' : 'var(--primary)',
                    color: 'white',
                    cursor: isScanning ? 'not-allowed' : 'pointer'
                }}
            >
                {isScanning ? 'Broadcasting SOS...' : 'Ping Nearby Devices'}
            </button>

            {messages.length > 0 && (
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {messages.map(m => (
                        <div key={m.id} style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '10px', borderRadius: '8px', borderLeft: '4px solid var(--primary)', fontSize: '0.85rem' }}>
                            {m.text}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
