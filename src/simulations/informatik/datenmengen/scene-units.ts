/** Ansicht „Einheiten“: zwei Leitern nebeneinander, links mit 1000, rechts mit 1024. */
import type { Rect } from '../../../sim-core';
import { roundRect, withAlpha } from '../../../sim-core';
import { heading, measure, text, wrap, type View } from './common';
import { deepColor, footer, mainColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { BINARY, bytesPer, DECIMAL, gapPercent, isBinary, short, unitName, type Unit } from './size';
import { drawTile } from './tiles';

export interface UnitsView {
  value: number;
  unit: Unit;
  bytes: number;
  hidden: boolean;
}
export const unitsView = (value: number, unit: Unit): Omit<UnitsView, 'hidden'> => ({ value, unit, bytes: value * bytesPer(unit) });
/** Gegenstück in der anderen Leiter: GB ↔ GiB. */
export function partner(unit: Unit): Unit {
  const at = (isBinary(unit) ? BINARY : DECIMAL).indexOf(unit as never);
  return (isBinary(unit) ? DECIMAL : BINARY)[at]!;
}
export function unitsMessage(tv: Tv, s: UnitsView): Message {
  const { tr, lang } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const a = `${short(s.value, lang)} ${unitName(s.unit, s.value, lang)}`;
  if (s.unit === 'Byte') return { text: tr('eBits', { a, b: short(s.bytes * 8, lang) }), tone: 'info' };
  const p = partner(s.unit);
  return { text: tr('eSame', { a, b: `${short(s.bytes / bytesPer(p), lang)} ${p}`, n: short(s.bytes, lang) }), tone: 'info' };
}
/** Wert auf einer Sprosse; sehr kleine Werte nur als Schranke. */
export function rungText(bytes: number, unit: Unit, lang: 'de' | 'en'): string {
  const x = bytes / bytesPer(unit);
  if (x < 0.001) return `< ${short(0.001, lang)}`;
  return short(x, lang, 4);
}
export function drawUnits(v: View, r: Rect, s: UnitsView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('eTitle'), r.w, v.tr('eBase'));
  const bottom = footer(v, r, unitsMessage(v, s));
  const gap = wide ? 28 : 10;
  const cw = (r.w - 16 - gap) / 2;
  const top = wide ? 50 : 46;
  const rh = wide ? 45 : 48;
  const step = rh + (wide ? 15 : 18);
  [DECIMAL, BINARY].forEach((units, side) => {
    const x = 8 + side * (cw + gap);
    heading(v, v.tr(side ? 'eBin' : 'eDec'), x, top - 6);
    [...units].reverse().forEach((u, i) => {
      const q: Rect = { x, y: top + i * step, w: cw, h: rh };
      const on = u === s.unit;
      const col = on ? warmColor(v) : mainColor(v);
      const g = v.g;
      g.save();
      roundRect(g, q.x, q.y, q.w, q.h, 8);
      g.fillStyle = withAlpha(col, (on ? 0.22 : 0.08) * (v.th.dark ? 1.4 : 1));
      g.fill();
      g.strokeStyle = on ? col : withAlpha(v.th.text, 0.3);
      g.lineWidth = on ? 2.4 : 1;
      g.stroke();
      g.restore();
      let val = s.hidden && !on ? '?' : rungText(s.bytes, u, v.lang);
      // Auf dem Handy passen 16 Ziffern nicht: dann in Billionen
      if (measure(v, val, 11, 700) > cw - 62) val = `≈ ${short(s.bytes / bytesPer(u) / 1e12, v.lang)} ${v.lang === 'de' ? 'Bill.' : 'trillion'}`;
      const name = unitName(u, s.hidden && !on ? 2 : s.bytes / bytesPer(u), v.lang);
      let size = wide ? 17 : 15;
      while (size > 11 && measure(v, val, size, 700) > cw - 62) size -= 0.5;
      text(v, val, q.x + cw - 54, q.y + rh / 2 + 1, { size, weight: 700, align: 'right', base: 'middle' });
      text(v, name, q.x + cw - 46, q.y + rh / 2 + 1, { size: 13.5, weight: on ? 700 : 400, base: 'middle' });
      v.hit(`e-${u}`, q, v.tr('ePick', { u: name, x: val }));
      if (i < units.length - 1) text(v, `${v.lang === 'de' ? ':' : '÷'} ${side ? 1024 : 1000} ↑`, x + cw / 2, q.y + rh + (wide ? 12 : 14), { size: 12, align: 'center', color: v.th.muted });
    });
  });
  const y = top + 5 * step;
  if (bottom - y <= 64) return;
  const h = Math.min(190, bottom - y);
  // Verdeckt nur das Bild: Der Vergleich würde schon beim Rechnen helfen
  if (s.hidden) drawTile(v, { x: 8, y, w: r.w - 16, h }, 'usbstick');
  else {
    drawTile(v, { x: 8, y, w: cw, h }, 'usbstick');
    drawGaps(v, { x: 8 + cw + gap, y, w: cw, h });
  }
}
/** Balken: Der Unterschied zwischen beiden Leitern wächst mit jeder Stufe. */
function drawGaps(v: View, r: Rect): void {
  const lines = wrap(v, v.tr(v.compact ? 'eGapShort' : 'eGap'), r.w, 12.5, 700);
  lines.forEach((ln, i) => heading(v, ln, r.x, r.y + 10 + i * 15));
  const top = r.y + lines.length * 15 + 4;
  const rh = Math.min(26, (r.h - lines.length * 15 - 4) / 4);
  const lab = 34;
  const max = gapPercent(4);
  for (let k = 1; k <= 4; k++) {
    const y = top + (k - 1) * rh;
    const p = gapPercent(k);
    const bw = ((r.w - lab - 52) * p) / max;
    text(v, BINARY[k]!, r.x, y + rh / 2, { size: 12.5, weight: 600, base: 'middle' });
    v.g.fillStyle = deepColor(v);
    v.g.fillRect(r.x + lab, y + rh * 0.18, bw, rh * 0.64);
    text(v, `${v.fmt.num(p, 1)}${v.lang === 'de' ? '\u00a0' : ''}%`, r.x + lab + bw + 6, y + rh / 2, { size: 12.5, weight: 600, base: 'middle' });
  }
}
