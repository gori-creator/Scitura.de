/** Ansicht „Hydraulische Presse“: Kolben mit Pumphüben, Vergleich von Kraft, Weg und Arbeit. */
import { withAlpha, type Rect } from '../../../sim-core';
import { circleArea, hydraulic, pumpWork } from './model';
import { arrow, banner, box, layout, nf, pressureText, say, segment, tag, text, values, wrap, type View } from './common';
import { photos, picture } from './tiles';

/** Hub des kleinen Kolbens (m). */
export const STROKE = 0.1;
export const MAX_STROKES = 30;

export interface PressState {
  F1: number;
  d1: number;
  d2: number;
  strokes: number;
  phase: number;
}

function scene(v: View, r: Rect, s: PressState): void {
  const g = v.g;
  const th = v.th;
  const h = hydraulic(s.F1, circleArea(s.d1), circleArea(s.d2), 1);
  const base = r.y + r.h - 24;
  const maxW = r.w * 0.44;
  const w2 = Math.max(40, (maxW * s.d2) / 40);
  const w1 = Math.max(10, (maxW * s.d1) / 40);
  const x1 = r.x + r.w * 0.18;
  const x2 = r.x + r.w * 0.66;
  const lvl0 = base - r.h * 0.32;
  const pipe = Math.min(22, r.h * 0.09);
  const down = Math.sin(Math.PI * s.phase) * Math.min(40, r.h * 0.14);
  const lift = pumpWork(s.F1, s.d1, s.d2, STROKE, s.strokes + s.phase).way2 * 100;
  const top = pumpWork(s.F1, s.d1, s.d2, STROKE, MAX_STROKES).way2 * 100;
  const up = Math.min(r.h * 0.22, lift * Math.min(6, (r.h * 0.22) / Math.max(1, top)));
  const l1 = lvl0 + down;
  const l2 = lvl0 - up;
  g.save();
  g.fillStyle = withAlpha(th.series[0]!, 0.35);
  g.fillRect(x1 - w1 / 2, l1, w1, base - l1);
  g.fillRect(x2 - w2 / 2, l2, w2, base - l2);
  g.fillRect(x1 + w1 / 2, base - pipe, x2 - w2 / 2 - (x1 + w1 / 2), pipe);
  g.strokeStyle = th.text;
  g.lineWidth = 3;
  const wall = lvl0 - r.h * 0.12;
  g.beginPath();
  g.moveTo(x1 - w1 / 2, wall);
  g.lineTo(x1 - w1 / 2, base);
  g.lineTo(x2 + w2 / 2, base);
  g.lineTo(x2 + w2 / 2, wall);
  g.moveTo(x1 + w1 / 2, wall);
  g.lineTo(x1 + w1 / 2, base - pipe);
  g.lineTo(x2 - w2 / 2, base - pipe);
  g.lineTo(x2 - w2 / 2, wall);
  g.stroke();
  g.fillStyle = th.muted;
  g.fillRect(x1 - w1 / 2, l1 - 7, w1, 7);
  g.fillRect(x2 - w2 / 2, l2 - 7, w2, 7);
  g.restore();
  const cw = Math.min(Math.max(w2 * 1.5, r.w * 0.2), r.w * 0.34);
  const ch = Math.min(cw * 0.43, l2 - 7 - (r.y + 4));
  picture(v, { x: x2 - cw / 2, y: l2 - 7 - ch, w: cw, h: ch }, 'car');
  const a1 = l1 - 10;
  arrow(v, x1, a1 - Math.min(54, r.h * 0.22), x1, a1, th.series[1]!, 4);
  tag(v, `F₁ = ${nf(v, s.F1)}\u00a0N`, x1, a1 - Math.min(54, r.h * 0.22) - 14, r.x + 4, x2 - cw / 2 - 4, th.series[1]!);
  const ax = Math.min(r.x + r.w - 14, x2 + cw / 2 + 14);
  const a2 = l2 - 8;
  const len = Math.min(r.h * 0.28, 18 + 14 * Math.log2(1 + h.F2 / s.F1));
  arrow(v, ax, a2, ax, a2 - len, th.series[2]!, 5);
  tag(v, `F₂ = ${v.hidden ? '?' : nf(v, h.F2)}\u00a0N`, ax - 30, Math.min(a2 - len, l2 - 7 - ch) - 14, x1 + 70, r.x + r.w - 2, th.series[2]!);
  text(v, say(v, `Hübe: ${s.strokes}`, `strokes: ${s.strokes}`), r.x + r.w / 2, r.y + r.h - 6, { size: 12, color: th.muted, align: 'center' });
}

/** Drei Balkenpaare: Kraft, Weg, Arbeit – links kleiner, rechts großer Kolben. */
function chart(v: View, r: Rect, s: PressState): void {
  const th = v.th;
  box(v, r);
  const n = Math.max(1, s.strokes);
  const w = pumpWork(s.F1, s.d1, s.d2, STROKE, n);
  const groups = [
    { name: say(v, 'Kraft', 'force'), a: s.F1, b: w.F2, fa: `${nf(v, s.F1)}\u00a0N`, fb: `${nf(v, w.F2)}\u00a0N` },
    { name: say(v, 'Weg', 'distance'), a: w.way1, b: w.way2, fa: `${nf(v, w.way1 * 100)}\u00a0cm`, fb: `${nf(v, w.way2 * 100, 2)}\u00a0cm` },
    { name: say(v, 'Arbeit', 'work'), a: w.W1, b: w.W2, fa: `${nf(v, w.W1, 1)}\u00a0J`, fb: `${nf(v, w.W2, 1)}\u00a0J` },
  ];
  const headLines = wrap(v, say(v, `Nach ${n}\u00a0${n === 1 ? 'Hub' : 'Hüben'}: links klein, rechts groß`, `After ${n}\u00a0${n === 1 ? 'stroke' : 'strokes'}: left small, right large`), r.w - 16, 12.5, 700);
  headLines.forEach((ln, i) => text(v, ln, r.x + r.w / 2, r.y + 17 + i * 16, { size: 12.5, weight: 700, color: th.muted, align: 'center' }));
  const top = r.y + 10 + headLines.length * 16;
  const gw = (r.w - 16) / 3;
  const base = r.y + r.h - 22;
  const maxH = Math.max(14, base - top - 36);
  groups.forEach((gr, i) => {
    const x = r.x + 8 + gw * i;
    const m = Math.max(gr.a, gr.b);
    const bw = Math.min(30, gw * 0.3);
    [
      { val: gr.a, label: gr.fa, col: th.series[1]!, dx: gw * 0.27 },
      { val: gr.b, label: v.hidden ? '?' : gr.fb, col: th.series[2]!, dx: gw * 0.73 },
    ].forEach((bar, k) => {
      const h = v.hidden && k === 1 ? maxH * 0.5 : Math.max(2, (bar.val / m) * maxH);
      v.g.fillStyle = withAlpha(bar.col, v.hidden && k === 1 ? 0.25 : 0.85);
      v.g.fillRect(x + bar.dx - bw / 2, base - h, bw, h);
      text(v, bar.label, x + bar.dx + (k ? 4 : -4), base - h - 5 - (k ? 13 : 0), { size: 12, weight: 700, align: 'center' });
    });
    segment(v, x + 6, base, x + gw - 6, base, th.muted, 1);
    text(v, gr.name, x + gw / 2, base + 16, { size: 12.5, weight: 700, align: 'center' });
  });
}

export function drawPress(v: View, rect: Rect, s: PressState): void {
  const l = layout(v, rect, 0, { a: 0.29, b: 0.29, t: 0.17 });
  scene(v, l.a, s);
  chart(v, l.b, s);
  const th = v.th;
  const h = hydraulic(s.F1, circleArea(s.d1), circleArea(s.d2), 1);
  const w = pumpWork(s.F1, s.d1, s.d2, STROKE, s.strokes);
  values(v, l.t, [
    { label: say(v, 'Druck in der Flüssigkeit', 'pressure in the liquid'), value: pressureText(v, h.p), strong: true },
    { label: say(v, 'Flächen A₂ : A₁', 'areas A₂ : A₁'), value: v.hidden ? '?' : `${nf(v, (s.d2 / s.d1) ** 2, 1)} : 1` },
    { label: say(v, 'Kraft F₂ = p · A₂', 'force F₂ = p · A₂'), value: `${v.hidden ? '?' : nf(v, h.F2)}\u00a0N`, color: th.series[2] },
    { label: say(v, 'Auto gehoben', 'car raised'), value: `${v.hidden ? '?' : nf(v, w.way2 * 100, 2)}\u00a0cm` },
  ]);
  const msg = banner(v, l.foot.x, l.foot.y, l.foot.w, {
    tone: 'info',
    text: say(
      v,
      'Hydraulik spart Kraft, aber keine Arbeit: Was man an Kraft gewinnt, verliert man an Weg (ohne Reibung gerechnet).',
      'Hydraulics saves force but no work: what you gain in force you lose in distance (friction neglected).',
    ),
  });
  photos(v, { x: l.foot.x, y: l.foot.y + msg + 5, w: l.foot.w, h: l.foot.h - msg - 5 }, ['jack', 'digger', 'syringes']);
}
