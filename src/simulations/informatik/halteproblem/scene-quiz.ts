/**
 * Ansicht „Üben“: Aufgabe, gegebenenfalls Programm oder Tabelle, Antworten zum
 * Antippen oder Zahl im Eingabefeld, danach der Lösungsweg.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawCodePanel } from '../../../sim-core/info';
import { box, card, paragraph, text, wrap, type View } from './common';
import { rowString, type Task } from './tasks';
import { drawTile, tileIfRoom, type ImageKey } from './tiles';

export interface QuizState {
  n: number;
  task: Task;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
  hidden: boolean;
}

/** Kachel je Aufgabenart (verrät nichts über die Lösung). */
export const TASK_TILES: readonly ImageKey[] = ['hamsterrad', 'marken', 'hagel', 'schneekugel', 'stoppuhr', 'labyrinth', 'spiegel', 'wuerfel', 'roboter', 'kartei', 'waage', 'karussell'];

export const solutionShown = (s: QuizState): boolean => !s.hidden && (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2));

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const pad = 8;
  const { task } = s;
  const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const accent = task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  const wide = c.w >= 600 && !v.compact;
  const x = c.x + (wide ? 14 : 10);
  const full = c.w - (wide ? 28 : 20);
  let y = c.y + 10;
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  // Verdeckt: Der Stand würde verraten, ob die Antwort stimmt
  const score = s.hidden ? '' : v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (wide) text(v, score, c.x + c.w - 14, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else if (score) {
    y += 19;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 25;
  const solution = solutionShown(s);
  const tile = TASK_TILES[task.kind - 1]!;
  const bottom = c.y + c.h - 10;

  // Links (breit) oder oben (schmal): Programm, Tabelle oder Bild
  let qx = x;
  let w = full;
  const material = (mx: number, my: number, mw: number): number => {
    if (task.code) {
      const h = task.code.length * 19 + 20;
      drawCodePanel(v.g, v.th, { x: mx, y: my, w: mw, h, lines: task.code, active: 0, size: 13.5, numbers: !v.compact });
      return h + 8;
    }
    if (task.table) {
      const size = task.table.length;
      const cell = Math.min(34, (mw - 40) / size);
      for (let j = 0; j < size; j++) text(v, `⟨P${j + 1}⟩`, mx + 40 + j * cell + cell / 2, my + 12, { size: 11, align: 'center', mono: true, color: v.th.muted });
      task.table.forEach((row, i) => {
        const cy = my + 18 + i * cell;
        text(v, `P${i + 1}`, mx + 6, cy + cell / 2, { size: 12.5, weight: 700, mono: true, base: 'middle' });
        row.forEach((h, j) => {
          box(v, { x: mx + 40 + j * cell + 2, y: cy + 2, w: cell - 4, h: cell - 4 }, { color: v.th.series[h ? 2 : 3]!, fill: 0.16, line: i === j ? 3 : 1, radius: 5 });
          text(v, rowString([h]), mx + 40 + j * cell + cell / 2, cy + cell / 2, { size: 14, weight: 700, align: 'center', base: 'middle' });
        });
      });
      return 18 + size * cell + 8;
    }
    return 0;
  };
  if (wide) {
    const gw = Math.round(full * 0.44);
    let gy = y + material(x, y, gw);
    tileIfRoom(v, { x, y: gy, w: gw, h: bottom - gy }, tile, '', 320);
    qx = x + gw + 16;
    w = full - gw - 16;
  } else y += material(x, y, full);

  y += paragraph(v, task.question[v.lang], qx, y, w, { size: wide ? 15 : 13.5, weight: 600, maxLines: 8 }) + 6;
  if (task.options) {
    const rowH = v.compact ? 44 : 38;
    // Schmal: mit Lösungsweg nur die gewählte und die richtige Antwort zeigen, sonst fehlt der Platz
    const short = !wide && solution;
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      if (short && !selected && i !== task.answer) return;
      const correct = solution && i === task.answer;
      const wrong = !s.hidden && s.verdict === 'wrong' && selected;
      const rr: Rect = { x: qx, y, w, h: rowH };
      const g = v.g;
      box(v, rr, correct || wrong || selected ? { color: correct ? v.th.series[2]! : wrong ? v.th.series[1]! : accent, fill: selected && !correct && !wrong ? 0.16 : 0.14, line: 2, dash: wrong } : {});
      text(v, String(i + 1), rr.x + 16, rr.y + rr.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
      g.save();
      let size = 13.5;
      let lines = wrap(v, o[v.lang], rr.w - 54, size);
      while (lines.length > 2 && size > 11) lines = wrap(v, o[v.lang], rr.w - 54, (size -= 0.5));
      lines.slice(0, 2).forEach((ln, k) => text(v, ln, rr.x + 32, rr.y + rr.h / 2 + (k - (Math.min(2, lines.length) - 1) / 2) * 16, { size, base: 'middle' }));
      g.restore();
      if (correct) text(v, '✓', rr.x + rr.w - 12, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[2]!, align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 12, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rowH + 5;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), qx, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
    if (s.answer.trim()) {
      box(v, { x: qx, y, w: Math.min(w, 220), h: 38 }, { color: withAlpha(accent, 1), fill: 0.1, line: 2 });
      text(v, v.tr('qYour', { a: s.answer.trim() }), qx + 10, y + 19, { size: 15, weight: 700, mono: true, base: 'middle' });
      y += 46;
    }
  }

  if (s.verdict) {
    const shownVerdict = s.hidden && s.verdict !== 'invalid' ? 'hidQuiz' : s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid';
    const col = s.hidden || s.verdict === 'invalid' ? v.th.muted : s.verdict === 'ok' ? v.th.series[2]! : v.th.series[1]!;
    const mark = s.hidden || s.verdict === 'invalid' ? '' : s.verdict === 'ok' ? '✓ ' : '✗ ';
    y += paragraph(v, mark + v.tr(shownVerdict), qx, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 3;
    if (solution) y += paragraph(v, task.solution[v.lang], qx, y, w, { size: 13.5, maxLines: Math.max(3, Math.floor((bottom - y) / 18)) }) + 4;
    else if (!s.hidden && s.verdict === 'wrong') y += paragraph(v, v.tr('qAgain'), qx, y, w, { size: 13, color: v.th.muted, maxLines: 2 }) + 4;
  }
  // Freier Platz unten: Bild (breit schon links, außer links steht nichts mehr frei)
  if (!wide) tileIfRoom(v, { x, y: y + 6, w: full, h: bottom - y - 6 }, tile, '', 340);
  else if (bottom - y >= 110) drawTile(v, { x: qx, y: y + 6, w, h: Math.min(bottom - y - 6, 260) }, task.kind % 2 ? 'klemmbrett' : 'lupe');
}
