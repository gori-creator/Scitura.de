/**
 * Suchbaum als eingerückte Liste: Jede Zeile ist ein Ziel, ein passender Fakt
 * oder eine versuchte Regel. Linien stehen nur im Einzug, nie unter Text.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { accentColor, badColor, box, fit, mainColor, okColor, text, type View } from './common';
import { formula, type Show } from './kb';
import { rowStates, type BackwardResult, type Row, type Step } from './model';

export const ROW_H = 21;

export function rowText(v: View, r: Row, s: Show): string {
  if (r.kind === 'fact') return v.tr('tFact', { a: formula(r.lit, s) });
  if (r.kind === 'rule') return v.tr('tRule', { n: r.rule });
  if (r.kind === 'cut') return v.tr('tCut', { n: r.rule });
  return `${formula(r.lit, s)}?`;
}

/** Ein Satz zum aktuellen Schritt (auch zum Vorlesen). */
export function stepText(v: View, res: BackwardResult, at: number, s: Show): string {
  const step: Step | undefined = res.steps[at];
  if (!step) return '';
  const row = res.rows[step.row]!;
  const goal = formula(row.lit, s);
  if (step.type === 'call') return v.tr('sCall', { a: goal });
  if (step.type === 'fact') return v.tr('sFact', { a: goal });
  if (step.type === 'try') return v.tr('sTry', { n: row.rule, a: goal });
  if (step.type === 'exit') return v.tr('sExit', { a: goal });
  if (step.type === 'fail') return v.tr(row.kind === 'rule' ? 'sFailRule' : 'sFail', { a: goal, n: row.rule });
  if (step.type === 'cut') return v.tr('sCut', { n: row.rule });
  const answer = res.solutions[step.found - 1];
  return v.tr('sSolution', { n: step.found, a: answer ? formula(answer, s) : '' });
}

/** Zeichnet den Ausschnitt um die aktuelle Zeile; antippen springt an diese Stelle. */
export function drawTrace(v: View, r: Rect, res: BackwardResult, at: number, s: Show): void {
  box(v, r);
  const { visible, states } = rowStates(res, at);
  const rows = res.rows.slice(0, visible);
  if (!rows.length) return;
  let cur = res.steps[at]!.row;
  if (res.steps[at]!.type === 'solution') cur = rows.length - 1;
  const n = Math.max(1, Math.floor((r.h - 26) / ROW_H));
  const first = Math.max(0, Math.min(rows.length - n, cur - Math.floor(n * 0.65)));
  const shown = rows.slice(first, first + n);
  const deepest = Math.max(1, ...rows.map((x) => x.indent));
  const step = Math.min(v.compact ? 12 : 18, Math.max(3, (r.w - 215) / deepest));
  const x0 = r.x + 8;
  const g = v.g;
  const top = r.y + 4;
  shown.forEach((row, i) => {
    const y = top + i * ROW_H;
    const x = x0 + row.indent * step;
    const state = states.get(row.id) ?? 'open';
    const col = row.kind === 'cut' ? accentColor(v) : state === 'ok' ? okColor(v) : state === 'fail' ? badColor(v) : mainColor(v);
    if (row.id === cur) {
      g.save();
      g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.26 : 0.14);
      g.fillRect(r.x + 2, y, r.w - 4, ROW_H);
      g.restore();
    }
    if (row.parent >= 0 && step >= 6) {
      const px = x0 + res.rows[row.parent]!.indent * step + 4;
      g.save();
      g.strokeStyle = withAlpha(v.th.text, 0.3);
      g.lineWidth = 1;
      g.beginPath();
      // Senkrecht vom Elternknoten (höchstens bis zum Rand des Ausschnitts), dann waagrecht
      const up = row.parent >= first ? top + (row.parent - first) * ROW_H + ROW_H - 4 : top;
      g.moveTo(px, up);
      g.lineTo(px, y + ROW_H / 2);
      g.lineTo(x - 2, y + ROW_H / 2);
      g.stroke();
      g.restore();
    }
    const mark = row.kind === 'cut' ? '⛔' : state === 'ok' ? '✓' : state === 'fail' ? '✗' : '…';
    text(v, row.kind === 'cut' ? '!' : mark, x + 6, y + ROW_H / 2 + 0.5, { size: 13, weight: 700, color: col, align: 'center', base: 'middle' });
    fit(v, rowText(v, row, s), x + 16, y + ROW_H / 2 + 0.5, r.x + r.w - x - 22, {
      size: 12.5,
      mono: row.kind === 'goal',
      weight: row.kind === 'goal' ? 600 : 400,
      color: row.kind === 'goal' ? v.th.text : col,
      base: 'middle',
    });
  });
  // Unten steht, welcher Ausschnitt zu sehen ist
  const foot = v.tr('tRows', { a: first + 1, b: first + shown.length, n: rows.length });
  text(v, foot, r.x + r.w - 8, r.y + r.h - 7, { size: 12, color: v.th.muted, align: 'right' });
}
