"use client";

// Lightweight SVG charts for the admin dashboards (no chart library).
// Colors: validated categorical slots 1-4, in fixed order; light and dark
// steps are defined below and switch with the `.dark` class.
// Every chart has a hover tooltip and a "Table" view, and text uses text
// colors (never the series color).

import { useMemo, useState } from "react";

export const SERIES = ["var(--series-1)", "var(--series-2)", "var(--series-3)", "var(--series-4)"];

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const formatTaka = (v) => `৳${Math.round(Number(v || 0)).toLocaleString()}`;
export const formatCount = (v) => Math.round(Number(v || 0)).toLocaleString();

const compact = (v) => {
  const n = Number(v || 0);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(Math.round(n));
};

const niceMax = (max) => {
  if (max <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(max)));
  const f = max / exp;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nice * exp;
};

export function VizStyles() {
  return (
    <style>{`
      .viz-root {
        --series-1: #257de0; --series-2: #f47230; --series-3: #00b894; --series-4: #f2a600;
        --viz-surface: #ffffff; --viz-grid: #e8e8e8; --viz-axis: #666666; --viz-text: #191919;
      }
      .dark .viz-root {
        --series-1: #338ced; --series-2: #e76624; --series-3: #00a888; --series-4: #d28e05;
        --viz-surface: #191919; --viz-grid: #2e2e2e; --viz-axis: #9c9c9c; --viz-text: #efefef;
      }
    `}</style>
  );
}

function Legend({ items }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {items.map((s) => (
        <span key={s.label} className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} aria-hidden />
          {s.label}
        </span>
      ))}
    </div>
  );
}

function DataTable({ columns, rows }) {
  return (
    <div className="max-h-72 overflow-auto rounded-md border">
      <table className="w-full text-xs">
        <thead className="sticky top-0 bg-muted">
          <tr>
            {columns.map((c, i) => (
              <th key={c} className={`px-3 py-2 font-semibold ${i ? "text-right" : "text-left"}`}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} className="border-t">
              {r.map((cell, i) => (
                <td key={i} className={`px-3 py-1.5 ${i ? "text-right tabular-nums" : ""}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Card frame with title, optional legend and a Chart / Table switch. */
export function ChartCard({ title, description, legend, table, children, className = "" }) {
  const [showTable, setShowTable] = useState(false);
  return (
    <div className={`viz-root rounded-xl border bg-card p-5 shadow-sm ${className}`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold text-foreground">{title}</h3>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        {table && (
          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            className="shrink-0 rounded-md border px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted"
          >
            {showTable ? "Chart" : "Table"}
          </button>
        )}
      </div>
      {legend && legend.length > 1 && !showTable && <div className="mb-3"><Legend items={legend} /></div>}
      {showTable && table ? <DataTable columns={table.columns} rows={table.rows} /> : children}
    </div>
  );
}

/**
 * Vertical bars, stacked when several series are given.
 * data: [{ label, [key]: number }]; series: [{ key, label, color }]
 */
export function StackedBarChart({ data, series, format = formatTaka, height = 220 }) {
  const [hover, setHover] = useState(null);
  const W = 640;
  const H = height;
  const pad = { top: 12, right: 8, bottom: 26, left: 44 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const totals = data.map((d) => series.reduce((s, k) => s + Number(d[k.key] || 0), 0));
  const max = niceMax(Math.max(0, ...totals));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const band = innerW / Math.max(1, data.length);
  const barW = Math.max(6, Math.min(28, band * 0.6));
  const y = (v) => pad.top + innerH - (v / max) * innerH;

  // Rounded top on the last visible segment only; flat on the baseline.
  const segPath = (x, yTop, h, roundTop) => {
    const r = roundTop ? Math.min(4, h, barW / 2) : 0;
    return `M${x},${yTop + h} V${yTop + r} Q${x},${yTop} ${x + r},${yTop} H${x + barW - r} Q${x + barW},${yTop} ${x + barW},${yTop + r} V${yTop + h} Z`;
  };

  return (
    // Phones scroll the chart sideways: squeezed to fit, its labels are unreadable.
    <div className="max-sm:overflow-x-auto">
    <div className="relative max-sm:min-w-[520px]">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Bar chart">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={W - pad.right} y1={y(t)} y2={y(t)} stroke="var(--viz-grid)" strokeWidth="1" />
            <text x={pad.left - 6} y={y(t)} dy="0.32em" textAnchor="end" fontSize="10" fill="var(--viz-axis)">
              {compact(t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = pad.left + band * i + (band - barW) / 2;
          let acc = 0;
          const visible = series.filter((s) => Number(d[s.key] || 0) > 0);
          return (
            <g key={d.label}>
              {series.map((s) => {
                const v = Number(d[s.key] || 0);
                if (v <= 0) return null;
                const yTop = y(acc + v);
                const h = Math.max(1, y(acc) - yTop - (acc > 0 ? 2 : 0)); // 2px gap between segments
                acc += v;
                const isTop = visible[visible.length - 1]?.key === s.key;
                return <path key={s.key} d={segPath(x, yTop, h, isTop)} fill={s.color} opacity={hover === null || hover === i ? 1 : 0.45} />;
              })}
              <text x={x + barW / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--viz-axis)">{d.label}</text>
              {/* Hit target wider and taller than the bar */}
              <rect
                x={pad.left + band * i}
                y={pad.top}
                width={band}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              />
            </g>
          );
        })}
        <line x1={pad.left} x2={W - pad.right} y1={y(0)} y2={y(0)} stroke="var(--viz-axis)" strokeWidth="1" />
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-1 z-10 min-w-36 -translate-x-1/2 rounded-md border bg-popover px-3 py-2 text-xs shadow-md"
          style={{ left: `clamp(6rem, ${((pad.left + band * hover + band / 2) / W) * 100}%, calc(100% - 6rem))` }}
        >
          <p className="mb-1 font-semibold text-foreground">{data[hover].label}</p>
          {series.map((s) => (
            <p key={s.key} className="flex items-center justify-between gap-3 text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm" style={{ background: s.color }} />
                {s.label}
              </span>
              <span className="tabular-nums text-foreground">{format(data[hover][s.key])}</span>
            </p>
          ))}
          {series.length > 1 && (
            <p className="mt-1 flex justify-between border-t pt-1 font-semibold text-foreground">
              <span>Total</span>
              <span className="tabular-nums">{format(totals[hover])}</span>
            </p>
          )}
        </div>
      )}
    </div>
    </div>
  );
}

/** Donut with direct labels (value + share) in the legend list beside it. */
export function DonutChart({ items, format = formatCount, centerLabel = "Total" }) {
  const [hover, setHover] = useState(null);
  const total = items.reduce((s, i) => s + Number(i.value || 0), 0);
  const R = 70;
  const r = 46;
  const C = 90;

  const arcs = useMemo(() => {
    const fracs = items.map((item) => (total ? Number(item.value || 0) / total : 0));
    return items.map((item, i) => {
      const before = fracs.slice(0, i).reduce((s, f) => s + f, 0);
      const start = -Math.PI / 2 + before * Math.PI * 2;
      return { item, start, end: start + fracs[i] * Math.PI * 2, frac: fracs[i] };
    });
  }, [items, total]);

  const arcPath = (s, rawEnd) => {
    // A full circle cannot be drawn as one arc: stop just short of it.
    const e = rawEnd - s >= Math.PI * 2 - 1e-6 ? s + Math.PI * 2 - 1e-4 : rawEnd;
    const large = e - s > Math.PI ? 1 : 0;
    const p = (rad, a) => `${C + rad * Math.cos(a)},${C + rad * Math.sin(a)}`;
    return `M${p(R, s)} A${R},${R} 0 ${large} 1 ${p(R, e)} L${p(r, e)} A${r},${r} 0 ${large} 0 ${p(r, s)} Z`;
  };

  const shown = hover !== null ? arcs[hover] : null;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row xl:flex-col 2xl:flex-row">
      <svg viewBox="0 0 180 180" className="h-44 w-44 shrink-0" role="img" aria-label="Donut chart">
        {total === 0 ? (
          <circle cx={C} cy={C} r={(R + r) / 2} fill="none" stroke="var(--viz-grid)" strokeWidth={R - r} />
        ) : (
          arcs.map((a, i) =>
            a.frac > 0 ? (
              <path
                key={a.item.label}
                d={arcPath(a.start, a.end)}
                fill={a.item.color}
                stroke="var(--viz-surface)"
                strokeWidth="2"
                opacity={hover === null || hover === i ? 1 : 0.45}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              />
            ) : null,
          )
        )}
        <text x={C} y={C - 4} textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--viz-text)">
          {shown ? format(shown.item.value) : format(total)}
        </text>
        <text x={C} y={C + 14} textAnchor="middle" fontSize="10" fill="var(--viz-axis)">
          {shown ? shown.item.label : centerLabel}
        </text>
      </svg>
      <ul className="w-full min-w-0 space-y-1.5 text-sm">
        {arcs.map((a, i) => (
          <li
            key={a.item.label}
            className="flex items-center justify-between gap-3 rounded px-1"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            <span className="inline-flex items-center gap-2 text-muted-foreground">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: a.item.color }} aria-hidden />
              {a.item.label}
            </span>
            <span className="tabular-nums text-foreground">
              {format(a.item.value)} <span className="text-xs text-muted-foreground">({Math.round(a.frac * 100)}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ranked horizontal bars (one series), value labelled at the end. */
export function HBarList({ items, color = "var(--series-1)", format = formatTaka, empty = "No data yet" }) {
  const max = Math.max(0, ...items.map((i) => Number(i.value || 0)));
  if (!items.length) return <p className="py-8 text-center text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item.label} title={`${item.label}: ${format(item.value)}${item.sub ? ` · ${item.sub}` : ""}`}>
          <div className="mb-1 flex justify-between gap-3 text-xs">
            <span className="truncate text-foreground">{item.label}</span>
            <span className="shrink-0 tabular-nums text-foreground">
              {format(item.value)}
              {item.sub && <span className="ml-1 text-muted-foreground">· {item.sub}</span>}
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted">
            <div
              className="h-2 rounded-full"
              style={{ width: `${max ? Math.max(2, (Number(item.value || 0) / max) * 100) : 0}%`, background: color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
