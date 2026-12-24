/**
 * Ansicht „Drei Ansichten“: Aufriss, Seitenriss und Grundriss in der Anordnung
 * der Projektionsmethode 1, mit Ordnungslinien, verdeckten Kanten und einem
 * drehbaren Bild des Körpers daneben.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, fitSize, footer, measure, panel, text, titleRow, type View } from './common';
import { dimension, dot2, drawSolid, fitFrame, frameAt, point, segment, tag, type Frame } from './draw3d';
import { body, FRONT, leftSide, projectLines, TOP, turned, visibleDashes, type BodyId, type Projection, type Solid, type V3 } from './model';
import { drawTile, type ImageKey } from './tiles';

export interface ViewsState {
  id: BodyId;
  a: number;
  b: number;
  h: number;
  d: number;
  rot: number;
  /** Markierter Punkt (1 …), 0 = keiner */
  pt: number;
  lines: boolean;
}

export const BODY_NAMES: Record<BodyId, [string, string]> = {
  haus: ['Haus mit Satteldach', 'House with gable roof'],
  walm: ['Haus mit Walmdach', 'House with hip roof'],
  pult: ['Haus mit Pultdach', 'House with shed roof'],
  winkel: ['Winkelbau mit Flachdach', 'L-shaped building, flat roof'],
  stufe: ['Stufenkörper', 'Stepped block'],
  nut: ['Quader mit Rinne', 'Block with a groove'],
  quader: ['Quader', 'Cuboid'],
};

const PHOTOS: Record<BodyId, ImageKey> = {
  haus: 'satteldach',
  walm: 'walmdach',
  pult: 'pultdach',
  winkel: 'modellhaus',
  stufe: 'treppe',
  nut: 'bauplan',
  quader: 'holzkiste',
};

export const solidOf = (s: Pick<ViewsState, 'id' | 'a' | 'b' | 'h' | 'd'>): Solid => body(s.id, s.a, s.b, s.h, s.d);
/** Gesamthöhe des Körpers. */
export const heightOf = (s: Solid): number => Math.max(...s.v.map((p) => p[2]));
const widthOf = (s: Solid): [number, number] => [Math.max(...s.v.map((p) => p[0])), Math.max(...s.v.map((p) => p[1]))];

export function viewsMessage(v: Pick<View, 'say' | 'fmt' | 'veiled'>, s: ViewsState): string {
  const solid = solidOf(s);
  if (s.pt > 0 && s.pt <= solid.v.length && !v.veiled) {
    const p = solid.v[s.pt - 1]!;
    return v.say(
      `Punkt P liegt ${v.fmt.num(p[0], 2)} m rechts, ${v.fmt.num(p[1], 2)} m hinten und ${v.fmt.num(p[2], 2)} m hoch. Der Aufriss zeigt rechts und hoch, der Seitenriss hinten und hoch, der Grundriss rechts und hinten.`,
      `Point P is ${v.fmt.num(p[0], 2)} m to the right, ${v.fmt.num(p[1], 2)} m back and ${v.fmt.num(p[2], 2)} m up. The front view shows right and up, the side view back and up, the plan right and back.`,
    );
  }
  const hidden = ([FRONT, leftSide(widthOf(solid)[1]), TOP] as Projection[]).some((pr) => visibleDashes(projectLines(solid, pr)));
  return hidden
    ? v.say('Gestrichelte Kanten liegen in dieser Blickrichtung verdeckt hinter einer Fläche.', 'Dashed edges are hidden behind a face in this viewing direction.')
    : v.say('Jede Ansicht zeigt den Körper senkrecht von einer Seite. Tippe eine Ecke an und verfolge sie.', 'Each view shows the solid straight on from one side. Tap a corner and follow it.');
}

export function viewsResult(v: Pick<View, 'say' | 'fmt'>, s: ViewsState): string {
  const solid = solidOf(s);
  const [x, y] = widthOf(solid);
  const n = (k: number) => v.fmt.num(k, 2);
  return v.say(`Länge ${n(x)} m, Breite ${n(y)} m, Höhe ${n(heightOf(solid))} m.`, `Length ${n(x)} m, width ${n(y)} m, height ${n(heightOf(solid))} m.`);
}

/** Höhe, die die drei Tafeln bei der Breite `w` höchstens brauchen. */
function sheetHeight(w: number, s: ViewsState): number {
  const solid = solidOf(s);
  const [X, Y] = widthOf(solid);
  const k = (w - 46 - 26 - 8) / (X + Y);
  return (s.pt ? 34 : 22) + 26 + 48 + (heightOf(solid) + Y) * k;
}

/** Die drei Tafeln auf einem gemeinsamen Maßstab, dazu Ordnungslinien und Maße. */
function sheet(v: View, r: Rect, s: ViewsState): void {
  const solid = solidOf(s);
  const [X, Y] = widthOf(solid);
  const Z = heightOf(solid);
  const th = v.th;
  const col = th.series[0]!;
  const left = 46;
  const head = s.pt ? 34 : 22;
  const gap = v.compact ? 26 : 36;
  const foot = 48;
  const k = Math.min((r.w - left - gap - 8) / (X + Y), (r.h - head - gap - foot) / (Z + Y));
  const sheetW = (X + Y) * k + gap;
  const ox = r.x + left + Math.max(0, (r.w - left - 8 - sheetW) / 2);
  const oxS = ox + X * k + gap;
  const frontBase = r.y + head + Z * k;
  const topTop = frontBase + gap;
  const topBase = topTop + Y * k;
  const front = frameAt(ox, frontBase, k);
  const side = frameAt(oxS, frontBase, k);
  const top = frameAt(ox, topBase, k);
  const sidePr = leftSide(Y);

  if (s.lines) {
    const thin = withAlpha(th.text, 0.22);
    const uniq = (i: 0 | 1 | 2) => [...new Set(solid.v.map((p) => p[i]))];
    for (const x of uniq(0)) segment(v, [front.x(x), r.y + head], [front.x(x), topBase], thin, 1);
    for (const z of uniq(2)) segment(v, [ox, front.y(z)], [oxS + Y * k, front.y(z)], thin, 1);
    for (const y of uniq(1)) {
      const corner: [number, number] = [oxS + (Y - y) * k, top.y(y)];
      segment(v, [ox, top.y(y)], corner, thin, 1);
      segment(v, corner, [corner[0], r.y + head], thin, 1);
    }
    segment(v, [oxS, topTop], [oxS + Y * k, topBase], withAlpha(th.text, 0.4), 1, [2, 3]);
  }

  const views: [Projection, Frame][] = [
    [FRONT, front],
    [sidePr, side],
    [TOP, top],
  ];
  for (const [pr, f] of views) drawSolid(v, solid, pr, f, { color: col });

  // Überschriften
  const title = (s1: string, s2: string, cx: number, y: number, room: number) => {
    let label = `${s1} · ${s2}`;
    if (measure(v, label, 11.5, 700) > room) label = s1;
    const size = fitSize(v, label, room, 13, 700);
    const w = measure(v, label, size, 700);
    text(v, label, Math.max(r.x + 2 + w / 2, Math.min(r.x + r.w - 2 - w / 2, cx)), y, { size, weight: 700, align: 'center', base: 'middle' });
  };
  title(v.say('Aufriss', 'Front view'), v.say('von vorn', 'from front'), ox + (X * k) / 2, r.y + 9, X * k + gap);
  title(v.say('Seitenriss', 'Side view'), v.say('von links', 'from left'), oxS + (Y * k) / 2, r.y + 9, Math.max(78, Y * k + gap / 2));
  title(v.say('Grundriss', 'Plan'), v.say('von oben', 'from above'), ox + (X * k) / 2, topBase + 37, r.w - 20);

  // Maße außerhalb der Ansichten
  const muted = th.muted;
  dimension(v, [ox, topBase + 16], [ox + X * k, topBase + 16], `${v.fmt.num(X, 2)} m`, muted);
  dimension(v, [oxS, frontBase + 14], [oxS + Y * k, frontBase + 14], `${v.fmt.num(Y, 2)} m`, muted);
  dimension(v, [ox - 14, frontBase - Z * k], [ox - 14, frontBase], v.veiled ? '?' : `${v.fmt.num(Z, 2)} m`, muted);

  // Ecken antippbar, der gewählte Punkt markiert
  const marks = ['″', '‴', '′'];
  solid.v.forEach((p, i) => {
    views.forEach(([pr, f], j) => {
      const at = point(f, pr, p);
      v.hit(`pt${i + 1}.${j}`, { x: at[0] - 9, y: at[1] - 9, w: 18, h: 18 }, v.say(`Ecke ${i + 1} als Punkt P markieren`, `Mark corner ${i + 1} as point P`));
    });
  });
  const p = solid.v[s.pt - 1];
  if (p) {
    views.forEach(([pr, f], j) => {
      const at = point(f, pr, p);
      const mid: V3 = [X / 2, Y / 2, Z / 2];
      const c = point(f, pr, mid);
      dot2(v, at, th.series[1]!, 5);
      tag(v, `P${marks[j]}`, at[0] + (at[0] >= c[0] ? 13 : -13), at[1] + (at[1] > c[1] + 1 ? 11 : -11), th.series[1]!, 13);
    });
  }
}

/** Der Körper räumlich, gedreht um die senkrechte Achse. */
function model3d(v: View, r: Rect, s: ViewsState): void {
  panel(v, r, 0.035);
  const solid = solidOf(s);
  const pr = turned(s.rot);
  const inner: Rect = { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: r.h - 22 };
  const f = fitFrame([solid], pr, inner, 10);
  drawSolid(v, solid, pr, f, { color: v.th.series[0]!, shade: true });
  const p = solid.v[s.pt - 1];
  if (p) {
    const at = point(f, pr, p);
    dot2(v, at, v.th.series[1]!, 5);
    tag(v, 'P', at[0] + 11, at[1] - 10, v.th.series[1]!, 13);
  }
  text(v, v.say('Körper (ziehen dreht)', 'Solid (drag to turn)'), r.x + r.w / 2, r.y + r.h - 7, { size: 12, color: v.th.muted, align: 'center' });
}

export function drawViews(v: View, r: Rect, s: ViewsState, message: string): Rect {
  titleRow(v, BODY_NAMES[s.id][v.lang === 'en' ? 1 : 0], r.w);
  const bottom = footer(v, r, { text: message, tone: 'info' });
  const a = areas(v, r, bottom);
  if (v.compact) {
    const top = v.top ?? 30;
    const space = bottom - top;
    const lower = Math.max(150, Math.min(space * 0.48, space - 8 - sheetHeight(r.w - 8, s)));
    sheet(v, { x: 4, y: top, w: r.w - 8, h: bottom - top - lower - 8 }, s);
    const y = bottom - lower;
    const w3 = (r.w - 24) * 0.58;
    const box: Rect = { x: 8, y, w: w3, h: lower };
    model3d(v, box, s);
    drawTile(v, { x: 16 + w3, y, w: r.w - 24 - w3, h: lower }, PHOTOS[s.id]);
    return box;
  }
  sheet(v, a.main, s);
  model3d(v, a.tiles[0], s);
  drawTile(v, a.tiles[1], PHOTOS[s.id]);
  return a.tiles[0];
}
