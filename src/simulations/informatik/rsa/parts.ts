/**
 * Zeichenbausteine: Schloss und Schlüssel, Namensschilder von Alice, Bob und
 * Eve (ohne Figuren), Schlüsselleiste und Formelzeilen mit Hochzahlen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { SmallKeyPair } from '../../../sim-core/info';
import { box, fitted, measure, text, type View } from './common';

export type Person = 'alice' | 'bob' | 'eve';

export const personName: Record<Person, string> = { alice: 'Alice', bob: 'Bob', eve: 'Eve' };
export const ownerColor = (v: View, who: Person): string => v.th.series[who === 'alice' ? 4 : who === 'bob' ? 0 : 1]!;

/** Vorhängeschloss (offen = öffentlich nutzbar). */
export function drawLock(v: View, cx: number, cy: number, s: number, color: string, open: boolean): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = Math.max(2, s / 9);
  g.lineCap = 'round';
  const top = cy - s * 0.12;
  g.beginPath();
  g.moveTo(cx - s * 0.22, top);
  g.lineTo(cx - s * 0.22, cy - s * 0.3);
  g.arc(cx, cy - s * 0.3, s * 0.22, Math.PI, 0);
  g.lineTo(cx + s * 0.22, open ? cy - s * 0.3 : top);
  g.stroke();
  roundRect(g, cx - s * 0.36, top, s * 0.72, s * 0.52, s * 0.1);
  g.fillStyle = withAlpha(color, 0.35);
  g.fill();
  g.stroke();
  g.beginPath();
  g.arc(cx, top + s * 0.2, s * 0.06, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.restore();
}

export function drawKey(v: View, cx: number, cy: number, s: number, color: string): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = Math.max(2, s / 9);
  g.lineCap = 'round';
  g.beginPath();
  g.arc(cx - s * 0.24, cy, s * 0.2, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(cx - s * 0.04, cy);
  g.lineTo(cx + s * 0.46, cy);
  g.moveTo(cx + s * 0.32, cy);
  g.lineTo(cx + s * 0.32, cy + s * 0.2);
  g.moveTo(cx + s * 0.46, cy);
  g.lineTo(cx + s * 0.46, cy + s * 0.16);
  g.stroke();
  g.restore();
}

/** Namensschild mit Farbpunkt und Anfangsbuchstabe. */
export function badge(v: View, x: number, y: number, who: Person, sub = ''): void {
  const g = v.g;
  const col = ownerColor(v, who);
  g.save();
  g.beginPath();
  g.arc(x + 13, y + 13, 13, 0, Math.PI * 2);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.35 : 0.2);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  text(v, personName[who][0]!, x + 13, y + 14, { size: 14, weight: 700, align: 'center', base: 'middle' });
  text(v, personName[who], x + 33, y + (sub ? 11 : 18), { size: 14, weight: 700 });
  if (sub) text(v, sub, x + 33, y + 27, { size: 12, color: v.th.muted });
}

/** Leiste mit öffentlichem und privatem Schlüssel. Gibt die Höhe zurück. */
export function keyStrip(v: View, x: number, y: number, w: number, key: SmallKeyPair, who: Person, hidden: boolean, active: 'pub' | 'priv' | null = null): number {
  const col = ownerColor(v, who);
  const kw = (w - 8) / 2;
  const items: [string, string, boolean][] = [
    [v.tr(v.compact ? 'pubShort' : `pubOf_${who}`, { who: personName[who] }), `n = ${key.n}, e = ${key.e}`, true],
    [v.tr(v.compact ? 'privShort' : `privOf_${who}`, { who: personName[who] }), `d = ${hidden ? '?' : key.d}`, false],
  ];
  items.forEach(([label, value, pub], i) => {
    const cx = x + i * (kw + 8);
    const on = active === (pub ? 'pub' : 'priv');
    box(v, { x: cx, y, w: kw, h: 46 }, { fill: withAlpha(col, on ? 0.22 : 0.07), stroke: on ? col : undefined, width: on ? 2.5 : 1 });
    if (pub) drawLock(v, cx + 17, y + 24, 23, col, true);
    else drawKey(v, cx + 17, y + 23, 23, col);
    fitted(v, label, cx + 34, y + 18, kw - 38, { size: 12, color: v.th.muted });
    fitted(v, value, cx + 34, y + 37, kw - 38, { size: v.compact ? 13 : 15, weight: 700, mono: true });
  });
  return 46;
}

/**
 * Text mit Hochzahlen: `^` leitet eine Hochzahl ein, die bis zum nächsten
 * Leerzeichen reicht. Gibt die Breite zurück.
 */
export function formula(v: View, s: string, x: number, y: number, size: number, color?: string, maxW = Infinity): number {
  const parts = s.split(/(\^[^ ]+)/).filter(Boolean);
  const width = (z: number) => parts.reduce((a, p) => a + (p[0] === '^' ? measure(v, p.slice(1), Math.max(12, z - 2), 700, true) + 1 : measure(v, p, z, 700, true)), 0);
  let z = size;
  while (z > 12 && width(z) > maxW) z -= 0.5;
  let cx = x;
  for (const p of parts) {
    if (p[0] === '^') {
      const small = Math.max(12, z - 2);
      text(v, p.slice(1), cx + 1, y - z * 0.45, { size: small, weight: 700, mono: true, color });
      cx += measure(v, p.slice(1), small, 700, true) + 1;
    } else {
      text(v, p, cx, y, { size: z, weight: 700, mono: true, color });
      cx += measure(v, p, z, 700, true);
    }
  }
  return cx - x;
}

export interface Column {
  title: string;
  /** Anteil an der Breite. */
  share: number;
}

/**
 * Tabelle mit Kopfzeile. `mark(row)` hebt Zeilen hervor. Gibt die Höhe zurück.
 */
export function table(v: View, x: number, y: number, w: number, cols: Column[], rows: string[][], mark: (row: number) => string | null = () => null, rowH = 22): number {
  const total = cols.reduce((a, c) => a + c.share, 0);
  const widths = cols.map((c) => (w * c.share) / total);
  const head = 24;
  box(v, { x, y, w, h: head }, { fill: withAlpha(v.th.text, v.th.dark ? 0.12 : 0.08), radius: 6 });
  let cx = x;
  cols.forEach((c, i) => {
    fitted(v, c.title, cx + widths[i]! / 2, y + head / 2, widths[i]! - 4, { size: 12.5, weight: 700, align: 'center', base: 'middle' });
    cx += widths[i]!;
  });
  let ry = y + head;
  rows.forEach((row, k) => {
    const col = mark(k);
    if (col) box(v, { x, y: ry + 1, w, h: rowH - 2 }, { fill: withAlpha(col, v.th.dark ? 0.25 : 0.14), stroke: col, width: 1.5, radius: 5 });
    let tx = x;
    row.forEach((cell, i) => {
      fitted(v, cell, tx + widths[i]! / 2, ry + rowH / 2, widths[i]! - 4, { size: 13, mono: true, weight: col ? 700 : 400, align: 'center', base: 'middle' });
      tx += widths[i]!;
    });
    ry += rowH;
  });
  return ry - y;
}

export const inset = (r: Rect, d: number): Rect => ({ x: r.x + d, y: r.y + d, w: r.w - 2 * d, h: r.h - 2 * d });
