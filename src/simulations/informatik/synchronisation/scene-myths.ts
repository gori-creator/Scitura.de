/** Ansicht „Irrtümer“: sechs Behauptungen, jede mit einem gerechneten Gegenbeispiel. */
import type { Rect } from '../../../sim-core';
import { banner, box, chip, CODE_LINE, codePanel, line, mainColor, paragraph, text, threadColor, title, type CodeLine, type Tv, type View } from './common';
import { caseOf, correctResult, deadlockMachine, explore, raceMachine, raceTable, resourceGraph, runSchedule, step, type Case } from './model';
import { drawGraph } from './scene-dead';
import { lockSummary, summaryBar } from './scene-lock';
import { bestThreads, timeBars, totals, type CompareState } from './scene-compare';
import { raceGrid } from './scene-race';
import { photos, type ImageKey } from './tiles';

export const MYTHS = 6;

export interface MythState {
  which: number;
  hidden: boolean;
}

const CASE: Case = caseOf('zehn');
const COMPARE: Omit<CompareState, 'threads'> = { cores: 4, locked: 25, unsafe: false, cursor: -1, hidden: false };

/** Kennzahlen der Gegenbeispiele, alle aus dem Modell gerechnet. */
export function mythFacts() {
  const table = raceTable(CASE);
  const list = totals({ ...COMPARE, threads: 1 });
  const dead = deadlockMachine('keine');
  const found = explore(dead);
  return {
    orders: table.length,
    right: table.filter((r) => r.ok).length,
    result: runSchedule(raceMachine(CASE), 'ababab').state.shared,
    expected: correctResult(CASE),
    times: list,
    best: bestThreads(list),
    write: lockSummary(CASE, 'schreiben'),
    whole: lockSummary(CASE, 'ganz'),
    stuck: found.stuck.length,
    /** Schritte, die aus dem Verklemmungszustand noch möglich sind. */
    moves: found.deadlocks.reduce((sum, s) => sum + dead.programs.filter((_, t) => step(dead, s, t) !== null).length, 0),
  };
}

export function mythMessage(v: Tv, s: MythState): string {
  const claim = v.tr(`claim${s.which}`);
  return s.hidden ? claim : `${claim} ${v.tr('mWrong')} ${v.tr(`truth${s.which}`)}`;
}

const PHOTOS: Record<number, { key: ImageKey; caption: string }[]> = {
  1: [{ key: 'kontoauszug', caption: 'pStatement' }, { key: 'sparschwein', caption: 'pPiggy' }],
  2: [{ key: 'zaehler', caption: 'pCounter' }, { key: 'laptop', caption: 'pLaptop' }],
  3: [{ key: 'server', caption: 'pServer' }, { key: 'uhr', caption: 'pClock' }],
  4: [{ key: 'badtuer', caption: 'pBath' }, { key: 'schluessel', caption: 'pKey' }],
  5: [{ key: 'enge', caption: 'pNarrow' }, { key: 'ampel', caption: 'pLights' }],
  6: [{ key: 'parkhaus', caption: 'pGarage' }, { key: 'tuer', caption: 'pDoor' }],
};

/** Inhalt zur Behauptung; gibt die Höhe zurück. */
function evidence(v: View, x: number, y: number, w: number, s: MythState): number {
  const f = mythFacts();
  // Diese drei Gegenbeispiele sind selbst schon die Lösung
  if (s.hidden && [1, 5, 6].includes(s.which)) return paragraph(v, v.tr('think'), x, y, w, { size: 14, weight: 700 }) + 6;
  if (s.which === 1) {
    const half = (w - 8) / 2;
    const h = 30 + 3 * CODE_LINE + 6;
    const lines = (list: readonly string[]): CodeLine[] => list.map((t) => ({ text: t, state: 'todo' }));
    const old = v.tr('old');
    const account = v.tr('account');
    box(v, { x, y, w: half, h });
    line(v, v.tr('mThought'), x + 8, y + 19, half - 14, { size: 13, weight: 700 });
    // Auf dem Handy bricht die Zeile um, statt über den Kasten zu laufen
    paragraph(v, `${account} = ${account} + 10`, x + 10, y + 30, half - 18, { size: 12.5, mono: true });
    box(v, { x: x + half + 8, y, w: half, h }, { stroke: threadColor(v, 0) });
    line(v, v.tr('mReally'), x + half + 16, y + 19, half - 14, { size: 13, weight: 700 });
    codePanel(v, x + half + 12, y + 28, half - 8, lines([`${old} = ${account}`, `${old} = ${old} + 10`, `${account} = ${old}`]), mainColor(v));
    let dy = h + 6;
    dy += paragraph(v, v.tr('mOrder', { x: v.fmt.num(f.result), r: v.fmt.num(f.expected) }), x, y + dy, w, { size: 13 }) + 2;
    return dy;
  }
  if (s.which === 2) {
    let dy = paragraph(v, v.tr('mTests', { n: f.orders, k: s.hidden ? '?' : f.right }), x, y, w, { size: 13, weight: 700 }) + 6;
    dy += raceGrid(v, x, y + dy, w, { c: CASE, schedule: 'aaabbb', hidden: s.hidden }, v.compact ? 4 : 10);
    dy += paragraph(v, v.tr('mTested'), x, y + dy, w, { size: 12.5, color: v.th.muted });
    return dy;
  }
  if (s.which === 3) {
    timeBars(v, { x, y, w: Math.min(w, 460), h: 150 }, { ...COMPARE, threads: 8, hidden: s.hidden });
    return 150 + paragraph(v, v.tr('mTimes', { c: COMPARE.cores, p: COMPARE.locked }), x, y + 152, w, { size: 12.5, color: v.th.muted }) + 4;
  }
  if (s.which === 4) {
    let dy = 0;
    for (const [key, sum] of [
      ['mOnlyWrite', f.write],
      ['mWhole', f.whole],
    ] as const) {
      text(v, v.tr(key), x, y + dy + 14, { size: 13.5, weight: 700 });
      dy += 20;
      dy += summaryBar(v, x, y + dy, w, sum, s.hidden) + 8;
    }
    return dy;
  }
  if (s.which === 5) {
    const gw = Math.min(330, w);
    const graph: Rect = { x, y, w: gw, h: 190 };
    const m = deadlockMachine('keine');
    box(v, graph);
    drawGraph(v, graph, resourceGraph(m, runSchedule(m, 'ab').state), true, false);
    const text5 = v.tr('mMoves', { n: f.moves, k: f.stuck });
    if (w - gw > 180) {
      paragraph(v, text5, x + gw + 12, y + 8, w - gw - 12, { size: 13.5 });
      return 196;
    }
    return 196 + paragraph(v, text5, x, y + 196, w, { size: 13 });
  }
  const rows = ['tCount', 'tWho', 'tUse'] as const;
  const cw = (w - 8) / 2;
  let h = 0;
  for (const [i, head] of (['tLock', 'tSem'] as const).entries()) {
    const cx = x + i * (cw + 8);
    let dy = 24;
    text(v, v.tr(head), cx + 8, y + 18, { size: 14, weight: 700 });
    for (const row of rows) dy += paragraph(v, v.tr(`${row}_${i}`), cx + 8, y + dy, cw - 16, { size: 12.5 }) + 6;
    h = Math.max(h, dy);
  }
  box(v, { x, y, w: cw, h }, { fill: 'transparent' });
  box(v, { x: x + cw + 8, y, w: cw, h }, { fill: 'transparent' });
  // Parkhaus mit drei Plätzen: Semaphor lässt drei hinein, die Sperre nur einen
  let dy = h + 8;
  for (const [i, inside] of [1, 3].entries()) {
    const py = y + dy + i * 30;
    line(v, v.tr(i ? 'mSemIn' : 'mLockIn'), x, py + 18, w - 110, { size: 13 });
    for (let k = 0; k < 3; k++) {
      const bx = x + w - 96 + k * 34;
      if (k < inside) {
        box(v, { x: bx + 2, y: py + 3, w: 20, h: 20 }, { stroke: mainColor(v), width: 2, radius: 5 });
        text(v, String(k + 1), bx + 12, py + 18, { size: 12.5, weight: 700, align: 'center' });
      }
      else box(v, { x: bx + 2, y: py + 3, w: 20, h: 20 }, { dash: [3, 3], radius: 4 });
    }
  }
  dy += 62;
  return dy;
}

export function drawMyths(v: View, r: Rect, s: MythState): void {
  title(v, v.tr('mTitle'), r.w);
  const w = r.w - 16;
  const cols = v.compact ? 2 : 3;
  const cw = (w - (cols - 1) * 6) / cols;
  const ch = 38;
  for (let i = 1; i <= MYTHS; i++)
    chip(v, { x: 8 + ((i - 1) % cols) * (cw + 6), y: 32 + Math.floor((i - 1) / cols) * (ch + 5), w: cw, h: ch }, v.tr(`short${i}`), i === s.which, `ir-${i}`, v.tr(`claim${i}`));
  let y = 32 + Math.ceil(MYTHS / cols) * (ch + 5) + 1;
  y += banner(v, 8, y, w, { text: `${v.tr('mClaim')} ${v.tr(`claim${s.which}`)}`, tone: 'no' }) + 6;
  y += evidence(v, 8, y, w, s) + 4;
  if (!s.hidden) y += banner(v, 8, y, w, { text: v.tr(`truth${s.which}`), tone: 'ok' }) + 6;
  photos(v, 8, y, w, r.h - 8, PHOTOS[s.which]!, 150);
}
