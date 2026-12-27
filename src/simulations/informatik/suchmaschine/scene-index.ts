/** Ansicht „Index“: Aus Seiten wird ein Verzeichnis Wort → Seiten. */
import { withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type Lang, type View } from './common';
import { box, footer, mainColor, okColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';
import { buildIndex, indexed, isStop, NETS, netId, pageOf, wordsOf, type Entry, type NetId } from './web';

export interface IndexView {
  net: NetId;
  /** Eingelesene Seiten in der Reihenfolge des Crawlers. */
  pages: number[];
  /** Seite, die gerade eingelesen wurde. */
  page: number | null;
  entries: Entry[];
  sel: number;
  withStop: boolean;
  all: number;
}
export interface IndexState extends IndexView {
  hidden: boolean;
}
export function indexView(net: string, count: number, sel: number, withStop: boolean, lang: Lang): IndexView {
  const id = netId(net);
  const order = indexed(id);
  const pages = order.slice(0, Math.min(order.length, Math.max(0, Math.round(count) || 0)));
  const entries = buildIndex(id, pages, lang, withStop);
  return { net: id, pages, page: pages.at(-1) ?? null, entries, sel: Math.min(entries.length, Math.max(1, Math.round(sel) || 1)) - 1, withStop, all: order.length };
}
export function indexMessage(v: Tv, s: IndexState): Message {
  const e = s.entries[s.sel];
  if (!e) return { text: v.tr('iEmpty'), tone: 'info' };
  if (s.hidden) return { text: v.tr('iAsk', { w: e.word }), tone: 'info' };
  return { text: v.tr('iWord', { w: e.word, x: e.pages.join(', '), k: e.pages.length }), tone: 'info' };
}
/** Text einer Seite mit markierten Wörtern; gibt die Höhe zurück. */
export function markedText(v: View, r: Rect, s: string, look: (word: string) => { color: string; strong: boolean } | null): number {
  const size = v.compact ? 14 : 15;
  let x = r.x;
  let y = r.y;
  const space = measure(v, ' ', size) + 3;
  for (const part of s.split(' ')) {
    const w = measure(v, part, size, 600);
    if (x > r.x && x + w > r.x + r.w) {
      x = r.x;
      y += 26;
    }
    const l = look(wordsOf(part)[0] ?? '');
    if (l) {
      v.g.save();
      v.g.fillStyle = withAlpha(l.color, l.strong ? 0.32 : 0.16);
      v.g.fillRect(x - 2, y, w + 4, 22);
      v.g.fillStyle = l.color;
      v.g.fillRect(x - 2, y + 20, w + 4, l.strong ? 3 : 1.5);
      v.g.restore();
    }
    text(v, part, x, y + 11, { size, weight: l?.strong ? 700 : 500, base: 'middle', color: l ? v.th.text : v.th.muted });
    x += w + space;
  }
  return y + 26 - r.y;
}
/** Zeilen je Spalte und Spalten der Tabelle. */
const grid = (v: View) => (v.compact ? { rows: 8, cols: 1 } : { rows: 8, cols: 2 });

export function drawIndex(v: View, r: Rect, s: IndexState): void {
  titleRow(v, v.tr('iTitle'), r.w, NETS[s.net].name[v.lang]);
  const end = footer(v, r, indexMessage(v, s));
  const wide = !v.compact;
  const w = r.w - 16;
  let y = 32;
  // Seite, die gerade eingelesen wird
  const sel = s.entries[s.sel];
  const h = wide ? 66 : 92;
  panel(v, { x: 8, y, w, h });
  if (s.page) {
    const p = pageOf(s.net, s.page);
    text(v, `${v.tr('iPage', { n: s.page, k: s.pages.length, m: s.all })}: ${p.title[v.lang]}`, 18, y + 15, { size: 13, weight: 700, base: 'middle', color: v.th.muted });
    markedText(v, { x: 18, y: y + 30, w: w - 20, h: 0 }, p.text[v.lang], (word) => {
      if (!word || (!s.withStop && isStop(word, v.lang))) return null;
      return { color: !s.hidden && word === sel?.word ? warmColor(v) : mainColor(v), strong: !s.hidden && word === sel?.word };
    });
  } else text(v, v.tr('iNoPage'), 18, y + h / 2, { size: 13.5, base: 'middle', color: v.th.muted });
  y += h + 8;
  const { rows, cols } = grid(v);
  const per = rows * cols;
  const from = Math.floor(s.sel / per) * per;
  const rowH = Math.max(12, (end - y - 20) / rows);
  text(v, v.tr('iHead', { a: s.entries.length ? from + 1 : 0, b: Math.min(s.entries.length, from + per), n: s.entries.length }), 10, y + 9, { size: 12.5, weight: 700, base: 'middle', color: v.th.muted });
  y += 20;
  const cw = (w - 12 * (cols - 1)) / cols;
  s.entries.slice(from, from + per).forEach((e, i) => {
    const k = from + i;
    const b: Rect = { x: 8 + Math.floor(i / rows) * (cw + 12), y: y + (i % rows) * rowH, w: cw, h: rowH - 4 };
    const active = k === s.sel;
    const fresh = !s.hidden && s.page !== null && e.pages.includes(s.page) && e.pages.length === 1;
    box(v, b, active ? warmColor(v) : fresh ? okColor(v) : v.th.muted, { active, fill: active ? 0.2 : fresh ? 0.12 : 0.04 });
    const cy = b.y + b.h / 2;
    text(v, e.word, b.x + 10, cy, { size: 14, weight: 600, base: 'middle' });
    if (fresh) text(v, v.tr('iNew'), b.x + 14 + measure(v, e.word, 14, 600), cy, { size: 11, base: 'middle', color: okColor(v), weight: 700 });
    text(v, s.hidden ? '?' : e.pages.join(', '), b.x + b.w - 10, cy, { size: 14, weight: 700, mono: true, align: 'right', base: 'middle' });
    v.hit(`w${k + 1}`, { ...b, y: b.y - 2, h: b.h + 4 }, v.tr('labWord', { w: e.word }));
  });
  // Anfangs ist das Verzeichnis kurz: Daneben steht sein Vorbild, der Karteikasten
  const n = Math.min(per, s.entries.length - from);
  if (wide && n <= rows) drawTile(v, { x: 8 + cw + 12, y, w: cw, h: end - y - 4 }, 'karteikasten');
  else if (!wide && (rows - n) * rowH > 100) drawTile(v, { x: 8, y: y + n * rowH + 6, w, h: Math.min(190, (rows - n) * rowH - 10) }, 'karteikasten');
}
