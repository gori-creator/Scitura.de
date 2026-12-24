/**
 * Ansicht „Allgemeine Form“: x² + y² + Dx + Ey + F = 0 schrittweise quadratisch
 * ergänzen. Die ersten Schritte zeigen die Ergänzung als Flächenbild, der
 * letzte den Kreis – oder einen Punkt oder gar nichts.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, nf, panel, pt, rows, text, titleRow, veiledLine, type Line, type Message, type View } from './common';
import { generalEq, rootText, squaresEq, term } from './formulas';
import { complete, type Completed } from './model';
import { boundsOf, dot, drawPlane, ring, type Plane } from './plane';
import { drawTiles, type ImageKey } from './tiles';

export interface FormState {
  D: number;
  E: number;
  F: number;
  /** Schritt 0–3 */
  step: number;
}
export const LAST_STEP = 3;

export function formMessage(v: View, s: FormState): Message {
  const k = complete(s.D, s.E, s.F);
  if (s.step < LAST_STEP) {
    const t = [
      v.say('Ausgangsgleichung. Mit „Weiter“ oder Abspielen geht es Schritt für Schritt zur Mittelpunktsform.', 'Starting equation. “Next step” or play leads to the centre-radius form step by step.'),
      v.say('Sortiere: alle x-Terme zusammen, alle y-Terme zusammen, die Zahl auf die rechte Seite.', 'Sort: collect the x terms and the y terms, move the number to the right.'),
      v.say('Ergänze (D/2)² und (E/2)² auf beiden Seiten, dann wird jede Gruppe ein Quadrat.', 'Add (D/2)² and (E/2)² on both sides, then each group becomes a square.'),
    ];
    return { tone: 'info', text: t[s.step]! };
  }
  if (v.veiled) return { tone: 'info', text: v.say('Bestimme selbst die rechte Seite. Ist sie positiv, null oder negativ?', 'Work out the right side yourself. Is it positive, zero or negative?') };
  if (k.kind === 'circle') return { tone: 'ok', text: v.say(`Rechte Seite ${nf(v, k.q, 4)} > 0: ein Kreis um M${pt(v, [k.a, k.b])} mit r ${rootText(v, k.q)}.`, `Right side ${nf(v, k.q, 4)} > 0: a circle about M${pt(v, [k.a, k.b])} with r ${rootText(v, k.q)}.`) };
  if (k.kind === 'point') return { tone: 'no', text: v.say(`Rechte Seite 0: Nur der Punkt M${pt(v, [k.a, k.b])} erfüllt die Gleichung. Das ist kein Kreis.`, `Right side 0: only the point M${pt(v, [k.a, k.b])} satisfies the equation. That is not a circle.`) };
  return { tone: 'no', text: v.say(`Rechte Seite ${nf(v, k.q, 4)} < 0: Eine Summe von Quadraten ist nie negativ, es gibt keinen Punkt.`, `Right side ${nf(v, k.q, 4)} < 0: a sum of squares is never negative, there is no point.`) };
}

export function formResult(v: View, s: FormState): string {
  const k = complete(s.D, s.E, s.F);
  if (k.kind === 'circle') return v.say(`Kreis um M${pt(v, [k.a, k.b])}, r ${rootText(v, k.q)}`, `circle about M${pt(v, [k.a, k.b])}, r ${rootText(v, k.q)}`);
  if (k.kind === 'point') return v.say(`nur der Punkt ${pt(v, [k.a, k.b])}`, `only the point ${pt(v, [k.a, k.b])}`);
  return v.say('leere Menge', 'empty set');
}

const signed = (v: View, k: number) => (k < 0 ? `− ${nf(v, -k, 4)}` : `+ ${nf(v, k, 4)}`);
/** „(x^2 − 4x)“ */
const group = (v: View, name: string, k: number) => `(${name}^2${term(v, k, name)})`;

function cardLines(v: View, s: FormState, k: Completed): Line[] {
  const { D, E, F, step } = s;
  const c = v.th.series[0]!;
  const out: Line[] = [{ s: v.say('Ausgang:', 'Start:') }, { s: `$${generalEq(v, D, E, F)}$`, weight: 700, color: c }];
  if (v.veiled) return [...out, veiledLine(v)];
  if (step >= 1) {
    out.push({ s: v.say('1. Gruppen bilden:', '1. Group:'), gap: 6 });
    out.push({ s: `$${group(v, 'x', D)} + ${group(v, 'y', E)} = ${nf(v, -F, 4)}$` });
  }
  if (step >= 2) {
    const hx = (D / 2) ** 2;
    const hy = (E / 2) ** 2;
    out.push({ s: v.say(`2. Ergänzen: (D/2)² = ${nf(v, hx, 4)}, (E/2)² = ${nf(v, hy, 4)}`, `2. Complete: (D/2)² = ${nf(v, hx, 4)}, (E/2)² = ${nf(v, hy, 4)}`), gap: 6 });
    out.push({ s: `$(x^2${term(v, D, 'x')}${term(v, hx, '')}) + (y^2${term(v, E, 'y')}${term(v, hy, '')})$` });
    out.push({ s: `$= ${nf(v, -F, 4)} ${signed(v, hx)} ${signed(v, hy)}$` });
  }
  if (step >= LAST_STEP) {
    out.push({ s: v.say('3. Quadrate schreiben:', '3. Write as squares:'), gap: 6 });
    out.push({ s: `$${squaresEq(v, k.a, k.b, k.q)}$`, weight: 700, color: c });
    out.push({ s: k.kind === 'circle' ? v.say(`M${pt(v, [k.a, k.b])}, r ${rootText(v, k.q)}`, `M${pt(v, [k.a, k.b])}, r ${rootText(v, k.q)}`) : k.kind === 'point' ? v.say('Nur ein Punkt.', 'Only a point.') : v.say('Keine Lösung (leere Menge).', 'No solution (empty set).'), weight: 700 });
  }
  return out;
}

/**
 * Flächenbild zu x² + Dx: ein Quadrat mit Seite x und zwei Streifen der Breite
 * |D|/2. Für D > 0 fehlt die Ecke zum großen Quadrat, für D < 0 wird sie beim
 * Abschneiden beider Streifen doppelt entfernt.
 */
function completionPicture(v: View, r: Rect, letter: string, D: number, color: string, reveal: boolean): void {
  const k = Math.abs(D) / 2;
  const caption = D === 0 ? `$${letter}^2$` : `$${letter}^2${term(v, D, letter)}$`;
  text(v, caption, r.x + r.w / 2, r.y + 16 + Math.max(0, (r.h - 52 - Math.max(20, Math.min(r.w - 36, r.h - 52))) / 2), { size: 14, weight: 700, align: 'center' });
  const side = Math.max(20, Math.min(r.w - 36, r.h - 52));
  // Seite „x“ entspricht einem festen Anteil; der Streifen wächst mit |D|/2
  const share = k === 0 ? 0 : 0.18 + 0.2 * Math.min(1, k / 6);
  const strip = side * share;
  const inner = side - strip;
  const x0 = r.x + (r.w - side) / 2;
  const y0 = r.y + 30 + Math.max(0, (r.h - 52 - side) / 2);
  const g = v.g;
  const rect = (x: number, y: number, w: number, h: number, fill: number, dash = false, c = color) => {
    g.save();
    roundRect(g, x, y, w, h, 2);
    g.fillStyle = withAlpha(c, fill);
    g.fill();
    g.strokeStyle = c;
    g.lineWidth = 1.5;
    if (dash) g.setLineDash([4, 3]);
    g.stroke();
    g.restore();
  };
  const label = (s: string, x: number, y: number, w: number) => {
    if (w >= 24) text(v, s, x, y, { size: 13, weight: 700, align: 'center', base: 'middle' });
  };
  if (k === 0) {
    rect(x0, y0, side, side, 0.18);
    label(`$${letter}^2$`, x0 + side / 2, y0 + side / 2, side);
    return;
  }
  const kk = nf(v, k, 4);
  const strips = `${k === 1 ? '' : kk}${letter}`;
  if (D > 0) {
    rect(x0, y0, inner, inner, 0.2);
    rect(x0 + inner, y0, strip, inner, 0.34);
    rect(x0, y0 + inner, inner, strip, 0.34);
    rect(x0 + inner, y0 + inner, strip, strip, reveal ? 0.5 : 0.05, true, v.th.series[1]!);
    label(`$${letter}^2$`, x0 + inner / 2, y0 + inner / 2, inner);
    label(strips, x0 + inner + strip / 2, y0 + inner / 2, strip);
    label(strips, x0 + inner / 2, y0 + inner + strip / 2, strip);
    label(reveal ? `$${kk}^2$` : '?', x0 + inner + strip / 2, y0 + inner + strip / 2, strip);
  } else {
    rect(x0, y0, side, side, 0.04, true);
    rect(x0, y0, inner, inner, 0.28);
    // beide Streifen über die ganze Seite: die Ecke wird doppelt abgezogen
    rect(x0 + inner, y0, strip, side, 0.12, false, v.th.series[3]!);
    rect(x0, y0 + inner, side, strip, 0.12, false, v.th.series[3]!);
    rect(x0 + inner, y0 + inner, strip, strip, reveal ? 0.5 : 0.05, true, v.th.series[1]!);
    label(`$(${letter} − ${kk})^2$`, x0 + inner / 2, y0 + inner / 2, inner);
    label(`−${strips}`, x0 + inner + strip / 2, y0 + inner / 2, strip);
    label(`−${strips}`, x0 + inner / 2, y0 + inner + strip / 2, strip);
    label(reveal ? `$+${kk}^2$` : '?', x0 + inner + strip / 2, y0 + inner + strip / 2, strip);
  }
  const note = D > 0 ? v.say(`Seite ${letter} + ${kk}`, `side ${letter} + ${kk}`) : v.say(`Seite ${letter} − ${kk}`, `side ${letter} − ${kk}`);
  if (y0 + side + 18 <= r.y + r.h) text(v, note, x0 + side / 2, y0 + side + 14, { size: 12, color: v.th.muted, align: 'center' });
}

const TILES: [ImageKey, ImageKey][] = [
  ['rad', 'geodreieck'],
  ['geodreieck', 'pizza'],
  ['pizza', 'teller'],
  ['cd', 'reifen'],
];

export function drawFormView(v: View, r: Rect, s: FormState, pl: Plane): void {
  const k = complete(s.D, s.E, s.F);
  titleRow(v, v.say('Quadratische Ergänzung', 'Completing the square'), r.w, `${v.say('Schritt', 'step')} ${s.step} ${v.say('von', 'of')} ${LAST_STEP}`);
  const bottom = footer(v, r, formMessage(v, s));
  const a = areas(v, r, bottom, 0.4);
  drawTiles(v, a.tiles, TILES[s.step]!);
  if (s.step >= LAST_STEP && !v.veiled) {
    if (k.kind === 'empty') {
      panel(v, a.plot, 0.04);
      text(v, '∅', a.plot.x + a.plot.w / 2, a.plot.y + a.plot.h / 2 - 8, { size: 56, weight: 700, align: 'center', base: 'middle', color: v.th.series[1]! });
      text(v, v.say('Kein Punkt erfüllt die Gleichung.', 'No point satisfies the equation.'), a.plot.x + a.plot.w / 2, a.plot.y + a.plot.h / 2 + 34, { size: 13, align: 'center', color: v.th.muted });
    } else {
      const c = { a: k.a, b: k.b, r: k.r };
      drawPlane(v, pl, a.plot, boundsOf([c], []), () => {
        ring(pl, c, v.th.series[0]!, { fill: 0.08 });
        dot(pl, [k.a, k.b], 'M', v.th.series[0]!, [9, -9], k.kind === 'point' ? 6 : 4.5);
      });
    }
  } else if (v.veiled) {
    // das Flächenbild nennt die Seiten x + D/2 und würde den Mittelpunkt verraten
    panel(v, a.plot, 0.03);
    text(v, '(x − ?)² + (y − ?)² = ?', a.plot.x + a.plot.w / 2, a.plot.y + a.plot.h / 2, { size: 18, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
  } else {
    panel(v, a.plot, 0.03);
    const half = a.plot.w / 2;
    completionPicture(v, { x: a.plot.x, y: a.plot.y + 4, w: half, h: a.plot.h - 8 }, 'x', s.D, v.th.series[0]!, s.step >= 2);
    completionPicture(v, { x: a.plot.x + half, y: a.plot.y + 4, w: half, h: a.plot.h - 8 }, 'y', s.E, v.th.series[2]!, s.step >= 2);
  }
  rows(v, a.card, cardLines(v, s, k));
}
