/**
 * Ansicht „Üben“: Aufgabe, Antworten zum Antippen oder Zahl im Eingabefeld,
 * danach der Lösungsweg mit Tabelle.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, grid, paragraph, text, wrap, type View } from './common';
import { columnNumbers } from './model';
import { drawTile } from './tiles';
import type { TransTask } from './tasks';

export interface QuizState {
  n: number;
  task: TransTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
  /** Aufgabenlink mit verdeckten Ergebnissen: kein Lösungsweg. */
  hidden: boolean;
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const pad = 8;
  const { task } = s;
  const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const accent = task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  const wide = !v.compact && c.w >= 600;
  const x = c.x + 14;
  const full = c.w - 28;
  const bottom = c.y + c.h - 10;
  let y = c.y + 12;
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 14, { size: wide ? 16 : 14.5, weight: 700 });
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (wide) text(v, score, c.x + c.w - 14, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 19;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 26;
  const solution = !s.hidden && (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2));
  const side = wide ? 240 : 0;
  const w = side ? full - side - 16 : full;
  const top = y;

  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 14, weight: 500, maxLines: 7 }) + 8;
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 19;
    const rowH = v.compact ? 46 : 38;
    // Schmal: mit Lösungsweg nur die gewählte und die richtige Antwort zeigen
    const short = !wide && solution;
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      if (short && !selected && i !== task.answer) return;
      const correct = solution && i === task.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const rr: Rect = { x, y, w, h: rowH };
      const g = v.g;
      g.save();
      roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
      g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.18) : wrong ? withAlpha(v.th.series[1]!, 0.14) : withAlpha(selected ? accent : v.th.text, selected ? 0.14 : 0.04);
      g.fill();
      g.strokeStyle = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : withAlpha(v.th.text, 0.2);
      g.lineWidth = selected || correct ? 2 : 1;
      g.setLineDash(wrong ? [5, 3] : []);
      g.stroke();
      g.restore();
      text(v, String(i + 1), rr.x + 16, rr.y + rr.h / 2 + 1, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
      const lines = wrap(v, o[v.lang], rr.w - 58, 14, 700, true).slice(0, 2);
      lines.forEach((ln, k) => text(v, ln, rr.x + 32, rr.y + rr.h / 2 + 1 + (k - (lines.length - 1) / 2) * 16, { size: 14, weight: 700, base: 'middle', mono: true }));
      if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 13, rr.y + rr.h / 2 + 1, { size: 16, weight: 700, color: correct ? v.th.series[2]! : v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rowH + 6;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), x, y, w, { size: 12.5, color: v.th.muted }) + 6;
    if (s.answer.trim()) y += paragraph(v, v.tr('qYour', { a: s.answer.trim() }), x, y, w, { size: 16, weight: 700 }) + 4;
  }

  if (s.verdict) {
    const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    y += 2 + paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 4;
    if (solution) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13.5, maxLines: wide ? 6 : 9 }) + 8;
    else if (s.verdict === 'wrong') y += paragraph(v, v.tr(s.hidden ? 'qHidden' : 'qAgain'), x, y, w, { size: 13, color: v.th.muted, maxLines: 3 }) + 8;
  }

  const picture = solution ? task.picture : undefined;
  const drawPicture = (px: number, py: number, pw: number, ph: number): number => {
    if (!picture) return 0;
    const plain = picture.plain[v.lang];
    const word = picture.word?.[v.lang];
    const heads = word ? [[...word], columnNumbers(word).map(String)] : undefined;
    const a = picture.a[v.lang];
    const need = a.rows * 17 + (heads ? 34 : 0);
    if (ph < need) return 0;
    const onlyShape = task.kind === 3 || task.kind === 11;
    return grid(v, px, py, pw, a, { grid: onlyShape ? a.cells.map(() => '•') : [...plain], read: [], current: null }, { heads, maxH: ph, maxCell: 26 });
  };

  if (side) {
    const sx = x + w + 16;
    const h = drawPicture(sx, top, side, bottom - top - 150);
    const ty = top + (h ? h + 12 : 0);
    drawTile(v, { x: sx, y: ty, w: side, h: Math.min(180, bottom - ty) }, task.tile);
    if (bottom - y >= 90) drawTile(v, { x, y: bottom - Math.min(130, bottom - y), w, h: Math.min(130, bottom - y) }, task.kind % 2 ? 'uhr' : 'perlen');
    return;
  }
  y += drawPicture(x, y, full, bottom - y) + 6;
  if (bottom - y >= 80) {
    const h = Math.min(170, bottom - y);
    drawTile(v, { x, y: bottom - h, w: full, h }, task.tile);
  }
}
