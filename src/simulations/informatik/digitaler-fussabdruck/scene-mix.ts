/** Ansicht „Strommix“: Emissionen je Kilowattstunde seit 1990 und was sie für die Nutzung bedeuten. */
import { withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import { FIRST_YEAR, LAST_YEAR, mixOf } from './data';
import { averageYear, sumYear, type YearSum } from './model';
import { footer, kgText, legend, mainColor, stackBar, titleRow, valueRows, valueTag, warmColor, type Message, type Tv } from './parts';
import { drawAxes, ticks } from './plot';
import { drawTile } from './tiles';

export interface MixView {
  year: number;
  mix: number;
  /** Durchschnittliche Ausstattung in diesem und im ersten Jahr der Reihe. */
  now: YearSum;
  then: YearSum;
}
export interface MixState extends MixView {
  hidden: boolean;
}
export function mixView(year: number): MixView {
  const y = Math.min(LAST_YEAR, Math.max(FIRST_YEAR, Math.round(year)));
  return { year: y, mix: mixOf(y), now: sumYear(averageYear(), mixOf(y)), then: sumYear(averageYear(), mixOf(FIRST_YEAR)) };
}
export function mixMessage(v: Tv, s: MixState): Message {
  if (s.hidden) return { text: v.tr('mAsk', { y: s.year }), tone: 'info' };
  const down = 100 * (1 - s.mix / mixOf(FIRST_YEAR));
  if (down < 0.5) return { text: v.tr('mFirst', { g: s.mix }), tone: 'info' };
  return { text: v.tr('mDown', { y: s.year, g: s.mix, p: v.fmt.num(down, 0) }), tone: 'ok' };
}
const use = (s: YearSum): number => s.home + s.net;
export function drawMix(v: View, r: Rect, s: MixState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('mTitle'), r.w);
  const end = footer(v, r, mixMessage(v, s));
  const top = 30;
  const chart: Rect = { x: 6, y: top, w: r.w - 12, h: wide ? 226 : 270 };
  const a = drawAxes(v, chart, {
    x: [FIRST_YEAR - 0.5, LAST_YEAR + 0.5],
    y: [0, 800],
    xTicks: ticks(FIRST_YEAR, LAST_YEAR, wide ? 5 : 10),
    yTicks: ticks(0, 800, 200),
    xText: String,
    yText: String,
    xLabel: v.tr('mAxisX'),
    yLabel: v.tr('mAxisY'),
  });
  const g = v.g;
  const n = LAST_YEAR - FIRST_YEAR + 1;
  const bw = a.area.w / n;
  for (let i = 0; i < n; i++) {
    const year = FIRST_YEAR + i;
    const chosen = year === s.year;
    const y = a.py(s.hidden && chosen ? 800 : mixOf(year));
    const x = a.area.x + i * bw;
    if (s.hidden && chosen) {
      text(v, '?', x + bw / 2, a.area.y + a.area.h / 2, { size: 18, weight: 700, align: 'center', base: 'middle' });
      continue;
    }
    g.fillStyle = chosen ? warmColor(v) : withAlpha(mainColor(v), 0.55);
    g.fillRect(x + bw * 0.12, y, bw * 0.76, a.area.y + a.area.h - y);
  }
  // Wert als Schild über dem Balken, zuletzt gezeichnet und innerhalb der Fläche
  if (!s.hidden) {
    const right = a.area.x + (s.year - FIRST_YEAR + 0.5) * bw + 18;
    valueTag(v, String(s.mix), Math.min(a.area.x + a.area.w, Math.max(a.area.x + 38, right)), Math.max(a.area.y + 14, a.py(s.mix) - 13), warmColor(v));
  }
  // Auf dem Handy sind die Balken zu schmal zum Treffen: Die Fläche zählt als Ganzes, den Ort wertet `index.ts` aus
  v.hit('year', { x: a.area.x, y: a.area.y, w: a.area.w, h: a.area.h });
  const y0 = chart.y + chart.h + 4;
  const w = wide ? r.w - 250 : r.w - 20;
  const used = drawCompare(v, { x: 10, y: y0, w, h: end - y0 }, s);
  const t: Rect = wide ? { x: r.w - 222, y: y0, w: 214, h: end - y0 } : { x: 10, y: y0 + used + 8, w: r.w - 20, h: end - y0 - used - 8 };
  if (t.h > 60) {
    const half = (t.w - 8) / 2;
    const h = Math.min(t.h, 170);
    drawTile(v, { x: t.x, y: t.y, w: half, h }, 'kohlekraftwerk');
    drawTile(v, { x: t.x + half + 8, y: t.y, w: half, h }, 'windrad');
  }
}
/** Durchschnittliche Ausstattung: gleiche Geräte, anderer Strom. */
function drawCompare(v: View, r: Rect, s: MixState): number {
  const q = (x: string) => (s.hidden ? '?' : x);
  text(v, v.tr('mSame'), r.x, r.y + 10, { size: 12.5, weight: 700, color: v.th.muted });
  const max = s.then.total;
  const rows: [string, YearSum, boolean][] = [[String(FIRST_YEAR), s.then, s.hidden && s.year === FIRST_YEAR]];
  if (s.year !== FIRST_YEAR) rows.push([String(s.year), s.now, s.hidden]);
  rows.forEach(([name, sum, secret], i) => {
    const y = r.y + 22 + i * 24;
    text(v, name, r.x, y + 9, { size: 13, weight: 600, base: 'middle' });
    stackBar(
      v,
      { x: r.x + 42, y, w: r.w - 120, h: 18 },
      secret
        ? []
        : [
            { value: sum.made, color: warmColor(v), dash: true },
            { value: use(sum), color: mainColor(v) },
          ],
      max,
    );
    text(v, secret ? '?' : kgText(v, sum.total), r.x + r.w, y + 9, { size: 13, weight: 700, align: 'right', base: 'middle' });
  });
  legend(v, r.x + 42, r.y + 80, [
    { label: v.tr('lMade'), color: warmColor(v), dash: true },
    { label: v.tr('lUse'), color: mainColor(v) },
  ]);
  const rest = r.h - 96;
  if (rest < 22) return 94;
  const facts: [string, string][] = [[v.tr('mUse', { k: v.fmt.num(s.now.kwh, 0) }), q(kgText(v, use(s.now)))]];
  return 94 + valueRows(v, { x: r.x, y: r.y + 92, w: r.w, h: 0 }, facts, 22);
}
/** Jahr unter einem Punkt des Diagramms. */
export const yearAt = (area: Rect, x: number): number => Math.min(LAST_YEAR, Math.max(FIRST_YEAR, FIRST_YEAR + Math.floor(((x - area.x) / area.w) * (LAST_YEAR - FIRST_YEAR + 1))));
