/**
 * Ansicht „Parameter eliminieren“: Vier Beispiele in vier Schritten. Der
 * durchlaufene Teil der Kurve ist durchgezogen, der Rest der Gleichung
 * gestrichelt, damit der Definitionsbereich sichtbar bleibt.
 */
import type { Rect } from '../../../sim-core';
import { areas, eqs, footer, legend, nf, rows, titleRow, veiledLine, type Line, type Message, type View } from './common';
import { paren, plus, point } from './fmtx';
import {
  apex,
  DEG,
  elimPoint,
  elimRange,
  flightTime,
  G,
  optimalAngle,
  throwPos,
  throwRange,
  trajectory,
  type ElimKind,
  type Pt,
} from './model';
import { boundsOf, dot, drawPlane, graph, neededHeight, path, sample, type Plane } from './plane';
import { drawTiles, type ImageKey } from './tiles';

export interface ElimState {
  el: ElimKind;
  /** Schritt 0 bis 3 */
  st: number;
  v0: number;
  al: number;
  h: number;
  /** Anteil des Parameterbereichs, 0 bis 100 */
  s: number;
  /** Wurf: andere Abwurfwinkel zum Vergleich */
  cw: boolean;
}

export const LAST_STEP = 3;
/** Winkel des Vergleichs (Grad). */
export const COMPARE = [30, 45, 60] as const;

const TILES: Record<ElimKind, [ImageKey, ImageKey]> = {
  wurf: ['fussball', 'brunnen'],
  parabel: ['stimmgabel', 'lautsprecher'],
  strahl: ['geodreieck', 'stoppuhr'],
  halb: ['uhr', 'kompass'],
};

export function elimTime(s: ElimState): number {
  if (s.el === 'wurf') return (flightTime(s.v0, s.al, s.h) * s.s) / 100;
  const [a, b] = elimRange(s.el);
  return a + ((b - a) * s.s) / 100;
}
export const elimNow = (s: ElimState): Pt => (s.el === 'wurf' ? throwPos(s.v0, s.al, s.h, elimTime(s)) : elimPoint(s.el, elimTime(s)));

/** Waagerechte und senkrechte Geschwindigkeit beim Abwurf. */
const comp = (s: ElimState): [number, number] => {
  const x = s.v0 * Math.cos(s.al * DEG);
  return [Math.abs(x) < 1e-9 ? 0 : x, s.v0 * Math.sin(s.al * DEG)];
};

export function elimMessage(v: View, s: ElimState): Message {
  if (s.el === 'wurf') {
    if (s.al === 90) return { tone: 'no', text: v.say('Bei α = 90° ist cos α = 0: x(t) = 0, man kann nicht nach t auflösen. Die Bahn ist eine senkrechte Strecke.', 'For α = 90° we have cos α = 0: x(t) = 0, we cannot solve for t. The path is a vertical segment.') };
    if (s.cw && !v.veiled) {
      const best = optimalAngle(s.v0, s.h);
      if (s.h === 0) return { tone: 'ok', text: v.say('Vom Boden aus fliegt der Ball bei 45° am weitesten; 30° und 60° sind gleich weit.', 'From ground level the ball goes furthest at 45°; 30° and 60° reach the same distance.') };
      return { tone: 'no', text: v.say(`Aus ${nf(v, s.h)} m Höhe liegt der beste Winkel nicht bei 45°, sondern etwa bei ${nf(v, best, 1)}°.`, `From a height of ${nf(v, s.h)} m the best angle is not 45° but about ${nf(v, best, 1)}°.`) };
    }
    return { tone: 'info', text: v.say('t ist die Zeit. Nach dem Eliminieren weiß man nur noch, wo der Ball fliegt, nicht mehr wann.', 't is the time. After eliminating it we only know where the ball flies, no longer when.') };
  }
  if (s.st < LAST_STEP) return { tone: 'info', text: v.say('Löse nach dem Parameter auf oder nutze eine Identität wie cos²t + sin²t = 1.', 'Solve for the parameter or use an identity such as cos²t + sin²t = 1.') };
  const text: Record<Exclude<ElimKind, 'wurf'>, [string, string]> = {
    parabel: ['Die Gleichung beschreibt eine ganze Parabel, der Punkt pendelt aber nur auf dem Stück mit −3 ≤ x ≤ 3 hin und her.', 'The equation describes a whole parabola, but the point only swings to and fro on the part with −3 ≤ x ≤ 3.'],
    strahl: ['Aus t² = x folgt x ≥ 0: Nur die Halbgerade wird durchlaufen, und zwar zweimal (hin und zurück).', 'From t² = x it follows that x ≥ 0: only the ray is traced, and twice (there and back).'],
    halb: ['sin t ≥ 0 für 0 ≤ t ≤ π: Nur die obere Hälfte des Kreises mit y ≥ −1 wird durchlaufen.', 'sin t ≥ 0 for 0 ≤ t ≤ π: only the upper half of the circle with y ≥ −1 is traced.'],
  };
  const [de, en] = text[s.el];
  return { tone: 'ok', text: v.say(de, en) };
}

/** Führende „0 +“ weglassen (Abwurf vom Boden). */
const lead = (term: string, c: number) => (Math.abs(c) < 1e-9 ? term.replace(/^0\s*\+?\s*/, '') : term);

/** Bahngleichung mit Zahlen; null bei senkrechtem Wurf. */
export function wurfEquation(v: View, s: ElimState): string | null {
  const tr = trajectory(s.v0, s.al, s.h);
  if (!tr) return null;
  const b = Math.abs(tr.b) < 1e-9 ? '' : Math.abs(Math.abs(tr.b) - 1) < 5e-4 ? ` ${tr.b < 0 ? '−' : '+'} x` : plus(v, tr.b, 3, 'x');
  return `$y ≈ ${lead(`${nf(v, tr.c, 2)}${b}`, tr.c)}${plus(v, tr.a, 4, 'x^{2}')}$`;
}

export function elimResult(v: View, s: ElimState): string {
  if (s.el !== 'wurf') {
    const e: Record<Exclude<ElimKind, 'wurf'>, string> = {
      parabel: '$y = \\f{2x^{2}}{9} − 1$, −3 ≤ x ≤ 3',
      strahl: '$y = x + 1$, x ≥ 0',
      halb: '$(x − 1)^{2} + (y + 1)^{2} = 9$, y ≥ −1',
    };
    return e[s.el];
  }
  const eq = wurfEquation(v, s);
  const W = throwRange(s.v0, s.al, s.h);
  if (!eq) return v.say(`x = 0, höchster Punkt ${nf(v, apex(s.v0, s.al, s.h)[1])} m`, `x = 0, highest point ${nf(v, apex(s.v0, s.al, s.h)[1])} m`);
  return `${eq}, 0 ≤ x ≤ ${nf(v, W, 1)} m`;
}

export function drawElimView(v: View, r: Rect, s: ElimState, pl: Plane): void {
  const head: Record<ElimKind, [string, string]> = {
    wurf: ['Schräger Wurf: aus x(t), y(t) die Bahn', 'Projectile: the path from x(t), y(t)'],
    parabel: ['Ein Parabelstück', 'A piece of a parabola'],
    strahl: ['Eine Halbgerade', 'A ray'],
    halb: ['Nur ein halber Kreis', 'Only half a circle'],
  };
  titleRow(v, v.say(...head[s.el]), r.w, v.say(`Schritt ${s.st} von ${LAST_STEP}`, `step ${s.st} of ${LAST_STEP}`));
  const bottom = footer(v, r, elimMessage(v, s));
  const a = areas(v, r, bottom, s.el === 'wurf' ? 0.36 : 0.42);
  drawTiles(v, a.tiles, TILES[s.el]);
  const [c1, c2, c3, c4] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!, v.th.series[3]!];
  const now = elimNow(s);
  const keys =
    s.el === 'wurf'
      ? s.cw
        ? COMPARE.map((w, i) => ({ label: `α = ${w}°`, color: [c3, c4, v.th.series[4]!][i]!, dash: true }))
        : []
      : s.st >= 2
        ? [
            { label: v.say('durchlaufen', 'traced'), color: c1 },
            { label: v.say('nur Gleichung', 'equation only'), color: c2, dash: true },
          ]
        : [];
  const lh = keys.length ? legend(v, a.plot.x + 4, a.plot.y, a.plot.w - 8, keys) : 0;
  const rect: Rect = { ...a.plot, y: a.plot.y + lh, h: a.plot.h - lh };

  if (s.el === 'wurf') {
    const T = flightTime(s.v0, s.al, s.h);
    const curve = sample((t) => throwPos(s.v0, s.al, s.h, t), 0, T, 300);
    const others = s.cw ? COMPARE.map((w) => sample((t) => throwPos(s.v0, w, s.h, t), 0, flightTime(s.v0, w, s.h), 300)) : [];
    const b = boundsOf([...curve, ...others.flat(), [0, 0]], 0.5);
    const bounds = { x0: -0.5, x1: b.x1 + (b.x1 - b.x0) * 0.04 + 0.5, y0: -0.6, y1: b.y1 * 1.1 + 0.6 };
    // Flache Bahnen: darunter x(t) und y(t) zeigen statt leerer Fläche
    const need = Math.max(150, neededHeight(bounds, rect.w));
    const spare = rect.h - need - 8;
    const gh = !v.veiled && spare >= 96 ? Math.min(190, spare) : 0;
    if (gh) {
      const gw = (rect.w - 8) / 2;
      const gy = rect.y + rect.h - gh;
      const t = elimTime(s);
      const end = Math.max(T, 1e-6);
      const ticks: [number, string][] = [[0, '0'], [T, `${nf(v, T, 2)} s`]];
      graph(v, { x: rect.x, y: gy, w: gw, h: gh }, { title: 'x(t) in m', t0: 0, t1: end, y0: 0, y1: Math.max(1, b.x1 * 1.05), curves: [{ f: (x) => throwPos(s.v0, s.al, s.h, x)[0], color: c2 }], at: t, tLabel: 't', tTicks: ticks });
      graph(v, { x: rect.x + gw + 8, y: gy, w: gw, h: gh }, { title: 'y(t) in m', t0: 0, t1: end, y0: 0, y1: Math.max(1, b.y1 * 1.05), curves: [{ f: (x) => throwPos(s.v0, s.al, s.h, x)[1], color: c1 }], at: t, tLabel: 't', tTicks: ticks });
    }
    drawPlane(
      v,
      pl,
      gh ? { ...rect, h: rect.h - gh - 8 } : rect,
      bounds,
      () => {
        const plot = pl.plot;
        plot.hline(0, { color: v.th.axis, width: 2 });
        others.forEach((o, i) => path(pl, o, [c3, c4, v.th.series[4]!][i]!, 1.8, { dash: [6, 5] }));
        path(pl, curve, c1, 2, { alpha: 0.35 });
        path(pl, sample((t) => throwPos(s.v0, s.al, s.h, t), 0, elimTime(s), 200), c1, 3.2);
        const top = apex(s.v0, s.al, s.h);
        plot.point(top[0], top[1], { color: c3, radius: 4 });
        if (!v.veiled && s.st >= 3) plot.point(throwRange(s.v0, s.al, s.h), 0, { color: c2, radius: 4 });
        dot(pl, now, 'P', c2, [10, -12], 5.5);
      },
      { xLabel: 'x in m', yLabel: 'y in m' },
    );
  } else {
    const [t0, t1] = elimRange(s.el);
    const curve = sample((t) => elimPoint(s.el as Exclude<ElimKind, 'wurf'>, t), t0, t1, 300);
    const whole: Pt[][] =
      s.el === 'parabel'
        ? [sample((x) => [x, (2 * x * x) / 9 - 1] as Pt, -5, 5, 200)]
        : s.el === 'strahl'
          ? [
              [
                [-3, -2],
                [5, 6],
              ],
            ]
          : [sample((t) => [1 + 3 * Math.cos(t), -1 + 3 * Math.sin(t)] as Pt, 0, 2 * Math.PI, 300)];
    const b = boundsOf([...curve, ...(s.st >= 2 ? whole.flat() : [])]);
    drawPlane(v, pl, rect, { x0: b.x0 - 0.5, x1: b.x1 + 0.5, y0: b.y0 - 0.5, y1: b.y1 + 0.5 }, () => {
      if (s.st >= 2) for (const w of whole) path(pl, w, c2, 1.8, { dash: [7, 5] });
      path(pl, curve, c1, s.st >= 2 ? 3.4 : 2, { alpha: s.st >= 2 ? 1 : 0.4 });
      path(pl, sample((t) => elimPoint(s.el as Exclude<ElimKind, 'wurf'>, t), t0, elimTime(s), 200), c1, 3.4);
      dot(pl, now, 'P', c2, [10, -12], 5.5);
    });
  }
  rows(v, a.card, elimLines(v, s));
}

function elimLines(v: View, s: ElimState): Line[] {
  const t = elimTime(s);
  const now = elimNow(s);
  const lines: Line[] = [];
  const c = v.th.series[0]!;
  if (s.el === 'wurf') {
    const [vx, vy] = comp(s);
    const x = `$x(t) ≈ ${nf(v, vx, 2)}·t$`;
    const y = `$y(t) ≈ ${lead(`${nf(v, s.h, 2)}${plus(v, vy, 2, '·t')}`, s.h)} − ${nf(v, G / 2, 3)}·t^{2}$`;
    lines.push({ s: x, weight: 700, color: c }, { s: y, weight: 700, color: c });
    lines.push({ s: v.say(`Zeit t = ${nf(v, t)} s: P${point(v, now)} in m`, `time t = ${nf(v, t)} s: P${point(v, now)} in m`) });
    if (s.al === 90) {
      lines.push({ s: v.say('Aus x(t) = 0 folgt keine Aussage über t.', 'x(t) = 0 says nothing about t.'), gap: 6 });
      return lines;
    }
    if (s.st >= 1) lines.push({ s: v.say(`1. Auflösen: $t ≈ \\f{x}{${nf(v, vx, 2)}}$`, `1. Solve: $t ≈ \\f{x}{${nf(v, vx, 2)}}$`), gap: 6 });
    if (s.st >= 2) lines.push({ s: v.say(`2. Einsetzen: $y ≈ ${lead(`${nf(v, s.h, 2)}${plus(v, vy, 2, `·\\f{x}{${nf(v, vx, 2)}}`)}`, s.h)} − ${nf(v, G / 2, 3)}·(\\f{x}{${nf(v, vx, 2)}})^{2}$`, `2. Substitute: $y ≈ ${lead(`${nf(v, s.h, 2)}${plus(v, vy, 2, `·\\f{x}{${nf(v, vx, 2)}}`)}`, s.h)} − ${nf(v, G / 2, 3)}·(\\f{x}{${nf(v, vx, 2)}})^{2}$`) });
    if (s.st >= 3) {
      if (v.veiled) lines.push(veiledLine(v));
      else {
        lines.push({ s: v.say(`3. Parabel: ${wurfEquation(v, s)}`, `3. Parabola: ${wurfEquation(v, s)}`), weight: 700, gap: 4 });
        const W = throwRange(s.v0, s.al, s.h);
        lines.push({ s: v.say(`Nur für 0 ≤ x ≤ W; Wurfweite W ≈ ${nf(v, W, W < 1 ? 2 : 1)} m nach ${nf(v, flightTime(s.v0, s.al, s.h), 2)} s.`, `Only for 0 ≤ x ≤ W; range W ≈ ${nf(v, W, W < 1 ? 2 : 1)} m after ${nf(v, flightTime(s.v0, s.al, s.h), 2)} s.`) });
        if (s.cw) lines.push({ s: v.say(`Weiten bei 30°, 45°, 60°: ${COMPARE.map((w) => nf(v, throwRange(s.v0, w, s.h), 1)).join(' / ')} m`, `Ranges at 30°, 45°, 60°: ${COMPARE.map((w) => nf(v, throwRange(s.v0, w, s.h), 1)).join(' / ')} m`) });
      }
    }
    lines.push({ s: v.say('Modell: ohne Luftwiderstand, g = 9,81 m/s².', 'Model: no air resistance, g = 9.81 m/s².'), color: v.th.muted, gap: 6 });
    return lines;
  }
  const given: Record<Exclude<ElimKind, 'wurf'>, string[]> = {
    parabel: ['$x = 3·cos t$', '$y = cos 2t$', '0 ≤ t ≤ 2π'],
    strahl: ['$x = t^{2}$', '$y = t^{2} + 1$', '−2 ≤ t ≤ 2'],
    halb: ['$x = 1 + 3·cos t$', '$y = −1 + 3·sin t$', '0 ≤ t ≤ π'],
  };
  given[s.el].forEach((g) => lines.push({ s: g, weight: 700, color: c }));
  lines.push({ s: `t ${eqs(t)} ${nf(v, t)}: P${point(v, now)}` });
  const steps: Record<Exclude<ElimKind, 'wurf'>, [string, string][]> = {
    parabel: [
      ['1. Identität: $cos 2t = 2·cos^{2} t − 1$', '1. Identity: $cos 2t = 2·cos^{2} t − 1$'],
      ['2. $cos t = \\f{x}{3}$ einsetzen: $y = \\f{2x^{2}}{9} − 1$', '2. Substitute $cos t = \\f{x}{3}$: $y = \\f{2x^{2}}{9} − 1$'],
      ['3. Definitionsbereich: −3 ≤ x ≤ 3, weil −1 ≤ cos t ≤ 1.', '3. Domain: −3 ≤ x ≤ 3 because −1 ≤ cos t ≤ 1.'],
    ],
    strahl: [
      ['1. Ablesen: $t^{2} = x$', '1. Read off: $t^{2} = x$'],
      ['2. Einsetzen: $y = x + 1$', '2. Substitute: $y = x + 1$'],
      ['3. Definitionsbereich: x ≥ 0 (bis x = 4).', '3. Domain: x ≥ 0 (up to x = 4).'],
    ],
    halb: [
      ['1. $cos t = \\f{x − 1}{3}$ und $sin t = \\f{y + 1}{3}$', '1. $cos t = \\f{x − 1}{3}$ and $sin t = \\f{y + 1}{3}$'],
      ['2. $cos^{2} t + sin^{2} t = 1$: $(x − 1)^{2} + (y + 1)^{2} = 9$', '2. $cos^{2} t + sin^{2} t = 1$: $(x − 1)^{2} + (y + 1)^{2} = 9$'],
      ['3. $sin t ≥ 0$, also y ≥ −1.', '3. $sin t ≥ 0$, so y ≥ −1.'],
    ],
  };
  if (v.veiled) return [...lines, veiledLine(v)];
  steps[s.el].slice(0, s.st).forEach(([de, en], i) => lines.push({ s: v.say(de, en), gap: i ? 2 : 6, weight: i === 2 ? 700 : 400 }));
  if (s.st === 0) lines.push({ s: v.say('Schiebe den Schritt-Regler oder drücke „Weiter“.', 'Move the step slider or press “Next step”.'), color: v.th.muted, gap: 6 });
  return lines;
}
