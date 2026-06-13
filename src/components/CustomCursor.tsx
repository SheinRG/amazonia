import { useEffect, useRef, useState } from 'react';

/**
 * Lightweight follower cursor for fine pointers only. A small dot tracks the
 * pointer instantly; a larger ring eases behind it and swells over anything
 * marked interactive ([data-cursor], a, button). Hidden entirely for touch
 * and reduced-motion users, who keep the native cursor.
 */
export default function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    setEnabled(true);
    document.documentElement.classList.add('cursor-none-host');

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { x: target.x, y: target.y };
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      }
      const interactive = (e.target as HTMLElement)?.closest('a, button, [data-cursor]');
      ringRef.current?.classList.toggle('cursor-ring--active', !!interactive);
    };

    const loop = () => {
      ring.x += (target.x - ring.x) * 0.18;
      ring.y += (target.y - ring.y) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${ring.x}px, ${ring.y}px)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', onMove);
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('cursor-none-host');
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <style>{`
        .cursor-ring { transition: width .25s ease, height .25s ease, background-color .25s ease, border-color .25s ease; }
        .cursor-ring--active { width: 56px !important; height: 56px !important; background: hsl(var(--primary) / 0.12) !important; border-color: hsl(var(--primary) / 0.6) !important; }
      `}</style>
      <div
        ref={ringRef}
        className="cursor-ring fixed top-0 left-0 z-[150] pointer-events-none rounded-full -ml-3.5 -mt-3.5"
        style={{ width: 28, height: 28, border: '1px solid hsl(var(--foreground) / 0.5)' }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 z-[150] pointer-events-none rounded-full -ml-[3px] -mt-[3px]"
        style={{ width: 6, height: 6, background: 'hsl(var(--glow))' }}
      />
    </>
  );
}
