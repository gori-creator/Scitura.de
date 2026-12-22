/**
 * Ansicht „Üben“: Aufgabe mit Bild, Auswahlantworten zum Antippen oder Zahl
 * im Eingabefeld, danach der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, okColor, paragraph, text, wrap, type View } from './common';
import type { LayerTask } from './tasks';
import { drawTile, type ImageKey } from './tiles';

/** Bild je Aufgabenart. */
export const TASK_TILE: Record<number, ImageKey> = {
  1: 'umschlag',
  2: 'sortierfach',
  3: 'matroschka',
  4: 'hausnummern',
  5: 'einschreiben',
  6: 'postkarte',
  7: 'router',
  8: 'matroschka',
  9: 'briefwaage',
  10: 'briefwaage',
  11: 'lieferwagen',
  12: 'stoppuhr',
};

export interface QuizState {
  n: number;
  task: LayerTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
  hidden: boolean;
}

/** Zahl und Einheit bleiben in einer Zeile. */
const glue = (s: string): string => s.replace(/(\d) (B|ms|%)(?![\wäöü])/g, '$1\u00a0$2');

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const pad = 8;
  const { task } = s;
  const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const accent = task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  const wide = c.w >= 600 && !v.compact;
  const x = c.x + 14;
  const full = c.w - 28;
  let y = c.y + 12;
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (wide) text(v, score, c.x + c.w - 14, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 19;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 28;
  const solution = !s.hidden && (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2));
  const tile = TASK_TILE[task.kind] ?? 'umschlag';

  let w = full;
  if (wide) {
    const tw = Math.min(300, full * 0.34);
    drawTile(v, { x: x + full - tw, y, w: tw, h: Math.min(230, c.h - 90) }, tile);
    w = full - tw - 18;
  }

  y += paragraph(v, glue(task.question[v.lang]), x, y, w, { size: wide ? 15 : 13.5, weight: 500 }) + 8;
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 19;
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      const correct = solution && i === task.answer;
      const wrong = !s.hidden && s.verdict === 'wrong' && selected;
      const lines = wrap(v, o[v.lang], w - 66, 13.5);
      const rr: Rect = { x, y, w, h: Math.max(44, lines.length * 17 + 14) };
      const g = v.g;
      g.save();
      roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
      g.fillStyle = correct ? withAlpha(okColor(v), 0.18) : wrong ? withAlpha(badColor(v), 0.14) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
      g.fill();
      g.strokeStyle = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : withAlpha(v.th.text, 0.2);
      g.lineWidth = selected || correct ? 2 : 1;
      g.setLineDash(wrong ? [5, 3] : []);
      g.stroke();
      g.restore();
      text(v, String(i + 1), rr.x + 18, rr.y + rr.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 17, { size: 13.5, base: 'middle' }));
      if (correct) text(v, '✓', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: okColor(v), align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: badColor(v), align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rr.h + 6;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), x, y, w, { size: 12.5, color: v.th.muted }) + 6;
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() }), x, y + 14, { size: 16, weight: 700 });
      y += 26;
    }
  }

  y += 4;
  if (s.verdict) {
    const key = s.hidden ? 'qHidden' : s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid';
    const col = s.hidden || s.verdict === 'invalid' ? v.th.muted : s.verdict === 'ok' ? okColor(v) : badColor(v);
    const mark = s.hidden ? '' : s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(key), x, y, w, { size: 14, weight: 700, color: col }) + 4;
    if (solution) y += paragraph(v, glue(task.solution[v.lang]), x, y, w, { size: 13.5 }) + 6;
    else if (s.verdict === 'wrong' && !s.hidden) y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted }) + 6;
  }
  // Schmal: Das Bild füllt den freien Platz unter der Aufgabe
  if (!wide) {
    const room = c.y + c.h - 10 - y;
    if (room >= 80) drawTile(v, { x, y: y + 4, w: full, h: Math.min(170, room - 4) }, tile);
  }
}
