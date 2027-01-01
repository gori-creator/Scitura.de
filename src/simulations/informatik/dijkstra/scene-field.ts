/** Ansicht „Gelände“: Breitensuche, Dijkstra und A* auf Feldern mit verschiedenen Kosten. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { COLS, FIELD_GOAL, FIELD_START, GROUND, METHODS, parseField, ROWS, searchField, type FieldRun, type Ground, type Method } from './graph';
import { deepColor, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface FieldView {
  field: Ground[];
  method: Method;
  run: FieldRun;
  step: number;
  hidden: boolean;
}
export function fieldView(raw: string, method: Method, step: number): Omit<FieldView, 'hidden'> {
  const field = parseField(raw);
  const run = searchField(field, method);
  return { field, method, run, step: Math.min(step, run.order.length) };
}
export const fieldName = (i: number): string => `${Math.floor(i / COLS) + 1}/${(i % COLS) + 1}`;
export function fieldMessage(v: Tv, s: FieldView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const n = s.run.order.length;
  if (!s.step) return { text: v.tr('gStart'), tone: 'info' };
  if (s.step < n) return { text: v.tr(`gRun_${s.method}`, { k: s.step }), tone: 'info' };
  if (!s.run.path) return { text: v.tr('gBlocked', { k: n }), tone: 'no' };
  const best = searchField(s.field, 'dijkstra').cost;
  return { text: v.tr(s.run.cost > best ? 'gDoneDear' : 'gDone', { k: n, c: s.run.cost, b: best }), tone: s.run.cost > best ? 'no' : 'ok' };
}
export function drawField(v: View, r: Rect, s: FieldView): void {
  const wide = !v.compact;
  const { field, run } = s;
  titleRow(v, v.tr('gTitle'), r.w);
  const bottom = footer(v, r, fieldMessage(v, s));
  const cw = wide ? 64 : Math.floor((r.w - 4) / COLS);
  const ch = wide ? Math.floor((bottom - 32) / ROWS) : 49;
  const ox = wide ? 8 : (r.w - cw * COLS) / 2;
  const oy = 32;
  const seen = new Set(s.hidden ? [] : run.order.slice(0, s.step));
  const over = !s.hidden && s.step >= run.order.length;
  const g = v.g;
  const tint: Record<Ground, string> = {
    w: withAlpha(v.th.text, 0.03),
    g: withAlpha(okColor(v), v.th.dark ? 0.22 : 0.16),
    s: withAlpha(deepColor(v), v.th.dark ? 0.34 : 0.24),
    m: withAlpha(v.th.text, v.th.dark ? 0.5 : 0.62),
  };
  field.forEach((ground, i) => {
    const c: Rect = { x: ox + (i % COLS) * cw, y: oy + Math.floor(i / COLS) * ch, w: cw, h: ch };
    g.save();
    g.beginPath();
    g.rect(c.x + 1, c.y + 1, cw - 2, ch - 2);
    g.fillStyle = tint[ground];
    g.fill();
    g.strokeStyle = seen.has(i) ? mainColor(v) : withAlpha(v.th.text, 0.2);
    g.lineWidth = seen.has(i) ? 2.2 : 1;
    g.stroke();
    g.restore();
  });
  if (over && run.path) {
    g.save();
    g.strokeStyle = withAlpha(warmColor(v), v.th.dark ? 0.5 : 0.38);
    g.lineWidth = 20;
    g.lineJoin = 'round';
    g.beginPath();
    run.path.forEach((i, k) => {
      const x = ox + (i % COLS) * cw + cw / 2;
      const y = oy + Math.floor(i / COLS) * ch + ch / 2;
      if (k) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    g.stroke();
    g.restore();
  }
  field.forEach((ground, i) => {
    const c: Rect = { x: ox + (i % COLS) * cw, y: oy + Math.floor(i / COLS) * ch, w: cw, h: ch };
    const ends = i === FIELD_START || i === FIELD_GOAL;
    if (ground !== 'm' && !ends) text(v, String(GROUND[ground]), c.x + cw - 7, c.y + ch - 7, { size: 11, align: 'right', color: v.th.muted });
    if (ends) text(v, v.tr(i === FIELD_START ? 'gFrom' : 'gTo'), c.x + cw / 2, c.y + ch - 7, { size: 11, weight: 700, align: 'center', color: okColor(v) });
    if (seen.has(i)) text(v, String(run.dist[i]), c.x + cw / 2, c.y + ch / 2 - (ends ? 3 : 1), { size: 15, weight: 700, mono: true, align: 'center', base: 'middle' });
    if (!ends && !s.hidden) v.hit(`f-${i}`, c, v.tr('gCell', { f: fieldName(i), g: v.tr(`ground_${ground}`) }));
  });
  const nums = [
    { label: v.tr('gSeen'), value: s.hidden ? '?' : String(seen.size) },
    { label: v.tr('gCost'), value: over && run.path ? String(run.cost) : '?', color: warmColor(v) },
  ];
  /** Vergleich der drei Verfahren; erst sichtbar, wenn dieses zu Ende ist. */
  const compare = (x: number, y: number, w: number) => {
    heading(v, v.tr('gCompare'), x, y + 10);
    text(v, v.tr('gSeen'), x + w * 0.7, y + 10, { size: 11.5, align: 'right', color: v.th.muted });
    text(v, v.tr('gCostShort'), x + w, y + 10, { size: 11.5, align: 'right', color: v.th.muted });
    METHODS.forEach((m, i) => {
      const res = searchField(field, m);
      const yy = y + 28 + i * 19;
      const bold = m === s.method ? 700 : 400;
      text(v, v.tr(`m_${m}`), x, yy, { size: 13, weight: bold, base: 'middle' });
      text(v, over ? String(res.order.length) : '?', x + w * 0.7, yy, { size: 13, weight: bold, mono: true, align: 'right', base: 'middle' });
      text(v, over ? (res.path ? String(res.cost) : '–') : '?', x + w, yy, { size: 13, weight: bold, mono: true, align: 'right', base: 'middle' });
    });
  };
  if (!wide) {
    const y = oy + ROWS * ch + 8;
    stats(v, { x: 8, y, w: 116, h: 48 }, nums.slice(0, 1));
    compare(136, y, r.w - 144);
    const ty = y + 82;
    if (bottom - ty > 44) drawTile(v, { x: 8, y: ty, w: r.w - 16, h: bottom - ty }, 'gummistiefel');
    return;
  }
  const x = ox + COLS * cw + 16;
  const w = r.w - x - 8;
  stats(v, { x, y: 34, w, h: 54 }, nums);
  compare(x, 98, w);
  const tileH = Math.max(56, Math.min(104, bottom - 192 - 152));
  drawTile(v, { x, y: 192, w, h: tileH }, 'gummistiefel');
  const h = paragraph(v, v.tr(s.hidden ? 'thinkFirst' : `gStory_${s.method}`), x, 200 + tileH, w, { size: 13, maxLines: 5 });
  paragraph(v, v.tr('gLegend'), x, 206 + tileH + h, w, { size: 12, color: v.th.muted, maxLines: Math.max(1, Math.floor((bottom - 206 - tileH - h) / 17)) });
}
