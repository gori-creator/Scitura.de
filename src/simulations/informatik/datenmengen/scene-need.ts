/** Ansicht „Speicherbedarf“: Rechnung aus Faktoren, die sich verdoppeln lassen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, measure, paragraph, text, type View } from './common';
import { deepColor, footer, mainColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { amount, countsBits, doubled, doublings, likeText, SHRINK, short, sizeText, type Factor, type Media } from './size';
import { drawTile, type ImageKey } from './tiles';

export interface NeedView {
  media: Media;
  /** Eingestellte Faktoren und dieselben nach dem Verdoppeln. */
  base: Factor[];
  factors: Factor[];
  flags: string;
  packed: boolean;
  before: number;
  bytes: number;
  hidden: boolean;
}
export function needView(media: Media, base: Factor[], flags: string, packed: boolean): Omit<NeedView, 'hidden'> {
  const factors = doubled(base, flags);
  return { media, base, factors, flags, packed, before: amount(media, base), bytes: amount(media, factors) };
}
const PICTURE: Record<Media, ImageKey> = { text: 'buecherregal', bild: 'kamera', ton: 'kopfhoerer', video: 'filmklappe' };
export function needMessage(tv: Tv, s: NeedView): Message {
  const { tr, lang } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const n = doublings(s.flags, s.base.length);
  if (n) return { text: tr(n > 1 ? 'nTimes' : 'nOnce', { n, w: Array(n).fill(2).join(' · '), f: 2 ** n, s: sizeText(s.bytes, lang) }), tone: 'info' };
  if (s.packed) return { text: tr('nPacked', { m: tr(`m_${s.media}`), k: SHRINK[s.media], s: sizeText(s.bytes / SHRINK[s.media], lang) }), tone: 'info' };
  return { text: tr('nPlain', { m: tr(`m_${s.media}`), s: sizeText(s.bytes, lang) }), tone: 'info' };
}
/** Rechenweg Zeile für Zeile. */
export function needSteps(tv: Tv, s: Pick<NeedView, 'media' | 'factors' | 'bytes' | 'packed'>): string[] {
  const { tr, lang } = tv;
  const product = s.factors.reduce((p, f) => p * f.value, 1);
  const line = s.factors.map((f) => short(f.value, lang)).join(' · ');
  const out = [`${line} = ${short(product, lang)} ${countsBits(s.media) ? 'Bit' : tr('byteWord', { n: product })}`];
  if (countsBits(s.media)) out.push(`${short(product, lang)} Bit : 8 = ${short(s.bytes, lang)} ${tr('byteWord', { n: s.bytes })}`);
  if (s.bytes >= 1000) out.push(`${short(s.bytes, lang)} Byte ≈ ${sizeText(s.bytes, lang)}`);
  // Glatte Werte sind gleich, nicht ungefähr gleich
  if (out.length > 1 && Number(s.bytes.toPrecision(3)) === s.bytes) out[out.length - 1] = out[out.length - 1]!.replace('≈', '=');
  return lang === 'en' ? out.map((l) => l.replace(/ Bit/g, ' bits').replace(/Byte/g, 'bytes').replace(' : 8', ' ÷ 8')) : out;
}
export function drawNeed(v: View, r: Rect, s: NeedView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('nTitle', { m: v.tr(`m_${s.media}`) }), r.w, s.hidden ? '' : sizeText(s.bytes, v.lang));
  const bottom = footer(v, r, needMessage(v, s));
  const w = r.w - 16;
  let y = wide ? 44 : 40;
  heading(v, v.tr('nFactors'), 8, y);
  y += 8;
  const n = s.factors.length;
  const per = wide ? n : 2;
  const gap = wide ? 24 : 20;
  const bw = Math.min(190, (w - gap * (per - 1)) / per);
  const h = wide ? 66 : 60;
  s.factors.forEach((f, i) => {
    const q: Rect = { x: 8 + (i % per) * (bw + gap), y: y + Math.floor(i / per) * (h + 8), w: bw, h };
    const on = s.flags[i] === '1';
    const g = v.g;
    const col = on ? warmColor(v) : mainColor(v);
    g.save();
    roundRect(g, q.x, q.y, q.w, q.h, 9);
    g.fillStyle = withAlpha(col, v.th.dark ? 0.24 : on ? 0.2 : 0.09);
    g.fill();
    g.strokeStyle = withAlpha(col, on ? 1 : 0.5);
    g.lineWidth = on ? 2.4 : 1.2;
    g.stroke();
    g.restore();
    const label = short(f.value, v.lang);
    text(v, label, q.x + bw / 2, q.y + 27, { size: 19, weight: 700, align: 'center' });
    if (on) text(v, '× 2', q.x + bw - 8, q.y + 14, { size: 12, weight: 700, align: 'right', color: col });
    text(v, v.tr(`f_${f.key}`, { n: f.value }), q.x + bw / 2, q.y + h - 13, { size: 12.5, align: 'center', color: v.th.muted });
    if (i < n - 1 && (i + 1) % per) text(v, '·', q.x + bw + gap / 2, q.y + h / 2 + 7, { size: 24, weight: 700, align: 'center' });
    v.hit(`f-${i}`, q, v.tr(on ? 'nHalf' : 'nDouble', { f: v.tr(`f_${f.key}`, { n: f.value }) }));
  });
  y += Math.ceil(n / per) * (h + 8) + 10;
  // Rechenweg
  if (s.hidden) {
    chip(v, { x: 8, y, w, h: 46 }, '?', { size: 20 });
    y += 58;
  } else {
    heading(v, v.tr('nWay'), 8, y + 6);
    y += 12;
    for (const line of needSteps(v, s)) {
      let size = wide ? 15 : 13.5;
      while (size > 11 && measure(v, line, size, 600) > w) size -= 0.5;
      text(v, line, 8, y + 16, { size, weight: 600 });
      y += 23;
    }
    y += 10;
    y += drawBars(v, { x: 8, y, w, h: 0 }, s) + 6;
    if (s.media !== 'text' || s.packed) y += paragraph(v, v.tr(s.packed ? 'nShrinkNote' : 'nRaw'), 8, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 6;
  }
  // Beim Text wäre der Vergleich mit Textseiten sinnlos
  const like = s.hidden || s.media === 'text' ? null : likeText(s.bytes);
  const caption = like ? v.tr(like.key, { k: short(like.n, v.lang) }) : '';
  if (bottom - y > 64) drawTile(v, { x: 8, y, w, h: Math.min(212, bottom - y) }, PICTURE[s.media], caption);
}
/** Vergleich: vorher, nach dem Verdoppeln und komprimiert. */
function drawBars(v: View, r: Rect, s: NeedView): number {
  const rows: { label: string; bytes: number; color: string }[] = [{ label: v.tr('nBefore'), bytes: s.before, color: v.th.muted }];
  if (s.bytes !== s.before) rows.push({ label: v.tr('nAfter'), bytes: s.bytes, color: warmColor(v) });
  if (s.packed) rows.push({ label: v.tr('nZip'), bytes: s.bytes / SHRINK[s.media], color: deepColor(v) });
  if (rows.length < 2) return 0;
  const max = Math.max(...rows.map((x) => x.bytes));
  const lab = 98;
  rows.forEach((x, i) => {
    const y = r.y + i * 24;
    text(v, x.label, r.x, y + 9, { size: 13, weight: 600, base: 'middle' });
    v.g.fillStyle = x.color;
    const bw = Math.max(2, ((r.w - lab - 84) * x.bytes) / max);
    v.g.fillRect(r.x + lab, y, bw, 18);
    text(v, sizeText(x.bytes, v.lang), r.x + lab + bw + 6, y + 9, { size: 13, weight: 600, base: 'middle' });
  });
  return rows.length * 24;
}
