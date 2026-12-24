/**
 * Ansicht „Polarkoordinaten“: einen Punkt in beide Richtungen umrechnen (mit
 * Fallunterscheidung nach Quadranten) und Winkelbereiche als Ringsektoren.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, eqs, footer, nf, rows, titleRow, veiledLine, type Line, type Message, type View } from './common';
import { deg, paren, point, radText } from './fmtx';
import { atanShift, DEG, naiveAtanDeg, sector, toCart, toPolar, type Pt, type Where } from './model';
import { dot, drawPlane, topStrip, type Plane } from './plane';
import { drawTiles, type ImageKey } from './tiles';

export type PolarMode = 'k2p' | 'p2k' | 'bereich';
export interface PolarState {
  pm: PolarMode;
  x: number;
  y: number;
  r: number;
  phi: number;
  /** Nur arctan(y/x) verwenden (typischer Fehler) */
  nv: boolean;
  r1: number;
  r2: number;
  p1: number;
  p2: number;
}

const TILES: Record<PolarMode, [ImageKey, ImageKey]> = {
  k2p: ['kompass', 'erde'],
  p2k: ['radar', 'leuchtturm'],
  bereich: ['zielscheibe', 'radar'],
};

const WHERE: Record<Where, [string, string]> = {
  I: ['1. Quadrant', '1st quadrant'],
  II: ['2. Quadrant', '2nd quadrant'],
  III: ['3. Quadrant', '3rd quadrant'],
  IV: ['4. Quadrant', '4th quadrant'],
  'x+': ['positive x-Achse', 'positive x axis'],
  'x-': ['negative x-Achse', 'negative x axis'],
  'y+': ['positive y-Achse', 'positive y axis'],
  'y-': ['negative y-Achse', 'negative y axis'],
  O: ['Ursprung', 'origin'],
};

/** Der Punkt, den „nur arctan(y/x)“ beschreiben würde. */
export function naivePoint(s: PolarState): Pt | null {
  const a = naiveAtanDeg(s.x, s.y);
  return a === null ? null : toCart(Math.hypot(s.x, s.y), a);
}

export function polarMessage(v: View, s: PolarState): Message {
  if (s.pm === 'bereich') return { tone: 'info', text: v.say('Ein Winkelbereich ist in Polarkoordinaten ganz einfach: r und φ laufen jeweils in einem Intervall.', 'An angular region is very simple in polar coordinates: r and φ each run through an interval.') };
  if (s.pm === 'p2k') {
    if (s.r === 0) return { tone: 'info', text: v.say('Für r = 0 landet man im Ursprung, ganz gleich welcher Winkel.', 'For r = 0 you end up at the origin, whatever the angle.') };
    if (s.r < 0) return { tone: 'no', text: v.say(`Negatives r: Man geht ${nf(v, -s.r)} weit in die Gegenrichtung, also wie r = ${nf(v, -s.r)} mit φ + 180°.`, `Negative r: go ${nf(v, -s.r)} in the opposite direction, the same as r = ${nf(v, -s.r)} with φ + 180°.`) };
    return { tone: 'info', text: v.say('r ist der Abstand vom Ursprung, φ der Winkel gegen die positive x-Achse, gegen den Uhrzeigersinn.', 'r is the distance from the origin, φ the angle to the positive x axis, counterclockwise.') };
  }
  const p = toPolar(s.x, s.y);
  if (p.phiDeg === null) return { tone: 'info', text: v.say('Im Ursprung ist r = 0, der Winkel ist nicht festgelegt.', 'At the origin r = 0 and the angle is not determined.') };
  if (s.nv && !v.veiled) {
    const n = naiveAtanDeg(s.x, s.y);
    if (n === null) return { tone: 'no', text: v.say('Bei x = 0 kann man y/x nicht bilden. Der Winkel ist dann 90° oder 270°.', 'For x = 0 we cannot form y/x. The angle is then 90° or 270°.') };
    if (Math.abs(n - p.phiDeg) > 1e-9) return { tone: 'no', text: v.say(`arctan(y/x) = ${deg(v, n)} trifft nicht: Der Punkt liegt im ${WHERE[p.where][0]}, φ = ${deg(v, p.phiDeg)}.`, `arctan(y/x) = ${deg(v, n)} is wrong: the point is in the ${WHERE[p.where][1]}, φ = ${deg(v, p.phiDeg)}.`) };
  }
  return { tone: 'info', text: v.say('r = √(x² + y²). Für den Winkel braucht man den Quadranten, arctan allein reicht nicht.', 'r = √(x² + y²). For the angle you need the quadrant, arctan alone is not enough.') };
}

export function polarResult(v: View, s: PolarState): string {
  if (s.pm === 'k2p') {
    const p = toPolar(s.x, s.y);
    return p.phiDeg === null ? v.say('r = 0, φ nicht festgelegt', 'r = 0, φ not defined') : `r ${eqs(p.r)} ${nf(v, p.r)}, φ ${eqs(p.phiDeg, 1)} ${deg(v, p.phiDeg)}`;
  }
  if (s.pm === 'p2k') {
    const q = toCart(s.r, s.phi);
    return `P${point(v, q)}`;
  }
  const g = sector(s);
  return v.say(`Fläche ≈ ${nf(v, g.area)}`, `area ≈ ${nf(v, g.area)}`);
}

function cardLines(v: View, s: PolarState): Line[] {
  const c = v.th.series[0]!;
  if (s.pm === 'p2k') {
    const q = toCart(s.r, s.phi);
    const lines: Line[] = [
      { s: v.say(`r = ${nf(v, s.r)}, φ = ${deg(v, s.phi, 0)}`, `r = ${nf(v, s.r)}, φ = ${deg(v, s.phi, 0)}`), weight: 700, color: c },
      { s: `$φ ${radText(v, s.phi)}$ (${v.say('Bogenmaß', 'radians')})`, color: v.th.muted },
      { s: '$x = r·cos φ$', gap: 6 },
      { s: '$y = r·sin φ$' },
    ];
    if (v.veiled) return [...lines, veiledLine(v)];
    lines.push({ s: `$x = ${paren(v, s.r)}·cos ${nf(v, s.phi, 0)}° ${eqs(q[0])} ${nf(v, q[0])}$`, weight: 700, gap: 6 });
    lines.push({ s: `$y = ${paren(v, s.r)}·sin ${nf(v, s.phi, 0)}° ${eqs(q[1])} ${nf(v, q[1])}$`, weight: 700 });
    lines.push({ s: v.say(`Auch: r = ${nf(v, -s.r)} mit φ = ${deg(v, (s.phi + 180) % 360, 0)} beschreibt denselben Punkt.`, `Also: r = ${nf(v, -s.r)} with φ = ${deg(v, (s.phi + 180) % 360, 0)} describes the same point.`), gap: 6 });
    return lines;
  }
  if (s.pm === 'bereich') {
    const g = sector(s);
    const lines: Line[] = [
      { s: `${nf(v, g.r1)} ≤ r ≤ ${nf(v, g.r2)}`, weight: 700, color: c },
      { s: v.say(`${deg(v, s.p1, 0)} ≤ φ ≤ ${deg(v, s.p1 + g.span, 0)}`, `${deg(v, s.p1, 0)} ≤ φ ≤ ${deg(v, s.p1 + g.span, 0)}`), weight: 700, color: c },
      { s: v.say(`Öffnungswinkel ${deg(v, g.span, 0)}, im Bogenmaß $Δφ ${radText(v, g.span)}$`, `opening angle ${deg(v, g.span, 0)}, in radians $Δφ ${radText(v, g.span)}$`), gap: 6 },
      { s: '$A = \\f{Δφ}{2}·(r_{2}^{2} − r_{1}^{2})$', gap: 6 },
    ];
    if (v.veiled) return [...lines, veiledLine(v)];
    lines.push({ s: `A ≈ ${nf(v, g.area)}`, weight: 700 });
    lines.push({ s: v.say('In der Flächenformel steht Δφ im Bogenmaß, nicht in Grad.', 'In the area formula Δφ is in radians, not degrees.'), color: v.th.muted, gap: 6 });
    return lines;
  }
  const p = toPolar(s.x, s.y);
  const lines: Line[] = [
    { s: `P${point(v, [s.x, s.y])}`, weight: 700, color: c },
    { s: v.say(`Lage: ${WHERE[p.where][0]}`, `position: ${WHERE[p.where][1]}`) },
  ];
  if (v.veiled) return [...lines, veiledLine(v)];
  lines.push({ s: `$r = \\r{${paren(v, s.x)}^{2} + ${paren(v, s.y)}^{2}} ${eqs(p.r)} ${nf(v, p.r)}$`, weight: 700, gap: 6 });
  if (p.phiDeg === null) {
    lines.push({ s: v.say('φ ist nicht festgelegt.', 'φ is not determined.'), weight: 700 });
    return lines;
  }
  const n = naiveAtanDeg(s.x, s.y);
  if (n !== null) {
    lines.push({ s: `$arctan \\f{${nf(v, s.y)}}{${nf(v, s.x)}} ${eqs(n, 1)} ${nf(v, n, 1)}°$`, gap: 6 });
    const shift = atanShift(s.x, s.y);
    lines.push({ s: shift ? v.say(`Korrektur im ${WHERE[p.where][0]}: + ${shift}°`, `correction for the ${WHERE[p.where][1]}: + ${shift}°`) : v.say('Hier ist keine Korrektur nötig.', 'No correction needed here.'), color: v.th.series[1] });
  } else lines.push({ s: v.say('x = 0: φ ist 90° (oben) oder 270° (unten).', 'x = 0: φ is 90° (up) or 270° (down).'), gap: 6 });
  lines.push({ s: `$φ ${eqs(p.phiDeg, 1)} ${nf(v, p.phiDeg, 1)}°$`, weight: 700, gap: 6 });
  return lines;
}

export function drawPolarView(v: View, r: Rect, s: PolarState, pl: Plane): void {
  const titles: Record<PolarMode, [string, string]> = {
    k2p: ['Von x, y zu r, φ', 'From x, y to r, φ'],
    p2k: ['Von r, φ zu x, y', 'From r, φ to x, y'],
    bereich: ['Winkelbereiche in Polarkoordinaten', 'Angular regions in polar coordinates'],
  };
  titleRow(v, v.say(...titles[s.pm]), r.w);
  const bottom = footer(v, r, polarMessage(v, s));
  const a = areas(v, r, bottom, 0.48);
  drawTiles(v, a.tiles, TILES[s.pm]);
  const [c1, c2, c3] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!];
  const R = 6;
  drawPlane(v, pl, a.plot, { x0: -R, x1: R, y0: -R, y1: R }, () => {
    const plot = pl.plot;
    for (let k = 1; k <= 7; k++) plot.circle(0, 0, k, { stroke: v.th.grid, width: 1 });
    for (let w = 0; w < 360; w += 30) plot.segment([0, 0], toCart(7.6, w), { color: v.th.grid, width: 1 });
    plot.axes({ blocked: topStrip(a.plot) });
    const arc = (phi: number, color: string, radius: number) => {
      const span = ((phi % 360) + 360) % 360 || (phi === 360 ? 360 : 0);
      if (span > 0) plot.arc(0, 0, radius, 0, span * DEG, { stroke: color, width: 2.4 });
    };
    if (s.pm === 'bereich') {
      const g = sector(s);
      const outer = sample2((w) => toCart(g.r2, w), g.from, g.from + g.span);
      const inner = sample2((w) => toCart(g.r1, w), g.from + g.span, g.from);
      plot.polygon([...outer, ...inner], { fill: withAlpha(c1, 0.28) });
      plot.polyline([...outer, ...inner, outer[0]!], { color: c1, width: 2.4 });
      plot.segment([0, 0], toCart(g.r1, g.from), { color: c1, width: 1.4, dash: [4, 4] });
      plot.segment([0, 0], toCart(g.r1, g.from + g.span), { color: c1, width: 1.4, dash: [4, 4] });
      return;
    }
    if (s.pm === 'p2k') {
      const q = toCart(s.r, s.phi);
      const end = toCart(6, s.phi);
      plot.segment([0, 0], end, { color: c3, width: 1.6, dash: [5, 4] });
      arc(s.phi, c3, 1.1);
      plot.segment([0, 0], q, { color: c1, width: 3 });
      if (!v.veiled) {
        plot.segment([q[0], 0], q, { color: v.th.muted, width: 1.3, dash: [4, 4] });
        plot.segment([0, q[1]], q, { color: v.th.muted, width: 1.3, dash: [4, 4] });
      }
      dot(pl, q, 'P', c2, [q[0] >= 0 ? 10 : -10, q[1] >= 0 ? -12 : 18], 5.5);
      return;
    }
    const p = toPolar(s.x, s.y);
    const now: Pt = [s.x, s.y];
    plot.segment([0, 0], now, { color: c1, width: 3 });
    plot.segment([s.x, 0], now, { color: v.th.muted, width: 1.3, dash: [4, 4] });
    plot.segment([0, s.y], now, { color: v.th.muted, width: 1.3, dash: [4, 4] });
    if (p.phiDeg !== null && !v.veiled) arc(p.phiDeg, c3, 1.1);
    const n = naivePoint(s);
    if (s.nv && n) {
      plot.segment([0, 0], n, { color: c2, width: 2, dash: [6, 4] });
      plot.circle(n[0], n[1], 0.18, { stroke: c2, width: 2 });
      if (Math.hypot(n[0] - s.x, n[1] - s.y) > 0.6) plot.text(n[0], n[1], '?', { color: c2, size: 15, weight: 'bold', offset: [10, 14], avoid: 24 });
    }
    dot(pl, now, 'P', c2, [s.x >= 0 ? 10 : -10, s.y >= 0 ? -12 : 18], 5.5);
  }, { bare: true });
  rows(v, a.card, cardLines(v, s));
}

function sample2(f: (deg: number) => Pt, from: number, to: number): Pt[] {
  return Array.from({ length: 121 }, (_, i) => f(from + ((to - from) * i) / 120));
}
