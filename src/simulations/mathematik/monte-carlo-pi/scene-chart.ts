/** Verlauf des Schätzwerts über der Anzahl n (Ansichten Kreis, Buffon, Parabel). */
import { drawCard, seededRandom, withAlpha, type Plot } from '../../../sim-core';
import { buffonEstimate, buffonFunnel, estimatePi, insideQuarterCircle, needleCrosses, PARABOLA_AREA, piFunnel, shareFunnel, underParabola } from './model';
import { SPACING } from './scene-field';
import { wrap, type View } from './ui';

export interface ChartState {
  mode: 'circle' | 'needle' | 'area';
  len: number;
  funnel: boolean;
  logScale: boolean;
  n: number;
  k: number;
  history: readonly number[];
}

export const targetOf = (mode: ChartState['mode']): number => (mode === 'area' ? PARABOLA_AREA : Math.PI);

export function estimateOf(s: Pick<ChartState, 'mode' | 'len'>, hits: number, total: number): number {
  if (s.mode === 'needle') return buffonEstimate(hits, total, s.len);
  if (s.mode === 'area') return total > 0 ? hits / total : NaN;
  return estimatePi(hits, total);
}

function funnelOf(s: Pick<ChartState, 'mode' | 'len'>, total: number): number {
  if (s.mode === 'needle') return buffonFunnel(total, s.len);
  if (s.mode === 'area') return shareFunnel(total, PARABOLA_AREA);
  return piFunnel(total);
}

export function drawChart(plot: Plot, v: View, s: ChartState, t: (key: string) => string): void {
  const th = v.th;
  const { n, k, history } = s;
  const toX = (count: number) => (s.logScale ? Math.log10(count) : count);
  const nAt = (x: number) => (s.logScale ? 10 ** x : x);
  const target = targetOf(s.mode);
  plot.begin();
  plot.grid({ minor: false });
  plot.axes();
  const xFrom = toX(1);
  const xTo = toX(Math.max(n, 1));
  if (s.funnel) {
    plot.fillBetween(
      (x) => target + funnelOf(s, Math.max(1, nAt(x))),
      (x) => target - funnelOf(s, Math.max(1, nAt(x))),
      xFrom,
      Math.max(xTo, toX(10)),
      { fill: th.series[2]!, alpha: 0.12 },
    );
  }
  plot.hline(target, { color: th.series[2], width: 2, dash: [7, 6] });
  plot.text(plot.bounds.xMax, target, s.mode === 'area' ? '1/3' : 'π', { color: th.series[2], align: 'right', offset: [-10, -10], weight: 'bold', size: 16, math: s.mode !== 'area' });
  if (n > 0) {
    const pts: [number, number][] = [];
    const steps = Math.max(2, Math.ceil(plot.px(xTo) - plot.px(xFrom)));
    let prev = 0;
    for (let i = 0; i <= steps; i++) {
      const x = xFrom + ((xTo - xFrom) * i) / steps;
      const idx = Math.min(history.length, Math.max(1, Math.round(nAt(x))));
      if (idx === prev) continue;
      prev = idx;
      // ohne Treffer gibt es bei Buffon noch keinen Schätzwert
      if (Number.isFinite(history[idx - 1]!)) pts.push([toX(idx), history[idx - 1]!]);
    }
    const now = estimateOf(s, k, n);
    if (n > history.length && Number.isFinite(now)) pts.push([toX(n), now]);
    plot.polyline(pts, { color: th.series[0], width: 2.5 });
    if (Number.isFinite(now)) {
      plot.point(toX(n), now, { color: th.series[0], radius: 6 });
      plot.text(toX(n), now, v.fmt.num(now, 3), { color: th.series[0], align: 'right', offset: [-10, -12], weight: 'bold', size: 13 });
    }
  } else {
    const r = plot.rect;
    // Blasser Beispielverlauf (feste Zufallsfolge), damit man vorab sieht, was entsteht
    const rnd = seededRandom(7);
    const nMax = Math.max(10, Math.round(nAt(plot.bounds.xMax)));
    const ghost: [number, number][] = [];
    let hits = 0;
    for (let i = 1; i <= nMax; i++) {
      const gx = rnd();
      const gy = rnd();
      if (s.mode === 'needle' ? needleCrosses(gy / SPACING, gx * Math.PI, s.len) : s.mode === 'area' ? underParabola(gx, gy) : insideQuarterCircle(gx, gy)) hits++;
      const est = estimateOf(s, hits, i);
      if (i >= 10 && Number.isFinite(est) && (i < 40 || i % Math.max(1, Math.round(nMax / 400)) === 0)) ghost.push([toX(i), est]);
    }
    plot.polyline(ghost, { color: withAlpha(th.muted, 0.55), width: 1.6, dash: [4, 4] });
    // Hinweis in einer Karte, nicht über der Kurve
    const g = v.g;
    const narrow = r.w < 260;
    const maxW = Math.max(60, Math.min(r.w - 24, 300));
    const hs = narrow ? 13 : 15;
    const ns = 11.5;
    // Im kleinen Diagramm nur der kurze Vermerk, damit die Kurve sichtbar bleibt
    const hl = r.h < 260 ? [] : wrap(v, t('start'), maxW - 24, hs, 600);
    const nl = wrap(v, t('ghost'), maxW - 24, ns);
    g.font = `600 ${hs}px ${th.font}`;
    let cw = Math.max(0, ...hl.map((l) => g.measureText(l).width));
    g.font = `400 ${ns}px ${th.font}`;
    cw = Math.max(cw, ...nl.map((l) => g.measureText(l).width)) + 24;
    const ch = hl.length * hs * 1.3 + (hl.length ? 6 : 0) + nl.length * ns * 1.35 + 18;
    const cx0 = r.x + (r.w - cw) / 2;
    // über der Ziellinie samt ihrer Beschriftung; ist dort kein Platz, darunter
    const ty0 = plot.py(target);
    const cy0 = ty0 - r.y >= ch + 30 ? ty0 - 26 - ch : Math.min(r.y + r.h - ch - 4, ty0 + 14);
    drawCard(g, { x: cx0, y: cy0, w: cw, h: ch }, th, th.series[0]);
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'top';
    let ty = cy0 + 10;
    g.font = `600 ${hs}px ${th.font}`;
    g.fillStyle = th.text;
    for (const line of hl) {
      g.fillText(line, cx0 + cw / 2, ty);
      ty += hs * 1.3;
    }
    if (hl.length) ty += 6;
    g.font = `400 ${ns}px ${th.font}`;
    g.fillStyle = th.muted;
    for (const line of nl) {
      g.fillText(line, cx0 + cw / 2, ty);
      ty += ns * 1.35;
    }
    g.restore();
  }
  plot.end();
}
