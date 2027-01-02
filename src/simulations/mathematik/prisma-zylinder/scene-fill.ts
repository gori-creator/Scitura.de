/** Füllen: Wasser in Regentonne, Aquarium oder V-Rinne, daneben die Füllhöhe über den Litern. */
import type { Rect } from '../../../sim-core';
import type { Card } from '../../../sim-core/math';
import { fillHeight, TANKS, tankVolume, type Pt, type TankId } from './model';
import { cylinder, dim, fit, glue, label, line, obliquePrism, path, tone, type View } from './ui';

export interface FillState {
  tank: TankId;
  /** Füllanteil 0 … 1 */
  f: number;
}

export const TANK_NAMES: Record<TankId, { de: string; en: string }> = {
  tonne: { de: 'Regentonne (Zylinder)', en: 'Rain barrel (cylinder)' },
  aquarium: { de: 'Aquarium (Quader)', en: 'Aquarium (cuboid)' },
  rinne: { de: 'Futterrinne (liegendes Prisma)', en: 'Feeding trough (lying prism)' },
};

export function drawFill(v: View, rect: Rect, s: FillState): void {
  const wide = rect.w > rect.h * 1.3;
  const a: Rect = wide ? { x: rect.x, y: rect.y, w: rect.w * 0.52, h: rect.h } : { x: rect.x, y: rect.y, w: rect.w, h: rect.h * 0.55 };
  const b: Rect = wide ? { x: rect.x + a.w, y: rect.y, w: rect.w - a.w, h: rect.h } : { x: rect.x, y: rect.y + a.h, w: rect.w, h: rect.h - a.h };
  label(v, TANK_NAMES[s.tank][v.lang], a.x + a.w / 2, a.y + 16, { size: 14, weight: 700, maxW: a.w - 8 });
  drawTank(v, { x: a.x, y: a.y + 30, w: a.w, h: a.h - 34 }, s);
  drawCurve(v, b, s);
}

function drawTank(v: View, r: Rect, s: FillState): void {
  const g = v.g;
  const water = v.th.series[0]!;
  const t = TANKS[s.tank];
  const h = fillHeight(s.tank, s.f);
  const size = 13;
  const level = v.veiled ? 'x = ?' : `x ${v.fmt.rel(h, 1)} ${v.fmt.num(h, 1)} cm`;
  if (s.tank === 'tonne') {
    const f = fit({ x: r.x + 90, y: r.y + 14, w: r.w - 180, h: r.h - 46 }, 2 * t.r, t.h + 14);
    const k = f.k;
    const rx = t.r * k;
    const ry = rx * 0.25;
    const cx = f.x + rx;
    const bottom = f.y + (t.h + 14) * k - ry;
    const top = bottom - t.h * k;
    cylinder(v, cx, top, bottom, rx, ry, { color: v.th.series[2]!, water: h / t.h });
    line(v, [cx, top], [cx + rx, top], v.th.text, 1.6);
    label(v, `r = ${t.r} cm`, cx, top - ry - 9, { size });
    dim(v, [cx - rx, top], [cx - rx, bottom], `h = ${t.h} cm`, [-10, 0], { size, maxW: 80 });
    if (h > 0) dim(v, [cx + rx, bottom - h * k], [cx + rx, bottom], level, [10, 0], { size, color: water, maxW: 86 });
    return;
  }
  const trough = s.tank === 'rinne';
  // Aquarium: Vorderseite Länge × Höhe, Tiefe = Breite; Rinne: Vorderseite ist das Dreieck
  const fw = trough ? t.b : t.l;
  const deep = trough ? t.l * 0.5 : t.b * 0.75;
  const dx = deep * 0.75;
  const dy = deep * 0.45;
  const f = fit({ x: r.x + 84, y: r.y + 12, w: r.w - 180, h: r.h - 52 }, fw + dx, t.h + dy);
  const k = f.k;
  const bx = f.x;
  const by = f.y + (t.h + dy) * k;
  const depth: Pt = [dx * k, -dy * k];
  const P = (x: number, y: number): Pt => [bx + x * k, by - y * k];
  const front: Pt[] = trough ? [P(fw / 2, 0), P(fw, t.h), P(0, t.h)] : [P(0, 0), P(fw, 0), P(fw, t.h), P(0, t.h)];
  g.save();
  g.globalAlpha = 0.3;
  obliquePrism(v, front, depth, v.th.series[5]!);
  g.restore();
  if (h > 0) {
    const half = (fw / 2) * (h / t.h);
    const wet: Pt[] = trough ? [P(fw / 2, 0), P(fw / 2 + half, h), P(fw / 2 - half, h)] : [P(0, 0), P(fw, 0), P(fw, h), P(0, h)];
    g.save();
    g.globalAlpha = 0.6;
    obliquePrism(v, wet, depth, water, tone(water, 0.2));
    // Wasseroberfläche
    const [l, rr] = trough ? [wet[2]!, wet[1]!] : [wet[3]!, wet[2]!];
    path(g, [l, rr, [rr[0] + depth[0], rr[1] + depth[1]], [l[0] + depth[0], l[1] + depth[1]]]);
    g.fillStyle = tone(water, 0.45);
    g.fill();
    g.restore();
  }
  // Glaskanten obenauf
  g.save();
  g.strokeStyle = v.th.muted;
  g.lineWidth = 1.6;
  path(g, front);
  g.stroke();
  front.forEach((p) => line(v, p, [p[0] + depth[0], p[1] + depth[1]], v.th.muted, 1, [4, 4]));
  g.restore();
  const low = trough ? front[0]! : front[1]!;
  dim(v, low, [low[0] + depth[0], low[1] + depth[1]], trough ? `l = ${t.l} cm` : `b = ${t.b} cm`, [10, 14], { size });
  if (trough) dim(v, P(0, 0), P(fw, 0), `b = ${t.b} cm`, [0, 12], { size });
  else dim(v, P(0, 0), P(fw, 0), `l = ${t.l} cm`, [0, 12], { size });
  dim(v, P(0, t.h), P(0, 0), trough ? `t = ${t.h} cm` : `h = ${t.h} cm`, [-10, 0], { size, maxW: 74 });
  if (h > 0) {
    const x = fw * k + bx + depth[0];
    const y0 = by + depth[1];
    dim(v, [x, y0 - h * k], [x, y0], level, [10, 0], { size, color: water, maxW: Math.max(40, r.x + r.w - x - 14) });
  }
}

function drawCurve(v: View, b: Rect, s: FillState): void {
  const g = v.g;
  const max = tankVolume(s.tank) / 1000;
  const H = TANKS[s.tank].h;
  const plot: Rect = { x: b.x + 42, y: b.y + 36, w: Math.max(0, b.w - 60), h: Math.max(0, b.h - 76) };
  label(v, v.say('Füllhöhe x in cm', 'Water height x in cm'), b.x + b.w / 2, b.y + 16, { size: 13.5, weight: 700, maxW: b.w - 6 });
  const X = (l: number) => plot.x + (l / max) * plot.w;
  const Y = (x: number) => plot.y + plot.h - (x / H) * plot.h;
  for (let x = 0; x <= H; x += H > 60 ? 30 : 10) {
    line(v, [plot.x, Y(x)], [plot.x + plot.w, Y(x)], v.th.gridMinor, 1);
    label(v, v.fmt.num(x, 0), plot.x - 7, Y(x), { size: 12, weight: 500, align: 'right', color: v.th.muted });
  }
  const step = [20, 25, 50, 100].find((st) => max / st <= 5) ?? 100;
  for (let l = 0; l <= max; l += step) {
    line(v, [X(l), plot.y + plot.h], [X(l), plot.y + plot.h + 4], v.th.axis, 1.2);
    label(v, v.fmt.num(l, 0), X(l), plot.y + plot.h + 14, { size: 12, weight: 500, color: v.th.muted });
  }
  line(v, [plot.x, plot.y + plot.h], [plot.x + plot.w, plot.y + plot.h], v.th.axis, 1.5);
  line(v, [plot.x, plot.y], [plot.x, plot.y + plot.h], v.th.axis, 1.5);
  label(v, v.say('Wasser in Litern', 'water in litres'), plot.x + plot.w / 2, plot.y + plot.h + 31, { size: 12.5, color: v.th.muted, maxW: plot.w });
  if (v.veiled) {
    label(v, '?', plot.x + plot.w / 2, plot.y + plot.h / 2, { size: 40, color: v.th.series[0]! });
    return;
  }
  const curve = (to: number, color: string, width: number, dash: number[] = []) => {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash(dash);
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const share = (i / 60) * to;
      const p: Pt = [X(share * max), Y(fillHeight(s.tank, share))];
      if (i) g.lineTo(p[0], p[1]);
      else g.moveTo(p[0], p[1]);
    }
    g.stroke();
    g.restore();
  };
  curve(1, v.th.muted, 1.4, [4, 4]);
  if (s.f > 0) curve(s.f, v.th.series[0]!, 3.2);
  g.fillStyle = v.th.series[1]!;
  g.beginPath();
  g.arc(X(s.f * max), Y(fillHeight(s.tank, s.f)), 6, 0, Math.PI * 2);
  g.fill();
}

export function fillCards(v: View, s: FillState, wide: boolean): Card[] {
  const num = (x: number, d = 2) => v.fmt.num(x, d);
  const t = TANKS[s.tank];
  const full = tankVolume(s.tank);
  const q = (head: string, value: number, unit: string, d = 1) => (v.veiled ? `${head} = ?` : glue(`${head} ${v.fmt.rel(value, d)} ${num(value, d)} ${unit}`));
  const formula = s.tank === 'tonne' ? `V = π · ${t.r}² · ${t.h}` : s.tank === 'aquarium' ? `V = ${t.l} · ${t.b} · ${t.h}` : `V = ½ · ${t.b} · ${t.h} · ${t.l}`;
  const fullRows = [{ text: glue(formula) }, { text: q('V', full, 'cm³', 0) }, { text: q('V', full / 1000, 'l'), big: true }];
  const now = [{ text: q(v.say('Wasser', 'Water'), (s.f * full) / 1000, 'l'), dot: v.th.series[0]! }, { text: q(v.say('Höhe x', 'Height x'), fillHeight(s.tank, s.f), 'cm'), big: true }];
  const note = s.tank === 'rinne' ? v.say('Unten ist die Rinne schmal: Anfangs steigt das Wasser schnell, später langsamer.', 'The trough is narrow at the bottom: at first the water rises quickly, later more slowly.') : v.say('Die Wasserfläche bleibt gleich groß: Die Höhe wächst gleichmäßig.', 'The water surface stays the same size: the height grows steadily.');
  if (!wide) return [{ title: `${v.say('Voll', 'Full')}: ${v.veiled ? '?' : glue(`${v.fmt.rel(full / 1000, 1).replace('=', '')} ${num(full / 1000, 1)} l`.trim())}`, color: v.th.series[0]!, rows: [...now, { text: '1 dm³ = 1 l', muted: true }] }];
  return [
    { title: v.say('Fassungsvermögen', 'Capacity'), color: v.th.series[5]!, rows: [...fullRows, { text: glue('1 dm³ = 1000 cm³ = 1 l'), muted: true }] },
    { title: v.say('Gerade drin', 'In it now'), color: v.th.series[0]!, rows: now },
    { title: v.say('Beobachten', 'Watch'), color: v.th.series[1]!, optional: true, rows: [{ text: note, muted: true }] },
  ];
}
