/** Ansicht „Reihen- und Parallelschaltung“: maßstäbliches Zeigerdiagramm und Resonanzkurve. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chips, cColor, iColor, layout, legend, lColor, num, q, rColor, scaled, title, values, type Message, type Row, type Tv, type View } from './common';
import { arrow, axes, curve, dot, placeLabel, segment, symbol, wire } from './graph';
import { currentAt, curveRange, deg, parallel, resonanceFrequency, series } from './model';
import { upward } from './scale';
import { foot, type ImageKey } from './tiles';

export interface RlcState {
  kind: 'serie' | 'parallel';
  u: number;
  f: number;
  r: number;
  l: number;
  c: number;
  /** Drehung des Zeigerbildes in rad. */
  rot: number;
  hidden: boolean;
}

export const RLC_PHOTOS: ImageKey[] = ['radio', 'weiche', 'kondensator', 'spule'];
export const rlcResonance = (s: RlcState): number => resonanceFrequency(s.l, s.c);
export const atResonance = (s: RlcState): boolean => Math.abs(s.f - rlcResonance(s)) / rlcResonance(s) < 0.015;

export function rlcRows(t: Tv, s: RlcState): Row[] {
  const h = s.hidden;
  const f0 = rlcResonance(s);
  if (s.kind === 'serie') {
    const w = series(s.u, s.f, s.r, s.l, s.c);
    return [
      { label: t.tr('zRow'), value: scaled(t, w.z, 'Ω', h), strong: true },
      { label: t.tr('currentIU'), value: scaled(t, w.current, 'A', h) },
      { label: t.tr('phase'), value: `${h ? '?' : num(t, deg(w.phi))}°` },
      { label: 'U_R', value: q(t, w.ur, 'V', h) },
      { label: 'U_L', value: q(t, w.ul, 'V', h) },
      { label: 'U_C', value: q(t, w.uc, 'V', h) },
      { label: t.tr('sumWrong'), value: q(t, w.ur + w.ul + w.uc, 'V', h) },
      { label: t.tr('resF'), value: q(t, f0, 'Hz', h) },
    ];
  }
  const w = parallel(s.u, s.f, s.r, s.l, s.c);
  return [
    { label: t.tr('zRow'), value: scaled(t, w.z, 'Ω', h), strong: true },
    { label: t.tr('currentTotal'), value: scaled(t, w.current, 'A', h) },
    { label: t.tr('phase'), value: `${h ? '?' : num(t, deg(w.phi))}°` },
    { label: 'I_R', value: scaled(t, w.ir, 'A', h) },
    { label: 'I_L', value: scaled(t, w.il, 'A', h) },
    { label: 'I_C', value: scaled(t, w.ic, 'A', h) },
    { label: t.tr('sumWrongI'), value: scaled(t, w.ir + w.il + w.ic, 'A', h) },
    { label: t.tr('resF'), value: q(t, f0, 'Hz', h) },
  ];
}

export function rlcMessage(t: Tv, s: RlcState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  const f0 = num(t, rlcResonance(s));
  if (atResonance(s)) return { text: t.tr(s.kind === 'serie' ? 'resSeries' : 'resParallel', { f0 }), tone: 'ok' };
  if (s.kind === 'serie') {
    const w = series(s.u, s.f, s.r, s.l, s.c);
    if (Math.max(w.ul, w.uc) > s.u * 1.001)
      return { text: t.tr('overVoltage', { u: num(t, Math.max(w.ul, w.uc)), total: num(t, s.u) }), tone: 'no' };
    return { text: t.tr(w.xl > w.xc ? 'seriesInd' : 'seriesCap'), tone: 'info' };
  }
  const w = parallel(s.u, s.f, s.r, s.l, s.c);
  return { text: t.tr(w.il > w.ic ? 'parInd' : 'parCap'), tone: 'info' };
}

function circuit(v: View, r: Rect, s: RlcState): void {
  const cy = r.y + r.h / 2;
  const x0 = r.x + 18;
  const x1 = r.x + r.w - 18;
  const half = Math.min(36, r.h / 2 - 10);
  if (s.kind === 'serie') {
    wire(v, [[x0, cy + half], [x0, cy - half], [x1, cy - half], [x1, cy + half], [x0, cy + half]]);
    symbol(v, 'Q', x0, cy);
    const step = (x1 - x0) / 4;
    (['R', 'L', 'C'] as const).forEach((k, i) => {
      symbol(v, k, x0 + step * (i + 1), cy - half);
      v.g.save();
      v.g.fillStyle = [rColor(v), lColor(v), cColor(v)][i]!;
      v.g.fillRect(x0 + step * (i + 1) - 18, cy - half + 15, 36, 4);
      v.g.restore();
      label(v, k, x0 + step * (i + 1), cy - half + 32);
    });
  } else {
    wire(v, [[x0, cy], [x0, cy - half], [x1, cy - half]]);
    wire(v, [[x0, cy], [x0, cy + half], [x1, cy + half]]);
    symbol(v, 'Q', x0, cy);
    const step = (x1 - x0) / 3.3;
    (['R', 'L', 'C'] as const).forEach((k, i) => {
      const x = x0 + step * (i + 1);
      wire(v, [[x, cy - half], [x, cy + half]]);
      symbol(v, k, x, cy, true);
      label(v, k, x + 22, cy + 5);
    });
  }
}

function label(v: View, s: string, x: number, y: number): void {
  const g = v.g;
  g.save();
  g.font = `700 13px ${v.th.font}`;
  g.fillStyle = v.th.text;
  g.textAlign = 'center';
  g.fillText(s, x, y);
  g.restore();
}

interface Phasor {
  label: string;
  /** Länge in Volt bzw. Ampere. */
  size: number;
  angle: number;
  color: string;
  width: number;
  dash?: number[];
}

/** Zeiger des Zeigerbildes (Winkel gegen die waagerechte Achse, mathematisch positiv). */
export function phasors(s: RlcState): Phasor[] {
  const out: Phasor[] = [];
  const a = s.rot;
  if (s.kind === 'serie') {
    const w = series(s.u, s.f, s.r, s.l, s.c);
    out.push({ label: 'U_R', size: w.ur, angle: a, color: 'r', width: 3 });
    out.push({ label: 'U_L', size: w.ul, angle: a + Math.PI / 2, color: 'l', width: 3 });
    out.push({ label: 'U_C', size: w.uc, angle: a - Math.PI / 2, color: 'c', width: 3 });
    out.push({ label: 'U', size: s.u, angle: a + w.phi, color: 'u', width: 4.5 });
  } else {
    const w = parallel(s.u, s.f, s.r, s.l, s.c);
    out.push({ label: 'I_R', size: w.ir, angle: a, color: 'r', width: 3 });
    out.push({ label: 'I_L', size: w.il, angle: a - Math.PI / 2, color: 'l', width: 3 });
    out.push({ label: 'I_C', size: w.ic, angle: a + Math.PI / 2, color: 'c', width: 3 });
    // Gesamtstrom eilt der Spannung (Bezug, Winkel a) um φ nach
    out.push({ label: 'I', size: w.current, angle: a - w.phi, color: 'i', width: 4.5 });
  }
  return out;
}

const COLOR_INDEX: Record<string, number> = { u: 0, i: 1, p: 2, r: 3, l: 4, c: 5 };

function diagram(v: View, r: Rect, s: RlcState): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const R = Math.max(20, Math.min(r.w, r.h) / 2 - 20);
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.18);
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.moveTo(cx - R - 8, cy);
  g.lineTo(cx + R + 8, cy);
  g.moveTo(cx, cy - R - 8);
  g.lineTo(cx, cy + R + 8);
  g.stroke();
  g.restore();
  if (s.hidden) {
    label(v, '?', cx + R / 3, cy - R / 3);
    return;
  }
  const list = phasors(s);
  const max = Math.max(...list.map((p) => p.size));
  const at = (p: Phasor): [number, number] => [cx + (Math.cos(p.angle) * p.size * R) / max, cy - (Math.sin(p.angle) * p.size * R) / max];
  const used: Rect[] = [];
  for (const p of list) {
    const [x, y] = at(p);
    arrow(v, cx, cy, x, y, v.th.series[COLOR_INDEX[p.color]!]!, p.width);
    // Pfeile als belegte Flächen merken, damit keine Beschriftung darauf landet
    for (let k = 0; k <= 12; k++) used.push({ x: cx + ((x - cx) * k) / 12 - 3, y: cy + ((y - cy) * k) / 12 - 3, w: 6, h: 6 });
  }
  // Ergänzungslinien: U entsteht aus U_R und (U_L − U_C)
  const total = list[3]!;
  const [tx, ty] = at(total);
  const [ax, ay] = at(list[0]!);
  segment(v, ax, ay, tx, ty, withAlpha(v.th.text, 0.45), 1.3, [4, 3]);
  segment(v, tx, ty, cx + tx - ax, cy + ty - ay, withAlpha(v.th.text, 0.45), 1.3, [4, 3]);
  // Gesamtzeiger zuerst beschriften, dann die Teile
  for (const p of [total, ...list.slice(0, 3)]) {
    if (p.size * R < max * 1e-3) continue;
    const [x, y] = at(p);
    placeLabel(v, p.label, x, y, x - cx, y - cy, v.th.text, used, r);
  }
  dot(v, cx, cy, v.th.text, 3);
}

function resonanceCurve(v: View, r: Rect, s: RlcState): void {
  const f0 = rlcResonance(s);
  const fMax = curveRange(f0, s.f);
  const at = (f: number) => currentAt(s.kind, s.u, Math.max(0.5, f), s.r, s.l, s.c);
  const peak = s.kind === 'serie' ? s.u / s.r : Math.min(at(fMax * 0.03), (s.u / s.r) * 8);
  const top = upward(Math.max(peak, at(s.f)), 2);
  const fmt = (x: number) => v.fmt.num(x, 3);
  const lg = legend(v, r.x, r.y, r.w, [
    { label: v.tr('curveI'), color: iColor(v) },
    { label: `f₀ = ${s.hidden ? '?' : num(v, f0)} Hz`, color: v.th.text, dash: true },
  ]);
  const ax = axes(v, { x: r.x, y: r.y + lg, w: r.w, h: r.h - lg }, {
    xMax: fMax,
    yMin: 0,
    yMax: top[2]!,
    xTicks: [0, fMax / 4, fMax / 2, (3 * fMax) / 4, fMax],
    yTicks: top,
    xLabel: v.tr('axisF'),
    yLabel: 'I in A',
    format: s.hidden ? (x) => (x === 0 || x >= 10 ? fmt(x) : '?') : fmt,
  });
  if (s.hidden) return;
  segment(v, ax.X(f0), ax.plot.y, ax.X(f0), ax.plot.y + ax.plot.h, withAlpha(v.th.text, 0.7), 1.4, [5, 4]);
  curve(v, ax, at, 0.5, fMax, iColor(v), 2.5, [], 600);
  dot(v, ax.X(s.f), ax.Y(Math.min(at(s.f), top[2]!)), iColor(v), 5.5);
}

export function drawRlc(v: View, r: Rect, s: RlcState): void {
  title(v, v.tr(s.kind === 'serie' ? 'rlcTitle' : 'rlcTitleP'), r.w);
  chips(v, r.x + 8, 30, r.w - 16, [
    { id: 'sw-serie', label: v.tr('serie'), active: s.kind === 'serie' },
    { id: 'sw-parallel', label: v.tr('parallel'), active: s.kind === 'parallel' },
  ]);
  const l = layout(v, r, 34, { a: 0.12, b: 0.42, t: 0.18, wide: 0.34 });
  circuit(v, l.a, s);
  // Zeigerbild oben, Resonanzkurve darunter; am Handy etwas mehr für die Zeiger
  const split = Math.round(l.b.h * (v.compact ? 0.6 : 0.55));
  diagram(v, { x: l.b.x, y: l.b.y, w: l.b.w, h: split }, s);
  resonanceCurve(v, { x: l.b.x, y: l.b.y + split + 2, w: l.b.w, h: l.b.h - split - 2 }, s);
  const tone: Record<string, string> = { U_R: rColor(v), U_L: lColor(v), U_C: cColor(v), I_R: rColor(v), I_L: lColor(v), I_C: cColor(v) };
  const rows = rlcRows(v, s).map((row) => ({ ...row, color: tone[row.label] }));
  // Am Handy zwei Spalten, damit alle acht Zeilen Platz haben
  if (v.compact) {
    const cw = (l.t.w - 6) / 2;
    const order = [rows.slice(0, 3).concat(rows.slice(7)), rows.slice(3, 7)];
    order.forEach((col, i) => values(v, { x: l.t.x + i * (cw + 6), y: l.t.y, w: cw, h: l.t.h }, col.map((row) => ({ ...row, label: row.label === v.tr('zRow') ? 'Z' : row.label === v.tr('resF') ? 'f₀' : row.label === v.tr('currentIU') || row.label === v.tr('currentTotal') ? 'I' : row.label === v.tr('phase') ? 'φ' : row.label === v.tr('sumWrong') || row.label === v.tr('sumWrongI') ? v.tr('sumShort') : row.label }))));
  } else values(v, l.t, rows);
  foot(v, l.foot, rlcMessage(v, s), RLC_PHOTOS);
}
