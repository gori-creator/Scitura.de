/** Ansicht „Selbst tauschen“: für jedes Nachbarpaar entscheiden, wie Bubble Sort es tut. */
import type { Rect } from '../../../sim-core';
import { drawSortArray, type Role, type SortState } from '../../../sim-core/info';
import { chip, heading, paragraph, type View } from './common';
import type { Move, PlayState } from './model';
import { badColor, footer, mainColor, stats, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface SelfState {
  n: number;
  play: PlayState;
  /** Stand vor dem letzten Zug, zum Gleiten. */
  prev: PlayState | null;
  t: number;
  errors: number;
  /** Letzter Versuch war falsch. */
  bad: Move | null;
}

export function selfMessage(v: Tv, s: SelfState): Message {
  const p = s.play;
  if (p.done) return { text: v.tr(p.early ? 'hEarly' : 'hDone', { k: p.cmp, s: p.swaps }), tone: 'ok' };
  const vars = { a: p.f[p.j]!, b: p.f[p.j + 1]! };
  if (s.bad) return { text: v.tr(s.bad === 'T' ? 'hBadSwap' : 'hBadKeep', vars), tone: 'no' };
  if (p.j === 0 && p.pass > 0) return { text: v.tr('hPass', { p: p.pass + 1, m: p.f[s.n - p.pass]!, ...vars }), tone: 'info' };
  return { text: v.tr('hAsk', vars), tone: 'info' };
}

export function arrayState(p: PlayState): SortState {
  const n = p.f.length;
  const roles: (Role | null)[] = p.f.map((_, i) => (p.done || i >= n - p.pass ? 'done' : i === p.j || i === p.j + 1 ? 'compare' : null));
  return { values: p.f, ids: p.ids, roles, ptrs: p.done ? [] : [{ index: p.j, label: 'j', series: 3 }], vars: [], sorted: 0 };
}

export function drawSelf(v: View, r: Rect, s: SelfState): void {
  const p = s.play;
  const wide = !v.compact;
  titleRow(v, v.tr('hTitle'), r.w, p.done ? '' : v.tr('hPassNo', { p: p.pass + 1, n: s.n - 1 }));
  const bottom = footer(v, r, selfMessage(v, s));
  const lw = wide ? r.w - 230 : r.w - 16;
  const btnH = 52;
  // Breit: die Balken nehmen nur, was Knöpfe, Kennzahlen und Regel übrig lassen
  const ah = wide ? Math.max(140, Math.min(236, bottom - 232)) : 210;
  const st = arrayState(p);
  drawSortArray(v, { x: 8, y: 34, w: lw, h: ah }, st, { style: 'bars', showValue: true, anim: s.prev ? { prev: arrayState(s.prev), t: s.t } : undefined, max: Math.max(...p.f) });
  let y = 34 + ah + 8;
  if (!p.done) {
    const bw = (lw - 10) / 2;
    const [a, b] = [p.f[p.j]!, p.f[p.j + 1]!];
    const left: Rect = { x: 8, y, w: bw, h: btnH };
    const right: Rect = { x: 18 + bw, y, w: bw, h: btnH };
    chip(v, left, `⇄ ${v.tr('hSwap')}`, { size: 15, active: s.bad === 'T', accent: s.bad === 'T' ? badColor(v) : mainColor(v) });
    chip(v, right, `→ ${v.tr('hKeep')}`, { size: 15, active: s.bad === 'W', accent: s.bad === 'W' ? badColor(v) : mainColor(v) });
    v.hit('move-T', left, v.tr('hSwapAria', { a, b }));
    v.hit('move-W', right, v.tr('hKeepAria', { a, b }));
  }
  y += btnH + 10;
  const box = [
    { label: v.tr('stCmp'), value: String(p.cmp), color: badColor(v) },
    { label: v.tr('stSwap'), value: String(p.swaps), color: v.th.series[3]! },
    { label: v.tr('hErrors'), value: String(s.errors) },
  ];
  if (wide) {
    const x = lw + 22;
    const w = r.w - x - 8;
    drawTile(v, { x, y: 40, w, h: 176 }, p.done ? 'glas' : 'blasen', v.tr(p.done ? 'tGlass' : 'tBubbles'));
    drawTile(v, { x, y: 228, w, h: bottom - 228 }, 'matroschkas', v.tr('tDolls'));
    stats(v, { x: 8, y, w: lw, h: 48 }, box);
    heading(v, v.tr('hRule'), 8, y + 64);
    paragraph(v, v.tr('hRuleText'), 8, y + 70, lw, { size: 13, maxLines: Math.floor((bottom - y - 70) / 18) });
    return;
  }
  stats(v, { x: 8, y, w: r.w - 16, h: 50 }, box);
  y += 58;
  if (bottom - y > 90) drawTile(v, { x: 8, y, w: r.w - 16, h: bottom - y }, p.done ? 'glas' : 'blasen', v.tr(p.done ? 'tGlass' : 'tBubbles'));
}
