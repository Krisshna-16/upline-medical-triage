import React from 'react';
import { LayoutDashboard, BookOpen, QrCode, Wifi, Map, Settings, LogOut, User, Stethoscope } from 'lucide-react';
import './Sidebar.css';

const NAV_ITEMS = [
    { id: 'DASHBOARD', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'FIRST_AID', label: 'First Aid', icon: BookOpen },
    { id: 'MEDICAL_ID', label: 'Medical ID', icon: QrCode },
    { id: 'MAP', label: 'Offline Map', icon: Map },
    { id: 'MESH', label: 'Mesh Comm', icon: Wifi },
];

export default function Sidebar({ activeTab, setActiveTab, user, profile, isOnline, onLogout }) {
    return (
        <aside className="sidebar-container glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Brand */}
            <div className="sidebar-brand" style={{ flexShrink: 0 }}>
                <Stethoscope size={22} color="#3b82f6" />
                <h2 style={{ margin: 0 }}>UPLINE</h2>
            </div>

            {/* User card */}
            {user && (
                <div style={{
                    margin: '0 0.75rem 0.75rem',
                    background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(51,65,85,0.5)',
                    borderRadius: 12, padding: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.6rem'
                }}>
                    <div style={{
                        width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                        background: 'rgba(59,130,246,0.2)', border: '1px solid rgba(59,130,246,0.3)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#3b82f6', fontWeight: 800, fontSize: '0.95rem'
                    }}>
                        {(profile?.name || user.username || 'U')[0].toUpperCase()}
                    </div>
                    <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontWeight: 700, color: '#f8fafc', fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {profile?.name || user.username}
                        </div>
                        <div style={{ fontSize: '0.68rem', color: isOnline ? '#6ee7b7' : '#818cf8' }}>
                            {isOnline ? '● Online' : '● Offline'}
                        </div>
                    </div>
                </div>
            )}

            {/* Nav */}
            <nav className="sidebar-nav" style={{ flex: 1 }}>
                {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        className={`nav-item ${activeTab === id ? 'active' : ''}`}
                        onClick={() => setActiveTab(id)}
                    >
                        <Icon size={19} />
                        <span>{label}</span>
                    </button>
                ))}
            </nav>

            {/* Footer */}
            <div className="sidebar-footer" style={{ flexShrink: 0 }}>
                <button className="nav-item" onClick={() => setActiveTab('SETTINGS')}>
                    <Settings size={19} /> <span>Settings</span>
                </button>
                {onLogout && (
                    <button className="nav-item" onClick={onLogout} style={{ color: '#ef4444' }}>
                        <LogOut size={19} /> <span>Sign Out</span>
                    </button>
                )}
            </div>
        </aside>
    );
}
