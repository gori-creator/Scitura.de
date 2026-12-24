/** Ansicht „Kippfiguren“: Necker-Würfel, Vase oder Gesichter, umklappende Treppe, Rautenmuster. */
import { mixColor, withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, line, panel, paragraph, polygon, titleRow, veilCard, L, type Base, type Message, type View } from './common';
import { CUBE_EDGES, neckerCorners, rhombi, rhombusCenters, rotate, type KippFig, type Pt } from './model';
import { drawTiles, type ImageKey } from './tiles';

export interface KippState {
  fig: KippFig;
  /** Lesart: 0 = offen, 1 oder 2 */
  side: number;
  /** Drehung in Grad */
  angle: number;
}

const TITLES: Record<KippFig, { de: string; en: string }> = {
  necker: L('Necker-Würfel', 'Necker cube'),
  vase: L('Vase oder zwei Gesichter', 'Vase or two faces'),
  treppe: L('Die umklappende Treppe', 'The flipping staircase'),
  wuerfel: L('Würfel aus Rauten', 'Cubes made of rhombuses'),
};
const TILES: Record<KippFig, [ImageKey, ImageKey]> = {
  necker: ['wuerfel', 'holz'],
  vase: ['vase', 'papier'],
  treppe: ['treppe', 'mauer'],
  wuerfel: ['holz', 'fliesen'],
};

const NOTES: Record<KippFig, { de: string; en: string }> = {
  necker: L('Die Zeichnung hat 8 Eckpunkte und 12 Strecken. Aus ihnen folgt nicht, welche Fläche vorn liegt.', 'The drawing has 8 corner points and 12 segments. They do not decide which face is in front.'),
  vase: L('Die Figur ist achsensymmetrisch: Spiegeln an der Mittellinie ändert nichts.', 'The figure has line symmetry: reflecting it in the middle line changes nothing.'),
  treppe: L('Die Figur ist drehsymmetrisch: Nach 180° deckt sie sich mit sich selbst.', 'The figure has rotational symmetry: after 180° it covers itself.'),
  wuerfel: L('Jedes Sechseck besteht aus 3 gleichen Rauten. Drei Farben für drei Richtungen.', 'Each hexagon consists of 3 equal rhombuses. Three colours for three directions.'),
};

export function kippMessage(b: Base, s: KippState): Message {
  if (b.veiled) return { text: b.say('Welche Lesarten findest du? Beschreibe, was vorn und was hinten liegt.', 'Which readings do you find? Describe what is in front and what is behind.'), tone: 'info' };
  switch (s.fig) {
    case 'necker':
      return s.side === 0
        ? { text: b.say('Schau länger hin: Der Würfel „kippt“. Beide Lesarten passen zu denselben Strecken.', 'Keep looking: the cube “flips”. Both readings fit the same segments.'), tone: 'info' }
        : { text: s.side === 1 ? b.say('Lesart 1: Die untere linke Fläche liegt vorn, die Kanten dahinter sind gestrichelt.', 'Reading 1: the lower left face is in front, the edges behind are dashed.') : b.say('Lesart 2: Die obere rechte Fläche liegt vorn. Man sieht den Würfel von unten.', 'Reading 2: the upper right face is in front. You see the cube from below.'), tone: 'ok' };
    case 'vase':
      return { text: s.side === 0 ? b.say('Was ist Figur, was Hintergrund? Beides zugleich sieht man kaum.', 'What is figure, what is background? You can hardly see both at once.') : s.side === 1 ? b.say('Lesart Vase: Die Mitte gehört zum Vordergrund.', 'Vase reading: the middle belongs to the foreground.') : b.say('Lesart Gesichter: Zwei Gesichter im Profil schauen sich an.', 'Faces reading: two faces in profile look at each other.'), tone: 'info' };
    case 'treppe':
      return { text: s.angle === 0 || s.angle === 180 ? b.say('Die Treppe führt nach oben, oder du siehst sie von unten. Drehe sie um 180°.', 'The staircase leads up, or you see it from below. Turn it by 180°.') : b.say(`Gedreht um ${b.fmt.num(s.angle, 0)}°. Bei 180° siehst du dieselbe Figur wie am Anfang.`, `Turned by ${b.fmt.num(s.angle, 0)}°. At 180° you see the same figure as at the start.`), tone: 'info' };
    default:
      return { text: b.say('Siehst du Würfel von oben oder von unten? Drehe das Muster um 180°.', 'Do you see cubes from above or from below? Turn the pattern by 180°.'), tone: 'info' };
  }
}

export function kippResult(b: Base, s: KippState): string | null {
  return NOTES[s.fig][b.lang];
}

function necker(v: View, r: Rect, s: KippState): void {
  const th = v.th;
  const pts = neckerCorners(0.45);
  const k = Math.min((r.w - 24) / 1.45, (r.h - 24) / 1.45);
  const ox = r.x + (r.w - 1.45 * k) / 2;
  const oy = r.y + (r.h - 1.45 * k) / 2 + 0.45 * k;
  const P = (i: number): [number, number] => [ox + pts[i]![0] * k, oy + pts[i]![1] * k];
  if (s.side && !v.veiled) {
    const face = s.side === 1 ? [0, 1, 2, 3] : [4, 5, 6, 7];
    polygon(v, face.map(P), { fill: withAlpha(th.series[0]!, 0.3) });
  }
  // verdeckte Ecke je Lesart: hinten unten links bzw. vorn oben rechts
  const hidden = s.side === 1 ? 7 : 1;
  for (const [a, b] of CUBE_EDGES) {
    const back = s.side > 0 && !v.veiled && (a === hidden || b === hidden);
    line(v, P(a), P(b), back ? th.muted : th.text, back ? 2 : 3, back ? [7, 6] : undefined);
  }
}

/** Gesichtsprofil (linke Seite): Stirn, Nase, Lippen, Kinn und Hals als glatte Kurve. */
function profile(g: CanvasRenderingContext2D, P: (x: number, y: number) => Pt, side: 1 | -1): void {
  const X = (x: number, y: number): Pt => P(50 - side * x, y);
  const curve = (c1: [number, number], c2: [number, number], end: [number, number]) => {
    const a = X(...c1);
    const b = X(...c2);
    const e = X(...end);
    g.bezierCurveTo(a[0], a[1], b[0], b[1], e[0], e[1]);
  };
  curve([26, 14], [15, 22], [16, 33]);
  curve([17, 39], [20, 39], [18, 43]);
  curve([14, 49], [6, 56], [7, 60]);
  curve([9, 63], [15, 62], [15, 64]);
  curve([14, 67], [9, 68], [11, 71]);
  curve([14, 73], [15, 73], [14, 75]);
  curve([11, 77], [10, 79], [12, 81]);
  curve([16, 84], [8, 90], [12, 93]);
  curve([17, 96], [22, 93], [22, 100]);
  curve([22, 106], [20, 112], [30, 122]);
}

function vase(v: View, r: Rect, s: KippState): void {
  const th = v.th;
  const k = Math.min(r.w / 130, r.h / 125);
  const ox = r.x + (r.w - 100 * k) / 2;
  const oy = r.y + (r.h - 114 * k) / 2 - 10 * k;
  const P = (x: number, y: number): Pt => [ox + x * k, oy + y * k];
  const g = v.g;
  const state = v.veiled ? 0 : s.side;
  const vaseCol = withAlpha(th.series[3]!, state === 2 ? 0.1 : state === 1 ? 0.9 : 0.55);
  const faceCol = withAlpha(th.series[0]!, state === 1 ? 0.08 : state === 2 ? 0.85 : 0.55);
  // Gesichter: die Bereiche außerhalb der Profile
  for (const side of [1, -1] as const) {
    g.beginPath();
    const corner = P(50 - side * 58, 10);
    g.moveTo(...(corner as [number, number]));
    const start = P(50 - side * 30, 10);
    g.lineTo(start[0], start[1]);
    profile(g, P, side);
    const end = P(50 - side * 58, 122);
    g.lineTo(end[0], end[1]);
    g.closePath();
    g.fillStyle = faceCol;
    g.fill();
  }
  // Vase: zwischen den Profilen
  g.beginPath();
  const a = P(20, 10);
  g.moveTo(a[0], a[1]);
  profile(g, P, 1);
  const b = P(80, 122);
  g.lineTo(b[0], b[1]);
  // rechtes Profil rückwärts
  const rev = (x: number, y: number): Pt => P(x, y);
  const back: [number, number][] = [];
  const probe = { bezierCurveTo: (...n: number[]) => back.push([n[0]!, n[1]!], [n[2]!, n[3]!], [n[4]!, n[5]!]) } as unknown as CanvasRenderingContext2D;
  profile(probe, rev, -1);
  for (let i = back.length - 3; i >= 0; i -= 3) {
    const prev = i >= 3 ? back[i - 1]! : (P(80, 10) as [number, number]);
    g.bezierCurveTo(back[i + 1]![0], back[i + 1]![1], back[i]![0], back[i]![1], prev[0], prev[1]);
  }
  g.closePath();
  g.fillStyle = vaseCol;
  g.fill();
  g.strokeStyle = th.text;
  g.lineWidth = 2;
  g.stroke();
}

function staircase(): { front: Pt[]; shift: Pt } {
  return {
    front: [
      [0, 0], [0, -20], [20, -20], [20, -40], [40, -40], [40, -60], [60, -60], [60, -80],
    ],
    shift: [36, -24],
  };
}

function stairs(v: View, r: Rect, s: KippState): void {
  const th = v.th;
  const { front, shift } = staircase();
  const back = front.map(([x, y]) => [x + shift[0], y + shift[1]] as Pt);
  const cx = (front[0]![0] + back[back.length - 1]![0]) / 2;
  const cy = (front[0]![1] + back[back.length - 1]![1]) / 2;
  const k = Math.min(r.w, r.h) / 150;
  const P = (p: Pt): [number, number] => {
    const q = rotate([p[0] - cx, p[1] - cy], s.angle);
    return [r.x + r.w / 2 + q[0] * k, r.y + r.h / 2 + q[1] * k];
  };
  // Wände an beiden Enden
  const wallA: Pt[] = [front[0]!, ...front.slice(1), [front[front.length - 1]![0] + 0, 0]];
  const wallB: Pt[] = [back[0]!, [back[0]![0], back[back.length - 1]![1]], ...back.slice().reverse()];
  polygon(v, wallB.map(P), { fill: withAlpha(th.series[1]!, 0.18), stroke: th.text, width: 1.6 });
  for (let i = 0; i < front.length - 1; i++) {
    const riser = i % 2 === 0;
    polygon(v, [front[i]!, front[i + 1]!, back[i + 1]!, back[i]!].map(P), { fill: mixColor(th.series[0]!, th.dark ? '#000000' : '#ffffff', riser ? (th.dark ? 0.5 : 0.25) : th.dark ? 0.15 : 0.65), stroke: th.text, width: 1.6 });
  }
  polygon(v, wallA.map(P), { fill: withAlpha(th.series[1]!, 0.18), stroke: th.text, width: 1.6 });
}

function rhombs(v: View, r: Rect, s: KippState): void {
  const th = v.th;
  const R = 1;
  const centers = rhombusCenters(4, 3, R);
  const xs = centers.map((c) => c[0]);
  const ys = centers.map((c) => c[1]);
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const my = (Math.min(...ys) + Math.max(...ys)) / 2;
  const reach = Math.hypot(Math.max(...xs) - mx + 0.9, Math.max(...ys) - my + 1);
  const upright = s.angle === 0 || s.angle === 180;
  const k = upright ? Math.min(r.w / (Math.max(...xs) - Math.min(...xs) + 1.8), r.h / (Math.max(...ys) - Math.min(...ys) + 2)) : Math.min(r.w, r.h) / (2 * reach);
  const P = (p: Pt): [number, number] => {
    const q = rotate([p[0] - mx, p[1] - my], s.angle);
    return [r.x + r.w / 2 + q[0] * k, r.y + r.h / 2 + q[1] * k];
  };
  const tone = th.dark ? [0.0, 0.35, 0.65] : [0.75, 0.35, 0.0];
  for (const c of centers) rhombi(c, R).forEach((pts, i) => polygon(v, pts.map(P), { fill: mixColor(th.series[0]!, th.dark ? '#000000' : '#ffffff', tone[i]!), stroke: th.text, width: 1.2 }));
}

export function drawKipp(v: View, r: Rect, s: KippState): void {
  const bottom = footer(v, r, kippMessage(v, s));
  titleRow(v, TITLES[s.fig][v.lang], r.w);
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, TILES[s.fig]);
  const m = a.main;
  const th = v.veiled ? 90 : v.compact ? 62 : 46;
  const fig: Rect = { x: m.x, y: m.y, w: m.w, h: m.h - th - 8 };
  if (s.fig === 'necker') necker(v, fig, s);
  else if (s.fig === 'vase') vase(v, fig, s);
  else if (s.fig === 'treppe') stairs(v, fig, s);
  else rhombs(v, fig, s);
  const box: Rect = { x: m.x, y: m.y + m.h - th, w: m.w, h: th };
  if (v.veiled) return veilCard(v, box);
  panel(v, box, 0.035);
  paragraph(v, NOTES[s.fig][v.lang], box.x + 10, box.y + 6, box.w - 20, { size: 12.5, maxLines: 3 });
}
