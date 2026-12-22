/** Tabellen zeichnen: Breite nach Inhalt, senkrechte Spaltennamen, wenn es eng wird, Marken je Feld und Zeile. */
import { withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { badColor, mainColor, okColor, warmColor } from './parts';
import type { Grid } from './rel';
import { say } from './words';

export type Mark = 'hot' | 'bad' | 'new' | 'ok';
export interface GridLook {
  /** Zeilenhöhe (Standard 17, breit 19). */
  rowH?: number;
  active?: boolean;
  /** Marke eines Feldes; `row` -1 ist der Spaltenkopf. */
  mark?: (row: number, col: number) => Mark | null;
  /** Durchgestrichene Zeile. */
  struck?: (row: number) => boolean;
  /** Zeichen rechts neben der Zeile. */
  sign?: (row: number) => string;
  /** Zeilen antippbar: Kennung je Zeile. */
  tapRow?: (row: number) => { id: string; label: string } | null;
  /** Spaltenköpfe antippbar. */
  tapCol?: (col: number) => { id: string; label: string } | null;
  /** Volle Breite nutzen. */
  fill?: boolean;
  /** Mindestens so viele Zeilen hoch (damit nichts springt). */
  minRows?: number;
}
interface Plan {
  w: number;
  h: number;
  cw: number[];
  headH: number;
  upright: boolean;
  size: number;
  rowHs: number[];
}
const NAME_H = 19;
const markColor = (v: View, m: Mark): string => ({ hot: warmColor(v), bad: badColor(v), new: okColor(v), ok: okColor(v) })[m];
const head = (v: View, t: Grid, i: number): string => (t.cols[i]!.ref ? '↑' : '') + say(t.cols[i]!.name, v.lang);
const lines = (v: View, s: string): string[] => say(s, v.lang).split('\n');

/** Maße der Tabelle in höchstens `max` Breite. */
export function planGrid(v: View, t: Grid, max: number, o: GridLook = {}): Plan {
  const rowH = o.rowH ?? (v.compact ? 17 : 19);
  const room = max - (o.sign ? 20 : 0);
  const names = t.cols.map((_, i) => head(v, t, i));
  const cell = (size: number) => t.cols.map((_, i) => Math.max(measure(v, '00', size, 400, true), ...t.rows.flatMap((r) => lines(v, r[i]!).map((s) => measure(v, s, size, 400, true)))) + 8).map((w, i) => Math.max(w, o.tapCol?.(i) ? 47 : 0));
  const wide = (size: number) => names.map((n, i) => Math.max(measure(v, n, size, 700, true) + 9, cell(size)[i]!));
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  let size = v.compact ? 12 : 13;
  let cw = wide(size);
  while (sum(cw) > room && size > 11) cw = wide((size -= 0.5));
  const upright = sum(cw) > room;
  if (upright) {
    size = 12.5;
    cw = cell(size);
    while (sum(cw) > room && size > 11) cw = cell((size -= 0.5));
  }
  const total = sum(cw);
  if (total > room || upright || o.fill) {
    const extra = (room - total) / cw.length;
    cw = cw.map((x) => (extra >= 0 ? x + extra : (x / total) * room));
  }
  const headH = upright ? Math.max(...names.map((n) => measure(v, n, 12, 700, true))) + 12 : 22;
  const rowHs = t.rows.map((r) => {
    const n = Math.max(...r.map((c) => c.split('\n').length));
    return n > 1 ? Math.max(rowH, n * 15 + 4) : rowH;
  });
  const blank = Math.max(0, (o.minRows ?? 0) - rowHs.length) * rowH;
  return { w: sum(cw), h: NAME_H + headH + sum(rowHs) + blank, cw, headH, upright, size, rowHs };
}
export function drawGrid(v: View, x: number, y: number, max: number, t: Grid, o: GridLook = {}): { w: number; h: number } {
  const p = planGrid(v, t, max, o);
  const g = v.g;
  const top = y + NAME_H;
  const bodyH = p.rowHs.reduce((a, b) => a + b, 0);
  const h = p.headH + bodyH;
  text(v, say(t.name, v.lang), x, y + 14, { size: 13.5, weight: 700, color: o.active ? warmColor(v) : undefined });
  const xs = p.cw.reduce<number[]>((a, w) => [...a, a.at(-1)! + w], [x]);
  const ys = p.rowHs.reduce<number[]>((a, q) => [...a, a.at(-1)! + q], [top + p.headH]);
  g.save();
  g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.26 : 0.13);
  g.fillRect(x, top, p.w, p.headH);
  const shade = (row: number, col: number, q: Rect) => {
    const m = o.mark?.(row, col);
    if (!m) return;
    g.fillStyle = withAlpha(markColor(v, m), v.th.dark ? 0.36 : 0.22);
    g.fillRect(q.x, q.y, q.w, q.h);
    g.strokeStyle = markColor(v, m);
    g.lineWidth = 1.6;
    g.setLineDash(m === 'bad' ? [4, 3] : []);
    g.strokeRect(q.x + 1, q.y + 1, q.w - 2, q.h - 2);
    g.setLineDash([]);
  };
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.lineWidth = 1;
  g.beginPath();
  for (const q of xs.slice(1, -1)) {
    g.moveTo(q, top);
    g.lineTo(q, top + h);
  }
  for (const q of ys.slice(0, -1)) {
    g.moveTo(x, q);
    g.lineTo(x + p.w, q);
  }
  g.stroke();
  t.cols.forEach((_, i) => {
    shade(-1, i, { x: xs[i]!, y: top, w: p.cw[i]!, h: p.headH });
    t.rows.forEach((_, r) => shade(r, i, { x: xs[i]!, y: ys[r]!, w: p.cw[i]!, h: p.rowHs[r]! }));
  });
  g.strokeStyle = o.active ? warmColor(v) : withAlpha(v.th.text, 0.5);
  g.lineWidth = o.active ? 2 : 1.2;
  g.strokeRect(x, top, p.w, h);
  // Spaltenköpfe
  t.cols.forEach((c, i) => {
    const s = head(v, t, i);
    const size = p.upright ? 12 : p.size;
    const weight = c.pk || c.ref ? 700 : 400;
    const sw = measure(v, s, size, weight, true);
    const skip = c.ref ? measure(v, '↑', size, weight, true) : 0;
    g.save();
    if (p.upright) {
      g.translate(xs[i]! + p.cw[i]! / 2, top + p.headH - 6);
      g.rotate(-Math.PI / 2);
    } else g.translate(xs[i]! + 4, top + p.headH / 2);
    text(v, s, 0, 0, { size, weight, mono: true, base: 'middle' });
    if (c.pk) {
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(skip, size * 0.58);
      g.lineTo(sw, size * 0.58);
      g.stroke();
    }
    g.restore();
    const tap = o.tapCol?.(i);
    if (tap) v.hit(tap.id, { x: xs[i]!, y: top, w: p.cw[i]!, h }, tap.label);
  });
  t.rows.forEach((row, r) => {
    const mid = ys[r]! + p.rowHs[r]! / 2;
    row.forEach((c, i) => {
      const parts = lines(v, c || '–');
      const bold = o.mark?.(r, i) ? 700 : 400;
      parts.forEach((s, k) => text(v, s, xs[i]! + 4, mid + (k - (parts.length - 1) / 2) * 15, { size: p.size, weight: bold, mono: true, base: 'middle', color: c ? undefined : badColor(v) }));
    });
    if (o.struck?.(r)) {
      g.strokeStyle = badColor(v);
      g.lineWidth = 1.5;
      g.globalAlpha = 0.65;
      g.beginPath();
      g.moveTo(x + 2, mid);
      g.lineTo(x + p.w - 2, mid);
      g.stroke();
      g.globalAlpha = 1;
    }
    const sign = o.sign?.(r);
    if (sign) text(v, sign, x + p.w + 5, mid, { size: 15, weight: 700, base: 'middle', color: sign === '✓' ? okColor(v) : badColor(v) });
    const tap = o.tapRow?.(r);
    if (tap) v.hit(tap.id, { x, y: ys[r]!, w: p.w, h: p.rowHs[r]! }, tap.label);
  });
  g.restore();
  return { w: p.w, h: p.h };
}
export interface Item {
  t: Grid;
  o: GridLook;
}
interface Placed {
  spots: { x: number; y: number }[];
  h: number;
  /** Freier Platz rechts neben der letzten Reihe. */
  free: Rect;
}
/** Mehrere Tabellen in Reihen nebeneinander anordnen, solange sie passen. */
export function placeGrids(v: View, area: { x: number; y: number; w: number }, items: readonly Item[], gap = 10): Placed {
  const spots: Placed['spots'] = [];
  let { x, y } = area;
  let rowH = 0;
  for (const { t, o } of items) {
    const p = planGrid(v, t, area.w, o);
    const w = p.w + (o.sign ? 20 : 0);
    if (x > area.x && x + w > area.x + area.w) {
      x = area.x;
      y += rowH + gap;
      rowH = 0;
    }
    spots.push({ x, y });
    x += w + 14;
    rowH = Math.max(rowH, p.h);
  }
  return { spots, h: y + rowH - area.y, free: { x, y, w: Math.max(0, area.x + area.w - x), h: rowH } };
}
export function drawGrids(v: View, area: { x: number; y: number; w: number }, items: readonly Item[], gap = 10): Placed {
  const p = placeGrids(v, area, items, gap);
  items.forEach(({ t, o }, i) => drawGrid(v, p.spots[i]!.x, p.spots[i]!.y, area.x + area.w - p.spots[i]!.x, t, o));
  return p;
}
/** Größte Zeilenhöhe zwischen 14 und `max`, mit der alles in `room` passt. */
export function fitRow(v: View, w: number, room: number, max: number, items: (rowH: number) => Item[], gap = 10): number {
  let rowH = max;
  while (rowH > 14 && placeGrids(v, { x: 0, y: 0, w }, items(rowH), gap).h > room) rowH--;
  return rowH;
}
