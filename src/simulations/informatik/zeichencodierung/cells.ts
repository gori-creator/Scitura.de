/** Bits und Zeichen als Kästen zeichnen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { deepColor, mainColor, warmColor } from './parts';

/** Kasten mit Text; aktiv bekommt er einen dicken Rand. */
export function box(v: View, r: Rect, label: string, o: { size?: number; active?: boolean; color?: string; mono?: boolean; dashed?: boolean; strong?: boolean } = {}): void {
  const g = v.g;
  const col = o.color ?? mainColor(v);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(8, r.h / 4));
  g.fillStyle = withAlpha(col, (o.active || o.strong ? 0.24 : 0.09) * (v.th.dark ? 1.5 : 1));
  g.fill();
  g.strokeStyle = o.active ? col : withAlpha(v.th.text, 0.35);
  g.lineWidth = o.active ? 2.6 : 1.2;
  g.setLineDash(o.dashed ? [4, 3] : []);
  g.stroke();
  g.restore();
  let size = o.size ?? 16;
  while (size > 11 && measure(v, label, size, 700, o.mono) > r.w - 4) size--;
  text(v, label, r.x + r.w / 2, r.y + r.h / 2 + 1, { size, weight: 700, mono: o.mono, align: 'center', base: 'middle' });
}
/** Acht Lampen mit Stellenwert; schmal in zwei Reihen zu vier. Gibt die Höhe zurück. */
export function lamps(v: View, r: { x: number; y: number; w: number }, bitString: string, o: { id?: string; h?: number; locked?: number; hot?: number } = {}): number {
  const per = v.compact ? 4 : 8;
  const gap = 6;
  const h = o.h ?? 46;
  const w = (r.w - gap * (per - 1)) / per;
  [...bitString].forEach((b, i) => {
    const q: Rect = { x: r.x + (i % per) * (w + gap), y: r.y + 16 + Math.floor(i / per) * (h + 20), w, h };
    const value = 2 ** (bitString.length - 1 - i);
    text(v, String(value), q.x + w / 2, q.y - 4, { size: 12, align: 'center', color: v.th.muted, weight: b === '1' ? 700 : 400 });
    box(v, q, b, { size: 21, mono: true, color: b === '1' ? warmColor(v) : v.th.muted, active: o.hot === i, strong: b === '1', dashed: i < (o.locked ?? 0) });
    if (o.id && i >= (o.locked ?? 0)) v.hit(`${o.id}-${i}`, q, v.tr('lamp', { v: value, b }));
  });
  return (h + 20) * (bitString.length / per) - 4;
}
/** Byte als Bits: Kennung und Nutzbits verschieden gefärbt, Kennung zusätzlich unterstrichen. */
export function byteBits(v: View, x: number, y: number, mark: string, data: string, size: number): number {
  const one = measure(v, '0', size, 700, true);
  text(v, mark, x, y, { size, weight: 700, mono: true, color: deepColor(v) });
  v.g.save();
  v.g.strokeStyle = deepColor(v);
  v.g.lineWidth = 2;
  v.g.beginPath();
  v.g.moveTo(x, y + 4);
  v.g.lineTo(x + one * mark.length - 1, y + 4);
  v.g.stroke();
  v.g.restore();
  text(v, data, x + one * mark.length + 3, y, { size, weight: 700, mono: true, color: warmColor(v) });
  return one * (mark.length + data.length) + 3;
}
/** Zeichenreihe zum Auswählen; bricht um. Gibt die Höhe zurück. */
export function charRow(v: View, r: { x: number; y: number; w: number }, labels: readonly { top: string; sub: string; hidden?: boolean }[], at: number, id: string, h = 50): number {
  const gap = 6;
  const per = Math.max(1, Math.min(v.compact ? 6 : 12, Math.floor((r.w + gap) / (47 + gap))));
  const w = Math.min(66, (r.w - gap * (per - 1)) / per);
  labels.forEach((l, i) => {
    const q: Rect = { x: r.x + (i % per) * (w + gap), y: r.y + Math.floor(i / per) * (h + 5), w, h };
    box(v, { ...q, h: l.sub ? h - 16 : h }, l.top, { size: 20, active: i === at, mono: /^[!-~]$/.test(l.top) });
    if (l.sub) text(v, l.sub, q.x + w / 2, q.y + h - 3, { size: 12, mono: true, align: 'center', weight: i === at ? 700 : 400 });
    v.hit(`${id}-${i}`, q, v.tr('charAt', { n: i + 1, c: l.top }));
  });
  return Math.ceil(labels.length / per) * (h + 5) - 5;
}
