/** Ansicht „Suchen“: an jedem Knoten selbst entscheiden, wohin die Suche geht. */
import { type Rect } from '../../../sim-core';
import { chip, paragraph, text, type View } from './common';
import { drawTree, valueRow } from './draw-tree';
import { badColor, codeBox, footer, mainColor, okColor, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { codeIn, SEARCH } from './programs';
import { drawTile } from './tiles';
import { at, build, linearSteps, remaining, search, type Decision, type SearchRun, type Tree } from './tree';

export interface SearchView {
  values: readonly number[];
  tree: Tree;
  x: number;
  run: SearchRun;
  /** Erledigte Entscheidungen. */
  step: number;
  wrong: Decision | null;
  /** Eigene Werte nicht lesbar. */
  bad: boolean;
  hidden: boolean;
}
export const DECISIONS: readonly Decision[] = ['l', 'hit', 'r', 'none'];
export const searchState = (values: readonly number[], x: number, step: number): Pick<SearchView, 'tree' | 'run' | 'step'> => {
  const tree = build(values);
  const run = search(tree, x);
  return { tree, run, step: Math.min(step, run.steps.length) };
};
/** Bisher angesehene Knoten. */
export const looked = (s: SearchView): number => Math.min(s.run.visited.length, s.step + 1);

/** Warum die Entscheidung hier nicht passt. */
function whyNot(v: Tv, s: SearchView, act: Decision): string {
  const st = s.run.steps[s.step]!;
  const k = at(s.tree, st.path);
  if (!k) return v.tr(act === 'hit' ? 'sNoHitEmpty' : 'sNoGoEmpty', { x: s.x });
  const vars = { x: s.x, k: k.value };
  if (st.act === 'hit') return v.tr('sNoIsHit', vars);
  if (act === 'hit') return v.tr('sNoNotHit', vars);
  if (act === 'none') return v.tr('sNoNotDone', vars);
  return v.tr(st.act === 'l' ? 'sNoLess' : 'sNoMore', vars);
}
export function searchMessage(v: Tv, s: SearchView): Message {
  if (s.bad) return { text: v.tr('ownBad'), tone: 'no' };
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { run, step } = s;
  if (step >= run.steps.length) return { text: v.tr(run.found ? 'sFound' : 'sMissing', { x: s.x, k: run.visited.length, l: linearSteps(s.values, s.x) }), tone: 'ok' };
  if (s.wrong) return { text: whyNot(v, s, s.wrong), tone: 'no' };
  const st = run.steps[step]!;
  const k = at(s.tree, st.path);
  if (!k) return { text: v.tr('sEmpty', { x: s.x }), tone: 'info' };
  if (!step) return { text: v.tr('sStart', { x: s.x, k: k.value }), tone: 'info' };
  const r = remaining(s.tree, run, step);
  const a = remaining(s.tree, run, step - 1) - 1 - r;
  return { text: v.tr(a ? 'sNext' : 'sNextNone', { x: s.x, k: k.value, r, a }), tone: 'info' };
}

export function drawSearch(v: View, r: Rect, s: SearchView): void {
  const wide = !v.compact;
  const { run, step, tree } = s;
  const over = step >= run.steps.length;
  titleRow(v, v.tr('sTitle'), r.w);
  const bottom = footer(v, r, searchMessage(v, s));
  const lw = wide ? 480 : r.w - 16;
  text(v, v.tr('sTarget', { x: s.x }), r.w - 8, 21, { size: 15, weight: 700, align: 'right', color: warmColor(v) });

  // Knöpfe für die Entscheidung
  const by = bottom - 52;
  const bw = (lw - 18) / 4;
  DECISIONS.forEach((d, i) => {
    const b: Rect = { x: 8 + i * (bw + 6), y: by, w: bw, h: 50 };
    const off = over || s.hidden || s.bad;
    chip(v, b, v.tr(`act_${d}`), { disabled: off, active: s.wrong === d, accent: badColor(v), size: wide ? 13 : 12.5 });
    if (!off) v.hit(`b-${d}`, b, v.tr(`act_${d}`));
  });

  const now = over || s.hidden ? null : run.steps[step]!.path;
  const codeH = 190;
  const top = 34;
  const treeH = wide ? by - top - 10 : by - top - codeH - 70;
  const done = s.hidden ? [] : run.steps.slice(0, step).map((st) => st.path);
  const cut = now ?? run.end;
  drawTree(v, { x: 8, y: top, w: lw, h: treeH }, tree, {
    room: 8,
    way: s.hidden ? undefined : cut,
    look: (p) => {
      if (s.hidden) return {};
      if (over && run.found && p === run.end) return { color: okColor(v), thick: true };
      if (p === now) return { color: warmColor(v), thick: true };
      if (done.includes(p)) return { color: warmColor(v) };
      return { faded: !p.startsWith(cut) };
    },
    slot: (p) => (!s.hidden && !run.found && p === run.end && step >= run.steps.length - 1 ? { color: over ? badColor(v) : warmColor(v), label: over ? '✗' : '?', thick: true } : null),
  });

  const nums = [
    { label: v.tr('sCountTree'), value: s.hidden ? '?' : String(looked(s)), color: mainColor(v) },
    { label: v.tr('sCountList'), value: s.hidden || !over ? '?' : String(linearSteps(s.values, s.x)) },
  ];
  const line = s.hidden ? 0 : over ? (run.found ? 4 : 9) : 2;
  if (!wide) {
    const y = top + treeH + 6;
    stats(v, { x: 8, y, w: lw, h: 48 }, nums);
    codeBox(v, { x: 8, y: y + 56, w: lw, maxH: codeH }, codeIn(SEARCH, v.lang), line);
    return;
  }
  const x = lw + 24;
  const w = r.w - x - 8;
  const h = codeBox(v, { x, y: 34, w, maxH: 206 }, codeIn(SEARCH, v.lang), line, '', false);
  let y = 34 + h + 8;
  stats(v, { x, y, w, h: 50 }, nums);
  y += 58;
  text(v, v.tr('sList'), x, y + 11, { size: 12, color: v.th.muted });
  valueRow(
    v,
    { x, y: y + 16, w },
    s.values.map((a) => ({ label: String(a), color: over && !s.hidden && a === s.x ? okColor(v) : undefined })),
  );
  y += 54;
  if (bottom - y < 34) return;
  // Wenig Platz: nur der Satz, über die ganze Breite
  if (bottom - y < 90) {
    paragraph(v, v.tr('sStory'), x, y, w, { size: 12.5, maxLines: Math.floor((bottom - y) / 17) });
    return;
  }
  drawTile(v, { x, y, w: 110, h: bottom - y }, 'weggabelung');
  paragraph(v, v.tr('sStory'), x + 118, y, w - 118, { size: 12.5, maxLines: Math.floor((bottom - y) / 17) });
}
