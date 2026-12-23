/** Ansicht „Üben“: Aufgabe mit Tabelle, Antworten zum Antippen oder Zahl eintragen, danach der Zeitstrahl. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, card, line, paragraph, table, text, wrap, type View } from './common';
import { drawGantt, ganttHeight } from './gantt';
import type { Task, Verdict } from './tasks';
import { drawTile } from './tiles';

export interface QuizState {
  n: number;
  task: Task;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Lösung erst nach richtiger Antwort oder zwei Fehlversuchen. */
export const showSolution = (s: Pick<QuizState, 'verdict' | 'tries'>): boolean => s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = v.th.series[task.level === 'basic' ? 0 : 4]!;
  card(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 12;
  const full = c.w - 24;
  let y = c.y + 8;
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 16, { size: wide ? 16 : 14, weight: 700, color: accent });
  if (wide) text(v, score, c.x + c.w - 12, y + 16, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 18;
    line(v, score, x, y + 16, full, { size: 12, color: v.th.muted });
  }
  y += 26;
  const bottom = c.y + c.h - 8;
  const sideW = wide ? Math.round(full * 0.34) : 0;
  const w = wide ? full - sideW - 16 : full;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 14.5 : 13.5, weight: 500 }) + 8;
  if (task.procs) {
    const head = [v.tr('hName'), v.tr('hArrival'), v.tr('hBurst'), ...(task.prio ? [v.tr('hPrio')] : [])];
    y += table(v, x, y, Math.min(w, 420), {
      head,
      rows: task.procs.map((p) => [p.name, String(p.arrival), String(p.burst), ...(task.prio ? [String(p.prio)] : [])]),
      procs: task.procs.map((_, i) => i),
      rowH: 20,
    }) + 8;
  }
  if (wide) drawTile(v, { x: c.x + c.w - 12 - sideW, y: c.y + 36, w: sideW, h: Math.min(220, bottom - c.y - 40) }, task.photo);

  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12, color: v.th.muted });
    y += 17;
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 58, 13);
      const h = Math.max(38, lines.length * 17 + 12);
      drawOption(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
      y += h + 5;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), x, y, w, { size: 12.5, color: v.th.muted }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('qYour', { a: mine }), x, y + 14, { size: 15, weight: 700 });
      y += 24;
    }
  }
  const solved = showSolution(s);
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const mark = ok ? '✓ ' : bad ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(ok ? 'qOk' : bad ? 'qNo' : 'qInvalid'), x, y, full, { size: 14, weight: 700, color: ok ? v.th.series[2]! : bad ? v.th.series[1]! : v.th.muted }) + 4;
    if (solved) {
      y += paragraph(v, task.solution[v.lang], x, y, full, { size: 12.5, color: v.th.muted }) + 6;
      if (task.run && bottom - y > ganttHeight(full, task.run.end, 26)) y += drawGantt(v, x, y, full, task.run, { end: task.run.end, barH: 26 }) + 4;
    } else if (bad) y += paragraph(v, v.tr('qAgain'), x, y, full, { size: 13, color: v.th.muted }) + 4;
  }
  // Schmal: Das Foto folgt auf die Antworten, wenn noch Platz ist
  if (!wide && bottom - y > 90) drawTile(v, { x, y: y + 8, w: full, h: Math.min(230, bottom - y - 12) }, task.photo);
}

function drawOption(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 17, { size: 13, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
