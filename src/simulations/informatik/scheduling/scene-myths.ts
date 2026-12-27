/** Ansicht „Irrtümer“: sechs Behauptungen, jede mit gerechnetem Gegenbeispiel in zwei Zeitstrahlen. */
import type { Rect } from '../../../sim-core';
import { banner, chips, line, title, type Tv, type View } from './common';
import { drawGantt } from './gantt';
import { metrics, simulate, type Options, type Proc, type Run } from './model';
import { photos, type Photo } from './tiles';

export const MYTHS = 6;

export interface MythState {
  which: number;
  hidden: boolean;
}

export interface Panel {
  caption: string;
  /** Satz unter dem Zeitstrahl. */
  fact: string;
  vars: Record<string, number>;
  run: Run;
  /** Hervorgehobener Prozess. */
  focus?: number;
}

const procs = (...list: [string, number, number, number?][]): Proc[] => list.map(([name, arrival, burst, prio]) => ({ name, arrival, burst, prio: prio ?? 1 }));
const panel = (list: Proc[], opts: Options, caption: string, fact: string, vars: (run: Run) => Record<string, number>, focus?: number): Panel => {
  const run = simulate(list, opts);
  return { caption, fact, vars: vars(run), run, focus };
};

export function mythPanels(which: number): Panel[] {
  if (which === 1) {
    const list = procs(['A', 0, 4], ['B', 0, 4], ['C', 0, 4]);
    const end = (run: Run) => ({ e: run.end });
    return [panel(list, { alg: 'rr', q: 4 }, 'm1a', 'm1fa', end), panel(list, { alg: 'rr', q: 1 }, 'm1b', 'm1fb', end)];
  }
  if (which === 2) {
    const list = procs(['A', 0, 2], ['B', 1, 8], ['C', 2, 3], ['D', 4, 3], ['E', 6, 3]);
    const facts = (run: Run) => ({ m: metrics(run).meanWaiting, w: metrics(run).waiting[1]! });
    return [panel(list, { alg: 'fcfs' }, 'm2a', 'm2f', facts, 1), panel(list, { alg: 'sjf' }, 'm2b', 'm2f', facts, 1)];
  }
  if (which === 3) {
    const list = procs(['A', 0, 5], ['B', 1, 3], ['C', 2, 8], ['D', 3, 2]);
    const facts = (run: Run) => ({ e: run.end, l: metrics(run).lost, u: Math.round(metrics(run).utilisation * 100) });
    return [panel(list, { alg: 'rr', q: 4, cost: 1 }, 'm3a', 'm3f', facts), panel(list, { alg: 'rr', q: 1, cost: 1 }, 'm3b', 'm3f', facts)];
  }
  if (which === 4) {
    const facts = (p: number) => (run: Run) => ({ t: metrics(run).turnaround[p]!, w: metrics(run).waiting[p]!, b: run.procs[p]!.burst });
    return [panel(procs(['A', 0, 5], ['B', 1, 3]), { alg: 'fcfs' }, 'm4a', 'm4f', facts(1), 1), panel(procs(['B', 1, 3]), { alg: 'fcfs' }, 'm4b', 'm4f', facts(0), 0)];
  }
  if (which === 5) {
    const facts = (run: Run) => ({ a: metrics(run).turnaround[0]!, b: metrics(run).turnaround[1]!, r: run.procs[0]!.burst });
    return [panel(procs(['A', 0, 4, 1], ['B', 0, 4, 5]), { alg: 'prio' }, 'm5a', 'm5f', facts), panel(procs(['A', 0, 4, 5], ['B', 0, 4, 1]), { alg: 'prio' }, 'm5b', 'm5f', facts)];
  }
  const list = procs(['A', 0, 12], ['B', 1, 2], ['C', 2, 2]);
  const facts = (run: Run) => ({ u: Math.round(metrics(run).utilisation * 100), b: metrics(run).response[1]!, c: metrics(run).response[2]! });
  return [panel(list, { alg: 'fcfs' }, 'm6a', 'm6f', facts, 1), panel(list, { alg: 'rr', q: 2 }, 'm6b', 'm6f', facts, 1)];
}

export function mythMessage(v: Tv, s: MythState): string {
  const claim = v.tr(`claim${s.which}`);
  return s.hidden ? claim : `${claim} ${v.tr('mWrong')} ${v.tr(`truth${s.which}`)}`;
}

const PHOTOS: Record<number, Photo[]> = {
  1: [{ key: 'herd', caption: 'pStove' }, { key: 'kochtopf', caption: 'pPot' }, { key: 'prozessor', caption: 'pCpu' }],
  2: [{ key: 'einkaufswagen', caption: 'pBigCart' }, { key: 'kasse', caption: 'pQueue' }, { key: 'bon', caption: 'pBon' }],
  3: [{ key: 'eieruhr', caption: 'pTimer' }, { key: 'schaukel', caption: 'pSwing' }, { key: 'sanduhr', caption: 'pSand' }],
  4: [{ key: 'nummer', caption: 'pNumber' }, { key: 'wanduhr', caption: 'pTurn' }, { key: 'wartezimmer', caption: 'pDoctor' }],
  5: [{ key: 'krankenwagen', caption: 'pEmergency' }, { key: 'wartezimmer', caption: 'pDoctor' }, { key: 'klemmbrett', caption: 'pList' }],
  6: [{ key: 'drucker', caption: 'pPrinter' }, { key: 'scanner', caption: 'pScanner' }, { key: 'tabletts', caption: 'pTrays' }],
};

export function drawMyths(v: View, r: Rect, s: MythState): void {
  title(v, v.tr('mTitle'), r.w);
  const x = 8;
  const w = r.w - 16;
  let y = 30;
  y += chips(v, x, y, w, Array.from({ length: MYTHS }, (_, i) => ({ id: `ir-${i + 1}`, label: v.tr(`short${i + 1}`), aria: v.tr(`claim${i + 1}`), active: i + 1 === s.which })), v.compact ? 2 : 3);
  y += banner(v, x, y, w, `${v.tr('mClaim')} ${v.tr(`claim${s.which}`)}`, 'no') + 8;
  const panels = mythPanels(s.which);
  const end = Math.max(...panels.map((p) => p.run.end));
  panels.forEach((p, i) => {
    const veil = s.hidden && i === 1;
    line(v, v.tr(p.caption), x, y + 12, w, { size: 13, weight: 700 });
    y += 18;
    y += drawGantt(v, x, y, w, p.run, { end, barH: 28, focus: p.focus, veil });
    // Verdeckt: Schon die Zahlen zum ersten Zeitstrahl würden die Behauptung widerlegen
    if (!s.hidden) {
      const vars = Object.fromEntries(Object.entries(p.vars).map(([k, n]) => [k, v.fmt.num(n, 2)]));
      line(v, v.tr(p.fact, vars), x, y + 12, w, { size: 12.5, color: v.th.muted });
    }
    y += s.hidden ? 8 : 26;
  });
  y += (s.hidden ? banner(v, x, y, w, v.tr('guess')) : banner(v, x, y, w, v.tr(`truth${s.which}`), 'ok')) + 8;
  photos(v, x, y, w, r.h - 6, PHOTOS[s.which]!, 170);
}
