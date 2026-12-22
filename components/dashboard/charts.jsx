export function Sparkline({ values = [] }) {
  const series = values.length ? values : [0, 0, 0, 0, 0, 0, 0];
  const max = Math.max(1, ...series);
  const step = series.length > 1 ? 160 / (series.length - 1) : 160;
  const points = series.map((value, index) => ({
    x: Math.min(160, index * step),
    y: 30 - (value / max) * 24,
  }));
  const line = points.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <svg className="spark" viewBox="0 0 160 34" preserveAspectRatio="none" aria-hidden="true">
      <polygon className="spark-area" points={`0,34 ${line} 160,34`} />
      <polyline className="spark-line" points={line} />
    </svg>
  );
}

export function TrendChart({ labels = [], values = [] }) {
  const series = values.length ? values : [0, 0, 0, 0, 0, 0, 0];
  const days = labels.length === series.length ? labels : series.map((_, index) => `D${index + 1}`);
  const width = 560;
  const height = 194;
  const left = 18;
  const right = 18;
  const top = 18;
  const bottom = 34;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const max = Math.max(4, ...series);

  const points = series.map((value, index) => ({
    x: series.length > 1 ? left + (index / (series.length - 1)) * chartWidth : left + chartWidth / 2,
    y: top + chartHeight - (value / max) * chartHeight,
    value,
  }));
  const line = points.map((point) => `${point.x},${point.y}`).join(' ');
  const area = `${left},${top + chartHeight} ${line} ${left + chartWidth},${top + chartHeight}`;

  return (
    <svg
      className="chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Bookings over the last seven days: ${series.join(', ')}`}
    >
      {[0, 1, 2, 3].map((row) => {
        const y = top + (chartHeight / 3) * row;
        return <line key={row} className="grid-line" x1={left} x2={width - right} y1={y} y2={y} />;
      })}
      <polygon className="area" points={area} />
      <polyline className="line" points={line} />
      {points.map((point, index) => (
        <circle key={index} className="dot" cx={point.x} cy={point.y} r="4" />
      ))}
      {days.map((label, index) => (
        <text key={`${label}-${index}`} className="axis" x={points[index].x} y={height - 8} textAnchor="middle">
          {label}
        </text>
      ))}
    </svg>
  );
}

export function HeroArt() {
  return (
    <svg className="art" viewBox="0 0 320 180" fill="none" role="img" aria-label="Illustration of a plated dish">
      <circle cx="235" cy="92" r="80" fill="var(--accent)" opacity=".14" />
      <circle cx="235" cy="92" r="54" fill="var(--accent)" opacity=".2" />
      <ellipse cx="235" cy="146" rx="88" ry="10" fill="#0a0708" opacity=".32" />
      <path d="M165 138a70 62 0 0 1 140 0z" fill="var(--accent-hi)" />
      <path d="M180 124a56 46 0 0 1 36-36" stroke="#fff" strokeOpacity=".55" strokeWidth="5" strokeLinecap="round" />
      <rect x="152" y="137" width="166" height="9" rx="4.5" fill="var(--text)" opacity=".85" />
      <circle cx="235" cy="70" r="8" fill="var(--text)" opacity=".85" />
      <path d="M96 52c-12 14 12 22 0 38M120 38c-12 14 12 22 0 38" stroke="var(--text-3)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M60 112l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="var(--accent-hi)" />
      <path d="M290 36l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="var(--text)" opacity=".55" />
      <circle cx="48" cy="60" r="4" fill="var(--warn)" />
      <circle cx="300" cy="150" r="5" fill="var(--ok)" />
    </svg>
  );
}

const DISH_PATHS = {
  bowl: (
    <>
      <ellipse cx="32" cy="55" rx="21" ry="3" fill="#000" opacity=".28" />
      <path d="M8 32h48a24 20 0 0 1-48 0z" fill="#e8e2d6" />
      <path d="M14 32c0-12 8-20 18-20s18 8 18 20z" fill="#f2b94a" />
      <circle cx="26" cy="24" r="3" fill="#d9822b" />
      <circle cx="38" cy="20" r="3" fill="#d9822b" />
      <circle cx="34" cy="28" r="2.5" fill="#5aa65c" />
      <path d="M44 10c4-3 8 0 7 4" stroke="#fff" opacity=".5" strokeWidth="2" fill="none" />
    </>
  ),
  skew: (
    <>
      <path d="M8 56L56 8" stroke="#c9b79c" strokeWidth="3" strokeLinecap="round" />
      <circle cx="20" cy="44" r="7" fill="#b5532f" />
      <circle cx="30" cy="34" r="7" fill="#6fae4f" />
      <circle cx="40" cy="24" r="7" fill="#b5532f" />
      <circle cx="49" cy="15" r="5" fill="#e5a04a" />
    </>
  ),
  cake: (
    <>
      <path d="M8 46l48-12v16H8z" fill="#f6dcb0" />
      <path d="M8 46l48-12-8-10-40 12z" fill="#fff3dc" />
      <path d="M8 40l48-12" stroke="#d2527a" strokeWidth="5" />
      <circle cx="28" cy="26" r="5" fill="#d2252f" />
      <path d="M28 21c0-4 3-6 5-6" stroke="#4d9a4a" strokeWidth="2" fill="none" />
    </>
  ),
};

export function DishArt({ variant = 'bowl' }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {DISH_PATHS[variant] || DISH_PATHS.bowl}
    </svg>
  );
}
