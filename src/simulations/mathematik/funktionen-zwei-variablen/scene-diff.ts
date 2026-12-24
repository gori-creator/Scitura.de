/** Ansichten „Schnittkurven“, „Gradient“ und „Tangentialebene“. */
import { withAlpha, type Rect, type Vec3 } from '../../../sim-core';
import { formulaBox, formulaHeight, legend, type Message, type View } from './common';
import { arrowPx, dot, drawMap } from './map';
import { directional, fnOf, gradient, gradientAngle, linearValue, norm, R, type FnDef, type Pt } from './model';
import { drawGraph } from './plot2d';
import { cols, eqv, frame, headline, hv, nf, rows, term, type Base, type Stage } from './scene';
import { drawPoint, type SurfState } from './scene-surface';
import { axes3d, begin3d, drawSurface, onSurface, patch, scene3d } from './surface3d';
import { drawTable, tableHeight } from './table';

/* ---------------- Schnittkurven ---------------- */

export interface CutState extends SurfState {
  cut: 'beide' | 'x' | 'y' | 'keine';
  tan: boolean;
}

export function cutMessage(b: Base, s: CutState): Message {
  const F = fnOf(s.fn);
  return {
    text: b.say(
      `Die Tangente an den Schnitt mit y = ${nf(b, s.y0, 1)} hat die Steigung $f_{x}$ ${eqv(b, F.fx(s.x0, s.y0))}. Die an den Schnitt mit x = ${nf(b, s.x0, 1)} hat die Steigung $f_{y}$ ${eqv(b, F.fy(s.x0, s.y0))}.`,
      `The tangent to the section with y = ${nf(b, s.y0, 1)} has slope $f_{x}$ ${eqv(b, F.fx(s.x0, s.y0))}. The one to the section with x = ${nf(b, s.x0, 1)} has slope $f_{y}$ ${eqv(b, F.fy(s.x0, s.y0))}.`,
    ),
    tone: 'info',
  };
}
export const cutResult = (b: Base, s: CutState): string => `fₓ = ${nf(b, fnOf(s.fn).fx(s.x0, s.y0))}, f_y = ${nf(b, fnOf(s.fn).fy(s.x0, s.y0))}`;

export function drawSchnitt(v: View, stage: Stage, r: Rect, s: CutState, b: Base): void {
  const F = fnOf(s.fn);
  const a = frame(v, r, b.say('Schnittkurven und partielle Ableitungen', 'Sections and partial derivatives'), '', cutMessage(b, s), ['messbecher', 'thermometer'], true);
  const lines = [`$${term(v.lang, F.term)}$`, `$f_{x} = ${term(v.lang, F.fxTerm)}$     $f_{y} = ${term(v.lang, F.fyTerm)}$`];
  const rest = headline(v, a.main, b.veiled ? [lines[0]!] : lines, 15);
  const [space, graphs] = v.compact ? rows(rest, 0.52) : cols(rest, 0.55);
  const [g1, g2] = v.compact ? cols(graphs, 0.5, 4) : rows(graphs, 0.5);
  const dirs: ('x' | 'y')[] = s.cut === 'beide' ? ['x', 'y'] : s.cut === 'keine' ? [] : [s.cut];
  const col = { x: v.th.series[3]!, y: v.th.series[4]! };
  const view3 = stage.view3(space);
  const sc = scene3d(F.f, F.zs);
  begin3d(view3, sc);
  drawSurface(view3, v, sc, { alpha: 0.6 });
  for (const d of dirs) {
    const c = d === 'x' ? s.y0 : s.x0;
    const at = (t: number, z: number): Vec3 => (d === 'x' ? [t, c, z] : [c, t, z]);
    const top = sc.hi * sc.zs + 0.2;
    patch(view3, at(-R, sc.floor), at(R, sc.floor), at(-R, top), col[d], 0.12);
    const pts = Array.from({ length: 49 }, (_, i) => {
      const t = -R + (i * R) / 24;
      return at(t, F.f(d === 'x' ? t : c, d === 'x' ? c : t) * sc.zs);
    });
    view3.polyline(pts, { color: col[d], width: 3.6, depthBias: 0.2 });
    if (s.tan && !b.veiled) {
      const m = d === 'x' ? F.fx(s.x0, s.y0) : F.fy(s.x0, s.y0);
      const t0 = d === 'x' ? s.x0 : s.y0;
      const z0 = F.f(s.x0, s.y0);
      view3.segment(at(t0 - 0.9, (z0 - 0.9 * m) * sc.zs), at(t0 + 0.9, (z0 + 0.9 * m) * sc.zs), { color: v.th.text, width: 2, dash: [6, 4], depthBias: 0.3 });
    }
  }
  axes3d(view3, v, sc);
  drawPoint(view3, v, sc, s.x0, s.y0);
  view3.end();

  const graph = (box: Rect, d: 'x' | 'y') => {
    const c = d === 'x' ? s.y0 : s.x0;
    const t0 = d === 'x' ? s.x0 : s.y0;
    const f = (t: number) => F.f(d === 'x' ? t : c, d === 'x' ? c : t);
    const m = d === 'x' ? F.fx(s.x0, s.y0) : F.fy(s.x0, s.y0);
    const curves = [{ f, color: col[d] }, ...(s.tan && !b.veiled ? [{ f: (t: number) => f(t0) + m * (t - t0), color: v.th.text, dash: true, width: 1.8 }] : [])];
    drawGraph(v, box, {
      title: d === 'x' ? `y = ${nf(b, c, 1)} ${b.say('fest', 'fixed')}: z = f(x, ${nf(b, c, 1)})` : `x = ${nf(b, c, 1)} ${b.say('fest', 'fixed')}: z = f(${nf(b, c, 1)}, y)`,
      x: [-R, R],
      y: [sc.lo - 0.3, sc.hi + 0.3],
      curves,
      points: [{ p: [t0, f(t0)], color: v.th.series[1]! }],
      names: [d, 'z'],
    });
  };
  graph(g1, 'x');
  graph(g2, 'y');
}

/* ---------------- Gradient ---------------- */

export interface GradState extends SurfState {
  /** Richtung in Grad */
  wi: number;
}

export function gradMessage(b: Base, s: GradState): Message {
  const F = fnOf(s.fn);
  const G = gradient(F, s.x0, s.y0);
  const m = norm(G);
  if (b.veiled) return { text: b.say('Bestimme den Gradienten und die Richtungsableitung selbst.', 'Work out the gradient and the directional derivative yourself.'), tone: 'info' };
  if (m < 1e-9)
    return { text: b.say('Hier ist der Gradient der Nullvektor: Es gibt keine Richtung des steilsten Anstiegs, alle Richtungsableitungen sind 0.', 'Here the gradient is the zero vector: there is no direction of steepest ascent and all directional derivatives are 0.'), tone: 'info' };
  const D = directional(F, s.x0, s.y0, s.wi);
  const tone = Math.abs(D - m) < 0.01 ? 'ok' : 'info';
  const where =
    Math.abs(D - m) < 0.01
      ? b.say('Du gehst in Richtung des Gradienten: steiler geht es nicht.', 'You are walking along the gradient: it cannot be steeper.')
      : Math.abs(D) < 0.03
        ? b.say('Du gehst an der Höhenlinie entlang: es geht weder bergauf noch bergab.', 'You are walking along the contour line: neither uphill nor downhill.')
        : D > 0
          ? b.say('Es geht bergauf.', 'You are going uphill.')
          : b.say('Es geht bergab.', 'You are going downhill.');
  return { text: b.say(`Richtung ${nf(b, s.wi, 0)}°: Steigung ${eqv(b, D)}, größtmöglich ${eqv(b, m)}. `, `Direction ${nf(b, s.wi, 0)}°: slope ${eqv(b, D)}, largest possible ${eqv(b, m)}. `) + where, tone };
}
export function gradResult(b: Base, s: GradState): string {
  const F = fnOf(s.fn);
  const G = gradient(F, s.x0, s.y0);
  return `∇f = (${nf(b, G[0])} | ${nf(b, G[1])}), |∇f| = ${nf(b, norm(G))}, ${b.say('Steigung', 'slope')} ${nf(b, directional(F, s.x0, s.y0, s.wi))}`;
}

/** Stellen von Punkt und Pfeilen; dort stehen keine Höhenzahlen. */
function arrowSpots(F: FnDef, s: GradState): Pt[] {
  const a = (s.wi * Math.PI) / 180;
  const grad = gradient(F, s.x0, s.y0);
  const len = norm(grad) || 1;
  const ends: Pt[] = [
    [Math.cos(a), Math.sin(a)],
    [grad[0] / len, grad[1] / len],
  ];
  return [[s.x0, s.y0], ...ends.flatMap(([x, y]) => [0.4, 0.8].map((t): Pt => [s.x0 + x * t, s.y0 + y * t]))];
}

export function drawGradient(v: View, r: Rect, s: GradState, b: Base): void {
  const F = fnOf(s.fn);
  const G = gradient(F, s.x0, s.y0);
  const m = norm(G);
  const a = frame(v, r, b.say('Gradient und Richtungsableitung', 'Gradient and directional derivative'), '', gradMessage(b, s), ['kompass', 'duene'], true);
  const rest = headline(v, a.main, [`$${term(v.lang, F.term)}$`], 15);
  const [left, right] = v.compact ? rows(rest, 0.54) : cols(rest, 0.54);
  const lh = legend(v, left.x + 4, left.y, left.w - 8, [
    { label: b.say('Gradient ∇f (in der x-y-Ebene)', 'gradient ∇f (in the x-y plane)'), color: v.th.series[1]! },
    { label: b.say('Laufrichtung', 'walking direction'), color: v.th.series[4]! },
    { label: b.say('Höhenlinie durch P', 'contour line through P'), color: v.th.text },
  ]);
  const map = drawMap(v, { x: left.x, y: left.y + lh, w: left.w, h: left.h - lh }, { f: F.f, step: F.step * 2, mark: F.f(s.x0, s.y0), avoid: arrowSpots(F, s) });
  const P = map.px([s.x0, s.y0]);
  const tip = (dx: number, dy: number): Pt => map.px([s.x0 + dx, s.y0 + dy]);
  const ang = (s.wi * Math.PI) / 180;
  arrowPx(v, P, tip(0.8 * Math.cos(ang), 0.8 * Math.sin(ang)), v.th.series[4]!, 3.5);
  if (m > 1e-9 && !b.veiled) {
    const len = Math.max(0.35, Math.min(1.3, m * 0.5));
    arrowPx(v, P, tip((G[0] / m) * len, (G[1] / m) * len), v.th.series[1]!, 4);
  }
  dot(v, P, v.th.text, 5);
  v.pick(map.plot, (x, y) => {
    const [px, py] = map.world(x, y);
    return { x0: Math.round(px * 10) / 10, y0: Math.round(py * 10) / 10 };
  });

  const [top, table] = v.compact ? [right, null] : rows(right, 0.6);
  const d = (w: number) => directional(F, s.x0, s.y0, w);
  drawGraph(v, top, {
    title: b.say('Steigung je Richtung (Winkel in Grad)', 'Slope by direction (angle in degrees)'),
    x: [0, 360],
    y: [-Math.max(1, m) * 1.15, Math.max(1, m) * 1.15],
    curves: b.veiled ? [] : [{ f: d, color: v.th.series[4]! }, { f: () => m, color: v.th.series[1]!, dash: true, width: 1.8 }],
    points: b.veiled ? [] : [{ p: [s.wi, d(s.wi)], color: v.th.series[4]! }, ...(m > 1e-9 ? [{ p: [gradientAngle(G)!, m] as Pt, color: v.th.series[1]!, hollow: true }] : [])],
    at: s.wi,
    names: ['φ', ''],
  });
  const u: Pt = [Math.cos(ang), Math.sin(ang)];
  if (!table) return;
  drawTable(v, table, {
    head: [b.say('Größe', 'Quantity'), 'x', 'y'],
    widths: [1.5, 1, 1],
    rows: [
      ['∇f = ($f_{x}$ | $f_{y}$)', hv(b, G[0]), hv(b, G[1])],
      [b.say('Richtung u (Länge 1)', 'direction u (length 1)'), nf(b, u[0]), nf(b, u[1])],
      ['∇f · u', b.veiled ? '?' : nf(b, G[0] * u[0]), b.veiled ? '?' : nf(b, G[1] * u[1])],
    ],
  });
}

/* ---------------- Tangentialebene ---------------- */

export interface PlaneState extends SurfState {
  dx: number;
  dy: number;
}

export function planeFormula(b: Base, F: FnDef, x0: number, y0: number): string {
  if (b.veiled) return b.say('L(x, y) = ?', 'L(x, y) = ?');
  const z = F.f(x0, y0);
  const part = (m: number, name: string, at: number) => ` ${m < -0.0049 ? '−' : '+'} ${nf(b, Math.abs(m))}·(${name} ${at < 0 ? '+' : '−'} ${nf(b, Math.abs(at), 1)})`;
  return `L(x, y) ≈ ${nf(b, z)}${part(F.fx(x0, y0), 'x', x0)}${part(F.fy(x0, y0), 'y', y0)}`;
}

export function planeMessage(b: Base, s: PlaneState): Message {
  const F = fnOf(s.fn);
  if (F.id === 'ebene') return { text: b.say('Die Fläche ist selbst eine Ebene: Die Näherung stimmt überall genau.', 'The surface is itself a plane: the approximation is exact everywhere.'), tone: 'ok' };
  return {
    text: b.say(
      'Halbiert man den Schritt (dx, dy), wird der Fehler der Näherung meist ungefähr ein Viertel so groß. Nahe bei P ist die Ebene gut, weit weg nicht.',
      'If you halve the step (dx, dy), the error of the approximation usually drops to about a quarter. Near P the plane is good, far away it is not.',
    ),
    tone: 'info',
  };
}
export function planeResult(b: Base, s: PlaneState): string {
  const F = fnOf(s.fn);
  const f = F.f(s.x0 + s.dx, s.y0 + s.dy);
  const l = linearValue(F, s.x0, s.y0, s.dx, s.dy);
  return `f = ${nf(b, f, 3)}, L = ${nf(b, l, 3)}, ${b.say('Fehler', 'error')} ${nf(b, f - l, 3)}`;
}

export function drawTangential(v: View, stage: Stage, r: Rect, s: PlaneState, b: Base): void {
  const F = fnOf(s.fn);
  const a = frame(v, r, b.say('Tangentialebene und lineare Näherung', 'Tangent plane and linear approximation'), '', planeMessage(b, s), ['lineal', 'ballon']);
  const rest = headline(v, a.main, [`$${term(v.lang, F.term)}$`], 15);
  const [space, side] = v.compact ? rows(rest, 0.6) : cols(rest, 0.56);
  const view3 = stage.view3(space);
  const sc = scene3d(F.f, F.zs);
  begin3d(view3, sc);
  drawSurface(view3, v, sc, { alpha: 0.72 });
  const L = (x: number, y: number): Vec3 => [x, y, linearValue(F, s.x0, s.y0, x - s.x0, y - s.y0) * sc.zs];
  if (!b.veiled) patch(view3, L(s.x0 - 0.9, s.y0 - 0.9), L(s.x0 + 0.9, s.y0 - 0.9), L(s.x0 - 0.9, s.y0 + 0.9), v.th.series[4]!, 0.55, 6);
  axes3d(view3, v, sc);
  drawPoint(view3, v, sc, s.x0, s.y0);
  const Q = onSurface(sc, s.x0 + s.dx, s.y0 + s.dy);
  if (!b.veiled) {
    const Q2 = L(s.x0 + s.dx, s.y0 + s.dy);
    view3.segment(Q, Q2, { color: v.th.text, width: 3, depthBias: 0.4 });
    view3.point(Q2, { color: v.th.series[4]!, radius: 4.5, depthBias: 0.4 });
  }
  view3.point(Q, { color: v.th.text, radius: 4.5, depthBias: 0.4 });
  view3.label(Q, 'Q', { size: 14, weight: '700', offset: [-14, -12] });
  view3.end();

  const formula = planeFormula(b, F, s.x0, s.y0);
  // Zu lang für eine Zeile: vor dem y-Teil umbrechen, nie mitten in einer Klammer
  const cut = formula.lastIndexOf(') ') + 1;
  const lines = side.w < 340 && cut > 0 ? [formula.slice(0, cut), formula.slice(cut)] : [formula];
  const fh = formulaHeight(v, side.w, lines, 15);
  formulaBox(v, side.x, side.y, side.w, lines, 15);
  const table = [1, 0.5, 0.25].map((k) => {
    const dx = s.dx * k;
    const dy = s.dy * k;
    const f = F.f(s.x0 + dx, s.y0 + dy);
    const l = linearValue(F, s.x0, s.y0, dx, dy);
    return [`(${nf(b, dx, 3)} | ${nf(b, dy, 3)})`, b.veiled ? '?' : b.fmt.fixed(f, 3), b.veiled ? '?' : b.fmt.fixed(l, 3), b.veiled ? '?' : b.fmt.fixed(Math.abs(f - l) < 5e-4 ? 0 : f - l, 3)];
  });
  const tr: Rect = { x: side.x, y: side.y + fh + 8, w: side.w, h: Math.min(tableHeight(3), side.h - fh - 8) };
  drawTable(v, tr, { head: ['(dx | dy)', 'f (Q)', 'L', 'f − L'], rows: table, widths: [1.6, 1, 1, 1], active: 0 });
  const y = tr.y + tableHeight(3) + 8;
  if (side.y + side.h - y > 30) {
    legend(v, side.x + 4, y, side.w - 8, [
      { label: b.say('Tangentialebene', 'tangent plane'), color: v.th.series[4]! },
      { label: b.say('Fehler f − L (Strecke bei Q)', 'error f − L (segment at Q)'), color: v.th.text },
      { label: b.say('Q liegt um (dx | dy) neben P', 'Q lies (dx | dy) away from P'), color: withAlpha(v.th.text, 0.4), dot: true },
    ]);
  }
}