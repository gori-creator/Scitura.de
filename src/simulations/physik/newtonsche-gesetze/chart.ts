/** Diagramm der Ansichten: v-t, Waagenanzeige oder a-F bzw. a-1/m. */
import { withAlpha, type Plot, type Rect, type SimContext } from '../../../sim-core';
import { BURN, G, glide, liftAcceleration, pulleyAcceleration, pushOff, rocket, scaleReading, slopeThroughOrigin, stepBox, SURFACES, type SurfaceId } from './model';
import { BOARD_PUSH } from './model';
import { carState, duration, GLIDE_MAX, KRAFT_T, liftDir, liftEnd, PUSH, V0, type Settings } from './run';
import type { Point } from './scene-mess';

export interface ChartData {
  settings: Settings;
  hist: readonly (readonly [number, number, number])[];
  points: readonly Point[];
  mr: string;
  mf: number;
  mw: number;
  veiled: boolean;
}

/** Höchstgeschwindigkeit der Kiste beim Schieben (für die Achse), vorab durchgerechnet. */
export function kraftVmax(p: Settings): number {
  let s = { x: 0, v: 0 };
  let max = 0;
  for (let t = 0; t < KRAFT_T; t += 0.01) {
    s = stepBox(s, t < p.toff ? p.fs : 0, p.mk, p.muh, p.mug, 0.01);
    max = Math.max(max, s.v);
  }
  return max;
}

export function drawChart(plot: Plot, rect: Rect, ctx: SimContext<unknown>, d: ChartData): void {
  const p = d.settings;
  const th = ctx.theme;
  const pad = { left: 46, right: 14, top: 22, bottom: 24 };
  const x = (a: number, b: number, lo: number, hi: number) => plot.setRangePadded([a, b], [lo, hi], pad);
  const m = p.mode;
  let yLabel = ctx.t('v');
  let xLabel = ctx.t('t');
  if (m === 'mess') {
    xLabel = ctx.t(d.mr === 'F' ? 'xF' : 'xm');
    yLabel = ctx.t('ya');
  } else if (m === 'aufzug') yLabel = ctx.t('reading');
  plot.resize();
  plot.setAxes({ x: { label: xLabel }, y: { label: yLabel } });
  const end = duration(p);
  if (m === 'traeg') {
    const top = p.tv === 'brems' ? V0 : p.tv === 'anfahr' ? p.ab * end : p.u0;
    x(0, p.tv === 'gleit' ? GLIDE_MAX : end, 0, Math.max(1, top) * 1.15);
  } else if (m === 'grund') {
    if (p.gv === 'rolle') {
      const a = pulleyAcceleration(p.mc, p.mh, p.mu);
      x(0, Math.max(1, end), 0, Math.max(0.5, a * end) * 1.15);
    } else if (p.gv === 'auto') {
      const a = carState(p).a;
      x(0, Math.max(1, end), 0, Math.max(1, p.ak === 'brems' ? p.av / 3.6 : a * end) * 1.15);
    } else x(0, BURN, 0, Math.max(1, rocket(p.rk / 1000, p.rs).v) * 1.15);
  } else if (m === 'wechsel') {
    const e = p.wv === 'board' ? pushOff(p.bm1, p.bm2, p.bf, BOARD_PUSH) : pushOff(p.m1, p.m2, p.F, PUSH);
    const mm = Math.max(Math.abs(e.v1), Math.abs(e.v2)) * 1.2;
    x(0, end, -mm, mm);
  } else if (m === 'kraft') x(0, KRAFT_T, 0, Math.max(1, kraftVmax(p) * 1.15));
  else if (m === 'aufzug') {
    const hi = p.pm * (1 + (p.fall ? 0 : p.la) / G) * 1.12;
    const lo = p.fall ? 0 : p.pm * (1 - p.la / G) * 0.8;
    x(0, end, lo, Math.max(hi, p.pm * 1.2));
  } else {
    const xMax = d.mr === 'F' ? 2 : 1 / 0.2;
    const aMax = d.mr === 'F' ? 2 / d.mw : d.mf / 0.2;
    x(0, xMax * 1.05, 0, aMax * 1.12);
  }
  plot.begin();
  plot.grid({ minor: false });
  plot.axes();
  const line = (k: 1 | 2, color: string, dash?: number[]) => plot.polyline(d.hist.map((h) => [h[0], h[k]] as [number, number]), { color, width: 3, dash });
  if (d.veiled) {
    plot.text((plot.bounds.xMin + plot.bounds.xMax) / 2, (plot.bounds.yMin + plot.bounds.yMax) / 2, '?', { color: th.muted, size: 26, weight: 'bold', align: 'center' });
  } else if (m === 'traeg') {
    if (p.tv === 'gleit') {
      // Alle Unterlagen blass zum Vergleich
      for (const id of Object.keys(SURFACES) as SurfaceId[]) {
        const gl = glide(p.u0, SURFACES[id]);
        const t = Math.min(GLIDE_MAX, gl.t);
        plot.polyline([[0, p.u0], [t, Math.max(0, p.u0 - gl.a * t)], ...(gl.t < GLIDE_MAX ? ([[GLIDE_MAX, 0]] as [number, number][]) : [])], { color: withAlpha(th.muted, id === p.un ? 0.8 : 0.35), width: 1.5, dash: [6, 5] });
      }
      line(1, th.series[2]!);
    } else {
      line(1, th.series[0]!);
      line(2, th.series[3]!, [7, 5]);
      plot.text(end * 0.04, p.tv === 'brems' ? V0 : p.ab * end * 0.95, ctx.t(p.tv === 'brems' ? 'truckBox' : 'truckBoxStart'), { color: th.muted, size: 12, offset: [0, -10] });
    }
  } else if (m === 'grund') {
    if (p.gv === 'rolle') {
      const a = pulleyAcceleration(p.mc, p.mh, p.mu);
      plot.fn((t) => a * t, { color: withAlpha(th.muted, 0.6), width: 1.5, dash: [6, 5], from: 0, to: end });
    }
    line(1, th.series[0]!);
  } else if (m === 'wechsel') {
    line(1, th.series[0]!);
    line(2, th.series[2]!);
  } else if (m === 'kraft') {
    plot.vline(p.toff, { color: withAlpha(th.series[1]!, 0.7), dash: [6, 5], width: 1.5 });
    plot.text(p.toff, 0, ctx.t('off'), { color: th.series[1]!, size: 12, align: p.toff > KRAFT_T * 0.6 ? 'right' : 'left', offset: [p.toff > KRAFT_T * 0.6 ? -4 : 4, -12] });
    line(1, th.series[3]!);
  } else if (m === 'aufzug') {
    plot.segment([0, p.pm], [end, p.pm], { color: withAlpha(th.muted, 0.7), dash: [6, 5], width: 1.5 });
    plot.text(end * 0.98, p.pm, ctx.t('restLine'), { color: th.muted, size: 12, align: 'right', offset: [0, -10] });
    const full: [number, number][] = [];
    for (let t = 0; t <= liftEnd(p); t += 0.02) full.push([t, scaleReading(p.pm, liftAcceleration(t, liftDir(p), p.la, p.fall))]);
    plot.polyline(full, { color: withAlpha(th.series[1]!, 0.25), width: 2 });
    line(1, th.series[1]!);
  } else if (m === 'mess') {
    const pts = d.points.map((q) => [q.x, q.a] as const);
    if (pts.length >= 2) {
      const k = slopeThroughOrigin(pts);
      plot.fn((v) => k * v, { color: withAlpha(th.series[0]!, 0.7), width: 2, dash: [6, 5], from: 0, to: d.mr === 'F' ? 2.1 : 5.2 });
    }
    for (const [px, a] of pts) plot.point(px, a, { color: th.series[3]!, radius: 5 });
  }
  plot.end();
}
