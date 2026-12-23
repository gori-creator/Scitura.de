/** Ansicht „Üben“: Aufgabe mit Bild, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, badColor, box, card, dot, line, mainColor, okColor, paragraph, segment, text, wrap, type View } from './common';
import { psi } from './model';
import { curve, wall, type Axes } from './parts';
import { photos, type ImageKey } from './tiles';
import type { Task, Verdict } from './tasks';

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

function figure(v: View, r: Rect, task: Task): void {
  const f = task.figure!;
  const x0 = r.x + 24;
  const x1 = r.x + r.w - 24;
  const top = r.y + 4;
  const bottom = r.y + r.h - 4;
  if (f.type === 'psi') {
    const lo = f.marks ? 18 : 0;
    const mid = (top + bottom - lo) / 2;
    const h = (bottom - lo - top) / 2;
    const ax: Axes = { area: { x: x0, y: top, w: x1 - x0, h: bottom - lo - top }, x: (t) => x0 + t * (x1 - x0), y: (t) => mid - (t / 1.6) * h };
    wall(v, x0 - 10, top, bottom - lo, 10);
    wall(v, x1, top, bottom - lo, 10);
    segment(v, x0, mid, x1, mid, withAlpha(v.th.text, 0.35), 1, [4, 4]);
    curve(v, ax, 0, 1, (u) => psi(f.n, u, 1), { color: mainColor(v), width: 2.8 });
    if (f.marks) {
      for (const u of f.marks) segment(v, ax.x(u), top, ax.x(u), bottom - lo, v.th.text, 1.3, [3, 3]);
      segment(v, ax.x(f.marks[0]), bottom - lo + 4, ax.x(f.marks[1]), bottom - lo + 4, v.th.series[1]!, 4);
      text(v, 'x = 0', x0, bottom, { size: 12, color: v.th.muted, align: 'center' });
      text(v, 'x = L', x1, bottom, { size: 12, color: v.th.muted, align: 'center' });
    }
  } else if (f.type === 'ladder') {
    const max = Math.max(4, f.from, f.to) ** 2 * 1.05;
    const y = (n: number) => bottom - (n * n * (bottom - top)) / max;
    wall(v, x0 - 10, top, bottom, 10);
    wall(v, x1 - 50, top, bottom, 10);
    segment(v, x0 - 10, bottom, x1 - 40, bottom, v.th.text, 2);
    for (let n = 1; n <= Math.max(4, f.from, f.to); n++) {
      const sel = n === f.from || n === f.to;
      segment(v, x0, y(n), x1 - 50, y(n), sel ? v.th.series[1]! : withAlpha(mainColor(v), 0.7), sel ? 2.6 : 1.4);
      if (sel) text(v, `n = ${n}`, x1 - 34, y(n) + 4, { size: 12, weight: 700 });
    }
    if (f.from !== f.to) arrow(v, (x0 + x1) / 2 - 30, y(f.from), (x0 + x1) / 2 - 30, y(f.to), v.th.text, 2.4);
  } else {
    const a = x0 + (x1 - x0) * 0.25;
    const b = x0 + (x1 - x0) * 0.75;
    const wallTop = top + (bottom - top) * 0.18;
    for (const [p, q] of [
      [[x0, wallTop], [a, wallTop]],
      [[a, wallTop], [a, bottom - 4]],
      [[a, bottom - 4], [b, bottom - 4]],
      [[b, bottom - 4], [b, wallTop]],
      [[b, wallTop], [x1, wallTop]],
    ] as const) segment(v, p[0], p[1], q[0], q[1], v.th.text, 2.2);
    const base = wallTop + (bottom - wallTop) * 0.55;
    segment(v, a, base, b, base, withAlpha(mainColor(v), 0.6), 1.2, [4, 4]);
    const g = v.g;
    g.save();
    g.beginPath();
    for (let i = 0; i <= 80; i++) {
      const x = x0 + ((x1 - x0) * i) / 80;
      const d = Math.abs(x - (x0 + x1) / 2) / ((b - a) / 2);
      const val = d <= 1 ? Math.cos(d * 1.15) : Math.cos(1.15) * Math.exp(-2.6 * (d - 1));
      const y = base - val * (base - top) * 0.75;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.strokeStyle = v.th.series[2]!;
    g.lineWidth = 2.6;
    g.stroke();
    g.restore();
    dot(v, (x0 + x1) / 2, bottom - 4, 3, v.th.text);
  }
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: r.h - 8 };
  const accent = task.level === 'basic' ? mainColor(v) : v.th.series[4]!;
  card(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 10;
  const full = c.w - 20;
  const band = v.compact ? 108 : Math.min(150, Math.max(96, r.h * 0.23));
  const bottom = c.y + c.h - band - 8;
  let y = c.y + 6;
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 16, { size: wide ? 16 : 14, weight: 700, color: accent });
  if (wide) text(v, score, c.x + c.w - 12, y + 16, { size: 12.5, color: v.th.muted, align: 'right' });
  y += 24;
  const sideW = wide && task.figure ? Math.min(250, full * 0.36) : 0;
  const w = sideW ? full - sideW - 14 : full;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 14.5 : 13, weight: 500 }) + 6;
  if (task.figure) {
    if (wide) figure(v, { x: c.x + c.w - 10 - sideW, y: c.y + 34, w: sideW, h: 150 }, task);
    else {
      // Am Handy nur, wenn darunter Platz für Antworten und Rückmeldung bleibt
      const need = task.options ? 250 : 110;
      const fh = Math.min(90, bottom - y - need);
      if (fh >= 46) {
        figure(v, { x, y, w: full, h: fh }, task);
        y += fh + 4;
      }
    }
  }
  const done = showSolution(s);
  if (task.options) {
    // Nach der Auflösung nur noch die eigene und die richtige Antwort, damit alles Platz hat
    task.options.forEach((o, i) => {
      if (done && v.compact && i !== task.answer && s.answer.trim() !== String(i + 1)) return;
      const lines = wrap(v, o[v.lang], w - 56, 12.5);
      const h = Math.max(v.compact ? 36 : 34, lines.length * 16 + 10);
      drawOption(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
      y += h + 5;
    });
  } else {
    y += paragraph(v, v.tr(task.unit ? 'qHowUnit' : 'qHowNum', { u: task.unit }), x, y, w, { size: 12.5, color: v.th.muted }) + 4;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('qYour', { a: `${mine}${task.unit ? ` ${task.unit}` : ''}` }), x, y + 14, { size: 14, weight: 700 });
      y += 22;
    }
  }
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const mark = ok ? '✓ ' : bad ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(ok ? 'qOk' : bad ? 'qNo' : 'qInvalid'), x, y, w, { size: 13.5, weight: 700, color: ok ? okColor(v) : bad ? badColor(v) : v.th.muted }) + 2;
    if (done) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 12.5, color: v.th.muted }) + 2;
    else if (bad) y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 12.5, color: v.th.muted }) + 2;
  }
  if (!wide && !s.verdict) line(v, score, x, Math.min(bottom - 2, y + 14), full, { size: 12, color: v.th.muted });
  // Fotos zum Thema; bleibt viel Platz, wachsen sie bzw. stehen in zwei Reihen
  const end = c.y + c.h - 4;
  const list = [...new Set<ImageKey>([...task.photos, 'lupe', 'chip', 'wafer'])];
  const free = end - y - 8;
  if (v.compact) {
    if (free > 250) {
      photos(v, x, end - 232, full, end - 120, list);
      photos(v, x, end - 112, full, end, list.slice(2));
    } else photos(v, x, Math.max(end - band, y + 4), full, end, list);
  } else {
    const h = Math.min(220, Math.max(band, free));
    photos(v, x, Math.max(y + 4, end - h), full, end, list.slice(0, 4), 240);
  }
}

function drawOption(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 15, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 30, mid + (k - (lines.length - 1) / 2) * 16, { size: 12.5, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 12, mid, { size: 16, weight: 700, color: col!, align: 'center', base: 'middle' });
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}
