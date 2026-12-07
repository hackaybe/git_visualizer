import { useState, useEffect } from 'react';
import * as Gravity from '../utils/GravityEngine';

const ENABLE_MOCK_DATA = false; // Toggle to true to bypass GitHub API entirely

const PLANET_COLORS = ['#4361ee', '#4cc9f0', '#4895ef', '#3f37c9', '#b5179e', '#7209b7', '#f72585'];

/**
 * Parses a target string into `{ owner, repo }`.
 * Accepts `"owner/repo"` or `"username"`.
 */
const parseTarget = (target) => {
  const parts = target.split('/').filter(Boolean);
  if (parts.length >= 2) {
    return { owner: parts[0], repo: parts[1] };
  }
  return { owner: parts[0], repo: null };
};

/**
 * Fetches GitHub repositories and developer star data without authentication.
 * Supports both `"owner/repo"` (single repository) and `"username"` (user profile).
 */
export const useUniverseData = (target) => {
  const [data, setData] = useState({ developer: null, repos: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getMockData = () => {
    const starMass = 5000;
    const previousRadiusBase = 25;
    const mockRepNames = ['Hyper-Node-X', 'System-Alpha', 'Protocol-Omega', 'Kernel-Core', 'Nebula-Drive', 'Quantum-Grid'];
    
    const repos = mockRepNames.map((name, i) => {
        const mass = 50 + (i * 40);
        const radius = previousRadiusBase + (i * 25);
        return {
            id: `mock-${i}`,
            name,
            ownerLogin: 'MOCK_DEV',
            defaultBranch: 'main',
            description: 'Simulation data used for offline telemetry testing.',
            tags: ['offline', 'simulation', 'testing'],
            language: 'SIM',
            color: ['#4cc9f0', '#f72585', '#7209b7', '#4361ee'][i % 4],
            mainCommits: 450 - (i * 20),
            stars: 1200 - (i * 150),
            forks: 85 - (i * 10),
            branches: 3,
            lastCommit: '03.21.2026',
            physics: { mass, radius, velocity: 0.015 - (i * 0.001), initialAngle: Math.random() * Math.PI },
            moons: Array.from({ length: 2 }).map((_, mI) => ({
                id: `mock-moon-${i}-${mI}`,
                name: `Collaborator ${mI + 1}`,
                commits: 45,
                physics: { mass: 10, radius: 2.5 + (mI * 1.5), velocity: 0.05, initialAngle: Math.random() }
            }))
        };
    });

    return {
        developer: {
            name: "SIMULATION_MODE",
            starProps: { size: 12, color: '#f72585' },
            starMass,
            ageInMonths: 48
        },
        repos,
        maxRadius: previousRadiusBase + (mockRepNames.length * 25) + 30
    };
  };

  useEffect(() => {
    if (!target) {
      setData({ developer: null, repos: [] });
      return;
    }

    const fetchGithubData = async () => {
      setLoading(true);
      setError(null);

      if (ENABLE_MOCK_DATA) {
          setData(getMockData());
          setLoading(false);
          return;
      }

      try {
        const { owner, repo: repoName } = parseTarget(target);
        let userData = null;
        let reposData = [];

        if (repoName) {
          const singleRepoRes = await fetch(`https://api.github.com/repos/${owner}/${repoName}`);
          if (!singleRepoRes.ok) {
            if (singleRepoRes.status === 403) {
              setData(getMockData());
              throw new Error('403_RATE_LIMIT');
            }
            throw new Error('404_NOT_FOUND');
          }
          const singleRepoData = await singleRepoRes.json();
          reposData = [singleRepoData];

          const userRes = await fetch(`https://api.github.com/users/${owner}`);
          if (userRes.ok) {
            userData = await userRes.json();
          } else if (userRes.status === 403) {
            setData(getMockData());
            throw new Error('403_RATE_LIMIT');
          } else {
            userData = {
              login: singleRepoData.owner?.login || owner,
              name: singleRepoData.owner?.login || owner,
              created_at: singleRepoData.created_at,
              public_repos: 1
            };
          }
        } else {
          // Fetch User Info
          const userRes = await fetch(`https://api.github.com/users/${owner}`);
          if (!userRes.ok) {
              if (userRes.status === 403) {
                  setData(getMockData());
                  throw new Error('403_RATE_LIMIT');
              }
              throw new Error(`404_NOT_FOUND`);
          }
          userData = await userRes.json();

          // Fetch Public Repositories API
          const reposRes = await fetch(`https://api.github.com/users/${owner}/repos?per_page=30&sort=updated`);
          if (!reposRes.ok) {
              if (reposRes.status === 403) throw new Error('403_RATE_LIMIT');
              throw new Error('404_NOT_FOUND');
          }
          reposData = await reposRes.json();
        }

        // Calculate Developer Star (Central Physics)
        const firstCommitDate = new Date(userData.created_at || '2015-01-01');
        const today = new Date();
        const ageInMonths = (today.getFullYear() - firstCommitDate.getFullYear()) * 12 + (today.getMonth() - firstCommitDate.getMonth());

        const starProps = Gravity.getStarProperties(ageInMonths);
        const starMass = Gravity.calculateMass(userData.public_repos * 10 || 2500);

        let previousSystemOuterBoundary = 25;
        let previousMass = 0;

        // 1. Prepare sync physics computations to prevent race conditions on radius gaps
        const repoBuilders = reposData.map((repo, index) => {
          const techTags = repo.topics && repo.topics.length > 0 ? repo.topics : [repo.language || 'UNKNOWN_LANG'];
          const tagsValue = techTags.length * 5;
          const starValue = repo.stargazers_count || 0;
          const forkValue = repo.forks_count || 0;

          const combinedInfluence = Math.max(5, tagsValue + starValue + forkValue * 2);
          const mass = Gravity.calculateMass(combinedInfluence);

          // Calculate visual footprints for the planet and its moons
          const visualPlanetSize = Math.max(0.8, Math.min(mass * 0.15, 4.0));
          const repoRadius = visualPlanetSize + 1.2;
          
          // Estimate system size (Planet + max moon orbit span)
          const estMoons = Math.min(6, Math.ceil((repo.watchers_count || 0) / 15) || 1);
          const systemRadius = repoRadius + (estMoons * 0.8) + 1.0;

          // Gap calculation from the OUTERMOST ring of the preceding planet to the INNERMOST ring of this one
          let radius;
          if (index === 0) {
            radius = 30 + systemRadius;
          } else {
            const massDiff = Math.abs(mass - previousMass);
            const pureEmptySpace = 4.0 + (massDiff * 0.4);
            radius = previousSystemOuterBoundary + pureEmptySpace + systemRadius;
          }
          
          // Shift boundary to the outer edge of THIS system for the next loop iteration
          previousSystemOuterBoundary = radius + systemRadius;
          previousMass = mass;

          const orbitalVelocity = Gravity.calculateOrbitalVelocity(starMass, radius);
          const color = PLANET_COLORS[index % PLANET_COLORS.length];

          // 2. Wrap async fetch in closure to execute concurrently without corrupting sequential index math
          return async () => {
              let realContributors = [];
              // Fetch real names for Top 8 (or up to 10 in single-repo mode) to reduce API rate limit pressure
              if (index < 8 && repo.contributors_url) {
                  try {
                      const perPage = repoName ? 10 : 5;
                      const res = await fetch(`${repo.contributors_url}?per_page=${perPage}`);
                      if (res.ok) realContributors = await res.json();
                  } catch (e) {}
              }

              const moonCount = realContributors.length > 0 
                  ? realContributors.length 
                  : Math.min(4, Math.ceil(repo.watchers_count / 15) || (index % 2 === 0 ? 1 : 0));

              const moons = Array.from({ length: moonCount }).map((_, mIndex) => {
                const mRadius = repoRadius + (mIndex * 0.8) + (Math.random() * 0.3);
                
                // Map the REAL GitHub username if fetch succeeded
                const collaboratorName = realContributors[mIndex] 
                    ? realContributors[mIndex].login 
                    : (mIndex === 0 ? repo.owner.login : `Collaborator ${mIndex + 1}`);

                return {
                  id: `moon-${index}-${mIndex}`,
                  name: collaboratorName,
                  commits: realContributors[mIndex] ? realContributors[mIndex].contributions : Math.floor(combinedInfluence / (mIndex + 2)),
                  physics: {
                    mass: Gravity.calculateMass(50),
                    radius: mRadius,
                    velocity: Gravity.calculateOrbitalVelocity(mass, mRadius) * 2.5,
                    initialAngle: Math.random() * Math.PI * 2
                  }
                };
              });

              return {
                id: repo.id.toString(),
                name: repo.name,
                ownerLogin: repo.owner.login,
                defaultBranch: repo.default_branch,
                description: repo.description || 'No description designated for this protocol.',
                tags: techTags,
                language: repo.language || 'SYS',
                color,
                mainCommits: Math.max(10, Math.floor(repo.size / 50)),
                stars: repo.stargazers_count,
                forks: repo.forks_count,
                branches: repo.default_branch === 'main' || repo.default_branch === 'master' ? 1 : 2,
                lastCommit: new Date(repo.updated_at).toLocaleDateString(),
                isArchived: repo.archived,
                physics: { mass, radius, velocity: orbitalVelocity, initialAngle: Math.random() * Math.PI * 2 },
                moons
              };
          };
        });

        // Resolve all closures to build the full repository array
        const mappedRepos = await Promise.all(repoBuilders.map(fn => fn()));

        setData({
          developer: {
            name: userData.name || userData.login,
            firstCommitDate,
            ageInMonths,
            starProps,
            starMass
          },
          repos: mappedRepos,
          maxRadius: previousSystemOuterBoundary
        });

      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchGithubData();
  }, [target]);

  return { ...data, loading, error };
};
