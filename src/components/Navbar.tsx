import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { lockScroll, unlockScroll } from '../lib/scrollLock';

const navLinks = [
  { label: 'Index', href: '#hero', no: '00' },
  { label: 'Manifesto', href: '#manifesto', no: '01' },
  { label: 'Strata', href: '#strata', no: '02' },
  { label: 'Atlas', href: '#atlas', no: '03' },
  { label: 'Red List', href: '#redlist', no: '04' },
  { label: 'Canopy', href: '#ecosystem', no: '05' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lock background scroll while the full-screen mobile menu is open.
  useEffect(() => {
    if (!open) return;
    lockScroll();
    return () => unlockScroll();
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        className={`fixed top-0 inset-x-0 z-[100] transition-all duration-500 ${
          scrolled ? 'py-3 glass hairline-b' : 'py-5 bg-transparent'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 flex items-center justify-between">
          {/* Wordmark */}
          <button onClick={() => go('#hero')} data-cursor className="group flex items-center gap-2.5 cursor-pointer text-left">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full animate-pulse-dot" style={{ background: 'hsl(var(--glow))' }} />
            </span>
            <span className="font-display text-lg tracking-tight text-[hsl(var(--foreground))]">
              Amazônia
            </span>
            <span className="mono-label hidden sm:inline-block mt-0.5">/ The Living Archive</span>
          </button>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => go(link.href)}
                data-cursor
                className="group relative flex items-baseline gap-1.5 cursor-pointer"
              >
                <span className="font-mono text-[0.6rem] text-[hsl(var(--primary))] opacity-70">{link.no}</span>
                <span className="text-sm text-[hsl(var(--muted-foreground))] group-hover:text-[hsl(var(--foreground))] transition-colors duration-300">
                  {link.label}
                </span>
              </button>
            ))}
          </nav>

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen((v) => !v)}
            data-cursor
            aria-label="Toggle menu"
            aria-expanded={open}
            className="md:hidden flex flex-col gap-[5px] p-2 cursor-pointer"
          >
            <motion.span animate={{ rotate: open ? 45 : 0, y: open ? 7 : 0 }} className="block h-px w-6 bg-[hsl(var(--foreground))]" />
            <motion.span animate={{ opacity: open ? 0 : 1 }} className="block h-px w-6 bg-[hsl(var(--foreground))]" />
            <motion.span animate={{ rotate: open ? -45 : 0, y: open ? -7 : 0 }} className="block h-px w-6 bg-[hsl(var(--foreground))]" />
          </button>
        </div>
      </motion.header>

      {/* Mobile overlay */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[99] md:hidden flex flex-col justify-center px-8"
            style={{ background: 'hsl(var(--background) / 0.97)', backdropFilter: 'blur(20px)' }}
          >
            {navLinks.map((link, i) => (
              <motion.button
                key={link.label}
                onClick={() => go(link.href)}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08 * i + 0.1 }}
                className="group flex items-baseline gap-4 py-3 text-left hairline-b cursor-pointer"
              >
                <span className="font-mono text-xs text-[hsl(var(--primary))]">{link.no}</span>
                <span className="font-display text-4xl text-[hsl(var(--foreground))]">{link.label}</span>
              </motion.button>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
