/** Ansicht „Engstelle“: Kontinuität – bewegte Teilchen, Volumenstrom und Eimer. */
import { withAlpha, type Rect } from '../../../sim-core';
import { layout, num, paragraph, q, text, title, values, waterColor, forceColor, type Message, type Row, type Tv, type View } from './common';
import { dotAt, drawPipe, hash, pipeHalf, pipeX, positionAt, travelTable, type PipeGeo } from './draw';
import { arrow, axes, bars, curve, dot, niceCeil, ticks } from './graph';
import { area, areaRatioAt, continuity, fillTime, narrowDiameter, profile, regime, reynolds, volumeFlow } from './model';
import { foot, type ImageKey } from './tiles';

export const BUCKET = 10;

export interface PipeState {
  v1: number;
  /** Durchmesser des weiten Rohrs in m. */
  d: number;
  /** Fläche der Engstelle durch Fläche des Rohrs. */
  ratio: number;
  /** Ohne Formeln und Zahlen (Einstieg) oder genau. */
  simple: boolean;
  /** Vergangene Zeit beim Abspielen in s. */
  time: number;
  hidden: boolean;
}

export const PIPE_PHOTOS: ImageKey[] = ['schlauch', 'hahn', 'rohr', 'eimer'];

export function pipeValues(s: PipeState) {
  const v2 = continuity(s.v1, s.ratio);
  const q = volumeFlow(s.d, s.v1);
  return {
    v2,
    d2: narrowDiameter(s.d, s.ratio),
    a1: area(s.d),
    a2: area(s.d) * s.ratio,
    q,
    litres: q * 1000,
    time: fillTime(BUCKET, q),
  };
}

export function pipeMessage(t: Tv, s: PipeState): Message {
  if (s.hidden) return { text: t.tr('hiddenHint'), tone: 'info' };
  if (s.ratio >= 0.999) return { text: t.tr('pipeEven'), tone: 'info' };
  return { text: t.tr(s.simple ? 'pipeSimple' : 'pipeExact'), tone: 'ok' };
}

export function pipeRows(t: Tv, s: PipeState): Row[] {
  const w = pipeValues(s);
  const h = s.hidden;
  if (s.simple) {
    const factor = w.v2 / s.v1;
    return [
      { label: t.tr('rowSpeedSimple'), value: h ? '?' : t.tr('timesAsFast', { f: num(t, factor, 2) }), strong: true },
      { label: t.tr('rowFlowSimple'), value: h ? '?' : t.tr('sameEverywhere') },
      { label: t.tr('rowBucket', { l: BUCKET }), value: q(t, w.time, 's', h) },
    ];
  }
  return [
    { label: t.tr('rowA1'), value: q(t, w.a1 * 1e4, 'cm²') },
    { label: t.tr('rowA2'), value: q(t, w.a2 * 1e4, 'cm²') },
    { label: t.tr('rowV1'), value: q(t, s.v1, 'm/s') },
    { label: t.tr('rowV2'), value: q(t, w.v2, 'm/s', h), strong: true },
    { label: t.tr('rowQ'), value: q(t, w.litres, 'L/s', h), strong: true },
    { label: t.tr('rowBucket', { l: BUCKET }), value: q(t, w.time, 's', h) },
  ];
}

/** Ein Eimer, der sich beim Abspielen füllt. */
function bucket(v: View, r: Rect, fraction: number, label: string): void {
  const g = v.g;
  const top = r.y + 4;
  const h = r.h - 22;
  const w = Math.min(r.w, h * 0.9);
  const cx = r.x + r.w / 2;
  const x = (y: number) => (w / 2) * (1 - (0.18 * (y - top)) / h);
  g.save();
  const level = top + h * (1 - fraction);
  g.fillStyle = withAlpha(waterColor(v), 0.45);
  g.beginPath();
  g.moveTo(cx - x(level), level);
  g.lineTo(cx + x(level), level);
  g.lineTo(cx + x(top + h), top + h);
  g.lineTo(cx - x(top + h), top + h);
  g.closePath();
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx - x(top), top);
  g.lineTo(cx - x(top + h), top + h);
  g.lineTo(cx + x(top + h), top + h);
  g.lineTo(cx + x(top), top);
  g.stroke();
  g.restore();
  text(v, label, cx, r.y + r.h - 3, { size: 12, color: v.th.muted, align: 'center' });
}

function scene(v: View, r: Rect, s: PipeState): void {
  const w = pipeValues(s);
  const bw = v.compact ? 62 : 74;
  const geo: PipeGeo = { x0: r.x + 2, x1: r.x + r.w - bw - 8, cy: r.y + r.h / 2 - 2, R: Math.min(r.h * 0.27, 46), ratio: s.ratio };
  drawPipe(v, geo);
  const table = travelTable(s.ratio);
  const total = table[table.length - 1]!;
  const speed = 0.12 * Math.sqrt(s.v1);
  const water = waterColor(v);
  for (let i = 0; i < 90; i++) {
    let off = hash(i, 2) * 1.8 - 0.9;
    // Re an der Stelle u entscheidet, ob die Teilchen schwanken
    const u0 = positionAt(table, hash(i) * total);
    const re = reynolds(s.v1 / areaRatioAt(u0, s.ratio), s.d * Math.sqrt(areaRatioAt(u0, s.ratio)), 1e-6);
    const kind = regime(re);
    const tau = hash(i) * total + s.time * speed * profile(off, kind);
    const u = positionAt(table, tau);
    if (kind === 'turbulent') off = Math.max(-0.92, Math.min(0.92, off + 0.16 * Math.sin(u * 60 + i)));
    dotAt(v, pipeX(geo, u), geo.cy + off * pipeHalf(geo, u), 2.3, water);
  }
  // Geschwindigkeitspfeile unter dem Rohr, Länge ∝ Geschwindigkeit
  const ay = geo.cy + geo.R + 14;
  const max = (geo.x1 - geo.x0) * 0.27;
  const len = (x: number) => Math.max(6, (x / w.v2) * max);
  for (const [u, val, key] of [[0.17, s.v1, 'v1'], [0.5, w.v2, 'v2'], [0.83, s.v1, 'v1']] as const) {
    const cx = pipeX(geo, u);
    const l = len(val);
    arrow(v, cx - l / 2, ay, cx + l / 2, ay, forceColor(v), 3);
    const label = s.simple ? v.tr(val > s.v1 * 1.001 ? 'fast' : 'slow') : key === 'v1' ? 'v_1' : 'v_2';
    text(v, label, cx, ay + 18, { size: 13, weight: 700, color: forceColor(v), align: 'center' });
  }
  text(v, v.tr('flowArrow'), geo.x0, r.y + 12, { size: 12, color: v.th.muted });
  const frac = s.hidden || s.time === 0 ? 0 : (s.time % Math.max(w.time, 1)) / Math.max(w.time, 1);
  bucket(v, { x: geo.x1 + 8, y: r.y + 10, w: bw - 2, h: r.h - 16 }, s.time === 0 ? 0.6 : frac, `${BUCKET} L`);
}

function graph(v: View, r: Rect, s: PipeState): void {
  const w = pipeValues(s);
  if (s.simple) {
    const half = (r.h - 6) / 2;
    const speeds = [s.v1, w.v2, s.v1];
    const names = [v.tr('before3'), v.tr('inNarrow'), v.tr('behind')];
    bars(v, { x: r.x, y: r.y, w: r.w, h: half }, v.tr('barsSpeed'), names.map((label, i) => ({ label, value: s.hidden ? 0 : speeds[i]!, text: '', color: forceColor(v) })));
    bars(v, { x: r.x, y: r.y + half + 6, w: r.w, h: half }, v.tr('barsFlow'), names.map((label) => ({ label, value: s.hidden ? 0 : w.q, text: '', color: waterColor(v) })));
    return;
  }
  const yMax = niceCeil(s.hidden ? 1 : w.v2);
  const a = axes(v, r, { xMin: 0, xMax: 1, yMin: 0, yMax, xTicks: [], yTicks: ticks(yMax), xLabel: v.tr('axisAlong'), yLabel: v.tr('axisSpeed'), format: (x) => v.fmt.num(x) });
  if (s.hidden) return;
  const f = (u: number) => s.v1 / areaRatioAt(u, s.ratio);
  curve(v, a, f, 0, 1, waterColor(v));
  dot(v, a.X(0.15), a.Y(f(0.15)), waterColor(v));
  dot(v, a.X(0.5), a.Y(f(0.5)), waterColor(v));
}

export function drawPipeScene(v: View, r: Rect, s: PipeState): void {
  title(v, v.tr(s.simple ? 'pipeTitleSimple' : 'pipeTitle'), r.w);
  const l = layout(v, r, 0, { a: 0.24, b: 0.26, t: s.simple ? 0.13 : 0.22, wide: 0.58, body: 0.66 });
  scene(v, l.a, s);
  graph(v, l.b, s);
  const used = values(v, l.t, pipeRows(v, s));
  if (s.simple && !v.compact && l.t.h - used > 40) paragraph(v, v.tr('pipeThink'), l.t.x, l.t.y + used + 6, l.t.w, { size: 13, color: v.th.muted });
  foot(v, l.foot, pipeMessage(v, s), PIPE_PHOTOS);
}
