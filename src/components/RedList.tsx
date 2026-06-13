import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { endangeredSpeciesSpotlight } from '../data/species';

export default function RedList() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = endangeredSpeciesSpotlight[index];

  const select = useCallback((i: number) => setIndex(i), []);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setIndex((p) => (p + 1) % endangeredSpeciesSpotlight.length), 6500);
    return () => clearInterval(t);
  }, [paused, index]);

  return (
    <section id="redlist" className="relative py-24 sm:py-32 px-5 sm:px-8 overflow-hidden">
      {/* warm red wash */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 80% 0%, hsl(var(--accent) / 0.08) 0%, transparent 55%)' }} />

      <div className="max-w-[1400px] mx-auto relative">
        <div className="flex items-center gap-4 mb-12">
          <span className="mono-label" style={{ color: 'hsl(var(--accent))' }}>N°04 — Red List</span>
          <span className="flex-1 h-px" style={{ background: 'hsl(var(--accent) / 0.25)' }} />
          <span className="flex items-center gap-2 mono-label">
            <span className="h-2 w-2 rounded-full animate-pulse-dot" style={{ background: 'hsl(var(--accent))' }} />
            Live conservation status
          </span>
        </div>

        <h2 className="font-display leading-[0.88] tracking-[-0.02em] mb-14" style={{ fontSize: 'clamp(2.6rem, 8vw, 7rem)', fontWeight: 300 }}>
          On the <span className="italic" style={{ color: 'hsl(var(--accent))' }}>brink</span>
        </h2>

        <div
          className="grid lg:grid-cols-12 gap-8 lg:gap-12"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Feature */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden hairline">
              <AnimatePresence mode="wait">
                <motion.img
                  key={current.id}
                  src={current.image}
                  alt={current.name}
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </AnimatePresence>
              <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 45%, hsl(var(--background) / 0.92) 100%)' }} />
              <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8">
                <AnimatePresence mode="wait">
                  <motion.div key={current.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
                    <span className="inline-block px-3 py-1 rounded-full text-[11px] font-semibold mb-3" style={{ background: 'hsl(var(--accent))', color: '#fff' }}>
                      {current.status} · {current.population}
                    </span>
                    <h3 className="font-display text-3xl sm:text-5xl leading-none">{current.name}</h3>
                    <p className="font-display italic text-[hsl(var(--muted-foreground))] mt-1">{current.scientificName}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Detail */}
          <div className="lg:col-span-5 flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div key={current.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                <p className="text-sm sm:text-base leading-relaxed text-[hsl(var(--muted-foreground))]">{current.description}</p>

                <div className="mt-6">
                  <span className="font-semibold text-[hsl(var(--primary))] text-sm">Why it matters — </span>
                  <span className="text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">{current.whyItMatters}</span>
                </div>

                <div className="mt-7 hairline-t pt-5">
                  <span className="mono-label">Primary threats</span>
                  <ul className="mt-3 space-y-2">
                    {current.threats.map((t) => (
                      <li key={t} className="flex items-start gap-2.5 text-sm text-[hsl(var(--foreground))]">
                        <span className="mt-1.5 h-1 w-1 rounded-full shrink-0" style={{ background: 'hsl(var(--accent))' }} />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Selector */}
            <div className="mt-auto pt-8">
              <div className="space-y-1">
                {endangeredSpeciesSpotlight.map((s, i) => (
                  <button
                    key={s.id}
                    data-cursor
                    onClick={() => select(i)}
                    className="group w-full flex items-center justify-between py-2.5 text-left cursor-pointer hairline-b last:border-b-0"
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-[10px]" style={{ color: index === i ? 'hsl(var(--accent))' : 'hsl(var(--muted-foreground))' }}>
                        0{i + 1}
                      </span>
                      <span
                        className="text-sm transition-colors duration-300"
                        style={{ color: index === i ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))' }}
                      >
                        {s.name}
                      </span>
                    </div>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 transition-all duration-300"
                      style={{ color: index === i ? 'hsl(var(--accent))' : 'hsl(var(--muted-foreground))', opacity: index === i ? 1 : 0.3 }}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
