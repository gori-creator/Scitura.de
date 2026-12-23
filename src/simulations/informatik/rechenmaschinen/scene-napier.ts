/** Ansicht „Rechenstäbchen“: Stäbchen mit dem Einmaleins, Zeile ablesen, Diagonalen addieren. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, text, type View } from './common';
import { digitsOf, type NapierRow, type NapierView } from './model';
import { footer, mainColor, okColor, titleRow, warmColor, windows, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface NapierState extends NapierView {
  hidden: boolean;
}
export function napierMessage(v: Tv, s: NapierState): Message {
  const vars = { n: v.fmt.num(s.n, 0), f: s.factor, p: v.fmt.num(s.product, 0) };
  if (s.hidden) return { text: v.tr('nAsk', vars), tone: 'info' };
  if (s.rows.length > 1) return { text: v.tr('nTwo', { ...vars, a: v.fmt.num(s.rows[0]!.value, 0), b: v.fmt.num(s.rows[1]!.value, 0) }), tone: 'ok' };
  if (s.rows[0]!.shift) return { text: v.tr('nTens', { ...vars, d: s.rows[0]!.row.factor }), tone: 'ok' };
  return { text: v.tr('nOne', vars), tone: 'ok' };
}
const rowColor = (v: View, i: number): string => (i ? okColor(v) : mainColor(v));

export function drawNapier(v: View, r: Rect, s: NapierState): void {
  const wide = !v.compact;
  titleRow(v, `${v.tr('nTitle')}: ${v.fmt.num(s.n, 0)} · ${s.factor}`, r.w);
  const end = footer(v, r, napierMessage(v, s));
  const digits = digitsOf(s.n);
  const colW = wide ? 62 : Math.min(62, (r.w - 16) / 5);
  const top = 34;
  const below = wide ? 0 : s.rows.length > 1 ? 172 : 170;
  const rowH = Math.max(20, Math.min(46, (end - top - below) / 10));
  drawRods(v, { x: 8, y: top, w: colW, h: rowH }, s, digits);
  const x = wide ? 8 + colW * 5 + 24 : 8;
  const w = wide ? r.w - x - 8 : r.w - 16;
  let y = wide ? top : top + rowH * 10 + 8;
  s.rows.forEach((row, i) => {
    y += drawStrip(v, { x, y, w, h: 0 }, row.row, row.shift, row.value, rowColor(v, i), s.hidden) + (wide ? 14 : 6);
  });
  // Auf dem Handy steht die Summe in der Fußzeile
  if (wide && s.rows.length > 1) {
    text(v, v.tr('nSum', { p: s.hidden ? '?' : v.fmt.num(s.product, 0) }), x, y + 12, { size: 16, weight: 700 });
    y += 26;
  }
  if (end - y > 70) drawTile(v, { x, y, w: wide ? Math.min(w, 330) : w, h: Math.min(wide ? 260 : 170, end - y - 2) }, 'staebchen');
}
/** Stäbchen nebeneinander; links der feste Stab mit den Faktoren 1 bis 9. */
function drawRods(v: View, cell: Rect, s: NapierState, digits: readonly number[]): void {
  const { x, y, w, h } = cell;
  const g = v.g;
  const used = s.rows.map((q) => q.row.factor);
  const all: (number | null)[] = [null, ...digits];
  all.forEach((d, c) => {
    const cx = x + c * w;
    g.save();
    roundRect(g, cx + 1.5, y, w - 3, h * 10, 6);
    g.fillStyle = withAlpha(warmColor(v), d === null ? (v.th.dark ? 0.14 : 0.08) : v.th.dark ? 0.24 : 0.16);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 1.2;
    g.stroke();
    g.restore();
    text(v, d === null ? '×' : String(d), cx + w / 2, y + h / 2 + 1, { size: 17, weight: 700, align: 'center', base: 'middle' });
  });
  for (let f = 1; f <= 9; f++) {
    const ry = y + f * h;
    const at = used.indexOf(f);
    if (at >= 0) {
      g.fillStyle = withAlpha(rowColor(v, at), v.th.dark ? 0.36 : 0.2);
      g.fillRect(x + 2, ry, w * all.length - 4, h);
    }
    all.forEach((d, c) => {
      const cx = x + c * w;
      if (d === null) text(v, String(f), cx + w / 2, ry + h / 2 + 1, { size: 15, weight: 700, align: 'center', base: 'middle', color: at >= 0 ? v.th.text : v.th.muted });
      else drawCell(v, { x: cx + 1.5, y: ry, w: w - 3, h }, Math.floor((d * f) / 10), (d * f) % 10, Math.min(15, h * 0.44));
    });
    if (at >= 0) {
      g.strokeStyle = rowColor(v, at);
      g.lineWidth = 2.5;
      g.strokeRect(x + 2, ry, w * all.length - 4, h);
    }
    v.hit(`f${f}`, { x, y: ry, w: w * all.length, h }, v.tr('nTap', { f }));
  }
}
/** Feld mit Diagonale: Zehner oben links, Einer unten rechts. */
function drawCell(v: View, r: Rect, tens: number, ones: number, size: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 1;
  g.strokeRect(r.x, r.y, r.w, r.h);
  g.beginPath();
  g.moveTo(r.x + r.w, r.y);
  g.lineTo(r.x, r.y + r.h);
  g.stroke();
  g.restore();
  text(v, String(tens), r.x + r.w * 0.27, r.y + r.h * 0.34, { size, align: 'center', base: 'middle', color: tens ? v.th.text : v.th.muted });
  text(v, String(ones), r.x + r.w * 0.73, r.y + r.h * 0.7, { size, align: 'center', base: 'middle' });
}
/** Abgelesene Zeile mit den Summen der Diagonalen; gibt die Höhe zurück. */
function drawStrip(v: View, r: Rect, row: NapierRow, shift: number, value: number, color: string, hidden: boolean): number {
  const wide = !v.compact;
  heading(v, v.tr(shift ? 'nRowTens' : 'nRow', { f: row.factor }), r.x, r.y + 12, color);
  const size = wide ? 34 : 28;
  const y = r.y + 20;
  const list = [...row.diagonals].reverse();
  const full = [...list, ...Array.from({ length: shift }, () => null)];
  const right = r.x + full.length * (size * 0.82 + 4) - 4;
  // Führende Null nicht zeigen
  const shown = full.map((d, i) => (hidden ? '?' : d === null ? '0' : i === 0 && d.digit === 0 ? null : String(d.digit)));
  const at = windows(v, right, y, size, shown, color);
  list.forEach((d, i) => {
    if (!hidden && d.carry) text(v, `+${d.carry}`, at[i]!.x + at[i]!.w / 2, y + size + 12, { size: 11, align: 'center', color: warmColor(v), weight: 700 });
  });
  const sums = list
    .filter((d) => d.parts.length)
    .map((d) => [...d.parts, ...(d.carry ? [d.carry] : [])].join(' + '))
    .join('  |  ');
  const x = right + 14;
  text(v, `= ${hidden ? '?' : v.fmt.num(value, 0)}`, x, y + size / 2 + 1, { size: 15, weight: 700, base: 'middle' });
  text(v, hidden ? v.tr('nDiagonals') : sums, r.x, y + size + (wide ? 28 : 24), { size: wide ? 12.5 : 11.5, color: v.th.muted, mono: !hidden });
  return 20 + size + (wide ? 34 : 30);
}
