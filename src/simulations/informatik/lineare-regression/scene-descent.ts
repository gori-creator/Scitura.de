/** Ansicht „Gradientenabstieg“: Gerade, Höhenlinienkarte, Schritte und Fehlerkurve. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bestColor, big, dataColor, errorColor, legend, line, lineText, ownColor, t, type Message, type Tv, type View } from './common';
import type { DataSet } from './data';
import {
  bestLine,
  criticalRate,
  descend,
  eigenvalues,
  gradient,
  hessian,
  lineOf,
  mse,
  predict,
  scalingOf,
  weightsOf,
  type Scaling,
  type Trace,
  type Weights,
} from './model';
import { axes, clipped, curve, errors, marker, points, type Plot } from './plot';
import { header } from './header';

export interface DescentState {
  set: DataSet;
  centred: boolean;
  start: Weights;
  rate: number;
  at: number;
  hidden: boolean;
}

export interface DescentData {
  sc: Scaling;
  trace: Trace[];
  opt: Weights;
  best: number;
  crit: number;
}

export function descentData(set: DataSet, centred: boolean, start: Weights, rate: number): DescentData {
  const sc = scalingOf(set.points, set.unit, centred);
  const line0 = bestLine(set.points);
  return { sc, trace: descend(set.points, sc, start, rate), opt: weightsOf(line0, sc), best: mse(set.points, line0), crit: criticalRate(set.points, sc) };
}

const at = (s: DescentState, d: DescentData): number => Math.max(0, Math.min(s.at, d.trace.length - 1));

export function descentMessage(v: Tv, s: DescentState, d: DescentData): Message {
  if (s.hidden) return { text: v.tr('dHidden'), tone: 'info' };
  const k = at(s, d);
  const now = d.trace[k]!;
  if (k === 0) return { text: s.centred ? v.tr('dStart') : `${v.tr('dStart')} ${v.tr('dUncentred')}`, tone: 'info' };
  if (now.loss > d.trace[0]!.loss) return { text: v.tr('dDiverge', { r: v.fmt.num(s.rate, 2), e: big(v, now.loss) }), tone: 'no' };
  if (now.loss <= d.best * 1.01) return { text: v.tr('dNear', { k, e: big(v, now.loss) }), tone: 'ok' };
  return { text: `${v.tr('dGoing', { k, e: big(v, now.loss) })}${s.centred ? '' : ` ${v.tr('dUncentred')}`}`, tone: 'info' };
}

/** Drei Rechenzeilen zum nächsten Schritt. */
export function calcLines(v: Tv, s: DescentState, d: DescentData, narrow = false): string[] {
  const f = v.fmt;
  const k = at(s, d);
  const now = d.trace[k]!;
  const u = v.tr(s.centred ? 'uCentred' : 'uPlain', { x0: f.num(d.sc.x0, 1), s: f.num(d.sc.s) });
  const head = v.tr('modelU', { u });
  if (s.hidden) return [head];
  const g = gradient(s.set.points, d.sc, now);
  const next = { w: now.w - s.rate * g.w, c: now.c - s.rate * g.c };
  const finite = Number.isFinite(next.c) && Math.abs(now.loss) < 1e11;
  const lines = [head, v.tr('nowValues', { w: big(v, now.w), c: big(v, now.c), e: big(v, now.loss) })];
  if (finite) {
    // Schmal genügen die beiden Rechnungen: Der Anstieg steht darin
    if (!narrow) lines.push(v.tr('gradValues', { gw: big(v, g.w), gc: big(v, g.c) }));
    lines.push(
      v.tr('updC', { c: big(v, now.c), r: f.num(s.rate, 2), g: paren(v, g.c), n: big(v, next.c) }),
      v.tr('updW', { w: big(v, now.w), r: f.num(s.rate, 2), g: paren(v, g.w), n: big(v, next.w) }),
    );
  }
  return lines;
}
const paren = (v: Tv, x: number): string => (x < 0 ? `(${big(v, x)})` : big(v, x));

/** Bereich der Karte: um das Optimum, Start und der Weg bergab liegen darin (davonlaufende Punkte nicht). */
export function mapRange(opt: Weights, start: Weights, path: readonly (Weights & { loss: number })[] = []): { w: [number, number]; c: [number, number] } {
  const limit = (path[0]?.loss ?? 0) * 1.05;
  const inside = [start, ...path.filter((p) => p.loss <= limit)];
  const half = (key: 'w' | 'c') => Math.max(...inside.map((p) => Math.abs(p[key] - opt[key]) * 1.25), Math.abs(opt[key]) * 0.35, 8);
  const rw = half('w');
  const rc = half('c');
  return { w: [opt.w - rw, opt.w + rw], c: [opt.c - rc, opt.c + rc] };
}

export interface MapInfo {
  plot: Plot;
}

/** Höhenlinienkarte (exakte Ellipsen) mit dem Weg bis Schritt `k`. */
export function drawMap(v: View, r: Rect, set: DataSet, d: DescentData, o: { k: number; rate: number; hidden: boolean; names?: boolean }): Plot {
  const th = v.th;
  const range = mapRange(d.opt, d.trace[0]!, d.trace);
  const p = axes(v, r, { x: range.w, y: range.c, xName: o.names === false ? undefined : v.tr('mapW'), yName: o.names === false ? undefined : v.tr('mapC') });
  const eig = eigenvalues(hessian(set.points, d.sc));
  const g = v.g;
  const startExcess = Math.max(1e-9, d.trace[0]!.loss - d.best);
  clipped(v, p, () => {
    // Höhenlinien: gleiche Abstände der Wurzel des Fehlers über dem Kleinsten, innen dunkler
    for (let level = 8; level >= 1; level--) {
      const excess = startExcess * (level / 6) ** 2;
      const a = Math.sqrt(excess / Math.max(1e-9, eig.max / 2));
      const b = Math.sqrt(excess / Math.max(1e-9, eig.min / 2));
      const cos = Math.cos(eig.angle);
      const sin = Math.sin(eig.angle);
      g.beginPath();
      for (let i = 0; i <= 96; i++) {
        const t = (i / 96) * Math.PI * 2;
        const w = d.opt.w + a * Math.cos(t) * cos - b * Math.sin(t) * sin;
        const c = d.opt.c + a * Math.cos(t) * sin + b * Math.sin(t) * cos;
        if (i) g.lineTo(p.px(w), p.py(c));
        else g.moveTo(p.px(w), p.py(c));
      }
      g.closePath();
      g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.07 : 0.05);
      g.fill();
      g.strokeStyle = withAlpha(th.series[0]!, 0.55);
      g.lineWidth = 1;
      g.stroke();
    }
    const clampW = (w: number) => Math.max(range.w[0] - (range.w[1] - range.w[0]), Math.min(range.w[1] + (range.w[1] - range.w[0]), w));
    const clampC = (c: number) => Math.max(range.c[0] - (range.c[1] - range.c[0]), Math.min(range.c[1] + (range.c[1] - range.c[0]), c));
    const xy = (q: Weights): [number, number] => [p.px(clampW(q.w)), p.py(clampC(q.c))];
    if (!o.hidden) {
      const [ox, oy] = xy(d.opt);
      g.strokeStyle = bestColor(v);
      g.lineWidth = 3;
      g.beginPath();
      for (const [dx, dy] of [[1, 1], [1, -1]] as const) {
        g.moveTo(ox - 6 * dx, oy - 6 * dy);
        g.lineTo(ox + 6 * dx, oy + 6 * dy);
      }
      g.stroke();
    }
    const k = o.hidden ? 0 : Math.min(o.k, d.trace.length - 1);
    g.strokeStyle = errorColor(v);
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i <= k; i++) {
      const [x, y] = xy(d.trace[i]!);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
    for (let i = 1; i < k; i++) marker(v, ...xy(d.trace[i]!), 'dot', errorColor(v), 2.6);
    marker(v, ...xy(d.trace[0]!), 'ring', th.text, 5);
    if (k > 0) marker(v, ...xy(d.trace[k]!), 'dot', errorColor(v), 6);
    if (!o.hidden && d.trace[k]!.loss < 1e11) {
      // Pfeil für den nächsten Schritt
      const now = d.trace[k]!;
      const grad = gradient(set.points, d.sc, now);
      const [x0, y0] = xy(now);
      const [x1, y1] = xy({ w: now.w - o.rate * grad.w, c: now.c - o.rate * grad.c });
      const len = Math.hypot(x1 - x0, y1 - y0);
      if (len > 14) {
        const a = Math.atan2(y1 - y0, x1 - x0);
        g.strokeStyle = th.text;
        g.lineWidth = 1.8;
        g.setLineDash([4, 3]);
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.stroke();
        g.setLineDash([]);
        g.beginPath();
        for (const side of [-0.5, 0.5]) {
          g.moveTo(x1, y1);
          g.lineTo(x1 - 9 * Math.cos(a + side), y1 - 9 * Math.sin(a + side));
        }
        g.stroke();
      }
    }
  });
  return p;
}

/** Fehler je Schritt; der kleinste mögliche Fehler als gestrichelte Linie. */
export function drawLossCurve(v: View, r: Rect, d: DescentData, k: number, hidden: boolean, names = true): void {
  const top = Math.max(d.trace[0]!.loss, d.best) * 1.1;
  const p = axes(v, r, { x: [0, 60], y: [0, top], xName: names ? v.tr('curveX') : undefined, yName: names ? v.tr('curveY') : undefined });
  if (hidden) return;
  curve(v, p, () => d.best, bestColor(v), { dash: [6, 4], width: 2 });
  clipped(v, p, () => {
    const g = v.g;
    g.strokeStyle = errorColor(v);
    g.lineWidth = 2.4;
    g.beginPath();
    const upto = Math.min(k, d.trace.length - 1);
    for (let i = 0; i <= upto; i++) {
      // Wächst der Fehler über das Diagramm hinaus, läuft die Linie am oberen Rand weiter
      const y = Math.max(p.area.y + 2, p.py(d.trace[i]!.loss));
      if (i) g.lineTo(p.px(i), y);
      else g.moveTo(p.px(i), y);
    }
    g.stroke();
    const last = d.trace[upto]!;
    marker(v, p.px(upto), Math.max(p.area.y + 4, p.py(last.loss)), 'dot', errorColor(v), 5);
  });
}

export function drawDescent(v: View, r: Rect, s: DescentState, d: DescentData): { map: Plot } {
  const { set } = s;
  const k = at(s, d);
  let y = header(v, r, v.tr('tDescent'), set.photo, v.tr('step', { k, n: d.trace.length - 1 }));
  y += banner(v, r.x + 8, y, r.w - 16, descentMessage(v, s, d)) + 6;
  const wide = !v.compact;
  const bottom = r.y + r.h - 6;
  const now = d.trace[s.hidden ? 0 : k]!;
  const liveLine = lineOf(now, d.sc);
  const lines = calcLines(v, s, d, !wide);
  const calcH = lines.length * (wide ? 18 : 16) + 4;
  const sw = wide ? Math.round((r.w - 24) * 0.46) : r.w - 16;
  const mw = wide ? r.w - 24 - sw : r.w - 16;
  const topH = wide ? Math.max(170, (bottom - y - 20) * 0.6) : Math.max(105, (bottom - y - calcH - 30) * 0.34);
  const scatterRect: Rect = { x: r.x + 8, y, w: sw, h: topH };
  const p = axes(v, scatterRect, { x: set.view.x, y: set.view.y, xName: wide ? t(v, set.xName) : undefined, yName: t(v, set.yName) });
  errors(v, p, set.points, (x) => predict(liveLine, x), false);
  curve(v, p, (x) => predict(liveLine, x), ownColor(v));
  if (!s.hidden && k > 0) curve(v, p, (x) => predict(lineOf(d.trace[0]!, d.sc), x), withAlpha(v.th.text, 0.35), { width: 1.5, dash: [3, 3] });
  points(v, p, set.points, 'dot', dataColor(v), wide ? 5 : 4);
  const mapRect: Rect = wide ? { x: r.x + 16 + sw, y, w: mw, h: topH } : { x: r.x + 8, y: y + topH + 8, w: mw, h: Math.max(130, (bottom - y - calcH - 24) * 0.42) };
  const map = drawMap(v, mapRect, set, d, { k, rate: s.rate, hidden: s.hidden });
  let by = mapRect.y + mapRect.h + 4;
  by += legend(v, wide ? r.x + 16 + sw : r.x + 8, by, mw, [
    { label: v.tr('startPoint'), color: v.th.text, kind: 'ring' },
    { label: v.tr('path'), color: errorColor(v), kind: 'line' },
    { label: v.tr('optimum'), color: bestColor(v), kind: 'dash' },
  ]) + 4;
  const calcW = wide ? sw : r.w - 16;
  const calcX = r.x + 8;
  let cy = wide ? y + topH + 6 : by;
  lines.forEach((ln, i) => {
    line(v, ln, calcX, cy + 13 + i * (wide ? 18 : 16), calcW, { size: wide ? 13 : 12.5, weight: i === 1 ? 700 : 400 });
  });
  cy += calcH;
  if (!s.hidden && wide) {
    line(v, v.tr('lineNow', { l: lineText(v, liveLine.m, liveLine.b, 2) }), calcX, cy + 14, calcW, { size: 13, color: ownColor(v), weight: 700 });
    line(v, v.tr('critLine', { c: v.fmt.num(d.crit, 2) }), calcX, cy + 32, calcW, { size: 12.5, color: v.th.muted });
  }
  const curveY = wide ? by : cy + 2;
  const curveH = bottom - curveY - (wide ? 18 : 14);
  if (curveH > 48) {
    drawLossCurve(v, { x: wide ? r.x + 16 + sw : r.x + 8, y: curveY, w: mw, h: curveH }, d, k, s.hidden, curveH > 80);
    line(v, s.hidden ? '' : v.tr('limitLine', { e: big(v, d.best) }), wide ? r.x + 16 + sw : r.x + 8, bottom, mw, { size: 12, color: v.th.muted });
  }
  return { map };
}
