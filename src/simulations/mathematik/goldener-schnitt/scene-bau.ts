/** Ansicht „Konstruktion“: innere und äußere Teilung mit Zirkel und Lineal. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, chip, dot, footer, len, line, table, titleRow, veilCard, type Base, type Message, type Txt, type View, L } from './common';
import { CONSTRUCTION_STEPS, dist, innerConstruction, outerConstruction, PHI, type ArcSpec, type Construction, type Pt } from './model';
import { drawTiles } from './tiles';

export type BuildKind = 'innen' | 'aussen';

export interface BuildState {
  kind: BuildKind;
  step: number;
  /** Länge AB in cm */
  len: number;
  /** Fortschritt des neuesten Schritts beim Abspielen (0 … 1) */
  grow: number;
}

export const STEP_TEXTS: Record<BuildKind, readonly Txt[]> = {
  innen: [
    L('Zeichne die Strecke AB.', 'Draw the segment AB.'),
    L('Errichte in B die Senkrechte und trage BC = AB : 2 ab.', 'Draw the perpendicular at B and mark BC = AB : 2.'),
    L('Verbinde A mit C.', 'Join A and C.'),
    L('Kreis um C durch B. Er schneidet AC in D.', 'Circle about C through B. It cuts AC at D.'),
    L('Kreis um A durch D. Er schneidet AB in T. T teilt AB golden.', 'Circle about A through D. It cuts AB at T, the golden section point.'),
  ],
  aussen: [
    L('Zeichne die Strecke AB und verlängere sie über B hinaus.', 'Draw the segment AB and extend it beyond B.'),
    L('Bestimme die Mitte M von AB.', 'Find the midpoint M of AB.'),
    L('Errichte in B die Senkrechte und trage BC = AB ab.', 'Draw the perpendicular at B and mark BC = AB.'),
    L('Kreis um M durch C. Er schneidet die Verlängerung in E.', 'Circle about M through C. It cuts the extension at E.'),
    L('AB ist der große Teil von AE: B teilt AE im goldenen Schnitt.', 'AB is the larger part of AE: B divides AE in the golden ratio.'),
  ],
};

export function buildData(s: BuildState): Construction {
  return s.kind === 'innen' ? innerConstruction(s.len) : outerConstruction(s.len);
}

/** Längen, die in der Tabelle stehen (in cm). */
export function buildLengths(s: BuildState): { name: string; value: number; step: number }[] {
  const c = buildData(s);
  if (s.kind === 'innen') {
    return [
      { name: 'AB', value: dist(c.A, c.B), step: 1 },
      { name: 'BC', value: dist(c.B, c.C), step: 2 },
      { name: 'AC', value: dist(c.A, c.C), step: 3 },
      { name: 'AD', value: dist(c.A, c.D), step: 4 },
      { name: 'AT', value: dist(c.A, c.T), step: 5 },
      { name: 'TB', value: dist(c.T, c.B), step: 5 },
    ];
  }
  return [
    { name: 'AB', value: dist(c.A, c.B), step: 1 },
    { name: 'AM', value: dist(c.A, c.M), step: 2 },
    { name: 'BC', value: dist(c.B, c.C), step: 3 },
    { name: 'ME', value: dist(c.M, c.E), step: 4 },
    { name: 'BE', value: dist(c.B, c.E), step: 5 },
    { name: 'AE', value: dist(c.A, c.E), step: 5 },
  ];
}

export function buildMessage(b: Base, s: BuildState): Message {
  const k = Math.max(1, Math.min(CONSTRUCTION_STEPS, s.step));
  const t = STEP_TEXTS[s.kind][k - 1]!;
  return { text: b.say(`Schritt ${k}: ${t.de}`, `Step ${k}: ${t.en}`), tone: k === CONSTRUCTION_STEPS ? 'ok' : 'info' };
}

export function buildResult(b: Base, s: BuildState): string {
  const c = buildData(s);
  const q = s.kind === 'innen' ? dist(c.A, c.T) / dist(c.T, c.B) : dist(c.A, c.B) / dist(c.B, c.E);
  const name = s.kind === 'innen' ? 'AT : TB' : 'AB : BE';
  return b.say(`${name} = ${b.fmt.fixed(q, 4)} (φ = ${b.fmt.fixed(PHI, 4)})`, `${name} = ${b.fmt.fixed(q, 4)} (φ = ${b.fmt.fixed(PHI, 4)})`);
}

export function drawBuild(v: View, r: Rect, s: BuildState): void {
  const bottom = footer(v, r, buildMessage(v, s));
  titleRow(v, s.kind === 'innen' ? v.say('Innere Teilung mit Zirkel und Lineal', 'Inner division with compasses and ruler') : v.say('Äußere Teilung mit Zirkel und Lineal', 'Outer division with compasses and ruler'), r.w);
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, ['zirkel', 'lineal']);
  const m = a.main;
  const tableH = v.compact ? 140 : 132;
  const draw: Rect = { x: m.x, y: m.y, w: m.w, h: m.h - tableH - 6 };
  drawFigure(v, draw, s);
  lengths(v, { x: m.x, y: m.y + m.h - tableH, w: m.w, h: tableH }, s);
}

function lengths(v: View, r: Rect, s: BuildState): void {
  if (v.veiled) {
    veilCard(v, r);
    return;
  }
  const list = buildLengths(s);
  const k = s.step;
  const shown = list.filter((l) => l.step <= k);
  const cols = [
    { head: v.say('Strecke', 'segment'), cells: shown.map((l) => l.name) },
    { head: v.say('Länge', 'length'), cells: shown.map((l) => len(v, l.value, 'cm')) },
    { head: v.say('mal AB', 'times AB'), cells: shown.map((l) => v.fmt.fixed(l.value / s.len, 3)) },
  ];
  table(v, r, cols, -1, 17);
}

function drawFigure(v: View, r: Rect, s: BuildState): void {
  const th = v.th;
  const c = buildData(s);
  const L0 = s.len;
  const inner = s.kind === 'innen';
  const box = inner ? { x0: -0.1, x1: 1.12, y0: -0.2, y1: 0.62 } : { x0: -0.1, x1: 1.72, y0: -0.24, y1: 1.14 };
  const scale = Math.min(r.w / ((box.x1 - box.x0) * L0), r.h / ((box.y1 - box.y0) * L0));
  if (scale <= 0 || r.h < 60) return;
  const ox = r.x + (r.w - (box.x1 - box.x0) * L0 * scale) / 2 - box.x0 * L0 * scale;
  const oy = r.y + (r.h + (box.y1 - box.y0) * L0 * scale) / 2 + box.y0 * L0 * scale;
  const P = ([x, y]: Pt): [number, number] => [ox + x * scale, oy - y * scale];
  const k = s.step;
  const g = (step: number) => (step === k ? s.grow : 1);
  const colOf = (step: number) => (step === k ? th.series[1]! : withAlpha(th.text, 0.75));
  const seg = (a: Pt, b: Pt, step: number, width = 2.5, color?: string) => {
    if (k < step) return;
    const t = g(step);
    line(v, P(a), P([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]), color ?? colOf(step), width);
  };
  const arc = (a: ArcSpec, step: number, color: string) => {
    if (k < step) return;
    const t = g(step);
    const ctx = v.g;
    const [cx, cy] = P(a.c);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    // Winkel im Modell gegen den Uhrzeigersinn, auf dem Bildschirm gespiegelt
    ctx.arc(cx, cy, a.r * scale, -a.from, -(a.from + (a.to - a.from) * t), true);
    ctx.stroke();
    ctx.restore();
  };
  const point = (p: Pt, name: string, dx: number, dy: number, step: number, color = th.text) => {
    if (k < step || g(step) < 0.99) return;
    const [x, y] = P(p);
    dot(v, x, y, 4.5, color, true);
    chip(v, name, x + dx, y + dy, { size: 14, color });
  };

  if (inner) {
    seg(c.A, c.B, 1, 3.5, th.series[0]!);
    seg(c.B, c.C, 2);
    if (k >= 2) {
      const q = 0.06 * L0;
      line(v, P([L0 - q, 0]), P([L0 - q, q]), th.muted, 1.2);
      line(v, P([L0 - q, q]), P([L0, q]), th.muted, 1.2);
    }
    seg(c.A, c.C, 3);
    arc(c.arcs.cd!, 4, th.series[3]!);
    arc(c.arcs.at!, 5, th.series[2]!);
    if (k >= 5 && g(5) >= 0.99) line(v, P(c.A), P(c.T), th.series[2]!, 6);
    point(c.A, 'A', -15, 12, 1);
    point(c.B, 'B', 15, 12, 1);
    point(c.C, 'C', 14, -8, 2);
    point(c.D, 'D', -8, -17, 4, th.series[3]!);
    point(c.T, 'T', 0, 18, 5, th.series[2]!);
    return;
  }
  const far: Pt = [1.66 * L0, 0];
  seg(c.B, far, 1, 1.5, th.muted);
  seg(c.A, c.B, 1, 3.5, th.series[0]!);
  point(c.M, 'M', 0, 18, 2);
  seg(c.B, c.C, 3);
  if (k >= 3) {
    const q = 0.08 * L0;
    line(v, P([L0 - q, 0]), P([L0 - q, q]), th.muted, 1.2);
    line(v, P([L0 - q, q]), P([L0, q]), th.muted, 1.2);
  }
  seg(c.M, c.C, 4, 1.5, withAlpha(th.text, 0.45));
  arc(c.arcs.ce!, 4, th.series[3]!);
  if (k >= 5 && g(5) >= 0.99) line(v, P(c.B), P(c.E), th.series[1]!, 6);
  point(c.A, 'A', -15, 12, 1);
  point(c.B, 'B', 12, 18, 1);
  point(c.C, 'C', 14, -8, 3);
  point(c.E, 'E', 6, 18, 4, th.series[3]!);
}

