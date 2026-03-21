import React, { useRef, useMemo, Suspense } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Line, Text } from '@react-three/drei';
import ContributorMoon from './ContributorMoon';

const RepoPlanet = ({ repo, onSelect }) => {
  const groupRef = useRef();
  const planetRef = useRef();

  const { radius, velocity, initialAngle, mass } = repo.physics;

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * velocity + initialAngle;
    if (groupRef.current) {
      groupRef.current.position.x = Math.cos(t) * radius;
      groupRef.current.position.z = Math.sin(t) * radius;
    }
    if (planetRef.current) {
      planetRef.current.rotation.y += 0.01;
    }
  });

  const orbitPathPoints = useMemo(() => {
    const points = [];
    for (let i = 0; i <= 64; i++) {
        const angle = (i / 64) * Math.PI * 2;
        points.push([Math.cos(angle) * radius, 0, Math.sin(angle) * radius]);
    }
    return points;
  }, [radius]);

  const targetSize = isNaN(mass) ? 0.8 : mass * 0.15;
  const planetSize = Math.max(0.8, Math.min(targetSize, 4.0));

  return (
    <>
      {/* Orbit Path */}
      <Line 
        points={orbitPathPoints} 
        color="#333" 
        lineWidth={0.5} 
        transparent 
        opacity={0.3} 
      />

      <group ref={groupRef}>
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
            {/* Visual Planet */}
            <mesh ref={planetRef} castShadow receiveShadow>
                <sphereGeometry args={[planetSize, 32, 32]} />
                <meshStandardMaterial 
                    color={repo.color || "#333"} 
                    emissive={repo.isArchived ? '#000' : repo.color || '#4cc9f0'}
                    emissiveIntensity={repo.isArchived ? 0 : 0.2}
                    roughness={0.8}
                    metalness={0.2}
                />
            </mesh>

            {/* Invisible Hitbox for easier Selection */}
            <mesh 
                onPointerDown={(e) => {
                    e.stopPropagation();
                    onSelect(repo);
                }}
                onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
                onPointerOut={() => { document.body.style.cursor = 'auto'; }}
            >
                <sphereGeometry args={[planetSize * 3.0, 16, 16]} />
                <meshBasicMaterial visible={false} />
            </mesh>
            
            {/* Repo Name */}
            <Suspense fallback={null}>
                <Text
                    position={[0, planetSize + 1, 0]}
                    fontSize={0.5}
                    color="white"
                    anchorX="center"
                    anchorY="middle"
                >
                    {repo.name}
                </Text>
            </Suspense>

            {/* Contributor Moons */}
            {repo.moons.map((moon) => (
                <ContributorMoon key={moon.id} moon={moon} parentMass={mass} />
            ))}
        </Float>
      </group>
    </>
  );
};

export default RepoPlanet;
