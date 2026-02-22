import React from 'react';
import { AlertTriangle, CheckCircle, Phone, RefreshCw, Volume2 } from 'lucide-react';

export default function EmergencyPanel({ triageResult, symptoms, onReTriage, onNewTriage }) {
    const level = triageResult?.level || 'IDLE';

    const levelConfig = {
        EMERGENCY: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', icon: <AlertTriangle size={18} />, label: '🔴 EMERGENCY' },
        WARNING: { color: '#eab308', bg: 'rgba(234,179,8,0.1)', border: 'rgba(234,179,8,0.3)', icon: <AlertTriangle size={18} />, label: '🟡 WARNING' },
        UNKNOWN: { color: '#94a3b8', bg: 'rgba(100,116,139,0.1)', border: 'rgba(100,116,139,0.3)', icon: <Volume2 size={18} />, label: '❓ UNKNOWN' },
        NO_AUDIO: { color: '#64748b', bg: 'rgba(100,116,139,0.1)', border: 'rgba(100,116,139,0.3)', icon: <Volume2 size={18} />, label: 'No Speech' },
        IDLE: { color: '#3b82f6', bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.2)', icon: <CheckCircle size={18} />, label: '✅ READY' },
    };
    const config = levelConfig[level] || levelConfig.IDLE;

    return (
        <div style={{
            background: 'rgba(15,23,42,0.8)', border: `1px solid ${config.border}`,
            borderRadius: 16, padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem',
            backdropFilter: 'blur(10px)', transition: 'border-color 0.3s'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#94a3b8', marginBottom: '-0.5rem' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>Emergency Status</span>
            </div>

            {/* Level Badge */}
            <div style={{
                background: config.bg, border: `1px solid ${config.border}`,
                borderRadius: 10, padding: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem'
            }}>
                <span style={{ color: config.color }}>{config.icon}</span>
                <span style={{ color: config.color, fontWeight: 800, fontSize: '1rem' }}>{config.label}</span>
            </div>

            {/* Detected symptoms */}
            {symptoms && symptoms.length > 0 && (
                <div>
                    <p style={{ margin: '0 0 0.5rem', fontSize: '0.7rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Detected Symptoms</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {symptoms.slice(0, 4).map((s, i) => (
                            <span key={i} style={{
                                fontSize: '0.72rem', padding: '2px 8px', borderRadius: 6,
                                background: s.type === 'CRITICAL' ? 'rgba(239,68,68,0.2)' : 'rgba(234,179,8,0.2)',
                                color: s.type === 'CRITICAL' ? '#fca5a5' : '#fde047'
                            }}>{s.label}</span>
                        ))}
                        {symptoms.length > 4 && <span style={{ fontSize: '0.72rem', color: '#475569' }}>+{symptoms.length - 4} more</span>}
                    </div>
                </div>
            )}

            {/* Current action */}
            {triageResult?.actions?.[0] && (
                <div style={{ background: 'rgba(30,41,59,0.5)', borderRadius: 8, padding: '0.625rem 0.75rem' }}>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.4 }}>
                        <span style={{ fontWeight: 700, color: '#94a3b8' }}>Action: </span>{triageResult.actions[0]}
                    </p>
                </div>
            )}

            {/* Emergency call */}
            {level === 'EMERGENCY' && (
                <a href="tel:108" style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                    background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: 'white', textDecoration: 'none',
                    padding: '0.75rem', borderRadius: 10, fontWeight: 700, fontSize: '0.9rem',
                    boxShadow: '0 4px 15px rgba(239,68,68,0.4)', animation: 'pulse 1.5s infinite'
                }}>
                    <Phone size={16} /> CALL 108 NOW
                </a>
            )}

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
                {onReTriage && (
                    <button onClick={onReTriage} style={{
                        flex: 1, padding: '0.5rem', background: 'rgba(51,65,85,0.3)', color: '#94a3b8',
                        border: '1px solid rgba(51,65,85,0.5)', borderRadius: 8, cursor: 'pointer',
                        fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', fontFamily: 'inherit'
                    }}>
                        <RefreshCw size={13} /> Re-run
                    </button>
                )}
                {onNewTriage && level !== 'IDLE' && (
                    <button onClick={onNewTriage} style={{
                        flex: 1, padding: '0.5rem', background: 'rgba(59,130,246,0.15)', color: '#93c5fd',
                        border: '1px solid rgba(59,130,246,0.3)', borderRadius: 8, cursor: 'pointer',
                        fontSize: '0.75rem', fontFamily: 'inherit'
                    }}>
                        New Assessment
                    </button>
                )}
            </div>
        </div>
    );
}
