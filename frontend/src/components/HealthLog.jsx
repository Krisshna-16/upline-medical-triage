import React, { useState, useEffect } from 'react';
import { Activity, AlertTriangle, CheckCircle, Calendar } from 'lucide-react';
import { getTriageHistory } from '../patientStore';

export default function HealthLog({ user }) {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.userId) {
            getTriageHistory(user.userId).then(h => { setHistory(h); setLoading(false); });
        }
    }, [user]);

    const levelConfig = {
        EMERGENCY: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', icon: <AlertTriangle size={16} /> },
        WARNING: { color: '#eab308', bg: 'rgba(234,179,8,0.1)', border: 'rgba(234,179,8,0.3)', icon: <AlertTriangle size={16} /> },
        UNKNOWN: { color: '#94a3b8', bg: 'rgba(100,116,139,0.1)', border: 'rgba(100,116,139,0.3)', icon: <CheckCircle size={16} /> },
    };

    return (
        <div style={{ background: 'rgba(30,41,59,0.7)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 16, padding: '1.25rem', backdropFilter: 'blur(10px)' }}>
            <h2 style={{ margin: '0 0 1rem', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                <Activity size={20} color="#3b82f6" /> Health Log
            </h2>

            {loading ? (
                <p style={{ color: '#64748b', textAlign: 'center' }}>Loading...</p>
            ) : history.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#475569' }}>
                    <Activity size={40} style={{ marginBottom: '0.75rem', opacity: 0.3 }} />
                    <p style={{ margin: 0 }}>No triage events recorded yet.</p>
                    <p style={{ margin: '0.5rem 0 0', fontSize: '0.8rem' }}>Run a voice or manual triage to see results here.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {history.map((event, i) => {
                        const cfg = levelConfig[event.level] || levelConfig.UNKNOWN;
                        return (
                            <div key={i} style={{
                                background: cfg.bg, border: `1px solid ${cfg.border}`,
                                borderRadius: 12, padding: '1rem'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: cfg.color, fontWeight: 700 }}>
                                        {cfg.icon} {event.level}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#64748b', fontSize: '0.75rem' }}>
                                        <Calendar size={12} />
                                        {new Date(event.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        {' '}
                                        {new Date(event.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                                {event.symptoms?.length > 0 && (
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.5rem' }}>
                                        {event.symptoms.map((s, si) => (
                                            <span key={si} style={{
                                                fontSize: '0.72rem', padding: '2px 8px', borderRadius: 6,
                                                background: s.type === 'CRITICAL' ? 'rgba(239,68,68,0.2)' : 'rgba(234,179,8,0.2)',
                                                color: s.type === 'CRITICAL' ? '#fca5a5' : '#fde047'
                                            }}>{s.label}</span>
                                        ))}
                                    </div>
                                )}
                                {event.actions?.[0] && (
                                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.4 }}>
                                        <span style={{ fontWeight: 600 }}>Action: </span>{event.actions[0]}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
