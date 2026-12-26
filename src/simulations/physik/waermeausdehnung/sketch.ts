/** Skizzen zu den Übungsaufgaben. Sie zeigen nur die gegebenen Größen, nie die Veränderung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, dot, say, segment, text, type View } from './common';
import type { Sketch } from './tasks';

export function drawSketch(v: View, r: Rect, s: Sketch): void {
  if (r.h < 70 || r.w < 120) return;
  box(v, r);
  const g = v.g;
  const th = v.th;
  const liq = withAlpha(th.series[0]!, 0.38);
  const metal = withAlpha(th.muted, 0.4);
  const cx = r.x + r.w / 2;
  const h = Math.min(r.h - 16, 210);
  const top = r.y + (r.h - h) / 2;
  const bottom = top + h;
  const w = Math.min(r.w - 24, 340);
  const x0 = cx - w / 2;
  const rect = (x: number, y: number, ww: number, hh: number, fill: string) => {
    g.fillStyle = fill;
    g.fillRect(x, y, ww, hh);
    g.strokeStyle = th.text;
    g.lineWidth = 2;
    g.strokeRect(x, y, ww, hh);
  };
  const wall = (x: number, y: number, hh: number) => {
    segment(v, x, y, x, y + hh, th.text, 3);
    for (let yy = y; yy < y + hh; yy += 9) segment(v, x - 8, yy + 8, x, yy, th.muted, 1.5);
  };
  /** Maßpfeil mit Beschriftung darunter. */
  const measureLine = (a: number, b: number, y: number, label: string) => {
    arrow(v, (a + b) / 2, y, a, y, th.muted, 1.5);
    arrow(v, (a + b) / 2, y, b, y, th.muted, 1.5);
    text(v, label, (a + b) / 2, y + 18, { size: 13, weight: 700, align: 'center' });
  };
  const flame = (x: number, y: number) => {
    g.fillStyle = withAlpha(th.series[1]!, 0.75);
    g.beginPath();
    g.moveTo(x - 9, y);
    g.quadraticCurveTo(x - 10, y - 14, x, y - 24);
    g.quadraticCurveTo(x + 10, y - 14, x + 9, y);
    g.closePath();
    g.fill();
  };
  const snow = (x: number, y: number) => {
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3;
      segment(v, x - 10 * Math.cos(a), y - 10 * Math.sin(a), x + 10 * Math.cos(a), y + 10 * Math.sin(a), th.series[0]!, 2);
    }
  };
  const mid = top + h / 2;
  if (s.type === 'rod') {
    wall(x0 + 8, mid - 34, 50);
    rect(x0 + 8, mid - 20, w - 28, 22, metal);
    text(v, s.material[v.lang], cx, mid - 30, { size: 13, weight: 700, align: 'center' });
    measureLine(x0 + 8, x0 + w - 20, mid + 22, s.length);
    text(v, s.dT, cx, Math.min(bottom - 6, mid + 68), { size: 14, weight: 700, color: th.series[1]!, align: 'center' });
  } else if (s.type === 'rods') {
    const long = w - 28;
    const short = s.b && parseFloat(s.b) === 3 * parseFloat(s.a) ? long / 3 : long / 2;
    const y1 = top + h * 0.2;
    const y2 = top + h * 0.6;
    wall(x0 + 8, y1 - 10, y2 - y1 + 40);
    rect(x0 + 8, y1, short, 18, metal);
    rect(x0 + 8, y2, long, 18, metal);
    text(v, s.a, x0 + 8 + short + 12, y1 + 14, { size: 13, weight: 700 });
    text(v, s.b, x0 + 8 + long / 2, y2 + 38, { size: 13, weight: 700, align: 'center' });
  } else if (s.type === 'particles') {
    const n = 4;
    const d = Math.min(34, (h - 40) / n);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 6; j++) {
        const x = cx + (j - 2.5) * d;
        const y = mid - 14 + (i - 1.5) * d;
        dot(v, x, y, th.series[0]!, d * 0.3);
      }
    flame(cx, bottom - 4);
  } else if (s.type === 'plate') {
    const side = Math.min(h - 20, w * 0.6);
    rect(cx - side / 2, mid - side / 2, side, side, metal);
    g.fillStyle = th.bg;
    g.beginPath();
    g.arc(cx, mid, side * 0.24, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = th.text;
    g.stroke();
    text(v, say(v, 'Loch', 'hole'), cx, mid + 4, { size: 13, align: 'center' });
  } else if (s.type === 'lake') {
    g.fillStyle = liq;
    g.beginPath();
    g.moveTo(x0, top + h * 0.25);
    g.lineTo(x0 + w, top + h * 0.25);
    g.quadraticCurveTo(x0 + w * 0.85, bottom, cx, bottom - 6);
    g.quadraticCurveTo(x0 + w * 0.15, bottom, x0, top + h * 0.25);
    g.fill();
    segment(v, x0, top + h * 0.25, x0 + w, top + h * 0.25, th.series[0]!, 3);
    snow(cx - w * 0.3, top + h * 0.12);
    snow(cx + w * 0.3, top + h * 0.12);
    text(v, say(v, 'Grund', 'bottom'), cx, bottom - 16, { size: 13, weight: 700, align: 'center' });
  } else if (s.type === 'strip') {
    const y = mid - 6;
    wall(x0 + 20, y - 24, 60);
    rect(x0 + 20, y - 9, w - 60, 9, withAlpha(th.series[1]!, 0.5));
    rect(x0 + 20, y, w - 60, 9, metal);
    text(v, s.top[v.lang], cx, y - 18, { size: 13, weight: 700, align: 'center' });
    text(v, s.bottom[v.lang], cx, y + 28, { size: 13, weight: 700, align: 'center' });
    text(v, s.action[v.lang], cx, Math.min(bottom - 4, y + 66), { size: 14, weight: 700, color: th.series[0]!, align: 'center' });
  } else if (s.type === 'joint') {
    const y = mid - 8;
    rect(x0, y, w * 0.62, 20, metal);
    rect(x0 + w * 0.7, y, w * 0.3, 20, metal);
    for (const x of [x0 + w * 0.1, x0 + w * 0.5, x0 + w * 0.85]) rect(x, y + 20, 10, 36, metal);
    text(v, '?', x0 + w * 0.66, y - 8, { size: 16, weight: 700, align: 'center', color: th.series[1]! });
    measureLine(x0, x0 + w * 0.62, y - 32, '');
    text(v, s.length, x0 + w * 0.31, y - 38, { size: 13, weight: 700, align: 'center' });
    text(v, s.temp, cx, Math.min(bottom - 4, y + 78), { size: 13, weight: 700, align: 'center' });
  } else if (s.type === 'cylinder') {
    const cw = w * 0.3;
    const floor = bottom - 26;
    const lvl = top + h * 0.4;
    g.fillStyle = liq;
    g.fillRect(cx - cw / 2, lvl, cw, floor - lvl);
    segment(v, cx - cw / 2, top + 6, cx - cw / 2, floor, th.text, 2.5);
    segment(v, cx + cw / 2, top + 6, cx + cw / 2, floor, th.text, 2.5);
    segment(v, cx - cw / 2, floor, cx + cw / 2, floor, th.text, 2.5);
    rect(cx - cw / 2 + 2, lvl - 10, cw - 4, 10, th.muted);
    segment(v, cx, lvl - 10, cx, top + 8, th.muted, 5);
    text(v, s.volume, cx, (lvl + floor) / 2 + 5, { size: 13, weight: 700, align: 'center' });
    text(v, s.temp, cx, bottom - 4, { size: 13, weight: 700, align: 'center' });
  } else if (s.type === 'flask') {
    const fw = w * 0.36;
    const floor = bottom - 26;
    const lvl = top + 30;
    g.fillStyle = liq;
    g.fillRect(cx - fw / 2, lvl, fw, floor - lvl);
    segment(v, cx - fw / 2, lvl, cx - fw / 2, floor, th.text, 2.5);
    segment(v, cx + fw / 2, lvl, cx + fw / 2, floor, th.text, 2.5);
    segment(v, cx - fw / 2, floor, cx + fw / 2, floor, th.text, 2.5);
    segment(v, cx - fw / 2, lvl, cx + fw / 2, lvl, th.series[0]!, 3);
    text(v, say(v, 'randvoll', 'full to the brim'), cx, lvl - 10, { size: 13, align: 'center', color: th.muted });
    text(v, s.volume, cx, (lvl + floor) / 2 + 5, { size: 14, weight: 700, align: 'center' });
    text(v, s.dT, cx, bottom - 4, { size: 14, weight: 700, align: 'center', color: th.series[1]! });
  } else if (s.type === 'balloon') {
    const rad = Math.min(h * 0.3, w * 0.22);
    const y = top + rad + 8;
    g.fillStyle = withAlpha(th.series[1]!, 0.35);
    g.beginPath();
    g.arc(cx, y, rad, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = th.text;
    g.lineWidth = 2;
    g.stroke();
    segment(v, cx - rad * 0.6, y + rad * 0.8, cx - 8, y + rad + 24, th.text, 1.5);
    segment(v, cx + rad * 0.6, y + rad * 0.8, cx + 8, y + rad + 24, th.text, 1.5);
    rect(cx - 12, y + rad + 24, 24, 16, metal);
    text(v, s.inside, cx, y + 5, { size: 14, weight: 700, align: 'center' });
    text(v, s.outside, cx + rad + 14, y + 5, { size: 14, weight: 700, color: th.series[0]! });
  } else if (s.type === 'ice') {
    const bw = w * 0.24;
    const floor = bottom - 28;
    const lvl = top + h * 0.3;
    g.fillStyle = liq;
    g.fillRect(cx - bw / 2, lvl, bw, floor - lvl);
    segment(v, cx - bw / 2, top + 14, cx - bw / 2, floor, th.text, 2.5);
    segment(v, cx + bw / 2, top + 14, cx + bw / 2, floor, th.text, 2.5);
    segment(v, cx - bw / 2, floor, cx + bw / 2, floor, th.text, 2.5);
    text(v, s.volume, cx, (lvl + floor) / 2 + 5, { size: 14, weight: 700, align: 'center' });
    snow(cx - bw / 2 - 30, (lvl + floor) / 2);
    snow(cx + bw / 2 + 30, (lvl + floor) / 2);
    text(v, say(v, 'gefriert', 'freezes'), cx, bottom - 6, { size: 13, align: 'center', color: th.muted });
  }
}
