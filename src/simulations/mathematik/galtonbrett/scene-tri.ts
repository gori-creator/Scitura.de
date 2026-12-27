/** „Pascal’sches Dreieck“: Zeile für Zeile bauen, jede Zahl mit ihren Wegen. */
import { textOn, withAlpha, type Rect } from '../../../sim-core';
import type { Card, Row } from './cards';
import { holdFormulas as keep } from './notation';
import { binomialCoefficient, nthPath, pathText } from './model';
import { box, disc, label, sup, times, woodBoard, type View } from './ui';

export interface TriState {
  rows: number;
  /** Gewähltes Feld: Zeile und Platz. */
  z: number;
  k: number;
  /** Schon gefüllte Felder (zeilenweise gezählt). */
  built: number;
  veiled: boolean;
}

export const cellCount = (rows: number): number => ((rows + 1) * (rows + 2)) / 2;
const cellAt = (index: number): [number, number] => {
  let z = 0;
  while (cellCount(z) <= index) z++;
  return [z, index - (z * (z + 1)) / 2];
};

export function drawTri(v: View, r: Rect, s: TriState): void {
  if (r.w < 80 || r.h < 80) return;
  const g = v.g;
  const th = v.th;
  woodBoard(v, r);
  const rows = s.rows;
  const full = s.built >= cellCount(rows);
  const [cz, ck] = full ? [s.z, s.k] : cellAt(Math.max(0, s.built - 1));
  const sums = r.w >= 520;
  const left = r.w >= 420 ? 46 : 8;
  const right = sums ? 92 : 8;
  const foot = 38;
  const cw = Math.min((r.w - left - right - 8) / (rows + 1), 80);
  const ch = Math.min((r.h - foot - 16) / (rows + 1), cw * 0.95);
  const rad = Math.max(3, Math.min(cw * 0.48, ch * 0.53, 30));
  const cx = r.x + left + (r.w - left - right) / 2;
  const top = r.y + 8 + Math.max(0, (r.h - foot - 16 - ch * (rows + 1)) / 2);
  const pos = (z: number, k: number): [number, number] => [cx + (k - z / 2) * cw, top + z * ch + ch / 2];
  const onPath = (z: number, k: number) => z <= cz && k <= ck && z - k <= cz - ck;
  const blue = th.series[0]!;

  // Verbindungen aller Wege zum gewählten Feld
  g.save();
  g.strokeStyle = withAlpha(blue, 0.8);
  g.lineWidth = Math.max(2, rad * 0.22);
  g.beginPath();
  for (let z = 0; z < cz; z++) {
    for (let k = 0; k <= z; k++) {
      for (const d of [0, 1]) {
        if (!onPath(z, k) || !onPath(z + 1, k + d)) continue;
        g.moveTo(...pos(z, k));
        g.lineTo(...pos(z + 1, k + d));
      }
    }
  }
  g.stroke();
  g.restore();

  const parents = cz > 0 ? [ck - 1, ck].filter((k) => k >= 0 && k <= cz - 1) : [];
  for (let z = 0; z <= rows; z++) {
    for (let k = 0; k <= z; k++) {
      const index = (z * (z + 1)) / 2 + k;
      const [x, y] = pos(z, k);
      const shown = index < s.built;
      const chosen = z === cz && k === ck;
      const parent = z === cz - 1 && parents.includes(k);
      disc(g, x + 1, y + 2, rad, 'rgba(0,0,0,0.22)');
      const fill = chosen ? blue : parent ? th.series[4]! : th.bg;
      disc(g, x, y, rad, fill);
      if (!chosen && !parent && onPath(z, k)) disc(g, x, y, rad, withAlpha(blue, 0.24));
      g.lineWidth = 1.2;
      g.strokeStyle = withAlpha(th.text, shown ? 0.25 : 0.12);
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.stroke();
      if (shown) {
        const text = chosen && s.veiled ? '?' : v.fmt.num(binomialCoefficient(z, k), 0);
        label(v, text, x, y + 0.5, rad * 1.94, { size: Math.min(19, rad * 0.95), weight: chosen || parent ? 800 : 650, color: fill === th.bg ? th.text : textOn(fill, th) });
      }
      v.hit(`cell:${z}:${k}`, { x: x - cw / 2, y: y - ch / 2, w: cw, h: ch }, v.say(`Zeile ${z}, Platz ${k}`, `row ${z}, place ${k}`));
    }
    const y = top + z * ch + ch / 2;
    const chip = Math.min(18, ch - 1);
    if (left > 20) {
      box(v, { x: r.x + 6, y: y - chip / 2, w: 40, h: chip }, 6, withAlpha(th.bg, 0.85));
      label(v, `n = ${z}`, r.x + 26, y + 0.5, 38, { size: Math.min(12, chip * 0.75), weight: 650, color: th.muted });
    }
    if (sums && cellCount(z) <= s.built) {
      box(v, { x: r.x + r.w - 88, y: y - chip / 2, w: 82, h: chip }, 6, withAlpha(th.bg, 0.85));
      label(v, `Σ ${s.veiled ? '?' : v.fmt.num(2 ** z, 0)}`, r.x + r.w - 47, y + 0.5, 78, { size: Math.min(13, chip * 0.75), weight: 700 });
    }
  }
  // Rechenzeile zum gewählten bzw. gerade entstehenden Feld
  const value = s.veiled ? '?' : v.fmt.num(binomialCoefficient(cz, ck), 0);
  const calc = parents.length === 2 ? `${v.fmt.num(binomialCoefficient(cz - 1, ck - 1), 0)} + ${v.fmt.num(binomialCoefficient(cz - 1, ck), 0)} = ${value}` : v.say(`Rand: nur 1 Weg`, `Edge: only 1 path`);
  const bar = { x: r.x + 10, y: r.y + r.h - foot + 4, w: r.w - 20, h: foot - 10 };
  box(v, bar, 8, withAlpha(th.bg, 0.9));
  label(v, v.say(`„${cz} über ${ck}“:  ${calc}`, `“${cz} choose ${ck}”:  ${calc}`), bar.x + bar.w / 2, bar.y + bar.h / 2 + 0.5, bar.w - 12, { size: 15, weight: 800 });
}

/** „(6 · 5) ÷ (2 · 1)“ für „6 über 2“. */
export function factorText(n: number, k: number, lang = 'de'): string {
  const m = Math.min(k, n - k);
  if (m === 0) return '1';
  const chain = (from: number) => (m > 4 ? `${from} ${times(lang)} ${from - 1} ${times(lang)} … ${times(lang)} ${from - m + 1}` : Array.from({ length: m }, (_, i) => from - i).join(` ${times(lang)} `));
  return m === 1 ? String(n) : `(${chain(n)}) ÷ (${chain(m)})`;
}

export function triCards(v: View, s: TriState, wide: boolean): Card[] {
  const th = v.th;
  const full = s.built >= cellCount(s.rows);
  const [z, k] = full ? [s.z, s.k] : cellAt(Math.max(0, s.built - 1));
  const c = binomialCoefficient(z, k);
  const value = s.veiled ? '?' : v.fmt.num(c, 0);
  const max = wide ? 12 : 4;
  const list = Array.from({ length: Math.min(c, max) }, (_, i) => pathText(nthPath(z, k, i))).join('  ');
  const rows: Row[] = [{ text: keep(v.say(`„${z} über ${k}“ = ${value}`, `“${z} choose ${k}” = ${value}`)), big: true }];
  if (!s.veiled && z > 0) {
    if (wide) rows.push({ text: keep(`${factorText(z, k, v.lang)} = ${value}`), bold: true });
    rows.push({ text: v.say(`${value} ${c === 1 ? 'Weg' : 'Wege'} mit ${k}-mal R in ${z} Reihen:`, `${value} ${c === 1 ? 'path' : 'paths'} with R ${k} times in ${z} rows:`), muted: true });
    rows.push({ text: list + (c > max ? '  …' : '') });
  }
  const sum: Row[] = [{ text: keep(v.say(`Zeile ${z} zusammen: 2${sup(z)} = ${s.veiled ? '?' : v.fmt.num(2 ** z, 0)}`, `Row ${z} in total: 2${sup(z)} = ${s.veiled ? '?' : v.fmt.num(2 ** z, 0)}`)), bold: true }];
  if (!wide) return [{ title: v.say('Wege zum Feld', 'Paths to the cell'), color: th.series[0]!, rows: [...rows, ...sum] }];
  sum.push({ text: v.say('Jede Zeile hat doppelt so viele Wege wie die vorige: An jedem Nagel geht es nach links oder rechts.', 'Each row has twice as many paths as the one before: at every peg it goes left or right.'), muted: true });
  return [
    { title: v.say('Wege zum Feld', 'Paths to the cell'), color: th.series[0]!, rows },
    { title: v.say('Zeilensumme', 'Row sum'), color: th.series[4]!, rows: sum },
  ];
}
