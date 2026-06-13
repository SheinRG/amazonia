interface MarqueeProps {
  items: string[];
  duration?: number;
  className?: string;
  reverse?: boolean;
  separator?: string;
}

/** Seamless CSS marquee — duplicates the track so the loop has no visible seam. */
export default function Marquee({ items, duration = 38, className = '', reverse = false, separator = '✦' }: MarqueeProps) {
  const track = (
    <div
      className="marquee-track"
      style={{ ['--marquee-duration' as string]: `${duration}s`, animationDirection: reverse ? 'reverse' : 'normal' }}
      aria-hidden="true"
    >
      {items.map((item, i) => (
        <span key={i} className="inline-flex items-center">
          <span className={className}>{item}</span>
          <span className="mx-6 sm:mx-10 text-[hsl(var(--primary))] opacity-50 text-sm">{separator}</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="marquee">
      {track}
      {track}
    </div>
  );
}
