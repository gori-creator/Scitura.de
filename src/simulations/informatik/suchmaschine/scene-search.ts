/** Ansicht „Suche“: Listen aus dem Index verbinden, statt alle Seiten zu lesen. */
import type { Rect } from '../../../sim-core';
import { paragraph, text, type Lang, type View } from './common';
import { box, footer, okColor, mainColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { markedText } from './scene-index';
import { drawTile } from './tiles';
import { indexed, NETS, netId, PAGE_COUNT, pageOf, search, type Join, type NetId, type Search } from './web';

export interface SearchView extends Search {
  net: NetId;
  query: string;
  join: Join;
  /** Seite, deren Text gezeigt wird. */
  page: number;
  /** Zahl der Seiten im Index. */
  total: number;
}
export interface SearchState extends SearchView {
  hidden: boolean;
}
export function searchView(net: string, query: string, join: string, page: number, lang: Lang): SearchView {
  const id = netId(net);
  const j: Join = join === 'oder' ? 'oder' : 'und';
  return { ...search(id, query, j, lang), net: id, query: query.trim(), join: j, page: Math.min(PAGE_COUNT, Math.max(1, Math.round(page) || 1)), total: indexed(id).length };
}
export function searchMessage(v: Tv, s: SearchState): Message {
  const used = s.words.filter((w) => !w.stop);
  if (!s.words.length) return { text: v.tr('sEmpty'), tone: 'info' };
  if (!used.length) return { text: v.tr('sOnlyStop'), tone: 'no' };
  if (s.hidden) return { text: v.tr('sAsk'), tone: 'info' };
  const missing = used.find((w) => !w.pages.length);
  if (missing && (s.join === 'und' || !s.hits.length)) return { text: v.tr('sMissing', { w: missing.word }), tone: 'no' };
  if (!s.hits.length) return { text: v.tr('sNoHit'), tone: 'no' };
  return { text: v.tr('sHits', { k: s.hits.length, x: s.hits.join(', ') }), tone: 'ok' };
}
export function drawSearch(v: View, r: Rect, s: SearchState): void {
  titleRow(v, v.tr('sTitle'), r.w, NETS[s.net].name[v.lang]);
  const end = footer(v, r, searchMessage(v, s));
  const wide = !v.compact;
  const w = r.w - 16;
  let y = 34;
  // Suchfeld
  const field: Rect = { x: 8, y, w, h: 36 };
  box(v, field, mainColor(v), { fill: 0.03 });
  text(v, s.query || v.tr('sHint'), 20, y + 18, { size: 15, base: 'middle', color: s.query ? v.th.text : v.th.muted });
  y += 46;
  // Eine Zeile je Wort und eine für das Ergebnis; eine Spalte je Seite
  const left = wide ? 170 : 92;
  const colW = (w - left) / PAGE_COUNT;
  const known = indexed(s.net);
  for (let n = 1; n <= PAGE_COUNT; n++) text(v, String(n), 8 + left + (n - 0.5) * colW, y + 8, { size: 13, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
  text(v, v.tr('sPages'), 10, y + 8, { size: 12.5, weight: 700, base: 'middle', color: v.th.muted });
  y += 20;
  const rowH = wide ? 36 : 34;
  const cells = (name: string, note: string, has: (n: number) => boolean, color: string, result: boolean) => {
    text(v, name, 10, y + rowH / 2 - (note ? 7 : 0), { size: 14, weight: result ? 700 : 600, base: 'middle' });
    if (note) text(v, note, 10, y + rowH / 2 + 9, { size: 11, base: 'middle', color: v.th.muted });
    for (let n = 1; n <= PAGE_COUNT; n++) {
      const b: Rect = { x: 8 + left + (n - 1) * colW + 2, y: y + 2, w: colW - 4, h: rowH - 4 };
      const on = !s.hidden && has(n);
      box(v, b, on ? color : v.th.muted, { fill: on ? 0.3 : 0.03, active: on && result, dash: !known.includes(n) });
      text(v, s.hidden ? '?' : on ? '✓' : known.includes(n) ? '' : '–', b.x + b.w / 2, b.y + b.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle', color: on ? v.th.text : v.th.muted });
    }
    y += rowH;
  };
  for (const q of s.words) cells(q.word, q.stop ? v.tr(wide ? 'sStop' : 'sStopShort') : '', (n) => q.pages.includes(n), mainColor(v), false);
  if (s.words.length) {
    y += 4;
    cells(v.tr('sResult'), s.words.filter((q) => !q.stop).length > 1 ? v.tr(s.join === 'und' ? 'sAll' : 'sAny') : '', (n) => s.hits.includes(n), okColor(v), true);
  }
  y += 12;
  // Trefferliste zum Antippen und der Text der gewählten Seite
  const listW = wide ? 250 : w;
  const listed = s.hidden ? [] : s.hits;
  const cardH = 92;
  const free = end - y - (wide ? 0 : cardH + 8);
  const rows = wide ? listed.length : Math.ceil(listed.length / 2);
  const cw = wide ? listW : (listW - 6) / 2;
  const h = Math.min(46, Math.max(24, free / Math.max(1, rows)));
  listed.forEach((n, i) => {
    const b: Rect = wide ? { x: 8, y: y + i * h, w: cw, h: h - 4 } : { x: 8 + (i % 2) * (cw + 6), y: y + Math.floor(i / 2) * h, w: cw, h: h - 4 };
    box(v, b, n === s.page ? warmColor(v) : okColor(v), { active: n === s.page });
    text(v, `${n} ${pageOf(s.net, n).title[v.lang]}`, b.x + 10, b.y + b.h / 2, { size: 13.5, weight: 600, base: 'middle' });
    v.hit(`p${n}`, { ...b, y: b.y - 2, h: b.h + 4 }, v.tr('labRead', { n, t: pageOf(s.net, n).title[v.lang] }));
  });
  const p = pageOf(s.net, s.page);
  const c: Rect = wide ? { x: 8 + listW + 14, y, w: w - listW - 14, h: cardH } : { x: 8, y: end - cardH, w, h: cardH };
  panel(v, c);
  text(v, v.tr('sPage', { n: s.page, t: p.title[v.lang] }), c.x + 10, c.y + 15, { size: 13, weight: 700, base: 'middle', color: v.th.muted });
  const words = s.words.filter((q) => !q.stop).map((q) => q.word);
  markedText(v, { x: c.x + 10, y: c.y + 30, w: c.w - 20, h: 0 }, p.text[v.lang], (word) => (!s.hidden && words.includes(word) ? { color: warmColor(v), strong: true } : null));
  // Auf dem Handy füllt das Foto die Lücke zwischen Treffern und Text
  const gapY = y + rows * h + 4;
  if (!wide && c.y - gapY > 90) drawTile(v, { x: 8, y: gapY, w, h: c.y - gapY - 8 }, 'karteikasten');
  if (wide && end - c.y - c.h > 100) {
    drawTile(v, { x: c.x, y: c.y + c.h + 10, w: 150, h: end - c.y - c.h - 10 }, 'karteikasten');
    paragraph(v, v.tr('sWhy', { n: s.total }), c.x + 164, c.y + c.h + 14, c.w - 168, { size: 13, color: v.th.muted, maxLines: 7 });
  }
}
