import { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Billboard, Html, Line, OrbitControls, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { speciesData, forestLayers, type Species, type ForestLayer } from '../data/species';
import SpecimenOverlay from './SpecimenOverlay';

/* ---- vertical placement: every species floats at its true canopy height ---- */
const LAYER_Y: Record<ForestLayer, number> = {
  Emergent: 7.2,
  Canopy: 3.6,
  Understory: 0.4,
  'Forest Floor': -2.8,
  'Rivers & Wetlands': -4.0,
};
const FLOOR_Y = -5;

const LAYER_ORDER: ForestLayer[] = ['Emergent', 'Canopy', 'Understory', 'Forest Floor', 'Rivers & Wetlands'];

interface Placed {
  species: Species;
  pos: [number, number, number];
}

function usePlacements(): Placed[] {
  return useMemo(() => {
    // Count species per layer so we can fan them evenly around the column.
    const perLayer: Record<string, number> = {};
    speciesData.forEach((s) => { perLayer[s.layer] = (perLayer[s.layer] || 0) + 1; });
    const seen: Record<string, number> = {};

    return speciesData.map((species, i) => {
      const n = perLayer[species.layer];
      const k = seen[species.layer] = (seen[species.layer] ?? -1) + 1;
      // spread this layer's members around the circle, offset each layer a bit
      const layerOffset = LAYER_ORDER.indexOf(species.layer) * 0.7;
      const angle = (k / n) * Math.PI * 2 + layerOffset;
      const radius = 5.4 + (i % 2) * 0.9;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = LAYER_Y[species.layer] + (i % 3 - 1) * 0.35;
      return { species, pos: [x, y, z] as [number, number, number] };
    });
  }, []);
}

/* ---- a single species photo "plate" that always faces the camera ---- */
function SpeciesPlate({
  placed,
  hovered,
  onHover,
  onSelect,
}: {
  placed: Placed;
  hovered: boolean;
  onHover: (id: string | null) => void;
  onSelect: (s: Species) => void;
}) {
  const tex = useTexture(placed.species.image);
  tex.colorSpace = THREE.SRGBColorSpace;
  const img = tex.image as HTMLImageElement | undefined;
  const aspect = img && img.width ? img.width / img.height : 1.4;

  const h = 2.7;
  const w = h * aspect;
  const scale = hovered ? 1.12 : 1;

  return (
    <Billboard position={placed.pos}>
      <group
        scale={scale}
        onPointerOver={(e) => { e.stopPropagation(); onHover(placed.species.id); }}
        onPointerOut={() => onHover(null)}
        onClick={(e) => { e.stopPropagation(); onSelect(placed.species); }}
      >
        {/* matte frame */}
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[w + 0.22, h + 0.22]} />
          <meshBasicMaterial color={hovered ? '#c7f08f' : '#0c1f16'} transparent opacity={hovered ? 0.9 : 0.85} />
        </mesh>
        {/* photo */}
        <mesh>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>

        {hovered && (
          <Html position={[0, -h / 2 - 0.5, 0]} center distanceFactor={11} className="pointer-events-none">
            <div className="text-center whitespace-nowrap px-3 py-1.5 rounded-lg" style={{ background: 'rgba(6,15,10,0.9)', border: '1px solid rgba(120,200,150,0.25)' }}>
              <div className="font-display text-white text-sm leading-tight">{placed.species.name}</div>
              <div className="font-mono text-[9px]" style={{ color: 'hsl(152,64%,55%)' }}>{placed.species.layer} · {placed.species.role}</div>
            </div>
          </Html>
        )}
      </group>
    </Billboard>
  );
}

/* ---- thin "vine" tethering each plate down to a glowing point on the floor ---- */
function Tethers({ placements }: { placements: Placed[] }) {
  return (
    <>
      {placements.map(({ species, pos }) => (
        <group key={species.id}>
          <Line
            points={[[pos[0], pos[1] - 1.4, pos[2]], [pos[0], FLOOR_Y, pos[2]]]}
            color="#1a5d3c"
            lineWidth={1}
            transparent
            opacity={0.4}
          />
          <mesh position={[pos[0], FLOOR_Y, pos[2]]}>
            <circleGeometry args={[0.13, 16]} />
            <meshBasicMaterial color="#9bd45a" transparent opacity={0.7} />
          </mesh>
        </group>
      ))}
    </>
  );
}

/* ---- soft god-ray shafts falling from the emergent layer ---- */
function LightShafts() {
  const shafts = useMemo(
    () => [
      { x: -3, z: -2, color: '#9bd45a' },
      { x: 4, z: 1, color: '#1fb866' },
      { x: 0, z: 4, color: '#c7f08f' },
    ],
    []
  );
  return (
    <>
      {shafts.map((s, i) => (
        <mesh key={i} position={[s.x, 3, s.z]} rotation={[0, 0, 0.06]}>
          <coneGeometry args={[2.4, 13, 24, 1, true]} />
          <meshBasicMaterial color={s.color} transparent opacity={0.05} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
    </>
  );
}

/* ---- drifting spores / fireflies for atmosphere ---- */
function Spores() {
  const ref = useRef<THREE.Points>(null);
  const { positions } = useMemo(() => {
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 18 + 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 22;
    }
    return { positions };
  }, []);

  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.02;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#c7f08f" size={0.07} transparent opacity={0.55} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/* ---- forest floor disc ---- */
function ForestFloor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y, 0]}>
      <circleGeometry args={[11, 48]} />
      <meshBasicMaterial color="#06140d" transparent opacity={0.9} />
    </mesh>
  );
}

function Scene({ onSelect }: { onSelect: (s: Species) => void }) {
  const placements = usePlacements();
  const [hovered, setHovered] = useState<string | null>(null);
  const { camera } = useThree();

  // gentle idle bob of the camera target
  useFrame(({ clock }) => {
    camera.position.y = 2 + Math.sin(clock.elapsedTime * 0.25) * 0.4;
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[8, 10, 8]} intensity={1} color="#eaffd6" />
      <pointLight position={[-8, -4, -6]} intensity={0.5} color="#1fb866" />

      <fogExp2 attach="fog" args={['#06140d', 0.03]} />

      <LightShafts />
      <ForestFloor />
      <Tethers placements={placements} />

      <Suspense fallback={null}>
        {placements.map((p) => (
          <SpeciesPlate
            key={p.species.id}
            placed={p}
            hovered={hovered === p.species.id}
            onHover={setHovered}
            onSelect={onSelect}
          />
        ))}
      </Suspense>

      <Spores />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={!hovered}
        autoRotateSpeed={0.5}
        target={[0, 1.5, 0]}
        minPolarAngle={Math.PI / 3.4}
        maxPolarAngle={Math.PI / 1.8}
      />
    </>
  );
}

export default function LivingCanopy() {
  const [selected, setSelected] = useState<Species | null>(null);

  const step = (dir: number) => {
    if (!selected) return;
    const idx = speciesData.findIndex((s) => s.id === selected.id);
    setSelected(speciesData[(idx + dir + speciesData.length) % speciesData.length]);
  };

  return (
    <section id="ecosystem" className="py-24 sm:py-32 px-5 sm:px-8 relative" style={{ background: 'hsl(var(--background))' }}>
      <div className="max-w-[1400px] mx-auto">
        <div className="flex items-center gap-4 mb-12">
          <span className="mono-label">N°05 — Canopy</span>
          <span className="flex-1 h-px bg-[var(--hairline)]" />
          <span className="mono-label hidden sm:block">Drag to orbit · click a plate</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-14">
          <h2 className="font-display leading-[0.9] tracking-[-0.02em]" style={{ fontSize: 'clamp(2.6rem, 7vw, 6rem)', fontWeight: 300 }}>
            The Living <span className="italic text-gradient-glow">Canopy</span>
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
            Every specimen suspended at its true height in the forest — emergents in the light, the forest floor below. Orbit the column; click any plate to open its record.
          </p>
        </div>

        <div className="relative h-[520px] sm:h-[600px] md:h-[680px] w-full rounded-2xl overflow-hidden hairline" style={{ background: 'radial-gradient(ellipse at 50% 30%, hsl(151 40% 9%) 0%, hsl(152 38% 4%) 75%)' }}>
          <Canvas camera={{ position: [0, 2, 15], fov: 50 }} dpr={[1, 2]}>
            <Scene onSelect={setSelected} />
          </Canvas>

          {/* layer legend overlay */}
          <div className="absolute left-4 top-1/2 -translate-y-1/2 hidden sm:flex flex-col gap-3 pointer-events-none">
            {forestLayers.map((l) => (
              <div key={l.id} className="flex items-center gap-2.5">
                <span className="h-px w-5" style={{ background: 'hsl(var(--primary))', opacity: 0.5 }} />
                <div>
                  <div className="font-mono text-[10px] tracking-wider text-[hsl(var(--foreground))]">{l.id}</div>
                  <div className="font-mono text-[9px] text-[hsl(var(--muted-foreground))]">{l.range}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full flex items-center gap-2 pointer-events-none glass">
            <span className="w-1.5 h-1.5 rounded-full animate-pulse-dot" style={{ background: 'hsl(var(--glow))' }} />
            <span className="mono-label">Interactive 3D · {speciesData.length} specimens</span>
          </div>
        </div>
      </div>

      <SpecimenOverlay species={selected} onClose={() => setSelected(null)} onPrev={() => step(-1)} onNext={() => step(1)} />
    </section>
  );
}
