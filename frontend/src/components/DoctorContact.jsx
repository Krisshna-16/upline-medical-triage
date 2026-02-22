import React, { useState, useEffect } from 'react';
import { Phone, MapPin, Star, Search, Stethoscope } from 'lucide-react';

const MOCK_DOCTORS = [
    { id: 1, name: 'Dr. Aisha Patel', specialty: 'General Physician', distance: '1.2 km', rating: 4.8, phone: '9876543210', hospital: 'City Wellness Clinic', available: true },
    { id: 2, name: 'Dr. Rajesh Kumar', specialty: 'Cardiologist', distance: '2.0 km', rating: 4.6, phone: '9876543211', hospital: 'Heart Care Center', available: true },
    { id: 3, name: 'Dr. Meena Iyer', specialty: 'Pediatrician', distance: '0.8 km', rating: 4.9, phone: '9876543212', hospital: 'Child Health Hub', available: false },
    { id: 4, name: 'Dr. Suresh Nair', specialty: 'Orthopedist', distance: '3.5 km', rating: 4.5, phone: '9876543213', hospital: 'Bone & Joint Clinic', available: true },
    { id: 5, name: 'Dr. Fatima Sheikh', specialty: 'Dermatologist', distance: '2.2 km', rating: 4.7, phone: '9876543214', hospital: 'Skin Health Center', available: true },
    { id: 6, name: 'Dr. Vikram Singh', specialty: 'Neurologist', distance: '4.0 km', rating: 4.6, phone: '9876543215', hospital: 'Neuro Care Hospital', available: false },
    { id: 7, name: 'City General Hospital', specialty: 'Emergency Services', distance: '2.0 km', rating: 4.3, phone: '108', hospital: 'City General Hospital', available: true, isHospital: true },
    { id: 8, name: 'Rural Health Center', specialty: 'Primary Care', distance: '5.0 km', rating: 4.0, phone: '102', hospital: 'Rural Health Center', available: true, isHospital: true },
];

export default function DoctorContact() {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all'); // all, available, hospitals

    const filtered = MOCK_DOCTORS.filter(d => {
        const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
            d.specialty.toLowerCase().includes(search.toLowerCase());
        if (filter === 'available') return matchSearch && d.available;
        if (filter === 'hospitals') return matchSearch && d.isHospital;
        return matchSearch;
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ background: 'rgba(30,41,59,0.7)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 16, padding: '1.25rem', backdropFilter: 'blur(10px)' }}>
                <h2 style={{ margin: '0 0 1rem', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                    <Stethoscope size={20} color="#3b82f6" /> Doctor Directory
                </h2>

                {/* Search */}
                <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
                    <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search doctors or specialty..."
                        style={{ width: '100%', padding: '0.625rem 0.75rem 0.625rem 2.25rem', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(51,65,85,0.8)', borderRadius: 10, color: '#f8fafc', fontSize: '0.875rem', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}
                    />
                </div>

                {/* Filters */}
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                    {[['all', 'All'], ['available', 'Available'], ['hospitals', 'Hospitals']].map(([v, l]) => (
                        <button key={v} onClick={() => setFilter(v)} style={{
                            padding: '0.375rem 0.75rem', borderRadius: 20, fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600,
                            background: filter === v ? 'rgba(59,130,246,0.25)' : 'rgba(30,41,59,0.5)',
                            border: `1px solid ${filter === v ? '#3b82f6' : 'rgba(51,65,85,0.5)'}`,
                            color: filter === v ? '#93c5fd' : '#64748b'
                        }}>{l}</button>
                    ))}
                </div>

                {/* Doctor cards */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: 460, overflow: 'auto' }}>
                    {filtered.map(doc => (
                        <div key={doc.id} style={{
                            background: 'rgba(15,23,42,0.5)', border: '1px solid rgba(51,65,85,0.5)',
                            borderRadius: 12, padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                        }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                    <span style={{ fontWeight: 700, color: '#f8fafc', fontSize: '0.9rem' }}>{doc.name}</span>
                                    <span style={{
                                        fontSize: '0.65rem', padding: '2px 6px', borderRadius: 6,
                                        background: doc.available ? 'rgba(16,185,129,0.2)' : 'rgba(100,116,139,0.2)',
                                        color: doc.available ? '#6ee7b7' : '#94a3b8'
                                    }}>{doc.available ? 'Available' : 'Unavailable'}</span>
                                </div>
                                <p style={{ margin: '0 0 0.5rem', color: '#3b82f6', fontSize: '0.8rem' }}>{doc.specialty}</p>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                        <MapPin size={11} />{doc.distance}
                                    </span>
                                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                        <Star size={11} color="#eab308" />{doc.rating}
                                    </span>
                                </div>
                            </div>
                            <a href={`tel:${doc.phone}`} style={{
                                background: doc.isHospital ? 'linear-gradient(135deg,#ef4444,#dc2626)' : 'linear-gradient(135deg,#3b82f6,#2563eb)',
                                color: 'white', padding: '0.5rem 0.875rem', borderRadius: 10, textDecoration: 'none',
                                fontSize: '0.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem',
                                whiteSpace: 'nowrap', flexShrink: 0
                            }}>
                                <Phone size={13} /> {doc.isHospital ? 'Emergency' : 'Call'}
                            </a>
                        </div>
                    ))}
                    {filtered.length === 0 && <p style={{ textAlign: 'center', color: '#475569', padding: '1rem' }}>No results found.</p>}
                </div>
            </div>
        </div>
    );
}
