import React, { useState } from 'react';
import { Shield, Lock, User, Eye, EyeOff } from 'lucide-react';
import { loginUser, registerUser } from '../authStore';

export default function LoginPage({ onLogin }) {
    const [mode, setMode] = useState('login'); // 'login' | 'register'
    const [username, setUsername] = useState('');
    const [pin, setPin] = useState('');
    const [showPin, setShowPin] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!username.trim()) return setError('Username is required.');
        if (pin.length !== 4 || !/^\d{4}$/.test(pin)) return setError('PIN must be exactly 4 digits.');
        setLoading(true);
        try {
            let user;
            if (mode === 'login') {
                user = await loginUser(username.trim(), pin);
            } else {
                user = await registerUser(username.trim(), pin);
            }
            onLogin(user);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
            fontFamily: "'Inter', system-ui, sans-serif"
        }}>
            {/* Animated background orbs */}
            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                <div style={{ position: 'absolute', top: '15%', left: '10%', width: 300, height: 300, background: 'rgba(59,130,246,0.08)', borderRadius: '50%', filter: 'blur(60px)' }} />
                <div style={{ position: 'absolute', bottom: '20%', right: '10%', width: 250, height: 250, background: 'rgba(239,68,68,0.06)', borderRadius: '50%', filter: 'blur(60px)' }} />
            </div>

            <div style={{
                width: '100%', maxWidth: 440, margin: '1rem',
                background: 'rgba(30, 41, 59, 0.85)',
                border: '1px solid rgba(51, 65, 85, 0.8)',
                borderRadius: 24, padding: '2.5rem',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
                position: 'relative', zIndex: 1
            }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        width: 64, height: 64, background: 'rgba(59,130,246,0.15)',
                        border: '1px solid rgba(59,130,246,0.3)', borderRadius: 16,
                        marginBottom: '1rem'
                    }}>
                        <Shield size={32} color="#3b82f6" />
                    </div>
                    <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', letterSpacing: 2 }}>UPLINE</h1>
                    <p style={{ margin: '0.25rem 0 0', color: '#64748b', fontSize: '0.85rem' }}>Offline Medical Triage Assistant</p>
                </div>

                {/* Tab switcher */}
                <div style={{ display: 'flex', background: 'rgba(15,23,42,0.5)', borderRadius: 12, padding: 4, marginBottom: '1.5rem' }}>
                    {['login', 'register'].map(m => (
                        <button key={m} onClick={() => { setMode(m); setError(''); }}
                            style={{
                                flex: 1, padding: '0.625rem', border: 'none', borderRadius: 10, cursor: 'pointer',
                                fontWeight: 600, fontSize: '0.875rem', transition: 'all 0.2s',
                                background: mode === m ? 'rgba(59,130,246,0.25)' : 'transparent',
                                color: mode === m ? '#93c5fd' : '#64748b',
                                boxShadow: mode === m ? 'inset 0 0 0 1px rgba(59,130,246,0.3)' : 'none'
                            }}>
                            {m === 'login' ? 'Sign In' : 'Create Account'}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Username field */}
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: 1 }}>Username</label>
                        <div style={{ position: 'relative' }}>
                            <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                            <input
                                type="text" value={username} onChange={e => setUsername(e.target.value)}
                                placeholder="Enter your username"
                                style={{
                                    width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                                    background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(51,65,85,0.8)',
                                    borderRadius: 10, color: '#f8fafc', fontSize: '0.9rem', outline: 'none',
                                    boxSizing: 'border-box', fontFamily: 'inherit'
                                }}
                            />
                        </div>
                    </div>

                    {/* PIN field */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: 1 }}>4-Digit PIN</label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                            <input
                                type={showPin ? 'text' : 'password'} value={pin}
                                onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                placeholder="••••" maxLength={4}
                                style={{
                                    width: '100%', padding: '0.75rem 2.5rem 0.75rem 2.5rem',
                                    background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(51,65,85,0.8)',
                                    borderRadius: 10, color: '#f8fafc', fontSize: '1.2rem', outline: 'none',
                                    letterSpacing: 8, boxSizing: 'border-box', fontFamily: 'inherit'
                                }}
                            />
                            <button type="button" onClick={() => setShowPin(!showPin)} style={{
                                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                                background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: 4
                            }}>
                                {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {/* PIN dots indicator */}
                        <div style={{ display: 'flex', gap: 8, marginTop: 8, justifyContent: 'center' }}>
                            {[0, 1, 2, 3].map(i => (
                                <div key={i} style={{
                                    width: 10, height: 10, borderRadius: '50%',
                                    background: pin.length > i ? '#3b82f6' : 'rgba(51,65,85,0.8)',
                                    transition: 'background 0.15s'
                                }} />
                            ))}
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div style={{
                            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                            borderRadius: 8, padding: '0.625rem 1rem', marginBottom: '1rem',
                            color: '#fca5a5', fontSize: '0.85rem'
                        }}>{error}</div>
                    )}

                    <button type="submit" disabled={loading} style={{
                        width: '100%', padding: '0.875rem',
                        background: loading ? 'rgba(59,130,246,0.4)' : 'linear-gradient(135deg, #3b82f6, #2563eb)',
                        color: 'white', border: 'none', borderRadius: 12, fontWeight: 700,
                        fontSize: '0.95rem', cursor: loading ? 'not-allowed' : 'pointer',
                        boxShadow: '0 4px 15px rgba(59,130,246,0.3)', transition: 'all 0.2s',
                        fontFamily: 'inherit'
                    }}>
                        {loading ? 'Please wait...' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', color: '#475569', fontSize: '0.75rem', marginTop: '1.5rem', marginBottom: 0 }}>
                    Your data stays on your device. No internet required.
                </p>
            </div>
        </div>
    );
}
