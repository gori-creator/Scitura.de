/** Ansicht „Vieleck“: Ecken antippen und als Schnittpunkte berechnen. */
import { type Rect } from '../../../sim-core';
import { at, equation, exactPoint, footer, LETTERS, linear, n2, paragraph, paraHeight, panel, point, rel, titleRow, type Base, type Message, type View } from './common';
import { constraintLines, corner, dot, fillRegion, graph } from './graph';
import { areas, axisLabels, Column, legend } from './layout';
import { lineOf, recession, vertices, type Constraint, type Pt, type Vertex } from './model';
import type { Story } from './stories';

export interface PolyState {
  story: Story;
  /** gewählte Ecke ab 1, 0: keine */
  corner: number;
}

export const centerOf = (pts: readonly Pt[]): Pt => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

/** Rechenweg zum Schnittpunkt zweier Randgeraden. */
export function intersectionSteps(b: Base, cons: readonly Constraint[], vx: Vertex): string[] {
  const [i, j] = vx.lines;
  const name = (k: number) => (k === -1 ? 'x = 0' : k === -2 ? 'y = 0' : `${equation(b, lineOf(cons, k))}`);
  const tag = (k: number) => (k < 0 ? '' : ` (${k + 1})`);
  const out = [`${name(i)}${tag(i)}`, `${name(j)}${tag(j)}`];
  const k = lineOf(cons, i);
  const m = lineOf(cons, j);
  const [x, y] = vx.pt;
  if (i < 0 && j < 0) out.push(b.say('Ursprung: (0 | 0)', 'Origin: (0 | 0)'));
  else if (Math.abs(k.b) < 1e-9 || Math.abs(m.b) < 1e-9) {
    out.push(b.say(`x ${rel(b, x)} einsetzen: y ${rel(b, y)}`, `substitute x ${rel(b, x)}: y ${rel(b, y)}`));
  } else if (Math.abs(k.a) < 1e-9 || Math.abs(m.a) < 1e-9) {
    out.push(b.say(`y ${rel(b, y)} einsetzen: x ${rel(b, x)}`, `substitute y ${rel(b, y)}: x ${rel(b, x)}`));
  } else {
    const det = k.a * m.b - m.a * k.b;
    const rhs = k.c * m.b - m.c * k.b;
    const f = (v: number) => (v < 0 ? `(${n2(b, v)})` : n2(b, v));
    out.push(b.say(`y entfernen: erste · ${f(m.b)} − zweite · ${f(k.b)}`, `remove y: first · ${f(m.b)} − second · ${f(k.b)}`));
    out.push(`${linear(b, det, 0)} = ${n2(b, rhs)}, ${b.say('also', 'so')} x ${rel(b, x)}`);
    out.push(b.say(`einsetzen: y ${rel(b, y)}`, `substitute: y ${rel(b, y)}`));
  }
  return out;
}

export function polyMessage(b: Base, s: PolyState): Message {
  const vs = vertices(s.story.cons);
  if (!vs.length) return { tone: 'no', text: b.say('Kein Punkt erfüllt alle Bedingungen: Es gibt kein Vieleck.', 'No point satisfies all constraints: there is no polygon.') };
  const vx = vs[s.corner - 1];
  if (!vx || b.veiled) return { tone: 'info', text: b.say('Jede Ecke ist der Schnittpunkt von zwei Randgeraden. Tippe eine Ecke an.', 'Each vertex is where two boundary lines cross. Tap a vertex.') };
  return { tone: 'info', text: b.say(`Ecke ${LETTERS[s.corner - 1]} ${exactPoint(b, vx.pt) ? '=' : '≈'} ${point(b, vx.pt)}: Hier sind zwei Bedingungen gleichzeitig genau ausgeschöpft.`, `Vertex ${LETTERS[s.corner - 1]} ${exactPoint(b, vx.pt) ? '=' : '≈'} ${point(b, vx.pt)}: here two constraints are used up exactly.`) };
}

export function polyResult(b: Base, s: PolyState): string {
  const vs = vertices(s.story.cons);
  if (!vs.length) return b.say('Gebiet leer', 'region empty');
  return vs.map((v, i) => `${LETTERS[i]} ${at(b, v.pt)}`).join(', ') + (recession(s.story.cons).length ? b.say('; Gebiet unbegrenzt', '; region unbounded') : '');
}

export function drawPoly(v: View, r: Rect, s: PolyState): void {
  const story = s.story;
  const vs = vertices(story.cons);
  const open = recession(story.cons).length > 0;
  titleRow(v, open ? v.say('Das Planungsgebiet (nach außen offen)', 'The feasible region (open)') : v.say('Das Planungsvieleck', 'The feasible polygon'), r.w);
  const bottom = footer(v, r, polyMessage(v, s));
  const A = areas(v, r, bottom, story.tiles.length ? 0.54 : 0.66, !story.tiles.length);
  const a = graph(v, A.plot, { xmax: story.xmax, ymax: story.ymax, ...axisLabels(v, story) });
  fillRegion(v, a, story.cons);
  for (const vx of vs) a.used.push({ x: a.X(vx.pt[0]), y: a.Y(vx.pt[1]), r: 9 });
  constraintLines(v, a, story.cons);
  const sel = s.corner >= 1 && s.corner <= vs.length ? s.corner - 1 : -1;
  const mid = vs.length ? centerOf(vs.map((x) => x.pt)) : ([0, 0] as Pt);
  vs.forEach((vx, i) => {
    dot(v, a, vx.pt, i === sel ? v.th.series[1]! : v.th.text, { radius: i === sel ? 7 : 4.5 });
    corner(v, a, vx.pt, LETTERS[i]!, mid, story.cons);
    v.hit(`ec:${i + 1}`, { x: a.X(vx.pt[0]) - 18, y: a.Y(vx.pt[1]) - 18, w: 36, h: 36 }, v.say(`Ecke ${LETTERS[i]}`, `Vertex ${LETTERS[i]}`));
  });
  const col = new Column(v, A.side);
  if (!v.compact || sel < 0) legend(col, story.cons, { equations: true, names: story.names });
  if (sel >= 0 && !v.veiled) {
    const lines = [`${v.say('Ecke', 'Vertex')} ${LETTERS[sel]}:`, ...intersectionSteps(v, story.cons, vs[sel]!), `${LETTERS[sel]} ${exactPoint(v, vs[sel]!.pt) ? '=' : '≈'} ${point(v, vs[sel]!.pt)}`];
    const size = v.compact ? 12.5 : 13.5;
    const heights = lines.map((l) => paraHeight(v, l, col.r.w - 20, size));
    const rect = col.rect(heights.reduce((x, y) => x + y, 0) + 12);
    panel(v, rect, 0.06);
    let y = rect.y + 5;
    lines.forEach((l, i) => {
      y += paragraph(v, l, rect.x + 10, y, rect.w - 20, { size, weight: i === 0 || i === lines.length - 1 ? 700 : 400 });
    });
  } else col.note(v.veiled ? v.say('Berechne die Ecken selbst.', 'Work out the vertices yourself.') : v.say('Tippe eine Ecke an (A, B, …), um ihren Rechenweg zu sehen.', 'Tap a vertex (A, B, …) to see how it is calculated.'));
  col.photos(sel >= 0 ? story.more : story.tiles);
}
