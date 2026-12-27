/** Ansicht „Irrtümer“: sechs Behauptungen, jede mit gerechnetem Gegenbeispiel. */
import type { Rect } from '../../../sim-core';
import { banner, chip, line, shapePath, title, type Tv, type View } from './common';
import { setOf } from './data';
import { bestSeries, result, run, samePartition, sse, startAnywhere, startFromPoints, type Pt } from './model';
import { drawMap } from './parts';
import { photos, type Photo } from './tiles';

export const MYTHS = 6;

export interface MythState {
  which: number;
  hidden: boolean;
}

export interface Panel {
  caption: string;
  vars: Record<string, number>;
  points: readonly Pt[];
  labels: readonly number[] | null;
  centers: readonly Pt[] | null;
  domain: number;
  /** Neuer Punkt ohne Beschriftung (nur beim Vergleich mit k-nächste Nachbarn). */
  extra?: Pt;
}

/** Erster Start ab 2, der zum Start 1 passt bzw. nicht passt. */
function partner(setId: string, k: number, wanted: (a: ReturnType<typeof result>, b: ReturnType<typeof result>) => boolean): [ReturnType<typeof result>, ReturnType<typeof result>] {
  const set = setOf(setId);
  const at = (n: number) => result(set.points, startFromPoints(set.points, k, n), n);
  for (let n = 1; n < 40; n++) {
    const a = at(n);
    for (let m = n + 1; m <= 40; m++) {
      const b = at(m);
      if (wanted(a, b)) return [a, b];
    }
  }
  return [at(1), at(2)];
}

const cache = new Map<number, Panel[]>();

/** Zwei Karten zum Gegenbeispiel der Behauptung `which` (1 bis 6). */
export function mythPanels(which: number): Panel[] {
  let out = cache.get(which);
  if (out) return out;
  const obst = setOf('obst');
  const stadt = setOf('stadt');
  const flat = (set: typeof obst, r: ReturnType<typeof result>, caption: string, vars: Record<string, number> = {}): Panel => ({ caption, vars, points: set.points, labels: r.labels, centers: r.centers, domain: set.domain });
  if (which === 1) {
    const [a, b] = partner('obst', 3, (x, y) => samePartition(x.labels, y.labels) && x.labels.some((l, i) => l !== y.labels[i]));
    out = [flat(obst, a, 'mStart', { n: a.seed }), flat(obst, b, 'mStart', { n: b.seed })];
  } else if (which === 2) {
    const [a, b] = partner('stadt', 4, (x, y) => Math.abs(x.sse - y.sse) > 1);
    out = [flat(stadt, a, 'mError', { n: a.seed, e: a.sse }), flat(stadt, b, 'mError', { n: b.seed, e: b.sse })];
  } else if (which === 3) {
    const series = bestSeries(obst.points, obst.points.length);
    const three = series[2]!;
    const all = series[series.length - 1]!;
    out = [flat(obst, three, 'mK', { k: 3, e: three.sse }), flat(obst, all, 'mK', { k: obst.points.length, e: all.sse })];
  } else if (which === 4) {
    const given = bestSeries(obst.points, 3)[2]!;
    out = [
      { caption: 'mKmeans', vars: {}, points: obst.points, labels: null, centers: null, domain: 10 },
      { caption: 'mKnn', vars: {}, points: obst.points, labels: given.labels, centers: null, domain: 10, extra: [5, 5] },
    ];
  } else if (which === 5) {
    const init = startAnywhere(stadt.domain, 4, 3);
    const end = run(stadt.points, init);
    const z = end[end.length - 1]!;
    out = [
      { caption: 'mBefore', vars: {}, points: stadt.points, labels: null, centers: init, domain: stadt.domain },
      { caption: 'mAfter', vars: { e: sse(stadt.points, z.centers, z.labels!) }, points: stadt.points, labels: z.labels, centers: z.centers, domain: stadt.domain },
    ];
  } else {
    const gleich = setOf('gleich');
    const r = bestSeries(gleich.points, 3)[2]!;
    out = [{ caption: 'mChance', vars: {}, points: gleich.points, labels: null, centers: null, domain: 10 }, flat(gleich, r, 'mFound', { k: 3 })];
  }
  cache.set(which, out);
  return out;
}

export function mythMessage(v: Tv, s: MythState): string {
  const claim = v.tr(`claim${s.which}`);
  return s.hidden ? claim : `${claim} ${v.tr('mWrong')} ${v.tr(`truth${s.which}`)}`;
}

const PHOTOS: Record<number, Photo[]> = {
  1: [{ key: 'obstkorb', caption: 'pBasket' }, { key: 'obstschale', caption: 'pFruit' }],
  2: [{ key: 'haltestelle', caption: 'pStop' }, { key: 'stadtplan', caption: 'pPlan' }],
  3: [{ key: 'regal', caption: 'pShelf' }, { key: 'stuecke', caption: 'pSlices' }],
  4: [{ key: 'apfel', caption: 'pApple' }, { key: 'obstschale', caption: 'pFruit' }],
  5: [{ key: 'pinnwand', caption: 'pPins' }, { key: 'nadel', caption: 'pPin' }],
  6: [{ key: 'murmeln', caption: 'pMarbles' }, { key: 'waesche', caption: 'pLaundry' }],
};

export function drawMyths(v: View, r: Rect, s: MythState): void {
  title(v, v.tr('mTitle'), r.w);
  const bw = r.w - 16;
  const cols = v.compact ? 2 : 3;
  const cw = (bw - (cols - 1) * 6) / cols;
  const ch = 40;
  for (let i = 1; i <= MYTHS; i++)
    chip(v, { x: 8 + ((i - 1) % cols) * (cw + 6), y: 32 + Math.floor((i - 1) / cols) * (ch + 6), w: cw, h: ch }, v.tr(`short${i}`), i === s.which, `ir-${i}`, v.tr(`claim${i}`));
  let y = 32 + Math.ceil(MYTHS / cols) * (ch + 6) + 2;
  y += banner(v, 8, y, bw, { text: `${v.tr('mClaim')} ${v.tr(`claim${s.which}`)}`, tone: s.hidden ? 'info' : 'no' }) + 6;
  const bottom = r.h - 8;
  const half = (bw - 12) / 2;
  const mh = Math.min(half, v.compact ? 180 : bottom - y - 150);
  mythPanels(s.which).forEach((p, i) => {
    const x = 8 + i * (half + 12);
    const vars = Object.fromEntries(Object.entries(p.vars).map(([k, n]) => [k, v.fmt.num(n, 1)]));
    if (s.hidden && 'e' in vars) vars.e = '?';
    line(v, v.tr(p.caption, vars), x, y + 13, half, { size: 12.5, weight: 700 });
    // Die erste Karte zeigt Gegebenes; nur die Auflösung bleibt verdeckt
    const veil = s.hidden && i === 1;
    const geo = drawMap(v, { x, y: y + 19, w: half, h: mh }, { points: p.points, labels: veil ? null : p.labels, centers: veil ? null : p.centers, range: [0, p.domain, 0, p.domain], square: true });
    if (p.extra) {
      const g = v.g;
      g.save();
      shapePath(g, 0, geo.px(p.extra[0]!), geo.py(p.extra[1]!), 9);
      g.strokeStyle = v.th.text;
      g.lineWidth = 2.4;
      g.setLineDash([3, 3]);
      g.stroke();
      g.restore();
    }
  });
  y += mh + 27;
  if (!s.hidden) y += banner(v, 8, y, bw, { text: v.tr(`truth${s.which}`), tone: 'ok' }) + 8;
  photos(v, 8, y, bw, bottom, PHOTOS[s.which]!, 170);
}
