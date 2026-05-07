// Tab: Preços — histórico unitário por produto × empresa

const CATALOGO_PRECOS = [
  {
    id: 'arroz-5kg',
    nome: 'Arroz Tio João 5kg',
    categoria: 'Mercado',
    un: 'un',
    historico: {
      'Assaí Atacadista':    [26.90, 27.50, 28.20, 28.50, 28.90, 28.90],
      'Carrefour Bairro':    [29.90, 30.50, 30.90, 31.20, 31.45, 31.45],
      'Pão de Açúcar':       [31.90, 32.50, 33.50, 33.90, 33.90, 34.50],
      'Hortifruti São João': [29.50, 30.50, 31.20, 31.90, 32.20, 32.50],
    },
  },
  {
    id: 'leite-1l',
    nome: 'Leite Piracanjuba 1L',
    categoria: 'Mercado',
    un: 'un',
    historico: {
      'Assaí Atacadista':    [5.20, 5.50, 5.80, 5.90, 5.90, 5.90],
      'Carrefour Bairro':    [6.20, 6.50, 6.80, 7.00, 7.20, 7.20],
      'Pão de Açúcar':       [6.49, 6.79, 7.19, 7.29, 7.49, 7.49],
      'Hortifruti São João': [5.90, 6.20, 6.49, 6.79, 6.90, 6.99],
    },
  },
  {
    id: 'cafe-500',
    nome: 'Café Pilão 500g',
    categoria: 'Mercado',
    un: 'un',
    historico: {
      'Assaí Atacadista':    [15.90, 16.50, 17.20, 17.50, 17.90, 17.90],
      'Carrefour Bairro':    [18.90, 19.50, 20.20, 20.50, 20.50, 20.50],
      'Pão de Açúcar':       [20.90, 21.50, 21.90, 21.90, 21.90, 21.90],
    },
  },
  {
    id: 'banana-kg',
    nome: 'Banana Prata',
    categoria: 'Mercado',
    un: 'kg',
    historico: {
      'Hortifruti São João': [5.49, 5.79, 5.89, 5.89, 5.90, 5.90],
      'Assaí Atacadista':    [6.20, 6.50, 6.80, 6.90, 6.90, 6.90],
      'Carrefour Bairro':    [6.90, 7.00, 7.20, 7.20, 7.20, 7.20],
    },
  },
  {
    id: 'feijao-1kg',
    nome: 'Feijão Camil Carioca 1kg',
    categoria: 'Mercado',
    un: 'un',
    historico: {
      'Assaí Atacadista':    [7.90, 8.20, 8.50, 8.80, 8.90, 8.90],
      'Carrefour Bairro':    [9.20, 9.50, 9.70, 9.90, 9.90, 9.90],
      'Pão de Açúcar':       [10.20, 10.50, 10.50, 10.50, 10.50, 10.50],
    },
  },
  {
    id: 'dipirona',
    nome: 'Dipirona 500mg 10cp',
    categoria: 'Farmácia',
    un: 'un',
    historico: {
      'Droga Raia': [9.80, 10.20, 10.50, 10.80, 10.80, 10.80],
      'Drogasil':   [7.90, 8.20, 8.50, 8.90, 8.90, 8.90],
    },
  },
];

const MESES = ['Nov', 'Dez', 'Jan', 'Fev', 'Mar', 'Abr'];

const TabPrecos = () => {
  const [selected, setSelected] = React.useState(CATALOGO_PRECOS[1].id); // Leite
  const [search, setSearch] = React.useState('');
  const [filter, setFilter] = React.useState('todos');

  const filtered = CATALOGO_PRECOS.filter(p =>
    (filter === 'todos' || p.categoria === filter) &&
    (!search || p.nome.toLowerCase().includes(search.toLowerCase()))
  );

  const prod = CATALOGO_PRECOS.find(p => p.id === selected) || CATALOGO_PRECOS[0];
  const lojas = Object.keys(prod.historico);

  // Build chart data
  const chartData = lojas.map((loja, idx) => ({
    loja,
    serie: prod.historico[loja].map((v, i) => ({ label: MESES[i], value: v })),
    color: ['oklch(0.84 0.07 85)', 'oklch(0.72 0.07 250)', 'oklch(0.72 0.08 340)', 'oklch(0.72 0.07 160)'][idx % 4],
  }));

  // Summary: best / worst right now
  const precoAtual = lojas.map(l => ({ loja: l, preco: prod.historico[l].slice(-1)[0], serie: prod.historico[l] }));
  precoAtual.sort((a, b) => a.preco - b.preco);
  const best = precoAtual[0];
  const worst = precoAtual[precoAtual.length - 1];
  const spread = ((worst.preco - best.preco) / best.preco) * 100;

  return (
    <div style={{ height: '100%', width: '100%', background: TOKENS.obsidian, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '60px 20px 8px' }}>
        <div style={{ fontFamily: FONTS.body, fontSize: 10.5, fontWeight: 600, color: TOKENS.silver, letterSpacing: 1.2, textTransform: 'uppercase' }}>Histórico unitário · 6 meses</div>
        <div style={{ fontFamily: FONTS.display, fontSize: 28, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.8, marginTop: 4 }}>Preços</div>
      </div>

      {/* Search */}
      <div style={{ padding: '8px 20px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 38, padding: '0 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 19, border: '0.5px solid ' + TOKENS.hairline }}>
          {Icon.search(TOKENS.silver, 15)}
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar produto…" style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', color: TOKENS.white, fontFamily: FONTS.body, fontSize: 13 }}/>
        </div>
      </div>

      {/* Filter chips */}
      <div style={{ padding: '4px 20px 10px', display: 'flex', gap: 6, overflowX: 'auto' }}>
        {['todos', 'Mercado', 'Farmácia'].map(f => (
          <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f === 'todos' ? 'Todos' : f}
          </Chip>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 20px 100px' }}>
        {/* Product picker */}
        <div style={{
          display: 'flex', gap: 8, overflowX: 'auto',
          padding: '2px 0 12px', margin: '0 -20px', paddingLeft: 20, paddingRight: 20,
        }}>
          {filtered.map(p => {
            const isActive = p.id === selected;
            const ultima = Object.values(p.historico).map(arr => arr.slice(-1)[0]);
            const minP = Math.min(...ultima);
            const maxP = Math.max(...ultima);
            return (
              <button key={p.id} onClick={() => setSelected(p.id)} style={{
                flex: '0 0 auto',
                padding: '10px 14px',
                borderRadius: 14,
                background: isActive ? TOKENS.panelGrad : 'rgba(255,255,255,0.02)',
                border: '0.5px solid ' + (isActive ? TOKENS.champagne + '80' : TOKENS.hairline),
                cursor: 'pointer',
                textAlign: 'left',
                minWidth: 180,
              }}>
                <div style={{ fontFamily: FONTS.body, fontSize: 12, fontWeight: 600, color: isActive ? TOKENS.white : TOKENS.platinum, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.nome}</div>
                <div style={{ fontFamily: FONTS.body, fontSize: 10, color: TOKENS.muted, marginTop: 3 }}>
                  {brl(minP)} — {brl(maxP)} · {Object.keys(p.historico).length} lojas
                </div>
              </button>
            );
          })}
        </div>

        {/* Hero chart */}
        <GlassCard style={{ marginBottom: 12, padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, color: TOKENS.white, letterSpacing: -0.1 }}>{prod.nome}</div>
              <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, marginTop: 2 }}>Preço por {prod.un} · {MESES[0]} a {MESES.slice(-1)[0]} 2026</div>
            </div>
            <div style={{ padding: '4px 9px', borderRadius: 10, background: 'rgba(234,200,120,0.12)', color: TOKENS.champagne, fontFamily: FONTS.body, fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3 }}>
              SPREAD {spread.toFixed(0)}%
            </div>
          </div>

          {/* Multi-line chart */}
          <MultiLineChart series={chartData} width={326} height={160} />

          {/* Legend */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
            {chartData.map((s, i) => {
              const atual = s.serie.slice(-1)[0].value;
              const inicial = s.serie[0].value;
              const delta = ((atual - inicial) / inicial) * 100;
              const isBest = s.loja === best.loja;
              return (
                <div key={s.loja} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 14, height: 3, borderRadius: 2, background: s.color }}/>
                  <span style={{ fontFamily: FONTS.body, fontSize: 11.5, fontWeight: 600, color: TOKENS.white, flex: 1 }}>{s.loja}</span>
                  {isBest && <span style={{ padding: '1px 5px', borderRadius: 4, background: 'rgba(140,200,160,0.18)', color: TOKENS.positive, fontFamily: FONTS.body, fontSize: 8.5, fontWeight: 700, letterSpacing: 0.4 }}>MELHOR</span>}
                  <span style={{ fontFamily: FONTS.display, fontSize: 12, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.2, minWidth: 62, textAlign: 'right' }}>{brl(atual)}</span>
                  <span style={{ fontFamily: FONTS.body, fontSize: 10.5, fontWeight: 600, color: delta > 0 ? TOKENS.negative : TOKENS.positive, minWidth: 38, textAlign: 'right' }}>
                    {delta > 0 ? '+' : ''}{delta.toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
        </GlassCard>

        {/* Summary cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
          <GlassCard padded={false} style={{ padding: 14 }}>
            <div style={{ fontFamily: FONTS.body, fontSize: 10, color: TOKENS.muted, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>Menor preço hoje</div>
            <div style={{ fontFamily: FONTS.display, fontSize: 20, fontWeight: 700, color: TOKENS.white, marginTop: 4, letterSpacing: -0.5 }}>{brl(best.preco)}</div>
            <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.positive, fontWeight: 600, marginTop: 2 }}>{best.loja}</div>
          </GlassCard>
          <GlassCard padded={false} style={{ padding: 14 }}>
            <div style={{ fontFamily: FONTS.body, fontSize: 10, color: TOKENS.muted, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>Maior preço hoje</div>
            <div style={{ fontFamily: FONTS.display, fontSize: 20, fontWeight: 700, color: TOKENS.white, marginTop: 4, letterSpacing: -0.5 }}>{brl(worst.preco)}</div>
            <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.negative, fontWeight: 600, marginTop: 2 }}>{worst.loja}</div>
          </GlassCard>
        </div>

        {/* Table — price matrix */}
        <div style={{ marginBottom: 8, padding: '4px 4px', display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ fontFamily: FONTS.body, fontSize: 12.5, fontWeight: 700, color: TOKENS.white, letterSpacing: 0.2 }}>Preço por mês</div>
          <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, marginLeft: 'auto' }}>Toque para detalhar</div>
        </div>
        <GlassCard padded={false} style={{ padding: 14 }}>
          {/* Header row */}
          <div style={{ display: 'flex', gap: 6, paddingBottom: 8, borderBottom: '0.5px solid ' + TOKENS.hairline, marginBottom: 8 }}>
            <div style={{ flex: '0 0 110px', fontFamily: FONTS.body, fontSize: 10, color: TOKENS.muted, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>Loja</div>
            {MESES.map(m => (
              <div key={m} style={{ flex: 1, textAlign: 'right', fontFamily: FONTS.body, fontSize: 10, color: TOKENS.muted, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>{m}</div>
            ))}
          </div>
          {lojas.map((loja, i) => {
            const serie = prod.historico[loja];
            const min = Math.min(...serie.map(v => v)), max = Math.max(...serie.map(v => v));
            return (
              <div key={loja} style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '7px 0', borderBottom: i < lojas.length - 1 ? '0.5px dashed rgba(255,255,255,0.06)' : 'none' }}>
                <div style={{ flex: '0 0 110px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: FONTS.body, fontSize: 11, fontWeight: 600, color: TOKENS.white }}>{loja}</div>
                {serie.map((v, j) => {
                  const isMin = v === min;
                  const isMax = v === max;
                  return (
                    <div key={j} style={{
                      flex: 1, textAlign: 'right',
                      fontFamily: FONTS.mono, fontSize: 10.5, fontWeight: 500,
                      color: isMin ? TOKENS.positive : isMax ? TOKENS.negative : TOKENS.platinum,
                    }}>
                      {v.toFixed(2).replace('.', ',')}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </GlassCard>

        {/* Watchlist CTA */}
        <div style={{ marginTop: 14, padding: 14, borderRadius: 16, border: '0.5px dashed ' + TOKENS.hairlineStrong, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(234,200,120,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {Icon.sparkles(TOKENS.champagne, 15)}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: FONTS.body, fontSize: 12, fontWeight: 700, color: TOKENS.white }}>Monitorar {prod.nome.split(' ')[0]}</div>
            <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, marginTop: 1 }}>Avisar quando cair abaixo de {brl(best.preco * 0.95)}</div>
          </div>
          <button style={{ height: 30, padding: '0 12px', borderRadius: 15, border: 'none', background: TOKENS.platinumGrad, color: '#000', fontFamily: FONTS.body, fontSize: 11.5, fontWeight: 700, cursor: 'pointer' }}>Ativar</button>
        </div>
      </div>
    </div>
  );
};

// Multi-line chart — shared component
const MultiLineChart = ({ series, width = 326, height = 160 }) => {
  if (!series.length) return null;
  const allVals = series.flatMap(s => s.serie.map(p => p.value));
  const max = Math.max(...allVals) * 1.08;
  const min = Math.min(...allVals) * 0.92;
  const padL = 36, padR = 8, padT = 8, padB = 20;
  const w = width - padL - padR;
  const h = height - padT - padB;
  const len = series[0].serie.length;
  const xStep = w / (len - 1);

  const smoothPath = (pts) => {
    if (pts.length < 2) return '';
    let p = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const cpx = (x0 + x1) / 2;
      p += ` C ${cpx} ${y0}, ${cpx} ${y1}, ${x1} ${y1}`;
    }
    return p;
  };

  // Y-axis ticks
  const ticks = [min, (min + max) / 2, max];

  return (
    <svg width={width} height={height} style={{ overflow: 'visible', display: 'block' }}>
      {/* Horizontal gridlines */}
      {ticks.map((t, i) => {
        const y = padT + h - ((t - min) / (max - min)) * h;
        return (
          <g key={i}>
            <line x1={padL} x2={padL + w} y1={y} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="2 4"/>
            <text x={padL - 4} y={y + 3} textAnchor="end" fontFamily={FONTS.mono} fontSize="9" fill="rgba(255,255,255,0.35)">
              {t.toFixed(2).replace('.', ',')}
            </text>
          </g>
        );
      })}

      {series.map((s, si) => {
        const pts = s.serie.map((p, i) => [padL + i * xStep, padT + h - ((p.value - min) / (max - min)) * h]);
        const path = smoothPath(pts);
        const last = pts[pts.length - 1];
        return (
          <g key={si}>
            <path d={path} fill="none" stroke={s.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.95"/>
            <circle cx={last[0]} cy={last[1]} r="3.5" fill={s.color}/>
            <circle cx={last[0]} cy={last[1]} r="5.5" fill="none" stroke={s.color} strokeWidth="1" opacity="0.35"/>
          </g>
        );
      })}

      {/* X-axis labels */}
      {series[0].serie.map((p, i) => (
        <text key={i} x={padL + i * xStep} y={height - 4} textAnchor="middle" fontFamily={FONTS.body} fontSize="9.5" fill="rgba(255,255,255,0.4)">{p.label}</text>
      ))}
    </svg>
  );
};

window.TabPrecos = TabPrecos;
window.CATALOGO_PRECOS = CATALOGO_PRECOS;
