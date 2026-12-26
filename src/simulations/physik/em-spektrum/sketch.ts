/** Skizzen zu den Übungsaufgaben. Sie zeigen nur die gegebenen Größen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, say, segment, tag, text, type View } from './common';
import type { Sketch } from './tasks';

export function drawSketch(v: View, r: Rect, s: Sketch): void {
  if (r.h < 70 || r.w < 120) return;
  box(v, r);
  const g = v.g;
  const th = v.th;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const w = Math.min(r.w - 24, 360);
  const h = Math.min(r.h - 16, 220);
  const left = cx - w / 2;
  const right = cx + w / 2;
  const sine = (x0: number, x1: number, y: number, amp: number, lpx: number, color: string, width = 3) => {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    for (let x = x0; x <= x1; x += 2) {
      const yy = y - amp * Math.sin((2 * Math.PI * (x - x0)) / lpx);
      if (x === x0) g.moveTo(x, yy);
      else g.lineTo(x, yy);
    }
    g.stroke();
    g.restore();
  };
  const device = (x: number, y: number, label: string) => {
    g.save();
    roundRect(g, x - 26, y - 20, 52, 40, 8);
    g.fillStyle = withAlpha(th.series[0]!, 0.2);
    g.fill();
    g.strokeStyle = th.text;
    g.lineWidth = 1.5;
    g.stroke();
    g.restore();
    text(v, label, x, y + 34, { size: 12, color: th.muted, align: 'center' });
  };
  if (s.type === 'wave') {
    const lpx = w / 2.5;
    const amp = Math.min(36, h * 0.22);
    segment(v, left, cy, right, cy, th.muted, 1);
    sine(left, right, cy, amp, lpx, th.series[0]!);
    const y = cy + amp + 14;
    segment(v, left, y, left + lpx, y, th.text, 1.5);
    segment(v, left, y - 5, left, y + 5, th.text, 1.5);
    segment(v, left + lpx, y - 5, left + lpx, y + 5, th.text, 1.5);
    tag(v, s.given[v.lang], cx, cy - amp - 18, r.x + 4, r.x + r.w - 4);
    tag(v, s.ask[v.lang], cx, Math.min(r.y + r.h - 14, y + 22), r.x + 4, r.x + r.w - 4, th.series[2]!);
  } else if (s.type === 'band') {
    const bh = 26;
    const x0 = left;
    for (let k = 0; k < 7; k++) {
      g.fillStyle = withAlpha(th.series[[0, 4, 1, 2, 5, 3, 1][k]!]!, 0.35);
      g.fillRect(x0 + (w / 7) * k, cy - bh / 2, w / 7, bh);
    }
    g.strokeStyle = th.text;
    g.strokeRect(x0, cy - bh / 2, w, bh);
    text(v, say(v, 'große λ', 'long λ'), x0, cy + bh / 2 + 18, { size: 12, color: th.muted });
    text(v, say(v, 'kleine λ', 'short λ'), x0 + w, cy + bh / 2 + 18, { size: 12, color: th.muted, align: 'right' });
    text(v, say(v, 'Wo liegt das?', 'Where is it?'), cx, cy - bh / 2 - 12, { size: 14, weight: 700, align: 'center' });
  } else if (s.type === 'distance') {
    const x0 = left + 30;
    const x1 = right - 40;
    const y = cy - 6;
    device(x0, y, say(v, 'Sender', 'sender'));
    g.save();
    g.beginPath();
    g.arc(x1, y, 22, 0, Math.PI * 2);
    g.fillStyle = withAlpha(th.series[3]!, 0.35);
    g.fill();
    g.strokeStyle = th.text;
    g.lineWidth = 1.5;
    g.stroke();
    g.restore();
    text(v, say(v, 'Ziel', 'target'), x1, y + 38, { size: 12, color: th.muted, align: 'center' });
    arrow(v, x0 + 32, y - 6, x1 - 28, y - 6, th.series[0]!, 2.5);
    if (s.round) arrow(v, x1 - 28, y + 8, x0 + 32, y + 8, th.series[1]!, 2.5);
    tag(v, s.given[v.lang], cx, y - 34, r.x + 4, r.x + r.w - 4);
    tag(v, s.ask[v.lang], cx, Math.min(r.y + r.h - 14, y + 58), r.x + 4, r.x + r.w - 4, th.series[2]!);
  } else if (s.type === 'rod') {
    const len = Math.min(h * 0.62, 150);
    const x = cx - 40;
    for (const [y0, y1] of [[cy - len / 2, cy - 8], [cy + 8, cy + len / 2]] as const) segment(v, x, y0, x, y1, th.muted, 8);
    g.fillStyle = th.text;
    g.fillRect(x - 10, cy - 8, 20, 16);
    for (const y of [cy - len / 2, cy + len / 2]) segment(v, x + 8, y, x + 34, y, th.text, 1, [4, 3]);
    arrow(v, x + 26, cy, x + 26, cy - len / 2, th.text, 1.5);
    arrow(v, x + 26, cy, x + 26, cy + len / 2, th.text, 1.5);
    tag(v, s.ask[v.lang], x + 78, cy, r.x + 4, r.x + r.w - 4, th.series[2]!);
    tag(v, s.given[v.lang], x, Math.max(r.y + 14, cy - len / 2 - 16), r.x + 4, r.x + r.w - 4);
    for (let k = 1; k <= 3; k++) {
      g.save();
      g.strokeStyle = withAlpha(th.series[0]!, 0.7 - 0.15 * k);
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x - 4, cy, 14 * k + 6, Math.PI * 0.75, Math.PI * 1.25);
      g.stroke();
      g.restore();
    }
  } else if (s.type === 'photon') {
    const x0 = left + 10;
    const x1 = cx + w * 0.1;
    sine(x0, x1, cy, 14, 22, th.series[0]!, 2.5);
    arrow(v, x1, cy, x1 + 26, cy, th.series[0]!, 2.5);
    g.save();
    g.beginPath();
    g.arc(right - 36, cy, 26, 0, Math.PI * 2);
    g.fillStyle = withAlpha(th.series[3]!, 0.3);
    g.fill();
    g.strokeStyle = th.text;
    g.stroke();
    g.restore();
    text(v, say(v, 'Empfänger', 'receiver'), right - 36, cy + 44, { size: 12, color: th.muted, align: 'center' });
    tag(v, s.given[v.lang], (x0 + x1) / 2, cy - 34, r.x + 4, r.x + r.w - 4);
    tag(v, s.ask[v.lang], (x0 + x1) / 2, cy + 38, r.x + 4, r.x + r.w - 4, th.series[2]!);
  } else if (s.type === 'sources') {
    const y = cy - 14;
    for (const [i, name] of [s.a, s.b].entries()) {
      const x = left + w * (i ? 0.75 : 0.25);
      device(x, y, '');
      for (let k = 0; k < 3; k++) arrow(v, x - 18 + 18 * k, y - 26, x - 18 + 18 * k, y - 46, th.series[i ? 3 : 0]!, 2);
      tag(v, name[v.lang], x, y + 40, r.x + 4, r.x + r.w - 4);
    }
    text(v, say(v, 'E = ?', 'E = ?'), cx, Math.min(r.y + r.h - 12, y + 72), { size: 14, weight: 700, align: 'center', color: th.series[2]! });
  } else if (s.type === 'atom') {
    const x = right - 70;
    for (const [rad, a] of [[22, 0.5], [44, 0.35]] as const) {
      g.save();
      g.beginPath();
      g.arc(x, cy, rad, 0, Math.PI * 2);
      g.strokeStyle = withAlpha(th.muted, a + 0.3);
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();
    }
    g.fillStyle = th.series[1]!;
    g.beginPath();
    g.arc(x, cy, 8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = th.series[0]!;
    for (const [dx, dy] of [[22, 0], [-31, -31], [31, 31]] as const) {
      g.beginPath();
      g.arc(x + dx, cy + dy, 4.5, 0, Math.PI * 2);
      g.fill();
    }
    sine(left + 6, x - 70, cy, 14, 20, th.series[3]!, 2.5);
    arrow(v, x - 70, cy, x - 48, cy, th.series[3]!, 2.5);
    tag(v, say(v, 'Löst es ein Elektron?', 'Does it free an electron?'), cx, Math.min(r.y + r.h - 14, cy + 66), r.x + 4, r.x + r.w - 4, th.series[2]!);
  } else if (s.type === 'vacuum') {
    g.fillStyle = withAlpha(th.text, 0.04);
    g.fillRect(left, cy - 40, w, 80);
    device(left + 34, cy - 6, say(v, 'Sender', 'sender'));
    device(right - 34, cy - 6, say(v, 'Empfänger', 'receiver'));
    sine(left + 72, right - 72, cy - 6, 14, 34, th.series[0]!, 2.5);
    tag(v, say(v, 'Was gilt?', 'What holds?'), cx, cy - 46, r.x + 4, r.x + r.w - 4);
  } else if (s.type === 'signal') {
    const amp = Math.min(46, h * 0.3);
    segment(v, left, cy, right, cy, th.muted, 1);
    g.save();
    g.strokeStyle = th.series[2]!;
    g.lineWidth = 2;
    g.beginPath();
    let phase = 0;
    for (let i = 0; i <= w; i++) {
      const t = i / w;
      const tone = Math.sin(2 * Math.PI * 2 * t);
      const a = s.form === 'am' ? (1 + 0.6 * tone) / 1.6 : 0.85;
      const f = s.form === 'am' ? 22 : 22 + 12 * tone;
      phase += (2 * Math.PI * f) / w;
      const y = cy - amp * a * Math.sin(phase);
      if (i) g.lineTo(left + i, y);
      else g.moveTo(left + i, y);
    }
    g.stroke();
    g.restore();
    text(v, say(v, 'Zeit →', 'time →'), right, cy + amp + 18, { size: 12, color: th.muted, align: 'right' });
  } else if (s.type === 'shield') {
    const x = cx;
    device(left + 34, cy - 6, s.source[v.lang]);
    for (const off of [-12, 0, 12]) arrow(v, left + 66, cy - 6 + off, x - 18, cy - 6 + off, th.series[3]!, 2);
    g.save();
    roundRect(g, x - 10, cy - 50, 20, 88, 4);
    g.fillStyle = withAlpha(th.text, 0.12);
    g.fill();
    g.strokeStyle = th.text;
    g.setLineDash([5, 4]);
    g.stroke();
    g.restore();
    text(v, '?', x, cy - 4, { size: 18, weight: 700, align: 'center', base: 'middle' });
    device(right - 34, cy - 6, say(v, 'dahinter', 'behind'));
    tag(v, say(v, 'Welcher Stoff?', 'Which material?'), x, Math.min(r.y + r.h - 14, cy + 58), r.x + 4, r.x + r.w - 4, th.series[2]!);
  }
}
