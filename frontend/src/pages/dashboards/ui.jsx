export function StatCard({ label, value, hint, variant = "primary" }) {
  return (
    <div className={`stat stat--${variant}`}>
      <p className="stat__label">{label}</p>
      <p className="stat__value">{value}</p>
      {hint && <p className="stat__hint">{hint}</p>}
    </div>
  );
}

export function Panel({ title, action, children }) {
  return (
    <section className="panel">
      <div className="panel__head">
        <h2>{title}</h2>
        {action && <button>{action}</button>}
      </div>
      {children}
    </section>
  );
}

export function Progress({ label, value }) {
  return (
    <div className="progress-row">
      <div className="progress-row__top">
        <span>{label}</span>
        <b>{value}%</b>
      </div>
      <div className="progress"><i style={{ width: `${value}%` }} /></div>
    </div>
  );
}

// series = [{ values: [..], color: "#hex", dashed: true/false }]
export function LineChart({ series }) {
  const W = 300, H = 120, pad = 8;
  const max = Math.max(...series.flatMap((s) => s.values)) * 1.1;
  const toPoints = (values) =>
    values
      .map((v, i) => {
        const x = pad + (i * (W - 2 * pad)) / (values.length - 1);
        const y = H - pad - (v / max) * (H - 2 * pad);
        return `${x},${y}`;
      })
      .join(" ");

  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img"
         aria-label="Trend chart">
      {series.map((s, i) => (
        <g key={i}>
          {i === 0 && (
            <polygon
              points={`${toPoints(s.values)} ${W - pad},${H - pad} ${pad},${H - pad}`}
              fill={s.color} fillOpacity="0.12"
            />
          )}
          <polyline
            points={toPoints(s.values)} fill="none" stroke={s.color} strokeWidth="2.5"
            strokeDasharray={s.dashed ? "5 4" : undefined} vectorEffect="non-scaling-stroke"
          />
        </g>
      ))}
    </svg>
  );
}

// segments = [{ label, value, color }]
export function Donut({ center, caption, segments }) {
  const total = segments.reduce((a, s) => a + s.value, 0);
  let acc = 0;
  const stops = segments
    .map((s) => {
      const start = (acc / total) * 100;
      acc += s.value;
      return `${s.color} ${start}% ${(acc / total) * 100}%`;
    })
    .join(", ");

  return (
    <div className="split">
      <div className="donut" style={{ background: `conic-gradient(${stops})` }}>
        <div className="donut__hole">
          <strong>{center}</strong>
          <span>{caption}</span>
        </div>
      </div>
      <ul className="legend">
        {segments.map((s) => (
          <li key={s.label}>
            <span className="dot" style={{ background: s.color }} />
            {s.label}
            <b>{s.value}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}