/** Ansicht „Unmögliche Figuren“: Penrose-Dreieck, Würfelkörper, unmöglicher Würfel, Teufelsgabel. */
import { mixColor, withAlpha, type Rect } from '../../../sim-core';
import { areas, chip, footer, line, panel, paragraph, polygon, text, titleRow, veilCard, L, type Base, type Message, type View } from './common';
import { CUBE_EDGES, endGap, isMagicView, MAGIC, neckerCorners, penroseCubes, project, type Pt, type V3 } from './model';
import { drawTiles, type ImageKey } from './tiles';

export type Impossible = 'dreieck' | 'raum' | 'wuerfel' | 'gabel';

export interface ImpossibleState {
  fig: Impossible;
  /** Ecke bzw. Ansicht: 0 = alles */
  corner: number;
  /** Würfel je Balkenschritt */
  steps: number;
  /** Drehung und Neigung gegenüber der Sonderrichtung in Grad */
  turn: number;
  tilt: number;
}

const TITLES: Record<Impossible, { de: string; en: string }> = {
  dreieck: L('Penrose-Dreieck', 'Penrose triangle'),
  raum: L('Ein Würfelkörper, gedreht', 'A body of cubes, turned'),
  wuerfel: L('Der unmögliche Würfel', 'The impossible cube'),
  gabel: L('Die Teufelsgabel', 'The devil’s fork'),
};
const TILES: Record<Impossible, [ImageKey, ImageKey]> = {
  dreieck: ['holz', 'bleistift'],
  raum: ['holz', 'wuerfel'],
  wuerfel: ['holz', 'zirkel'],
  gabel: ['bleistift', 'karopapier'],
};
export const CORNERS: Record<Impossible, number> = { dreieck: 3, raum: 3, wuerfel: 2, gabel: 2 };

const view = (s: ImpossibleState): [number, number] => (s.fig === 'raum' ? [MAGIC.yaw + s.turn, MAGIC.pitch + s.tilt] : [MAGIC.yaw, MAGIC.pitch]);

export function impossibleMessage(b: Base, s: ImpossibleState): Message {
  const q = b.veiled;
  if (s.fig === 'wuerfel') {
    if (q) return { text: b.say('Verfolge die Kanten: Welche ist vorn, welche hinten? Passt das an allen Kreuzungen zusammen?', 'Follow the edges: which is in front, which behind? Is that consistent at every crossing?'), tone: 'info' };
    if (s.corner === 1) return { text: b.say('Hier läuft eine hintere Kante vor einer vorderen. Beides zugleich geht nicht.', 'Here a back edge runs in front of a front edge. Both cannot be true at once.'), tone: 'no' };
    if (s.corner === 2) return { text: b.say('So wäre es richtig: Die vordere Kante liegt oben. Diesen Würfel kann man bauen.', 'This is right: the front edge lies on top. This cube can be built.'), tone: 'ok' };
    return { text: b.say('Jede Ecke sieht richtig aus. Eine Kreuzung widerspricht den anderen: Zeige „Kreuzung“.', 'Every corner looks right. One crossing contradicts the others: show “Crossing”.'), tone: 'info' };
  }
  if (s.fig === 'gabel') {
    if (s.corner === 1) return { text: b.say('Nur links: drei runde Zinken. So etwas lässt sich bauen.', 'Left only: three round prongs. That can be built.'), tone: 'ok' };
    if (s.corner === 2) return { text: b.say('Nur rechts: zwei eckige Zinken. Auch das lässt sich bauen.', 'Right only: two square prongs. That can be built too.'), tone: 'ok' };
    return { text: b.say('Zähle die Zinken am linken und am rechten Ende. Zwischendurch wird aus Zwischenraum Material.', 'Count the prongs at the left and right end. In between, gap turns into solid.'), tone: 'info' };
  }
  if (q) return { text: b.say('Betrachte jede Ecke einzeln. Kann man sie bauen? Und alle drei zusammen?', 'Look at each corner on its own. Can it be built? And all three together?'), tone: 'info' };
  if (s.corner > 0) return { text: b.say(`Ecke ${s.corner}: Zwei Balken stoßen rechtwinklig zusammen. Diese Ecke allein kann man bauen.`, `Corner ${s.corner}: two beams meet at a right angle. This corner on its own can be built.`), tone: 'ok' };
  if (s.fig === 'raum' && !isMagicView(...view(s))) return { text: b.say('Aus dieser Richtung siehst du die Lücke: Die Balken enden weit voneinander entfernt.', 'From this direction you can see the gap: the beams end far apart.'), tone: 'ok' };
  if (s.fig === 'raum') return { text: b.say('Genau aus dieser Richtung decken sich die Enden. Drehe den Körper!', 'From exactly this direction the ends coincide. Turn the body!'), tone: 'info' };
  return { text: b.say('Jede Ecke ist richtig, das Ganze nicht: Drei rechte Winkel nacheinander bilden im Raum kein Dreieck.', 'Each corner is fine, the whole is not: three right angles in a row do not close to a triangle in space.'), tone: 'no' };
}

export function impossibleResult(b: Base, s: ImpossibleState): string | null {
  if (s.fig === 'gabel') return b.say('Links 3 Zinken, rechts 2 Zinken: 3 ≠ 2', 'Left 3 prongs, right 2 prongs: 3 ≠ 2');
  if (s.fig === 'wuerfel') return b.say('12 Kanten; an 1 Kreuzung liegt die falsche Kante oben.', '12 edges; at 1 crossing the wrong edge is on top.');
  const g = endGap(s.steps, ...view(s));
  return b.say(`Abstand der Endwürfel im Raum ${s.steps} · √3 ≈ ${b.fmt.fixed(g.space, 2)} Kantenlängen, im Bild ${b.fmt.fixed(g.picture, 2)}`, `Distance of the end cubes in space ${s.steps} · √3 ≈ ${b.fmt.fixed(g.space, 2)} edge lengths, in the picture ${b.fmt.fixed(g.picture, 2)}`);
}

/* ---------------- Würfelkörper ---------------- */

const FACES: readonly { n: V3; c: readonly V3[]; tone: number }[] = [
  { n: [1, 0, 0], tone: 0.35, c: [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]] },
  { n: [-1, 0, 0], tone: 0.35, c: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]] },
  { n: [0, 1, 0], tone: 0.62, c: [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]] },
  { n: [0, -1, 0], tone: 0.62, c: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] },
  { n: [0, 0, 1], tone: 0.08, c: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
  { n: [0, 0, -1], tone: 0.8, c: [[-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]] },
];

/** Index der drei Ecken in der Würfelliste (Anfang/Ende, nach x, nach y). */
const cornerCube = (n: number, k: number): V3 => (k === 1 ? [0, 0, 0] : k === 2 ? [n, 0, 0] : [n, n, 0]);
function near(n: number, p: V3, corner: number): boolean {
  if (corner === 0) return true;
  const d = (q: V3) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]);
  return d(cornerCube(n, corner)) <= 2 || (corner === 1 && d([n, n, n]) <= 2);
}

export function cubesView(v: View, r: Rect, s: ImpossibleState): void {
  const th = v.th;
  const [yaw, pitch] = view(s);
  const n = s.steps;
  const all = penroseCubes(n);
  const magic = isMagicView(yaw, pitch);
  // In der Sonderrichtung fällt der letzte Würfel genau auf den ersten
  const cubes = magic ? all.slice(0, -1) : all;
  const mid = n / 2;
  const pr = (p: V3) => project([p[0] - mid, p[1] - mid, p[2] - mid], yaw, pitch);
  const xs: number[] = [];
  const ys: number[] = [];
  for (const c of all) for (const f of FACES) for (const d of f.c) {
    const q = pr([c[0] + d[0] / 2, c[1] + d[1] / 2, c[2] + d[2] / 2]);
    xs.push(q[0]);
    ys.push(q[1]);
  }
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  const k = Math.min((r.w - 12) / w, (r.h - 12) / h);
  const ox = r.x + r.w / 2 - ((Math.max(...xs) + Math.min(...xs)) / 2) * k;
  const oy = r.y + r.h / 2 - ((Math.max(...ys) + Math.min(...ys)) / 2) * k;
  const at = (p: V3): [number, number] => {
    const q = pr(p);
    return [ox + q[0] * k, oy + q[1] * k];
  };
  const faces = (c: V3): [number, number][][] => {
    const out: [number, number][][] = [];
    for (const f of FACES) {
      if (project(f.n, yaw, pitch)[2] <= 1e-6) continue;
      out.push(f.c.map((d) => at([c[0] + d[0] / 2, c[1] + d[1] / 2, c[2] + d[2] / 2])));
    }
    return out;
  };
  const draw = (c: V3) => {
    const dim = !near(n, c, s.corner);
    for (const f of FACES) {
      if (project(f.n, yaw, pitch)[2] <= 1e-6) continue;
      const pts = f.c.map((d) => at([c[0] + d[0] / 2, c[1] + d[1] / 2, c[2] + d[2] / 2]));
      const base = mixColor(th.series[0]!, th.dark ? '#000000' : '#ffffff', th.dark ? f.tone * 0.6 : 0.62 - f.tone * 0.7);
      v.g.save();
      v.g.globalAlpha = dim ? 0.18 : 1;
      polygon(v, pts, { fill: base, stroke: th.text, width: 1.2 });
      v.g.restore();
    }
  };
  const order = [...cubes].sort((a, b) => project(a, yaw, pitch)[2] - project(b, yaw, pitch)[2]);
  order.forEach(draw);
  if (magic) {
    // Kerbe: Wo der letzte Würfel des dritten Balkens liegt, kommt der erste Balken wieder nach vorn
    const last = cubes[cubes.length - 1]!;
    const [mx, my] = at(last);
    v.g.save();
    v.g.beginPath();
    // Etwas größer als der Umriss, sonst bleibt dessen Randlinie als Strich stehen
    for (const f of faces(last)) {
      f.forEach(([x, y], i) => {
        const len = Math.hypot(x - mx, y - my);
        const e = len > 1 ? 1 + 2 / len : 1;
        const px = mx + (x - mx) * e;
        const py = my + (y - my) * e;
        if (i) v.g.lineTo(px, py);
        else v.g.moveTo(px, py);
      });
      v.g.closePath();
    }
    v.g.clip('nonzero');
    cubes.slice(0, 5).forEach(draw);
    v.g.restore();
  } else if (s.corner === 0) {
    const a = at(all[0]!);
    const b = at(all[all.length - 1]!);
    line(v, a, b, th.series[1]!, 2.4, [6, 5]);
  }
}

/* ---------------- Würfel aus Balken und Gabel ---------------- */

function cubeFrame(v: View, r: Rect, corner: number): void {
  const th = v.th;
  const pts = neckerCorners(0.42);
  const k = Math.min((r.w - 40) / 1.42, (r.h - 30) / 1.42);
  const ox = r.x + (r.w - 1.42 * k) / 2;
  const oy = r.y + (r.h - 1.42 * k) / 2 + 0.42 * k;
  const P = (i: number): Pt => [ox + pts[i]![0] * k, oy + pts[i]![1] * k];
  const bar = Math.max(9, k * 0.07);
  const fill = mixColor(th.series[3]!, th.dark ? '#000000' : '#ffffff', 0.12);
  const beam = (a: Pt, b: Pt) => {
    line(v, a, b, th.text, bar + 3);
    line(v, a, b, fill, bar);
  };
  // hinten zuerst, dann die Tiefenkanten, dann vorn
  const order = [...CUBE_EDGES.slice(4, 8), ...CUBE_EDGES.slice(8), ...CUBE_EDGES.slice(0, 4)];
  for (const [a, b] of order) beam(P(a), P(b));
  // Kreuzung: hintere linke Kante (4–7) und vordere obere Kante (0–1)
  const cross: Pt = [P(4)[0], P(0)[1]];
  const d = bar * 1.7;
  if (corner !== 2) {
    line(v, [cross[0], cross[1] - d], [cross[0], cross[1] + d], th.text, bar + 3);
    line(v, [cross[0], cross[1] - d - 1], [cross[0], cross[1] + d + 1], fill, bar);
  }
  if (corner > 0) {
    v.g.save();
    v.g.strokeStyle = corner === 1 ? th.series[1]! : th.series[2]!;
    v.g.lineWidth = 3;
    v.g.beginPath();
    v.g.arc(cross[0], cross[1], bar * 2.4, 0, Math.PI * 2);
    v.g.stroke();
    v.g.restore();
  }
}

function fork(v: View, r: Rect, corner: number): void {
  const th = v.th;
  const k = Math.min(r.w / 200, r.h / 100);
  const ox = r.x + (r.w - 200 * k) / 2;
  // In hohen Feldern (Handy) wird die Gabel in der Höhe gestreckt
  const ky = Math.min(k * 1.7, r.h / 100);
  const oy = r.y + (r.h - 100 * ky) / 2;
  const P = (x: number, y: number): Pt => [ox + x * k, oy + y * ky];
  const w = Math.max(2, 1.1 * k);
  const col = th.series[0]!;
  const fade = (x0: number, x1: number, y0: number, y1: number, from: number, to: number) => {
    const g = v.g.createLinearGradient(P(x0, 0)[0], 0, P(x1, 0)[0], 0);
    g.addColorStop(0, withAlpha(col, from));
    g.addColorStop(1, withAlpha(col, to));
    v.g.fillStyle = g;
    const a = P(x0, y0);
    v.g.fillRect(a[0], a[1], (x1 - x0) * k, (y1 - y0) * ky);
  };
  for (const y of [12, 42, 72]) fade(22, 120, y, y + 16, 0.45, 0);
  for (const y of [12, 58]) fade(90, 178, y, y + 30, 0, 0.45);
  for (const y of [12, 28, 42, 58, 72, 88]) {
    const outer = y === 12 || y === 42 || y === 58 || y === 88;
    line(v, P(22, y), P(outer || y === 28 || y === 72 ? 178 : 160, y), th.text, w);
  }
  for (const y of [20, 50, 80]) {
    v.g.save();
    v.g.beginPath();
    v.g.ellipse(P(22, y)[0], P(22, y)[1], 6 * k, 8 * ky, 0, 0, Math.PI * 2);
    v.g.fillStyle = mixColor(col, th.dark ? '#000000' : '#ffffff', 0.45);
    v.g.fill();
    v.g.strokeStyle = th.text;
    v.g.lineWidth = w;
    v.g.stroke();
    v.g.restore();
  }
  for (const [a, b] of [[12, 42], [58, 88]] as const) line(v, P(178, a), P(178, b), th.text, w);
  if (corner > 0) {
    const a = corner === 1 ? P(100, 0) : P(0, 0);
    v.g.fillStyle = th.bg;
    v.g.fillRect(a[0], a[1], 100 * k + 2, 100 * ky);
    const x = corner === 1 ? P(100, 0)[0] : P(100, 0)[0] + 2;
    line(v, [x, oy], [x, oy + 100 * ky], th.muted, 2, [6, 5]);
    chip(v, v.say('verdeckt', 'covered'), corner === 1 ? P(150, 50)[0] : P(50, 50)[0], P(0, 50)[1], { size: 13, color: th.muted });
  }
}

export function drawImpossible(v: View, r: Rect, s: ImpossibleState): void {
  const bottom = footer(v, r, impossibleMessage(v, s));
  titleRow(v, TITLES[s.fig][v.lang], r.w);
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, TILES[s.fig]);
  const m = a.main;
  const solid = s.fig === 'dreieck' || s.fig === 'raum';
  const th = v.veiled ? 90 : v.compact ? 66 : 48;
  const fig: Rect = { x: m.x, y: m.y, w: m.w, h: m.h - th - 8 };
  if (solid) cubesView(v, fig, s);
  else if (s.fig === 'wuerfel') cubeFrame(v, fig, s.corner);
  else fork(v, fig, s.corner);
  const box: Rect = { x: m.x, y: m.y + m.h - th, w: m.w, h: th };
  if (v.veiled) return veilCard(v, box);
  panel(v, box, 0.035);
  if (solid) {
    const g = endGap(s.steps, ...view(s));
    text(v, v.say('Abstand der Endwürfel', 'Distance of the end cubes'), box.x + 10, box.y + 18, { size: 12.5, color: v.th.muted });
    const space = `${v.say('im Raum', 'in space')}: ${v.fmt.fixed(g.space, 2)}`;
    const pic = `${v.say('im Bild', 'in the picture')}: ${v.fmt.fixed(g.picture, 2)}`;
    text(v, space, box.x + 10, box.y + 38, { size: 13.5, weight: 700 });
    if (v.compact) text(v, pic, box.x + 10, box.y + 57, { size: 13.5, weight: 700 });
    else text(v, pic, box.x + box.w - 10, box.y + 38, { size: 13.5, weight: 700, align: 'right' });
  } else
    paragraph(v, s.fig === 'gabel' ? v.say('Linien, die am einen Ende Rand sind, werden am anderen Ende Mitte.', 'Lines that are an edge at one end turn into the middle at the other.') : v.say('Zwölf Kanten, acht Ecken: Das Netz stimmt, nur eine Überdeckung nicht.', 'Twelve edges, eight corners: the frame is right, only one overlap is not.'), box.x + 10, box.y + 8, box.w - 20, { size: 12.5, maxLines: 3 });
}
