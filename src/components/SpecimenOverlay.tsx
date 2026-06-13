import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowLeft, ArrowRight, MapPin, Layers, Sparkles, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { type Species, iucnMeta } from '../data/species';
import { lockScroll, unlockScroll } from '../lib/scrollLock';

const trendIcon = { Declining: TrendingDown, Stable: Minus, Increasing: TrendingUp } as const;

interface Props {
  species: Species | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function SpecimenOverlay({ species, onClose, onPrev, onNext }: Props) {
  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    },
    [onClose, onPrev, onNext]
  );

  useEffect(() => {
    if (!species) return;
    document.addEventListener('keydown', handleKey);
    lockScroll();
    return () => {
      document.removeEventListener('keydown', handleKey);
      unlockScroll();
    };
  }, [species, handleKey]);

  const TrendIcon = species ? trendIcon[species.populationTrend] : Minus;

  return (
    <AnimatePresence mode="wait">
      {species && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[120] flex"
          style={{ background: 'hsl(var(--background) / 0.86)', backdropFilter: 'blur(14px)' }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={species.name}
        >
          <motion.article
            key={species.id}
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative m-auto w-full max-w-6xl max-h-[92svh] overflow-y-auto glass hairline rounded-2xl"
          >
            {/* Top bar */}
            <div className="sticky top-0 z-20 flex items-center justify-between px-5 sm:px-8 py-4 hairline-b" style={{ background: 'hsl(var(--surface) / 0.7)', backdropFilter: 'blur(12px)' }}>
              <span className="font-mono text-xs text-[hsl(var(--primary))]">{species.specimen}</span>
              <div className="flex items-center gap-2">
                <button data-cursor onClick={onPrev} aria-label="Previous specimen" className="w-9 h-9 rounded-full hairline flex items-center justify-center hover:bg-[hsl(var(--surface-raised))] transition-colors cursor-pointer">
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button data-cursor onClick={onNext} aria-label="Next specimen" className="w-9 h-9 rounded-full hairline flex items-center justify-center hover:bg-[hsl(var(--surface-raised))] transition-colors cursor-pointer">
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button data-cursor onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-full hairline flex items-center justify-center hover:bg-[hsl(var(--accent)/0.2)] transition-colors cursor-pointer ml-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2">
              {/* Image */}
              <div className="relative h-72 md:h-auto md:min-h-[560px] overflow-hidden">
                <img src={species.image} alt={species.name} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 50%, hsl(var(--background)) 100%), linear-gradient(90deg, transparent 70%, hsl(var(--surface) / 0.6) 100%)' }} />
                <div className="absolute bottom-5 left-5">
                  <span className="px-3 py-1.5 rounded-full text-[11px] font-semibold" style={{ background: iucnMeta[species.iucn].color, color: 'hsl(var(--background))' }}>
                    {species.iucn} · {species.status}
                  </span>
                </div>
              </div>

              {/* Detail */}
              <div className="p-6 sm:p-10">
                <span className="mono-label">{species.category} · {species.role}</span>
                <h2 className="font-display mt-3 leading-[0.92] tracking-[-0.02em]" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', fontWeight: 300 }}>
                  {species.name}
                </h2>
                <p className="font-display italic text-lg mt-1 text-[hsl(var(--muted-foreground))]">{species.scientificName}</p>

                {/* Keystone weighting */}
                <div className="mt-7">
                  <div className="flex items-center justify-between mb-2">
                    <span className="mono-label">Keystone weighting</span>
                    <span className="font-mono text-xs text-[hsl(var(--primary))]">{species.importance}/100</span>
                  </div>
                  <div className="h-1 rounded-full overflow-hidden" style={{ background: 'hsl(var(--muted))' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${species.importance}%` }} transition={{ duration: 1, delay: 0.25, ease: [0.16, 1, 0.3, 1] }} className="h-full" style={{ background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--glow)))' }} />
                  </div>
                </div>

                <p className="mt-7 text-sm sm:text-base leading-relaxed text-[hsl(var(--muted-foreground))]">{species.description}</p>

                {/* Fun fact */}
                <div className="mt-6 p-4 rounded-xl hairline" style={{ background: 'hsl(var(--secondary) / 0.06)' }}>
                  <div className="flex gap-3">
                    <Sparkles className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'hsl(var(--secondary))' }} />
                    <p className="text-sm leading-relaxed text-[hsl(var(--foreground))]">{species.funFact}</p>
                  </div>
                </div>

                {/* Meta grid */}
                <dl className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-5 hairline-t pt-6">
                  <Meta icon={<Layers className="w-4 h-4" />} label="Forest layer" value={species.layer} />
                  <Meta icon={<TrendIcon className="w-4 h-4" />} label="Population trend" value={`${species.populationTrend} · ${species.populationStatus}`} />
                  <div className="sm:col-span-2">
                    <Meta icon={<MapPin className="w-4 h-4" />} label="Range" value={species.habitatArea} />
                  </div>
                </dl>
              </div>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Meta({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 text-[hsl(var(--primary))]">{icon}</span>
      <div>
        <dt className="mono-label">{label}</dt>
        <dd className="text-sm text-[hsl(var(--foreground))] mt-0.5 leading-snug">{value}</dd>
      </div>
    </div>
  );
}
