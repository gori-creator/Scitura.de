/**
 * Ansicht „Tangente und Tempo“ (Oberstufe): Geschwindigkeitsvektor, Steigung
 * dy/dx und Bogenlänge. Stellen ohne Geschwindigkeit werden gesondert
 * behandelt, eine Sekante zeigt den Grenzprozess.
 */
import type { Rect } from '../../../sim-core';
import { areas, eqs, footer, nf, rows, titleRow, veiledLine, type Line, type Message, type View } from './common';
import { point } from './fmtx';
import { arcLength, secantSlope, tanDeriv, tangentAt, tanPoint, tanRange, type Pt, type TanKind } from './model';
import { boundsOf, dot, drawPlane, graph, path, sample, type Plane } from './plane';
import { drawTiles, type ImageKey } from './tiles';

export interface TangentState {
  tk: TanKind;
  a: number;
  b: number;
  /** Anteil des Parameterbereichs, 0 bis 100 */
  s: number;
  /** Sekante einblenden, Abstand Δt */
  sk: boolean;
  dt: number;
}

export const tanTime = (s: TangentState): number => {
  const [t0, t1] = tanRange(s.tk);
  return t0 + ((t1 - t0) * s.s) / 100;
};

const TILES: Record<TanKind, [ImageKey, ImageKey]> = {
  kreis: ['rad', 'windrad'],
  ellipse: ['satellit', 'oszi'],
  zykloide: ['reflektor', 'wagenrad'],
  parabel: ['basketball', 'kugel'],
  neil: ['roboter', 'tasse'],
};

export function tanFormulas(v: View, s: TangentState): [string, string] {
  const a = nf(v, s.a);
  switch (s.tk) {
    case 'kreis':
      return [`$x = ${a}·cos t$`, `$y = ${a}·sin t$`];
    case 'ellipse':
      return [`$x = ${a}·cos t$`, `$y = ${nf(v, s.b)}·sin t$`];
    case 'zykloide':
      return s.a === 1 ? ['$x = t − sin t$', '$y = 1 − cos t$'] : [`$x = ${a}·(t − sin t)$`, `$y = ${a}·(1 − cos t)$`];
    case 'parabel':
      return ['$x = t$', '$y = \\f{t^{2}}{4}$'];
    case 'neil':
      return ['$x = t^{2}$', '$y = t^{3}$'];
  }
}

export function tangentMessage(v: View, s: TangentState): Message {
  const t = tanTime(s);
  const g = tangentAt(s.tk, s.a, s.b, t);
  if (g.singular) {
    return {
      tone: 'no',
      text:
        s.tk === 'zykloide'
          ? v.say('Spitze: x′ = y′ = 0, dy/dx = 0 : 0 ist nicht definiert. Erst der Grenzwert zeigt eine senkrechte Tangente.', 'Cusp: x′ = y′ = 0, dy/dx = 0 : 0 is undefined. Only the limit shows a vertical tangent.')
          : v.say('Spitze: x′ = y′ = 0, dy/dx = 0 : 0 ist nicht definiert. Im Grenzwert ist die Tangente waagerecht.', 'Cusp: x′ = y′ = 0, dy/dx = 0 : 0 is undefined. In the limit the tangent is horizontal.'),
    };
  }
  if (g.slope === null) return { tone: 'info', text: v.say('x′(t) = 0 und y′(t) ≠ 0: Die Tangente ist senkrecht, eine Steigung gibt es nicht.', 'x′(t) = 0 and y′(t) ≠ 0: the tangent is vertical, there is no slope.') };
  if (s.sk && !v.veiled) return { tone: 'info', text: v.say('Wird Δt kleiner, dreht sich die Sekante zur Tangente und ihre Steigung nähert sich dy/dx.', 'As Δt gets smaller the secant turns into the tangent and its slope approaches dy/dx.') };
  return { tone: 'info', text: v.say('Der Geschwindigkeitsvektor (x′(t) | y′(t)) zeigt in Richtung der Tangente; seine Länge ist das Tempo.', 'The velocity vector (x′(t) | y′(t)) points along the tangent; its length is the speed.') };
}

export function tangentResult(v: View, s: TangentState): string {
  const g = tangentAt(s.tk, s.a, s.b, tanTime(s));
  const slope = g.singular ? v.say('nicht definiert', 'undefined') : g.slope === null ? v.say('senkrecht', 'vertical') : `${eqs(g.slope)} ${nf(v, g.slope)}`;
  return `${v.say('Tempo', 'speed')} ${eqs(g.speed)} ${nf(v, g.speed)}, ${v.say('Steigung', 'slope')} ${slope}`;
}

export function drawTangentView(v: View, r: Rect, s: TangentState, pl: Plane): void {
  const t = tanTime(s);
  const [t0, t1] = tanRange(s.tk);
  const g = tangentAt(s.tk, s.a, s.b, t);
  const names: Record<TanKind, [string, string]> = {
    kreis: ['Tangente am Kreis', 'Tangent to a circle'],
    ellipse: ['Tangente an der Ellipse', 'Tangent to an ellipse'],
    zykloide: ['Tangente an der Zykloide', 'Tangent to a cycloid'],
    parabel: ['Tangente an der Parabel', 'Tangent to a parabola'],
    neil: ['Tangente an einer Spitze', 'Tangent at a cusp'],
  };
  titleRow(v, v.say(...names[s.tk]), r.w, `t ≈ ${nf(v, t)}`);
  const bottom = footer(v, r, tangentMessage(v, s));
  const a = areas(v, r, bottom, 0.44);
  drawTiles(v, a.tiles, TILES[s.tk]);
  const [c1, c2, c3, c4] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!, v.th.series[3]!];
  // Verdeckt: Das Tempo ließe sich sonst einfach ablesen
  const gh = v.veiled ? -8 : Math.max(90, Math.min(140, a.plot.h * 0.28));
  const planeRect: Rect = { ...a.plot, h: a.plot.h - gh - 8 };
  const full = sample((x) => tanPoint(s.tk, s.a, s.b, x), t0, t1, 600);
  // Der Ausschnitt berücksichtigt alle Pfeile, damit er beim Abspielen nicht springt
  const tips = sample((x) => {
    const p = tanPoint(s.tk, s.a, s.b, x);
    const d = tanDeriv(s.tk, s.a, s.b, x);
    return [p[0] + d[0] * 0.5, p[1] + d[1] * 0.5] as Pt;
  }, t0, t1, 120);
  const bb = boundsOf([...full, ...tips]);
  drawPlane(v, pl, planeRect, { x0: bb.x0 - 0.4, x1: bb.x1 + 0.4, y0: bb.y0 - 0.4, y1: bb.y1 + 0.4 }, () => {
    const plot = pl.plot;
    path(pl, full, c1, 1.8, { alpha: 0.3 });
    path(pl, sample((x) => tanPoint(s.tk, s.a, s.b, x), t0, t, Math.max(2, Math.round(s.s * 6))), c1, 3.4);
    const [dx, dy] = g.dir;
    const L = 40;
    plot.segment([g.p[0] - dx * L, g.p[1] - dy * L], [g.p[0] + dx * L, g.p[1] + dy * L], { color: c3, width: 1.8, dash: g.singular ? [3, 4] : undefined });
    if (s.sk && !v.veiled) {
      const q = tanPoint(s.tk, s.a, s.b, t + s.dt);
      const len = Math.hypot(q[0] - g.p[0], q[1] - g.p[1]);
      if (len > 1e-6) {
        const ux = (q[0] - g.p[0]) / len;
        const uy = (q[1] - g.p[1]) / len;
        plot.segment([g.p[0] - ux * L, g.p[1] - uy * L], [g.p[0] + ux * L, g.p[1] + uy * L], { color: c4, width: 1.6, dash: [7, 5] });
        plot.point(q[0], q[1], { color: c4, radius: 4.5 });
      }
    }
    // Geschwindigkeitspfeil in halber Länge
    if (!g.singular) plot.arrow(g.p, [g.p[0] + g.v[0] * 0.5, g.p[1] + g.v[1] * 0.5], { color: c2, width: 3 });
    dot(pl, g.p, 'P', c2, [-10, -12], 5.5);
  });
  if (!v.veiled) {
    graph(v, { x: a.plot.x, y: a.plot.y + a.plot.h - gh, w: a.plot.w, h: gh }, {
      title: v.say('Tempo |v(t)|', 'speed |v(t)|'),
      t0,
      t1,
      y0: 0,
      y1: Math.max(...sample((x) => Math.hypot(...tanDeriv(s.tk, s.a, s.b, x)), t0, t1, 120)) * 1.1,
      curves: [{ f: (x) => Math.hypot(...tanDeriv(s.tk, s.a, s.b, x)), color: c2 }],
      at: t,
      tLabel: 't',
      tTicks: s.tk === 'parabel' || s.tk === 'neil' ? undefined : [[t0, '0'], [(t0 + t1) / 2, s.tk === 'zykloide' ? '2π' : 'π'], [t1, s.tk === 'zykloide' ? '4π' : '2π']],
    });
  }
  const [fx, fy] = tanFormulas(v, s);
  const lines: Line[] = [
    { s: fx, weight: 700, color: c1 },
    { s: fy, weight: 700, color: c1 },
  ];
  if (v.veiled) lines.push({ s: `t ≈ ${nf(v, t)}` }, veiledLine(v));
  else {
    const d = tanDeriv(s.tk, s.a, s.b, t);
    lines.push({ s: `P${point(v, g.p)}`, gap: 4 });
    lines.push({ s: v.say(`v = (x′ | y′) ${eqs(d[0])} ${point(v, d)}`, `v = (x′ | y′) ${eqs(d[0])} ${point(v, d)}`) });
    lines.push({ s: `|v| ${eqs(g.speed)} ${nf(v, g.speed)}`, weight: 700, color: c2 });
    if (g.singular) lines.push({ s: v.say('dy/dx: 0 : 0, nicht definiert', 'dy/dx: 0 : 0, undefined'), weight: 700 });
    else if (g.slope === null) lines.push({ s: v.say('dy/dx: keine (Tangente senkrecht)', 'dy/dx: none (vertical tangent)'), weight: 700 });
    else lines.push({ s: `$\\f{dy}{dx} = \\f{y′}{x′} ${eqs(g.slope)} ${nf(v, g.slope)}$`, weight: 700 });
    if (s.sk) {
      const m = secantSlope(s.tk, s.a, s.b, t, s.dt);
      lines.push({ s: v.say(`Sekante mit Δt = ${nf(v, s.dt, 3)}: Steigung ${m === null ? 'keine' : `≈ ${nf(v, m, 3)}`}`, `secant with Δt = ${nf(v, s.dt, 3)}: slope ${m === null ? 'none' : `≈ ${nf(v, m, 3)}`}`), color: c4, gap: 4 });
    }
    lines.push({ s: v.say(`Weg vom Start bis P: s ≈ ${nf(v, arcLength(s.tk, s.a, s.b, t))}`, `distance from the start to P: s ≈ ${nf(v, arcLength(s.tk, s.a, s.b, t))}`), gap: 6 });
  }
  lines.push({ s: v.say('Pfeil in halber Länge gezeichnet.', 'Arrow drawn at half length.'), color: v.th.muted, gap: 6 });
  rows(v, a.card, lines);
}
