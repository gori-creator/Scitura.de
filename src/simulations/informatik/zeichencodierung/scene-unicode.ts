/** Ansicht „Unicode“: Codepunkt, Aufbau der UTF-8-Bytes und Platzbedarf je Codierung. */
import type { Rect } from '../../../sim-core';
import { box, byteBits, charRow } from './cells';
import { encodePoint, hex, points, sizeOf, splitByte, unicodeName, UTF8_LIMITS, utf8, visible, type Encoding } from './code';
import { heading, measure, paragraph, text, type View } from './common';
import { deepColor, footer, mainColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';
import { SAMPLES } from './words';

export const MAX_UNICODE = 12;
const ENCODINGS: readonly Encoding[] = ['latin1', 'utf8', 'utf16', 'utf32'];
export interface UnicodeView {
  text: string;
  cps: number[];
  at: number;
  hidden: boolean;
}
export function unicodeView(raw: string, at: number): Omit<UnicodeView, 'hidden'> {
  const cps = points(raw).slice(0, MAX_UNICODE);
  return { text: cps.map((c) => String.fromCodePoint(c)).join(''), cps, at: Math.min(Math.max(0, at), Math.max(0, cps.length - 1)) };
}
/** Sichtbare Zeichen zählen: Verbinder, Auswahlzeichen und Akzente hängen am Zeichen davor. */
export function glyphs(cps: readonly number[]): number {
  let n = 0;
  cps.forEach((cp, i) => {
    const joins = cp === 0x200d || cp === 0xfe0f || (cp >= 0x300 && cp < 0x370) || cps[i - 1] === 0x200d;
    if (!joins || i === 0) n++;
  });
  return n;
}
export function unicodeMessage(tv: Tv, s: UnicodeView): Message {
  const { tr } = tv;
  if (!s.cps.length) return { text: tr('uEmpty'), tone: 'info' };
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const g = glyphs(s.cps);
  if (g < s.cps.length) return { text: tr('uJoined', { g, n: s.cps.length }), tone: 'info' };
  const cp = s.cps[s.at]!;
  const n = utf8(cp).length;
  return { text: tr(n === 1 ? 'uOne' : cp < 256 ? 'uLatin' : 'uMore', { c: visible(cp), n, u: unicodeName(cp) }), tone: 'info' };
}
export function drawUnicode(v: View, r: Rect, s: UnicodeView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('uTitle'), r.w, s.hidden ? '' : v.tr('uCount', { n: s.cps.length }));
  const bottom = footer(v, r, unicodeMessage(v, s));
  const w = r.w - 16;
  let y = wide ? 34 : 30;
  y +=
    charRow(
      v,
      { x: 8, y, w },
      s.cps.map((cp) => ({ top: visible(cp), sub: s.hidden ? '?' : String(utf8(cp).length) })),
      s.at,
      'u',
    ) + 10;
  const cp = s.cps[s.at];
  const chipsH = wide ? 62 : 114;
  const lw = wide ? 420 : w;
  if (cp !== undefined) {
    const y1 = drawAnatomy(v, { x: 8, y, w: lw, h: bottom - chipsH - y }, cp, s.hidden);
    if (wide) drawSizes(v, { x: 444, y, w: r.w - 452, h: bottom - chipsH - y }, s);
    else if (bottom - chipsH - y1 > 38) drawSizes(v, { x: 8, y: y1 + 2, w, h: bottom - chipsH - y1 - 2 }, s);
  }
  if (cp === undefined) drawTile(v, { x: 8, y: 40, w, h: bottom - chipsH - 48 }, 'smiley');
  // Zeichen zum Einfügen
  const cy = bottom - chipsH + 10;
  heading(v, v.tr('uAdd'), 8, cy);
  const per = wide ? 8 : 4;
  const cw = (w - 6 * (per - 1)) / per;
  SAMPLES.forEach((c, i) => {
    const q: Rect = { x: 8 + (i % per) * (cw + 6), y: cy + 6 + Math.floor(i / per) * 50, w: cw, h: 46 };
    box(v, q, c.c, { size: 20, color: v.th.muted });
    v.hit(`i-${i}`, q, v.tr('uInsert', { c: c.name[v.lang] }));
  });
}
/** Codepunkt als Bits und darunter die Bytes mit Kennung und Nutzbits. */
function drawAnatomy(v: View, r: Rect, cp: number, hidden: boolean): number {
  const wide = !v.compact;
  let y = r.y;
  text(v, visible(cp), r.x + 24, y + 28, { size: 34, weight: 700, align: 'center' });
  text(v, `${unicodeName(cp)}`, r.x + 60, y + 16, { size: 16, weight: 700, mono: true, color: mainColor(v) });
  text(v, v.tr('uDecimal', { n: cp }), r.x + 60, y + 35, { size: 13, color: v.th.muted });
  y += 48;
  if (hidden) {
    box(v, { x: r.x, y, w: r.w, h: 46 }, '?', { size: 20 });
    return y + 46;
  }
  const bytes = utf8(cp);
  const parts = bytes.map((b, i) => splitByte(b, i, bytes.length));
  // Codepunkt in denselben Gruppen wie in den Bytes
  heading(v, v.tr('uPoint'), r.x, y + 10);
  const size = wide ? 17 : bytes.length > 3 ? 12.5 : 15;
  let x = r.x;
  for (const p of parts) {
    text(v, p.data, x, y + 30, { size, weight: 700, mono: true, color: warmColor(v) });
    x += measure(v, p.data, size, 700, true) + 9;
  }
  y += 42;
  heading(v, v.tr('uBytes', { n: bytes.length }), r.x, y + 10);
  y += 16;
  const per = wide ? 4 : 2;
  const bw = (r.w - 8 * (per - 1)) / per;
  const bs = wide ? 14.5 : 17;
  parts.forEach((p, i) => {
    const q: Rect = { x: r.x + (i % per) * (bw + 8), y: y + Math.floor(i / per) * 48, w: bw, h: 44 };
    panel(v, q);
    const full = measure(v, '00000000', bs, 700, true) + 3;
    byteBits(v, q.x + (bw - full) / 2, q.y + 19, p.mark, p.data, bs);
    text(v, hex(bytes[i]!), q.x + bw / 2, q.y + 38, { size: 13, mono: true, align: 'center', color: v.th.muted });
  });
  y += Math.ceil(parts.length / per) * 48;
  const legend = bytes.length === 1 ? v.tr('uLegendOne') : v.tr('uLegend');
  if (r.y + r.h - y > 60) y += drawRanges(v, { x: r.x, y: y + 6, w: r.w, h: 40 }, bytes.length);
  if (r.y + r.h - y > 20) y += paragraph(v, legend, r.x, y, r.w, { size: 12.5, color: deepColor(v), maxLines: wide ? 3 : 2 });
  return y;
}
/** Vier Bereiche der Codepunkte: bis wohin 1, 2, 3 und 4 Byte reichen. */
function drawRanges(v: View, r: Rect, count: number): number {
  const w = (r.w - 18) / 4;
  UTF8_LIMITS.forEach((max, i) => {
    const q: Rect = { x: r.x + i * (w + 6), y: r.y, w, h: 38 };
    box(v, q, '', { active: i + 1 === count });
    text(v, v.tr('bytes', { n: i + 1 }), q.x + w / 2, q.y + 15, { size: 12.5, weight: 700, align: 'center' });
    text(v, v.tr('uUpTo', { u: hex(max, 1) }), q.x + w / 2, q.y + 31, { size: 11.5, align: 'center', color: v.th.muted });
  });
  return 50;
}
/** Platzbedarf des ganzen Textes als Balken. */
function drawSizes(v: View, r: Rect, s: UnicodeView): void {
  const sizes = ENCODINGS.map((e) => sizeOf(s.text, e));
  const max = Math.max(1, ...sizes.map((n) => n ?? 0));
  const h = Math.min(42, (r.h - 18) / ENCODINGS.length);
  if (h < 15) {
    // Schmal ist kein Platz für Balken: dieselben Zahlen als Satz
    const list = ENCODINGS.map((e, i) => `${v.tr(`enc_${e}`)} ${s.hidden ? '?' : (sizes[i] ?? '–')}`).join(' · ');
    paragraph(v, `${v.tr('uSizes')}: ${list}`, r.x, r.y, r.w, { size: 12.5, weight: 600, maxLines: 2 });
    return;
  }
  heading(v, v.tr('uSizes'), r.x, r.y + 10);
  const lab = 66;
  ENCODINGS.forEach((e, i) => {
    const y = r.y + 18 + i * h;
    const n = sizes[i]!;
    const bar = Math.min(20, h - 4);
    text(v, v.tr(`enc_${e}`), r.x, y + bar / 2, { size: 13, weight: 700, base: 'middle' });
    const label = s.hidden ? '?' : n === null ? v.tr('uNo') : v.tr('bytes', { n });
    const room = r.w - lab - 62;
    const bw = s.hidden || n === null ? 0 : Math.max(3, (room * n) / max);
    v.g.fillStyle = e === 'utf8' ? warmColor(v) : v.th.muted;
    v.g.fillRect(r.x + lab, y, bw, bar);
    text(v, label, r.x + lab + bw + 6, y + bar / 2, { size: 12.5, base: 'middle', weight: e === 'utf8' ? 700 : 400 });
  });
  const y = r.y + 18 + 4 * h;
  const cp = s.cps[s.at]!;
  if (!s.hidden && r.y + r.h - y > 60) {
    const list = ENCODINGS.map(
      (e) =>
        `${v.tr(`enc_${e}`)}: ${
          encodePoint(cp, e)
            ?.map((b) => hex(b))
            .join(' ') ?? '–'
        }`,
    );
    heading(v, v.tr('uSame', { c: visible(cp) }), r.x, y + 12);
    list.forEach((l, i) => text(v, l, r.x, y + 30 + i * 17, { size: 12.5, mono: true }));
  }
}
/** Für Bildschirmleser und Ergebnis: alle Bytes des Textes. */
export const byteList = (s: Pick<UnicodeView, 'cps'>): string =>
  s.cps
    .map((cp) =>
      utf8(cp)
        .map((b) => hex(b))
        .join(' '),
    )
    .join(' | ');
