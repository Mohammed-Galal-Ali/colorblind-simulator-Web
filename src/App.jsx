import React, { useState } from "react";
import Simulator from "./components/Simulator";

export default function App() {
  // mode can be: null (menu), 'simulate', or 'correct'
  const [mode, setMode] = useState(null);

  return (
    <div className="app">
      <h1>Colorblind Assistant</h1>
      
      {/* 1. MENU: If no mode is selected, show buttons */}
      {!mode && (
        <div className="controls" style={{ alignItems: 'center', gap: '2rem', padding: '3rem' }}>
          <h2>Choose a Mode</h2>
          <div className="row">
            <button 
              onClick={() => setMode('simulate')}
              style={{ padding: '15px 30px', fontSize: '1.2rem', cursor: 'pointer', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px' }}
            >
              👁️ Simulator
              <div style={{fontSize: '0.8rem', marginTop: '5px', opacity: 0.8}}>See like a colorblind person</div>
            </button>

            <button 
              onClick={() => setMode('correct')}
              style={{ padding: '15px 30px', fontSize: '1.2rem', cursor: 'pointer', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px' }}
            >
              👓 Corrector
              <div style={{fontSize: '0.8rem', marginTop: '5px', opacity: 0.8}}>Enhance colors for visibility</div>
            </button>
          </div>
        </div>
      )}

      {/* 2. APP: If mode is selected, show the tool */}
      {mode && (
        <div>
          <button 
            onClick={() => setMode(null)} 
            style={{ marginBottom: '15px', padding: '8px 16px', cursor: 'pointer' }}
          >
            ← Back to Menu
          </button>
          {/* Pass the mode down to the Simulator */}
          <Simulator mode={mode} />
        </div>
      )}
    </div>
  );
}