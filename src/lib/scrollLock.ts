import type Lenis from 'lenis';

/**
 * Shared scroll-lock. Modals and the mobile menu can't just toggle
 * `body { overflow: hidden }` because Lenis drives scrolling off its own
 * rAF loop and ignores that. This singleton stops/starts the active Lenis
 * instance (when present) and falls back to native overflow when smooth
 * scroll is disabled (reduced motion / touch). A counter keeps nested locks
 * safe — scroll only resumes once the last opener releases it.
 */
let lenisInstance: Lenis | null = null;
let locks = 0;

export function registerLenis(instance: Lenis | null) {
  lenisInstance = instance;
}

export function lockScroll() {
  locks += 1;
  if (locks === 1) {
    document.body.style.overflow = 'hidden';
    lenisInstance?.stop();
  }
}

export function unlockScroll() {
  locks = Math.max(0, locks - 1);
  if (locks === 0) {
    document.body.style.overflow = '';
    lenisInstance?.start();
  }
}
