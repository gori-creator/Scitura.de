/** Ansicht „Schichten lesen“: zwei Bohrkerne gegeneinander schieben. */
import { clamp, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, loc, paragraph, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { indexIcon, pic } from './art';
import { coreOf, match, MAX_SHIFT, SEQUENCE, type Site } from './model';
import { INDEX } from './names';

/** Gesteinsfarben je Fundort: Gestein kann an jedem Ort anders aussehen */
const ROCKS: Record<Site, readonly string[]> = {
  '1': ['#b99c70', '#d3bd92', '#a8876a', '#c7ae80', '#d8c9a3'],
  '2': ['#a7a49c', '#c4c0b4', '#94918a', '#b5b1a6', '#d0ccc0'],
  '3': ['#c28f6e', '#d9ae89', '#ac7a60', '#cf9f7a', '#e2c0a0'],
  '4': ['#9ba688', '#b9c2a4', '#889374', '#abb595', '#c8d0b6'],
};
/** In der Falte: gleiche Farbe = gleiche Schicht */
const FOLD_COLOR: Record<number, string> = { 1: '#a8876a', 3: '#d3bd92', 4: '#b7b2a2' };

export function drawStrata(v: PanelView, r: Rect, a: Site, b: Site, shift: number, folded: boolean, set: (v: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [L0, R] = split(r, f, 0.63, 0.65);
  const left = coreOf(a, false);
  const right = coreOf(b, folded);
  const m = match(left, right, shift);
  card(v, L0, v.th.series[3]);
  cardTitle(v, L0, T(v, 'Zwei Bohrkerne vergleichen', 'Compare two drill cores'), v.th.series[3], T(v, 'Zwei Bohrkerne', 'Two drill cores'));
  const top = L0.y + 58;
  const bottom = L0.y + L0.h - 48;
  const rows = 5 + 2 * MAX_SHIFT;
  const sh = (bottom - top) / rows;
  const cw = Math.min(150, (L0.w - 60) * 0.38);
  const gap = Math.min(110, L0.w - 24 - 2 * cw);
  const xa = L0.x + (L0.w - 2 * cw - gap) / 2;
  const xb = xa + cw + gap;
  const yOf = (row: number) => bottom - (row + MAX_SHIFT + 1) * sh;
  const column = (x: number, core: readonly number[], site: Site, off: number, fold: boolean) => {
    core.forEach((idx, i) => {
      const y = yOf(i + off);
      const gr = g.createLinearGradient(x, 0, x + cw, 0);
      const col = fold ? FOLD_COLOR[idx]! : ROCKS[site][i % 5]!;
      gr.addColorStop(0, col);
      gr.addColorStop(0.45, col);
      gr.addColorStop(1, '#6f6455');
      g.fillStyle = gr;
      g.fillRect(x, y, cw, sh + 0.5);
      g.fillStyle = 'rgba(60,45,25,0.28)';
      for (let k = 0; k < 18; k++) g.fillRect(x + ((k * 41 + i * 17) % (cw - 6)) + 2, y + ((k * 23 + i * 11) % Math.max(4, sh - 5)) + 2, 2, 2);
      g.strokeStyle = 'rgba(50,38,22,0.75)';
      g.lineWidth = 1.2;
      g.strokeRect(x, y, cw, sh);
      const key = SEQUENCE[idx];
      if (key) indexIcon(v, key, x + cw / 2, y + sh / 2, Math.min(sh * 0.86, cw * 0.46));
    });
  };
  column(xa, left, a, 0, false);
  column(xb, right, b, shift, folded);
  // Verbindungen gleicher Leitfossilien
  g.save();
  g.strokeStyle = v.th.series[2]!;
  g.lineWidth = 3.5;
  for (const row of m.rows) {
    const y = yOf(row) + sh / 2;
    g.beginPath();
    g.moveTo(xa + cw + 3, y);
    g.lineTo(xb - 3, y);
    g.stroke();
    for (const x of [xa, xb]) g.strokeRect(x + 1.5, yOf(row) + 1.5, cw - 3, sh - 3);
  }
  g.restore();
  label(v, `${T(v, 'Fundort', 'Site')} ${a}`, xa + cw / 2, top - 9, { size: 13, weight: 700, align: 'center' });
  label(v, `${T(v, 'Fundort', 'Site')} ${b}`, xb + cw / 2, top - 9, { size: 13, weight: 700, align: 'center' });
  v.grab('kern', { x: xb, y: top, w: cw, h: bottom - top }, (_x, py) => {
    const mid = (right.length - 1) / 2;
    set(clamp(Math.round((bottom - py) / sh - 0.5 - MAX_SHIFT - mid), -MAX_SHIFT, MAX_SHIFT));
  });
  // Tasten zum Schieben
  const bw = Math.min(130, (L0.w - 34) / 2);
  [
    { d: -1, text: T(v, '▼ tiefer', '▼ lower') },
    { d: 1, text: T(v, '▲ höher', '▲ higher') },
  ].forEach((it, i) => {
    const q: Rect = { x: L0.x + L0.w / 2 - bw - 5 + i * (bw + 10), y: L0.y + L0.h - 40, w: bw, h: 31 };
    chip(v, q, it.text, false, v.th.series[0]!, 13.5);
    v.hit(`schieb-${it.d}`, q, `${T(v, 'rechten Kern', 'right core')} ${it.text.slice(2)}`);
  });

  card(v, R);
  const x = R.x + f.inner;
  const w = R.w - 2 * f.inner;
  let y = R.y + 10;
  const gaps = (s: Site) => s === '4';
  let text: string;
  if (folded) text = T(v, 'Die Schichten rechts sind gefaltet. Sie kommen doppelt vor, und oben ist nicht überall jünger.', 'The layers on the right are folded. They appear twice, and higher up is not always younger.');
  else if (m.common.length && m.hit === m.common.length) text = T(v, 'Passt! Schichten auf gleicher Höhe sind etwa gleich alt, auch wenn das Gestein anders aussieht.', 'It fits! Layers at the same height are about equally old, even if the rock looks different.');
  else if (gaps(a) || gaps(b)) text = T(v, 'Fundort 4 hat Lücken: Dort fehlen Schichten. Nicht alle Leitfossilien passen gleichzeitig.', 'Site 4 has gaps: layers are missing there. Not all index fossils fit at once.');
  else text = T(v, 'Schiebe den rechten Kern, bis gleiche Leitfossilien nebeneinander liegen.', 'Move the right core until equal index fossils lie side by side.');
  const count = T(v, `Gleiche Höhe: ${m.hit} von ${m.common.length} Leitfossil-Arten`, `Same height: ${m.hit} of ${m.common.length} index fossil kinds`);
  if (v.hide) {
    veil(v, { x, y, w, h: Math.min(90, R.h - 20) }, T(v, 'Passt es?', 'Does it fit?'));
    y += Math.min(90, R.h - 20) + 8;
  } else {
    label(v, count, x, y + 9, { size: fit(v, count, 14, w, 700), weight: 700 });
    y += 24;
    y += paragraph(v, text, x, y, w, { size: 13.5, maxH: f.narrow ? R.y + R.h - y - 40 : R.h * 0.3 }) + 10;
  }
  // Namen der Leitfossilien beider Kerne
  const kinds = [...new Set([...left, ...right].map((i) => SEQUENCE[i]).filter((k) => k !== null))];
  const cols = f.narrow ? 3 : 2;
  const cell = w / cols;
  const step = Math.min(30, Math.max(20, (R.y + R.h - y - 6) / Math.ceil(kinds.length / cols)));
  kinds.forEach((k, i) => {
    const cx = x + (i % cols) * cell;
    const cy = y + Math.floor(i / cols) * step;
    indexIcon(v, k!, cx + 17, cy + step / 2, Math.min(22, step - 2));
    const name = loc(v, INDEX[k!]);
    label(v, name, cx + 37, cy + step / 2, { size: fit(v, name, 12.5, cell - 38) });
  });
  if (f.narrow) return;
  y += Math.ceil(kinds.length / cols) * step + 10;
  const room = R.y + R.h - y - 28;
  if (room < 60) return;
  const box: Rect = { x, y, w, h: room };
  if (folded) foldSketch(v, box);
  else pic(v, 'gesteinsschichten', box);
  const cap = folded ? T(v, 'Liegende Falte mit Bohrung', 'Recumbent fold with borehole') : T(v, 'Schichten in einem Steinbruch', 'Layers in a quarry');
  label(v, cap, x + w / 2, R.y + R.h - 15, { size: fit(v, cap, 12, w), color: v.th.muted, align: 'center' });
}

/** Falte im Querschnitt: Kern der Falte innen, die Bohrung trifft außen liegende Schichten zweimal */
function foldSketch(v: PanelView, r: Rect): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.clip();
  g.fillStyle = withAlpha(v.th.text, 0.06);
  g.fillRect(r.x, r.y, r.w, r.h);
  const cy = r.y + r.h / 2;
  const nose = r.x + r.w * 0.86;
  [
    [4, 0.5],
    [3, 0.32],
    [1, 0.13],
  ].forEach(([idx, k]) => {
    const h = r.h * k! * 0.92;
    g.fillStyle = FOLD_COLOR[idx!]!;
    g.beginPath();
    g.moveTo(r.x, cy - h);
    g.lineTo(nose - h * 1.2, cy - h);
    g.bezierCurveTo(nose + h * 0.2, cy - h, nose + h * 0.2, cy + h, nose - h * 1.2, cy + h);
    g.lineTo(r.x, cy + h);
    g.fill();
    g.strokeStyle = 'rgba(50,38,22,0.7)';
    g.stroke();
  });
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(r.x + r.w * 0.35, r.y);
  g.lineTo(r.x + r.w * 0.35, r.y + r.h);
  g.stroke();
  g.restore();
}
