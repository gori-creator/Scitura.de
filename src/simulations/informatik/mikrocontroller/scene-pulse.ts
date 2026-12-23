/** Ansicht „LED dimmen“: Ein Digitalausgang kennt nur an und aus; der Anteil „an“ bestimmt die Helligkeit. */
import { withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { footer, mainColor, titleRow, valueRows, warmColor, type Message, type Tv } from './parts';
import { drawAxes, drawLine } from './plot';
import { pulse, VOLT, type Pulse } from './signals';
import { drawTile } from './tiles';

export interface PulseState extends Pulse {
  hidden: boolean;
}
export const percent = (v: Tv, x: number, d = 0): string => v.tr('pct', { n: v.fmt.num(x, d) });
export const pulseView = (duty: number, freq: number): Pulse => pulse(duty, freq);
export function pulseMessage(v: Tv, s: PulseState): Message {
  if (s.hidden) return { text: v.tr('aAsk'), tone: 'info' };
  if (s.duty === 0) return { text: v.tr('aOff'), tone: 'info' };
  if (s.duty === 100) return { text: v.tr('aFull'), tone: 'info' };
  if (s.flicker) return { text: v.tr('aFlicker', { f: s.freq }), tone: 'no' };
  return { text: v.tr('aDim', { d: percent(v, s.duty), u: v.fmt.num(s.mean, 2) }), tone: 'ok' };
}
function bulb(v: View, cx: number, cy: number, rad: number, s: PulseState): void {
  const g = v.g;
  const a = s.hidden ? 0 : s.duty / 100;
  g.save();
  for (const [k, q] of [
    [1.9, 0.18],
    [1.45, 0.3],
  ] as const) {
    g.beginPath();
    g.arc(cx, cy, rad * k, 0, Math.PI * 2);
    g.fillStyle = withAlpha(warmColor(v), a * q);
    g.fill();
  }
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.fillStyle = withAlpha(warmColor(v), 0.08 + 0.87 * a);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  if (s.hidden) text(v, '?', cx, cy, { size: 26, weight: 700, align: 'center', base: 'middle' });
}
export function drawPulse(v: View, r: Rect, s: PulseState): void {
  titleRow(v, v.tr('aTitle'), r.w);
  const end = footer(v, r, pulseMessage(v, s));
  const wide = !v.compact;
  const top = 34;
  const plot: Rect = wide ? { x: 10, y: top, w: r.w - 250, h: end - top } : { x: 6, y: top, w: r.w - 12, h: Math.max(110, (end - top) * 0.44) };
  const T = 4 * s.period;
  const ms = (x: number) => v.fmt.num(x, 2);
  const a = drawAxes(v, plot, {
    x: [0, T],
    y: [0, VOLT * 1.12],
    xTicks: [0, 1, 2, 3, 4].map((k) => k * s.period),
    yTicks: [0, VOLT],
    xText: ms,
    yText: (y) => v.fmt.num(y, 1),
    xLabel: v.tr('aTime'),
    yLabel: v.tr('aVolt'),
  });
  // Rechteckkurve mit gefüllten Pulsen
  const g = v.g;
  const pts: [number, number][] = [];
  g.save();
  g.fillStyle = withAlpha(warmColor(v), 0.3);
  for (let k = 0; k < 4; k++) {
    const t0 = k * s.period;
    if (s.duty > 0) {
      g.fillRect(a.px(t0), a.py(VOLT), a.px(t0 + s.on) - a.px(t0), a.py(0) - a.py(VOLT));
      pts.push([t0, VOLT], [t0 + s.on, VOLT]);
    }
    if (s.duty < 100) pts.push([t0 + s.on, 0], [t0 + s.period, 0]);
  }
  g.restore();
  drawLine(v, a, pts, warmColor(v), 2.6);
  if (!s.hidden) {
    drawLine(
      v,
      a,
      [
        [0, s.mean],
        [T, s.mean],
      ],
      mainColor(v),
      2.2,
      [7, 5],
    );
    text(v, v.tr('aMean'), a.area.x + a.area.w - 4, a.py(s.mean) + (s.duty > 85 ? 15 : -6), { size: 12, weight: 700, align: 'right', color: mainColor(v) });
  }
  const rows: [string, string][] = [
    [v.tr('aOn'), s.hidden ? '?' : `${ms(s.on)} ms`],
    [v.tr('aRest'), s.hidden ? '?' : `${ms(s.off)} ms`],
    [v.tr('aMean'), s.hidden ? '?' : `${v.fmt.num(s.mean, 2)} V`],
    [v.tr('aValue'), s.hidden ? '?' : String(s.value)],
  ];
  if (wide) {
    const x = r.w - 226;
    bulb(v, x + 109, top + 74, 36, s);
    text(v, v.tr('aSeen'), x + 109, top + 8, { size: 12.5, weight: 600, align: 'center', color: v.th.muted });
    const y = top + 154;
    valueRows(v, { x, y, w: 218, h: 92 }, rows, 23);
    const h = end - y - 100;
    if (h > 60) drawTile(v, { x, y: y + 100, w: 218, h: Math.min(130, h) }, 'led');
  } else {
    const y = plot.y + plot.h + 6;
    valueRows(v, { x: 12, y, w: r.w - 24, h: 92 }, rows, 23);
    const h = end - y - 98;
    if (h > 60) {
      drawTile(v, { x: 10, y: y + 98, w: r.w / 2 - 14, h: Math.min(210, h) }, 'led');
      bulb(v, r.w * 0.75, y + 98 + Math.min(210, h) / 2, Math.min(38, h / 4), s);
    }
  }
}
