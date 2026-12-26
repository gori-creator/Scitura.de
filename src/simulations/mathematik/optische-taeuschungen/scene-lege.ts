/** Ansicht „Legespiele“: Tangram und das verschwundene Quadrat. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, chip, footer, formula, frac, frame, line, panel, paragraph, polygon, text, titleRow, veilCard, type Base, type M, type Message, type View } from './common';
import { centroid, moved, parts, polygonArea, puzzle, rigidMotion, sliver, tangram, type Pt, type Puzzle, type TangramFig } from './model';
import { drawTiles } from './tiles';

export interface LayState {
  game: 'tangram' | 'quadrat';
  figure: TangramFig;
  /** 0 = Quadrat, 1 = neue Figur */
  move: number;
  /** angetipptes Tangram-Teil, 0 = keins */
  piece: number;
  side: number;
  /** Spalt vergrößert zeigen */
  zoom: boolean;
}

export const FIGURE_NAMES: Record<TangramFig, { de: string; en: string }> = {
  quadrat: { de: 'Quadrat', en: 'square' },
  dreieck: { de: 'großes Dreieck', en: 'large triangle' },
  parallel: { de: 'Parallelogramm', en: 'parallelogram' },
};

export function layMessage(b: Base, s: LayState): Message {
  if (s.game === 'tangram') {
    if (b.veiled) return { text: b.say('Aus denselben sieben Teilen wird eine neue Figur. Was bleibt gleich, was ändert sich?', 'The same seven pieces make a new shape. What stays the same, what changes?'), tone: 'info' };
    if (s.piece) {
      const p = tangram('quadrat')[s.piece - 1]!;
      return { text: b.say(`${p.de[0]!.toUpperCase()}${p.de.slice(1)}: ${b.fmt.num(polygonArea(p.points), 0)} von 16 Kästchen, also 1/${p.part} der Fläche.`, `${p.en[0]!.toUpperCase()}${p.en.slice(1)}: ${b.fmt.num(polygonArea(p.points), 0)} of 16 unit squares, so 1/${p.part} of the area.`), tone: 'info' };
    }
    return { text: b.say('Lege um und zähle: Die Fläche bleibt gleich, nur die Form ändert sich. Tippe ein Teil an.', 'Rearrange and count: the area stays the same, only the shape changes. Tap a piece.'), tone: 'info' };
  }
  const p = puzzle(s.side);
  if (b.veiled) return { text: b.say('Aus dem Quadrat wird ein Rechteck mit anderer Fläche. Wo steckt der Fehler? Vergleiche die Steigungen.', 'The square becomes a rectangle with a different area. Where is the mistake? Compare the slopes.'), tone: 'info' };
  if (s.move < 1) return { text: b.say(`Quadrat ${p.s} × ${p.s}: Schiebe die vier Teile ins Rechteck ${p.width} × ${p.height} (Regler „Umlegen“).`, `Square ${p.s} × ${p.s}: move the four pieces into the ${p.width} × ${p.height} rectangle (slider “Rearrange”).`), tone: 'info' };
  return {
    text: b.say(
      `${p.width} × ${p.height} = ${p.rectArea}, aber ${p.s} × ${p.s} = ${p.squareArea}. In der Mitte ${p.extra > 0 ? 'klafft ein schmaler Spalt' : 'überlappen die Teile ein wenig'}.`,
      `${p.width} × ${p.height} = ${p.rectArea}, but ${p.s} × ${p.s} = ${p.squareArea}. In the middle ${p.extra > 0 ? 'there is a thin gap' : 'the pieces overlap slightly'}.`,
    ),
    tone: 'no',
  };
}

export function layResult(b: Base, s: LayState): string | null {
  if (s.game === 'tangram') return b.say('Jede Figur aus allen 7 Teilen hat 16 Kästchen Fläche.', 'Every figure made of all 7 pieces has an area of 16 unit squares.');
  const p = puzzle(s.side);
  return b.say(
    `Steigungen ${p.b}/${p.s} ≈ ${b.fmt.fixed(p.slopeTri, 3)} und ${p.a - p.b}/${p.a} ≈ ${b.fmt.fixed(p.slopeTrap, 3)}; Flächenunterschied ${p.extra > 0 ? '+' : '−'}1`,
    `slopes ${p.b}/${p.s} ≈ ${b.fmt.fixed(p.slopeTri, 3)} and ${p.a - p.b}/${p.a} ≈ ${b.fmt.fixed(p.slopeTrap, 3)}; area difference ${p.extra > 0 ? '+' : '−'}1`,
  );
}

const colors = (v: View) => [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!, v.th.series[3]!, v.th.series[4]!, v.th.series[5]!, v.th.series[0]!];

function tangramScene(v: View, r: Rect, s: LayState): void {
  const th = v.th;
  const from = tangram('quadrat').map((p) => ({ ...p, points: p.points.map(([x, y]) => [x + 2, y] as Pt) }));
  const to = tangram(s.figure);
  const t = s.figure === 'quadrat' ? 0 : s.move;
  const k = Math.min((r.w - 8) / 8.6, (r.h - 8) / 4.6);
  const ox = r.x + (r.w - 8 * k) / 2;
  const oy = r.y + (r.h + 4 * k) / 2;
  const P = ([x, y]: Pt): [number, number] => [ox + x * k, oy - y * k];
  for (let x = 0; x <= 8; x++) line(v, P([x, 0]), P([x, 4]), withAlpha(th.text, 0.12), 1);
  for (let y = 0; y <= 4; y++) line(v, P([0, y]), P([8, y]), withAlpha(th.text, 0.12), 1);
  const cols = colors(v);
  from.forEach((p, i) => {
    const motion = rigidMotion(p.points, to[i]!.points)!;
    const pts = moved(p.points, motion, t);
    const chosen = s.piece === i + 1;
    polygon(v, pts.map(P), { fill: withAlpha(cols[i]!, chosen ? 0.95 : 0.7), stroke: th.text, width: chosen ? 4 : 1.6 });
    const c = P(centroid(pts));
    const xs = pts.map((q) => P(q)[0]);
    const ys = pts.map((q) => P(q)[1]);
    v.hit(`tn:${i + 1}`, { x: c[0] - Math.min(24, (Math.max(...xs) - Math.min(...xs)) / 4), y: c[1] - Math.min(24, (Math.max(...ys) - Math.min(...ys)) / 4), w: Math.min(48, (Math.max(...xs) - Math.min(...xs)) / 2), h: Math.min(48, (Math.max(...ys) - Math.min(...ys)) / 2) }, v.say(p.de, p.en));
  });
}

/** Legende mit Anteilen als echte Brüche. */
function fractions(v: View, r: Rect): void {
  panel(v, r, 0.035);
  const list = tangram('quadrat');
  const rows = [
    { name: v.say('2 große Dreiecke', '2 large triangles'), part: 4, i: 0 },
    { name: v.say('1 mittleres Dreieck', '1 medium triangle'), part: 8, i: 2 },
    { name: v.say('2 kleine Dreiecke', '2 small triangles'), part: 16, i: 3 },
    { name: v.say('Quadrat', 'square'), part: 8, i: 4 },
    { name: v.say('Parallelogramm', 'parallelogram'), part: 8, i: 6 },
  ];
  const cols = colors(v);
  const two = r.w > 420;
  const perCol = two ? 3 : rows.length;
  const rh = Math.min(36, (r.h - 8) / perCol);
  const cw = two ? r.w / 2 : r.w;
  rows.forEach((row, k) => {
    const x = r.x + 8 + Math.floor(k / perCol) * cw;
    const y = r.y + 4 + (k % perCol) * rh;
    v.g.fillStyle = withAlpha(cols[row.i]!, 0.85);
    v.g.fillRect(x, y + rh / 2 - 6, 12, 12);
    text(v, row.name, x + 18, y + rh / 2 + 4, { size: 12.5 });
    formula(v, [v.say('je ', 'each '), frac('1', String(list[row.i]!.part))] as M[], x + cw - 60, y + Math.max(0, rh / 2 - 17), 46, { size: 13, align: 'left' });
  });
}

/** Stellung der vier Teile beim Umlegen. */
export function puzzlePolygons(p: Puzzle, t: number): Pt[][] {
  const off: Pt = [(p.width - p.s) / 2, 0];
  return parts(p).map((part) => {
    const sq = part.square.map(([x, y]) => [x + off[0], y] as Pt);
    const rc = part.rect.map(([x, y]) => [x, y + (p.s - p.height) / 2] as Pt);
    const m = rigidMotion(sq, rc)!;
    return moved(sq, m, t);
  });
}

function puzzleScene(v: View, r: Rect, s: LayState): void {
  const th = v.th;
  const p = puzzle(s.side);
  const k = Math.min((r.w - 16) / p.width, (r.h - 30) / p.s);
  const ox = r.x + (r.w - p.width * k) / 2;
  const oy = r.y + (r.h + p.s * k) / 2 - 8;
  const P = ([x, y]: Pt): [number, number] => [ox + x * k, oy - y * k];
  if (p.s <= 13) {
    for (let x = 0; x <= p.width; x++) line(v, P([x, 0]), P([x, p.s]), withAlpha(th.text, 0.14), 1);
    for (let y = 0; y <= p.s; y++) line(v, P([0, y]), P([p.width, y]), withAlpha(th.text, 0.14), 1);
  }
  const cols = [th.series[2]!, th.series[5]!, th.series[3]!, th.series[0]!];
  puzzlePolygons(p, s.move).forEach((pts, i) => polygon(v, pts.map(P), { fill: withAlpha(cols[i]!, 0.7), stroke: th.text, width: 1.4 }));
  const label = s.move >= 1 ? `${p.width} × ${p.height}` : `${p.s} × ${p.s}`;
  chip(v, v.veiled ? label : `${label} = ${s.move >= 1 ? p.rectArea : p.squareArea}`, r.x + r.w / 2, oy + 16, { size: 13.5, weight: 700 });
}

/** Vergrößerung des Spalts: Abstände von der geraden Diagonale stark überhöht. */
function magnifier(v: View, r: Rect, s: LayState): void {
  const th = v.th;
  const p = puzzle(s.side);
  panel(v, r, 0.035);
  const pts = sliver(p);
  const off = ([x, y]: Pt) => y - (p.height / p.width) * x;
  const max = Math.max(...pts.map((q) => Math.abs(off(q))));
  const x0 = r.x + 12;
  const w = r.w - 24;
  const mid = r.y + r.h / 2 + 8;
  const vs = (r.h / 2 - 20) / max;
  const Q = (q: Pt): [number, number] => [x0 + (q[0] / p.width) * w, mid - off(q) * vs];
  polygon(v, pts.map(Q), { fill: withAlpha(th.series[1]!, 0.4) });
  line(v, Q(pts[0]!), Q(pts[1]!), th.series[0]!, 2.5);
  line(v, Q(pts[1]!), Q(pts[2]!), th.series[2]!, 2.5);
  line(v, Q(pts[2]!), Q(pts[3]!), th.series[0]!, 2.5);
  line(v, Q(pts[3]!), Q(pts[0]!), th.series[2]!, 2.5);
  line(v, Q(pts[0]!), Q(pts[2]!), th.muted, 1.2, [5, 4]);
  text(v, p.extra > 0 ? v.say('Spalt, in der Höhe stark vergrößert', 'gap, height strongly magnified') : v.say('Überlappung, stark vergrößert', 'overlap, strongly magnified'), r.x + 10, r.y + 16, { size: 12, color: th.muted });
}

/** Vergleich der beiden Steigungen als echte Brüche. */
function slopes(v: View, r: Rect, s: LayState): void {
  const p = puzzle(s.side);
  panel(v, r, 0.035);
  text(v, v.say('Steigungen', 'slopes'), r.x + 10, r.y + 18, { size: 12.5, color: v.th.muted });
  const col = (i: number, name: string, a: number, b: number, color: string) => {
    const x = r.x + i * (r.w / 2);
    text(v, name, x + r.w / 4, r.y + 36, { size: 12.5, color, weight: 700, align: 'center' });
    formula(v, [frac(String(a), String(b)), ` ≈ ${v.fmt.fixed(a / b, 3)}`] as M[], x + 4, r.y + 40, r.w / 2 - 8, { size: 14 });
  };
  col(0, v.say('Dreieck', 'triangle'), p.b, p.s, v.th.series[2]!);
  col(1, v.say('Trapez', 'trapezium'), p.a - p.b, p.a, v.th.series[0]!);
}

export function drawLaying(v: View, r: Rect, s: LayState): void {
  const bottom = footer(v, r, layMessage(v, s));
  titleRow(v, s.game === 'tangram' ? v.say(`Tangram: Quadrat und ${FIGURE_NAMES[s.figure].de}`, `Tangram: square and ${FIGURE_NAMES[s.figure].en}`) : v.say('Das verschwundene Quadrat', 'The vanishing square'), r.w);
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, s.game === 'tangram' ? ['tangram', 'schere'] : ['karopapier', 'schere']);
  const m = a.main;
  if (s.game === 'tangram') {
    const th = v.veiled ? 90 : v.compact ? 196 : 112;
    tangramScene(v, { x: m.x, y: m.y, w: m.w, h: m.h - th - 8 }, s);
    const box: Rect = { x: m.x, y: m.y + m.h - th, w: m.w, h: th };
    if (v.veiled) veilCard(v, box);
    else fractions(v, box);
    return;
  }
  const h = v.compact ? Math.min(88, m.h * 0.18) : Math.min(96, m.h * 0.24);
  const two = !v.veiled && s.move >= 1;
  const extra = two ? (v.compact ? 2 * h + 8 : h) : v.veiled ? 90 : h;
  puzzleScene(v, { x: m.x, y: m.y, w: m.w, h: m.h - extra - 8 }, s);
  const y = m.y + m.h - extra;
  if (v.veiled) return veilCard(v, { x: m.x, y, w: m.w, h: extra });
  if (!two) {
    frame(v, { x: m.x, y, w: m.w, h: extra }, v.th.series[0]!, {});
    paragraph(v, v.say('Stelle den Regler „Umlegen“ ganz nach rechts, dann erscheint der Steigungsvergleich.', 'Move the slider “Rearrange” fully to the right to compare the slopes.'), m.x + 10, y + extra / 2 - 18, m.w - 20, { size: 12.5, align: 'center' });
    return;
  }
  const w = v.compact ? m.w : (m.w - 8) / 2;
  const boxA: Rect = { x: m.x, y, w, h };
  const boxB: Rect = v.compact ? { x: m.x, y: y + h + 8, w, h } : { x: m.x + w + 8, y, w, h };
  slopes(v, boxA, s);
  if (s.zoom) magnifier(v, boxB, s);
  else {
    frame(v, boxB, v.th.series[1]!, {});
    paragraph(v, v.say('Zum Ansehen „Spalt vergrößern“ einschalten.', 'Switch on “Magnify the gap” to see it.'), boxB.x + 10, boxB.y + boxB.h / 2 - 18, boxB.w - 20, { size: 12.5, align: 'center' });
  }
}
