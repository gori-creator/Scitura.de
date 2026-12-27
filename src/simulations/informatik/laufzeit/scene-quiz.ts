/** Ansicht „Üben“: Aufgabe mit Programm, Antworten zum Antippen oder eine Zahl eintragen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, paragraph, text, wrap, type View } from './common';
import { badColor, codeBox, mainColor, okColor } from './parts';
import { TASK_COUNT, type Task, type Verdict } from './tasks';
import { PROGRAM, PROGRAMS } from './model';
import { drawTile, type ImageKey } from './tiles';

/** Kachel zur Aufgabe; breit steht sie unter der Zeichnung, schmal unten, wenn Platz ist. */
const TILES: Record<number, readonly ImageKey[]> = {
  1: ['zaehler', 'eier', 'glaeser', 'papier'],
  2: ['zaehler', 'glaeser', 'papier'],
  3: ['hase', 'schnecke', 'reis'],
  4: ['stoppuhr', 'zaehler', 'lupe', 'laptop'],
  5: ['stoppuhr', 'sanduhr'],
  6: ['lupe', 'buch'],
  7: ['schranke'],
  8: ['papier', 'reis', 'glaeser'],
  9: ['schranke', 'schranke', 'puzzle', 'schloss'],
  10: ['hase', 'schnecke'],
  11: ['schranke'],
  12: ['server', 'laptop'],
};
function tileOf(task: Task): ImageKey | undefined {
  const list = TILES[task.kind];
  return list?.[Math.floor((task.n - 1) / TASK_COUNT) % list.length];
}

export interface QuizState {
  n: number;
  task: Task;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}
export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const accent = mainColor(v);
  const c: Rect = { x: 8, y: 8, w: r.w - 16, h: r.h - 16 };
  card(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 14;
  const full = c.w - 28;
  let y = c.y + 12;
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (wide) text(v, score, c.x + c.w - 14, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 19;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 26;
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);
  const area: Rect = { x, y, w: full, h: c.y + c.h - 8 - y };
  drawPlain(v, area, s, solution, accent);
}

/** Programm mit Hinweis an den gezählten Zeilen. */
function noted(v: View, task: Task): string {
  const lines = task.code!.split('\n');
  const id = PROGRAMS.find((p) => PROGRAM[p].body.join() === lines.slice(1).join());
  return id ? lines.map((l, i) => (PROGRAM[id].marks.includes(i + 1) ? `${l}  # ${v.tr('cMark')}` : l)).join('\n') : task.code!;
}

type Drawer = { h: number; draw: (r: Rect) => void };
/** Zeichnung zur Aufgabe mit ihrer Höhe. */
function figureFor(v: View, task: Task): Drawer | null {
  if (task.code) {
    const h = task.code.split('\n').length * (v.compact ? 12.5 : 14) * 1.45 + 18;
    return { h, draw: (r) => void codeBox(v, { x: r.x, y: r.y, w: r.w, maxH: r.h }, noted(v, task), task.mark) };
  }
  return null;
}

function drawPlain(v: View, r: Rect, s: QuizState, solution: boolean, accent: string): void {
  const { task } = s;
  const wide = !v.compact;
  const { x } = r;
  let { y } = r;
  let w = r.w;
  const tile = tileOf(task);
  const figure = figureFor(v, task);
  if (wide) {
    const tw = figure ? 330 : 270;
    if (figure) figure.draw({ x: x + r.w - tw, y, w: tw, h: figure.h });
    if (tile) drawTile(v, { x: x + r.w - tw, y: y + (figure ? figure.h + 12 : 0), w: tw, h: 206 }, tile);
    w = r.w - tw - 20;
  }
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 9 }) + 6;
  if (!wide && figure) {
    figure.draw({ x, y, w: r.w, h: figure.h });
    y += figure.h + 10;
  }
  const bottom = r.y + r.h;
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 19;
    const rowH = v.compact ? 48 : 46;
    task.options.forEach((o, i) => {
      drawOption(v, { x, y, w, h: rowH }, o[v.lang], i, s, solution, accent);
      y += rowH + 6;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('qYour', { a: mine }), x, y + 12, { size: 16, weight: 700 });
      y += 26;
    }
  }
  // Schmal: Das Bild steht unten, wenn neben der Rückmeldung noch Platz ist
  let end = bottom;
  // Der Platz für die Lösung bleibt immer frei, damit das Bild beim Prüfen nicht springt
  const need = wrap(v, task.solution[v.lang], r.w, 13.5, 400).length * 19 + (task.options || s.answer.trim() ? 44 : 70);
  const h = Math.min(300, bottom - y - need);
  if (!wide && tile && h > 90) {
    drawTile(v, { x, y: bottom - h, w: r.w, h }, tile);
    end -= h + 8;
  }
  if (s.verdict) drawVerdict(v, x, y, w, end, s, solution);
}

function drawOption(v: View, rr: Rect, label: string, i: number, s: QuizState, solution: boolean, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = solution && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const g = v.g;
  g.save();
  roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
  g.fillStyle = correct ? withAlpha(okColor(v), 0.18) : wrong ? withAlpha(badColor(v), 0.14) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : withAlpha(v.th.text, 0.2);
  g.lineWidth = selected || correct ? 2 : 1;
  g.setLineDash(wrong ? [5, 3] : []);
  g.stroke();
  g.restore();
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 18, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  let size = 13.5;
  let lines = wrap(v, label, rr.w - 60, size, 400);
  // Drei Zeilen passen nur knapp: erst etwas kleiner versuchen
  if (lines.length > 2) {
    size = 12.5;
    lines = wrap(v, label, rr.w - 60, size, 400).slice(0, 3);
  }
  const lh = lines.length > 2 ? 14 : 17;
  lines.forEach((ln, k) => text(v, ln, rr.x + 36, mid + (k - (lines.length - 1) / 2) * lh, { size, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 14, mid, { size: 16, weight: 700, color: correct ? okColor(v) : badColor(v), align: 'center', base: 'middle' });
  v.hit(`opt${i + 1}`, rr, `${i + 1}: ${label}`);
}

function drawVerdict(v: View, x: number, y0: number, w: number, bottom: number, s: QuizState, solution: boolean): void {
  let y = y0;
  const { task, verdict } = s;
  const col = verdict === 'ok' ? okColor(v) : verdict === 'wrong' ? badColor(v) : v.th.muted;
  const mark = verdict === 'ok' ? '✓ ' : verdict === 'wrong' ? '✗ ' : '';
  y += paragraph(v, mark + v.tr(verdict === 'ok' ? 'qOk' : verdict === 'wrong' ? 'qNo' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
  if (solution) paragraph(v, task.solution[v.lang], x, y, w, { size: 13.5, color: v.th.muted, maxLines: Math.max(2, Math.floor((bottom - y) / 19)) });
  else if (verdict === 'wrong') paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
}
