/** Ansicht „Rucksack“: selbst packen, Greedy-Regeln und bestes Ergebnis. */
import { formatNumber, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { paragraph, text, type View } from './common';
import { bars } from './draw-map';
import { bestPack, greedy, orderBy, ratio, RULES, sumV, sumW, type Item, type Rule } from './pack';
import { badColor, codeBox, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { codeIn, PACK } from './programs';
import { drawTile } from './tiles';

export interface PackView {
  items: Item[];
  cap: number;
  rule: Rule;
  set: number[];
  /** Vergleich mit den Regeln und dem besten Ergebnis. */
  compare: boolean;
  wrong: number | null;
  hidden: boolean;
  /** Verdeckt weiterzugehen versucht. */
  blocked?: boolean;
}
/** Liest die Auswahl; was nicht mehr passt, bleibt draußen. */
export function readSet(items: readonly Item[], cap: number, raw: string): number[] {
  const set: number[] = [];
  for (const c of raw) {
    const i = Number(c);
    if (items[i] && !set.includes(i) && sumW(items, set) + items[i]!.w <= cap) set.push(i);
  }
  return set.sort((a, b) => a - b);
}
/** Aufzählung der Gegenstände. */
export const nameList = (v: Pick<Tv, 'tr'>, items: readonly Item[], set: readonly number[]): string => set.map((i) => v.tr(`i_${items[i]!.key}`)).join(', ');
export function packMessage(v: Tv, s: PackView): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const w = sumW(s.items, s.set);
  const pts = sumV(s.items, s.set);
  const free = s.cap - w;
  if (s.wrong !== null) return { text: v.tr('gNoRoom', { x: v.tr(`i_${s.items[s.wrong]!.key}`), w: s.items[s.wrong]!.w, f: free }), tone: 'no' };
  const best = bestPack(s.items, s.cap);
  const top = sumV(s.items, best);
  if (s.compare) return pts === top ? { text: v.tr('gBest', { p: pts }), tone: 'ok' } : { text: v.tr('gMore', { p: pts, t: top, a: nameList(v, s.items, best) }), tone: 'no' };
  if (!s.set.length) return { text: v.tr('gStart', { c: s.cap }), tone: 'info' };
  const same = greedy(s.items, s.cap, s.rule).join() === s.set.join();
  return { text: v.tr(same ? 'gRule' : 'gGo', { p: pts, w, f: free, r: v.tr(`r_${s.rule}`) }), tone: 'info' };
}
export function drawPack(v: View, r: Rect, s: PackView): void {
  const wide = !v.compact;
  const g = v.g;
  const { items } = s;
  const set = s.hidden ? [] : s.set;
  titleRow(v, v.tr('gTitle', { c: s.cap }), r.w);
  const bottom = footer(v, r, packMessage(v, s));
  const w = wide ? 462 : r.w - 16;
  const rank = orderBy(items, s.rule);
  const cx = [wide ? 250 : 176, wide ? 324 : 226, wide ? 400 : 276, wide ? 446 : 314].map((x) => x + 8);
  const head = (key: string, i: number) => text(v, v.tr(key), cx[i]!, 42, { size: 11.5, align: 'right', color: v.th.muted });
  head(wide ? 'gWeight' : 'kg', 0);
  head(wide ? 'gValue' : 'gPts', 1);
  head(wide ? 'gRatio' : 'gRatioS', 2);
  head('gRank', 3);
  const rh = wide ? 51 : 50;
  items.forEach((it, i) => {
    const on = set.includes(i);
    const bad = s.wrong === i;
    const box: Rect = { x: 8, y: 48 + i * rh, w, h: rh - 4 };
    const col = bad ? badColor(v) : on ? okColor(v) : v.th.text;
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fillStyle = withAlpha(col, on || bad ? (v.th.dark ? 0.24 : 0.13) : 0.03);
    g.fill();
    g.strokeStyle = on || bad ? col : withAlpha(v.th.text, 0.2);
    g.lineWidth = on || bad ? 2 : 1;
    g.stroke();
    g.restore();
    const mid = box.y + box.h / 2;
    drawTile(v, { x: box.x + 5, y: box.y + 4, w: wide ? 54 : 42, h: box.h - 8 }, it.key);
    const name = v.tr(`i_${it.key}`);
    text(v, `${on ? '✓ ' : ''}${name}`, box.x + (wide ? 70 : 52), mid, { size: wide ? 14 : 12.5, weight: 600, base: 'middle' });
    const num = (label: string, k: number, color?: string) => text(v, label, cx[k]!, mid, { size: 13.5, mono: true, align: 'right', base: 'middle', color });
    num(`${it.w}${wide ? ' kg' : ''}`, 0);
    num(String(it.v), 1);
    num(formatNumber(ratio(it), v.lang, { decimals: 2, fixed: true }), 2);
    num(String(rank.indexOf(i) + 1), 3, mainColor(v));
    if (!s.hidden) v.hit(`g-${i}`, box, v.tr('gItem', { x: name, w: it.w, p: it.v }));
  });
  const y = 48 + items.length * rh + 4;
  /** Rucksack als Leiste: ein Abschnitt je Gegenstand, so breit wie sein Gewicht. */
  const bag = (bx: number, by: number, bw: number) => {
    g.save();
    g.fillStyle = withAlpha(v.th.text, 0.05);
    g.fillRect(bx, by, bw, 24);
    let at = bx;
    set.forEach((i, k) => {
      const sw = (bw * items[i]!.w) / s.cap;
      g.fillStyle = withAlpha(k % 2 ? mainColor(v) : okColor(v), v.th.dark ? 0.45 : 0.32);
      g.fillRect(at + 1, by, sw - 2, 24);
      at += sw;
    });
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.strokeRect(bx, by, bw, 24);
    g.fillStyle = withAlpha(v.th.text, 0.4);
    for (let k = 1; k < s.cap; k++) g.fillRect(bx + (bw * k) / s.cap, by + 18, 1, 6);
    g.restore();
    let tx = bx;
    set.forEach((i) => {
      const sw = (bw * items[i]!.w) / s.cap;
      text(v, String(items[i]!.w), tx + sw / 2, by + 11, { size: 12, weight: 700, align: 'center', base: 'middle' });
      tx += sw;
    });
  };
  const nums = [
    { label: v.tr('gPacked'), value: s.hidden ? '?' : `${sumW(items, set)} / ${s.cap} kg` },
    { label: v.tr('gPoints'), value: s.hidden ? '?' : String(sumV(items, set)), color: warmColor(v) },
  ];
  const best = bestPack(items, s.cap);
  const versus = (box: Rect) =>
    bars(v, box, v.tr('compare'), [
      { label: v.tr('mine'), value: sumV(items, set), unit: v.tr('gPts'), color: warmColor(v) },
      ...RULES.map((k) => ({ label: v.tr(`r_${k}`), value: sumV(items, greedy(items, s.cap, k)), unit: v.tr('gPts') })),
      { label: v.tr('gTop'), value: sumV(items, best), unit: v.tr('gPts'), color: okColor(v) },
    ]);
  const open = s.compare && !s.hidden;
  if (!wide) {
    bag(8, y, w);
    if (open) versus({ x: 8, y: y + 32, w, h: bottom - y - 32 });
    else {
      stats(v, { x: 8, y: y + 32, w: w * 0.62, h: 50 }, nums);
      drawTile(v, { x: 8 + w * 0.62 + 8, y: y + 32, w: w * 0.38 - 8, h: bottom - y - 32 }, 'rucksack');
      paragraph(v, v.tr('gOrder', { r: v.tr(`r_${s.rule}`) }), 8, y + 92, w * 0.62, { size: 12, color: v.th.muted, maxLines: 3 });
    }
    return;
  }
  bag(8, y + 4, w);
  text(v, v.tr('gBar'), 8, y + 44, { size: 12, color: v.th.muted });
  const x = w + 24;
  const rw = r.w - x - 8;
  stats(v, { x, y: 34, w: rw, h: 54 }, nums);
  drawTile(v, { x, y: 98, w: rw, h: 130 }, 'rucksack');
  const ch = Math.min(140, bottom - 240 - 20);
  if (open) versus({ x, y: 240, w: rw, h: ch });
  else codeBox(v, { x, y: 240, w: rw, maxH: ch }, codeIn(PACK, v.lang).replace(/ {4}/g, '  '), 0, '', false);
  text(v, v.tr(open ? 'gSubsets' : 'gOrder', { r: v.tr(`r_${s.rule}`), k: 2 ** items.length }), x, Math.min(404, bottom - 6), { size: 12, color: v.th.muted });
}
