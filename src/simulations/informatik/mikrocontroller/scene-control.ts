/** Ansicht „Steuern und Regeln“: Heizung nach der Uhr oder nach der gemessenen Temperatur. */
import { withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { ceiling, MINUTES, simulate, WINDOW, type Room } from './control';
import { arrow, box, centered, deepColor, footer, mainColor, okColor, titleRow, valueRows, warmColor, type Message, type Tv } from './parts';
import { drawAxes, drawLine, ticks } from './plot';
import { drawTile } from './tiles';

export interface ControlState extends Room {
  hidden: boolean;
}
export const controlView = simulate;
const deg = (v: Tv, x: number): string => `${v.fmt.fixed(x, 1)} °C`;
export function controlMessage(v: Tv, s: ControlState): Message {
  if (s.hidden) return { text: v.tr(s.window ? 'rAskWindow' : 'rAsk'), tone: 'info' };
  const vars = { a: deg(v, s.min), b: deg(v, s.max), k: s.switches, c: deg(v, ceiling(s.outside)), t: v.fmt.num(s.target, 1) };
  if (s.mode === 'steuern') return { text: v.tr(s.window ? 'rClockWindow' : 'rClock', vars), tone: s.window ? 'no' : 'info' };
  if (ceiling(s.outside) <= s.target - s.gap / 2) return { text: v.tr('rWeak', vars), tone: 'no' };
  if (s.switches > 60) return { text: v.tr('rFlutter', vars), tone: 'no' };
  return { text: v.tr(s.window ? 'rHoldWindow' : 'rHold', vars), tone: 'ok' };
}
/** Wirkungskette (Steuern) oder Regelkreis mit Rückmeldung (Regeln). */
function drawLoop(v: View, r: Rect, s: ControlState): void {
  const names = s.mode === 'steuern' ? ['rNClock', 'rNHeat', 'rNRoom'] : ['rNCompare', 'rNHeat', 'rNRoom'];
  const gap = 22;
  const w = (r.w - 2 * gap) / 3;
  const h = Math.min(38, r.h - 20);
  names.forEach((key, i) => {
    const q: Rect = { x: r.x + i * (w + gap), y: r.y, w, h };
    box(v, q, [mainColor(v), warmColor(v), okColor(v)][i]!);
    centered(v, v.tr(key), q, { size: 12, weight: 600 });
    if (i) arrow(v, [q.x - gap + 2, q.y + h / 2], [q.x - 1, q.y + h / 2], v.th.muted, false);
  });
  if (s.mode === 'steuern') return;
  // Rückmeldung: Der Messwert geht zurück zum Vergleich
  const g = v.g;
  const y = r.y + h + 12;
  const x1 = r.x + r.w - w / 2;
  const x0 = r.x + w / 2;
  g.save();
  g.strokeStyle = deepColor(v);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x1, r.y + h);
  g.lineTo(x1, y);
  g.lineTo(x0, y);
  g.stroke();
  g.restore();
  arrow(v, [x0, y], [x0, r.y + h + 1], deepColor(v), false);
  text(v, v.tr('rFeedback'), r.x + r.w / 2, y + 13, { size: 11.5, align: 'center', color: v.th.muted });
}
export function drawControl(v: View, r: Rect, s: ControlState): void {
  titleRow(v, v.tr(s.mode === 'steuern' ? 'rTitleClock' : 'rTitleLoop'), r.w);
  const end = footer(v, r, controlMessage(v, s));
  const wide = !v.compact;
  const top = 34;
  const loopH = 68;
  const plot: Rect = wide ? { x: 10, y: top, w: r.w - 270, h: end - top - 22 } : { x: 6, y: top + loopH, w: r.w - 12, h: Math.max(120, (end - top - loopH) * 0.56) };
  // Verdeckt richtet sich die Achse nicht nach dem Verlauf
  const all = s.hidden ? [s.target] : [...s.temp, s.target];
  const lo = Math.min(12, Math.floor(Math.min(...all) / 4) * 4);
  const hi = Math.max(24, Math.ceil(Math.max(...all) / 4) * 4);
  const a = drawAxes(v, plot, {
    x: [0, MINUTES],
    y: [lo, hi],
    xTicks: [0, 30, 60, 90, 120, 150, 180],
    yTicks: ticks(lo, hi, 4),
    xText: String,
    yText: (y) => v.fmt.num(y, 1),
    xLabel: v.tr('rTime'),
    yLabel: v.tr('mTemp'),
  });
  const g = v.g;
  if (s.window) {
    g.save();
    g.fillStyle = withAlpha(mainColor(v), 0.13);
    g.fillRect(a.px(WINDOW[0]), a.area.y, a.px(WINDOW[1]) - a.px(WINDOW[0]), a.area.h);
    g.restore();
    text(v, v.tr('rOpen'), a.px((WINDOW[0] + WINDOW[1]) / 2), a.area.y + 11, { size: 11.5, align: 'center', color: v.th.muted });
  }
  if (s.mode === 'regeln') {
    g.save();
    g.fillStyle = withAlpha(okColor(v), 0.22);
    const y1 = a.py(s.target + Math.max(0.05, s.gap / 2));
    g.fillRect(a.area.x, y1, a.area.w, a.py(s.target - Math.max(0.05, s.gap / 2)) - y1);
    g.restore();
    text(v, v.tr('rTarget'), a.area.x + a.area.w - 4, a.py(s.target + s.gap / 2) - 5, { size: 11.5, align: 'right', weight: 600, color: okColor(v) });
  }
  if (!s.hidden) {
    drawLine(
      v,
      a,
      s.temp.map((t, i) => [i, t] as const),
      deepColor(v),
      2.4,
    );
    // Heizung an: Balken direkt über der Zeitachse
    g.save();
    g.fillStyle = warmColor(v);
    const w = a.area.w / MINUTES;
    s.on.forEach((on, i) => on && g.fillRect(a.area.x + i * w, a.area.y + a.area.h - 7, w + 0.3, 7));
    g.restore();
    text(v, v.tr('rOn'), a.area.x + 5, a.area.y + a.area.h - 12, { size: 11.5, weight: 600, color: warmColor(v) });
  } else text(v, '?', a.area.x + a.area.w / 2, a.area.y + a.area.h / 2, { size: 40, weight: 700, align: 'center', base: 'middle' });
  const q = (x: string) => (s.hidden ? '?' : x);
  const rows: [string, string][] = [
    [v.tr('rMin'), q(deg(v, s.min))],
    [v.tr('rMax'), q(deg(v, s.max))],
    [v.tr('rMean'), q(deg(v, s.mean))],
    [v.tr('rSwitch'), q(String(s.switches))],
    [v.tr('rHeat'), q(`${s.heating} min`)],
  ];
  if (wide) {
    const x = r.w - 246;
    drawLoop(v, { x, y: top + 4, w: 238, h: loopH }, s);
    valueRows(v, { x, y: top + 84, w: 238, h: 120 }, rows, 23);
    const y = top + 208;
    if (end - y > 60) drawTile(v, { x, y, w: 238, h: Math.min(170, end - y) }, 'hausheizung');
  } else {
    drawLoop(v, { x: 10, y: top, w: r.w - 20, h: loopH }, s);
    const y = plot.y + plot.h + 4;
    valueRows(v, { x: 12, y, w: r.w - 24, h: 110 }, rows, 21);
    const h = end - y - 112;
    if (h > 50) drawTile(v, { x: 12, y: y + 110, w: r.w - 24, h: Math.min(120, h) }, 'hausheizung');
  }
}
