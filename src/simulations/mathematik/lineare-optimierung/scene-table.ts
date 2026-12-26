/** Ansicht „Ecken vergleichen“: alle Ecken in die Zielfunktion einsetzen. */
import { type Rect } from '../../../sim-core';
import { footer, at, LETTERS, n2, table, zText, titleRow, type Base, type Message, type View } from './common';
import { constraintLines, corner, dot, fillRegion, graph } from './graph';
import { areas, axisLabels, Column } from './layout';
import { solve, value, vertices, type Pt } from './model';
import { objectiveLine, optimumText } from './scene-line';
import { centerOf } from './scene-poly';
import type { Story } from './stories';

export interface CompareState {
  story: Story;
  p: number;
  q: number;
  /** 1 … n: Zeile wird gerade geprüft, größer: alle geprüft */
  row: number;
}

/** Bereich für p (bei festem q), in dem die Ecke `best` optimal bleibt. */
export function rangeOfP(s: CompareState, best: Pt): [number, number] | null {
  const sgn = s.story.goal === 'max' ? 1 : -1;
  let lo = 0;
  let hi = Infinity;
  for (const vx of vertices(s.story.cons)) {
    const dx = sgn * (best[0] - vx.pt[0]);
    const dy = sgn * s.q * (best[1] - vx.pt[1]);
    // p·dx + dy ≥ 0
    if (Math.abs(dx) < 1e-9) {
      if (dy < -1e-9) return null;
    } else if (dx > 0) lo = Math.max(lo, -dy / dx);
    else hi = Math.min(hi, -dy / dx);
  }
  return lo <= hi + 1e-9 ? [lo, hi] : null;
}

export function compareMessage(b: Base, s: CompareState): Message {
  const vs = vertices(s.story.cons);
  const sol = solve(s.story.cons, s.p, s.q, s.story.goal);
  if (!vs.length) return { tone: 'no', text: b.say('Keine Ecken: Das Gebiet ist leer.', 'No vertices: the region is empty.') };
  if (b.veiled) return { tone: 'info', text: b.say('Setze jede Ecke in z ein und vergleiche.', 'Put each vertex into z and compare.') };
  if (s.row >= 1 && s.row <= vs.length) {
    const vx = vs[s.row - 1]!;
    return { tone: 'info', text: b.say(`Ecke ${LETTERS[s.row - 1]} ${at(b, vx.pt)}: ${zText(b, value(s.p, s.q, vx.pt), s.story.unit)}.`, `Vertex ${LETTERS[s.row - 1]} ${at(b, vx.pt)}: ${zText(b, value(s.p, s.q, vx.pt), s.story.unit)}.`) };
  }
  if (sol.status === 'none') return { tone: 'no', text: b.say('Achtung: Das Gebiet ist offen und z unbegrenzt. Die Ecken allein genügen hier nicht.', 'Careful: the region is open and z unbounded. Checking vertices is not enough here.') };
  if (sol.status === 'point') {
    const range = rangeOfP(s, sol.best[0]!);
    const tail = !range
      ? ''
      : range[1] === Infinity
        ? b.say(` Sie bleibt es für p ≥ ${n2(b, range[0])}.`, ` It stays so for p ≥ ${n2(b, range[0])}.`)
        : b.say(` Sie bleibt es, solange p zwischen ${n2(b, range[0])} und ${n2(b, range[1])} liegt.`, ` It stays so as long as p lies between ${n2(b, range[0])} and ${n2(b, range[1])}.`);
    const i = vs.findIndex((x) => Math.hypot(x.pt[0] - sol.best[0]![0], x.pt[1] - sol.best[0]![1]) < 1e-6);
    return { tone: 'ok', text: b.say(`Beste Ecke: ${LETTERS[i]} mit ${zText(b, sol.value!, s.story.unit)}.`, `Best vertex: ${LETTERS[i]} with ${zText(b, sol.value!, s.story.unit)}.`) + tail };
  }
  return { tone: 'ok', text: optimumText(b, sol, s.story.goal, s.story.unit) };
}

export const compareResult = (b: Base, s: CompareState): string => optimumText(b, solve(s.story.cons, s.p, s.q, s.story.goal), s.story.goal, s.story.unit);

export function drawCompare(v: View, r: Rect, s: CompareState): void {
  const story = s.story;
  const vs = vertices(story.cons);
  const sol = solve(story.cons, s.p, s.q, story.goal);
  titleRow(v, v.say('Ecken vergleichen', 'Comparing the vertices'), r.w);
  const bottom = footer(v, r, compareMessage(v, s));
  const A = areas(v, r, bottom, 0.52);
  const a = graph(v, A.plot, { xmax: story.xmax, ymax: story.ymax, ...axisLabels(v, story) });
  fillRegion(v, a, story.cons);
  for (const vx of vs) a.used.push({ x: a.X(vx.pt[0]), y: a.Y(vx.pt[1]), r: 9 });
  const sel = s.row >= 1 && s.row <= vs.length ? s.row - 1 : -1;
  const best = vs.map((x, i) => (sol.best.some((p) => Math.hypot(p[0] - x.pt[0], p[1] - x.pt[1]) < 1e-6) ? i : -1)).filter((i) => i >= 0);
  const done = s.row > vs.length;
  const shown = vs.map((_, i) => done || s.row < 1 || i <= sel);
  constraintLines(v, a, story.cons, story.cons.length, -1, () => {
    if (!v.veiled && sel >= 0) objectiveLine(v, a, s.p, s.q, value(s.p, s.q, vs[sel]!.pt));
    else if (!v.veiled && done && sol.value !== null) objectiveLine(v, a, s.p, s.q, sol.value);
  });
  const mid = vs.length ? centerOf(vs.map((x) => x.pt)) : ([0, 0] as Pt);
  vs.forEach((vx, i) => {
    const isBest = !v.veiled && (done || s.row < 1) && best.includes(i);
    dot(v, a, vx.pt, isBest ? v.th.series[2]! : i === sel ? v.th.series[1]! : v.th.text, { radius: isBest || i === sel ? 7 : 4.5 });
    corner(v, a, vx.pt, LETTERS[i]!, mid, story.cons);
  });
  const col = new Column(v, A.side);
  const unit = story.unit ? ` (${story.unit})` : '';
  const rows = vs.map((vx, i) => [LETTERS[i]!, v.veiled ? '?' : at(v, vx.pt), v.veiled || !shown[i] ? '?' : n2(v, value(s.p, s.q, vx.pt))]);
  const h = Math.min(col.left - 4, 22 + 20 * Math.max(1, rows.length) + 8);
  if (rows.length) {
    const used = table(v, { x: col.r.x, y: col.y, w: col.r.w, h }, [v.say('Ecke', 'vertex'), '(x | y)', `z${unit}`], rows, v.veiled ? [] : sel >= 0 ? [sel] : best);
    col.y += used + 6;
  }
  if (!v.compact || col.left > 120) col.note(`z = ${n2(v, s.p)} · x + ${n2(v, s.q)} · y`, { weight: 700 });
  col.photos(done ? story.more : story.tiles);
}
