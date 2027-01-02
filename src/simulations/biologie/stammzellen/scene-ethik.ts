/** Ansicht „Abwägen“: Argumente Werten zuordnen und selbst gewichten. Es wird nichts bewertet. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chipRow, fit, frame, label, loc, photo, split, type PanelView } from '../../../sim-core/bio';
import { blob, palette } from './draw';
import { assignments, CARDS, countValue, VALUES } from './model';
import { ARGUMENTS, LAW, VALUE } from './names';
import { block, height } from './ui';

export interface EthikState {
  k: number;
  o: string;
  weights: readonly number[];
}

const COLOR = [4, 1, 0, 2] as const;

/** Tank für flüssigen Stickstoff */
function dewar(v: PanelView, r: Rect): void {
  if (photo(v, 'stickstoff', r)) return;
  const g = v.g;
  const p = palette(v);
  const w = Math.min(r.w, r.h * 0.75);
  const x = r.x + (r.w - w) / 2;
  const steel = g.createLinearGradient(x, 0, x + w, 0);
  steel.addColorStop(0, '#8d98a8');
  steel.addColorStop(0.35, '#e8edf4');
  steel.addColorStop(1, '#707b8c');
  g.fillStyle = steel;
  roundRect(g, x, r.y + r.h * 0.22, w, r.h * 0.78, 10);
  g.fill();
  roundRect(g, x + w * 0.22, r.y + r.h * 0.08, w * 0.56, r.h * 0.18, 5);
  g.fill();
  for (const dx of [0.36, 0.5, 0.66]) blob(v, x + w * dx, r.y + r.h * 0.05, w * 0.12, r.h * 0.05, mixColor(v.th.series[0]!, p.base, 0.8));
}

export function drawEthics(v: PanelView, r: Rect, s: EthikState): void {
  const f = frame(r);
  const [main, side] = split(r, f, 0.62, 0.62);
  const o = assignments(s.o);
  // am Handy ist die Rechtslage eine eigene Karte (Nr. 7), die Gewichte stehen darunter
  const law = f.narrow && s.k > CARDS;
  const i = Math.min(s.k, CARDS) - 1;
  card(v, main, v.th.series[4]);
  const top = cardTitle(v, main, T(v, 'Abwägen: Forschung an Embryonen', 'Weighing up: embryo research'), v.th.series[4], T(v, 'Abwägen', 'Weighing up'));
  const x = main.x + 12;
  const w = main.w - 24;
  const bottom = main.y + main.h - 8;
  const nav = Array.from({ length: CARDS }, (_, n) => {
    const t = `${n + 1}${o[n] !== '-' ? ' ✓' : ''}`;
    return { id: `k-${n + 1}`, name: { de: t, en: t }, on: !law && n === i, color: v.th.series[4]! };
  });
  if (f.narrow) nav.push({ id: 'k-7', name: { de: '§', en: '§' }, on: law, color: v.th.series[4]! });
  let y = top + chipRow(v, x, top, w, nav, nav.length) + 8;

  const note = T(v, 'Hier wird nichts bewertet. Wie du gewichtest, ist deine Entscheidung. Begründe sie.', 'Nothing is judged here. How you weigh is your decision. Give your reasons.');
  const lawText = (lx: number, ly: number, lw: number, end: number) => {
    let ty = block(v, T(v, 'Rechtslage in Deutschland (Stand Januar 2027)', 'Law in Germany (as of January 2027)'), lx, ly, lw, end, { size: 14, weight: 700 });
    LAW.forEach((entry) => {
      if (end - ty < 16) return;
      blob(v, lx + 3, ty + 8, 3, 3, v.th.series[4]!);
      ty = block(v, loc(v, entry), lx + 12, ty, lw - 12, end, { size: 12.5, gap: 6 });
    });
    return ty;
  };
  const weights = (wx: number, wy: number, ww: number, end: number) => {
    label(v, T(v, 'Deine Gewichtung (0 bis 5)', 'Your weighting (0 to 5)'), wx, wy + 4, { size: 13.5, weight: 700 });
    const y0 = wy + 16;
    const row = Math.min(44, (end - y0) / VALUES.length);
    VALUES.forEach((val, n) => {
      const color = v.th.series[COLOR[n]!]!;
      const cy = y0 + n * row + row / 2;
      const name = loc(v, VALUE[val]);
      const dots = Math.min(30, (ww * 0.48) / 5);
      const dx = wx + ww - 5 * dots;
      const count = countValue(o, n);
      const sub = `${count} ${count === 1 ? T(v, 'Argument', 'argument') : T(v, 'Argumente', 'arguments')}`;
      label(v, name, wx, cy - (row >= 30 ? 7 : 0), { size: fit(v, name, 13, dx - wx - 8) });
      if (row >= 30) label(v, sub, wx, cy + 9, { size: 11.5, color: v.th.muted });
      for (let k = 1; k <= 5; k++) {
        const px = dx + (k - 0.5) * dots;
        const rad = Math.min(dots * 0.36, row * 0.4);
        blob(v, px, cy, rad, rad, k <= s.weights[n]! ? color : mixColor(v.th.muted, palette(v).base, 0.75));
        // ein Tipp auf den letzten gefüllten Punkt setzt eins zurück, so ist auch 0 möglich
        const value = s.weights[n] === k ? k - 1 : k;
        v.hit(`g-${n}-${value}`, { x: px - dots / 2, y: cy - row / 2, w: dots, h: row }, T(v, `${VALUE[val].de}: Gewicht ${value}`, `${VALUE[val].en}: weight ${value}`));
      }
    });
  };

  if (law) lawText(x, y + 4, w, bottom);
  else {
  // die Argumentkarte; bei den übrigen Embryonen mit Foto zur Aufbewahrung
  const picture = s.k === 4;
  const pw = picture ? Math.min(84, w * 0.24) : 0;
  const tw = w - 24 - (picture ? pw + 8 : 0);
  const text = loc(v, ARGUMENTS[i]!);
  const caption = T(v, 'Foto: Gefäß für flüssigen Stickstoff. So werden Zellen und Embryonen tiefgekühlt aufbewahrt.', 'Photo: liquid nitrogen container. Cells and embryos are stored deep-frozen this way.');
  const th = height(v, text, tw, 14.5, 600);
  const h = picture ? Math.max(96, th + height(v, caption, tw, 11.5) + 26) : Math.max(70, th + 22);
  roundRect(v.g, x + 2, y + 4, w, h, 12);
  v.g.fillStyle = withAlpha('#000000', v.th.dark ? 0.3 : 0.08);
  v.g.fill();
  roundRect(v.g, x, y, w, h, 12);
  v.g.fillStyle = mixColor(v.th.series[4]!, palette(v).base, v.th.dark ? 0.82 : 0.9);
  v.g.fill();
  v.g.strokeStyle = v.th.series[4]!;
  v.g.lineWidth = 1.4;
  v.g.stroke();
  const after = block(v, text, x + 12, y + 11, tw, y + h - 4, { size: 14.5, weight: 600, gap: 4 });
  if (picture) {
    block(v, caption, x + 12, after, tw, y + h - 3, { size: 11.5, color: v.th.muted });
    dewar(v, { x: x + w - pw - 8, y: y + 6, w: pw, h: h - 12 });
  }
  y += h + 8;

  label(v, T(v, 'Auf welchen Wert stützt es sich vor allem?', 'Which value does it mainly rest on?'), x, y + 8, { size: fit(v, T(v, 'Auf welchen Wert stützt es sich vor allem?', 'Which value does it mainly rest on?'), 13, w), color: v.th.muted });
  y += 20;
  y += chipRow(v, x, y, w, VALUES.map((val, n) => ({ id: `o-${n}`, name: VALUE[val], on: o[i] === String(n + 1), color: v.th.series[COLOR[n]!]! })), 2) + 12;
    if (!f.narrow) weights(x, y, w, bottom);
  }

  card(v, side);
  const sx = side.x + f.inner;
  const sw = side.w - 2 * f.inner;
  const end = side.y + side.h - 10;
  const noteH = height(v, note, sw, 12.5) + 6;
  if (f.narrow) weights(sx, side.y + 12, sw, end - noteH);
  else lawText(sx, side.y + 12, sw, end - noteH);
  block(v, note, sx, end - noteH + 2, sw, end, { size: 12.5, color: v.th.muted });
}
