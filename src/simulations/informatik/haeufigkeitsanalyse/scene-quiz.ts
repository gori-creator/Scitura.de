/**
 * Ansicht „Üben“: Aufgabe mit Bild, Auswahlantworten zum Antippen oder Zahl im
 * Eingabefeld, danach der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, paragraph, text, wrap, type View } from './common';
import type { FreqTask } from './tasks';
import { drawTile, type ImageKey } from './tiles';

/** Bild je Aufgabenart. */
export const TASK_TILE: Record<number, ImageKey> = { 1: 'striche', 2: 'notiz', 3: 'buch', 4: 'zeitung', 5: 'brief', 6: 'umschlag', 7: 'setzkasten', 8: 'detektiv', 9: 'lupe', 10: 'bund', 11: 'tastatur', 12: 'steine' };

export interface QuizState {
  n: number;
  task: FreqTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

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
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);

  let w = full;
  const tw = 210;
  const tileBottom = y + 176;
  if (wide) {
    drawTile(v, { x: x + full - tw, y, w: tw, h: 170 }, TASK_TILE[task.kind]!);
    w = full - tw - 18;
  }
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15.5 : 14, weight: 500, maxLines: 8 }) + 8;
  if (task.show) {
    const lines = wrap(v, task.show[v.lang], w - 20, 15, 700, true);
    const h = lines.length * 21 + 14;
    const g = v.g;
    g.save();
    roundRect(g, x, y, w, h, 8);
    g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.045);
    g.fill();
    g.restore();
    lines.forEach((ln, i) => text(v, ln, x + 10, y + 24 + i * 21, { size: 15, weight: 700, mono: true }));
    y += h + 8;
  }
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 19;
    const rowH = v.compact ? 46 : 40;
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      const correct = solution && i === task.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const g = v.g;
      const lines = wrap(v, o[v.lang], w - 60, 13.5, 400, task.mono);
      const rr: Rect = { x, y, w, h: Math.max(rowH, lines.length * 18 + 12) };
      g.save();
      roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
      g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.18) : wrong ? withAlpha(v.th.series[1]!, 0.14) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
      g.fill();
      g.strokeStyle = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : withAlpha(v.th.text, 0.2);
      g.lineWidth = selected || correct ? 2 : 1;
      g.setLineDash(wrong ? [5, 3] : []);
      g.stroke();
      g.restore();
      text(v, String(i + 1), rr.x + 18, rr.y + rr.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 17, { size: 13.5, base: 'middle', mono: task.mono }));
      if (correct) text(v, '✓', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[2]!, align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rr.h + 6;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 6;
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() }), x, y + 14, { size: 16, weight: 700, mono: true });
      y += 26;
    }
  }

  if (wide) y = Math.max(y, tileBottom);
  const bottom = c.y + c.h - 8;
  if (s.verdict) {
    const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), x, y + 2, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 6;
    if (solution) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13.5, color: v.th.muted, maxLines: Math.max(2, Math.floor((bottom - y) / 18)) }) + 4;
    else if (s.verdict === 'wrong') y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted, maxLines: 3 }) + 4;
  }
  // zweites Bild, nie dasselbe wie das erste
  const own = TASK_TILE[task.kind]!;
  const extra: ImageKey = task.kind <= 6 ? 'steine' : own === 'lupe' || own === 'detektiv' ? 'notiz' : own === 'steine' ? 'buch' : 'lupe';
  if (!wide && bottom - y >= 120) {
    const h = Math.min(230, bottom - y - 12);
    drawTile(v, { x, y: y + 8, w: full, h }, TASK_TILE[task.kind]!);
    const rest = bottom - (y + 8 + h) - 8;
    if (rest >= 130) drawTile(v, { x, y: y + 16 + h, w: full, h: Math.min(200, rest - 4) }, extra);
  }
  else if (wide && bottom - y >= 150) drawTile(v, { x, y: y + 10, w: full, h: Math.min(170, bottom - y - 16) }, extra);
}
