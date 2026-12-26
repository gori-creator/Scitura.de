/** Ansicht 6: Messreihe zur Grundgleichung mit zwei Lichtschranken. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, ground, layout, tag, text, type Message, type View } from './common';
import { cart, cutout } from './scene-grund';
import { foot } from './tiles';

/** Abstand der Lichtschranken (m). */
export const GATE = 1;

export interface Point {
  x: number;
  a: number;
  t: number;
}

export interface MessSettings {
  mr: string;
  mf: number;
  mw: number;
}

const GATE_CROP: Rect = { x: 8, y: 20, w: 239, h: 471 };

export function messMessage(v: View, p: MessSettings, points: readonly Point[], reset: boolean): Message {
  if (reset) return { tone: 'no', text: v.tr('mReset') };
  const hint = p.mr === 'F' ? v.tr('mHintF', { m: v.fmt.num(p.mw, 1) }) : v.tr('mHintm', { F: v.fmt.num(p.mf, 1) });
  return { tone: points.length >= 3 ? 'ok' : 'info', text: `${points.length ? '' : `${v.tr('mEmpty')} `}${hint}` };
}

export function drawMess(v: View, r: Rect, p: MessSettings, points: readonly Point[], reset: boolean): Rect {
  const L = layout(v, r, 0, { a: 0.2, t: 0.22, wide: 0.45 });
  v.g.save();
  roundRect(v.g, L.a.x, L.a.y, L.a.w, L.a.h, 9);
  v.g.clip();
  drawBench(v, L.a, p, points.length > 0);
  v.g.restore();
  table(v, L.t, p, points);
  foot(v, L.foot, messMessage(v, p, points, reset), ['gate', 'kraftmesser', 'piece', 'cart']);
  return L.b;
}

function table(v: View, r: Rect, p: MessSettings, points: readonly Point[]): void {
  const th = v.th;
  const rows = Math.max(2, Math.floor((r.h - 40) / 17));
  const list = points.slice(-rows);
  box(v, r);
  const head = p.mr === 'F' ? ['F in N', 't in s', 'a in m/s²'] : ['m in kg', 't in s', 'a in m/s²'];
  const cols = [0.18, 0.5, 0.82].map((f) => r.x + r.w * f);
  head.forEach((h, i) => text(v, h, cols[i]!, r.y + 18, { size: 12, color: th.muted, weight: 700, align: 'center' }));
  list.forEach((q, i) => {
    const xv = p.mr === 'F' ? q.x : 1 / q.x;
    const y = r.y + 38 + i * 17;
    [v.fmt.fixed(xv, p.mr === 'F' ? 1 : 2), v.fmt.fixed(q.t, 3), v.fmt.fixed(q.a, 2)].forEach((s, k) => text(v, s, cols[k]!, y, { size: 12, align: 'center' }));
  });
  if (!points.length) text(v, v.tr('mNone'), r.x + r.w / 2, r.y + r.h / 2 + 10, { size: 12, color: th.muted, align: 'center' });
}

function drawBench(v: View, r: Rect, p: MessSettings, done: boolean): void {
  const g = v.g;
  const th = v.th;
  const gy = r.y + r.h * 0.78;
  ground(v, r, gy);
  const len = r.w - 24;
  const x0 = r.x + 8;
  const gk = Math.min(62, r.h * 0.34) / (491 - GATE_CROP.y);
  const gateLeft = (182 - GATE_CROP.x) * gk;
  const cw = Math.max(56, Math.min(120, len * 0.3 - gateLeft));
  const g1 = x0 + cw + gateLeft + 10;
  const g2 = x0 + len * 0.82;
  [g1, g2].forEach((gx, i) => {
    const gate = cutout(v, 'gate', GATE_CROP, GATE_CROP.w * gk, GATE_CROP.h * gk);
    if (gate) g.drawImage(gate, gx - gateLeft, gy - GATE_CROP.h * gk, GATE_CROP.w * gk, GATE_CROP.h * gk);
    else {
      g.fillStyle = withAlpha(th.text, 0.5);
      g.fillRect(gx - 3, gy - 58, 6, 58);
    }
    g.strokeStyle = th.series[1]!;
    g.lineWidth = 2;
    g.setLineDash([3, 3]);
    g.beginPath();
    g.moveTo(gx, gy - (491 - 98) * gk);
    g.lineTo(gx, gy - (491 - 217) * gk);
    g.stroke();
    g.setLineDash([]);
    text(v, `${v.tr('gate')} ${i + 1}`, gx, gy + 24, { size: 12, weight: 600, color: th.series[1]!, align: 'center' });
  });
  const cx = done ? Math.min(g2 + 4, r.x + r.w - cw - 4) : x0;
  const c = cart(v, cx, gy, cw);
  tag(v, r, `${v.fmt.num(p.mw, 1)}\u00A0kg`, cx + cw / 2, c.top - 14, th.text);
  const al = 20 + 46 * (p.mf / 2);
  arrow(v, cx + cw / 2 - al / 2, c.top - 38, al, 0, th.series[3]!);
  tag(v, r, `F = ${v.fmt.num(p.mf, 1)}\u00A0N`, cx + cw / 2, c.top - 56, th.series[3]!);
  text(v, `s = ${v.fmt.num(GATE, 0)}\u00A0m`, (g1 + g2) / 2, gy + 24, { size: 12, weight: 600, color: th.muted, align: 'center' });
}
