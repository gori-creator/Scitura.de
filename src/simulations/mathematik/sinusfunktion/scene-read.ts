/** „Term aus dem Graphen“: Schritt für Schritt aus Hoch- und Tiefpunkt. */
import type { Rect } from '../../../sim-core';
import { evaluate, readParams, type ReadCurve } from './model';
import { piUnits } from './notation';
import { badge, chart, dot, infoCard, line, span, type Chart, type Row, type View } from './ui';

export interface ReadState {
  curve: ReadCurve;
  q: number;
  step: number;
  secret: boolean;
}

const U = Math.PI / 12;

export const pointText = (v: Pick<View, 'lang' | 'fmt'>, x: number, y: number): string => `(${piUnits(x)}${v.lang === 'de' ? ' | ' : ', '}${v.fmt.num(y)})`;

/** b als Bruch: 1/2, 1, 2, 3. */
const bText = (v: Pick<View, 'fmt'>, b: number) => v.fmt.num(b);

export function readTerm(v: Pick<View, 'fmt'>, c: ReadCurve): string {
  const inner = c.c === 0 ? 'x' : `x ${c.c > 0 ? '−' : '+'} ${piUnits(Math.abs(c.c))}`;
  const arg = c.b === 1 ? inner : `${bText(v, c.b)}${c.c === 0 ? inner : `(${inner})`}`;
  const d = c.d === 0 ? '' : ` ${c.d > 0 ? '+' : '−'} ${v.fmt.num(Math.abs(c.d))}`;
  return `f(x) = ${c.a === 1 ? '' : `${v.fmt.num(c.a)} · `}sin(${arg})${d}`;
}

/** Teilstriche auf der x-Achse in Vielfachen von π (Abstand in π/12). */
export function piTicks(from: number, to: number, step: number): [number, string][] {
  const out: [number, string][] = [];
  for (let k = Math.ceil(from / step); k * step <= to; k++) out.push([k * step, piUnits(k * step)]);
  return out;
}

function drawGraph(v: View, R: Rect, s: ReadState): void {
  const c = s.curve;
  const th = v.th;
  const col = { d: th.series[3]!, a: th.series[2]!, p: th.series[4]!, c: th.series[1]! };
  const x0 = Math.min(0, c.c) - c.p / 6;
  const x1 = Math.max(c.xT, c.c + c.p) + c.p / 3;
  const step = c.p >= 48 ? 12 : c.p >= 24 ? 6 : c.p >= 12 ? 3 : 2;
  const y0 = Math.min(c.d - c.a, 0) - 1.1;
  const y1 = Math.max(c.d + c.a, 0) + 0.8;
  const yTicks: [number, string][] = [];
  for (let y = Math.ceil(y0); y <= y1; y++) yTicks.push([y, v.fmt.num(y)]);
  const g: Chart = chart(v, R, { x: [x0, x1], y: [y0, y1], xTicks: piTicks(x0, x1, step), yTicks, xName: 'x', yName: 'f(x)' });
  const sp = readParams(c);
  const f = (u: number) => evaluate(sp, u * U);
  const show = (n: number) => !s.secret && s.step >= n;
  const hi = c.d + c.a;
  const lo = c.d - c.a;
  // Hilfslinien zu Hoch- und Tiefpunkt
  line(v, g.r.x, g.Y(hi), g.r.x + g.r.w, g.Y(hi), th.muted, 1, [3, 4]);
  line(v, g.r.x, g.Y(lo), g.r.x + g.r.w, g.Y(lo), th.muted, 1, [3, 4]);
  if (show(1)) line(v, g.r.x, g.Y(c.d), g.r.x + g.r.w, g.Y(c.d), col.d, 2.2, [8, 5]);
  g.curve(f, th.series[0]!, 3.4);
  if (show(1)) badge(v, `d = ${v.fmt.num(c.d)}`, g.r.x + g.r.w, g.Y(c.d), col.d, { hi: g.r.x + g.r.w });
  if (show(2)) {
    span(v, g.X(c.xH), g.Y(c.d), g.X(c.xH), g.Y(hi), col.a);
    badge(v, `a = ${v.fmt.num(c.a)}`, g.X(c.xH), g.Y((c.d + hi) / 2), col.a, { lo: g.r.x, hi: g.r.x + g.r.w });
  }
  if (show(3)) {
    const y = g.Y(lo) + 17;
    line(v, g.X(c.xH), g.Y(hi), g.X(c.xH), y, col.p, 1, [2, 4]);
    line(v, g.X(c.xT), g.Y(lo), g.X(c.xT), y, col.p, 1, [2, 4]);
    span(v, g.X(c.xH), y, g.X(c.xT), y, col.p);
    badge(v, `p/2 = ${piUnits(c.p / 2)}`, g.X((c.xH + c.xT) / 2), y, col.p, { lo: g.r.x, hi: g.r.x + g.r.w, size: 12 });
  }
  if (show(5)) {
    line(v, g.X(c.c), g.r.y, g.X(c.c), g.r.y + g.r.h, col.c, 1.4, [3, 4]);
    dot(v, g.X(c.c), g.Y(c.d), 7, col.c);
    badge(v, `c = ${piUnits(c.c)}`, g.X(c.c), g.Y(y1) + 12, col.c, { lo: g.r.x, hi: g.r.x + g.r.w });
  }
  dot(v, g.X(c.xH), g.Y(hi), 6, th.series[0]!);
  dot(v, g.X(c.xT), g.Y(lo), 6, th.series[0]!);
  badge(v, `H${pointText(v, c.xH, hi)}`, g.X(c.xH), g.Y(hi) - 14, th.series[0]!, { lo: g.r.x, hi: g.r.x + g.r.w, size: 12 });
  badge(v, `T${pointText(v, c.xT, lo)}`.replace('T', v.say('T', 'L')), g.X(c.xT), g.Y(lo) - 14, th.series[0]!, { lo: g.r.x, hi: g.r.x + g.r.w, size: 12 });
}

function rows(v: View, s: ReadState): Row[] {
  const c = s.curve;
  const th = v.th;
  const n = (x: number) => v.fmt.num(x);
  const paren = (x: number) => (x < 0 ? `(${n(x)})` : n(x));
  const div = v.say(':', '÷');
  const hi = c.d + c.a;
  const lo = c.d - c.a;
  const all: { de: string; en: string; color: string }[] = [
    { de: `Lies ab: Hochpunkt ${pointText(v, c.xH, hi)}, Tiefpunkt ${pointText(v, c.xT, lo)}.`, en: `Read off: maximum ${pointText(v, c.xH, hi)}, minimum ${pointText(v, c.xT, lo)}.`, color: th.series[0]! },
    { de: `Mittellinie: d = (max + min) ${div} 2 = (${n(hi)} + ${paren(lo)}) ${div} 2 = ${n(c.d)}`, en: `Midline: d = (max + min) ${div} 2 = (${n(hi)} + ${paren(lo)}) ${div} 2 = ${n(c.d)}`, color: th.series[3]! },
    { de: `Amplitude: a = (max − min) ${div} 2 = (${n(hi)} − ${paren(lo)}) ${div} 2 = ${n(c.a)}`, en: `Amplitude: a = (max − min) ${div} 2 = (${n(hi)} − ${paren(lo)}) ${div} 2 = ${n(c.a)}`, color: th.series[2]! },
    { de: `Von H bis T ist es eine halbe Periode: p = 2 · (${piUnits(c.xT)} − ${piUnits(c.xH)}) = ${piUnits(c.p)}`, en: `From maximum to minimum is half a period: p = 2 · (${piUnits(c.xT)} − ${piUnits(c.xH)}) = ${piUnits(c.p)}`, color: th.series[4]! },
    { de: `b = 2π ${div} p = 2π ${div} ${piUnits(c.p)} = ${bText(v, c.b)}`, en: `b = 2π ${div} p = 2π ${div} ${piUnits(c.p)} = ${bText(v, c.b)}`, color: th.series[4]! },
    { de: `Eine Viertelperiode vor H steigt die Kurve durch die Mittellinie: c = ${piUnits(c.xH)} − ${piUnits(c.p / 4)} = ${piUnits(c.c)}`, en: `A quarter period before the maximum the curve rises through the midline: c = ${piUnits(c.xH)} − ${piUnits(c.p / 4)} = ${piUnits(c.c)}`, color: th.series[1]! },
  ];
  if (s.secret)
    return [
      { text: v.say('Bestimme den Term f(x) = a · sin(b(x − c)) + d.', 'Find the term f(x) = a · sin(b(x − c)) + d.'), bold: true },
      { text: v.say('Reihenfolge: d, a, p, b, c.', 'Order: d, a, p, b, c.'), muted: true },
    ];
  const out: Row[] = [];
  if (s.step < 5) {
    for (let i = 0; i <= s.step; i++) out.push({ text: v.say(all[i]!.de, all[i]!.en), color: i === s.step ? all[i]!.color : th.muted, bold: i === s.step });
    return out;
  }
  const hiC = c.c + c.p / 2;
  const alt = hiC === 0 ? 'x' : `x ${hiC > 0 ? '−' : '+'} ${piUnits(Math.abs(hiC))}`;
  const cosIn = c.xH === 0 ? 'x' : `x ${c.xH > 0 ? '−' : '+'} ${piUnits(Math.abs(c.xH))}`;
  const wrapB = (t: string) => (c.b === 1 ? t : t === 'x' ? `${bText(v, c.b)}x` : `${bText(v, c.b)}(${t})`);
  const tail = c.d === 0 ? '' : ` ${c.d > 0 ? '+' : '−'} ${n(Math.abs(c.d))}`;
  return [
    { text: readTerm(v, c), big: true },
    { text: v.say(`d = ${n(c.d)}, a = ${n(c.a)}, p = ${piUnits(c.p)}, b = ${bText(v, c.b)}, c = ${piUnits(c.c)}`, `d = ${n(c.d)}, a = ${n(c.a)}, p = ${piUnits(c.p)}, b = ${bText(v, c.b)}, c = ${piUnits(c.c)}`), color: th.series[1]! },
    { text: v.say('Auch richtig:', 'Also correct:'), bold: true },
    { text: v.say(`c + p = ${piUnits(c.c + c.p)} statt c`, `c + p = ${piUnits(c.c + c.p)} instead of c`) },
    { text: `f(x) = −${c.a === 1 ? '' : `${n(c.a)} · `}sin(${wrapB(alt)})${tail}` },
    { text: `f(x) = ${c.a === 1 ? '' : `${n(c.a)} · `}cos(${wrapB(cosIn)})${tail}` },
  ];
}

export function drawReadView(v: View, W: number, H: number, s: ReadState): void {
  const gap = 8;
  let graph: Rect;
  let info: Rect;
  if (!v.compact) {
    const iw = Math.round(Math.min(380, W * 0.4));
    graph = { x: gap, y: gap, w: W - iw - 3 * gap, h: H - 2 * gap };
    info = { x: W - iw - gap, y: gap, w: iw, h: H - 2 * gap };
  } else {
    const gh = Math.round(H * 0.52);
    graph = { x: 4, y: 4, w: W - 8, h: gh };
    info = { x: 4, y: gh + 10, w: W - 8, h: H - gh - 14 };
  }
  drawGraph(v, graph, s);
  const step = s.secret ? '' : v.say(` – Schritt ${s.step} von 5`, ` – step ${s.step} of 5`);
  infoCard(v, info, v.say(`Kurve ${s.q}`, `Curve ${s.q}`) + step, rows(v, s), v.th.series[0]!);
}
