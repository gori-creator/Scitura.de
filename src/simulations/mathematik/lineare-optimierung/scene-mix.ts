/** Ansicht „Mischen“: Mengen selbst wählen und die Kosten klein machen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fitSize, footer, money, n2, panel, point, text, titleRow, type Base, type Message, type View } from './common';
import { constraintLines, dot, fillRegion, graph, type Graph } from './graph';
import { areas, axisLabels, Column } from './layout';
import { isFeasible, solve, value, type Pt } from './model';
import { markOptimum, objectiveLine, optimumText } from './scene-line';
import { STORIES } from './stories';

export interface MixState {
  mix: Pt;
}

const story = STORIES.futter;

export function mixData(s: MixState) {
  const cost = value(story.p, story.q, s.mix);
  const ok = isFeasible(story.cons, s.mix);
  const amounts = story.cons.map((k) => k.a * s.mix[0] + k.b * s.mix[1]);
  const sol = solve(story.cons, story.p, story.q, 'min');
  return { cost, ok, amounts, sol, cheapest: ok && Math.abs(cost - sol.value!) < 1e-9 };
}

export function mixMessage(b: Base, s: MixState): Message {
  const d = mixData(s);
  const c = money(b, d.cost, '€');
  if (!d.ok) return { tone: 'no', text: b.say(`Zu wenig von mindestens einem Stoff. Die Mischung kostet ${c}, ist aber nicht erlaubt.`, `Not enough of at least one substance. The mix costs ${c} but is not allowed.`) };
  if (b.veiled) return { tone: 'info', text: b.say(`Erlaubte Mischung für ${c}. Geht es billiger?`, `Allowed mix for ${c}. Can it be cheaper?`) };
  if (d.cheapest) return { tone: 'ok', text: b.say(`Billiger geht es nicht: ${c}. Alle erlaubten Mischungen kosten mindestens so viel.`, `It cannot be cheaper: ${c}. Every allowed mix costs at least this much.`) };
  return { tone: 'info', text: b.say(`Erlaubt für ${c}. Es geht noch billiger.`, `Allowed for ${c}. It can still be cheaper.`) };
}

export const mixResult = (b: Base, _s: MixState): string => optimumText(b, solve(story.cons, story.p, story.q, 'min'), 'min', '€');

function bars(v: View, r: Rect, d: ReturnType<typeof mixData>): void {
  panel(v, r);
  const rowH = (r.h - 8) / 3;
  const max = Math.max(18, ...d.amounts);
  story.cons.forEach((k, i) => {
    const y = r.y + 4 + i * rowH;
    const have = d.amounts[i]!;
    const ok = have >= k.c - 1e-9;
    const label = `${story.names[i]![v.lang]}: ${n2(v, have)} ${v.say('von mind.', 'of at least')} ${n2(v, k.c)} ${ok ? '✓' : '✗'}`;
    text(v, label, r.x + 8, y + 13, { size: fitSize(v, label, r.w - 16, 12.5), weight: ok ? 400 : 700 });
    const x = r.x + 8;
    const w = r.w - 16;
    const bh = Math.min(11, rowH - 19);
    if (bh < 4) return;
    const g = v.g;
    g.save();
    roundRect(g, x, y + 18, w, bh, 4);
    g.fillStyle = withAlpha(v.th.text, 0.1);
    g.fill();
    if (have > 0) {
      roundRect(g, x, y + 18, (w * Math.min(have, max)) / max, bh, 4);
      g.fillStyle = withAlpha(ok ? v.th.series[2]! : v.th.series[1]!, 0.75);
      g.fill();
    }
    const at = x + (w * k.c) / max;
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(at, y + 16);
    g.lineTo(at, y + 20 + bh);
    g.stroke();
    g.restore();
  });
}

export function drawMix(v: View, r: Rect, s: MixState): { graph: Graph } {
  const d = mixData(s);
  titleRow(v, v.say('Mischen und Kosten sparen', 'Mix and save cost'), r.w);
  const bottom = footer(v, r, mixMessage(v, s));
  const A = areas(v, r, bottom, 0.5);
  const a = graph(v, A.plot, { xmax: story.xmax, ymax: story.ymax, ...axisLabels(v, story) });
  fillRegion(v, a, story.cons);
  a.used.push({ x: a.X(s.mix[0]), y: a.Y(s.mix[1]), r: 10 });
  constraintLines(v, a, story.cons, story.cons.length, -1, () => objectiveLine(v, a, story.p, story.q, d.cost));
  if (d.cheapest && !v.veiled) markOptimum(v, a, d.sol);
  dot(v, a, s.mix, d.ok ? (d.cheapest && !v.veiled ? v.th.series[2]! : v.th.series[0]!) : v.th.series[1]!, { radius: 6.5, square: !d.ok });
  const col = new Column(v, A.side);
  const head = col.rect(v.compact ? 44 : 52);
  panel(v, head, 0.06);
  text(v, `${point(v, s.mix)} kg`, head.x + 10, head.y + head.h / 2 + 5, { size: 14 });
  text(v, `${v.say('Kosten', 'cost')}: ${money(v, d.cost, '€')}`, head.x + head.w - 10, head.y + head.h / 2 + 6, { size: v.compact ? 16 : 19, weight: 700, align: 'right', color: v.th.series[1]! });
  bars(v, col.rect(v.compact ? 108 : 132), d);
  if (!v.compact) col.note(v.say('Kosten: z = 3x + 2y in €. Tippe ins Bild oder nutze die Regler. Die gestrichelte Gerade verbindet alle gleich teuren Mischungen.', 'Cost: z = 3x + 2y in €. Tap the graph or use the sliders. The dashed line joins all mixes with the same cost.'));
  col.photos(story.tiles);
  return { graph: a };
}
