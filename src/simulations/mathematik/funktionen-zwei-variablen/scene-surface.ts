/** Ansichten „Fläche im Raum“ und „Höhenlinien“. */
import { type Rect, type View3D } from '../../../sim-core';
import { paragraph, type Message, type View } from './common';
import { drawMap, dot } from './map';
import { contourSegments, fnOf, gradient, levelsFor, norm, R } from './model';
import { cols, eqv, frame, headline, hv, nf, point, rows, term, type Base, type Stage } from './scene';
import { axes3d, begin3d, drawSurface, heightColor, onSurface, patch, scaleNote, scene3d, type Scene3D } from './surface3d';

export interface SurfState {
  fn: string;
  x0: number;
  y0: number;
}

/** Punkt P mit Lot auf den Boden. */
export function drawPoint(view3: View3D, v: View, s: Scene3D, x: number, y: number, label = 'P', color = v.th.series[1]!): void {
  const P = onSurface(s, x, y);
  view3.segment([x, y, s.floor], P, { color: v.th.muted, width: 1.4, dash: [3, 3], depthBias: 0.02 });
  view3.point([x, y, s.floor], { color: v.th.muted, radius: 3 });
  view3.point(P, { color, radius: 6, depthBias: 0.25 });
  if (label) view3.label(P, label, { size: 14, weight: '700', offset: [10, -10] });
}

export function surfaceMessage(b: Base, s: SurfState): Message {
  const F = fnOf(s.fn);
  const z = F.f(s.x0, s.y0);
  return {
    text: b.say(`Über der Stelle (${nf(b, s.x0, 1)} | ${nf(b, s.y0, 1)}) liegt der Punkt P der Fläche in der Höhe z ${eqv(b, z)}.`, `Above the position (${nf(b, s.x0, 1)} | ${nf(b, s.y0, 1)}) the point P of the surface has height z ${eqv(b, z)}.`),
    tone: 'info',
  };
}
export function surfaceResult(b: Base, s: SurfState): string {
  return `P ${point(b, [s.x0, s.y0, fnOf(s.fn).f(s.x0, s.y0)])}`;
}

export function drawFlaeche(v: View, stage: Stage, r: Rect, s: SurfState, b: Base): void {
  const F = fnOf(s.fn);
  const a = frame(v, r, F.name[v.lang], v.compact ? '' : '−2 ≤ x, y ≤ 2', surfaceMessage(b, s), F.id === 'sattel' ? ['pass', 'reitsattel'] : F.id === 'paraboloid' || F.id === 'quart' ? ['schuessel', 'schale'] : F.id === 'ebene' ? ['zelt', 'lineal'] : ['huegel', 'pavillon']);
  const rest = headline(v, a.main, [`$${term(v.lang, F.term)}$`], 16);
  const note = scaleNote(v, F.zs);
  const body: Rect = { ...rest, h: rest.h - 20 };
  const view3 = stage.view3(body);
  const sc = scene3d(F.f, F.zs);
  begin3d(view3, sc);
  drawSurface(view3, v, sc);
  axes3d(view3, v, sc);
  drawPoint(view3, v, sc, s.x0, s.y0);
  view3.end();
  paragraph(v, note, rest.x + 4, rest.y + rest.h - 18, rest.w - 8, { size: 12, color: v.th.muted, maxLines: 1 });
}

export interface LevelState extends SurfState {
  step: number;
  /** Höhe des Schnitts in Prozent des Wertebereichs */
  lk: number;
}

export function levelHeight(s: LevelState): number {
  const sc = scene3d(fnOf(s.fn).f, 1);
  return Math.round((sc.lo + ((sc.hi - sc.lo) * s.lk) / 100) * 100) / 100;
}

export function levelMessage(b: Base, s: LevelState): Message {
  const F = fnOf(s.fn);
  const m = norm(gradient(F, s.x0, s.y0));
  const c = levelHeight(s);
  const near =
    m < 0.05
      ? b.say('In P ist die Fläche waagerecht: Rundherum liegen die Linien weit auseinander.', 'At P the surface is horizontal: the lines around it are far apart.')
      : b.say(
          `In P liegen Linien mit Δz = ${nf(b, s.step)} waagerecht etwa ${hv(b, s.step / m)} auseinander. Dicht bedeutet steil.`,
          `At P, lines with Δz = ${nf(b, s.step)} are about ${hv(b, s.step / m)} apart horizontally. Close lines mean steep.`,
        );
  return { text: b.say(`Schnitt in der Höhe z = ${nf(b, c)} (dicke Linie). `, `Cut at height z = ${nf(b, c)} (thick line). `) + near, tone: 'info' };
}

export function drawHoehen(v: View, stage: Stage, r: Rect, s: LevelState, b: Base): void {
  const F = fnOf(s.fn);
  const c = levelHeight(s);
  const a = frame(v, r, b.say('Höhenlinien: die Fläche von oben', 'Contour lines: the surface from above'), '', levelMessage(b, s), ['relief', 'terrassen'], true);
  const rest = headline(v, a.main, [`$${term(v.lang, F.term)}$`], 15);
  const [mapBox, spaceBox] = v.compact ? rows(rest, 0.56) : cols(rest, 0.5);
  const map = drawMap(v, mapBox, { f: F.f, step: s.step, mark: c, avoid: [[s.x0, s.y0]], digits: 2 });
  dot(v, map.px([s.x0, s.y0]), v.th.series[1]!);
  v.pick(map.plot, (x, y) => {
    const [px, py] = map.world(x, y);
    return { x0: Math.round(px * 10) / 10, y0: Math.round(py * 10) / 10 };
  });
  const view3 = stage.view3(spaceBox);
  const sc = scene3d(F.f, F.zs);
  begin3d(view3, sc);
  drawSurface(view3, v, sc, { alpha: 0.82 });
  const z = c * sc.zs;
  patch(view3, [-R, -R, z], [R, -R, z], [-R, R, z], v.th.text, 0.1, 10);
  for (const [p, q] of contourSegments(F.f, c, undefined, 48)) view3.segment([p[0], p[1], z], [q[0], q[1], z], { color: v.th.text, width: 3, depthBias: 0.18 });
  // dieselben Linien auf den Boden gelegt
  for (const level of levelsFor(F.f, s.step))
    for (const [p, q] of contourSegments(F.f, level, undefined, 24)) view3.segment([p[0], p[1], sc.floor], [q[0], q[1], sc.floor], { color: heightColor(v, sc, level), width: 1.4 });
  axes3d(view3, v, sc);
  drawPoint(view3, v, sc, s.x0, s.y0, '');
  view3.end();
}
