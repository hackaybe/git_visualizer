/**
 * GravityEngine Utility - Repo Universe V2
 * Extreme Safety Edition
 */

const G = 0.5;

const isSafe = (val) => typeof val === 'number' && !isNaN(val) && isFinite(val);

export const calculateMass = (commits) => {
  const c = Number(commits);
  if (!isSafe(c)) return 1.5;
  return Math.max(1.5, Math.pow(c, 0.45) * 1.2);
};

export const calculateOrbitRadius = (starMass, bodyMass, index, totalBodies) => {
  const m = Number(bodyMass);
  const i = Number(index);
  if (!isSafe(m)) return 30;
  
  const baseRadius = 25; 
  
  // Distance is directly mapped to the repository's Mass. Massive repos naturally push outward.
  // We add a structural variance utilizing the index to prevent exact duplication of orbital rings.
  const variance = (i % 7) * 2.5;
  
  return baseRadius + (m * 1.8) + variance + (Math.random() * 2.0);
};

export const calculateOrbitalVelocity = (centralMass, radius) => {
  const m = Number(centralMass);
  const r = Number(radius);
  if (!isSafe(m) || !isSafe(r) || r <= 0) return 0.05;
  return Math.sqrt((G * m) / r) * 0.2;
};

const lerpColor = (a, b, amount) => {
  try {
    const ah = parseInt(a.replace(/#/g, ''), 16),
          ar = ah >> 16, ag = ah >> 8 & 0xff, ab = ah & 0xff,
          bh = parseInt(b.replace(/#/g, ''), 16),
          br = bh >> 16, bg = bh >> 8 & 0xff, bb = bh & 0xff,
          amt = isSafe(amount) ? Math.min(Math.max(amount, 0), 1) : 0,
          rr = ar + amt * (br - ar),
          rg = ag + amt * (bg - ag),
          rb = ab + amt * (bb - ab);
    return '#' + ((1 << 24) + (Math.round(rr) << 16) + (Math.round(rg) << 8) + Math.round(rb)).toString(16).slice(1);
  } catch (e) {
    return a;
  }
};

export const getStarProperties = (ageInMonths) => {
  const age = isSafe(Number(ageInMonths)) ? Number(ageInMonths) : 0;
  const maxAge = 1440;
  const t = Math.min(Math.max(age / maxAge, 0), 1.0);
  
  const keyframes = [
    { t: 0.0, color: '#4cc9f0', size: 5.0, glow: 0.8 },
    { t: 0.1, color: '#4895ef', size: 6.5, glow: 1.0 },
    { t: 0.25, color: '#fcfcfc', size: 8.0, glow: 1.2 },
    { t: 0.5, color: '#ffd60a', size: 10.0, glow: 1.3 },
    { t: 0.75, color: '#ff9f1c', size: 13.0, glow: 1.5 },
    { t: 0.9, color: '#f72585', size: 15.5, glow: 1.8 },
    { t: 1.0, color: '#111111', size: 18.0, glow: 2.5 }
  ];

  let i = 0;
  while (i < keyframes.length - 2 && t > keyframes[i+1].t) i++;
  
  const start = keyframes[i];
  const end = keyframes[i+1];
  const den = end.t - start.t;
  const segmentT = den > 0 ? (t - start.t) / den : 0;

  const size = start.size + (end.size - start.size) * segmentT;
  const glow = start.glow + (end.glow - start.glow) * segmentT;

  const isBlackHole = t >= 1.0;

  return {
    type: isBlackHole ? 'Black Hole' : 'Star',
    color: lerpColor(start.color, end.color, segmentT),
    size: isSafe(size) ? size : 8.0,
    glow: isSafe(glow) ? glow : 1.2,
    pulse: t > 0.85 && !isBlackHole,
    isBlackHole,
    innerGlow: '#4cc9f0'
  };
};
