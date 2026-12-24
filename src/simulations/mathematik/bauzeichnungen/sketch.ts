/** Bilder zu den Übungsaufgaben. Sie passen zu den Zahlen und verraten die Lösung nicht. */
import { withAlpha, type Rect } from '../../../sim-core';
import { fitSize, panel, text, type View } from './common';
import { bounds, dimension, drawSolid, fitFrame, frameAt, point, polygon, segment, tag } from './draw3d';
import { frontProfile, roof, sideProfile, topCells, turned, GRID, TOP_HEIGHT, type BodyId, type Heights, type RoofId } from './model';
import { projectionOf, viewSolid, type ViewKind } from './tasks';

export type Sketch =
  | { type: 'views'; id: BodyId; a: number; b: number; h: number; d: number; order: ViewKind[] }
  | { type: 'ruler'; cm: number; scale: number }
  | { type: 'wall'; m: number; scale: number }
  | { type: 'room'; w: number; d: number; scale: number }
  | { type: 'cubeplan'; h: Heights }
  | { type: 'oblique'; a: number }
  | { type: 'profiles'; h: Heights; order: number[][] }
  | { type: 'gable'; run: number; rise: number }
  | { type: 'roofplan'; kind: RoofId; a: number; b: number; beta: number }
  | { type: 'grade'; beta: number | null; percent: number | null }
  | { type: 'stairs'; storey: number; steps: number }
  | { type: 'threeviews'; h: Heights };

const LETTERS = ['A', 'B', 'C'];
const num = (v: View, x: number, d = 2) => v.fmt.num(x, d);

/** Rechteck in drei Felder teilen: nebeneinander oder untereinander, je nach Form. */
function thirds(r: Rect): Rect[] {
  const row = r.w >= r.h * 1.1;
  const gap = 8;
  const w = (r.w - 2 * gap) / 3;
  const h = Math.min(r.h, w * 1.15 + 26);
  return [0, 1, 2].map((i) => (row ? { x: r.x + i * (w + gap), y: r.y + (r.h - h) / 2, w, h } : { x: r.x, y: r.y + i * ((r.h - 2 * gap) / 3 + gap), w: r.w, h: (r.h - 2 * gap) / 3 }));
}

function heading(v: View, r: Rect, s: string): Rect {
  panel(v, r, 0.03);
  text(v, s, r.x + r.w / 2, r.y + 16, { size: fitSize(v, s, r.w - 8, 13, 700), weight: 700, align: 'center' });
  return { x: r.x + 4, y: r.y + 22, w: r.w - 8, h: r.h - 26 };
}

/** Lineal in Zentimetern, mit der Strecke aus dem Plan (oder ohne: „? cm“). */
function ruler(v: View, r: Rect, cm: number | null, reach: number): void {
  const th = v.th;
  const total = Math.ceil(reach) + 1;
  const x0 = r.x + 16;
  const w = r.w - 32;
  const step = w / total;
  const tall = Math.min(44, r.h * 0.35);
  const y = r.y + r.h / 2;
  polygon(v, [[x0 - 8, y], [x0 + w + 8, y], [x0 + w + 8, y + tall], [x0 - 8, y + tall]], withAlpha(th.series[3]!, 0.25), th.muted, 1);
  for (let i = 0; i <= total; i++) {
    segment(v, [x0 + i * step, y], [x0 + i * step, y + tall * 0.3], th.text, 1);
    if (total <= 14 || i % (total > 30 ? 5 : 2) === 0) text(v, String(i), x0 + i * step, y + tall - 7, { size: 11, align: 'center', color: th.muted });
  }
  if (cm !== null) segment(v, [x0, y - 10], [x0 + cm * step, y - 10], th.series[0]!, 5);
  const label = cm !== null ? `${num(v, cm)} cm` : '? cm';
  text(v, label, r.x + r.w / 2, y - 24, { size: 15, weight: 700, align: 'center' });
}

/** Eine gemauerte Wand mit Längenmaß. */
function brickWall(v: View, r: Rect, label: string): void {
  const th = v.th;
  const x0 = r.x + 8;
  const w = r.w - 16;
  const h = Math.max(24, r.h - 32);
  const rows = Math.max(2, Math.floor(h / 14));
  const rh = h / rows;
  polygon(v, [[x0, r.y], [x0 + w, r.y], [x0 + w, r.y + h], [x0, r.y + h]], withAlpha(th.series[1]!, 0.22), th.text, 1.5);
  const brick = 34;
  for (let i = 0; i < rows; i++) {
    if (i) segment(v, [x0, r.y + i * rh], [x0 + w, r.y + i * rh], withAlpha(th.text, 0.3), 1);
    for (let x = x0 + (i % 2 ? brick / 2 : brick); x < x0 + w - 2; x += brick) segment(v, [x, r.y + i * rh], [x, r.y + (i + 1) * rh], withAlpha(th.text, 0.3), 1);
  }
  dimension(v, [x0, r.y + h + 16], [x0 + w, r.y + h + 16], label, th.text);
}

/** Säulenbild (Aufriss oder Seitenriss eines Würfelkörpers), Kästchen von unten. */
function columns(v: View, r: Rect, heights: readonly number[]): void {
  const cell = Math.min((r.w - 6) / GRID, (r.h - 6) / TOP_HEIGHT);
  const x0 = r.x + (r.w - GRID * cell) / 2;
  const base = r.y + (r.h + TOP_HEIGHT * cell) / 2;
  heights.forEach((h, c) => {
    for (let z = 0; z < TOP_HEIGHT; z++) {
      const pts: [number, number][] = [[x0 + c * cell, base - z * cell], [x0 + (c + 1) * cell, base - z * cell], [x0 + (c + 1) * cell, base - (z + 1) * cell], [x0 + c * cell, base - (z + 1) * cell]];
      if (z < h) polygon(v, pts, withAlpha(v.th.series[0]!, 0.3), v.th.text, 1.5);
      else polygon(v, pts, undefined, withAlpha(v.th.text, 0.12), 1);
    }
  });
}

/** Grundriss oder Bauplan eines Würfelkörpers, mit oder ohne Zahlen. */
function cells(v: View, r: Rect, h: Heights, numbers: boolean): void {
  const cell = Math.min((r.w - 6) / GRID, (r.h - (numbers ? 20 : 6)) / GRID);
  const x0 = r.x + (r.w - GRID * cell) / 2;
  const y0 = r.y + (r.h - GRID * cell - (numbers ? 16 : 0)) / 2;
  topCells(h).forEach((row, i) =>
    row.forEach((on, j) => {
      const pts: [number, number][] = [[x0 + j * cell, y0 + i * cell], [x0 + (j + 1) * cell, y0 + i * cell], [x0 + (j + 1) * cell, y0 + (i + 1) * cell], [x0 + j * cell, y0 + (i + 1) * cell]];
      polygon(v, pts, on && !numbers ? withAlpha(v.th.series[0]!, 0.3) : undefined, on || numbers ? v.th.text : withAlpha(v.th.text, 0.12), on || numbers ? 1.5 : 1);
      if (numbers) text(v, String(h[i]![j]), x0 + (j + 0.5) * cell, y0 + (i + 0.5) * cell, { size: Math.max(13, cell * 0.4), weight: 700, align: 'center', base: 'middle' });
    }),
  );
  if (numbers) text(v, v.say('vorn', 'front'), x0 + (GRID * cell) / 2, y0 + GRID * cell + 13, { size: 12, color: v.th.muted, align: 'center' });
}

export function drawSketch(v: View, r: Rect, s: Sketch): void {
  if (r.h < 80 || r.w < 100) return;
  const th = v.th;
  if (s.type === 'views') {
    const solid = viewSolid(s);
    const tall = r.h > r.w * 0.6;
    const body: Rect = tall ? { x: r.x, y: r.y, w: r.w, h: r.h * 0.5 } : { x: r.x, y: r.y, w: r.w * 0.34, h: r.h };
    const rest: Rect = tall ? { x: r.x, y: r.y + body.h + 8, w: r.w, h: r.h - body.h - 8 } : { x: r.x + body.w + 8, y: r.y, w: r.w - body.w - 8, h: r.h };
    const inner = heading(v, body, v.say('Körper', 'Solid'));
    const pr = turned(-32);
    const f = fitFrame([solid], pr, { ...inner, h: inner.h - 22 }, 8);
    drawSolid(v, solid, pr, f, { color: th.series[0]!, shade: true });
    // Pfeil von vorn auf die Vorderseite
    const X = Math.max(...solid.v.map((p) => p[0]));
    const to = point(f, pr, [X / 2, 0, 0]);
    const from: [number, number] = [to[0] - 16, Math.min(body.y + body.h - 16, to[1] + 30)];
    segment(v, from, [to[0] - 2, to[1] + 5], th.series[1]!, 2);
    polygon(v, [[to[0], to[1] + 2], [to[0] - 9, to[1] + 7], [to[0] - 2, to[1] + 12]], th.series[1]!);
    tag(v, v.say('von vorn', 'from the front'), from[0] - 3, from[1] + 5, th.series[1]!, 12, 'right');
    // Alle drei Zeichnungen im gleichen Maßstab, damit sich die Maße vergleichen lassen
    const boxes = thirds(rest).map((c, i) => heading(v, c, v.say(`Zeichnung ${LETTERS[i]}`, `Drawing ${LETTERS[i]}`)));
    const prs = s.order.map((kind) => projectionOf(kind, solid));
    const scale = Math.min(...boxes.map((box, i) => fitFrame([solid], prs[i]!, box, 6).s));
    boxes.forEach((box, i) => {
      const b = bounds([solid], prs[i]!);
      const own = frameAt(box.x + box.w / 2 - ((b.u0 + b.u1) / 2) * scale, box.y + box.h / 2 + ((b.v0 + b.v1) / 2) * scale, scale);
      drawSolid(v, solid, prs[i]!, own, { color: th.series[0]! });
    });
    return;
  }
  if (s.type === 'profiles') {
    const tall = r.h > r.w * 0.6;
    const planBox: Rect = tall ? { x: r.x, y: r.y, w: r.w, h: r.h * 0.55 } : { x: r.x, y: r.y, w: r.w * 0.3, h: r.h };
    const rest: Rect = tall ? { x: r.x, y: r.y + planBox.h + 8, w: r.w, h: r.h - planBox.h - 8 } : { x: r.x + planBox.w + 8, y: r.y, w: r.w - planBox.w - 8, h: r.h };
    cells(v, heading(v, planBox, v.say('Bauplan', 'Plan')), s.h, true);
    thirds(rest).forEach((c, i) => columns(v, heading(v, c, v.say(`Zeichnung ${LETTERS[i]}`, `Drawing ${LETTERS[i]}`)), s.order[i]!));
    return;
  }
  if (s.type === 'threeviews') {
    const titles = [v.say('Aufriss', 'Front'), v.say('Seitenriss', 'Side (left)'), v.say('Grundriss', 'Plan')];
    thirds(r).forEach((c, i) => {
      const box = heading(v, c, titles[i]!);
      if (i === 0) columns(v, box, frontProfile(s.h));
      else if (i === 1) columns(v, box, sideProfile(s.h));
      else cells(v, box, s.h, false);
    });
    return;
  }
  const mid = r.x + r.w / 2;
  if (s.type === 'ruler' || s.type === 'wall') {
    const half = (r.h - 8) / 2;
    const plan: Rect = { x: r.x, y: s.type === 'ruler' ? r.y : r.y + half + 8, w: r.w, h: half };
    const real: Rect = { x: r.x, y: s.type === 'ruler' ? r.y + half + 8 : r.y, w: r.w, h: half };
    ruler(v, heading(v, plan, v.say(`Im Plan (1 : ${s.scale})`, `On the plan (1 : ${s.scale})`)), s.type === 'ruler' ? s.cm : null, s.type === 'ruler' ? s.cm : 29);
    brickWall(v, heading(v, real, v.say('In Wirklichkeit', 'In reality')), s.type === 'wall' ? `${num(v, s.m)} m` : '? m');
    return;
  }
  panel(v, r, 0.03);
  if (s.type === 'cubeplan') {
    cells(v, { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: r.h - 8 }, s.h, true);
  } else if (s.type === 'room') {
    const k = Math.min((r.w - 90) / s.w, (r.h - 70) / s.d);
    const x0 = mid - (s.w * k) / 2 + 16;
    const y0 = r.y + (r.h - s.d * k) / 2 - 8;
    const p: [number, number][] = [[x0, y0], [x0 + s.w * k, y0], [x0 + s.w * k, y0 + s.d * k], [x0, y0 + s.d * k]];
    polygon(v, p, withAlpha(th.series[0]!, 0.14), th.text, 2.5);
    text(v, v.say(`Plan 1 : ${s.scale}`, `Plan 1 : ${s.scale}`), x0 + (s.w * k) / 2, y0 + (s.d * k) / 2, { size: 13, align: 'center', base: 'middle', color: th.muted });
    dimension(v, [x0, y0 + s.d * k + 16], [x0 + s.w * k, y0 + s.d * k + 16], `${s.w} cm`, th.text);
    dimension(v, [x0 - 8, y0], [x0 - 8, y0 + s.d * k], `${s.d} cm`, th.text, true);
  } else if (s.type === 'oblique') {
    // Nur die Vorderfläche und die Richtung der Tiefenkanten, keine Länge dafür
    const k = Math.min((r.w - 90) / 1.6, (r.h - 60) / 1.45);
    const x0 = mid - k * 0.65;
    const y0 = r.y + (r.h + 1.16 * k + 24) / 2 - 24;
    polygon(v, [[x0, y0], [x0 + k, y0], [x0 + k, y0 - k], [x0, y0 - k]], withAlpha(th.series[0]!, 0.12), th.text, 2.5);
    const e = k * 0.16;
    for (const [x, y] of [[x0, y0 - k], [x0 + k, y0 - k], [x0 + k, y0]] as const) segment(v, [x, y], [x + e, y - e], th.series[1]!, 2.5, [5, 3]);
    text(v, '?', x0 + k + e + 10, y0 - e, { size: 20, weight: 700, color: th.series[1]!, align: 'center' });
    dimension(v, [x0, y0 + 16], [x0 + k, y0 + 16], `${s.a} cm`, th.text);
    text(v, v.say('45°, verkürzt', '45°, shortened'), x0 + k / 2, y0 - k / 2, { size: 13, align: 'center', color: th.muted });
  } else if (s.type === 'gable') {
    const wall = 0.6;
    const k = Math.min((r.w - 90) / (2 * s.run), (r.h - 56) / (s.rise + wall));
    const x0 = mid - s.run * k + 12;
    const y0 = r.y + (r.h - (s.rise + wall) * k - 22) / 2 + s.rise * k;
    polygon(v, [[x0, y0], [x0 + 2 * s.run * k, y0], [x0 + 2 * s.run * k, y0 + wall * k], [x0, y0 + wall * k]], withAlpha(th.text, 0.1), th.muted, 1);
    polygon(v, [[x0, y0], [x0 + s.run * k, y0 - s.rise * k], [x0 + 2 * s.run * k, y0]], withAlpha(th.series[1]!, 0.16), th.text, 2);
    segment(v, [x0 + s.run * k, y0], [x0 + s.run * k, y0 - s.rise * k], th.muted, 1, [4, 3]);
    dimension(v, [x0, y0 + wall * k + 14], [x0 + 2 * s.run * k, y0 + wall * k + 14], `${num(v, 2 * s.run)} m`, th.text);
    dimension(v, [x0 - 8, y0 - s.rise * k], [x0 - 8, y0], `${num(v, s.rise)} m`, th.text, true);
    tag(v, 's = ?', x0 + s.run * k * 0.5 - 22, y0 - s.rise * k * 0.5 - 12, th.series[1]!, 14);
  } else if (s.type === 'roofplan') {
    const rf = roof(s.kind, s.a, s.b, s.beta);
    const k = Math.min((r.w - 90) / s.a, (r.h - 74) / s.b);
    const x0 = mid - (s.a * k) / 2 + 16;
    const y0 = r.y + 28 + (r.h - 74 - s.b * k) / 2;
    const P = (x: number, y: number): [number, number] => [x0 + x * k, y0 + y * k];
    polygon(v, [P(0, 0), P(s.a, 0), P(s.a, s.b), P(0, s.b)], withAlpha(th.series[1]!, 0.16), th.text, 2);
    if (s.kind === 'sattel') segment(v, P(0, s.b / 2), P(s.a, s.b / 2), th.text, 2);
    if (s.kind === 'walm') {
      const i = rf.run;
      segment(v, P(i, s.b / 2), P(s.a - i, s.b / 2), th.text, 2);
      for (const [cx, cy, x] of [[0, 0, i], [0, s.b, i], [s.a, 0, s.a - i], [s.a, s.b, s.a - i]] as const) segment(v, P(cx, cy), P(x, s.b / 2), th.text, 1.5);
    }
    if (s.kind === 'pult') {
      segment(v, P(s.a / 2, s.b * 0.25), P(s.a / 2, s.b * 0.72), th.muted, 2);
      polygon(v, [P(s.a / 2, s.b * 0.82), [P(s.a / 2, 0)[0] - 5, P(0, s.b * 0.72)[1]], [P(s.a / 2, 0)[0] + 5, P(0, s.b * 0.72)[1]]], th.muted);
    }
    text(v, v.say(`Grundriss, Neigung überall ${s.beta}°`, `Plan view, pitch ${s.beta}° everywhere`), mid, r.y + 17, { size: 13, weight: 700, align: 'center' });
    dimension(v, P(0, s.b).map((x, i) => (i ? x + 16 : x)) as [number, number], P(s.a, s.b).map((x, i) => (i ? x + 16 : x)) as [number, number], `${s.a} m`, th.text);
    dimension(v, [x0 - 8, y0], [x0 - 8, y0 + s.b * k], `${s.b} m`, th.text, true);
  } else if (s.type === 'grade') {
    const beta = s.beta ?? (Math.atan(s.percent! / 100) * 180) / Math.PI;
    const rise = Math.tan((beta * Math.PI) / 180);
    const k = Math.min(r.w - 130, (r.h - 70) / Math.max(rise, 0.2));
    const x0 = mid - k / 2;
    const y0 = r.y + (r.h + rise * k + 24) / 2 - 24;
    polygon(v, [[x0, y0], [x0 + k, y0], [x0 + k, y0 - rise * k]], withAlpha(th.series[1]!, 0.16), th.text, 2);
    // Winkelbogen; die Beschriftung steht links davor
    const g = v.g;
    g.save();
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x0, y0, Math.min(34, k * 0.3), (-beta * Math.PI) / 180, 0);
    g.stroke();
    g.restore();
    text(v, s.beta === null ? '? °' : `${s.beta}°`, x0 - 6, y0 - 6, { size: 14, weight: 700, align: 'right' });
    dimension(v, [x0, y0 + 16], [x0 + k, y0 + 16], '100 %', th.text);
    const up = s.percent === null ? '? %' : `${s.percent} %`;
    dimension(v, [x0 + k + 28, y0 - rise * k], [x0 + k + 28, y0], up, th.text);
  } else {
    // Treppe mit der gegebenen Zahl an Stufen
    const k = Math.min((r.w - 80) / (s.steps * 26), (r.h - 40) / (s.steps * 17));
    const x0 = mid - (s.steps * 26 * k) / 2 + 28;
    const y0 = r.y + (r.h + s.steps * 17 * k) / 2;
    const pts: [number, number][] = [[x0, y0]];
    for (let i = 0; i < s.steps; i++) pts.push([x0 + i * 26 * k, y0 - (i + 1) * 17 * k], [x0 + (i + 1) * 26 * k, y0 - (i + 1) * 17 * k]);
    pts.push([x0 + s.steps * 26 * k, y0]);
    polygon(v, pts, withAlpha(th.series[1]!, 0.2), th.text, 1.5);
    dimension(v, [x0 - 8, y0 - s.steps * 17 * k], [x0 - 8, y0], `${s.storey} cm`, th.text, true);
    text(v, v.say(`${s.steps} Stufen`, `${s.steps} steps`), x0 + 6, y0 - s.steps * 17 * k + 14, { size: 14, weight: 700 });
  }
}
