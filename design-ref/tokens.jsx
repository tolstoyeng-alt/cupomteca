// Design tokens — Obsidian (Black Card premium) palette for Cupomteca

const TOKENS = {
  // Core blacks
  obsidian: 'oklch(0.08 0.003 260)',      // deepest black
  onyx: 'oklch(0.14 0.005 260)',          // panel bg
  graphite: 'oklch(0.20 0.006 260)',      // raised surface
  slate: 'oklch(0.28 0.007 260)',         // borders/dividers accent
  // Text
  white: 'oklch(0.97 0.003 260)',
  platinum: 'oklch(0.88 0.004 260)',
  silver: 'oklch(0.72 0.005 260)',
  muted: 'oklch(0.52 0.006 260)',
  dim: 'oklch(0.38 0.006 260)',
  // Hairlines
  hairline: 'oklch(1 0 0 / 0.08)',
  hairlineStrong: 'oklch(1 0 0 / 0.14)',
  // Metallic accents — use VERY sparingly
  champagne: 'oklch(0.84 0.07 85)',       // primary accent (soft gold)
  champagneDeep: 'oklch(0.72 0.10 82)',
  platinumSheen: 'oklch(0.92 0.004 260)',
  // Semantic (muted luxury tones, no saturated red)
  positive: 'oklch(0.75 0.08 150)',       // sage green
  positiveDim: 'oklch(0.55 0.08 150)',
  caution: 'oklch(0.78 0.10 70)',         // amber
  cautionDim: 'oklch(0.60 0.12 50)',
  negative: 'oklch(0.62 0.14 25)',        // warm terracotta, not red
  // Category accents — all muted, same chroma, hue varies
  catMercado: 'oklch(0.72 0.07 250)',
  catFarmacia: 'oklch(0.72 0.08 340)',
  catTransporte: 'oklch(0.78 0.08 70)',
  catRestaurante: 'oklch(0.75 0.09 30)',
  catCasa: 'oklch(0.72 0.07 160)',
  catOutros: 'oklch(0.65 0.01 260)',
  // Gradients
  blackCardGrad: 'linear-gradient(135deg, oklch(0.18 0.006 260) 0%, oklch(0.10 0.004 260) 55%, oklch(0.14 0.006 260) 100%)',
  panelGrad: 'linear-gradient(160deg, oklch(0.18 0.006 260) 0%, oklch(0.13 0.005 260) 100%)',
  subtlePanel: 'linear-gradient(160deg, oklch(0.22 0.006 260) 0%, oklch(0.16 0.006 260) 100%)',
  goldGrad: 'linear-gradient(135deg, oklch(0.90 0.08 90) 0%, oklch(0.75 0.12 75) 55%, oklch(0.65 0.10 70) 100%)',
  platinumGrad: 'linear-gradient(135deg, oklch(0.95 0.004 260) 0%, oklch(0.78 0.005 260) 50%, oklch(0.92 0.004 260) 100%)',
  // Keep names used in previous code
  primary: 'oklch(0.84 0.07 85)',         // champagne
  primaryDeep: 'oklch(0.72 0.10 82)',
  ink: 'oklch(0.97 0.003 260)',
  ink2: 'oklch(0.85 0.004 260)',
  success: 'oklch(0.75 0.08 150)',
  warn: 'oklch(0.78 0.10 70)',
  danger: 'oklch(0.62 0.14 25)',
  bg: 'oklch(0.08 0.003 260)',
  // Shadows
  cardShadow: '0 1px 0 rgba(255,255,255,0.04) inset, 0 12px 32px rgba(0,0,0,0.5)',
  deepShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 0 0.5px rgba(255,255,255,0.06)',
};

const FONTS = {
  body: '"Inter", -apple-system, system-ui, sans-serif',
  display: '"Space Grotesk", -apple-system, system-ui, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
  // Serif for brand — optional display
  serif: '"Cormorant Garamond", "Times New Roman", serif',
};

const ESTABS = [
  { name: 'Assaí Atacadista', category: 'Mercado', short: 'AS' },
  { name: 'Carrefour Bairro', category: 'Mercado', short: 'CR' },
  { name: 'Pão de Açúcar', category: 'Mercado', short: 'PA' },
  { name: 'Hortifruti São João', category: 'Mercado', short: 'HS' },
  { name: 'Droga Raia', category: 'Farmácia', short: 'DR' },
  { name: 'Drogasil', category: 'Farmácia', short: 'DG' },
  { name: 'iFood', category: 'Restaurante', short: 'iF' },
  { name: 'Uber', category: 'Transporte', short: 'Ub' },
];

const PRODUTOS = [
  { nome: 'Arroz Tio João 5kg', categoria: 'Mercado' },
  { nome: 'Leite Piracanjuba 1L', categoria: 'Mercado' },
];

window.TOKENS = TOKENS;
window.FONTS = FONTS;
window.ESTABS = ESTABS;
window.PRODUTOS = PRODUTOS;
