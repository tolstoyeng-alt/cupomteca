// Tab: Planejar — listas salvas + fluxo criar nova lista

const CATALOGO_ITENS = [
  { id: 'arroz-5kg', nome: 'Arroz Tio João 5kg', categoria: 'Mercado', un: 'un', historico: { 'Assaí Atacadista': 28.90, 'Carrefour Bairro': 31.45, 'Pão de Açúcar': 34.50, 'Hortifruti São João': 32.50 } },
  { id: 'leite-1l',  nome: 'Leite Piracanjuba 1L', categoria: 'Mercado', un: 'un', historico: { 'Assaí Atacadista': 5.90, 'Carrefour Bairro': 7.20, 'Pão de Açúcar': 7.49, 'Hortifruti São João': 6.99 } },
  { id: 'cafe-500',  nome: 'Café Pilão 500g', categoria: 'Mercado', un: 'un', historico: { 'Assaí Atacadista': 17.90, 'Carrefour Bairro': 20.50, 'Pão de Açúcar': 21.90 } },
  { id: 'banana-kg', nome: 'Banana Prata', categoria: 'Mercado', un: 'kg', historico: { 'Hortifruti São João': 5.90, 'Assaí Atacadista': 6.90, 'Carrefour Bairro': 7.20 } },
  { id: 'feijao-1kg', nome: 'Feijão Camil Carioca 1kg', categoria: 'Mercado', un: 'un', historico: { 'Assaí Atacadista': 8.90, 'Carrefour Bairro': 9.90, 'Pão de Açúcar': 10.50 } },
  { id: 'oleo-soya', nome: 'Óleo Soya 900ml', categoria: 'Mercado', un: 'un', historico: { 'Assaí Atacadista': 7.20, 'Carrefour Bairro': 8.50, 'Pão de Açúcar': 8.90 } },
  { id: 'acucar-1kg', nome: 'Açúcar União 1kg', categoria: 'Mercado', un: 'un', historico: { 'Assaí Atacadista': 4.90, 'Carrefour Bairro': 5.50, 'Pão de Açúcar': 5.90 } },
  { id: 'tomate-kg', nome: 'Tomate Italiano', categoria: 'Mercado', un: 'kg', historico: { 'Hortifruti São João': 8.90, 'Assaí Atacadista': 9.90, 'Carrefour Bairro': 10.90 } },
];

const LISTAS_SALVAS = [
  { id: 'semana', nome: 'Compra da semana', cor: 'oklch(0.72 0.07 250)', items: [
    { id: 'arroz-5kg', qtd: 2 }, { id: 'leite-1l', qtd: 12 }, { id: 'cafe-500', qtd: 1 },
    { id: 'banana-kg', qtd: 1.5 }, { id: 'feijao-1kg', qtd: 2 }, { id: 'oleo-soya', qtd: 2 },
  ], atualizada: 'Hoje' },
  { id: 'churras', nome: 'Churrasco do domingo', cor: 'oklch(0.75 0.09 30)', items: [
    { id: 'tomate-kg', qtd: 2 }, { id: 'acucar-1kg', qtd: 1 },
  ], atualizada: 'Ontem' },
  { id: 'mes', nome: 'Estoque mensal', cor: 'oklch(0.72 0.07 160)', items: [
    { id: 'arroz-5kg', qtd: 4 }, { id: 'feijao-1kg', qtd: 4 }, { id: 'oleo-soya', qtd: 4 }, { id: 'acucar-1kg', qtd: 3 },
  ], atualizada: '12 abr' },
];

function calcularTotaisPorLoja(items) {
  const totais = {};
  items.forEach(it => {
    const prod = CATALOGO_ITENS.find(p => p.id === it.id);
    if (!prod) return;
    Object.entries(prod.historico).forEach(([loja, preco]) => {
      totais[loja] = (totais[loja] || 0) + preco * it.qtd;
    });
  });
  return Object.entries(totais).map(([loja, total]) => ({ loja, total })).sort((a, b) => a.total - b.total);
}

const TabPlanejamento = () => {
  const [view, setView] = React.useState('listas'); // listas | editor | novaLista
  const [activeListId, setActiveListId] = React.useState('semana');
  const [lists, setLists] = React.useState(LISTAS_SALVAS);
  const [novaListaNome, setNovaListaNome] = React.useState('');

  const activeList = lists.find(l => l.id === activeListId) || lists[0];

  const criarLista = () => {
    if (!novaListaNome.trim()) return;
    const id = 'lista-' + Date.now();
    const nova = { id, nome: novaListaNome.trim(), cor: 'oklch(0.84 0.07 85)', items: [], atualizada: 'Agora' };
    setLists([nova, ...lists]);
    setActiveListId(id);
    setNovaListaNome('');
    setView('editor');
  };

  return (
    <div style={{ height: '100%', width: '100%', background: TOKENS.obsidian, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {view === 'listas' && (
        <ViewListas
          lists={lists}
          onOpen={(id) => { setActiveListId(id); setView('editor'); }}
          onNew={() => setView('novaLista')}
        />
      )}
      {view === 'novaLista' && (
        <ViewNovaLista
          nome={novaListaNome} setNome={setNovaListaNome}
          onBack={() => setView('listas')}
          onCreate={criarLista}
        />
      )}
      {view === 'editor' && activeList && (
        <ViewEditor
          list={activeList}
          onBack={() => setView('listas')}
          onUpdate={(items) => {
            setLists(lists.map(l => l.id === activeList.id ? { ...l, items, atualizada: 'Agora' } : l));
          }}
        />
      )}
    </div>
  );
};

// ─── View 1: lista de listas ─────────────────────────────────────
const ViewListas = ({ lists, onOpen, onNew }) => (
  <>
    <div style={{ padding: '60px 20px 8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontFamily: FONTS.body, fontSize: 10.5, fontWeight: 600, color: TOKENS.silver, letterSpacing: 1.2, textTransform: 'uppercase' }}>{lists.length} listas salvas</div>
          <div style={{ fontFamily: FONTS.display, fontSize: 28, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.8, marginTop: 4 }}>Planejar</div>
        </div>
        <button onClick={onNew} style={{
          height: 38, padding: '0 16px', borderRadius: 19, border: 'none',
          background: TOKENS.platinumGrad, color: '#000',
          fontFamily: FONTS.body, fontSize: 13, fontWeight: 700, letterSpacing: 0.1,
          cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
          boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
        }}>
          {Icon.plus('#000', 15)} Nova lista
        </button>
      </div>
    </div>

    <div style={{ flex: 1, overflowY: 'auto', padding: '8px 20px 100px' }}>
      {/* Shortcut tile */}
      <button onClick={onNew} style={{
        width: '100%', padding: 16, marginBottom: 14,
        borderRadius: 18, border: '0.5px dashed ' + TOKENS.hairlineStrong,
        background: 'linear-gradient(135deg, rgba(234,200,120,0.04), rgba(234,200,120,0.01))',
        display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer',
      }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(234,200,120,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {Icon.plus(TOKENS.champagne, 20)}
        </div>
        <div style={{ flex: 1, textAlign: 'left' }}>
          <div style={{ fontFamily: FONTS.body, fontSize: 13.5, fontWeight: 700, color: TOKENS.white }}>Criar nova lista</div>
          <div style={{ fontFamily: FONTS.body, fontSize: 11, color: TOKENS.muted, marginTop: 2 }}>Monte os itens e veja o total estimado por empresa</div>
        </div>
        {Icon.chevron(TOKENS.silver, 14)}
      </button>

      {/* Saved lists */}
      {lists.map(list => {
        const totais = calcularTotaisPorLoja(list.items);
        const melhor = totais[0];
        const qtdItems = list.items.length;
        return (
          <button key={list.id} onClick={() => onOpen(list.id)} style={{
            width: '100%', padding: 16, marginBottom: 10,
            borderRadius: 18, border: '0.5px solid ' + TOKENS.hairline,
            background: TOKENS.panelGrad, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 12,
            boxShadow: '0 8px 22px rgba(0,0,0,0.3)',
          }}>
            <div style={{
              width: 46, height: 46, borderRadius: 12,
              background: list.cor, flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 4px 14px ${list.cor}50`,
            }}>
              {Icon.cart('#000', 20)}
            </div>
            <div style={{ flex: 1, textAlign: 'left', minWidth: 0 }}>
              <div style={{ fontFamily: FONTS.body, fontSize: 14, fontWeight: 700, color: TOKENS.white, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{list.nome}</div>
              <div style={{ fontFamily: FONTS.body, fontSize: 11, color: TOKENS.muted, marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>{qtdItems} {qtdItems === 1 ? 'item' : 'itens'}</span>
                <span style={{ opacity: 0.4 }}>·</span>
                <span>{list.atualizada}</span>
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              {melhor ? (
                <>
                  <div style={{ fontFamily: FONTS.display, fontSize: 14, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.3, whiteSpace: 'nowrap' }}>{brl(melhor.total)}</div>
                  <div style={{ fontFamily: FONTS.body, fontSize: 9.5, color: TOKENS.positive, fontWeight: 600, marginTop: 1, whiteSpace: 'nowrap' }}>{melhor.loja.split(' ')[0]}</div>
                </>
              ) : (
                <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, fontStyle: 'italic' }}>vazia</div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  </>
);

// ─── View 2: nova lista (nomear) ─────────────────────────────────
const ViewNovaLista = ({ nome, setNome, onBack, onCreate }) => {
  const sugestoes = ['Compra da semana', 'Estoque mensal', 'Feira de domingo', 'Farmácia', 'Churrasco'];
  return (
    <>
      <div style={{ padding: '60px 20px 8px' }}>
        <button onClick={onBack} style={{ background: 'transparent', border: 'none', color: TOKENS.silver, cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 4, fontFamily: FONTS.body, fontSize: 12, marginBottom: 8 }}>
          <span style={{ transform: 'rotate(180deg)', display: 'inline-flex' }}>{Icon.chevron(TOKENS.silver, 12)}</span> Voltar
        </button>
        <div style={{ fontFamily: FONTS.body, fontSize: 10.5, fontWeight: 600, color: TOKENS.silver, letterSpacing: 1.2, textTransform: 'uppercase' }}>Passo 1 de 3</div>
        <div style={{ fontFamily: FONTS.display, fontSize: 28, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.8, marginTop: 4 }}>Nome da lista</div>
      </div>

      <div style={{ flex: 1, padding: '20px 20px 100px' }}>
        <GlassCard style={{ marginBottom: 12 }}>
          <div style={{ fontFamily: FONTS.body, fontSize: 11, color: TOKENS.muted, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>Dê um nome</div>
          <input
            autoFocus
            value={nome} onChange={e => setNome(e.target.value)}
            placeholder="Ex.: Compras de abril"
            style={{
              width: '100%', padding: '12px 14px',
              background: 'rgba(255,255,255,0.04)',
              border: '0.5px solid ' + TOKENS.hairlineStrong,
              borderRadius: 12,
              color: TOKENS.white, fontFamily: FONTS.body, fontSize: 16, fontWeight: 600,
              outline: 'none', boxSizing: 'border-box',
            }}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
            {sugestoes.map(s => (
              <Chip key={s} active={nome === s} onClick={() => setNome(s)}>{s}</Chip>
            ))}
          </div>
        </GlassCard>

        <div style={{ fontFamily: FONTS.body, fontSize: 11, color: TOKENS.muted, lineHeight: 1.45, padding: '0 4px' }}>
          Próximos passos: adicionar itens com quantidade e escolher a empresa para ver o total estimado.
        </div>

        <div style={{ position: 'absolute', bottom: 100, left: 20, right: 20 }}>
          <button onClick={onCreate} disabled={!nome.trim()} style={{
            width: '100%', height: 48, borderRadius: 24, border: 'none',
            background: nome.trim() ? TOKENS.platinumGrad : 'rgba(255,255,255,0.06)',
            color: nome.trim() ? '#000' : TOKENS.muted,
            fontFamily: FONTS.body, fontSize: 14, fontWeight: 700, letterSpacing: 0.1,
            cursor: nome.trim() ? 'pointer' : 'not-allowed',
            boxShadow: nome.trim() ? '0 8px 22px rgba(255,255,255,0.12)' : 'none',
          }}>Continuar</button>
        </div>
      </div>
    </>
  );
};

// ─── View 3: editor da lista ─────────────────────────────────────
const ViewEditor = ({ list, onBack, onUpdate }) => {
  const [localSelecionado, setLocalSelecionado] = React.useState(null);
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const items = list.items;

  const totais = calcularTotaisPorLoja(items);
  const lojasDisponiveis = totais.map(t => t.loja);
  React.useEffect(() => {
    if (!localSelecionado && lojasDisponiveis[0]) setLocalSelecionado(lojasDisponiveis[0]);
  }, [lojasDisponiveis.join(',')]);

  const melhor = totais[0];
  const custoSel = totais.find(t => t.loja === localSelecionado)?.total ?? 0;
  const economia = custoSel - (melhor?.total ?? 0);

  const addItem = (catalogItem) => {
    if (items.find(i => i.id === catalogItem.id)) return;
    onUpdate([...items, { id: catalogItem.id, qtd: 1 }]);
  };
  const removeItem = (id) => onUpdate(items.filter(i => i.id !== id));
  const setQtd = (id, qtd) => onUpdate(items.map(i => i.id === id ? { ...i, qtd: Math.max(0.5, qtd) } : i));

  return (
    <>
      <div style={{ padding: '60px 20px 6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <button onClick={onBack} style={{ background: 'transparent', border: 'none', color: TOKENS.silver, cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', gap: 4, fontFamily: FONTS.body, fontSize: 12, marginBottom: 6 }}>
              <span style={{ transform: 'rotate(180deg)', display: 'inline-flex' }}>{Icon.chevron(TOKENS.silver, 12)}</span> Minhas listas
            </button>
            <div style={{ fontFamily: FONTS.display, fontSize: 24, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{list.nome}</div>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 20px 100px' }}>
        {/* Where to buy */}
        {lojasDisponiveis.length > 0 && (
          <GlassCard tint="gold" style={{ marginBottom: 12, padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              {Icon.sparkles(TOKENS.champagne, 13)}
              <div style={{ fontFamily: FONTS.body, fontSize: 10, fontWeight: 700, color: TOKENS.champagne, letterSpacing: 1, textTransform: 'uppercase' }}>Escolha a empresa</div>
            </div>
            <div style={{ fontFamily: FONTS.body, fontSize: 12, color: TOKENS.platinum, lineHeight: 1.4, marginBottom: 10 }}>
              Total estimado com base nos últimos 7 dias de cupons.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {totais.map((l, i) => {
                const isBest = i === 0;
                const isSel = l.loja === localSelecionado;
                const diff = l.total - (melhor?.total ?? 0);
                return (
                  <button key={l.loja} onClick={() => setLocalSelecionado(l.loja)} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: isSel ? 'rgba(234,200,120,0.14)' : 'rgba(255,255,255,0.03)',
                    border: '0.5px solid ' + (isSel ? TOKENS.champagne + '88' : TOKENS.hairline),
                    cursor: 'pointer', textAlign: 'left',
                  }}>
                    <div style={{
                      width: 24, height: 24, borderRadius: 12,
                      background: isBest ? TOKENS.positive : 'rgba(255,255,255,0.06)',
                      color: isBest ? '#000' : TOKENS.silver,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: FONTS.display, fontSize: 11, fontWeight: 700,
                    }}>{i + 1}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontFamily: FONTS.body, fontSize: 12.5, fontWeight: 600, color: TOKENS.white, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 140 }}>{l.loja}</span>
                        {isBest && <span style={{ padding: '1px 5px', borderRadius: 4, background: 'rgba(140,200,160,0.18)', color: TOKENS.positive, fontFamily: FONTS.body, fontSize: 8.5, fontWeight: 700, letterSpacing: 0.4, whiteSpace: 'nowrap' }}>MELHOR</span>}
                      </div>
                      {!isBest && diff > 0 && (
                        <div style={{ fontFamily: FONTS.body, fontSize: 10, color: TOKENS.muted, marginTop: 1, whiteSpace: 'nowrap' }}>+{brl(diff)} vs. melhor</div>
                      )}
                    </div>
                    <div style={{ fontFamily: FONTS.display, fontSize: 13, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.3, whiteSpace: 'nowrap', flexShrink: 0 }}>{brl(l.total)}</div>
                  </button>
                );
              })}
            </div>
          </GlassCard>
        )}

        {/* Summary */}
        {localSelecionado && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
            <GlassCard padded={false} style={{ padding: 14 }}>
              <div style={{ fontFamily: FONTS.body, fontSize: 10, color: TOKENS.muted, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>Estimativa</div>
              <div style={{ fontFamily: FONTS.display, fontSize: 20, fontWeight: 700, color: TOKENS.white, marginTop: 2, letterSpacing: -0.5 }}>{brl(custoSel)}</div>
              <div style={{ fontFamily: FONTS.body, fontSize: 10, color: TOKENS.muted, marginTop: 2 }}>em {localSelecionado.split(' ')[0]}</div>
            </GlassCard>
            <GlassCard padded={false} style={{ padding: 14, background: economia > 0 ? 'linear-gradient(135deg, rgba(140,200,160,0.14), rgba(140,200,160,0.05))' : undefined }}>
              <div style={{ fontFamily: FONTS.body, fontSize: 10, color: TOKENS.muted, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>Economia possível</div>
              <div style={{ fontFamily: FONTS.display, fontSize: 20, fontWeight: 700, color: economia > 0 ? TOKENS.positive : TOKENS.white, marginTop: 2, letterSpacing: -0.5 }}>
                {economia > 0 ? brl(economia) : 'R$ 0,00'}
              </div>
              <div style={{ fontFamily: FONTS.body, fontSize: 10, color: TOKENS.muted, marginTop: 2 }}>
                {economia > 0 ? `no ${melhor.loja.split(' ')[0]}` : 'já é o melhor'}
              </div>
            </GlassCard>
          </div>
        )}

        {/* Items */}
        <div style={{ marginBottom: 8, padding: '4px 4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontFamily: FONTS.body, fontSize: 12.5, fontWeight: 700, color: TOKENS.white }}>Itens ({items.length})</div>
          {localSelecionado && <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted }}>Preços em {localSelecionado.split(' ')[0]}</div>}
        </div>

        {items.length === 0 ? (
          <div style={{ padding: 24, borderRadius: 16, border: '0.5px dashed ' + TOKENS.hairlineStrong, textAlign: 'center' }}>
            <div style={{ fontFamily: FONTS.body, fontSize: 12.5, color: TOKENS.silver, marginBottom: 10 }}>Lista vazia. Adicione itens para começar.</div>
            <button onClick={() => setPickerOpen(true)} style={{
              height: 36, padding: '0 14px', borderRadius: 18, border: 'none',
              background: TOKENS.platinumGrad, color: '#000',
              fontFamily: FONTS.body, fontSize: 12.5, fontWeight: 700, cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>{Icon.plus('#000', 14)} Adicionar primeiro item</button>
          </div>
        ) : (
          <GlassCard padded={false}>
            {items.map((it, i) => {
              const prod = CATALOGO_ITENS.find(p => p.id === it.id);
              if (!prod) return null;
              const precoAtual = localSelecionado ? (prod.historico[localSelecionado] ?? null) : null;
              const precosArr = Object.values(prod.historico);
              const minP = Math.min(...precosArr), maxP = Math.max(...precosArr);
              const isOpp = precoAtual !== null && precoAtual <= minP * 1.02;
              const isWarn = precoAtual !== null && precoAtual >= maxP * 0.98;
              const melhorLoja = Object.entries(prod.historico).reduce((a, b) => a[1] < b[1] ? a : b)[0];

              return (
                <div key={it.id} style={{ padding: '12px 16px', borderBottom: i < items.length - 1 ? '0.5px solid ' + TOKENS.hairline : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, color: TOKENS.white, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{prod.nome}</div>
                      {precoAtual !== null && (
                        <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, marginTop: 2 }}>
                          {it.qtd} {prod.un} × {brl(precoAtual)}
                        </div>
                      )}
                    </div>
                    {/* qty stepper */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: 2, background: 'rgba(255,255,255,0.05)', borderRadius: 12 }}>
                      <button onClick={() => setQtd(it.id, it.qtd - (prod.un === 'kg' ? 0.5 : 1))} style={{ width: 24, height: 24, borderRadius: 10, border: 'none', background: 'rgba(255,255,255,0.06)', color: TOKENS.white, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 600 }}>−</button>
                      <span style={{ fontFamily: FONTS.display, fontSize: 12, fontWeight: 700, color: TOKENS.white, minWidth: 28, textAlign: 'center' }}>{it.qtd}</span>
                      <button onClick={() => setQtd(it.id, it.qtd + (prod.un === 'kg' ? 0.5 : 1))} style={{ width: 24, height: 24, borderRadius: 10, border: 'none', background: 'rgba(255,255,255,0.06)', color: TOKENS.white, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600 }}>+</button>
                    </div>
                    <button onClick={() => removeItem(it.id)} style={{ width: 22, height: 22, borderRadius: 11, border: 'none', background: 'rgba(255,255,255,0.04)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {Icon.x(TOKENS.muted, 10)}
                    </button>
                    <div style={{ textAlign: 'right', minWidth: 68, flexShrink: 0 }}>
                      <div style={{ fontFamily: FONTS.display, fontSize: 13, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.3, whiteSpace: 'nowrap' }}>
                        {precoAtual !== null ? brl(precoAtual * it.qtd) : '—'}
                      </div>
                    </div>
                  </div>
                  {(isOpp || isWarn) && localSelecionado && (
                    <div style={{ marginTop: 8, padding: '6px 10px', borderRadius: 8, background: isOpp ? 'rgba(140,200,160,0.08)' : 'rgba(200,140,120,0.08)', display: 'flex', alignItems: 'center', gap: 6, fontFamily: FONTS.body, fontSize: 10.5, fontWeight: 500, color: isOpp ? TOKENS.positive : TOKENS.negative, lineHeight: 1.3 }}>
                      {isOpp ? Icon.sparkles(TOKENS.positive, 11) : Icon.warning(TOKENS.negative, 11)}
                      {isOpp
                        ? <>Oportunidade — menor preço dos últimos 7 dias</>
                        : <>Caro aqui. Melhor em {melhorLoja.split(' ')[0]}: {brl(prod.historico[melhorLoja])}</>
                      }
                    </div>
                  )}
                </div>
              );
            })}
          </GlassCard>
        )}

        {/* Add button */}
        {items.length > 0 && (
          <button onClick={() => setPickerOpen(true)} style={{
            width: '100%', marginTop: 10, padding: '13px 16px',
            borderRadius: 18, border: '0.5px dashed ' + TOKENS.hairlineStrong,
            background: 'transparent', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, color: TOKENS.champagne,
          }}>{Icon.plus(TOKENS.champagne, 16)} Adicionar item</button>
        )}
      </div>

      {/* Item picker modal */}
      {pickerOpen && (
        <ItemPicker
          onClose={() => setPickerOpen(false)}
          onAdd={(p) => { addItem(p); }}
          existing={items.map(i => i.id)}
        />
      )}
    </>
  );
};

// ─── Item picker (bottom sheet) ──────────────────────────────────
const ItemPicker = ({ onClose, onAdd, existing }) => {
  const [search, setSearch] = React.useState('');
  const filtered = CATALOGO_ITENS.filter(p =>
    !search || p.nome.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <div onClick={onClose} style={{
      position: 'absolute', inset: 0, zIndex: 200,
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'flex-end',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        width: '100%', maxHeight: '80%',
        background: TOKENS.onyx, borderTopLeftRadius: 28, borderTopRightRadius: 28,
        border: '0.5px solid ' + TOKENS.hairlineStrong, borderBottom: 'none',
        padding: 20, boxSizing: 'border-box',
        display: 'flex', flexDirection: 'column',
        boxShadow: '0 -30px 80px rgba(0,0,0,0.6)',
      }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: TOKENS.hairlineStrong, margin: '0 auto 16px' }}/>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ fontFamily: FONTS.display, fontSize: 18, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.4 }}>Adicionar item</div>
          <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 14, border: 'none', background: 'rgba(255,255,255,0.06)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {Icon.x(TOKENS.silver, 12)}
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 38, padding: '0 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 19, border: '0.5px solid ' + TOKENS.hairline, marginBottom: 10 }}>
          {Icon.search(TOKENS.silver, 15)}
          <input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar no histórico de cupons…" style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', color: TOKENS.white, fontFamily: FONTS.body, fontSize: 13 }}/>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', margin: '0 -8px', padding: '0 8px' }}>
          {filtered.map(p => {
            const already = existing.includes(p.id);
            const precos = Object.values(p.historico);
            const minP = Math.min(...precos), maxP = Math.max(...precos);
            return (
              <div key={p.id} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '12px 8px',
                borderBottom: '0.5px solid ' + TOKENS.hairline,
                opacity: already ? 0.5 : 1,
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: FONTS.body, fontSize: 13, fontWeight: 600, color: TOKENS.white, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.nome}</div>
                  <div style={{ fontFamily: FONTS.body, fontSize: 10.5, color: TOKENS.muted, marginTop: 2 }}>
                    {p.categoria} · {brl(minP)} — {brl(maxP)} · {Object.keys(p.historico).length} lojas
                  </div>
                </div>
                <button
                  onClick={() => !already && (onAdd(p), onClose())}
                  disabled={already}
                  style={{
                    height: 32, padding: '0 14px', borderRadius: 16, border: 'none',
                    background: already ? 'rgba(255,255,255,0.05)' : TOKENS.platinumGrad,
                    color: already ? TOKENS.muted : '#000',
                    fontFamily: FONTS.body, fontSize: 11.5, fontWeight: 700,
                    cursor: already ? 'default' : 'pointer',
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                  }}>
                  {already ? 'Na lista' : <>{Icon.plus('#000', 12)} Adicionar</>}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

window.TabPlanejamento = TabPlanejamento;
