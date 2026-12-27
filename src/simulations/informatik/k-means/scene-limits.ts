/** Ansicht „Grenzen“: so wurden die Daten erzeugt – das findet k-Means. */
import type { Rect } from '../../../sim-core';
import { count } from '../../../sim-core/info';
import { banner, bannerHeight, chip, paragraph, title, type Message, type Tv, type View } from './common';
import { CASES, rescale, type LimitCase } from './data';
import { bestSeries, mismatches, type Result } from './model';
import { drawMap, lines } from './parts';
import { photos, type Photo } from './tiles';

export interface LimitState {
  item: LimitCase;
  /** Achsen auf 0 bis 1 umrechnen (nur bei „Verschiedene Einheiten“). */
  normed: boolean;
  hidden: boolean;
}

const cache = new Map<string, Result>();
/** Bestes Ergebnis; bei umgerechneten Achsen mit Zentren in den ursprünglichen Einheiten. */
export function limitResult(c: LimitCase, normed: boolean): Result {
  const rescaled = normed && c.id === 'einheiten';
  const key = `${c.id}-${rescaled}`;
  let r = cache.get(key);
  if (!r) {
    r = bestSeries(rescaled ? rescale(c.points) : c.points, c.k)[c.k - 1]!;
    if (rescaled) {
      const [x0, x1, y0, y1] = [0, 1].flatMap((d) => [Math.min(...c.points.map((p) => p[d]!)), Math.max(...c.points.map((p) => p[d]!))]);
      r = { ...r, centers: r.centers.map((z) => [x0! + z[0]! * (x1! - x0!), y0! + z[1]! * (y1! - y0!)]) };
    }
    cache.set(key, r);
  }
  return r;
}

export function limitMessage(v: Tv, s: LimitState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const c = s.item;
  if (!c.truth) return { text: v.tr('lChance', { k: c.k, n: c.points.length }), tone: 'no' };
  const wrong = mismatches(limitResult(c, s.normed).labels, c.truth);
  if (!wrong) return { text: v.tr('lRight'), tone: 'ok' };
  return { text: v.tr('lWrong', { w: count(wrong, v.tr('pointOne'), v.tr('pointMany')), n: c.points.length }), tone: 'no' };
}

const PHOTOS: Record<string, Photo[]> = {
  ringe: [{ key: 'knopf', caption: 'pRing' }, { key: 'knopfdose', caption: 'pButtonBox' }],
  laenglich: [{ key: 'stapel', caption: 'pStacks' }, { key: 'regal', caption: 'pShelf' }],
  groessen: [{ key: 'murmeln', caption: 'pMarbles' }, { key: 'stuecke', caption: 'pSlices' }],
  ausreisser: [{ key: 'haltestelle', caption: 'pStop' }, { key: 'bus', caption: 'pBus' }],
  einheiten: [{ key: 'apfel', caption: 'pApple' }, { key: 'obstschale', caption: 'pFruit' }],
  zufall: [{ key: 'waesche', caption: 'pLaundry' }, { key: 'socken', caption: 'pSocks' }],
};

export function drawLimits(v: View, r: Rect, s: LimitState): void {
  const c = s.item;
  const m = limitMessage(v, s);
  title(v, v.tr('lTitle'), r.w);
  const bw = r.w - 16;
  const cols = v.compact ? 3 : 6;
  const cw = (bw - (cols - 1) * 6) / cols;
  const ch = v.compact ? 40 : 36;
  CASES.forEach((q, i) => chip(v, { x: 8 + (i % cols) * (cw + 6), y: 32 + Math.floor(i / cols) * (ch + 6), w: cw, h: ch }, q.label[v.lang], q.id === c.id, `g-${q.id}`));
  let y = 32 + Math.ceil(CASES.length / cols) * (ch + 6) + 2;
  const bh = bannerHeight(v, m, bw);
  const bottom = r.h - bh - 14;
  banner(v, 8, r.h - bh - 8, bw, m);
  const res = limitResult(c, s.normed);
  const unit = c.id === 'einheiten';
  const half = (bw - 12) / 2;
  const mh = Math.min(unit ? half + (v.compact ? 40 : 0) : half, v.compact ? 230 : bottom - y - (unit ? 190 : 165), bottom - y - 70);
  const base = { points: c.points, range: c.range, square: !unit, axes: unit ? ([c.axes[0][v.lang], c.axes[1][v.lang]] as const) : undefined };
  const left = paragraph(v, v.tr(c.truth ? 'lMade' : 'lMadeNone'), 8, y, half, { weight: 700 });
  const right = paragraph(v, v.tr('lFound', { k: s.hidden ? '?' : c.k }), 20 + half, y, half, { weight: 700 });
  y += Math.max(left, right) + 2;
  drawMap(v, { x: 8, y, w: half, h: mh }, { ...base, labels: c.truth });
  drawMap(v, { x: 20 + half, y, w: half, h: mh }, { ...base, labels: s.hidden ? null : res.labels, centers: s.hidden ? null : res.centers });
  y += mh + 8;
  if (unit) y += lines(v, [v.tr(s.normed ? 'lNormed' : 'lRaw')], 8, y, bw, { weight: 700 }) + 2;
  if (!s.hidden) y += lines(v, [v.tr(unit && s.normed ? 'lWhy_umgerechnet' : `lWhy_${c.id}`)], 8, y, bw, { size: v.compact ? 13 : 14 }) + 6;
  photos(v, 8, y, bw, bottom, PHOTOS[c.id]!, 170);
}
