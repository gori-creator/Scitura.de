/**
 * Ansicht „Üben“: Aufgabe mit Foto, Auswahlantworten zum Antippen oder Zahl
 * im Eingabefeld, danach der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, paragraph, text, wrap, type View } from './common';
import type { OtpTask } from './tasks';
import { drawTile, type ImageKey } from './tiles';

const TASK_TILE: Record<number, ImageKey> = { 1: 'schalter', 2: 'wuerfel', 3: 'umschlag', 4: 'schalter', 5: 'muenze', 6: 'block', 7: 'bund', 8: 'brief', 9: 'muenze', 10: 'abreissblock', 11: 'becher', 12: 'koffer' };

export interface QuizState {
  n: number;
  task: OtpTask;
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
  y += 30;
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);
  const tileW = wide ? 210 : 0;
  const w = full - tileW - (wide ? 18 : 0);
  if (wide) drawTile(v, { x: x + full - tileW, y, w: tileW, h: Math.min(240, c.y + c.h - 12 - y) }, TASK_TILE[task.kind]!);

  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 16 : 14, weight: 500, maxLines: 8 }) + 10;
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 19;
    const rowH = v.compact ? 46 : 52;
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      const correct = solution && i === task.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const rr: Rect = { x, y, w, h: rowH };
      const g = v.g;
      g.save();
      roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
      g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.18) : wrong ? withAlpha(v.th.series[1]!, 0.14) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
      g.fill();
      g.strokeStyle = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : withAlpha(v.th.text, 0.2);
      g.lineWidth = selected || correct ? 2 : 1;
      g.setLineDash(wrong ? [5, 3] : []);
      g.stroke();
      g.restore();
      text(v, String(i + 1), rr.x + 16, rr.y + rr.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
      const size = 13.5;
      const lines = wrap(v, o[v.lang], rr.w - 56, size, 400, task.mono);
      const max = lines.length > 2 ? 3 : 2;
      const lh = lines.length > 2 ? 14 : 17;
      const fs = lines.length > 2 ? 12 : size;
      const shown = (lines.length > 2 ? wrap(v, o[v.lang], rr.w - 56, fs, 400, task.mono) : lines).slice(0, max);
      shown.forEach((ln, k) => text(v, ln, rr.x + 32, rr.y + rr.h / 2 + (k - (shown.length - 1) / 2) * lh, { size: fs, base: 'middle', mono: task.mono }));
      if (correct) text(v, '✓', rr.x + rr.w - 12, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[2]!, align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 12, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rowH + 6;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), x, y, w, { size: 12.5, color: v.th.muted }) + 6;
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() }), x, y + 14, { size: 17, weight: 700, mono: true });
      y += 30;
    }
  }

  const bottom = c.y + c.h - 10;
  if (s.verdict) {
    const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 4;
    if (solution) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13.5, color: v.th.muted, maxLines: Math.max(3, Math.floor((bottom - y) / 19)) }) + 6;
    else if (s.verdict === 'wrong') y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted, maxLines: 2 }) + 6;
  }
  if (!wide && bottom - y > 110) drawTile(v, { x, y, w: full, h: Math.min(230, bottom - y) }, TASK_TILE[task.kind]!);
}
