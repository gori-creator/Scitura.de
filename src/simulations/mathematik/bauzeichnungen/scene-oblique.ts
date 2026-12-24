/**
 * Ansicht „Schrägbild“: Vorderfläche unverzerrt, Tiefen unter dem Winkel α mit
 * dem Faktor k; daneben auf Wunsch die Isometrie zum Vergleich.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, legend, panel, table, tableHeight, text, titleRow, type View } from './common';
import { drawSolid, fitFrame, segment } from './draw3d';
import { ISO, oblique, type BodyId, type Line, type Projection } from './model';
import { BODY_NAMES, heightOf, solidOf } from './scene-views';
import { drawTiles } from './tiles';

export interface ObliqueState {
  id: BodyId;
  a: number;
  b: number;
  h: number;
  d: number;
  al: number;
  k: number;
  compare: boolean;
}

/** Gezeichnete Länge einer Tiefenkante. */
export const drawnDepth = (depth: number, k: number): number => depth * k;

export function obliqueMessage(v: Pick<View, 'say' | 'fmt'>, s: ObliqueState): string {
  const n = (x: number) => v.fmt.num(x, 2);
  if (Math.abs(s.k - 1) < 1e-9)
    return v.say('Mit k = 1 sind die Tiefenkanten so lang wie in Wirklichkeit. Der Körper wirkt dann zu tief.', 'With k = 1 the depth edges are as long as in reality. The solid then looks too deep.');
  if (s.al === 45 && s.k === 0.5)
    return v.say('α = 45° und k = ½ sind eine in der Schule übliche Wahl (eine Konvention). Wer auf Karopapier je 1 cm Tiefe eine Kästchendiagonale zeichnet, hat k ≈ 0,7.', 'α = 45° and k = ½ is a common school convention. Drawing one square diagonal per 1 cm of depth on squared paper gives k ≈ 0.7.');
  return v.say(`Tiefen werden unter ${n(s.al)}° gezeichnet und auf das ${n(s.k)}-Fache verkürzt. Vorderfläche und Parallelen dazu bleiben unverzerrt.`, `Depths are drawn at ${n(s.al)}° and shortened to ${n(s.k)} times. The front face and lines parallel to it stay undistorted.`);
}

export function obliqueResult(v: Pick<View, 'say' | 'fmt'>, s: ObliqueState): string {
  return v.say(`Die Tiefe ${v.fmt.num(s.b, 2)} m wird als ${v.fmt.num(drawnDepth(s.b, s.k), 2)} m gezeichnet.`, `The depth ${v.fmt.num(s.b, 2)} m is drawn as ${v.fmt.num(drawnDepth(s.b, s.k), 2)} m.`);
}

/** Kantenrichtung: 0 Breite (x), 1 Tiefe (y), 2 Höhe (z), sonst schräg. */
function direction(l: Line): number {
  const d = [0, 1, 2].map((i) => Math.abs(l.to[i as 0] - l.from[i as 0]) > 1e-9);
  return d.filter(Boolean).length === 1 ? d.indexOf(true) : -1;
}

function picture(v: View, r: Rect, s: ObliqueState, pr: Projection, title: string): void {
  panel(v, r, 0.02);
  text(v, title, r.x + 8, r.y + 16, { size: 13, weight: 700 });
  const inner: Rect = { x: r.x + 4, y: r.y + 22, w: r.w - 8, h: r.h - 26 };
  const solid = solidOf(s);
  const f = fitFrame([solid], pr, inner, 8);
  // Kästchenpapier: ein Kästchen ist 1 m in der Vorderfläche
  const grid = withAlpha(v.th.text, 0.09);
  const x0 = f.x(0);
  const y0 = f.y(0);
  for (let i = Math.ceil((inner.x - x0) / f.s); x0 + i * f.s <= inner.x + inner.w; i++) segment(v, [x0 + i * f.s, inner.y], [x0 + i * f.s, inner.y + inner.h], grid, 1);
  for (let i = Math.ceil((inner.y - y0) / f.s); y0 + i * f.s <= inner.y + inner.h; i++) segment(v, [inner.x, y0 + i * f.s], [inner.x + inner.w, y0 + i * f.s], grid, 1);
  const cols = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!];
  drawSolid(v, solid, pr, f, { color: v.th.text, width: 1.6, mark: (l) => cols[direction(l)] ?? null });
}

export function drawOblique(v: View, r: Rect, s: ObliqueState, message: string): void {
  titleRow(v, `${v.say('Schrägbild', 'Oblique drawing')}: ${BODY_NAMES[s.id][v.lang === 'en' ? 1 : 0]}`, r.w, `α = ${v.fmt.num(s.al, 0)}°, k = ${v.fmt.num(s.k, 2)}`);
  const bottom = footer(v, r, { text: message, tone: 'info' });
  const a = areas(v, r, bottom);
  const m = a.main;
  const wall = solidOf(s);
  const Z = heightOf(wall);
  const n = (x: number) => (v.veiled ? '?' : `${v.fmt.num(x, 2)} m`);
  const head = [v.say('Kante', 'Edge'), v.say('wirklich', 'real'), v.say('Schrägbild', 'oblique')];
  if (s.compare) head.push(v.say('Isometrie', 'isometric'));
  const row = (label: string, real: number, drawn: number) => {
    const out = [label, `${v.fmt.num(real, 2)} m`, n(drawn)];
    if (s.compare) out.push(n(real));
    return out;
  };
  const rows = [head, row(v.say('Breite', 'Width'), s.a, s.a), row(v.say('Tiefe', 'Depth'), s.b, drawnDepth(s.b, s.k)), row(v.say('Höhe', 'Height'), Z, Z)];
  const th = tableHeight(rows.length);
  const lh = 20;
  const space: Rect = { x: m.x, y: m.y, w: m.w, h: m.h - th - lh - 8 };
  if (s.compare) {
    const stacked = space.w < 1.25 * space.h;
    const w = stacked ? space.w : (space.w - 8) / 2;
    const h = stacked ? (space.h - 8) / 2 : space.h;
    picture(v, { x: space.x, y: space.y, w, h }, s, oblique(s.al, s.k), v.say('Schrägbild', 'Oblique'));
    picture(v, { x: stacked ? space.x : space.x + w + 8, y: stacked ? space.y + h + 8 : space.y, w, h }, s, ISO, v.say('Isometrie (30°, k = 1)', 'Isometric (30°, k = 1)'));
  } else picture(v, space, s, oblique(s.al, s.k), v.say('Kästchen: 1 m in der Vorderfläche', 'Squares: 1 m in the front face'));
  legend(v, m.x + 4, space.y + space.h + 4, m.w, [
    { label: v.say('Breite', 'width'), color: v.th.series[0]! },
    { label: v.say('Tiefe', 'depth'), color: v.th.series[1]! },
    { label: v.say('Höhe', 'height'), color: v.th.series[2]! },
    { label: v.say('verdeckt', 'hidden'), color: v.th.muted, dash: true },
  ]);
  table(v, m.x, m.y + m.h - th, m.w, rows);
  drawTiles(v, a.tiles, s.compare ? ['bausteine', 'geodreieck'] : ['geodreieck', 'holzkiste']);
}
