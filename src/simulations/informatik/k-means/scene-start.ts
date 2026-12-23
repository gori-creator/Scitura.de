/** Ansicht „Startwerte“: dieselben Daten, sechs Starts, das beste Ergebnis. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, box, line, okColor, mainColor, title, type Message, type Tv, type View } from './common';
import type { PointSet } from './data';
import { samePartition, type Result } from './model';
import { drawMap, legend } from './parts';
import { photos } from './tiles';

export const SHOWN_STARTS = 6;

export interface StartState {
  set: PointSet;
  k: number;
  /** Ergebnisse der Starts 1 bis 6 mit ihren Startzentren. */
  runs: readonly (Result & { init: number[][] })[];
  sel: number;
  hidden: boolean;
}

/** Zahl verschiedener Einteilungen. */
export function differentResults(runs: readonly Result[]): number {
  return runs.filter((r, i) => !runs.slice(0, i).some((q) => samePartition(q.labels, r.labels))).length;
}
export const bestRun = (runs: readonly Result[]): number => runs.reduce((b, r, i) => (r.sse < runs[b]!.sse - 1e-9 ? i : b), 0);

export function startMessage(v: Tv, s: StartState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const list = s.runs.map((r) => r.sse);
  const n = differentResults(s.runs);
  const vars = { k: s.k, n: s.runs.length, m: n, a: v.fmt.num(Math.min(...list), 2), b: v.fmt.num(Math.max(...list), 2) };
  return { text: v.tr(n === 1 ? 'aSame' : 'aDifferent', vars), tone: n === 1 ? 'info' : 'no' };
}

export function drawStart(v: View, r: Rect, s: StartState): void {
  const m = startMessage(v, s);
  title(v, v.tr('aTitle', { k: s.k }), r.w);
  const bw = r.w - 16;
  const bh = bannerHeight(v, m, bw);
  const bottom = r.h - bh - 14;
  banner(v, 8, r.h - bh - 8, bw, m);
  const best = bestRun(s.runs);
  const wide = !v.compact;
  const gridW = wide ? r.w * 0.6 : bw;
  const cols = wide ? 3 : 2;
  const rows = Math.ceil(s.runs.length / cols);
  const cw = (gridW - (cols - 1) * 8) / cols;
  const ch = Math.min(wide ? cw + 40 : cw + 34, (bottom - 32 - (rows - 1) * 8) / rows);
  const look = (run: StartState['runs'][number]) => ({
    points: s.set.points,
    labels: s.hidden ? null : run.labels,
    centers: s.hidden ? run.init : run.centers,
    range: [0, s.set.domain, 0, s.set.domain] as const,
    square: true,
  });
  s.runs.forEach((run, i) => {
    const cell: Rect = { x: 8 + (i % cols) * (cw + 8), y: 32 + Math.floor(i / cols) * (ch + 8), w: cw, h: ch };
    const on = i === s.sel;
    const isBest = !s.hidden && Math.abs(run.sse - s.runs[best]!.sse) < 1e-9;
    box(v, cell, on ? { fill: withAlpha(mainColor(v), v.th.dark ? 0.18 : 0.09), stroke: mainColor(v), width: 2.4 } : {});
    line(v, `${isBest ? '✓ ' : ''}${v.tr('aStart', { n: i + 1 })}`, cell.x + cw / 2, cell.y + 16, cw - 8, { size: 12.5, weight: 700, align: 'center', color: isBest ? okColor(v) : v.th.text });
    line(v, v.tr('aError', { e: s.hidden ? '?' : v.fmt.num(run.sse, 1) }), cell.x + cw / 2, cell.y + 32, cw - 8, { size: 12, align: 'center', color: v.th.muted });
    drawMap(v, { x: cell.x + 4, y: cell.y + 37, w: cw - 8, h: ch - 41 }, look(run));
    v.hit(`hs-${i + 1}`, cell, v.tr('aAria', { n: i + 1, e: s.hidden ? '?' : v.fmt.num(run.sse, 1) }));
  });
  if (!wide) return;
  const x = gridW + 24;
  const w = r.w - x - 8;
  const run = s.runs[s.sel]!;
  let y = 32;
  line(v, v.tr('aDetail', { n: s.sel + 1 }), x, y + 12, w, { weight: 700 });
  y += 18;
  const mh = Math.min(w, bottom - y - 170);
  drawMap(v, { x, y, w, h: mh }, { ...look(run), before: s.hidden ? null : run.init });
  y += mh + 4;
  if (!s.hidden) {
    line(v, v.tr('aRounds', { r: run.rounds }), x, y + 12, w, { size: 12.5, color: v.th.muted });
    y += 20;
    y += legend(v, x, y, w, s.runs[s.sel]!.centers.map((_, g) => run.labels.filter((l) => l === g).length));
  }
  photos(v, x, y + 4, w, bottom, [{ key: 'pinnwand', caption: 'pPins' }, { key: 'nadel', caption: 'pPin' }]);
}
