/**
 * Ansicht „Körper aus Würfeln“: Bauplan mit Höhenzahlen, räumliches Bild und
 * die drei Ansichten; auf Wunsch ein anderer Körper mit denselben Ansichten.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { areas, fitSize, footer, panel, text, titleRow, type View } from './common';
import { frameAt, polygon, segment } from './draw3d';
import { cubeCount, cubeSolid, cubesBackToFront, frontFaces, frontProfile, sameViews, sideProfile, topCells, turned, GRID, TOP_HEIGHT, writeHeights, type Heights, type V3 } from './model';
import { drawTiles } from './tiles';

export interface CubeState {
  h: Heights;
  rot: number;
  other: boolean;
  nr: number;
}

/** Die anderen Körper mit denselben Ansichten (ohne den eingestellten). */
export function alternatives(h: Heights): Heights[] {
  const own = writeHeights(h);
  return sameViews(h)
    .filter((x) => writeHeights(x) !== own)
    .sort((a, b) => cubeCount(a) - cubeCount(b) || writeHeights(a).localeCompare(writeHeights(b)));
}

export function cubeMessage(v: Pick<View, 'say' | 'fmt' | 'veiled'>, s: CubeState): string {
  if (!cubeCount(s.h)) return v.say('Tippe im Bauplan auf ein Feld, um Würfel zu stapeln (0 bis 3 übereinander).', 'Tap a square in the building plan to stack cubes (0 to 3 high).');
  const all = sameViews(s.h);
  if (all.length === 1) return v.say('Bei diesem Körper legen die drei Ansichten alle Höhen fest. Das ist nicht immer so.', 'For this solid the three views fix every height. That is not always so.');
  const counts = all.map(cubeCount);
  if (v.veiled) return v.say('Drei Ansichten legen den Körper nicht immer fest. Suche einen zweiten.', 'Three views do not always fix the solid. Look for a second one.');
  return v.say(
    `Es gibt ${all.length} Körper mit genau diesen drei Ansichten, mit ${Math.min(...counts)} bis ${Math.max(...counts)} Würfeln. Die Ansichten allein genügen hier nicht.`,
    `${all.length} solids have exactly these three views, with ${Math.min(...counts)} to ${Math.max(...counts)} cubes. The views alone are not enough here.`,
  );
}

export function cubeResult(v: Pick<View, 'say' | 'fmt'>, s: CubeState): string {
  return v.say(
    `${cubeCount(s.h)} Würfel. Aufriss ${frontProfile(s.h).join(', ')}; Seitenriss von links ${sideProfile(s.h).join(', ')}.`,
    `${cubeCount(s.h)} cubes. Front view ${frontProfile(s.h).join(', ')}; side view from the left ${sideProfile(s.h).join(', ')}.`,
  );
}

/** Bauplan: Grundfläche von oben mit der Höhe in jedem Feld. */
function plan(v: View, r: Rect, h: Heights, title: string, tappable: boolean): void {
  panel(v, r, 0.025);
  text(v, title, r.x + r.w / 2, r.y + 17, { size: fitSize(v, title, r.w - 10, 13, 700), weight: 700, align: 'center' });
  const cell = Math.min((r.w - 16) / GRID, (r.h - 48) / GRID, 62);
  const x0 = r.x + (r.w - GRID * cell) / 2;
  const y0 = r.y + 25 + Math.max(0, (r.h - 45 - GRID * cell) / 2);
  h.forEach((row, i) =>
    row.forEach((n, j) => {
      const box: Rect = { x: x0 + j * cell, y: y0 + i * cell, w: cell, h: cell };
      const g = v.g;
      g.save();
      roundRect(g, box.x + 2, box.y + 2, cell - 4, cell - 4, 5);
      g.fillStyle = n ? withAlpha(v.th.series[0]!, 0.1 + 0.1 * n) : v.th.bg;
      g.fill();
      g.strokeStyle = v.th.text;
      g.lineWidth = 1;
      g.stroke();
      g.restore();
      text(v, String(n), box.x + cell / 2, box.y + cell / 2, { size: Math.max(14, cell * 0.4), weight: 700, align: 'center', base: 'middle' });
      if (tappable) v.hit(`cell:${i}:${j}`, box, v.say(`Feld Reihe ${i + 1}, Spalte ${j + 1}: ${n} Würfel, antippen erhöht`, `Square row ${i + 1}, column ${j + 1}: ${n} cubes, tap to add`));
    }),
  );
  text(v, v.say('vorn', 'front'), r.x + r.w / 2, y0 + GRID * cell + 13, { size: 12, color: v.th.muted, align: 'center' });
}

/** Räumliches Bild aus Einheitswürfeln, von hinten nach vorn gemalt. */
function stack(v: View, r: Rect, h: Heights, rot: number, title: string): void {
  panel(v, r, 0.025);
  text(v, title, r.x + r.w / 2, r.y + 17, { size: fitSize(v, title, r.w - 10, 13, 700), weight: 700, align: 'center' });
  const pr = turned(rot, 28);
  const corners: V3[] = [];
  for (const x of [0, GRID]) for (const y of [0, GRID]) for (const z of [0, TOP_HEIGHT]) corners.push([x, y, z]);
  const us = corners.map(pr.u);
  const vs = corners.map(pr.v);
  const inner: Rect = { x: r.x + 4, y: r.y + 24, w: r.w - 8, h: r.h - 30 };
  const s = Math.min(inner.w / (Math.max(...us) - Math.min(...us)), inner.h / (Math.max(...vs) - Math.min(...vs)));
  const f = frameAt(inner.x + inner.w / 2 - ((Math.max(...us) + Math.min(...us)) / 2) * s, inner.y + inner.h / 2 + ((Math.max(...vs) + Math.min(...vs)) / 2) * s, s);
  // Grundplatte mit Feldern
  const ground = withAlpha(v.th.text, 0.25);
  for (let i = 0; i <= GRID; i++) {
    segment(v, [f.x(pr.u([i, 0, 0])), f.y(pr.v([i, 0, 0]))], [f.x(pr.u([i, GRID, 0])), f.y(pr.v([i, GRID, 0]))], ground, 1);
    segment(v, [f.x(pr.u([0, i, 0])), f.y(pr.v([0, i, 0]))], [f.x(pr.u([GRID, i, 0])), f.y(pr.v([GRID, i, 0]))], ground, 1);
  }
  for (const [x, y, z] of cubesBackToFront(h, pr)) {
    const cube = cubeSolid(x, y, z);
    for (const i of frontFaces(cube, pr)) {
      const pts = cube.f[i]!.map((k) => [f.x(pr.u(cube.v[k]!)), f.y(pr.v(cube.v[k]!))] as const);
      polygon(v, pts, v.th.bg);
      polygon(v, pts, withAlpha(v.th.series[0]!, 0.16 + 0.12 * (i % 3)), v.th.text, 1.2);
    }
  }
}

/** Die drei Ansichten als Kästchenfelder in einer Zeile. */
function views(v: View, r: Rect, h: Heights): void {
  const front = frontProfile(h);
  const side = sideProfile(h);
  const occ = topCells(h);
  const w = (r.w - 16) / 3;
  const data: [string, (row: number, col: number) => boolean][] = [
    [v.say('Aufriss (vorn)', 'Front view'), (row, col) => front[col]! >= GRID - row],
    [v.say('Seitenriss (links)', 'Side (left)'), (row, col) => side[col]! >= GRID - row],
    [v.say('Grundriss (oben)', 'Plan (top)'), (row, col) => occ[row]![col]!],
  ];
  data.forEach(([title, filled], i) => {
    const c: Rect = { x: r.x + i * (w + 8), y: r.y, w, h: r.h };
    panel(v, c, 0.025);
    text(v, title, c.x + c.w / 2, c.y + 17, { size: fitSize(v, title, c.w - 8, 13, 700), weight: 700, align: 'center' });
    const cell = Math.min((c.w - 14) / GRID, (c.h - 36) / GRID);
    const x0 = c.x + (c.w - GRID * cell) / 2;
    const y0 = c.y + 26 + Math.max(0, (c.h - 32 - GRID * cell) / 2);
    for (let row = 0; row < GRID; row++)
      for (let col = 0; col < GRID; col++) {
        const pts: [number, number][] = [[x0 + col * cell, y0 + row * cell], [x0 + (col + 1) * cell, y0 + row * cell], [x0 + (col + 1) * cell, y0 + (row + 1) * cell], [x0 + col * cell, y0 + (row + 1) * cell]];
        if (filled(row, col)) polygon(v, pts, withAlpha(v.th.series[0]!, 0.3), v.th.text, 1.5);
        else polygon(v, pts, undefined, withAlpha(v.th.text, 0.12), 1);
      }
  });
}

/** Gibt die Flächen der räumlichen Bilder zurück (zum Drehen durch Ziehen). */
export function drawCubes(v: View, r: Rect, s: CubeState, message: string): Rect[] {
  titleRow(v, v.say('Körper aus Würfeln', 'Solids made of cubes'), r.w, v.veiled ? '' : v.say(`${cubeCount(s.h)} Würfel`, `${cubeCount(s.h)} cubes`));
  const bottom = footer(v, r, { text: message, tone: 'info' });
  const a = areas(v, r, bottom);
  const m = a.main;
  const alts = s.other ? alternatives(s.h) : [];
  const alt = alts.length ? alts[(s.nr - 1) % alts.length]! : null;
  const rows = s.other ? 3 : 2;
  const gap = 8;
  const viewH = (m.h - gap * (rows - 1)) * (s.other ? 0.26 : 0.4);
  const rowH = (m.h - viewH - gap * (rows - 1)) / (rows - 1);
  const pw = (m.w - gap) * 0.42;
  plan(v, { x: m.x, y: m.y, w: pw, h: rowH }, s.h, s.other ? v.say('Bauplan A', 'Plan A') : v.say('Bauplan', 'Building plan'), true);
  const turnable: Rect[] = [{ x: m.x + pw + gap, y: m.y, w: m.w - pw - gap, h: rowH }];
  stack(v, turnable[0]!, s.h, s.rot, v.say('Körper (ziehen dreht)', 'Solid (drag to turn)'));
  views(v, { x: m.x, y: m.y + rowH + gap, w: m.w, h: viewH }, s.h);
  if (s.other) {
    const y = m.y + rowH + viewH + 2 * gap;
    if (alt) {
      plan(v, { x: m.x, y, w: pw, h: rowH }, alt, v.say(`Bauplan B (${(s.nr - 1) % alts.length + 1} von ${alts.length})`, `Plan B (${(s.nr - 1) % alts.length + 1} of ${alts.length})`), false);
      turnable.push({ x: m.x + pw + gap, y, w: m.w - pw - gap, h: rowH });
      stack(v, turnable[1]!, alt, s.rot, v.say(`Gleiche Ansichten, ${cubeCount(alt)} Würfel`, `Same views, ${cubeCount(alt)} cubes`));
    } else {
      panel(v, { x: m.x, y, w: m.w, h: rowH }, 0.025);
      const t = v.say('Kein anderer Körper hat diese Ansichten.', 'No other solid has these views.');
      text(v, t, m.x + m.w / 2, y + rowH / 2, { size: fitSize(v, t, m.w - 16, 14, 700), weight: 700, align: 'center', base: 'middle' });
    }
  }
  drawTiles(v, a.tiles, ['wuerfelstapel', 'bausteine']);
  return turnable;
}
