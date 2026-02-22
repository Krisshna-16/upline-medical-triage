import React, { useState, useEffect } from 'react';
import { Users, Copy, Check, Share2, Eye } from 'lucide-react';
import { getProfile, getTriageHistory } from '../patientStore';

function generateShareCode(userId) {
    // Deterministic short code from userId
    const hash = userId.split('').reduce((acc, c) => ((acc << 5) - acc) + c.charCodeAt(0), 0);
    return Math.abs(hash).toString(36).toUpperCase().slice(0, 6);
}

export default function FamilyShare({ user, profile }) {
    const [shareCode, setShareCode] = useState('');
    const [copied, setCopied] = useState(false);
    const [lookupCode, setLookupCode] = useState('');
    const [sharedData, setSharedData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user?.userId) {
            setShareCode(generateShareCode(user.userId));
        }
    }, [user]);

    const copyCode = () => {
        navigator.clipboard.writeText(shareCode).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    const copyShareMessage = () => {
        const msg = `View my medical summary on UPLINE. My share code is: ${shareCode}`;
        navigator.clipboard.writeText(msg);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const shareViaSms = () => {
        const msg = encodeURIComponent(`UPLINE Medical Share — Code: ${shareCode}. Open UPLINE app and enter this code under Family Share to view my medical records.`);
        window.open(`sms:?body=${msg}`);
    };

    // For demo: look up own data via code (in production, this would be a backend API call)
    const lookupProfile = async () => {
        setLoading(true);
        setError('');
        setSharedData(null);
        try {
            // In this offline demo, we can only look up own profile.
            // In production, the backend would resolve share codes to user IDs.
            if (lookupCode.toUpperCase() === shareCode) {
                const p = profile || await getProfile(user.userId);
                const history = await getTriageHistory(user.userId);
                setSharedData({ profile: p, history: history.slice(0, 5) });
            } else {
                setError('Share code not found. In the full version, family members enter this on their own device to view your shared data.');
            }
        } catch {
            setError('Failed to retrieve shared data.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Your Share Code */}
            <div style={{ background: 'rgba(30,41,59,0.7)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 16, padding: '1.25rem', backdropFilter: 'blur(10px)' }}>
                <h2 style={{ margin: '0 0 0.5rem', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                    <Share2 size={20} color="#3b82f6" /> Share Your Records
                </h2>
                <p style={{ margin: '0 0 1rem', color: '#64748b', fontSize: '0.85rem' }}>Give your unique code to family members so they can view your medical summary.</p>

                {/* Code display */}
                <div style={{ background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 12, padding: '1.25rem', textAlign: 'center', marginBottom: '1rem' }}>
                    <p style={{ margin: '0 0 0.25rem', fontSize: '0.7rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2 }}>Your Share Code</p>
                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#3b82f6', letterSpacing: 12, fontVariantNumeric: 'tabular-nums' }}>{shareCode}</div>
                </div>

                {/* Action buttons */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                    <button onClick={copyCode} style={{
                        padding: '0.625rem', background: copied ? 'rgba(16,185,129,0.2)' : 'rgba(59,130,246,0.15)',
                        border: `1px solid ${copied ? '#10b981' : 'rgba(59,130,246,0.3)'}`,
                        color: copied ? '#6ee7b7' : '#93c5fd', borderRadius: 10, cursor: 'pointer',
                        fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', fontFamily: 'inherit'
                    }}>
                        {copied ? <Check size={13} /> : <Copy size={13} />} Copy Code
                    </button>
                    <button onClick={copyShareMessage} style={{
                        padding: '0.625rem', background: 'rgba(51,65,85,0.3)', border: '1px solid rgba(51,65,85,0.5)',
                        color: '#94a3b8', borderRadius: 10, cursor: 'pointer',
                        fontSize: '0.78rem', fontWeight: 600, fontFamily: 'inherit'
                    }}>Copy Message</button>
                    <button onClick={shareViaSms} style={{
                        padding: '0.625rem', background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)',
                        color: '#6ee7b7', borderRadius: 10, cursor: 'pointer',
                        fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', fontFamily: 'inherit'
                    }}>
                        <Share2 size={13} /> SMS
                    </button>
                </div>
            </div>

            {/* View someone else's records */}
            <div style={{ background: 'rgba(30,41,59,0.7)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 16, padding: '1.25rem', backdropFilter: 'blur(10px)' }}>
                <h3 style={{ margin: '0 0 0.5rem', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                    <Eye size={18} color="#3b82f6" /> View Family Member's Records
                </h3>
                <p style={{ margin: '0 0 0.75rem', color: '#64748b', fontSize: '0.82rem' }}>Enter a share code provided by a family member.</p>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input value={lookupCode} onChange={e => setLookupCode(e.target.value.toUpperCase())} placeholder="Enter share code (e.g. A1B2C3)"
                        maxLength={6}
                        style={{ flex: 1, padding: '0.625rem', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 8, color: '#f8fafc', fontSize: '0.875rem', outline: 'none', letterSpacing: 4, fontFamily: 'inherit' }} />
                    <button onClick={lookupProfile} disabled={loading || lookupCode.length < 6} style={{
                        padding: '0.625rem 1rem', background: 'rgba(59,130,246,0.2)', border: '1px solid rgba(59,130,246,0.3)',
                        color: '#93c5fd', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem', fontFamily: 'inherit'
                    }}>{loading ? '...' : 'View'}</button>
                </div>

                {error && <p style={{ margin: '0.5rem 0 0', color: '#fca5a5', fontSize: '0.8rem' }}>{error}</p>}

                {sharedData && (
                    <div style={{ marginTop: '1rem', background: 'rgba(15,23,42,0.5)', border: '1px solid rgba(51,65,85,0.5)', borderRadius: 12, padding: '1rem' }}>
                        <h4 style={{ margin: '0 0 0.75rem', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Users size={16} color="#3b82f6" /> {sharedData.profile?.name || 'Patient'}'s Summary
                        </h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.8rem' }}>
                            {[
                                ['Blood Group', sharedData.profile?.bloodGroup],
                                ['Age', sharedData.profile?.age ? `${sharedData.profile.age}y` : null],
                                ['Allergies', sharedData.profile?.allergies],
                                ['Conditions', sharedData.profile?.conditions?.filter(c => c !== 'None').join(', ')],
                            ].filter(([, v]) => v).map(([k, v]) => (
                                <div key={k}>
                                    <span style={{ color: '#64748b' }}>{k}: </span>
                                    <span style={{ color: '#f8fafc', fontWeight: 600 }}>{v}</span>
                                </div>
                            ))}
                        </div>
                        {sharedData.history?.length > 0 && (
                            <div style={{ marginTop: '0.75rem' }}>
                                <p style={{ margin: '0 0 0.5rem', fontSize: '0.72rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>Recent Triage Events</p>
                                {sharedData.history.slice(0, 3).map((h, i) => (
                                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', paddingTop: '0.25rem' }}>
                                        <span style={{ color: h.level === 'EMERGENCY' ? '#ef4444' : h.level === 'WARNING' ? '#eab308' : '#10b981', fontWeight: 700 }}>{h.level}</span>
                                        <span style={{ color: '#64748b' }}>{new Date(h.timestamp).toLocaleDateString()}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
