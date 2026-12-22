/** Ansicht „Schritt für Schritt“: Reihung, Programm mit aktiver Zeile, Variablen und Zähler. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { CODE, drawCodePanel, drawSortArray, hasDuplicates, LINES, type SortRun, type SortState, type Step } from '../../../sim-core/info';
import { heading, text, type View } from './common';
import { badColor, footer, mainColor, narrowIndent, stats, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface StepsState {
  run: SortRun;
  at: number;
  /** Übergang vom vorigen Schritt (0 … 1). */
  t: number;
  style: 'bars' | 'cards';
  hidden: boolean;
  /** Eigene Zahlen wurden nicht wörtlich übernommen. */
  dropped?: boolean;
}
const shown = (s: StepsState): Step<SortState> => s.run.steps[s.hidden ? 0 : s.at]!;

function stepsMessageText(v: Tv, s: StepsState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  if (!s.run.input.length) return { text: v.tr('noInput'), tone: 'no' };
  const last = s.at === s.run.steps.length - 1;
  return { text: shown(s).text[v.lang], tone: last ? 'ok' : 'info' };
}
/** Wurde von den eigenen Zahlen etwas weggelassen, steht das in der Meldung. */
export function stepsMessage(v: Tv, s: StepsState): Message {
  const m = stepsMessageText(v, s);
  return s.dropped && !s.hidden ? { ...m, text: `${m.text} ${v.tr('ownDropped')}` } : m;
}

/** Vorn endgültige Werte; direkt nach dem Tausch gehört der getauschte Platz schon dazu. */
export function fixedFront(st: Step<SortState>): number {
  const roles = st.state.roles;
  const open = roles.findIndex((x) => x !== 'done');
  return (open < 0 ? roles.length : open) + (st.line === LINES.selection.swap ? 1 : 0);
}

/** Variablen als kleine Kästen. */
function drawVars(v: View, vars: readonly [string, string][], x: number, y: number): void {
  let cx = x;
  for (const [name, value] of vars) {
    const label = `${name} = ${value}`;
    const w = label.length * 8 + 16;
    v.g.save();
    roundRect(v.g, cx, y, w, 24, 6);
    v.g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.22 : 0.1);
    v.g.fill();
    v.g.restore();
    text(v, label, cx + w / 2, y + 12.5, { size: 13, weight: 700, mono: true, align: 'center', base: 'middle' });
    cx += w + 6;
  }
}

export function drawSteps(v: View, r: Rect, s: StepsState): void {
  const st = shown(s);
  const wide = !v.compact;
  titleRow(v, v.tr('sTitle'), r.w, s.hidden ? '' : v.tr('stepOf', { k: s.at, n: s.run.steps.length - 1 }));
  const bottom = footer(v, r, stepsMessage(v, s));
  const code = CODE[s.run.algo];
  const prev = !s.hidden && s.at > 0 ? s.run.steps[s.at - 1]!.state : null;
  const opts = { style: s.style, anim: { prev, t: s.t }, tags: hasDuplicates(s.run.input) && s.run.input.length <= 12, max: Math.max(1, ...s.run.input) } as const;
  const box = [
    { label: v.tr('stCmp'), value: s.hidden ? '?' : String(st.counters.comparisons ?? 0), color: badColor(v) },
    { label: v.tr('stSwap'), value: s.hidden ? '?' : String(st.counters.swaps ?? 0), color: v.th.series[3]! },
    { label: v.tr('stFix'), value: s.hidden ? '?' : String(fixedFront(st)) },
  ];
  if (wide) {
    const cw = 372;
    const size = 13;
    const ch = code.length * size * 1.45 + 18;
    drawCodePanel(v.g, v.th, { x: 8, y: 36, w: cw, h: ch, lines: [...code], active: st.line, size, numbers: true });
    let y = 36 + ch + 10;
    if (st.state.vars.length) heading(v, v.tr('sVars'), 8, y + 10);
    drawVars(v, st.state.vars, 70, y - 3);
    y += 32;
    if (bottom - y > 70) drawTile(v, { x: 8, y, w: cw, h: bottom - y }, st.line === 8 || st.line === 9 ? 'gabelstapler' : 'waage', v.tr(st.line === 8 || st.line === 9 ? 'tFork' : 'tScale'));
    const x = cw + 24;
    const w = r.w - x - 8;
    drawSortArray(v, { x, y: 36, w, h: bottom - 36 - 74 }, st.state, opts);
    stats(v, { x, y: bottom - 62, w, h: 62 }, box);
    return;
  }
  const lines = code.length;
  const ch = Math.min(lines * 17 + 16, 186);
  const ah = bottom - 32 - ch - 8 - 52 - 8 - 30;
  drawSortArray(v, { x: 8, y: 30, w: r.w - 16, h: ah }, st.state, opts);
  let y = 32 + ah + 2;
  drawVars(v, st.state.vars, 8, y);
  y += 30;
  stats(v, { x: 8, y, w: r.w - 16, h: 48 }, box);
  drawCodePanel(v.g, v.th, { x: 8, y: bottom - ch, w: r.w - 16, h: ch, lines: narrowIndent(code), active: st.line, size: 12, numbers: false });
}
