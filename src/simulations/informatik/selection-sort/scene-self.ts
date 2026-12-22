/** Ansicht „Minimum selbst suchen“: verdeckte Karten, sichtbar sind nur das Minimum und der Wert auf Platz j. */
import type { Rect } from '../../../sim-core';
import { cardRects, drawCard1 } from './cards';
import { chip, heading, paragraph, text, type View } from './common';
import type { Move, PlayState } from './model';
import { badColor, deepColor, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface SelfState {
  n: number;
  play: PlayState;
  covered: boolean;
  errors: number;
  /** Letzter Versuch war falsch. */
  bad: Move | null;
}

export function selfMessage(v: Tv, s: SelfState): Message {
  const p = s.play;
  if (p.done) return { text: v.tr('hDone', { k: p.cmp, s: p.swaps, m: s.n - 1 }), tone: 'ok' };
  const vars = { a: p.f[p.j] ?? 0, b: p.f[p.m]!, i: p.i, m: p.m, j: p.j };
  if (s.bad) return { text: v.tr(`hBad${s.bad}`, vars), tone: 'no' };
  if (p.phase === 'swap') return { text: v.tr('hAskSwap', vars), tone: 'info' };
  if (p.i > 0 && p.j === p.i + 1) return { text: v.tr('hPass', vars), tone: 'info' };
  return { text: v.tr('hAsk', vars), tone: 'info' };
}
/** Ist die Karte auf Platz k gerade zu sehen? */
export const visible = (s: SelfState, k: number): boolean => !s.covered || s.play.done || k < s.play.i || k === s.play.m || (s.play.phase === 'search' ? k === s.play.j : k === s.play.i);

function drawCards(v: View, r: Rect, s: SelfState): void {
  const p = s.play;
  cardRects(r, s.n, v.compact ? 58 : 74, v.compact ? 5 : 10).forEach((c, k) => {
    const fixed = p.done || k < p.i;
    const min = !p.done && k === p.m;
    const now = !p.done && p.phase === 'search' && k === p.j;
    const seen = visible(s, k);
    drawCard1(v, c, seen ? String(p.f[k]!) : '?', { color: fixed ? okColor(v) : min ? deepColor(v) : now ? warmColor(v) : undefined, strong: min || now, dashed: now, faded: !seen, mark: fixed ? '✓' : undefined });
    const x = c.x + c.w / 2;
    text(v, String(k), x, c.y + c.h + 17, { size: 12, mono: true, align: 'center', color: v.th.muted });
    if (p.done) return;
    const names = [k === p.i ? 'i' : '', now ? 'j' : '', min ? 'm' : ''].filter(Boolean).join(',');
    if (names) text(v, `▲ ${names}`, x, c.y + c.h + 38, { size: 14, weight: 700, mono: true, align: 'center', color: min ? deepColor(v) : now ? warmColor(v) : mainColor(v) });
  });
}

export function drawSelf(v: View, r: Rect, s: SelfState): void {
  const p = s.play;
  const wide = !v.compact;
  titleRow(v, v.tr('hTitle'), r.w, p.done ? '' : v.tr('hPassNo', { p: p.i + 1, n: s.n - 1 }));
  const bottom = footer(v, r, selfMessage(v, s));
  const lw = wide ? r.w - 230 : r.w - 16;
  const btnH = 52;
  drawCards(v, { x: 8, y: 56, w: lw, h: wide ? 118 : 78 }, s);
  // Was sich das Programm merkt
  let y = wide ? 242 : 196;
  if (!p.done) {
    text(v, v.tr('hMemo', { m: p.m, b: p.f[p.m]! }), 8 + lw / 2, y, { size: wide ? 15 : 13.5, weight: 700, align: 'center', color: deepColor(v) });
    const bw = (lw - 10) / 2;
    const search = p.phase === 'search';
    const keys: readonly Move[] = search ? ['N', 'B'] : ['T', 'W'];
    keys.forEach((k, i) => {
      const box: Rect = { x: 8 + i * (bw + 10), y: y + 14, w: bw, h: btnH };
      chip(v, box, v.tr(`hBtn${k}`), { size: wide ? 15 : 13.5, active: s.bad === k, accent: s.bad === k ? badColor(v) : mainColor(v) });
      v.hit(`move-${k}`, box, v.tr(`hBtn${k}`));
    });
  }
  y += 14 + btnH + 12;
  const box = [
    { label: v.tr('stCmp'), value: String(p.cmp), color: badColor(v) },
    { label: v.tr('stSwap'), value: String(p.swaps), color: warmColor(v) },
    { label: v.tr('hErrors'), value: String(s.errors) },
  ];
  if (wide) {
    const x = lw + 22;
    const w = r.w - x - 8;
    drawTile(v, { x, y: 40, w, h: 176 }, 'verdeckt', v.tr('tCovered'));
    drawTile(v, { x, y: 228, w, h: bottom - 228 }, 'apfelkorb', v.tr('tApples'));
    heading(v, v.tr('hRule'), 8, y + 12);
    paragraph(v, v.tr('hRuleText'), 8, y + 18, lw * 0.46 - 12, { size: 13.5, maxLines: 5 });
    stats(v, { x: 8 + lw * 0.46, y, w: lw * 0.54, h: Math.min(62, bottom - y) }, box);
    return;
  }
  stats(v, { x: 8, y, w: r.w - 16, h: 50 }, box);
  y += 58;
  if (bottom - y > 90) drawTile(v, { x: 8, y, w: r.w - 16, h: bottom - y }, p.done ? 'apfelkorb' : 'verdeckt', v.tr(p.done ? 'tApples' : 'tCovered'));
}
