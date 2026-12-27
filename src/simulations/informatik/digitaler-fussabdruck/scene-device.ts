/** Ansicht „Herstellung und Nutzung“: Summe der Emissionen über zwölf Jahre für zwei Nutzungsdauern. */
import { type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { DEVICES } from './data';
import { SPAN, stairs, type DeviceView, type Plan } from './model';
import { badColor, footer, kgText, mainColor, stepper, titleRow, valueTag, type Message, type Tv } from './parts';
import { drawAxes, drawLine, ticks } from './plot';
import { drawTile } from './tiles';

export interface DeviceState extends DeviceView {
  hidden: boolean;
  mix: number;
}
const years = (v: Tv, x: number): string => v.tr(x === 1 ? 'dYear1' : 'dYears', { n: v.fmt.num(x, 1) });
export function deviceMessage(v: Tv, s: DeviceState): Message {
  if (s.hidden) return { text: v.tr('dAsk', { a: years(v, s.a.years), b: years(v, s.b.years) }), tone: 'info' };
  const diff = s.a.total - s.b.total;
  const p = v.fmt.num(s.share, 0);
  if (Math.abs(diff) < 0.05) return { text: v.tr(s.a.years === s.b.years ? (s.a.bought === 1 ? 'dSame1' : 'dSame') : 'dEqual', { p, n: s.a.bought }), tone: 'info' };
  const [longer, shorter] = s.a.years > s.b.years ? [s.a, s.b] : [s.b, s.a];
  const fresh = shorter.bought - longer.bought;
  return { text: v.tr('dSave', { l: years(v, longer.years), s: years(v, shorter.years), k: kgText(v, Math.abs(diff)), n: fresh === 1 ? v.tr('dNew1') : v.tr('dNews', { n: fresh }), p }), tone: 'ok' };
}
/** Runde Achsenschritte: höchstens sechs Marken. */
export function niceStep(max: number): number {
  const raw = Math.max(1e-6, max) / 5;
  const p = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 5, 10].find((m) => m * p >= raw - 1e-9) ?? 10) * p;
}
export function drawDevice(v: View, r: Rect, s: DeviceState): void {
  const wide = !v.compact;
  const d = DEVICES[s.device];
  titleRow(v, `${v.tr('dTitle')}: ${d.name[v.lang]}`, r.w);
  const end = footer(v, r, deviceMessage(v, s));
  const top = 30;
  const side = 300;
  const chart: Rect = wide ? { x: 6, y: top, w: r.w - side - 16, h: end - top } : { x: 4, y: top, w: r.w - 8, h: Math.max(120, (end - top) * 0.4) };
  drawChart(v, chart, s);
  const x = wide ? r.w - side : 10;
  const w = wide ? side - 8 : r.w - 20;
  let y = wide ? top + 6 : chart.y + chart.h + 6;
  const sw = (w - 8) / 2;
  const sh = wide ? 42 : 46;
  stepper(v, { x, y, w: sw, h: sh }, v.tr('dNewA'), years(v, s.a.years), 'ga', { color: badColor(v) });
  stepper(v, { x: x + sw + 8, y, w: sw, h: sh }, v.tr('dNewB'), years(v, s.b.years), 'gb', { color: mainColor(v) });
  y += sh + 8;
  y += drawTable(v, { x, y, w, h: 0 }, s) + 10;
  if (end - y > 50) {
    const q: Rect = { x, y, w, h: Math.min(170, end - y - 4) };
    drawTile(v, q, d.image);
    v.hit('gd', q, v.tr('tap_gd', { n: d.name[v.lang] }));
  }
}
function drawChart(v: View, r: Rect, s: DeviceState): void {
  const made = DEVICES[s.device].made;
  // Verdeckt darf die Skala nichts verraten: Sie reicht dann nur bis zur ersten Stufe
  const top = s.hidden ? made * 2 : Math.max(s.a.total, s.b.total) * 1.04;
  const step = niceStep(top);
  const a = drawAxes(v, r, {
    x: [0, SPAN],
    y: [0, top],
    xTicks: ticks(0, SPAN, v.compact ? 3 : 2),
    yTicks: ticks(0, top, step),
    xText: (x) => String(x),
    yText: (y) => v.fmt.num(y, 1),
    xLabel: v.tr('dAxisX'),
    yLabel: v.tr('dAxisY'),
  });
  if (s.hidden) {
    text(v, '?', a.area.x + a.area.w / 2, a.area.y + a.area.h / 2, { size: 40, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    return;
  }
  const same = s.a.years === s.b.years;
  drawLine(v, a, stairs(made, s.b), mainColor(v), same ? 6 : 3);
  drawLine(v, a, stairs(made, s.a), badColor(v), 2.6, [7, 4]);
  // Endwerte mit Hintergrund, deutlich unter der Linie
  const label = (p: Plan, color: string) => {
    // Nur wenn rechts der letzten Stufe Platz ist, sonst läge das Schild auf der Linie (die Tabelle nennt den Wert auch)
    const lastStep = Math.floor((SPAN - 1e-9) / p.years) * p.years;
    const room = a.px(SPAN) - a.px(lastStep) - 8;
    if (measure(v, kgText(v, p.total), 13, 700) + 10 > room) return;
    valueTag(v, kgText(v, p.total), a.area.x + a.area.w - 4, a.py(p.total) + 36, color);
  };
  if (!same) label(s.a, badColor(v));
  label(s.b, mainColor(v));
}
function drawTable(v: View, r: Rect, s: DeviceState): number {
  const q = (x: string) => (s.hidden ? '?' : x);
  const rows: [string, string, string][] = [
    [v.tr('dMadeYear'), q(kgText(v, s.a.madeYear)), q(kgText(v, s.b.madeYear))],
    [v.tr('dUseYear'), q(kgText(v, s.a.useYear)), q(kgText(v, s.b.useYear))],
    [v.tr('dBought'), q(String(s.a.bought)), q(String(s.b.bought))],
    [v.tr('dSum'), q(kgText(v, s.a.total)), q(kgText(v, s.b.total))],
  ];
  const rowH = v.compact ? 21 : 23;
  const [xa, xb] = [r.x + r.w * 0.76, r.x + r.w];
  text(v, v.tr('dMade', { k: kgText(v, DEVICES[s.device].made) }), r.x, r.y + rowH / 2, { size: 12.5, base: 'middle' });
  text(v, v.tr('dPower', { k: v.fmt.num(s.kwh, 1) }), r.x, r.y + rowH * 1.5, { size: 12.5, base: 'middle' });
  rows.forEach(([name, a, b], i) => {
    const y = r.y + (i + 2.7) * rowH;
    text(v, name, r.x, y, { size: 12.5, base: 'middle', color: v.th.muted });
    text(v, a, xa, y, { size: 12.5, weight: 700, align: 'right', base: 'middle', color: badColor(v) });
    text(v, b, xb, y, { size: 12.5, weight: 700, align: 'right', base: 'middle', color: mainColor(v) });
  });
  return rowH * 6.3;
}
