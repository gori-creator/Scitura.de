/** Ansicht „Zeitleiste“: zwölf Meilensteine als Kacheln, maßstäbliche Leiste und Beschreibung. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, paragraph, text, type View } from './common';
import { EVENTS, type Era } from './history';
import { badColor, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawPicture, drawTile } from './tiles';

export interface TimeState {
  index: number;
  hidden: boolean;
}
const ERAS: readonly Era[] = ['hand', 'mech', 'elec', 'electron'];
/** Abstand zum vorigen Meilenstein in Jahren (ohne ein Jahr 0). */
export function yearsBefore(index: number): number | null {
  const [a, b] = [EVENTS[index - 1], EVENTS[index]];
  if (!a || !b) return null;
  return b.year - a.year - (a.year < 0 && b.year > 0 ? 1 : 0);
}
export function timeMessage(v: Tv, s: TimeState): Message {
  const e = EVENTS[s.index]!;
  if (s.hidden) return { text: v.tr('zAsk', { n: e.name[v.lang] }), tone: 'info' };
  const gap = yearsBefore(s.index);
  if (gap === null) return { text: v.tr('zFirst', { n: e.name[v.lang] }), tone: 'info' };
  return { text: v.tr(gap === 1 ? 'zGap1' : 'zGap', { n: e.name[v.lang], w: e.when[v.lang], k: v.fmt.num(gap > 1000 ? Math.round(gap / 100) * 100 : gap, 0), p: EVENTS[s.index - 1]!.name[v.lang] }), tone: 'info' };
}
const eraColor = (v: View, e: Era): string => [warmColor(v), mainColor(v), okColor(v), badColor(v)][ERAS.indexOf(e)]!;

export function drawTime(v: View, r: Rect, s: TimeState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('zTitle'), r.w);
  const end = footer(v, r, timeMessage(v, s));
  const cols = wide ? 6 : 4;
  const gap = 6;
  const w = (r.w - 16 - gap * (cols - 1)) / cols;
  const h = wide ? 82 : 78;
  EVENTS.forEach((e, i) => {
    const q: Rect = { x: 8 + (i % cols) * (w + gap), y: 32 + Math.floor(i / cols) * (h + gap), w, h };
    const on = i === s.index;
    const g = v.g;
    g.save();
    roundRect(g, q.x, q.y, q.w, q.h, 8);
    g.fillStyle = withAlpha(on ? mainColor(v) : v.th.text, on ? (v.th.dark ? 0.28 : 0.14) : v.th.dark ? 0.06 : 0.035);
    g.fill();
    g.strokeStyle = on ? mainColor(v) : withAlpha(v.th.text, 0.2);
    g.lineWidth = on ? 2.5 : 1;
    g.stroke();
    g.fillStyle = eraColor(v, e.era);
    g.fillRect(q.x + 6, q.y + q.h - 5, q.w - 12, 3);
    g.restore();
    drawPicture(v, { x: q.x + 4, y: q.y + 4, w: q.w - 8, h: q.h - 28 }, e.image);
    text(v, s.hidden ? '?' : shortYear(v, i), q.x + q.w / 2, q.y + q.h - 14, { size: 12, weight: 700, align: 'center', base: 'middle' });
    v.hit(`z${i}`, q, e.name[v.lang]);
  });
  let y = 32 + (EVENTS.length / cols) * (h + gap) + 4;
  if (!s.hidden) y += drawScale(v, { x: 14, y, w: r.w - 28, h: 44 }, s.index) + 6;
  const e = EVENTS[s.index]!;
  const pic = wide ? 190 : 0;
  if (wide && end - y > 60) drawTile(v, { x: r.w - pic - 8, y, w: pic, h: Math.min(170, end - y) }, e.image);
  const tw = r.w - 20 - (pic ? pic + 14 : 0);
  text(v, e.name[v.lang], 10, y + 15, { size: 15, weight: 700 });
  const era = v.tr(`era_${e.era}`);
  text(v, era, 10 + tw, y + 15, { size: 12, align: 'right', color: v.th.muted });
  y += wide ? 28 : 24;
  // Verdeckt verrät die Beschreibung das Jahr nicht: Sie enthält teils Jahreszahlen
  if (!s.hidden) y += paragraph(v, e.text[v.lang], 10, y, tw, { size: wide ? 15 : 13.5, maxLines: 7 });
  if (!wide && end - y > 90) drawTile(v, { x: 10, y: y + 8, w: r.w - 20, h: Math.min(230, end - y - 10) }, e.image);
}
/** Kurze Jahresangabe für die Kacheln. */
function shortYear(v: Tv, i: number): string {
  const e = EVENTS[i]!;
  return e.year < 0 ? e.when[v.lang].replace(/^(um|about) /, '') : String(e.year);
}
/** Leiste ab 1600 im Maßstab; Älteres steht links vor einer Lücke. */
function drawScale(v: View, r: Rect, index: number): number {
  const g = v.g;
  const [from, to] = [1600, 2025];
  const x0 = r.x + 34;
  const px = (year: number) => (year < from ? r.x + 6 : x0 + ((year - from) / (to - from)) * (r.w - 34));
  const y = r.y + 16;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(r.x, y);
  g.lineTo(r.x + 14, y);
  g.moveTo(x0 - 8, y);
  g.lineTo(r.x + r.w, y);
  g.stroke();
  g.setLineDash([2, 4]);
  g.beginPath();
  g.moveTo(r.x + 14, y);
  g.lineTo(x0 - 8, y);
  g.stroke();
  g.setLineDash([]);
  EVENTS.forEach((e, i) => {
    g.beginPath();
    g.arc(px(e.year), y, i === index ? 8 : 4.5, 0, Math.PI * 2);
    g.fillStyle = eraColor(v, e.era);
    g.fill();
    if (i === index) {
      g.strokeStyle = v.th.text;
      g.lineWidth = 2;
      g.stroke();
    }
  });
  g.restore();
  for (let year = 1600; year <= 2000; year += v.compact ? 200 : 100) {
    const w = measure(v, String(year), 11);
    text(v, String(year), Math.min(r.x + r.w - w, px(year) - w / 2), y + 24, { size: 11, color: v.th.muted });
  }
  return r.h;
}
