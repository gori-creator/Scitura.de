/** Ansicht „Üben“: Aufgabe mit Entfernungen, Gegenständen oder Programm, Antworten zum Antippen oder eine Zahl eintragen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawMatrix } from './draw-map';
import { card, paragraph, text, wrap, type View } from './common';
import { badColor, codeBox, mainColor, okColor } from './parts';
import type { Item } from './pack';
import { ITEM_NAMES, TASK_COUNT, type Task, type Verdict } from './tasks';
import { drawTile, type ImageKey } from './tiles';

/** Kachel zur Aufgabe; breit steht sie unter der Zeichnung, schmal unten, wenn Platz ist. */
const TILES: Record<number, readonly ImageKey[]> = {
  1: ['nadelkarte', 'landkarte'],
  2: ['globus', 'reisekoffer'],
  3: ['lieferwagen', 'muellauto'],
  4: ['rucksack', 'umzugskartons'],
  5: ['laptop', 'leiterplatte', 'muellauto', 'lieferwagen'],
  6: ['stoppuhr', 'sanduhr'],
  7: ['landkarte', 'nadelkarte'],
  8: ['reisekoffer', 'globus'],
  9: ['umzugskartons', 'muenzen'],
  10: ['sanduhr', 'laptop'],
  11: ['muellauto', 'leiterplatte'],
  12: ['muenzen', 'rucksack'],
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

type Drawer = { h: number; draw: (r: Rect) => void };
/** Zeichnung zur Aufgabe mit ihrer Höhe. */
function figureFor(v: View, task: Task, room: number): Drawer | null {
  const { matrix, items } = task;
  if (matrix) return { h: (matrix.length + 1) * (v.compact ? 25 : 27), draw: (r) => void drawMatrix(v, r.x, r.y, r.w, matrix) };
  if (items) return { h: 24 + items.length * ITEM_ROW, draw: (r) => drawItems(v, r, items) };
  if (!task.code) return null;
  const code = task.code[v.lang];
  const h = Math.min(room, code.split('\n').length * (v.compact ? 12.5 : 14) * 1.45 + 18);
  return { h, draw: (r) => void codeBox(v, { x: r.x, y: r.y, w: r.w, maxH: h }, code, 0, '', false) };
}

const ITEM_ROW = 24;
/** Gegenstände mit Gewicht und Punkten als kleine Tabelle. */
function drawItems(v: View, r: Rect, items: readonly Item[]): void {
  const cx = [r.x + r.w * 0.68, r.x + r.w * 0.96];
  text(v, v.tr('kg'), cx[0]!, r.y + 14, { size: 12, align: 'right', color: v.th.muted });
  text(v, v.tr('gPts'), cx[1]!, r.y + 14, { size: 12, align: 'right', color: v.th.muted });
  items.forEach((it, i) => {
    const y = r.y + 24 + i * ITEM_ROW;
    v.g.save();
    v.g.fillStyle = withAlpha(v.th.text, i % 2 ? 0.02 : 0.05);
    v.g.fillRect(r.x, y, r.w, ITEM_ROW - 2);
    v.g.restore();
    const mid = y + ITEM_ROW / 2 - 1;
    text(v, ITEM_NAMES[it.key][v.lang], r.x + 8, mid, { size: 13, weight: 600, base: 'middle' });
    text(v, String(it.w), cx[0]!, mid, { size: 13, mono: true, align: 'right', base: 'middle' });
    text(v, String(it.v), cx[1]!, mid, { size: 13, mono: true, align: 'right', base: 'middle' });
  });
}

function drawPlain(v: View, r: Rect, s: QuizState, solution: boolean, accent: string): void {
  const { task } = s;
  const wide = !v.compact;
  const { x } = r;
  let { y } = r;
  let w = r.w;
  const tile = tileOf(task);
  const rowH = v.compact ? 48 : 46;
  // Kurze Antworten stehen auf dem Handy zu zweit nebeneinander
  const cols = !wide && task.options?.every((o) => wrap(v, o[v.lang], r.w / 2 - 66, 13.5, 400).length === 1) ? 2 : 1;
  const optH = task.options ? 19 + Math.ceil(task.options.length / cols) * (rowH + 6) : 110;
  const asked = wide ? 0 : wrap(v, task.question[v.lang], w, 13.5, 500).length * 19 + 16;
  // Unter den Antworten bleibt Platz für Rückmeldung und Lösung
  const figure = figureFor(v, task, wide ? r.h : r.h - asked - optH - 82);
  if (wide) {
    const tw = figure ? 330 : 270;
    if (figure) figure.draw({ x: x + r.w - tw, y, w: tw, h: figure.h });
    const ty = y + (figure ? figure.h + 12 : 0);
    const free = r.y + r.h - ty;
    if (tile && free > 80) drawTile(v, { x: x + r.w - tw, y: ty, w: tw, h: Math.min(206, free) }, tile);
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
    const ow = (w - 6 * (cols - 1)) / cols;
    task.options.forEach((o, i) => drawOption(v, { x: x + (i % cols) * (ow + 6), y: y + Math.floor(i / cols) * (rowH + 6), w: ow, h: rowH }, o[v.lang], i, s, solution, accent));
    y += optH - 19;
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
