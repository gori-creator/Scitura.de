/** „Augensumme“: zwei Würfel, Häufigkeiten der Summen und 6 × 6 Möglichkeiten. */
import { textOn, withAlpha, type Rect } from '../../../sim-core';
import { sumWays } from './model';
import { box, card, chart, drawDie, label, line, type View } from './ui';

export interface SumState {
  /** Häufigkeit der Summen 2–12 (Index 0 = Summe 2) */
  counts: readonly number[];
  n: number;
  /** ausgewählte Summe */
  s: number;
  last: [number, number] | null;
  veiled: boolean;
}

export function drawSum(v: View, w: number, h: number, s: SumState): void {
  const th = v.th;
  const narrow = w < 700;
  const side = narrow ? w - 12 : Math.min(300, w * 0.36);
  const panelH = narrow ? Math.min(350, h * 0.53) : h - 12;
  const left: Rect = { x: 6, y: 6, w: narrow ? w - 12 : w - side - 18, h: narrow ? h - panelH - 16 : h - 12 };
  const panel: Rect = narrow ? { x: 6, y: left.y + left.h + 6, w: side, h: panelH } : { x: w - side - 6, y: 6, w: side, h: panelH };

  const inner = card(v, left, v.say(`Augensumme: ${v.fmt.num(s.n, 0)} Würfe mit zwei Würfeln`, `Sum of two dice: ${v.fmt.num(s.n, 0)} throws`));
  label(v, s.veiled ? v.say('Säulen: relative Häufigkeit', 'Bars: relative frequency') : v.say('Säulen: relative Häufigkeit · Striche: erwartet', 'Bars: relative frequency · marks: expected'), inner.x, inner.y + 9, inner.w, { size: 12, color: th.muted });
  const rel = s.counts.map((c) => (s.n ? c / s.n : 0));
  const max = Math.min(1, Math.max(0.2, Math.ceil(Math.max(...rel) * 10 + 0.5) / 10));
  const area: Rect = { x: inner.x, y: inner.y + 18, w: inner.w, h: inner.h - 20 };
  const a = chart(v, area, { x: [1.5, 12.5], y: [0, max], xTicks: [], yTicks: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.6, 0.8, 1].filter((t) => t <= max + 1e-9 && (max <= 0.3 || Math.round(t * 20) % 4 === 0)), yFmt: (y) => `${v.fmt.num(y * 100, 0)} %`, left: 40 });
  const slot = a.plot.w / 11;
  for (let sum = 2; sum <= 12; sum++) {
    const x = a.X(sum) - slot * 0.34;
    const bw = slot * 0.68;
    const sel = sum === s.s;
    const top = a.Y(rel[sum - 2]!);
    box(v, { x, y: top, w: bw, h: a.Y(0) - top }, 4, sel ? th.series[4]! : th.series[0]!);
    if (!s.veiled) line(v, a, [[sum - 0.4, sumWays(sum) / 36], [sum + 0.4, sumWays(sum) / 36]], th.series[2]!, 3);
    label(v, String(sum), a.X(sum), a.Y(0) + 15, slot, { size: 12.5, weight: sel ? 800 : 500, color: sel ? th.text : th.muted, align: 'center' });
    v.hit(`sum:${sum}`, { x: a.X(sum) - slot / 2, y: a.plot.y, w: slot, h: a.plot.h + 18 }, v.say(`Summe ${sum} auswählen`, `Select sum ${sum}`));
  }

  const p = card(v, panel, v.say('36 gleich wahrscheinliche Fälle', '36 equally likely cases'), th.series[4]!);
  const foot = 52;
  const cell = Math.max(2, Math.min(p.w / 7, (p.h - foot) / 7));
  const x0 = p.x + (p.w - cell * 7) / 2;
  const y0 = p.y;
  for (let i = 1; i <= 6; i++) {
    drawDie(v, x0 + i * cell + cell / 2, y0 + cell / 2, cell * 0.72, i, 0, false);
    drawDie(v, x0 + cell / 2, y0 + i * cell + cell / 2, cell * 0.72, i, 0, false);
  }
  for (let i = 1; i <= 6; i++)
    for (let j = 1; j <= 6; j++) {
      const sel = i + j === s.s;
      const last = s.last !== null && s.last[0] === j && s.last[1] === i;
      const r: Rect = { x: x0 + j * cell + 1, y: y0 + i * cell + 1, w: cell - 2, h: cell - 2 };
      box(v, r, 5, sel ? th.series[4]! : withAlpha(th.muted, 0.14), last ? th.text : undefined, 2.5);
      label(v, String(i + j), r.x + r.w / 2, r.y + r.h / 2 + 4.5, r.w, { size: Math.min(14, cell * 0.45), weight: sel ? 800 : 600, color: sel ? textOn(th.series[4]!, th) : th.text, align: 'center' });
    }
  const ways = sumWays(s.s);
  const y = y0 + 7 * cell + 18;
  const k = s.counts[s.s - 2] ?? 0;
  label(v, s.veiled ? v.say(`Summe ${s.s}: ? von 36 Fällen`, `Sum ${s.s}: ? of 36 cases`) : v.say(`Summe ${s.s}: ${ways} von 36 Fällen ≈ ${v.fmt.num((ways / 36) * 100, 1)} %`, `Sum ${s.s}: ${ways} of 36 cases ≈ ${v.fmt.num((ways / 36) * 100, 1)} %`), p.x + p.w / 2, y, p.w, { size: 14, weight: 800, align: 'center' });
  label(v, s.n ? v.say(`geworfen: ${v.fmt.num(k, 0)}-mal von ${v.fmt.num(s.n, 0)}`, `thrown: ${v.fmt.num(k, 0)} times of ${v.fmt.num(s.n, 0)}`) : v.say('Tippe eine Summe an.', 'Tap a sum.'), p.x + p.w / 2, y + 20, p.w, { size: 12.5, color: th.muted, align: 'center' });
}
