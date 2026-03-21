import { useMemo } from 'react';
import * as Gravity from '../utils/GravityEngine';

export const useUniverseData = (userId = 'current-user') => {
  const data = useMemo(() => {
    // Mock Data Generation based on user history
    const firstCommitDate = new Date('2019-06-15');
    const today = new Date();
    const ageInMonths = (today.getFullYear() - firstCommitDate.getFullYear()) * 12 + (today.getMonth() - firstCommitDate.getMonth());
    
    const starProps = Gravity.getStarProperties(ageInMonths);
    const starMass = Gravity.calculateMass(2500); // Sum of all commits

    const repoMetadata = [
      { name: 'Nebula-JS', desc: 'A high-performance particle engine for the web.', tags: ['GameDev', 'JS', 'Engine'], lang: 'JavaScript' },
      { name: 'Quantum-Engine', desc: 'Real-time raytracing in the browser via WebGPU.', tags: ['Graphics', 'WebGPU', 'Rust'], lang: 'Rust' },
      { name: 'Cosmos-UI', desc: 'A component library inspired by celestial bodies.', tags: ['UI', 'React', 'CSS'], lang: 'React' },
      { name: 'Stellar-API', desc: 'Serverless backend for planetary data management.', tags: ['Backend', 'Node', 'AWS'], lang: 'Node.js' },
      { name: 'Event-Horizon', desc: 'Deep-space telemetry visualization platform.', tags: ['Data', 'D3', 'Space'], lang: 'TypeScript' },
      { name: 'Void-Scanner', desc: 'Security scanner for identifying "dead" code segments.', tags: ['Tooling', 'Go', 'Security'], lang: 'Go' },
      { name: 'Gravity-Core', desc: 'Core physics library for N-body simulations.', tags: ['Physics', 'C++', 'Math'], lang: 'C++' }
    ];
    
    const planetColors = ['#4361ee', '#4cc9f0', '#4895ef', '#3f37c9', '#b5179e', '#7209b7', '#f72585'];
    
    const repos = repoMetadata.map((meta, index) => {
      const mainCommits = Math.floor(Math.random() * 500) + 50;
      const totalCommits = mainCommits + Math.floor(Math.random() * 200);
      const mass = Gravity.calculateMass(mainCommits);
      const radius = Gravity.calculateOrbitRadius(starMass, mass, index, repoMetadata.length);
      const orbitalVelocity = Gravity.calculateOrbitalVelocity(starMass, radius);
      const color = planetColors[index % planetColors.length];
      
      // Contributor Moons
      const moonCount = Math.floor(Math.random() * 4) + 1;
      const repoRadius = 2.0 + (mass * 0.2); // Approximate planet size boundary
      const moons = Array.from({ length: moonCount }).map((_, mIndex) => {
        const mCommits = Math.floor(Math.random() * 50) + 5;
        const mMass = Gravity.calculateMass(mCommits);
        const mRadius = repoRadius + 1.2 + (mIndex * 0.8) + (Math.random() * 0.3);
        const mVelocity = Gravity.calculateOrbitalVelocity(mass, mRadius) * 2.5; 

        return {
          id: `moon-${index}-${mIndex}`,
          name: `Contributor ${String.fromCharCode(65 + mIndex)}`,
          commits: mCommits,
          physics: {
            mass: mMass,
            radius: mRadius,
            velocity: mVelocity,
            initialAngle: Math.random() * Math.PI * 2
          }
        };
      });

      return {
        id: `repo-${index}`,
        name: meta.name,
        description: meta.desc,
        tags: meta.tags,
        language: meta.lang,
        color,
        mainCommits,
        totalCommits,
        stars: Math.floor(Math.random() * 2500) + 10,
        forks: Math.floor(Math.random() * 300) + 2,
        branches: Math.floor(Math.random() * 45) + 1,
        lastCommit: new Date(today.getTime() - Math.random() * 10000000000).toLocaleDateString(),
        isArchived: Math.random() > 0.9,
        physics: {
          mass,
          radius,
          velocity: orbitalVelocity,
          initialAngle: Math.random() * Math.PI * 2
        },
        moons
      };
    });

    return {
      developer: {
        name: 'The Architect',
        firstCommitDate,
        ageInMonths,
        starProps,
        starMass
      },
      repos
    };
  }, [userId]);

  return data;
};
