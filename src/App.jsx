import React, { useState, useRef } from 'react';
import Universe from './components/Universe';
import './index.css';

function App() {
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  const startAudio = () => {
    setHasInteracted(true);
    if (audioRef.current && !isMuted) {
      audioRef.current.play().catch(e => console.log("Audio play blocked until interaction."));
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      const newMuteState = !isMuted;
      audioRef.current.muted = newMuteState;
      if (!newMuteState) {
        audioRef.current.play().catch(() => {});
      }
      setIsMuted(newMuteState);
    }
  };

  const urlParams = new URL(window.location).searchParams;
  const isDirectEntry = urlParams.has('user');

  return (
    <div className="app-container" onClick={startAudio}>
      <Universe onStartScan={startAudio} />

      {/* Global Interactive Audio Unlocker (For URL Entry Only) */}
      {isDirectEntry && !hasInteracted && (
          <div style={{
              position: 'absolute',
              top: 0, left: 0, width: '100%', height: '100%',
              background: 'rgba(0,0,0,0.1)',
              zIndex: 9999,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
              backdropFilter: 'blur(2px)'
          }}>
              <div style={{
                  background: 'rgba(2, 6, 12, 0.9)',
                  padding: '20px 40px',
                  border: '1px solid rgba(136, 170, 221, 0.4)',
                  color: '#4cc9f0',
                  fontFamily: '"SF Mono", "Courier New", Courier, monospace',
                  fontSize: '12px',
                  letterSpacing: '4px',
                  textAlign: 'center',
                  boxShadow: '0 0 50px rgba(0,0,0,0.5)',
                  clipPath: 'polygon(15px 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%, 0 15px)'
              }}>
                 SYNC_AUDIO_LINK [ CLICK ANYWHERE ]
              </div>
          </div>
      )}

      {/* Background Audio Engine */}
      <audio 
        ref={audioRef} 
        src="/bg.mp3" 
        autoPlay 
        loop 
        muted={isMuted}
      />

      {/* UI Overlay */}
      <div className="ui-overlay">
        <header>
          <h1>REPO UNIVERSE <span>V2</span></h1>
          <p>Physics-based Git Visualization</p>
          {/* <div style={{ marginTop: '1.5rem', pointerEvents: 'auto' }}>
            <a 
              href="https://charanrajb28.github.io" 
              target="_blank" 
              rel="noopener noreferrer"
              style={{
                color: '#4cc9f0',
                textDecoration: 'none',
                fontSize: '0.8rem',
                letterSpacing: '0.2rem',
                border: '1px solid rgba(76, 201, 240, 0.3)',
                padding: '0.6rem 1.2rem',
                background: 'rgba(76, 201, 240, 0.05)',
                fontFamily: '"SF Mono", "Courier New", Courier, monospace',
                transition: '0.3s',
                display: 'inline-block',
                clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)'
              }}
              onMouseOver={(e) => { e.target.style.background = 'rgba(76, 201, 240, 0.15)'; e.target.style.color = '#fff'; }}
              onMouseOut={(e) => { e.target.style.background = 'rgba(76, 201, 240, 0.05)'; e.target.style.color = '#4cc9f0'; }}
            >
              [ VIEW_PORTFOLIO ]
            </a>
          </div> */}
        </header>

        <div className="legend">
          <div className="legend-item">
            <span className="dot star"></span> Developer Star
          </div>
          <div className="legend-item">
            <span className="dot planet"></span> Repository Planet
          </div>
          <div className="legend-item">
            <span className="dot moon"></span> Contributor Moon
          </div>
        </div>

        <footer>
          <div style={{ pointerEvents: 'auto', marginBottom: '8px' }}>
            <button 
              onClick={toggleMute}
              style={{
                background: 'rgba(76, 201, 240, 0.05)',
                border: '1px solid rgba(76, 201, 240, 0.4)',
                color: '#4cc9f0',
                padding: '4px 12px',
                fontSize: '9px',
                fontFamily: '"SF Mono", "Courier New", Courier, monospace',
                letterSpacing: '2px',
                cursor: 'pointer',
                transition: '0.2s'
              }}
              onMouseOver={(e) => { e.target.style.background = 'rgba(76, 201, 240, 0.2)'; e.target.style.color = '#fff'; }}
              onMouseOut={(e) => { e.target.style.background = 'rgba(76, 201, 240, 0.05)'; e.target.style.color = '#4cc9f0'; }}
            >
              [ {isMuted ? 'UNMUTE_AUDIO' : 'MUTE_AUDIO'} ]
            </button>
          </div>
          <p>F = G (m₁m₂) / r² | Real-time Git Journey</p>
        </footer>

      </div>
    </div>
  );
}

export default App;
