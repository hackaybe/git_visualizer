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

  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);

  const urlParams = new URL(window.location).searchParams;
  const currentRepo = urlParams.get('repo');
  const currentUser = urlParams.get('user');
  const currentTarget = currentRepo || currentUser;
  const isRepoTarget = Boolean(currentRepo || (currentTarget && currentTarget.includes('/')));
  const shareParam = isRepoTarget ? `repo=${currentTarget}` : `user=${currentTarget}`;
  const isDirectEntry = Boolean(currentTarget);

  const handleShare = () => {
    const shareUrl = `https://gitspacevisualizer.vercel.app/?${shareParam}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setShowShare(true);
    setTimeout(() => {
      setCopied(false);
      setShowShare(false);
    }, 3000);
  };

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
          <div style={{ 
            marginBottom: '15px', 
            paddingBottom: '10px', 
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            color: '#4cc9f0',
            fontSize: '9px',
            letterSpacing: '2px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{ 
                width: '6px', height: '6px', background: '#4cc9f0', borderRadius: '50%',
                boxShadow: '0 0 8px #4cc9f0',
                animation: 'blink 1s ease-in-out infinite'
            }}></span>
            MISSION_INFO: SELECT_PLANETS_FOR_DATA_LOGS
          </div>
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

        {/* Dynamic Operator Info (Top-Right) */}
        {currentTarget && (
          <div style={{
            position: 'absolute',
            top: '40px',
            right: '40px',
            textAlign: 'right',
            pointerEvents: 'auto',
            fontFamily: '"SF Mono", "Courier New", Courier, monospace',
            userSelect: 'none',
            zIndex: 100
          }}>
            <div style={{ fontSize: '10px', color: '#4cc9f0', letterSpacing: '2px', opacity: 0.6, marginBottom: '4px' }}>
              {isRepoTarget ? 'TARGET_REPOSITORY' : 'CURRENT_OPERATOR'}
            </div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', letterSpacing: '4px', color: '#fff', textTransform: 'uppercase' }}>{currentTarget}</div>
            
            <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end', marginTop: '10px' }}>
              <a 
                href={`https://github.com/${currentTarget}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: '9px',
                  color: '#4cc9f0',
                  textDecoration: 'none',
                  letterSpacing: '2px',
                  border: '1px solid rgba(76, 201, 240, 0.3)',
                  padding: '4px 8px',
                  transition: '0.2s'
                }}
                onMouseOver={(e) => { e.target.style.background = 'rgba(76, 201, 240, 0.1)'; e.target.style.color = '#fff'; }}
                onMouseOut={(e) => { e.target.style.background = 'transparent'; e.target.style.color = '#4cc9f0'; }}
              >
                {isRepoTarget ? '[ GITHUB_REPO ]' : '[ GITHUB_PROFILE ]'}
              </a>
              <button 
                onClick={handleShare}
                style={{
                  fontSize: '9px',
                  color: '#fff',
                  background: 'rgba(76, 201, 240, 0.2)',
                  border: '1px solid #4cc9f0',
                  padding: '4px 12px',
                  cursor: 'pointer',
                  letterSpacing: '2px',
                  transition: '0.2s',
                  fontFamily: 'inherit'
                }}
                onMouseOver={(e) => { e.target.style.background = '#4cc9f0'; e.target.style.color = '#000'; }}
                onMouseOut={(e) => { e.target.style.background = 'rgba(76, 201, 240, 0.2)'; e.target.style.color = '#fff'; }}
              >
                [ SHARE_LINK ]
              </button>
            </div>
          </div>
        )}

        {/* Share Success Overlay */}
        {showShare && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'rgba(2, 6, 12, 0.98)',
            border: '2px solid #4cc9f0',
            padding: '40px 60px',
            zIndex: 10000,
            textAlign: 'center',
            backdropFilter: 'blur(15px)',
            boxShadow: '0 0 150px rgba(76, 201, 240, 0.3)',
            clipPath: 'polygon(20px 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%, 0 20px)',
            pointerEvents: 'auto'
          }}>
            <div style={{ color: '#4cc9f0', fontSize: '10px', letterSpacing: '5px', marginBottom: '20px' }}>SYSTEM_DISPATCH_SUCCESS</div>
            <div style={{ color: '#fff', fontSize: '16px', letterSpacing: '2px', fontWeight: 'bold' }}>LINK_ACQUIRED</div>
            
            <div style={{ 
                marginTop: '25px', 
                background: 'rgba(255,255,255,0.05)', 
                padding: '12px 20px',
                border: '1px dashed rgba(76, 201, 240, 0.4)',
                display: 'flex',
                alignItems: 'center',
                gap: '15px'
            }}>
                <code style={{ color: 'rgba(76, 201, 240, 0.8)', fontSize: '11px', letterSpacing: '1px' }}>
                    {`https://gitspacevisualizer.vercel.app/?${shareParam}`}
                </code>
                <button 
                    onClick={() => {
                        navigator.clipboard.writeText(`https://gitspacevisualizer.vercel.app/?${shareParam}`);
                        setCopied(true);
                    }}
                    style={{
                        background: '#4cc9f0',
                        color: '#000',
                        border: 'none',
                        padding: '6px 12px',
                        fontSize: '9px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        letterSpacing: '1px'
                    }}
                >
                    {copied ? 'COPIED' : 'COPY'}
                </button>
            </div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '9px', marginTop: '15px', letterSpacing: '2px' }}>DISPATCH_TARGET: UNIVERSAL_ACCESS</div>
          </div>
        )}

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
