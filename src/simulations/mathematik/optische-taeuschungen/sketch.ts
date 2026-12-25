/**
 * Skizzen zu den Aufgaben: zeigen die gegebenen Größen, nie die Lösung.
 * Sie füllen den freien Platz unter der Frage.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { chip, line, polygon, text, type View } from './common';
import { penroseCubes, project, MAGIC, tangram, type Pt, type V3 } from './model';
import { CAPTIONS, drawPicture } from './tiles';
import type { Sketch } from './tasks';

/** Zahlen in den Beschriftungen stehen mit Komma; auf Englisch mit Punkt. */
const inLanguage = (s: Sketch, lang: string): Sketch => (lang === 'en' ? (Object.fromEntries(Object.entries(s).map(([k, x]) => [k, typeof x === 'string' ? x.replace(/(\d),(\d)/g, '$1.$2') : x])) as unknown as Sketch) : s);

export function drawSketch(v: View, r: Rect, sketch: Sketch): void {
  if (r.h < 46 || r.w < 120) return;
  const s = inLanguage(sketch, v.lang);
  switch (s.kind) {
    case 'bars':
      return bars(v, r, s);
    case 'lines':
      return lines(v, r, s);
    case 'square':
      return square(v, r, s);
    case 'rect':
      return rectangle(v, r, s);
    case 'slope':
      return slope(v, r, s);
    case 'cubes':
      return cubes(v, r, s.steps);
    default: {
      const h = Math.min(r.h - 4, 300);
      drawPicture(v, { x: r.x, y: r.y + (r.h - h) / 2, w: r.w, h: h - 18 }, s.image);
      text(v, CAPTIONS[s.image][v.lang], r.x + r.w / 2, r.y + (r.h - h) / 2 + h - 4, { size: 12.5, color: v.th.muted, align: 'center' });
    }
  }
}

function bars(v: View, r: Rect, s: Extract<Sketch, { kind: 'bars' }>): void {
  const th = v.th;
  const max = Math.max(s.a, s.b) * 1.02;
  const w = r.w - 28;
  const h = Math.min(26, Math.max(10, r.h * 0.14));
  const gap = Math.min(70, (r.h - 2 * h) / 3 + 10);
  const y0 = r.y + r.h / 2 - gap / 2 - h;
  const bar = (len: number, y: number, col: string, label: string, open: boolean) => {
    polygon(v, [[r.x + 14, y], [r.x + 14 + (len / max) * w, y], [r.x + 14 + (len / max) * w, y + h], [r.x + 14, y + h]], { fill: withAlpha(col, open ? 0.12 : 0.45), stroke: col, width: 2, dash: open ? [6, 4] : undefined });
    text(v, label, r.x + 14, y - 6, { size: 14, weight: 700, color: col });
  };
  bar(s.a, y0, th.series[0]!, s.labelA, false);
  bar(s.b, y0 + h + gap, th.series[1]!, s.labelB, s.labelB === '?');
}

function lines(v: View, r: Rect, s: Extract<Sketch, { kind: 'lines' }>): void {
  const th = v.th;
  const big = Math.max(s.left, s.right);
  const scale = Math.min((r.h - 50) / big, 5);
  if (scale <= 0) return;
  const x0 = r.x + 80;
  const x1 = r.x + r.w - 80;
  const y = r.y + r.h / 2 - (big * scale) / 2;
  const yl: [number, number] = [y + ((big - s.left) * scale) / 2, y + (big * scale) - ((big - s.left) * scale) / 2];
  const yr: [number, number] = [y + ((big - s.right) * scale) / 2, y + (big * scale) - ((big - s.right) * scale) / 2];
  // Die Geraden laufen über die Messstellen hinaus
  const over = 26;
  for (const i of [0, 1] as const) {
    const m = (yr[i] - yl[i]) / (x1 - x0);
    line(v, [x0 - over, yl[i] - m * over], [x1 + over, yr[i] + m * over], th.text, 3);
  }
  line(v, [x0, yl[0]], [x0, yl[1]], th.series[2]!, 2.5);
  line(v, [x1, yr[0]], [x1, yr[1]], th.series[2]!, 2.5);
  text(v, s.labelLeft, x0 - 32, (yl[0] + yl[1]) / 2 + 5, { size: 13.5, weight: 700, align: 'right', color: th.series[2]! });
  text(v, s.labelRight, x1 + 32, (yr[0] + yr[1]) / 2 + 5, { size: 13.5, weight: 700, color: th.series[2]! });
}

function square(v: View, r: Rect, s: Extract<Sketch, { kind: 'square' }>): void {
  const th = v.th;
  const a = Math.min(r.h - 30, r.w - 90, 280);
  if (a < 40) return;
  const x = r.x + (r.w - a) / 2 - 14;
  const y = r.y + (r.h - a) / 2 - 8;
  const P = ([px, py]: Pt): [number, number] => [x + (px / 4) * a, y + a - (py / 4) * a];
  const cols = [th.series[0]!, th.series[1]!, th.series[2]!, th.series[3]!, th.series[4]!, th.series[5]!, th.series[0]!];
  tangram('quadrat').forEach((p, i) => polygon(v, p.points.map(P), { fill: withAlpha(cols[i]!, i === s.mark ? 0.9 : s.mark < 0 ? 0.55 : 0.18), stroke: th.text, width: i === s.mark ? 3.5 : 1.3 }));
  text(v, s.side, x + a / 2, y + a + 19, { size: 14, weight: 700, align: 'center' });
}

function rectangle(v: View, r: Rect, s: Extract<Sketch, { kind: 'rect' }>): void {
  const th = v.th;
  const k = Math.min((r.w - 70) / s.wide, (r.h - 40) / s.high, 46);
  if (k < 2) return;
  const x = r.x + (r.w - s.wide * k) / 2 - 12;
  const y = r.y + (r.h - s.high * k) / 2 - 8;
  polygon(v, [[x, y], [x + s.wide * k, y], [x + s.wide * k, y + s.high * k], [x, y + s.high * k]], { fill: withAlpha(th.series[3]!, 0.25), stroke: th.series[3]!, width: 2.5 });
  if (k >= 8) for (let i = 1; i < s.wide; i++) line(v, [x + i * k, y], [x + i * k, y + s.high * k], withAlpha(th.text, 0.25), 1);
  if (k >= 8) for (let j = 1; j < s.high; j++) line(v, [x, y + j * k], [x + s.wide * k, y + j * k], withAlpha(th.text, 0.25), 1);
  text(v, s.w, x + (s.wide * k) / 2, y + s.high * k + 18, { size: 14, weight: 700, align: 'center' });
  text(v, s.h, x + s.wide * k + 10, y + (s.high * k) / 2 + 5, { size: 14, weight: 700 });
}

function slope(v: View, r: Rect, s: Extract<Sketch, { kind: 'slope' }>): void {
  const th = v.th;
  const k = Math.min((r.w - 80) / s.b, (r.h - 44) / s.h, 40);
  if (k < 3) return;
  const x = r.x + (r.w - s.b * k) / 2 - 16;
  const y = r.y + (r.h - s.h * k) / 2 + s.h * k - 8;
  polygon(v, [[x, y], [x + s.b * k, y], [x + s.b * k, y - s.h * k]], { fill: withAlpha(th.series[0]!, 0.14), stroke: th.text, width: 2 });
  for (let i = 1; i < s.b; i++) line(v, [x + i * k, y], [x + i * k, y - 5], th.text, 1);
  for (let j = 1; j < s.h; j++) line(v, [x + s.b * k, y - j * k], [x + s.b * k - 5, y - j * k], th.text, 1);
  line(v, [x, y], [x + s.b * k, y - s.h * k], th.series[1]!, 3);
  text(v, s.labelB, x + (s.b * k) / 2, y + 19, { size: 14, weight: 700, align: 'center' });
  text(v, s.labelH, x + s.b * k + 10, y - (s.h * k) / 2 + 5, { size: 14, weight: 700 });
}

/** Der Würfelkörper aus der Sonderrichtung. */
function cubes(v: View, r: Rect, n: number): void {
  const th = v.th;
  const list = penroseCubes(n).slice(0, -1);
  const pr = (p: V3) => project(p, MAGIC.yaw, MAGIC.pitch);
  const half = (p: V3, a: number, b: number, c: number): V3 => [p[0] + a / 2, p[1] + b / 2, p[2] + c / 2];
  const faces = (p: V3) => [
    { tone: 0.3, pts: [half(p, 1, -1, -1), half(p, 1, 1, -1), half(p, 1, 1, 1), half(p, 1, -1, 1)] },
    { tone: 0.55, pts: [half(p, -1, 1, -1), half(p, -1, 1, 1), half(p, 1, 1, 1), half(p, 1, 1, -1)] },
    { tone: 0.08, pts: [half(p, -1, -1, 1), half(p, 1, -1, 1), half(p, 1, 1, 1), half(p, -1, 1, 1)] },
  ];
  const all = list.flatMap((c) => faces(c).flatMap((f) => f.pts.map(pr)));
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  const k = Math.min((r.w - 20) / w, (r.h - 10) / h, 46);
  const ox = r.x + r.w / 2 - ((Math.max(...xs) + Math.min(...xs)) / 2) * k;
  const oy = r.y + r.h / 2 - ((Math.max(...ys) + Math.min(...ys)) / 2) * k;
  const draw = (c: V3) =>
    faces(c).forEach((f) => polygon(v, f.pts.map((p) => [ox + pr(p)[0] * k, oy + pr(p)[1] * k] as [number, number]), { fill: withAlpha(th.series[0]!, 0.15 + f.tone), stroke: th.text, width: 1 }));
  list.forEach(draw);
  chip(v, `n = ${n}`, r.x + r.w - 34, r.y + r.h - 14, { size: 13 });
}
