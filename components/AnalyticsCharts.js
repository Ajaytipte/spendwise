'use client';

import { useState } from 'react';

const PALETTE = [
  '#3b5bdb',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
  '#ef4444',
  '#64748b',
];

function money(n) {
  return (
    '₹' +
    Number(n || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

function compactMoney(n) {
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(1)}Cr`;
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(1)}L`;
  if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(0)}K`;
  return `${sign}₹${abs.toFixed(0)}`;
}

function formatMonthLabel(ym) {
  const [y, m] = ym.split('-');
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const idx = Number(m) - 1;
  return `${names[idx] || m} '${y.slice(2)}`;
}

export function CategoryDonutChart({ categories, totalExpense }) {
  const [activeIdx, setActiveIdx] = useState(null);

  if (!categories.length || !totalExpense) {
    return (
      <div className="empty-state">
        <p>No expense data yet to visualize category distribution.</p>
      </div>
    );
  }

  const size = 210;
  const center = size / 2;
  const radius = 74;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;
  const slices = categories.map(([name, amount], idx) => {
    const fraction = amount / totalExpense;
    const dash = fraction * circumference;
    const offset = -cumulative * circumference;
    cumulative += fraction;
    return {
      name,
      amount,
      pct: (fraction * 100).toFixed(1),
      color: PALETTE[idx % PALETTE.length],
      dash,
      offset,
    };
  });

  const active = activeIdx !== null ? slices[activeIdx] : null;

  return (
    <div className="donut-layout">
      <div className="donut-wrap">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label="Expense breakdown by category"
        >
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#eef2f6"
            strokeWidth="26"
          />
          <g transform={`rotate(-90 ${center} ${center})`}>
            {slices.map((s, idx) => (
              <circle
                key={s.name}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={s.color}
                strokeWidth={activeIdx === idx ? 31 : 26}
                strokeDasharray={`${s.dash} ${circumference}`}
                strokeDashoffset={s.offset}
                style={{ cursor: 'pointer', transition: 'stroke-width 0.15s ease' }}
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx(null)}
              />
            ))}
          </g>
        </svg>
        <div className="donut-center">
          <span className="donut-center-label">
            {active ? active.name : 'Total Spent'}
          </span>
          <span className="donut-center-value">
            {compactMoney(active ? active.amount : totalExpense)}
          </span>
          {active && (
            <span className="legend-pct">{active.pct}%</span>
          )}
        </div>
      </div>

      <div className="donut-legend">
        {slices.map((s, idx) => (
          <div
            key={s.name}
            className={`legend-item ${activeIdx === idx ? 'active' : ''}`}
            onMouseEnter={() => setActiveIdx(idx)}
            onMouseLeave={() => setActiveIdx(null)}
          >
            <div className="legend-left">
              <span className="legend-dot" style={{ background: s.color }} />
              <span>{s.name}</span>
            </div>
            <div className="legend-right">
              <strong>{money(s.amount)}</strong>
              <span className="legend-pct">{s.pct}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MonthlyBarChart({ monthlyData }) {
  const [hovered, setHovered] = useState(
    monthlyData.length ? monthlyData.length - 1 : null
  );

  if (!monthlyData.length) {
    return (
      <div className="empty-state">
        <p>Add transactions to view monthly income vs. expense comparisons.</p>
      </div>
    );
  }

  const data = monthlyData.slice(-10);
  const W = 620;
  const H = 250;
  const padL = 56;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(d.income, d.expense))
  );
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const groupW = plotW / data.length;
  const barW = Math.min(24, Math.max(10, groupW * 0.28));
  const gap = 5;

  const activeItem =
    hovered !== null && data[hovered] ? data[hovered] : data[data.length - 1];

  return (
    <div>
      <div className="svg-chart-container">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label="Monthly income versus expense bar chart"
        >
          {ticks.map((t) => {
            const y = padT + plotH * (1 - t);
            return (
              <g key={t}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray={t === 0 ? undefined : '4 4'}
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#64748b"
                >
                  {compactMoney(maxVal * t)}
                </text>
              </g>
            );
          })}

          {data.map((d, i) => {
            const cx = padL + groupW * i + groupW / 2;
            const incH = (d.income / maxVal) * plotH;
            const expH = (d.expense / maxVal) * plotH;
            const isActive = hovered === i;

            return (
              <g
                key={d.month}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHovered(i)}
              >
                <rect
                  x={padL + groupW * i + 2}
                  y={padT}
                  width={Math.max(0, groupW - 4)}
                  height={plotH}
                  rx="8"
                  fill={isActive ? '#f1f5f9' : 'transparent'}
                />
                <rect
                  x={cx - barW - gap / 2}
                  y={padT + plotH - incH}
                  width={barW}
                  height={Math.max(2, incH)}
                  rx="5"
                  fill="#059669"
                  opacity={isActive ? 1 : 0.88}
                />
                <rect
                  x={cx + gap / 2}
                  y={padT + plotH - expH}
                  width={barW}
                  height={Math.max(2, expH)}
                  rx="5"
                  fill="#e11d48"
                  opacity={isActive ? 1 : 0.88}
                />
                <text
                  x={cx}
                  y={H - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isActive ? '700' : '500'}
                  fill={isActive ? '#0f172a' : '#64748b'}
                >
                  {formatMonthLabel(d.month)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {activeItem && (
        <div className="chart-tooltip">
          <strong>{formatMonthLabel(activeItem.month)}</strong>
          <span className="income tabular">
            Income: <strong>{money(activeItem.income)}</strong>
          </span>
          <span className="expense tabular">
            Expense: <strong>{money(activeItem.expense)}</strong>
          </span>
          <span className="tabular">
            Net:{' '}
            <strong className={activeItem.income - activeItem.expense >= 0 ? 'income' : 'expense'}>
              {money(activeItem.income - activeItem.expense)}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}

export function CashflowTrendChart({ monthlyData }) {
  const [hovered, setHovered] = useState(
    monthlyData.length ? monthlyData.length - 1 : null
  );

  if (monthlyData.length < 2) {
    return (
      <div className="empty-state">
        <p>
          Add transactions across at least two months to visualize your net
          cashflow trend.
        </p>
      </div>
    );
  }

  const data = monthlyData.slice(-12).map((d) => ({
    ...d,
    net: d.income - d.expense,
  }));

  const W = 980;
  const H = 220;
  const padL = 62;
  const padR = 24;
  const padT = 20;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const nets = data.map((d) => d.net);
  const minNet = Math.min(0, ...nets);
  const maxNet = Math.max(1, ...nets);
  const range = maxNet - minNet || 1;

  const points = data.map((d, i) => {
    const x = padL + (i / (data.length - 1)) * plotW;
    const y = padT + ((maxNet - d.net) / range) * plotH;
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const zeroY = padT + ((maxNet - 0) / range) * plotH;
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${zeroY.toFixed(
    1
  )} L ${points[0].x.toFixed(1)} ${zeroY.toFixed(1)} Z`;

  const active = hovered !== null && points[hovered] ? points[hovered] : points[points.length - 1];

  return (
    <div>
      <div className="svg-chart-container">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label="Net cashflow trend chart"
        >
          <defs>
            <linearGradient id="cashflowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b5bdb" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#3b5bdb" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((t) => {
            const val = minNet + range * t;
            const y = padT + plotH * (1 - t);
            return (
              <g key={t}>
                <line
                  x1={padL}
                  y1={y}
                  x2={W - padR}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                />
                <text x={padL - 10} y={y + 4} textAnchor="end" fontSize="11" fill="#64748b">
                  {compactMoney(val)}
                </text>
              </g>
            );
          })}

          <line
            x1={padL}
            y1={zeroY}
            x2={W - padR}
            y2={zeroY}
            stroke="#cbd5e1"
            strokeWidth="1.5"
          />

          <path d={areaPath} fill="url(#cashflowGrad)" />
          <path d={linePath} fill="none" stroke="#3b5bdb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

          {points.map((p, i) => {
            const isActive = hovered === i;
            return (
              <g
                key={p.month}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHovered(i)}
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 7 : 5}
                  fill={p.net >= 0 ? '#3b5bdb' : '#e11d48'}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                />
                <text
                  x={p.x}
                  y={H - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isActive ? '700' : '500'}
                  fill={isActive ? '#0f172a' : '#64748b'}
                >
                  {formatMonthLabel(p.month)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {active && (
        <div className="chart-tooltip">
          <strong>{formatMonthLabel(active.month)} Net Cashflow</strong>
          <span className="tabular">
            Savings:{' '}
            <strong className={active.net >= 0 ? 'income' : 'expense'}>
              {money(active.net)}
            </strong>
          </span>
          <span className="tabular">
            Savings Rate:{' '}
            <strong>
              {active.income > 0
                ? `${((active.net / active.income) * 100).toFixed(1)}%`
                : '—'}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}
