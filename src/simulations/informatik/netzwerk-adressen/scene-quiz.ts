/**
 * Ansicht „Üben“: Aufgabe mit Bild, Tabelle und Antworten zum Antippen oder
 * Zahl im Eingabefeld, danach der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, okColor, paragraph, table, text, wrap, type View } from './common';
import type { NetTask } from './tasks';
import { drawTile } from './tiles';

export interface QuizState {
  n: number;
  task: NetTask;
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
  const x = c.x + 12;
  const full = c.w - 24;
  let y = c.y + 8;
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (wide) text(v, score, c.x + c.w - 12, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 18;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 24;
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);
  const tw = wide ? Math.min(300, full * 0.4) : 0;
  const w = wide ? full - tw - 16 : full;
  // Breit: Das Bild steht rechts und nutzt die ganze Höhe
  if (wide) drawTile(v, { x: x + full - tw, y, w: tw, h: c.y + c.h - 10 - y }, task.image);
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 8 }) + 4;
  if (task.table) {
    const rows = task.table.rows.map((row) => row.map((cell) => cell[v.lang]));
    y += table(v, x, y, w, task.table.head.map((h, i) => ({ head: h[v.lang], w: task.table!.widths[i]!, mono: i > 0 })), rows, { rowH: wide ? 21 : 19, size: 12.5 }) + 2;
  }
  const bottom = c.y + c.h - 8;
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 17;
    const rowH = v.compact ? 44 : 50;
    // Schmal: mit Lösungsweg nur die gewählte und die richtige Antwort zeigen, sonst fehlt der Platz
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
      g.fillStyle = correct ? withAlpha(okColor(v), 0.18) : wrong ? withAlpha(badColor(v), 0.14) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
      g.fill();
      g.strokeStyle = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : withAlpha(v.th.text, 0.2);
      g.lineWidth = selected || correct ? 2 : 1;
      g.setLineDash(wrong ? [5, 3] : []);
      g.stroke();
      g.restore();
      text(v, String(i + 1), rr.x + 17, rr.y + rr.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
      const lines = wrap(v, o[v.lang], rr.w - 58, 13, 400).slice(0, 2);
      lines.forEach((ln, k) => text(v, ln, rr.x + 34, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 16, { size: 13, base: 'middle' }));
      if (correct) text(v, '✓', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: okColor(v), align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: badColor(v), align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rowH + 5;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 6;
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() }), x, y + 12, { size: 16, weight: 700, mono: true });
      y += 26;
    }
  }

  if (!s.verdict) {
    if (!wide && bottom - y > 100) drawTile(v, { x, y: y + 4, w: full, h: Math.min(task.options ? 200 : 300, bottom - y - 6) }, task.image);
    return;
  }
  const col = s.verdict === 'ok' ? okColor(v) : s.verdict === 'wrong' ? badColor(v) : v.th.muted;
  const mk = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
  y += paragraph(v, mk + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
  if (solution) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13, color: v.th.muted, maxLines: Math.max(2, Math.floor((bottom - y) / 18)) });
  else if (s.verdict === 'wrong') y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted, maxLines: 3 });
  if (!wide && bottom - y > 110) drawTile(v, { x, y: y + 6, w: full, h: Math.min(160, bottom - y - 8) }, task.image);
}
