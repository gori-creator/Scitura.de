/** Ansicht „Zielgerade“: parallel verschieben, bis sie das Gebiet gerade noch berührt. */
import { drawArrowHead, withAlpha, type Rect } from '../../../sim-core';
import { footer, linear, at, money, panel, text, zText, titleRow, type Base, type Message, type View } from './common';
import { constraintLines, dot, fillRegion, graph, segment, stroke, type Graph } from './graph';
import { areas, axisLabels, Column, goalText, legend } from './layout';
import { solve, value, vertices, type Solution } from './model';
import type { Story } from './stories';

export interface LineState {
  story: Story;
  p: number;
  q: number;
  /** Stellung 0 … 1 */
  zl: number;
}

/** Stellung, bei der die Gerade genau im Optimum liegt. */
export const optimalPosition = (goal: 'max' | 'min'): number => (goal === 'max' ? 0.8 : 0.5);

export function lineData(s: LineState) {
  const sol = solve(s.story.cons, s.p, s.q, s.story.goal);
  const max = s.story.goal === 'max';
  const corners = vertices(s.story.cons).map((x) => value(s.p, s.q, x.pt));
  const fallback = Math.max(1, value(s.p, s.q, [s.story.xmax, s.story.ymax]));
  const opt = sol.value;
  const span = opt !== null && opt > 1e-9 && sol.status !== 'all' ? opt / optimalPosition(s.story.goal) : fallback;
  const z = s.zl * span;
  const lo = corners.length ? Math.min(...corners) : 0;
  const hi = sol.unbounded && (max || sol.status === 'none') ? Infinity : corners.length ? Math.max(...corners) : 0;
  const touches = corners.length > 0 && z >= lo - 1e-6 && z <= hi + 1e-6;
  const atOpt = opt !== null && Math.abs(z - opt) <= 1e-6 * Math.max(1, Math.abs(opt)) && sol.status !== 'all';
  return { sol, z, span, touches, atOpt, lo, hi };
}

export function lineMessage(b: Base, s: LineState): Message {
  const d = lineData(s);
  const z = money(b, d.z, s.story.unit);
  const zt = zText(b, d.z, s.story.unit);
  if (d.sol.status === 'empty') return { tone: 'no', text: b.say('Kein Punkt ist erlaubt. Es gibt nichts zu optimieren.', 'No point is allowed. There is nothing to optimise.') };
  if (d.sol.status === 'all') return { tone: 'info', text: b.say('p und q sind 0: z ist überall 0.', 'p and q are 0: z is 0 everywhere.') };
  if (b.veiled) return { tone: 'info', text: b.say(`Zielgerade bei ${zt}. Verschiebe sie und überlege, wo das Optimum liegt.`, `Objective line at ${zt}. Move it and think about where the optimum is.`) };
  if (d.atOpt) {
    const where = d.sol.status === 'edge' ? b.say('entlang einer ganzen Kante', 'along a whole edge') : d.sol.status === 'ray' ? b.say('entlang eines ganzen Strahls', 'along a whole ray') : b.say(`in ${at(b, d.sol.best[0]!)}`, `at ${at(b, d.sol.best[0]!)}`);
    return { tone: 'ok', text: b.say(`Optimum! ${zt}: Die Gerade berührt das Gebiet gerade noch ${where}.`, `Optimum! ${zt}: the line only just touches the region ${where}.`) };
  }
  if (!d.touches) return { tone: 'no', text: b.say(`${zt}: Die Gerade trifft das Gebiet nicht. Dieser Wert ist nicht erreichbar.`, `${zt}: the line misses the region. This value cannot be reached.`) };
  if (d.sol.status === 'none') return { tone: 'info', text: b.say(`${zt}: Noch größere Werte sind möglich, ohne Ende. Es gibt kein Maximum.`, `${zt}: even larger values are possible, without end. There is no maximum.`) };
  return {
    tone: 'info',
    text: s.story.goal === 'max'
      ? b.say(`${zt} ist erreichbar. Schiebe weiter nach außen, solange die Gerade das Gebiet noch trifft.`, `${zt} can be reached. Keep pushing outwards while the line still meets the region.`)
      : b.say(`${zt} ist erreichbar. Schiebe zum Ursprung hin, solange die Gerade das Gebiet noch trifft.`, `${zt} can be reached. Keep pushing towards the origin while the line still meets the region.`),
  };
}

export function lineResult(b: Base, s: LineState): string {
  return optimumText(b, solve(s.story.cons, s.p, s.q, s.story.goal), s.story.goal, s.story.unit);
}

export function optimumText(b: Base, sol: Solution, goal: 'max' | 'min', unit: string): string {
  const what = goal === 'max' ? 'Maximum' : 'Minimum';
  if (sol.status === 'empty') return b.say('Gebiet leer, kein Optimum', 'Region empty, no optimum');
  if (sol.status === 'none') return b.say(`kein ${what}: z ist unbegrenzt`, `no ${what.toLowerCase()}: z is unbounded`);
  if (sol.status === 'all') return 'z = 0';
  const z = zText(b, sol.value!, unit);
  if (sol.status === 'edge') return b.say(`${what} ${z} auf der Strecke ${at(b, sol.best[0]!)} – ${at(b, sol.best[1]!)}`, `${what} ${z} on the segment ${at(b, sol.best[0]!)} – ${at(b, sol.best[1]!)}`);
  if (sol.status === 'ray') return b.say(`${what} ${z} auf einem Strahl ab ${at(b, sol.best[0]!)}`, `${what} ${z} on a ray from ${at(b, sol.best[0]!)}`);
  return b.say(`${what} ${z} bei ${at(b, sol.best[0]!)}`, `${what} ${z} at ${at(b, sol.best[0]!)}`);
}

/** Zielgerade p·x + q·y = z mit Pfeil in Richtung wachsender Werte. */
export function objectiveLine(v: View, a: Graph, p: number, q: number, z: number, opts: { arrow?: boolean; faint?: boolean } = {}): void {
  if (Math.abs(p) < 1e-9 && Math.abs(q) < 1e-9) return;
  const col = v.th.series[1]!;
  stroke(v, a, { a: p, b: q, c: z }, opts.faint ? withAlpha(col, 0.55) : col, opts.faint ? 1.5 : 3, [9, 6]);
  if (!opts.arrow) return;
  const s = segment(a, { a: p, b: q, c: z });
  const m: [number, number] = s ? [(a.X(s[0][0]) + a.X(s[1][0])) / 2, (a.Y(s[0][1]) + a.Y(s[1][1])) / 2] : [a.X(a.xmax * 0.3), a.Y(a.ymax * 0.3)];
  // Senkrechte zur Geraden im Bild, in Richtung wachsender z
  const nx = p / (a.inner.w / a.xmax);
  const ny = -q / (a.inner.h / a.ymax);
  const len = Math.hypot(nx, ny) || 1;
  const ex = m[0] + (nx / len) * 34;
  const ey = m[1] + (ny / len) * 34;
  if (ex < a.inner.x || ex > a.inner.x + a.inner.w || ey < a.inner.y || ey > a.inner.y + a.inner.h) return;
  const g = v.g;
  g.save();
  g.strokeStyle = col;
  g.fillStyle = col;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(m[0], m[1]);
  g.lineTo(ex, ey);
  g.stroke();
  drawArrowHead(g, ex, ey, Math.atan2(ey - m[1], ex - m[0]), 10);
  g.restore();
  a.used.push({ x: ex, y: ey, r: 10 });
}

export function markOptimum(v: View, a: Graph, sol: Solution): void {
  if (sol.status === 'edge') {
    const g = v.g;
    g.save();
    g.strokeStyle = v.th.series[2]!;
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(a.X(sol.best[0]![0]), a.Y(sol.best[0]![1]));
    g.lineTo(a.X(sol.best[1]![0]), a.Y(sol.best[1]![1]));
    g.stroke();
    g.restore();
  }
  if (sol.status === 'point' || sol.status === 'edge' || sol.status === 'ray') for (const p of sol.best) dot(v, a, p, v.th.series[2]!, { radius: 7 });
}

export function drawLine(v: View, r: Rect, s: LineState): void {
  const story = s.story;
  const d = lineData(s);
  titleRow(v, v.say('Die Zielgerade verschieben', 'Moving the objective line'), r.w);
  const bottom = footer(v, r, lineMessage(v, s));
  const A = areas(v, r, bottom, story.tiles.length ? 0.56 : 0.66, !story.tiles.length);
  const a = graph(v, A.plot, { xmax: story.xmax, ymax: story.ymax, ...axisLabels(v, story) });
  fillRegion(v, a, story.cons);
  constraintLines(v, a, story.cons, story.cons.length, -1, () => objectiveLine(v, a, s.p, s.q, d.z, { arrow: true }));
  if (d.atOpt && !v.veiled) markOptimum(v, a, d.sol);
  const col = new Column(v, A.side);
  const card = col.rect(v.compact ? 56 : 64);
  panel(v, card, 0.06);
  text(v, `z = ${linear(v, s.p, s.q)}`, card.x + 10, card.y + (v.compact ? 19 : 22), { size: v.compact ? 13.5 : 15, weight: 700 });
  text(v, `${v.say('gestrichelt', 'dashed')}: ${zText(v, d.z, story.unit)}`, card.x + 10, card.y + (v.compact ? 42 : 48), { size: v.compact ? 13.5 : 15, weight: 700, color: v.th.series[1]! });
  if (!v.compact) {
    legend(col, story.cons, { names: story.names });
    col.note(`${goalText(v, s.p, s.q, story.goal)} ${v.say('Der Pfeil zeigt, wohin z wächst.', 'The arrow shows where z grows.')}`);
  }
  col.photos(d.atOpt ? story.more : story.tiles);
}

