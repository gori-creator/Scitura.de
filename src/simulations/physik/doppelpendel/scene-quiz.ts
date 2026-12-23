/** Ansicht „Üben“: Aufgabe mit Bild, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, box, card, line, mainColor, okColor, paragraph, text, wrap, type View } from './common';
import { DEG } from './model';
import { axes, drawMount, drawSwinger, fitScene, path, reachCircle, ticks } from './parts';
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
  if (f.type === 'pendel') {
    const P = { m1: 1, m2: 1, l1: 1, l2: 1 };
    const map = fitScene(r, 2, 8);
    reachCircle(v, map, 2);
    drawSwinger(v, map, { state: [f.a1 * DEG, f.a2 * DEG, 0, 0], pendulum: P, color: mainColor(v) });
    drawMount(v, map);
  } else {
    const lo = Math.floor(Math.log10(f.d1)) - 0;
    const hi = Math.ceil(Math.log10(f.d2));
    const ys: number[] = [];
    for (let y = lo; y <= hi; y++) ys.push(y);
    const ax = axes(v, r, [0, f.t2 + 2], [lo, hi], {
      xTicks: ticks(0, f.t2 + 2, 6),
      yTicks: ys,
      fy: (e) => (e === 0 ? '1°' : e === 1 ? '10°' : `${v.fmt.num(10 ** e, 4)}°`),
      xName: 't / s',
    });
    path(v, ax, [[f.t1, Math.log10(f.d1)], [f.t2, Math.log10(f.d2)]], { color: mainColor(v), width: 2.4 });
    path(v, ax, [[f.t1, Math.log10(f.d1)], [f.t2, Math.log10(f.d2)]], { color: mainColor(v), dots: 4.5 });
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
  const sideW = wide && task.figure ? Math.min(310, full * 0.4) : 0;
  const w = sideW ? full - sideW - 14 : full;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 14.5 : 13, weight: 500 }) + 6;
  if (task.figure) {
    if (wide) figure(v, { x: c.x + c.w - 10 - sideW, y: c.y + 34, w: sideW, h: Math.max(150, Math.min(270, bottom - c.y - 40)) }, task);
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
      text(v, v.tr('qYour', { a: `${mine.replace(/^-/, '−')}${task.unit === '°' ? '°' : task.unit ? ` ${task.unit}` : ''}` }), x, y + 14, { size: 14, weight: 700 });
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
  const list = [...new Set<ImageKey>([...task.photos, 'doppel', 'kugel', 'stoppuhr'])];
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
