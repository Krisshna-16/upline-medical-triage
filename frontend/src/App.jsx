import { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import PatientOnboarding from './components/PatientOnboarding';
import PeaceMode from './components/PeaceMode';
import EmergencyMode from './components/EmergencyMode';
import OfflineDashboard from './components/OfflineDashboard';
import OnlineDashboard from './components/OnlineDashboard';
import Sidebar from './components/Sidebar';
import { getSession, logout } from './authStore';
import { getProfile } from './patientStore';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [activeTab, setActiveTab] = useState('DASHBOARD');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [triageResult, setTriageResult] = useState(null);
  const [symptoms, setSymptoms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentMode, setCurrentMode] = useState('PEACE'); // PEACE | EMERGENCY

  // Hydrate session on page load
  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session);
      getProfile(session.userId).then(p => { setProfile(p); setLoading(false); });
    } else {
      setLoading(false);
    }
  }, []);

  // Online/offline detector
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); };
  }, []);

  const handleLogin = async (loggedInUser) => {
    setUser(loggedInUser);
    const p = await getProfile(loggedInUser.userId);
    setProfile(p);
  };

  const handleOnboardingComplete = async (updatedUser) => {
    setUser(updatedUser);
    const p = await getProfile(updatedUser.userId);
    setProfile(p);
  };

  const handleLogout = () => {
    logout();
    setUser(null);
    setProfile(null);
    setTriageResult(null);
    setSymptoms([]);
    setActiveTab('DASHBOARD');
  };

  const handleTriageComplete = (result, detectedSymptoms) => {
    setTriageResult(result);
    setSymptoms(detectedSymptoms || []);
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', color: '#3b82f6', fontFamily: 'Inter, sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>⬡ UPLINE</div>
          <div style={{ color: '#64748b' }}>Loading...</div>
        </div>
      </div>
    );
  }

  // 1. Not logged in → Login
  if (!user) return <LoginPage onLogin={handleLogin} />;

  // 2. Logged in but hasn't completed onboarding → Onboarding
  if (!user.hasCompletedOnboarding) return <PatientOnboarding user={user} onComplete={handleOnboardingComplete} />;

  // 3. Emergency mode override
  if (currentMode === 'EMERGENCY') return (
    <EmergencyMode onDisarm={() => setCurrentMode('PEACE')} />
  );

  // 4. Main app shell
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#0f172a', fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Sidebar */}
      <div className={`sidebar-wrapper ${mobileMenuOpen ? 'open' : ''}`}>
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => { setActiveTab(tab); setMobileMenuOpen(false); }}
          user={user}
          profile={profile}
          isOnline={isOnline}
          onLogout={handleLogout}
        />
      </div>

      {/* Content area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <header style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '1rem 1.5rem',
          background: 'rgba(15,23,42,0.8)', borderBottom: '1px solid rgba(51,65,85,0.5)',
          backdropFilter: 'blur(10px)', zIndex: 10, flexShrink: 0
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#3b82f6' }}>
            <h1 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, letterSpacing: 1 }}>⬡ UPLINE</h1>
            <span style={{
              padding: '2px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700,
              background: isOnline ? 'rgba(16,185,129,0.15)' : 'rgba(99,102,241,0.15)',
              border: `1px solid ${isOnline ? 'rgba(16,185,129,0.3)' : 'rgba(99,102,241,0.3)'}`,
              color: isOnline ? '#6ee7b7' : '#818cf8'
            }}>{isOnline ? 'ONLINE' : 'OFFLINE'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button onClick={() => setCurrentMode('EMERGENCY')} style={{
              background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)',
              color: '#fca5a5', padding: '0.375rem 0.875rem', borderRadius: 8,
              cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, fontFamily: 'inherit'
            }}>🚨 SOS</button>
            <div style={{ color: '#64748b', fontSize: '0.85rem' }}>
              {profile?.name || user.username}
            </div>
          </div>
        </header>

        {/* Dashboard */}
        <main style={{ flex: 1, overflow: 'auto', padding: '1rem' }}>
          {isOnline ? (
            <OnlineDashboard
              user={user}
              profile={profile}
              triageResult={triageResult}
              symptoms={symptoms}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />
          ) : (
            <OfflineDashboard
              user={user}
              profile={profile}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
