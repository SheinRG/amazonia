import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { type IndexEntry, iucnMeta } from '../data/species';
import { lockScroll, unlockScroll } from '../lib/scrollLock';

export default function IndexPopup({ entry, onClose }: { entry: IndexEntry | null; onClose: () => void }) {
  useEffect(() => {
    if (!entry) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    lockScroll();
    return () => {
      document.removeEventListener('keydown', onKey);
      unlockScroll();
    };
  }, [entry, onClose]);

  return (
    <AnimatePresence>
      {entry && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[110] flex items-center justify-center p-5"
          style={{ background: 'hsl(var(--background) / 0.82)', backdropFilter: 'blur(12px)' }}
          role="dialog"
          aria-modal="true"
          aria-label={entry.name}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl glass hairline overflow-hidden"
          >
            {/* accent edge keyed to conservation status */}
            <div className="h-1 w-full" style={{ background: iucnMeta[entry.iucn].color }} />

            <button
              onClick={onClose}
              data-cursor
              aria-label="Close"
              className="absolute top-4 right-4 w-9 h-9 rounded-full hairline flex items-center justify-center hover:bg-[hsl(var(--surface-raised))] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-7 sm:p-9">
              <span className="mono-label">Field Index · {entry.category}</span>
              <h3 className="font-display mt-3 leading-[0.95] tracking-[-0.01em]" style={{ fontSize: 'clamp(1.9rem, 5vw, 2.8rem)', fontWeight: 300 }}>
                {entry.name}
              </h3>
              <p className="font-display italic text-base text-[hsl(var(--muted-foreground))] mt-1">{entry.scientificName}</p>

              {/* status chip */}
              <div className="mt-5 flex items-center gap-2">
                <span
                  className="font-mono text-[11px] px-2 py-1 rounded"
                  style={{ color: iucnMeta[entry.iucn].color, border: `1px solid ${iucnMeta[entry.iucn].color}` }}
                >
                  {entry.iucn}
                </span>
                <span className="text-xs text-[hsl(var(--muted-foreground))]">{iucnMeta[entry.iucn].label}</span>
              </div>

              <p className="mt-6 text-sm sm:text-base leading-relaxed text-[hsl(var(--foreground))]/90">
                {entry.blurb}
              </p>

              <p className="mono-label mt-7 hairline-t pt-4">
                Catalogued in the Amazon field index
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
