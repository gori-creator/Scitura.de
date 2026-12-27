/** Ansicht „Schritt für Schritt“: Karte, Rechnung für eine Gruppe und Fehlersumme je Schritt. */
import { count } from '../../../sim-core/info';
import type { Rect } from '../../../sim-core';
import { banner, bannerHeight, line, title, type Message, type Tv, type View } from './common';
import type { PointSet } from './data';
import { dist2, type Pt, type Step } from './model';
import { drawMap, drawSeries, legend, lines, type MapGeometry } from './parts';
import { photos, type Photo } from './tiles';

export interface StepState {
  set: PointSet;
  steps: readonly Step[];
  at: number;
  /** Gewählte Gruppe (ab 0). */
  sel: number;
  hidden: boolean;
  /** Verdeckt wurde versucht weiterzugehen. */
  blocked?: boolean;
}

export function stepMessage(v: Tv, s: StepState): Message {
  if (s.hidden) return { text: v.tr(s.blocked ? 'locked' : 'guess'), tone: 'info' };
  const step = s.steps[s.at]!;
  const k = step.centers.length;
  const empty = step.phase === 'start' ? [] : step.counts.flatMap((c, i) => (c ? [] : [i + 1]));
  const vars = { k, r: step.round, c: step.changed, e: v.fmt.num(step.sse ?? 0, 2) };
  const key = step.phase === 'start' ? (k === 1 ? 'sStartOne' : 'sStart') : step.phase === 'assign' ? 'sAssign' : step.phase === 'move' ? 'sMove' : 'sDone';
  const extra = empty.length ? ` ${v.tr('sEmpty', { g: empty.join(', ') })}` : '';
  return { text: v.tr(key, vars) + extra, tone: step.phase === 'done' ? 'ok' : 'info' };
}

export const pointText = (v: Tv, p: Pt): string => `(${v.fmt.num(p[0]!, 2)} | ${v.fmt.num(p[1]!, 2)})`;

/** „x = (2 + 3 + 4) : 3 = 3“; lange Summen werden abgekürzt. */
export function meanLine(v: Tv, axis: string, values: readonly number[]): string {
  const f = (x: number) => v.fmt.num(x, 2);
  const list = values.length > 4 ? [f(values[0]!), f(values[1]!), '…', f(values[values.length - 1]!)] : values.map(f);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const exact = Math.abs(Math.round(mean * 100) / 100 - mean) < 1e-9;
  return `${axis} = (${list.join(' + ')}) ${v.lang === 'de' ? ':' : '÷'} ${values.length} ${exact ? '=' : '≈'} ${f(mean)}`;
}

/** Rechnung für die gewählte Gruppe: beim Zuordnen die Abstände, sonst der Mittelpunkt. */
export function workLines(v: Tv, s: StepState): { head: string; rows: string[] } {
  const step = s.steps[s.at]!;
  const g = Math.min(s.sel, step.centers.length - 1);
  const c = step.centers[g]!;
  if (s.hidden) return { head: v.tr('wCentre', { g: g + 1 }), rows: [v.tr('wHidden')] };
  if (!step.labels) return { head: v.tr('wCentre', { g: g + 1 }), rows: [v.tr('wStart', { p: pointText(v, c) })] };
  const members = s.set.points.filter((_, i) => step.labels![i] === g);
  if (!members.length) return { head: v.tr('wCentre', { g: g + 1 }), rows: [v.tr('wEmpty', { p: pointText(v, c) })] };
  if (step.phase === 'assign') {
    const before = s.steps[s.at - 2]?.labels;
    const i = step.labels.findIndex((l, n) => l === g && l !== before?.[n]);
    const p = i >= 0 ? s.set.points[i]! : members[0]!;
    const rows = step.centers.slice(0, 4).map((z, k) => `${v.tr('wTo', { g: k + 1 })}: ${v.fmt.num(dist2(p, z), 2)}${k === g ? ` ← ${v.tr('wMin')}` : ''}`);
    if (step.centers.length > 4) rows.push(v.tr('wMore', { g: g + 1, d: v.fmt.num(dist2(p, c), 2) }));
    return { head: v.tr('wDist', { p: pointText(v, p) }), rows };
  }
  return {
    head: v.tr('wMean', { g: g + 1 }),
    rows: [meanLine(v, 'x', members.map((p) => p[0]!)), meanLine(v, 'y', members.map((p) => p[1]!))],
  };
}

const PHOTOS: Record<string, Photo[]> = {
  obst: [{ key: 'obstschale', caption: 'pFruit' }, { key: 'obstkorb', caption: 'pBasket' }],
  stadt: [{ key: 'stadtplan', caption: 'pPlan' }, { key: 'haltestelle', caption: 'pStop' }, { key: 'bus', caption: 'pBus' }],
  knoepfe: [{ key: 'knopf', caption: 'pButton' }, { key: 'knopfdose', caption: 'pButtonBox' }],
  gleich: [{ key: 'murmeln', caption: 'pMarbles' }, { key: 'murmel', caption: 'pMarble' }],
};

export function drawStep(v: View, r: Rect, s: StepState): MapGeometry {
  const step = s.steps[s.at]!;
  const { set } = s;
  const m = stepMessage(v, s);
  title(v, v.compact ? set.label[v.lang] : `${v.tr('mStep')}: ${set.label[v.lang]}`, r.w, v.tr('stepNo', { n: s.at, m: s.hidden ? '?' : s.steps.length - 1 }));
  const bw = r.w - 16;
  const bh = bannerHeight(v, m, bw);
  const bottom = r.h - bh - 14;
  banner(v, 8, r.h - bh - 8, bw, m);
  const show = !s.hidden;
  const look = {
    points: set.points,
    labels: show ? step.labels : null,
    // Verdeckt nur die Startzentren: Ihr Weg ist gerade die Frage
    centers: show ? step.centers : s.steps[0]!.centers,
    before: show ? step.before : null,
    spokes: show && !!step.labels && step.phase !== 'move',
    range: [0, set.domain, 0, set.domain] as const,
    axes: [set.axes[0][v.lang], set.axes[1][v.lang]] as const,
    square: true,
    tap: 'map',
  };
  const counts = show ? step.counts : step.centers.map(() => '?');
  const work = workLines(v, s);
  const series = {
    values: s.steps.slice(1).map((x) => x.sse!),
    ticks: (show ? s.steps.slice(1) : []).map((x) => `${v.tr(x.phase === 'move' ? 'tickMove' : 'tickAssign')}${x.round}`),
    at: show ? s.at - 1 : -1,
    upto: show ? s.at - 1 : -1,
    labels: true,
    head: v.tr('sseHead'),
    foot: v.tr(v.compact ? 'sseFootShort' : 'sseFoot'),
    tapPrefix: show ? 'step' : undefined,
  };
  const workBlock = (x: number, y: number, w: number): number => {
    line(v, work.head, x, y + 13, w, { weight: 700 });
    return 19 + lines(v, work.rows, x, y + 18, w, { size: 13 });
  };
  if (!v.compact) {
    const mw = Math.min(r.w * 0.56, bottom - 30);
    const geo = drawMap(v, { x: 8, y: 32, w: mw, h: bottom - 32 }, look);
    const x = mw + 24;
    const w = r.w - x - 10;
    let y = 34;
    y += legend(v, x, y, w, counts, Math.min(s.sel, counts.length - 1)) + 4;
    y += workBlock(x, y, w) + 8;
    const ch = Math.max(120, Math.min(170, bottom - y));
    drawSeries(v, { x, y, w, h: ch }, series);
    y += ch + 6;
    photos(v, x, y, w, bottom, PHOTOS[set.id]!);
    return geo;
  }
  // Schmal: Karte, Gruppen, Rechnung, Fehlersumme untereinander
  const mh = Math.min(r.w - 8, Math.max(230, bottom - 32 - 270));
  const geo = drawMap(v, { x: 4, y: 30, w: r.w - 8, h: mh }, look);
  let y = 30 + mh + 2;
  y += legend(v, 8, y, bw, counts, Math.min(s.sel, counts.length - 1));
  y += workBlock(8, y, bw) + 4;
  const ch = Math.min(150, bottom - y);
  if (ch >= 92) drawSeries(v, { x: 8, y: bottom - ch, w: bw, h: ch }, series);
  else if (show && step.sse !== null) line(v, `${v.tr('sseHead')}: ${v.fmt.num(step.sse, 2)}`, 8, y + 14, bw, { weight: 700 });
  return geo;
}

export const stepCountText = (n: number, de: boolean): string => (de ? count(n, 'Schritt', 'Schritte') : count(n, 'step', 'steps'));
