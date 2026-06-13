import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { forestLayers } from '../data/species';
import StrataTree from './StrataTree';

gsap.registerPlugin(ScrollTrigger);

const layerTint = [
  'hsl(200 60% 12%)', // emergent — cool sky
  'hsl(152 45% 11%)', // canopy
  'hsl(150 40% 8%)',  // understory
  'hsl(28 35% 8%)',   // forest floor — warm earth
];

// One Lumen Tree group per forest layer, top-of-tree → roots, matching the descent.
const treeGroups = ['.tree-emergent', '.tree-canopy', '.tree-understory', '.tree-floor'];

// Deterministic scatter offset for a dot (no Math.random so re-renders stay stable).
const hash = (n: number) => {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s); // 0..1
};
const scatter = (i: number) => ({
  x: (hash(i) - 0.5) * 160,        // ±80px
  y: (hash(i + 7.13) - 0.5) * 180, // ±90px
});

export default function Strata() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.strata-panel');
      const total = panels.length;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Reduced motion: fully light the tree, statically, and skip the timeline.
      if (reduced) {
        gsap.set('.tree-emergent path, .tree-canopy path, .tree-understory path, .tree-floor path', { strokeDasharray: 'none', strokeDashoffset: 0, clearProps: 'strokeDasharray,strokeDashoffset' });
        gsap.set('.tree-dot', { opacity: 1, x: 0, y: 0 });
      }

      // Prime every stroke as "undrawn" before the timeline runs.
      if (!reduced) {
        gsap.set('.tree-emergent path, .tree-canopy path, .tree-understory path, .tree-floor path', { strokeDasharray: 1, strokeDashoffset: 1 });
      }

      // One ScrollTrigger drives the layer track AND the tree, so pin/onUpdate/end stay intact.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${total * 90}%`,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(total - 1, Math.floor(self.progress * total));
            setActive(idx);
          },
        },
      });

      // Slide the vertical track up through each layer across the whole timeline.
      tl.to(trackRef.current, {
        yPercent: -100 * (total - 1) / total,
        ease: 'none',
        duration: 1,
      }, 0);

      // Assemble the Lumen Tree with OVERLAPPING windows so adjacent layers cross-fade
      // their assembly instead of stalling at quarter boundaries.
      // Group i occupies [i*0.22, i*0.22 + 0.30] of timeline progress (last ends ≈0.96).
      if (!reduced) {
        treeGroups.forEach((sel, i) => {
          const start = i * 0.22;
          const win = 0.30;
          const dotPhase = win * 0.5;   // first half of the window: lights fly home
          const dots = gsap.utils.toArray<SVGCircleElement>(`${sel} .tree-dot`);
          const paths = gsap.utils.toArray<SVGPathElement>(`${sel} path`);

          // Lights — curved, eased flight: scattered → home along an arc, not a straight slide.
          dots.forEach((dot, d) => {
            const off = scatter(i * 31 + d);
            const dur = dotPhase * 0.7;
            tl.fromTo(
              dot,
              { x: off.x, y: off.y, opacity: 0, scale: 0, transformOrigin: '50% 50%' },
              {
                keyframes: [
                  // ~60% of the flight: most of the way in, curving (only ~35% of the offset left)
                  { x: off.x * 0.35, y: off.y * 0.35, opacity: 0.7, scale: 1.15, ease: 'sine.in', duration: dur * 0.6 },
                  // home, with a whisper of settle
                  { x: 0, y: 0, opacity: 1, scale: 1, ease: 'back.out(1.3)', duration: dur * 0.4 },
                ],
              },
              start + (d / Math.max(1, dots.length)) * dotPhase * 0.5
            );
          });

          // Strokes — begin while the lights are still arriving (≈40% into the dot phase),
          // so the draw overlaps the convergence rather than waiting for it.
          const drawStart = start + dotPhase * 0.4;
          const drawSpan = (start + win) - drawStart;            // remaining window
          // Each path starts before the previous finishes (stagger ≈ 40% of per-path duration).
          const perPath = drawSpan / (1 + 0.4 * Math.max(0, paths.length - 1));
          tl.to(
            paths,
            {
              strokeDashoffset: 0,
              ease: 'sine.inOut',
              duration: perPath,
              stagger: perPath * 0.4,
            },
            drawStart
          );
        });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="strata" className="relative h-[100svh] overflow-hidden" style={{ background: layerTint[active], transition: 'background 700ms ease' }}>
      {/* Header */}
      <div className="absolute top-0 inset-x-0 z-20 max-w-[1400px] mx-auto px-5 sm:px-8 pt-24 sm:pt-28 flex items-center gap-4 pointer-events-none">
        <span className="mono-label">N°02 — Strata</span>
        <span className="flex-1 h-px bg-[var(--hairline)]" />
        <span className="mono-label hidden sm:block">Descend the canopy</span>
      </div>

      {/* Lumen Tree — assembles crown → roots as you descend. Sits in the gap right-of-centre,
          behind the text and above the tint, so both the tree and the detail paragraph read. */}
      <div
        className="absolute inset-y-0 z-[1] pointer-events-none flex items-center justify-center left-0 right-0 sm:left-auto sm:right-[18vw] xl:right-[22vw]"
        aria-hidden="true"
      >
        <StrataTree
          className="h-[58svh] sm:h-[86svh] w-auto opacity-[0.34] sm:opacity-[0.8] xl:opacity-90"
          style={{ transform: 'translateZ(0)' }}
        />
      </div>

      {/* Altitude meter */}
      <div className="absolute left-5 sm:left-8 top-1/2 -translate-y-1/2 z-20 hidden sm:flex flex-col items-start gap-3">
        {forestLayers.map((l, i) => (
          <div key={l.id} className="flex items-center gap-3">
            <span
              className="h-px transition-all duration-500"
              style={{
                width: active === i ? 44 : 20,
                background: active === i ? 'hsl(var(--glow))' : 'hsl(var(--muted-foreground))',
                opacity: active === i ? 1 : 0.4,
              }}
            />
            <span
              className="font-mono text-[0.62rem] tracking-widest uppercase transition-colors duration-500"
              style={{ color: active === i ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))', opacity: active === i ? 1 : 0.5 }}
            >
              {l.range}
            </span>
          </div>
        ))}
      </div>

      {/* Vertical sliding track */}
      <div ref={trackRef} className="absolute inset-0 will-change-transform" style={{ height: `${forestLayers.length * 100}%` }}>
        {forestLayers.map((layer, i) => (
          <div
            key={layer.id}
            className="strata-panel relative w-full flex items-center justify-center px-6"
            style={{ height: `${100 / forestLayers.length}%` }}
          >
            <div className="max-w-[1400px] w-full mx-auto grid md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-1 hidden md:block">
                <span className="font-mono text-sm text-[hsl(var(--primary))]">0{i + 1}</span>
              </div>
              <div className="md:col-span-7">
                <span className="mono-label">{layer.range} above ground</span>
                <h3
                  className="font-display mt-3 leading-[0.9] tracking-[-0.02em]"
                  style={{ fontSize: 'clamp(2.6rem, 8vw, 7rem)', fontWeight: 300 }}
                >
                  {layer.id}
                </h3>
                <p className="font-display italic text-xl sm:text-2xl mt-2 text-[hsl(var(--primary))]">{layer.tagline}</p>
              </div>
              <div className="md:col-span-4">
                <p className="text-sm sm:text-base leading-relaxed text-[hsl(var(--muted-foreground))] max-w-sm">
                  {layer.detail}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Progress count, bottom-right */}
      <div className="absolute bottom-8 right-5 sm:right-8 z-20 font-display tabular-nums">
        <span className="text-2xl text-[hsl(var(--foreground))]">0{active + 1}</span>
        <span className="text-sm text-[hsl(var(--muted-foreground))]"> / 0{forestLayers.length}</span>
      </div>
    </section>
  );
}
