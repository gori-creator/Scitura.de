/** Ansicht „Rangfolge“: Vier Faktoren mit Gewicht ergeben die Reihenfolge der Treffer. */
import { roundRect, type Rect } from '../../../sim-core';
import { measure, text, type Lang, type View } from './common';
import { badColor, box, deepColor, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawPicture } from './tiles';
import { pictureOf } from './pictures';
import { FACTORS, NETS, netId, PAGE_COUNT, pageOf, rank, wordsOf, type Factor, type NetId, type Ranked, type Weights } from './web';

export interface RankView {
  net: NetId;
  query: string;
  weights: Weights;
  spam: boolean;
  ads: boolean;
  list: Ranked[];
  /** Platz, den nur das Wortzählen geben würde (Seitennummer an Platz 1). */
  plain: number | null;
}
export interface RankState extends RankView {
  hidden: boolean;
}
const w03 = (n: number): number => Math.min(3, Math.max(0, Math.round(n) || 0));
export function rankView(net: string, query: string, w: Weights, spam: boolean, ads: boolean, lang: Lang): RankView {
  const id = netId(net);
  const weights: Weights = { words: w03(w.words), title: w03(w.title), links: w03(w.links), fresh: w03(w.fresh) };
  const q = query.trim() || NETS[id].query[lang];
  return { net: id, query: q, weights, spam, ads, list: rank(id, q, weights, lang, spam), plain: rank(id, q, { words: 1, title: 0, links: 0, fresh: 0 }, lang, spam)[0]?.page ?? null };
}
/** Teilen sich mehrere Seiten den ersten Platz? */
export const tiedTop = (s: RankView): number => s.list.filter((e) => e.score === s.list[0]?.score).length;
export function rankMessage(v: Tv, s: RankState): Message {
  if (!s.list.length) return { text: v.tr('rNone', { q: s.query }), tone: 'no' };
  if (s.hidden) return { text: v.tr('rAsk', { q: s.query }), tone: 'info' };
  const first = s.list[0]!;
  const t = pageOf(s.net, first.page).title[v.lang];
  if (FACTORS.every((f) => s.weights[f] === 0)) return { text: v.tr('rZero'), tone: 'info' };
  if (s.spam && first.page === PAGE_COUNT) return { text: v.tr('rSpam', { n: first.page, t }), tone: 'no' };
  if (tiedTop(s) > 1) return { text: v.tr('rTie', { k: tiedTop(s), p: first.score }), tone: 'info' };
  if (s.plain !== first.page) return { text: v.tr('rMoved', { n: first.page, t, m: s.plain! }), tone: 'ok' };
  return { text: v.tr('rFirst', { n: first.page, t, p: first.score }), tone: 'ok' };
}
const factorColor = (v: View, f: Factor): string => ({ words: mainColor, title: warmColor, links: okColor, fresh: deepColor })[f](v);
/** Muster je Faktor, damit nicht nur die Farbe unterscheidet. */
function pattern(v: View, r: Rect, f: Factor): void {
  const g = v.g;
  if (f === 'words' || r.w < 4) return;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 2);
  g.clip();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 2;
  g.beginPath();
  if (f === 'title') for (let x = r.x + 5; x < r.x + r.w; x += 8) (g.moveTo(x, r.y), g.lineTo(x, r.y + r.h));
  if (f === 'links') for (let x = r.x - r.h; x < r.x + r.w; x += 9) (g.moveTo(x, r.y + r.h), g.lineTo(x + r.h, r.y));
  if (f === 'fresh') for (let y = r.y + 5; y < r.y + r.h; y += 6) (g.moveTo(r.x, y), g.lineTo(r.x + r.w, y));
  g.stroke();
  g.restore();
}
export function drawRank(v: View, r: Rect, s: RankState): void {
  titleRow(v, v.tr('rTitle', { q: s.query }), r.w, v.compact ? '' : NETS[s.net].name[v.lang]);
  const end = footer(v, r, rankMessage(v, s));
  const wide = !v.compact;
  const w = r.w - 16;
  let y = 34;
  // Legende mit den Gewichten
  const cols = wide ? 4 : 2;
  const lw = w / cols;
  FACTORS.forEach((f, i) => {
    const x = 8 + (i % cols) * lw;
    const ly = y + Math.floor(i / cols) * 24;
    const sw: Rect = { x, y: ly + 3, w: 22, h: 14 };
    v.g.save();
    v.g.fillStyle = factorColor(v, f);
    v.g.fillRect(sw.x, sw.y, sw.w, sw.h);
    v.g.restore();
    pattern(v, sw, f);
    text(v, `${v.tr(`f_${f}`)} × ${s.weights[f]}`, x + 28, ly + 10, { size: 13, weight: 600, base: 'middle', color: s.weights[f] ? v.th.text : v.th.muted });
  });
  y += Math.ceil(4 / cols) * 24 + 8;
  if (s.ads && s.list.length) {
    const b: Rect = { x: 8, y, w, h: 40 };
    box(v, b, badColor(v), { dash: true, fill: 0.06 });
    text(v, v.tr('rAd'), 20, wide ? y + 20 : y + 12, { size: 13, weight: 700, base: 'middle' });
    text(v, v.tr('rAdNote'), wide ? 8 + w - 12 : 20, wide ? y + 20 : y + 29, { size: 12, align: wide ? 'right' : 'left', base: 'middle', color: v.th.muted });
    y += 46;
  }
  const n = Math.max(1, s.list.length);
  const rowH = Math.min(58, (end - y) / n);
  const nameW = wide ? 196 : 122;
  const max = Math.max(1, ...s.list.map((e) => e.score));
  // Verdeckt stehen die Treffer nach Seitennummer, ohne Punkte
  const list = s.hidden ? [...s.list].sort((a, b) => a.page - b.page) : s.list;
  list.forEach((e, i) => {
    const b: Rect = { x: 8, y: y + i * rowH, w, h: rowH - 4 };
    const p = pageOf(s.net, e.page);
    const cy = b.y + b.h / 2;
    box(v, b, i === 0 && !s.hidden ? okColor(v) : v.th.muted, { fill: i === 0 && !s.hidden ? 0.1 : 0.03, active: i === 0 && !s.hidden });
    text(v, s.hidden ? '?' : `${i + 1}.`, b.x + 10, cy, { size: 15, weight: 700, base: 'middle' });
    const iw = wide ? 46 : 30;
    const ih = Math.min(iw * 0.8, b.h - 6);
    if (ih > 14) drawPicture(v, { x: b.x + 32, y: cy - ih / 2, w: iw, h: ih }, pictureOf(s.net, e.page));
    const tx = b.x + 36 + iw;
    let size = 13.5;
    const title = `${e.page} ${p.title[v.lang]}`;
    while (size > 11 && measure(v, title, size, 600) > nameW - iw - 10) size -= 0.5;
    text(v, title, tx, cy, { size, weight: 600, base: 'middle' });
    if (s.hidden) return;
    const bx = b.x + nameW + 34;
    const bw = b.x + b.w - 40 - bx;
    let x = bx;
    for (const f of FACTORS) {
      const q = (e.parts[f] / max) * bw;
      if (!q) continue;
      const bar: Rect = { x, y: cy - 9, w: q, h: 18 };
      v.g.save();
      v.g.fillStyle = factorColor(v, f);
      v.g.fillRect(bar.x, bar.y, bar.w, bar.h);
      v.g.restore();
      pattern(v, bar, f);
      x += q;
    }
    text(v, String(e.score), b.x + b.w - 10, cy, { size: 14.5, weight: 700, align: 'right', base: 'middle' });
  });
}
/** Einzelwerte einer Seite in Worten (für die Legende unter der Liste und Tests). */
export const partsText = (v: Tv, e: Ranked): string => FACTORS.map((f) => `${v.tr(`f_${f}`)} ${e.parts[f]}`).join(', ');
export const queryWords = (q: string): string[] => wordsOf(q);
