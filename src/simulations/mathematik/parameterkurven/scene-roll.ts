/**
 * Ansicht „Rollkurven“: Ein Rad rollt auf einer Geraden oder an einem festen
 * Kreis, ein Punkt an ihm zeichnet seine Bahn.
 */
import type { Rect } from '../../../sim-core';
import { areas, footer, nf, rows, titleRow, veiledLine, type Line, type Message, type View } from './common';
import { deg, point } from './fmtx';
import {
  archLength,
  DEG,
  fixedRadius,
  onRim,
  rollDeriv,
  rollPeriod,
  rollPoint,
  totalLength,
  wheelCentre,
  wheelTurns,
  type Pt,
  type RollKind,
  type RollSpec,
} from './model';
import { boundsOf, dot, drawPlane, graph, neededHeight, path, sample, type Plane } from './plane';
import { drawTiles, type ImageKey } from './tiles';

export interface RollState {
  spec: RollSpec;
  /** Anteil des Parameterbereichs, 0 bis 100 */
  s: number;
}

export const rollTime = (s: RollState): number => (rollPeriod(s.spec.kind) * s.s) / 100;
export const rollNow = (s: RollState): Pt => rollPoint(s.spec, rollTime(s));

const TILES: Record<RollKind, [ImageKey, ImageKey]> = {
  zyk: ['reflektor', 'rad'],
  epi: ['schablone', 'zahnraeder'],
  hypo: ['getriebe', 'turbine'],
};

export function rollMessage(v: View, s: RollState): Message {
  const q = s.spec;
  if (q.kind === 'hypo' && q.n === 1) return { tone: 'no', text: v.say('Rollt ein Kreis in einem gleich großen, bleibt er liegen: Der Punkt bewegt sich nicht.', 'A circle rolling inside an equal one cannot move: the point stays put.') };
  if (!onRim(q)) {
    if (q.d < q.r) return { tone: 'info', text: v.say('Der Punkt liegt innerhalb des Rads: Die Kurve hat keine Spitzen, sie ist verkürzt.', 'The point lies inside the wheel: the curve has no cusps, it is shortened.') };
    return { tone: 'info', text: v.say('Der Punkt ragt über den Radrand hinaus: Die Kurve bildet kleine Schleifen.', 'The point sticks out beyond the rim: the curve forms small loops.') };
  }
  if (q.kind === 'zyk') return { tone: 'info', text: v.say('In der Spitze steht der Punkt am Boden für einen Augenblick still: Geschwindigkeit null.', 'At the cusp the point touching the ground stands still for an instant: speed zero.') };
  if (q.kind === 'epi' && q.n === 1) return { tone: 'ok', text: v.say('Gleich große Kreise: Der Punkt zeichnet eine Kardioide, dieselbe Kurve wie bei r(φ).', 'Equal circles: the point draws a cardioid, the same curve as with r(φ).') };
  if (q.kind === 'hypo' && q.n === 2) return { tone: 'ok', text: v.say('Kleiner Kreis mit halbem Radius: Aus der Rollbewegung wird eine Strecke, der Punkt pendelt auf einem Durchmesser.', 'Small circle with half the radius: the rolling turns into a segment, the point swings along a diameter.') };
  return { tone: 'info', text: v.say(`Verhältnis ${nf(v, q.n)} : 1, also ${nf(v, q.n)} Spitzen: Nach einem Umlauf schließt sich die Kurve.`, `Ratio ${nf(v, q.n)} : 1, hence ${nf(v, q.n)} cusps: the curve closes after one turn.`) };
}

export function rollResult(v: View, s: RollState): string {
  const p = rollNow(s);
  const L = totalLength(s.spec);
  const base = v.say(`P${point(v, p)}`, `P${point(v, p)}`);
  return L === null ? base : `${base}, ${v.say('Länge der Kurve', 'length of the curve')} = ${nf(v, L)}`;
}

function formulas(v: View, q: RollSpec): [string, string] {
  const times = (x: number) => (Math.abs(x - 1) < 1e-9 ? '' : `${nf(v, x, 3)}·`);
  const d = times(q.d);
  if (q.kind === 'zyk') return [`$x = ${Math.abs(q.r - 1) < 1e-9 ? '' : nf(v, q.r)}t − ${d}sin t$`, `$y = ${nf(v, q.r)} − ${d}cos t$`];
  const R = fixedRadius(q);
  const k = q.kind === 'epi' ? R + q.r : R - q.r;
  const m = nf(v, k / q.r, 2);
  const sign = q.kind === 'epi' ? '−' : '+';
  const arg = m === '1' ? 't' : m === '0' ? '0' : `${m}t`;
  return [`$x = ${times(k)}cos t ${sign} ${d}cos ${arg}$`, `$y = ${times(k)}sin t − ${d}sin ${arg}$`];
}

export function drawRollView(v: View, r: Rect, s: RollState, pl: Plane): void {
  const q = s.spec;
  const t = rollTime(s);
  const names: Record<RollKind, [string, string]> = { zyk: ['Zykloide: Rad auf der Straße', 'Cycloid: wheel on a road'], epi: ['Epizykloide: Rad außen am Kreis', 'Epicycloid: wheel outside a circle'], hypo: ['Hypozykloide: Rad innen im Kreis', 'Hypocycloid: wheel inside a circle'] };
  titleRow(v, v.say(...names[q.kind]), r.w, `t ≈ ${nf(v, t)} (${deg(v, (t / DEG), 0)})`);
  const bottom = footer(v, r, rollMessage(v, s));
  const a = areas(v, r, bottom, 0.45);
  drawTiles(v, a.tiles, TILES[q.kind]);
  const [c1, c2, c3] = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!];
  const period = rollPeriod(q.kind);
  const full = sample((x) => rollPoint(q, x), 0, period, 900);
  const R = fixedRadius(q);
  const reach = q.kind === 'epi' ? R + 2 * q.r : R;
  const b =
    q.kind === 'zyk'
      ? boundsOf([...full, [-q.r, 0], [q.r * period + q.r, Math.max(2 * q.r, q.r + q.d)]], 0.4)
      : boundsOf([...full, [reach, reach], [-reach, -reach]], 0.4);
  const bounds = { x0: b.x0 - 0.3, x1: b.x1 + 0.3, y0: b.y0 - 0.3, y1: b.y1 + 0.3 };
  const spare = a.plot.h - Math.max(140, neededHeight(bounds, a.plot.w)) - 8;
  const gh = !v.veiled && spare >= 96 ? Math.min(200, spare) : 0;
  if (gh) {
    const speed = (x: number) => Math.hypot(...rollDeriv(q, x));
    const top = Math.max(1, ...sample(speed, 0, period, 200)) * 1.1;
    const ticks: [number, string][] = [[0, '0'], [period / 2, q.kind === 'zyk' ? '2π' : 'π'], [period, q.kind === 'zyk' ? '4π' : '2π']];
    graph(v, { x: a.plot.x, y: a.plot.y + a.plot.h - gh, w: a.plot.w, h: gh }, { title: v.say('Tempo von P, Weg je Bogenmaß von t', 'speed of P, distance per radian of t'), t0: 0, t1: period, y0: 0, y1: top, curves: [{ f: speed, color: c2 }], at: t, tLabel: 't', tTicks: ticks });
  }
  drawPlane(v, pl, gh ? { ...a.plot, h: a.plot.h - gh - 8 } : a.plot, bounds, () => {
    const plot = pl.plot;
    if (q.kind === 'zyk') plot.hline(0, { color: v.th.axis, width: 2.5 });
    else plot.circle(0, 0, R, { stroke: v.th.text, width: 2.2 });
    const c = wheelCentre(q, t);
    plot.circle(c[0], c[1], q.r, { fill: c3, alpha: 0.12 });
    plot.circle(c[0], c[1], q.r, { stroke: c3, width: 2.4 });
    path(pl, full, c1, 1.8, { alpha: 0.28 });
    path(pl, sample((x) => rollPoint(q, x), 0, t, Math.max(2, Math.round(s.s * 9))), c1, 3.2);
    const p = rollPoint(q, t);
    plot.segment(c, p, { color: v.th.muted, width: 2 });
    plot.point(c[0], c[1], { color: c3, radius: 3.5 });
    // Berührstelle von Rad und Bahn
    const touch: Pt = q.kind === 'zyk' ? [c[0], 0] : [R * Math.cos(t), R * Math.sin(t)];
    plot.point(touch[0], touch[1], { color: v.th.text, radius: 3 });
    dot(pl, p, 'P', c2, [10, -12], 5.5);
  });
  const [fx, fy] = formulas(v, q);
  const lines: Line[] = [
    { s: fx, weight: 700, color: c1 },
    { s: fy, weight: 700, color: c1 },
    { s: v.say(q.kind === 'zyk' ? `Rad: Radius r = ${nf(v, q.r)}, Punkt im Abstand ${nf(v, q.d)}` : `fester Kreis R = ${nf(v, R)}, Rad r = ${nf(v, q.r)}, Punkt im Abstand ${nf(v, q.d)}`, q.kind === 'zyk' ? `wheel: radius r = ${nf(v, q.r)}, point at distance ${nf(v, q.d)}` : `fixed circle R = ${nf(v, R)}, wheel r = ${nf(v, q.r)}, point at distance ${nf(v, q.d)}`) },
    { s: v.say(`Rad hat sich ${nf(v, wheelTurns(q, t), 2)}-mal gedreht (t im Bogenmaß).`, `The wheel has turned ${nf(v, wheelTurns(q, t), 2)} times (t in radians).`), gap: 4 },
  ];
  if (v.veiled) lines.push(veiledLine(v));
  else {
    lines.push({ s: `P${point(v, rollPoint(q, t))}`, weight: 700, color: c2 });
    const arch = archLength(q);
    const total = totalLength(q);
    if (arch !== null && total !== null && q.n > 0 && !(q.kind === 'hypo' && q.n === 1)) {
      lines.push({ s: v.say(`Ein Bogen (Spitze zu Spitze) ist ${nf(v, arch)} lang${q.kind === 'zyk' ? ' (= 8r)' : ''}.`, `One arch (cusp to cusp) is ${nf(v, arch)} long${q.kind === 'zyk' ? ' (= 8r)' : ''}.`), gap: 6 });
    }
  }
  rows(v, a.card, lines);
}
