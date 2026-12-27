/** „Prozent und Faktor“: Säulen, die Schritt für Schritt mit b = 1 + p/100 multipliziert werden. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chainValues, growthFactor, totalChange, undoPercent } from './model';
import { superscript } from './scene-fold';
import { box3d, card, label, para, type View } from './ui';

export interface FactorState {
  mode: 'zwei' | 'oft';
  start: number;
  p1: number;
  p2: number;
  steps: number;
  /** Sichtbare Schritte */
  shown: number;
}

export const changesOf = (s: FactorState): number[] => (s.mode === 'zwei' ? [s.p1, s.p2] : Array.from({ length: s.steps }, () => s.p1));

const val = (v: Pick<View, 'fmt'>, x: number) => v.fmt.num(x, x < 100 ? 2 : x < 1000 ? 1 : 0);

export function factorSummary(v: Pick<View, 'fmt' | 'say'>, s: FactorState): { factor: string; total: string; wrong: string; undo: string } {
  const changes = changesOf(s);
  const total = totalChange(changes);
  const pc = (p: number, d = 2) => `${v.fmt.signed(p, d)} %`;
  const b1 = v.fmt.num(growthFactor(s.p1), 4);
  const factor =
    s.mode === 'zwei'
      ? `${b1} ${v.say('·', '×')} ${v.fmt.num(growthFactor(s.p2), 4)} = ${v.fmt.num(growthFactor(s.p1) * growthFactor(s.p2), 4)}`
      : `${b1}${superscript(s.steps)} ≈ ${v.fmt.num(growthFactor(s.p1) ** s.steps, 4)}`;
  const naive = s.mode === 'zwei' ? s.p1 + s.p2 : s.p1 * s.steps;
  const wrong = s.mode === 'zwei' ? `${pc(s.p1, 0)} ${pc(s.p2, 0)} = ${pc(naive, 0)}` : `${s.steps} ${v.say('·', '×')} ${s.p1 < 0 ? `(${pc(s.p1, 0)})` : pc(s.p1, 0).replace('+', '')} = ${pc(naive, 0)}`;
  return {
    factor,
    total: pc(total),
    wrong,
    undo: s.p1 === -100 ? '–' : pc(undoPercent(s.p1)),
  };
}

export function drawFactor(v: View, r: Rect, s: FactorState): void {
  const th = v.th;
  const g = v.g;
  const inner = card(v, r, v.say('Prozent und Faktor', 'Percent and factor'), th.series[0]);
  const changes = changesOf(s);
  const values = chainValues(s.start, changes);
  const shown = Math.min(s.shown, changes.length);
  const linear = s.mode === 'oft' ? values.map((_, k) => Math.max(0, s.start * (1 + (k * s.p1) / 100))) : null;
  const max = Math.max(...values, ...(linear ?? []), 1e-9);
  const textH = v.compact ? 150 : 112;
  const top = inner.y + 30;
  const base = inner.y + inner.h - textH - 22;
  const H = Math.max(30, base - top);
  const colW = (inner.w - 8) / values.length;
  const d = Math.min(12, colW * 0.2);
  const w = Math.min(96, colW * (linear ? 0.62 : 0.5));
  box3d(v, inner.x + 2, base, inner.w - 14, 7, 9, th.muted);
  values.forEach((value, i) => {
    const x = inner.x + 4 + i * colW + (colW - w) / 2 - d / 2;
    const h = Math.max(2, (value / max) * H);
    const visible = i <= shown;
    g.save();
    if (!visible) g.globalAlpha = 0.2;
    box3d(v, x, base - h, w, h, d, i === 0 ? th.muted : th.series[0]!);
    // Änderung gegenüber der vorigen Säule
    if (i > 0 && s.mode === 'zwei' && visible) {
      const prev = (values[i - 1]! / max) * H;
      const up = value >= values[i - 1]!;
      g.fillStyle = withAlpha(up ? th.series[2]! : th.series[1]!, 0.55);
      if (up) g.fillRect(x, base - h, w, h - prev);
      else {
        g.strokeStyle = th.series[1]!;
        g.setLineDash([4, 3]);
        g.strokeRect(x, base - prev, w, prev - h);
        g.setLineDash([]);
        g.fillRect(x, base - prev, w, prev - h);
      }
    }
    g.restore();
    if (linear) {
      const ly = base - (linear[i]! / max) * H;
      g.fillStyle = th.series[1]!;
      g.fillRect(x - 2, ly - 1.5, w + 4, 3);
    }
    if (visible) {
      const every = values.length > 8 && colW < 44 ? 2 : 1;
      if (i % every === 0 || i === values.length - 1) {
        const text = v.veiled && i > 0 ? '?' : val(v, value);
        label(v, text, x + w / 2 + d / 2, base - h - d * 0.6 - 5, colW * every - 2, { size: 13, weight: 700, align: 'center' });
      }
    }
    const name = s.mode === 'oft' ? String(i) : i === 0 ? v.say('Start', 'start') : v.say(`nach ${v.fmt.signed(changes[i - 1]!, 0)} %`, `after ${v.fmt.signed(changes[i - 1]!, 0)} %`);
    label(v, name, inner.x + 4 + i * colW + colW / 2, base + 22, colW - 2, { size: 12, align: 'center', color: th.muted });
  });
  // Faktor-Pfeile zwischen den Säulen
  if (s.mode === 'zwei') {
    changes.forEach((p, i) => {
      if (i >= shown) return;
      const x = inner.x + 4 + (i + 1) * colW;
      const text = `${v.say('·', '×')} ${v.fmt.num(growthFactor(p), 4)}`;
      g.font = `700 14px ${th.font}`;
      const bw = Math.min(colW * 0.9, g.measureText(text).width + 18);
      g.fillStyle = withAlpha(th.series[3]!, 0.18);
      roundRect(g, x - bw / 2, inner.y + 2, bw, 24, 12);
      g.fill();
      label(v, `${text} →`, x, inner.y + 19, bw, { size: 14, weight: 700, align: 'center', color: th.series[3]! });
    });
  } else {
    label(v, v.say(`Jede Säule: · ${v.fmt.num(growthFactor(s.p1), 4)}   Striche: linear`, `Each bar: × ${v.fmt.num(growthFactor(s.p1), 4)}   marks: linear`), inner.x + inner.w / 2, inner.y + 14, inner.w, { size: 12.5, color: th.muted, align: 'center' });
  }
  const sum = factorSummary(v, s);
  let y = base + 36;
  const x = inner.x + 2;
  const width = inner.w - 4;
  const veil = v.veiled || shown < changes.length;
  y += para(v, v.say(`Gesamtfaktor: ${veil ? '?' : sum.factor}`, `Overall factor: ${veil ? '?' : sum.factor}`), x, y, width, { size: 14, weight: 700 }) + 2;
  y += para(v, v.say(`Gesamte Änderung: ${veil ? '?' : sum.total}`, `Overall change: ${veil ? '?' : sum.total}`), x, y, width, { size: 16, weight: 700, color: th.series[2]! }) + 2;
  y += para(v, v.say(`Falsch wäre: ${sum.wrong}. Prozente addiert man nicht.`, `Wrong would be: ${sum.wrong}. Do not add percentages.`), x, y, width, { size: 13, color: th.series[1]! }) + 2;
  if (s.mode === 'zwei' && !v.veiled) para(v, v.say(`Um ${v.fmt.signed(s.p1, 0)} % rückgängig zu machen, braucht man ${sum.undo}.`, `To undo ${v.fmt.signed(s.p1, 0)} % you need ${sum.undo}.`), x, y, width, { size: 13 });
}
