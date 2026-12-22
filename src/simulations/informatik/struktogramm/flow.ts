/** Programmablaufplan mit Sinnbildern nach DIN 66001: Anordnung (rein, testbar) und Zeichnung. */
import { roundRect, withAlpha } from '../../../sim-core';
import { text, type View } from './common';
import type { Marks, Measure } from './nassi';
import { shownText } from './nassi';
import { mainColor } from './parts';
import { labelOf, type Part } from './struct';

export type Shape = 'start' | 'end' | 'io' | 'act' | 'if' | 'loop';
export interface FlowNode {
  id: number;
  shape: Shape;
  /** Mittelpunkt. */
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
}
export type Point = readonly [number, number];
export interface FlowEdge {
  points: Point[];
  arrow: boolean;
  /** Beschriftung am Anfang der Linie. */
  label?: 'yes' | 'no';
  /** Raute, von der die Linie ausgeht, und das Ergebnis der Prüfung. */
  from?: number;
}
export interface FlowLayout {
  nodes: FlowNode[];
  edges: FlowEdge[];
  size: number;
  w: number;
  h: number;
}
interface Fit {
  size: number;
  /** Höhe eines Kastens, einer Raute und Abstand dazwischen. */
  nh: number;
  dh: number;
  gap: number;
  m: Measure;
}
/** Ausdehnung links und rechts der Achse sowie die Höhe. */
interface Extent {
  l: number;
  r: number;
  h: number;
}
const SIDE = 13;
/** Platz für „nein“ rechts neben der Raute. */
const LABEL = 27;
const boxW = (s: string, f: Fit, slant = 0): number => f.m(s, f.size) + 16 + slant;
const diamondW = (s: string, f: Fit): number => f.m(s, f.size) * 1.42 + 24;
/** Zählschleifen stehen als Frage in der Raute. */
export const questionOf = (p: Part): string =>
  p.k === 'loop'
    ? labelOf(p)
        .replace(/^while /, '')
        .replace(/^for /, '') + (p.count ? '?' : '')
    : labelOf(p);

function extentOf(parts: readonly Part[], f: Fit): Extent {
  const e: Extent = { l: 0, r: 0, h: 0 };
  for (const p of parts) {
    const one = partExtent(p, f);
    e.l = Math.max(e.l, one.l);
    e.r = Math.max(e.r, one.r);
    e.h += one.h + f.gap;
  }
  return e;
}
/** Achsen der beiden Zweige einer Verzweigung. */
function branches(p: Extract<Part, { k: 'if' }>, f: Fit): { yes: Extent; no: Extent; dl: number; dr: number } {
  const yes = extentOf(p.yes, f);
  const no = extentOf(p.no, f);
  const half = diamondW(p.cond, f) / 2;
  return { yes, no, dl: Math.max(half + 4, yes.r + 6), dr: Math.max(half + 4, no.l + 6) };
}
function partExtent(p: Part, f: Fit): Extent {
  if (p.k === 'if') {
    const half = diamondW(p.cond, f) / 2;
    if (!p.no.length) {
      const yes = extentOf(p.yes, f);
      return { l: Math.max(half, yes.l), r: Math.max(half + LABEL, yes.r + SIDE), h: f.dh + f.gap + yes.h };
    }
    const b = branches(p, f);
    return { l: b.dl + b.yes.l, r: b.dr + b.no.r, h: f.dh + f.gap + Math.max(b.yes.h, b.no.h) };
  }
  if (p.k === 'loop') {
    const half = diamondW(questionOf(p), f) / 2;
    const body = extentOf(p.body, f);
    return { l: Math.max(half, body.l) + SIDE, r: Math.max(half + LABEL, body.r + SIDE), h: f.gap * 0.6 + f.dh + f.gap + body.h + f.gap * 0.8 };
  }
  const w = boxW(labelOf(p), f, p.k === 'io' ? 14 : 0) / 2;
  return { l: w, r: w, h: f.nh };
}

export interface FlowOptions {
  measure: Measure;
  max: number;
  start: string;
  end: string;
}
/** Größte Anordnung, die in `w` × `h` passt; notfalls mit der kleinsten Schrift. */
export function flowLayout(parts: readonly Part[], x: number, y: number, w: number, h: number, o: FlowOptions): FlowLayout {
  const FITS = [
    { nh: 30, dh: 44, gap: 18 },
    { nh: 28, dh: 40, gap: 15 },
    { nh: 26, dh: 36, gap: 12 },
    { nh: 24, dh: 33, gap: 10 },
    { nh: 22, dh: 30, gap: 8 },
    { nh: 21, dh: 28, gap: 7 },
  ];
  let f: Fit = { ...FITS[0]!, size: o.max, m: o.measure };
  let e = extentOf(parts, f);
  const total = () => e.h + 2 * capH(f) + f.gap;
  while (f.size > 11 && e.l + e.r > w) {
    f = { ...f, size: f.size - 0.5 };
    e = extentOf(parts, f);
  }
  for (let i = 1; i < FITS.length && total() > h; i++) {
    f = { ...f, ...FITS[i]!, size: Math.min(f.size, i > 3 ? 12 : 14) };
    e = extentOf(parts, f);
  }
  const nodes: FlowNode[] = [];
  const edges: FlowEdge[] = [];
  const line = (points: Point[], more: Partial<FlowEdge> = {}) => edges.push({ points, arrow: true, ...more });

  /** Zeichnet eine Folge ab `top` (Unterkante des Vorgängers) und gibt ihre Unterkante zurück. */
  const run = (list: readonly Part[], cx: number, top: number, first: Partial<FlowEdge> = {}): number => {
    let at = top;
    list.forEach((p, i) => {
      at = one(p, cx, at, i ? {} : first);
    });
    return at;
  };
  const one = (p: Part, cx: number, top: number, first: Partial<FlowEdge>): number => {
    const ny = top + f.gap;
    if (p.k === 'if') {
      const q = p.cond;
      const dw = diamondW(q, f);
      const cy = ny + f.dh / 2;
      line(
        [
          [cx, top],
          [cx, ny],
        ],
        first,
      );
      nodes.push({ id: p.id, shape: 'if', x: cx, y: cy, w: dw, h: f.dh, text: q });
      const low = ny + f.dh;
      if (!p.no.length) {
        const body = extentOf(p.yes, f);
        const end = p.yes.length ? run(p.yes, cx, low, { label: 'yes', from: p.id }) : low;
        const out = cx + Math.max(dw / 2 + LABEL, body.r + SIDE);
        const foot = end + f.gap;
        line(
          [
            [cx + dw / 2, cy],
            [out, cy],
            [out, foot],
            [cx, foot],
          ],
          { label: 'no', from: p.id },
        );
        line(
          [
            [cx, end],
            [cx, foot],
          ],
          { arrow: false, ...(p.yes.length ? {} : { label: 'yes', from: p.id }) },
        );
        return foot;
      }
      const b = branches(p, f);
      const foot = low + Math.max(b.yes.h, b.no.h) + f.gap;
      const side = (body: Part[], bx: number, sign: 1 | -1, label: 'yes' | 'no') => {
        const start = low - f.gap;
        edges.push({
          points: [
            [cx + (sign * dw) / 2, cy],
            [bx, cy],
            [bx, start],
          ],
          arrow: false,
          label,
          from: p.id,
        });
        const end = body.length ? run(body, bx, start) : start;
        line(
          [
            [bx, end],
            [bx, foot],
            [cx, foot],
          ],
          { arrow: false },
        );
      };
      side(p.yes, cx - b.dl, -1, 'yes');
      side(p.no, cx + b.dr, 1, 'no');
      return foot;
    }
    if (p.k === 'loop') {
      const q = questionOf(p);
      const dw = diamondW(q, f);
      const join = top + f.gap * 0.6;
      const dy = join + f.gap;
      const cy = dy + f.dh / 2;
      line(
        [
          [cx, top],
          [cx, dy],
        ],
        first,
      );
      nodes.push({ id: p.id, shape: 'loop', x: cx, y: cy, w: dw, h: f.dh, text: q });
      const body = extentOf(p.body, f);
      const end = run(p.body, cx, dy + f.dh, { label: 'yes', from: p.id });
      const turn = end + f.gap * 0.4;
      const left = cx - Math.max(dw / 2, body.l) - SIDE + 3;
      const right = cx + Math.max(dw / 2 + LABEL, body.r + SIDE) - 1;
      const foot = end + f.gap * 0.8;
      line(
        [
          [cx, end],
          [cx, turn],
          [left, turn],
          [left, join],
          [cx, join],
        ],
        p.body.length ? {} : { label: 'yes', from: p.id },
      );
      line(
        [
          [cx + dw / 2, cy],
          [right, cy],
          [right, foot],
          [cx, foot],
        ],
        { arrow: false, label: 'no', from: p.id },
      );
      return foot;
    }
    line(
      [
        [cx, top],
        [cx, ny],
      ],
      first,
    );
    nodes.push({ id: p.id, shape: p.k, x: cx, y: ny + f.nh / 2, w: boxW(labelOf(p), f, p.k === 'io' ? 14 : 0), h: f.nh, text: labelOf(p) });
    return ny + f.nh;
  };
  const cx = x + (w - e.l - e.r) / 2 + e.l;
  const ch = capH(f);
  const cap = (shape: 'start' | 'end', cy: number, s: string) => nodes.push({ id: 0, shape, x: cx, y: cy, w: o.measure(s, 12) + 30, h: ch, text: s });
  cap('start', y + ch / 2, o.start);
  const last = run(parts, cx, y + ch);
  line([
    [cx, last],
    [cx, last + f.gap],
  ]);
  cap('end', last + f.gap + ch / 2, o.end);
  return { nodes, edges, size: f.size, w: e.l + e.r, h: last + f.gap + ch - y };
}
const capH = (f: Fit): number => f.nh - 4;

/** Weg, der gerade genommen wurde: Raute und Ergebnis der Prüfung. */
export interface FlowMarks extends Marks {
  way?: { from: number; value: boolean };
}
export function drawFlow(v: View, layout: FlowLayout, m: FlowMarks): void {
  const g = v.g;
  const on = m.color ?? mainColor(v);
  g.save();
  g.lineJoin = 'round';
  for (const e of layout.edges) {
    const hot = m.way !== undefined && e.from === m.way.from && e.label === (m.way.value ? 'yes' : 'no');
    g.strokeStyle = hot ? on : withAlpha(v.th.text, 0.6);
    g.fillStyle = hot ? on : withAlpha(v.th.text, 0.75);
    g.lineWidth = hot ? 3 : 1.3;
    g.beginPath();
    e.points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    if (e.arrow) {
      const [ax, ay] = e.points[e.points.length - 2]!;
      const [bx, by] = e.points[e.points.length - 1]!;
      const d = Math.hypot(bx - ax, by - ay) || 1;
      const [ux, uy] = [(bx - ax) / d, (by - ay) / d];
      g.beginPath();
      g.moveTo(bx, by);
      g.lineTo(bx - 7 * ux + 3.6 * uy, by - 7 * uy - 3.6 * ux);
      g.lineTo(bx - 7 * ux - 3.6 * uy, by - 7 * uy + 3.6 * ux);
      g.closePath();
      g.fill();
    }
  }
  for (const n of layout.nodes) {
    const active = n.id > 0 && n.id === m.active;
    g.beginPath();
    const [l, t] = [n.x - n.w / 2, n.y - n.h / 2];
    if (n.shape === 'if' || n.shape === 'loop') {
      g.moveTo(n.x, t);
      g.lineTo(l + n.w, n.y);
      g.lineTo(n.x, t + n.h);
      g.lineTo(l, n.y);
      g.closePath();
    } else if (n.shape === 'io') {
      g.moveTo(l + 9, t);
      g.lineTo(l + n.w, t);
      g.lineTo(l + n.w - 9, t + n.h);
      g.lineTo(l, t + n.h);
      g.closePath();
    } else roundRect(g, l, t, n.w, n.h, n.shape === 'act' ? 0 : n.h / 2);
    g.fillStyle = v.th.bg;
    g.fill();
    g.fillStyle = active ? withAlpha(on, v.th.dark ? 0.34 : 0.18) : n.shape === 'if' ? withAlpha(v.th.series[3]!, 0.1) : n.shape === 'loop' ? withAlpha(v.th.series[2]!, 0.1) : withAlpha(v.th.text, 0.03);
    g.fill();
    g.strokeStyle = active ? on : withAlpha(v.th.text, 0.6);
    g.lineWidth = active ? 2.5 : 1.2;
    g.stroke();
  }
  g.restore();
  for (const n of layout.nodes) {
    const plain = n.shape === 'start' || n.shape === 'end';
    text(v, shownText(n, m), n.x, n.y + 0.5, { size: plain ? 12 : layout.size, mono: !plain, align: 'center', base: 'middle', weight: n.id > 0 && n.id === m.active ? 700 : 400 });
  }
  for (const e of layout.edges) {
    if (!e.label) continue;
    const [[ax, ay], [bx, by]] = [e.points[0]!, e.points[1]!];
    const down = ax === bx;
    const s = v.tr(e.label);
    if (down) text(v, s, ax + 7, Math.min(ay + 14, by - 3), { size: 11, weight: 600, color: v.th.muted });
    else text(v, s, ax + (bx > ax ? 1 : -1), ay - 4, { size: 11, weight: 600, color: v.th.muted, align: bx > ax ? 'left' : 'right' });
  }
}
