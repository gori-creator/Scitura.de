/** Ansicht „Diagramm“: Dieselben Daten als Säulen, Linie oder Kreis. */
import { withAlpha, type Rect } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { text, type View } from './common';
import { valueText, type Format } from './data';
import { drawGrid } from './grid';
import { footer, panel, titleRow, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export const CHARTS = ['saeulen', 'linie', 'kreis'] as const;
export type Chart = (typeof CHARTS)[number];
/** Wie gut passt die Art? Begründungen stehen in den Texten `fit_…`. */
export type Fit = 'good' | 'fair' | 'poor';
export interface DataSet {
  names: readonly Txt[];
  values: readonly number[];
  format: Format;
  fit: Record<Chart, Fit>;
  photo: ImageKey;
}
export const DATA = {
  geld: { names: [txt('Essen', 'Food'), txt('Kino', 'Cinema'), txt('Bücher', 'Books'), txt('Sparen', 'Savings')], values: [8, 12, 4, 16], format: 'eur', fit: { saeulen: 'fair', linie: 'poor', kreis: 'good' }, photo: 'sparschwein' },
  wetter: { names: [txt('Mo', 'Mon'), txt('Di', 'Tue'), txt('Mi', 'Wed'), txt('Do', 'Thu'), txt('Fr', 'Fri')], values: [14, 17, 21, 19, 12], format: 'plain', fit: { saeulen: 'fair', linie: 'good', kreis: 'poor' }, photo: 'thermometer' },
  buecher: { names: ['7a', '7b', '7c', '7d'].map((s) => txt(s, s)), values: [24, 27, 21, 26], format: 'plain', fit: { saeulen: 'good', linie: 'poor', kreis: 'fair' }, photo: 'regal' },
} as const satisfies Record<string, DataSet>;
export type DataId = keyof typeof DATA;
export const DATA_IDS = Object.keys(DATA) as DataId[];
export const VALUE_MAX = 30;

export interface ChartView {
  id: DataId;
  set: DataSet;
  values: readonly number[];
  chart: Chart;
  /** Beginnt die Achse bei 0? */
  zero: boolean;
  row: number;
  hidden: boolean;
}
/** Werte aus der Adresse („8-12-4-16“); Fehlendes kommt aus den Vorgaben. */
export function readValues(code: string, id: DataId): number[] {
  const list = code.split('-');
  return DATA[id].values.map((x, i) => {
    const n = /^\d{1,2}$/.test(list[i] ?? '') ? Number(list[i]) : x;
    return Math.min(VALUE_MAX, n);
  });
}
export function writeValue(code: string, id: DataId, i: number, x: number): string {
  const list = readValues(code, id);
  list[i] = Math.max(0, Math.min(VALUE_MAX, Math.round(x)));
  return list.every((n, k) => n === DATA[id].values[k]) ? '' : list.join('-');
}
export const dataOf = (id: string): DataId => DATA_IDS.find((k) => k === id) ?? 'geld';
export function chartView(idRaw: string, chart: string, code: string, row: number, zero: boolean): Omit<ChartView, 'hidden'> {
  const id = dataOf(idRaw);
  const values = readValues(code, id);
  return { id, set: DATA[id], values, chart: CHARTS.find((c) => c === chart) ?? 'saeulen', zero, row: Math.max(1, Math.min(values.length, Math.floor(row) || 1)) };
}
/** Untere Grenze der Achse: 0 oder knapp unter dem kleinsten Wert. */
export const axisStart = (s: Pick<ChartView, 'values' | 'zero'>): number => (s.zero ? 0 : Math.max(0, Math.min(...s.values) - 2));
export const share = (s: Pick<ChartView, 'values'>, i: number): number => {
  const sum = s.values.reduce((a, b) => a + b, 0);
  return sum ? s.values[i]! / sum : 0;
};
/** Wie viel Mal so hoch die höchste Säule neben der niedrigsten aussieht. */
export function looks(s: Pick<ChartView, 'values' | 'zero'>): number | null {
  const low = Math.min(...s.values) - axisStart(s);
  return low > 0 ? (Math.max(...s.values) - axisStart(s)) / low : null;
}
export function chartMessage(v: Tv, s: ChartView): Message {
  if (s.hidden) return { text: v.tr('cAsk'), tone: 'info' };
  const f = looks(s);
  const real = looks({ values: s.values, zero: true });
  if (s.chart === 'saeulen' && !s.zero && f && real && f - real > 0.05) return { text: v.tr('cCut', { a: v.fmt.num(f, 1), b: v.fmt.num(real, 1) }), tone: 'no' };
  const fit = s.set.fit[s.chart];
  return { text: v.tr(`fit_${s.id}_${s.chart}`), tone: fit === 'good' ? 'ok' : fit === 'fair' ? 'info' : 'no' };
}
const seriesColor = (v: View, i: number): string => v.th.series[i % 5]!;
export function drawChart(v: View, r: Rect, s: ChartView): void {
  const { tr } = v;
  titleRow(v, tr('cTitle'), r.w, tr(`data_${s.id}`));
  const bottom = footer(v, r, chartMessage(v, s));
  const wide = !v.compact;
  const n = s.values.length;
  const gw = wide ? 250 : r.w - 16;
  const rowH = 46;
  const gh = 24 + rowH * (n + 1);
  const area: Rect = wide ? { x: gw + 24, y: 34, w: r.w - gw - 32, h: bottom - 34 } : { x: 8, y: 34 + gh + 10, w: r.w - 16, h: bottom - 44 - gh };
  drawGrid(
    v,
    { x: 8, y: 34, w: gw, h: gh },
    {
      cols: 2,
      rows: n + 1,
      selected: `B${s.row + 1}`,
      tap: (key) => (key[1] === '1' ? null : tr('labValue', { n: s.set.names[Number(key[1]) - 2]![v.lang] })),
      cell: (key) => {
        const i = Number(key[1]) - 2;
        if (i < 0) return { text: tr(key[0] === 'A' ? `cName_${s.id}` : `cValue_${s.id}`), bold: true };
        return key[0] === 'A' ? { text: s.set.names[i]![v.lang] } : { text: valueText(s.values[i]!, v.fmt, v.lang, s.set.format), right: true };
      },
    },
  );
  if (wide) {
    const y = 34 + gh + 12;
    if (bottom - y > 60) drawTile(v, { x: 8, y, w: gw, h: bottom - y }, s.set.photo, tr(`cap_${s.set.photo}`));
  }
  panel(v, area);
  const inner: Rect = { x: area.x + 10, y: area.y + 10, w: area.w - 20, h: area.h - 20 };
  if (s.chart === 'kreis') drawPie(v, inner, s);
  else drawAxes(v, inner, s);
}
function drawAxes(v: View, r: Rect, s: ChartView): void {
  const g = v.g;
  const base = axisStart(s);
  const top = Math.max(base + 5, Math.ceil(Math.max(...s.values) / 5) * 5);
  const x0 = r.x + 30;
  const y0 = r.y + r.h - 24;
  const h = Math.max(20, y0 - r.y - 16);
  const cw = (r.x + r.w - x0) / s.values.length;
  const yOf = (x: number) => y0 - ((x - base) / (top - base)) * h;
  g.save();
  for (let t = Math.ceil(base / 5) * 5; t <= top; t += 5) {
    g.strokeStyle = withAlpha(v.th.text, 0.15);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x0, yOf(t));
    g.lineTo(r.x + r.w, yOf(t));
    g.stroke();
    text(v, String(t), x0 - 6, yOf(t), { size: 12, align: 'right', base: 'middle', color: v.th.muted });
  }
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x0, r.y + 6);
  g.lineTo(x0, y0);
  g.lineTo(r.x + r.w, y0);
  g.stroke();
  if (base > 0) text(v, String(base), x0 - 6, y0, { size: 12, weight: 700, align: 'right', base: 'middle' });
  const px = (i: number) => x0 + (i + 0.5) * cw;
  if (s.chart === 'linie') {
    g.strokeStyle = seriesColor(v, 0);
    g.lineWidth = 3;
    g.beginPath();
    s.values.forEach((x, i) => (i ? g.lineTo(px(i), yOf(x)) : g.moveTo(px(i), yOf(x))));
    g.stroke();
  }
  s.values.forEach((x, i) => {
    const on = i === s.row - 1;
    g.fillStyle = withAlpha(seriesColor(v, 0), on ? 1 : 0.65);
    if (s.chart === 'saeulen') g.fillRect(px(i) - cw * 0.32, yOf(x), cw * 0.64, Math.max(0, y0 - yOf(x)));
    else {
      g.beginPath();
      g.arc(px(i), yOf(x), on ? 7 : 5, 0, Math.PI * 2);
      g.fill();
    }
    text(v, v.fmt.num(x, 0), px(i), yOf(x) - (s.chart === 'linie' ? 12 : 6), { size: 13, weight: on ? 700 : 500, align: 'center' });
    text(v, s.set.names[i]![v.lang], px(i), y0 + 17, { size: 12.5, weight: on ? 700 : 500, align: 'center' });
  });
  g.restore();
}
function drawPie(v: View, r: Rect, s: ChartView): void {
  const g = v.g;
  const wide = r.w > 330;
  const legendW = wide ? 150 : 128;
  const rad = Math.max(10, Math.min((r.w - legendW) / 2, r.h / 2) - 8);
  const cx = r.x + (r.w - legendW) / 2;
  const cy = r.y + r.h / 2;
  let a = -Math.PI / 2;
  s.values.forEach((_, i) => {
    const part = share(s, i) * Math.PI * 2;
    const on = i === s.row - 1;
    const m = a + part / 2;
    g.save();
    g.beginPath();
    g.moveTo(cx, cy);
    g.arc(cx, cy, rad, a, a + part);
    g.closePath();
    g.fillStyle = withAlpha(seriesColor(v, i), 0.75);
    g.fill();
    g.strokeStyle = on ? v.th.text : v.th.bg;
    g.lineWidth = on ? 3 : 2;
    g.stroke();
    g.restore();
    // Nummer im Stück und in der Liste, damit die Farbe nicht allein trägt
    if (part > 0.3) text(v, String(i + 1), cx + Math.cos(m) * rad * 0.68, cy + Math.sin(m) * rad * 0.68, { size: 14, weight: 700, align: 'center', base: 'middle' });
    a += part;
  });
  const x = r.x + r.w - legendW + 6;
  const y0 = cy - (s.values.length * 26) / 2;
  s.values.forEach((_, i) => {
    const y = y0 + i * 26 + 13;
    g.fillStyle = withAlpha(seriesColor(v, i), 0.75);
    g.fillRect(x, y - 8, 16, 16);
    text(v, String(i + 1), x + 8, y, { size: 12, weight: 700, align: 'center', base: 'middle' });
    text(v, `${s.set.names[i]![v.lang]} ${v.fmt.num(share(s, i) * 100, 0)}${v.lang === 'en' ? '' : ' '}%`, x + 22, y, { size: 13, weight: i === s.row - 1 ? 700 : 500, base: 'middle' });
  });
}
