/** Skizzen zu den Übungsaufgaben: zeigen nur die gegebenen Größen, nie das Ergebnis. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, nf, segment, text, type View } from './common';
import type { PowerTask } from './tasks';
import { drawTile } from './tiles';

interface Frame {
  v: View;
  r: Rect;
  cx: number;
  cy: number;
  /** Maßstab der Zeichnung (1 bei 300 × 170). */
  s: number;
  size: number;
}

const label = (f: Frame, s: string, x: number, y: number, align: CanvasTextAlign = 'center', color?: string): void =>
  text(f.v, s, x, y, { size: f.size, weight: 700, align, color, base: 'middle' });

const fmtInt = (v: View, x: number): string => nf(v, x, x % 1 ? (Math.abs(x * 10 - Math.round(x * 10)) < 1e-9 ? 1 : 2) : 0);
const u = (v: View, x: number, unit: string): string => `${fmtInt(v, x)}\u00a0${unit}`;

/** Treppe von links unten nach rechts oben, Höhenpfeil rechts. */
function stairs(f: Frame, x: number, y: number, w: number, h: number, steps = 6): void {
  const g = f.v.g;
  g.save();
  g.beginPath();
  g.moveTo(x, y + h);
  for (let i = 0; i < steps; i++) {
    g.lineTo(x + (i * w) / steps, y + h - ((i + 1) * h) / steps);
    g.lineTo(x + ((i + 1) * w) / steps, y + h - ((i + 1) * h) / steps);
  }
  g.lineTo(x + w, y + h);
  g.closePath();
  g.fillStyle = withAlpha(f.v.th.muted, 0.22);
  g.fill();
  g.strokeStyle = f.v.th.text;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
}

function heightArrow(f: Frame, x: number, y0: number, y1: number, s: string, side: 'left' | 'right' = 'right'): void {
  const c = f.v.th.series[2]!;
  arrow(f.v, x, y0, x, y1, c, 2);
  arrow(f.v, x, y1, x, y0, c, 2);
  label(f, s, side === 'right' ? x + 6 : x - 6, (y0 + y1) / 2, side === 'right' ? 'left' : 'right', c);
}

function block(f: Frame, x: number, y: number, w: number, h: number, s: string): void {
  const g = f.v.g;
  g.save();
  roundRect(g, x, y, w, h, 5);
  g.fillStyle = withAlpha(f.v.th.series[0]!, 0.18);
  g.fill();
  g.strokeStyle = f.v.th.series[0]!;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  label(f, s, x + w / 2, y + h / 2);
}

const SKETCHES: Record<Exclude<PowerTask['sketch'], 'frage'>, (f: Frame, t: PowerTask) => void> = {
  stairs(f, t) {
    const [m, h] = t.values as [number, number];
    const w = 150 * f.s;
    const H = 100 * f.s;
    const x = f.cx - w / 2 - 20 * f.s;
    const y = f.cy - H / 2;
    stairs(f, x, y, w, H);
    heightArrow(f, x + w + 14, y + H, y, u(f.v, h, 'm'));
    label(f, u(f.v, m, 'kg'), x + 6, y + 6, 'left');
  },
  crane(f, t) {
    const [m, h, P] = t.values as [number, number, number | undefined];
    const H = 110 * f.s;
    const x = f.cx - 55 * f.s;
    const y = f.cy - H / 2;
    segment(f.v, x, y, x, y + H, f.v.th.series[3]!, 4);
    segment(f.v, x - 16, y, x + 80 * f.s, y, f.v.th.series[3]!, 4);
    const hx = x + 65 * f.s;
    segment(f.v, hx, y, hx, y + H - 26 * f.s, f.v.th.text, 1.5);
    block(f, hx - 30 * f.s, y + H - 26 * f.s, 60 * f.s, Math.max(20, 26 * f.s), u(f.v, m, 'kg'));
    segment(f.v, x - 30, y + H, hx + 40, y + H, f.v.th.muted, 2);
    heightArrow(f, hx + 40 * f.s, y + H - 4, y + 14 * f.s, u(f.v, h, 'm'));
    if (P !== undefined) label(f, u(f.v, P, 'W'), x - 8, y + H / 2, 'right');
  },
  clock(f, t) {
    const [W, time] = t.values as [number, number];
    const R = 42 * f.s;
    const x = f.cx - 55 * f.s;
    const g = f.v.g;
    g.save();
    g.beginPath();
    g.arc(x, f.cy, R, 0, Math.PI * 2);
    g.strokeStyle = f.v.th.text;
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    segment(f.v, x, f.cy, x, f.cy - R * 0.75, f.v.th.text, 2);
    segment(f.v, x, f.cy, x + R * 0.55, f.cy + R * 0.3, f.v.th.series[1]!, 2);
    label(f, `W\u00a0=\u00a0${u(f.v, W, 'J')}`, x + R + 14, f.cy - 14, 'left');
    label(f, `t\u00a0=\u00a0${u(f.v, time, 's')}`, x + R + 14, f.cy + 14, 'left');
  },
  socket(f, t) {
    const [P, h, days] = t.values as [number, number, number];
    const w = Math.min(130 * f.s, f.r.w * 0.36);
    block(f, f.cx - w - 12, f.cy - 24, w, 48, u(f.v, P, 'W'));
    arrow(f.v, f.cx - 8, f.cy, f.cx + 22, f.cy, f.v.th.muted, 2);
    label(f, `${u(f.v, h, 'h')} ${f.v.tr('perDay')}`, f.cx + 30, f.cy - 12, 'left');
    label(f, `${f.v.tr('days', { n: days })}`, f.cx + 30, f.cy + 14, 'left');
  },
  engine(f, t) {
    const [kW] = t.values as [number];
    const w = 130 * f.s;
    block(f, f.cx - w / 2, f.cy - 26, w, 52, `${nf(f.v, kW, (String(kW).split('.')[1] ?? '').length)}\u00a0kW`);
    label(f, '? PS', f.cx, f.cy + 46, 'center', f.v.th.muted);
  },
  bike(f, t) {
    const [F, vk] = t.values as [number, number];
    const R = 24 * f.s;
    const y = f.cy + 10;
    const g = f.v.g;
    g.save();
    g.strokeStyle = f.v.th.text;
    g.lineWidth = 2;
    for (const x of [f.cx - 34 * f.s, f.cx + 34 * f.s]) {
      g.beginPath();
      g.arc(x, y, R, 0, Math.PI * 2);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(f.cx - 34 * f.s, y);
    g.lineTo(f.cx - 8 * f.s, y - 28 * f.s);
    g.lineTo(f.cx + 24 * f.s, y - 28 * f.s);
    g.lineTo(f.cx, y);
    g.lineTo(f.cx - 8 * f.s, y - 28 * f.s);
    g.moveTo(f.cx + 24 * f.s, y - 28 * f.s);
    g.lineTo(f.cx + 34 * f.s, y);
    g.moveTo(f.cx - 34 * f.s, y);
    g.lineTo(f.cx, y);
    g.stroke();
    g.restore();
    arrow(f.v, f.cx + 72 * f.s, y - 34 * f.s, f.cx + 38 * f.s, y - 34 * f.s, f.v.th.series[1]!, 3);
    label(f, `F\u00a0=\u00a0${u(f.v, F, 'N')}`, f.cx + 74 * f.s, y - 34 * f.s, 'left', f.v.th.series[1]!);
    arrow(f.v, f.cx - 30 * f.s, y + R + 16, f.cx + 30 * f.s, y + R + 16, f.v.th.series[0]!, 3);
    label(f, `v\u00a0=\u00a0${u(f.v, vk, 'km/h')}`, f.cx + 34 * f.s, y + R + 16, 'left', f.v.th.series[0]!);
  },
  race(f, t) {
    const [mA, tA, mB, tB] = t.values as [number, number, number, number];
    const w = Math.min(110 * f.s, f.r.w * 0.34);
    const H = 70 * f.s;
    const y = f.cy - H / 2 - 6;
    [
      ['Anna', mA, tA, f.cx - w - 30, f.v.th.series[0]!],
      ['Ben', mB, tB, f.cx + 30, f.v.th.series[1]!],
    ].forEach(([n, m, time, x, col]) => {
      stairs(f, x as number, y, w, H, 4);
      label(f, n as string, (x as number) + w / 2, y - 16, 'center', col as string);
      label(f, `${u(f.v, m as number, 'kg')}, ${u(f.v, time as number, 's')}`, (x as number) + w / 2, y + H + 16);
    });
    heightArrow(f, f.cx - 16, y + H, y, '6\u00a0m', 'right');
  },
  pt(f, t) {
    const [P, h] = t.values as [number, number];
    const w = 170 * f.s;
    const H = 90 * f.s;
    const x = f.cx - w / 2 + 10;
    const y = f.cy + H / 2 - 4;
    arrow(f.v, x, y, x + w + 20, y, f.v.th.text, 1.5);
    arrow(f.v, x, y, x, y - H - 14, f.v.th.text, 1.5);
    const g = f.v.g;
    g.save();
    g.fillStyle = withAlpha(f.v.th.series[0]!, 0.2);
    g.fillRect(x, y - H * 0.8, w * 0.75, H * 0.8);
    g.restore();
    segment(f.v, x, y - H * 0.8, x + w * 0.75, y - H * 0.8, f.v.th.series[0]!, 3);
    segment(f.v, x + w * 0.75, y - H * 0.8, x + w * 0.75, y, f.v.th.series[0]!, 2, [4, 3]);
    label(f, u(f.v, P, 'W'), x - 6, y - H * 0.8, 'right');
    label(f, u(f.v, h, 'h'), x + w * 0.75, y + 14);
    label(f, 'P', x + 10, y - H - 8, 'left');
    label(f, 't', x + w + 20, y + 14);
  },
  flow(f, t) {
    const [Pin, eta] = t.values as [number, number];
    const w = 90 * f.s;
    block(f, f.cx - w / 2, f.cy - 24, w, 48, `η\u00a0=\u00a0${fmtInt(f.v, eta)}\u00a0%`);
    arrow(f.v, f.cx - w / 2 - 50 * f.s, f.cy, f.cx - w / 2 - 4, f.cy, f.v.th.series[0]!, 5);
    label(f, u(f.v, Pin, 'W'), f.cx - w / 2 - 25 * f.s, f.cy - 18);
    arrow(f.v, f.cx + w / 2 + 4, f.cy, f.cx + w / 2 + 50 * f.s, f.cy, f.v.th.series[2]!, 5);
    label(f, '? W', f.cx + w / 2 + 25 * f.s, f.cy - 18, 'center', f.v.th.series[2]!);
    arrow(f.v, f.cx, f.cy + 24, f.cx, f.cy + 58 * f.s, f.v.th.series[3]!, 4);
    label(f, f.v.tr('heat'), f.cx + 8, f.cy + 46 * f.s, 'left', f.v.th.series[3]!);
  },
  chain(f, t) {
    const [a, b] = t.values as [number, number];
    const w = Math.min(86 * f.s, f.r.w * 0.28);
    const gap = 40 * f.s;
    block(f, f.cx - w - gap / 2, f.cy - 24, w, 48, `η\u2081\u00a0=\u00a0${fmtInt(f.v, a)}\u00a0%`);
    block(f, f.cx + gap / 2, f.cy - 24, w, 48, `η\u2082\u00a0=\u00a0${fmtInt(f.v, b)}\u00a0%`);
    arrow(f.v, f.cx - w - gap / 2 - 28, f.cy, f.cx - w - gap / 2 - 3, f.cy, f.v.th.series[0]!, 4);
    arrow(f.v, f.cx - gap / 2 + 3, f.cy, f.cx + gap / 2 - 3, f.cy, f.v.th.series[0]!, 3);
    arrow(f.v, f.cx + w + gap / 2 + 3, f.cy, f.cx + w + gap / 2 + 28, f.cy, f.v.th.series[2]!, 3);
    label(f, 'η\u00a0=\u00a0?', f.cx, f.cy + 48, 'center', f.v.th.muted);
  },
  dam(f, t) {
    const [Q, h] = t.values as [number, number];
    const H = 100 * f.s;
    const y = f.cy - H / 2;
    const x = f.cx - 70 * f.s;
    const g = f.v.g;
    g.save();
    g.fillStyle = withAlpha(f.v.th.series[0]!, 0.3);
    g.fillRect(x - 50 * f.s, y + 12, 50 * f.s, H - 12);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 14, y);
    g.lineTo(x + 30, y + H);
    g.lineTo(x, y + H);
    g.closePath();
    g.fillStyle = withAlpha(f.v.th.muted, 0.6);
    g.fill();
    g.restore();
    segment(f.v, x + 6, y + 20, x + 74 * f.s, y + H - 8, f.v.th.series[0]!, 6);
    block(f, x + 74 * f.s, y + H - 24, 34, 24, '');
    heightArrow(f, x + 130 * f.s, y + 12, y + H, u(f.v, h, 'm'));
    label(f, `Q\u00a0=\u00a0${u(f.v, Q, 'm³/s')}`, x + 60 * f.s, y + 4, 'left', f.v.th.series[0]!);
  },
};

/** Skizze in `r`; bei Begriffsfragen zeigt die Karte nur Fotos. */
export function drawSketch(v: View, r: Rect, task: PowerTask): void {
  if (task.sketch === 'frage' || r.h < 90 || r.w < 180) {
    // zu wenig Platz: ein Foto statt Skizze
    if (r.h >= 56 && task.sketch !== 'frage') drawTile(v, r, task.photos[0]!);
    return;
  }
  box(v, r);
  const s = Math.max(0.75, Math.min(2.2, r.w / 260, r.h / 170));
  const frame: Frame = { v, r, cx: r.x + r.w / 2, cy: r.y + r.h / 2, s, size: Math.max(12, Math.min(18, 12 * s)) };
  SKETCHES[task.sketch](frame, task);
}
