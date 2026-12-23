/** Ansicht „Üben“: Aufgabe mit Bild, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, box, card, line, mainColor, okColor, paragraph, text, wrap, type View } from './common';
import { circle, signedBars, wire } from './parts';
import { BASIS } from './model';
import type { Task, Verdict } from './tasks';
import { drawTile, photos, type ImageKey } from './tiles';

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

const figureHeight = (task: Task, compact: boolean): number => (!task.figure ? 0 : task.figure.type === 'arrow' ? (compact ? 148 : 190) : task.figure.type === 'gates' ? 40 : compact ? 110 : 140);

function figure(v: View, r: Rect, task: Task): void {
  const f = task.figure!;
  if (f.type === 'arrow') {
    const R = Math.min((r.h - 40) / 2, (r.w - 80) / 2);
    circle(v, r.x + r.w / 2, r.y + r.h / 2, R, f.state);
  } else if (f.type === 'gates') wire(v, { x: r.x, y: r.y, w: Math.min(r.w, 360), h: 36 }, f.start, f.gates, 0, Math.max(2, f.gates.length));
  else signedBars(v, r, f.state, BASIS);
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
    line(v, score, x, y + 16, full, { size: 12, color: v.th.muted });
  }
  y += 28;
  const bottom = c.y + c.h - 8;
  const sideW = wide ? Math.min(300, full * 0.4) : 0;
  const w = wide ? full - sideW - 16 : full;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500 }) + 8;
  const fh = figureHeight(task, v.compact);

  if (wide) {
    if (fh) figure(v, { x: c.x + c.w - 12 - sideW, y: c.y + 40, w: sideW, h: fh }, task);
  } else if (fh) {
    figure(v, { x, y, w: full, h: fh }, task);
    y += fh + 8;
  }

  if (task.options) {
    y += paragraph(v, v.tr('qHow'), x, y, w, { size: 12, color: v.th.muted }) + 4;
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 58, 13);
      const h = Math.max(44, lines.length * 17 + 12);
      drawOption(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
      y += h + 6;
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
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13, color: v.th.muted }) + 4;
    else if (bad) y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted }) + 4;
  }
  // Fotos zum Thema: am Schreibtisch als Reihe unten (auch unter dem Bild rechts), am Handy eines
  if (wide) {
    const from = Math.max(y + 6, c.y + 40 + (fh ? fh + 12 : 0));
    photos(v, x, from, full, bottom, [{ key: task.photo }, ...EXTRA[task.kind]!.map((key) => ({ key }))], 190);
  } else if (bottom - y > 80) {
    const h = Math.min(180, bottom - y - 4);
    drawTile(v, { x, y: bottom - h, w: full, h }, task.photo);
  }
}

/** Weitere passende Fotos je Aufgabenart. */
const EXTRA: ImageKey[][] = [
  ['uhr', 'filter'],
  ['zahl', 'brille'],
  ['filter', 'wellen'],
  ['brille', 'muenze'],
  ['muenze', 'thermometer'],
  ['laptop', 'quantenchip'],
  ['wellen', 'chip'],
  ['thermometer', 'muenze'],
  ['schloss', 'brief'],
  ['chip', 'quantenchip'],
  ['laptop', 'kryostat'],
  ['schloss', 'lupe'],
];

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
