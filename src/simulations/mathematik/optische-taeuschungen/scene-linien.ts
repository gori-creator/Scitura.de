/** Ansicht „Parallel oder schief“: Zöllner, Hering, Wundt, Kaffeehauswand, Poggendorff. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, chip, dot, footer, line, panel, polygon, text, titleRow, veilCard, L, type Base, type Message, type View } from './common';
import { gapAt, hatches, mainLines, onSegment, PG, pgY, type LineFig, type Pt, type Segment } from './model';
import { drawPicture, drawTiles, type ImageKey } from './tiles';

export interface LineState {
  fig: LineFig;
  /** Störmuster sichtbar */
  noise: boolean;
  /** Hilfslinien und Messstrecke */
  help: boolean;
  /** Messstelle in Prozent der Strecke */
  at: number;
  /** Neigung der Zöllner-Striche in Grad */
  slant: number;
  /** Poggendorff: Höhe des rechten Strichs gegenüber richtig (mm, nach oben) */
  off: number;
}

const TITLES: Record<LineFig, { de: string; en: string }> = {
  zoellner: L('Zöllner: schräge Striche', 'Zöllner: slanted strokes'),
  hering: L('Hering: Strahlen aus der Mitte', 'Hering: rays from the centre'),
  wundt: L('Wundt: Strahlen von außen', 'Wundt: rays from outside'),
  kaffee: L('Kaffeehauswand', 'Café wall'),
  poggendorff: L('Poggendorff: der verdeckte Strich', 'Poggendorff: the hidden line'),
};
const TILES: Record<LineFig, [ImageKey, ImageKey]> = {
  zoellner: ['geodreieck', 'lineal'],
  hering: ['geodreieck', 'bleistift'],
  wundt: ['geodreieck', 'bleistift'],
  kaffee: ['fassade', 'mauer'],
  poggendorff: ['lineal', 'bleistift'],
};

/** Abstand der beiden ersten Geraden an drei Messstellen (mm). */
export function gaps(fig: LineFig): number[] {
  const l = mainLines(fig);
  if (l.length < 2) return [];
  return [0.1, 0.5, 0.9].map((t) => gapAt(l[0]!, l[1]!, t));
}

export function lineMessage(b: Base, s: LineState): Message {
  if (b.veiled) return { text: b.say('Sind die langen Linien gerade und parallel? Prüfe mit dem Geodreieck, nicht mit den Augen.', 'Are the long lines straight and parallel? Check with a set square, not with your eyes.'), tone: 'info' };
  if (s.fig === 'poggendorff') {
    if (!s.help) return { text: b.say('Stelle den rechten Strich so hoch ein, dass er den linken fortsetzt. Dann „Hilfslinie“ einschalten.', 'Set the height of the right line so that it continues the left one. Then switch on “Guide line”.'), tone: 'info' };
    return s.off === 0
      ? { text: b.say('Passt genau: Beide Stücke liegen auf derselben Geraden.', 'Exact: both pieces lie on the same straight line.'), tone: 'ok' }
      : { text: b.say(`Der rechte Strich liegt ${b.fmt.num(Math.abs(s.off), 0)} mm zu ${s.off > 0 ? 'hoch' : 'tief'}. Die gestrichelte Linie zeigt die richtige Lage.`, `The right line is ${b.fmt.num(Math.abs(s.off), 0)} mm too ${s.off > 0 ? 'high' : 'low'}. The dashed line shows the correct position.`), tone: 'no' };
  }
  if (!s.help) return { text: b.say('Wirken die langen Linien parallel und gerade? Schalte „Hilfslinie“ ein und miss den Abstand.', 'Do the long lines look parallel and straight? Switch on “Guide line” and measure the gap.'), tone: 'info' };
  return { text: b.say('Der Abstand ist an allen Stellen gleich: Die Linien sind parallel. Nur das Muster stört das Auge.', 'The gap is the same everywhere: the lines are parallel. Only the pattern confuses the eye.'), tone: 'ok' };
}

export function lineResult(b: Base, s: LineState): string | null {
  if (s.fig === 'poggendorff') return b.say(`Höhenfehler rechts: ${b.fmt.num(s.off, 0)} mm, richtig ist 0 mm`, `height error on the right: ${b.fmt.num(s.off, 0)} mm, correct is 0 mm`);
  const g = gaps(s.fig);
  return b.say(`Abstand links, in der Mitte, rechts: ${g.map((x) => b.fmt.fixed(x, 1)).join(' mm, ')} mm`, `gap left, centre, right: ${g.map((x) => b.fmt.fixed(x, 1)).join(' mm, ')} mm`);
}

/** Abbildung des Felds 200 × 120 auf das Rechteck. */
function frameMap(r: Rect): { k: number; P: (p: Pt) => Pt; box: Rect } {
  const k = Math.min(r.w / 200, r.h / 120);
  const ox = r.x + (r.w - 200 * k) / 2;
  const oy = r.y + (r.h - 120 * k) / 2;
  return { k, P: ([x, y]) => [ox + x * k, oy + y * k], box: { x: ox, y: oy, w: 200 * k, h: 120 * k } };
}

function background(v: View, s: LineState, P: (p: Pt) => Pt, k: number): void {
  if (!s.noise) return;
  const th = v.th;
  const soft = withAlpha(th.text, 0.34);
  const w = Math.max(1, 0.5 * k);
  if (s.fig === 'hering') {
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * i) / 16;
      const c = Math.cos(a) * 130;
      const d = Math.sin(a) * 130;
      line(v, P([100 - c, 60 - d]), P([100 + c, 60 + d]), soft, w);
    }
  } else if (s.fig === 'wundt') {
    for (const [cy, sy] of [[6, 1], [114, -1]] as const) {
      for (let i = -9; i <= 9; i++) {
        const a = (i * 9 * Math.PI) / 180;
        line(v, P([100, cy]), P([100 + Math.sin(a) * 150, cy + sy * Math.cos(a) * 150]), soft, w);
      }
    }
  }
}

function zoellner(v: View, s: LineState, P: (p: Pt) => Pt, k: number): void {
  const th = v.th;
  mainLines('zoellner').forEach((seg, i) => {
    line(v, P(seg.a), P(seg.b), s.help && i < 2 && !v.veiled ? th.series[1]! : th.text, Math.max(2, 1.1 * k));
    if (s.noise) for (const h of hatches(seg, 9, 16, s.slant, i % 2 === 1)) line(v, P(h.a), P(h.b), withAlpha(th.text, 0.7), Math.max(1.5, 0.8 * k));
  });
}

function cafe(v: View, s: LineState, P: (p: Pt) => Pt, k: number): void {
  const th = v.th;
  const shift = [0, 5, 10, 5, 0, 5];
  for (let row = 0; row < 6; row++) {
    const y = 12 + row * 16;
    for (let i = -1; i < 11; i++) {
      const x = 4 + i * 20 + (s.noise ? shift[row]! : 0);
      const dark = (i + 20) % 2 === 0;
      const x0 = Math.max(4, x);
      const x1 = Math.min(196, x + 20);
      if (x1 <= x0) continue;
      const a = P([x0, y]);
      v.g.fillStyle = dark && s.noise ? withAlpha(th.text, 0.62) : withAlpha(th.text, 0.07);
      v.g.fillRect(a[0], a[1], (x1 - x0) * k + 0.5, 16 * k);
    }
  }
  for (const seg of mainLines('kaffee')) line(v, P(seg.a), P(seg.b), withAlpha(th.muted, 0.95), Math.max(2, 1.2 * k));
}

/** Messstrecke an der gewählten Stelle zwischen der ersten und zweiten Geraden. */
function ruler(v: View, s: LineState, P: (p: Pt) => Pt, first: Segment, second: Segment): void {
  const th = v.th;
  const t = s.at / 100;
  const p = onSegment(first, t);
  const dx = second.b[0] - second.a[0];
  const dy = second.b[1] - second.a[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const d = (second.a[0] - p[0]) * nx + (second.a[1] - p[1]) * ny;
  const q: Pt = [p[0] + nx * d, p[1] + ny * d];
  const col = th.series[2]!;
  line(v, P(p), P(q), col, 3);
  dot(v, P(p)[0], P(p)[1], 4.5, col, true);
  dot(v, P(q)[0], P(q)[1], 4.5, col, true);
  const mid: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const m = P([mid[0] + (s.fig === 'zoellner' ? 10 : 0), mid[1]]);
  chip(v, `${v.fmt.fixed(gapAt(first, second, t), 1)} mm`, m[0] + (s.fig === 'zoellner' ? 14 : s.at > 70 ? -34 : 34), m[1], { size: 13, weight: 700, color: col });
}

function poggendorff(v: View, s: LineState, P: (p: Pt) => Pt, k: number): void {
  const th = v.th;
  const lw = Math.max(2.5, 1.2 * k);
  const x0 = PG.left;
  const x1 = PG.right;
  const y = (x: number) => pgY(x);
  const yr = (x: number) => pgY(x) - s.off;
  line(v, P([PG.x0, y(PG.x0)]), P([x0, y(x0)]), th.text, lw);
  line(v, P([x1, yr(x1)]), P([PG.end, yr(PG.end)]), th.series[1]!, lw);
  if (s.noise) polygon(v, [P([x0, 6]), P([x1, 6]), P([x1, 114]), P([x0, 114])], { fill: withAlpha(th.series[0]!, 0.3), stroke: th.series[0]!, width: 2 });
  if (s.help && !v.veiled) line(v, P([x0, y(x0)]), P([PG.end, y(PG.end)]), th.series[2]!, lw * 0.8, [7, 5]);
}

export function drawLines(v: View, r: Rect, s: LineState): void {
  const bottom = footer(v, r, lineMessage(v, s));
  titleRow(v, TITLES[s.fig][v.lang], r.w);
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, TILES[s.fig]);
  const m = a.main;
  const table = s.fig !== 'poggendorff';
  const th = v.compact ? 84 : 66;
  const fh = m.h - (table || v.veiled ? th + 8 : 0);
  const { k, P, box } = frameMap({ x: m.x, y: m.y, w: m.w, h: fh });
  v.g.save();
  v.g.beginPath();
  v.g.rect(box.x, box.y, box.w, box.h);
  v.g.clip();
  background(v, s, P, k);
  if (s.fig === 'zoellner') zoellner(v, s, P, k);
  else if (s.fig === 'kaffee') cafe(v, s, P, k);
  else if (s.fig === 'poggendorff') poggendorff(v, s, P, k);
  else for (const seg of mainLines(s.fig)) line(v, P(seg.a), P(seg.b), v.th.series[1]!, Math.max(2.5, 1.3 * k));
  const lines = mainLines(s.fig);
  if (s.help && !v.veiled && lines.length >= 2) ruler(v, s, P, lines[0]!, lines[1]!);
  v.g.restore();
  panel(v, box, 0.015);
  const tb: Rect = { x: m.x, y: m.y + m.h - th, w: m.w, h: th };
  if (v.veiled) return veilCard(v, tb);
  if (table) gapTable(v, tb, s);
}

/** Abstand an drei Stellen, in einer kleinen Tabelle. */
function gapTable(v: View, r: Rect, s: LineState): void {
  panel(v, r, 0.035);
  if (!s.help) {
    drawPicture(v, { x: r.x + 6, y: r.y + 6, w: r.h - 12, h: r.h - 12 }, 'geodreieck');
    text(v, v.say('Abstand erst messen: „Hilfslinie“ einschalten.', 'Measure the gap: switch on “Guide line”.'), r.x + r.h + 4, r.y + r.h / 2 + 4, { size: 12.5, color: v.th.muted });
    return;
  }
  const g = gaps(s.fig);
  const heads = [v.say('links', 'left'), v.say('Mitte', 'centre'), v.say('rechts', 'right')];
  const w = r.w / 3;
  text(v, v.say('Abstand der Linien an drei Stellen', 'Gap between the lines at three places'), r.x + r.w / 2, r.y + 18, { size: 12.5, color: v.th.muted, align: 'center' });
  g.forEach((x, i) => {
    text(v, heads[i]!, r.x + i * w + w / 2, r.y + 38, { size: 12.5, align: 'center' });
    text(v, `${v.fmt.fixed(x, 1)} mm`, r.x + i * w + w / 2, r.y + 56, { size: 14, weight: 700, align: 'center' });
  });
}
