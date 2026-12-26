/** Ansicht „Halbebenen“: eine Bedingung nach der anderen, mit Probepunkt. */
import { type Rect } from '../../../sim-core';
import { colorOf, footer, inequality, n2, point, titleRow, type Base, type Message, type View } from './common';
import { constraintLines, dot, fillRegion, graph, type Graph } from './graph';
import { areas, axisLabels, Column, legend } from './layout';
import { AXIS_CONSTRAINTS, asLe, isFeasible, satisfies, value, type Constraint, type Pt } from './model';
import type { Story } from './stories';

export interface HalfState {
  story: Story;
  /** Zahl der berücksichtigten Bedingungen */
  count: number;
  probe: Pt;
}

const clamp = (s: HalfState) => Math.max(0, Math.min(s.story.cons.length, s.count));

export function halfMessage(b: Base, s: HalfState): Message {
  const c = clamp(s);
  const p = point(b, s.probe);
  if (c === 0) return { tone: 'info', text: b.say('x und y sind nie negativ: Wir starten im ersten Feld oben rechts vom Ursprung.', 'x and y are never negative: we start in the first quadrant.') };
  const k = s.story.cons[c - 1]!;
  const ok = satisfies(k, s.probe);
  const lhs = n2(b, k.a * s.probe[0] + k.b * s.probe[1]);
  const word = inequality(b, k);
  return {
    tone: ok ? 'ok' : 'no',
    text: b.say(
      `Probepunkt ${p}: linke Seite von ${word} ist ${lhs}. ${ok ? 'Erfüllt: Diese Seite der Geraden gehört dazu.' : 'Nicht erfüllt: Diese Seite fällt weg.'}`,
      `Test point ${p}: the left side of ${word} is ${lhs}. ${ok ? 'Satisfied: this side of the line belongs.' : 'Not satisfied: this side is cut off.'}`,
    ),
  };
}

export function halfResult(b: Base, s: HalfState): string {
  const ok = isFeasible(s.story.cons, s.probe);
  return `${point(b, s.probe)} ${ok ? b.say('erfüllt alle Bedingungen', 'satisfies all constraints') : b.say('erfüllt nicht alle Bedingungen', 'does not satisfy all constraints')}, z = ${n2(b, value(s.story.p, s.story.q, s.probe))}`;
}

/** Die verbotene Seite der aktuellen Bedingung schraffieren. */
function forbidden(v: View, a: Graph, k: Constraint): void {
  const l = asLe(k);
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(a.inner.x, a.inner.y, a.inner.w, a.inner.h);
  g.clip();
  g.strokeStyle = colorOf(v, 3);
  g.globalAlpha = 0.45;
  g.lineWidth = 1.2;
  // kurze Striche auf der verbotenen Seite, entlang der Geraden
  const len = Math.hypot(l.a, l.b) || 1;
  const step = 12;
  for (let px = a.inner.x + 4; px < a.inner.x + a.inner.w; px += step) {
    for (let py = a.inner.y + 4; py < a.inner.y + a.inner.h; py += step) {
      const [x, y] = a.back(px, py);
      const d = (l.a * x + l.b * y - l.c) / len;
      const pix = ((x + (l.a / len) * -d - x) / a.xmax) * a.inner.w;
      const piy = ((y + (l.b / len) * -d - y) / a.ymax) * a.inner.h;
      if (d > 0 && Math.hypot(pix, piy) < 24) {
        g.beginPath();
        g.moveTo(px - 3, py + 3);
        g.lineTo(px + 3, py - 3);
        g.stroke();
      }
    }
  }
  g.restore();
}

export function drawHalf(v: View, r: Rect, s: HalfState): { graph: Graph } {
  const c = clamp(s);
  const story = s.story;
  titleRow(v, v.say(`Halbebenen: ${c} von ${story.cons.length} Bedingungen`, `Half-planes: ${c} of ${story.cons.length} constraints`), r.w);
  const bottom = footer(v, r, halfMessage(v, s));
  const A = areas(v, r, bottom, story.tiles.length ? 0.56 : 0.66, !story.tiles.length);
  const a = graph(v, A.plot, { xmax: story.xmax, ymax: story.ymax, ...axisLabels(v, story) });
  const cons = story.cons.slice(0, c);
  fillRegion(v, a, c ? cons : AXIS_CONSTRAINTS);
  if (c > 0) forbidden(v, a, cons[c - 1]!);
  a.used.push({ x: a.X(s.probe[0]), y: a.Y(s.probe[1]), r: 10 });
  constraintLines(v, a, story.cons, c, c - 1);
  const ok = isFeasible(cons, s.probe);
  dot(v, a, s.probe, ok ? v.th.series[2]! : v.th.series[1]!, { radius: 6, square: !ok });
  const col = new Column(v, A.side);
  legend(col, story.cons, { show: c, active: c - 1, names: story.names, marks: story.cons.map((k) => satisfies(k, s.probe)) });
  col.note(v.say(`Probepunkt ${point(v, s.probe)} ${ok ? 'liegt im Gebiet' : 'liegt außerhalb'} (tippe ins Bild).`, `Test point ${point(v, s.probe)} is ${ok ? 'inside' : 'outside'} (tap the graph).`));
  col.photos(story.tiles);
  return { graph: a };
}
