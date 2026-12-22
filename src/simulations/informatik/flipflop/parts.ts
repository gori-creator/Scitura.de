/** Bausteine mehrerer Ansichten: Tafel, Zeitleiste, Reihe aus Knöpfen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, text, type View } from './common';

export interface TableRow {
  cells: readonly string[];
  current?: boolean;
  /** Kennung der Tippfläche und Vorlesetext. */
  id?: string;
  label?: string;
  /** Zeile als verboten kennzeichnen. */
  bad?: boolean;
}

/** Tafel mit Kopfzeile; `flex` gibt die Spaltenbreiten an. Liefert die Höhe. */
export function drawTable(v: View, x: number, y: number, w: number, head: readonly string[], rows: readonly TableRow[], flex: readonly number[], rh = 25): number {
  const g = v.g;
  const th = v.th;
  const sum = flex.reduce((a, b) => a + b, 0);
  const xs: number[] = [x];
  for (const f of flex) xs.push(xs[xs.length - 1]! + (w * f) / sum);
  head.forEach((h, i) => text(v, h, (xs[i]! + xs[i + 1]!) / 2, y + 14, { size: 12.5, weight: 700, align: 'center', color: th.muted }));
  g.fillStyle = withAlpha(th.text, 0.35);
  g.fillRect(x, y + 20, w, 1.5);
  rows.forEach((row, j) => {
    const top = y + 23 + j * rh;
    if (row.current) {
      g.save();
      roundRect(g, x, top, w, rh - 2, 6);
      g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.26 : 0.13);
      g.fill();
      g.strokeStyle = th.series[0]!;
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();
    }
    row.cells.forEach((c, i) => {
      const wide = flex[i]! > 1.5;
      text(v, c, (xs[i]! + xs[i + 1]!) / 2, top + rh / 2, { size: wide ? 12.5 : 13.5, mono: !wide, weight: row.current ? 700 : 400, align: 'center', base: 'middle', color: row.bad && wide ? th.series[1]! : th.text });
    });
    if (row.id) v.hit(row.id, { x, y: top, w, h: rh }, row.label);
  });
  return 23 + rows.length * rh;
}

export interface Choice {
  id: string;
  label: string;
  active: boolean;
}

/** Knöpfe nebeneinander über die ganze Breite. */
export function chipRow(v: View, r: Rect, items: readonly Choice[], size = 13): void {
  const gap = 6;
  const w = (r.w - (items.length - 1) * gap) / items.length;
  items.forEach((it, i) => {
    const cr: Rect = { x: r.x + i * (w + gap), y: r.y, w, h: r.h };
    chip(v, cr, it.label, { active: it.active, size });
    v.hit(it.id, cr, it.label);
  });
}

/** Zeitleiste t = 0 … `last` zum Antippen. */
export function timeChips(v: View, r: Rect, now: number, last: number): void {
  const gap = 5;
  const lead = 24;
  const w = Math.min(46, (r.w - lead - last * gap) / (last + 1));
  const x0 = r.x + (r.w - lead - (last + 1) * w - last * gap) / 2;
  text(v, 't', x0 + 6, r.y + r.h / 2 + 1, { size: 14, weight: 700, base: 'middle', mono: true });
  for (let k = 0; k <= last; k++) {
    const cr: Rect = { x: x0 + lead + k * (w + gap), y: r.y, w, h: r.h };
    chip(v, cr, String(k), { active: k === now, mono: true, size: 13 });
    v.hit(`t${k}`, cr, v.tr('kTime', { t: k }));
  }
}
