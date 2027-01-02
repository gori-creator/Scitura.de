/** Ansicht „Duale Körper“: Flächenmittelpunkte verbinden, Körper ineinander stellen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, stack, titleRow, veilCard, type Message, type View } from './common';
import { centroid, counts, dualScaled, DUAL_OF, edges, faceNormal, facePoints, platonic, scale, type PlatonicId } from './model';
import { NAMES } from './names';
import { dotAt, drawSolid, fillFace, line, radiusOf } from './render';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles } from './tiles';

export interface DualState {
  id: PlatonicId;
  /** 0: Ecken auf den Flächenmitten, 1: Kanten kreuzen sich */
  t: number;
}

export function dualMessage(v: Pick<View, 'say' | 'veiled'>, s: DualState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Jede Flächenmitte wird eine Ecke. Welcher Körper entsteht innen?', 'Every face centre becomes a vertex. Which solid appears inside?') };
  const d = DUAL_OF[s.id];
  if (s.t >= 0.999) return { tone: 'ok', text: v.say('Die Kanten beider Körper kreuzen sich in ihren Mitten: je eine Kante außen zu einer innen.', 'The edges of the two solids cross at their midpoints: one outer edge for each inner one.') };
  return s.id === 'tetra'
    ? { tone: 'ok', text: v.say('Das Tetraeder ist zu sich selbst dual: innen steckt wieder ein Tetraeder.', 'The tetrahedron is its own dual: inside there is another tetrahedron.') }
    : { tone: 'ok', text: v.say(`Die Flächenmitten ${s.id === 'hexa' ? 'eines Würfels' : `eines ${NAMES[s.id].de}s`} bilden ${d === 'hexa' ? 'einen' : 'ein'} ${NAMES[d].de}: Flächen und Ecken tauschen die Plätze.`, `The face centres of the ${NAMES[s.id].en.toLowerCase()} form a ${NAMES[d].en.toLowerCase()}: faces and vertices swap places.`) };
}
export function dualResult(v: Pick<View, 'say' | 'lang'>, s: DualState): string {
  return `${v.say('Dual zu', 'Dual of')} ${NAMES[s.id][v.lang]}: ${NAMES[DUAL_OF[s.id]][v.lang]}`;
}

export function drawDual(v: View, r: Rect, s: DualState): void {
  const d = DUAL_OF[s.id];
  titleRow(v, v.veiled ? `${NAMES[s.id][v.lang]} ${v.say('und sein dualer Körper', 'and its dual')}` : `${NAMES[s.id][v.lang]} ↔ ${NAMES[d][v.lang]}`, r.w);
  const bottom = footer(v, r, dualMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['holzkoerper', s.id === 'hexa' || s.id === 'okta' ? 'holzwuerfel' : 'papiermodell']);
  const [upper, table] = stack(main, tableHeight(2) + 4, 0.3);
  const outer = platonic(s.id);
  const inner = dualScaled(s.id, s.t);
  const rad = Math.max(radiusOf(outer), radiusOf(inner));
  v.three(upper, rad * 1.04, (pr, g) => {
    const pts = outer.vertices.map((q) => pr.px(q));
    const front = outer.faces.map((_, f) => pr.facing(faceNormal(outer, f), centroid(facePoints(outer, f))));
    const list = edges(outer);
    const seen = (i: number) => list[i]!.faces.some((f) => front[f]);
    list.forEach((e, i) => {
      if (!seen(i)) line(g, pts[e.a]!, pts[e.b]!, withAlpha(v.th.text, 0.45), 1.3, [5, 5]);
    });
    // Bei Aufgabenlinks nur die Flächenmitten: der innere Körper wäre die Lösung
    if (!v.veiled) drawSolid(g, pr, inner, v.th, { color: v.th.series[1]!, alpha: 0.6, lineWidth: 1.8 });
    outer.faces.forEach((face, f) => {
      if (front[f]) fillFace(g, face.map((i) => pts[i]!), v.th.series[0]!, 0.1, 0, v.th);
    });
    list.forEach((e, i) => {
      if (seen(i)) line(g, pts[e.a]!, pts[e.b]!, withAlpha(v.th.text, 0.85), 2);
    });
    // Flächenmitten
    outer.faces.forEach((_, f) => {
      const c = centroid(facePoints(outer, f));
      const [x, y] = pr.px(c);
      if (front[f] && s.t < 0.999) dotAt(g, x, y, 4.5, v.th.series[0]!);
    });
    if (s.t < 0.999)
      for (const q of inner.vertices) {
        const [x, y] = pr.px(scale(q, 1));
        dotAt(g, x, y, 3, v.th.series[1]!);
      }
  });
  if (v.veiled) return veilCard(v, table);
  const row = (id: PlatonicId) => {
    const c = counts(platonic(id));
    return [NAMES[id][v.lang], String(c.f), String(c.e), String(c.k)];
  };
  drawTable(v, table, {
    head: [v.say('Körper', 'Solid'), v.say('Flächen', 'faces'), v.say('Ecken', 'vertices'), v.say('Kanten', 'edges')],
    rows: [row(s.id), row(d)],
    widths: [1.8, 1, 1, 1],
  });
}
