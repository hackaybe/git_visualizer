import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, GradientTexture, Ring, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';

const AccretionDisk = ({ radius, color }) => {
    const diskRef = useRef();
    const materialRef = useRef();

    const shaderArgs = useMemo(() => ({
        uniforms: {
            uTime: { value: 0 },
            uColor: { value: new THREE.Color(color) }
        },
        vertexShader: `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform float uTime;
            uniform vec3 uColor;
            varying vec2 vUv;
            
            // Simplex Noise for Disk Texture
            vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
            vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
            vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
            vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
            float snoise(vec3 v) {
              const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
              const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
              vec3 i  = floor(v + dot(v, C.yyy) );
              vec3 x0 =   v - i + dot(i, C.xxx) ;
              vec3 g = step(x0.yzx, x0.xyz);
              vec3 l = 1.0 - g;
              vec3 i1 = min( g.xyz, l.zxy );
              vec3 i2 = max( g.xyz, l.zxy );
              vec3 x1 = x0 - i1 + C.xxx;
              vec3 x2 = x0 - i2 + C.yyy;
              vec3 x3 = x0 - D.yyy;
              i = mod289(i);
              vec4 p = permute( permute( permute(
                         i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                       + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
                       + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
              float n_ = 0.142857142857;
              vec3  ns = n_ * D.wyz - D.xzx;
              vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
              vec4 x_ = floor(j * ns.z);
              vec4 y_ = floor(j - 7.0 * x_ );
              vec4 x = x_ *ns.x + ns.yyyy;
              vec4 y = y_ *ns.x + ns.yyyy;
              vec4 h = 1.0 - abs(x) - abs(y);
              vec4 b0 = vec4( x.xy, y.xy );
              vec4 b1 = vec4( x.zw, y.zw );
              vec4 s0 = floor(b0)*2.0 + 1.0;
              vec4 s1 = floor(b1)*2.0 + 1.0;
              vec4 sh = -step(h, vec4(0.0));
              vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
              vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
              vec3 p0 = vec3(a0.xy,h.x);
              vec3 p1 = vec3(a0.zw,h.y);
              vec3 p2 = vec3(a1.xy,h.z);
              vec3 p3 = vec3(a1.zw,h.w);
              vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
              p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
              vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
              m = m * m;
              return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3) ) );
            }

            void main() {
                vec2 center = vUv - 0.5;
                float dist = length(center);
                float alpha = smoothstep(0.5, 0.15, dist) * smoothstep(0.04, 0.12, dist);
                
                // Spiral/Warp effect + Noise
                float angle = atan(center.y, center.x);
                float noise = snoise(vec3(center * 15.0, uTime * 0.5));
                float spiral = sin(angle * 4.0 + dist * 30.0 - uTime * 4.0);
                
                vec3 baseColor = uColor;
                vec3 peakColor = vec3(1.0, 0.9, 0.6);
                vec3 finalColor = mix(baseColor, peakColor, spiral * 0.5 + 0.5 + noise * 0.2);
                
                // Intensity increases towards center (but has a gap for event horizon)
                float glow = smoothstep(0.5, 0.1, dist);
                
                gl_FragColor = vec4(finalColor * (1.5 + glow), alpha * (0.9 + 0.3 * noise));
            }
        `
    }), [color]);

    useFrame((state) => {
        if (materialRef.current) {
            materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
        }
        if (diskRef.current) {
            diskRef.current.rotation.z += 0.01;
        }
    });

    return (
        <mesh ref={diskRef} rotation={[-Math.PI / 2.5, 0, 0]}>
            <ringGeometry args={[radius * 1.2, radius * 3.5, 64]} />
            <shaderMaterial 
                ref={materialRef} 
                args={[shaderArgs]} 
                transparent 
                side={THREE.DoubleSide} 
                blending={THREE.AdditiveBlending}
            />
        </mesh>
    );
};

const DeveloperStar = ({ scale, color, ageInMonths, starProps }) => {
  const meshRef = useRef();
  const materialRef = useRef();

  // Custom Shader for "Random Patches" (Granules)
  const shaderArgs = useMemo(() => ({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uScale: { value: scale },
      uBrightness: { value: starProps.glow || 1.0 }
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vPosition;
      void main() {
        vUv = uv;
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uBrightness;
      varying vec2 vUv;
      varying vec3 vPosition; 

      // Simple Noise Function
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
      vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
      float snoise(vec3 v) {
        const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
        const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 i  = floor(v + dot(v, C.yyy) );
        vec3 x0 =   v - i + dot(i, C.xxx) ;
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min( g.xyz, l.zxy );
        vec3 i2 = max( g.xyz, l.zxy );
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy;
        vec3 x3 = x0 - D.yyy;
        i = mod289(i);
        vec4 p = permute( permute( permute(
                   i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                 + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
                 + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
        float n_ = 0.142857142857;
        vec3  ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_ );
        vec4 x = x_ *ns.x + ns.yyyy;
        vec4 y = y_ *ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);
        vec4 b0 = vec4( x.xy, y.xy );
        vec4 b1 = vec4( x.zw, y.zw );
        vec4 s0 = floor(b0)*2.0 + 1.0;
        vec4 s1 = floor(b1)*2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
        vec3 p0 = vec3(a0.xy,h.x);
        vec3 p1 = vec3(a0.zw,h.y);
        vec3 p2 = vec3(a1.xy,h.z);
        vec3 p3 = vec3(a1.zw,h.w);
        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
        p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
        vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
        m = m * m;
        return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3) ) );
      }

      void main() {
        // Optimized Plasma Effect: only 1 noise lookup for base, 1 for markings
        // Fix: Add vec3 to float before addition to prevent WebGL compilation errors
        float n1 = snoise(vPosition * 2.0 + vec3(uTime * 0.1));
        
        float plasma = abs(sin(n1 * 3.14159 + uTime * 0.2)); // Churning effect
        
        // Gray Markings / Sunspots using slightly higher frequency noise
        float markings = snoise(vPosition * 6.0 + vec3(uTime * 0.05));
        markings = clamp(markings * 1.5, 0.0, 1.0);

        // Plasma Color Palette
        vec3 deepColor = uColor;
        vec3 hotColor = mix(uColor, vec3(1.0, 0.8, 0.5), 0.6); 
        vec3 peakColor = vec3(1.0, 1.0, 0.9);
        vec3 sunspotColor = vec3(0.2, 0.2, 0.25); // Dark gray/blue for markings
        
        vec3 color = mix(deepColor, hotColor, plasma);
        
        // Blend in markings
        color = mix(color, sunspotColor, markings * 0.4); 

        if (plasma > 0.85) {
          color = mix(color, peakColor, (plasma - 0.85) * 4.0);
        }
        
        float finalIntensity = uBrightness * (0.85 + 0.15 * n1);
        gl_FragColor = vec4(color * finalIntensity, 1.0);
      }
    `
  }), [color, scale, starProps.glow]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    }
    if (meshRef.current && starProps.pulse) {
      const pulse = 1.0 + Math.sin(state.clock.getElapsedTime() * 2) * 0.1;
      meshRef.current.scale.set(scale * pulse, scale * pulse, scale * pulse);
    }
  });

  return (
    <group>
        {starProps.isBlackHole ? (
            <group scale={scale}>
                {/* Gravitational Lens (Refractive distortion of background) */}
                <mesh scale={[1.8, 1.8, 1.8]}>
                    <sphereGeometry args={[1, 64, 64]} />
                    <meshPhysicalMaterial 
                        transmission={1.0}
                        opacity={1.0}
                        roughness={0.0}
                        ior={1.5}
                        thickness={2.0}
                        specularIntensity={0.5}
                        transparent={true}
                        side={THREE.BackSide}
                    />
                </mesh>

                {/* Event Horizon */}
                <mesh ref={meshRef}>
                    <sphereGeometry args={[1, 64, 64]} />
                    <meshBasicMaterial color="#000000" />
                </mesh>
                
                {/* Secondary Halo / Glow */}
                <mesh scale={[1.2, 1.2, 1.2]}>
                    <sphereGeometry args={[1, 32, 32]} />
                    <meshBasicMaterial 
                        color={starProps.innerGlow || "#4361ee"} 
                        transparent 
                        opacity={0.3} 
                        side={THREE.BackSide}
                    />
                </mesh>

                {/* Accretion Disk */}
                <AccretionDisk radius={1} color={starProps.innerGlow || "#4361ee"} />
                
                {/* Secondary bent light effect (Interstellar-style) */}
                <group rotation={[Math.PI / 2, 0, 0]}>
                     <AccretionDisk radius={1.05} color={starProps.innerGlow || "#4361ee"} />
                </group>
            </group>
        ) : (
            <mesh ref={meshRef} scale={scale}>
                <sphereGeometry args={[1, 64, 64]} />
                <shaderMaterial 
                    ref={materialRef} 
                    args={[shaderArgs]} 
                    transparent 
                />
            </mesh>
        )}
    </group>
  );
};

export default DeveloperStar;
