// Tab Insights — Obsidian edition

const TabInsights = () => {
  const insights = [
    { icon: Icon.sparkles, color: TOKENS.positive, tag: 'Economia', title: 'Troque de farmácia', body: 'Drogasil está 18% mais barata que Droga Raia em dipirona e protetor solar esta semana.', value: 'R$ 32,50', valueLabel: 'economia estimada' },
    { icon: Icon.warning, color: TOKENS.caution, tag: 'Alerta', title: 'Leite subiu 22% em 3 meses', body: 'Piracanjuba 1L passou de R$ 5,90 (jan) para R$ 7,20 (abr). Considere estocar no Assaí.', value: '+22,0%', valueLabel: 'desde janeiro' },
    { icon: Icon.flame, color: TOKENS.champagne, tag: 'Padrão', title: 'iFood dobrou às quintas', body: 'Nas últimas 4 semanas, quinta virou o dia com maior gasto em delivery.', value: 'R$ 148', valueLabel: 'média por quinta' },
    { icon: Icon.target, color: TOKENS.platinum, tag: 'Meta', title: 'No ritmo para bater Mercado', body: 'Gastou R$ 1.624 de R$ 1.800. Faltam 12 dias e você costuma gastar R$ 180/semana.', value: '90%', valueLabel: 'da meta usada' },
  ];
  const metas = [
    { cat: 'Mercado', usado: 1624, meta: 1800 },
    { cat: 'Farmácia', usado: 386, meta: 300 },
    { cat: 'Restaurante', usado: 412, meta: 500 },
    { cat: 'Transporte', usado: 245, meta: 400 },
  ];

  return (
    <div style={{ height: '100%', width: '100%', background: TOKENS.obsidian, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '60px 20px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <div style={{ width: 18, height: 18, borderRadius: 9, background: TOKENS.goldGrad, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{Icon.sparkles('#1a1408', 10)}</div>
          <div style={{ fontFamily: FONTS.body, fontSize: 10.5, fontWeight: 600, color: TOKENS.muted, letterSpacing: 1.4, textTransform: 'uppercase' }}>Análise inteligente</div>
        </div>
        <div style={{ fontFamily: FONTS.display, fontSize: 28, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.8, marginTop: 4 }}>Insights</div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 20px 100px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
          {insights.map((ins, i) => (
            <div key={i} style={{
              background: TOKENS.panelGrad, borderRadius: 18, padding: 16,
              border: '0.5px solid ' + TOKENS.hairline,
              boxShadow: '0 8px 22px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04)',
              position: 'relative', overflow: 'hidden',
            }}>
              <div style={{ position: 'absolute', top: 0, left: 16, right: 16, height: 1, background: `linear-gradient(90deg, transparent, ${ins.color}44, transparent)` }}/>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 6 }}>
                <div style={{ width: 26, height: 26, borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: '0.5px solid ' + TOKENS.hairline, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{ins.icon(ins.color, 13)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: FONTS.body, fontSize: 9.5, fontWeight: 700, color: ins.color, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 3 }}>{ins.tag}</div>
                  <div style={{ fontFamily: FONTS.body, fontSize: 13.5, fontWeight: 700, color: TOKENS.white, lineHeight: 1.3, letterSpacing: -0.2 }}>{ins.title}</div>
                </div>
              </div>
              <div style={{ fontFamily: FONTS.body, fontSize: 11.5, color: TOKENS.silver, lineHeight: 1.5, marginBottom: 10 }}>{ins.body}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <div style={{ fontFamily: FONTS.display, fontSize: 22, fontWeight: 700, color: ins.color, letterSpacing: -0.5, lineHeight: 1 }}>{ins.value}</div>
                  <div style={{ fontFamily: FONTS.body, fontSize: 9.5, color: TOKENS.muted, fontWeight: 500, marginTop: 3, letterSpacing: 0.6, textTransform: 'uppercase' }}>{ins.valueLabel}</div>
                </div>
                <button style={{
                  padding: '5px 11px', borderRadius: 13, border: '0.5px solid ' + TOKENS.hairlineStrong,
                  background: 'rgba(255,255,255,0.04)', color: TOKENS.platinum,
                  fontFamily: FONTS.body, fontSize: 11, fontWeight: 600, cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: 3,
                }}>Detalhes {Icon.chevron(TOKENS.platinum, 10)}</button>
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: '4px 4px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
          {Icon.target(TOKENS.champagne, 13)}
          <div style={{ fontFamily: FONTS.body, fontSize: 12, fontWeight: 700, color: TOKENS.white, letterSpacing: 0.2 }}>Metas · abril</div>
        </div>
        <GlassCard>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {metas.map((m, i) => {
              const pct = (m.usado / m.meta) * 100;
              const stourou = pct > 100;
              return (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 5 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontFamily: FONTS.body, fontSize: 12, fontWeight: 600, color: TOKENS.platinum }}>{m.cat}</span>
                      {stourou && (
                        <span style={{ padding: '1px 5px', borderRadius: 3, background: 'rgba(220,120,80,0.15)', color: TOKENS.negative, border: '0.5px solid rgba(220,120,80,0.3)', fontFamily: FONTS.body, fontSize: 8, fontWeight: 700, letterSpacing: 0.5 }}>ESTOUROU</span>
                      )}
                    </div>
                    <span style={{ fontFamily: FONTS.display, fontSize: 11, fontWeight: 600 }}>
                      <span style={{ color: stourou ? TOKENS.negative : TOKENS.white }}>{brl(m.usado)}</span>
                      <span style={{ color: TOKENS.muted }}> / {brl(m.meta)}</span>
                    </span>
                  </div>
                  <div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(pct, 100)}%`, background: stourou ? TOKENS.negative : TOKENS.goldGrad, borderRadius: 2, transition: 'width 0.6s ease' }}/>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

window.TabInsights = TabInsights;
