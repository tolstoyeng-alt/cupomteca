// Charts — Obsidian edition (dark backgrounds, metallic accents)

const DonutChart = ({ data, size = 170, thickness = 18, centerLabel, centerValue }) => {
  const total = data.reduce((s, d) => s + d.value, 0);
  const cx = size / 2, cy = size / 2;
  const r = (size - thickness) / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={thickness} />
      {data.map((d, i) => {
        const frac = d.value / total;
        const dash = frac * circ - 3;
        const el = (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none"
            stroke={d.color} strokeWidth={thickness} strokeLinecap="round"
            strokeDasharray={`${Math.max(dash, 0)} ${circ}`}
            strokeDashoffset={-offset * circ}
          />
        );
        offset += frac;
        return el;
      })}
      {centerValue && (
        <g style={{ transform: 'rotate(90deg)', transformOrigin: `${cx}px ${cy}px` }}>
          <text x={cx} y={cy - 2} textAnchor="middle" fontFamily={FONTS.display}
            fontSize={20} fontWeight={700} fill={TOKENS.white} letterSpacing="-0.5">{centerValue}</text>
          <text x={cx} y={cy + 15} textAnchor="middle" fontFamily={FONTS.body}
            fontSize={10} fill={TOKENS.muted} fontWeight={500} letterSpacing="1">{centerLabel}</text>
        </g>
      )}
    </svg>
  );
};

const LineChart = ({ data, width = 320, height = 130, color = TOKENS.champagne, showDots = true, compare }) => {
  if (!data.length) return null;
  const max = Math.max(...data.map(d => d.value), ...(compare || []).map(d => d.value)) * 1.1;
  const padL = 4, padR = 4, padT = 6, padB = 18;
  const w = width - padL - padR;
  const h = height - padT - padB;
  const xStep = w / (data.length - 1);
  const toXY = (d, i) => [padL + i * xStep, padT + h - (d.value / max) * h];
  const smooth = (pts) => {
    if (pts.length < 2) return '';
    let p = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const cpx = (x0 + x1) / 2;
      p += ` C ${cpx} ${y0}, ${cpx} ${y1}, ${x1} ${y1}`;
    }
    return p;
  };
  const pts = data.map(toXY);
  const path = smooth(pts);
  const fillPath = path + ` L ${pts[pts.length - 1][0]} ${padT + h} L ${pts[0][0]} ${padT + h} Z`;
  const cmpPts = compare ? compare.map(toXY) : null;
  const gradId = 'lg-' + Math.random().toString(36).slice(2, 7);
  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.30"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={fillPath} fill={`url(#${gradId})`} />
      {cmpPts && <path d={smooth(cmpPts)} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" strokeDasharray="3 3"/>}
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      {showDots && pts.length > 0 && (
        <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="5" fill={TOKENS.obsidian} stroke={color} strokeWidth="2"/>
      )}
      {data.map((d, i) => (
        <text key={i} x={pts[i][0]} y={height - 4} textAnchor="middle"
          fontFamily={FONTS.body} fontSize="9" fill={TOKENS.muted} fontWeight="500" letterSpacing="0.5">{d.label}</text>
      ))}
    </svg>
  );
};

const HBarChart = ({ data, max, formatter = (v) => v }) => {
  const m = max || Math.max(...data.map(d => d.value)) * 1.05;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {data.map((d, i) => (
        <div key={i}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 5 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {d.dot && <div style={{ width: 20, height: 20, borderRadius: 5, background: 'rgba(255,255,255,0.04)', border: '0.5px solid ' + TOKENS.hairline, display: 'flex', alignItems: 'center', justifyContent: 'center', color: TOKENS.platinum, fontSize: 9, fontWeight: 700, fontFamily: FONTS.body }}>{d.short}</div>}
              <span style={{ fontFamily: FONTS.body, fontSize: 12.5, fontWeight: 500, color: TOKENS.platinum }}>{d.label}</span>
            </div>
            <span style={{ fontFamily: FONTS.display, fontSize: 12.5, fontWeight: 600, color: TOKENS.white, letterSpacing: -0.2 }}>{formatter(d.value)}</span>
          </div>
          <div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${(d.value / m) * 100}%`,
              background: d.color || TOKENS.platinumGrad, borderRadius: 2,
              transition: 'width 0.6s ease',
            }}/>
          </div>
        </div>
      ))}
    </div>
  );
};

const Sparkline = ({ data, width = 70, height = 24, color = TOKENS.champagne }) => {
  const max = Math.max(...data), min = Math.min(...data), range = max - min || 1;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * width,
    height - 2 - ((v - min) / range) * (height - 4),
  ]);
  const d = 'M ' + pts.map(p => `${p[0]} ${p[1]}`).join(' L ');
  return (
    <svg width={width} height={height}>
      <path d={d} fill="none" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="1.8" fill={color}/>
    </svg>
  );
};

Object.assign(window, { DonutChart, LineChart, HBarChart, Sparkline });
