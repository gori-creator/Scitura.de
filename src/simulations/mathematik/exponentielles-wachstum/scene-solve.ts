/** „Wann ist es so weit?“: a · bᵗ = z mit Logarithmus Zeile für Zeile oder durch Probieren. */
import { withAlpha, type Rect } from '../../../sim-core';
import { growthFactor, probeRows, solveTarget, type ProbeRow } from './model';
import { card, label, para, type View } from './ui';

export interface SolveState {
  a: number;
  p: number;
  z: number;
  method: 'log' | 'probe';
}

export interface SolveLine {
  left: string;
  note: string;
}

/** Rechenweg mit Logarithmus; `veil` lässt das Ergebnis offen. */
export function solveLines(v: Pick<View, 'fmt' | 'say'>, s: SolveState, veil: boolean): SolveLine[] {
  const b = v.fmt.num(growthFactor(s.p), 4);
  const q = v.fmt.num(s.z / s.a, 4);
  const sol = solveTarget(s.a, s.p, s.z);
  const times = v.say('·', '×');
  const t = veil ? '?' : v.fmt.num(sol.t, 2);
  return [
    { left: `${v.fmt.num(s.a, 0)} ${times} ${b}ᵗ = ${v.fmt.num(s.z, 2)}`, note: v.say('| durch a teilen', '| divide by a') },
    { left: `${b}ᵗ = ${q}`, note: v.say('| logarithmieren', '| take the logarithm') },
    { left: `t ${times} lg ${b} = lg ${q}`, note: v.say('| durch lg b teilen', '| divide by lg b') },
    { left: `t = lg ${q} : lg ${b} ≈ ${t}`, note: '' },
  ];
}

export function solveAnswer(v: Pick<View, 'fmt' | 'say'>, s: SolveState, veil: boolean): string {
  const sol = solveTarget(s.a, s.p, s.z);
  if (sol.status === 'never') return v.say('b = 1: Der Wert ändert sich nie. Keine Lösung.', 'b = 1: the value never changes. No solution.');
  if (sol.status === 'start') return v.say('Der Zielwert ist der Anfangswert: t = 0.', 'The target is the initial value: t = 0.');
  if (sol.status === 'past') {
    return s.p > 0
      ? v.say('Der Zielwert liegt unter dem Anfangswert. Er wird ab jetzt nie erreicht (t wäre negativ).', 'The target is below the initial value. It is never reached from now on (t would be negative).')
      : v.say('Der Zielwert liegt über dem Anfangswert. Bei einer Abnahme wird er nie erreicht.', 'The target is above the initial value. With decay it is never reached.');
  }
  if (veil) return v.say('Antwort: ?', 'Answer: ?');
  return v.say(`Antwort: nach etwa ${v.fmt.num(sol.t, 2)} Schritten. Nach ${sol.whole} ganzen Schritten ist ${v.fmt.num(s.z, 2)} erreicht.`, `Answer: after about ${v.fmt.num(sol.t, 2)} steps. After ${sol.whole} whole steps ${v.fmt.num(s.z, 2)} is reached.`);
}

function rows(v: View, x: number, y: number, w: number, list: ProbeRow[], z: number, rowH: number, digits: number): number {
  const g = v.g;
  list.forEach((r, i) => {
    const yy = y + i * rowH;
    if (r.reached) {
      g.fillStyle = withAlpha(v.th.series[2]!, 0.18);
      g.fillRect(x, yy, w, rowH);
    }
    const base = yy + rowH - 5;
    label(v, `t = ${v.fmt.num(r.t, digits)}`, x + 6, base, w * 0.3, { size: 13 });
    label(v, v.veiled ? '?' : v.fmt.num(r.value, r.value < 100 ? 2 : 1), x + w * 0.62, base, w * 0.3, { size: 13, weight: 700, align: 'right' });
    label(v, v.veiled ? '?' : r.value >= z ? `≥ ${v.fmt.num(z, 0)}` : `< ${v.fmt.num(z, 0)}`, x + w * 0.66, base, w * 0.33, { size: 13, color: v.th.muted });
  });
  return list.length * rowH;
}

export function drawSolve(v: View, r: Rect, s: SolveState): void {
  const th = v.th;
  const g = v.g;
  const inner = card(v, r, v.say('Wann ist es so weit?', 'When will it happen?'), th.series[2]);
  const sol = solveTarget(s.a, s.p, s.z);
  const times = v.say('·', '×');
  let y = inner.y;
  y += para(v, `${v.fmt.num(s.a, 0)} ${times} ${v.fmt.num(growthFactor(s.p), 4)}ᵗ = ${v.fmt.num(s.z, 2)}`, inner.x, y, inner.w, { size: 18, weight: 700, color: th.series[0]! }) + 4;
  const answer = solveAnswer(v, s, v.veiled);
  if (sol.status !== 'ok') {
    para(v, answer, inner.x, y + 4, inner.w, { size: 14, weight: 700 });
    return;
  }
  const bottom = inner.y + inner.h;
  if (s.method === 'log') {
    const lines = solveLines(v, s, v.veiled);
    const rowH = Math.min(v.compact ? 48 : 70, (bottom - y - 70) / lines.length);
    lines.forEach((line, i) => {
      const yy = y + i * rowH;
      const last = i === lines.length - 1;
      g.fillStyle = withAlpha(last ? th.series[4]! : th.text, last ? 0.14 : i % 2 ? 0.03 : 0.06);
      g.fillRect(inner.x, yy + 2, inner.w, rowH - 3);
      label(v, `${i + 1}`, inner.x + 6, yy + rowH / 2 + 5, 14, { size: 12, color: th.muted });
      const stacked = rowH >= 40 || !line.note;
      label(v, line.left, inner.x + 24, yy + (stacked && line.note ? rowH / 2 - 2 : rowH / 2 + 5), inner.w - 28, { size: 15, weight: last ? 700 : 500 });
      if (line.note) {
        if (stacked) label(v, line.note, inner.x + 24, yy + rowH / 2 + 15, inner.w - 28, { size: 12, color: th.muted });
        else label(v, line.note, inner.x + inner.w - 6, yy + rowH / 2 + 5, inner.w * 0.34, { size: 11.5, color: th.muted, align: 'right' });
      }
    });
    y += lines.length * rowH + 8;
  } else {
    const probe = probeRows(s.a, s.p, s.z);
    const total = probe.whole.length + probe.tenth.length;
    const rowH = Math.max(15, Math.min(28, (bottom - y - 100) / total));
    label(v, v.say('1. Ganze Schritte probieren', '1. Try whole steps'), inner.x, y + 13, inner.w, { size: 12.5, weight: 700, color: th.muted });
    y += 18;
    y += rows(v, inner.x, y, inner.w, probe.whole, s.z, rowH, 0) + 4;
    label(v, v.say('2. Genauer: in Zehnteln', '2. More precisely: in tenths'), inner.x, y + 13, inner.w, { size: 12.5, weight: 700, color: th.muted });
    y += 18;
    y += rows(v, inner.x, y, inner.w, probe.tenth, s.z, rowH, 1) + 6;
  }
  para(v, answer, inner.x, Math.min(y, bottom - 52), inner.w, { size: 14, weight: 700, maxLines: 3 });
}
