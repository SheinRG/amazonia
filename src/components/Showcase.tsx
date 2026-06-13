import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { speciesData } from '../data/species';

gsap.registerPlugin(ScrollTrigger);

const featured = speciesData.filter((s) => s.featured);

export default function Showcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const track = trackRef.current;
      if (!track) return;

      const getScroll = () => track.scrollWidth - window.innerWidth;

      // Pin the viewport and translate the horizontal track by its overflow
      // width, so vertical scroll reads as a horizontal pan across specimens.
      gsap.to(track, {
        x: () => -getScroll(),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${getScroll()}`,
          scrub: 0.6,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="showcase" className="relative h-[100svh] overflow-hidden" style={{ background: 'hsl(var(--surface) / 0.3)' }}>
      <div ref={trackRef} className="absolute top-0 left-0 h-full flex items-center will-change-transform">
        {/* Intro panel */}
        <div className="shrink-0 h-full flex flex-col justify-center px-6 sm:px-16" style={{ width: 'min(90vw, 640px)' }}>
          <span className="mono-label">N°—  Featured plates</span>
          <h2 className="font-display mt-4 leading-[0.88] tracking-[-0.02em]" style={{ fontSize: 'clamp(3rem, 9vw, 8rem)', fontWeight: 300 }}>
            The<br /><span className="italic text-gradient-glow">Keystones</span>
          </h2>
          <p className="mt-6 max-w-sm text-sm sm:text-base leading-relaxed text-[hsl(var(--muted-foreground))]">
            Pull a thread and the web unravels. These are the species whose removal would cascade through the entire forest.
          </p>
          <div className="mt-8 flex items-center gap-3 text-[hsl(var(--muted-foreground))]">
            <span className="mono-label">Scroll to pan</span>
            <span className="text-[hsl(var(--primary))] animate-pulse-dot">→</span>
          </div>
        </div>

        {/* Plates */}
        {featured.map((s, i) => (
          <article
            key={s.id}
            className="group shrink-0 h-full flex items-center px-4 sm:px-7"
            style={{ width: 'min(84vw, 520px)' }}
          >
            <div className="relative w-full overflow-hidden rounded-2xl hairline" style={{ height: 'min(72svh, 620px)' }}>
              <img src={s.image} alt={s.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, hsl(var(--background) / 0.2) 0%, transparent 35%, transparent 55%, hsl(var(--background) / 0.95) 100%)' }} />

              {/* Plate number */}
              <span className="absolute top-5 left-5 font-mono text-xs text-[hsl(var(--foreground)/0.75)]">
                Plate {(i + 1).toString().padStart(2, '0')} / {featured.length.toString().padStart(2, '0')}
              </span>
              <span className="absolute top-5 right-5 font-mono text-xs text-[hsl(var(--glow))]">{s.specimen}</span>

              {/* Caption */}
              <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8">
                <span className="mono-label">{s.role}</span>
                <h3 className="font-display mt-2 leading-[0.95] tracking-[-0.01em]" style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', fontWeight: 300 }}>
                  {s.name}
                </h3>
                <p className="font-display italic text-base text-[hsl(var(--muted-foreground))] mt-1">{s.scientificName}</p>
              </div>
            </div>
          </article>
        ))}

        {/* Outro spacer */}
        <div className="shrink-0 h-full flex items-center px-12">
          <span className="font-display italic text-[hsl(var(--muted-foreground))] whitespace-nowrap" style={{ fontSize: 'clamp(1.5rem,4vw,3rem)' }}>
            …and {speciesData.length - featured.length} more in the Atlas
          </span>
        </div>
      </div>
    </section>
  );
}
