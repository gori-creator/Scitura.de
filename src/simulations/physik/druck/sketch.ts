/** Skizzen zu den Übungsaufgaben. Sie zeigen nur die gegebenen Größen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, say, segment, tag, text, type View } from './common';
import type { Sketch } from './tasks';

export function drawSketch(v: View, r: Rect, s: Sketch): void {
  if (r.h < 70 || r.w < 120) return;
  box(v, r);
  const g = v.g;
  const th = v.th;
  const liq = withAlpha(th.series[0]!, 0.38);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const h = Math.min(r.h - 16, 210);
  const top = cy - h / 2;
  const bottom = cy + h / 2;
  const w = Math.min(r.w - 24, 340);
  const stroke = (pts: [number, number][], width = 2.5) => {
    for (let i = 1; i < pts.length; i++) segment(v, pts[i - 1]![0], pts[i - 1]![1], pts[i]![0], pts[i]![1], th.text, width);
  };
  const water = (x: number, y: number, ww: number, hh: number) => {
    g.fillStyle = liq;
    g.fillRect(x, y, ww, hh);
  };
  if (s.type === 'block') {
    const slot = w / s.blocks.length;
    s.blocks.forEach((b, i) => {
      const x = cx - w / 2 + slot * (i + 0.5);
      const ground = bottom - 26;
      const bw = Math.min(80, slot * 0.6);
      const bh = h * 0.24;
      g.fillStyle = withAlpha(th.series[3]!, 0.5);
      g.fillRect(x - bw / 2, ground - bh, bw, bh);
      stroke([[x - bw / 2, ground - bh], [x + bw / 2, ground - bh], [x + bw / 2, ground], [x - bw / 2, ground], [x - bw / 2, ground - bh]]);
      segment(v, x - slot * 0.42, ground + 2, x + slot * 0.42, ground + 2, th.muted, 3);
      arrow(v, x, top + 30, x, ground - bh - 3, th.series[1]!, 4);
      text(v, b.name ? `${b.name}: ${b.F}` : b.F, x, top + 20, { size: 13, weight: 700, color: th.series[1]!, align: 'center' });
      text(v, b.A, x, ground + 20, { size: 13, weight: 700, align: 'center' });
    });
  } else if (s.type === 'piston') {
    const x = cx - w * 0.2;
    const cw = w * 0.34;
    const floor = bottom - 8;
    const lvl = top + h * 0.45;
    water(x - cw / 2, lvl, cw, floor - lvl);
    stroke([[x - cw / 2, top + 10], [x - cw / 2, floor], [x + cw / 2, floor], [x + cw / 2, top + 10]]);
    g.fillStyle = th.muted;
    g.fillRect(x - cw / 2 + 2, lvl - 12, cw - 4, 12);
    arrow(v, x, lvl - 12, x, top + 6, th.series[2]!, 4);
    text(v, 'F = ?', x + cw / 2 + 10, top + 28, { size: 14, weight: 700, color: th.series[2]! });
    text(v, s.p, x + cw / 2 + 10, lvl + 30, { size: 13, weight: 700, color: th.series[0]! });
    text(v, s.A, x + cw / 2 + 10, lvl - 2, { size: 13, weight: 700 });
  } else if (s.type === 'press') {
    const x1 = cx - w * 0.3;
    const x2 = cx + w * 0.18;
    const w1 = w * 0.1;
    const w2 = w * 0.38;
    const floor = bottom - 8;
    const lvl = top + h * 0.56;
    water(x1 - w1 / 2, lvl, w1, floor - lvl);
    water(x2 - w2 / 2, lvl, w2, floor - lvl);
    water(x1 + w1 / 2, floor - 18, x2 - w2 / 2 - x1 - w1 / 2, 18);
    stroke([[x1 - w1 / 2, lvl - 26], [x1 - w1 / 2, floor], [x2 + w2 / 2, floor], [x2 + w2 / 2, lvl - 26]]);
    stroke([[x1 + w1 / 2, lvl - 26], [x1 + w1 / 2, floor - 18], [x2 - w2 / 2, floor - 18], [x2 - w2 / 2, lvl - 26]]);
    g.fillStyle = th.muted;
    g.fillRect(x1 - w1 / 2, lvl - 8, w1, 8);
    g.fillRect(x2 - w2 / 2, lvl - 8, w2, 8);
    arrow(v, x1, lvl - 46, x1, lvl - 12, th.series[1]!, 3.5);
    arrow(v, x2, lvl - 12, x2, lvl - 46, th.series[2]!, 3.5);
    s.left.forEach((t, i) => text(v, t, x1, lvl - 56 - (s.left.length - 1 - i) * 17, { size: 13, weight: 700, align: 'center' }));
    s.right.forEach((t, i) => text(v, t, x2, lvl - 56 - (s.right.length - 1 - i) * 17, { size: 13, weight: 700, align: 'center' }));
  } else if (s.type === 'water') {
    const x0 = cx - w / 2;
    water(x0, top + 24, w, h - 30);
    segment(v, x0, top + 24, x0 + w, top + 24, th.series[0]!, 2.5);
    const y = bottom - h * 0.24;
    const sx = x0 + w * 0.62;
    g.fillStyle = withAlpha(th.series[3]!, 0.9);
    g.beginPath();
    g.ellipse(sx, y, 30, 13, 0, 0, Math.PI * 2);
    g.fill();
    arrow(v, x0 + w * 0.25, top + 26, x0 + w * 0.25, y, th.text, 2);
    segment(v, x0 + w * 0.25, y, sx - 34, y, th.text, 1, [4, 3]);
    tag(v, s.depth, x0 + w * 0.25 + 52, (top + 24 + y) / 2, x0, x0 + w);
    tag(v, s.note[v.lang], sx, Math.min(bottom - 14, y + 30), x0, x0 + w);
    text(v, say(v, 'Luft', 'air'), x0 + 4, top + 16, { size: 12, color: th.muted });
  } else if (s.type === 'vessels') {
    const slot = w / s.heights.length;
    const max = Math.max(...s.heights);
    s.heights.forEach((hh, i) => {
      const x = cx - w / 2 + slot * (i + 0.5);
      const floor = bottom - 22;
      const lvl = floor - ((h - 50) * hh) / max;
      const half = s.heights.length === 2 ? [6, slot * 0.34][i]! : [6, slot * 0.24, slot * 0.22][i]!;
      const flare = s.heights.length === 3 && i === 2 ? slot * 0.18 : 0;
      g.fillStyle = liq;
      g.beginPath();
      g.moveTo(x - half - flare, lvl);
      g.lineTo(x - half, floor);
      g.lineTo(x + half, floor);
      g.lineTo(x + half + flare, lvl);
      g.closePath();
      g.fill();
      stroke([[x - half - flare * 1.15, lvl - 14], [x - half, floor], [x + half, floor], [x + half + flare * 1.15, lvl - 14]]);
      if (s.labels[i]) tag(v, s.labels[i]!, x, floor + 14, x - slot / 2, x + slot / 2);
    });
  } else if (s.type === 'gauge') {
    const R = Math.min(h * 0.4, w * 0.22);
    g.fillStyle = withAlpha(th.text, 0.04);
    g.strokeStyle = th.text;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(cx, cy - 8, R, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    for (let k = 0; k <= 10; k++) {
      const a = Math.PI * 0.8 + (k / 10) * Math.PI * 1.4;
      segment(v, cx + Math.cos(a) * R * 0.78, cy - 8 + Math.sin(a) * R * 0.78, cx + Math.cos(a) * R * 0.92, cy - 8 + Math.sin(a) * R * 0.92, th.muted, 2);
    }
    arrow(v, cx, cy - 8, cx + R * 0.45, cy - 8 - R * 0.55, th.series[1]!, 3);
    tag(v, s.value, cx, cy - 8 + R * 0.45, r.x, r.x + r.w);
    tag(v, s.ask, cx, bottom - 6, r.x, r.x + r.w, th.series[2]!);
  } else if (s.type === 'hemi') {
    const R = Math.min(h * 0.3, w * 0.2);
    g.fillStyle = withAlpha(th.series[3]!, 0.55);
    g.strokeStyle = th.text;
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    segment(v, cx, cy - R, cx, cy + R, th.text, 2);
    segment(v, cx, cy, cx + R * 0.7, cy - R * 0.7, th.text, 2, [4, 3]);
    tag(v, s.r, cx + R * 0.4, cy + R * 0.4, r.x, r.x + r.w);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      arrow(v, cx + Math.cos(a) * (R + 30), cy + Math.sin(a) * (R + 30), cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6), th.series[1]!, 2.5);
    }
  } else if (s.type === 'straw') {
    const x = cx - 20;
    const gh = h * 0.36;
    const floor = bottom - 6;
    const lvl = floor - gh * 0.72;
    water(x - 34, lvl, 68, floor - lvl);
    stroke([[x - 38, floor - gh], [x - 34, floor], [x + 34, floor], [x + 38, floor - gh]]);
    water(x - 5, top + h * 0.22, 10, floor - 8 - (top + h * 0.22));
    stroke([[x - 6, top + h * 0.12], [x - 6, floor - 8]], 1.5);
    stroke([[x + 6, top + h * 0.12], [x + 6, floor - 8]], 1.5);
    arrow(v, x - 22, lvl - 28, x - 22, lvl - 2, th.series[2]!, 3);
    arrow(v, x + 22, lvl - 28, x + 22, lvl - 2, th.series[2]!, 3);
    if (s.dp) tag(v, s.dp, x + 80, top + h * 0.12, x + 12, r.x + r.w - 4);
    if (s.dp) tag(v, 'h = ?', x + 60, top + h * 0.4, x + 12, r.x + r.w - 4);
  } else {
    const x = cx - w * 0.18;
    const yh = top + h * 0.2;
    const yf = bottom - 18;
    segment(v, x, yh, x, yf, withAlpha(th.series[1]!, 0.7), 8);
    g.fillStyle = th.series[1]!;
    g.beginPath();
    g.arc(x, yh, 13, 0, Math.PI * 2);
    g.fill();
    tag(v, `${say(v, 'Herz', 'heart')}: ${s.heart}`, x + 80, yh, x + 16, r.x + r.w - 4);
    tag(v, `${say(v, 'Füße', 'feet')}: ?`, x + 60, yf, x + 16, r.x + r.w - 4);
    arrow(v, x - 22, yh, x - 22, yf, th.text, 2);
    tag(v, s.dh, x - 60, (yh + yf) / 2, r.x + 4, x - 28);
  }
}
