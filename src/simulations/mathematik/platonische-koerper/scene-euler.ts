/** Ansicht „Eulerscher Polyedersatz“: e − k + f an vielen Körpern, auch mit Loch. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, box, footer, text, titleRow, type Message, type View } from './common';
import { pitOf, counts, edges, euler, solid, type SolidId } from './model';
import { ARCH_NAMES, COUNTER_NAMES, NAMES, POLYGON } from './names';
import { drawSolid, radiusOf } from './render';
import { drawTiles, type ImageKey } from './tiles';

export const EULER_IDS = ['tetra', 'hexa', 'okta', 'dodeka', 'ikosa', 'prisma', 'pyramide', 'fussball', 'delle', 'rahmen'] as const;
export type EulerId = (typeof EULER_IDS)[number];
export type ShowId = 'alle' | 'e' | 'k' | 'f';
export interface EulerState {
  id: EulerId;
  n: number;
  show: ShowId;
}

export function eulerName(lang: 'de' | 'en', id: EulerId, n: number): string {
  if (id === 'prisma') return lang === 'de' ? `Prisma (${n}-Eck)` : `Prism (${n}-gon)`;
  if (id === 'pyramide') return lang === 'de' ? `Pyramide (${n}-Eck)` : `Pyramid (${n}-gon)`;
  if (id === 'fussball') return ARCH_NAMES.fussball[lang];
  if (id === 'delle') return COUNTER_NAMES.delle[lang];
  if (id === 'rahmen') return lang === 'de' ? 'Rahmen mit Loch' : 'Frame with a hole';
  return NAMES[id][lang];
}

const TILES: Record<EulerId, [ImageKey, ImageKey]> = {
  tetra: ['teebeutel', 'holzkoerper'],
  hexa: ['holzwuerfel', 'eiswuerfel'],
  okta: ['fluoritokta', 'holzkoerper'],
  dodeka: ['kalender', 'holzkoerper'],
  ikosa: ['wuerfelsatz', 'kuppel'],
  prisma: ['zelt', 'bausteine'],
  pyramide: ['bausteine', 'holzkoerper'],
  fussball: ['fussball', 'lupe'],
  delle: ['papiermodell', 'holzkoerper'],
  rahmen: ['bausteine', 'lupe'],
};

export const eulerSolid = (s: Pick<EulerState, 'id' | 'n'>) => solid(s.id as SolidId, s.n);

export function eulerMessage(v: Pick<View, 'say' | 'veiled'>, s: EulerState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Zähle Ecken, Kanten und Flächen selbst und rechne e − k + f.', 'Count vertices, edges and faces yourself and work out v − e + f.') };
  if (s.id === 'rahmen') return { tone: 'no', text: v.say('Ergebnis 0 statt 2: Der Satz gilt nicht für Körper mit Loch. (Jede Fläche ist hier ein Vieleck ohne Loch.)', 'Result 0 instead of 2: the formula does not hold for solids with a hole. (Every face here is a polygon without a hole.)') };
  if (s.id === 'delle') return { tone: 'ok', text: v.say('Auch mit Delle gilt e − k + f = 2: Es gibt kein Loch, die Oberfläche ließe sich zur Kugel aufblasen.', 'Even dented, v − e + f = 2: there is no hole, the surface could be inflated into a sphere.') };
  if (s.id === 'fussball') return { tone: 'ok', text: v.say(`12 ${POLYGON[5]!.de} und 20 ${POLYGON[6]!.de}: nicht platonisch, sondern archimedisch – der Satz gilt trotzdem.`, `12 ${POLYGON[5]!.en} and 20 ${POLYGON[6]!.en}: not platonic but archimedean – the formula still holds.`) };
  return { tone: 'ok', text: v.say('e − k + f = 2 gilt für jeden konvexen Körper aus ebenen Flächen.', 'v − e + f = 2 holds for every convex solid with flat faces.') };
}

export function eulerResult(v: Pick<View, 'say'>, s: EulerState): string {
  const p = eulerSolid(s);
  const c = counts(p);
  return v.say(`e − k + f = ${c.e} − ${c.k} + ${c.f} = ${euler(p)}`, `v − e + f = ${c.e} − ${c.k} + ${c.f} = ${euler(p)}`);
}

export function drawEuler(v: View, r: Rect, s: EulerState): void {
  const p = eulerSolid(s);
  const c = counts(p);
  titleRow(v, eulerName(v.lang, s.id, s.n), r.w);
  const bottom = footer(v, r, eulerMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, TILES[s.id]);
  const cardsH = v.compact ? 62 : 74;
  const sumH = v.compact ? 30 : 36;
  const upper: Rect = { x: main.x, y: main.y, w: main.w, h: main.h - cardsH - sumH - 8 };
  const all = (n: number) => new Set(Array.from({ length: n }, (_, i) => i));
  v.three(upper, radiusOf(p) * (s.id === 'rahmen' ? 0.95 : 1.08), (pr, g) => {
    drawSolid(g, pr, p, v.th, {
      faceColor: s.show === 'f' ? (f) => v.th.series[[2, 0, 3][f % 3]!] : undefined,
      markEdges: s.show === 'k' ? all(edges(p).length) : undefined,
      markVertices: s.show === 'e' ? all(p.vertices.length) : undefined,
      color: s.id === 'rahmen' ? v.th.series[3]! : v.th.series[0]!,
      dots: s.show !== 'e',
      pit: s.id === 'delle' ? pitOf(p) : undefined,
    });
  });
  const items: [ShowId, string, number, string][] = [
    ['e', v.say('Ecken e', 'vertices v'), c.e, v.th.series[1]!],
    ['k', v.say('Kanten k', 'edges e'), c.k, v.th.series[1]!],
    ['f', v.say('Flächen f', 'faces f'), c.f, v.th.series[2]!],
  ];
  const w = (main.w - 16) / 3;
  const y = upper.y + upper.h + 4;
  items.forEach(([id, label, n, col], i) => {
    const b: Rect = { x: main.x + i * (w + 8), y, w, h: cardsH };
    box(v, b, col, { active: s.show === id });
    text(v, label, b.x + w / 2, b.y + 18, { size: 12.5, align: 'center', color: v.th.muted });
    text(v, v.veiled ? '?' : String(n), b.x + w / 2, b.y + cardsH - 14, { size: v.compact ? 22 : 27, weight: 700, align: 'center' });
  });
  const sum = v.veiled ? v.say('e − k + f = ?', 'v − e + f = ?') : eulerResult(v, s);
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.1 : 0.05);
  g.fillRect(main.x, y + cardsH + 4, main.w, sumH - 2);
  g.restore();
  text(v, sum, main.x + main.w / 2, y + cardsH + 3 + sumH / 2, { size: v.compact ? 15 : 18, weight: 700, align: 'center', base: 'middle' });
}
