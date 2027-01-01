/**
 * Ansicht „Zwei Kreise“: Abstand der Mittelpunkte gegen r₁ + r₂ und |r₁ − r₂|,
 * die Differenz der beiden Gleichungen liefert die Potenzgerade.
 */
import type { Rect } from '../../../sim-core';
import { areas, eqs, footer, nf, pt, rows, titleRow, veiledLine, type Line, type Message, type View } from './common';
import { circleEq, implicitEq, rootText } from './formulas';
import { twoCircles, type Circle, type TwoCircles, type TwoKind } from './model';
import { boundsOf, dot, drawPlane, ring, type Plane } from './plane';
import { drawTiles, type ImageKey } from './tiles';
import { drawTable, tableHeight } from '../../../sim-core/math-board';

export interface TwoState {
  k1: Circle;
  k2: Circle;
}

export const TWO_NAME: Record<TwoKind, readonly [string, string]> = {
  apart: ['getrennt', 'separate'],
  touchOut: ['berühren außen', 'touch outside'],
  cut: ['schneiden sich', 'intersect'],
  touchIn: ['berühren innen', 'touch inside'],
  inside: ['einer im andern', 'one inside'],
  same: ['gleich', 'identical'],
  concentric: ['konzentrisch', 'concentric'],
};

export function twoMessage(v: View, s: TwoState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Vergleiche den Abstand der Mittelpunkte mit r₁ + r₂ und |r₁ − r₂|.', 'Compare the distance of the centres with r₁ + r₂ and |r₁ − r₂|.') };
  const q = twoCircles(s.k1, s.k2);
  const D = `${eqs(q.D)} ${nf(v, q.D)}`;
  const sum = nf(v, q.sum);
  const diff = nf(v, q.diff);
  const text: Record<TwoKind, [string, string]> = {
    apart: [`d ${D} > r₁ + r₂ = ${sum}: Die Kreise liegen getrennt, kein gemeinsamer Punkt.`, `d ${D} > r₁ + r₂ = ${sum}: the circles are separate.`],
    touchOut: [`d = r₁ + r₂ = ${sum}: Die Kreise berühren sich von außen.`, `d = r₁ + r₂ = ${sum}: the circles touch from outside.`],
    cut: [`|r₁ − r₂| = ${diff} < d ${D} < r₁ + r₂ = ${sum}: zwei Schnittpunkte.`, `|r₁ − r₂| = ${diff} < d ${D} < r₁ + r₂ = ${sum}: two intersection points.`],
    touchIn: [`d = |r₁ − r₂| = ${diff}: Die Kreise berühren sich von innen.`, `d = |r₁ − r₂| = ${diff}: the circles touch from inside.`],
    inside: [`d ${D} < |r₁ − r₂| = ${diff}: Ein Kreis liegt ganz im anderen.`, `d ${D} < |r₁ − r₂| = ${diff}: one circle lies inside the other.`],
    same: ['d = 0 und r₁ = r₂: Die Kreise sind gleich, unendlich viele gemeinsame Punkte.', 'd = 0 and r₁ = r₂: the circles coincide, infinitely many common points.'],
    concentric: ['d = 0 und r₁ ≠ r₂: gleicher Mittelpunkt, kein gemeinsamer Punkt.', 'd = 0 and r₁ ≠ r₂: same centre, no common point.'],
  };
  return { tone: q.points.length ? 'ok' : 'info', text: v.say(...text[q.kind]) };
}

export function twoResult(v: View, s: TwoState): string {
  const q = twoCircles(s.k1, s.k2);
  const points = q.points.map((p) => pt(v, p)).join(', ');
  return `${v.say(...TWO_NAME[q.kind])}${points ? `: ${points}` : ''}`;
}

function cardLines(v: View, s: TwoState, q: TwoCircles): Line[] {
  const { k1, k2 } = s;
  const out: Line[] = [
    { s: `$k_1: ${circleEq(v, k1)}$`, color: v.th.series[0], weight: 700 },
    { s: `$k_2: ${circleEq(v, k2)}$`, color: v.th.series[1], weight: 700 },
  ];
  if (v.veiled) return [...out, veiledLine(v)];
  out.push({ s: v.say(`Abstand d = $|M_1M_2|$ ${rootText(v, q.D2)}`, `distance d = $|M_1M_2|$ ${rootText(v, q.D2)}`), gap: 6 });
  out.push({ s: `$r_1 + r_2 = ${nf(v, q.sum)}$, $|r_1 − r_2| = ${nf(v, q.diff)}$` });
  if (q.radical) {
    out.push({ s: v.say('Gleichung (1) − Gleichung (2):', 'equation (1) − equation (2):'), gap: 6, color: v.th.series[2] });
    out.push({ s: `$${implicitEq(v, q.radical.u, q.radical.v, q.radical.w)}$`, weight: 700, color: v.th.series[2] });
  } else out.push({ s: v.say('d = 0: Beim Subtrahieren fallen x und y weg.', 'd = 0: subtracting removes x and y.'), gap: 6 });
  if (q.points.length) out.push({ s: q.points.map((p, i) => `S${q.points.length > 1 ? (i ? '₂' : '₁') : ''} ${q.points.every((x) => Math.abs(x[0] * 100 - Math.round(x[0] * 100)) < 1e-6 && Math.abs(x[1] * 100 - Math.round(x[1] * 100)) < 1e-6) ? '' : '≈ '}${pt(v, p)}`).join(', '), weight: 700, gap: 4 });
  else out.push({ s: q.kind === 'same' ? v.say('alle Punkte gemeinsam', 'all points common') : v.say('kein gemeinsamer Punkt', 'no common point'), weight: 700, gap: 4 });
  return out;
}

const TILES: Record<TwoKind, [ImageKey, ImageKey]> = {
  apart: ['teller', 'cd'],
  touchOut: ['wagenrad', 'reifen'],
  cut: ['reifen', 'wellen'],
  touchIn: ['ring', 'cd'],
  inside: ['dartscheibe', 'ring'],
  same: ['cd', 'teller'],
  concentric: ['dartscheibe', 'wellen'],
};

export function drawTwoView(v: View, r: Rect, s: TwoState, pl: Plane): void {
  const q = twoCircles(s.k1, s.k2);
  titleRow(v, v.say('Zwei Kreise', 'Two circles'), r.w, v.veiled ? '' : v.say(...TWO_NAME[q.kind]));
  const bottom = footer(v, r, twoMessage(v, s));
  const a = areas(v, r, bottom, 0.42);
  drawTiles(v, a.tiles, v.veiled ? ['reifen', 'cd'] : TILES[q.kind]);
  const [c1, c2, c3, c4] = [0, 1, 2, 3].map((i) => v.th.series[i]!) as [string, string, string, string];
  const { k1, k2 } = s;
  drawPlane(v, pl, a.plot, boundsOf([k1, k2], []), () => {
    const plot = pl.plot;
    ring(pl, k1, c1, { fill: 0.08 });
    ring(pl, k2, c2, { fill: 0.08 });
    if (q.kind !== 'same') plot.segment([k1.a, k1.b], [k2.a, k2.b], { color: v.th.muted, width: 1.6, dash: [5, 4] });
    if (q.radical && !v.veiled) {
      const { u, v: w, w: k } = q.radical;
      if (Math.abs(w) < 1e-9) plot.vline(k / u, { color: c3, width: 2 });
      else plot.line([0, k / w], [1, (k - u) / w], { color: c3, width: 2 });
    }
    if (!v.veiled) q.points.forEach((p, i) => dot(pl, p, q.points.length > 1 ? `S${i ? '₂' : '₁'}` : 'S', c4, [8, i ? 18 : -10], 5.5));
    dot(pl, [k1.a, k1.b], 'M_1', c1, [-8, 16]);
    dot(pl, [k2.a, k2.b], 'M_2', c2, [9, 16]);
  });
  const order: TwoKind[] = ['apart', 'touchOut', 'cut', 'touchIn', 'inside'];
  const tableH = tableHeight(5);
  const showTable = !v.veiled && a.card.h > tableH + 150;
  rows(v, { ...a.card, h: showTable ? a.card.h - tableH - 6 : a.card.h }, cardLines(v, s, q));
  if (showTable) {
    drawTable(v, { x: a.card.x, y: a.card.y + a.card.h - tableH, w: a.card.w, h: tableH }, {
      head: [v.say('d im Vergleich', 'compare d'), v.say('Lage', 'case')],
      rows: ['d > r₁ + r₂', 'd = r₁ + r₂', '|r₁ − r₂| < d < r₁ + r₂', 'd = |r₁ − r₂|', 'd < |r₁ − r₂|'].map((t, i) => [t, v.say(...TWO_NAME[order[i]!])]),
      widths: [1.5, 1],
      active: order.indexOf(q.kind),
    });
  }
}
