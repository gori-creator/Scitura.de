/** „Kanten vervielfachen“: Der große Quader besteht aus lauter Kopien des kleinen. */
import type { Rect } from '../../../sim-core';
import type { Card, Row } from '../../../sim-core/math';
import { grown } from './model';
import { dimMargins, dims, DX, DY, panel, solid, type Proj, type View } from './ui';

export interface FactorState {
  a: number;
  b: number;
  c: number;
  fa: number;
  fb: number;
  fc: number;
  unit: string;
  /** sichtbare Kopien (für die Animation) */
  shown: number;
}

export function drawFactor(v: View, r: Rect, s: FactorState): void {
  if (r.w < 80 || r.h < 80) return;
  const { a, b, c, fa, fb, fc, unit: u } = s;
  const small = { x: `${a} ${u}`, d: `${b} ${u}`, z: `${c} ${u}` };
  const large = { x: `${a * fa} ${u}`, d: `${b * fb} ${u}`, z: `${c * fc} ${u}` };
  const m0 = dimMargins(v, small);
  const m1 = dimMargins(v, large);
  const w0 = a + DX * b;
  const w1 = a * fa + DX * b * fb;
  const h0 = c + DY * b;
  const h1 = c * fc + DY * b * fb;
  const HEAD = 30;
  const gap = 10;
  // nebeneinander oder untereinander: was den größeren Maßstab erlaubt (beide im selben Maßstab)
  const side = Math.min((r.w - m0.l - m0.r - m1.l - m1.r - gap - 24) / (w0 + w1), (r.h - HEAD - m1.b - 10) / h1);
  const stack = Math.min((r.w - m1.l - m1.r - 16) / w1, (r.h - 2 * HEAD - m0.b - m1.b - gap - 8) / (h0 + h1));
  const wide = side >= stack;
  const k = Math.max(0, Math.min(wide ? side : stack, 40));
  let p0: Proj;
  let p1: Proj;
  let box0: Rect;
  let box1: Rect;
  if (wide) {
    const need0 = w0 * k + m0.l + m0.r + 12;
    const need1 = w1 * k + m1.l + m1.r + 12;
    const free = r.w - need0 - need1 - gap;
    box0 = { x: r.x, y: r.y, w: need0 + free * 0.45, h: r.h };
    box1 = { x: box0.x + box0.w + gap, y: r.y, w: r.w - box0.w - gap, h: r.h };
    const floor = r.y + HEAD + (r.h - HEAD - m1.b + h1 * k) / 2;
    p0 = { s: k, ox: box0.x + m0.l + (box0.w - m0.l - m0.r - w0 * k) / 2, oy: floor };
    p1 = { s: k, ox: box1.x + m1.l + (box1.w - m1.l - m1.r - w1 * k) / 2, oy: floor };
  } else {
    const need0 = h0 * k + HEAD + m0.b + 6;
    const need1 = h1 * k + HEAD + m1.b + 6;
    const free = r.h - need0 - need1 - gap;
    box0 = { x: r.x, y: r.y, w: r.w, h: need0 + free * 0.5 };
    box1 = { x: r.x, y: box0.y + box0.h + gap, w: r.w, h: r.h - box0.h - gap };
    p0 = { s: k, ox: box0.x + (box0.w - w0 * k + m0.l - m0.r) / 2, oy: box0.y + HEAD + (box0.h - HEAD - m0.b + h0 * k) / 2 };
    p1 = { s: k, ox: box1.x + (box1.w - w1 * k + m1.l - m1.r) / 2, oy: box1.y + HEAD + (box1.h - HEAD - m1.b + h1 * k) / 2 };
  }
  panel(v, box0, v.say('vorher', 'before'));
  const all = fa * fb * fc;
  panel(v, box1, all > 1 && !v.veiled ? v.say(`nachher: ${all}-mal der kleine`, `after: ${all} of the small one`) : v.say('nachher', 'after'));
  const blue = v.th.series[0]!;
  solid(v, p0, blue, 0, 0, 0, a, b, c, { grid: true });
  dims(v, p0, a, b, c, small);
  // Kopien: von hinten nach vorn, unten nach oben
  if (s.shown < fa * fb * fc) solid(v, p1, v.th.muted, 0, 0, 0, a * fa, b * fb, c * fc, { ghost: true });
  let n = 0;
  const cells: [number, number, number][] = [];
  for (let z = 0; z < fc; z++) for (let d = 0; d < fb; d++) for (let x = 0; x < fa; x++) cells.push([x, d, z]);
  const visible = cells.filter(() => n++ < s.shown);
  visible.sort((p, q) => q[1] - p[1] || p[2] - q[2] || p[0] - q[0]);
  for (const [x, d, z] of visible) solid(v, p1, (x + d + z) % 2 ? v.th.series[5]! : blue, x * a, d * b, z * c, a, b, c, { grid: p1.s >= 6 });
  dims(v, p1, a * fa, b * fb, c * fc, large);
}

export function factorCards(v: View, s: FactorState, wide: boolean): Card[] {
  const th = v.th;
  const { a, b, c, fa, fb, fc, unit: u } = s;
  const g = grown(a, b, c, fa, fb, fc);
  const q = (x: number, d = 2) => (v.veiled ? '?' : v.fmt.num(x, d));
  const times = `${fa} · ${fb} · ${fc}`;
  const vol: Row[] = [
    { text: `${v.say('vorher', 'before')}: ${q(g.v0)} ${u}³` },
    { text: `${v.say('nachher', 'after')}: ${q(g.v1)} ${u}³` },
    { text: v.veiled ? v.say('Wie oft passt der kleine hinein?', 'How often does the small one fit?') : `× ${g.fv} = ${times}`, big: true },
  ];
  const approx = v.veiled ? '' : `${v.fmt.rel(g.fo, 2)} `;
  const sur: Row[] = [
    { text: `${v.say('vorher', 'before')}: ${q(g.o0)} ${u}²` },
    { text: `${v.say('nachher', 'after')}: ${q(g.o1)} ${u}²` },
    { text: v.veiled ? '× ?' : `${approx.startsWith('≈') ? '≈ ' : ''}× ${q(g.fo)}`, bold: true },
  ];
  if (wide) {
    return [
      { title: v.say('Volumen', 'Volume'), color: th.series[0]!, rows: vol },
      { title: v.say('Oberfläche', 'Surface area'), color: th.series[3]!, rows: sur },
    ];
  }
  return [
    {
      title: v.say('Volumen und Oberfläche', 'Volume and surface area'),
      color: th.series[0]!,
      rows: [
        { text: v.veiled ? 'V: ?' : `V: ${q(g.v0)} → ${q(g.v1)} ${u}³ (× ${g.fv})`, bold: true },
        { text: v.veiled ? `${v.say('O', 'S')}: ?` : `${v.say('O', 'S')}: ${q(g.o0)} → ${q(g.o1)} ${u}² (${approx.startsWith('≈') ? '≈ ' : ''}× ${q(g.fo)})` },
      ],
    },
  ];
}
