/** Ansicht „Selbst aufteilen“: jede Karte mit dem Pivot vergleichen; die Liste oben zeigt, was das Programm daraus macht. */
import { roundRect, type Rect } from '../../../sim-core';
import { cardRects, drawCard1 } from './cards';
import { heading, paragraph, text, type View } from './common';
import { cardLabel, type PlayState, type Side, type Task } from './model';
import { badColor, deepColor, footer, mainColor, okColor, panel, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface SelfState {
  input: readonly number[];
  task: Task;
  play: PlayState;
  errors: number;
  /** Letzter Versuch war falsch: gewählte Seite. */
  bad: Side | null;
}

export function selfMessage(v: Tv, s: SelfState): Message {
  const { play: p, input } = s;
  const name = (id: number) => cardLabel(input, id);
  const placed = p.last?.placed;
  if (!p.part) {
    if (s.task === 'ganz' || !placed) return { text: v.tr('hDoneAll', { k: p.cmp }), tone: 'ok' };
    return { text: v.tr('hDone', { p: name(placed.id), i: placed.at, k: p.cmp }), tone: 'ok' };
  }
  const [a, b] = [p.f[p.i]!, p.f[p.part.hi]!];
  const vars = { a: name(a), p: name(b) };
  if (s.bad) return { text: v.tr(input[a] === input[b] ? 'hBadTwin' : s.bad === 'L' ? 'hBadL' : 'hBadR', vars), tone: 'no' };
  const ask = v.tr('hAsk', vars);
  if (placed) return { text: `${v.tr('hPlaced', { p: name(placed.id), i: placed.at })} ${ask}`, tone: 'info' };
  return { text: ask, tone: 'info' };
}

/** Farbe eines Platzes in der Liste. */
function colorAt(v: View, p: PlayState, i: number): string | undefined {
  if (p.fixed.includes(i)) return okColor(v);
  if (!p.part || i < p.part.lo || i > p.part.hi) return undefined;
  if (i === p.part.hi) return deepColor(v);
  if (i < p.k) return mainColor(v);
  return i < p.i ? badColor(v) : i === p.i ? warmColor(v) : undefined;
}

/** Zone zum Antippen mit den Karten, die schon dort liegen. */
function zone(v: View, r: Rect, label: string, color: string, ids: readonly number[], s: SelfState, wrong: boolean): void {
  const g = v.g;
  panel(v, r);
  g.save();
  g.strokeStyle = wrong ? badColor(v) : color;
  g.lineWidth = wrong ? 3 : 2;
  if (wrong) g.setLineDash([5, 4]);
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.stroke();
  g.restore();
  text(v, wrong ? `✗ ${label}` : label, r.x + 10, r.y + 18, { size: v.compact ? 12.5 : 13.5, weight: 700, color: wrong ? badColor(v) : color });
  cardRects({ x: r.x + 10, y: r.y + 28, w: r.w - 20, h: r.h - 38 }, ids.length, v.compact ? 32 : 46, 4, true).forEach((c, k) => drawCard1(v, c, cardLabel(s.input, ids[k]!), { color }));
}

export function drawSelf(v: View, r: Rect, s: SelfState): void {
  const { play: p, input } = s;
  const wide = !v.compact;
  titleRow(v, v.tr('hTitle'), r.w, p.part && s.task === 'ganz' ? v.tr('hPart', { k: p.parts + 1 }) : '');
  const bottom = footer(v, r, selfMessage(v, s));
  const lw = wide ? r.w - 230 : r.w - 16;
  let y = 36;
  // Die Liste an Ort und Stelle
  heading(v, v.tr('hList'), 8, y + 10);
  const cells = cardRects({ x: 8, y: y + 18, w: lw, h: wide ? 42 : 36 }, input.length, wide ? 60 : 46, 5, true);
  cells.forEach((c, i) => {
    const color = colorAt(v, p, i);
    const inPart = Boolean(p.part && i >= p.part.lo && i <= p.part.hi);
    drawCard1(v, c, cardLabel(input, p.f[i]!), { color, strong: p.fixed.includes(i) || i === p.i || i === p.part?.hi, faded: Boolean(p.part) && !inPart && !p.fixed.includes(i) });
    text(v, String(i), c.x + c.w / 2, c.y + c.h + 13, { size: 11, align: 'center', color: v.th.muted });
  });
  y += wide ? 84 : 78;
  if (p.part) {
    const [a, b] = [p.f[p.i]!, p.f[p.part.hi]!];
    // Karte und Pivot groß nebeneinander
    const h = wide ? 66 : 54;
    const w = wide ? 58 : 46;
    const mid = 8 + lw / 2;
    const cap = wide ? 13.5 : 12.5;
    drawCard1(v, { x: mid - 26 - w, y, w, h }, cardLabel(input, a), { color: warmColor(v), strong: true });
    text(v, '<', mid, y + h / 2 + 1, { size: 24, weight: 700, mono: true, align: 'center', base: 'middle' });
    text(v, '?', mid, y + h + 1, { size: 13, weight: 700, align: 'center', color: v.th.muted });
    drawCard1(v, { x: mid + 26, y, w, h }, cardLabel(input, b), { color: deepColor(v), strong: true });
    text(v, v.tr('hCard'), mid - 36 - w, y + h / 2, { size: cap, weight: 700, align: 'right', base: 'middle', color: warmColor(v) });
    text(v, 'Pivot', mid + 36 + w, y + h / 2, { size: cap, weight: 700, base: 'middle', color: deepColor(v) });
    y += h + 12;
    const zh = wide ? 96 : 84;
    const half = (lw - 10) / 2;
    const name = cardLabel(input, b);
    const zones: [Side, Rect, string, string, number[]][] = [
      ['L', { x: 8, y, w: half, h: zh }, 'hSmall', mainColor(v), p.f.slice(p.part.lo, p.k)],
      ['R', { x: 18 + half, y, w: half, h: zh }, 'hBig', badColor(v), p.f.slice(p.k, p.i)],
    ];
    for (const [side, z, key, color, ids] of zones) {
      zone(v, z, v.tr(key, { p: name }), color, ids, s, s.bad === side);
      v.hit(`side-${side}`, z, v.tr(side === 'L' ? 'hPutL' : 'hPutR', { a: cardLabel(input, a), p: name }));
    }
    y += zh + 10;
  }
  const box = [
    { label: v.tr('stCmp'), value: String(p.cmp), color: badColor(v) },
    { label: v.tr('hErrors'), value: String(s.errors) },
    { label: v.tr('hFixed'), value: String(p.fixed.length), color: okColor(v) },
  ];
  if (wide) {
    const x = lw + 22;
    const w = r.w - x - 8;
    drawTile(v, { x, y: 36, w, h: 180 }, 'sieb', v.tr('tSieve'));
    drawTile(v, { x, y: 228, w, h: bottom - 228 }, p.part ? 'aepfel' : 'nadel', v.tr(p.part ? 'tApples' : 'tPin'));
    heading(v, v.tr('hRule'), 8, y + 12);
    paragraph(v, v.tr('hRuleText'), 8, y + 18, lw * 0.52, { size: 13, maxLines: 4 });
    stats(v, { x: 8 + lw * 0.56, y, w: lw * 0.44, h: Math.min(62, bottom - y) }, box);
    return;
  }
  stats(v, { x: 8, y, w: lw, h: 50 }, box);
  y += 58;
  if (bottom - y > 76) drawTile(v, { x: 8, y, w: lw, h: bottom - y }, p.part ? 'sieb' : 'nadel', bottom - y > 110 ? v.tr(p.part ? 'tSieve' : 'tPin') : '');
}
