/** Ansicht „Einzelne Photonen“: Klicks, Häufigkeiten, Antikoinzidenz und Vergleich mit schwachem Laser. */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawApparatus, type Photon } from './apparatus';
import { chips, d1Color, frame, paragraph, percent, segment, table, type Message, type Tv, type View } from './common';
import { laserOdds, logPoints, outputs, percentParts, photonOutcomes, rad, runningShare, singlePhotonOdds, spread, tally, type PulseOdds } from './model';
import { axes, curve, legend } from './parts';
import { photos } from './tiles';

export type Source = 'one' | 'weak';
export const sourceOf = (v: unknown): Source => (v === 'weak' ? 'weak' : 'one');
export const COUNTS = [0, 10, 100, 1000, 10000] as const;
export const countOf = (v: unknown): number => {
  const n = Number(v);
  return (COUNTS as readonly number[]).includes(n) ? n : 0;
};

export interface PhotonState {
  source: Source;
  mu: number;
  phase: number;
  count: number;
  seed: number;
  /** Zahl der gezeigten Zeitfenster beim Abspielen. */
  shown: number;
  hidden: boolean;
}

export const oddsOf = (s: Pick<PhotonState, 'source' | 'mu' | 'phase'>): PulseOdds => {
  const d1 = outputs(rad(s.phase)).d1;
  return s.source === 'weak' ? laserOdds(d1, s.mu) : singlePhotonOdds(d1);
};

/** Ergebnisse: 0 = nur D1, 1 = nur D2, 2 = beide, 3 = keiner. */
export function photonData(s: PhotonState) {
  const o = oddsOf(s);
  const list = photonOutcomes([o.only1, o.only2, o.both, o.none], s.count, s.seed);
  const n = Math.min(s.count, s.shown);
  const [only1 = 0, only2 = 0, both = 0, none = 0] = tally(list, 4, n);
  return { o, list, n, only1, only2, both, none };
}

export function photonMessage(t: Tv, s: PhotonState): Message {
  const d = photonData(s);
  if (s.hidden) return { tone: 'info', text: t.tr('pHidden', { p: t.fmt.num(s.phase, 0) }) };
  if (!s.count) return { tone: 'info', text: t.tr(s.source === 'one' ? 'pStartOne' : 'pStartWeak') };
  if (s.source === 'weak') return { tone: 'no', text: t.tr('pWeak', { b: t.fmt.num(d.both, 0), n: t.fmt.num(d.n, 0) }) };
  return { tone: 'ok', text: t.tr('pOne', { a: t.fmt.num(d.only1, 0), b: t.fmt.num(d.only2, 0), n: t.fmt.num(d.n, 0) }) };
}

export function drawPhotonen(v: View, r: Rect, s: PhotonState): void {
  const a = frame(v, r, v.tr('tPhotonen'), photonMessage(v, s));
  const d = photonData(s);
  const list = COUNTS.map((c) => ({ id: `np-${c}`, label: c ? v.fmt.num(c, 0) : v.tr('none'), active: s.count === c, aria: v.tr('aCount', { n: c }) }));
  const y = a.y + chips(v, a.x, a.y, a.w, list, 5, 28) + 4;
  const h = a.bottom - y;
  const wide = !v.compact;
  const appW = wide ? a.w * 0.56 : a.w;
  const appH = wide ? h : Math.max(170, Math.min(230, h * 0.48));
  // Fliegendes Photon: nur beim Abspielen
  let photon: Photon | null = null;
  if (v.time > 0 && s.count && !s.hidden) {
    const cycle = 0.9;
    const k = Math.floor(v.time / cycle) % Math.max(1, s.count);
    const outcome = d.list[k] ?? 0;
    photon = { t: (v.time % cycle) / cycle, end: outcome === 1 ? 1 : outcome === 3 ? 2 : 0 };
  }
  const c1 = d.only1 + d.both;
  const c2 = d.only2 + d.both;
  drawApparatus(v, { x: a.x, y, w: appW, h: appH }, {
    bs2: true,
    shares: null,
    d1Text: s.hidden ? '?' : v.fmt.num(c1, 0),
    d2Text: s.hidden ? '?' : v.fmt.num(c2, 0),
    phaseText: `Δφ = ${v.fmt.num(s.phase, 0)}°`,
    photon,
  });
  const x = wide ? a.x + appW + 10 : a.x;
  const w = wide ? a.w - appW - 10 : a.w;
  let ty = wide ? y : y + appH + 4;
  const q = (value: string) => (s.hidden ? '?' : value);
  if (s.source === 'one') {
    const [m1 = 0, m2 = 0] = d.n ? percentParts([d.only1 / d.n, d.only2 / d.n]) : [0, 0];
    const [p1 = 0, p2 = 0] = percentParts([d.o.p1, d.o.p2]);
    const rows = [
      ['D1', q(v.fmt.num(d.only1, 0)), q(d.n ? percent(v, m1) : '–'), q(percent(v, p1))],
      ['D2', q(v.fmt.num(d.only2, 0)), q(d.n ? percent(v, m2) : '–'), q(percent(v, p2))],
      [v.tr('rBoth'), q('0'), q(d.n ? percent(v, 0) : '–'), q(percent(v, 0))],
    ];
    ty += table(v, x, ty, w, [v.tr('cClick'), v.tr('cCount'), v.tr('cMeas'), v.tr('cPred')], rows, { widths: [1.2, 0.9, 1, 1], rowH: 20 }) + 6;
    convergence(v, { x, y: ty, w, h: (wide ? y + h : a.bottom) - ty }, s, d.list, d.o.p1);
  } else {
    const share = (k: number) => (d.n ? k / d.n : 0);
    const measured = percentParts([share(d.only1), share(d.only2), share(d.both), share(d.none)]);
    const predicted = percentParts([d.o.only1, d.o.only2, d.o.both, d.o.none]);
    const rows = (['rOnly1', 'rOnly2', 'rBoth', 'rNone'] as const).map((key, i) => [v.tr(key), q(d.n ? percent(v, measured[i]!) : '–'), q(percent(v, predicted[i]!))]);
    ty += table(v, x, ty, w, [v.tr('cWindow', { m: v.fmt.num(s.mu, 2) }), v.tr('cMeas'), v.tr('cPred')], rows, { widths: [1.3, 1, 1], rowH: 20 }) + 6;
    const bottom = wide ? y + h : a.bottom;
    if (bottom - ty > 30) paragraph(v, v.tr('pAlpha'), x, ty, w, { size: 12, color: v.th.muted });
  }
  photos(v, a.x, a.photoY, a.w, a.photoBottom, s.source === 'one' ? ['quelle', 'detektor', 'zaehler', 'wuerfel', 'muenze'] : ['laser', 'detektor', 'zaehler', 'uhr', 'schutz']);
}

/** Anteil an D1 nach 1 … N Photonen mit Vorhersage und typischer Streuung. */
function convergence(v: View, r: Rect, s: PhotonState, list: Uint8Array, p: number): void {
  if (r.h < 68) return;
  const n = Math.max(10, s.count || 100);
  const lg = (k: number) => Math.log10(k);
  const ticks = [1, 10, 100, 1000, 10000].filter((k) => k <= n);
  const legH = r.h > 130 ? 34 : 0;
  const ax = axes(v, { x: r.x, y: r.y, w: r.w, h: r.h - legH }, [0, lg(n)], [0, 1.08], {
    xTicks: ticks.map(lg),
    yTicks: r.h - legH > 90 ? [0, 0.5, 1] : [0, 1],
    fx: (u) => v.fmt.num(Math.round(10 ** u), 0),
    head: v.tr('axShare'),
  });
  if (s.hidden) return;
  curve(v, ax, 0, lg(n), () => p, { color: v.th.text, width: 1.3, dash: [6, 4] });
  for (const sign of [-1, 1]) curve(v, ax, 0, lg(n), (u) => Math.max(0, Math.min(1, p + sign * spread(p, 10 ** u))), { color: withAlpha(v.th.text, 0.35), width: 1, dash: [2, 3] });
  const pts = runningShare(list, logPoints(Math.min(s.count, s.shown)));
  for (let i = 1; i < pts.length; i++) segment(v, ax.x(lg(pts[i - 1]!.n)), ax.y(pts[i - 1]!.share), ax.x(lg(pts[i]!.n)), ax.y(pts[i]!.share), d1Color(v), 2.4);
  if (legH)
    legend(v, r.x, r.y + r.h - legH + 2, r.w, [
      { label: v.tr('lgMeas'), color: d1Color(v) },
      { label: v.tr('lgPred'), color: v.th.text, dash: [6, 4] },
      { label: v.tr('lgSpread'), color: withAlpha(v.th.text, 0.35), dash: [2, 3] },
    ]);
}
