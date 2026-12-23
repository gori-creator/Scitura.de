/** Ansicht „Messreihe“: Messwerte als Liste und Diagramm, dazu auf Wunsch der wirkliche Verlauf. */
import { withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { badColor, footer, mainColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawAxes, drawDot, drawLine, ticks } from './plot';
import { clockTime, CURVE, curve, curveId, FIRST_HOUR, series, SPAN, type Series } from './signals';
import { drawTile, type ImageKey } from './tiles';

export interface LogView extends Series {
  limit: number;
  /** Ausgewählter Messwert (0-basiert). */
  sel: number;
  /** Wirklichen Verlauf zeigen. */
  real: boolean;
  /** Um so viel verfehlt die Messreihe den kleinsten oder größten wirklichen Wert. */
  gap: number;
}
export interface LogState extends LogView {
  hidden: boolean;
}
export function logView(id: string, every: number, limit: number, sel: number, real: boolean): LogView {
  const s = series(curveId(id), every, limit);
  return { ...s, limit, sel: Math.min(s.points.length, Math.max(1, Math.round(sel) || 1)) - 1, real, gap: Math.max(s.min - s.realMin, s.realMax - s.max) };
}
const deg = (v: Tv, x: number, d = 1): string => `${v.fmt.fixed(x, d)} °C`;
export function logMessage(v: Tv, s: LogState): Message {
  if (s.hidden) return { text: v.tr('mAsk', { e: s.every }), tone: 'info' };
  const vars = { n: s.points.length, a: deg(v, s.min), b: deg(v, s.max), c: deg(v, s.realMin), d: deg(v, s.realMax) };
  if (s.gap > 0.5) return { text: v.tr('mMissed', vars), tone: 'no' };
  return { text: v.tr('mGood', vars), tone: 'ok' };
}
export function drawLog(v: View, r: Rect, s: LogState): void {
  const c = CURVE[s.curve];
  titleRow(v, c.name[v.lang], r.w, v.compact ? '' : c.note[v.lang]);
  const end = footer(v, r, logMessage(v, s));
  const wide = !v.compact;
  const top = 34;
  const plot: Rect = wide ? { x: 10, y: top, w: r.w - 230, h: end - top } : { x: 6, y: top, w: r.w - 12, h: Math.max(130, (end - top) * 0.5) };
  const lo = s.curve === 'kuehlschrank' ? 2 : 12;
  const hi = s.curve === 'kuehlschrank' ? 10 : 24;
  const a = drawAxes(v, plot, {
    x: [0, SPAN],
    y: [lo, hi],
    xTicks: [0, 60, 120, 180, 240, 300, 360],
    yTicks: ticks(lo, hi, s.curve === 'kuehlschrank' ? 2 : 3),
    xText: (x) => String(FIRST_HOUR + x / 60),
    yText: (y) => v.fmt.num(y, 1),
    xLabel: v.tr('mTime'),
    yLabel: v.tr('mTemp'),
  });
  if (s.real && !s.hidden)
    drawLine(
      v,
      a,
      Array.from({ length: SPAN / 2 + 1 }, (_, i) => [2 * i, curve(s.curve, 2 * i)] as const),
      withAlpha(v.th.text, 0.45),
      2,
    );
  if (s.limit > lo && s.limit < hi) {
    drawLine(
      v,
      a,
      [
        [0, s.limit],
        [SPAN, s.limit],
      ],
      badColor(v),
      1.6,
      [6, 4],
    );
    text(v, v.tr('mLimit'), a.area.x + 4, a.py(s.limit) - 5, { size: 11.5, color: badColor(v), weight: 600 });
  }
  drawLine(
    v,
    a,
    s.points.map((p) => [p.minute, p.value] as const),
    withAlpha(mainColor(v), 0.6),
    1.6,
  );
  const cw = a.area.w / (s.points.length - 1);
  s.points.forEach((p, i) => {
    drawDot(v, a.px(p.minute), a.py(p.value), s.points.length > 40 ? 2.6 : 4.5, p.value > s.limit ? warmColor(v) : mainColor(v), i === s.sel);
    v.hit(`p${i + 1}`, { x: a.px(p.minute) - cw / 2, y: a.area.y, w: cw, h: a.area.h });
  });
  // Liste der Messwerte rund um den gewählten
  const listX = wide ? r.w - 206 : 12;
  const listY = wide ? top + 2 : plot.y + plot.h + 4;
  const listW = wide ? 198 : r.w * 0.52;
  const statH = wide ? 74 : 0;
  text(v, v.tr('mList', { n: s.points.length }), listX, listY + 11, { size: 12.5, weight: 700, color: v.th.muted });
  const rowH = 21;
  const fit = Math.max(3, Math.min(wide ? 9 : 12, Math.floor((end - listY - 20 - statH) / rowH)));
  const from = Math.max(0, Math.min(s.points.length - fit, s.sel - Math.floor(fit / 2)));
  s.points.slice(from, from + fit).forEach((p, k) => {
    const i = from + k;
    const y = listY + 18 + k * rowH;
    if (i === s.sel) {
      v.g.save();
      v.g.fillStyle = withAlpha(mainColor(v), 0.18);
      v.g.fillRect(listX - 4, y, listW + 8, rowH);
      v.g.restore();
    }
    const mid = y + rowH / 2;
    text(v, `[${i}]`, listX, mid, { size: 12, mono: true, base: 'middle', color: v.th.muted });
    text(v, clockTime(p.minute), listX + listW * 0.55, mid, { size: 12.5, base: 'middle', align: 'right' });
    text(v, v.fmt.fixed(p.value, 1), listX + listW, mid, { size: 13, weight: 700, base: 'middle', align: 'right', color: p.value > s.limit ? warmColor(v) : v.th.text });
  });
  const stats: [string, string][] = [
    [v.tr('mMean'), s.hidden ? '?' : deg(v, s.mean)],
    [v.tr('mAbove'), s.hidden ? '?' : String(s.above)],
  ];
  const statX = wide ? listX : r.w * 0.6;
  const statW = wide ? listW : r.w * 0.4 - 10;
  let y = wide ? listY + 24 + fit * rowH : listY;
  for (const [name, value] of stats) {
    text(v, name, statX, y + 11, { size: 12, color: v.th.muted });
    text(v, value, statX + (wide ? statW : 0), y + (wide ? 11 : 28), { size: 14, weight: 700, align: wide ? 'right' : 'left' });
    y += wide ? 20 : 38;
  }
  const h = end - y - 4;
  if (h > 44) drawTile(v, { x: statX, y: y + 4, w: statW, h: Math.min(wide ? 130 : 190, h) }, c.image as ImageKey);
}
