/**
 * Ansicht „Geschwindigkeitsgesetz“ (eA): Anfangsgeschwindigkeitsmethode mit
 * drei bzw. vier Versuchen, aufdeckbare Ordnungen und k; daneben die
 * Auftragung c, ln c oder 1/c gegen t mit Ausgleichsgerade, Bestimmtheitsmaß
 * und Halbwertszeiten.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, card, cardTitle, clipTo, dot, equationText, label, loc, measure, paragraph, pill, polyline, table, ticks, type View } from './common';
import {
  halfLifeMarks,
  initialRuns,
  kFromRun,
  kFromSlope,
  kUnit,
  lawHalfLife,
  linearFit,
  ordersFromRuns,
  PLOT_ORDER,
  PLOTS,
  plotPoints,
  reactantIndices,
  totalOrder,
  type LawReaction,
  type LawSample,
  type PlotKind,
} from './model';
import { speciesColor } from './scene-rate';

export interface LawView {
  rx: LawReaction;
  c0: number;
  /** k bei der gewählten Temperatur */
  k: number;
  dT: number;
  curve: LawSample[];
  window: number;
  plot: PlotKind;
  show: boolean;
  halfLife: boolean;
  numbers: boolean;
  simple: boolean;
}

/** Zahl in wissenschaftlicher Schreibweise mit Komma: 2,64 · 10⁻³ */
export function sci(v: View, x: number, digits = 3): string {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= -2 && e <= 3) return v.fmt.num(x, Math.max(0, digits - 1 - e));
  const m = x / Math.pow(10, e);
  const sup = String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
  return `${v.fmt.num(m, digits - 1)} · 10${sup}`;
}

export function drawLaw(v: View, r: Rect, s: LawView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.47);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.min(400, Math.max(300, Math.min(Math.round(r.h * 0.56), r.h - 3 * pad - (s.show ? 236 : 258)))) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawInitial(v, left, s));
  clipTo(v, right, () => drawLinear(v, right, s));
}

function drawInitial(v: View, r: Rect, s: LawView): void {
  card(v, r, v.th.series[4]);
  let y = cardTitle(v, r, v.tr('initTitle'), v.th.series[4]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  label(v, loc(v, s.rx.name), x0, y + 6, { size: 13, weight: 650 });
  y += 18;
  const eq = equationText(s.rx.equation);
  let sz = 13;
  while (sz > 10 && measure(v, eq, sz, 600) > w) sz -= 0.5;
  label(v, eq, x0, y + 8, { size: sz, weight: 600 });
  y += 20;
  // knappe Karte (Handy): ohne die Bedingungszeile und mit engeren Tabellenzeilen
  const tight = r.h < 340;
  if (!tight) y += paragraph(v, `${loc(v, s.rx.note)} · T = ${v.fmt.num(s.rx.T0 + s.dT, 0)} °C`, x0, y, w, { size: 11.5, color: v.th.muted, maxLines: 2, whole: true }) + 6;
  const idx = reactantIndices(s.rx);
  const names = idx.map((i) => equationText(s.rx.species[i]!.f));
  const runs = initialRuns(s.rx, s.c0, s.k);
  const head = ['Nr.', ...names.map((n) => `c(${n})`), 'v₀'];
  const rows = runs.map((run, k) => [String(k + 1), ...run.c.map((c) => v.fmt.num(c, 3)), sci(v, run.v)]);
  let cols = idx.length === 1 ? [0, 0.14, 0.52] : [0, 0.08, 0.42, 0.68];
  // Passen die Spaltenköpfe nicht in die festen Anteile, Spalten nach dem Platzbedarf aufteilen
  const need = head.map((h, i) => Math.max(measure(v, h, 11, 650), ...rows.map((r) => measure(v, r[i]!, 12))) + 12);
  const fits = head.every((_, i) => ((cols[i + 1] ?? 1) - cols[i]!) * w >= need[i]!);
  if (!fits) {
    const total = need.reduce((a, b) => a + b, 0);
    const extra = Math.max(0, w - total) / need.length;
    cols = need.map((_, i) => need.slice(0, i).reduce((a, b) => a + b + extra, 0) / w);
  }
  y += table(v, x0, y, w, cols, head, rows, { size: 12, rowH: tight ? 18 : 21, align: idx.length === 1 ? ['left', 'right', 'right'] : ['left', 'right', 'right', 'right'] }) + 4;
  label(v, v.tr('unitsLine'), x0, y + 6, { size: 11.5, color: v.th.muted });
  y += 20;
  // Vergleiche: Welcher Faktor ändert sich?
  const orders = ordersFromRuns(runs);
  const pairs = idx.length === 1 ? [[0, 1, 0]] : [[0, 1, 0], [0, 2, 1]];
  for (const [a, b, j] of pairs) {
    const fc = runs[b!]!.c[j!]! / runs[a!]!.c[j!]!;
    const fv = runs[b!]!.v / runs[a!]!.v;
    const text = v.tr('cmpLine', { a: a! + 1, b: b! + 1, f: names[j!]!, fc: v.fmt.num(fc, 0), fv: v.fmt.num(fv, 2) });
    const ord = s.show ? `  →  ${v.tr('orderIs', { n: v.fmt.num(Math.round(orders[j!]!), 0) })}` : '';
    y += paragraph(v, text + ord, x0, y, w, { size: tight ? 11 : 12.5, weight: s.show ? 600 : 500, color: s.show ? v.th.series[4] : v.th.text, maxLines: 2 }) + (tight ? 1 : 4);
  }
  y += 6;
  // Geschwindigkeitsgesetz
  const ordText = (j: number) => (s.show ? v.fmt.num(Math.round(orders[j]!), 0) : '?');
  const sup = (t: string) => (t === '?' ? '^?' : t === '1' ? '' : `^${t}`);
  const law = `v = k · ${names.map((n, j) => `c(${n})${sup(ordText(j))}`).join(' · ')}`;
  label(v, law.replace(/\^(\d|\?)/g, (_m, d: string) => (d === '?' ? 'ˀ' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!)), x0, y + 9, { size: 15, weight: 700 });
  y += 26;
  if (s.show) {
    const n = totalOrder(s.rx);
    const kCalc = kFromRun(runs[0]!, orders);
    y += paragraph(v, v.tr('totalOrder', { n: v.fmt.num(n, 0) }), x0, y, w, { size: tight ? 11 : 12.5 }) + 2;
    if (s.numbers) y += paragraph(v, `k = v₀ / (${names.map((nm, j) => (Math.round(orders[j]!) === 0 ? '' : `c(${nm})${Math.round(orders[j]!) > 1 ? '²' : ''}`)).filter(Boolean).join(' · ') || '1'}) = ${sci(v, kCalc)} ${kUnit(n, v.lang)}`, x0, y, w, { size: tight ? 11 : 12.5, weight: 600, maxLines: 2 }) + 2;
  } else {
    y += paragraph(v, v.tr('showHint'), x0, y, w, { size: 12, color: v.th.muted, maxLines: 2, whole: true }) + 2;
  }
  // Temperatur
  if (s.numbers && s.dT !== 0 && y < r.y + r.h - 40) {
    const f = s.k / s.rx.k;
    y += 6;
    paragraph(v, v.tr('kTemp', { k: sci(v, s.k), u: kUnit(totalOrder(s.rx), v.lang), f: v.fmt.num(f, 2), dT: (s.dT >= 0 ? '+' : '−') + v.fmt.num(Math.abs(s.dT), 0) }), x0, y, w, { size: 12, color: v.th.muted, maxLines: Math.min(3, Math.floor((r.y + r.h - y - 6) / 16.6)), whole: true });
  }
}

function drawLinear(v: View, r: Rect, s: LawView): void {
  const g = v.g;
  card(v, r, v.th.series[2]);
  let y = cardTitle(v, r, v.tr('linTitle'), v.th.series[2]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  // Umschalter
  const labels: Record<PlotKind, string> = { c: 'c – t', ln: 'ln c – t', inv: '1/c – t' };
  const pw = Math.min(96, (w - 16) / 3);
  PLOTS.forEach((k, i) => pill(v, `plot-${k}`, { x: x0 + i * (pw + 8), y, w: pw, h: 26 }, labels[k], { active: s.plot === k, color: v.th.series[2] }));
  y += 36;
  const tMax = s.window;
  const pts = plotPoints(s.curve, s.plot, 9, tMax);
  const fit = linearFit(pts);
  const ys = pts.map((p) => p[1]);
  let y0 = Math.min(...ys);
  let y1 = Math.max(...ys);
  if (s.plot === 'c' || s.plot === 'inv') y0 = 0;
  const span = Math.max(1e-9, y1 - y0);
  y1 += span * 0.12;
  if (s.plot === 'ln') y0 -= span * 0.12;
  // Diagramm höchstens so hoch, dass R² und die Aussage darunter noch ganz sichtbar bleiben
  const plotH = Math.max(Math.min(110, r.y + r.h - y - 76), Math.min(r.h * 0.5, r.y + r.h - y - 110));
  const ax = axes(v, { x: x0 - 6, y, w: w + 6, h: plotH }, {
    x1: tMax,
    y0,
    y1,
    xTicks: ticks(tMax, 5),
    yTicks: ticks(y1, 4, y0),
    xLabel: 't in min',
    yLabel: s.plot === 'c' ? 'c in mol/L' : s.plot === 'ln' ? 'ln(c in mol/L)' : '1/c in L/mol',
    yFmt: (val) => v.fmt.num(val, Math.abs(y1 - y0) < 1 ? 2 : Math.abs(y1 - y0) < 10 ? 1 : 0),
    padLeft: 52,
  });
  if (!s.simple) polyline(v, ax, [[0, fit.a], [tMax, fit.a + fit.b * tMax]], withAlpha(v.th.text, 0.5), { width: 1.6, dash: [6, 4] });
  for (const [t, val] of pts) dot(v, ax.X(t), ax.Y(val), speciesColor(v, 0), 4);
  // Halbwertszeiten auf der c-Achse
  if (s.halfLife && s.plot === 'c') {
    const marks = halfLifeMarks(s.curve, 3);
    g.save();
    g.strokeStyle = withAlpha(v.th.series[4]!, 0.8);
    g.setLineDash([3, 3]);
    marks.forEach((tm, i) => {
      if (tm > tMax) return;
      g.beginPath();
      g.moveTo(ax.X(tm), ax.top);
      g.lineTo(ax.X(tm), ax.bottom);
      g.stroke();
      label(v, `t½${i > 0 ? ` (${i + 1}.)` : ''}`, ax.X(tm) + 3, ax.top + 8 + i * 14, { size: 11, color: v.th.series[4], halo: true });
    });
    g.restore();
  }
  y += plotH + 10;
  const linear = fit.r2 > 0.999;
  const orderHere = PLOT_ORDER[s.plot];
  label(v, `R² = ${v.fmt.num(fit.r2, 4)}`, x0, y + 6, { size: 13, weight: 700, color: linear ? v.th.series[2] : v.th.text });
  y += 20;
  y += paragraph(v, linear ? v.tr('linYes', { n: orderHere }) : v.tr('linNo', { n: orderHere }), x0, y, w, { size: 12.5, weight: linear ? 650 : 500, color: linear ? v.th.series[2] : v.th.muted, maxLines: Math.min(2, Math.floor((r.y + r.h - y - 6) / 17.25)), whole: true }) + 4;
  if (linear && s.numbers && !s.simple) {
    const kk = kFromSlope(s.plot, fit.b);
    y += paragraph(v, v.tr('slopeK', { m: sci(v, fit.b), k: sci(v, kk), u: kUnit(orderHere, v.lang) }), x0, y, w, { size: 12.5, maxLines: Math.min(2, Math.floor((r.y + r.h - y - 6) / 17.25)), whole: true }) + 4;
  }
  if (s.halfLife && s.numbers && y < r.y + r.h - 20) {
    const n = totalOrder(s.rx);
    const th = lawHalfLife(s.rx, s.c0, s.k);
    paragraph(v, v.tr(`hl${n}`, { t: v.fmt.num(th, 1) }), x0, y, w, { size: 12, color: v.th.muted, maxLines: Math.min(3, Math.floor((r.y + r.h - y - 6) / 16.6)), whole: true });
  }
}
