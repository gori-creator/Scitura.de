/** Ansicht „Messwert als Zahl“: Größe → Spannung → Zahl, je nach Bits in feinen oder groben Stufen. */
import type { Rect } from '../../../sim-core';
import type { View } from './common';
import { footer, mainColor, titleRow, valueRows, warmColor, type Message, type Tv } from './parts';
import { drawAxes, drawDot, drawLine, strips } from './plot';
import { reading, SENSOR, sensorId, type Reading } from './signals';
import { drawTile, type ImageKey } from './tiles';

export interface SensorState extends Reading {
  share: number;
  hidden: boolean;
}
export const sensorView = (sensor: string, share: number, bits: number): Omit<SensorState, 'hidden'> => ({ ...reading(sensorId(sensor), share, bits), share });
/** Wert mit Einheit; Prozent im Englischen ohne Zwischenraum. */
export const amount = (v: Tv, s: Pick<Reading, 'sensor'>, x: number, d = 1): string => {
  const { unit } = SENSOR[s.sensor];
  return unit === '%' ? v.tr('pct', { n: v.fmt.num(x, d) }) : `${v.fmt.num(x, d)}${unit === '°' ? '' : ' '}${unit}`;
};
export function sensorMessage(v: Tv, s: SensorState): Message {
  if (s.hidden) return { text: v.tr('sAsk', { x: amount(v, s, s.real), n: s.bits }), tone: 'info' };
  const vars = { x: amount(v, s, s.real), z: s.number, m: s.levels - 1, n: s.bits, w: amount(v, s, s.step, 2) };
  return { text: v.tr(s.bits <= 3 ? 'sCoarse' : 'sFine', vars), tone: s.bits <= 3 ? 'no' : 'ok' };
}
export function drawSensor(v: View, r: Rect, s: SensorState): void {
  const sen = SENSOR[s.sensor];
  titleRow(v, `${sen.name[v.lang]}: ${v.tr('sTitle')}`, r.w);
  const end = footer(v, r, sensorMessage(v, s));
  const wide = !v.compact;
  const top = 34;
  const plot: Rect = wide ? { x: 10, y: top, w: r.w - 270, h: end - top } : { x: 6, y: top, w: r.w - 12, h: Math.max(120, (end - top) * 0.52) };
  const max = s.levels - 1;
  const { lo, hi } = sen;
  const a = drawAxes(v, plot, {
    x: [lo, hi],
    y: [0, max * 1.04],
    xTicks: [0, 0.25, 0.5, 0.75, 1].map((q) => lo + q * (hi - lo)),
    yTicks: max <= 7 ? Array.from({ length: max + 1 }, (_, i) => i) : [0, Math.round(max / 2), max],
    xText: (x) => v.fmt.num(x, 1),
    yText: String,
    xLabel: `${v.tr('sReal')} (${sen.unit})`,
    yLabel: v.tr('sNumber'),
  });
  if (!s.hidden) {
    const pts: [number, number][] = [];
    for (let k = 0; k < s.levels; k++) pts.push([lo + k * s.step, k], [lo + (k + 1) * s.step, k]);
    drawLine(v, a, pts, mainColor(v), 2.2);
    drawLine(
      v,
      a,
      [
        [s.real, 0],
        [s.real, s.number],
        [lo, s.number],
      ],
      warmColor(v),
      2,
      [5, 4],
    );
    drawDot(v, a.px(s.real), a.py(s.number), 6, warmColor(v));
  } else drawDot(v, a.px(s.real), a.py(0), 6, warmColor(v));
  strips(v, a.area, 21, (k) => `x${k * 5}`);
  const rows: [string, string][] = [
    [v.tr('sReal'), amount(v, s, s.real)],
    [v.tr('sVolt'), `${v.fmt.num(s.volt, 2)} V`],
    [v.tr('sNumber'), s.hidden ? '?' : String(s.number)],
    [v.tr('sRange'), s.hidden ? '?' : `0–${max}`],
    [v.tr('sStep'), s.hidden ? '?' : amount(v, s, s.step, 2)],
    [v.tr('sBack'), s.hidden ? '?' : amount(v, s, s.back, 1)],
  ];
  const image = sen.image as ImageKey;
  if (wide) {
    const x = r.w - 246;
    valueRows(v, { x, y: top + 4, w: 238, h: 150 }, rows, 25);
    const y = top + 166;
    if (end - y > 60) drawTile(v, { x, y, w: 238, h: Math.min(170, end - y) }, image);
  } else {
    const y = plot.y + plot.h + 4;
    valueRows(v, { x: 12, y, w: r.w - 24, h: 132 }, rows, 22);
    const h = end - y - 138;
    if (h > 50) drawTile(v, { x: 12, y: y + 138, w: r.w - 24, h: Math.min(170, h) }, image);
  }
}
