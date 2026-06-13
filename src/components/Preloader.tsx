import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Preloader({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const start = performance.now();
    const DURATION = 1900;

    const tick = (now: number) => {
      const t = Math.min((now - start) / DURATION, 1);
      // ease-out so the count decelerates toward 100
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(eased * 100));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setDone(true), 350);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center"
          style={{ background: 'hsl(var(--background))' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="overflow-hidden"
          >
            <span className="mono-label">The Living Archive — Loading Specimens</span>
          </motion.div>

          <div className="mt-6 flex items-end gap-4">
            <span
              className="font-display leading-none tabular-nums"
              style={{ fontSize: 'clamp(4rem, 14vw, 11rem)', fontWeight: 300 }}
            >
              {count}
            </span>
            <span className="font-mono text-[hsl(var(--primary))] mb-4 sm:mb-7 text-lg">%</span>
          </div>

          {/* progress hairline */}
          <div className="mt-2 h-px w-[min(70vw,420px)] bg-[var(--hairline)] overflow-hidden">
            <motion.div
              className="h-full"
              style={{ background: 'hsl(var(--primary))', width: `${count}%` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
