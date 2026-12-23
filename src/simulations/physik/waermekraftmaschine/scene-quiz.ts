/** Ansicht „Üben“: Aufgabe mit Bild, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, card, coldColor, heatColor, line, mainColor, paragraph, text, workColor, wrap, type View } from './common';
import { drawEngine } from './engine';
import { ottoCycle, ottoState } from './model';
import { band, straight } from './parts';
import type { Figure, Task, Verdict } from './tasks';
import { photos, type ImageKey } from './tiles';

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

const figureHeight = (f: Figure, compact: boolean): number => (!f ? 0 : f.type === 'engine' ? (compact ? 190 : 250) : compact ? 118 : 150);

/** Kleines Energieflussbild: oben warm, Maschine, unten kalt, rechts Arbeit. */
function flowFigure(v: View, r: Rect, f: Extract<Figure, { type: 'flow' }>): void {
  const cx = r.x + r.w * 0.34;
  const bw = Math.min(150, r.w * 0.44);
  const hot: Rect = { x: cx - bw / 2, y: r.y, w: bw, h: 24 };
  const cold: Rect = { x: cx - bw / 2, y: r.y + r.h - 24, w: bw, h: 24 };
  box(v, hot, { fill: withAlpha(heatColor(v), 0.16), stroke: heatColor(v) });
  box(v, cold, { fill: withAlpha(coldColor(v), 0.16), stroke: coldColor(v) });
  line(v, f.top || v.tr('hotRes'), cx, hot.y + 17, bw - 6, { size: 12, weight: 700, align: 'center' });
  line(v, f.bottom || v.tr('coldRes'), cx, cold.y + 17, bw - 6, { size: 12, weight: 700, align: 'center' });
  const mid = r.y + r.h / 2;
  if (f.w) {
    band(v, straight({ x: cx, y: hot.y + 24 }, { x: cx, y: mid - 20 }), 24, heatColor(v));
    band(v, straight({ x: cx, y: mid + 14 }, { x: cx, y: cold.y - 8 }), 16, coldColor(v));
    band(v, straight({ x: cx + 14, y: mid - 2 }, { x: r.x + r.w - 20, y: mid - 2 }), 12, workColor(v));
    box(v, { x: cx - 20, y: mid - 16, w: 40, h: 30 }, { fill: v.th.bg, stroke: v.th.axis, width: 2 });
    line(v, `W = ${f.w}`, r.x + r.w - 6, mid - 16, r.x + r.w - cx - 36, { size: 12, align: 'right' });
  } else band(v, straight({ x: cx, y: hot.y + 24 }, { x: cx, y: cold.y - 12 }), 24, heatColor(v));
  if (f.qh) line(v, `${f.w ? 'Q_h' : 'Q'} = ${f.qh}`, cx + 18, hot.y + 38, r.x + r.w - cx - 20, { size: 12 });
  if (f.w && f.qc) line(v, `Q_k = ${f.qc}`, cx + 18, cold.y - 12, r.x + r.w - cx - 20, { size: 12 });
}

function figure(v: View, r: Rect, task: Task): void {
  const f = task.figure;
  if (!f) return;
  if (f.type === 'flow') flowFigure(v, r, f);
  else {
    const c = ottoCycle(f.r, 1800);
    drawEngine(v, r, c, ottoState(c, f.s), true);
  }
}

/** Weitere passende Fotos je Aufgabenart. */
const EXTRA: ImageKey[][] = [
  ['kuehlturm', 'auto'],
  ['kohlekraftwerk', 'turbine'],
  ['auto', 'zuendkerze'],
  ['haus', 'klima'],
  ['hausheizung', 'fussboden'],
  ['haus', 'wasserkocher'],
  ['dampfmaschine', 'flamme'],
  ['auto', 'motorblock'],
  ['haus', 'aussengeraet'],
  ['thermoskanne', 'thermometer'],
  ['stausee', 'haus'],
  ['luftpumpe', 'pumpe'],
];

function drawOption(v: View, rr: Rect, lines: string[], label: string, i: number, s: QuizState, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = showSolution(s) && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const col = correct ? workColor(v) : wrong ? heatColor(v) : selected ? accent : null;
  box(v, rr, col ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2, dash: wrong ? [5, 3] : [] } : {});
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 16, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  lines.forEach((ln, k) => text(v, ln, rr.x + 32, mid + (k - (lines.length - 1) / 2) * 17, { size: 13, base: 'middle' }));
  v.hit(`opt-${i + 1}`, rr, `${i + 1}: ${label}`);
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  const accent = task.level === 'basic' ? mainColor(v) : v.th.series[5]!;
  card(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 12;
  const full = c.w - 24;
  let y = c.y + 8;
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 16, { size: wide ? 16 : 14, weight: 700 });
  if (wide) text(v, score, c.x + c.w - 12, y + 16, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 18;
    line(v, score, x, y + 16, full, { size: 12, color: v.th.muted });
  }
  y += 28;
  const bottom = c.y + c.h - 8;
  const fh = figureHeight(task.figure, v.compact);
  const sideW = wide ? Math.min(280, full * 0.36) : 0;
  const w = wide ? full - sideW - 16 : full;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500 }) + 8;

  if (wide) {
    if (fh) figure(v, { x: c.x + c.w - 12 - sideW, y: c.y + 46, w: sideW, h: fh }, task);
  } else if (fh) {
    figure(v, { x, y, w: full, h: fh }, task);
    y += fh + 8;
  }

  if (task.options) {
    y += paragraph(v, v.tr('qHow'), x, y, w, { size: 12, color: v.th.muted }) + 4;
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 46, 13);
      const h = Math.max(40, lines.length * 17 + 12);
      drawOption(v, { x, y, w, h }, lines, o[v.lang], i, s, accent);
      y += h + 6;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), x, y, w, { size: 12.5, color: v.th.muted }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('qYour', { a: `${mine}${task.unit && !mine.endsWith(task.unit) ? ` ${task.unit}` : ''}` }), x, y + 14, { size: 15, weight: 700 });
      y += 24;
    }
  }
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    const bad = s.verdict === 'wrong';
    const mark = ok ? '✓ ' : bad ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(ok ? 'qOk' : bad ? 'qNo' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: ok ? workColor(v) : bad ? heatColor(v) : v.th.muted }) + 4;
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13, color: v.th.muted }) + 4;
    else if (bad) y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted }) + 4;
  }
  // Fotos zum Thema: am Schreibtisch als Reihe, am Handy zu zweit
  if (wide) {
    const from = Math.max(y + 8, c.y + 46 + (fh ? fh + 10 : 0));
    photos(v, x, from, full, bottom, [{ key: task.photo }, ...EXTRA[task.kind]!.map((key) => ({ key }))], 300);
  } else {
    // am Handy zwei Kacheln nebeneinander, unten bündig
    const from = Math.max(y + 6, bottom - 150);
    photos(v, x, from, full, bottom, [{ key: task.photo }, ...EXTRA[task.kind]!.map((key) => ({ key }))], 150);
  }
}

