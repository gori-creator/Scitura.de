/** Ansicht „Bündeln“: Gegenstände in Päckchen, Kisten und große Kisten. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { areas, fitSize, footer, panel, paragraph, pl, sub, text, titleRow, type Base, type Message, type View } from './common';
import { bundle, toBase } from './model';
import { big } from './num';
import { drawTiles, type ImageKey } from './tiles';

export interface BundleState {
  base: number;
  n: number;
  step: number;
}

const TILES: Record<number, [ImageKey, ImageKey]> = {
  2: ['bausteine', 'perlen'],
  5: ['kerbholz', 'muenzen'],
  8: ['paeckchen', 'holzkiste'],
  10: ['eierkarton', 'holzkiste'],
  12: ['flaschenkasten', 'eierpalette'],
};

export const LEVEL_NAMES: readonly (readonly [string, string, string, string])[] = [
  ['Einzelne', 'Einzelne', 'singles', 'single'],
  ['Päckchen', 'Päckchen', 'packets', 'packet'],
  ['Kisten', 'Kiste', 'crates', 'crate'],
  ['große Kisten', 'große Kiste', 'big crates', 'big crate'],
];

const levelName = (b: Base, k: number, n: number): string => {
  const [many, one, enMany, enOne] = LEVEL_NAMES[k]!;
  return b.say(pl(n, one, many), pl(n, enOne, enMany));
};

export function bundleMessage(b: Base, s: BundleState): Message {
  const r = bundle(s.n, s.base, s.step);
  if (r.steps === 0) return { tone: 'info', text: b.say(`${s.n} Dinge liegen einzeln da. Spiele ab: Immer ${s.base} werden zu einem Päckchen.`, `${s.n} objects lie loose. Press play: every ${s.base} become one packet.`) };
  const top = r.steps === 3;
  if (b.veiled) return { tone: 'info', text: b.say(`Bündle selbst: Immer ${s.base} werden zu einem Päckchen.`, `Do the grouping yourself: every ${s.base} become one packet.`) };
  return {
    tone: 'info',
    text: b.say(
      top ? `Fertig gebündelt. Die Anzahlen sind die Ziffern zur Basis ${s.base}. Die Menge bleibt ${s.n}, nur die Schreibweise ändert sich.` : `Immer ${s.base} einer Sorte werden zu 1 der nächsten. Die Menge bleibt dabei ${s.n}.`,
      top ? `Fully grouped. The counts are the digits in base ${s.base}. The amount stays ${s.n}, only the way of writing it changes.` : `Every ${s.base} of one kind become 1 of the next. The amount stays ${s.n}.`,
    ),
  };
}

export function bundleResult(b: Base, s: BundleState): string {
  const r = bundle(s.n, s.base, s.step);
  const parts = r.count.slice(0, r.steps + 1).map((c, k) => `${c} ${levelName(b, k, c)}`);
  const code = r.steps === 3 ? b.say(`, also ${toBase(s.n, s.base)}${sub(s.base)}`, `, so ${toBase(s.n, s.base)}${sub(s.base)}`) : '';
  return `${parts.reverse().join(', ')}${code}`;
}

/** Ein Bündel der Stufe k: Kästchen mit b Kindern (nur so fein wie erkennbar). */
function drawBundle(v: View, r: Rect, k: number, base: number): void {
  const g = v.g;
  const col = v.th.series[[0, 2, 3, 4][k]!]!;
  if (k === 0) {
    g.fillStyle = col;
    g.beginPath();
    g.arc(r.x + r.w / 2, r.y + r.h / 2, Math.max(1.5, Math.min(r.w, r.h) * 0.4), 0, Math.PI * 2);
    g.fill();
    return;
  }
  g.fillStyle = withAlpha(col, 0.16);
  g.strokeStyle = col;
  g.lineWidth = 1.2;
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(6, r.w / 5));
  g.fill();
  g.stroke();
  const cols = base === 12 ? 4 : base === 10 ? 5 : base === 8 ? 4 : base === 5 ? 3 : 2;
  const rows = Math.ceil(base / cols);
  const pad = Math.max(1, r.w * 0.07);
  const cw = (r.w - 2 * pad) / cols;
  const ch = (r.h - 2 * pad) / rows;
  if (Math.min(cw, ch) < 2.6) return;
  for (let i = 0; i < base; i++) {
    const m = Math.min(cw, ch) * 0.08;
    drawBundle(v, { x: r.x + pad + (i % cols) * cw + m, y: r.y + pad + Math.floor(i / cols) * ch + m, w: cw - 2 * m, h: ch - 2 * m }, k - 1, base);
  }
}

/** Beste Kantenlänge, damit `count` Quadrate in die Fläche passen. */
function cell(w: number, h: number, count: number, max: number): number {
  let s = max;
  while (s > 3 && Math.floor(w / s) * Math.floor(h / s) < count) s -= 0.5;
  return s;
}

export function drawBundles(v: View, r: Rect, s: BundleState): void {
  titleRow(v, v.say(`Bündeln zu je ${s.base}: ${s.n} Dinge`, `Grouping in ${s.base}s: ${s.n} objects`), r.w);
  const bottom = footer(v, r, bundleMessage(v, s));
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, TILES[s.base] ?? TILES[10]!);
  const m = a.main;
  // verdeckt: nur die losen Dinge (die Angabe), keine Bündel
  const res = bundle(s.n, s.base, v.veiled ? 0 : s.step);
  const levels = [3, 2, 1, 0].filter((k) => k <= res.steps);
  // Höhe nach Bedarf verteilen: größere Bündel brauchen mehr Platz
  const weight = levels.map((k) => (res.count[k] ? 1 + Math.min(3, (res.count[k]! * (k + 1)) / (k ? 6 : 40)) : 0.45));
  const total = weight.reduce((x, y) => x + y, 0);
  const sumH = v.compact ? 40 : 30;
  let y = m.y;
  const avail = m.h - sumH;
  levels.forEach((k, i) => {
    const h = (avail * weight[i]!) / total;
    const c = res.count[k]!;
    panel(v, { x: m.x, y: y + 1, w: m.w, h: h - 4 }, 0.035);
    const label = `${c} ${levelName(v, k, c)}${k ? v.say(` (je ${big(s.base ** k)})`, ` (${big(s.base ** k)} each)`) : ''}`;
    text(v, label, m.x + 8, y + 17, { size: fitSize(v, label, m.w - 16, 13, 700), weight: 700 });
    const area: Rect = { x: m.x + 8, y: y + 23, w: m.w - 16, h: h - 31 };
    if (c && area.h > 4) {
      const size = cell(area.w, area.h, c, k === 0 ? 30 : k === 1 ? 72 : k === 2 ? 120 : 170);
      const per = Math.max(1, Math.floor(area.w / size));
      for (let j = 0; j < c; j++) drawBundle(v, { x: area.x + (j % per) * size + size * 0.07, y: area.y + Math.floor(j / per) * size + size * 0.07, w: size * 0.86, h: size * 0.86 }, k, s.base);
    }
    y += h;
  });
  // Stellenschreibweise unten
  if (res.steps === 3 && !v.veiled) {
    const digits = toBase(s.n, s.base);
    // im Zehnersystem zeigt die Zerlegung mehr als „47 = 47“
    const terms = digits.split('').map((d, i) => `${d} · ${big(10 ** (digits.length - 1 - i))}`);
    const line = s.base === 10 ? `${s.n} = ${terms.join(' + ')}` : `${s.n} = ${digits}_{${s.base}}`;
    text(v, line, m.x + m.w / 2, y + (v.compact ? 24 : 21), { size: 17, weight: 700, align: 'center', color: v.th.series[1]! });
  } else paragraph(v, v.veiled ? v.say('Bündle selbst.', 'Do the grouping yourself.') : v.say('Die Menge ist immer dieselbe.', 'The amount is always the same.'), m.x, y + 6, m.w, { size: 12.5, color: v.th.muted, align: 'center' });
}
