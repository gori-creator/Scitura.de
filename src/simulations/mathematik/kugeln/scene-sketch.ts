/** Skizzen der Übungsaufgaben im Querschnitt; Gesuchtes als „?“. */
import { type Rect } from '../../../sim-core';
import { latitudeSide, satellite, space, type Pics } from './scene-earth';
import { ballDisc } from './scene-form';
import type { Sketch } from './tasks';
import { dot, line, tag, type View } from '../../../sim-core/math-view';

export function drawSketch(v: View, box: Rect, s: Sketch, pics: Pics): void {
  if (box.w < 60 || box.h < 40) return;
  const { th } = v;
  const ask = th.series[1]!;
  const ink = (t: string) => (t.includes('?') ? ask : undefined);
  const loc = (t: string) => (v.lang === 'en' ? t.replace(/ \| /g, ', ') : t);
  if (s.kind === 'pair') {
    // Zwei getrennte Kugeln: Die Lage zueinander ist gerade die Frage
    const k = Math.min(box.h * 0.42, box.w * 0.24);
    const cy = box.y + box.h / 2;
    for (const [i, q, t] of [[0, k, s.r1], [1, k * 0.78, s.r2]] as const) {
      const cx = box.x + box.w * (i ? 0.79 : 0.27);
      const color = i ? th.series[2]! : th.series[0]!;
      ballDisc(v, cx, cy, q, color);
      line(v, cx, cy, cx + q * 0.8, cy - q * 0.6, color, 2.4);
      satellite(v, pics.sat, cx, cy, q * 0.7);
      tag(v, t, cx, cy + q * 0.5, box, { size: 14, color });
    }
    tag(v, `${s.a} ?`, box.x + box.w * 0.55, cy, box, { size: 17, color: ask });
    return;
  }
  const r = Math.min(box.h * 0.4, box.w * (s.kind === 'earth' ? 0.4 : 0.3));
  const x = box.x + box.w / 2 - (s.kind === 'ball' && s.point && s.point.at > 1 ? r * 0.3 : 0);
  const y = box.y + box.h / 2;
  if (s.kind === 'earth') {
    const h = Math.min(box.h, r * 2 + 40);
    const b = { ...box, y: y - h / 2, h };
    space(v, b);
    latitudeSide(v, b, x, y, r, s.phi, pics.earth, { d: 'd', rho: 'ρ = ?', R: 'R' });
    return;
  }
  ballDisc(v, x, y, r, th.series[0]!);
  const c = th.series[2]!;
  if (s.plane) {
    const py = y - r * s.plane.at;
    const q = r * Math.sqrt(Math.max(0, 1 - s.plane.at ** 2));
    line(v, Math.max(box.x + 6, x - r * 1.45), py, Math.min(box.x + box.w - 6, x + r * 1.45), py, c, 2.5);
    tag(v, s.plane.name, x - r * 1.35, py - 13, box, { size: 15, color: c });
    line(v, x, y, x, py, th.text, 2.2, [5, 4]);
    if (s.plane.d) tag(v, s.plane.d, x - 8, (y + py) / 2 + 2, box, { align: 'right', size: 14, color: ink(s.plane.d) });
    if (s.plane.rho) {
      line(v, x, py, x + q, py, ask, 4);
      tag(v, s.plane.rho, x + q / 2, py - 14, box, { size: 14, color: ink(s.plane.rho) });
      line(v, x, y, x + q, py, th.series[0]!, 2.4);
    }
    if (s.r) tag(v, s.r, x + q * 0.55 + 8, (y + py) / 2 + 8, box, { align: 'left', size: 14 });
  } else if (s.r) {
    // Radius dorthin, wo sonst nichts gezeichnet wird
    const [kx, ky] = s.tangent !== undefined ? [-0.8, -0.6] : s.point ? [0.8, 0.6] : [0.8, -0.6];
    line(v, x, y, x + r * kx, y + r * ky, th.series[0]!, 2.5);
    tag(v, s.r, x + r * kx * 0.5 + 8 * Math.sign(kx), y + r * ky * 0.5 + (ky > 0 ? -10 : 12), box, { align: kx > 0 ? 'left' : 'right', size: 14, color: ink(s.r) });
  }
  if (s.line) {
    line(v, x, y + r * 1.22, x, y - r * 1.22, c, 2.5);
    for (const [i, t] of (s.line.hits ?? []).entries()) {
      const hy = y + (i ? -r : r);
      dot(v, x, hy, 6, ask);
      if (t) tag(v, t, x + 12, hy - 8, box, { align: 'left', size: 14, color: ink(t) });
    }
  }
  if (s.tangent !== undefined) {
    const [ux, uy] = [0.8, -0.6];
    const [bx, by] = [x + r * ux, y + r * uy];
    line(v, bx - r * 0.75 * 0.6, by - r * 0.75 * 0.8, bx + r * 0.75 * 0.6, by + r * 0.75 * 0.8, c, 3);
    line(v, x, y, bx, by, th.text, 2.2);
    const a = 10;
    line(v, bx - ux * a, by - uy * a, bx - ux * a + 0.6 * a, by - uy * a + 0.8 * a, th.text, 1.5);
    line(v, bx + 0.6 * a, by + 0.8 * a, bx - ux * a + 0.6 * a, by - uy * a + 0.8 * a, th.text, 1.5);
    dot(v, bx, by, 6, ask);
    if (s.tangent) tag(v, s.tangent, bx + 11, by - 6, box, { align: 'left', size: 15 });
  }
  if (s.point) {
    const [px, py] = [x + r * s.point.at * 0.8, y - r * s.point.at * 0.6];
    line(v, x, y, px, py, th.text, 2, [5, 4]);
    dot(v, px, py, 6, ask);
    tag(v, s.point.name, px + 10, py - 8, box, { align: 'left', size: 15, color: ink(s.point.name) });
    if (s.point.dist) tag(v, s.point.dist, (x + px) / 2 - 6, (y + py) / 2 - 12, box, { align: 'right', size: 14, color: ink(s.point.dist) });
  }
  dot(v, x, y, 5, th.text);
  if (s.m) tag(v, loc(s.m), x, y + 17, box, { size: 14, color: ink(s.m) });
}
