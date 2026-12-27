/** Ansicht „Links zählen“: Jede Seite gibt ihr Gewicht über ihre Links weiter. */
import type { Rect } from '../../../sim-core';
import { measure, paragraph, text, type View } from './common';
import { drawGraph } from './graph';
import { footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { JUMP, linkingTo, linkLists, linkShares, NETS, netId, PAGE_COUNT, pageOf, type NetId } from './web';

export const MAX_ROUNDS = 20;
export interface ShareView {
  net: NetId;
  rounds: number;
  jump: boolean;
  /** Zusätzlicher Link von … nach … (null = keiner oder schon vorhanden). */
  extra: readonly [number, number] | null;
  lists: number[][];
  shares: number[];
  /** Seiten nach Gewicht geordnet. */
  order: number[];
  sel: number;
  /** Zufluss zur gewählten Seite in der nächsten Runde. */
  inflow: { from: number; part: number }[];
}
export interface ShareState extends ShareView {
  hidden: boolean;
}
export function shareView(net: string, rounds: number, jump: boolean, from: number, to: number, sel: number): ShareView {
  const id = netId(net);
  const a = Math.round(from) || 0;
  const b = Math.round(to) || 0;
  const plain = linkLists(id);
  const lists = linkLists(id, [a, b]);
  const n = Math.min(MAX_ROUNDS, Math.max(0, Math.round(rounds) || 0));
  const shares = linkShares(lists, n, jump);
  const s = Math.min(PAGE_COUNT, Math.max(1, Math.round(sel) || 1));
  const keep = jump ? 1 - JUMP : 1;
  return {
    net: id,
    rounds: n,
    jump,
    extra: lists.flat().length > plain.flat().length ? [a, b] : null,
    lists,
    shares,
    order: shares.map((_, i) => i + 1).sort((p, q) => shares[q - 1]! - shares[p - 1]! || p - q),
    sel: s,
    inflow: linkingTo(lists, s).map((k) => ({ from: k, part: (keep * shares[k - 1]!) / lists[k - 1]!.length })),
  };
}
export const percent = (v: Tv, x: number): string => `${v.fmt.num(x * 100, 1)}${v.lang === 'en' ? '' : ' '}%`;
export function shareMessage(v: Tv, s: ShareState): Message {
  if (s.hidden) return { text: v.tr('lAsk'), tone: 'info' };
  if (!s.rounds) return { text: v.tr('lStart', { p: percent(v, 1 / PAGE_COUNT) }), tone: 'info' };
  const first = s.order[0]!;
  return { text: v.tr('lFirst', { n: first, t: pageOf(s.net, first).title[v.lang], p: percent(v, s.shares[first - 1]!), k: linkingTo(s.lists, first).length }), tone: 'ok' };
}
export function drawShares(v: View, r: Rect, s: ShareState): void {
  titleRow(v, v.tr('lTitle'), r.w, s.hidden && s.rounds ? '' : v.tr('lRound', { k: s.rounds }));
  const end = footer(v, r, shareMessage(v, s));
  const wide = !v.compact;
  const top = 38;
  const side = wide ? 220 : 0;
  const area: Rect = wide ? { x: 12, y: top + 4, w: r.w - side - 40, h: end - top - 14 } : { x: 10, y: top, w: r.w - 20, h: end - top - 128 };
  const known = !s.hidden || !s.rounds;
  const best = Math.max(...s.shares);
  drawGraph(v, area, {
    net: s.net,
    lists: s.lists,
    label: (n) => v.tr('labShare', { n, t: pageOf(s.net, n).title[v.lang] }),
    link: (a, b) => (s.extra?.[0] === a && s.extra[1] === b ? { color: warmColor(v), strong: true } : b === s.sel ? { color: mainColor(v), strong: false } : null),
    node: (n) => ({
      color: n === s.sel ? mainColor(v) : okColor(v),
      active: n === s.sel,
      fill: known ? 0.04 + 0.4 * (s.shares[n - 1]! / best) : 0.06,
      note: known ? percent(v, s.shares[n - 1]!) : '?',
    }),
  });
  const x = wide ? r.w - side - 8 : 10;
  const w = wide ? side : r.w - 20;
  let y = wide ? top + 2 : area.y + area.h + 10;
  if (wide) {
    text(v, v.tr('lOrder'), x, y + 10, { size: 13, weight: 700, color: v.th.muted });
    y += 18;
    // Rangliste als Balken; verdeckt ohne Werte
    const list = known ? s.order : s.shares.map((_, i) => i + 1);
    for (const n of list) {
      const name = `${n} ${pageOf(s.net, n).title[v.lang]}`;
      let size = 12.5;
      while (size > 11 && measure(v, name, size) > 92) size -= 0.5;
      text(v, name, x, y + 10, { size, base: 'middle', weight: n === s.sel ? 700 : 400 });
      if (known) {
        v.g.save();
        v.g.fillStyle = n === s.sel ? mainColor(v) : okColor(v);
        v.g.fillRect(x + 96, y + 4, Math.max(2, (s.shares[n - 1]! / best) * (w - 146)), 12);
        v.g.restore();
      }
      text(v, known ? percent(v, s.shares[n - 1]!) : '?', x + w, y + 10, { size: 12, base: 'middle', align: 'right', weight: 600 });
      y += 21;
    }
    y += 8;
  }
  const t = pageOf(s.net, s.sel).title[v.lang];
  y += paragraph(v, v.tr('lInflow', { n: s.sel, t }), x, y, w, { size: 13, weight: 700, maxLines: 2 }) + 2;
  if (s.hidden) text(v, '?', x, y + 12, { size: 14 });
  else if (!s.inflow.length) paragraph(v, v.tr(s.jump ? 'lOnlyJump' : 'lNoInflow'), x, y, w, { size: 13, color: v.th.muted, maxLines: 4 });
  else {
    const parts = s.inflow.map((q) => v.tr('lPart', { n: q.from, p: percent(v, q.part) }));
    paragraph(v, parts.join(', ') + (s.jump ? v.tr('lPlusJump', { p: percent(v, JUMP / PAGE_COUNT) }) : ''), x, y, w, { size: 13, maxLines: wide ? 7 : 5 });
  }
}
