import React, { useEffect, useState } from 'react';

const RepoDetailsOverlay = ({ repo, onClose }) => {
  const [glitch, setGlitch] = useState(false);
  const [realCommits, setRealCommits] = useState(null);
  const [realBranches, setRealBranches] = useState(null);
  const [loadingApi, setLoadingApi] = useState(false);

  useEffect(() => {
    if (!repo) return;
    setGlitch(true);
    setRealCommits(repo.mainCommits);
    setRealBranches(repo.branches);
    const t = setTimeout(() => setGlitch(false), 300);
    return () => clearTimeout(t);
  }, [repo]);

  useEffect(() => {
    if (!repo || !repo.ownerLogin) return;

    let isMounted = true;
    const fetchRealData = async () => {
        setLoadingApi(true);
        const token = import.meta.env.VITE_GITHUB_TOKEN;
        const headers = token ? { 'Authorization': `token ${token}` } : {};

        try {
            const commitRes = await fetch(`https://api.github.com/repos/${repo.ownerLogin}/${repo.name}/commits?per_page=1&sha=${repo.defaultBranch}`, { headers });
            if (commitRes.ok && isMounted) {
                const linkHeader = commitRes.headers.get('link');
                if (linkHeader) {
                    const match = linkHeader.match(/page=(\d+)>; rel="last"/);
                    if (match) setRealCommits(parseInt(match[1]));
                } else {
                    const data = await commitRes.json();
                    if (data.length > 0) setRealCommits(1);
                    else setRealCommits(0);
                }
            }

            const branchRes = await fetch(`https://api.github.com/repos/${repo.ownerLogin}/${repo.name}/branches?per_page=1`, { headers });
            if (branchRes.ok && isMounted) {
                const linkHeader = branchRes.headers.get('link');
                if (linkHeader) {
                    const match = linkHeader.match(/page=(\d+)>; rel="last"/);
                    if (match) setRealBranches(parseInt(match[1]));
                } else {
                    const data = await branchRes.json();
                    if (data.length > 0) setRealBranches(1);
                }
            }
        } catch (e) {} finally {
            if (isMounted) setLoadingApi(false);
        }
    };
    fetchRealData();
    
    return () => { isMounted = false; };
  }, [repo]);

  if (!repo) return null;

  return (
    <div style={{
      position: 'absolute',
      top: '40px',
      right: '40px',
      width: '460px',
      maxHeight: 'calc(100vh - 80px)',
      display: 'flex',
      flexDirection: 'column',
      background: 'rgba(2, 6, 12, 0.95)',
      color: '#e0e6ed',
      fontFamily: '"SF Mono", "Courier New", Courier, monospace',
      zIndex: 2000,
      textTransform: 'uppercase',
      boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)',
      clipPath: 'polygon(30px 0, 100% 0, 100% calc(100% - 30px), calc(100% - 30px) 100%, 0 100%, 0 30px)',
      border: `1px solid rgba(${parseInt(repo.color.slice(1,3), 16)}, ${parseInt(repo.color.slice(3,5), 16)}, ${parseInt(repo.color.slice(5,7), 16)}, 0.3)`,
      borderRight: `2px solid ${repo.color}`,
      borderLeft: `2px solid ${repo.color}`,
      overflow: 'hidden',
      animation: 'hudInit 0.4s cubic-bezier(0.1, 1, 0.3, 1)'
    }}>
      <style>{`
        @keyframes hudInit {
          from { transform: translateX(60px) scale(0.95); opacity: 0; filter: contrast(2); }
          to { transform: translateX(0) scale(1); opacity: 1; filter: contrast(1); }
        }
        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .hud-scanline {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background: linear-gradient(to bottom, transparent, rgba(255,255,255,0.05) 50%, transparent);
          animation: scanline 4s linear infinite;
          pointer-events: none;
        }
        .scifi-btn {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.2);
          padding: 6px 12px;
          cursor: pointer;
          font-family: inherit;
          color: #88aadd;
          font-size: 10px;
          transition: all 0.2s;
          letter-spacing: 2px;
          position: relative;
          overflow: hidden;
        }
        .scifi-btn::before {
          content: '';
          position: absolute;
          top: 0; left: -100%; width: 100%; height: 100%;
          background: ${repo.color};
          transition: left 0.2s;
          z-index: -1;
        }
        .scifi-btn:hover::before {
          left: 0;
        }
        .scifi-btn:hover {
          color: #000;
          font-weight: bold;
          border-color: ${repo.color};
        }
        .grid-bg {
           background-image: linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
                             linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
           background-size: 20px 20px;
        }
        .glitch {
           filter: opacity(0.8) hue-rotate(90deg) contrast(1.5);
           transform: translateX(-2px);
        }
        .hex-bg {
          background: repeating-linear-gradient(45deg, rgba(255,255,255,0.02) 0, rgba(255,255,255,0.02) 2px, transparent 2px, transparent 4px);
        }
        .scrollable-content::-webkit-scrollbar {
          width: 4px;
        }
        .scrollable-content::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
        }
        .scrollable-content::-webkit-scrollbar-thumb {
          background: ${repo.color};
          border-radius: 4px;
        }
      `}</style>
      
      <div className="hud-scanline"></div>

      {/* Top Deco/Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', background: 'rgba(0,0,0,0.5)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
             <div style={{ width: '8px', height: '8px', background: repo.color, animation: 'blink 1s infinite step-end' }}></div>
             <span style={{ fontSize: '10px', color: '#557799', letterSpacing: '2px' }}>SYS.LINK.ESTABLISHED</span>
          </div>
          <button className="scifi-btn" onClick={onClose}>[ ABORT ]</button>
      </div>

      {/* Hero Header */}
      <div className={`grid-bg ${glitch ? 'glitch' : ''}`} style={{ padding: '30px 24px', position: 'relative' }}>
        <div style={{ fontSize: '10px', color: repo.color, marginBottom: '8px', letterSpacing: '4px', fontWeight: 'bold' }}>
          // DESIGNATION: TARGET_ACQUIRED
        </div>
        <h2 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', letterSpacing: '2px', color: '#fff', textShadow: `0 0 10px ${repo.color}88` }}>
          {repo.name}
        </h2>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '9px', color: '#557799', letterSpacing: '2px' }}>PRIMARY_LANG</span>
                <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '12px', marginTop: '4px' }}>{repo.language}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'right' }}>
                <span style={{ fontSize: '9px', color: '#557799', letterSpacing: '2px' }}>LAST_SYNC</span>
                <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '12px', marginTop: '4px' }}>{repo.lastCommit}</span>
            </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="scrollable-content" style={{ padding: '24px', background: 'rgba(255,255,255,0.02)', overflowY: 'auto', flex: 1 }}>
        
        <div style={{ borderLeft: `2px solid ${repo.color}`, paddingLeft: '16px', marginBottom: '30px' }}>
            <p style={{ margin: 0, fontSize: '12px', color: '#88aadd', lineHeight: '1.6', textTransform: 'none' }}>
            {repo.description}
            </p>
        </div>

        {/* Technical Readout Grid */}
        <div style={{ marginBottom: '30px' }}>
            <div style={{ fontSize: '10px', color: '#fff', marginBottom: '16px', letterSpacing: '3px', borderBottom: `1px solid ${repo.color}55`, paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '4px', height: '4px', background: '#fff' }}></div> 
              TELEMETRY_DATA_STREAMS
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', fontSize: '11px' }}>
                <div style={{ borderLeft: '2px solid rgba(255,255,255,0.1)', paddingLeft: '8px' }}>
                    <div style={{ color: '#557799', marginBottom: '8px', letterSpacing: '1px' }}>
                        [TOTAL_COMMITS]
                    </div>
                    <div style={{ color: '#fff', fontSize: '20px', fontWeight: 'bold' }}>
                        {loadingApi ? <span style={{ opacity: 0.5, animation: 'blink 1s infinite' }}>[WAIT]</span> : realCommits}
                    </div>
                </div>

                <div style={{ borderLeft: '2px solid rgba(255,255,255,0.1)', paddingLeft: '8px' }}>
                    <div style={{ color: '#557799', marginBottom: '8px', letterSpacing: '1px' }}>
                        [STARS]
                    </div>
                    <div style={{ color: '#fff', fontSize: '20px', fontWeight: 'bold' }}>
                        {repo.stars !== undefined ? repo.stars : Math.floor(repo.mainCommits * 4.5)}
                    </div>
                </div>

                <div style={{ borderLeft: '2px solid rgba(255,255,255,0.1)', paddingLeft: '8px' }}>
                    <div style={{ color: '#557799', marginBottom: '8px', letterSpacing: '1px' }}>
                        [FORKS]
                    </div>
                    <div style={{ color: '#fff', fontSize: '20px', fontWeight: 'bold' }}>
                        {repo.forks !== undefined ? repo.forks : Math.floor(repo.mainCommits * 0.8)}
                    </div>
                </div>

                <div style={{ borderLeft: '2px solid rgba(255,255,255,0.1)', paddingLeft: '8px' }}>
                    <div style={{ color: '#557799', marginBottom: '8px', letterSpacing: '1px' }}>
                        [BRANCHES]
                    </div>
                    <div style={{ color: '#fff', fontSize: '20px', fontWeight: 'bold' }}>
                        {loadingApi ? <span style={{ opacity: 0.5, animation: 'blink 1s infinite' }}>[WAIT]</span> : realBranches}
                    </div>
                </div>
            </div>
        </div>

        {/* Tags Array */}
        <div style={{ marginBottom: '30px' }}>
          <div style={{ fontSize: '9px', color: '#557799', marginBottom: '12px', letterSpacing: '2px' }}>// PARSED_METADATA_MODULES</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {repo.tags.map(tag => (
                <div key={tag} className="hex-bg" style={{ 
                    padding: '4px 8px', 
                    border: '1px solid rgba(255,255,255,0.15)', 
                    fontSize: '9px', 
                    color: '#fff',
                    letterSpacing: '1px'
                }}>
                {tag}
                </div>
            ))}
          </div>
        </div>

        {/* Contributor List */}
        <div>
          <div style={{ fontSize: '10px', color: '#fff', marginBottom: '16px', letterSpacing: '3px', borderBottom: `1px solid ${repo.color}55`, paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '4px', height: '4px', background: '#fff' }}></div> 
              DETECTED_SATELLITES
          </div>
          {repo.moons.length > 0 ? repo.moons.map(moon => (
            <div key={moon.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '11px', alignItems: 'center', background: 'rgba(0,0,0,0.3)', padding: '6px 12px', borderLeft: `2px solid ${repo.color}88` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                 <span style={{ color: '#88aadd', fontSize: '9px' }}>ID_{moon.id.toString().padStart(3, '0')}</span>
                 <span style={{ color: '#fff', fontWeight: 'bold' }}>{moon.name}</span>
              </div>
              <span style={{ color: repo.color, fontWeight: 'bold' }}>[{moon.commits}]_CMD</span>
            </div>
          )) : (
            <div style={{ color: '#557799', fontSize: '10px', letterSpacing: '2px' }}>[ NO SATELLITES DETECTED IN ORBIT ]</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RepoDetailsOverlay;
