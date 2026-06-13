import { useEffect, useLayoutEffect, useRef } from 'react';
import { motion, useInView, useSpring, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const MANIFESTO =
  'One in every ten known species on Earth lives in this single forest. It breathes out a fifth of the planet’s oxygen and stores decades of human carbon in its wood. Yet every minute, an area the size of a football pitch is cleared. This archive exists to make what we are losing impossible to ignore.';

const stats = [
  { value: 390, suffix: 'B', label: 'Individual trees', sub: 'across the basin' },
  { value: 16000, suffix: '', label: 'Tree species', sub: 'catalogued so far' },
  { value: 2.5, suffix: 'M', label: 'Insect species', sub: 'est. — most unnamed' },
  { value: 20, suffix: '%', label: 'Of Earth’s oxygen', sub: 'produced here yearly' },
];

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const spring = useSpring(0, { mass: 1, stiffness: 60, damping: 22 });
  const display = useTransform(spring, (v) => {
    if (value >= 1000) return Math.round(v).toLocaleString();
    if (!Number.isInteger(value)) return v.toFixed(1);
    return Math.round(v).toString();
  });

  useEffect(() => {
    if (inView) spring.set(value);
  }, [inView, spring, value]);

  return (
    <span ref={ref} className="tabular-nums">
      <motion.span>{display}</motion.span>
      {suffix}
    </span>
  );
}

export default function Manifesto() {
  const sectionRef = useRef<HTMLElement>(null);
  const wordsRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const words = wordsRef.current?.querySelectorAll('.mf-word');
      if (!words) return;
      gsap.fromTo(
        words,
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: {
            trigger: wordsRef.current,
            start: 'top 78%',
            end: 'bottom 55%',
            scrub: true,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="manifesto" className="relative py-28 sm:py-40 px-5 sm:px-8">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex items-center gap-4 mb-14">
          <span className="mono-label">N°01 — Manifesto</span>
          <span className="flex-1 h-px bg-[var(--hairline)]" />
        </div>

        <p
          ref={wordsRef}
          className="font-display max-w-5xl leading-[1.18] tracking-[-0.01em]"
          style={{ fontSize: 'clamp(1.6rem, 4.2vw, 3.6rem)', fontWeight: 300 }}
        >
          {MANIFESTO.split(' ').map((word, i) => (
            <span key={i} className="mf-word inline-block mr-[0.25em]">
              {word}
            </span>
          ))}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px mt-20 sm:mt-28 bg-[var(--hairline)] hairline">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="p-6 sm:p-8"
              style={{ background: 'hsl(var(--background))' }}
            >
              <div className="font-display text-[hsl(var(--primary))]" style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)', fontWeight: 300 }}>
                <Counter value={stat.value} suffix={stat.suffix} />
              </div>
              <div className="mt-3 text-sm text-[hsl(var(--foreground))]">{stat.label}</div>
              <div className="mono-label mt-1">{stat.sub}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
