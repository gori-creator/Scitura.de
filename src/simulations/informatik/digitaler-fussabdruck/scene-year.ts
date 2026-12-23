/** Ansicht „Mein digitales Jahr“: eigene Geräte und Dienste, alle Annahmen einstellbar. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, text, type View } from './common';
import { DEVICES, SERVICES } from './data';
import { averageTotal, isDevice, ITEM_IDS, sumYear, type ItemId, type Year, type YearSum } from './model';
import { footer, kgText, legend, mainColor, stackBar, stepper, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface YearView {
  year: Year;
  sel: ItemId;
  sum: YearSum;
  average: number;
  mix: number;
}
export interface YearState extends YearView {
  hidden: boolean;
}
export const itemName = (v: Tv, id: ItemId): string => (isDevice(id) ? DEVICES[id] : SERVICES[id]).name[v.lang];
export const itemImage = (id: ItemId) => (isDevice(id) ? DEVICES[id] : SERVICES[id]).image;
export const yearView = (year: Year, sel: ItemId, mix: number): YearView => ({ year, sel, sum: sumYear(year, mix), average: averageTotal(mix), mix });
export function yearMessage(v: Tv, s: YearState): Message {
  if (s.hidden) return { text: v.tr('yAsk'), tone: 'info' };
  if (s.sum.total < 0.05) return { text: v.tr('yEmpty'), tone: 'info' };
  const big = s.sum.biggest;
  const vars = { k: kgText(v, s.sum.total), n: itemName(v, big.id), p: v.fmt.num((100 * (big.made + big.use)) / s.sum.total, 0), a: kgText(v, s.average) };
  const q = s.sum.total / s.average;
  return { text: v.tr(q > 1.02 ? 'yAbove' : q < 0.98 ? 'yBelow' : 'yLike', vars), tone: 'info' };
}
export function drawYear(v: View, r: Rect, s: YearState): void {
  const wide = !v.compact;
  titleRow(v, `${v.tr('yTitle')}: ${s.hidden ? '?' : kgText(v, s.sum.total)}`, r.w, wide ? v.tr('yAverage', { a: s.hidden ? '?' : kgText(v, s.average) }) : '');
  const end = footer(v, r, yearMessage(v, s));
  const top = 32;
  const side = 290;
  const n = ITEM_IDS.length;
  const listW = wide ? r.w - side - 24 : r.w - 16;
  legend(v, 8, top + 6, [
    { label: v.tr('lMade'), color: warmColor(v), dash: true },
    { label: v.tr('lUse'), color: mainColor(v) },
  ]);
  const y0 = top + 18;
  const edit = wide ? 0 : 152;
  const rowH = Math.max(14, Math.min(24, (end - y0 - edit - 4) / n));
  drawList(v, { x: 8, y: y0, w: listW, h: rowH * n }, rowH, s);
  drawEditor(v, wide ? { x: r.w - side - 2, y: top, w: side - 6, h: end - top } : { x: 8, y: y0 + rowH * n + 6, w: r.w - 16, h: end - y0 - rowH * n - 6 }, s);
}
function drawList(v: View, r: Rect, rowH: number, s: YearState): void {
  const g = v.g;
  const max = Math.max(1, ...s.sum.items.map((i) => i.made + i.use));
  const nameW = v.compact ? 134 : 152;
  const valueW = 62;
  s.sum.items.forEach((it, i) => {
    const row: Rect = { x: r.x, y: r.y + i * rowH, w: r.w, h: rowH };
    const off = s.year[it.id].n === 0;
    if (it.id === s.sel) {
      g.save();
      roundRect(g, row.x - 4, row.y, row.w + 8, row.h, 5);
      g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.25 : 0.12);
      g.fill();
      g.strokeStyle = mainColor(v);
      g.stroke();
      g.restore();
    }
    const mid = row.y + rowH / 2;
    const color = off ? v.th.muted : v.th.text;
    const n = isDevice(it.id) && s.year[it.id].n > 1 ? `${s.year[it.id].n} × ` : '';
    text(v, n + itemName(v, it.id), row.x, mid, { size: v.compact ? 12 : 12.5, base: 'middle', color, weight: it.id === s.sel ? 700 : 400 });
    stackBar(
      v,
      { x: row.x + nameW, y: mid - rowH * 0.32, w: Math.max(20, row.w - nameW - valueW), h: rowH * 0.64 },
      s.hidden
        ? []
        : [
            { value: it.made, color: warmColor(v), dash: true },
            { value: it.use, color: mainColor(v) },
          ],
      max,
    );
    text(v, off ? '–' : s.hidden ? '?' : kgText(v, it.made + it.use), row.x + row.w, mid, { size: 12.5, weight: 700, align: 'right', base: 'middle', color });
    v.hit(`j${i}`, row, v.tr('tap_item', { n: itemName(v, it.id) }));
  });
}
/** Felder für den gewählten Eintrag. */
function drawEditor(v: View, r: Rect, s: YearState): void {
  const wide = !v.compact;
  const id = s.sel;
  const e = s.year[id];
  const h = 44;
  const [prev, next]: Rect[] = [
    { x: r.x, y: r.y, w: 46, h },
    { x: r.x + r.w - 46, y: r.y, w: 46, h },
  ];
  chip(v, prev!, '‹', { size: 20 });
  chip(v, next!, '›', { size: 20 });
  v.hit('prev', prev!, v.tr('yPrev'));
  v.hit('next', next!, v.tr('yNext'));
  text(v, itemName(v, id), r.x + r.w / 2, r.y + h / 2, { size: 14.5, weight: 700, align: 'center', base: 'middle' });
  let y = r.y + h + 8;
  const hw = (r.w - 8) / 2;
  if (isDevice(id)) {
    const d = DEVICES[id];
    stepper(v, { x: r.x, y, w: hw, h }, v.tr('yCount'), String(e.n), 'jn');
    stepper(v, { x: r.x + hw + 8, y, w: hw, h }, v.tr('yYears'), v.fmt.num(e.years, 1), 'jy');
    y += h + 8;
    const always = d.hours === 24;
    stepper(v, { x: r.x, y, w: hw, h }, v.tr('yHours'), d.fixed ? v.tr(always ? 'yAlways' : id === 'io' ? 'yNoPower' : 'yStandby') : v.fmt.num(e.hours, 1), 'jh', { fixed: d.fixed });
    stepper(v, { x: r.x + hw + 8, y, w: hw, h }, v.tr('yMade'), kgText(v, d.made), '', { fixed: true });
    y += h + 8;
  } else {
    const u = SERVICES[id];
    const unit = v.tr(`unit_${u.unit}`);
    stepper(v, { x: r.x, y, w: r.w, h }, unit, v.fmt.num(e.n, 1), 'jn');
    y += h + 8;
    if (u.rate > 0) text(v, v.tr('yRate', { g: v.fmt.num(u.rate, 2) }), r.x + 2, y + 10, { size: 12.5, color: v.th.muted });
    else text(v, v.tr(`note_${id}`), r.x + 2, y + 10, { size: 12.5, color: v.th.muted });
    y += 24;
  }
  const rest = r.y + r.h - y;
  if (wide && rest > 60) drawTile(v, { x: r.x, y, w: r.w, h: Math.min(200, rest - 2) }, itemImage(id));
}
