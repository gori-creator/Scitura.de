/** Ansicht „Die Zahl φ“: Herleitung Schritt für Schritt und Flächenbild. */
import { withAlpha, type Rect } from '../../../sim-core';
import { wrap, areas, boxM, chip, drawM, fitSize, footer, frac, line, panel, paragraph, polygon, root, sup, text, titleRow, type Base, type M, type Message, type Txt, type View, L } from './common';
import { INV, PHI } from './model';
import { drawTiles } from './tiles';

export type Picture = 'quadrat' | 'rest';

export interface NumberState {
  step: number;
  picture: Picture;
}

export interface Step {
  title: Txt;
  math: M[];
  /** englische Schreibweise, wo sich die Zahl unterscheidet */
  mathEn?: M[];
}

export const STEPS: readonly Step[] = [
  { title: L('Die Bedingung', 'The condition'), math: [frac('a', 'b'), ' = ', frac('a + b', 'a')] },
  { title: L('Setze b = 1 und a = x', 'Set b = 1 and a = x'), math: [frac('x', '1'), ' = ', frac('x + 1', 'x')] },
  { title: L('Mal x auf beiden Seiten', 'Multiply both sides by x'), math: ['x', sup('2'), ' = x + 1'] },
  { title: L('Alles auf eine Seite', 'Move everything to one side'), math: ['x', sup('2'), ' − x − 1 = 0'] },
  { title: L('Lösungsformel (nur die positive Zahl)', 'Quadratic formula (positive root only)'), math: ['x = ', frac(['1 + ', root('5')], '2')] },
  { title: L('Die goldene Zahl', 'The golden ratio'), math: ['φ = ', frac(['1 + ', root('5')], '2'), ' ≈ 1,618'], mathEn: ['φ = ', frac(['1 + ', root('5')], '2'), ' ≈ 1.618'] },
];

export const MAX_STEP = STEPS.length;

/** Schritte mit Zahlen sind in Aufgabenlinks verdeckt. */
export const visibleSteps = (step: number, veiled: boolean): number => Math.max(1, Math.min(veiled ? 4 : MAX_STEP, step));

export function numberMessage(b: Base, s: NumberState): Message {
  const k = visibleSteps(s.step, b.veiled);
  const msgs: Txt[] = [
    L('Gesucht sind zwei Längen a und b, für die beide Brüche gleich groß sind.', 'We look for two lengths a and b for which both fractions are equal.'),
    L('Nur das Verhältnis zählt. Darum darf der kleine Teil 1 sein.', 'Only the ratio matters, so the smaller part may be 1.'),
    L('Aus der Bruchgleichung wird eine quadratische Gleichung.', 'The fraction equation turns into a quadratic equation.'),
    L('Jetzt passt die Lösungsformel für quadratische Gleichungen.', 'Now the quadratic formula applies.'),
    L('Die zweite Lösung (1 − √5) : 2 ist negativ und passt nicht zu einer Länge.', 'The second solution (1 − √5) : 2 is negative and cannot be a length.'),
    L('φ heißt goldene Zahl. Es gilt φ² = φ + 1 und 1 : φ = φ − 1.', 'φ is the golden ratio. We have φ² = φ + 1 and 1 : φ = φ − 1.'),
  ];
  const m = msgs[k - 1]!;
  return { text: b.say(m.de, m.en), tone: k === MAX_STEP ? 'ok' : 'info' };
}

export function numberResult(b: Base, s: NumberState): string {
  const n = (x: number) => b.fmt.fixed(x, 6);
  return s.picture === 'quadrat'
    ? b.say(`φ² = ${n(PHI * PHI)} = φ + 1`, `φ² = ${n(PHI * PHI)} = φ + 1`)
    : b.say(`1 : φ = ${n(INV)} = φ − 1`, `1 : φ = ${n(INV)} = φ − 1`);
}

export function drawNumber(v: View, r: Rect, s: NumberState): void {
  const bottom = footer(v, r, numberMessage(v, s));
  titleRow(v, v.say('Woher kommt die goldene Zahl?', 'Where does the golden ratio come from?'), r.w);
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, ['buch', 'karopapier']);
  const m = a.main;
  const k = visibleSteps(s.step, v.veiled);
  const listW = v.compact ? m.w : m.w * 0.46;
  const listH = v.compact ? m.h * 0.56 : m.h;
  drawSteps(v, { x: m.x, y: m.y, w: listW, h: listH }, k);
  const pic: Rect = v.compact ? { x: m.x, y: m.y + listH + 6, w: m.w, h: m.h - listH - 6 } : { x: m.x + listW + 10, y: m.y, w: m.w - listW - 10, h: m.h };
  if (s.picture === 'quadrat') drawSquarePicture(v, pic);
  else drawRestPicture(v, pic);
}

/** Alle bisherigen Schritte, untereinander; der neueste ist hervorgehoben. */
function drawSteps(v: View, r: Rect, k: number): void {
  if (v.compact) {
    drawColumns(v, r, k);
    return;
  }
  const size = v.compact ? 14 : 16;
  const items = STEPS.slice(0, k).map((st) => {
    const math = (v.lang === 'en' && st.mathEn) || st.math;
    const h = boxM(v, math, size);
    return { st, math, h: h.up + h.down + 20, up: h.up };
  });
  // Nicht alles passt: die ältesten Schritte weglassen
  let first = 0;
  let total = items.reduce((a, i) => a + i.h + 4, 0);
  while (total > r.h && first < items.length - 1) total -= items[first++]!.h + 4;
  // freien Platz gleichmäßig auf die Kästen verteilen
  const extra = Math.max(0, Math.min(22, (r.h - total) / Math.max(1, items.length - first)));
  let y = r.y;
  for (let i = first; i < items.length; i++) {
    const { st, math, h, up } = items[i]!;
    const active = i === k - 1;
    const box = h + extra;
    panel(v, { x: r.x, y, w: r.w, h: box }, active ? 0.07 : 0.03);
    if (active) {
      v.g.fillStyle = v.th.series[1]!;
      v.g.fillRect(r.x, y + 6, 3, box - 12);
    }
    const title = `${i + 1}. ${st.title[v.lang]}`;
    text(v, title, r.x + 10, y + 14 + extra / 4, { size: fitSize(v, title, r.w - 18, 12, 600), weight: 600, color: v.th.muted });
    drawM(v, math, r.x + 20, y + 19 + up + extra / 2, size);
    y += box + 4;
  }
}

/** Am Handy: Schritte 1 bis 3 links, 4 bis 6 rechts, damit alle sichtbar bleiben. */
function drawColumns(v: View, r: Rect, k: number): void {
  const w = (r.w - 6) / 2;
  const h = (r.h - 8) / 3;
  STEPS.slice(0, k).forEach((st, i) => {
    const x = r.x + (i < 3 ? 0 : w + 6);
    const y = r.y + (i % 3) * (h + 4);
    const active = i === k - 1;
    panel(v, { x, y, w, h }, active ? 0.07 : 0.03);
    if (active) {
      v.g.fillStyle = v.th.series[1]!;
      v.g.fillRect(x, y + 6, 3, h - 12);
    }
    const lines = wrap(v, `${i + 1}. ${st.title[v.lang]}`, w - 14, 12).slice(0, 2);
    lines.forEach((ln, n) => text(v, ln, x + 8, y + 14 + n * 14, { size: 12, weight: 600, color: v.th.muted }));
    const math = (v.lang === 'en' && st.mathEn) || st.math;
    let size = 15;
    while (size > 12 && boxM(v, math, size).w > w - 16) size -= 0.5;
    const box = boxM(v, math, size);
    const top = y + 6 + lines.length * 14;
    drawM(v, math, x + 10, top + (y + h - top - box.up - box.down) / 2 + box.up, size);
  });
}

/** φ² = φ + 1: Das Quadrat mit Seite φ besteht aus den Flächen φ und 1. */
function drawSquarePicture(v: View, r: Rect): void {
  const th = v.th;
  const side = Math.min(r.w - 90, r.h - 62);
  if (side < 60) return;
  const x = r.x + (r.w - side) / 2;
  const y = r.y + 24 + Math.max(0, (r.h - side - 62) / 2);
  const h1 = side / PHI; // Höhe 1
  polygon(v, rect(x, y, side, h1), { fill: withAlpha(th.series[0]!, 0.3), stroke: th.series[0]! });
  polygon(v, rect(x, y + h1, side, side - h1), { fill: withAlpha(th.series[3]!, 0.3), stroke: th.series[3]! });
  chip(v, v.say('Fläche φ', 'area φ'), x + side / 2, y + h1 / 2, { size: 14 });
  chip(v, v.say('Fläche 1', 'area 1'), x + side / 2, y + h1 + (side - h1) / 2, { size: 14 });
  text(v, 'φ', x + side / 2, y - 7, { size: 15, weight: 700, align: 'center' });
  text(v, '1', x - 12, y + h1 / 2 + 5, { size: 14, weight: 700, align: 'center' });
  if (side - h1 > 16) text(v, 'φ − 1', x + side + 4, y + h1 + (side - h1) / 2 + 4, { size: 12.5, weight: 700 });
  const cap: M[] = ['φ', sup('2'), ' = φ + 1'];
  drawM(v, cap, x + side / 2 - boxM(v, cap, 17).w / 2, y + side + 26, 17);
}

/** 1 : φ = φ − 1: Schneidet man das Quadrat ab, bleibt ein kleines ähnliches Rechteck. */
function drawRestPicture(v: View, r: Rect): void {
  const th = v.th;
  const w = Math.min(r.w - 30, (r.h - 70) * PHI);
  if (w < 80) return;
  const h = w / PHI;
  const x = r.x + (r.w - w) / 2;
  const y = r.y + 24 + Math.max(0, (r.h - h - 100) / 2);
  polygon(v, rect(x, y, h, h), { fill: withAlpha(th.series[0]!, 0.25), stroke: th.series[0]! });
  polygon(v, rect(x + h, y, w - h, h), { fill: withAlpha(th.series[1]!, 0.3), stroke: th.series[1]! });
  chip(v, v.say('Quadrat', 'square'), x + h / 2, y + h / 2, { size: 13 });
  text(v, '1', x - 9, y + h / 2 + 5, { size: 14, weight: 700, align: 'center' });
  text(v, '1', x + h / 2, y - 7, { size: 14, weight: 700, align: 'center' });
  text(v, 'φ − 1', x + h + (w - h) / 2, y - 7, { size: 13, weight: 700, align: 'center' });
  line(v, [x, y + h + 14], [x + w, y + h + 14], th.text, 1.2);
  line(v, [x, y + h + 9], [x, y + h + 19], th.text, 1.2);
  line(v, [x + w, y + h + 9], [x + w, y + h + 19], th.text, 1.2);
  text(v, 'φ', x + w / 2, y + h + 31, { size: 15, weight: 700, align: 'center' });
  const cap: M[] = [frac('1', 'φ'), ' = φ − 1'];
  const yc = y + h + 46;
  if (yc + 34 < r.y + r.h) drawM(v, cap, x + w / 2 - boxM(v, cap, 16).w / 2, yc + boxM(v, cap, 16).up - 8, 16);
  else paragraph(v, '1 : φ = φ − 1', x, y + h + 36, w, { align: 'center', size: 14, weight: 700 });
}

const rect = (x: number, y: number, w: number, h: number): [number, number][] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
