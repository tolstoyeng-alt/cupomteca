// Tab Capturar — Obsidian edition

const TabCapturar = () => {
  const [mode, setMode] = React.useState('camera');
  const [flash, setFlash] = React.useState(false);
  const [scanning, setScanning] = React.useState(false);

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative', overflow: 'hidden', background: TOKENS.obsidian }}>
      <div style={{ padding: '60px 20px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: FONTS.body, fontSize: 10.5, fontWeight: 600, color: TOKENS.muted, letterSpacing: 1.4, textTransform: 'uppercase' }}>Novo cupom</div>
            <div style={{ fontFamily: FONTS.display, fontSize: 28, fontWeight: 700, color: TOKENS.white, letterSpacing: -0.8, marginTop: 4 }}>Capturar</div>
          </div>
          <LogoMark size={36} treatment="champagne" rounded="soft"/>
        </div>
      </div>

      <div style={{ padding: '0 20px 14px' }}>
        <div style={{
          display: 'flex', gap: 2, padding: 3,
          background: 'rgba(255,255,255,0.04)',
          borderRadius: 14, border: '0.5px solid ' + TOKENS.hairline,
        }}>
          {[
            { k: 'camera', label: 'Câmera', icon: Icon.camera },
            { k: 'gallery', label: 'Galeria', icon: Icon.image },
            { k: 'qr', label: 'QR', icon: Icon.qr },
          ].map(t => (
            <button key={t.k} onClick={() => setMode(t.k)} style={{
              flex: 1, height: 34, borderRadius: 11, border: 'none',
              background: mode === t.k ? TOKENS.subtlePanel : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              fontFamily: FONTS.body, fontSize: 12, fontWeight: 600,
              color: mode === t.k ? TOKENS.champagne : TOKENS.silver,
              cursor: 'pointer', transition: 'all 0.2s ease',
            }}>{t.icon(mode === t.k ? TOKENS.champagne : TOKENS.silver, 14)}{t.label}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: '0 20px' }}>
        <div style={{
          height: 380, borderRadius: 24, overflow: 'hidden',
          position: 'relative',
          background: 'linear-gradient(160deg, oklch(0.20 0.006 260) 0%, oklch(0.06 0.003 260) 100%)',
          border: '0.5px solid ' + TOKENS.hairline,
        }}>
          {mode === 'camera' && <CameraView scanning={scanning}/>}
          {mode === 'gallery' && <GalleryView/>}
          {mode === 'qr' && <QRView/>}
        </div>
      </div>

      <div style={{ padding: '16px 20px 0' }}>
        <GlassCard style={{ padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 4, height: 28, borderRadius: 2, background: TOKENS.goldGrad }}/>
            <div>
              <div style={{ fontFamily: FONTS.body, fontSize: 12.5, fontWeight: 600, color: TOKENS.white }}>
                {mode === 'camera' ? 'Enquadre o cupom' : mode === 'gallery' ? 'Selecionar da galeria' : 'Ler QR da NFC-e'}
              </div>
              <div style={{ fontFamily: FONTS.body, fontSize: 11, color: TOKENS.silver, marginTop: 2, lineHeight: 1.4 }}>
                {mode === 'camera' ? 'OCR premium extrai itens e preço unitário.'
                  : mode === 'gallery' ? 'Formatos JPG, PNG, HEIC.'
                  : 'Consulta direta à SEFAZ.'}
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      <div style={{ position: 'absolute', bottom: 90, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22 }}>
        <button style={{
          width: 44, height: 44, borderRadius: 22, border: '0.5px solid ' + TOKENS.hairlineStrong,
          background: 'rgba(255,255,255,0.04)', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>{Icon.image(TOKENS.platinum, 18)}</button>
        <button onClick={() => { setScanning(true); setTimeout(() => setScanning(false), 2200); }} style={{
          width: 72, height: 72, borderRadius: 36,
          border: '3px solid ' + TOKENS.platinum,
          background: scanning ? TOKENS.goldGrad : TOKENS.platinumGrad,
          cursor: 'pointer',
          boxShadow: '0 8px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{ width: scanning ? 22 : 54, height: scanning ? 22 : 54, borderRadius: scanning ? 4 : 27, background: scanning ? '#fff' : 'rgba(0,0,0,0.2)', transition: 'all 0.22s ease' }}/>
        </button>
        <button onClick={() => setFlash(f => !f)} style={{
          width: 44, height: 44, borderRadius: 22,
          border: '0.5px solid ' + (flash ? TOKENS.champagne : TOKENS.hairlineStrong),
          background: flash ? 'rgba(234,200,120,0.15)' : 'rgba(255,255,255,0.04)',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>{Icon.bolt(flash ? TOKENS.champagne : TOKENS.platinum, 18)}</button>
      </div>
    </div>
  );
};

const CameraView = ({ scanning }) => (
  <div style={{ width: '100%', height: '100%', position: 'relative' }}>
    <div style={{
      position: 'absolute', top: '50%', left: '50%',
      transform: 'translate(-50%, -50%) rotate(-3deg)',
      width: 160, height: 250,
      background: 'linear-gradient(180deg, oklch(0.88 0.01 80) 0%, oklch(0.80 0.02 80) 100%)',
      borderRadius: 3, boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
      padding: 12, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 4, opacity: 0.9,
    }}>
      <div style={{ height: 8, background: 'rgba(0,0,0,0.7)', width: '55%', margin: '0 auto' }}/>
      <div style={{ height: 1, background: 'rgba(0,0,0,0.2)', marginTop: 6 }}/>
      {Array.from({ length: 11 }).map((_, i) => (
        <div key={i} style={{ display: 'flex', gap: 4 }}>
          <div style={{ height: 4, background: 'rgba(0,0,0,0.45)', width: `${40 + (i * 7) % 30}%` }}/>
          <div style={{ height: 4, background: 'rgba(0,0,0,0.45)', width: 20, marginLeft: 'auto' }}/>
        </div>
      ))}
    </div>
    {['tl','tr','bl','br'].map(k => (
      <div key={k} style={{
        position: 'absolute',
        top: k.includes('t') ? 30 : 'auto', bottom: k.includes('b') ? 30 : 'auto',
        left: k.includes('l') ? 30 : 'auto', right: k.includes('r') ? 30 : 'auto',
        width: 26, height: 26,
        borderTop: k.includes('t') ? '2px solid ' + TOKENS.champagne : 'none',
        borderBottom: k.includes('b') ? '2px solid ' + TOKENS.champagne : 'none',
        borderLeft: k.includes('l') ? '2px solid ' + TOKENS.champagne : 'none',
        borderRight: k.includes('r') ? '2px solid ' + TOKENS.champagne : 'none',
      }}/>
    ))}
    {scanning && (<div style={{ position: 'absolute', left: 30, right: 30, top: '20%', height: 2, background: 'linear-gradient(90deg, transparent, ' + TOKENS.champagne + ', transparent)', animation: 'scanLine 2s ease-in-out' }}/>)}
    <div style={{
      position: 'absolute', top: 14, left: '50%', transform: 'translateX(-50%)',
      padding: '5px 12px', borderRadius: 11,
      background: 'rgba(0,0,0,0.5)', border: '0.5px solid ' + TOKENS.hairline,
      color: TOKENS.platinum, fontFamily: FONTS.body, fontSize: 10, fontWeight: 600,
      letterSpacing: 0.8, textTransform: 'uppercase',
      display: 'flex', alignItems: 'center', gap: 6,
    }}>
      <div style={{ width: 5, height: 5, borderRadius: 3, background: scanning ? TOKENS.champagne : TOKENS.positive, animation: 'pulse 1.4s ease-in-out infinite' }}/>
      {scanning ? 'Analisando…' : 'Pronto'}
    </div>
    <style>{`
      @keyframes scanLine { 0% { top: 12%; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { top: 85%; opacity: 0; } }
      @keyframes pulse { 0%, 100% { opacity: 0.6; } 50% { opacity: 1; } }
    `}</style>
  </div>
);

const GalleryView = () => (
  <div style={{ width: '100%', height: '100%', padding: 10, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, boxSizing: 'border-box' }}>
    {Array.from({ length: 9 }).map((_, i) => (
      <div key={i} style={{
        borderRadius: 6,
        background: `linear-gradient(${(i*43)%360}deg, oklch(0.${30 + (i*7)%30} 0.0${2+(i%3)} ${(i*37)%360}), oklch(0.${20 + (i*5)%20} 0.0${3+(i%2)} ${((i*37)+180)%360}))`,
        border: i === 0 ? '2px solid ' + TOKENS.champagne : '0.5px solid ' + TOKENS.hairline,
        position: 'relative',
      }}>
        {i === 0 && (
          <div style={{ position: 'absolute', top: 4, right: 4, width: 16, height: 16, borderRadius: 8, background: TOKENS.champagne, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {Icon.check('#000', 10)}
          </div>
        )}
      </div>
    ))}
  </div>
);

const QRView = () => (
  <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{
      width: 200, height: 200, borderRadius: 16,
      border: '1px dashed ' + TOKENS.hairlineStrong, position: 'relative',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <svg width="140" height="140" viewBox="0 0 140 140">
        {Array.from({ length: 14 }).map((_, r) =>
          Array.from({ length: 14 }).map((_, c) => {
            const on = ((r * 7 + c * 13 + r * c) % 3) < 1;
            return on ? <rect key={`${r}-${c}`} x={c * 10} y={r * 10} width="9" height="9" fill={TOKENS.platinum} opacity={0.8}/> : null;
          })
        )}
      </svg>
      {['tl','tr','bl','br'].map(k => (
        <div key={k} style={{
          position: 'absolute',
          top: k.includes('t') ? -2 : 'auto', bottom: k.includes('b') ? -2 : 'auto',
          left: k.includes('l') ? -2 : 'auto', right: k.includes('r') ? -2 : 'auto',
          width: 22, height: 22,
          borderTop: k.includes('t') ? '2.5px solid ' + TOKENS.champagne : 'none',
          borderBottom: k.includes('b') ? '2.5px solid ' + TOKENS.champagne : 'none',
          borderLeft: k.includes('l') ? '2.5px solid ' + TOKENS.champagne : 'none',
          borderRight: k.includes('r') ? '2.5px solid ' + TOKENS.champagne : 'none',
          borderRadius: 4,
        }}/>
      ))}
    </div>
  </div>
);

window.TabCapturar = TabCapturar;
