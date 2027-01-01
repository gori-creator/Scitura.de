/** Ansicht „Alle probieren“: Brute Force über alle Rundreisen, Verteilung der Längen und Wachstum. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, text, type View } from './common';
import { drawMap, mapRect, roadsOf } from './draw-map';
import { footer, okColor, stats, titleRow, warmColor, mainColor, type Message, type Tv } from './parts';
import { allTours, histogram, matrixOf, names, RATE, roundName, scanTours, tourCount, tourLength, type City, type Matrix, type Scan } from './tour';

export interface AllView {
  cities: City[];
  m: Matrix;
  scan: Scan;
  hidden: boolean;
  /** Verdeckt weiterzugehen versucht. */
  blocked?: boolean;
}
export function allView(cities: City[], step: number): Omit<AllView, 'hidden'> {
  const m = matrixOf(cities);
  return { cities, m, scan: scanTours(m, step) };
}
export function allMessage(v: Tv, s: AllView): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { step, total, current, best, bestLength } = s.scan;
  const vars = { n: s.cities.length, k: v.fmt.num(step, 0), t: v.fmt.num(total, 0), b: bestLength };
  if (!step) return { text: v.tr('aStart', { ...vars, f: `(${s.cities.length} − 1)! ${v.lang === 'de' ? ':' : '÷'} 2` }), tone: 'info' };
  if (step >= total) return { text: v.tr('aEnd', { ...vars, a: roundName(best!) }), tone: 'ok' };
  const len = tourLength(s.m, current!);
  return { text: v.tr(current === best ? 'aBetter' : 'aGo', { ...vars, a: roundName(current!), d: len }), tone: 'info' };
}
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Große Zahl: bis zu Millionen ausgeschrieben, darüber mit Zehnerpotenz. */
export function big(v: Pick<Tv, 'fmt'>, x: number): string {
  if (x < 1e7) return v.fmt.num(x, 0);
  let e = Math.floor(Math.log10(x));
  let m = Math.round((x / 10 ** e) * 10) / 10;
  if (m >= 10) {
    m /= 10;
    e++;
  }
  return `${v.fmt.num(m, 1)} · 10${String(e)
    .split('')
    .map((c) => SUP[Number(c)])
    .join('')}`;
}
/** Rechenzeit bei `RATE` Rundreisen je Sekunde, gerundet auf zwei gültige Stellen. */
export function duration(v: Tv, tours: number): string {
  const s = tours / RATE;
  if (s < 0.01) return v.tr('tNow');
  const units: [number, string][] = [
    [31_557_600 * 1e9, 'tGiga'],
    [31_557_600, 'tYear'],
    [86_400, 'tDay'],
    [3600, 'tHour'],
    [60, 'tMin'],
    [1, 'tSec'],
  ];
  const [size, key] = units.find(([z]) => s >= z) ?? [1, 'tSec'];
  const x = s / size;
  const p = 10 ** (Math.floor(Math.log10(x)) - 1);
  return v.tr(key, { x: v.fmt.num(Math.round(x / p) * p, x < 1 ? 2 : x < 10 ? 1 : 0) });
}
export const GROWTH = [5, 10, 15, 20, 25] as const;
function drawGrowth(v: View, r: Rect, rows: readonly number[], hidden: boolean): void {
  heading(v, v.tr('aGrowth'), r.x, r.y + 10);
  const rh = Math.min(20, (r.h - 34) / rows.length);
  const cx = [r.x + 30, r.x + r.w * 0.58, r.x + r.w];
  const head = (label: string, x: number) => text(v, label, x, r.y + 27, { size: 11.5, align: 'right', color: v.th.muted });
  head('n', cx[0]!);
  head(v.tr('tours'), cx[1]!);
  head(v.tr('aTime'), cx[2]!);
  rows.forEach((n, i) => {
    const y = r.y + 34 + (i + 0.5) * rh;
    const o = { size: 12.5, align: 'right' as const, base: 'middle' as const };
    text(v, String(n), cx[0]!, y, { ...o, weight: 700 });
    text(v, hidden ? '?' : big(v, tourCount(n)), cx[1]!, y, o);
    text(v, hidden ? '?' : duration(v, tourCount(n)), cx[2]!, y, o);
  });
}
/** Bis zu 12 Rundreisen als Liste mit Längen. */
function drawList(v: View, r: Rect, s: AllView): void {
  heading(v, v.tr('aList'), r.x, r.y + 10);
  const tours = allTours(s.cities.length);
  const rh = Math.min(20, (r.h - 16) / 6);
  tours.forEach((t, i) => {
    const seen = !s.hidden && i < s.scan.step;
    const best = seen && t === s.scan.best;
    const x = r.x + Math.floor(i / 6) * (r.w / 2 + 4);
    const y = r.y + 16 + ((i % 6) + 0.5) * rh;
    const o = { size: 12, mono: true, base: 'middle' as const, weight: best || i === s.scan.step - 1 ? 700 : 400, color: best ? okColor(v) : seen ? undefined : v.th.muted };
    text(v, `${names(t, '')}${names([0])}`, x, y, o);
    text(v, `${best ? '✓ ' : ''}${seen ? tourLength(s.m, t) : '…'}`, x + r.w / 2 - 8, y, { ...o, align: 'right' });
  });
}
const BINS = 12;
function drawHistogram(v: View, r: Rect, s: AllView): void {
  heading(v, v.tr('aHist'), r.x, r.y + 10);
  const all = histogram(s.m, Infinity, BINS);
  const now = histogram(s.m, s.hidden ? 0 : s.scan.step, BINS);
  const max = Math.max(...all.counts);
  const h = r.h - 36;
  const base = r.y + 20 + h;
  const bw = r.w / BINS;
  const g = v.g;
  g.save();
  all.counts.forEach((c, i) => {
    const x = r.x + i * bw + 1.5;
    if (!s.hidden) {
      g.fillStyle = withAlpha(v.th.text, 0.08);
      g.fillRect(x, base - (h * c) / max, bw - 3, (h * c) / max);
    }
    const k = now.counts[i]!;
    g.fillStyle = withAlpha(i ? mainColor(v) : okColor(v), 0.65);
    if (k) g.fillRect(x, base - Math.max(2, (h * k) / max), bw - 3, Math.max(2, (h * k) / max));
  });
  g.fillStyle = withAlpha(v.th.text, 0.4);
  g.fillRect(r.x, base, r.w, 1);
  g.restore();
  if (s.hidden) return;
  text(v, `${all.from} km`, r.x, base + 13, { size: 11.5, color: v.th.muted });
  text(v, `${all.from + BINS * all.width} km`, r.x + r.w, base + 13, { size: 11.5, color: v.th.muted, align: 'right' });
}
export function drawAll(v: View, r: Rect, s: AllView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('aTitle'), r.w, wide ? v.tr('scale') : '');
  const bottom = footer(v, r, allMessage(v, s));
  const { scan } = s;
  const live = !s.hidden;
  const full = mapRect(v, r.w);
  // Breit: unter der Karte müssen die Kennzahlen über der Meldung bleiben
  const mr = wide ? { ...full, h: Math.min(full.h, bottom - full.y - 62) } : full;
  drawMap(v, mr, s.cities, {
    roads: [
      ...(live && scan.best ? roadsOf(scan.best, true, { color: withAlpha(okColor(v), 0.55), thick: 10 }) : []),
      ...(live && scan.current && scan.step < scan.total ? roadsOf(scan.current, true, { color: warmColor(v), thick: 2.5 }) : []),
    ],
    node: (k) => ({ full: k === 0 }),
  });
  const nums = [
    { label: v.tr('aSeen'), value: live ? v.fmt.num(scan.step, 0) : '?' },
    { label: v.tr('aOf'), value: live ? v.fmt.num(scan.total, 0) : '?' },
    { label: v.tr('aBestNow'), value: live && scan.best ? `${scan.bestLength} km` : '?', color: okColor(v) },
  ];
  const few = scan.total <= 12;
  const y = mr.y + mr.h + 8;
  if (!wide) {
    stats(v, { x: 8, y, w: mr.w, h: 46 }, nums);
    (few && live ? drawList : drawHistogram)(v, { x: 8, y: y + 54, w: mr.w, h: 104 }, s);
    if (bottom - y - 166 > 60) drawGrowth(v, { x: 8, y: y + 166, w: mr.w, h: bottom - y - 166 }, [10, 15, 20], s.hidden);
    return;
  }
  stats(v, { x: 8, y, w: mr.w, h: 54 }, nums);
  const x = mr.w + 24;
  const w = r.w - x - 8;
  (few && live ? drawList : drawHistogram)(v, { x, y: 34, w, h: 176 }, s);
  drawGrowth(v, { x, y: 226, w, h: 140 }, GROWTH, s.hidden);
  text(v, v.tr('aRate'), x, 384, { size: 12, color: v.th.muted });
}
