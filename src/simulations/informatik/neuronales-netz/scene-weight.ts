/** Ansicht „Ein Gewicht“: Fehler als Kurve über einem Gewicht, Gradient Descent Schritt für Schritt. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { SLICE_RANGE, sliceError, sliceSlope, valleys, withWeight, type Slice } from './model';
import { badColor, banner, drawNet, mainColor, okColor, panel, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface WeightState {
  slice: Slice;
  /** Alle Gewichte vom Start bis zum aktuellen Schritt. */
  path: readonly number[];
  rate: number;
  hidden: boolean;
}
/** Lage am Ende des Weges. */
export function placeOf(s: WeightState): 'low' | 'high' | 'jump' | 'way' {
  const w = s.path.at(-1)!;
  const v = valleys(s.slice);
  const deep = v.reduce((a, b) => (sliceError(s.slice, b) < sliceError(s.slice, a) ? b : a));
  const step = Math.abs(s.rate * sliceSlope(s.slice, w));
  if (step < 0.03 && v.some((q) => Math.abs(q - w) < 0.15)) return Math.abs(deep - w) < 0.15 ? 'low' : 'high';
  // Große Schritte mit mehrfach wechselnder Richtung: Es springt hin und her
  const d = s.path.slice(1).map((q, i) => q - s.path[i]!);
  const recent = d.slice(-5);
  const turns = recent.slice(1).filter((q, i) => q > 0 !== recent[i]! > 0).length;
  return turns >= 2 && recent.every((q) => Math.abs(q) > 0.1) ? 'jump' : 'way';
}
export function weightMessage(v: Tv, s: WeightState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const place = placeOf(s);
  if (place === 'low') return { text: v.tr('wLow'), tone: 'ok' };
  if (place === 'high') return { text: v.tr('wHigh'), tone: 'no' };
  if (place === 'jump') return { text: v.tr('wJump'), tone: 'no' };
  return { text: v.tr(sliceSlope(s.slice, s.path.at(-1)!) > 0 ? 'wDown' : 'wUp'), tone: 'info' };
}

export function drawWeight(v: View, r: Rect, s: WeightState): void {
  titleRow(v, v.tr('wTitle'), r.w, v.tr('wStep', { n: s.path.length - 1 }));
  const m = weightMessage(v, s);
  const net = withWeight(s.slice, s.hidden ? s.path[0]! : s.path.at(-1)!);
  if (!v.compact) {
    const bh = banner(v, 8, r.h - 58, r.w - 16, m, 50);
    const bottom = r.h - bh - 16;
    drawSlice(v, { x: 8, y: 34, w: 470, h: bottom - 34 }, s);
    const x = 494;
    const w = r.w - x - 8;
    drawSum(v, { x, y: 34, w, h: 170 }, s);
    paragraph(v, v.tr('wWhich'), x, 210, w, { size: 12, weight: 600, color: v.th.muted, maxLines: 2 });
    drawNet(v, { x, y: 242, w, h: 74 }, s.slice.net.sizes, net, { edge: s.slice.at });
    drawTile(v, { x, y: 322, w, h: bottom - 322 }, 'tal', v.tr('wTile'));
    return;
  }
  const bh = banner(v, 8, r.h - 74, r.w - 16, m, 66);
  const bottom = r.h - bh - 14;
  drawSlice(v, { x: 4, y: 30, w: r.w - 8, h: bottom - 30 - 238 }, s);
  drawSum(v, { x: 8, y: bottom - 230, w: r.w - 16, h: 144 }, s);
  const half = (r.w - 24) / 2;
  drawNet(v, { x: 8, y: bottom - 78, w: half, h: 76 }, s.slice.net.sizes, net, { edge: s.slice.at });
  drawTile(v, { x: 16 + half, y: bottom - 78, w: half, h: 78 }, 'tal');
}

const MAX_ERR = 0.4;
function drawSlice(v: View, r: Rect, s: WeightState): void {
  const g = v.g;
  const th = v.th;
  const p: Rect = { x: r.x + 32, y: r.y + 20, w: r.w - 40, h: r.h - 56 };
  const px = (w: number) => p.x + ((w + SLICE_RANGE) / (2 * SLICE_RANGE)) * p.w;
  const py = (e: number) => p.y + p.h - (e / MAX_ERR) * p.h;
  text(v, v.tr('errAxis'), r.x + 2, r.y + 12, { size: 12, weight: 600, color: th.muted });
  text(v, `${v.tr('wAxis')} →`, p.x + p.w, p.y + p.h + 31, { size: 12, weight: 600, align: 'right', color: th.muted });
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.13);
  g.lineWidth = 1;
  for (const e of [0, 0.1, 0.2, 0.3, 0.4]) {
    g.beginPath();
    g.moveTo(p.x, py(e));
    g.lineTo(p.x + p.w, py(e));
    g.stroke();
    text(v, v.fmt.num(e, 1), p.x - 5, py(e) + 0.5, { size: 11.5, align: 'right', base: 'middle', color: th.muted });
  }
  for (let w = -6; w <= 6; w += 2) text(v, v.fmt.num(w), px(w), p.y + p.h + 15, { size: 11.5, align: 'center', color: th.muted });
  g.strokeStyle = withAlpha(th.text, 0.55);
  g.strokeRect(p.x, p.y, p.w, p.h);
  g.beginPath();
  g.rect(p.x, p.y, p.w, p.h);
  g.clip();
  // Fläche unter der Kurve und Kurve; verdeckt nur in der Nähe der Stelle
  const w0 = s.path[0]!;
  const [lo, hi] = s.hidden ? [Math.max(-SLICE_RANGE, w0 - 0.6), Math.min(SLICE_RANGE, w0 + 0.6)] : [-SLICE_RANGE, SLICE_RANGE];
  const pts = Array.from({ length: 121 }, (_, i) => lo + ((hi - lo) * i) / 120).map((w) => [px(w), py(sliceError(s.slice, w))] as const);
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.strokeStyle = th.text;
  g.lineWidth = 2.6;
  g.stroke();
  g.lineTo(px(hi), p.y + p.h);
  g.lineTo(px(lo), p.y + p.h);
  g.closePath();
  g.fillStyle = withAlpha(okColor(v), th.dark ? 0.16 : 0.1);
  g.fill();
  const path = s.hidden ? s.path.slice(0, 1) : s.path;
  const now = path.at(-1)!;
  // Tangente
  const m = sliceSlope(s.slice, now);
  const e = sliceError(s.slice, now);
  g.strokeStyle = badColor(v);
  g.lineWidth = 2.2;
  g.setLineDash([7, 4]);
  g.beginPath();
  g.moveTo(px(now - 1), py(e - m));
  g.lineTo(px(now + 1), py(e + m));
  g.stroke();
  g.setLineDash([]);
  path.forEach((w, i) => {
    const last = i === path.length - 1;
    const x = px(w);
    const y = py(sliceError(s.slice, w));
    if (i) {
      const q = path[i - 1]!;
      g.strokeStyle = withAlpha(mainColor(v), 0.6);
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(px(q), py(sliceError(s.slice, q)));
      g.lineTo(x, y);
      g.stroke();
    }
    g.beginPath();
    g.arc(x, y - (last ? 9 : 0), last ? 9 : 4, 0, Math.PI * 2);
    g.fillStyle = last ? mainColor(v) : withAlpha(mainColor(v), 0.6);
    g.fill();
    g.strokeStyle = th.bg;
    g.lineWidth = 1.5;
    g.stroke();
  });
  g.restore();
}

/** Rechnung des nächsten Schritts. */
function drawSum(v: View, r: Rect, s: WeightState): void {
  panel(v, r);
  const f = v.fmt;
  const w = s.hidden ? s.path[0]! : s.path.at(-1)!;
  const slope = sliceSlope(s.slice, w);
  const x = r.x + 10;
  heading(v, v.tr('wCalc'), x, r.y + 16);
  const rows: [string, string, string?][] = [
    [v.tr('wWeight'), f.num(w, 2)],
    [v.tr('error'), f.num(sliceError(s.slice, w), 3)],
    [v.tr('slope'), f.num(slope, 3), badColor(v)],
    [v.tr('rate'), f.num(s.rate)],
  ];
  const lh = v.compact ? 18 : 20;
  rows.forEach(([a, b, col], i) => {
    text(v, a, x, r.y + 38 + i * lh, { size: 13, color: v.th.muted });
    text(v, b, x + 90, r.y + 38 + i * lh, { size: 13.5, weight: 700, color: col });
  });
  const y = r.y + 34 + rows.length * lh;
  const sl = Number(slope.toFixed(3)) < 0 ? `(${f.num(slope, 3)})` : f.num(slope, 3);
  const next = w - s.rate * slope;
  // Das Diagramm endet bei ±6: Größere Sprünge bleiben am Rand stehen, die Rechnung zeigt trotzdem den echten Wert
  const edge = Math.abs(next) > SLICE_RANGE && !s.hidden ? ` ${v.tr('wEdge', { n: f.num(Math.sign(next) * SLICE_RANGE) })}` : '';
  paragraph(v, `${v.tr('wNew')} ≈ ${f.num(w, 2)} − ${f.num(s.rate)} · ${sl} ≈ ${s.hidden ? '?' : f.num(next, 2)}${edge}`, x, y, r.w - 20, { size: 13, weight: 700, color: mainColor(v), maxLines: 3 });
}
