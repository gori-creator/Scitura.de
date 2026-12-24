/**
 * Ansicht „Tangenten“: im Berührpunkt (senkrecht zum Radius) und von einem
 * Punkt außerhalb (Thaleskreis über MP, Polare, Länge der Tangentenstrecke).
 */
import type { Rect } from '../../../sim-core';
import { areas, eqs, footer, nf, pt, rows, titleRow, veiledLine, type Line, type Message, type View } from './common';
import { circleEq, implicitEq, lineEq, rootText, square } from './formulas';
import { DIRECTION_DEG, onCircle, slopeForm, tangentLine, tangentsFrom, type Circle, type Outside, type Pt } from './model';
import { boundsOf, dot, drawPlane, name, ring, type Plane } from './plane';
import { drawTiles, type ImageKey } from './tiles';

export interface TangentState {
  c: Circle;
  mode: 'punkt' | 'aussen';
  /** Richtung des Berührpunkts, 0–11 */
  ti: number;
  p: Pt;
}

export const touchPoint = (s: TangentState): Pt => onCircle(s.c, s.ti);

/** Tangentengleichung, so wie sie im Heft steht: y = mx + n oder x = k. */
export function tangentText(v: View, c: Circle, t: Pt): { eq: string; m: number | null; n: number | null } {
  const l = tangentLine(c, t);
  const sf = slopeForm(l);
  if (!sf || Math.abs(sf.m) > 1e6) return { eq: `x = ${nf(v, l.w / l.u)}`, m: null, n: null };
  const m = Math.abs(sf.m) < 1e-9 ? 0 : sf.m;
  return { eq: lineEq(v, Math.round(m * 100) / 100, Math.round(sf.n * 100) / 100), m, n: sf.n };
}

const exact2 = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
const approxOf = (t: { m: number | null; n: number | null }) => (t.m === null || (exact2(t.m) && exact2(t.n!)) ? '' : '≈ ');

const outside = (s: TangentState): Outside => tangentsFrom(s.c, s.p);

export function tangentMessage(v: View, s: TangentState): Message {
  if (s.mode === 'punkt') {
    const u = touchPoint(s);
    if (v.veiled) return { tone: 'info', text: v.say(`Die Tangente in T${pt(v, u)} steht senkrecht auf dem Radius MT. Stelle ihre Gleichung auf.`, `The tangent at T${pt(v, u)} is perpendicular to the radius MT. Find its equation.`) };
    const t = tangentText(v, s.c, u);
    if (t.m === null) return { tone: 'ok', text: v.say('Die Tangente ist senkrecht und hat keine Steigung. Die Gleichung in der Form „x = Zahl“ funktioniert trotzdem.', 'The tangent is vertical and has no slope. The form “x = number” still works.') };
    return { tone: 'info', text: v.say('Tangente ⟂ Radius: Die Steigungen von Radius und Tangente haben das Produkt −1 (wenn beide nicht senkrecht sind).', 'Tangent ⟂ radius: the slopes of radius and tangent multiply to −1 (when neither is vertical).') };
  }
  const q = outside(s);
  if (q.pos === 'in') return { tone: 'no', text: v.say('P liegt im Kreis: Jede Gerade durch P schneidet den Kreis zweimal, es gibt keine Tangente durch P.', 'P lies inside the circle: every line through P cuts the circle twice, there is no tangent through P.') };
  if (q.pos === 'on') return { tone: 'ok', text: v.say('P liegt auf dem Kreis: Es gibt genau eine Tangente, nämlich die in P.', 'P lies on the circle: there is exactly one tangent, the one at P.') };
  return { tone: 'ok', text: v.say('Von außen gibt es zwei Tangenten. Die Berührpunkte liegen auf dem Thaleskreis über MP, denn dort ist der Winkel 90°.', 'From outside there are two tangents. The points of contact lie on the Thales circle over MP, since the angle there is 90°.') };
}

export function tangentResult(v: View, s: TangentState): string {
  if (s.mode === 'punkt') return tangentText(v, s.c, touchPoint(s)).eq;
  const q = outside(s);
  if (!q.points.length) return v.say('keine Tangente durch P', 'no tangent through P');
  return q.points.map((b) => tangentText(v, s.c, b).eq).join(v.say(' und ', ' and ')) + v.say(`; Tangentenstrecke ${eqs(q.t)} ${nf(v, q.t)}`, `; tangent length ${eqs(q.t)} ${nf(v, q.t)}`);
}

const shifted = (v: View, name: string, centre: number): string => (centre === 0 ? name : `(${name} ${centre > 0 ? '−' : '+'} ${nf(v, Math.abs(centre), 4)})`);
const times = (v: View, k: number): string => (k < 0 ? `(${nf(v, k, 4)})` : nf(v, k, 4));

/** „(x − a)·u + (y − b)·v = r²“ */
function normalForm(v: View, c: Circle, t: Pt): string {
  const u = Math.round((t[0] - c.a) * 1e6) / 1e6;
  const w = Math.round((t[1] - c.b) * 1e6) / 1e6;
  return `${shifted(v, 'x', c.a)}·${times(v, u)} + ${shifted(v, 'y', c.b)}·${times(v, w)} = ${nf(v, c.r * c.r, 4)}`;
}

function atPointLines(v: View, s: TangentState): Line[] {
  const { c } = s;
  const t = touchPoint(s);
  const l = tangentLine(c, t);
  const out: Line[] = [
    { s: `$${circleEq(v, c)}$`, color: v.th.series[0], weight: 700 },
    { s: v.say(`Berührpunkt T${pt(v, t)}, Richtung ${nf(v, DIRECTION_DEG[s.ti]!, 1)}°`, `Point of contact T${pt(v, t)}, direction ${nf(v, DIRECTION_DEG[s.ti]!, 1)}°`), color: v.th.series[1] },
  ];
  if (v.veiled) return [...out, veiledLine(v)];
  out.push({ s: v.say('Normalenform (Vektor MT):', 'Normal form (vector MT):'), gap: 6 });
  out.push({ s: `$${normalForm(v, c, t)}$` });
  out.push({ s: v.say('ausmultipliziert:', 'expanded:') });
  out.push({ s: `$${implicitEq(v, l.u, l.v, l.w)}$` });
  const tt = tangentText(v, c, t);
  out.push({ s: `${approxOf(tt)}$${tt.eq}$`, weight: 700, color: v.th.series[2], gap: 4 });
  if (tt.m === null) out.push({ s: v.say('Keine Steigung: senkrechte Gerade.', 'No slope: vertical line.') });
  else if (Math.abs(t[0] - c.a) > 1e-9) {
    const mr = (t[1] - c.b) / (t[0] - c.a);
    out.push({ s: v.say(`Steigung Radius ${eqs(mr)} ${nf(v, mr)}, Tangente ${eqs(tt.m)} ${nf(v, tt.m)}`, `slope radius ${eqs(mr)} ${nf(v, mr)}, tangent ${eqs(tt.m)} ${nf(v, tt.m)}`) });
  } else out.push({ s: v.say('Radius senkrecht, Tangente waagerecht (m = 0).', 'Radius vertical, tangent horizontal (m = 0).') });
  return out;
}

function fromOutsideLines(v: View, s: TangentState, q: Outside): Line[] {
  const { c, p } = s;
  const out: Line[] = [
    { s: `$${circleEq(v, c)}$`, color: v.th.series[0], weight: 700 },
    { s: v.say(`Punkt P${pt(v, p)}, $|MP|$ ${rootText(v, q.d2)}`, `point P${pt(v, p)}, $|MP|$ ${rootText(v, q.d2)}`), color: v.th.series[1] },
  ];
  if (v.veiled) return [...out, veiledLine(v)];
  if (q.pos === 'in') {
    out.push({ s: v.say(`$|MP| < r = ${nf(v, c.r)}$: keine Tangente.`, `$|MP| < r = ${nf(v, c.r)}$: no tangent.`), weight: 700, gap: 6 });
  } else {
    out.push({ s: v.say('Tangentenstrecke $t$ (rechtwinkliges Dreieck MBP):', 'tangent length $t$ (right triangle MBP):'), gap: 6 });
    out.push({ s: `$t^2 = |MP|^2 − r^2 = ${nf(v, q.t2, 4)}$, $t$ ${rootText(v, q.t2)}`, weight: 700 });
  }
  if (q.polar) {
    out.push({ s: v.say('Polare von P:', 'polar of P:'), gap: 6, color: v.th.series[4] });
    out.push({ s: `$${implicitEq(v, q.polar.u, q.polar.v, q.polar.w)}$`, color: v.th.series[4] });
  }
  if (q.points.length) {
    out.push({ s: q.points.map((b, i) => `B${i ? '₂' : '₁'} ${q.points.every((x) => exact2(x[0]) && exact2(x[1])) ? '' : '≈ '}${pt(v, b)}`).join(', '), gap: 6 });
    q.points.forEach((b) => {
      const tt = tangentText(v, c, b);
      out.push({ s: `${approxOf(tt)}$${tt.eq}$`, weight: 700, color: v.th.series[2] });
    });
  }
  return out;
}

const TILES: Record<'punkt' | 'aussen', [ImageKey, ImageKey]> = {
  punkt: ['hammer', 'schleifer'],
  aussen: ['leuchtturm', 'geodreieck'],
};

export function drawTangentView(v: View, r: Rect, s: TangentState, pl: Plane): void {
  const { c, p } = s;
  const punkt = s.mode === 'punkt';
  titleRow(v, punkt ? v.say('Tangente im Berührpunkt', 'Tangent at a point of the circle') : v.say('Tangenten von außen', 'Tangents from outside'), r.w, `$${square(v, 'x', c.a)} + ${square(v, 'y', c.b)} = ${nf(v, c.r * c.r, 4)}$`);
  const bottom = footer(v, r, tangentMessage(v, s));
  const a = areas(v, r, bottom, 0.45);
  drawTiles(v, a.tiles, TILES[s.mode]);
  const [c1, c2, c3, c4, c5] = [0, 1, 2, 3, 4].map((i) => v.th.series[i]!) as [string, string, string, string, string];
  const t = touchPoint(s);
  const q = outside(s);
  const extra: Circle[] = !punkt && q.pos !== 'in' ? [c, q.thales] : [c];
  drawPlane(v, pl, a.plot, boundsOf(extra, punkt ? [t] : [p]), () => {
    const plot = pl.plot;
    ring(pl, c, c1, { fill: 0.08 });
    const tangent = (b: Pt, color: string) => {
      const l = tangentLine(c, b);
      const sf = slopeForm(l);
      if (!sf || Math.abs(sf.m) > 1e6) plot.vline(l.w / l.u, { color, width: 2.4 });
      else plot.line([0, sf.n], [1, sf.m + sf.n], { color, width: 2.4 });
    };
    const rightAngle = (b: Pt) => {
      // kleines Quadrat zwischen Radius und Tangente
      const ux = (c.a - b[0]) / c.r;
      const uy = (c.b - b[1]) / c.r;
      const k = Math.min(0.55, c.r * 0.3);
      const side = !punkt && (p[0] - b[0]) * -uy + (p[1] - b[1]) * ux < 0 ? -1 : 1;
      const tx = -uy * side;
      const ty = ux * side;
      plot.polyline([[b[0] + ux * k, b[1] + uy * k], [b[0] + (ux + tx) * k, b[1] + (uy + ty) * k], [b[0] + tx * k, b[1] + ty * k]], { color: v.th.muted, width: 1.2 });
    };
    if (punkt) {
      plot.segment([c.a, c.b], t, { color: c2, width: 2 });
      if (!v.veiled) tangent(t, c3);
      rightAngle(t);
      name(pl, (c.a + t[0]) / 2, (c.b + t[1]) / 2, 'r', c2, [t[0] >= c.a ? -6 : 6, -6]);
      dot(pl, t, 'T', c4, [t[0] >= c.a ? 9 : -9, t[1] >= c.b ? -10 : 18], 5.5);
      dot(pl, [c.a, c.b], 'M', c1, [-8, 16]);
      return;
    }
    if (q.pos !== 'in' && !v.veiled) ring(pl, q.thales, v.th.muted, { dash: [4, 4], width: 1.4 });
    plot.segment([c.a, c.b], p, { color: v.th.muted, width: 1.4, dash: [6, 4] });
    if (q.polar && !v.veiled) {
      const { u, v: w, w: k } = q.polar;
      if (Math.abs(w) < 1e-9) plot.vline(k / u, { color: c5, width: 1.8, dash: [8, 4] });
      else plot.line([0, k / w], [1, (k - u) / w], { color: c5, width: 1.8, dash: [8, 4] });
    }
    if (!v.veiled)
      q.points.forEach((b, i) => {
        tangent(b, c3);
        plot.segment([c.a, c.b], b, { color: c1, width: 1.4, dash: [3, 3] });
        rightAngle(b);
        dot(pl, b, q.points.length > 1 ? `B${i ? '₂' : '₁'}` : '', c4, [b[0] >= c.a ? 9 : -9, b[1] >= c.b ? -10 : 18], 5);
      });
    dot(pl, [c.a, c.b], 'M', c1, [-8, -8]);
    dot(pl, p, 'P', c2, [p[0] >= c.a ? 9 : -9, p[1] >= c.b ? -10 : 18], 5.5);
  });
  rows(v, a.card, punkt ? atPointLines(v, s) : fromOutsideLines(v, s, q));
}
