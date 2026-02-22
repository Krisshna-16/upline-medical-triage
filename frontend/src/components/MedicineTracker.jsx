import React, { useState, useEffect } from 'react';
import { Pill, Plus, Trash2, Check, X } from 'lucide-react';
import { saveMedicines, getMedicines, saveMedicineTaken, getMedicineLog } from '../patientStore';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const FULL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function getTodayIdx() {
    const d = new Date().getDay();
    return d === 0 ? 6 : d - 1; // 0=Mon
}

function getWeekKey() {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - getTodayIdx());
    return startOfWeek.toISOString().split('T')[0];
}

export default function MedicineTracker({ user }) {
    const [medicines, setMedicines] = useState([]);
    const [log, setLog] = useState({}); // { "weekKey_dayIdx_medId": true/false }
    const [newMed, setNewMed] = useState({ name: '', dose: '', frequency: '' });
    const [adding, setAdding] = useState(false);
    const [saving, setSaving] = useState(false);
    const todayIdx = getTodayIdx();
    const weekKey = getWeekKey();

    useEffect(() => {
        if (!user?.userId) return;
        getMedicines(user.userId).then(meds => setMedicines(meds));
        getMedicineLog(user.userId).then(rawLog => {
            const map = {};
            rawLog.forEach(r => { map[`${r.dateKey}_${r.medicineId}`] = r.taken; });
            setLog(map);
        });
    }, [user]);

    const addMedicine = async () => {
        if (!newMed.name.trim()) return;
        const med = { id: `med_${Date.now()}`, ...newMed };
        const updated = [...medicines, med];
        setMedicines(updated);
        await saveMedicines(user.userId, updated);
        setNewMed({ name: '', dose: '', frequency: '' });
        setAdding(false);
    };

    const removeMedicine = async (id) => {
        const updated = medicines.filter(m => m.id !== id);
        setMedicines(updated);
        await saveMedicines(user.userId, updated);
    };

    const toggleTaken = async (dayIdx, medId) => {
        const key = `${weekKey}_${dayIdx}_${medId}`;
        const current = log[key] ?? false;
        const newLog = { ...log, [key]: !current };
        setLog(newLog);
        await saveMedicineTaken(user.userId, `${weekKey}_${dayIdx}`, medId, !current);
    };

    const isTaken = (dayIdx, medId) => log[`${weekKey}_${dayIdx}_${medId}`] ?? false;
    const isPast = (dayIdx) => dayIdx < todayIdx;
    const isToday = (dayIdx) => dayIdx === todayIdx;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ background: 'rgba(30,41,59,0.7)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 16, padding: '1.25rem', backdropFilter: 'blur(10px)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 style={{ margin: 0, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                        <Pill size={20} color="#3b82f6" /> Medicine Tracker
                    </h2>
                    <button onClick={() => setAdding(!adding)} style={{
                        background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)',
                        color: '#93c5fd', padding: '0.4rem 0.75rem', borderRadius: 8, cursor: 'pointer',
                        fontSize: '0.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem', fontFamily: 'inherit'
                    }}>
                        <Plus size={14} /> Add Medicine
                    </button>
                </div>

                {/* Add medicine form */}
                {adding && (
                    <div style={{ background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 12, padding: '1rem', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <input value={newMed.name} onChange={e => setNewMed(p => ({ ...p, name: e.target.value }))} placeholder="Medicine name (e.g. Metformin)"
                            style={{ padding: '0.625rem', background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 8, color: '#f8fafc', fontSize: '0.875rem', outline: 'none', fontFamily: 'inherit' }} />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                            <input value={newMed.dose} onChange={e => setNewMed(p => ({ ...p, dose: e.target.value }))} placeholder="Dose (e.g. 500mg)"
                                style={{ padding: '0.625rem', background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 8, color: '#f8fafc', fontSize: '0.875rem', outline: 'none', fontFamily: 'inherit' }} />
                            <input value={newMed.frequency} onChange={e => setNewMed(p => ({ ...p, frequency: e.target.value }))} placeholder="Frequency (e.g. twice daily)"
                                style={{ padding: '0.625rem', background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 8, color: '#f8fafc', fontSize: '0.875rem', outline: 'none', fontFamily: 'inherit' }} />
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button onClick={addMedicine} style={{ flex: 1, padding: '0.625rem', background: '#10b981', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontFamily: 'inherit' }}>Add</button>
                            <button onClick={() => setAdding(false)} style={{ padding: '0.625rem 1rem', background: 'rgba(51,65,85,0.3)', color: '#94a3b8', border: 'none', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit' }}>Cancel</button>
                        </div>
                    </div>
                )}

                {medicines.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: '#475569' }}>
                        <Pill size={40} style={{ marginBottom: '0.75rem', opacity: 0.3 }} />
                        <p style={{ margin: 0 }}>No medicines added yet.</p>
                        <p style={{ margin: '0.5rem 0 0', fontSize: '0.8rem' }}>Add your prescriptions to track adherence.</p>
                    </div>
                ) : (
                    <>
                        {/* Weekly grid */}
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 500 }}>
                                <thead>
                                    <tr>
                                        <th style={{ padding: '0.5rem', textAlign: 'left', color: '#64748b', fontSize: '0.75rem', fontWeight: 600, width: '30%' }}>Medicine</th>
                                        {DAYS.map((d, idx) => (
                                            <th key={d} style={{
                                                padding: '0.5rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 700,
                                                color: isToday(idx) ? '#3b82f6' : '#64748b',
                                                background: isToday(idx) ? 'rgba(59,130,246,0.08)' : 'transparent',
                                                borderRadius: isToday(idx) ? '8px 8px 0 0' : 0
                                            }}>
                                                {d}{isToday(idx) && <div style={{ fontSize: '0.6rem', color: '#60a5fa' }}>TODAY</div>}
                                            </th>
                                        ))}
                                        <th style={{ width: 32 }}></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {medicines.map(med => (
                                        <tr key={med.id} style={{ borderTop: '1px solid rgba(51,65,85,0.3)' }}>
                                            <td style={{ padding: '0.75rem 0.5rem' }}>
                                                <div style={{ fontWeight: 600, color: '#f8fafc', fontSize: '0.85rem' }}>{med.name}</div>
                                                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{[med.dose, med.frequency].filter(Boolean).join(' · ')}</div>
                                            </td>
                                            {DAYS.map((d, dayIdx) => {
                                                const taken = isTaken(dayIdx, med.id);
                                                const past = isPast(dayIdx);
                                                const today = isToday(dayIdx);
                                                return (
                                                    <td key={d} style={{ padding: '0.5rem', textAlign: 'center', background: today ? 'rgba(59,130,246,0.05)' : 'transparent' }}>
                                                        <button
                                                            onClick={() => toggleTaken(dayIdx, med.id)}
                                                            title={taken ? 'Mark as not taken' : 'Mark as taken'}
                                                            style={{
                                                                width: 30, height: 30, borderRadius: 8, border: '1px solid', cursor: 'pointer',
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                background: taken ? 'rgba(16,185,129,0.2)' : past && !taken ? 'rgba(239,68,68,0.1)' : 'rgba(51,65,85,0.3)',
                                                                borderColor: taken ? '#10b981' : past && !taken ? 'rgba(239,68,68,0.4)' : 'rgba(71,85,105,0.5)',
                                                                transition: 'all 0.15s'
                                                            }}>
                                                            {taken ? <Check size={14} color="#6ee7b7" /> : past ? <X size={12} color="#f87171" /> : <span style={{ width: 8, height: 8, borderRadius: '50%', background: today ? '#3b82f6' : 'rgba(100,116,139,0.4)', display: 'block' }} />}
                                                        </button>
                                                    </td>
                                                );
                                            })}
                                            <td style={{ padding: '0.5rem' }}>
                                                <button onClick={() => removeMedicine(med.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 4 }}>
                                                    <Trash2 size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Legend */}
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                            {[
                                { color: '#6ee7b7', border: '#10b981', label: '✓ Taken' },
                                { color: '#f87171', border: 'rgba(239,68,68,0.4)', label: '✗ Missed' },
                                { color: '#3b82f6', border: '#3b82f6', label: '● Today (pending)' },
                            ].map(({ color, border, label }) => (
                                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: '#64748b' }}>
                                    <div style={{ width: 12, height: 12, borderRadius: 3, borderBottom: `2px solid ${border}` }} />
                                    {label}
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
