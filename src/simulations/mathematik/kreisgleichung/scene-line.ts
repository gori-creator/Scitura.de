/**
 * Ansicht „Gerade und Kreis“: Abstand des Mittelpunkts und Diskriminante der
 * quadratischen Gleichung entscheiden gemeinsam über Sekante, Tangente und
 * Passante.
 */
import type { Rect } from '../../../sim-core';
import { areas, eqs, footer, nf, pt, rows, titleRow, veiledLine, type Line, type Message, type View } from './common';
import { circleEq, lineEq, term } from './formulas';
import { lineCircle, type Circle, type Line as Straight, type LineCircle, type LineKind } from './model';
import { boundsOf, dot, drawPlane, ring, type Plane } from './plane';
import { drawTiles, type ImageKey } from './tiles';
import { drawTable, tableHeight } from '../../../sim-core/math-board';

export interface LineState {
  c: Circle;
  line: Straight;
}

export const KIND_NAME = {
  secant: ['Sekante', 'secant'],
  tangent: ['Tangente', 'tangent'],
  passant: ['Passante', 'passant line'],
} as const;
const kindName = (v: View, k: LineKind) => v.say(KIND_NAME[k][0], KIND_NAME[k][1]);

export const lineText = (v: View, line: Straight): string => (line.vertical ? `x = ${nf(v, line.k, 4)}` : lineEq(v, line.m, line.n));

export function lineMessage(v: View, s: LineState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Setze die Gerade in die Kreisgleichung ein und untersuche die Diskriminante.', 'Substitute the line into the circle equation and examine the discriminant.') };
  const q = lineCircle(s.c, s.line);
  const d = `${eqs(q.d)} ${nf(v, q.d)}`;
  if (q.kind === 'secant') return { tone: 'ok', text: v.say(`d ${d} < r = ${nf(v, s.c.r)} und Diskriminante > 0: Sekante mit zwei Schnittpunkten.`, `d ${d} < r = ${nf(v, s.c.r)} and discriminant > 0: a secant with two intersection points.`) };
  if (q.kind === 'tangent') return { tone: 'ok', text: v.say(`d = r = ${nf(v, s.c.r)} und Diskriminante = 0: Die Gerade berührt den Kreis in genau einem Punkt.`, `d = r = ${nf(v, s.c.r)} and discriminant = 0: the line touches the circle in exactly one point.`) };
  return { tone: 'no', text: v.say(`d ${d} > r = ${nf(v, s.c.r)} und Diskriminante < 0: Passante, kein gemeinsamer Punkt.`, `d ${d} > r = ${nf(v, s.c.r)} and discriminant < 0: no common point.`) };
}

export function lineResult(v: View, s: LineState): string {
  const q = lineCircle(s.c, s.line);
  const points = q.points.map((p) => pt(v, p)).join(', ');
  return v.say(`${kindName(v, q.kind)}${points ? ` durch ${points}` : ''}, d ${eqs(q.d)} ${nf(v, q.d)}`, `${kindName(v, q.kind)}${points ? ` through ${points}` : ''}, d ${eqs(q.d)} ${nf(v, q.d)}`);
}

/** „A x² + B x + C = 0“ */
export function quadratic(v: View, q: LineCircle, name: string): string {
  return `${term(v, q.A, `${name}^2`, true)}${term(v, q.B, name)}${term(v, q.C, '')} = 0`;
}

function cardLines(v: View, s: LineState, q: LineCircle): Line[] {
  const { c, line } = s;
  const out: Line[] = [
    { s: `$${circleEq(v, c)}$`, color: v.th.series[0], weight: 700 },
    { s: `$${lineText(v, line)}$`, color: v.th.series[1], weight: 700 },
    { s: line.vertical ? v.say('x einsetzen ergibt in y:', 'substituting x gives in y:') : v.say('y einsetzen ergibt in x:', 'substituting y gives in x:'), gap: 6 },
    { s: `$${quadratic(v, q, line.vertical ? 'y' : 'x')}$` },
  ];
  if (v.veiled) return [...out, veiledLine(v)];
  out.push({ s: `$D = B^2 − 4AC ${eqs(q.disc, 4)} ${nf(v, q.disc, 4)}$`, weight: 700 });
  out.push({
    s: line.vertical
      ? `$d = |${nf(v, line.k, 4)} − ${c.a < 0 ? `(${nf(v, c.a, 4)})` : nf(v, c.a, 4)}| = ${nf(v, q.d)}$`
      : v.say(`Abstand M–Gerade: $d$ ${eqs(q.d)} ${nf(v, q.d)}`, `distance M–line: $d$ ${eqs(q.d)} ${nf(v, q.d)}`),
  });
  out.push({ s: q.points.length ? v.say(`Gemeinsam: ${q.points.map((p) => pt(v, p)).join(' und ')}`, `Common: ${q.points.map((p) => pt(v, p)).join(' and ')}`) : v.say('Kein gemeinsamer Punkt.', 'No common point.'), weight: 700, gap: 4 });
  return out;
}

const TILES: Record<LineKind, [ImageKey, ImageKey]> = {
  secant: ['pizza', 'teich'],
  tangent: ['wagenrad', 'schleifer'],
  passant: ['riesenrad', 'kompass'],
};

export function drawLineView(v: View, r: Rect, s: LineState, pl: Plane): void {
  const q = lineCircle(s.c, s.line);
  titleRow(v, v.say('Gerade und Kreis', 'Line and circle'), r.w, v.veiled ? '' : kindName(v, q.kind));
  const bottom = footer(v, r, lineMessage(v, s));
  const a = areas(v, r, bottom, 0.42);
  // verdeckt: immer dieselben Fotos, sonst verraten sie den Fall
  drawTiles(v, a.tiles, v.veiled ? ['geodreieck', 'kompass'] : TILES[q.kind]);
  const [c1, c2, , c4] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!, v.th.series[3]!];
  const { c, line } = s;
  drawPlane(v, pl, a.plot, boundsOf([c], []), () => {
    const plot = pl.plot;
    ring(pl, c, c1, { fill: 0.08 });
    if (line.vertical) plot.vline(line.k, { color: c2, width: 2.6 });
    else plot.line([0, line.n], [1, line.m + line.n], { color: c2, width: 2.6 });
    plot.segment([c.a, c.b], q.foot, { color: v.th.muted, width: 1.8, dash: [5, 4] });
    if (q.d > 0.8) {
      // Zeichen für den rechten Winkel am Lotfußpunkt
      const ux = (c.a - q.foot[0]) / q.d;
      const uy = (c.b - q.foot[1]) / q.d;
      const k = 0.45;
      plot.polyline(
        [
          [q.foot[0] + ux * k, q.foot[1] + uy * k],
          [q.foot[0] + (ux - uy) * k, q.foot[1] + (uy + ux) * k],
          [q.foot[0] - uy * k, q.foot[1] + ux * k],
        ],
        { color: v.th.muted, width: 1.2 },
      );
      plot.text((c.a + q.foot[0]) / 2, (c.b + q.foot[1]) / 2, 'd', { color: v.th.text, size: 14, weight: 'bold', math: true, offset: [7, -4], avoid: 28 });
    }
    dot(pl, q.foot, '', v.th.muted, undefined, 3);
    if (!v.veiled) q.points.forEach((p, i) => dot(pl, p, q.points.length > 1 ? `S${i ? '₂' : '₁'}` : 'T', c4, [p[0] >= c.a ? 9 : -9, p[1] >= c.b ? -10 : 18], 5.5));
    dot(pl, [c.a, c.b], 'M', c1, [-8, -8]);
  });
  const tableH = tableHeight(3);
  const showTable = !v.veiled && a.card.h > tableH + 150;
  rows(v, { ...a.card, h: showTable ? a.card.h - tableH - 6 : a.card.h }, cardLines(v, s, q));
  if (showTable) {
    const order: LineKind[] = ['secant', 'tangent', 'passant'];
    drawTable(v, { x: a.card.x, y: a.card.y + a.card.h - tableH, w: a.card.w, h: tableH }, {
      head: [v.say('Lage', 'case'), v.say('Abstand', 'distance'), 'D'],
      rows: [
        [kindName(v, 'secant'), 'd < r', 'D > 0'],
        [kindName(v, 'tangent'), 'd = r', 'D = 0'],
        [kindName(v, 'passant'), 'd > r', 'D < 0'],
      ],
      widths: [1.3, 1, 0.8],
      active: order.indexOf(q.kind),
    });
  }
}
