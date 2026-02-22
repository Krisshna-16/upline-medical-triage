import React, { useState, useEffect, useRef } from 'react';
import { Mic, Loader2, AlertTriangle, CheckCircle, Volume2 } from 'lucide-react';
import { useAudioRecorder } from '../useAudioRecorder';
import { extractSymptoms, evaluateUrgency, EMERGENCY_SYMPTOMS, WARNING_SYMPTOMS } from '../triageEngine';

export default function VoiceTriage({ onTriageComplete }) {
    const [status, setStatus] = useState('idle'); // idle, loading_model, ready, recording, processing, complete, error
    const [transcription, setTranscription] = useState('');
    const [triageResult, setTriageResult] = useState(null);
    const [symptoms, setSymptoms] = useState([]);
    const [manualSelectionMode, setManualSelectionMode] = useState(false);
    const [selectedManualSymptoms, setSelectedManualSymptoms] = useState([]);

    const worker = useRef(null);
    const { isRecording, startRecording, stopRecording } = useAudioRecorder();

    useEffect(() => {
        // Initialize Web Worker
        worker.current = new Worker(new URL('../worker.js', import.meta.url), {
            type: 'module'
        });

        const onMessageReceived = (e) => {
            switch (e.data.status) {
                case 'loading':
                    setStatus('loading_model');
                    break;
                case 'progress':
                    // Tracking model load progress securely in background
                    break;
                case 'ready':
                    setStatus('ready');
                    break;
                case 'processing':
                    setStatus('processing');
                    break;
                case 'complete':
                    setTranscription(e.data.text);
                    setStatus('complete');
                    processTriage(e.data.text);
                    break;
                case 'error':
                    setStatus('error');
                    console.error('Whisper Worker Error:', e.data.error);
                    break;
            }
        };

        worker.current.addEventListener('message', onMessageReceived);

        // Pinging the worker to initiate offline model loading (caching)
        worker.current.postMessage({ audio: null });

        return () => worker.current.removeEventListener('message', onMessageReceived);
    }, []);

    const processTriage = (text) => {
        if (!text || text.trim() === '') {
            setSymptoms([]);
            const noAudioResult = {
                level: 'NO_AUDIO',
                actions: [
                    "We didn't catch any speech.",
                    "Please ensure your microphone is working, not physically muted, and try again.",
                    "If the issue persists, your browser might be blocking audio capture."
                ]
            };
            setTriageResult(noAudioResult);
            setManualSelectionMode(true);
            if (onTriageComplete) onTriageComplete(noAudioResult, []);
            return;
        }

        const detected = extractSymptoms(text);
        const urgency = evaluateUrgency(detected);

        setSymptoms(detected);
        setTriageResult(urgency);
        if (onTriageComplete) onTriageComplete(urgency, detected);

        // Text-to-Speech Feedback
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance();
            utterance.text = `Triage level: ${urgency.level}. ${urgency.actions[0]}`;
            window.speechSynthesis.speak(utterance);
        }
    };

    const handleToggleRecording = async () => {
        if (isRecording) {
            const audioData = await stopRecording();
            setStatus('processing');
            if (audioData) {
                worker.current.postMessage({ audio: audioData });
            }
        } else {
            if (status === 'idle' || status === 'loading_model') {
                alert("Please wait for the offline AI model to finish loading.");
                return;
            }
            setTranscription('');
            setTriageResult(null);
            setSymptoms([]);
            setManualSelectionMode(false);
            setSelectedManualSymptoms([]);
            setStatus('recording');
            await startRecording();
        }
    };

    return (
        <div style={{ padding: '0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <h2 style={{ color: 'var(--emergency-red)', margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mic size={24} /> AI Voice Triage
            </h2>

            {status !== 'complete' && (
                <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.85rem', textAlign: 'center' }}>
                    {status === 'loading_model' && <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}><Loader2 size={16} className="spin" /> Booting Offline AI...</span>}
                    {status === 'ready' && "AI Ready. Tap to speak your medical symptoms securely offline."}
                    {status === 'recording' && <span style={{ color: '#ef4444' }}>Recording... Tap again to stop.</span>}
                    {status === 'processing' && <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center', color: '#3b82f6' }}><Loader2 size={16} className="spin" /> Transcribing Audio...</span>}
                    {status === 'error' && <span style={{ color: '#ef4444' }}>Error processing audio. Please try again.</span>}
                </p>
            )}

            {status !== 'complete' && (
                <button
                    onClick={handleToggleRecording}
                    className="mic-btn"
                    style={{
                        background: isRecording ? 'rgba(239, 68, 68, 0.2)' : 'transparent',
                        border: `2px solid ${isRecording ? '#ef4444' : 'var(--emergency-red)'}`,
                        borderRadius: '50%',
                        width: '80px',
                        height: '80px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: (status === 'loading_model') ? 'not-allowed' : 'pointer',
                        color: isRecording ? '#ffffff' : 'var(--emergency-red)',
                        boxShadow: isRecording ? '0 0 25px rgba(239, 68, 68, 0.6)' : '0 0 10px rgba(239, 68, 68, 0.2)',
                        transition: 'all 0.2s ease',
                        animation: isRecording ? 'pulse 1.5s infinite' : 'none'
                    }}>
                    {status === 'processing' ? <Loader2 size={32} className="spin" /> : <Mic size={40} />}
                </button>
            )}

            {/* Manual Symptom Selection Fallback */}
            {manualSelectionMode && status === 'complete' && triageResult?.level === 'NO_AUDIO' && (
                <div style={{ width: '100%', marginTop: '1rem', animation: 'fadeIn 0.3s ease', textAlign: 'left' }}>
                    <div style={{ background: 'rgba(30, 41, 59, 0.9)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                        <h3 style={{ margin: '0 0 1rem 0', color: '#f8fafc', fontSize: '1rem' }}>Or Select Symptoms Manually:</h3>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                            {Object.keys(EMERGENCY_SYMPTOMS).concat(Object.keys(WARNING_SYMPTOMS)).map(symKey => {
                                const isSelected = selectedManualSymptoms.includes(symKey);
                                const isEmergency = Object.keys(EMERGENCY_SYMPTOMS).includes(symKey);

                                return (
                                    <button
                                        key={symKey}
                                        onClick={() => {
                                            if (isSelected) {
                                                setSelectedManualSymptoms(prev => prev.filter(s => s !== symKey));
                                            } else {
                                                setSelectedManualSymptoms(prev => [...prev, symKey]);
                                            }
                                        }}
                                        style={{
                                            background: isSelected ? (isEmergency ? '#ef4444' : '#eab308') : 'rgba(51, 65, 85, 0.5)',
                                            color: isSelected ? '#fff' : '#cbd5e1',
                                            border: `1px solid ${isSelected ? (isEmergency ? '#ef4444' : '#eab308') : 'rgba(71, 85, 105, 0.8)'}`,
                                            padding: '0.5rem 0.75rem',
                                            borderRadius: '20px',
                                            fontSize: '0.8rem',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s',
                                            textTransform: 'capitalize'
                                        }}
                                    >
                                        {symKey.replace('_', ' ')}
                                    </button>
                                );
                            })}
                        </div>

                        <button
                            onClick={() => {
                                // Re-run triage with manual symptoms
                                const manualDetected = selectedManualSymptoms.map(key => ({
                                    type: Object.keys(EMERGENCY_SYMPTOMS).includes(key) ? 'CRITICAL' : 'WARNING',
                                    id: key,
                                    label: key.replace('_', ' ').toUpperCase()
                                }));

                                if (manualDetected.length === 0) {
                                    alert("Please select at least one symptom.");
                                    return;
                                }

                                const urgency = evaluateUrgency(manualDetected);
                                setSymptoms(manualDetected);
                                setTriageResult(urgency);
                                setManualSelectionMode(false); // Hide selector
                                setTranscription("Manual Selection");

                                if ('speechSynthesis' in window) {
                                    const utterance = new SpeechSynthesisUtterance();
                                    utterance.text = `Triage level: ${urgency.level}. ${urgency.actions[0]}`;
                                    window.speechSynthesis.speak(utterance);
                                }
                            }}
                            style={{ width: '100%', padding: '0.75rem', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            Evaluate Manual Symptoms
                        </button>
                    </div>
                </div>
            )}

            {/* AI Results View */}
            {status === 'complete' && triageResult && !manualSelectionMode && (
                <div style={{ width: '100%', marginTop: '0.5rem', textAlign: 'left', animation: 'fadeIn 0.3s ease' }}>
                    <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid var(--glass-border)' }}>
                        <strong style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase' }}>Transcription</strong>
                        <p style={{ margin: '0.25rem 0', fontSize: '0.95rem', fontStyle: 'italic' }}>"{transcription}"</p>
                    </div>

                    <div style={{
                        padding: '1rem',
                        borderRadius: '8px',
                        border: '1px solid',
                        borderColor: triageResult.level === 'EMERGENCY' ? '#ef4444' : triageResult.level === 'WARNING' ? '#eab308' : triageResult.level === 'NO_AUDIO' ? '#64748b' : '#10b981',
                        background: triageResult.level === 'EMERGENCY' ? 'rgba(239, 68, 68, 0.1)' : triageResult.level === 'WARNING' ? 'rgba(234, 179, 8, 0.1)' : triageResult.level === 'NO_AUDIO' ? 'rgba(100, 116, 139, 0.1)' : 'rgba(16, 185, 129, 0.1)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 'bold', fontSize: '1.1rem', color: triageResult.level === 'EMERGENCY' ? '#fca5a5' : triageResult.level === 'WARNING' ? '#fde047' : triageResult.level === 'NO_AUDIO' ? '#cbd5e1' : '#6ee7b7' }}>
                            {triageResult.level === 'EMERGENCY' ? <AlertTriangle /> : triageResult.level === 'NO_AUDIO' ? <Volume2 /> : <CheckCircle />}
                            {triageResult.level === 'NO_AUDIO' ? 'NO SPEECH DETECTED' : triageResult.level}
                        </div>

                        {symptoms.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                                {symptoms.map((s, idx) => (
                                    <span key={idx} style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', background: s.type === 'CRITICAL' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(234, 179, 8, 0.3)' }}>
                                        {s.label}
                                    </span>
                                ))}
                            </div>
                        )}

                        <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.9rem', color: '#e2e8f0' }}>
                            {triageResult.actions.map((action, idx) => (
                                <li key={idx} style={{ marginBottom: '0.25rem' }}>{action}</li>
                            ))}
                        </ul>
                    </div>

                    <button
                        onClick={() => { setStatus('ready'); setTranscription(''); }}
                        style={{ width: '100%', marginTop: '1rem', padding: '0.75rem', background: 'transparent', border: '1px solid var(--glass-border)', color: '#94a3b8', borderRadius: '8px', cursor: 'pointer' }}
                    >
                        New Voice Triage
                    </button>

                    <style>{`
                        @keyframes spin { 100% { transform: rotate(360deg); } }
                        .spin { animation: spin 1s linear infinite; }
                        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                    `}</style>
                </div>
            )}
        </div>
    );
}
