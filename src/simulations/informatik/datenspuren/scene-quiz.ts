/**
 * Ansicht „Üben“: Aufgabe mit Bild, Antworten zum Antippen oder Zahl im
 * Eingabefeld, danach der Lösungsweg.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, card, fitted, grid, paragraph, paragraphHeight, text, wrap, type View } from './common';
import type { TraceTask } from './tasks';
import { drawTile, type ImageKey } from './tiles';

/** Kachel je Aufgabenart. */
export const TASK_TILE: Record<number, ImageKey> = { 1: 'lupe', 2: 'puzzle', 3: 'karteikasten', 4: 'router', 5: 'marke', 6: 'handy', 7: 'schrank', 8: 'marke', 9: 'vernichter', 10: 'kassenbon', 11: 'klasse', 12: 'spuren' };

export interface QuizState {
  n: number;
  task: TraceTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

export const solutionShown = (s: Pick<QuizState, 'verdict' | 'tries'>): boolean => s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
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
  const solution = solutionShown(s);
  const tw = wide ? Math.min(250, c.w * 0.32) : 0;
  const w = full - (wide ? tw + 16 : 0);
  if (wide) drawTile(v, { x: x + w + 16, y, w: tw, h: Math.min(260, tw * 1.05) }, TASK_TILE[task.kind]!, v.tr(`t${task.kind}`));

  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 16 : 14, weight: 500 }) + 8;
  if (task.table) {
    const t = task.table;
    const shares = t.head.map((_, i) => (i === 0 && t.head.length > 3 ? 0.7 : 1.3));
    y += grid(v, x, y, w, t.head.map((h) => h[v.lang]), shares, t.rows.map((row) => row.map((c) => ({ text: c[v.lang] }))), { rowH: v.compact ? 20 : 22, size: 12 }) + 8;
  }
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 17;
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      const correct = solution && i === task.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const size = v.compact ? 13 : 14;
      const lines = wrap(v, o[v.lang], w - 62, size);
      const rowH = Math.max(task.table ? 32 : v.compact ? 44 : 36, lines.length * 18 + 10);
      const rr: Rect = { x, y, w, h: rowH };
      const col = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : accent;
      box(v, rr, { fill: correct || wrong || selected ? withAlpha(col, v.th.dark ? 0.22 : 0.12) : undefined, stroke: correct || wrong || selected ? col : undefined, width: correct || selected ? 2 : 1, dash: wrong ? [5, 3] : [] });
      text(v, String(i + 1), rr.x + 18, rr.y + rr.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 18, { size, base: 'middle' }));
      if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: col, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rowH + (task.table ? 4 : 6);
    });
  } else {
    text(v, v.tr('qHowNum'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 20;
    const value = s.answer.trim();
    box(v, { x, y, w: Math.min(w, 300), h: 44 }, { stroke: value ? accent : undefined, width: value ? 2 : 1 });
    fitted(v, value ? v.tr('qYour', { a: value }) : v.tr('qEmpty'), x + 12, y + 22, Math.min(w, 300) - 24, { size: 16, weight: 700, mono: !!value, base: 'middle' });
    y += 54;
  }

  if (s.verdict) {
    const tone = s.verdict === 'ok' ? 'ok' : s.verdict === 'wrong' ? 'bad' : 'info';
    y += banner(v, x, y, w, v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), tone) + 8;
    const sw = wide && y > c.y + 320 ? full : w;
    if (solution) {
      text(v, v.tr('qSolution'), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
      y += 18;
      const size = paragraphHeight(v, task.solution[v.lang], sw, 14) > c.y + c.h - y - 8 ? 12.5 : 14;
      y += paragraph(v, task.solution[v.lang], x, y, sw, { size }) + 8;
    } else if (s.verdict === 'wrong') y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted }) + 8;
  }
  // Freier Platz: Hilfe und auf schmalen Bühnen das Bild
  const help = v.tr(`help${task.kind}`);
  const hh = paragraphHeight(v, help, full, 13) + 22;
  let bottom = c.y + c.h - 8;
  if (!solution && bottom - y > hh) {
    bottom -= hh;
    text(v, v.tr('qHelp'), x, bottom + 14, { size: 12.5, weight: 700, color: v.th.muted });
    paragraph(v, help, x, bottom + 20, full, { size: 13 });
  }
  const free = bottom - y - 8;
  if (free > 110) {
    const h = Math.min(wide ? 200 : 230, free);
    if (!wide) drawTile(v, { x, y: bottom - h, w: full, h }, TASK_TILE[task.kind]!, v.tr(`t${task.kind}`));
    else drawTile(v, { x: x + (full - 280) / 2, y: bottom - h, w: 280, h }, TASK_TILE[(task.kind % 12) + 1]!);
  }
}
