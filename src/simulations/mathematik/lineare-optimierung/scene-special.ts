/** Ansicht „Sonderfälle“: leer, unbegrenzt, ganze Kante, überflüssige Bedingung. */
import { type Rect } from '../../../sim-core';
import { footer, titleRow, type Base, type Message, type View } from './common';
import { constraintLines, fillRegion, graph, stroke } from './graph';
import { areas, Column, goalText, legend } from './layout';
import { solve } from './model';
import { markOptimum, objectiveLine, optimumText } from './scene-line';
import { CASES, type CaseId } from './stories';

export interface SpecialState {
  id: CaseId;
}

export function specialMessage(b: Base, s: SpecialState): Message {
  const c = CASES[s.id];
  if (b.veiled) return { tone: 'info', text: b.say('Welcher Sonderfall liegt hier vor?', 'Which special case is this?') };
  const tone = s.id === 'leer' || s.id === 'offen' ? 'no' : 'ok';
  return { tone, text: `${c.title[b.lang]}: ${s.id === 'ueber' ? b.say('Das Vieleck hat dieselben Ecken wie ohne sie.', 'The polygon has the same vertices without it.') : optimumText(b, solve(c.cons, c.p, c.q, c.goal), c.goal, '')}` };
}

export const specialResult = (b: Base, s: SpecialState): string => {
  const c = CASES[s.id];
  return optimumText(b, solve(c.cons, c.p, c.q, c.goal), c.goal, '');
};

export function drawSpecial(v: View, r: Rect, s: SpecialState): void {
  const c = CASES[s.id];
  titleRow(v, v.veiled ? v.say('Sonderfall', 'Special case') : c.title[v.lang], r.w);
  const bottom = footer(v, r, specialMessage(v, s));
  const A = areas(v, r, bottom, 0.53);
  const a = graph(v, A.plot, { xmax: c.xmax, ymax: c.ymax, xLabel: 'x', yLabel: 'y' });
  fillRegion(v, a, c.cons);
  const sol = solve(c.cons, c.p, c.q, c.goal);
  constraintLines(v, a, c.cons);
  if (s.id === 'leer') {
    // beide Seiten einzeln zeigen: sie überlappen nicht
    fillRegion(v, a, [c.cons[0]!], v.th.series[0]!, 0.16);
    fillRegion(v, a, [c.cons[1]!], v.th.series[3]!, 0.16);
  } else if (s.id === 'offen') {
    [6, 11, 16].forEach((z, i) => objectiveLine(v, a, c.p, c.q, z, { faint: i < 2, arrow: i === 2 }));
  } else if (!v.veiled && sol.value !== null) {
    objectiveLine(v, a, c.p, c.q, sol.value);
    markOptimum(v, a, sol);
  }
  if (s.id === 'ueber') stroke(v, a, c.cons[3]!, v.th.series[5]!, 3, [3, 4]);
  const col = new Column(v, A.side);
  legend(col, c.cons);
  col.note(v.veiled ? v.say('Sieh dir das Gebiet an und entscheide.', 'Look at the region and decide.') : c.text[v.lang]);
  if (col.left > 40 && s.id !== 'leer' && s.id !== 'ueber') col.note(goalText(v, c.p, c.q, c.goal));
  col.photos(c.tiles);
}

