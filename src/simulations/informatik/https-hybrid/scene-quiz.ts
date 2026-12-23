/**
 * Ansicht „Üben“: Aufgabe mit Bild, Antworten zum Antippen oder Zahl im
 * Eingabefeld, danach der Lösungsweg.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, card, paragraph, text, wrap, type View } from './common';
import type { HtTask } from './tasks';
import { drawTile, drawTiles, type ImageKey } from './tiles';

/** Kachel je Aufgabenart. */
export const TASK_TILE: Record<number, ImageKey> = { 1: 'schachtel', 2: 'kiste', 3: 'bund', 4: 'ausweis', 5: 'router', 6: 'schrank', 7: 'schloss', 8: 'zahlen', 9: 'stoppuhr', 10: 'stoppuhr', 11: 'tresor', 12: 'bund' };

/** Zweites und drittes Bild für die freie Fläche darunter. */
export const TASK_EXTRA: Record<number, ImageKey[]> = { 1: ['laptop', 'handy'], 2: ['umschlag', 'laptop'], 3: ['handy', 'schloesser'], 4: ['siegel', 'laptop'], 5: ['umschlag', 'netz'], 6: ['handy', 'umschlag'], 7: ['schloesser', 'schachtel'], 8: ['kiste', 'postkarte'], 9: ['tresor', 'netz'], 10: ['schrank', 'laptop'], 11: ['bund', 'schachtel'], 12: ['schloss', 'ausweis'] };

export interface QuizState {
  n: number;
  task: HtTask;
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
  let y = c.y + 10;
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 15, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (wide) text(v, score, c.x + c.w - 14, y + 15, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 19;
    text(v, score, x, y + 15, { size: 12.5, color: v.th.muted });
  }
  y += 26;
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);
  let w = full;
  /** Unterkante der Kachel rechts (breit). */
  let side = 0;
  if (wide) {
    const tw = task.options ? 210 : 260;
    const th = task.options ? 160 : 190;
    drawTile(v, { x: x + full - tw, y, w: tw, h: th }, TASK_TILE[task.kind]!);
    side = y + th;
    w = full - tw - 18;
  }
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500 }) + 8;
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 19;
    const rowH = v.compact ? 46 : 40;
    // Schmal: mit Lösungsweg nur die gewählte und die richtige Antwort zeigen
    const short = !wide && solution;
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      if (short && !selected && i !== task.answer) return;
      const correct = solution && i === task.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const rr: Rect = { x, y, w, h: rowH };
      const col = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : undefined;
      box(v, rr, { fill: col ? withAlpha(col, v.th.dark ? 0.22 : 0.13) : undefined, stroke: col, width: selected || correct ? 2 : 1, dash: wrong ? [4, 3] : undefined });
      text(v, String(i + 1), rr.x + 18, rr.y + rr.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
      const lines = wrap(v, o[v.lang], rr.w - 62, 13.5, 400);
      lines.slice(0, 2).forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (Math.min(2, lines.length) - 1) / 2) * 17, { size: 13.5, base: 'middle' }));
      if (correct) text(v, '✓', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[2]!, align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rowH + 6;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), x, y, w, { size: 12.5, color: v.th.muted }) + 6;
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() }), x, y + 14, { size: 16, weight: 700, mono: true });
      y += 28;
    }
  }

  const bottom = c.y + c.h - 8;
  if (s.verdict) {
    const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    const msg = mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid');
    y += paragraph(v, msg, x, y + 4, w, { size: 14, weight: 700, color: col }) + 8;
    if (solution) {
      v.g.fillStyle = withAlpha(col, 0.6);
      v.g.fillRect(x - 6, y + 2, 3, 20);
      y += paragraph(v, task.solution[v.lang], x + 4, y, w - 4, { size: 13.5 }) + 6;
    } else if (s.verdict === 'wrong') y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted }) + 6;
  }
  // Schmal: Das Bild füllt den freien Platz; breit kommen weitere Bilder darunter
  if (!wide && bottom - y > 80) {
    // Zwei gleich hohe Bildreihen, damit dazwischen keine Lücke entsteht
    const h = Math.min(230, (bottom - y - 20) / 2);
    drawTile(v, { x, y: y + 6, w: full, h: h < 56 ? bottom - y - 12 : h }, TASK_TILE[task.kind]!);
    if (h >= 56) drawTiles(v, { x, y: y + h + 14, w: full, h }, TASK_EXTRA[task.kind]!, h);
  } else if (wide) {
    const top = Math.max(y, side) + 6;
    drawTiles(v, { x, y: top, w: full, h: bottom - top - 6 }, TASK_EXTRA[task.kind]!);
  }
}
