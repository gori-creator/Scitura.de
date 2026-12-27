/**
 * Ansicht „Addierwerk“: Kette aus Addierern, der Übertrag läuft Zeitschritt
 * für Zeitschritt von rechts nach links, darunter die schriftliche Addition.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { formatBits, strokeSignal } from '../../../sim-core/info';
import { bitBox, card, carrySym, heading, paragraph, sub, sumSym, text, type View } from './common';
import { bitAt, carryName, depthOf, signalAt, snapshot, writtenColumns, type Operands, type Snapshot, type Timeline } from './model';
import { drawWritten } from './scene-parts';
import { captionHeight, drawTile } from './tiles';

export interface AdderState {
  tl: Timeline;
  op: Operands;
  t: number;
}

/** Zahl der Summe als Bitfolge mit führenden Nullen. */
/** Bitfolge mit festem Leerzeichen, damit sie nicht umbricht. */
export const bits = (value: number, width: number): string => formatBits(value, width).replace(/ /g, '\u00a0');

/** Höhe einer Kettenreihe aus der Höhe der Bitfelder. */
const rowHeight = (cell: number) => 16 + 3 * (cell + 5) + cell * 1.25 + 8;

/**
 * Eine Reihe der Kette: Stellen `lo` bis `lo + count − 1`, niedrigste rechts.
 * `side` ist der Platz für die Überträge am Rand.
 */
function drawRow(v: View, r: Rect, s: AdderState, snap: Snapshot, lo: number, count: number, side: number): void {
  const g = v.g;
  const th = v.th;
  const { spec } = s.tl.net;
  const n = spec.n;
  const cw = (r.w - 2 * side) / count;
  const cell = Math.max(24, Math.min(40, (r.h - 24 - cw * 0.0) / 4.6, cw * 0.56));
  const boxH = cell * 1.25;
  const top = r.y + 16;
  const yA = top;
  const yB = top + cell + 5;
  const yBox = yB + cell + 5;
  const yS = yBox + boxH + 5;
  const boxW = Math.min(cw * 0.62, 76);
  const cx = (i: number) => r.x + side + cw * (count - 1 - (i - lo)) + cw / 2;
  const wireY = yBox + boxH / 2;
  const carryVal = (i: number) => (v.hidden && i > 0 ? null : snap.carries[i]!);
  const justChanged = (i: number) => !v.hidden && snap.t > 0 && signalAt(s.tl, carryName(i), snap.t) !== signalAt(s.tl, carryName(i), snap.t - 1);

  // Überträge als Leitungen zwischen den Kästen
  const carryWire = (i: number, x0: number, x1: number) => {
    const value = carryVal(i);
    if (justChanged(i)) {
      g.save();
      g.strokeStyle = withAlpha(th.series[4]!, 0.55);
      g.lineWidth = 11;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x0, wireY);
      g.lineTo(x1, wireY);
      g.stroke();
      g.restore();
    }
    strokeSignal(g, th, [{ x: x0, y: wireY }, { x: x1, y: wireY }], value, 16);
    g.save();
    g.beginPath();
    g.moveTo(x1 + 1, wireY);
    g.lineTo(x1 + 8, wireY - 5);
    g.lineTo(x1 + 8, wireY + 5);
    g.closePath();
    g.fillStyle = value === 1 ? th.series[3]! : th.muted;
    g.fill();
    g.restore();
  };

  for (let i = lo; i < lo + count; i++) {
    const x = cx(i);
    const half = i === 0 && spec.first === 'halb';
    const settled = snap.settled[i]!;
    text(v, v.tr(cw < 62 ? 'posShort' : 'pos', { i }), x, r.y + 11, { size: 11, align: 'center', color: th.muted });
    const a = bitAt(s.op.x, i);
    const b = bitAt(s.op.y, i);
    bitBox(v, { x: x - cell / 2, y: yA, w: cell, h: cell }, a, { color: th.series[0] });
    bitBox(v, { x: x - cell / 2, y: yB, w: cell, h: cell }, b, { color: th.series[2] });
    const hw = Math.min(cw, 46) / 2;
    v.hit(`xa${i}`, { x: x - hw, y: yB - 2 - 46, w: 2 * hw, h: 46 }, v.tr('kBit', { n: `A${sub(i)}`, v: a }));
    v.hit(`yb${i}`, { x: x - hw, y: yB - 2, w: 2 * hw, h: 46 }, v.tr('kBit', { n: `B${sub(i)}`, v: b }));
    // Addierer
    roundRect(g, x - boxW / 2, yBox, boxW, boxH, 8);
    g.save();
    g.fillStyle = th.bg;
    g.fill();
    g.fillStyle = withAlpha(th.series[half ? 3 : 0]!, th.dark ? 0.26 : 0.12);
    g.fill();
    g.strokeStyle = !v.hidden && settled ? th.series[2]! : th.text;
    g.lineWidth = !v.hidden && settled ? 2.6 : 1.6;
    g.setLineDash(!v.hidden && !settled ? [5, 3] : []);
    g.stroke();
    g.restore();
    text(v, v.tr(half ? 'haShort' : 'faShort'), x, yBox + boxH * 0.36 + 1, { size: Math.min(15, boxH * 0.34), weight: 700, align: 'center', base: 'middle' });
    const mark = v.hidden ? '?' : settled ? '✓' : '…';
    text(v, mark, x, yBox + boxH * 0.74, { size: Math.min(15, boxH * 0.34), weight: 700, align: 'center', base: 'middle', color: settled && !v.hidden ? th.series[2]! : th.muted });
    const sumValue = v.hidden ? null : bitAt(snap.sum, i);
    bitBox(v, { x: x - cell / 2, y: yS, w: cell, h: cell }, sumValue, { dashed: !v.hidden && !settled });
    text(v, `${sumSym(v.lang, i)}`, x + cell / 2 + 3, yS + cell / 2 + 4, { size: 11, color: th.muted });
    // Übertrag aus dieser Stelle nach links
    const left = i === lo + count - 1 ? r.x + side - cw * 0.04 : cx(i + 1) + boxW / 2;
    if (i + 1 < lo + count) {
      carryWire(i + 1, x - boxW / 2, left);
      const mid = (x - boxW / 2 + left) / 2;
      const value = carryVal(i + 1);
      text(v, carrySym(v.lang, i + 1), mid, wireY - 9, { size: 11.5, align: 'center', weight: 700 });
      text(v, value === null ? '?' : String(value), mid, wireY + 17, { size: 14, mono: true, weight: 700, align: 'center', color: value === 1 ? th.series[3]! : th.muted });
    }
  }

  // Rand links: Übertrag aus der höchsten Stelle der Reihe
  const hi = lo + count;
  const lx = r.x + side / 2;
  const leftEdge = cx(hi - 1) - boxW / 2;
  carryWire(hi, leftEdge, lx + 14);
  const out = carryVal(hi);
  bitBox(v, { x: lx - 14, y: wireY - 14, w: 28, h: 28 }, out, { color: hi === n ? th.series[1] : th.series[3] });
  text(v, carrySym(v.lang, hi), lx, wireY - 20, { size: 11.5, weight: 700, align: 'center' });
  if (hi === n && out === 1) text(v, v.tr('overShort'), lx, wireY + 30, { size: 11, weight: 700, align: 'center', color: th.series[1]! });
  // Rand rechts: Übertrag in die niedrigste Stelle der Reihe
  const rx = r.x + r.w - side / 2;
  const rightEdge = cx(lo) + boxW / 2;
  if (!(lo === 0 && spec.first === 'halb')) {
    carryWire(lo, rx - 14, rightEdge);
    const value = carryVal(lo);
    bitBox(v, { x: rx - 14, y: wireY - 14, w: 28, h: 28 }, value);
    text(v, carrySym(v.lang, lo), rx, wireY - 20, { size: 11.5, weight: 700, align: 'center' });
    if (lo === 0) v.hit('cin', { x: rx - 23, y: wireY - 23, w: 46, h: 46 }, v.tr('kBit', { n: carrySym(v.lang, 0), v: value ?? 0 }));
  }
}

/** Zeitleiste 0 … Ende mit Markierung bis `t`. */
function drawTimeBar(v: View, r: Rect, s: AdderState, snap: Snapshot): void {
  const g = v.g;
  // Verdeckt: die Länge der Leiste darf die Laufzeit nicht verraten
  const end = v.hidden ? depthOf(s.tl.net.spec).max : s.tl.end;
  const label = v.tr(v.hidden ? 'timeHidden' : 'timeOf', { t: snap.t, end });
  text(v, label, r.x, r.y + r.h / 2 + 1, { size: 12.5, weight: 700, base: 'middle' });
  const lw = v.compact ? 108 : 150;
  const x0 = r.x + lw;
  const w = (r.w - lw) / (end + 1);
  for (let k = 0; k <= end; k++) {
    const x = x0 + k * w;
    const active = !v.hidden && k <= snap.t;
    const here = !v.hidden && k === snap.t;
    roundRect(g, x + 1, r.y + 3, Math.max(3, w - 2), r.h - 6, 4);
    g.fillStyle = withAlpha(v.th.series[4]!, active ? (here ? 0.75 : 0.3) : 0.07);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, here ? 0.8 : 0.2);
    g.lineWidth = 1;
    g.stroke();
    if (w >= 15) text(v, String(k), x + w / 2, r.y + r.h / 2 + 1, { size: 11, align: 'center', base: 'middle', mono: true, weight: here ? 700 : 400 });
    v.hit(`t${k}`, { x, y: r.y, w, h: r.h });
  }
}

/** Dezimalrechnung, Zwischenstand, Überlauf und Annahme. */
function drawResult(v: View, r: Rect, s: AdderState, snap: Snapshot): void {
  const { spec } = s.tl.net;
  const n = spec.n;
  const total = s.op.x + s.op.y + s.op.cin;
  const shown = snap.sum + (snap.carries[n]! << n);
  const size = v.compact ? 13 : 13.5;
  let y = r.y;
  const line = (str: string, o: { weight?: number; color?: string; size?: number; mono?: boolean } = {}) => {
    y += paragraph(v, str, r.x, y, r.w, { size: o.size ?? size, weight: o.weight, color: o.color, mono: o.mono, maxLines: 3 }) + 2;
  };
  const parts = `${s.op.x} + ${s.op.y}${s.op.cin ? ' + 1' : ''}`;
  line(v.tr('decimal', { t: parts, v: v.hidden ? '?' : total }), { weight: 700, size: size + 1.5 });
  if (v.hidden) line(v.tr(v.blocked ? 'locked' : 'adderAsk'), { color: v.th.muted });
  else {
    line(v.tr(snap.done ? 'shownDone' : 'shownNow', { b: bits(shown, shown > (1 << n) - 1 ? n + 1 : n), v: shown }), { color: snap.done ? v.th.series[2]! : v.th.series[4]!, weight: 700 });
    if (total > (1 << n) - 1) line(v.tr('overLong', { n, m: (1 << n) - 1, c: carrySym(v.lang, n), r: total % (1 << n) }), { color: v.th.series[1]! });
    else line(v.tr('noOver', { n }), { color: v.th.muted });
  }
  if (r.y + r.h - y > 16) line(v.tr('assume'), { color: v.th.muted, size: 12 });
}

export function drawAdderView(v: View, r: Rect, s: AdderState): void {
  const { spec } = s.tl.net;
  const n = spec.n;
  const snap = snapshot(s.tl, s.t);
  const pad = 8;
  const written = (rr: Rect) => {
    const cols = writtenColumns(spec, snap.carries, s.op, snap.sum);
    drawWritten(v, rr, cols, { pending: (i) => !snap.settled[i]!, first: spec.first });
  };
  if (v.compact) {
    const w = r.w - 2 * pad;
    const x = r.x + pad;
    let y = r.y + 4;
    const side = 36;
    if (n === 8) {
      const h = Math.min(rowHeight(32), 176);
      drawRow(v, { x, y, w, h }, s, snap, 4, 4, side);
      y += h;
      drawRow(v, { x, y, w, h }, s, snap, 0, 4, side);
      y += h + 2;
    } else {
      const h = rowHeight(38);
      drawRow(v, { x, y, w, h }, s, snap, 0, 4, side);
      y += h + 8;
    }
    drawTimeBar(v, { x, y, w, h: 28 }, s, snap);
    y += 34;
    const wh = n === 8 ? 78 : 96;
    written({ x, y, w, h: wh });
    y += wh + 8;
    const rest = r.y + r.h - y - 4;
    const resH = n === 8 ? rest : Math.min(rest, 128);
    drawResult(v, { x, y, w, h: resH }, s, snap);
    y += resH + 4;
    const free = r.y + r.h - pad - y;
    if (free > 100) drawTile(v, { x: x + w / 2 - 100, y, w: 200, h: Math.min(free, 160) }, 'zaehlwerk', v.tr('capCounter'));
    return;
  }

  const top: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: Math.min(262, r.h * 0.54) };
  card(v, top, v.th.series[0]);
  drawRow(v, { x: top.x + 8, y: top.y + 10, w: top.w - 16, h: top.h - 14 }, s, snap, 0, n, 44);
  let y = top.y + top.h + 8;
  drawTimeBar(v, { x: top.x, y, w: top.w, h: 28 }, s, snap);
  y += 36;
  const h = r.y + r.h - pad - y;
  const bottom: Rect = { x: r.x + pad, y, w: r.w - 2 * pad, h };
  card(v, bottom);
  const wW = Math.min(300, bottom.w * 0.4);
  heading(v, v.tr('writtenHead'), bottom.x + 12, bottom.y + 18);
  written({ x: bottom.x + 8, y: bottom.y + 26, w: wW, h: Math.min(104, h - 34) });
  const tileW = Math.min(170, bottom.w * 0.22);
  const resX = bottom.x + wW + 24;
  drawResult(v, { x: resX, y: bottom.y + 10, w: bottom.w - (resX - bottom.x) - tileW - 20, h: h - 16 }, s, snap);
  const key = n === 8 ? 'prozessor' : 'zaehlwerk';
  const cap = v.tr(n === 8 ? 'capCpu' : 'capCounter');
  const th = Math.min(h - 16, tileW * 0.75 + captionHeight(v, cap, tileW));
  if (th > 60) drawTile(v, { x: bottom.x + bottom.w - tileW - 10, y: bottom.y + 8, w: tileW, h: th }, key, cap);
}
