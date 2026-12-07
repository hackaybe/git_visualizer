import React, { Suspense, useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera, Text, Html } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useUniverseData } from '../hooks/useUniverseData';
import DeveloperStar from './DeveloperStar';
import RepoPlanet from './RepoPlanet';
import CommitFlow from './CommitFlow';
import RepoDetailsOverlay from './RepoDetailsOverlay';

const CameraController = ({ selectedRepo, controlsRef }) => {
  useFrame((state) => {
    if (!controlsRef.current) return;

    if (selectedRepo && selectedRepo.physics) {
      const radius = Number(selectedRepo.physics.radius) || 35;
      const velocity = Number(selectedRepo.physics.velocity) || 0;
      const initialAngle = Number(selectedRepo.physics.initialAngle) || 0;
      
      const t = state.clock.getElapsedTime() * velocity + initialAngle;
      const targetPos = new THREE.Vector3(
        Math.cos(t) * radius,
        0,
        Math.sin(t) * radius
      );

      if (!isNaN(targetPos.x) && !isNaN(targetPos.z)) {
        controlsRef.current.target.lerp(targetPos, 0.1);
      }
    } else {
      controlsRef.current.target.lerp(new THREE.Vector3(0, 0, 0), 0.05);
    }
  });
  return null;
};

const IntroRig = ({ controlsRef, maxRadius }) => {
  const [canStart, setCanStart] = useState(false);
  const introFinished = useRef(false);
  const initialized = useRef(false);

  useFrame((state) => {
    // 1. Await OrbitControls native mounting frame
    if (!initialized.current && controlsRef.current) {
        const startY = (maxRadius || 275) + 800; 
        const startZ = (maxRadius || 275) + 1500; 
        controlsRef.current.object.position.set(0, startY, startZ);
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
        
        initialized.current = true;
        setTimeout(() => setCanStart(true), 400);
        return;
    }

    // 2. Execute cinematic lerp once unlocked
    if (canStart && !introFinished.current && controlsRef.current) {
        state.camera.position.lerp(new THREE.Vector3(0, 40, 80), 0.035);
        controlsRef.current.target.lerp(new THREE.Vector3(0, 0, 0), 0.05);
        
        if (state.camera.position.distanceTo(new THREE.Vector3(0, 40, 80)) < 2.0) {
            introFinished.current = true;
        }
    }
  });

  return null;
};

const parseGithubTarget = (raw) => {
  let cleaned = raw.trim().replace(/\.git$/i, '').replace(/\/+$/, '');
  if (!cleaned) return '';
  if (cleaned.includes('github.com/')) {
    cleaned = cleaned.split('github.com/')[1];
  }
  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]}/${parts[1]}`;
  }
  return parts[0] || '';
};

const Universe = ({ onStartScan }) => {
  const [target, setTarget] = useState(() => {
     const params = new URLSearchParams(window.location.search);
     return params.get('repo') || params.get('user') || null;
  });
  const [inputValue, setInputValue] = useState('');
  
  const { developer, repos, loading, error, maxRadius } = useUniverseData(target);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const controlsRef = useRef();

  const handleStartScan = () => {
      const parsedTarget = parseGithubTarget(inputValue);
      if (parsedTarget) {
          if (onStartScan) onStartScan();
          setTarget(parsedTarget);
          const newUrl = new URL(window.location);
          newUrl.searchParams.delete('user');
          newUrl.searchParams.delete('repo');
          newUrl.searchParams.set(parsedTarget.includes('/') ? 'repo' : 'user', parsedTarget);
          window.history.pushState({}, '', newUrl);
      }
  };

  useEffect(() => {
      const handleKeyDown = (e) => {
          if (e.key === 'Shift' && controlsRef.current) {
              controlsRef.current.mouseButtons.LEFT = THREE.MOUSE.PAN;
          }
      };
      const handleKeyUp = (e) => {
          if (e.key === 'Shift' && controlsRef.current) {
              controlsRef.current.mouseButtons.LEFT = THREE.MOUSE.ROTATE;
          }
      };
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      return () => {
          window.removeEventListener('keydown', handleKeyDown);
          window.removeEventListener('keyup', handleKeyUp);
      };
  }, []);

  // Full Screen Intro Dialog
  if (!target) {
      return (
          <div style={{
              width: '100vw', height: '100vh', background: '#050505',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: '"SF Mono", "Courier New", Courier, monospace',
              color: '#88aadd', backgroundImage: 'radial-gradient(circle at center, #112 0%, #050505 100%)'
          }}>
              <div style={{
                  background: 'rgba(2, 6, 12, 0.9)',
                  padding: '40px',
                  border: '1px solid rgba(136, 170, 221, 0.3)',
                  clipPath: 'polygon(30px 0, 100% 0, 100% calc(100% - 30px), calc(100% - 30px) 100%, 0 100%, 0 30px)',
                  width: '450px',
                  boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
                  display: 'flex', flexDirection: 'column', gap: '20px'
              }}>
                  <div style={{ fontSize: '10px', letterSpacing: '4px', color: '#4cc9f0' }}>// SYSTEM BOOT_SEQUENCE</div>
                  <h1 style={{ margin: 0, color: '#fff', fontSize: '24px', letterSpacing: '2px' }}>INITIALIZE LINK</h1>
                  <p style={{ margin: 0, fontSize: '11px', lineHeight: '1.6', color: '#6688aa' }}>
                      Enter a target GitHub repository URL or owner/repo (or username) to establish a visual data link and render the orbital mechanics.
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                      <span style={{ fontSize: '10px' }}>[ TARGET_REPOSITORY ]</span>
                      <input 
                          type="text" 
                          placeholder="e.g. https://github.com/facebook/react"
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleStartScan()}
                          style={{
                              background: 'rgba(0,0,0,0.5)',
                              border: '1px solid rgba(255,255,255,0.2)',
                              color: '#fff', padding: '12px 16px',
                              fontFamily: 'inherit', outline: 'none', fontSize: '14px'
                          }}
                          autoFocus
                      />
                  </div>
                  
                  <button 
                      onClick={handleStartScan}
                      style={{
                          background: 'rgba(76, 201, 240, 0.1)',
                          border: '1px solid #4cc9f0',
                          color: '#4cc9f0',
                          padding: '12px', cursor: 'pointer',
                          fontFamily: 'inherit', letterSpacing: '2px',
                          marginTop: '10px', transition: '0.2s'
                      }}
                      onMouseOver={(e) => { e.target.style.background = 'rgba(76, 201, 240, 0.2)'; e.target.style.color = '#fff'; }}
                      onMouseOut={(e) => { e.target.style.background = 'rgba(76, 201, 240, 0.1)'; e.target.style.color = '#4cc9f0'; }}
                  >
                      [ INITIATE SCAN ]
                  </button>

                  <div style={{
                      marginTop: '20px',
                      paddingTop: '20px',
                      borderTop: '1px solid rgba(136, 170, 221, 0.1)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                  }}>
                      <div style={{ fontSize: '9px', fontWeight: 'bold', letterSpacing: '2px', color: '#fff', opacity: 0.8 }}>DEVELOPED_BY: CHARAN RAJ B</div>
                      <a 
                          href="https://www.linkedin.com/in/charan-raj-a315ab251/"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                              fontSize: '9px',
                              color: '#4cc9f0',
                              textDecoration: 'none',
                              letterSpacing: '1px',
                              opacity: 0.6,
                              transition: '0.3s'
                          }}
                          onMouseOver={(e) => { e.target.style.opacity = '1'; e.target.style.textDecoration = 'underline'; }}
                          onMouseOut={(e) => { e.target.style.opacity = '0.6'; e.target.style.textDecoration = 'none'; }}
                      >
                          [ LINKEDIN ]
                      </a>
                  </div>
              </div>
          </div>
      );
  }

  // Handle Full Page states
  if (loading) return <div style={{ color: '#4cc9f0', padding: '40px', fontFamily: '"SF Mono", "Courier New", Courier, monospace', textTransform: 'uppercase', height: '100vh', background: '#050505', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', letterSpacing: '2px' }}>INITIALIZING SCAN // AWAITING TELEMETRY...</div>;
  if (!developer && !error) return null;

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#050505', position: 'relative' }}>
      
      {/* Global Escape Protocol (Bottom-Left) */}
      {!loading && (
          <button 
            onClick={() => window.location.href = '/'}
            style={{
                position: 'absolute',
                bottom: '40px',
                left: '40px',
                zIndex: 3000,
                background: 'rgba(255, 51, 102, 0.08)',
                border: '1px solid rgba(255, 51, 102, 0.4)',
                color: '#ff3366',
                padding: '10px 16px',
                fontFamily: '"SF Mono", "Courier New", Courier, monospace',
                fontSize: '10px',
                letterSpacing: '2px',
                cursor: 'pointer',
                clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0 calc(100% - 10px))',
                transition: '0.2s'
            }}
            onMouseOver={(e) => { e.target.style.background = 'rgba(255, 51, 102, 0.2)'; e.target.style.color = '#fff'; }}
            onMouseOut={(e) => { e.target.style.background = 'rgba(255, 51, 102, 0.08)'; e.target.style.color = '#ff3366'; }}
          >
            [ DISCONNECT_LINK ]
          </button>
      )}

      {/* UI Interaction Layer */}
      {!error && <RepoDetailsOverlay 
        repo={selectedRepo} 
        onClose={() => setSelectedRepo(null)} 
      />}

      <Canvas shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <PerspectiveCamera makeDefault position={error ? [0, 0, 100] : [0, (maxRadius || 275) + 800, (maxRadius || 275) + 1500]} far={5000} fov={50} />
        <color attach="background" args={['#050505']} />
        
        {/* Inner Space Dust (Core Frame) */}
        <Stars radius={(maxRadius || 275) + 25} depth={60} count={8000} factor={7} saturation={0} fade speed={1.5} />
        
        {/* Extreme Deep Space Background (Outer Sphere 1) */}
        <Stars radius={(maxRadius || 275) + 250} depth={100} count={5000} factor={10} saturation={0.8} fade speed={0.5} />
        
        {/* Floating Mid-Ground Dust (Outer Sphere 2) */}
        <Stars radius={(maxRadius || 275) + 80} depth={40} count={3000} factor={5} saturation={0.3} fade speed={2.5} />

        <ambientLight intensity={error ? 0.8 : 0.15} />

        {error ? (
          <Html center>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '20px',
              fontFamily: '"SF Mono", "Courier New", Courier, monospace',
              color: '#ff3366',
              textAlign: 'center',
              width: '400px',
              userSelect: 'none'
            }}>
              <div style={{ fontSize: '18px', letterSpacing: '8px', fontWeight: 'bold' }}>{error === '403_RATE_LIMIT' ? 'API_EXHAUSTED' : 'TARGET_NOT_FOUND'}</div>
              <div style={{ fontSize: '10px', opacity: 0.6, letterSpacing: '2px' }}>SYSTEM HALTED // DATA_LINK_BROKEN</div>
              <button 
                onClick={() => window.location.href = '/'}
                style={{
                  background: 'rgba(255, 51, 102, 0.1)',
                  border: '1px solid #ff3366',
                  color: '#ff3366',
                  padding: '10px 24px',
                  cursor: 'pointer',
                  letterSpacing: '2px',
                  fontSize: '11px',
                  marginTop: '10px',
                  transition: '0.2s'
                }}
                onMouseOver={(e) => { e.target.style.background = 'rgba(255, 51, 102, 0.2)'; e.target.style.color = '#fff'; }}
                onMouseOut={(e) => { e.target.style.background = 'rgba(255, 51, 102, 0.1)'; e.target.style.color = '#ff3366'; }}
              >
                [ SEE OTHER USER ]
              </button>
            </div>
          </Html>
        ) : (
          <>
            <pointLight position={[0, 0, 0]} intensity={1.5} color={developer?.starProps?.color || "#ffffff"} />
            <pointLight position={[0, 0, 0]} intensity={3.5} color="#ffffff" decay={0} distance={500} />

            <IntroRig controlsRef={controlsRef} maxRadius={maxRadius} />
            <CameraController selectedRepo={selectedRepo} controlsRef={controlsRef} />

            <Suspense fallback={null}>
              <DeveloperStar 
                scale={developer.starProps.size} 
                color={developer.starProps.color} 
                ageInMonths={developer.ageInMonths}
                starProps={developer.starProps}
              />
            </Suspense>

            <Suspense fallback={null}>
              {repos && repos.map((repo) => (
                <React.Fragment key={repo.id}>
                  <RepoPlanet repo={repo} onSelect={setSelectedRepo} />
                  {repo.physics && (
                    <CommitFlow 
                        radius={repo.physics.radius} 
                        velocity={repo.physics.velocity} 
                        initialAngle={repo.physics.initialAngle}
                        density={Math.min(50, (repo.totalCommits || 0) / 4)}
                    />
                  )}
                </React.Fragment>
              ))}
            </Suspense>
          </>
        )}

        <OrbitControls 
          ref={controlsRef}
          enableDamping 
          dampingFactor={0.05} 
          maxDistance={(maxRadius || 275) + 2000} 
          minDistance={10}
        />

        <EffectComposer disableNormalPass>
          <Bloom 
             luminanceThreshold={0.2} 
             mipmapBlur 
             intensity={1.5} 
             radius={0.4}
          />
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default Universe;
