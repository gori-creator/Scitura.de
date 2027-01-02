/** Ansicht „Warum nur fünf?“: Vielecke um eine Ecke legen und hochklappen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, formulaBox, formulaHeight, stack, text, titleRow, veilCard, type Message, type View } from './common';
import { closedTilt, interiorAngle, solidFor, vertexKind, type V3 } from './model';
import { NAMES, POLYGON } from './names';
import { dotAt, fillFace, line, type Projector } from './render';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles } from './tiles';

export interface VertexState {
  p: number;
  q: number;
  /** Faltung 0 … 1 */
  t: number;
}

export const canFold = (s: Pick<VertexState, 'p' | 'q'>): boolean => vertexKind(s.p, s.q) === 'corner' || vertexKind(s.p, s.q) === 'flat-short';

/** Die q p-Ecke um die Spitze, um t hochgeklappt (t = 0 flach). */
export function fan(s: VertexState): V3[][] {
  const alpha = (interiorAngle(s.p) * Math.PI) / 180;
  const flat = Math.PI / 2;
  const theta = canFold(s) ? flat + (closedTilt(s.p, s.q) - flat) * s.t : flat;
  // Winkel um die Achse, den eine Fläche bei Neigung theta braucht
  const span = theta >= flat - 1e-9 ? alpha : 2 * Math.asin(Math.min(1, Math.sin(alpha / 2) / Math.sin(theta)));
  // Regelmäßiges p-Eck mit Ecke im Ursprung, Kanten bei 0 und alpha, als Koeffizienten der beiden Kanten
  const poly: [number, number][] = [[0, 0]];
  let dir = 0;
  let x = 0;
  let y = 0;
  for (let i = 0; i < s.p - 1; i++) {
    x += Math.cos(dir);
    y += Math.sin(dir);
    poly.push([x, y]);
    dir += (2 * Math.PI) / s.p;
  }
  const coeff = poly.map(([px, py]) => {
    const c2 = py / Math.sin(alpha);
    return [px - c2 * Math.cos(alpha), c2] as const;
  });
  const edge = (phi: number): V3 => [Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), -Math.cos(theta)];
  const start = -Math.PI / 2 - (s.q * span) / 2;
  return Array.from({ length: s.q }, (_, i) => {
    const u1 = edge(start + i * span);
    const u2 = edge(start + (i + 1) * span);
    return coeff.map(([a, b]) => [a * u1[0] + b * u2[0], a * u1[1] + b * u2[1], a * u1[2] + b * u2[2]] as V3);
  });
}

export const angleSum = (s: Pick<VertexState, 'p' | 'q'>): number => s.q * interiorAngle(s.p);

function verdict(v: Pick<View, 'say' | 'lang'>, s: VertexState): Message {
  const kind = vertexKind(s.p, s.q);
  const name = solidFor(s.p, s.q);
  if (kind === 'flat-short') return { tone: 'no', text: v.say(`Mit nur ${s.q} Flächen entsteht keine Ecke: Man braucht mindestens drei.`, `With only ${s.q} faces there is no corner: you need at least three.`) };
  if (kind === 'flat') return { tone: 'no', text: v.say('Genau 360°: Alles bleibt flach, wie bei Fliesen. Keine Ecke, also kein Körper.', 'Exactly 360°: everything stays flat, like floor tiles. No corner, so no solid.') };
  if (kind === 'overlap') return { tone: 'no', text: v.say('Mehr als 360°: Die Flächen überlappen sich. So entsteht keine konvexe Ecke.', 'More than 360°: the faces overlap. No convex corner can be made this way.') };
  return { tone: 'ok', text: v.say(`Weniger als 360°: Die Lücke schließt sich zu einer Ecke${name ? ` wie beim ${NAMES[name].de}` : ''}.`, `Less than 360°: closing the gap gives a corner${name ? ` like that of the ${NAMES[name].en.toLowerCase()}` : ''}.`) };
}

export function vertexMessage(v: Pick<View, 'say' | 'lang' | 'veiled'>, s: VertexState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Überlege: Wie groß ist die Winkelsumme an der Ecke? Entsteht eine Ecke?', 'Think: what is the angle sum at the vertex? Is a corner formed?') };
  return verdict(v, s);
}
export function vertexResult(v: Pick<View, 'say' | 'fmt'>, s: VertexState): string {
  return `${s.q} · ${v.fmt.num(interiorAngle(s.p), 0)}° = ${v.fmt.num(angleSum(s), 0)}°`;
}

export const CASES: readonly [number, number][] = [
  [3, 3], [3, 4], [3, 5], [3, 6], [4, 3], [4, 4], [5, 3], [5, 4], [6, 3],
];

export function drawVertex(v: View, r: Rect, s: VertexState): void {
  titleRow(v, `${s.q} ${POLYGON[s.p]![v.lang]} ${v.say('an einer Ecke', 'at one vertex')}`, r.w);
  const bottom = footer(v, r, vertexMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['fliesen', s.p === 3 ? 'papiermodell' : 'holzkoerper']);
  const [upper, table] = stack(main, tableHeight(CASES.length), v.compact ? 0.34 : 0.38);
  const sum = angleSum(s);
  const sign = Math.abs(sum - 360) < 1e-9 ? '=' : sum < 360 ? '<' : '>';
  const lines = v.veiled ? [v.say(`${s.q} · ? = ?`, `${s.q} · ? = ?`)] : [`${s.q} · ${v.fmt.num(interiorAngle(s.p), 0)}° = ${v.fmt.num(sum, 0)}° ${sign} 360°`];
  const fh = formulaHeight(v, upper.w, lines, 17);
  const fig: Rect = { x: upper.x, y: upper.y, w: upper.w, h: upper.h - fh - 6 };
  formulaBox(v, upper.x, fig.y + fig.h + 6, upper.w, lines, 17);

  const polys = fan(s);
  const radius = (1 / Math.sin(Math.PI / s.p)) * 1.04;
  v.three(fig, radius, (pr, g) => drawFan(v, pr, g, s, polys));

  if (v.veiled) return veilCard(v, table);
  const rows = CASES.map(([p, q]) => {
    const total = q * interiorAngle(p);
    const name = solidFor(p, q);
    return [`${q} × ${p}-${v.say('Eck', 'gon')}`, `${v.fmt.num(total, 0)}°`, name ? NAMES[name][v.lang] : total === 360 ? v.say('flach', 'flat') : v.say('überlappt', 'overlaps')];
  });
  drawTable(v, table, {
    head: [v.say('an der Ecke', 'at the vertex'), v.say('Summe', 'sum'), v.say('ergibt', 'gives')],
    rows,
    active: CASES.findIndex(([p, q]) => p === s.p && q === s.q),
    widths: [1.3, 0.8, 1.4],
  });
}

function drawFan(v: View, pr: Projector, g: CanvasRenderingContext2D, s: VertexState, polys: V3[][]): void {
  const screen = polys.map((poly) => poly.map((q) => pr.px(q)));
  const depth = (i: number) => screen[i]!.reduce((sum, q) => sum + q[2], 0) / screen[i]!.length;
  const flatOverlap = angleSum(s) > 360;
  const order = screen.map((_, i) => i).sort((a, b) => depth(b) - depth(a));
  for (const i of order) {
    const col = v.th.series[i % 2 === 0 ? 0 : 2]!;
    fillFace(g, screen[i]!, i === s.q - 1 && flatOverlap ? v.th.series[1]! : col, 0.34, 0, v.th);
    screen[i]!.forEach((a, k) => line(g, a, screen[i]![(k + 1) % screen[i]!.length]!, withAlpha(v.th.text, 0.85), 1.8));
  }
  const apex = pr.px([0, 0, 0]);
  dotAt(g, apex[0], apex[1], 5.5, v.th.series[1]!);
  // Lücke im flachen Zustand
  const gap = 360 - angleSum(s);
  if (s.t < 0.02 && gap > 1 && !v.veiled) {
    const a0 = polys[0]![1]!;
    const a1 = polys[s.q - 1]![s.p - 1]!;
    const from = Math.atan2(a0[1], a0[0]);
    let to = Math.atan2(a1[1], a1[0]);
    if (to > from) to -= 2 * Math.PI;
    const at = (w: number, rad: number) => pr.px([Math.cos(w) * rad, Math.sin(w) * rad, 0]);
    let prev = at(from, 0.62);
    for (let i = 1; i <= 16; i++) {
      const next = at(from + ((to - from) * i) / 16, 0.62);
      line(g, prev, next, v.th.series[1]!, 2.5, [5, 4]);
      prev = next;
    }
    const [x, y] = at((from + to) / 2, gap < 100 ? 1.36 : 1);
    text(v, `${v.say('Lücke', 'gap')} ${v.fmt.num(gap, 0)}°`, x, y, { size: 12, weight: 700, align: 'center', base: 'middle', color: v.th.series[1]! });
  }
}
