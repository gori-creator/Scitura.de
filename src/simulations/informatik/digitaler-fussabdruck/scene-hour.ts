/** Ansicht „Eine Stunde Streaming“: Weg der Daten mit den Emissionen jeder Station. */
import { type Rect } from '../../../sim-core';
import { chip, heading, text, type View } from './common';
import { DEVICES, NET_IDS, NETS } from './data';
import { PART_IDS, type Hour, type PartId } from './model';
import { deepColor, footer, gText, kgText, mainColor, okColor, badColor, stackBar, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface HourState extends Hour {
  hidden: boolean;
  withMade: boolean;
  mix: number;
}
export function hourMessage(v: Tv, s: HourState): Message {
  if (s.hidden) return { text: v.tr('hAsk'), tone: 'info' };
  if (s.parts.net === null) return { text: v.tr('hNoValue'), tone: 'no' };
  if (s.total === 0) return { text: v.tr('hZero'), tone: 'info' };
  const p = v.fmt.num((100 * (s.parts[s.biggest] ?? 0)) / s.total, 0);
  const vars = { p, g: gText(v, s.total) };
  if (s.net === 'g3' && s.biggest === 'net') return { text: v.tr('hOld', vars), tone: 'no' };
  return { text: v.tr(`hBig_${s.biggest}`, vars), tone: 'info' };
}
export const partColor = (v: View, id: PartId): string => ({ centre: deepColor(v), net: badColor(v), router: okColor(v), device: mainColor(v), made: warmColor(v) })[id];
/** Wert einer Station; fehlende Angaben stehen als Text da. */
export function partText(v: Tv, s: HourState, id: PartId): string {
  if (s.hidden) return '?';
  const x = s.parts[id];
  if (x === null) return v.tr(id === 'centre' ? 'hMissing' : 'hNone');
  if (id === 'made' && !s.withMade) return v.tr('hOff');
  if (id === 'router' && x === 0) return v.tr('hNotUsed');
  return gText(v, x);
}
export function drawHour(v: View, r: Rect, s: HourState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('hTitle'), r.w, wide ? v.tr(`src_${s.source}`) : '');
  const end = footer(v, r, hourMessage(v, s));
  const dev = DEVICES[s.device];
  const net = NETS[s.net];
  // Weg der Daten als vier Bilder
  const stops: { id: PartId; image: ImageKey; name: string; short: string; tap?: string }[] = [
    { id: 'centre', image: 'rechenzentrum', name: v.tr('p_centre'), short: v.tr('s_centre') },
    { id: 'net', image: net.image, name: net.name[v.lang], short: net.name[v.lang], tap: 'net' },
    { id: 'router', image: 'router', name: v.tr('p_router'), short: v.tr('s_router') },
    { id: 'device', image: dev.image, name: dev.name[v.lang], short: v.tr(`s_${s.device}`), tap: 'device' },
  ];
  const shown = net.mobile ? stops.filter((x) => x.id !== 'router') : stops;
  const top = 34;
  const gap = wide ? 26 : 8;
  const tw = (r.w - 16 - gap * (shown.length - 1)) / shown.length;
  const th = wide ? 118 : 120;
  shown.forEach((x, i) => {
    const q: Rect = { x: 8 + i * (tw + gap), y: top, w: tw, h: th };
    drawTile(v, q, x.image, wide ? x.name : x.short);
    if (wide && i) text(v, '→', q.x - gap / 2, top + (th - 22) / 2, { size: 18, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    if (x.tap) v.hit(x.tap, q, v.tr(`tap_${x.tap}`, { n: x.name }));
  });
  // Netze zum Umschalten
  let y = top + th + 10;
  heading(v, v.tr('hNets'), 8, y + 9);
  y += 16;
  const cw = (r.w - 16 - 6 * (NET_IDS.length - 1)) / NET_IDS.length;
  const ch = wide ? 32 : 44;
  NET_IDS.forEach((id, i) => {
    const q: Rect = { x: 8 + i * (cw + 6), y, w: cw, h: ch };
    chip(v, q, NETS[id].name[v.lang], { active: id === s.net, size: wide ? 13 : 12 });
    v.hit(`n${i}`, q, NETS[id].name[v.lang]);
  });
  y += ch + (wide ? 12 : 14);
  drawRows(v, { x: 8, y, w: r.w - 16, h: end - y }, s);
}
function drawRows(v: View, r: Rect, s: HourState): void {
  const wide = !v.compact;
  const totalH = wide ? 34 : 62;
  const rowH = Math.max(18, Math.min(wide ? 32 : 54, (r.h - totalH) / PART_IDS.length));
  const max = Math.max(1, ...PART_IDS.map((id) => s.parts[id] ?? 0));
  const nameW = wide ? 190 : 0;
  const valueW = wide ? 150 : 0;
  PART_IDS.forEach((id, i) => {
    const y = r.y + i * rowH;
    const color = partColor(v, id);
    const value = partText(v, s, id);
    const mid = wide ? y + rowH / 2 : y + 11;
    text(v, v.tr(`r_${id}`), r.x, mid, { size: 13, base: 'middle' });
    text(v, value, r.x + r.w, mid, { size: 13.5, weight: 700, align: 'right', base: 'middle' });
    const bar: Rect = wide ? { x: r.x + nameW, y: y + rowH / 2 - 8, w: Math.max(20, r.w - nameW - valueW), h: 16 } : { x: r.x, y: y + 22, w: r.w, h: 13 };
    stackBar(v, bar, s.hidden ? [] : [{ value: s.parts[id] ?? 0, color, dash: id === 'made' }], max);
  });
  const y = r.y + rowH * PART_IDS.length + 6;
  const q = (x: string) => (s.hidden ? '?' : x);
  const total = v.tr('hTotal', { g: q(gText(v, s.total)) });
  const year = v.tr('hYear', { k: q(kgText(v, (s.total * 365) / 1000)) });
  text(v, total, r.x, y + 14, { size: 15, weight: 700 });
  if (wide) text(v, year, r.x + r.w, y + 14, { size: 13, align: 'right', color: v.th.muted });
  else {
    text(v, year, r.x, y + 33, { size: 12.5, color: v.th.muted });
    text(v, v.tr(`src_${s.source}`), r.x, y + 51, { size: 12, color: v.th.muted });
  }
}
