import { motion } from 'framer-motion';

const columns = [
  {
    title: 'Archive',
    links: ['Index', 'Manifesto', 'Strata', 'Species Atlas', 'Red List', 'Network'],
  },
  {
    title: 'Act',
    links: ['Donate', 'Adopt a Species', 'Volunteer', 'Field Reports', 'Newsletter'],
  },
  {
    title: 'Connect',
    links: ['Instagram', 'YouTube', 'Bluesky', 'Contact', 'Press Kit'],
  },
];

export default function Footer() {
  return (
    <footer className="relative pt-24 sm:pt-32 overflow-hidden" style={{ background: 'hsl(var(--surface) / 0.4)' }}>
      <div className="hairline-t" />
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8">
        {/* Top */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-y-12 gap-x-8 pt-16">
          <div className="col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full animate-pulse-dot" style={{ background: 'hsl(var(--glow))' }} />
              <span className="font-display text-xl">Amazônia</span>
            </div>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
              A field archive of the world’s largest rainforest — built to make its biodiversity impossible to ignore, and its loss impossible to forget.
            </p>
            <p className="mono-label mt-6">3°S 60°W · 5.5M km² · est. 55M years</p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="mono-label mb-5">{col.title}</h4>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l}>
                    <a
                      href="#"
                      data-cursor
                      className="group inline-flex items-center gap-1.5 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors duration-300"
                    >
                      <span className="h-px w-0 group-hover:w-4 bg-[hsl(var(--primary))] transition-all duration-300" />
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Giant wordmark */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-20 sm:mt-28"
        >
          <h2
            className="font-display leading-[0.82] tracking-[-0.03em] text-center text-gradient-glow"
            style={{ fontSize: 'clamp(3.2rem, 17vw, 16rem)', fontWeight: 300 }}
          >
            AMAZÔNIA
          </h2>
        </motion.div>

        {/* Bottom bar */}
        <div className="hairline-t mt-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[hsl(var(--muted-foreground))]">
          <p>© {new Date().getFullYear()} The Living Archive. A conservation tribute.</p>
          <p className="font-mono opacity-70">Built with Three.js · GSAP · React</p>
        </div>
      </div>
    </footer>
  );
}
