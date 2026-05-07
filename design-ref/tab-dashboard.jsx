// Tab Dashboard — Obsidian edition

const TabDashboard = () => {
  const [period, setPeriod] = React.useState('mes');
  const totalMes = 2847.62, totalMesAnt = 3124.48;
  const diff = ((totalMes - totalMesAnt) / totalMesAnt) * 100;

  const categorias = [
    { label: 'Mercado', value: 1624.30, color: TOKENS.catMercado, pct: 57 },
    { label: 'Farmácia', value: 386.90, color: TOKENS.catFarmacia, pct: 14 },
    { label: 'Restaurante', value: 412.50, color: TOKENS.catRestaurante, pct: 14 },
    { label: 'Transporte', value: 245.20, color: TOKENS.catTransporte, pct: 9 },
    { label: 'Casa', value: 178.72, color: TOKENS.catCasa, pct: 6 },
  ];
  const semanas = [{ label: 'S1', value: 620 }, { label: 'S2', value: 740 }, { label: 'S3', value: 520 }, { label: 'S4', value: 680 }, { label: 'S5', value: 287 }];
  const semanasAnt = [{ label: 'S1', value: 780 }, { label: 'S2', value: 690 }, { label: 'S3', value: 810 }, { label: 'S4', value: 600 }, { label: 'S5', value: 244 }];
  const topEstabs = [
    { label: 'Assaí Atacadista', value: 842.30, short: 'AS', color: TOKENS.platinumGrad },
    { label: 'Carrefour Bairro', value: 521.70, short: 'CR', color: TOKENS.platinumGrad },
    { label: 'Droga Raia', value: 386.90, short: 'DR', color: TOKENS.platinumGrad },
    { label: 'Pão de Açúcar', value: 260.30, short: 'PA', color: TOKENS.platinumGrad },
  ];
  const topProdutos = [
    { label: 'Leite Piracanjuba 1L', count: '12 un', short: 'LT', trend: [5.90, 6.20, 6.49, 7.20, 7.20] },
    { label: 'Pão Francês', count: '8,9 kg', short: 'PF', trend: [13.90, 13.90, 14.50, 14.90, 14.90] },
    { label: 'Arroz Tio João 5kg', count: '2 un', short: 'AR', trend: [28.90, 29.50, 29.90, 31.45, 31.45] },
    { label: 'Dipirona 500mg', count: '3 un', short: 'DP', trend: [9.80, 10.20, 10.80, 10.80, 10.80] },
  ];

  return (
    <div style={{ height: '100%', width: '100%', background: TOKENS.obsidian, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '60px 20px 8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: FONTS.body, fontSize: 10.5, fontWeight: 600, color: TOKENS.muted, letterSpacing: 1.4, textTransform: 'uppercase' }}>Abril 2026</div>
            <div style={{ fontFamily: FONTS.display, fontSize: 28, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.8, marginTop: 4 }}>Dashboard</div>
          </div>
          <div style={{ width: 38, height: 38, borderRadius: 19, background: 'rgba(255,255,255,0.04)', border: '0.5px solid ' + TOKENS.hairline, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {Icon.calendar(TOKENS.platinum, 16)}
          </div>
        </div>
      </div>

      <div style={{ padding: '8px 20px 6px', display: 'flex', gap: 6, overflowX: 'auto' }}>
        {[{k:'sem',l:'Semana'},{k:'mes',l:'Mês'},{k:'tri',l:'Trimestre'},{k:'ano',l:'Ano'},{k:'custom',l:'15 → 20 abr'}].map(p => (
          <Chip key={p.k} active={period === p.k} onClick={() => setPeriod(p.k)}>{p.l}</Chip>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 20px 100px' }}>
        {/* Hero — black card with champagne accent */}
        <div style={{
          marginBottom: 12, padding: 20, borderRadius: 22, position: 'relative', overflow: 'hidden',
          background: TOKENS.blackCardGrad,
          border: '0.5px solid ' + TOKENS.hairlineStrong,
          boxShadow: '0 12px 32px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)',
        }}>
          {/* metallic top edge */}
          <div style={{ position: 'absolute', top: 0, left: 20, right: 20, height: 1, background: 'linear-gradient(90deg, transparent, rgba(234,200,120,0.5), transparent)' }}/>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
            <div style={{ fontFamily: FONTS.body, fontSize: 10.5, fontWeight: 600, color: TOKENS.silver, letterSpacing: 1.2, textTransform: 'uppercase' }}>Total gasto · mês</div>
            <LogoMark size={22} treatment="champagne" rounded="soft"/>
          </div>
          <div style={{ fontFamily: FONTS.display, fontSize: 44, fontWeight: 700, color: TOKENS.white, letterSpacing: -1.5, lineHeight: 1, marginTop: 8 }}>
            R$ 2.847<span style={{ fontSize: 26, color: TOKENS.silver }}>,62</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 9,
              background: diff < 0 ? 'rgba(120,200,140,0.12)' : 'rgba(220,120,80,0.12)',
              border: '0.5px solid ' + (diff < 0 ? 'rgba(120,200,140,0.3)' : 'rgba(220,120,80,0.3)'),
              color: diff < 0 ? TOKENS.positive : TOKENS.negative,
              fontFamily: FONTS.body, fontSize: 11, fontWeight: 700,
            }}>
              {diff < 0 ? Icon.arrowDown(TOKENS.positive, 10) : Icon.arrowUp(TOKENS.negative, 10)}
              {Math.abs(diff).toFixed(1)}%
            </div>
            <span style={{ fontFamily: FONTS.body, fontSize: 11, color: TOKENS.muted }}>vs. mar · {brl(totalMesAnt)}</span>
          </div>
          <div style={{ marginTop: 14, marginLeft: -4 }}>
            <LineChart data={semanas} compare={semanasAnt} width={322} height={92} color={TOKENS.champagne}/>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
          <GlassCard padded={false} style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{Icon.cart(TOKENS.champagne, 13)}<div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, fontWeight: 600, letterSpacing: 0.8, textTransform: 'uppercase' }}>Cupons</div></div>
            <div style={{ fontFamily: FONTS.display, fontSize: 24, fontWeight: 700, color: TOKENS.white, marginTop: 4, letterSpacing: -0.5 }}>24</div>
            <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.positive, fontWeight: 600, marginTop: 1 }}>+6 esta semana</div>
          </GlassCard>
          <GlassCard padded={false} style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{Icon.target(TOKENS.champagne, 13)}<div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, fontWeight: 600, letterSpacing: 0.8, textTransform: 'uppercase' }}>Ticket médio</div></div>
            <div style={{ fontFamily: FONTS.display, fontSize: 24, fontWeight: 700, color: TOKENS.white, marginTop: 4, letterSpacing: -0.5 }}>R$ 118</div>
            <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.silver, fontWeight: 500, marginTop: 1 }}>−11,2% vs mar</div>
          </GlassCard>
        </div>

        <GlassCard style={{ marginBottom: 12 }}>
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontFamily: FONTS.body, fontSize: 13, fontWeight: 700, color: TOKENS.white }}>Por categoria</div>
            <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, marginTop: 1, letterSpacing: 0.3 }}>5 categorias · 24 cupons</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <DonutChart data={categorias} centerValue={brlShort(totalMes)} centerLabel="TOTAL" size={128} thickness={12}/>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
              {categorias.map((c, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 7, height: 7, borderRadius: 4, background: c.color }}/>
                  <div style={{ flex: 1, fontFamily: FONTS.body, fontSize: 11.5, fontWeight: 500, color: TOKENS.platinum }}>{c.label}</div>
                  <div style={{ fontFamily: FONTS.display, fontSize: 11.5, fontWeight: 600, color: TOKENS.white }}>{c.pct}%</div>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>

        <GlassCard style={{ marginBottom: 12 }}>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontFamily: FONTS.body, fontSize: 13, fontWeight: 700, color: TOKENS.white }}>Top estabelecimentos</div>
            <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, marginTop: 1, letterSpacing: 0.3 }}>Onde você mais gasta</div>
          </div>
          <HBarChart data={topEstabs} formatter={brl}/>
        </GlassCard>

        <GlassCard style={{ marginBottom: 12 }}>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontFamily: FONTS.body, fontSize: 13, fontWeight: 700, color: TOKENS.white }}>Produtos · variação unitária</div>
            <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, marginTop: 1, letterSpacing: 0.3 }}>Últimos 5 meses</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
            {topProdutos.map((p, i) => {
              const first = p.trend[0], last = p.trend[p.trend.length - 1];
              const variacao = ((last - first) / first) * 100;
              const up = variacao > 0;
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(255,255,255,0.04)', border: '0.5px solid ' + TOKENS.hairline, display: 'flex', alignItems: 'center', justifyContent: 'center', color: TOKENS.platinum, fontSize: 10, fontWeight: 700, fontFamily: FONTS.body }}>{p.short}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: FONTS.body, fontSize: 12.5, fontWeight: 500, color: TOKENS.white, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.label}</div>
                    <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, marginTop: 1 }}>{p.count} · {brl(last)}/un</div>
                  </div>
                  <Sparkline data={p.trend} color={up ? TOKENS.negative : TOKENS.positive} width={52} height={20}/>
                  <div style={{ fontFamily: FONTS.display, fontSize: 11, fontWeight: 700, color: up ? TOKENS.negative : TOKENS.positive, minWidth: 42, textAlign: 'right' }}>{up ? '+' : ''}{variacao.toFixed(1)}%</div>
                </div>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard padded={false} style={{ marginBottom: 12, overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px 8px' }}>
            <div style={{ fontFamily: FONTS.body, fontSize: 13, fontWeight: 700, color: TOKENS.white }}>Mapa de compras</div>
            <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, marginTop: 1, letterSpacing: 0.3 }}>São Paulo · raio 3 km</div>
          </div>
          <MiniMap/>
        </GlassCard>
      </div>
    </div>
  );
};

const MiniMap = () => {
  const dots = [
    { x: 28, y: 52, size: 20, value: 'R$ 842' },
    { x: 62, y: 38, size: 15, value: 'R$ 521' },
    { x: 78, y: 62, size: 13, value: 'R$ 386' },
    { x: 46, y: 70, size: 12, value: 'R$ 260' },
    { x: 15, y: 30, size: 10, value: 'R$ 145' },
    { x: 84, y: 22, size: 9, value: 'R$ 90' },
  ];
  return (
    <div style={{ height: 180, position: 'relative', background: 'linear-gradient(160deg, oklch(0.15 0.005 260) 0%, oklch(0.09 0.003 260) 100%)' }}>
      <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <pattern id="gridd" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#gridd)"/>
        <path d="M 0 95 Q 160 80 360 120" stroke="rgba(255,255,255,0.08)" strokeWidth="2.5" fill="none"/>
        <path d="M 120 0 Q 140 100 170 220" stroke="rgba(255,255,255,0.06)" strokeWidth="2" fill="none"/>
      </svg>
      {dots.map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: `${d.x}%`, top: `${d.y}%`, transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <div style={{ width: d.size, height: d.size, borderRadius: d.size / 2, background: TOKENS.goldGrad, border: '1.5px solid ' + TOKENS.obsidian, boxShadow: '0 0 12px rgba(234,200,120,0.4)' }}/>
          <div style={{ padding: '2px 6px', borderRadius: 5, background: 'rgba(20,20,30,0.85)', border: '0.5px solid ' + TOKENS.hairline, fontFamily: FONTS.body, fontSize: 9, fontWeight: 700, color: TOKENS.platinum, whiteSpace: 'nowrap' }}>{d.value}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: TOKENS.platinumGrad, border: '2px solid ' + TOKENS.obsidian, boxShadow: '0 0 0 5px rgba(234,200,120,0.15)' }}/>
      </div>
    </div>
  );
};

window.TabDashboard = TabDashboard;
