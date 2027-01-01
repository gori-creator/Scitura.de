/** Von links und rechts: zwei Sekanten und die Grenzwerte ihrer Steigungen. */
import { withAlpha } from '../../../sim-core';
import { SIDES, sameLimit, type SideId } from './model';
import { cards, dot, label, line, paper, roundBox, split, tag, type Grip, type Row, type View } from '../../../sim-core/math-view';

export interface SidesState {
  id: SideId;
  h: number;
  secret: boolean;
  setH: (h: number) => void;
}

const dec = (v: View, s: string) => (v.lang === 'de' ? s : s.replace(/(\d),(\d)/g, '$1.$2'));

/** Differenzenquotient von links (sign −1) bzw. rechts (+1). */
export const quotient = (id: SideId, h: number, sign: -1 | 1): number => {
  const d = SIDES[id];
  return (d.f(d.at + sign * h) - d.f(d.at)) / (sign * h);
};

export function drawSides(v: View, W: number, H: number, s: SidesState): Grip {
  const { th, say, fmt } = v;
  const { scene, side } = split(W, H, 0.58, 0.48);
  const d = SIDES[s.id];
  const cl = th.series[4]!;
  const cr = th.series[1]!;
  const a = d.at;
  const ya = d.f(a);
  const p = paper(v, { x: scene.x + 8, y: scene.y + 8, w: scene.w - 16, h: scene.h - 16 }, [a - 2.2, a + 2.2], [ya - 1.6, ya + 1.9], { equal: true });
  if (d.jump) {
    p.curve(d.f, th.series[0]!, 3.5, -99, a);
    p.curve(d.f, th.series[0]!, 3.5, a + 1e-6, 99);
  } else p.curve(d.f, th.series[0]!, 3.5);
  const ml = quotient(s.id, s.h, -1);
  const mr = quotient(s.id, s.h, 1);
  const pts = [
    { x: a - s.h, m: ml, color: cl, name: 'Q₁' },
    { x: a + s.h, m: mr, color: cr, name: 'Q₂' },
  ];
  for (const q of pts) p.ray(a, ya, q.m, q.color, 2.5);
  if (!s.secret && sameLimit(d)) p.ray(a, ya, d.left, th.series[2]!, 2.5, [8, 6]);
  for (const q of pts) {
    const y = d.f(q.x);
    dot(v, p.X(q.x), p.Y(y), 6.5, q.color);
    const right = q.x > a;
    if (s.h * p.sx > 20) tag(v, q.name, p.X(q.x) + (right ? 15 : -15), p.Y(y) + (y >= ya ? -13 : 14), p.r, { color: q.color, size: 14 });
  }
  if (d.jump) dot(v, p.X(a), p.Y(ya + 1), 5.5, th.series[0]!, true);
  dot(v, p.X(a), p.Y(ya), 7, th.series[0]!);
  tag(v, 'P', p.X(a) + 14, p.Y(ya) + 15, p.r, { color: th.series[0]!, size: 15 });
  d.terms.forEach((t, i) => tag(v, dec(v, t), p.r.x + 6, p.r.y + 14 + i * 20, p.r, { align: 'left', color: th.series[0]!, size: 13.5 }));

  // Tabelle mit beiden Seiten
  const rowsH = [1, 0.1, 0.01, 0.001];
  const lh = v.compact ? 21 : 25;
  const th2 = 34 + lh * (rowsH.length + 1);
  // Tabelle und Karte zusammen in die Mitte
  const off = Math.max(0, (side.h - th2 - 170) / 2);
  const table = { x: side.x, y: side.y + off, w: side.w, h: th2 };
  roundBox(v, table, withAlpha(th.text, 0.04), withAlpha(th.text, 0.16));
  const cols = [0.2, 0.52, 0.85].map((k) => table.x + table.w * k);
  label(v, say('Steigung der Sekante', 'Slope of the secant'), table.x + 12, table.y + 17, table.w - 24, { size: 13.5, weight: 750 });
  const ty = (i: number) => table.y + 34 + lh * (i + 0.45);
  label(v, 'h', cols[0]!, ty(0), 60, { size: 13, weight: 700, align: 'center', color: th.muted });
  label(v, say('von links', 'from the left'), cols[1]!, ty(0), table.w * 0.36, { size: 13, weight: 700, align: 'center', color: cl });
  label(v, say('von rechts', 'from the right'), cols[2]!, ty(0), table.w * 0.3, { size: 13, weight: 700, align: 'center', color: cr });
  rowsH.forEach((h, i) => {
    const y = ty(i + 1);
    line(v, table.x + 8, y - lh / 2, table.x + table.w - 8, y - lh / 2, withAlpha(th.text, 0.12));
    label(v, fmt.num(h, 3), cols[0]!, y, 60, { size: 13.5, align: 'center' });
    label(v, s.secret ? '?' : fmt.num(quotient(s.id, h, -1), 3), cols[1]!, y, 90, { size: 13.5, weight: 650, align: 'center', color: cl });
    label(v, s.secret ? '?' : fmt.num(quotient(s.id, h, 1), 3), cols[2]!, y, 90, { size: 13.5, weight: 650, align: 'center', color: cr });
  });
  const lim = (x: number) => (Number.isFinite(x) ? fmt.num(x, 2) : say('wächst über jede Grenze', 'grows without bound'));
  const rows: Row[] = [];
  const same = sameLimit(d);
  let title = say('Gibt es eine Ableitung?', 'Is there a derivative?');
  let accent = th.muted;
  if (s.secret) rows.push({ text: say('Vergleiche die beiden Spalten: Nähern sie sich derselben Zahl?', 'Compare the two columns: do they approach the same number?') });
  else {
    accent = same ? th.series[2]! : th.series[3]!;
    title = same ? say(`Ja: f′(${fmt.num(a)}) = ${fmt.num(d.left, 2)}`, `Yes: f′(${fmt.num(a)}) = ${fmt.num(d.left, 2)}`) : say('Nein: nicht differenzierbar', 'No: not differentiable');
    if (Number.isFinite(d.right) || d.left !== d.right) {
      rows.push({ text: `${say('von links', 'from the left')}: ${lim(d.left)}`, bold: true, color: cl }, { text: `${say('von rechts', 'from the right')}: ${lim(d.right)}`, bold: true, color: cr });
    } else rows.push({ text: `${say('von beiden Seiten', 'from both sides')}: ${lim(d.left)}`, bold: true });
    const why: Record<SideId, [string, string]> = {
      x2: ['Beide Sekanten drehen sich in dieselbe Tangente.', 'Both secants turn into the same tangent.'],
      abs: ['Knick: zwei verschiedene Grenzwerte, also keine Tangente.', 'Kink: two different limits, so no tangent.'],
      bend: ['Der Graph hat keine Lücke, aber einen Knick.', 'The graph has no gap, but a kink.'],
      smooth: ['Zwei Terme, aber kein Knick: Parabel und Gerade passen glatt aneinander.', 'Two terms but no kink: parabola and line join smoothly.'],
      root3: ['Die Tangente steht senkrecht. Eine senkrechte Gerade hat keine Steigung.', 'The tangent is vertical. A vertical line has no slope.'],
      jump: ['Sprung: Rechts bleibt Δy fast 1, während h schrumpft.', 'Jump: on the right Δy stays close to 1 while h shrinks.'],
    };
    rows.push({ text: say(...why[s.id]), muted: true });
  }
  cards(v, { x: side.x, y: table.y + th2 + 8, w: side.w, h: off ? 162 : side.h - th2 - 8 }, [{ title, accent, rows }]);
  return { x: p.X(a + s.h), y: p.Y(d.f(a + s.h)), drag: (px) => s.setH(p.toX(px) - a) };
}
