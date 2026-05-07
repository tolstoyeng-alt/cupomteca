// Tab: Despensa Inteligente — PRD v1.0
// 4 sub-views: home, lista sugerida, inventário, painel de economia

// ─── MERCADOS & PREÇOS ───────────────────────────────────────────
const MERCADOS = [
  { id: 'assai',     label: 'Assaí Atacadista',  short: 'Assaí',     dist: '4,2 km' },
  { id: 'carrefour', label: 'Carrefour',          short: 'Carrefour', dist: '2,8 km' },
  { id: 'pao',       label: 'Pão de Açúcar',      short: 'Pão de Açúcar', dist: '1,4 km' },
  { id: 'extra',     label: 'Extra',              short: 'Extra',     dist: '3,6 km' },
  { id: 'sams',      label: 'Sam’s Club',         short: 'Sam’s Club',  dist: '7,1 km' },
  { id: 'tenda',     label: 'Tenda Atacado',      short: 'Tenda',     dist: '5,5 km' },
];

// Preço por mercado por item (R$ por unidade-de-venda; ver prefs[un] no item)
// Multiplicadores aproximados pra criar variação realista entre mercados
const MERC_FACTOR = { assai: 0.92, tenda: 0.95, carrefour: 1.00, extra: 1.04, pao: 1.12, sams: 0.97 };

const PRECOS_BASE = {
  // mercearia / não-perecíveis
  arroz: 28.90,        // 5kg pacote (un)
  feijao: 9.80,        // kg
  acucar: 5.40,        // kg
  oleo: 7.90,          // un (900ml)
  cafe: 21.50,         // un (500g)
  // frios
  iogurte: 3.20,       // un
  queijo: 49.90,       // kg (preço por kg, calc por g/kg na lista)
  leite: 5.90,         // un (1L)
  // hortifruti
  tomate: 8.90,        // kg
  banana: 5.40,        // kg
  alface: 4.20,        // un
  cebola: 6.90,        // kg
  cenoura: 5.90,       // kg
  // padaria
  pao: 18.90,          // kg
  // açougue
  frango: 19.90,       // kg
  // limpeza
  detergente: 3.20,    // un
  sabao: 24.90,        // un (1kg caixa)
  // higiene
  shampoo: 18.90,      // un
  papel: 22.90,        // un (pacote 12)
  // bebidas
  agua: 3.40,          // un (1,5L)
};

const getPrecoUnit = (itemId, mercadoId) => {
  const base = PRECOS_BASE[itemId];
  if (base === undefined) return null;
  const f = MERC_FACTOR[mercadoId] ?? 1;
  return base * f;
};

// Preço total do item dado quantidade + unidade
// Preço-base é por kg para 'g'/'kg' e por un. para 'un'.
const getPrecoLinha = (item, mercadoId) => {
  const unit = getPrecoUnit(item.id, mercadoId);
  if (unit == null) return null;
  if (item.un === 'kg') return unit * item.qtd;
  if (item.un === 'g')  return unit * (item.qtd / 1000);
  return unit * item.qtd;
};

const fmtMoney = (n) => 'R$ ' + Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const getPrecoUnitLabel = (item, mercadoId) => {
  const unit = getPrecoUnit(item.id, mercadoId);
  if (unit == null) return '—';
  if (item.un === 'kg' || item.un === 'g') return `${fmtMoney(unit)}/kg`;
  return `${fmtMoney(unit)}/un`;
};

const CATEGORIAS_DESPENSA = [
  { id: 'hortifruti', label: 'Hortifruti', short: 'HF' },
  { id: 'padaria', label: 'Padaria', short: 'PD' },
  { id: 'frios', label: 'Frios e laticínios', short: 'FL' },
  { id: 'acougue', label: 'Açougue e peixaria', short: 'AÇ' },
  { id: 'congelados', label: 'Congelados', short: 'CG' },
  { id: 'mercearia', label: 'Mercearia', short: 'MC' },
  { id: 'bebidas', label: 'Bebidas', short: 'BB' },
  { id: 'higiene', label: 'Higiene pessoal', short: 'HG' },
  { id: 'limpeza', label: 'Limpeza', short: 'LP' },
  { id: 'pet', label: 'Pet', short: 'PT' },
];

// Perecibilidade: 'curta' | 'media' | 'nao'
const INVENTARIO_INICIAL = [
  { id: 'arroz', nome: 'Arroz parboilizado', cat: 'mercearia', perec: 'nao', un: 'kg', qtd: 5, status: 'ok' },
  { id: 'feijao', nome: 'Feijão carioca', cat: 'mercearia', perec: 'nao', un: 'kg', qtd: 2, status: 'ok' },
  { id: 'acucar', nome: 'Açúcar refinado', cat: 'mercearia', perec: 'nao', un: 'kg', qtd: 1, status: 'ok' },
  { id: 'oleo', nome: 'Óleo de soja', cat: 'mercearia', perec: 'nao', un: 'un', qtd: 2, status: 'ok' },
  { id: 'cafe', nome: 'Café Pilão 500g', cat: 'mercearia', perec: 'nao', un: 'un', qtd: 1, status: 'ok' },
  { id: 'iogurte', nome: 'Iogurte natural', cat: 'frios', perec: 'curta', un: 'un', qtd: 4, status: 'ok', vencEm: 2 },
  { id: 'queijo', nome: 'Queijo minas', cat: 'frios', perec: 'curta', un: 'g', qtd: 200, status: 'ok' },
  { id: 'leite', nome: 'Leite Piracanjuba 1L', cat: 'frios', perec: 'media', un: 'un', qtd: 6, status: 'ok' },
  { id: 'tomate', nome: 'Tomate', cat: 'hortifruti', perec: 'curta', un: 'g', qtd: 0, status: 'acabou' },
  { id: 'banana', nome: 'Banana prata', cat: 'hortifruti', perec: 'curta', un: 'kg', qtd: 0.5, status: 'ok' },
  { id: 'alface', nome: 'Alface americana', cat: 'hortifruti', perec: 'curta', un: 'un', qtd: 0, status: 'acabou' },
  { id: 'cebola', nome: 'Cebola', cat: 'hortifruti', perec: 'media', un: 'kg', qtd: 1.2, status: 'ok' },
  { id: 'pao', nome: 'Pão francês', cat: 'padaria', perec: 'curta', un: 'g', qtd: 0, status: 'acabou' },
  { id: 'frango', nome: 'Filé de frango', cat: 'acougue', perec: 'curta', un: 'kg', qtd: 0, status: 'acabou' },
  { id: 'detergente', nome: 'Detergente neutro', cat: 'limpeza', perec: 'nao', un: 'un', qtd: 2, status: 'ok' },
  { id: 'sabao', nome: 'Sabão em pó', cat: 'limpeza', perec: 'nao', un: 'un', qtd: 1, status: 'ok' },
  { id: 'shampoo', nome: 'Shampoo', cat: 'higiene', perec: 'nao', un: 'un', qtd: 2, status: 'ok' },
  { id: 'papel', nome: 'Papel higiênico', cat: 'higiene', perec: 'nao', un: 'un', qtd: 8, status: 'ok' },
  { id: 'agua', nome: 'Água mineral 1,5L', cat: 'bebidas', perec: 'nao', un: 'un', qtd: 6, status: 'ok' },
];

// Lista sugerida: itens a comprar ordenados por categoria
const LISTA_SUGERIDA_INICIAL = [
  { id: 'tomate', nome: 'Tomate', cat: 'hortifruti', perec: 'curta', qtd: 500, un: 'g' },
  { id: 'alface', nome: 'Alface americana', cat: 'hortifruti', perec: 'curta', qtd: 1, un: 'un' },
  { id: 'banana', nome: 'Banana prata', cat: 'hortifruti', perec: 'curta', qtd: 1.5, un: 'kg' },
  { id: 'cenoura', nome: 'Cenoura', cat: 'hortifruti', perec: 'media', qtd: 500, un: 'g' },
  { id: 'pao', nome: 'Pão francês', cat: 'padaria', perec: 'curta', qtd: 500, un: 'g' },
  { id: 'queijo', nome: 'Queijo minas', cat: 'frios', perec: 'curta', qtd: 300, un: 'g' },
  { id: 'iogurte', nome: 'Iogurte natural', cat: 'frios', perec: 'curta', qtd: 4, un: 'un' },
  { id: 'frango', nome: 'Filé de frango', cat: 'acougue', perec: 'curta', qtd: 1, un: 'kg' },
  { id: 'arroz', nome: 'Arroz parboilizado', cat: 'mercearia', perec: 'nao', qtd: 5, un: 'kg' },
  { id: 'acucar', nome: 'Açúcar refinado', cat: 'mercearia', perec: 'nao', qtd: 1, un: 'kg' },
  { id: 'cafe', nome: 'Café Pilão 500g', cat: 'mercearia', perec: 'nao', qtd: 1, un: 'un' },
  { id: 'detergente', nome: 'Detergente neutro', cat: 'limpeza', perec: 'nao', qtd: 2, un: 'un' },
  { id: 'sabao', nome: 'Sabão em pó', cat: 'limpeza', perec: 'nao', qtd: 1, un: 'un' },
  { id: 'agua', nome: 'Água mineral 1,5L', cat: 'bebidas', perec: 'nao', qtd: 6, un: 'un' },
];

const formatQtd = (qtd, un) => {
  if (un === 'g' && qtd >= 1000) return `${(qtd/1000).toFixed(1).replace('.',',')} kg`;
  if (un === 'kg') return `${qtd.toString().replace('.',',')} kg`;
  return `${qtd} ${un}`;
};

const TabDespensa = () => {
  const [view, setView] = React.useState('home'); // home | lista | inventario | economia | viagem
  const [tipo, setTipo] = React.useState('reposicao'); // reposicao | grande
  const [lista, setLista] = React.useState(LISTA_SUGERIDA_INICIAL);
  const [inventario, setInventario] = React.useState(INVENTARIO_INICIAL);
  const [marcados, setMarcados] = React.useState({});
  const [filterCat, setFilterCat] = React.useState('todos');
  const [mercado, setMercado] = React.useState(() => {
    try { return localStorage.getItem('cupomteca_despensa_mercado') || 'carrefour'; }
    catch { return 'carrefour'; }
  });
  const updateMercado = (id) => {
    setMercado(id);
    try { localStorage.setItem('cupomteca_despensa_mercado', id); } catch {}
  };

  const vencendo = inventario.filter(i => i.vencEm !== undefined && i.vencEm <= 3);
  const acabaram = inventario.filter(i => i.status === 'acabou').length;

  return (
    <div style={{ height: '100%', width: '100%', background: TOKENS.obsidian, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {view === 'home' && <DespensaHome
        vencendo={vencendo}
        inventario={inventario}
        lista={lista}
        onLista={() => setView('lista')}
        onInventario={() => setView('inventario')}
        onEconomia={() => setView('economia')}
      />}
      {view === 'lista' && <DespensaLista
        lista={lista}
        tipo={tipo}
        setTipo={setTipo}
        mercado={mercado}
        updateMercado={updateMercado}
        onBack={() => setView('home')}
        onViagem={() => setView('viagem')}
      />}
      {view === 'inventario' && <DespensaInventario
        inventario={inventario}
        setInventario={setInventario}
        filterCat={filterCat}
        setFilterCat={setFilterCat}
        mercado={mercado}
        onBack={() => setView('home')}
      />}
      {view === 'economia' && <DespensaEconomia onBack={() => setView('home')}/>}
      {view === 'viagem' && <DespensaModoViagem
        lista={lista}
        marcados={marcados}
        setMarcados={setMarcados}
        mercado={mercado}
        onBack={() => setView('lista')}
      />}
    </div>
  );
};

// ─── HOME ────────────────────────────────────────────────────────
const DespensaHome = ({ vencendo, inventario, lista, onLista, onInventario, onEconomia }) => {
  const perecCount = lista.filter(i => i.perec === 'curta' || i.perec === 'media').length;
  return (
    <>
      <div style={{ padding: '60px 24px 12px' }}>
        <div style={{ fontFamily: FONTS.body, fontSize: 10, fontWeight: 600, color: TOKENS.silver, letterSpacing: 2, textTransform: 'uppercase' }}>Bom domingo, Ana</div>
        <div style={{ fontFamily: FONTS.serif, fontSize: 32, fontWeight: 600, fontStyle: 'italic', color: TOKENS.white, letterSpacing: -0.4, marginTop: 6, lineHeight: 1 }}>Despensa</div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 24px 100px' }}>
        {/* Hero card — próxima viagem */}
        <div style={{
          padding: 24, borderRadius: 18,
          background: TOKENS.blackCardGrad,
          border: '0.5px solid ' + TOKENS.hairlineStrong,
          boxShadow: '0 16px 48px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
          marginBottom: 20, position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: 0, left: 24, right: 24, height: 1, background: `linear-gradient(90deg, transparent, ${TOKENS.champagne}88, transparent)` }}/>
          <div style={{ fontFamily: FONTS.body, fontSize: 9.5, fontWeight: 600, color: TOKENS.champagne, letterSpacing: 2.4, textTransform: 'uppercase' }}>Próxima viagem</div>
          <div style={{ fontFamily: FONTS.serif, fontSize: 22, fontWeight: 500, fontStyle: 'italic', color: TOKENS.white, letterSpacing: -0.3, marginTop: 12, lineHeight: 1.2 }}>
            Reposição<br/>terça, 30 abr
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, marginTop: 18, paddingTop: 14, borderTop: '0.5px solid ' + TOKENS.hairline }}>
            <div>
              <div style={{ fontFamily: FONTS.serif, fontSize: 26, fontWeight: 600, color: TOKENS.white, letterSpacing: -0.5, lineHeight: 1 }}>{lista.length}</div>
              <div style={{ fontFamily: FONTS.body, fontSize: 9.5, fontWeight: 600, color: TOKENS.muted, letterSpacing: 1.4, textTransform: 'uppercase', marginTop: 4 }}>Itens</div>
            </div>
            <div style={{ width: 0.5, alignSelf: 'stretch', background: TOKENS.hairline }}/>
            <div>
              <div style={{ fontFamily: FONTS.serif, fontSize: 26, fontWeight: 600, color: TOKENS.champagne, letterSpacing: -0.5, lineHeight: 1, display: 'flex', alignItems: 'baseline', gap: 4 }}>
                {perecCount}
                <span style={{ width: 5, height: 5, borderRadius: 3, background: TOKENS.champagne, display: 'inline-block', marginLeft: 2 }}/>
              </div>
              <div style={{ fontFamily: FONTS.body, fontSize: 9.5, fontWeight: 600, color: TOKENS.muted, letterSpacing: 1.4, textTransform: 'uppercase', marginTop: 4 }}>Perecíveis</div>
            </div>
          </div>
          <button onClick={onLista} style={{
            width: '100%', marginTop: 18, height: 44, borderRadius: 22, border: 'none',
            background: TOKENS.goldGrad, color: '#1a1408',
            fontFamily: FONTS.body, fontSize: 12.5, fontWeight: 700, letterSpacing: 0.4,
            cursor: 'pointer', textTransform: 'uppercase',
            boxShadow: '0 6px 20px rgba(184,147,90,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}>
            Ver lista sugerida {Icon.chevron('#1a1408', 12)}
          </button>
        </div>

        {/* Eyebrow */}
        <div style={{ fontFamily: FONTS.body, fontSize: 9.5, fontWeight: 600, color: TOKENS.muted, letterSpacing: 2, textTransform: 'uppercase', padding: '0 4px 12px' }}>Atalhos</div>

        {/* Atalhos */}
        <Atalho onClick={onInventario} title="Inventário" subtitle={`${inventario.length} itens · ${inventario.filter(i=>i.status==='acabou').length} acabaram`}/>
        <Atalho
          onClick={onInventario}
          title="Alertas de validade"
          subtitle={vencendo.length > 0 ? `${vencendo.length} ${vencendo.length === 1 ? 'item' : 'itens'} vencendo em até 3 dias` : 'Nada vencendo'}
          dot={vencendo.length > 0}
        />
        <Atalho onClick={onEconomia} title="Painel de economia" subtitle="Abril · 4 viagens evitadas"/>
      </div>
    </>
  );
};

const Atalho = ({ title, subtitle, onClick, dot }) => (
  <button onClick={onClick} style={{
    width: '100%', padding: '16px 18px', marginBottom: 8,
    borderRadius: 14, border: '0.5px solid ' + TOKENS.hairline,
    background: 'rgba(255,255,255,0.02)', cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left',
  }}>
    <div style={{ flex: 1 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <span style={{ fontFamily: FONTS.body, fontSize: 13.5, fontWeight: 600, color: TOKENS.white, letterSpacing: 0.1 }}>{title}</span>
        {dot && <span style={{ width: 6, height: 6, borderRadius: 3, background: TOKENS.champagne, boxShadow: `0 0 8px ${TOKENS.champagne}` }}/>}
      </div>
      <div style={{ fontFamily: FONTS.body, fontSize: 11, color: TOKENS.muted, marginTop: 3, letterSpacing: 0.1 }}>{subtitle}</div>
    </div>
    {Icon.chevron(TOKENS.silver, 13)}
  </button>
);

// ─── LISTA SUGERIDA ──────────────────────────────────────────────
const DespensaLista = ({ lista, tipo, setTipo, onBack, onViagem }) => {
  const filtrada = tipo === 'reposicao'
    ? lista.filter(i => i.perec === 'curta' || i.perec === 'media')
    : lista;

  // Group by category preserving canonical order
  const grupos = CATEGORIAS_DESPENSA
    .map(c => ({ ...c, items: filtrada.filter(i => i.cat === c.id) }))
    .filter(g => g.items.length > 0);

  return (
    <>
      <div style={{ padding: '60px 24px 8px' }}>
        <button onClick={onBack} style={{ background: 'transparent', border: 'none', color: TOKENS.silver, cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 4, fontFamily: FONTS.body, fontSize: 11, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>
          <span style={{ transform: 'rotate(180deg)', display: 'inline-flex' }}>{Icon.chevron(TOKENS.silver, 11)}</span> Despensa
        </button>
        <div style={{ fontFamily: FONTS.body, fontSize: 9.5, fontWeight: 600, color: TOKENS.champagne, letterSpacing: 2.4, textTransform: 'uppercase' }}>Lista sugerida</div>
        <div style={{ fontFamily: FONTS.serif, fontSize: 26, fontWeight: 500, fontStyle: 'italic', color: TOKENS.white, letterSpacing: -0.4, marginTop: 4 }}>
          {tipo === 'reposicao' ? 'Reposição' : 'Compra grande'}
        </div>
        <div style={{ fontFamily: FONTS.body, fontSize: 11, color: TOKENS.muted, marginTop: 4, letterSpacing: 0.1 }}>terça, 30 abr · {filtrada.length} itens</div>

        {/* Toggle tipo viagem */}
        <div style={{ marginTop: 14, padding: 3, display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: 12, border: '0.5px solid ' + TOKENS.hairline }}>
          {[
            { id: 'reposicao', label: 'Reposição' },
            { id: 'grande', label: 'Compra grande' },
          ].map(t => {
            const isActive = tipo === t.id;
            return (
              <button key={t.id} onClick={() => setTipo(t.id)} style={{
                flex: 1, height: 32, borderRadius: 9, border: 'none',
                background: isActive ? TOKENS.goldGrad : 'transparent',
                color: isActive ? '#1a1408' : TOKENS.silver,
                fontFamily: FONTS.body, fontSize: 11.5, fontWeight: 700, letterSpacing: 0.2,
                cursor: 'pointer', transition: 'all 0.2s ease',
              }}>{t.label}</button>
            );
          })}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '14px 24px 110px' }}>
        {grupos.map(g => (
          <div key={g.id} style={{ marginBottom: 18 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '0 0 10px',
              borderBottom: '0.5px solid ' + TOKENS.hairline, marginBottom: 4,
            }}>
              <span style={{ fontFamily: FONTS.mono, fontSize: 9.5, fontWeight: 600, color: TOKENS.champagne, letterSpacing: 1.4 }}>—</span>
              <span style={{ fontFamily: FONTS.body, fontSize: 9.5, fontWeight: 700, color: TOKENS.silver, letterSpacing: 2, textTransform: 'uppercase' }}>{g.label}</span>
              <span style={{ fontFamily: FONTS.body, fontSize: 9.5, color: TOKENS.dim, marginLeft: 'auto', letterSpacing: 0.5 }}>{g.items.length}</span>
            </div>
            {g.items.map(it => (
              <div key={it.id} style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '13px 0',
                borderBottom: '0.5px dashed rgba(255,255,255,0.05)',
              }}>
                <div style={{
                  width: 16, height: 16, borderRadius: 8,
                  border: '1px solid ' + TOKENS.hairlineStrong,
                  flexShrink: 0,
                }}/>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: FONTS.body, fontSize: 13.5, fontWeight: 500, color: TOKENS.white, letterSpacing: 0.1, display: 'flex', alignItems: 'center', gap: 7 }}>
                    {it.nome}
                    {(it.perec === 'curta' || it.perec === 'media') && (
                      <span style={{ width: 5, height: 5, borderRadius: 3, background: TOKENS.champagne, flexShrink: 0 }}/>
                    )}
                  </div>
                </div>
                <div style={{ fontFamily: FONTS.mono, fontSize: 11.5, color: TOKENS.silver, fontWeight: 500, letterSpacing: 0.3, flexShrink: 0 }}>
                  {formatQtd(it.qtd, it.un)}
                </div>
              </div>
            ))}
          </div>
        ))}

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '6px 0 14px', fontFamily: FONTS.body, fontSize: 10, color: TOKENS.dim, letterSpacing: 0.6 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 5, height: 5, borderRadius: 3, background: TOKENS.champagne }}/> perecível
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 1, background: TOKENS.silver }}/> não-perecível
          </span>
        </div>
      </div>

      {/* Bottom action */}
      <div style={{
        position: 'absolute', bottom: 80, left: 24, right: 24, display: 'flex', gap: 8,
      }}>
        <button onClick={onViagem} style={{
          flex: '0 0 44px', height: 44, borderRadius: 22,
          border: '0.5px solid ' + TOKENS.hairlineStrong,
          background: 'rgba(255,255,255,0.04)', color: TOKENS.white,
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>{Icon.cart(TOKENS.white, 16)}</button>
        <button style={{
          flex: 1, height: 44, borderRadius: 22, border: 'none',
          background: TOKENS.goldGrad, color: '#1a1408',
          fontFamily: FONTS.body, fontSize: 11.5, fontWeight: 700, letterSpacing: 1.2,
          textTransform: 'uppercase', cursor: 'pointer',
          boxShadow: '0 8px 22px rgba(184,147,90,0.3)',
        }}>Enviar para Lista de Compras</button>
      </div>
    </>
  );
};

// ─── INVENTÁRIO ──────────────────────────────────────────────────
const DespensaInventario = ({ inventario, setInventario, filterCat, setFilterCat, onBack }) => {
  const filtrado = filterCat === 'todos' ? inventario : inventario.filter(i => i.cat === filterCat);

  const adjQtd = (id, delta) => {
    setInventario(inventario.map(it => it.id === id ? { ...it, qtd: Math.max(0, it.qtd + delta), status: (it.qtd + delta) <= 0 ? 'acabou' : 'ok' } : it));
  };

  return (
    <>
      <div style={{ padding: '60px 24px 8px' }}>
        <button onClick={onBack} style={{ background: 'transparent', border: 'none', color: TOKENS.silver, cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 4, fontFamily: FONTS.body, fontSize: 11, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>
          <span style={{ transform: 'rotate(180deg)', display: 'inline-flex' }}>{Icon.chevron(TOKENS.silver, 11)}</span> Despensa
        </button>
        <div style={{ fontFamily: FONTS.body, fontSize: 9.5, fontWeight: 600, color: TOKENS.champagne, letterSpacing: 2.4, textTransform: 'uppercase' }}>Inventário · {inventario.length} itens</div>
        <div style={{ fontFamily: FONTS.serif, fontSize: 26, fontWeight: 500, fontStyle: 'italic', color: TOKENS.white, letterSpacing: -0.4, marginTop: 4 }}>Sua despensa</div>
      </div>

      {/* Filtros */}
      <div style={{ padding: '12px 0 8px', overflowX: 'auto' }}>
        <div style={{ display: 'inline-flex', gap: 6, padding: '0 24px' }}>
          {[{ id: 'todos', label: 'Todos' }, ...CATEGORIAS_DESPENSA.slice(0, 6)].map(c => (
            <Chip key={c.id} active={filterCat === c.id} onClick={() => setFilterCat(c.id)}>{c.label}</Chip>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 24px 110px' }}>
        {filtrado.map(it => {
          const cat = CATEGORIAS_DESPENSA.find(c => c.id === it.cat);
          const acabou = it.status === 'acabou';
          const vencendo = it.vencEm !== undefined && it.vencEm <= 3;
          return (
            <div key={it.id} style={{
              padding: '14px 0',
              borderBottom: '0.5px solid ' + TOKENS.hairline,
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span style={{ fontFamily: FONTS.body, fontSize: 13.5, fontWeight: 600, color: TOKENS.white, letterSpacing: 0.1 }}>{it.nome}</span>
                    {(it.perec === 'curta' || it.perec === 'media') && (
                      <span style={{ width: 5, height: 5, borderRadius: 3, background: TOKENS.champagne, flexShrink: 0 }}/>
                    )}
                  </div>
                  <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, marginTop: 3, letterSpacing: 0.4, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>{cat?.label}</span>
                    <span style={{ color: TOKENS.dim }}>·</span>
                    {acabou ? (
                      <span style={{ color: TOKENS.negative, fontWeight: 600 }}>acabou</span>
                    ) : vencendo ? (
                      <span style={{ color: TOKENS.champagne, fontWeight: 600 }}>vence em {it.vencEm}d</span>
                    ) : (
                      <span>{it.perec === 'nao' ? 'não-perecível' : it.perec === 'curta' ? 'perec. curto' : 'perec. médio'}</span>
                    )}
                    {vencendo && <span style={{ color: TOKENS.champagne, marginLeft: 'auto' }}>!</span>}
                  </div>
                </div>
                {/* Stepper */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: 2, background: 'rgba(255,255,255,0.04)', borderRadius: 11, flexShrink: 0 }}>
                  <button onClick={() => adjQtd(it.id, -(it.un === 'kg' || it.un === 'g' ? (it.un === 'g' ? 100 : 0.5) : 1))} style={{ width: 24, height: 24, borderRadius: 9, border: 'none', background: 'rgba(255,255,255,0.05)', color: TOKENS.white, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>−</button>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: TOKENS.white, minWidth: 50, textAlign: 'center', letterSpacing: 0.2 }}>
                    {acabou ? '0' : formatQtd(it.qtd, it.un)}
                  </span>
                  <button onClick={() => adjQtd(it.id, (it.un === 'kg' || it.un === 'g' ? (it.un === 'g' ? 100 : 0.5) : 1))} style={{ width: 24, height: 24, borderRadius: 9, border: 'none', background: 'rgba(255,255,255,0.05)', color: TOKENS.white, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>+</button>
                </div>
              </div>
            </div>
          );
        })}

        <button style={{
          width: '100%', marginTop: 18, height: 44, borderRadius: 22,
          border: '0.5px dashed ' + TOKENS.hairlineStrong,
          background: 'transparent', color: TOKENS.champagne,
          fontFamily: FONTS.body, fontSize: 12, fontWeight: 700, letterSpacing: 1.2,
          textTransform: 'uppercase', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          {Icon.plus(TOKENS.champagne, 14)} Adicionar item
        </button>
      </div>
    </>
  );
};

// ─── PAINEL DE ECONOMIA ──────────────────────────────────────────
const ECONOMIA_DEFAULTS = {
  baseline: 8,        // viagens/mês baseline
  realizadas: 4,      // viagens realizadas no mês
  distanciaIdaVolta: 9, // km ida + volta a um mercado
  combustivel: 'gasolina', // 'gasolina' | 'alcool'
  precoGasolina: 6.19,
  kmlGasolina: 12,
  precoAlcool: 4.39,
  kmlAlcool: 8.5,
};

const fmtBR = (n, frac = 1) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: frac, maximumFractionDigits: frac });
const fmtMoneyBR = (n) => 'R$ ' + Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const DespensaEconomia = ({ onBack }) => {
  const [cfg, setCfg] = React.useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cupomteca_economia_cfg') || '{}');
      return { ...ECONOMIA_DEFAULTS, ...saved };
    } catch { return ECONOMIA_DEFAULTS; }
  });
  const [open, setOpen] = React.useState(false);

  const updateCfg = (patch) => {
    const next = { ...cfg, ...patch };
    setCfg(next);
    try { localStorage.setItem('cupomteca_economia_cfg', JSON.stringify(next)); } catch {}
  };

  const evitadas = Math.max(0, cfg.baseline - cfg.realizadas);
  const distFeita = cfg.realizadas * cfg.distanciaIdaVolta;
  const distPoupada = evitadas * cfg.distanciaIdaVolta;
  const kml = cfg.combustivel === 'alcool' ? cfg.kmlAlcool : cfg.kmlGasolina;
  const preco = cfg.combustivel === 'alcool' ? cfg.precoAlcool : cfg.precoGasolina;
  const litrosGastos = kml > 0 ? distFeita / kml : 0;
  const litrosPoupados = kml > 0 ? distPoupada / kml : 0;
  const reaisGastos = litrosGastos * preco;
  const reaisPoupados = litrosPoupados * preco;

  const pares = [
    {
      eyebrow: 'Viagens',
      esq: { v: String(cfg.realizadas), label: 'feitas', sub: `vs. baseline ${cfg.baseline}/mês` },
      dir: { v: String(evitadas), label: 'evitadas', sub: 'graças à despensa' },
    },
    {
      eyebrow: 'Distância',
      esq: { v: `${fmtBR(distFeita, 0)} km`, label: 'percorrida', sub: `${cfg.distanciaIdaVolta} km · ida e volta` },
      dir: { v: `${fmtBR(distPoupada, 0)} km`, label: 'poupada', sub: 'sem viagens extras' },
    },
    {
      eyebrow: 'Combustível',
      esq: { v: `${fmtBR(litrosGastos, 1)} L`, label: 'consumido', sub: fmtMoneyBR(reaisGastos) },
      dir: { v: `${fmtBR(litrosPoupados, 1)} L`, label: 'economizado', sub: fmtMoneyBR(reaisPoupados) },
    },
  ];

  return (
    <>
      <div style={{ padding: '60px 24px 8px' }}>
        <button onClick={onBack} style={{ background: 'transparent', border: 'none', color: TOKENS.silver, cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 4, fontFamily: FONTS.body, fontSize: 11, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>
          <span style={{ transform: 'rotate(180deg)', display: 'inline-flex' }}>{Icon.chevron(TOKENS.silver, 11)}</span> Despensa
        </button>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontFamily: FONTS.body, fontSize: 9.5, fontWeight: 600, color: TOKENS.champagne, letterSpacing: 2.4, textTransform: 'uppercase' }}>Abril · 2026</div>
            <div style={{ fontFamily: FONTS.serif, fontSize: 26, fontWeight: 500, fontStyle: 'italic', color: TOKENS.white, letterSpacing: -0.4, marginTop: 4 }}>Economia</div>
          </div>
          <button onClick={() => setOpen(true)} style={{
            height: 32, padding: '0 12px', borderRadius: 16,
            border: '0.5px solid ' + TOKENS.hairlineStrong,
            background: 'rgba(255,255,255,0.04)', color: TOKENS.silver,
            fontFamily: FONTS.body, fontSize: 10.5, fontWeight: 600, letterSpacing: 1.2,
            textTransform: 'uppercase', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <span style={{ width: 4, height: 4, borderRadius: 2, background: TOKENS.champagne }}/>
            Ajustar
          </button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px 100px' }}>
        {/* Hero card — pares feito × poupado */}
        <div style={{
          padding: '24px 18px', borderRadius: 18,
          background: TOKENS.blackCardGrad,
          border: '0.5px solid ' + TOKENS.hairlineStrong,
          boxShadow: '0 16px 48px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: 0, left: 24, right: 24, height: 1, background: `linear-gradient(90deg, transparent, ${TOKENS.champagne}88, transparent)` }}/>
          {pares.map((p, i) => (
            <React.Fragment key={p.eyebrow}>
              {i > 0 && (
                <div style={{ display: 'flex', justifyContent: 'center', margin: '20px 0' }}>
                  <div style={{ width: 24, height: 0.5, background: TOKENS.hairlineStrong }}/>
                </div>
              )}
              <div>
                <div style={{ textAlign: 'center', fontFamily: FONTS.body, fontSize: 9.5, fontWeight: 700, color: TOKENS.platinum, letterSpacing: 2.4, textTransform: 'uppercase', marginBottom: 14 }}>{p.eyebrow}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 0.5px 1fr', gap: 0, alignItems: 'center' }}>
                  <ParStat data={p.esq} dim/>
                  <div style={{ width: 0.5, height: 64, background: TOKENS.hairlineStrong }}/>
                  <ParStat data={p.dir} highlight/>
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>

        {/* Resumo de combustível */}
        <div style={{
          marginTop: 14, padding: '14px 16px', borderRadius: 14,
          background: 'rgba(184,147,90,0.06)',
          border: '0.5px solid rgba(184,147,90,0.18)',
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <div style={{ width: 28, height: 28, borderRadius: 14, background: 'rgba(184,147,90,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ fontFamily: FONTS.serif, fontSize: 14, fontStyle: 'italic', color: TOKENS.champagne }}>{cfg.combustivel === 'alcool' ? 'A' : 'G'}</span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: FONTS.body, fontSize: 11, fontWeight: 600, color: TOKENS.white, letterSpacing: 0.1 }}>
              {cfg.combustivel === 'alcool' ? 'Álcool' : 'Gasolina'} · {fmtMoneyBR(preco)}/L · {fmtBR(kml, 1)} km/L
            </div>
            <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, marginTop: 2, letterSpacing: 0.1 }}>
              Cálculo baseado nos seus parâmetros
            </div>
          </div>
          <button onClick={() => setOpen(true)} style={{ background: 'transparent', border: 'none', color: TOKENS.champagne, fontFamily: FONTS.body, fontSize: 10.5, fontWeight: 700, letterSpacing: 0.6, textTransform: 'uppercase', cursor: 'pointer' }}>Editar</button>
        </div>

        <button style={{
          width: '100%', marginTop: 16, height: 44, borderRadius: 22,
          border: '0.5px solid ' + TOKENS.hairlineStrong,
          background: 'rgba(255,255,255,0.03)', color: TOKENS.white,
          fontFamily: FONTS.body, fontSize: 11.5, fontWeight: 700, letterSpacing: 1.2,
          textTransform: 'uppercase', cursor: 'pointer',
        }}>Compartilhar</button>

        <div style={{ marginTop: 28, padding: '0 4px' }}>
          <div style={{ fontFamily: FONTS.body, fontSize: 9.5, fontWeight: 600, color: TOKENS.muted, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>Histórico recente</div>
          {[
            { mes: 'Março', viagens: '3', km: '27 km' },
            { mes: 'Fevereiro', viagens: '2', km: '18 km' },
            { mes: 'Janeiro', viagens: '1', km: '9 km' },
          ].map((m, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderBottom: '0.5px solid ' + TOKENS.hairline }}>
              <div style={{ flex: 1, fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, color: TOKENS.white, letterSpacing: 0.1 }}>{m.mes}</div>
              <div style={{ fontFamily: FONTS.mono, fontSize: 11, color: TOKENS.silver, fontWeight: 500, letterSpacing: 0.3 }}>{m.viagens} evitadas</div>
              <div style={{ fontFamily: FONTS.mono, fontSize: 11, color: TOKENS.champagne, fontWeight: 600, letterSpacing: 0.3, minWidth: 56, textAlign: 'right' }}>{m.km}</div>
            </div>
          ))}
        </div>
      </div>

      {open && <EconomiaConfigSheet cfg={cfg} updateCfg={updateCfg} onClose={() => setOpen(false)}/>}
    </>
  );
};

const ParStat = ({ data, dim, highlight }) => (
  <div style={{ textAlign: 'center', padding: '0 6px' }}>
    <div style={{
      fontFamily: FONTS.serif, fontSize: 32, fontWeight: 500,
      color: highlight ? TOKENS.champagne : TOKENS.platinum,
      letterSpacing: -0.8, lineHeight: 1,
      fontFeatureSettings: '"tnum"',
    }}>{data.v}</div>
    <div style={{ fontFamily: FONTS.body, fontSize: 9, fontWeight: 600, color: highlight ? TOKENS.champagneLight : TOKENS.silver, letterSpacing: 1.8, textTransform: 'uppercase', marginTop: 8 }}>{data.label}</div>
    <div style={{ fontFamily: FONTS.body, fontSize: 10, color: TOKENS.muted, marginTop: 3, letterSpacing: 0.1 }}>{data.sub}</div>
  </div>
);

// ─── BOTTOM SHEET — CONFIG DE COMBUSTÍVEL ────────────────────────
const EconomiaConfigSheet = ({ cfg, updateCfg, onClose }) => {
  const Field = ({ label, suffix, value, onChange, step = '0.01' }) => (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '12px 14px', borderRadius: 12,
      background: 'rgba(255,255,255,0.04)',
      border: '0.5px solid ' + TOKENS.hairline,
    }}>
      <div style={{ flex: 1, fontFamily: FONTS.body, fontSize: 12, fontWeight: 600, color: TOKENS.platinum, letterSpacing: 0.1 }}>{label}</div>
      <input
        type="number" step={step} value={value}
        onChange={(e) => onChange(e.target.value === '' ? 0 : parseFloat(e.target.value))}
        style={{
          width: 78, height: 32, borderRadius: 8, border: '0.5px solid ' + TOKENS.hairlineStrong,
          background: 'rgba(0,0,0,0.4)', color: TOKENS.white, padding: '0 10px',
          fontFamily: FONTS.mono, fontSize: 12, fontWeight: 600, textAlign: 'right',
          outline: 'none',
        }}
      />
      <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, letterSpacing: 0.4, minWidth: 32 }}>{suffix}</div>
    </div>
  );

  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 30,
      display: 'flex', alignItems: 'flex-end',
      background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
    }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{
        width: '100%', maxHeight: '88%', overflowY: 'auto',
        background: TOKENS.obsidian,
        borderTopLeftRadius: 22, borderTopRightRadius: 22,
        border: '0.5px solid ' + TOKENS.hairlineStrong,
        borderBottom: 'none',
        padding: '14px 22px 32px',
        boxShadow: '0 -20px 60px rgba(0,0,0,0.6)',
      }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: TOKENS.hairlineStrong, margin: '0 auto 18px' }}/>
        <div style={{ fontFamily: FONTS.body, fontSize: 9.5, fontWeight: 600, color: TOKENS.champagne, letterSpacing: 2.4, textTransform: 'uppercase' }}>Parâmetros</div>
        <div style={{ fontFamily: FONTS.serif, fontSize: 22, fontWeight: 500, fontStyle: 'italic', color: TOKENS.white, letterSpacing: -0.3, marginTop: 4, marginBottom: 18 }}>Veículo & viagens</div>

        {/* Viagens */}
        <SectionTitle>Viagens do mês</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
          <Field label="Viagens realizadas" suffix="/mês" step="1" value={cfg.realizadas} onChange={(v) => updateCfg({ realizadas: Math.max(0, Math.round(v)) })}/>
          <Field label="Baseline (sem despensa)" suffix="/mês" step="1" value={cfg.baseline} onChange={(v) => updateCfg({ baseline: Math.max(0, Math.round(v)) })}/>
          <Field label="Distância ida e volta" suffix="km" step="0.5" value={cfg.distanciaIdaVolta} onChange={(v) => updateCfg({ distanciaIdaVolta: Math.max(0, v) })}/>
        </div>

        {/* Combustível */}
        <SectionTitle>Combustível em uso</SectionTitle>
        <div style={{ marginTop: 8, marginBottom: 14, padding: 3, display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: 12, border: '0.5px solid ' + TOKENS.hairline }}>
          {[
            { id: 'gasolina', label: 'Gasolina' },
            { id: 'alcool', label: 'Álcool' },
          ].map(t => {
            const active = cfg.combustivel === t.id;
            return (
              <button key={t.id} onClick={() => updateCfg({ combustivel: t.id })} style={{
                flex: 1, height: 32, borderRadius: 9, border: 'none',
                background: active ? TOKENS.goldGrad : 'transparent',
                color: active ? '#1a1408' : TOKENS.silver,
                fontFamily: FONTS.body, fontSize: 11.5, fontWeight: 700, letterSpacing: 0.2,
                cursor: 'pointer',
              }}>{t.label}</button>
            );
          })}
        </div>

        <SectionTitle>Gasolina</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
          <Field label="Preço" suffix="R$/L" value={cfg.precoGasolina} onChange={(v) => updateCfg({ precoGasolina: Math.max(0, v) })}/>
          <Field label="Consumo" suffix="km/L" step="0.1" value={cfg.kmlGasolina} onChange={(v) => updateCfg({ kmlGasolina: Math.max(0, v) })}/>
        </div>

        <SectionTitle>Álcool</SectionTitle>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 22 }}>
          <Field label="Preço" suffix="R$/L" value={cfg.precoAlcool} onChange={(v) => updateCfg({ precoAlcool: Math.max(0, v) })}/>
          <Field label="Consumo" suffix="km/L" step="0.1" value={cfg.kmlAlcool} onChange={(v) => updateCfg({ kmlAlcool: Math.max(0, v) })}/>
        </div>

        <button onClick={onClose} style={{
          width: '100%', height: 46, borderRadius: 23, border: 'none',
          background: TOKENS.goldGrad, color: '#1a1408',
          fontFamily: FONTS.body, fontSize: 12, fontWeight: 700, letterSpacing: 1.4,
          textTransform: 'uppercase', cursor: 'pointer',
          boxShadow: '0 8px 22px rgba(184,147,90,0.3)',
        }}>Salvar</button>
      </div>
    </div>
  );
};

const SectionTitle = ({ children }) => (
  <div style={{ fontFamily: FONTS.body, fontSize: 9.5, fontWeight: 700, color: TOKENS.muted, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>{children}</div>
);

// ─── MODO VIAGEM (no mercado) ────────────────────────────────────
const DespensaModoViagem = ({ lista, marcados, setMarcados, onBack }) => {
  const grupos = CATEGORIAS_DESPENSA
    .map(c => ({ ...c, items: lista.filter(i => i.cat === c.id) }))
    .filter(g => g.items.length > 0);
  const total = lista.length;
  const done = Object.values(marcados).filter(Boolean).length;

  const toggle = (id) => setMarcados({ ...marcados, [id]: !marcados[id] });

  return (
    <>
      <div style={{ padding: '60px 24px 12px' }}>
        <button onClick={onBack} style={{ background: 'transparent', border: 'none', color: TOKENS.silver, cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 4, fontFamily: FONTS.body, fontSize: 11, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>
          <span style={{ transform: 'rotate(180deg)', display: 'inline-flex' }}>{Icon.chevron(TOKENS.silver, 11)}</span> Sair do modo viagem
        </button>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <div style={{ fontFamily: FONTS.serif, fontSize: 32, fontWeight: 500, fontStyle: 'italic', color: TOKENS.white, letterSpacing: -0.5 }}>No mercado</div>
          <div style={{ fontFamily: FONTS.serif, fontSize: 22, fontWeight: 500, color: TOKENS.champagne, letterSpacing: -0.3 }}>{done}<span style={{ color: TOKENS.dim }}>/{total}</span></div>
        </div>
        <div style={{ height: 3, background: 'rgba(255,255,255,0.05)', borderRadius: 2, marginTop: 12, overflow: 'hidden' }}>
          <div style={{ width: `${(done/total)*100}%`, height: '100%', background: TOKENS.goldGrad, transition: 'width 0.3s ease' }}/>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '14px 24px 100px' }}>
        {grupos.map(g => (
          <div key={g.id} style={{ marginBottom: 22 }}>
            <div style={{ fontFamily: FONTS.body, fontSize: 10, fontWeight: 700, color: TOKENS.champagne, letterSpacing: 2.4, textTransform: 'uppercase', padding: '0 0 10px', borderBottom: '0.5px solid ' + TOKENS.hairlineStrong, marginBottom: 4 }}>{g.label}</div>
            {g.items.map(it => {
              const checked = !!marcados[it.id];
              return (
                <button key={it.id} onClick={() => toggle(it.id)} style={{
                  width: '100%', padding: '16px 0', background: 'transparent',
                  border: 'none', borderBottom: '0.5px dashed rgba(255,255,255,0.06)',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left',
                  opacity: checked ? 0.4 : 1, transition: 'opacity 0.2s ease',
                }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 14, flexShrink: 0,
                    border: '1.5px solid ' + (checked ? TOKENS.champagne : TOKENS.hairlineStrong),
                    background: checked ? TOKENS.champagne : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {checked && Icon.check('#1a1408', 14)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontFamily: FONTS.body, fontSize: 17, fontWeight: 600, color: TOKENS.white,
                      letterSpacing: 0.1,
                      textDecoration: checked ? 'line-through' : 'none',
                      textDecorationColor: TOKENS.muted,
                    }}>{it.nome}</div>
                  </div>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 14, color: TOKENS.silver, fontWeight: 500, letterSpacing: 0.3, flexShrink: 0 }}>
                    {formatQtd(it.qtd, it.un)}
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
};

window.TabDespensa = TabDespensa;
