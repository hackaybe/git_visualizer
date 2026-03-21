import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';

const ContributorMoon = ({ moon, parentMass }) => {
  const moonRef = useRef();
  const { radius, velocity, initialAngle, mass } = moon.physics;

  const orbitPathPoints = useMemo(() => {
    const points = [];
    for (let i = 0; i <= 32; i++) {
        const angle = (i / 32) * Math.PI * 2;
        points.push([Math.cos(angle) * radius, 0, Math.sin(angle) * radius]);
    }
    return points;
  }, [radius]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * velocity + initialAngle;
    if (moonRef.current) {
      moonRef.current.position.x = Math.cos(t) * radius;
      moonRef.current.position.z = Math.sin(t) * radius;
      moonRef.current.rotation.y += 0.05;
    }
  });

  const moonSize = Math.max(0.1, mass * 0.05);

  return (
    <>
      <Line 
        points={orbitPathPoints} 
        color="#888" 
        lineWidth={0.3} 
        transparent 
        opacity={0.15} 
      />
      <mesh ref={moonRef} castShadow receiveShadow>
        <sphereGeometry args={[moonSize, 16, 16]} />
        <meshStandardMaterial 
          color="#888" 
          emissive="#fff"
          emissiveIntensity={0.02}
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>
    </>
  );
};

export default ContributorMoon;
