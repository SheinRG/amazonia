/**
 * StrataTree — a tall, neon line-art kapok (ceiba) that assembles as the viewer
 * descends the forest strata. Purely presentational: Strata.tsx queries the four
 * groups by class (.tree-emergent / .tree-canopy / .tree-understory / .tree-floor)
 * and drives the stroke-draw + dot-convergence animation from its scroll timeline.
 *
 * ONE connected skeleton. Junctions share EXACT coordinates so the figure reads as
 * a single organism:
 *   apex            (200, 60)
 *   crown core      (200, 235)   ← spike meets canopy meets trunk
 *   trunk           (200, 235) → (200, 530)  gentle S-sway
 *   root collar     (200, 530)   ← buttress fins + roots fan from here
 *
 * Path DIRECTION matters: strokeDashoffset draws from each path's START. So every
 * child path's d-string STARTS at its junction on the parent and flows outward/down,
 * letting the whole tree grow continuously out of itself:
 *   • crown spike  STARTS at the core and grows UP to the apex
 *   • canopy arcs  START near the core and sweep outward
 *   • trunk        STARTS at the core and grows DOWN
 *   • buttress fins START at the collar and flare out + down
 *
 * Every <path> carries pathLength={1} so strokeDasharray/offset draws uniformly
 * regardless of true geometric length. Every .tree-dot sits at its FINAL resting
 * spot — the timeline scatters them and lets them fly home.
 */

const glowLime = 'drop-shadow(0 0 5px rgba(199,240,143,0.7)) drop-shadow(0 0 16px rgba(155,212,90,0.4)) drop-shadow(0 0 30px rgba(31,184,102,0.22))';
const glowEmerald = 'drop-shadow(0 0 5px rgba(60,220,130,0.7)) drop-shadow(0 0 16px rgba(31,184,102,0.45)) drop-shadow(0 0 30px rgba(31,184,102,0.25))';
const glowRoot = 'drop-shadow(0 0 5px rgba(150,220,140,0.6)) drop-shadow(0 0 14px rgba(127,201,122,0.35)) drop-shadow(0 0 26px rgba(160,140,90,0.2))';

// Palette
const lime = '#c7f08f';
const limeDeep = '#9bd45a';
const emerald = '#1fb866';
const root = '#7fc97a';

export default function StrataTree({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      viewBox="0 0 400 700"
      className={className}
      style={style}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <style>{`
        .tree-dot {
          transform-box: fill-box;
          transform-origin: center;
          animation: tree-breathe 3s ease-in-out infinite;
        }
        .tree-dot:nth-of-type(2n)   { animation-duration: 3.6s; animation-delay: -0.6s; }
        .tree-dot:nth-of-type(3n)   { animation-duration: 2.7s; animation-delay: -1.2s; }
        .tree-dot:nth-of-type(4n)   { animation-duration: 4s;   animation-delay: -1.8s; }
        .tree-dot:nth-of-type(5n)   { animation-duration: 2.5s; animation-delay: -0.9s; }
        @keyframes tree-breathe {
          0%, 100% { opacity: 0.7; transform: scale(1); }
          50%      { opacity: 1;   transform: scale(1.25); }
        }
      `}</style>

      {/* ============ EMERGENT — crown core → apex spike + topmost branchlets ============ */}
      {/* Author parent→child: main spike first, then the branchlets that hang off it. */}
      <g className="tree-emergent" style={{ filter: glowLime }}>
        {/* central crown spike — STARTS at the core (200,235), gentle S up to the apex (200,60) */}
        <path d="M200 235 C 196 188, 204 132, 200 60" pathLength={1} stroke={lime} strokeWidth={2.6} />
        {/* twin upper limbs forking off the spike toward the flat-topped crown shoulders */}
        <path d="M200 150 C 178 132, 156 122, 132 112" pathLength={1} stroke={lime} strokeWidth={2.1} />
        <path d="M200 142 C 224 124, 248 114, 274 106" pathLength={1} stroke={lime} strokeWidth={2.1} />
        {/* short apex flares either side of the tip */}
        <path d="M200 92 C 190 76, 182 66, 170 60" pathLength={1} stroke={limeDeep} strokeWidth={1.7} />
        <path d="M200 84 C 212 70, 222 62, 234 58" pathLength={1} stroke={limeDeep} strokeWidth={1.7} />
        {/* fine twiglets off the upper limbs */}
        <path d="M132 112 C 124 104, 118 98, 108 96" pathLength={1} stroke={limeDeep} strokeWidth={1.4} />
        <path d="M274 106 C 282 98, 288 92, 298 90" pathLength={1} stroke={limeDeep} strokeWidth={1.4} />
        {/* a single high branchlet crowning the tip */}
        <path d="M200 60 C 194 50, 192 44, 196 36" pathLength={1} stroke={limeDeep} strokeWidth={1.3} />

        <circle className="tree-dot" cx={200} cy={60} r={2.6} fill={lime} />
        <circle className="tree-dot" cx={132} cy={112} r={2.4} fill={lime} />
        <circle className="tree-dot" cx={274} cy={106} r={2.4} fill={lime} />
        <circle className="tree-dot" cx={170} cy={60} r={2} fill={limeDeep} />
        <circle className="tree-dot" cx={234} cy={58} r={2} fill={limeDeep} />
        <circle className="tree-dot" cx={108} cy={96} r={2.1} fill={limeDeep} />
        <circle className="tree-dot" cx={298} cy={90} r={2.1} fill={limeDeep} />
        <circle className="tree-dot" cx={196} cy={36} r={1.9} fill={limeDeep} />
      </g>

      {/* ============ CANOPY — broad, slightly flat-topped umbrella arcs ============ */}
      {/* Author parent→child: the two big shoulder sweeps first, then inner arcs, then fronds. */}
      <g className="tree-canopy" style={{ filter: glowLime }}>
        {/* wide LEFT shoulder sweep — STARTS at the core, flat across the top then drapes down */}
        <path d="M200 235 C 142 196, 88 204, 58 250 C 40 278, 40 306, 56 326" pathLength={1} stroke={lime} strokeWidth={2.7} />
        {/* wide RIGHT shoulder sweep — STARTS at the core, mirror with asymmetry */}
        <path d="M200 235 C 260 198, 316 206, 346 254 C 364 282, 362 310, 344 330" pathLength={1} stroke={lime} strokeWidth={2.7} />
        {/* inner LEFT arc — STARTS at the core, a fuller mid-layer */}
        <path d="M200 250 C 158 224, 116 234, 92 274 C 80 294, 80 312, 92 326" pathLength={1} stroke={limeDeep} strokeWidth={2.2} />
        {/* inner RIGHT arc — STARTS at the core */}
        <path d="M200 250 C 244 226, 286 236, 308 276 C 320 296, 318 312, 306 324" pathLength={1} stroke={limeDeep} strokeWidth={2.2} />
        {/* flat-topped central mound bridging the two shoulders, STARTS left, sweeps right */}
        <path d="M118 226 C 150 196, 250 196, 282 230" pathLength={1} stroke={lime} strokeWidth={2.4} />
        {/* drooping outer fronds — START at the shoulder tips and fall */}
        <path d="M58 250 C 46 274, 42 300, 52 326" pathLength={1} stroke={limeDeep} strokeWidth={1.6} />
        <path d="M346 254 C 358 278, 360 304, 348 330" pathLength={1} stroke={limeDeep} strokeWidth={1.6} />
        {/* interior frond tips hanging from the inner arcs */}
        <path d="M92 274 C 86 292, 86 308, 94 322" pathLength={1} stroke={limeDeep} strokeWidth={1.4} />
        <path d="M308 276 C 314 294, 314 310, 306 322" pathLength={1} stroke={limeDeep} strokeWidth={1.4} />

        <circle className="tree-dot" cx={58} cy={250} r={2.6} fill={lime} />
        <circle className="tree-dot" cx={346} cy={254} r={2.6} fill={lime} />
        <circle className="tree-dot" cx={92} cy={274} r={2.3} fill={limeDeep} />
        <circle className="tree-dot" cx={308} cy={276} r={2.3} fill={limeDeep} />
        <circle className="tree-dot" cx={118} cy={226} r={2.4} fill={lime} />
        <circle className="tree-dot" cx={282} cy={230} r={2.4} fill={lime} />
        <circle className="tree-dot" cx={56} cy={326} r={2} fill={limeDeep} />
        <circle className="tree-dot" cx={344} cy={330} r={2} fill={limeDeep} />
        <circle className="tree-dot" cx={94} cy={322} r={1.9} fill={limeDeep} />
        <circle className="tree-dot" cx={306} cy={322} r={1.9} fill={limeDeep} />
      </g>

      {/* ============ UNDERSTORY — clean tapering trunk, side branches, hanging vine ============ */}
      {/* Author parent→child: heavy trunk core first, then the two contour lines, then branches/vine. */}
      <g className="tree-understory" style={{ filter: glowEmerald }}>
        {/* trunk CORE — heavy center line, STARTS at the core (200,235), subtle S down to the collar (200,530) */}
        <path d="M200 235 C 197 330, 203 432, 200 530" pathLength={1} stroke={emerald} strokeWidth={3.2} />
        {/* left contour — STARTS high, taper-converges back toward the core near the collar */}
        <path d="M191 264 C 187 350, 189 446, 196 526" pathLength={1} stroke={emerald} strokeWidth={1.8} />
        {/* right contour — STARTS high, taper-converges */}
        <path d="M209 264 C 213 350, 211 446, 204 526" pathLength={1} stroke={emerald} strokeWidth={1.8} />
        {/* side branch LEFT, mid trunk — STARTS on the trunk and reaches out + up */}
        <path d="M199 360 C 168 344, 142 342, 118 352 C 104 358, 98 366, 100 378" pathLength={1} stroke={emerald} strokeWidth={2} />
        {/* side branch RIGHT, a touch lower — STARTS on the trunk */}
        <path d="M201 408 C 234 394, 262 394, 286 408" pathLength={1} stroke={emerald} strokeWidth={1.9} />
        {/* upturned twig off the left branch — STARTS at its elbow */}
        <path d="M118 352 C 112 342, 110 334, 114 326" pathLength={1} stroke={root} strokeWidth={1.4} />
        {/* hanging VINE off the right branch — STARTS at the branch tip and drips down */}
        <path d="M286 408 C 292 440, 286 470, 294 498 C 298 514, 294 528, 300 544" pathLength={1} stroke={limeDeep} strokeWidth={1.5} />

        <circle className="tree-dot" cx={200} cy={300} r={2.5} fill={emerald} />
        <circle className="tree-dot" cx={200} cy={408} r={2.5} fill={emerald} />
        <circle className="tree-dot" cx={100} cy={378} r={2.3} fill={emerald} />
        <circle className="tree-dot" cx={114} cy={326} r={2} fill={root} />
        <circle className="tree-dot" cx={286} cy={408} r={2.3} fill={emerald} />
        <circle className="tree-dot" cx={300} cy={544} r={2.2} fill={limeDeep} />
        <circle className="tree-dot" cx={200} cy={470} r={2.5} fill={emerald} />
        <circle className="tree-dot" cx={200} cy={530} r={2.6} fill={emerald} />
      </g>

      {/* ============ FOREST FLOOR — buttress fins, splay roots, root tips, ground hairline ============ */}
      {/* Author parent→child: the big buttress fins first, then inner roots, then tips, then ground. */}
      <g className="tree-floor" style={{ filter: glowRoot }}>
        {/* big LEFT buttress fin — STARTS at the collar (200,530), flares wide and plants into the floor */}
        <path d="M200 530 C 182 548, 160 564, 128 584 C 110 596, 92 602, 74 606" pathLength={1} stroke={root} strokeWidth={2.8} />
        {/* big RIGHT buttress fin — STARTS at the collar, mirror with asymmetry */}
        <path d="M200 530 C 220 548, 244 564, 276 584 C 294 596, 312 602, 330 606" pathLength={1} stroke={root} strokeWidth={2.8} />
        {/* inner LEFT buttress — STARTS at the collar, a shorter, steeper fin */}
        <path d="M200 532 C 188 552, 172 566, 150 580" pathLength={1} stroke={root} strokeWidth={2.2} />
        {/* inner RIGHT buttress — STARTS at the collar */}
        <path d="M200 532 C 214 552, 230 566, 252 580" pathLength={1} stroke={root} strokeWidth={2.2} />
        {/* central tap root — STARTS at the collar and plunges straight down */}
        <path d="M200 532 C 199 558, 201 584, 200 610" pathLength={1} stroke={emerald} strokeWidth={2.4} />
        {/* outer splay roots — START where the big fins plant, creep along the floor */}
        <path d="M128 584 C 110 596, 90 602, 70 604" pathLength={1} stroke={root} strokeWidth={1.7} />
        <path d="M276 584 C 294 596, 314 602, 334 604" pathLength={1} stroke={root} strokeWidth={1.7} />
        {/* fine root tips */}
        <path d="M74 606 C 64 610, 56 612, 48 612" pathLength={1} stroke={root} strokeWidth={1.4} />
        <path d="M330 606 C 340 610, 348 612, 356 612" pathLength={1} stroke={root} strokeWidth={1.4} />
        <path d="M200 610 C 198 622, 200 632, 198 642" pathLength={1} stroke={emerald} strokeWidth={1.6} />
        {/* faint ground hairline — STARTS far left, runs across under the collar */}
        <path d="M40 596 C 130 588, 270 588, 360 596" pathLength={1} stroke={root} strokeWidth={1.2} opacity={0.6} />

        <circle className="tree-dot" cx={200} cy={530} r={2.5} fill={root} />
        <circle className="tree-dot" cx={128} cy={584} r={2.3} fill={root} />
        <circle className="tree-dot" cx={276} cy={584} r={2.3} fill={root} />
        <circle className="tree-dot" cx={74} cy={606} r={2} fill={root} />
        <circle className="tree-dot" cx={330} cy={606} r={2} fill={root} />
        <circle className="tree-dot" cx={150} cy={580} r={2.1} fill={root} />
        <circle className="tree-dot" cx={252} cy={580} r={2.1} fill={root} />
        <circle className="tree-dot" cx={200} cy={642} r={2} fill={emerald} />
      </g>
    </svg>
  );
}
