import { useLayoutEffect, useRef } from 'react';
import { motion, type Variants } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import HeroScene from './HeroScene';
import Marquee from './Marquee';

gsap.registerPlugin(ScrollTrigger);

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const marqueeSpecies = [
  'Panthera onca', 'Harpia harpyja', 'Inia geoffrensis', 'Ara macao',
  'Pteronura brasiliensis', 'Phyllobates terribilis', 'Eunectes murinus',
  'Morpho menelaus', 'Bradypus variegatus', 'Victoria amazonica',
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Two-plane scroll parallax: title lifts and fades faster than the scene,
      // which sinks slightly — depth without any 3D camera move.
      gsap.to(titleRef.current, {
        yPercent: -22,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to(sceneRef.current, {
        yPercent: 14,
        scale: 1.06,
        ease: 'none',
        scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const reveal: Variants = {
    hidden: { opacity: 0, y: 26 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.9, ease: EASE, delay: 0.5 + i * 0.12 },
    }),
  };

  return (
    <section ref={sectionRef} id="hero" className="relative min-h-[100svh] flex flex-col overflow-hidden">
      {/* 3D bioluminescent forest */}
      <div ref={sceneRef} className="absolute inset-0 z-0">
        <HeroScene />
        <div className="absolute inset-0 vignette pointer-events-none" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(180deg, hsl(var(--background) / 0.55) 0%, transparent 28%, transparent 62%, hsl(var(--background)) 100%)' }}
        />
      </div>

      {/* Top meta row */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.8 }}
        className="relative z-10 max-w-[1400px] w-full mx-auto px-5 sm:px-8 pt-28 sm:pt-32 flex justify-between items-start"
      >
        <span className="mono-label">N°00 — Index</span>
        <span className="mono-label text-right hidden sm:block">A field study of the<br />world’s largest rainforest</span>
      </motion.div>

      {/* Centerpiece */}
      <div ref={titleRef} className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 text-center">
        <motion.span variants={reveal} custom={0} initial="hidden" animate="visible" className="mono-label mb-5 sm:mb-7">
          10% of all life on Earth lives here
        </motion.span>

        <h1 className="font-display leading-[0.85] tracking-[-0.03em]">
          <motion.span
            variants={reveal}
            custom={1}
            initial="hidden"
            animate="visible"
            className="block"
            style={{ fontSize: 'clamp(3.4rem, 15vw, 14rem)', fontWeight: 300 }}
          >
            The Living
          </motion.span>
          <motion.span
            variants={reveal}
            custom={2}
            initial="hidden"
            animate="visible"
            className="block italic text-gradient-glow"
            style={{ fontSize: 'clamp(3.4rem, 15vw, 14rem)', fontWeight: 400 }}
          >
            Archive
          </motion.span>
        </h1>

        <motion.p
          variants={reveal}
          custom={3}
          initial="hidden"
          animate="visible"
          className="mt-7 sm:mt-9 max-w-xl text-sm sm:text-base leading-relaxed text-[hsl(var(--muted-foreground))]"
        >
          A catalogue of the Amazon’s keystone species — the predators, pollinators,
          and engineers holding the planet’s richest ecosystem together.
        </motion.p>

        <motion.div variants={reveal} custom={4} initial="hidden" animate="visible" className="mt-9 flex items-center gap-5">
          <button
            data-cursor
            onClick={() => document.querySelector('#atlas')?.scrollIntoView({ behavior: 'smooth' })}
            className="group relative px-8 py-3.5 rounded-full overflow-hidden cursor-pointer"
            style={{ background: 'hsl(var(--foreground))' }}
          >
            <span className="relative z-10 text-sm font-medium text-[hsl(var(--background))]">Enter the Atlas</span>
          </button>
          <button
            data-cursor
            onClick={() => document.querySelector('#manifesto')?.scrollIntoView({ behavior: 'smooth' })}
            className="group flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors cursor-pointer"
          >
            <span className="h-px w-6 bg-current group-hover:w-9 transition-all duration-300" />
            Why it matters
          </button>
        </motion.div>
      </div>

      {/* Scientific-name marquee strip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 1 }}
        className="relative z-10 py-4 hairline-t hairline-b glass"
      >
        <Marquee
          items={marqueeSpecies}
          duration={42}
          className="font-display italic text-lg sm:text-2xl text-[hsl(var(--foreground))] opacity-80"
        />
      </motion.div>
    </section>
  );
}
