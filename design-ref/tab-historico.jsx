// Tab Histórico — Obsidian edition

const TabHistorico = () => {
  const [search, setSearch] = React.useState('');
  const [filter, setFilter] = React.useState('todos');

  const cupons = [
    { id: '001', estab: 'Assaí Atacadista', cat: 'Mercado', short: 'AS', data: 'Hoje, 18:24', valor: 284.67, items: 14, status: 'ok' },
    { id: '002', estab: 'Droga Raia', cat: 'Farmácia', short: 'DR', data: 'Hoje, 09:12', valor: 47.80, items: 3, status: 'ok' },
    { id: '003', estab: 'Pão de Açúcar', cat: 'Mercado', short: 'PA', data: 'Ontem, 20:05', valor: 142.30, items: 9, status: 'ok' },
    { id: '004', estab: 'iFood · Mania de Churrasco', cat: 'Restaurante', short: 'iF', data: 'Ontem, 12:48', valor: 68.50, items: 2, status: 'ok' },
    { id: '005', estab: 'Uber', cat: 'Transporte', short: 'Ub', data: '17 abr, 08:30', valor: 24.90, items: 1, status: 'ok' },
    { id: '006', estab: 'Carrefour Bairro', cat: 'Mercado', short: 'CR', data: '16 abr, 19:44', valor: 378.25, items: 22, status: 'ok' },
    { id: '007', estab: 'Hortifruti São João', cat: 'Mercado', short: 'HS', data: '15 abr, 10:18', valor: 62.40, items: 11, status: 'revisar' },
    { id: '008', estab: 'Drogasil', cat: 'Farmácia', short: 'DG', data: '14 abr, 16:22', valor: 89.30, items: 4, status: 'ok' },
  ];

  const filtered = cupons.filter(c =>
    (filter === 'todos' || c.cat === filter) &&
    (!search || c.estab.toLowerCase().includes(search.toLowerCase()))
  );

  const grouped = filtered.reduce((acc, c) => {
    const key = c.data.includes('Hoje') ? 'Hoje' : c.data.includes('Ontem') ? 'Ontem' : 'Esta semana';
    (acc[key] = acc[key] || []).push(c);
    return acc;
  }, {});

  return (
    <div style={{ height: '100%', width: '100%', background: TOKENS.obsidian, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '60px 20px 8px' }}>
        <div style={{ fontFamily: FONTS.body, fontSize: 10.5, fontWeight: 600, color: TOKENS.muted, letterSpacing: 1.4, textTransform: 'uppercase' }}>8 cupons · R$ 1.098,12</div>
        <div style={{ fontFamily: FONTS.display, fontSize: 28, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.8, marginTop: 4 }}>Histórico</div>
      </div>

      <div style={{ padding: '6px 20px 8px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, height: 38, padding: '0 14px',
          background: 'rgba(255,255,255,0.04)', borderRadius: 19,
          border: '0.5px solid ' + TOKENS.hairline,
        }}>
          {Icon.search(TOKENS.muted, 15)}
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar estabelecimento ou item…"
            style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent',
              fontFamily: FONTS.body, fontSize: 12.5, color: TOKENS.white,
            }}
          />
        </div>
      </div>

      <div style={{ padding: '4px 20px 8px', display: 'flex', gap: 6, overflowX: 'auto' }}>
        {['todos', 'Mercado', 'Farmácia', 'Restaurante', 'Transporte'].map(f => (
          <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f === 'todos' ? 'Todos' : f}
          </Chip>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 20px 100px' }}>
        {Object.entries(grouped).map(([day, list]) => (
          <div key={day} style={{ marginBottom: 16 }}>
            <div style={{
              fontFamily: FONTS.body, fontSize: 10, fontWeight: 700,
              color: TOKENS.champagne, letterSpacing: 1.4, textTransform: 'uppercase',
              padding: '6px 4px', display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <span>{day}</span>
              <div style={{ flex: 1, height: 0.5, background: TOKENS.hairline }}/>
              <span style={{ color: TOKENS.muted }}>{list.length}</span>
            </div>
            <GlassCard padded={false}>
              {list.map((c, i) => (
                <div key={c.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
                  borderBottom: i < list.length - 1 ? '0.5px solid ' + TOKENS.hairline : 'none',
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 9,
                    background: 'rgba(255,255,255,0.04)',
                    border: '0.5px solid ' + TOKENS.hairlineStrong,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: TOKENS.platinum, fontFamily: FONTS.body, fontSize: 12, fontWeight: 700,
                    flexShrink: 0,
                  }}>{c.short}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, color: TOKENS.white, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.estab}</div>
                      {c.status === 'revisar' && (
                        <div style={{
                          padding: '1px 5px', borderRadius: 4,
                          background: 'rgba(220,170,90,0.15)', color: TOKENS.caution,
                          border: '0.5px solid rgba(220,170,90,0.3)',
                          fontFamily: FONTS.body, fontSize: 8.5, fontWeight: 700, letterSpacing: 0.4,
                        }}>REVISAR</div>
                      )}
                    </div>
                    <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, marginTop: 2, letterSpacing: 0.2 }}>
                      {c.data} · {c.items} {c.items === 1 ? 'item' : 'itens'} · {c.cat}
                    </div>
                  </div>
                  <div style={{ fontFamily: FONTS.display, fontSize: 14, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.3 }}>
                    {brl(c.valor)}
                  </div>
                </div>
              ))}
            </GlassCard>
          </div>
        ))}
      </div>
    </div>
  );
};

window.TabHistorico = TabHistorico;
