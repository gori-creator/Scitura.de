/** Ansicht „Rekursion und Schleife“: zwei Programme, gleicher Zweck, verschiedener Speicher. */
import { withAlpha, type Rect } from '../../../sim-core';
import type { CallTrace } from '../../../sim-core/info';
import { measure, text, type View } from './common';
import { stackHeights, type LoopTrace } from './model';
import { codeBox, deepColor, footer, mainColor, panel, stats, titleRow, type Message, type Tv } from './parts';
import type { Pair } from './programs';
import { drawTile } from './tiles';

export interface CompareState {
  pair: Pair;
  n: number;
  trace: CallTrace;
  loop: LoopTrace;
  at: number;
  hidden: boolean;
  /** „Weiter“ wurde im verdeckten Zustand angetippt. */
  blocked?: boolean;
}
/** Schritte bis beide Programme fertig sind. */
export const compareLength = (s: Pick<CompareState, 'trace' | 'loop'>): number => Math.max(stackHeights(s.trace).length - 1, s.loop.rows.length - 1);

export function compareMessage(v: Tv, s: CompareState): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const loopDone = s.at >= s.loop.rows.length - 1;
  const recDone = s.at >= stackHeights(s.trace).length - 1;
  if (s.at === 0) return { text: v.tr('cStart'), tone: 'info' };
  if (recDone && loopDone) return { text: s.pair.lesson[v.lang], tone: 'ok' };
  return { text: v.tr(loopDone ? 'cLoopDone' : 'cRunning', { k: s.at }), tone: 'info' };
}

export function drawCompare(v: View, r: Rect, s: CompareState): void {
  const wide = !v.compact;
  titleRow(v, `${wide ? `${v.tr('cTitle')}: ` : ''}${s.pair.label[v.lang]}`, r.w, s.hidden ? '' : v.tr('stepOf', { k: s.at, n: compareLength(s) }));
  const bottom = footer(v, r, compareMessage(v, s));
  const heights = stackHeights(s.trace);
  const at = Math.min(s.at, heights.length - 1);
  const passes = Math.min(s.at, s.loop.rows.length - 1);
  const calls = s.trace.nodes.filter((n) => countOf(s.trace, n.opened) <= at).length;
  const q = (x: number) => (s.hidden ? '?' : v.fmt.num(x));
  const recItems = [
    { label: v.tr('calls'), value: q(calls), color: deepColor(v) },
    { label: v.tr('cMost'), value: q(Math.max(...heights.slice(0, at + 1))), color: deepColor(v) },
  ];
  const loopItems = [
    { label: v.tr(wide ? 'cPasses' : 'cPassesShort'), value: q(passes), color: mainColor(v) },
    { label: v.tr('cMost'), value: q(s.at ? 1 : 0), color: mainColor(v) },
  ];
  if (wide) {
    const w = (r.w - 32) / 2;
    const x2 = 24 + w;
    codeBox(v, { x: 8, y: 32, w, maxH: 178 }, s.pair.recursive(s.n), 0, v.tr('cRec'));
    codeBox(v, { x: x2, y: 32, w, maxH: 178 }, s.pair.loop(s.n), 0, v.tr('cLoop'));
    stats(v, { x: 8, y: 218, w, h: 50 }, recItems);
    stats(v, { x: x2, y: 218, w, h: 50 }, loopItems);
    drawHeights(v, { x: 8, y: 276, w, h: bottom - 276 }, s, heights);
    drawRows(v, { x: x2, y: 276, w: w - 118, h: bottom - 276 }, s, passes);
    drawTile(v, { x: r.w - 118, y: 280, w: 110, h: bottom - 280 }, 'spieluhr', v.tr('cTile'));
    return;
  }
  const w = r.w - 16;
  let y = 30;
  y += codeBox(v, { x: 8, y, w, maxH: 116 }, s.pair.recursive(s.n), 0, v.tr('cRec')) + 5;
  stats(v, { x: 8, y, w, h: 46 }, recItems);
  y += 50;
  drawHeights(v, { x: 8, y, w, h: 100 }, s, heights);
  y += 104;
  const h = codeBox(v, { x: 8, y, w, maxH: 146 }, s.pair.loop(s.n), 0, v.tr('cLoop'));
  y += h + 5;
  const half = w * 0.52;
  drawRows(v, { x: 8, y, w: w - half - 10, h: bottom - y }, s, passes);
  stats(v, { x: 8 + w - half, y, w: half, h: Math.min(60, bottom - y) }, loopItems);
}
/** Position eines Schritts in der Liste der Stapelhöhen. */
const countOf = (t: CallTrace, step: number): number => t.steps.slice(0, step + 1).filter((x) => x.k === 'call' || x.k === 'return').length;

/** Zahl der offenen Aufrufe über der Zeit; die Schleife bleibt bei einem. */
function drawHeights(v: View, r: Rect, s: CompareState, heights: readonly number[]): void {
  const g = v.g;
  text(v, `↑ ${v.tr('cAxis')}`, r.x, r.y + 11, { size: 12, weight: 600, color: v.th.muted });
  text(v, `${v.tr('cTime')} →`, r.x + r.w, r.y + r.h - 1, { size: 12, align: 'right', color: v.th.muted });
  const p: Rect = { x: r.x + 22, y: r.y + 18, w: r.w - 26, h: r.h - 34 };
  const top = Math.max(...heights, 2);
  const px = (i: number) => p.x + (p.w * i) / Math.max(1, compareLength(s));
  const py = (k: number) => p.y + p.h - (p.h * k) / top;
  g.save();
  g.lineWidth = 1;
  const every = top > 5 ? 2 : 1;
  // Verdeckt keine Zahlen an der Achse, sie würden die Höhe verraten
  for (let k = 0; k <= (s.hidden ? 0 : top); k += every) {
    g.strokeStyle = withAlpha(v.th.text, k ? 0.13 : 0.5);
    g.beginPath();
    g.moveTo(p.x, py(k));
    g.lineTo(p.x + p.w, py(k));
    g.stroke();
    text(v, String(k), p.x - 5, py(k) + 0.5, { size: 11, align: 'right', base: 'middle', color: v.th.muted });
  }
  g.restore();
  if (s.hidden) {
    text(v, '?', p.x + p.w / 2, p.y + p.h / 2, { size: 20, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    return;
  }
  const line = (list: readonly number[], col: string, dash: number[], label: string) => {
    const upto = Math.min(s.at, list.length - 1);
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 2.4;
    g.lineJoin = 'round';
    g.setLineDash(dash);
    g.beginPath();
    for (let i = 0; i <= upto; i++) {
      // Treppe: Die Höhe gilt bis zum nächsten Schritt
      if (!i) g.moveTo(px(0), py(list[0]!));
      else {
        g.lineTo(px(i), py(list[i - 1]!));
        g.lineTo(px(i), py(list[i]!));
      }
    }
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = col;
    g.beginPath();
    g.arc(px(upto), py(list[upto]!), 4, 0, Math.PI * 2);
    g.fill();
    g.restore();
    return label;
  };
  // Der Aufruf mit der Schleife bleibt offen, bis alle Durchläufe fertig sind
  const flat = s.loop.rows.map((_, i) => (i === s.loop.rows.length - 1 ? 0 : 1));
  line(heights, deepColor(v), [], '');
  line(flat, mainColor(v), [6, 4], '');
  let x = r.x + r.w;
  for (const [key, col, dash] of [
    ['cLoop', mainColor(v), [6, 4]],
    ['cRec', deepColor(v), []],
  ] as const) {
    const label = v.tr(key);
    const w = measure(v, label, 12, 600);
    text(v, label, x, r.y + 11, { size: 12, weight: 600, align: 'right' });
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 2.4;
    g.setLineDash([...dash]);
    g.beginPath();
    g.moveTo(x - w - 24, r.y + 7);
    g.lineTo(x - w - 5, r.y + 7);
    g.stroke();
    g.restore();
    x -= w + 34;
  }
}

/** Variablen der Schleife nach jedem Durchlauf. */
function drawRows(v: View, r: Rect, s: CompareState, passes: number): void {
  const { vars } = s.pair;
  const cw = r.w / vars.length;
  text(v, v.tr('cVars'), r.x, r.y + 11, { size: 12, weight: 600, color: v.th.muted });
  vars.forEach((name, i) => text(v, name, r.x + (i + 0.5) * cw, r.y + 29, { size: 12.5, mono: true, weight: 700, align: 'center' }));
  const room = Math.max(1, Math.floor((r.h - 36) / 18));
  const from = Math.max(0, passes - room + 1);
  if (s.hidden) {
    text(v, '?', r.x + r.w / 2, r.y + 54, { size: 18, weight: 700, align: 'center', color: v.th.muted });
    return;
  }
  for (let k = from; k <= passes; k++) {
    const y = r.y + 36 + (k - from) * 18;
    if (k === passes) panel(v, { x: r.x, y, w: r.w, h: 18 });
    s.loop.rows[k]!.forEach((val, i) => text(v, val, r.x + (i + 0.5) * cw, y + 13.5, { size: 12.5, mono: true, align: 'center', weight: k === passes ? 700 : 400 }));
  }
}
