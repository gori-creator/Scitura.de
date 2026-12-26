/** Ansicht 4: Kiste schieben gegen Haft- und Gleitreibung mit Kräfteplan. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, ground, layout, q, tag, text, values, type Message, type Row, type View } from './common';
import { G, pushedBox } from './model';
import type { Run, Settings } from './run';
import { foot } from './tiles';

export function kraftState(v: View, p: Settings, s: Run): string {
  const F = s.t < p.toff ? p.fs : 0;
  const r = pushedBox(F, p.mk, p.muh, p.mug, s.v);
  if (s.v < 1e-6 && r.sticking) return v.tr('kStateRest');
  if (F === 0 && p.mug === 0) return v.tr('kStateFree');
  if (Math.abs(r.a) < 1e-6) return v.tr('kStateEven');
  return v.tr(r.a > 0 ? 'kStateAcc' : 'kStateDec');
}

export function kraftMessage(v: View, p: Settings, s: Run): Message {
  const max = p.muh * p.mk * G;
  if (p.fs <= max) return { tone: 'no', text: v.tr('kHold', { max: v.veiled ? '?' : v.fmt.num(max, 0) }) };
  if (s.t >= p.toff && p.mug === 0) return { tone: 'ok', text: v.tr('kStateFree') };
  if (s.t >= p.toff) return { tone: 'info', text: v.tr('kAfter') };
  return { tone: 'info', text: v.tr('kStart', { max: v.veiled ? '?' : v.fmt.num(max, 0) }) };
}

function rows(v: View, p: Settings, s: Run): Row[] {
  const th = v.th;
  const F = s.t < p.toff ? p.fs : 0;
  const r = pushedBox(F, p.mk, p.muh, p.mug, s.v);
  return [
    { label: v.tr('push'), value: `${v.fmt.num(F, 0)}\u00A0N`, color: th.series[1] },
    { label: v.tr('fric'), value: q(v, Math.abs(r.friction), 'N', 0), color: th.series[0] },
    { label: v.tr('rRes'), value: q(v, F + r.friction, 'N', 0), color: th.series[2], strong: true },
    { label: v.tr('rA'), value: q(v, r.a, 'm/s²') },
    { label: v.tr('rNowV'), value: q(v, s.v, 'm/s') },
    { label: v.tr('rNowS'), value: q(v, s.x, 'm', 1) },
  ];
}

export function drawKraft(v: View, r: Rect, p: Settings, s: Run): Rect {
  const L = layout(v, r, 0);
  v.g.save();
  roundRect(v.g, L.a.x, L.a.y, L.a.w, L.a.h, 9);
  v.g.clip();
  drawBox(v, L.a, p, s);
  v.g.restore();
  values(v, L.t, rows(v, p, s));
  foot(v, L.foot, kraftMessage(v, p, s), ['kraftmesser', 'crate']);
  return L.b;
}

function drawBox(v: View, r: Rect, p: Settings, s: Run): void {
  const g = v.g;
  const th = v.th;
  const gy = r.y + r.h * 0.76;
  const ppm = v.compact ? 30 : 42;
  const homeX = r.x + r.w * 0.34;
  const camera = Math.max(0, s.x * ppm - r.w * 0.15);
  const photo = v.image('warehouse');
  if (photo) {
    drawImageFit(g, photo, r, 'cover');
    if (th.dark) {
      g.fillStyle = withAlpha(th.bg, 0.45);
      g.fillRect(r.x, r.y, r.w, r.h);
    }
  }
  ground(v, r, gy, camera);
  const side = Math.min(90, r.h * 0.34, 44 + 46 * Math.cbrt(p.mk / 100));
  const bx = homeX + s.x * ppm - camera - side / 2;
  const by = gy - side;
  const crate = v.image('crate');
  if (crate) g.drawImage(crate, 15, 10, 482, 490, bx, by, side, side);
  else {
    roundRect(g, bx, by, side, side, 4);
    g.fillStyle = withAlpha(th.series[3]!, 0.85);
    g.fill();
    g.strokeStyle = th.text;
    g.stroke();
  }
  tag(v, r, `${v.fmt.num(p.mk, 0)}\u00A0kg`, bx + side / 2, gy + 14, th.text);
  const F = s.t < p.toff ? p.fs : 0;
  const res = pushedBox(F, p.mk, p.muh, p.mug, s.v);
  const W = p.mk * G;
  const big = Math.max(p.fs, p.muh * W, 1);
  const k = Math.min(1.2, Math.max(40, bx - r.x - 20) / big);
  const cy = by + side * 0.5;
  if (F > 0) {
    arrow(v, bx - F * k - 4, cy, F * k, 0, th.series[1]!);
    tag(v, r, `${v.tr('push')} ${v.fmt.num(F, 0)}\u00A0N`, bx - (F * k) / 2 - 4, cy - 18, th.series[1]!);
  }
  if (Math.abs(res.friction) > 0.5) {
    arrow(v, bx + side / 2, gy - 6, res.friction * k, 0, th.series[0]!);
    tag(v, r, `${v.tr('fric')} ${q(v, Math.abs(res.friction), 'N', 0)}`, bx + side / 2 + side + 20, gy + 14, th.series[0]!);
  }
  const Fres = F + res.friction;
  const ry = by - 12;
  const cx = bx + side / 2;
  if (Math.abs(Fres) > 0.5) arrow(v, cx, ry, Fres * k, 0, th.series[2]!);
  tag(v, r, `F_res = ${q(v, Math.abs(Fres) > 0.5 ? Fres : 0, 'N', 0)}`, cx, ry - 16, th.series[2]!);
  // Kräfteplan oben rechts: alle vier Kräfte an einem Punkt
  const pr = Math.min(52, r.h * 0.2);
  const px = r.x + r.w - pr - 34;
  const py = r.y + pr + 14;
  g.fillStyle = withAlpha(th.bg, 0.88);
  roundRect(g, px - pr - 8, r.y + 4, pr * 2 + 40, pr * 2 + 20, 8);
  g.fill();
  const kk = pr / Math.max(W, p.fs, 1);
  arrow(v, px, py, 0, W * kk, th.muted, 3);
  arrow(v, px, py, 0, -W * kk, th.muted, 3);
  if (F > 0) arrow(v, px, py, F * kk, 0, th.series[1]!, 3);
  if (Math.abs(res.friction) > 0.5) arrow(v, px, py, res.friction * kk, 0, th.series[0]!, 3);
  g.fillStyle = th.text;
  g.beginPath();
  g.arc(px, py, 4, 0, Math.PI * 2);
  g.fill();
  text(v, 'F_N', px + 8, py - W * kk + 10, { size: 12, weight: 600, color: th.muted });
  text(v, 'F_G', px + 8, py + W * kk, { size: 12, weight: 600, color: th.muted });
  tag(v, r, kraftState(v, p, s), r.x + r.w / 2, r.y + r.h - 12, th.text);
}
