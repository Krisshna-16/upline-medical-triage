import React from 'react';
import { LayoutDashboard, BookOpen, QrCode, Wifi, Map, Settings, Shield } from 'lucide-react';
import './Sidebar.css';

export default function Sidebar({ activeTab, setActiveTab }) {
    return (
        <aside className="sidebar-container glass-panel">
            <div className="sidebar-brand">
                <Shield className="logo-icon" size={28} />
                <h2>UPLINE</h2>
            </div>

            <nav className="sidebar-nav">
                <button className={`nav-item ${activeTab === 'DASHBOARD' ? 'active' : ''}`} onClick={() => setActiveTab('DASHBOARD')}>
                    <LayoutDashboard size={20} />
                    <span>Dashboard</span>
                </button>
                <button className={`nav-item ${activeTab === 'FIRST_AID' ? 'active' : ''}`} onClick={() => setActiveTab('FIRST_AID')}>
                    <BookOpen size={20} />
                    <span>First Aid</span>
                </button>
                <button className={`nav-item ${activeTab === 'MEDICAL_ID' ? 'active' : ''}`} onClick={() => setActiveTab('MEDICAL_ID')}>
                    <QrCode size={20} />
                    <span>Medical ID</span>
                </button>
                <button className={`nav-item ${activeTab === 'MAP' ? 'active' : ''}`} onClick={() => setActiveTab('MAP')}>
                    <Map size={20} />
                    <span>Offline Map</span>
                </button>
                <button className={`nav-item ${activeTab === 'MESH' ? 'active' : ''}`} onClick={() => setActiveTab('MESH')}>
                    <Wifi size={20} />
                    <span>Mesh Comm</span>
                </button>
            </nav>

            <div className="sidebar-footer">
                <button className="nav-item">
                    <Settings size={20} />
                    <span>Settings</span>
                </button>
            </div>
        </aside>
    );
}
