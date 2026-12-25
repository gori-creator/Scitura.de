/** Ansicht „Größen vergleichen“: Kreise, Ringstücke und Tischplatten mit Deckungsprobe. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, chip, dot, footer, line, polygon, titleRow, veilCard, panel, paragraph, L, type Base, type Message, type View } from './common';
import { centroid, jastrowPiece, ringPoints, rotate, sideLengths, tableTop, type Pt, type SizeFig } from './model';
import { drawTiles, type ImageKey } from './tiles';

export interface SizeState {
  fig: SizeFig;
  /** eingestellter Radius rechts in Prozent */
  percent: number;
  /** Stellung der Deckungsprobe 0…1 */
  slide: number;
  reveal: boolean;
}

/** Radius der inneren Kreise in mm. */
export const RADIUS_MM = 12;

const TITLES: Record<SizeFig, { de: string; en: string }> = {
  ebbinghaus: L('Ebbinghaus: Kreise in Nachbarschaft', 'Ebbinghaus: circles and neighbours'),
  delboeuf: L('Delboeuf: Kreise im Ring', 'Delboeuf: circles in rings'),
  jastrow: L('Jastrow: zwei Ringstücke', 'Jastrow: two ring segments'),
  tische: L('Zwei Tischplatten (nach Shepard)', 'Two table tops (after Shepard)'),
};
const TILES: Record<SizeFig, [ImageKey, ImageKey]> = {
  ebbinghaus: ['zirkel', 'lineal'],
  delboeuf: ['zirkel', 'papier'],
  jastrow: ['schere', 'papier'],
  tische: ['tische', 'schere'],
};
export const hasSlider = (f: SizeFig): boolean => f === 'ebbinghaus' || f === 'delboeuf';

export function sizeMessage(b: Base, s: SizeState): Message {
  if (b.veiled) return { text: b.say('Vergleiche die beiden Figuren. Wie kannst du sicher feststellen, ob sie gleich groß sind?', 'Compare the two shapes. How can you find out for sure whether they are the same size?'), tone: 'info' };
  if (hasSlider(s.fig)) {
    if (!s.reveal) return { text: b.say('Stelle den rechten Kreis so ein, dass beide gleich groß aussehen.', 'Set the right circle so that both look the same size.'), tone: 'info' };
    const d = s.percent - 100;
    if (d === 0) return { text: b.say('Beide mittleren Kreise sind gleich groß. Das Drumherum lässt sie verschieden wirken.', 'Both middle circles are the same size. The surroundings make them look different.'), tone: 'ok' };
    return { text: b.say(`Dein rechter Kreis ist um ${b.fmt.num(Math.abs(d), 0)} % ${d > 0 ? 'größer' : 'kleiner'} im Durchmesser. Nur 100 % ist deckungsgleich.`, `Your right circle is ${b.fmt.num(Math.abs(d), 0)} % ${d > 0 ? 'larger' : 'smaller'} in diameter. Only 100 % is congruent.`), tone: 'no' };
  }
  if (s.slide < 1) return { text: b.say('Schiebe die Kopie auf die andere Figur („Deckungsprobe“). Passt sie genau?', 'Move the copy onto the other shape (“overlay test”). Does it fit exactly?'), tone: 'info' };
  return {
    text:
      s.fig === 'jastrow'
        ? b.say('Die Kopie deckt das untere Stück genau: Beide Stücke sind deckungsgleich (kongruent).', 'The copy covers the lower piece exactly: both pieces are congruent.')
        : b.say('Verschoben und um 90° gedreht passt die Platte genau: gleiche Seiten, gleiche Fläche.', 'Shifted and turned by 90° the top fits exactly: same sides, same area.'),
    tone: 'ok',
  };
}

export function sizeResult(b: Base, s: SizeState): string | null {
  if (hasSlider(s.fig)) {
    const d = (RADIUS_MM * 2 * s.percent) / 100;
    return b.say(`Durchmesser links ${b.fmt.fixed(RADIUS_MM * 2, 1)} mm, rechts ${b.fmt.fixed(d, 1)} mm (${b.fmt.num(s.percent, 0)} %)`, `diameter left ${b.fmt.fixed(RADIUS_MM * 2, 1)} mm, right ${b.fmt.fixed(d, 1)} mm (${b.fmt.num(s.percent, 0)} %)`);
  }
  if (s.fig === 'jastrow') return b.say('Außenradius, Innenradius und Öffnungswinkel sind bei beiden Stücken gleich.', 'Outer radius, inner radius and opening angle are the same for both pieces.');
  const sides = sideLengths(tableTop()).map((x) => b.fmt.fixed(x, 0));
  return b.say(`Beide Platten haben die Seiten ${sides.join(', ')} mm.`, `Both tops have the sides ${sides.join(', ')} mm.`);
}

const disc = (v: View, x: number, y: number, r: number, color: string, alpha = 0.85): void => dot(v, x, y, r, withAlpha(color, alpha));

function outline(v: View, x: number, y: number, r: number, color: string): void {
  v.g.save();
  v.g.strokeStyle = color;
  v.g.lineWidth = 2.6;
  v.g.setLineDash([6, 4]);
  v.g.beginPath();
  v.g.arc(x, y, r, 0, Math.PI * 2);
  v.g.stroke();
  v.g.restore();
}

/** Durchmesserlinie unter einem Kreis. */
function diameter(v: View, x: number, y: number, r: number, label: string, color: string): void {
  line(v, [x - r, y], [x + r, y], color, 2.4);
  line(v, [x - r, y - 6], [x - r, y + 6], color, 1.6);
  line(v, [x + r, y - 6], [x + r, y + 6], color, 1.6);
  chip(v, label, x, y + 17, { size: 12.5, color });
}

function circles(v: View, r: Rect, s: SizeState): void {
  const th = v.th;
  const show = s.reveal && !v.veiled;
  const stack = r.h > r.w * 1.25;
  const k = Math.min(r.w / (stack ? 110 : 210), r.h / (stack ? 200 : 118));
  const c: Pt[] = stack
    ? [
        [r.x + r.w / 2, r.y + r.h * 0.27],
        [r.x + r.w / 2, r.y + r.h * 0.73],
      ]
    : [
        [r.x + r.w * 0.27, r.y + r.h * 0.45],
        [r.x + r.w * 0.73, r.y + r.h * 0.45],
      ];
  const [l, rt] = c as [Pt, Pt];
  const r0 = RADIUS_MM * k;
  const r2 = r0 * (s.percent / 100);
  if (s.fig === 'ebbinghaus') {
    for (const [x, y] of ringPoints(l[0], l[1], r0 * 2.95, 6)) disc(v, x, y, r0 * 1.35, th.series[0]!, 0.55);
    for (const [x, y] of ringPoints(rt[0], rt[1], r0 * 1.9, 8)) disc(v, x, y, r0 * 0.45, th.series[0]!, 0.55);
  } else {
    for (const [p, q] of [[l, 1.35], [rt, 3.2]] as const) {
      v.g.save();
      v.g.strokeStyle = withAlpha(th.text, 0.7);
      v.g.lineWidth = 2.4;
      v.g.beginPath();
      v.g.arc(p[0], p[1], r0 * q, 0, Math.PI * 2);
      v.g.stroke();
      v.g.restore();
    }
  }
  disc(v, l[0], l[1], r0, th.series[3]!, 1);
  disc(v, rt[0], rt[1], r2, th.series[3]!, 1);
  if (s.slide > 0 && !v.veiled) outline(v, rt[0] + (l[0] - rt[0]) * s.slide, rt[1] + (l[1] - rt[1]) * s.slide, r2, th.series[1]!);
  if (show) {
    const below = (p: Pt) => p[1] + r0 * (s.fig === 'ebbinghaus' ? 4.5 : 3.55);
    const by = Math.min(below(l), r.y + r.h - 28);
    const by2 = Math.min(below(rt), r.y + r.h - 28);
    diameter(v, l[0], by, r0, `${v.fmt.fixed(RADIUS_MM * 2, 1)} mm`, th.series[2]!);
    diameter(v, rt[0], by2, r2, `${v.fmt.fixed((RADIUS_MM * 2 * s.percent) / 100, 1)} mm`, th.series[1]!);
  }
}

function jastrow(v: View, r: Rect, s: SizeState): void {
  const th = v.th;
  const piece = jastrowPiece();
  const xs = piece.map((p) => p[0]);
  const ys = piece.map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  const gap = 12;
  const k = Math.min(r.w / (w + 30), (r.h - gap) / (2 * h + 6));
  const cx = r.x + r.w / 2;
  const top = r.y + (r.h - 2 * h * k - gap) / 2;
  const minY = Math.min(...ys);
  const place = (dy: number): [number, number][] => piece.map(([x, y]) => [cx + x * k, top + (y - minY) * k + dy]);
  const d = h * k + gap;
  polygon(v, place(0), { fill: withAlpha(th.series[0]!, 0.75), stroke: th.series[0]!, width: 2 });
  polygon(v, place(d), { fill: withAlpha(th.series[3]!, 0.75), stroke: th.series[3]!, width: 2 });
  if (s.slide > 0) polygon(v, place(d * s.slide), { stroke: th.series[1]!, width: 3, dash: [7, 5] });
}

function tables(v: View, r: Rect, s: SizeState): void {
  const th = v.th;
  const top = tableTop();
  const h = 190;
  const w = 230;
  const k = Math.min(r.w / w, r.h / h);
  const ox = r.x + r.w / 2;
  const oy = r.y + r.h / 2 - 6 * k;
  const at = (c: Pt, deg: number) => top.map((p) => {
    const q = rotate(p, deg);
    return [ox + (c[0] + q[0]) * k, oy + (c[1] + q[1]) * k] as [number, number];
  });
  const left: Pt = [-72, -10];
  const right: Pt = [48, -10];
  const legs = (pts: [number, number][], count: number, col: string) => {
    for (const p of [...pts].sort((x, y) => y[1] - x[1]).slice(0, count)) line(v, p, [p[0], p[1] + 34 * k], withAlpha(col, 0.85), Math.max(3, 5 * k));
  };
  const a = at(left, 0);
  const b = at(right, 90);
  legs(a, 2, th.series[3]!);
  legs(b, 4, th.series[3]!);
  polygon(v, a, { fill: withAlpha(th.series[3]!, 0.7), stroke: th.text, width: 2 });
  polygon(v, b, { fill: withAlpha(th.series[3]!, 0.7), stroke: th.text, width: 2 });
  if (s.slide > 0) {
    const c: Pt = [left[0] + (right[0] - left[0]) * s.slide, left[1] + (right[1] - left[1]) * s.slide];
    polygon(v, at(c, 90 * s.slide), { stroke: th.series[1]!, width: 3, dash: [7, 5] });
    const m = centroid(at(c, 90 * s.slide));
    dot(v, m[0], m[1], 4, th.series[1]!);
  }
}

export function drawSizes(v: View, r: Rect, s: SizeState): void {
  const bottom = footer(v, r, sizeMessage(v, s));
  titleRow(v, TITLES[s.fig][v.lang], r.w);
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, TILES[s.fig]);
  let m = a.main;
  const note = !hasSlider(s.fig);
  if (note) {
    const nh = v.veiled ? 90 : 46;
    const box = { x: m.x, y: m.y + m.h - nh, w: m.w, h: nh };
    if (v.veiled) veilCard(v, box);
    else {
      panel(v, box, 0.035);
      paragraph(v, v.say('Deckungsgleich heißt: Man kann eine Figur durch Verschieben und Drehen genau auf die andere legen.', 'Congruent means: by shifting and turning, one shape can be placed exactly on the other.'), box.x + 10, box.y + 6, box.w - 20, { size: 12.5, maxLines: 2 });
    }
    m = { ...m, h: m.h - nh - 8 };
  }
  if (s.fig === 'jastrow') jastrow(v, m, s);
  else if (s.fig === 'tische') tables(v, m, s);
  else circles(v, m, s);
}
