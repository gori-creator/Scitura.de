/**
 * Ansicht „Dach in wahrer Größe“: Querschnitt mit Neigung und Umklappen,
 * Dach im Grundriss und die Dachflächen in wahrer Größe.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, fitSize, footer, measure, panel, table, tableHeight, text, titleRow, type View } from './common';
import { dimension, dot2, polygon, segment } from './draw3d';
import { percentFromDeg, roof, roofFaces, TILES_PER_M2, type P2, type RoofId } from './model';
import { drawTiles, type ImageKey } from './tiles';

export interface RoofState {
  kind: RoofId;
  a: number;
  b: number;
  beta: number;
  /** Umklappen in Prozent: 0 = wie im Grundriss, 100 = wahre Größe */
  open: number;
}

export const ROOF_NAMES: Record<RoofId, [string, string]> = {
  sattel: ['Satteldach', 'Gable roof'],
  walm: ['Walmdach', 'Hip roof'],
  pult: ['Pultdach', 'Shed roof'],
};

export function roofMessage(v: Pick<View, 'say' | 'fmt' | 'veiled'>, s: RoofState): string {
  if (s.beta === 45 && !v.veiled) return v.say('45° Neigung sind 100 %: Auf 1 m waagerecht kommt 1 m Höhe. Senkrecht wäre 90°, dafür gibt es keine Prozentzahl.', 'A pitch of 45° is 100 %: 1 m up for 1 m across. Vertical would be 90°, which has no percentage.');
  if (s.open < 100) return v.say('Klappe die Dachfläche um, bis sie flach liegt. Erst dann sieht man ihre wahre Größe.', 'Unfold the roof surface until it lies flat. Only then do you see its true size.');
  return v.say('Umgeklappt liegt die Fläche parallel zur Zeichenebene: Sie erscheint in wahrer Größe und ist länger als im Grundriss.', 'Unfolded, the surface is parallel to the drawing plane: it appears in true size and is longer than in the plan.');
}

export function roofResult(v: Pick<View, 'say' | 'fmt'>, s: RoofState): string {
  const r = roof(s.kind, s.a, s.b, s.beta);
  const n = (x: number, d = 2) => v.fmt.num(x, d);
  const extra = s.kind === 'walm' ? v.say(` Ein Grat ist ${n(r.hip)} m lang.`, ` A hip edge is ${n(r.hip)} m long.`) : '';
  return (
    v.say(
      `Schräge s ≈ ${n(r.s)} m (im Grundriss ${n(r.run)} m). Dachfläche ≈ ${n(r.real, 1)} m², Grundfläche ${n(r.inPlan, 1)} m². Neigung ${n(s.beta, 0)}° ≈ ${n(percentFromDeg(s.beta), 1)} %.`,
      `Slope s ≈ ${n(r.s)} m (${n(r.run)} m in the plan). Roof surface ≈ ${n(r.real, 1)} m², ground area ${n(r.inPlan, 1)} m². Pitch ${n(s.beta, 0)}° ≈ ${n(percentFromDeg(s.beta), 1)} %.`,
    ) + extra
  );
}

/** Überschrift eines Feldes; gibt den Platz darunter zurück. */
function field(v: View, r: Rect, title: string): Rect {
  panel(v, r, 0.025);
  const size = fitSize(v, title, r.w - 14, 13, 700);
  text(v, title, r.x + 7, r.y + 16, { size, weight: 700 });
  return { x: r.x + 4, y: r.y + 24, w: r.w - 8, h: r.h - 28 };
}

/** Querschnitt: Wände, Dach, Neigungswinkel und das Umklappen der Schräge. */
function profile(v: View, r: Rect, s: RoofState): void {
  const box = field(v, r, s.kind === 'walm' ? v.say('Querschnitt', 'Cross-section') : v.say('Querschnitt (Giebel)', 'Cross-section (gable)'));
  const roofData = roof(s.kind, s.a, s.b, s.beta);
  const th = v.th;
  const wall = 1.4;
  const span = s.b;
  const widest = Math.max(span, roofData.s);
  const k = Math.min((box.w - 70) / widest, (box.h - 42) / (roofData.rise + wall));
  const ox = box.x + 46 + Math.max(0, (box.w - 70 - widest * k) / 2);
  const eave = box.y + box.h - 24 - wall * k;
  const X = (m: number) => ox + m * k;
  const Y = (m: number) => eave - m * k;
  polygon(v, [[X(0), Y(0)], [X(span), Y(0)], [X(span), Y(-wall)], [X(0), Y(-wall)]], withAlpha(th.text, 0.1), th.muted);
  const tri: [number, number][] = s.kind === 'pult' ? [[X(0), Y(0)], [X(s.b), Y(roofData.rise)], [X(s.b), Y(0)]] : [[X(0), Y(0)], [X(s.b / 2), Y(roofData.rise)], [X(s.b), Y(0)]];
  polygon(v, tri, withAlpha(th.series[1]!, 0.14), th.text);
  const run = roofData.run;
  if (s.kind !== 'pult') segment(v, [X(s.b / 2), Y(roofData.rise)], [X(s.b / 2), Y(0)], th.muted, 1, [3, 3]);
  // Schräge hervorgehoben und um die Traufe nach unten gedreht
  segment(v, [X(0), Y(0)], [X(run), Y(roofData.rise)], th.series[1]!, 3.5);
  const beta = (s.beta * Math.PI) / 180;
  const turn = beta * (1 - s.open / 100);
  const end: [number, number] = [X(roofData.s * Math.cos(turn)), Y(roofData.s * Math.sin(turn))];
  const g = v.g;
  g.save();
  g.setLineDash([3, 4]);
  g.strokeStyle = th.series[0]!;
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(X(0), Y(0), roofData.s * k, -beta, -turn);
  g.stroke();
  g.restore();
  segment(v, [X(0), Y(0)], end, th.series[0]!, 3);
  dot2(v, end, th.series[0]!, 4);
  // Winkelbogen links an der Traufe, Zahl außerhalb davon
  g.save();
  g.strokeStyle = th.text;
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(X(0), Y(0), Math.min(26, run * k * 0.45), -beta, 0);
  g.stroke();
  g.restore();
  text(v, `${v.fmt.num(s.beta, 0)}°`, X(0) - 6, Y(0) - 8, { size: 12.5, weight: 700, align: 'right' });
  const n = (x: number) => `${v.fmt.num(x, 2)} m`;
  dimension(v, [X(0), Y(-wall) + 14], [X(run), Y(-wall) + 14], n(run), th.muted);
  // Legende statt Beschriftung an den Linien
  const l1 = v.say('Dachschräge s', 'slope s');
  const l2 = v.say('umgeklappt', 'unfolded');
  const lx = box.x + 2;
  segment(v, [lx, box.y + 8], [lx + 14, box.y + 8], th.series[1]!, 3.5);
  text(v, l1, lx + 19, box.y + 8, { size: 12, base: 'middle' });
  const lx2 = lx + 19 + measure(v, l1, 12) + 14;
  segment(v, [lx2, box.y + 8], [lx2 + 14, box.y + 8], th.series[0]!, 3);
  text(v, l2, lx2 + 19, box.y + 8, { size: 12, base: 'middle' });
}

/** Draufsicht auf das Dach: Traufe, First, Grate. */
function planView(v: View, r: Rect, s: RoofState): void {
  const box = field(v, r, v.say('Dach im Grundriss', 'Roof in the plan'));
  const th = v.th;
  const k = Math.min((box.w - 56) / s.a, (box.h - 34) / s.b);
  const ox = box.x + 46 + (box.w - 56 - s.a * k) / 2;
  const oy = box.y + 4;
  const X = (m: number) => ox + m * k;
  const Y = (m: number) => oy + m * k;
  const rect: [number, number][] = [[X(0), Y(0)], [X(s.a), Y(0)], [X(s.a), Y(s.b)], [X(0), Y(s.b)]];
  polygon(v, rect, withAlpha(th.series[1]!, 0.14), th.text);
  if (s.kind === 'sattel') segment(v, [X(0), Y(s.b / 2)], [X(s.a), Y(s.b / 2)], th.series[1]!, 2.5);
  if (s.kind === 'walm') {
    const i = Math.min(s.a, s.b) / 2;
    segment(v, [X(i), Y(s.b / 2)], [X(s.a - i), Y(s.b / 2)], th.series[1]!, 2.5);
    for (const [cx, cy, x] of [[0, 0, i], [0, s.b, i], [s.a, 0, s.a - i], [s.a, s.b, s.a - i]] as const) segment(v, [X(cx), Y(cy)], [X(x), Y(s.b / 2)], th.text, 1.5);
  }
  if (s.kind === 'pult') {
    // Pfeil in Fallrichtung
    segment(v, [X(s.a / 2), Y(s.b * 0.2)], [X(s.a / 2), Y(s.b * 0.8)], th.muted, 1.5);
    polygon(v, [[X(s.a / 2), Y(s.b * 0.86)], [X(s.a / 2) - 5, Y(s.b * 0.86) - 9], [X(s.a / 2) + 5, Y(s.b * 0.86) - 9]], th.muted);
  }
  dimension(v, [X(0), Y(s.b) + 16], [X(s.a), Y(s.b) + 16], `${v.fmt.num(s.a, 2)} m`, th.muted);
  dimension(v, [X(0) - 16, Y(0)], [X(0) - 16, Y(s.b)], `${v.fmt.num(s.b, 2)} m`, th.muted);
}

/** Alle Dachflächen nebeneinander, so weit umgeklappt wie eingestellt. */
function faces(v: View, r: Rect, s: RoofState): void {
  const full = s.open >= 100;
  const box = field(v, r, full ? v.say('Dachflächen in wahrer Größe', 'Roof surfaces in true size') : v.say(`Dachflächen beim Umklappen (${s.open} %)`, `Roof surfaces while unfolding (${s.open} %)`));
  const th = v.th;
  const list = roofFaces(s.kind, s.a, s.b, s.beta, s.open / 100);
  const data = roof(s.kind, s.a, s.b, s.beta);
  const widths = list.map((f) => Math.max(...f.poly.map((p) => p[0])));
  const total = widths.reduce((a, b) => a + b, 0);
  const gapPx = 66;
  const k = Math.min((box.w - gapPx * list.length - 6) / total, (box.h - 44) / data.s);
  let x = box.x + Math.max(0, (box.w - total * k - gapPx * list.length) / 2) + gapPx - 8;
  list.forEach((face, i) => {
    const depth = Math.max(...face.poly.map((p) => p[1]));
    const base = box.y + 20 + data.s * k;
    const pt = (p: P2): [number, number] => [x + p[0] * k, base - p[1] * k];
    polygon(v, face.poly.map(pt), withAlpha(th.series[1]!, 0.16), th.series[1]!, 2);
    text(v, v.say(`${face.count} × so eine Fläche`, `${face.count} × this face`), x + (widths[i]! * k) / 2, box.y + 10, { size: 12, align: 'center', base: 'middle', color: th.muted });
    dimension(v, [x, base + 14], [x + widths[i]! * k, base + 14], `${v.fmt.num(widths[i]!, 2)} m`, th.muted);
    const len = v.veiled ? '?' : `${v.fmt.num(depth, 2)} m`;
    dimension(v, [x - 8, base - depth * k], [x - 8, base], len, th.series[1]!, true);
    x += widths[i]! * k + gapPx;
  });
}

export function drawRoof(v: View, r: Rect, s: RoofState, message: string): void {
  titleRow(v, `${v.say('Dach in wahrer Größe', 'Roof in true size')}: ${ROOF_NAMES[s.kind][v.lang === 'en' ? 1 : 0]}`, r.w, `${v.say('Neigung', 'Pitch')} ${v.fmt.num(s.beta, 0)}°`);
  const bottom = footer(v, r, { text: message, tone: 'info' });
  const a = areas(v, r, bottom);
  const m = a.main;
  const data = roof(s.kind, s.a, s.b, s.beta);
  const hide = (x: string) => (v.veiled ? '?' : x);
  const n = (x: number, d = 2) => v.fmt.num(x, d);
  const rows = [
    [v.say('Größe', 'Quantity'), v.say('Wert', 'Value')],
    [v.say('Grundfläche a · b', 'Ground area a · b'), `${n(data.inPlan, 1)} m²`],
    [v.say('Dachfläche', 'Roof surface'), hide(`≈ ${n(data.real, 1)} m²`)],
    [v.say('Neigung', 'Pitch'), hide(`${n(s.beta, 0)}° ≈ ${n(percentFromDeg(s.beta), 1)} %`)],
    [v.say(`Ziegel (${TILES_PER_M2} je m², Annahme)`, `Tiles (${TILES_PER_M2} per m², assumed)`), hide(`≈ ${v.fmt.num(Math.round((data.real * TILES_PER_M2) / 10) * 10, 0)}`)],
  ];
  const th = tableHeight(rows.length, 12.5);
  const free: Rect = { x: m.x, y: m.y, w: m.w, h: m.h - th - 8 };
  if (v.compact) {
    const h = (free.h - 16) / 3;
    profile(v, { ...free, h }, s);
    planView(v, { ...free, y: free.y + h + 8, h }, s);
    faces(v, { ...free, y: free.y + 2 * (h + 8), h }, s);
  } else {
    const h = free.h * 0.55;
    const w = (free.w - 8) * 0.55;
    profile(v, { ...free, w, h }, s);
    planView(v, { x: free.x + w + 8, y: free.y, w: free.w - w - 8, h }, s);
    faces(v, { ...free, y: free.y + h + 8, h: free.h - h - 8 }, s);
  }
  table(v, m.x, m.y + m.h - th, m.w, rows, { size: 12.5 });
  const photo: Record<RoofId, ImageKey> = { sattel: 'satteldach', walm: 'walmdach', pult: 'pultdach' };
  drawTiles(v, a.tiles, [photo[s.kind], s.kind === 'walm' ? 'dachstuhl' : 'dachziegel']);
}
