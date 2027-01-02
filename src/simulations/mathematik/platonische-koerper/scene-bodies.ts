/** Ansicht „Die fünf Körper“: drehen, Flächen, Kanten, Ecken zählen, zwei Gegenbeispiele. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, stack, text, titleRow, veilCard, type Message, type View } from './common';
import { pitOf, centroid, counts, degrees, edges, facePoints, PLATONIC_IDS, platonic, SCHLAEFLI, solid, type CounterId, type PlatonicId, type Poly } from './model';
import { COUNTER_NAMES, NAMES } from './names';
import { drawSolid, radiusOf } from './render';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles, type ImageKey } from './tiles';

export type MarkId = 'keine' | 'f' | 'e' | 'k';
export interface BodyState {
  id: PlatonicId | CounterId;
  mark: MarkId;
  n: number;
  hidden: boolean;
}

export const isCounter = (id: string): id is CounterId => id === 'doppel' || id === 'delle';
export const bodyName = (lang: 'de' | 'en', id: PlatonicId | CounterId): string => (isCounter(id) ? COUNTER_NAMES[id] : NAMES[id])[lang];

const TILES: Record<PlatonicId | CounterId, [ImageKey, ImageKey]> = {
  tetra: ['teebeutel', 'verpackung'],
  hexa: ['spielwuerfel', 'holzwuerfel'],
  okta: ['alaun', 'fluoritokta'],
  dodeka: ['kalender', 'holzkoerper'],
  ikosa: ['wuerfelsatz', 'kuppel'],
  doppel: ['papiermodell', 'holzkoerper'],
  delle: ['holzkoerper', 'papiermodell'],
};

/** Reihenfolge beim Zählen: von oben nach unten, rundherum. */
export function countOrder(p: Poly, mark: MarkId): number[] {
  const at =
    mark === 'f'
      ? p.faces.map((_, i) => centroid(facePoints(p, i)))
      : mark === 'e'
        ? p.vertices
        : edges(p).map((e) => centroid([p.vertices[e.a]!, p.vertices[e.b]!]));
  const key = (i: number) => [-Math.round(at[i]![2] * 100), Math.atan2(at[i]![1], at[i]![0])] as const;
  return at.map((_, i) => i).sort((a, b) => key(a)[0] - key(b)[0] || key(a)[1] - key(b)[1]);
}

export function markTotal(s: Pick<BodyState, 'id' | 'mark'>): number {
  if (s.mark === 'keine') return 0;
  const c = counts(solid(s.id));
  return c[s.mark];
}
export const shownCount = (s: BodyState): number => Math.min(s.n, markTotal(s));

const MARK_NAME: Record<'f' | 'e' | 'k', [string, string]> = { f: ['Flächen', 'faces'], e: ['Ecken', 'vertices'], k: ['Kanten', 'edges'] };

export function bodyMessage(v: Pick<View, 'say' | 'veiled'>, s: BodyState): Message {
  if (s.id === 'doppel') return { tone: 'no', text: v.say('Sechs gleichseitige Dreiecke, aber nicht platonisch: An zwei Ecken treffen sich 3, an drei Ecken 4 Flächen.', 'Six equilateral triangles, but not platonic: 3 faces meet at two vertices, 4 at three vertices.') };
  if (s.id === 'delle') return { tone: 'no', text: v.say('20 gleichseitige Dreiecke, überall 5 an der Ecke – trotzdem nicht platonisch: eine Spitze ist eingedrückt (farbige Flächen), der Körper ist nicht konvex.', '20 equilateral triangles, 5 at every vertex – still not platonic: one tip is pushed in, so the solid is not convex.') };
  const [p, q] = SCHLAEFLI[s.id];
  if (s.mark !== 'keine' && shownCount(s) >= markTotal(s) && !v.veiled) {
    const [de, en] = MARK_NAME[s.mark];
    return { tone: 'ok', text: v.say(`Alle gezählt: ${markTotal(s)} ${de}.`, `All counted: ${markTotal(s)} ${en}.`) };
  }
  if (v.veiled) return { tone: 'info', text: v.say('Drehe den Körper und zähle selbst. Gestrichelte Kanten liegen hinten.', 'Turn the solid and count yourself. Dashed edges are at the back.') };
  const shape = [v.say('gleichseitige Dreiecke', 'equilateral triangles'), v.say('Quadrate', 'squares'), v.say('regelmäßige Fünfecke', 'regular pentagons')][p - 3]!;
  return { tone: 'info', text: v.say(`Konvex, lauter gleich große ${shape}, an jeder Ecke ${q}: platonisch.`, `Convex, all faces congruent ${shape}, ${q} at every vertex: platonic.`) };
}

export function bodyResult(v: Pick<View, 'say'>, s: BodyState): string {
  const c = counts(solid(s.id));
  return v.say(`${c.f} Flächen, ${c.e} Ecken, ${c.k} Kanten`, `${c.f} faces, ${c.e} vertices, ${c.k} edges`);
}

/** Färbt die fünf Flächen der Delle, damit man sie als Vertiefung erkennt. */
function dentColor(p: Poly, s: BodyState, v: View): ((f: number) => string | undefined) | undefined {
  if (s.id !== 'delle') return undefined;
  const pit = pitOf(p);
  return (f) => (p.faces[f]!.includes(pit) ? v.th.series[1]! : undefined);
}

export function drawBodies(v: View, r: Rect, s: BodyState): void {
  const p = solid(s.id);
  const total = markTotal(s);
  const n = shownCount(s);
  const right = s.mark !== 'keine' && !v.veiled ? `${n} ${v.say('von', 'of')} ${total} ${v.say(...MARK_NAME[s.mark])}` : '';
  titleRow(v, bodyName(v.lang, s.id), r.w, right);
  const bottom = footer(v, r, bodyMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  // Bei Aufgabenlinks keine Bildunterschrift, die Zahlen verrät
  drawTiles(v, tiles, v.veiled ? ['holzkoerper', 'lupe'] : TILES[s.id]);
  const extra = v.compact && right ? 18 : 0;
  if (extra) text(v, right, main.x + main.w / 2, main.y + 12, { size: 13, weight: 700, align: 'center', color: v.th.series[1]! });
  const [upper, table] = stack({ x: main.x, y: main.y + extra, w: main.w, h: main.h - extra }, tableHeight(5) + 2, 0.4);

  const order = s.mark === 'keine' ? [] : countOrder(p, s.mark).slice(0, n);
  const set = new Set(order);
  v.three(upper, radiusOf(p) * (s.id === 'doppel' ? 1.3 : 1.08), (pr, g) => {
    const front = drawSolid(g, pr, p, v.th, {
      hidden: s.hidden,
      color: s.id === 'doppel' || s.id === 'delle' ? v.th.series[3]! : v.th.series[0]!,
      faceColor: s.mark === 'f' ? (f) => (set.has(f) ? v.th.series[1]! : undefined) : dentColor(p, s, v),
      markEdges: s.mark === 'k' ? set : undefined,
      markVertices: s.mark === 'e' ? set : undefined,
      dots: s.mark !== 'e',
      pit: s.id === 'delle' ? pitOf(p) : undefined,
    });
    if (s.mark === 'f' && !v.veiled) {
      order.forEach((f, i) => {
        if (!front[f]) return;
        const [x, y] = pr.px(centroid(facePoints(p, f)));
        g.save();
        g.beginPath();
        g.arc(x, y, 10, 0, Math.PI * 2);
        g.fillStyle = v.th.bg;
        g.fill();
        g.restore();
        text(v, String(i + 1), x, y + 0.5, { size: 12, weight: 700, align: 'center', base: 'middle' });
      });
    }
    // Gegenbeispiele: Zahl der Flächen an jeder Ecke
    if (s.id === 'doppel' && !v.veiled) {
      const d = degrees(p);
      p.vertices.forEach((q, i) => {
        const [x, y] = pr.px([q[0] * 1.28, q[1] * 1.28, q[2] * 1.22]);
        g.save();
        g.beginPath();
        g.arc(x, y, 10, 0, Math.PI * 2);
        g.fillStyle = withAlpha(d[i] === 3 ? v.th.series[1]! : v.th.series[2]!, 0.3);
        g.fill();
        g.restore();
        text(v, String(d[i]), x, y + 0.5, { size: 13, weight: 700, align: 'center', base: 'middle' });
      });
    }
  });

  if (v.veiled) return veilCard(v, table);
  const rows = PLATONIC_IDS.map((id) => {
    const c = counts(platonic(id));
    const [pp, q] = SCHLAEFLI[id];
    return [NAMES[id][v.lang], String(c.f), String(c.e), String(c.k), `${q} × ${pp}-${v.say('Eck', 'gon')}`];
  });
  drawTable(v, table, {
    head: [v.say('Körper', 'Solid'), v.say('Flächen', 'faces'), v.say('Ecken', 'vertices'), v.say('Kanten', 'edges'), v.say('je Ecke', 'per vertex')],
    rows,
    active: PLATONIC_IDS.indexOf(s.id as PlatonicId),
    widths: [1.7, 1, 1, 1, 1.2],
  });
}
