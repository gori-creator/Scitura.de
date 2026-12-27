/** Ansicht „Gerechtigkeit“: Verhungern und Altern, scheinbare Gleichzeitigkeit, mehrere Kerne. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, chips, measure, procColor, text, title, token, type Tv, type View } from './common';
import { drawGantt } from './gantt';
import { hungerProcs, metrics, multiCore, remainingAt, simulate, type Proc, type Run } from './model';
import { photos } from './tiles';

export const FAIR_TOPICS = ['hunger', 'illusion', 'kerne'] as const;
export type FairTopic = (typeof FAIR_TOPICS)[number];

export interface FairState {
  topic: FairTopic;
  procs: readonly Proc[];
  /** Verhungern: Strategie, Zahl der bevorzugten Prozesse, Altern. */
  hs: 'prio' | 'sjf';
  hn: number;
  aging: number;
  cores: number;
  /** Zeitpunkt der Fortschrittsanzeige. */
  t: number;
  hidden: boolean;
}

export const hungerRun = (s: Pick<FairState, 'hs' | 'hn' | 'aging'>): Run => simulate(hungerProcs(s.hn, s.hs), { alg: s.hs, aging: s.hs === 'prio' ? s.aging : 0 });
/** Der benachteiligte Prozess X steht an zweiter Stelle. */
export const SLOW = 1;

export const illusionRun = (procs: readonly Proc[]): Run => simulate(procs, { alg: 'rr', q: 1 });

export function fairMessage(v: Tv, s: FairState): string {
  if (s.hidden) return v.tr('guess');
  if (s.topic === 'hunger') {
    const run = hungerRun(s);
    const w = metrics(run).waiting[SLOW]!;
    const vars = { s: run.first[SLOW]!, w, n: s.hn, a: s.aging };
    if (s.hs === 'sjf') return v.tr('huSjf', vars);
    if (!s.aging) return v.tr('huPrio', vars);
    // Zu langsames Altern hilft nicht: X beginnt dann so spät wie ohne
    const helps = run.first[SLOW]! < hungerRun({ ...s, aging: 0 }).first[SLOW]!;
    return v.tr(helps ? 'huAging' : 'huAgingNone', vars);
  }
  if (s.topic === 'illusion') {
    const run = illusionRun(s.procs);
    const t = Math.min(s.t, run.end);
    const seg = run.segments.find((x) => x.from <= t && t < x.to);
    return seg && seg.p >= 0 ? v.tr('ilNow', { t, p: s.procs[seg.p]!.name }) : v.tr('ilIdle', { t });
  }
  const one = multiCore(s.procs, 1);
  const many = multiCore(s.procs, s.cores);
  return v.tr('coreMsg', { k: s.cores, e: many.end, w: v.fmt.num(many.meanWaiting, 2), f: one.end, x: v.fmt.num(one.meanWaiting, 2) });
}

function hunger(v: View, x: number, y: number, w: number, bottom: number, s: FairState): number {
  const run = hungerRun(s);
  const barH = 30;
  y += drawGantt(v, x, y, w, run, { end: run.end, barH, focus: SLOW, veil: s.hidden }) + 2;
  const m = metrics(run);
  text(v, v.tr('huWho', { p: s.hs === 'sjf' ? v.tr('huLong') : v.tr('huLow') }), x, y + 12, { size: 12.5, weight: 600 });
  y += 22;
  // Wartebalken für X gegen die Zahl der bevorzugten Prozesse
  const list = [1, 2, 4, 6, 8].map((n) => ({ n, w: metrics(hungerRun({ ...s, hn: n })).waiting[SLOW]! }));
  const max = Math.max(1, ...list.map((e) => e.w), m.waiting[SLOW]!);
  text(v, v.tr('huChart'), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  y += 18;
  const rowH = 22;
  const labelW = Math.min(150, w * 0.4);
  for (const e of list) {
    const g = v.g;
    const bw = s.hidden ? 0 : (e.w / max) * (w - labelW - 40);
    text(v, v.tr('huRow', { n: e.n }), x, y + 15, { size: 12.5, weight: e.n === s.hn ? 700 : 400 });
    g.save();
    roundRect(g, x + labelW, y + 4, Math.max(2, bw), rowH - 8, 4);
    g.fillStyle = withAlpha(procColor(v, SLOW), e.n === s.hn ? 0.8 : 0.4);
    g.fill();
    g.restore();
    text(v, s.hidden ? '?' : String(e.w), x + labelW + bw + 6, y + 15, { size: 12.5, weight: e.n === s.hn ? 700 : 400 });
    v.hit(`hn-${e.n}`, { x, y, w, h: rowH }, v.tr('huRow', { n: e.n }));
    y += rowH;
  }
  y += 6;
  photos(v, x, y, w, bottom, [
    { key: 'wartezimmer', caption: 'pDoctor' },
    { key: 'krankenwagen', caption: 'pEmergency' },
    { key: 'einkaufswagen', caption: 'pBigCart' },
  ], 150);
  return y;
}

function illusion(v: View, x: number, y: number, w: number, bottom: number, s: FairState): void {
  const run = illusionRun(s.procs);
  const t = Math.min(s.t, run.end);
  const rowH = 28;
  text(v, v.tr('ilFar'), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  y += 18;
  const barX = x + 32;
  const barW = w - 32 - measure(v, v.tr('ilDone', { a: 12, b: 12 }), 12.5) - 10;
  const g = v.g;
  s.procs.forEach((p, i) => {
    const done = s.hidden ? 0 : p.burst - remainingAt(run, i, t);
    token(v, i, p.name, x + 12, y + rowH / 2, 11);
    g.save();
    roundRect(g, barX, y + 6, barW, rowH - 12, 5);
    g.fillStyle = withAlpha(v.th.text, 0.08);
    g.fill();
    if (done > 0) {
      roundRect(g, barX, y + 6, (barW * done) / p.burst, rowH - 12, 5);
      g.fillStyle = withAlpha(procColor(v, i), 0.75);
      g.fill();
    }
    g.restore();
    text(v, v.tr('ilDone', { a: s.hidden ? '?' : done, b: p.burst }), x + w, y + rowH / 2 + 4, { size: 12.5, align: 'right' });
    y += rowH;
  });
  y += 8;
  text(v, v.tr('ilNear'), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  y += 18;
  y += drawGantt(v, x, y, w, run, { end: run.end, upto: Math.min(run.end, t + 1), now: t < run.end ? t : undefined, barH: 30, veil: s.hidden }) + 6;
  photos(v, x, y, w, bottom, [
    { key: 'herd', caption: 'pStove' },
    { key: 'kochtopf', caption: 'pPot' },
    { key: 'toaster', caption: 'pToaster' },
    { key: 'laptop', caption: 'pLaptop' },
  ], 150);
}

function cores(v: View, x: number, y: number, w: number, bottom: number, s: FairState): void {
  y += chips(v, x, y, w, [1, 2, 3, 4].map((k) => ({ id: `km-${k}`, label: v.tr('cores', { k }), active: k === s.cores })), 4) + 4;
  const res = multiCore(s.procs, s.cores);
  const one = multiCore(s.procs, 1);
  const end = one.end;
  res.cores.forEach((segments, i) => {
    text(v, v.tr('coreNo', { k: i + 1 }), x, y + 12, { size: 12.5, weight: 700 });
    y += 17;
    y += drawGantt(v, x, y, w, { segments, procs: s.procs }, { end, barH: 24, veil: s.hidden }) + 4;
  });
  if (!s.hidden && y + 70 < bottom) y += banner(v, x, y, w, v.tr('coreNote')) + 8;
  photos(v, x, y, w, bottom, [
    { key: 'kasse', caption: 'pTills' },
    { key: 'prozessor', caption: 'pCores' },
    { key: 'scanner', caption: 'pScanner' },
    { key: 'drucker', caption: 'pPrinter' },
  ], 140);
}

export function drawFair(v: View, r: Rect, s: FairState): void {
  title(v, v.tr(`ft_${s.topic}`), r.w);
  const x = 8;
  const w = r.w - 16;
  let y = 30;
  y += chips(v, x, y, w, FAIR_TOPICS.map((id) => ({ id: `fa-${id}`, label: v.tr(`fc_${id}`), active: id === s.topic })), 3);
  y += banner(v, x, y, w, fairMessage(v, s)) + 8;
  if (s.topic === 'hunger') hunger(v, x, y, w, r.h - 6, s);
  else if (s.topic === 'illusion') illusion(v, x, y, w, r.h - 6, s);
  else cores(v, x, y, w, r.h - 6, s);
}
