/**
 * Ansicht „Punkt und Zeit“: Die Bahn steht links, x(t) und y(t) darunter, die
 * Wertetabelle daneben. Vier Durchläufe zeigen, dass dieselbe Bahn zu ganz
 * verschiedenen Parameterdarstellungen gehört.
 */
import type { Rect } from '../../../sim-core';
import { areas, footer, nf, rows, titleRow, veiledLine, type Line, type Message, type View } from './common';
import { deg, point } from './fmtx';
import {
  DEG,
  LISS_A,
  motionPoint,
  motionVelocity,
  pathPoint,
  polarAngleDeg,
  runEnd,
  uEnd,
  uOf,
  type PathKind,
  type PathSpec,
  type Pt,
  type Run,
} from './model';
import { boundsOf, dot, drawPlane, graph, path, sample, type Plane } from './plane';
import { drawTable } from '../../../sim-core/math-board';
import { drawTiles, type ImageKey } from './tiles';

export interface MotionState {
  path: PathSpec;
  run: Run;
  /** Anteil der Zeit, 0 bis 100 */
  s: number;
  /** Zum Vergleich: wo wäre der Punkt beim normalen Durchlauf? */
  vg: boolean;
  /** Hilfskreise bei Kreis und Ellipse */
  hk: boolean;
}

export const timeOf = (s: MotionState): number => (runEnd(s.path.kind, s.run) * s.s) / 100;

const TILES: Record<PathKind, [ImageKey, ImageKey]> = {
  gerade: ['roboter', 'stoppuhr'],
  parabel: ['ballon', 'stoppuhr'],
  kreis: ['uhr', 'windrad'],
  ellipse: ['satellit', 'cd'],
  lissajous: ['oszi', 'sandpendel'],
};

/** „u = …“ als Formel. */
function uFormula(v: View, s: MotionState): string {
  const U = uEnd(s.path.kind);
  const full = Math.abs(U - 2 * Math.PI) < 1e-9 ? '2π' : nf(v, U, 2);
  if (s.run === 'doppelt') return '$u = 2t$';
  if (s.run === 'rueck') return `$u = ${full} − t$`;
  if (s.run === 'beschl') return `$u = \\f{t^{2}}{${full}}$`;
  return '$u = t$';
}

function pathFormulas(v: View, p: PathSpec): [string, string] {
  switch (p.kind) {
    case 'gerade':
      return ['$x = −4 + 2u$', '$y = −2 + u$'];
    case 'parabel':
      return ['$x = u − 3$', '$y = \\f{(u − 3)^{2}}{2} − 2$'];
    case 'kreis':
      return [`$x = ${nf(v, p.a)}·cos u$`, `$y = ${nf(v, p.a)}·sin u$`];
    case 'ellipse':
      return [`$x = ${nf(v, p.a)}·cos u$`, `$y = ${nf(v, p.b)}·sin u$`];
    case 'lissajous':
      return [`$x = ${nf(v, LISS_A)}·sin(${nf(v, p.m)}u + ${nf(v, p.ph, 0)}°)$`, `$y = ${nf(v, LISS_A)}·sin(${nf(v, p.n)}u)$`];
  }
}

/** Winkel t bei Kreis und Ellipse im Bogenmaß und in Grad. */
function ellipseAngles(s: MotionState): { param: number; polar: number | null } {
  const u = uOf(s.path.kind, s.run, timeOf(s));
  const p = pathPoint(s.path, u);
  return { param: ((u / DEG) % 360 + 360) % 360, polar: polarAngleDeg(p[0], p[1]) };
}

export function motionMessage(v: View, s: MotionState): Message {
  if (s.path.kind === 'ellipse' && s.run === 'normal' && !v.veiled) {
    const a = ellipseAngles(s);
    if (a.polar !== null && Math.abs(a.polar - a.param) > 0.5 && Math.abs(Math.abs(a.polar - a.param) - 360) > 0.5)
      return { tone: 'no', text: v.say(`Bei der Ellipse ist t nicht der Polarwinkel von P: t = ${deg(v, a.param)}, aber der Winkel von P ist ${deg(v, a.polar)}.`, `On an ellipse, t is not the polar angle of P: t = ${deg(v, a.param)}, but the angle of P is ${deg(v, a.polar)}.`) };
  }
  if (s.run === 'doppelt') return { tone: 'info', text: v.say('Dieselbe Bahn, doppelt so schnell: Die Punkte zu gleichen Zeitabständen liegen doppelt so weit auseinander.', 'Same path, twice as fast: the marks at equal time steps are twice as far apart.') };
  if (s.run === 'rueck') return { tone: 'info', text: v.say('Dieselbe Bahn, andere Richtung. Die Bahn allein sagt nicht, wie sie durchlaufen wird.', 'Same path, other direction. The path alone does not say how it is traced.') };
  if (s.run === 'beschl') return { tone: 'info', text: v.say('Dieselbe Bahn, anfangs langsam, später schnell: Die Markierungen zu gleichen Zeitschritten rücken auseinander.', 'Same path, slow at first and fast later: the marks at equal time steps drift apart.') };
  if (s.path.kind === 'lissajous') return { tone: 'info', text: v.say(`x schwingt ${nf(v, s.path.m)}-mal, y ${nf(v, s.path.n)}-mal, während u von 0 bis 2π läuft. Daraus entsteht die Figur.`, `x oscillates ${nf(v, s.path.m)} times and y ${nf(v, s.path.n)} times while u runs from 0 to 2π. That makes the figure.`) };
  return { tone: 'info', text: v.say('Zu jedem t gehört genau ein Punkt. Die Markierungen auf der Bahn liegen gleiche Zeitabstände auseinander.', 'Each t gives exactly one point. The marks on the path are equal time steps apart.') };
}

export function motionResult(v: View, s: MotionState): string {
  const t = timeOf(s);
  const p = motionPoint(s.path, s.run, t);
  return v.say(`t = ${nf(v, t)}: P${point(v, p)}`, `t = ${nf(v, t)}: P${point(v, p)}`);
}

export function drawMotionView(v: View, r: Rect, s: MotionState, pl: Plane): void {
  const { path: spec, run } = s;
  const T = runEnd(spec.kind, run);
  const t = timeOf(s);
  const now = motionPoint(spec, run, t);
  titleRow(v, v.say('Punkt und Zeit: Bahn und Durchlauf', 'Point and time: path and traversal'), r.w, uFormula(v, s));
  const bottom = footer(v, r, motionMessage(v, s));
  const a = areas(v, r, bottom, 0.52);
  drawTiles(v, a.tiles, TILES[spec.kind]);
  const [c1, c2, c3] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!];

  const gh = Math.max(90, Math.min(150, a.plot.h * 0.36));
  const planeRect: Rect = { ...a.plot, h: a.plot.h - gh - 8 };
  const full = sample((u) => pathPoint(spec, u), 0, uEnd(spec.kind), 500);
  const b = boundsOf(full);
  if (s.hk && spec.kind === 'ellipse') {
    const m = Math.max(spec.a, spec.b);
    Object.assign(b, boundsOf([...full, [m, m], [-m, -m]]));
  }
  drawPlane(v, pl, planeRect, { x0: b.x0 - 0.4, x1: b.x1 + 0.4, y0: b.y0 - 0.4, y1: b.y1 + 0.4 }, () => {
    const plot = pl.plot;
    if (s.hk && (spec.kind === 'ellipse' || spec.kind === 'kreis')) {
      const u = uOf(spec.kind, run, t);
      const R = spec.kind === 'kreis' ? spec.a : Math.max(spec.a, spec.b);
      const rIn = spec.kind === 'kreis' ? spec.a : Math.min(spec.a, spec.b);
      plot.circle(0, 0, R, { stroke: v.th.muted, width: 1.2, dash: [4, 4] });
      plot.circle(0, 0, rIn, { stroke: v.th.muted, width: 1.2, dash: [4, 4] });
      const out: Pt = [R * Math.cos(u), R * Math.sin(u)];
      plot.segment([0, 0], out, { color: c3, width: 2 });
      plot.segment(out, now, { color: c3, width: 1.2, dash: [3, 3] });
      plot.point(out[0], out[1], { color: c3, radius: 3.5 });
    }
    path(pl, full, c1, 2, { alpha: 0.35 });
    path(pl, sample((x) => motionPoint(spec, run, x), 0, t, Math.max(2, Math.round(s.s * 4))), c1, 3.2);
    // Markierungen zu gleichen Zeitschritten
    for (let k = 0; k <= 12; k++) {
      const q = motionPoint(spec, run, (T * k) / 12);
      plot.point(q[0], q[1], { color: v.th.muted, radius: 2.8 });
    }
    plot.segment([now[0], 0], now, { color: c2, width: 1.3, dash: [4, 4] });
    plot.segment([0, now[1]], now, { color: c2, width: 1.3, dash: [4, 4] });
    const vel = motionVelocity(spec, run, t);
    const len = Math.hypot(...vel);
    if (len > 1e-6) {
      const scale = ((b.x1 - b.x0) * 0.14) / len;
      plot.arrow(now, [now[0] + vel[0] * scale, now[1] + vel[1] * scale], { color: c3, width: 2.4 });
    }
    if (s.vg && run !== 'normal') {
      const q = motionPoint(spec, 'normal', Math.min(t, uEnd(spec.kind)));
      plot.circle(q[0], q[1], (b.x1 - b.x0) / 50, { stroke: c2, width: 2 });
    }
    dot(pl, now, 'P', c2, [now[0] >= (b.x0 + b.x1) / 2 ? -10 : 10, -12], 5.5);
  });

  const gw = (a.plot.w - 8) / 2;
  const gy = a.plot.y + a.plot.h - gh;
  const ticks: [number, string][] = [
    [0, '0'],
    [T / 2, T > 3.5 && Math.abs(T - Math.PI) < 1e-6 ? 'π/2' : nf(v, T / 2, 2)],
    [T, Math.abs(T - 2 * Math.PI) < 1e-6 ? '2π' : Math.abs(T - Math.PI) < 1e-6 ? 'π' : nf(v, T, 2)],
  ];
  const ymin = Math.min(b.x0, b.y0) - 0.2;
  const ymax = Math.max(b.x1, b.y1) + 0.2;
  graph(v, { x: a.plot.x, y: gy, w: gw, h: gh }, { title: 'x(t)', t0: 0, t1: T, y0: ymin, y1: ymax, curves: [{ f: (x) => motionPoint(spec, run, x)[0], color: c2 }], at: t, tLabel: 't', tTicks: ticks });
  graph(v, { x: a.plot.x + gw + 8, y: gy, w: gw, h: gh }, { title: 'y(t)', t0: 0, t1: T, y0: ymin, y1: ymax, curves: [{ f: (x) => motionPoint(spec, run, x)[1], color: c1 }], at: t, tLabel: 't', tTicks: ticks });
  card(v, a.card, s);
}

function card(v: View, r: Rect, s: MotionState): void {
  const { path: spec, run } = s;
  const t = timeOf(s);
  const u = uOf(spec.kind, run, t);
  const now = motionPoint(spec, run, t);
  const [fx, fy] = pathFormulas(v, spec);
  const lines: Line[] = [
    { s: fx, weight: 700 },
    { s: fy, weight: 700 },
    { s: v.say(`Durchlauf: ${uFormula(v, s)}`, `Traversal: ${uFormula(v, s)}`), color: v.th.series[0] },
    { s: v.say(`t = ${nf(v, t)}, u = ${nf(v, u)}`, `t = ${nf(v, t)}, u = ${nf(v, u)}`), gap: 4 },
  ];
  if (!v.veiled) lines.push({ s: `P${point(v, now)}`, weight: 700, color: v.th.series[1] });
  else lines.push(veiledLine(v));
  if (spec.kind === 'ellipse' && !v.veiled) {
    const g = ellipseAngles(s);
    lines.push({ s: v.say(`Parameterwinkel u = ${deg(v, g.param)}, Polarwinkel von P: ${g.polar === null ? '—' : deg(v, g.polar)}`, `parameter angle u = ${deg(v, g.param)}, polar angle of P: ${g.polar === null ? '—' : deg(v, g.polar)}`) });
  }
  const th = Math.min(r.h * 0.45, 150);
  const textH = Math.max(80, r.h - th - 6);
  rows(v, { ...r, h: textH }, lines);
  if (v.veiled || th < 50) return;
  const T = runEnd(spec.kind, run);
  const values = [0, 0.25, 0.5, 0.75, 1].map((k) => k * T);
  if (!values.some((x) => Math.abs(x - t) < 1e-6)) values.push(t);
  values.sort((p, q) => p - q);
  drawTable(v, { x: r.x, y: r.y + textH + 6, w: r.w, h: th }, {
    head: ['t', 'x', 'y'],
    rows: values.map((x) => {
      const q = motionPoint(spec, run, x);
      return [nf(v, x), nf(v, q[0]), nf(v, q[1])];
    }),
    active: values.findIndex((x) => Math.abs(x - t) < 1e-6),
  });
}
