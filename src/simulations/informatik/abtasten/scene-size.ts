/** Ansicht „Dateigröße“: Abtastrate mal Bittiefe mal Kanäle mal Dauer. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { bars, bytes, footer, mainColor, okColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { bitRate, fileBytes, levels, PROFILES, type Profile, type Recording } from './signal';
import { drawTile } from './tiles';

export interface SizeView {
  rec: Recording;
  bytes: number;
  bitRate: number;
  /** Dieselbe Dauer mit üblichen Einstellungen. */
  others: readonly { id: Profile; bytes: number }[];
  hidden: boolean;
}
export function sizeView(rec: Recording): Omit<SizeView, 'hidden'> {
  const others = (Object.keys(PROFILES) as Profile[]).map((id) => ({ id, bytes: fileBytes({ ...PROFILES[id], seconds: rec.seconds }) }));
  return { rec, bytes: fileBytes(rec), bitRate: bitRate(rec), others };
}
/** Dauer als „1 min 30 s“. */
export function duration(s: number): string {
  const min = Math.floor(s / 60);
  const rest = s % 60;
  return [min ? `${min} min` : '', rest || !min ? `${rest} s` : ''].filter(Boolean).join(' ');
}
export function sizeMessage(tv: Tv, s: SizeView): Message {
  const { tr, fmt } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const cd = s.others.find((o) => o.id === 'cd')!.bytes;
  const x = Math.max(s.bytes, cd) / Math.min(s.bytes, cd);
  if (x < 1.005) return { text: tr('gCd', { b: bytes(tv, s.bytes) }), tone: 'info' };
  return { text: tr(s.bytes < cd ? 'gLess' : 'gMore', { b: bytes(tv, s.bytes), x: fmt.num(x, 1) }), tone: 'info' };
}

export function drawSize(v: View, r: Rect, s: SizeView): void {
  const { tr, fmt } = v;
  const wide = !v.compact;
  titleRow(v, tr('gTitle'), r.w, duration(s.rec.seconds));
  const bottom = footer(v, r, sizeMessage(v, s));
  const w = wide ? 470 : r.w - 16;
  let y = 38;
  const rows: [string, string][] = [
    [tr('gRate'), tr('gRateV', { x: fmt.num(s.rec.rate, 0) })],
    [tr('gBits'), tr('gBitsV', { b: s.rec.bits, l: fmt.num(levels(s.rec.bits), 0) })],
    [tr('gChannels'), tr('gChannelsV', { n: s.rec.channels })],
    [tr('gTime'), `${fmt.num(s.rec.seconds, 0)} s`],
  ];
  const rowH = wide ? 24 : 22;
  panel(v, { x: 8, y, w, h: rows.length * rowH + 12 });
  rows.forEach(([name, value], i) => {
    const yy = y + 6 + i * rowH + rowH / 2;
    text(v, name, 18, yy, { size: 13, base: 'middle' });
    text(v, value, w - 2, yy, { size: 13, weight: 700, align: 'right', base: 'middle' });
  });
  y += rows.length * rowH + 20;
  heading(v, tr('gCalc'), 8, y + 11);
  const product = `${fmt.num(s.rec.rate, 0)} · ${s.rec.bits} · ${s.rec.channels} · ${fmt.num(s.rec.seconds, 0)}`;
  y += 18 + paragraph(v, `${product} ${v.lang === 'de' ? ':' : '÷'} 8 = ${s.hidden ? '?' : fmt.num(s.bytes, 0)} ${tr('gByte')}`, 8, y + 18, w, { size: wide ? 15 : 13.5, weight: 700, maxLines: 3 }) + 10;
  heading(v, tr('gCompare'), 8, y + 11);
  const list = [{ name: tr('gYours'), value: s.bytes, color: mainColor(v) }, ...s.others.map((o) => ({ name: tr(`prof_${o.id}`), value: o.bytes, color: o.id === 'cd' ? warmColor(v) : okColor(v) }))];
  bars(
    v,
    { x: 8, y: y + 18, w, h: 104 },
    list.map((b) => ({ ...b, value: s.hidden ? null : b.value, label: bytes(v, b.value) })),
  );
  y += 130;
  if (wide) {
    const x = w + 32;
    const tw = r.w - 8 - x;
    const h = (bottom - 38 - 14) / 2;
    drawTile(v, { x, y: 38, w: tw, h }, 'cd', tr('picCd'));
    drawTile(v, { x, y: 52 + h, w: tw, h }, 'mikrofon', tr('picMic'));
    paragraph(v, tr('gHint'), 8, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 });
  } else if (bottom - y > 70) drawTile(v, { x: 8, y, w, h: bottom - y }, 'mikrofon');
}
