/** Ansicht „Lebensspiel“: Startmuster wählen und Generation für Generation verfolgen. */
import type { Rect } from '../../../sim-core';
import { drawChart } from './chart';
import type { View } from './common';
import { alive, look, MAX_GEN, PATTERNS, runGrid, startGrid, LIFE, type Edge, type Grid, type Look, type PatternId } from './model';
import { chips, drawCells, footer, mainColor, titleRow, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface LifeState {
  id: PatternId;
  edge: Edge;
  n: number;
  list: readonly Grid[];
  look: Look;
  hidden: boolean;
  /** Verdeckt wurde „Nächster Schritt“ oder „Abspielen“ versucht. */
  held?: boolean;
}
let memo: { key: string; list: Grid[] } = { key: '', list: [] };
export function lifeState(id: PatternId, edge: Edge, n: number, hidden = false): LifeState {
  const key = `${id}/${edge}`;
  if (memo.key !== key) memo = { key, list: runGrid(startGrid(id), MAX_GEN, LIFE, edge) };
  const k = Math.min(MAX_GEN, Math.max(0, n));
  return { id, edge, n: k, list: memo.list, look: look(memo.list, k, edge), hidden };
}
/** Verschiebung in Worten: schräg, waagerecht oder senkrecht. */
export function shiftText(v: Tv, dx: number, dy: number): string {
  const d = Math.max(Math.abs(dx), Math.abs(dy));
  return v.tr(dx && dy ? 'mvDiag' : dx ? 'mvRow' : 'mvCol', { d: v.tr(d === 1 ? 'oneCell' : 'manyCells', { d }) });
}
export function lifeMessage(v: Tv, s: LifeState): Message {
  if (s.hidden && s.held) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden || s.n === 0) return { text: v.tr(`gAsk_${s.id}`), tone: 'info' };
  const k = alive(s.list[s.n]!);
  const head = v.tr(k === 1 ? 'gLineOne' : 'gLine', { n: s.n, k });
  const l = s.look;
  const rest =
    l.kind === 'blinkt' ? v.tr('gBlinkt', { p: l.period }) : l.kind === 'wandert' ? v.tr('gWandert', { s: shiftText(v, l.dx, l.dy) }) : v.tr(l.kind === 'unruhig' && s.id === 'kanone' && s.edge === 'tot' ? 'gKanone' : `g_${l.kind}`);
  return { text: `${head} ${rest}`, tone: l.kind === 'unruhig' ? 'info' : 'ok' };
}
const PICTURE: Record<PatternId, ImageKey> = {
  block: 'fliesen',
  blinker: 'karopapier',
  pulsar: 'schneeflocke',
  gleiter: 'gobrett',
  segler: 'gobrett',
  fuenfer: 'petrischale',
  kanone: 'domino',
  zufall: 'petrischale',
};
export function drawLife(v: View, r: Rect, s: LifeState): void {
  const wide = !v.compact;
  const n = s.hidden ? 0 : s.n;
  titleRow(v, v.tr('gTitle'), r.w, s.hidden ? '' : v.tr('gen', { n }));
  const end = footer(v, r, lifeMessage(v, s));
  const h = chips(
    v,
    8,
    30,
    r.w - 16,
    PATTERNS.map((id, i) => ({ id: `m${i}`, label: v.tr(`mu_${id}`), active: id === s.id })),
    wide ? 8 : 4,
    12,
  );
  const y = 30 + h + 10;
  const grid = drawCells(v, { x: 8, y, w: wide ? 526 : r.w - 16, h: end - y }, s.list[n]!);
  const side: Rect = wide ? { x: 552, y: y - 4, w: r.w - 560, h: 190 } : { x: 8, y: grid.r.y + grid.r.h + 10, w: r.w - 16, h: Math.min(230, end - grid.r.y - grid.r.h - 14) };
  const max = n <= 20 ? 20 : n <= 50 ? 50 : n <= 100 ? 100 : MAX_GEN;
  drawChart(v, side, [{ points: s.list.slice(0, n + 1).map((g, i) => [i, alive(g)] as const), color: mainColor(v), label: v.tr('gCurve'), dots: max === 20 }], { x: v.tr('gTime'), y: '', xMax: max });
  const ty = side.y + side.h + 8;
  if (end - ty > 70) drawTile(v, wide ? { x: side.x, y: ty, w: side.w, h: end - ty } : { x: 8, y: ty, w: r.w - 16, h: end - ty }, PICTURE[s.id]);
}
