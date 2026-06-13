import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react';
import { speciesData, categories, speciesIndex, iucnMeta, type Species, type IndexEntry } from '../data/species';
import SpecimenOverlay from './SpecimenOverlay';
import IndexPopup from './IndexPopup';

export default function SpeciesAtlas() {
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [activeEntry, setActiveEntry] = useState<IndexEntry | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return speciesData.filter((s) => {
      const matchCat = category === 'All' || s.category === category;
      const matchQuery = !q || s.name.toLowerCase().includes(q) || s.scientificName.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [category, query]);

  const selected: Species | null = activeIndex !== null ? filtered[activeIndex] ?? null : null;

  const step = (dir: number) => {
    if (activeIndex === null || filtered.length === 0) return;
    setActiveIndex((activeIndex + dir + filtered.length) % filtered.length);
  };

  return (
    <section id="atlas" className="relative py-24 sm:py-32 px-5 sm:px-8">
      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <span className="mono-label">N°03 — Atlas</span>
          <span className="flex-1 h-px bg-[var(--hairline)]" />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-12">
          <h2 className="font-display leading-[0.9] tracking-[-0.02em]" style={{ fontSize: 'clamp(2.6rem, 7vw, 6rem)', fontWeight: 300 }}>
            Species <span className="italic text-gradient-glow">Catalogue</span>
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
            Twelve keystone specimens, fully documented — followed by an extended field index of the wider Amazon community.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-3">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const isActive = category === cat;
              return (
                <button
                  key={cat}
                  data-cursor
                  onClick={() => { setCategory(cat); setActiveIndex(null); }}
                  className="px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 cursor-pointer hairline"
                  style={isActive
                    ? { background: 'hsl(var(--foreground))', color: 'hsl(var(--background))', borderColor: 'transparent' }
                    : { background: 'transparent', color: 'hsl(var(--muted-foreground))' }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search */}
          <div className="md:ml-auto relative flex items-center">
            <Search className="w-4 h-4 absolute left-3 text-[hsl(var(--muted-foreground))]" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActiveIndex(null); }}
              placeholder="Search by name…"
              aria-label="Search species"
              className="w-full md:w-64 pl-9 pr-3 py-2 rounded-full bg-transparent hairline text-sm text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] focus:outline-none focus:border-[hsl(var(--primary)/0.5)] transition-colors"
            />
          </div>
        </div>

        {/* Count readout */}
        <div className="mono-label mb-8 hairline-b pb-4">
          {filtered.length.toString().padStart(2, '0')} specimens shown
          {category !== 'All' && ` · ${category}`}
          {query && ` · “${query}”`}
        </div>

        {/* Grid */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--hairline)] hairline">
          <AnimatePresence mode="popLayout">
            {filtered.map((species, i) => (
              <motion.button
                layout
                key={species.id}
                data-cursor
                onClick={() => setActiveIndex(i)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, delay: i * 0.04 }}
                className="specimen-card group relative text-left p-5 flex flex-col"
                style={{ background: 'hsl(var(--background))' }}
              >
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg mb-4" style={{ background: 'hsl(var(--surface))' }}>
                  <img
                    src={species.image}
                    alt={species.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 55%, hsl(var(--background) / 0.7) 100%)' }} />
                  <span
                    className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-[10px] font-bold"
                    style={{ background: iucnMeta[species.iucn].color, color: 'hsl(var(--background))' }}
                  >
                    {species.iucn}
                  </span>
                  <span className="absolute top-3 right-3 font-mono text-[10px] text-[hsl(var(--foreground)/0.7)]">{species.specimen}</span>
                </div>

                {/* Text */}
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl leading-tight">{species.name}</h3>
                  <span className="font-mono text-[10px] text-[hsl(var(--muted-foreground))] shrink-0">{species.layer}</span>
                </div>
                <p className="font-display italic text-sm text-[hsl(var(--muted-foreground))] mt-0.5">{species.scientificName}</p>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-[hsl(var(--muted-foreground))]">{species.role}</span>
                  <span className="flex items-center gap-1.5 text-xs text-[hsl(var(--primary))] opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    View specimen
                    <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </span>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="py-20 text-center">
            <p className="font-display text-2xl text-[hsl(var(--muted-foreground))]">No specimens match.</p>
            <button onClick={() => { setCategory('All'); setQuery(''); }} className="mt-4 mono-label underline cursor-pointer" data-cursor>
              Reset filters
            </button>
          </div>
        )}

        {/* Extended A–Z field index */}
        <div className="mt-24">
          <div className="flex items-center gap-4 mb-8">
            <span className="mono-label">Extended field index</span>
            <span className="flex-1 h-px bg-[var(--hairline)]" />
            <span className="mono-label">{speciesIndex.length} entries</span>
          </div>

          <div className="hairline rounded-xl overflow-hidden">
            {speciesIndex.map((entry, i) => (
              <motion.button
                key={entry.name}
                data-cursor
                onClick={() => setActiveEntry(entry)}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: Math.min(i * 0.015, 0.4) }}
                className="group w-full text-left grid grid-cols-12 gap-2 items-center px-4 sm:px-6 py-3.5 hairline-b last:border-b-0 hover:bg-[hsl(var(--surface)/0.5)] transition-colors duration-300 cursor-pointer"
              >
                <span className="col-span-1 font-mono text-[10px] text-[hsl(var(--muted-foreground))]">{(i + 1).toString().padStart(2, '0')}</span>
                <span className="col-span-6 sm:col-span-5 font-display text-base sm:text-lg group-hover:text-[hsl(var(--primary))] transition-colors flex items-center gap-2">
                  {entry.name}
                  <span className="text-[hsl(var(--primary))] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 text-xs">→</span>
                </span>
                <span className="hidden sm:block sm:col-span-4 font-display italic text-sm text-[hsl(var(--muted-foreground))]">{entry.scientificName}</span>
                <span className="col-span-3 sm:col-span-1 text-xs text-[hsl(var(--muted-foreground))] text-right sm:text-left">{entry.category}</span>
                <span className="col-span-2 sm:col-span-1 text-right">
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded" style={{ color: iucnMeta[entry.iucn].color, border: `1px solid ${iucnMeta[entry.iucn].color}` }}>
                    {entry.iucn}
                  </span>
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      <SpecimenOverlay species={selected} onClose={() => setActiveIndex(null)} onPrev={() => step(-1)} onNext={() => step(1)} />
      <IndexPopup entry={activeEntry} onClose={() => setActiveEntry(null)} />
    </section>
  );
}
