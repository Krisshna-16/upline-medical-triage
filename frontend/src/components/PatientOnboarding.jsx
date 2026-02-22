import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, User, Heart, Phone, Pill, AlertCircle } from 'lucide-react';
import { saveProfile } from '../patientStore';
import { markOnboardingComplete } from '../authStore';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];
const COMMON_CONDITIONS = ['Diabetes', 'Hypertension', 'Asthma', 'Heart Disease', 'Epilepsy', 'Thyroid Disorder', 'Kidney Disease', 'COPD', 'Cancer (specify below)', 'None'];

const STEPS = [
    { title: 'Basic Info', icon: User },
    { title: 'Medical History', icon: Heart },
    { title: 'Emergency Contact', icon: Phone },
    { title: 'Medications', icon: Pill },
];

export default function PatientOnboarding({ user, onComplete }) {
    const [step, setStep] = useState(0);
    const [data, setData] = useState({
        name: '', age: '', gender: '', bloodGroup: '', height: '', weight: '',
        conditions: [], conditionsOther: '',
        allergies: '', notes: '',
        emergencyName: '', emergencyPhone: '', emergencyRelation: '',
        currentMedications: '',
    });
    const [saving, setSaving] = useState(false);

    const update = (field, value) => setData(prev => ({ ...prev, [field]: value }));
    const toggleCondition = (c) => {
        setData(prev => ({
            ...prev,
            conditions: prev.conditions.includes(c) ? prev.conditions.filter(x => x !== c) : [...prev.conditions, c]
        }));
    };

    const handleFinish = async () => {
        setSaving(true);
        await saveProfile(user.userId, data);
        await markOnboardingComplete(user.username);
        setSaving(false);
        onComplete({ ...user, hasCompletedOnboarding: true });
    };

    const inputStyle = {
        width: '100%', padding: '0.75rem', background: 'rgba(15,23,42,0.6)',
        border: '1px solid rgba(51,65,85,0.8)', borderRadius: 10, color: '#f8fafc',
        fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit'
    };
    const labelStyle = { display: 'block', color: '#94a3b8', fontSize: '0.75rem', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 };

    const renderStep = () => {
        if (step === 0) return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                    <label style={labelStyle}>Full Name</label>
                    <input value={data.name} onChange={e => update('name', e.target.value)} placeholder="Your name" style={inputStyle} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                        <label style={labelStyle}>Age</label>
                        <input type="number" value={data.age} onChange={e => update('age', e.target.value)} placeholder="Years" style={inputStyle} min={0} max={130} />
                    </div>
                    <div>
                        <label style={labelStyle}>Blood Group</label>
                        <select value={data.bloodGroup} onChange={e => update('bloodGroup', e.target.value)} style={inputStyle}>
                            <option value="">Select</option>
                            {BLOOD_GROUPS.map(b => <option key={b}>{b}</option>)}
                        </select>
                    </div>
                </div>
                <div>
                    <label style={labelStyle}>Gender</label>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {GENDERS.map(g => (
                            <button key={g} onClick={() => update('gender', g)} style={{
                                padding: '0.5rem 0.875rem', borderRadius: 20, fontSize: '0.8rem', cursor: 'pointer',
                                border: '1px solid', fontFamily: 'inherit',
                                background: data.gender === g ? 'rgba(59,130,246,0.25)' : 'rgba(30,41,59,0.5)',
                                borderColor: data.gender === g ? '#3b82f6' : 'rgba(51,65,85,0.8)',
                                color: data.gender === g ? '#93c5fd' : '#94a3b8'
                            }}>{g}</button>
                        ))}
                    </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                        <label style={labelStyle}>Height (cm)</label>
                        <input type="number" value={data.height} onChange={e => update('height', e.target.value)} placeholder="e.g. 170" style={inputStyle} />
                    </div>
                    <div>
                        <label style={labelStyle}>Weight (kg)</label>
                        <input type="number" value={data.weight} onChange={e => update('weight', e.target.value)} placeholder="e.g. 70" style={inputStyle} />
                    </div>
                </div>
            </div>
        );

        if (step === 1) return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                    <label style={labelStyle}>Chronic Conditions</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {COMMON_CONDITIONS.map(c => (
                            <button key={c} onClick={() => toggleCondition(c)} style={{
                                padding: '0.4rem 0.75rem', borderRadius: 20, fontSize: '0.8rem', cursor: 'pointer',
                                border: '1px solid', fontFamily: 'inherit',
                                background: data.conditions.includes(c) ? 'rgba(59,130,246,0.25)' : 'rgba(30,41,59,0.5)',
                                borderColor: data.conditions.includes(c) ? '#3b82f6' : 'rgba(51,65,85,0.8)',
                                color: data.conditions.includes(c) ? '#93c5fd' : '#94a3b8'
                            }}>{c}</button>
                        ))}
                    </div>
                </div>
                {data.conditions.includes('Cancer (specify below)') && (
                    <div>
                        <label style={labelStyle}>Specify Condition</label>
                        <input value={data.conditionsOther} onChange={e => update('conditionsOther', e.target.value)} placeholder="e.g. Lung cancer, Stage 2" style={inputStyle} />
                    </div>
                )}
                <div>
                    <label style={labelStyle}>Allergies</label>
                    <input value={data.allergies} onChange={e => update('allergies', e.target.value)} placeholder="e.g. Penicillin, Peanuts, Latex" style={inputStyle} />
                </div>
                <div>
                    <label style={labelStyle}>Additional Medical Notes</label>
                    <textarea value={data.notes} onChange={e => update('notes', e.target.value)} placeholder="Any other info doctors should know..."
                        style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }} />
                </div>
            </div>
        );

        if (step === 2) return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)', borderRadius: 10, padding: '0.75rem 1rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                    <AlertCircle size={16} color="#fbbf24" style={{ flexShrink: 0, marginTop: 2 }} />
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#fde68a' }}>This person will be notified in emergencies. Make sure their number is correct.</p>
                </div>
                <div>
                    <label style={labelStyle}>Contact Name</label>
                    <input value={data.emergencyName} onChange={e => update('emergencyName', e.target.value)} placeholder="e.g. Priya Sharma" style={inputStyle} />
                </div>
                <div>
                    <label style={labelStyle}>Relationship</label>
                    <input value={data.emergencyRelation} onChange={e => update('emergencyRelation', e.target.value)} placeholder="e.g. Mother, Spouse, Friend" style={inputStyle} />
                </div>
                <div>
                    <label style={labelStyle}>Phone Number</label>
                    <input type="tel" value={data.emergencyPhone} onChange={e => update('emergencyPhone', e.target.value)} placeholder="+91 98765 43210" style={inputStyle} />
                </div>
            </div>
        );

        if (step === 3) return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                    <label style={labelStyle}>Current Medications</label>
                    <textarea value={data.currentMedications} onChange={e => update('currentMedications', e.target.value)}
                        placeholder={"e.g.\nMetformin 500mg - twice daily\nAtorvastatin 10mg - once at night\nAspirin 75mg - once daily"}
                        style={{ ...inputStyle, minHeight: 120, resize: 'vertical' }} />
                    <p style={{ margin: '0.5rem 0 0', color: '#64748b', fontSize: '0.75rem' }}>You can also manage this more interactively in the Medicine Tracker later.</p>
                </div>
            </div>
        );
    };

    const StepIcon = STEPS[step].icon;

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
            fontFamily: "'Inter', system-ui, sans-serif", padding: '1rem'
        }}>
            <div style={{ width: '100%', maxWidth: 540 }}>
                {/* Progress bar */}
                <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Step {step + 1} of {STEPS.length}</span>
                        <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
                    </div>
                    <div style={{ height: 4, background: 'rgba(51,65,85,0.8)', borderRadius: 2 }}>
                        <div style={{ height: '100%', background: 'linear-gradient(90deg, #3b82f6, #60a5fa)', borderRadius: 2, width: `${((step + 1) / STEPS.length) * 100}%`, transition: 'width 0.3s ease' }} />
                    </div>
                </div>

                <div style={{ background: 'rgba(30,41,59,0.85)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 24, padding: '2rem', backdropFilter: 'blur(20px)', boxShadow: '0 25px 50px rgba(0,0,0,0.5)' }}>
                    {/* Step header */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                        <div style={{ width: 44, height: 44, background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <StepIcon size={22} color="#3b82f6" />
                        </div>
                        <div>
                            <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc' }}>{STEPS[step].title}</h2>
                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.8rem' }}>Let's set up your medical profile</p>
                        </div>
                    </div>

                    {renderStep()}

                    {/* Navigation */}
                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                        {step > 0 && (
                            <button onClick={() => setStep(s => s - 1)} style={{
                                flex: 1, padding: '0.75rem', background: 'rgba(51,65,85,0.3)', color: '#94a3b8',
                                border: '1px solid rgba(51,65,85,0.5)', borderRadius: 12, cursor: 'pointer',
                                fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontFamily: 'inherit'
                            }}>
                                <ChevronLeft size={18} /> Back
                            </button>
                        )}
                        {step < STEPS.length - 1 ? (
                            <button onClick={() => setStep(s => s + 1)} style={{
                                flex: 2, padding: '0.75rem', background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: 'white',
                                border: 'none', borderRadius: 12, cursor: 'pointer', fontWeight: 700,
                                fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                                boxShadow: '0 4px 15px rgba(59,130,246,0.3)', fontFamily: 'inherit'
                            }}>
                                Continue <ChevronRight size={18} />
                            </button>
                        ) : (
                            <button onClick={handleFinish} disabled={saving} style={{
                                flex: 2, padding: '0.75rem', background: saving ? 'rgba(16,185,129,0.4)' : 'linear-gradient(135deg, #10b981, #059669)', color: 'white',
                                border: 'none', borderRadius: 12, cursor: saving ? 'not-allowed' : 'pointer', fontWeight: 700,
                                fontSize: '0.9rem', boxShadow: '0 4px 15px rgba(16,185,129,0.3)', fontFamily: 'inherit'
                            }}>
                                {saving ? 'Saving...' : '✓ Complete Setup'}
                            </button>
                        )}
                    </div>
                    <button onClick={() => onComplete({ ...user, hasCompletedOnboarding: true })} style={{
                        width: '100%', marginTop: '0.75rem', background: 'none', border: 'none',
                        color: '#475569', fontSize: '0.8rem', cursor: 'pointer', fontFamily: 'inherit'
                    }}>Skip for now → (Complete later in Settings)</button>
                </div>
            </div>
        </div>
    );
}
