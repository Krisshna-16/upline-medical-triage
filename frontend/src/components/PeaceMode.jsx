import React, { useState } from 'react';
import { Shield, BookOpen, User, Bell, Menu, Mic } from 'lucide-react';
import FirstAidLibrary from './FirstAidLibrary';
import MedicalQR from '../MedicalQR';
import PeerMesh from '../PeerMesh';
import EmergencyMap from '../EmergencyMap';
import DailyGuardFeed from './DailyGuardFeed';
import Sidebar from './Sidebar';
import VoiceTriage from './VoiceTriage';
import './PeaceMode.css';

export default function PeaceMode({ onTriggerEmergency }) {
    const [activeTab, setActiveTab] = useState('DASHBOARD');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const renderContent = () => {
        if (activeTab === 'FIRST_AID') {
            return <FirstAidLibrary />;
        }
        if (activeTab === 'MEDICAL_ID') {
            return (
                <div className="feature-view-container">
                    <MedicalQR triageResult={{ level: 'SAFE', actions: [] }} symptoms={[]} />
                </div>
            );
        }
        if (activeTab === 'MESH') {
            return (
                <div className="feature-view-container">
                    <PeerMesh />
                </div>
            );
        }
        if (activeTab === 'MAP') {
            return (
                <div className="feature-view-container" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
                        <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Live Offline Map</h2>
                    </div>
                    <div style={{ flex: 1, padding: '1rem' }}>
                        <EmergencyMap />
                    </div>
                </div>
            );
        }

        return (
            <main className="bento-dashboard">
                {/* AI Voice Triage - Full Width */}
                <section className="voice-panel glass-panel bento-item" style={{ minHeight: '350px' }}>
                    <VoiceTriage />
                </section>

                {/* Daily Guard Feed */}
                <section className="feed-panel glass-panel bento-item">
                    <DailyGuardFeed />
                </section>

                {/* Quick Access Training */}
                <section className="training-panel glass-panel bento-item">
                    <div className="training-header">
                        <BookOpen size={20} />
                        <h3>First Aid Library</h3>
                    </div>
                    <div className="training-shortcuts">
                        <button className="shortcut-btn" onClick={() => setActiveTab('FIRST_AID')}>Browse All Guides →</button>
                        <button className="shortcut-btn">CPR Basics</button>
                        <button className="shortcut-btn">Severe Bleeding</button>
                    </div>
                </section>
            </main>
        );
    };

    return (
        <div className="peace-mode-layout">
            <div className={`sidebar-wrapper ${mobileMenuOpen ? 'open' : ''}`}>
                <Sidebar activeTab={activeTab} setActiveTab={(tab) => { setActiveTab(tab); setMobileMenuOpen(false); }} />
            </div>

            <div className="peace-content-area">
                <header className="peace-header">
                    <div className="branding">
                        <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                            <Menu size={24} />
                        </button>
                        <h1 className="desktop-logo"><Shield className="logo-icon" /> UPLINE</h1>
                    </div>
                    <div className="user-controls">
                        <Bell className="nav-icon" />
                        <User className="nav-icon" />
                    </div>
                </header>

                <div className="main-render-area">
                    {renderContent()}
                </div>

                {mobileMenuOpen && (
                    <div className="mobile-overlay" onClick={() => setMobileMenuOpen(false)}></div>
                )}
            </div>
        </div>
    );
}
