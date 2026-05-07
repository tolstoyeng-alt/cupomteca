// Shared UI primitives — Obsidian / Black Card premium

const GlassCard = ({ children, style = {}, padded = true, tint = 'panel' }) => {
  const bg = tint === 'deep' ? TOKENS.obsidian
    : tint === 'raised' ? TOKENS.subtlePanel
    : tint === 'gold' ? 'linear-gradient(135deg, oklch(0.22 0.02 85) 0%, oklch(0.14 0.008 82) 55%, oklch(0.18 0.015 82) 100%)'
    : TOKENS.panelGrad;
  return (
    <div style={{
      background: bg,
      borderRadius: 20,
      padding: padded ? 18 : 0,
      border: '0.5px solid ' + TOKENS.hairline,
      boxShadow: '0 1px 0 rgba(255,255,255,0.04) inset, 0 10px 28px rgba(0,0,0,0.5)',
      position: 'relative',
      overflow: 'hidden',
      ...style,
    }}>
      {/* Top hairline highlight — metal edge */}
      <div style={{
        position: 'absolute', top: 0, left: 8, right: 8, height: 1,
        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)',
        pointerEvents: 'none',
      }}/>
      {children}
    </div>
  );
};

const Chip = ({ children, active, onClick, style = {} }) => (
  <button onClick={onClick} style={{
    height: 28, padding: '0 12px', borderRadius: 14,
    border: '0.5px solid ' + (active ? TOKENS.champagne : TOKENS.hairline),
    background: active ? 'rgba(234,200,120,0.12)' : 'rgba(255,255,255,0.02)',
    color: active ? TOKENS.champagne : TOKENS.silver,
    fontFamily: FONTS.body, fontSize: 11.5, fontWeight: 600,
    letterSpacing: 0.2, cursor: 'pointer', whiteSpace: 'nowrap',
    transition: 'all 0.2s ease',
    display: 'inline-flex', alignItems: 'center', gap: 6,
    ...style,
  }}>{children}</button>
);

const PillButton = ({ children, onClick, variant = 'primary', style = {}, icon }) => {
  const variants = {
    primary: { bg: TOKENS.platinumGrad, color: '#000', border: 'none' },
    gold: { bg: TOKENS.goldGrad, color: '#1a1408', border: 'none' },
    secondary: { bg: 'rgba(255,255,255,0.05)', color: TOKENS.white, border: '0.5px solid ' + TOKENS.hairlineStrong },
    ghost: { bg: 'transparent', color: TOKENS.silver, border: '0.5px solid ' + TOKENS.hairline },
  };
  const v = variants[variant];
  return (
    <button onClick={onClick} style={{
      height: 38, padding: '0 18px', borderRadius: 19,
      border: v.border,
      background: v.bg, color: v.color,
      fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, letterSpacing: 0.1,
      cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
      ...style,
    }}>{icon}{children}</button>
  );
};

const Icon = {
  camera: (c = 'currentColor', s = 22) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M4 8h3l2-2.5h6L17 8h3a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2v-8a2 2 0 012-2z" stroke={c} strokeWidth="1.5"/><circle cx="12" cy="13" r="4" stroke={c} strokeWidth="1.5"/></svg>),
  image: (c = 'currentColor', s = 22) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="3" stroke={c} strokeWidth="1.5"/><circle cx="9" cy="10" r="1.8" fill={c}/><path d="M3 17l5-4 4 3 4-5 5 5" stroke={c} strokeWidth="1.5" strokeLinejoin="round"/></svg>),
  qr: (c = 'currentColor', s = 22) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5" stroke={c} strokeWidth="1.5"/><rect x="5.5" y="5.5" width="2" height="2" fill={c}/><rect x="16.5" y="5.5" width="2" height="2" fill={c}/><rect x="5.5" y="16.5" width="2" height="2" fill={c}/><path d="M14 14h3v3M20 14v3M14 20h3M20 17v4" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>),
  bolt: (c = 'currentColor', s = 16) => (<svg width={s} height={s} viewBox="0 0 24 24" fill={c}><path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/></svg>),
  check: (c = 'currentColor', s = 14) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M5 12l4 4 10-10" stroke={c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>),
  arrowUp: (c = 'currentColor', s = 12) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 19V5M5 12l7-7 7 7" stroke={c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>),
  arrowDown: (c = 'currentColor', s = 12) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12l7 7 7-7" stroke={c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>),
  plus: (c = 'currentColor', s = 18) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke={c} strokeWidth="2" strokeLinecap="round"/></svg>),
  sparkles: (c = 'currentColor', s = 16) => (<svg width={s} height={s} viewBox="0 0 24 24" fill={c}><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3zM19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14zM5 15l.6 1.6L7 17l-1.4.4L5 19l-.6-1.6L3 17l1.4-.4L5 15z"/></svg>),
  calendar: (c = 'currentColor', s = 16) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="16" rx="2.5" stroke={c} strokeWidth="1.5"/><path d="M3 10h18M8 3v4M16 3v4" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>),
  search: (c = 'currentColor', s = 18) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke={c} strokeWidth="1.7"/><path d="M20 20l-3.5-3.5" stroke={c} strokeWidth="1.7" strokeLinecap="round"/></svg>),
  target: (c = 'currentColor', s = 16) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={c} strokeWidth="1.5"/><circle cx="12" cy="12" r="5" stroke={c} strokeWidth="1.5"/><circle cx="12" cy="12" r="1.5" fill={c}/></svg>),
  flame: (c = 'currentColor', s = 14) => (<svg width={s} height={s} viewBox="0 0 24 24" fill={c}><path d="M12 2s4 4 4 9a4 4 0 01-8 0c0-1 .5-2 1-3-2 1-4 3-4 7a7 7 0 0014 0c0-6-7-13-7-13z"/></svg>),
  warning: (c = 'currentColor', s = 14) => (<svg width={s} height={s} viewBox="0 0 24 24" fill={c}><path d="M12 3L2 20h20L12 3z"/></svg>),
  clock: (c = 'currentColor', s = 14) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={c} strokeWidth="1.5"/><path d="M12 7v5l3 2" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>),
  cart: (c = 'currentColor', s = 18) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M3 4h2l2.5 12h11l2-8H7" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx="9" cy="20" r="1.5" fill={c}/><circle cx="17" cy="20" r="1.5" fill={c}/></svg>),
  x: (c = 'currentColor', s = 14) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>),
  chevron: (c = 'currentColor', s = 14) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>),
  trend: (c = 'currentColor', s = 18) => (<svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M3 17l5-5 4 3 7-8" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M14 7h5v5" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>),
};

const brl = (n) => 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const brlShort = (n) => n >= 1000 ? 'R$ ' + (n / 1000).toFixed(1).replace('.', ',') + 'k' : brl(n);

Object.assign(window, { GlassCard, Chip, PillButton, Icon, brl, brlShort });
