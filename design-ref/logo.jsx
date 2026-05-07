// Cupomteca logo system — 4 variants
// Concept: horizontal lines (receipt/bars) arranged to form a "C" that also reads as dashboard bars
// Premium treatment: platinum/champagne metallic sheen on dark.

// Variant A — The Mark (square icon, for app icon / avatar)
const LogoMark = ({ size = 80, treatment = 'champagne', bg = 'black', rounded = 'soft' }) => {
  const id = 'lm-' + Math.random().toString(36).slice(2, 8);
  const bgFill = bg === 'black'
    ? `url(#${id}-bgGrad)`
    : bg === 'platinum' ? `url(#${id}-platGrad)` : '#fff';
  const markColor = treatment === 'champagne'
    ? `url(#${id}-goldGrad)`
    : treatment === 'platinum' ? `url(#${id}-platSheen)` : '#fff';
  const rx = rounded === 'soft' ? 18 : rounded === 'square' ? 0 : 44;

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block' }}>
      <defs>
        <linearGradient id={`${id}-bgGrad`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(0.20 0.006 260)"/>
          <stop offset="55%" stopColor="oklch(0.10 0.004 260)"/>
          <stop offset="100%" stopColor="oklch(0.15 0.006 260)"/>
        </linearGradient>
        <linearGradient id={`${id}-platGrad`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(0.96 0.003 260)"/>
          <stop offset="100%" stopColor="oklch(0.82 0.005 260)"/>
        </linearGradient>
        <linearGradient id={`${id}-goldGrad`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(0.95 0.06 92)"/>
          <stop offset="45%" stopColor="oklch(0.78 0.11 82)"/>
          <stop offset="100%" stopColor="oklch(0.62 0.09 70)"/>
        </linearGradient>
        <linearGradient id={`${id}-platSheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(0.98 0.003 260)"/>
          <stop offset="50%" stopColor="oklch(0.82 0.004 260)"/>
          <stop offset="100%" stopColor="oklch(0.95 0.003 260)"/>
        </linearGradient>
      </defs>
      {/* Card background */}
      <rect x="0" y="0" width="100" height="100" rx={rx} ry={rx} fill={bgFill}/>
      {/* Top hairline (metal edge highlight) */}
      {bg === 'black' && (
        <rect x="2" y="0.5" width="96" height="1" rx="0.5" fill="rgba(255,255,255,0.22)"/>
      )}
      {/* The mark: 5 horizontal bars of increasing length, stepped to form a "C"
           that also reads as ascending dashboard bars */}
      <g>
        {[
          { y: 22, x1: 30, x2: 74 },   // top bar
          { y: 34, x1: 30, x2: 58 },   // short
          { y: 46, x1: 30, x2: 68 },   // medium
          { y: 58, x1: 30, x2: 52 },   // short
          { y: 70, x1: 30, x2: 78 },   // longest bottom
        ].map((b, i) => (
          <rect key={i} x={b.x1} y={b.y} width={b.x2 - b.x1} height="5"
            rx="2.5" fill={markColor}/>
        ))}
        {/* Left spine — connects bars into a "C" */}
        <rect x="26" y="22" width="5" height="53" rx="2.5" fill={markColor}/>
        {/* Dot / seal — top right, like a stamp */}
        <circle cx="74" cy="24" r="3" fill={markColor} opacity="0.9"/>
      </g>
    </svg>
  );
};

// Variant B — Wordmark (text only)
const LogoWordmark = ({ size = 40, color = 'white', tracking = -0.6 }) => {
  const c = color === 'champagne' ? 'oklch(0.84 0.07 85)'
          : color === 'platinum' ? 'oklch(0.92 0.004 260)'
          : color === 'black' ? '#000'
          : '#fff';
  const italicSize = size * 0.45;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: 0 }}>
      <span style={{
        fontFamily: FONTS.display,
        fontSize: size, fontWeight: 700,
        letterSpacing: tracking, color: c,
        lineHeight: 1,
      }}>cupomteca</span>
    </div>
  );
};

// Variant C — Horizontal lockup (mark + wordmark)
const LogoLockup = ({ size = 44, color = 'white', treatment = 'champagne', showTagline = false }) => {
  const c = color === 'champagne' ? 'oklch(0.84 0.07 85)'
          : color === 'platinum' ? 'oklch(0.92 0.004 260)'
          : color === 'black' ? '#000' : '#fff';
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.32 }}>
      <LogoMark size={size} treatment={treatment} bg="black" rounded="soft"/>
      <div style={{ display: 'flex', flexDirection: 'column', gap: size * 0.06 }}>
        <div style={{
          fontFamily: FONTS.display, fontSize: size * 0.52, fontWeight: 700,
          letterSpacing: -0.5, color: c, lineHeight: 1,
        }}>cupomteca</div>
        {showTagline && (
          <div style={{
            fontFamily: FONTS.body, fontSize: size * 0.19, fontWeight: 500,
            letterSpacing: size * 0.06, color: color === 'black' ? 'oklch(0.4 0 0)' : 'oklch(0.72 0.005 260)',
            textTransform: 'uppercase',
          }}>Cupom Analytics · Est. 2026</div>
        )}
      </div>
    </div>
  );
};

// Variant D — Monogram "C" with decorative serif, for stamps / seals
const LogoMonogram = ({ size = 80, treatment = 'champagne', bg = 'black' }) => {
  const id = 'mono-' + Math.random().toString(36).slice(2, 8);
  const bgFill = bg === 'black' ? `url(#${id}-bgG)` : '#fff';
  const strokeC = treatment === 'champagne' ? `url(#${id}-gold)` : `url(#${id}-plat)`;
  const fillC = treatment === 'champagne' ? 'oklch(0.84 0.07 85)' : 'oklch(0.92 0.004 260)';
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <defs>
        <linearGradient id={`${id}-bgG`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(0.18 0.006 260)"/>
          <stop offset="100%" stopColor="oklch(0.09 0.004 260)"/>
        </linearGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(0.95 0.06 92)"/>
          <stop offset="100%" stopColor="oklch(0.62 0.09 70)"/>
        </linearGradient>
        <linearGradient id={`${id}-plat`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(0.98 0.003 260)"/>
          <stop offset="100%" stopColor="oklch(0.78 0.004 260)"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="49" fill={bgFill} stroke={strokeC} strokeWidth="0.8"/>
      <circle cx="50" cy="50" r="44" fill="none" stroke={strokeC} strokeWidth="0.4" opacity="0.5"/>
      {/* Decorative C — formed by open ring */}
      <path d="M 70 32 A 22 22 0 1 0 70 68"
        fill="none" stroke={strokeC} strokeWidth="6" strokeLinecap="round"/>
      {/* Receipt ticks inside the C */}
      <g>
        <rect x="42" y="44" width="12" height="1.8" rx="0.9" fill={fillC}/>
        <rect x="42" y="49" width="9" height="1.8" rx="0.9" fill={fillC}/>
        <rect x="42" y="54" width="14" height="1.8" rx="0.9" fill={fillC}/>
      </g>
      {/* top/bottom micro-text rings */}
      <g fontFamily={FONTS.body} fontSize="4" letterSpacing="1.5" fill={fillC} opacity="0.55">
        <text x="50" y="14" textAnchor="middle">CUPOMTECA</text>
        <text x="50" y="92" textAnchor="middle">· ANALYTICS ·</text>
      </g>
    </svg>
  );
};

Object.assign(window, { LogoMark, LogoWordmark, LogoLockup, LogoMonogram });
