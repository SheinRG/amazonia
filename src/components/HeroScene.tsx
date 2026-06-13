import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const FIREFLY_COUNT = 260;
const BOUNDS = { x: 26, y: 14, z: 18 };

/* Soft round glowing points that twinkle and drift upward, each on its own phase. */
const fireflyVertexShader = /* glsl */ `
  uniform float uTime;
  attribute float aPhase;
  attribute float aScale;
  varying float vTwinkle;
  varying float vDepth;

  void main() {
    vec3 pos = position;

    // Slow lazy drift — every firefly sways on its own rhythm
    pos.x += sin(uTime * 0.18 + aPhase * 6.28) * 1.2;
    pos.y += mod(uTime * 0.35 + aPhase * ${BOUNDS.y.toFixed(1)}, ${(BOUNDS.y * 2).toFixed(1)}) - ${BOUNDS.y.toFixed(1)};
    pos.z += cos(uTime * 0.14 + aPhase * 6.28) * 1.0;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vTwinkle = 0.55 + 0.45 * sin(uTime * (1.5 + aPhase * 2.0) + aPhase * 40.0);
    vDepth = clamp(1.0 - (-mvPosition.z - 4.0) / 30.0, 0.15, 1.0);

    gl_PointSize = aScale * vTwinkle * (220.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fireflyFragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vTwinkle;
  varying float vDepth;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 2.2);
    vec3 color = mix(uColorA, uColorB, vTwinkle);
    gl_FragColor = vec4(color, glow * vTwinkle * vDepth);
  }
`;

function Fireflies() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { positions, phases, scales } = useMemo(() => {
    const positions = new Float32Array(FIREFLY_COUNT * 3);
    const phases = new Float32Array(FIREFLY_COUNT);
    const scales = new Float32Array(FIREFLY_COUNT);
    for (let i = 0; i < FIREFLY_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * BOUNDS.x * 2;
      positions[i * 3 + 1] = (Math.random() - 0.5) * BOUNDS.y * 2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * BOUNDS.z * 2 - 4;
      phases[i] = Math.random();
      scales[i] = 0.6 + Math.random() * 1.6;
    }
    return { positions, phases, scales };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#1fb866') },
      uColorB: { value: new THREE.Color('#c7f08f') },
    }),
    []
  );

  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = clock.elapsedTime;
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={fireflyVertexShader}
        fragmentShader={fireflyFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* Large soft emissive orbs deep in the fog — reads as moonlight through the canopy. */
function CanopyGlow() {
  const glows = useMemo(
    () => [
      { position: [-10, 5, -14] as const, color: '#0e7a44', scale: 6 },
      { position: [12, -3, -16] as const, color: '#0a5c38', scale: 8 },
      { position: [0, 8, -18] as const, color: '#1a8f55', scale: 5 },
      { position: [7, 6, -20] as const, color: '#9bd45a', scale: 3.5 },
    ],
    []
  );

  return (
    <>
      {glows.map((glow, i) => (
        <mesh key={i} position={glow.position as unknown as [number, number, number]} scale={glow.scale}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshBasicMaterial
            color={glow.color}
            transparent
            opacity={0.16}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  );
}

/* The whole scene leans gently toward the pointer — parallax without controls. */
function ParallaxRig({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  useFrame(({ clock }) => {
    if (!group.current) return;
    const targetX = pointer.y * 0.08;
    const targetY = pointer.x * 0.15;
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, targetX, 0.04);
    group.current.rotation.y = THREE.MathUtils.lerp(
      group.current.rotation.y,
      targetY + Math.sin(clock.elapsedTime * 0.05) * 0.04,
      0.04
    );
  });

  return <group ref={group}>{children}</group>;
}

export default function HeroScene() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse at 50% 120%, hsl(152 45% 11%) 0%, hsl(151 42% 7%) 45%, hsl(152 38% 4%) 100%)',
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 11], fov: 55 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <fogExp2 attach="fog" args={['#06231a', 0.055]} />
        <ParallaxRig>
          <CanopyGlow />
          <Fireflies />
        </ParallaxRig>
      </Canvas>
    </div>
  );
}
