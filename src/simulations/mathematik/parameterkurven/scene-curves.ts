/**
 * Ansicht „Kurven r(φ)“: Kreis, Spiralen, Rosette, Kardioide und Lemniskate.
 * Darunter steht r als Funktion von φ, auch dort, wo r negativ ist.
 */
import type { Rect } from '../../../sim-core';
import { areas, eqs, footer, nf, rows, titleRow, veiledLine, type Line, type Message, type View } from './common';
import { deg, paren, point, radText } from './fmtx';
import { DEG, petals, phiMax, polarPoint, polarR, rMax, windingRadii, type PolarKind, type Pt } from './model';
import { dot, drawPlane, graph, path, sample, topStrip, type Plane } from './plane';
import { drawTiles, type ImageKey } from './tiles';

export interface CurveState {
  pk: PolarKind;
  a: number;
  k: number;
  /** Anteil des Winkelbereichs, 0 bis 100 */
  s: number;
  /** Bei Spiralen: Abstände der Windungen markieren */
  wd: boolean;
}

export const phiOf = (s: CurveState): number => (phiMax(s.pk) * s.s) / 100;

const TILES: Record<PolarKind, [ImageKey, ImageKey]> = {
  kreis: ['zielscheibe', 'sonne'],
  kreisaus: ['cd', 'uhr'],
  spirale: ['schlauch', 'sonnenblume'],
  log: ['nautilus', 'galaxie'],
  rose: ['bluete', 'sonnenblume'],
  kardioide: ['mikrofon', 'tasse'],
  lemniskate: ['sandpendel', 'brunnen'],
};

export function polarFormula(v: View, s: CurveState): string {
  const a = nf(v, s.a);
  switch (s.pk) {
    case 'kreis':
      return `$r = ${a}$`;
    case 'kreisaus':
      return `$r = ${a}·cos φ$`;
    case 'spirale':
      return `$r = \\f{${a}}{2π}·φ$`;
    case 'log':
      return `$r = ${s.a === 4 ? '' : `${nf(v, s.a / 4, 3)}·`}2^{φ/2π}$`;
    case 'rose':
      return `$r = ${a}·cos(${nf(v, s.k)}φ)$`;
    case 'kardioide':
      return `$r = ${s.a === 2 ? '' : `${nf(v, s.a / 2)}·`}(1 + cos φ)$`;
    case 'lemniskate':
      return `$r^{2} = ${nf(v, s.a * s.a)}·cos 2φ$`;
  }
}

export function curveMessage(v: View, s: CurveState): Message {
  const phi = phiOf(s);
  const r = polarR(s.pk, s.a, s.k, phi);
  if (s.pk === 'lemniskate' && Number.isNaN(r)) return { tone: 'no', text: v.say(`Bei φ = ${deg(v, phi / DEG, 0)} ist cos 2φ < 0: Es gibt kein reelles r, hier liegt kein Punkt der Kurve.`, `At φ = ${deg(v, phi / DEG, 0)} we have cos 2φ < 0: there is no real r, the curve has no point here.`) };
  if (r < -1e-9) return { tone: 'no', text: v.say('r ist hier negativ: Der Punkt liegt auf der Gegenseite des Strahls mit dem Winkel φ.', 'r is negative here: the point lies on the opposite side of the ray with angle φ.') };
  if (s.pk === 'rose') {
    if (v.veiled) return { tone: 'info', text: v.say('Zähle die Blätter und vergleiche mit k.', 'Count the petals and compare with k.') };
    return { tone: 'ok', text: v.say(`k = ${nf(v, s.k)} ist ${s.k % 2 ? 'ungerade' : 'gerade'}: Die Rosette hat ${petals(s.k)} Blätter.`, `k = ${nf(v, s.k)} is ${s.k % 2 ? 'odd' : 'even'}: the rose has ${petals(s.k)} petals.`) };
  }
  if (s.pk === 'spirale') return { tone: 'info', text: v.say('Archimedisch: Von Windung zu Windung kommt immer derselbe Abstand dazu.', 'Archimedean: each turn adds the same distance.') };
  if (s.pk === 'log') return { tone: 'info', text: v.say('Logarithmisch: Von Windung zu Windung wird der Abstand mit demselben Faktor (hier 2) multipliziert.', 'Logarithmic: from turn to turn the distance is multiplied by the same factor (here 2).') };
  if (s.pk === 'kreisaus') return { tone: 'info', text: v.say('Der Kreis geht durch den Ursprung. Er wird schon für 0 ≤ φ ≤ π einmal ganz durchlaufen.', 'The circle passes through the origin. It is traced completely for 0 ≤ φ ≤ π already.') };
  if (s.pk === 'lemniskate') return { tone: 'info', text: v.say('Die Acht hat zwei Schleifen; zwischen 45° und 135° gibt es keine Punkte.', 'The figure of eight has two loops; between 45° and 135° there are no points.') };
  return { tone: 'info', text: v.say('Der Winkel φ ist der Parameter, r gibt den Abstand zum Ursprung an.', 'The angle φ is the parameter, r gives the distance from the origin.') };
}

export function curveResult(v: View, s: CurveState): string {
  const phi = phiOf(s);
  const r = polarR(s.pk, s.a, s.k, phi);
  if (Number.isNaN(r)) return v.say(`φ = ${deg(v, phi / DEG, 0)}: kein Punkt`, `φ = ${deg(v, phi / DEG, 0)}: no point`);
  return `φ = ${deg(v, phi / DEG, 0)}, r ${eqs(r)} ${nf(v, r)}`;
}

export function drawCurveView(v: View, r: Rect, s: CurveState, pl: Plane): void {
  const names: Record<PolarKind, [string, string]> = {
    kreis: ['Kreis um den Ursprung', 'Circle about the origin'],
    kreisaus: ['Kreis durch den Ursprung', 'Circle through the origin'],
    spirale: ['Archimedische Spirale', 'Archimedean spiral'],
    log: ['Logarithmische Spirale', 'Logarithmic spiral'],
    rose: ['Rosette', 'Rose curve'],
    kardioide: ['Kardioide (Herzkurve)', 'Cardioid'],
    lemniskate: ['Lemniskate', 'Lemniscate'],
  };
  titleRow(v, v.say(...names[s.pk]), r.w, polarFormula(v, s));
  const bottom = footer(v, r, curveMessage(v, s));
  const a = areas(v, r, bottom, 0.5);
  drawTiles(v, a.tiles, TILES[s.pk]);
  const [c1, c2, c3] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!];
  const gh = Math.max(90, Math.min(140, a.plot.h * 0.3));
  const planeRect: Rect = { ...a.plot, h: a.plot.h - gh - 8 };
  const max = phiMax(s.pk);
  const phi = phiOf(s);
  const R = rMax(s.pk, s.a);
  const full = sample((w) => polarPoint(s.pk, s.a, s.k, w), 0, max, 900);
  const reach = Math.max(1, R) * 1.12;
  drawPlane(v, pl, planeRect, { x0: -reach, x1: reach, y0: -reach, y1: reach }, () => {
    const plot = pl.plot;
    const step = R > 6 ? 2 : 1;
    for (let k = step; k <= reach * 1.6; k += step) plot.circle(0, 0, k, { stroke: v.th.grid, width: 1 });
    for (let w = 0; w < 360; w += 30) plot.segment([0, 0], [reach * 1.6 * Math.cos(w * DEG), reach * 1.6 * Math.sin(w * DEG)], { color: v.th.grid, width: 1 });
    plot.axes({ blocked: topStrip(planeRect) });
    path(pl, full, c1, 1.8, { alpha: 0.3 });
    path(pl, sample((w) => polarPoint(s.pk, s.a, s.k, w), 0, phi, Math.max(2, Math.round(s.s * 9))), c1, 3.2);
    if (s.wd && (s.pk === 'spirale' || s.pk === 'log')) {
      windingRadii(s.pk, s.a).forEach((x) => plot.point(x, 0, { color: c3, radius: 4.5 }));
    }
    const rho = polarR(s.pk, s.a, s.k, phi);
    const dir: Pt = [Math.cos(phi), Math.sin(phi)];
    plot.segment([0, 0], [dir[0] * reach, dir[1] * reach], { color: c2, width: 1.4, dash: [5, 4] });
    if (!Number.isNaN(rho)) {
      const p: Pt = [rho * dir[0], rho * dir[1]];
      plot.segment([0, 0], p, { color: c2, width: 2.6 });
      dot(pl, p, 'P', c2, [p[0] >= 0 ? 10 : -10, p[1] >= 0 ? -12 : 18], 5.5);
    }
  }, { bare: true });
  const y0 = s.pk === 'rose' || s.pk === 'kreisaus' ? -s.a * 1.1 : -0.15 * R;
  const ticks: [number, string][] = [
    [0, '0'],
    [max / 2, max > 7 ? '3π' : 'π'],
    [max, max > 7 ? '6π' : '2π'],
  ];
  graph(v, { x: a.plot.x, y: a.plot.y + a.plot.h - gh, w: a.plot.w, h: gh }, {
    title: v.say('r in Abhängigkeit von φ (im Bogenmaß)', 'r as a function of φ (in radians)'),
    t0: 0,
    t1: max,
    y0,
    y1: R * 1.15,
    curves: [{ f: (w) => polarR(s.pk, s.a, s.k, w), color: c1 }],
    at: phi,
    tLabel: 'φ',
    tTicks: ticks,
  });
  const rho = polarR(s.pk, s.a, s.k, phi);
  const lines: Line[] = [
    { s: polarFormula(v, s), weight: 700, color: c1 },
    { s: v.say(`φ = ${deg(v, phi / DEG, 0)}, im Bogenmaß $φ ${radText(v, Math.round(phi / DEG))}$`, `φ = ${deg(v, phi / DEG, 0)}, in radians $φ ${radText(v, Math.round(phi / DEG))}$`) },
  ];
  if (v.veiled) lines.push(veiledLine(v));
  else if (Number.isNaN(rho)) lines.push({ s: v.say('Kein Punkt: der Radikand ist negativ.', 'No point: the radicand is negative.'), weight: 700 });
  else {
    const p = polarPoint(s.pk, s.a, s.k, phi)!;
    lines.push({ s: `r ${eqs(rho)} ${nf(v, rho)}`, weight: 700, color: c2 });
    lines.push({ s: `$x = ${paren(v, rho)}·cos φ ${eqs(p[0])} ${nf(v, p[0])}$` });
    lines.push({ s: `$y = ${paren(v, rho)}·sin φ ${eqs(p[1])} ${nf(v, p[1])}$` });
    lines.push({ s: `P${point(v, p)}` });
  }
  if ((s.pk === 'spirale' || s.pk === 'log') && !v.veiled) {
    const w = windingRadii(s.pk, s.a);
    lines.push({ s: v.say(`Auf der x-Achse nach 0, 1, 2, 3 Umläufen: r = ${w.map((x) => nf(v, x)).join(' ; ')}`, `On the x axis after 0, 1, 2, 3 turns: r = ${w.map((x) => nf(v, x)).join(' ; ')}`), gap: 6 });
    lines.push({ s: s.pk === 'spirale' ? v.say(`Unterschiede immer ${nf(v, s.a)}.`, `Differences always ${nf(v, s.a)}.`) : v.say('Quotienten immer 2.', 'Quotients always 2.') });
  }
  if (s.pk === 'kardioide' && !v.veiled) lines.push({ s: v.say(`Länge der ganzen Kurve: ${nf(v, 4 * s.a)} (= 4a)`, `length of the whole curve: ${nf(v, 4 * s.a)} (= 4a)`), gap: 6, color: v.th.muted });
  rows(v, a.card, lines);
}
