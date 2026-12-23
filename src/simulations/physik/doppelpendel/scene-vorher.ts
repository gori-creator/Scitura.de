/** Ansicht „Vorhersage“: Wie lange hält eine Vorhersage bei gegebener Messgenauigkeit oder Rechengenauigkeit? */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, badColor, box, chips, frame, fx, hotColor, mainColor, paragraph, table, text, wrap, type Message, type Tv, type View } from './common';
import { deltaText } from './scene-empfind';
import { predictTime, gainTime, T_END, type Point } from './model';
import { axes, legend, path, ticks, unknown } from './parts';
import { photos } from './tiles';

export const EXPONENTS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
/** Grenze der Zahlen mit doppelter Genauigkeit, als Winkel: etwa 10⁻¹⁵ Grad. */
export const DOUBLE_DELTA = 1e-14;

export interface VorherState {
  compare: 'start' | 'rechnung';
  /** Toleranz in Grad. */
  tol: number;
  /** Startunterschied in Grad der gewählten Kurve (0 = gleich). */
  delta: number;
  /** Zeit je 10⁻ᵏ° (k = 1 … 8), bis der Unterschied die Toleranz überschreitet; `null` = nie in 60 s. */
  horizons: readonly (number | null)[];
  /** Unterschied der gewählten Kurve über die Zeit. */
  diff: readonly Point[];
  /** Zeitpunkt der gewählten Kurve. */
  own: number | null;
  /** Gemessener λ (auf zwei Stellen) oder `null`. */
  lambda: number | null;
  hidden: boolean;
}

/** Mittlerer Zeitgewinn je Zehnfaches an Genauigkeit aus den gemessenen Zeiten. */
export function meanGain(horizons: readonly (number | null)[]): number | null {
  const found = horizons.map((h, i) => [i + 1, h] as const).filter((p): p is [number, number] => p[1] !== null);
  if (found.length < 3) return null;
  const first = found[0]!;
  const last = found[found.length - 1]!;
  return (last[1] - first[1]) / (last[0] - first[0]);
}

export function vorherMessage(t: Tv, s: VorherState): Message {
  const tol = fx(t, s.tol, 0);
  const own = s.own === null ? t.tr('vNever') : `${fx(t, s.own, 1)} s`;
  if (s.compare === 'rechnung') return { tone: s.own === null ? 'ok' : 'no', text: t.tr(s.own === null ? 'vCalcNever' : 'vCalc', { tol, t: own }) };
  if (s.delta === 0) return { tone: 'ok', text: t.tr('vSame') };
  if (s.hidden) return { tone: 'info', text: t.tr('vHidden', { d: deltaText(t, s.delta), tol }) };
  return { tone: s.own === null ? 'ok' : 'no', text: t.tr(s.own === null ? 'vNeverMsg' : 'vMsg', { d: deltaText(t, s.delta), tol, t: own }) };
}

export function vorherRows(t: Tv, s: VorherState): string[][] {
  const q = (x: string) => (s.hidden ? '?' : x);
  const gain = meanGain(s.horizons);
  const rows: string[][] = [
    [t.tr('vOwn'), q(s.own === null ? t.tr('vNever') : `${fx(t, s.own, 1)} s`)],
    [t.tr('vGain'), q(gain === null ? '–' : `${fx(t, gain, 1)} s`)],
    [t.tr('vGainTheory'), q(s.lambda === null ? '–' : `${fx(t, gainTime(s.lambda, 10), 1)} s`)],
    [t.tr('vDouble'), q(s.lambda === null ? '–' : `${fx(t, predictTime(s.lambda, DOUBLE_DELTA, s.tol), 0)} s`)],
  ];
  return rows;
}

export function drawVorher(v: View, r: Rect, s: VorherState): void {
  const a = frame(v, r, v.tr('tVorher'), vorherMessage(v, s));
  const list = [
    { id: 'vg-start', label: v.tr('vStart'), aria: v.tr('vStart'), active: s.compare === 'start' },
    { id: 'vg-rechnung', label: v.tr('vCalcChip'), aria: v.tr('vCalcChip'), active: s.compare === 'rechnung' },
  ];
  const chipH = chips(v, a.x, a.y, a.w, list, 2, v.compact ? 28 : 32);
  const top = a.y + chipH + 8;
  const rowsData = vorherRows(v, s);
  const rowH = v.compact ? 18 : 21;
  const tableH = rowH * (rowsData.length + 1) + 3;
  const noteText = v.tr('vWeather');
  const noteW = v.compact ? a.w : a.w * 0.44;
  const noteH = wrap(v, noteText, noteW - 16, 12).length * 16 + 10;
  const bottomH = v.compact ? tableH : Math.max(tableH, noteH);
  const chartH = Math.max(110, a.bottom - top - bottomH - (v.compact ? noteH + 12 : 8));
  const halfW = v.compact ? a.w : (a.w - 12) / 2;
  const curveH = v.compact ? Math.max(100, chartH * 0.5) : chartH;
  drawCurve(v, { x: a.x, y: top, w: halfW, h: curveH }, s);
  const barsR: Rect = v.compact ? { x: a.x, y: top + curveH + 4, w: a.w, h: Math.max(90, chartH - curveH - 4) } : { x: a.x + halfW + 12, y: top, w: halfW, h: chartH };
  drawBars(v, barsR, s);
  const ty = v.compact ? barsR.y + barsR.h + 6 : top + chartH + 6;
  const tw = v.compact ? a.w : a.w - noteW - 10;
  table(v, a.x, ty, tw, [v.tr('colQty'), v.tr('colValue')], rowsData, { widths: [1.9, 1], rowH });
  const nr: Rect = v.compact ? { x: a.x, y: ty + tableH + 6, w: a.w, h: noteH } : { x: a.x + tw + 10, y: ty, w: noteW, h: noteH };
  if (nr.y + nr.h <= a.bottom + 4) {
    box(v, nr, { stroke: withAlpha(altColor(v), 0.6) });
    paragraph(v, noteText, nr.x + 8, nr.y + 4, nr.w - 16, { size: 12 });
  }
  photos(v, a.x, a.photoY, a.w, a.photoBottom, ['ballon', 'station', 'himmel', 'regen', 'thermo', 'server', 'laptop', 'windrad']);
}

function drawCurve(v: View, r: Rect, s: VorherState): void {
  const legendH = 19;
  const tMax = 60;
  const lo = s.delta > 0 || s.compare === 'rechnung' ? Math.min(-9, Math.floor(Math.log10(s.delta || 1e-9)) - 1) : -9;
  const ys: number[] = [];
  for (let y = 3; y >= lo; y -= 3) ys.unshift(y);
  const sup = (n: number) => `${n < 0 ? '⁻' : ''}${String(Math.abs(n)).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!)}`;
  const ax = axes(v, { x: r.x, y: r.y, w: r.w, h: r.h - legendH }, [0, tMax], [lo, 3], {
    xTicks: ticks(0, tMax, 6),
    yTicks: ys,
    fy: (e) => (e >= -3 && e <= 3 ? `${v.fmt.num(10 ** e, Math.max(0, -e))}°` : `10${sup(e)}\u2009°`),
    head: v.tr('vCurveHead'),
    xName: 't / s',
  });
  const pts = s.diff.filter((_, i) => i % 3 === 0).map((p) => [p.t, p.d > 0 ? Math.max(lo, Math.log10(p.d)) : lo] as [number, number]);
  if (s.hidden) unknown(v, ax);
  else path(v, ax, pts, { color: s.compare === 'rechnung' ? hotColor(v) : mainColor(v), width: 1.8 });
  path(v, ax, [[0, Math.log10(s.tol)], [tMax, Math.log10(s.tol)]], { color: badColor(v), width: 1.4, dash: [5, 4] });
  if (!s.hidden && s.own !== null) path(v, ax, [[s.own, lo], [s.own, 3]], { color: withAlpha(v.th.text, 0.6), width: 1.2, dash: [3, 3] });
  legend(v, r.x + 6, r.y + r.h - legendH + 2, r.w - 12, [
    { label: v.tr('vDiffLabel'), color: mainColor(v) },
    { label: v.tr('vTolLabel', { tol: fx(v, s.tol, 0) }), color: badColor(v), dash: [5, 4] },
  ]);
}

/** Balken: Vorhersagezeit für Messfehler 10⁻¹ … 10⁻⁸ Grad, dazu die Faustformel als Punkte. */
function drawBars(v: View, r: Rect, s: VorherState): void {
  const values = s.horizons.map((h) => h ?? T_END);
  const top = Math.max(10, Math.ceil(Math.max(...values) / 10) * 10);
  const legendH = 19;
  const ax = axes(v, { x: r.x, y: r.y, w: r.w, h: r.h - legendH }, [0.4, 8.6], [0, top], {
    xTicks: [1, 2, 3, 4, 5, 6, 7, 8],
    yTicks: ticks(0, top, 4),
    fx: (k) => `−${k}`,
    head: v.tr('vBarHead'),
    xName: 'lg δ',
  });
  const g = v.g;
  const w = ((ax.x(2) - ax.x(1)) * 0.62) | 0;
  EXPONENTS.forEach((k, i) => {
    const value = s.hidden ? 0 : values[i]!;
    const x = ax.x(k) - w / 2;
    const y = ax.y(value);
    const active = s.compare === 'start' && Math.abs(s.delta - 10 ** -k) < 10 ** -k * 0.01;
    g.save();
    g.fillStyle = withAlpha(active ? hotColor(v) : mainColor(v), active ? 0.95 : 0.55);
    g.fillRect(x, y, w, ax.y(0) - y);
    g.restore();
    if (s.hidden) text(v, '?', ax.x(k), ax.y(0) - 6, { size: 13, align: 'center', weight: 700 });
    else if (s.horizons[i] === null) text(v, '>', ax.x(k), y - 3, { size: 12, align: 'center', weight: 700 });
    v.hit(`dk-${k}`, { x: ax.x(k) - w / 2, y: ax.area.y, w, h: ax.area.h }, v.tr('eChip', { k }));
  });
  if (!s.hidden && s.lambda !== null) {
    const pts = EXPONENTS.map((k) => [k, predictTime(s.lambda!, 10 ** -k, s.tol)] as [number, number]);
    path(v, ax, pts, { color: altColor(v), dots: 3.5 });
  }
  legend(v, r.x + 6, r.y + r.h - legendH + 2, r.w - 12, [
    { label: v.tr('vMeasured'), color: withAlpha(mainColor(v), 0.6) },
    { label: v.tr('vRule'), color: altColor(v) },
  ]);
}
