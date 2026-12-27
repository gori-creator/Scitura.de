/** „Absolut oder relativ?“: Abstand der Anzahl wächst, Abstand der relativen Häufigkeit schrumpft. */
import { withAlpha, type Rect } from '../../../sim-core';
import { gaps } from './model';
import { drawStill } from './scene-table';
import { card, chart, glue, label, line, para, ticks, type View } from './ui';

export interface GapState {
  /** laufende Trefferzahlen der hervorgehobenen Reihe */
  main: Int32Array;
  /** weitere Reihen (blass) */
  others: readonly Int32Array[];
  total: number;
  shown: number;
  nr: number;
}

const sample = (k: Int32Array, upto: number, steps: number, f: (k: number, n: number) => number): [number, number][] => {
  const out: [number, number][] = [];
  let prev = 0;
  for (let i = 0; i <= steps; i++) {
    const n = Math.max(1, Math.round((upto * i) / steps));
    if (n === prev) continue;
    prev = n;
    out.push([n, f(k[n - 1]!, n)]);
  }
  return out;
};

export function drawGap(v: View, w: number, h: number, s: GapState): void {
  const th = v.th;
  const narrow = w < 700;
  const side = narrow ? w : Math.min(280, w * 0.33);
  const cardH = narrow ? Math.min(200, h * 0.3) : h;
  const left: Rect = { x: 6, y: 6, w: narrow ? w - 12 : w - side - 12, h: (narrow ? h - cardH : h) - 12 };
  const top: Rect = { ...left, h: (left.h - 8) / 2 };
  const bottom: Rect = { x: left.x, y: top.y + top.h + 8, w: left.w, h: top.h };
  const total = s.total;
  const shown = Math.max(0, Math.min(total, s.shown));
  const steps = Math.max(60, Math.round(left.w));
  const xTicks = ticks(total, narrow ? 4 : 5).filter((t) => t <= total);

  // oben: k − n/2
  const inner1 = card(v, top, v.say('Abstand der Anzahl: Kopf − n : 2', 'Gap in the count: heads − n ÷ 2'), th.series[1]!);
  let maxAbs = 1.2 * Math.sqrt(total);
  for (const series of [s.main, ...s.others]) for (let n = 1; n <= total; n += Math.max(1, Math.floor(total / 600))) maxAbs = Math.max(maxAbs, Math.abs(series[n - 1]! - n / 2));
  const yt = ticks(maxAbs, 2);
  const step = yt[1] ?? maxAbs;
  const m1 = Math.ceil(maxAbs / step) * step;
  const t1 = [-m1, -m1 / 2, 0, m1 / 2, m1];
  const a1 = chart(v, inner1, { x: [0, total], y: [-m1, m1], xTicks, yTicks: t1, yFmt: (y) => v.fmt.num(y, 1), left: 46 });
  // bottom: k/n − 0,5
  const inner2 = card(v, bottom, v.say('Relative Häufigkeit von Kopf: k : n', 'Relative frequency of heads: k ÷ n'), th.series[0]!);
  const m2 = total <= 100 ? 0.4 : total <= 1000 ? 0.2 : total <= 10000 ? 0.1 : 0.04;
  const a2 = chart(v, inner2, { x: [0, total], y: [0.5 - m2, 0.5 + m2], xTicks, yTicks: [0.5 - m2, 0.5 - m2 / 2, 0.5, 0.5 + m2 / 2, 0.5 + m2], yFmt: (y) => v.fmt.num(y, 2), left: 46 });

  // 95-%-Bereiche: ±0,98·√n bzw. ±0,98/√n
  const env = (f: (n: number) => number) => Array.from({ length: 121 }, (_, i) => Math.max(1, (total * i) / 120)).map((n): [number, number] => [n, f(n)]);
  for (const sign of [1, -1]) {
    line(v, a1, env((n) => sign * 0.98 * Math.sqrt(n)), th.series[2]!, 1.8, [6, 4]);
    line(v, a2, env((n) => 0.5 + (sign * 0.98) / Math.sqrt(n)), th.series[2]!, 1.8, [6, 4]);
  }
  line(v, a1, [[0, 0], [total, 0]], th.axis, 1.4);
  line(v, a2, [[0, 0.5], [total, 0.5]], th.axis, 1.4);
  if (shown > 0) {
    for (const o of s.others) {
      line(v, a1, sample(o, shown, steps, (k, n) => k - n / 2), withAlpha(th.muted, 0.35), 1);
      line(v, a2, sample(o, shown, steps, (k, n) => k / n), withAlpha(th.muted, 0.35), 1);
    }
    line(v, a1, sample(s.main, shown, steps * 2, (k, n) => k - n / 2), th.series[1]!, 2.4);
    line(v, a2, sample(s.main, shown, steps * 2, (k, n) => k / n), th.series[0]!, 2.4);
  }

  // Zahlen an festen Stellen derselben Reihe
  const side_: Rect = narrow ? { x: 6, y: h - cardH - 2, w: w - 12, h: cardH - 4 } : { x: w - side, y: 6, w: side - 6, h: h - 12 };
  const inner = card(v, side_, v.say(`Abstände, Reihe Nr. ${s.nr}`, `Gaps, series no. ${s.nr}`), th.series[2]!);
  const marks = [10, 100, 1000, 10000, 100000].filter((n) => n <= total);
  const cols = [0.02, 0.36, 0.69];
  const head = [v.say('Würfe n', 'throws n'), v.say('Anzahl', 'count'), v.say('relativ', 'relative')];
  head.forEach((t, i) => label(v, t, inner.x + cols[i]! * inner.w, inner.y + 12, inner.w * 0.32, { size: 11.5, weight: 700, color: th.muted }));
  const rh = Math.min(28, (inner.h - 20) / marks.length);
  marks.forEach((n, i) => {
    const y = inner.y + 18 + i * rh + rh * 0.6;
    const done = shown >= n;
    const g = gaps(done ? s.main[n - 1]! : 0, n);
    label(v, v.fmt.num(n, 0), inner.x + cols[0]! * inner.w, y, inner.w * 0.3, { size: 13.5, weight: 700 });
    label(v, done ? v.fmt.num(g.abs, 0) : '…', inner.x + cols[1]! * inner.w, y, inner.w * 0.3, { size: 14, weight: 800, color: th.series[1]! });
    label(v, done ? v.fmt.num(g.rel, 4) : '…', inner.x + cols[2]! * inner.w, y, inner.w * 0.3, { size: 14, weight: 800, color: th.series[0]! });
  });
  const after = inner.y + 26 + marks.length * rh;
  const rest = inner.y + inner.h - after;
  if (!narrow && rest > 60) {
    let y = after + 6;
    y += para(v, v.say('Grau: andere Münzreihen. Grün gestrichelt: hier liegen etwa 95 % aller Reihen.', 'Grey: other coin series. Green dashed: about 95 % of all series lie inside.'), inner.x, y, inner.w, { size: 12.5, color: th.muted }) + 10;
    y += para(v, glue(v.say('Oben wird der Trichter breiter (etwa wie √n), unten enger (etwa wie 1 : √n). Nichts „gleicht sich aus“: Ein Vorsprung bleibt, er fällt nur weniger ins Gewicht.', 'At the top the funnel widens (roughly like √n), at the bottom it narrows (roughly like 1 ÷ √n). Nothing “evens out”: a lead remains, it just matters less.')), inner.x, y, inner.w, { size: 13.5, weight: 600, maxH: inner.y + inner.h - y }) + 12;
    const last = Array.from({ length: 6 }, (_, i) => (shown - 6 + i >= 0 ? (s.main[shown - 6 + i]! - (s.main[shown - 7 + i] ?? 0) ? 0 : 1) : 0));
    if (shown >= 6) drawStill(v, { x: inner.x, y, w: inner.w, h: Math.min(170, inner.y + inner.h - y) }, { exp: 'coin', outcomes: last }, v.say('die letzten 6 Würfe', 'the last 6 tosses'));
  }
}
