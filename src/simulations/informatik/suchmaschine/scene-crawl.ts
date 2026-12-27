/** Ansicht „Crawler“: Links folgen, Warteliste abarbeiten, gesperrte und unerreichbare Seiten. */
import type { Rect } from '../../../sim-core';
import { paragraph, text, type View } from './common';
import { drawGraph } from './graph';
import { badColor, box, centered, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { crawl, linkLists, NETS, netId, PAGE_COUNT, type Crawl, type NetId, type Order } from './web';

export interface CrawlView extends Crawl {
  net: NetId;
  start: number;
  blocked: number;
  order: Order;
  /** Zuletzt bearbeitete Seite. */
  now: Crawl['steps'][number] | null;
  /** Seiten, die nie entdeckt werden. */
  lost: number[];
}
export interface CrawlState extends CrawlView {
  hidden: boolean;
  /** Verdeckt wurde „Nächster Schritt“ getippt. */
  locked?: boolean;
}
const clampPage = (n: number, lo: number): number => Math.min(PAGE_COUNT, Math.max(lo, Math.round(n) || lo));
export function crawlView(net: string, start: number, steps: number, blocked: number, order: string): CrawlView {
  const id = netId(net);
  const from = clampPage(start, 1);
  const stop = clampPage(blocked, 0);
  const how: Order = order === 'stapel' ? 'stapel' : 'schlange';
  const c = crawl(id, from, steps, stop, how);
  const all = crawl(id, from, 99, stop, how).known;
  return { ...c, net: id, start: from, blocked: stop, order: how, now: c.steps.at(-1) ?? null, lost: NETS[id].pages.map((_, i) => i + 1).filter((n) => !all.includes(n)) };
}
export const listText = (v: Tv, pages: readonly number[]): string => (pages.length ? pages.join(', ') : v.tr('none'));

export function crawlMessage(v: Tv, s: CrawlState): Message {
  if (s.hidden && s.locked) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: v.tr(s.steps.length ? 'cAskNext' : 'cAsk', { n: s.start }), tone: 'info' };
  if (s.done) return s.lost.length ? { text: v.tr('cDoneLost', { k: s.read.length, x: s.lost.join(', '), m: s.lost.length }), tone: 'no' } : { text: v.tr('cDone', { k: s.read.length }), tone: 'ok' };
  if (!s.now) return { text: v.tr('cStart', { n: s.start }), tone: 'info' };
  if (s.now.blocked) return { text: v.tr('cBlocked', { n: s.now.page }), tone: 'no' };
  return s.now.found.length ? { text: v.tr('cFound', { n: s.now.page, x: s.now.found.join(', '), k: s.now.found.length }), tone: 'info' } : { text: v.tr('cNothing', { n: s.now.page }), tone: 'info' };
}
/** Reihe kleiner Nummernkästen; gibt die Unterkante zurück. */
export function numberRow(v: View, x: number, y: number, w: number, pages: readonly number[], color: string, empty: string): number {
  const size = 30;
  const per = Math.max(1, Math.floor((w + 6) / (size + 6)));
  if (!pages.length) text(v, empty, x, y + size / 2, { size: 13, base: 'middle', color: v.th.muted });
  pages.forEach((n, i) => {
    const b: Rect = { x: x + (i % per) * (size + 6), y: y + Math.floor(i / per) * (size + 6), w: size, h: size };
    box(v, b, color);
    centered(v, String(n), b, { size: 14, weight: 700 });
  });
  return y + Math.max(1, Math.ceil(pages.length / per)) * (size + 6);
}
export function drawCrawl(v: View, r: Rect, s: CrawlState): void {
  titleRow(v, v.tr('cTitle'), r.w, NETS[s.net].name[v.lang]);
  const end = footer(v, r, crawlMessage(v, s));
  const wide = !v.compact;
  const top = 38;
  const side = wide ? 210 : 0;
  const area: Rect = wide ? { x: 12, y: top + 4, w: r.w - side - 36, h: end - top - 14 } : { x: 10, y: top, w: r.w - 20, h: end - top - 160 };
  const now = s.hidden ? null : s.now;
  drawGraph(v, area, {
    net: s.net,
    lists: linkLists(s.net),
    label: (n) => v.tr('labStart', { n, t: NETS[s.net].pages[n - 1]!.title[v.lang] }),
    link: (a, b) => (now && !now.blocked && now.page === a ? { color: now.found.includes(b) ? warmColor(v) : mainColor(v), strong: now.found.includes(b) } : null),
    node: (n) => {
      const stop = n === s.blocked;
      // Verdeckt sind nur Start und Sperre zu sehen
      if (s.hidden) return { color: n === s.start ? mainColor(v) : v.th.muted, active: n === s.start, dash: stop, note: n === s.start ? v.tr('cIsStart') : stop ? v.tr('cIsStop') : undefined };
      const seen = s.steps.some((q) => q.page === n);
      if (stop) return { color: badColor(v), dash: true, active: now?.page === n, note: v.tr('cIsStop') };
      if (seen) return { color: okColor(v), active: now?.page === n, note: v.tr('cIsRead', { k: s.read.indexOf(n) + 1 }) };
      if (s.known.includes(n)) return { color: warmColor(v), note: v.tr('cIsKnown') };
      return { color: v.th.muted, dash: true, fill: 0.04, note: v.tr('cIsNew') };
    },
  });
  const x = wide ? r.w - side - 4 : 10;
  let y = wide ? top + 4 : area.y + area.h + 12;
  const w = wide ? side - 6 : r.w - 20;
  const block = (title: string, pages: readonly number[], color: string) => {
    text(v, title, x, y + 12, { size: 13, weight: 700, color: v.th.muted });
    y = numberRow(v, x, y + 20, w, s.hidden ? [] : pages, color, s.hidden ? '?' : v.tr('none')) + 6;
  };
  block(v.tr(s.order === 'stapel' ? 'cStack' : 'cQueue'), s.waiting, warmColor(v));
  block(v.tr('cRead'), s.read, okColor(v));
  if (wide) {
    y += 4;
    // Die Zahl der Schritte verrät, wie viele Seiten gefunden werden
    if (!s.hidden) y += paragraph(v, v.tr('cStep', { k: s.steps.length, n: s.total }), x, y, w, { size: 13, maxLines: 2 }) + 8;
    paragraph(v, v.tr(s.order === 'stapel' ? 'cHowStack' : 'cHowQueue'), x, y, w, { size: 13, color: v.th.muted, maxLines: 6 });
  } else if (!s.hidden && end - y > 14) text(v, v.tr('cStep', { k: s.steps.length, n: s.total }), x, y + 10, { size: 12.5, color: v.th.muted });
}
