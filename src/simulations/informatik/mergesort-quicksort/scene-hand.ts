/** Ansicht „Selbst machen“: zwei Stapel mischen oder Karten nach dem Pivot zerlegen, Karte für Karte. */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawPlayingCard } from './cells';
import { heading, paragraph, text, type View } from './common';
import { playMerge, playSplit, type MergeTask, type Side, type SplitTask } from './model';
import { badColor, deepColor, footer, mainColor, okColor, panel, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export type HandNote = { bad: Side } | null;
export type HandState = { n: number; moves: string; errors: number; note: HandNote } & ({ what: 'mischen'; task: MergeTask } | { what: 'zerlegen'; task: SplitTask });

export function handMessage(v: Tv, s: HandState): Message {
  if (s.what === 'mischen') {
    const p = playMerge(s.task, s.moves);
    if (p.done) return { text: v.tr('hMergeDone', { k: p.cmp, m: s.n - 1 }), tone: 'ok' };
    if (s.note) return { text: v.tr('hMergeBad'), tone: 'no' };
    const one = p.i >= s.task.a.length || p.k >= s.task.b.length;
    return { text: v.tr(one ? 'hMergeRest' : 'hMergeAsk'), tone: 'info' };
  }
  const p = playSplit(s.task, s.moves);
  if (p.done) return { text: v.tr('hSplitDone', { p: s.task.pivot, i: p.left.length }), tone: 'ok' };
  if (s.note) return { text: v.tr('hSplitBad', { a: s.task.cards[p.at]!, p: s.task.pivot }), tone: 'no' };
  return { text: v.tr('hSplitAsk', { a: s.task.cards[p.at]!, p: s.task.pivot }), tone: 'info' };
}

/** Karten nebeneinander; wird es eng, überlappen sie. */
function cards(v: View, r: Rect, list: readonly number[], color: string, front: number, cw: number): void {
  if (!list.length) return;
  const step = Math.min(cw + 6, list.length > 1 ? (r.w - cw) / (list.length - 1) : cw);
  const w = cw + step * (list.length - 1);
  const x = r.x + (r.w - w) / 2;
  // Von hinten nach vorn, damit die vordere Karte ganz zu sehen ist
  for (let i = list.length - 1; i >= 0; i--) drawPlayingCard(v, x + i * step, r.y, cw, r.h, String(list[i]), color, i === front);
}
function zone(v: View, r: Rect, label: string, color: string, active: boolean): void {
  const g = v.g;
  panel(v, r);
  g.save();
  g.strokeStyle = active ? color : withAlpha(v.th.text, 0.2);
  g.lineWidth = active ? 2 : 1;
  g.beginPath();
  g.roundRect(r.x, r.y, r.w, r.h, 10);
  g.stroke();
  g.restore();
  text(v, label, r.x + r.w / 2, r.y + 18, { size: 13, weight: 700, align: 'center', color });
}

export function drawHand(v: View, r: Rect, s: HandState): void {
  const merging = s.what === 'mischen';
  titleRow(v, v.tr(merging ? 'hTitleMerge' : 'hTitleSplit'), r.w, v.tr('hCount', { k: s.moves.length, n: merging ? s.n : s.n - 1 }));
  const bottom = footer(v, r, handMessage(v, s));
  const wide = !v.compact;
  const x = 8;
  // Breit: rechts eine Spalte für Zahlen und Bild
  const w = wide ? r.w - 216 : r.w - 16;
  const gap = 10;
  const half = (w - gap) / 2;
  const cw = wide ? 58 : 38;
  const ch = wide ? 92 : 56;
  const zh = ch + 40;
  const y = 36;
  const zoneL: Rect = { x, y: 0, w: half, h: zh };
  const zoneR: Rect = { x: x + half + gap, y: 0, w: half, h: zh };
  const inner = (z: Rect): Rect => ({ x: z.x + 8, y: z.y + 28, w: z.w - 16, h: ch });
  let compared: number;
  if (s.what === 'mischen') {
    const p = playMerge(s.task, s.moves);
    compared = p.cmp;
    const [a, b] = [s.task.a.slice(p.i), s.task.b.slice(p.k)];
    zoneL.y = zoneR.y = y;
    zone(v, zoneL, v.tr('hLeft'), mainColor(v), a.length > 0 && !p.done);
    zone(v, zoneR, v.tr('hRight'), deepColor(v), b.length > 0 && !p.done);
    cards(v, inner(zoneL), a, mainColor(v), 0, cw);
    cards(v, inner(zoneR), b, deepColor(v), 0, cw);
    if (a.length) v.hit('side-L', zoneL, v.tr('hTakeL', { a: a[0]! }));
    if (b.length) v.hit('side-R', zoneR, v.tr('hTakeR', { a: b[0]! }));
    const out: Rect = { x, y: y + zh + 14, w, h: zh };
    zone(v, out, v.tr('hOut'), okColor(v), p.done);
    cards(v, inner(out), p.out, okColor(v), -1, cw);
  } else {
    const p = playSplit(s.task, s.moves);
    compared = p.at;
    const open = s.task.cards.slice(p.at);
    // Oben die offenen Karten (die vordere ist dran) und der Pivot
    const top: Rect = { x, y, w, h: zh };
    zone(v, top, p.done ? v.tr('hSplitTop') : v.tr('hOpen'), v.th.muted, false);
    const pw = cw + 14;
    cards(v, { ...inner(top), w: w - 16 - pw - 16 }, open, warmColor(v), 0, cw);
    drawPlayingCard(v, x + w - 8 - pw, y + 28, pw, ch, String(s.task.pivot), p.done ? okColor(v) : deepColor(v), true);
    text(v, 'Pivot', x + w - 8 - pw / 2, y + 18, { size: 13, weight: 700, align: 'center', color: p.done ? okColor(v) : deepColor(v) });
    zoneL.y = zoneR.y = y + zh + 14;
    zone(v, zoneL, v.tr('hSmall', { p: s.task.pivot }), mainColor(v), !p.done);
    zone(v, zoneR, v.tr('hBig', { p: s.task.pivot }), badColor(v), !p.done);
    cards(v, inner(zoneL), p.left, mainColor(v), -1, cw);
    cards(v, inner(zoneR), p.right, badColor(v), -1, cw);
    if (!p.done) {
      v.hit('side-L', zoneL, v.tr('hPutL', { a: open[0]! }));
      v.hit('side-R', zoneR, v.tr('hPutR', { a: open[0]! }));
    }
  }
  const items = [
    { label: v.tr('stCmp'), value: String(compared), color: badColor(v) },
    { label: v.tr('hErrors'), value: String(s.errors) },
  ];
  const key = merging ? 'karten' : 'sieb';
  const cap = v.tr(merging ? 'tCards' : 'tSieve');
  const y2 = y + 2 * zh + 28;
  if (wide) {
    const sx = x + w + 14;
    const sw = r.w - sx - 8;
    stats(v, { x: sx, y, w: sw, h: 62 }, items);
    drawTile(v, { x: sx, y: y + 74, w: sw, h: 200 }, key, cap);
    heading(v, v.tr('hRule'), x, y2 + 10);
    drawRuleText(v, x, y2 + 16, w, merging);
    drawTile(v, { x: sx, y: y + 284, w: sw, h: Math.max(60, bottom - y - 284) }, merging ? 'reissverschluss' : 'waage');
  } else {
    stats(v, { x, y: y2, w, h: 50 }, items);
    drawRuleText(v, x, y2 + 56, w, merging);
    const ty = y2 + 110;
    if (bottom - ty > 70) drawTile(v, { x, y: ty, w, h: bottom - ty }, key, cap);
  }
}
function drawRuleText(v: View, x: number, y: number, w: number, merging: boolean): void {
  paragraph(v, v.tr(merging ? 'hRuleMerge' : 'hRuleSplit'), x, y, w, { size: v.compact ? 12.5 : 14, maxLines: 3 });
}
