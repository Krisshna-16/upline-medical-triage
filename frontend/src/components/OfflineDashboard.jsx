import React, { useState, useEffect } from 'react';
import { WifiOff, BookOpen, Map, Activity } from 'lucide-react';
import VoiceTriage from './VoiceTriage';
import DailyGuardFeed from './DailyGuardFeed';
import EmergencyPanel from './EmergencyPanel';
import FirstAidLibrary from './FirstAidLibrary';
import EmergencyMap from '../EmergencyMap';
import { logTriageEvent } from '../patientStore';

export default function OfflineDashboard({ user, profile, activeTab, setActiveTab }) {
    const [triageResult, setTriageResult] = useState(null);
    const [symptoms, setSymptoms] = useState([]);

    const handleTriageComplete = async (result, detectedSymptoms) => {
        setTriageResult(result);
        setSymptoms(detectedSymptoms || []);
        if (user && result && result.level !== 'NO_AUDIO' && result.level !== 'IDLE') {
            await logTriageEvent(user.userId, { level: result.level, symptoms: detectedSymptoms, actions: result.actions });
        }
    };

    if (activeTab === 'FIRST_AID') return <FirstAidLibrary />;
    if (activeTab === 'MAP') return (
        <div className="feature-view-container" style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(51,65,85,0.5)', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#3b82f6' }}>
                <Map size={20} /> <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Offline Emergency Map</h2>
            </div>
            <div style={{ flex: 1, padding: '1rem' }}><EmergencyMap /></div>
        </div>
    );

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '1rem', height: '100%', minHeight: 0 }}>
            {/* Main Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: 0 }}>
                {/* Mode badge */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
                    borderRadius: 10, padding: '0.5rem 1rem', alignSelf: 'flex-start'
                }}>
                    <WifiOff size={14} color="#818cf8" />
                    <span style={{ color: '#818cf8', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>Offline Mode — Rule-Based Triage</span>
                </div>

                {/* Voice Triage */}
                <section style={{
                    flex: 1, background: 'rgba(30,41,59,0.7)', border: '1px solid rgba(51,65,85,0.8)',
                    borderRadius: 16, padding: '1.25rem', backdropFilter: 'blur(10px)', minHeight: 320
                }}>
                    <VoiceTriage onTriageComplete={handleTriageComplete} />
                </section>

                {/* Bottom row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <section style={{
                        background: 'rgba(30,41,59,0.7)', border: '1px solid rgba(51,65,85,0.8)',
                        borderRadius: 16, padding: '1.25rem', backdropFilter: 'blur(10px)'
                    }}>
                        <DailyGuardFeed />
                    </section>
                    <section style={{
                        background: 'rgba(30,41,59,0.7)', border: '1px solid rgba(51,65,85,0.8)',
                        borderRadius: 16, padding: '1.25rem', backdropFilter: 'blur(10px)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#3b82f6', marginBottom: '1rem' }}>
                            <BookOpen size={18} />
                            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>Quick Access</h3>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {[
                                { label: '📖 Browse All Guides', tab: 'FIRST_AID' },
                                { label: '🗺️ Open Offline Map', tab: 'MAP' },
                            ].map(({ label, tab }) => (
                                <button key={tab} onClick={() => setActiveTab(tab)} style={{
                                    background: 'rgba(51,65,85,0.4)', border: '1px solid rgba(71,85,105,0.5)',
                                    color: '#f8fafc', padding: '0.625rem 0.75rem', borderRadius: 8,
                                    textAlign: 'left', cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'inherit'
                                }}>{label}</button>
                            ))}
                        </div>
                    </section>
                </div>
            </div>

            {/* Emergency Panel Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Profile quick card */}
                {profile && (
                    <div style={{ background: 'rgba(30,41,59,0.7)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 16, padding: '1rem', backdropFilter: 'blur(10px)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ width: 40, height: 40, background: 'rgba(59,130,246,0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6', fontWeight: 800, fontSize: '1.1rem', flexShrink: 0 }}>
                                {(profile.name || 'U')[0].toUpperCase()}
                            </div>
                            <div>
                                <p style={{ margin: 0, fontWeight: 700, color: '#f8fafc', fontSize: '0.9rem' }}>{profile.name || user?.username}</p>
                                <p style={{ margin: 0, color: '#64748b', fontSize: '0.75rem' }}>
                                    {[profile.bloodGroup, profile.age ? `${profile.age}y` : '', profile.gender].filter(Boolean).join(' · ')}
                                </p>
                            </div>
                        </div>
                        {profile.allergies && (
                            <div style={{ marginTop: '0.75rem', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, padding: '0.5rem 0.625rem' }}>
                                <p style={{ margin: 0, fontSize: '0.72rem', color: '#fca5a5' }}>⚠ Allergies: {profile.allergies}</p>
                            </div>
                        )}
                    </div>
                )}
                <EmergencyPanel
                    triageResult={triageResult}
                    symptoms={symptoms}
                    onNewTriage={() => { setTriageResult(null); setSymptoms([]); }}
                />
            </div>
        </div>
    );
}
