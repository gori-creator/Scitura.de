/**
 * Ansicht „Üben“: Aufgabe mit Bild (und bei Bedarf Ausschnitt aus dem
 * Vigenère-Quadrat), Auswahlantworten zum Antippen oder Zahl im Eingabefeld,
 * danach der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { ALPHABET } from '../../../sim-core/info';
import { card, heading, letterCell, paragraph, text, wrap, type View } from './common';
import type { VigTask } from './tasks';
import { drawTile } from './tiles';

export interface QuizState {
  n: number;
  task: VigTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Alphabet mit Nummern (A = 0 bis Z = 25) als Rechenhilfe. */
function numbers(v: View, x: number, y: number, w: number): number {
  const cols = v.compact ? 13 : 26;
  const cw = w / cols;
  for (let i = 0; i < 26; i++) {
    const cx = x + (i % cols) * cw;
    const cy = y + Math.floor(i / cols) * 46;
    letterCell(v, { x: cx, y: cy, w: cw, h: 24 }, ALPHABET[i]!, { color: v.th.series[0]!, size: 14 });
    text(v, String(i), cx + cw / 2, cy + 37, { size: 12, align: 'center', color: v.th.muted });
  }
  return (26 / cols) * 46 - 4;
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
  y += 26;
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);

  let w = full;
  if (wide) {
    const tw = 250;
    drawTile(v, { x: x + full - tw, y, w: tw, h: 250 }, task.image);
    w = full - tw - 18;
  }
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 8 }) + 6;
  if (task.options) {
    const extra = Math.max(0, paragraph(v, v.tr('qHow'), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) - 18);
    y += extra;
    y += 19;
    const rowH = v.compact ? 48 : 52;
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
      g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.18) : wrong ? withAlpha(v.th.series[1]!, 0.14) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
      g.fill();
      g.strokeStyle = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : withAlpha(v.th.text, 0.2);
      g.lineWidth = selected || correct ? 2 : 1;
      g.setLineDash(wrong ? [5, 3] : []);
      g.stroke();
      g.restore();
      text(v, String(i + 1), rr.x + 18, rr.y + rr.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
      const lines = wrap(v, o[v.lang], rr.w - 60, 14, 400, task.mono).slice(0, 2);
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 17, { size: 14, base: 'middle', mono: task.mono }));
      if (correct) text(v, '✓', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[2]!, align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rowH + 6;
    });
  } else {
    const extra = Math.max(0, paragraph(v, v.tr('qHowNum'), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) - 18);
    y += extra;
    y += 24;
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() }), x, y + 12, { size: 16, weight: 700, mono: true });
      y += 26;
    }
  }

  let bottom = c.y + c.h - 8;
  // Rechenhilfe unten: Alphabet mit Nummern
  const h = v.compact ? 88 : 42;
  bottom -= h + 22;
  heading(v, v.tr('qNumbers'), x, bottom + 12);
  numbers(v, x, bottom + 20, full);

  if (s.verdict) {
    const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: col, maxLines: 3 }) + 2;
    if (solution) {
      const room = Math.max(36, bottom - y - 4);
      y += paragraph(v, task.solution[v.lang], x, y, wide ? full : w, { size: 13.5, color: v.th.muted, maxLines: Math.max(2, Math.floor(room / 18)) }) + 6;
    } else if (s.verdict === 'wrong') y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted, maxLines: 3 }) + 6;
  }
  // Freier Platz: Bild
  if (!wide && bottom - y > 110) {
    const th = Math.min(170, bottom - y - 8);
    drawTile(v, { x, y: bottom - th - 4, w: full, h: th }, task.image);
  }
}
