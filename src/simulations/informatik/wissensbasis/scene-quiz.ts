/** Ansicht „Üben“: Aufgabe mit Fakten und Regeln, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, box, card, fit, mainColor, okColor, paragraph, text, wrap, type View } from './common';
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

/** Fakten und Regeln; zwei Spalten, wenn alle Zeilen kurz genug sind. */
function givenBox(v: View, x: number, y: number, w: number, lines: readonly string[]): number {
  const style = { size: 12, mono: true };
  const short = lines.filter((l) => l.length * 7.3 + 16 <= w / 2);
  const long = lines.filter((l) => !short.includes(l));
  const cols = short.length > 2 ? 2 : 1;
  const rows: string[] = long.flatMap((l) => wrap(v, l, w - 16, style));
  const h = (Math.ceil(short.length / cols) + rows.length) * 17 + 12;
  box(v, { x, y, w, h });
  let cy = y + 18;
  short.forEach((l, i) => text(v, l, x + 8 + (i % cols) * (w / 2), cy + Math.floor(i / cols) * 17, style));
  cy += Math.ceil(short.length / cols) * 17;
  rows.forEach((l, i) => text(v, l, x + 8, cy + i * 17, style));
  return h;
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = task.level === 'basic' ? mainColor(v) : v.th.series[4]!;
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
    fit(v, score, x, y + 16, full, { size: 12, color: v.th.muted });
  }
  y += 26;
  const bottom = c.y + c.h - 8;
  const sideW = wide ? Math.min(380, full * 0.48) : 0;
  const w = wide ? full - sideW - 16 : full;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500 }) + 8;
  const given = task.given.map((g) => g[v.lang]);
  if (wide) {
    const sx = c.x + c.w - 12 - sideW;
    let sy = c.y + 34;
    if (given.length) sy += givenBox(v, sx, sy, sideW, given) + 8;
    if (bottom - sy > 90) drawTile(v, { x: sx, y: sy, w: sideW, h: Math.min(bottom - sy, 230) }, task.photo);
  } else if (given.length) y += givenBox(v, x, y, full, given) + 8;

  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12, color: v.th.muted });
    y += 17;
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 58, { size: 13 });
      const h = Math.max(44, lines.length * 17 + 10);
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
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const mark = ok ? '✓ ' : bad ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(ok ? 'qOk' : bad ? 'qNo' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: ok ? okColor(v) : bad ? badColor(v) : v.th.muted }) + 4;
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13 }) + 4;
    else if (bad) y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted }) + 4;
  }
  if (!wide && bottom - y > 90) {
    const h = Math.min(170, bottom - y - 4);
    drawTile(v, { x, y: bottom - h, w: full, h }, task.photo);
  }
}

function drawOption(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 17, { size: 13, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
