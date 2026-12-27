/** Ansicht „Rückkopplung“: Der Bestand wirkt auf seinen eigenen Fluss zurück. */
import type { Rect } from '../../../sim-core';
import { drawChart } from './chart';
import { heading, paragraph, type View } from './common';
import { feedbackSystem, loopOf, MAX_ROUND, net, ROOM, run, SYSTEMS, withoutLoop, type Loop, type System, type SystemId } from './model';
import { chips, drawModel, equals, footer, mainColor, titleRow, warmColor, type Message, type Pipe, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface LoopState {
  id: SystemId;
  percent: number;
  n: number;
  sys: System;
  list: number[];
  /** Mit gleichbleibendem Fluss gerechnet. */
  flat: number[];
  loop: Loop;
  hidden: boolean;
  /** Verdeckt wurde „Nächster Schritt“ versucht. */
  held?: boolean;
}
export function loopState(id: SystemId, percent: number, n: number, hidden = false): LoopState {
  const sys = feedbackSystem(id, percent);
  const loop = sys.inflow.kind !== 'kein' ? loopOf(sys.inflow.kind, 'in') : loopOf(sys.outflow.kind, 'out');
  return { id, percent, n: Math.min(MAX_ROUND, Math.max(0, n)), sys, list: run(sys, 1, MAX_ROUND), flat: run(withoutLoop(sys), 1, MAX_ROUND), loop, hidden };
}
/** Werte des Tees mit einer Nachkommastelle, gezählte Dinge gerundet. */
export const showValue = (v: Tv, s: Pick<LoopState, 'id'>, x: number): string => (s.id === 'tee' ? `${v.fmt.num(x, 1)} °C` : v.fmt.num(x, 0));
export function loopMessage(v: Tv, s: LoopState): Message {
  if (s.hidden && s.held) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden || s.n === 0) return { text: v.tr(`lAsk_${s.id}`), tone: 'info' };
  const [a, b] = [s.list[s.n - 1]!, s.list[s.n]!];
  const f = Math.abs(b - a);
  const line = v.tr(`lLine_${s.id}`, { n: s.n, q: equals([a, b - a], b, s.id === 'tee' ? 1 : 0), a: showValue(v, s, a), f: showValue(v, s, f), b: showValue(v, s, b) });
  const first = Math.abs(s.list[1]! - s.list[0]!);
  if (s.n === 1) return { text: line, tone: 'info' };
  const rest = s.id === 'geruecht' ? (f > first && f >= Math.abs(a - s.list[s.n - 2]!) ? 'lGrow' : 'lSlow') : s.id === 'tee' ? 'lCalm' : 'lGrow';
  return { text: `${line} ${v.tr(rest)}`, tone: 'ok' };
}
const PICTURE: Record<SystemId, ImageKey> = { kaninchen: 'kaninchen', tee: 'teetasse', geruecht: 'megafon' };
export function drawLoop(v: View, r: Rect, s: LoopState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('lTitle'), r.w, s.hidden ? '' : v.tr(`lRound_${s.id}`, { n: s.n }));
  const end = footer(v, r, loopMessage(v, s));
  chips(
    v,
    8,
    30,
    r.w - 16,
    SYSTEMS.map((id, i) => ({ id: `s${i}`, label: v.tr(`sy_${id}`), active: id === s.id })),
    3,
  );
  const now = s.list[s.n]!;
  const pipe: Pipe = { name: v.tr(`lFlow_${s.id}`), formula: v.tr(`lRule_${s.id}`, { p: s.percent }), loop: s.hidden ? 'keine' : s.loop };
  const tea = s.id === 'tee';
  const left: Rect = { x: 8, y: 84, w: wide ? 372 : r.w - 16, h: 136 };
  drawModel(v, left, { stock: v.tr(`lStock_${s.id}`), value: s.hidden && s.n > 0 ? '?' : showValue(v, s, now), inn: tea ? null : pipe, out: tea ? pipe : null });
  let y = left.y + left.h + 10;
  if (!s.hidden) {
    heading(v, v.tr(`lKind_${s.loop}`), 8, y + 10, warmColor(v));
    y += 16;
    y += paragraph(v, v.tr(`lWhy_${s.id}`), 8, y, left.w, { size: 13, maxLines: 4 }) + 6;
  } else y += paragraph(v, v.tr('lThink'), 8, y, left.w, { size: 13, maxLines: 4 }) + 6;
  const area: Rect = wide ? { x: 396, y: 88, w: r.w - 404, h: end - 88 } : { x: 8, y: y + 4, w: r.w - 16, h: Math.min(330, end - y - 4) };
  const cut = (list: readonly number[]) => (s.hidden ? list.slice(0, 1) : list.slice(0, s.n + 1)).map((b, t) => [t, b] as const);
  drawChart(
    v,
    area,
    [
      { points: cut(s.list), color: mainColor(v), label: v.tr('lWith'), dots: true },
      { points: cut(s.flat), color: warmColor(v), label: v.tr('lWithout'), dash: true },
    ],
    {
      x: v.tr(`lTime_${s.id}`),
      y: v.tr(`lStock_${s.id}`),
      xMax: MAX_ROUND,
      yMax: tea ? 100 : s.id === 'geruecht' ? 500 : undefined,
      level: tea ? { y: ROOM, label: v.tr('lRoom') } : s.id === 'geruecht' ? { y: s.sys.k, label: v.tr('lAll') } : null,
    },
  );
  if (wide && end - y > 70) drawTile(v, { x: 8, y, w: left.w, h: end - y }, PICTURE[s.id]);
}
/** Wie groß ist die Änderung in Schritt n? (für Tests) */
export const changeAt = (s: Pick<LoopState, 'sys' | 'list'>, n: number): number => net(s.sys, s.list[n - 1]!);
