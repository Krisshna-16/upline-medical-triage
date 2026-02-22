import React, { useState, useEffect } from 'react';
import { Wifi, Heart, Stethoscope, Pill, Users, Activity, ClipboardList } from 'lucide-react';
import EmergencyPanel from './EmergencyPanel';
import DoctorContact from './DoctorContact';
import HealthLog from './HealthLog';
import MedicineTracker from './MedicineTracker';
import FamilyShare from './FamilyShare';
import { getTriageHistory } from '../patientStore';

const ONLINE_TABS = [
    { id: 'overview', label: 'Overview', icon: Heart },
    { id: 'doctors', label: 'Doctors', icon: Stethoscope },
    { id: 'medicines', label: 'Medicines', icon: Pill },
    { id: 'history', label: 'Health Log', icon: Activity },
    { id: 'family', label: 'Family Share', icon: Users },
];

export default function OnlineDashboard({ user, profile, triageResult, symptoms }) {
    const [innerTab, setInnerTab] = useState('overview');
    const [recentHistory, setRecentHistory] = useState([]);

    useEffect(() => {
        if (user?.userId) {
            getTriageHistory(user.userId).then(h => setRecentHistory(h.slice(0, 3)));
        }
    }, [user]);

    const renderInner = () => {
        if (innerTab === 'doctors') return <DoctorContact profile={profile} />;
        if (innerTab === 'medicines') return <MedicineTracker user={user} profile={profile} />;
        if (innerTab === 'history') return <HealthLog user={user} />;
        if (innerTab === 'family') return <FamilyShare user={user} profile={profile} />;

        // Overview
        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Health Summary */}
                {profile && (
                    <div style={{ background: 'rgba(30,41,59,0.7)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 16, padding: '1.25rem', backdropFilter: 'blur(10px)' }}>
                        <h3 style={{ margin: '0 0 1rem', color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                            <ClipboardList size={18} /> Health Summary
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem' }}>
                            {[
                                { label: 'Name', value: profile.name || '—' },
                                { label: 'Age', value: profile.age ? `${profile.age} years` : '—' },
                                { label: 'Blood Group', value: profile.bloodGroup || '—' },
                                { label: 'Gender', value: profile.gender || '—' },
                                { label: 'Height', value: profile.height ? `${profile.height} cm` : '—' },
                                { label: 'Weight', value: profile.weight ? `${profile.weight} kg` : '—' },
                            ].map(({ label, value }) => (
                                <div key={label} style={{ background: 'rgba(15,23,42,0.5)', borderRadius: 10, padding: '0.75rem' }}>
                                    <p style={{ margin: '0 0 0.25rem', fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</p>
                                    <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: '#f8fafc' }}>{value}</p>
                                </div>
                            ))}
                        </div>
                        {profile.conditions?.length > 0 && profile.conditions[0] !== 'None' && (
                            <div style={{ marginTop: '0.75rem' }}>
                                <p style={{ margin: '0 0 0.5rem', fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: 1 }}>Conditions</p>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                                    {profile.conditions.map(c => (
                                        <span key={c} style={{ fontSize: '0.75rem', padding: '3px 10px', borderRadius: 20, background: 'rgba(234,179,8,0.1)', border: '1px solid rgba(234,179,8,0.2)', color: '#fde047' }}>{c}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                        {profile.allergies && (
                            <div style={{ marginTop: '0.75rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, padding: '0.5rem 0.75rem' }}>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: '#fca5a5' }}>⚠️ Allergies: {profile.allergies}</p>
                            </div>
                        )}
                        {profile.emergencyName && (
                            <div style={{ marginTop: '0.75rem', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8, padding: '0.5rem 0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <p style={{ margin: 0, fontSize: '0.7rem', color: '#6ee7b7', fontWeight: 700 }}>EMERGENCY CONTACT</p>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#d1fae5' }}>{profile.emergencyName} ({profile.emergencyRelation}) — {profile.emergencyPhone}</p>
                                </div>
                                <a href={`tel:${profile.emergencyPhone}`} style={{ background: '#10b981', color: 'white', padding: '0.375rem 0.75rem', borderRadius: 8, textDecoration: 'none', fontSize: '0.8rem', fontWeight: 700 }}>Call</a>
                            </div>
                        )}
                    </div>
                )}

                {/* Recent triage */}
                {recentHistory.length > 0 && (
                    <div style={{ background: 'rgba(30,41,59,0.7)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 16, padding: '1.25rem', backdropFilter: 'blur(10px)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                            <h3 style={{ margin: 0, color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                                <Activity size={18} /> Recent Assessments
                            </h3>
                            <button onClick={() => setInnerTab('history')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '0.8rem', fontFamily: 'inherit' }}>View all →</button>
                        </div>
                        {recentHistory.map((h, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: i < recentHistory.length - 1 ? '1px solid rgba(51,65,85,0.3)' : 'none' }}>
                                <div>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: h.level === 'EMERGENCY' ? '#ef4444' : h.level === 'WARNING' ? '#eab308' : '#10b981' }}>{h.level}</span>
                                    <span style={{ fontSize: '0.75rem', color: '#64748b', marginLeft: '0.5rem' }}>{h.symptoms?.length || 0} symptoms</span>
                                </div>
                                <span style={{ fontSize: '0.72rem', color: '#475569' }}>{new Date(h.timestamp).toLocaleDateString()}</span>
                            </div>
                        ))}
                    </div>
                )}

                {/* Quick actions */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
                    {ONLINE_TABS.filter(t => t.id !== 'overview').map(({ id, label, icon: Icon }) => (
                        <button key={id} onClick={() => setInnerTab(id)} style={{
                            background: 'rgba(30,41,59,0.7)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 14,
                            padding: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem',
                            color: '#f8fafc', fontFamily: 'inherit', transition: 'background 0.2s'
                        }}>
                            <div style={{ width: 36, height: 36, background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <Icon size={18} color="#3b82f6" />
                            </div>
                            <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{label}</span>
                        </button>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '1rem', height: '100%', minHeight: 0 }}>
            {/* Main Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: 0, overflow: 'auto' }}>
                {/* Mode badge */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
                    borderRadius: 10, padding: '0.5rem 1rem', alignSelf: 'flex-start'
                }}>
                    <Wifi size={14} color="#10b981" />
                    <span style={{ color: '#10b981', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>Online Mode</span>
                </div>

                {/* Inner tab nav */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {ONLINE_TABS.map(({ id, label, icon: Icon }) => (
                        <button key={id} onClick={() => setInnerTab(id)} style={{
                            padding: '0.5rem 0.875rem', border: '1px solid', borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem',
                            background: innerTab === id ? 'rgba(59,130,246,0.2)' : 'rgba(30,41,59,0.5)',
                            borderColor: innerTab === id ? '#3b82f6' : 'rgba(51,65,85,0.5)',
                            color: innerTab === id ? '#93c5fd' : '#64748b', fontFamily: 'inherit',
                            display: 'flex', alignItems: 'center', gap: '0.4rem'
                        }}>
                            <Icon size={13} />{label}
                        </button>
                    ))}
                </div>

                {renderInner()}
            </div>

            {/* Emergency Panel Column */}
            <div>
                <EmergencyPanel
                    triageResult={triageResult}
                    symptoms={symptoms}
                />
            </div>
        </div>
    );
}
