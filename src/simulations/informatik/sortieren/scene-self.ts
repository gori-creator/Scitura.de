/**
 * Ansicht „Selbst sortieren“: zwei Elemente antippen (das ist ein Vergleich),
 * dann „Tauschen“. Die Zähler laufen mit; ist die Reihung sortiert, folgt ein
 * Vergleich mit den fünf Verfahren auf derselben Ausgangsreihung.
 */
import { type Rect } from '../../../sim-core';
import { counterItems, drawCounters, type ArrayStyle, type Role } from '../../../sim-core/info';
import { card, drawChip, drawSortArray, legendRow, paragraph, text, type View } from './common';
import { isSorted, type SortState } from './model';
import { drawPicture, drawSideTile, drawStackTile } from './tiles';
import type { Counters } from '../../../sim-core/info';

/** Wort zur Zahl der Bewegungen: [Einzahl, Mehrzahl]. */
const MOVE_WORD = { swaps: ['wSwap1', 'wSwaps'], shifts: ['wShift1', 'wShifts'], placed: ['wPlaced1', 'wPlaced'] } as const;

export interface SelfReference {
  bubble: Counters;
  selection: Counters;
  insertion: Counters;
  merge: Counters;
  quick: Counters;
  /** Kleinste Zahl beliebiger Vertauschungen (bei gleichen Werten nur Obergrenze). */
  minSwaps: number;
  distinct: boolean;
}

export interface SelfState {
  values: number[];
  ids: number[];
  /** Angetippte Plätze (höchstens zwei). */
  sel: number[];
  compares: number;
  swaps: number;
  /** Letztes Ereignis für die Meldung. */
  last: 'start' | 'pick' | 'compare' | 'swap' | 'solved' | 'already';
  /** Werte des letzten Vergleichs bzw. Tauschs. */
  pair: [number, number] | null;
  prev: SortState | null;
  anim: number;
  style: ArrayStyle;
  tags: boolean;
  ref: SelfReference;
}

export function selfState(s: SelfState): SortState {
  const n = s.values.length;
  const sorted = isSorted(s.values);
  const roles: (Role | null)[] = new Array<Role | null>(n).fill(null);
  if (sorted && (s.last === 'solved' || s.last === 'already')) roles.fill('done');
  else if (s.last === 'swap') s.sel.forEach((i) => (roles[i] = 'swap'));
  else if (s.sel.length === 2) s.sel.forEach((i) => (roles[i] = 'compare'));
  else s.sel.forEach((i) => (roles[i] = 'current'));
  return { values: s.values, ids: s.ids, roles, ptrs: [], vars: [], sorted: 0 };
}

/** Meldung unter der Reihung. */
export function selfMessage(v: View, s: SelfState): string {
  const [a, b] = s.pair ?? [0, 0];
  switch (s.last) {
    case 'start':
      return v.tr('selfStart');
    case 'pick':
      return v.tr('selfPick');
    case 'compare':
      return a === b ? v.tr('selfEqual', { a, b }) : v.tr('selfCompare', { a, b, rel: a > b ? '>' : '<' });
    case 'swap':
      return v.tr('selfSwapped', { a, b });
    case 'already':
      return v.tr('selfAlready');
    case 'solved':
      return v.tr('selfSolved', { c: s.compares, s: s.swaps });
  }
}

export function drawSelf(v: View, r: Rect, s: SelfState): void {
  const st = selfState(s);
  const wide = r.w >= 600 && !v.compact;
  const x = r.x + 10;
  const w = r.w - 20;
  const accent = v.th.series[0]!;
  let y = r.y + 10;
  text(v, v.tr('selfTitle'), x, y + 15, { size: wide ? 16 : 14.5, weight: 700 });
  y += 24;
  legendRow(v, ['current', 'compare', 'swap', 'done'], x, y + 8);
  y += 22;

  const solved = isSorted(s.values) && (s.last === 'solved' || s.last === 'already');
  const msgH = solved ? (wide ? 128 : 216) : 52;
  const chipH = 46;
  const countersH = 50;
  const bottom = msgH + chipH + countersH + 3 * 8;
  const arr: Rect = { x: r.x + 4, y, w: r.w - 8, h: Math.max(110, r.y + r.h - 8 - y - bottom) };
  // Schmale Bühne: Foto über den Balken, nur wenn diese danach noch hoch genug bleiben
  if (!wide && arr.h >= 290) {
    drawSideTile(v, 'regal', x, arr.y, 76, Math.min(120, w - 160));
    arr.y += 82;
    arr.h -= 82;
  }
  const cells = drawSortArray(v, arr, st, { style: s.style, tags: s.tags, anim: { prev: s.prev, t: s.anim }, showValue: true, showIndex: true });
  const n = s.values.length;
  const slot = n > 1 ? cells[1]!.x - cells[0]!.x : arr.w;
  cells.forEach((c, i) => {
    const zone: Rect = { x: c.x - (slot - c.w) / 2, y: arr.y, w: slot, h: arr.h };
    v.hit(`e${i}`, zone, v.tr('selfSlot', { i, v: s.values[i]! }));
  });
  // Breite Bühne: Foto im freien Rand links neben den Balken (außerhalb der Tippflächen)
  const free = cells[0]!.x - (slot - cells[0]!.w) / 2 - x - 12;
  if (wide && free >= 110) {
    const tw = Math.min(200, free);
    drawStackTile(v, 'regal', x, arr.y + Math.max(0, (arr.h - tw / 2 - 40) / 2), tw);
  }
  y = arr.y + arr.h + 8;

  // Balkenwaage links neben dem Zähler „Vergleiche“
  const scale = wide ? 50 : 36;
  drawPicture(v, 'waage', { x: wide ? x + w / 4 - 110 : x, y: y + 2, w: scale, h: scale }, false);
  drawCounters(v.g, v.th, {
    x,
    y,
    w,
    size: wide ? 15 : 13.5,
    items: counterItems({ comparisons: s.compares, swaps: s.swaps }, ['comparisons', 'swaps'], v.lang),
  });
  y += countersH + 8;

  // Meldung
  const box: Rect = { x, y, w, h: msgH };
  card(v, box, solved ? v.th.series[2]! : accent);
  const msg = selfMessage(v, s);
  let h = paragraph(v, msg, box.x + 12, box.y + 9, box.w - 24, { size: wide ? 14.5 : 13.5, maxLines: solved ? 3 : 2, weight: 500 });
  if (solved) {
    const ref = s.ref;
    const row = (k: string, c: Counters, move: 'swaps' | 'shifts' | 'placed') => v.tr('selfRef', { name: v.tr(k), c: c.comparisons ?? 0, m: c[move] ?? 0, mw: v.tr(MOVE_WORD[move][(c[move] ?? 0) === 1 ? 0 : 1]) });
    const lines = [v.tr('selfRefHead'), row('nBubble', ref.bubble, 'swaps'), row('nSelection', ref.selection, 'swaps'), row('nInsertion', ref.insertion, 'shifts'), row('nMerge', ref.merge, 'placed'), row('nQuick', ref.quick, 'swaps')];
    h += 4;
    const size = wide ? 13 : 12;
    if (wide) {
      // zwei Spalten, damit der Kasten flach bleibt
      h += paragraph(v, lines[0]!, box.x + 12, box.y + 9 + h, box.w - 24, { size, color: v.th.muted, maxLines: 1 });
      paragraph(v, lines.slice(4).join('\n'), box.x + box.w / 2, box.y + 9 + h, box.w / 2 - 12, { size, color: v.th.muted, maxLines: 3 });
      h += paragraph(v, lines.slice(1, 4).join('\n'), box.x + 12, box.y + 9 + h, box.w / 2 - 16, { size, color: v.th.muted, maxLines: 3 });
    } else h += paragraph(v, lines.join('\n'), box.x + 12, box.y + 9 + h, box.w - 24, { size, color: v.th.muted, maxLines: 6 });
    if (ref.distinct) paragraph(v, v.tr('selfMin', { k: ref.minSwaps }), box.x + 12, box.y + 9 + h, box.w - 24, { size: wide ? 13 : 12, color: v.th.muted, maxLines: 2 });
  }
  y += msgH + 8;

  // Knopf „Tauschen“ im Bild (zusätzlich zum Knopf unter der Bühne)
  const can = s.sel.length === 2 && s.last !== 'swap';
  const chip: Rect = { x, y, w: Math.min(w, 190), h: chipH };
  drawChip(v, chip, v.tr('selfSwap'), { active: can });
  if (can) v.hit('swap', chip, v.tr('selfSwap'));
}
