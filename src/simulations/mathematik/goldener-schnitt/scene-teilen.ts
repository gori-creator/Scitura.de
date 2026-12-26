/** Ansicht „Strecke teilen“: Teilpunkt ziehen, beide Verhältnisse vergleichen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, card, chip, dot, footer, len, line, text, titleRow, veilCard, type Base, type Message, type View } from './common';
import { division, INV, isGolden, PHI, type Division } from './model';
import { drawTiles } from './tiles';

export interface DivState {
  /** Länge der Strecke in cm */
  len: number;
  /** Anteil links vom Teilpunkt */
  t: number;
}

export const divData = (s: DivState): Division => division(s.len, s.t);

export function divMessage(b: Base, s: DivState): Message {
  const d = divData(s);
  if (b.veiled) return { text: b.say('Vergleiche die beiden Verhältnisse und überlege, wo der Teilpunkt liegen müsste.', 'Compare the two ratios and think about where the point should be.'), tone: 'info' };
  if (isGolden(d, 0.012)) return { text: b.say('Goldener Schnitt: Großer Teil : kleiner Teil ist genauso groß wie Ganzes : großer Teil.', 'Golden section: larger : smaller equals whole : larger.'), tone: 'ok' };
  if (Math.abs(s.t - 0.5) < 0.002) return { text: b.say('Halbieren ist nicht der goldene Schnitt: a : b = 1, aber Ganzes : a = 2.', 'Halving is not the golden section: a : b = 1, but whole : a = 2.'), tone: 'no' };
  const more = d.ab < d.whole;
  return {
    text: more
      ? b.say('a : b ist noch kleiner als Ganzes : a. Der große Teil muss länger werden.', 'a : b is still smaller than whole : a. The larger part must get longer.')
      : b.say('a : b ist schon größer als Ganzes : a. Der große Teil muss kürzer werden.', 'a : b is already larger than whole : a. The larger part must get shorter.'),
    tone: 'info',
  };
}

export function divResult(b: Base, s: DivState): string {
  const d = divData(s);
  const n = (x: number) => b.fmt.fixed(x, 3);
  return b.say(
    `a = ${len(b, d.major, 'cm')}, b = ${len(b, d.minor, 'cm')}; a : b = ${n(d.ab)}, (a + b) : a = ${n(d.whole)}`,
    `a = ${len(b, d.major, 'cm')}, b = ${len(b, d.minor, 'cm')}; a : b = ${n(d.ab)}, (a + b) : a = ${n(d.whole)}`,
  );
}

export interface DivGeometry {
  x0: number;
  x1: number;
  y: number;
}

export function drawDivision(v: View, r: Rect, s: DivState): DivGeometry {
  const msg = divMessage(v, s);
  const bottom = footer(v, r, msg);
  titleRow(v, v.say(`Strecke der Länge ${v.fmt.num(s.len, 1)} cm teilen`, `Divide a segment of ${v.fmt.num(s.len, 1)} cm`), r.w);
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, ['lineal', 'bleistift']);
  const m = a.main;
  const d = divData(s);
  const th = v.th;
  const col = [th.series[0]!, th.series[3]!];
  const leftBig = d.left >= d.right;

  // Strecke
  const x0 = m.x + 20;
  const x1 = m.x + m.w - 20;
  const y = m.y + 46;
  const x = x0 + (x1 - x0) * s.t;
  line(v, [x0, y], [x, y], leftBig ? col[0]! : col[1]!, 9);
  line(v, [x, y], [x1, y], leftBig ? col[1]! : col[0]!, 9);
  for (const px of [x0, x1]) line(v, [px, y - 12], [px, y + 12], th.text, 2);
  dot(v, x, y, 10, th.series[1]!, true);
  text(v, 'A', x0, y - 20, { size: 14, weight: 700, align: 'center' });
  text(v, 'B', x1, y - 20, { size: 14, weight: 700, align: 'center' });
  chip(v, 'T', x, y - 24, { color: th.series[1]!, size: 14 });
  const labelAt = (from: number, to: number, name: string, value: number, color: string) => {
    const mid = (from + to) / 2;
    if (to - from < 26) return;
    const s1 = v.veiled ? name : `${name} = ${len(v, value, 'cm')}`;
    // Schmale Teile: Beschriftung am äußeren Ende ausrichten, damit die Zahl lesbar bleibt
    const narrow = !v.veiled && to - from < 96;
    const align = !narrow ? 'center' : from === x0 ? 'left' : 'right';
    text(v, s1, !narrow ? mid : from === x0 ? from : to, y + 34, { size: 14, weight: 700, align, color });
  };
  labelAt(x0, x, leftBig ? 'a' : 'b', d.left, leftBig ? col[0]! : col[1]!);
  labelAt(x, x1, leftBig ? 'b' : 'a', d.right, leftBig ? col[1]! : col[0]!);

  // Verhältnisbalken und Kurven
  let top = y + 50;
  const barsH = v.compact ? 120 : 126;
  if (v.veiled) {
    veilCard(v, { x: m.x, y: top, w: m.w, h: m.y + m.h - top });
    return { x0, x1, y };
  }
  const rows: [string, number, string][] = [
    [v.say('großer Teil : kleiner Teil', 'larger : smaller'), d.ab, col[0]!],
    [v.say('Ganzes : großer Teil', 'whole : larger'), d.whole, col[1]!],
  ];
  const max = 3;
  const bx = m.x + 8;
  const bw = m.w - 76;
  const xOf = (q: number) => bx + (bw * Math.min(q, max)) / max;
  rows.forEach(([name, q, color], i) => {
    const yy = top + i * 40;
    text(v, name, bx, yy + 14, { size: 13, weight: 600 });
    v.g.fillStyle = withAlpha(color, 0.18);
    v.g.fillRect(bx, yy + 19, bw, 13);
    v.g.fillStyle = color;
    v.g.fillRect(bx, yy + 19, xOf(q) - bx, 13);
    text(v, q > 9.995 ? '> 10' : v.fmt.fixed(q, 3), m.x + m.w - 6, yy + 31, { size: 14, weight: 700, align: 'right' });
  });
  line(v, [xOf(PHI), top + 17], [xOf(PHI), top + 76], th.series[2]!, 2.5, [5, 3]);
  text(v, 'φ ≈ ' + v.fmt.fixed(PHI, 3), xOf(PHI), top + 92, { size: 13, weight: 700, align: 'center', color: th.series[2]! });
  top += barsH - 16;

  const restH = m.y + m.h - top;
  if (restH < 90) return { x0, x1, y };
  chart(v, { x: m.x, y: top, w: m.w, h: restH }, s, d);
  return { x0, x1, y };
}

/** Beide Verhältnisse über dem Anteil des großen Teils. */
function chart(v: View, r: Rect, s: DivState, d: Division): void {
  const th = v.th;
  card(v, r);
  const share = d.major / s.len;
  const box = { x: r.x + 34, y: r.y + 26, w: r.w - 46, h: r.h - 26 - 30 };
  if (box.h < 40) return;
  const X = (t: number) => box.x + ((t - 0.5) / 0.4) * box.w;
  const Y = (q: number) => box.y + box.h - ((q - 1) / 2) * box.h;
  text(v, v.say('Verhältnis je nach Anteil des großen Teils', 'Ratio depending on the share of the larger part'), r.x + 10, r.y + 17, { size: 12, color: th.muted });
  for (const q of [1, 2, 3]) {
    line(v, [box.x, Y(q)], [box.x + box.w, Y(q)], withAlpha(th.text, 0.15), 1);
    text(v, String(q), box.x - 7, Y(q) + 4, { size: 12, align: 'right', color: th.muted });
  }
  for (const t of [0.5, 0.6, 0.7, 0.8, 0.9]) text(v, `${v.fmt.num(t * 100, 0)} %`, X(t), box.y + box.h + 16, { size: 12, align: 'center', color: th.muted });
  const curve = (f: (t: number) => number, color: string) => {
    v.g.save();
    v.g.beginPath();
    v.g.rect(box.x, box.y, box.w, box.h);
    v.g.clip();
    v.g.beginPath();
    for (let i = 0; i <= 80; i++) {
      const t = 0.5 + (0.4 * i) / 80;
      if (i) v.g.lineTo(X(t), Y(f(t)));
      else v.g.moveTo(X(t), Y(f(t)));
    }
    v.g.strokeStyle = color;
    v.g.lineWidth = 2.5;
    v.g.stroke();
    v.g.restore();
  };
  curve((t) => t / (1 - t), th.series[0]!);
  curve((t) => 1 / t, th.series[3]!);
  if (share <= 0.9) line(v, [X(share), box.y], [X(share), box.y + box.h], th.series[1]!, 1.5, [5, 4]);
  line(v, [X(INV), box.y], [X(INV), box.y + box.h], withAlpha(th.series[2]!, 0.7), 1.2, [2, 4]);
  dot(v, X(INV), Y(PHI), 6, th.series[2]!, true);
  chip(v, 'a : b', X(0.74), Y(2.4), { color: th.series[0]!, size: 12.5 });
  chip(v, '(a + b) : a', X(0.82), Y(1.62), { color: th.series[3]!, size: 12.5 });
}

