/**
 * Ansicht „Üben“: Aufgabe mit Textauszug, Antworten zum Antippen oder Zahl im
 * Eingabefeld, danach der Lösungsweg.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, card, glue, paragraph, paragraphHeight, text, wrap, type View } from './common';
import type { SmTask, Verdict } from './tasks';
import { drawTile, drawTiles, type ImageKey } from './tiles';

/** Kachel je Aufgabenart. */
export const TASK_TILE: Record<number, ImageKey> = { 1: 'kartei', 2: 'zettel', 3: 'rad', 4: 'tastatur', 5: 'papagei', 6: 'steine', 7: 'thermometer', 8: 'wuerfel', 9: 'buch', 10: 'karten', 11: 'rad', 12: 'kuehlschrank' };
/** Weitere Bilder für die freie Fläche darunter. */
export const TASK_EXTRA: Record<number, ImageKey[]> = { 1: ['zettel', 'karten'], 2: ['kartei', 'wortkarten'], 3: ['wuerfel', 'karten'], 4: ['handy', 'laptop'], 5: ['delfin', 'fisch'], 6: ['magnete', 'kuehlschrank'], 7: ['sonne', 'wolke'], 8: ['rad', 'karten'], 9: ['maerchenbuch', 'kochbuch'], 10: ['wetterkarte', 'topf'], 11: ['wuerfel', 'sonne'], 12: ['steine', 'messbecher'] };

export interface QuizState {
  n: number;
  task: SmTask;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const pad = 8;
  const { task } = s;
  const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const accent = task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  const wide = c.w >= 620 && !v.compact;
  const x = c.x + 14;
  const full = c.w - 28;
  let y = c.y + 8;
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 15, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (wide) text(v, score, c.x + c.w - 14, y + 15, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 19;
    text(v, score, x, y + 15, { size: 12.5, color: v.th.muted });
  }
  y += 24;
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);
  const bottom = c.y + c.h - 8;

  // Breit: Textauszug und Bild rechts, Frage und Antworten links
  const side = wide ? Math.round(full * 0.34) : 0;
  const w = wide ? full - side - 16 : full;
  const showLines = task.lines.length > 0;
  let sideY = y;
  const drawLines = (lx: number, ly: number, lw: number): number => {
    if (!showLines) return ly;
    text(v, v.tr('qText'), lx, ly + 12, { size: 12.5, weight: 700, color: v.th.muted });
    let cy = ly + 17;
    for (const line of task.lines) {
      const s2 = `▸ ${line} ■`;
      cy += paragraph(v, s2, lx, cy, lw, { size: v.compact ? 12.5 : 13 });
    }
    return cy + 6;
  };
  if (wide) sideY = drawLines(x + w + 16, y, side);

  y += paragraph(v, task.question, x, y, w, { size: wide ? 15 : 13.5, weight: 500 }) + 8;
  if (!wide) {
    // Schmal: mit Lösungsweg entfällt der Textauszug
    if (!solution) y = drawLines(x, y, w);
  }
  if (task.options) {
    const short = !wide && solution;
    if (!short) {
      text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
      y += 19;
    }
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      if (short && !selected && i !== task.answer) return;
      const correct = solution && i === task.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const lines = wrap(v, glue(o), w - 62, 13.5, 400);
      const rowH = Math.max(v.compact ? 44 : 34, lines.length * 17 + 10);
      const rr: Rect = { x, y, w, h: rowH };
      box(v, rr, correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : v.th.text, { alpha: correct || wrong ? 0.16 : selected ? (v.th.dark ? 0.24 : 0.1) : v.th.dark ? 0.05 : 0.03, width: selected || correct ? 2 : 1, dash: wrong });
      text(v, String(i + 1), rr.x + 18, rr.y + rr.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 17, { size: 13.5, base: 'middle' }));
      if (correct) text(v, '✓', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[2]!, align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o}`);
      y += rowH + 5;
    });
  } else {
    y += paragraph(v, v.tr(task.percent ? 'qHowPct' : 'qHowNum'), x, y, w, { size: 12.5, color: v.th.muted }) + 6;
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() }), x, y + 14, { size: 16, weight: 700, max: w });
      y += 28;
    }
  }

  if (s.verdict) {
    const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const markSign = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    const msg = markSign + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid');
    y += paragraph(v, msg, x, y + 2, w, { size: 14, weight: 700, color: col }) + 6;
    if (solution) {
      const h = paragraphHeight(v, task.solution, w - 4, 13.5);
      v.g.fillStyle = withAlpha(col, 0.6);
      v.g.fillRect(x - 6, y + 2, 3, h);
      y += paragraph(v, task.solution, x + 4, y, w - 4, { size: 13.5 }) + 6;
    } else if (s.verdict === 'wrong') y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted }) + 6;
  }
  // Bilder füllen die freie Fläche
  if (wide) {
    if (bottom - sideY > 70) drawTile(v, { x: x + w + 16, y: sideY + 4, w: side, h: Math.min(200, bottom - sideY - 8) }, TASK_TILE[task.kind]!);
    drawTiles(v, { x, y: y + 6, w, h: bottom - y - 10 }, TASK_EXTRA[task.kind]!.map((key) => ({ key })));
  } else if (bottom - y > 70) {
    const h = Math.min(170, bottom - y - 10);
    drawTile(v, { x, y: y + 4, w: full, h }, TASK_TILE[task.kind]!);
    drawTiles(v, { x, y: y + h + 12, w: full, h: bottom - y - h - 18 }, TASK_EXTRA[task.kind]!.map((key) => ({ key })));
  }
}
