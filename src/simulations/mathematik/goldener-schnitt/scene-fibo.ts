/** Ansicht „Fibonacci“: Quotienten aufeinanderfolgender Glieder und Kettenbruch. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, boxM, card, chip, dot, drawM, footer, frac, line, table, text, titleRow, veilCard, type Base, type M, type Message, type View } from './common';
import { continued, fibonacci, PHI, quotients } from './model';
import { drawTiles } from './tiles';

export type FiboView = 'quotient' | 'kette';

export interface FiboState {
  view: FiboView;
  /** Zahl der Glieder (Quotienten) bzw. Tiefe des Kettenbruchs */
  n: number;
  a1: number;
  a2: number;
}

export function fiboData(s: FiboState): { f: number[]; q: number[] } {
  const f = fibonacci(s.n, s.a1, s.a2);
  return { f, q: quotients(s.n, s.a1, s.a2) };
}

export function fiboMessage(b: Base, s: FiboState): Message {
  if (s.view === 'kette') {
    return b.veiled
      ? { text: b.say('Rechne den Kettenbruch von innen nach außen aus.', 'Work out the continued fraction from the inside out.'), tone: 'info' }
      : { text: b.say('Jeder Kettenbruch mit lauter Einsen ist ein Quotient zweier Fibonacci-Zahlen. Unendlich fortgesetzt ergibt er φ.', 'Every continued fraction of ones is a ratio of two Fibonacci numbers. Continued forever it gives φ.'), tone: 'info' };
  }
  if (b.veiled) return { text: b.say('Jede Zahl ist die Summe der beiden davor. Wie geht es weiter?', 'Each number is the sum of the two before it. How does it go on?'), tone: 'info' };
  if (s.a1 !== 1 || s.a2 !== 1) return { text: b.say('Auch mit anderen Startzahlen nähern sich die Quotienten φ. Entscheidend ist nur die Additionsregel.', 'Other starting numbers also approach φ. Only the adding rule matters.'), tone: 'ok' };
  return { text: b.say('Die Quotienten liegen abwechselnd unter und über φ und kommen immer näher heran.', 'The ratios lie alternately below and above φ and get closer and closer.'), tone: 'info' };
}

export function fiboResult(b: Base, s: FiboState): string {
  if (s.view === 'kette') {
    const c = continued(Math.min(s.n, 30));
    return `${c.p} : ${c.q} = ${b.fmt.fixed(c.value, 6)}`;
  }
  const { f } = fiboData(s);
  const k = f.length;
  return b.say(`F(${k}) : F(${k - 1}) = ${f[k - 1]} : ${f[k - 2]} = ${b.fmt.fixed(f[k - 1]! / f[k - 2]!, 6)}`, `F(${k}) : F(${k - 1}) = ${f[k - 1]} : ${f[k - 2]} = ${b.fmt.fixed(f[k - 1]! / f[k - 2]!, 6)}`);
}

export function drawFibonacci(v: View, r: Rect, s: FiboState): void {
  const bottom = footer(v, r, fiboMessage(v, s));
  titleRow(v, s.view === 'kette' ? v.say('Der Kettenbruch aus Einsen', 'The continued fraction of ones') : v.say('Fibonacci-Zahlen und ihre Quotienten', 'Fibonacci numbers and their ratios'), r.w);
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, s.view === 'kette' ? ['karopapier', 'bleistift'] : ['ananas', 'zapfen']);
  if (s.view === 'kette') chain(v, a.main, s);
  else chart(v, a.main, s);
}

function chart(v: View, m: Rect, s: FiboState): void {
  const th = v.th;
  const { f, q } = fiboData(s);
  // Folge als Zahlenkacheln (letzte passende)
  const cw = 44;
  const fit = Math.min(f.length, Math.floor(m.w / cw));
  const from = f.length - fit;
  const x0 = m.x + (m.w - fit * cw) / 2;
  for (let i = from; i < f.length; i++) {
    const x = x0 + (i - from) * cw;
    v.g.fillStyle = withAlpha(th.series[i % 2 ? 0 : 3]!, 0.18);
    v.g.fillRect(x + 2, m.y + 16, cw - 4, 26);
    const hide = v.veiled && i === f.length - 1;
    text(v, hide ? '?' : String(f[i]), x + cw / 2, m.y + 34, { size: f[i]! > 99999 ? 11.5 : 13, weight: 700, align: 'center' });
    text(v, String(i + 1), x + cw / 2, m.y + 12, { size: 12, align: 'center', color: th.muted });
  }
  const top = m.y + 50;
  const rest = m.y + m.h - top;
  if (v.veiled) {
    veilCard(v, { x: m.x, y: top, w: m.w, h: rest });
    return;
  }
  const tabH = v.compact ? Math.min(128, rest * 0.4) : Math.min(150, rest * 0.42);
  const box: Rect = { x: m.x, y: top, w: m.w, h: rest - tabH - 6 };
  card(v, box);
  const plot = { x: box.x + 38, y: box.y + 12, w: box.w - 50, h: box.h - 34 };
  if (plot.h > 40 && q.length > 0) {
    const lo = 1;
    const hi = Math.max(2.05, ...q.map((x) => Math.min(x, 3.4)));
    const Y = (x: number) => plot.y + plot.h - ((Math.min(x, hi) - lo) / (hi - lo)) * plot.h;
    const X = (i: number) => plot.x + 8 + (q.length === 1 ? 0 : (i / (q.length - 1)) * (plot.w - 16));
    for (const t of [1, 1.5, 2, 2.5, 3]) {
      if (t > hi) continue;
      line(v, [plot.x, Y(t)], [plot.x + plot.w, Y(t)], withAlpha(th.text, 0.14), 1);
      text(v, v.fmt.num(t, 1), plot.x - 6, Y(t) + 4, { size: 12, align: 'right', color: th.muted });
    }
    line(v, [plot.x, Y(PHI)], [plot.x + plot.w, Y(PHI)], th.series[2]!, 2, [6, 4]);
    for (let i = 1; i < q.length; i++) line(v, [X(i - 1), Y(q[i - 1]!)], [X(i), Y(q[i]!)], withAlpha(th.series[0]!, 0.45), 1.4);
    q.forEach((x, i) => dot(v, X(i), Y(x), 5, x > PHI ? th.series[1]! : th.series[0]!, true));
    chip(v, 'φ', plot.x + plot.w - 6, Y(PHI) - 14, { color: th.series[2]!, size: 14 });
    text(v, v.say('Quotient F(k+1) : F(k)', 'ratio F(k+1) : F(k)'), box.x + 10, box.y + box.h - 8, { size: 12, color: th.muted });
    text(v, v.say('rot: über φ, blau: unter φ', 'red: above φ, blue: below φ'), box.x + box.w - 10, box.y + box.h - 8, { size: 12, color: th.muted, align: 'right' });
  }
  const rows = q.map((x, i) => ({ k: i + 1, x }));
  table(
    v,
    { x: m.x, y: m.y + m.h - tabH, w: m.w, h: tabH },
    [
      { head: 'k', cells: rows.map((z) => String(z.k)) },
      { head: 'F(k+1) : F(k)', cells: rows.map((z) => `${f[z.k]} : ${f[z.k - 1]}`) },
      { head: v.say('Quotient', 'ratio'), cells: rows.map((z) => v.fmt.fixed(z.x, 6)) },
      { head: v.say('Abstand zu φ', 'distance to φ'), cells: rows.map((z) => (z.x > PHI ? '+' : '−') + v.fmt.fixed(Math.abs(z.x - PHI), 6)) },
    ],
    rows.length - 1,
    17,
  );
}

/** Bruchturm: 1 + 1/(1 + 1/(1 + …)) mit `depth` Bruchstrichen (höchstens 5 gezeichnet). */
export function chainMath(depth: number): M[] {
  let inner: M[] = ['1'];
  for (let i = 0; i < depth; i++) inner = ['1 + ', frac('1', inner)];
  return inner;
}

function chain(v: View, m: Rect, s: FiboState): void {
  const th = v.th;
  const depth = Math.max(1, Math.min(s.n, 12));
  const shown = Math.min(depth, 5);
  const math: M[] = depth > shown ? (() => {
    let inner: M[] = ['…'];
    for (let i = 0; i < shown; i++) inner = ['1 + ', frac('1', inner)];
    return inner;
  })() : chainMath(depth);
  let size = v.compact ? 19 : 30;
  let b = boxM(v, math, size);
  const tabH = v.compact ? 130 : 150;
  while (size > 12 && (b.w > m.w - 10 || b.up + b.down > m.h - tabH - 10)) {
    size -= 0.5;
    b = boxM(v, math, size);
  }
  drawM(v, math, m.x + (m.w - b.w) / 2, m.y + Math.max(6, (m.h - tabH - b.up - b.down) / 2) + b.up, size, th.text);
  const r: Rect = { x: m.x, y: m.y + m.h - tabH, w: m.w, h: tabH };
  if (v.veiled) {
    veilCard(v, r);
    return;
  }
  const rows = Array.from({ length: depth }, (_, i) => continued(i + 1));
  table(
    v,
    r,
    [
      { head: v.say('Bruchstriche', 'bars'), cells: rows.map((_, i) => String(i + 1)) },
      { head: v.say('Bruch', 'fraction'), cells: rows.map((c) => `${c.p} : ${c.q}`) },
      { head: v.say('Wert', 'value'), cells: rows.map((c) => v.fmt.fixed(c.value, 6)) },
    ],
    rows.length - 1,
    17,
  );
}
