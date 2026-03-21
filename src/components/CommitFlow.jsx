import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const CommitFlow = ({ radius, velocity, initialAngle, density = 50 }) => {
  const pointsRef = useRef();

  const particleData = useMemo(() => {
    const positions = new Float32Array(density * 3);
    const progress = new Float32Array(density);
    const speed = new Float32Array(density);
    const size = new Float32Array(density);

    for (let i = 0; i < density; i++) {
      progress[i] = Math.random();
      speed[i] = 0.005 + Math.random() * 0.01;
      size[i] = 0.1 + Math.random() * 0.2;
    }

    return { positions, progress, speed, size };
  }, [density]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const positions = pointsRef.current.geometry.attributes.position.array;

    for (let i = 0; i < density; i++) {
      particleData.progress[i] += particleData.speed[i];
      if (particleData.progress[i] > 1) particleData.progress[i] = 0;

      const angle = (particleData.progress[i] * Math.PI * 2) + initialAngle + (state.clock.getElapsedTime() * velocity);
      
      positions[i * 3] = Math.cos(angle) * (radius + (Math.random() - 0.5) * 0.2);
      positions[i * 3 + 1] = (Math.random() - 0.5) * 0.2;
      positions[i * 3 + 2] = Math.sin(angle) * (radius + (Math.random() - 0.5) * 0.2);
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute 
          attach="attributes-position" 
          count={density} 
          array={particleData.positions} 
          itemSize={3} 
        />
      </bufferGeometry>
      <pointsMaterial 
        size={0.15} 
        color="#4cc9f0" 
        transparent 
        opacity={0.8} 
        blending={THREE.AdditiveBlending} 
        sizeAttenuation 
      />
    </points>
  );
};

export default CommitFlow;
