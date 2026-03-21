import React from 'react';
import Universe from './components/Universe';
import './index.css';

function App() {
  return (
    <div className="app-container">
      <Universe />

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
          <p>F = G (m₁m₂) / r² | Real-time Git Journey</p>
        </footer>

        {/* Top-Right Identity Badge */}
        <div style={{
          position: 'absolute',
          top: '40px',
          right: '40px',
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          pointerEvents: 'auto',
          fontFamily: '"SF Mono", "Courier New", Courier, monospace',
          userSelect: 'none'
        }}>
          <div style={{
            fontSize: '11px',
            fontWeight: 'bold',
            letterSpacing: '3px',
            color: '#fff'
          }}>
            CHARAN RAJ B
          </div>
          <div style={{ width: '1px', height: '12px', background: 'rgba(255,255,255,0.2)' }}></div>
          <a
            href="https://www.linkedin.com/in/charan-raj-a315ab251/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize: '9px',
              color: '#4cc9f0',
              textDecoration: 'none',
              letterSpacing: '2px',
              opacity: 0.7,
              transition: '0.3s'
            }}
            onMouseOver={(e) => { e.target.style.opacity = '1'; e.target.style.textDecoration = 'underline'; }}
            onMouseOut={(e) => { e.target.style.opacity = '0.7'; e.target.style.textDecoration = 'none'; }}
          >
            [ VIEW_LINKEDIN ]
          </a>
        </div>
      </div>
    </div>
  );
}

export default App;
