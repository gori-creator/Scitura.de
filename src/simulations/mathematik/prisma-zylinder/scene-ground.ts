/** Besondere Grundflächen: liegendes Prisma in Schrägsicht und die Grundfläche groß daneben, in Teilflächen zerlegt. */
import type { Rect } from '../../../sim-core';
import type { Card } from '../../../sim-core/math';
import type { Ground, GroundId, Pt } from './model';
import { dim, fit, glue, label, line, obliquePrism, path, tone, type View } from './ui';

export interface GroundState {
  kind: GroundId;
  g: Ground;
  length: number;
}

const bbox = (pts: readonly Pt[]) => ({ x: Math.min(...pts.map((p) => p[0])), w: Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0])), h: Math.max(...pts.map((p) => p[1])) });

export function drawGround(v: View, r: Rect, s: GroundState): void {
  const wide = r.w > r.h * 1.15;
  const a: Rect = wide ? { x: r.x, y: r.y, w: r.w * 0.46, h: r.h } : { x: r.x, y: r.y, w: r.w, h: r.h * 0.48 };
  const b: Rect = wide ? { x: r.x + a.w, y: r.y, w: r.w - a.w, h: r.h } : { x: r.x, y: r.y + a.h, w: r.w, h: r.h - a.h };
  drawSolid(v, a, s);
  drawBase(v, b, s);
}

function drawSolid(v: View, r: Rect, s: GroundState): void {
  const c = v.th.series[0]!;
  const box = bbox(s.g.pts);
  const size = Math.max(box.w, box.h);
  // Länge sichtbar, aber nicht endlos (sehr lange Körper werden gestaucht)
  const len = Math.min(s.length, size * 2.2);
  const dx = len * 0.62;
  const dy = len * 0.36;
  label(v, v.say('Liegendes Prisma', 'Prism lying on its side'), r.x + r.w / 2, r.y + 14, { size: 13.5, weight: 700, maxW: r.w - 8 });
  const f = fit({ x: r.x + 22, y: r.y + 30, w: r.w - 92, h: r.h - 66 }, box.w + dx, box.h + dy);
  const front = s.g.pts.map(([x, y]) => [f.x + (x - box.x) * f.k, f.y + (box.h + dy - y) * f.k] as Pt);
  const depth: Pt = [dx * f.k, -dy * f.k];
  obliquePrism(v, front, depth, c, tone(c, v.th.dark ? 0.05 : 0.4));
  const low = front.reduce((m, p) => (p[1] > m[1] + 0.5 || (Math.abs(p[1] - m[1]) <= 0.5 && p[0] > m[0]) ? p : m), front[0]!);
  dim(v, low, [low[0] + depth[0], low[1] + depth[1]], `l = ${v.fmt.num(s.length, 0)} cm`, [9, 14], { size: 13, maxW: r.w * 0.5 });
  // „G“ in die Mitte der größten Teilfläche
  const main = s.g.parts.reduce((m, p) => (p.area > m.area ? p : m)).pts;
  const mid = main.reduce((m, p) => [m[0] + p[0] / main.length, m[1] + p[1] / main.length] as Pt, [0, 0] as Pt);
  label(v, 'G', f.x + (mid[0] - box.x) * f.k, f.y + (box.h + dy - mid[1]) * f.k, { size: 17, weight: 800 });
}

function drawBase(v: View, r: Rect, s: GroundState): void {
  const g = v.g;
  const { pts, parts, dims } = s.g;
  const box = bbox(pts);
  label(v, v.say('Grundfläche (in cm)', 'Base (in cm)'), r.x + r.w / 2, r.y + 14, { size: 13.5, weight: 700, maxW: r.w - 8 });
  const f = fit({ x: r.x + 80, y: r.y + 60, w: r.w - 122, h: r.h - 102 }, box.w, box.h);
  const at = ([x, y]: Pt): Pt => [f.x + (x - box.x) * f.k, f.y + (box.h - y) * f.k];
  const colors = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!];
  parts.forEach((part, i) => {
    const color = colors[(i + (parts.length === 1 ? 0 : 0)) % 3]!;
    const p = part.pts.map(at);
    path(g, p);
    g.fillStyle = tone(color, v.th.dark ? -0.25 : 0.55);
    g.fill();
    g.save();
    g.setLineDash([5, 4]);
    g.strokeStyle = color;
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
  });
  path(g, pts.map(at));
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.stroke();
  if (parts.length > 1)
    parts.forEach((part, i) => {
      const c = part.pts.reduce((m, p) => [m[0] + p[0] / part.pts.length, m[1] + p[1] / part.pts.length] as Pt, [0, 0] as Pt);
      const [x, y] = at(c);
      label(v, `A${'₁₂₃'[i]}`, x, y, { size: 14, weight: 700 });
    });
  const n = (x: number) => `${v.fmt.num(x, 1)} cm`;
  const size = 13;
  const { a, h, c, d, s: shift } = dims;
  if (s.kind === 'trapez') {
    const x1 = Math.max(0, (a - c) / 2);
    const x0 = Math.max(0, (c - a) / 2);
    dim(v, at([x1, 0]), at([x1 + c, 0]), `c = ${n(c)}`, [0, 14], { size });
    dim(v, at([x0, h]), at([x0 + a, h]), `a = ${n(a)}`, [0, -14], { size });
    dim(v, at([box.x, h]), at([box.x, 0]), `h = ${n(h)}`, [-14, 0], { size, maxW: 56 });
  } else if (s.kind === 'rdreieck') {
    dim(v, at([0, 0]), at([a, 0]), `a = ${n(a)}`, [0, 14], { size });
    dim(v, at([0, h]), at([0, 0]), `b = ${n(h)}`, [-14, 0], { size, maxW: 56 });
    // Ergänzung zum Rechteck
    line(v, at([a, 0]), at([a, h]), v.th.muted, 1.2, [4, 4]);
    line(v, at([0, h]), at([a, h]), v.th.muted, 1.2, [4, 4]);
  } else if (s.kind === 'lform') {
    dim(v, at([0, 0]), at([a, 0]), `a = ${n(a)}`, [0, 14], { size });
    dim(v, at([0, h]), at([0, 0]), `h = ${n(h)}`, [-14, 0], { size, maxW: 56 });
    dim(v, at([0, h]), at([d, h]), `d = ${n(d)}`, [0, -14], { size });
    dim(v, at([a, d]), at([a, 0]), `d`, [12, 0], { size });
  } else {
    dim(v, at([0, 0]), at([a, 0]), `g = ${n(a)}`, [0, 14], { size });
    line(v, at([shift, 0]), at([shift, h]), v.th.text, 1.6, [6, 4]);
    const [hx, hy] = at([shift, h / 2]);
    label(v, `h = ${n(h)}`, hx + 6, hy, { size, align: 'left', maxW: 80 });
    dim(v, at([0, h]), at([shift, h]), `s = ${n(shift)}`, [0, -14], { size });
  }
}

export function groundCards(v: View, s: GroundState, wide: boolean): Card[] {
  const { g, length, kind } = s;
  const { a, h, c, d, s: shift } = g.dims;
  const num = (x: number, dec = 2) => v.fmt.num(x, dec);
  const q = (text: string, value: number, unit: string, dec = 2) => (v.veiled ? `${text} = ?` : glue(`${text} ${v.fmt.rel(value, dec)} ${num(value, dec)} ${unit}`));
  const vol = g.area * length;
  const mantle = g.perimeter * length;
  const names = { trapez: v.say('Trapez', 'Trapezium'), rdreieck: v.say('Rechtwinkliges Dreieck', 'Right-angled triangle'), lform: v.say('L-Profil', 'L-shaped profile'), parallel: v.say('Parallelogramm', 'Parallelogram') };
  const formula =
    kind === 'trapez'
      ? `G = ½ · (${num(a)} + ${num(c)}) · ${num(h)}`
      : kind === 'rdreieck'
        ? `G = ½ · ${num(a)} · ${num(h)}`
        : kind === 'lform'
          ? `G = ${num(a)} · ${num(d)} + ${num(d)} · ${num(h - d)}`
          : `G = g · h = ${num(a)} · ${num(h)}`;
  const note =
    kind === 'parallel'
      ? v.say('Das Dreieck A₁ passt rechts an: ein Rechteck g · h.', 'Triangle A₁ fits on the right: a rectangle g · h.')
      : kind === 'rdreieck'
        ? v.say('Halb so groß wie das Rechteck a · b.', 'Half of the rectangle a · b.')
        : '';
  const rows = [{ text: glue(formula) }, { text: q('G', g.area, 'cm²'), big: true }];
  const volRows = [{ text: q('V = G · l', vol, 'cm³'), dot: v.th.series[0]! }];
  const surfRows = [
    { text: q('u', g.perimeter, 'cm') },
    { text: q('O = 2 · G + u · l', 2 * g.area + mantle, 'cm²'), dot: v.th.series[3]! },
  ];
  if (!wide) return [{ title: names[kind], color: v.th.series[0]!, rows: [...rows, ...volRows, surfRows[1]!] }];
  const cards: Card[] = [
    { title: names[kind], color: v.th.series[0]!, rows: note ? [...rows, { text: note, muted: true } as never] : rows },
    { title: v.say('Volumen und Oberfläche', 'Volume and surface'), color: v.th.series[3]!, rows: [...volRows, ...surfRows] },
  ];
  return cards;
}
