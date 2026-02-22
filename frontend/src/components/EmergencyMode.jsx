import React, { useState } from 'react';
import { X, Mic, AlertTriangle, Radio } from 'lucide-react';
import { useAudioRecorder } from '../useAudioRecorder';
import EmergencyMap from '../EmergencyMap';
import MedicalQR from '../MedicalQR';
import './EmergencyMode.css';

export default function EmergencyMode({ onDisarm }) {
    const [activeTab, setActiveTab] = useState('MAP'); // 'MAP' | 'QR' | 'MESH'

    return (
        <div className="emergency-mode-container">
            <header className="emergency-header">
                <div className="sos-active-badge">
                    <span className="pulse-dot"></span>
                    EMERGENCY MODE
                </div>
                <button className="disarm-btn" onClick={onDisarm}>
                    <X size={20} /> Disarm
                </button>
            </header>

            <main className="emergency-content">
                {/* Central Action Area depending on tab */}
                <div className="active-view">


                    {activeTab === 'MAP' && (
                        <div className="map-view">
                            <EmergencyMap />
                        </div>
                    )}

                    {activeTab === 'QR' && (
                        <div className="qr-view">
                            <MedicalQR triageResult={{ level: 'UNKNOWN', actions: [] }} symptoms={[]} />
                        </div>
                    )}

                    {activeTab === 'MESH' && (
                        <div className="mesh-view">
                            <h3>Local Mesh Broadcast</h3>
                            <button className="broadcast-btn">
                                <Radio size={24} /> Ping Nearby Devices
                            </button>
                        </div>
                    )}
                </div>
            </main>

            {/* 4-Action Grid Navigation */}
            <footer className="action-grid">

                <button className={`grid-btn ${activeTab === 'MAP' ? 'active' : ''}`} onClick={() => setActiveTab('MAP')}>
                    <AlertTriangle /> Map
                </button>
                <button className={`grid-btn ${activeTab === 'QR' ? 'active' : ''}`} onClick={() => setActiveTab('QR')}>
                    Medical ID
                </button>
                <button className={`grid-btn ${activeTab === 'MESH' ? 'active' : ''}`} onClick={() => setActiveTab('MESH')}>
                    <Radio /> Comm
                </button>
            </footer>
        </div>
    );
}
