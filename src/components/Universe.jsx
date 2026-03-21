import React, { Suspense, useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera } from '@react-three/drei';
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

const Universe = () => {
  const { developer, repos } = useUniverseData();
  const [selectedRepo, setSelectedRepo] = useState(null);
  const controlsRef = useRef();

  if (!developer) return <div style={{ color: 'white', padding: '20px' }}>Loading Physics Engine...</div>;

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#050505', position: 'relative' }}>
      {/* UI Interaction Layer */}
      <RepoDetailsOverlay 
        repo={selectedRepo} 
        onClose={() => setSelectedRepo(null)} 
      />

      <Canvas shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <PerspectiveCamera makeDefault position={[0, 40, 80]} fov={50} />
        <color attach="background" args={['#050505']} />
        
        <Stars radius={300} depth={60} count={10000} factor={7} saturation={0} fade speed={1} />
        <ambientLight intensity={0.15} />
        <pointLight position={[0, 0, 0]} intensity={1.5} color={developer?.starProps?.color || "#ffffff"} />
        <pointLight position={[0, 0, 0]} intensity={3.5} color="#ffffff" decay={0} distance={500} />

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
              <RepoPlanet 
                repo={repo} 
                onSelect={setSelectedRepo}
              />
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

        <OrbitControls 
          ref={controlsRef}
          enableDamping 
          dampingFactor={0.05} 
          maxDistance={300} 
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
