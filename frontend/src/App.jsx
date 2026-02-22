import { useState } from 'react';
import PeaceMode from './components/PeaceMode';
import EmergencyMode from './components/EmergencyMode';
import './App.css';

function App() {
  const [currentMode, setCurrentMode] = useState('PEACE'); // 'PEACE' | 'EMERGENCY'

  return (
    <div className={`app-container ${currentMode === 'EMERGENCY' ? 'emergency-theme' : 'peace-theme'}`}>
      {currentMode === 'PEACE' ? (
        <PeaceMode onTriggerEmergency={() => setCurrentMode('EMERGENCY')} />
      ) : (
        <EmergencyMode onDisarm={() => setCurrentMode('PEACE')} />
      )}
    </div>
  );
}

export default App;
