/** Ansicht „Ganze Zahlen“: Ecke, Runden und das beste Paar ganzer Zahlen. */
import { type Rect } from '../../../sim-core';
import { at, footer, money, zText, n2, point, table, titleRow, type Base, type Message, type View } from './common';
import { constraintLines, dot, fillRegion, graph } from './graph';
import { areas, axisLabels, Column, legend } from './layout';
import { isFeasible, latticePoints, rounded, solve, solveInteger, value, type Pt } from './model';
import { objectiveLine } from './scene-line';
import type { Story } from './stories';

export interface IntState {
  story: Story;
  p: number;
  q: number;
  /** 0: Ecke, 1: runden, 2: bestes ganzzahliges Paar */
  step: number;
}

export function intData(s: IntState) {
  const sol = solve(s.story.cons, s.p, s.q, s.story.goal);
  const whole = solveInteger(s.story.cons, s.p, s.q, s.story.goal);
  const vertex = sol.status === 'point' || sol.status === 'edge' || sol.status === 'ray' ? sol.best[0]! : null;
  const around = vertex ? rounded(vertex) : [];
  const isInt = vertex !== null && around.length === 1;
  return { sol, whole, vertex, around, isInt };
}

export function intMessage(b: Base, s: IntState): Message {
  const d = intData(s);
  const u = s.story.unit;
  if (d.sol.status === 'empty' || d.whole.status === 'empty') return { tone: 'no', text: b.say('Kein Paar ganzer Zahlen erfüllt alle Bedingungen.', 'No pair of whole numbers satisfies all constraints.') };
  if (d.sol.status === 'none') return { tone: 'no', text: b.say('z ist unbegrenzt: Es gibt auch mit ganzen Zahlen kein Optimum.', 'z is unbounded: there is no optimum with whole numbers either.') };
  if (b.veiled) return { tone: 'info', text: b.say('Suche das beste Paar ganzer Zahlen selbst.', 'Find the best pair of whole numbers yourself.') };
  if (s.step <= 0) {
    const p = at(b, d.vertex!);
    return d.isInt
      ? { tone: 'ok', text: b.say(`Die beste Ecke ${p} besteht schon aus ganzen Zahlen. Sie ist auch die ganzzahlige Lösung.`, `The best vertex ${p} already consists of whole numbers. It is also the whole-number solution.`) }
      : { tone: 'info', text: b.say(`Die beste Ecke ist ${p} mit ${zText(b, d.sol.value!, u)}. Halbe Stücke gibt es aber nicht!`, `The best vertex is ${p} with ${zText(b, d.sol.value!, u)}. But there are no half items!`) };
  }
  if (s.step === 1) return { tone: 'info', text: d.isInt ? b.say('Hier gibt es nichts zu runden.', 'There is nothing to round here.') : b.say('Runden: Manche Nachbarn sind verboten (✗), die erlaubten sind nicht unbedingt die besten.', 'Rounding: some neighbours are forbidden (✗), the allowed ones are not necessarily the best.') };
  const best = d.whole.best[0]!;
  const near = d.around.some((p) => Math.hypot(p[0] - best[0], p[1] - best[1]) < 1e-9);
  return {
    tone: 'ok',
    text: b.say(
      `Bestes ganzzahliges Paar: ${point(b, best)} mit z = ${money(b, d.whole.value!, u)}.${!near && !d.isInt ? ' Es liegt nicht einmal neben der gerundeten Ecke!' : ''}`,
      `Best pair of whole numbers: ${point(b, best)} with z = ${money(b, d.whole.value!, u)}.${!near && !d.isInt ? ' It is not even next to the rounded vertex!' : ''}`,
    ),
  };
}

export function intResult(b: Base, s: IntState): string {
  const d = intData(s);
  if (d.whole.status !== 'ok') return b.say('kein ganzzahliges Optimum', 'no whole-number optimum');
  return `${d.whole.best.map((p) => point(b, p)).join(', ')}: z = ${money(b, d.whole.value!, s.story.unit)}`;
}

export function drawInt(v: View, r: Rect, s: IntState): void {
  const story = s.story;
  const d = intData(s);
  titleRow(v, v.say('Nur ganze Zahlen', 'Whole numbers only'), r.w);
  const bottom = footer(v, r, intMessage(v, s));
  const A = areas(v, r, bottom, story.tiles.length ? 0.54 : 0.66, !story.tiles.length);
  const a = graph(v, A.plot, { xmax: story.xmax, ymax: story.ymax, ...axisLabels(v, story) });
  fillRegion(v, a, story.cons, undefined, 0.14);
  constraintLines(v, a, story.cons, story.cons.length, -1, () => {
    if (!v.veiled && s.step >= 2 && d.whole.status === 'ok') objectiveLine(v, a, s.p, s.q, d.whole.value!);
  });
  const radius = a.inner.w / story.xmax < 18 ? 2 : 3;
  for (const p of latticePoints(story.cons, Math.ceil(Math.max(story.xmax, story.ymax))))
    if (p[0] <= story.xmax && p[1] <= story.ymax) dot(v, a, p, v.th.muted, { radius });
  const show = v.veiled ? 0 : s.step;
  if (!v.veiled && d.vertex) dot(v, a, d.vertex, v.th.series[1]!, { radius: 6.5, square: true });
  if (show >= 1 && !d.isInt)
    for (const p of d.around) {
      const ok = isFeasible(story.cons, p);
      dot(v, a, p, ok ? v.th.series[0]! : v.th.series[1]!, ok ? { radius: 5.5 } : { radius: 5.5, cross: true });
    }
  if (show >= 2 && d.whole.status === 'ok') {
    for (const p of d.whole.best) dot(v, a, p, v.th.series[2]!, { radius: 7.5 });
  }
  const col = new Column(v, A.side);
  if (!v.compact) legend(col, story.cons, { names: story.names });
  const rows: string[][] = [];
  const hi: number[] = [];
  const zOf = (p: Pt) => n2(v, value(s.p, s.q, p));
  if (d.vertex && !v.veiled) {
    rows.push([v.say('beste Ecke', 'best vertex'), at(v, d.vertex), zOf(d.vertex)]);
    if (show >= 1 && !d.isInt)
      for (const p of d.around) rows.push([v.say('gerundet', 'rounded'), point(v, p), isFeasible(story.cons, p) ? zOf(p) : v.say('✗ verboten', '✗ forbidden')]);
    if (show >= 2 && d.whole.status === 'ok') {
      hi.push(rows.length);
      rows.push([v.say('ganzzahlig', 'whole'), point(v, d.whole.best[0]!), n2(v, d.whole.value!)]);
    }
    const unit = story.unit ? ` (${story.unit})` : '';
    const used = table(v, { x: col.r.x, y: col.y, w: col.r.w, h: Math.min(col.left, 30 + 20 * rows.length) }, ['', '(x | y)', `z${unit}`], rows, hi);
    col.y += used + 6;
  }
  col.note(
    v.veiled
      ? v.say('Punkte: alle erlaubten Paare ganzer Zahlen.', 'Dots: all allowed pairs of whole numbers.')
      : story.whole
        ? v.say('Punkte: erlaubte ganze Paare. Quadrat: beste Ecke.', 'Dots: allowed whole pairs. Square: best vertex.')
        : story.id === 'eigen'
          ? v.say('Hier sind nur Paare ganzer Zahlen gesucht.', 'Only pairs of whole numbers are wanted here.')
          : v.say('Hier dürfte man auch Bruchteile mischen. Wir suchen trotzdem nur ganze Kilogramm.', 'Fractions could be mixed here. We still look for whole kilograms only.'),
  );
  col.photos(story.more);
}
