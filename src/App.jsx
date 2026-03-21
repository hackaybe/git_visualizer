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
      </div>
    </div>
  );
}

export default App;
