/**
 * Ansicht „Üben“: Aufgabe, gegebenenfalls Programm oder Tabelle, Antworten zum
 * Antippen oder Zahl im Eingabefeld, danach der Lösungsweg.
 */
import { type Rect } from '../../../sim-core';
import { drawCodePanel } from '../../../sim-core/info';
import { box, card, fitSize, measure, paragraph, table, text, wrap, type Cell, type View } from './common';
import type { Task } from './tasks';
import { tileIfRoom } from './tiles';

export interface QuizState {
  n: number;
  task: Task;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
  hidden: boolean;
}

export const solutionShown = (s: QuizState): boolean => !s.hidden && (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2));

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  const wide = c.w >= 600 && !v.compact;
  const x = c.x + (wide ? 14 : 10);
  const full = c.w - (wide ? 28 : 20);
  let y = c.y + 8;
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 14, { size: wide ? 16 : 14.5, weight: 700 });
  // Verdeckt: Der Stand würde verraten, ob die Antwort stimmt
  const score = s.hidden ? '' : v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (wide) text(v, score, c.x + c.w - 14, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else if (score) {
    y += 19;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 25;
  const solution = solutionShown(s);
  const bottom = c.y + c.h - 8;
  const hasMaterial = !!(task.code || task.table);

  const material = (mx: number, my: number, mw: number, tableRow = 27): number => {
    if (task.code) {
      // Zeilen umbrechen, die breiter als das Feld sind
      // Erst kleiner werden (bis 12 px), damit Programmzeilen ganz bleiben
      const longest = task.code.reduce((a, b) => (b.length > a.length ? b : a), '');
      const size = fitSize(v, longest, mw - 40, wide ? 15 : 13.5, 400, true);
      const max = Math.max(16, Math.floor((mw - 34) / measure(v, 'x', size, 400, true)));
      const lines = task.code.flatMap((ln) => (ln.length <= max ? [ln] : wrap(v, ln, mw - 34, size, 400, true)));
      const h = lines.length * 19 + 20;
      drawCodePanel(v.g, v.th, { x: mx, y: my, w: mw, h, lines, active: -1, size, numbers: !v.compact });
      return h + 8;
    }
    if (task.table) {
      const rows: Cell[][] = task.table.rows.map((row) => row.map((t, i): Cell => ({ text: t, value: i >= task.table!.split && (t === '0' || t === '1') ? (Number(t) as 0 | 1) : null })));
      const h = table(v, { x: mx, y: my, w: mw, h: (rows.length + 1) * (v.compact ? 21 : tableRow) }, { head: task.table.head, rows, split: task.table.split }, tableRow, 70);
      return h + 8;
    }
    return 0;
  };
  let qx = x;
  let w = full;
  if (wide) {
    const gw = Math.round(full * 0.4);
    // Tafeln füllen die linke Spalte; das Bild steht dann rechts unter den Antworten
    if (task.table) material(x, y, gw, Math.min(52, (bottom - y - 8) / (task.table.rows.length + 1)));
    else {
      const gy = y + material(x, y, gw);
      tileIfRoom(v, { x, y: gy, w: gw, h: bottom - gy }, task.image, '', 320);
    }
    qx = x + gw + 16;
    w = full - gw - 16;
  }
  y += paragraph(v, task.question[v.lang], qx, y, w, { size: wide ? 15 : 13.5, weight: 600, maxLines: 9 }) + 6;
  if (!wide && hasMaterial) y += material(x, y, full);
  if (task.options) {
    const rowH = v.compact ? 44 : 46;
    // Schmal: mit Lösungsweg nur die gewählte und die richtige Antwort, sonst fehlt der Platz
    const short = !wide && solution;
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      if (short && !selected && i !== task.answer) return;
      const correct = solution && i === task.answer;
      const wrong = !s.hidden && s.verdict === 'wrong' && selected;
      let size = v.compact ? 13.5 : 15;
      let lines = wrap(v, o[v.lang], w - 52, size);
      while (lines.length > 2 && size > 12) lines = wrap(v, o[v.lang], w - 52, (size -= 0.5));
      const rr: Rect = { x: qx, y, w, h: Math.max(rowH, lines.length * 16 + 12) };
      box(v, rr, correct || wrong || selected ? { color: correct ? v.th.series[2]! : wrong ? v.th.series[1]! : accent, fill: 0.14, line: 2, dash: wrong } : {});
      text(v, String(i + 1), rr.x + 14, rr.y + rr.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle' });
      lines.forEach((ln, k) => text(v, ln, rr.x + 28, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 16, { size, base: 'middle' }));
      if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[correct ? 2 : 1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rr.h + 5;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), qx, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
    if (s.answer.trim()) {
      box(v, { x: qx, y, w: Math.min(w, 220), h: 38 }, { color: accent, fill: 0.1, line: 2 });
      text(v, v.tr('qYour', { a: s.answer.trim() }), qx + 10, y + 19, { size: 15, weight: 700, mono: true, base: 'middle' });
      y += 46;
    }
  }

  if (s.verdict) {
    const key = s.hidden && s.verdict !== 'invalid' ? 'hidQuiz' : s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid';
    const mark = s.hidden || s.verdict === 'invalid' ? '' : s.verdict === 'ok' ? '✓ ' : '✗ ';
    y += paragraph(v, mark + v.tr(key), qx, y, w, { size: 14, weight: 700, maxLines: 2 }) + 3;
    if (solution) y += paragraph(v, task.solution[v.lang], qx, y, w, { size: 13.5, maxLines: Math.max(3, Math.floor((bottom - y) / 18)) }) + 4;
    else if (!s.hidden && s.verdict === 'wrong') y += paragraph(v, v.tr('qAgain'), qx, y, w, { size: 13, color: v.th.muted, maxLines: 2 }) + 4;
  }
  if (!wide) tileIfRoom(v, { x, y: y + 6, w: full, h: bottom - y - 6 }, task.image, '', 300);
  else if (task.table) tileIfRoom(v, { x: qx, y: y + 6, w, h: bottom - y - 6 }, task.image, '', 240);
  else if (task.code && bottom - y >= 110) tileIfRoom(v, { x: qx, y: y + 6, w, h: bottom - y - 6 }, task.image === 'klemmbrett' ? 'lupe' : 'klemmbrett', '', 220);
}
