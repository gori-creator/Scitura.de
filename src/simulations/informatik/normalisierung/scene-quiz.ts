/** Ansicht „Üben“: Aufgabe mit Abbildung, Antworten zum Antippen oder eine Zahl eintragen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, paragraph, text, wrap, type View } from './common';
import { badColor, mainColor, okColor, panel } from './parts';
import { drawGrids, fitRow, placeGrids, planGrid, type GridLook } from './table';
import { arrow, TASK_COUNT, type Figure, type Task, type Verdict } from './tasks';
import { drawTile, type ImageKey } from './tiles';

/** Kachel zur Aufgabe; breit steht sie unter der Abbildung, schmal unten, wenn Platz ist. */
const TILES: Record<number, readonly ImageKey[]> = {
  1: ['umzugskartons', 'filzstifte', 'aktenvernichter', 'radiergummi', 'kassenbon', 'staffelstaebe'],
  2: ['roboter', 'schulhefte', 'staffelstaebe'],
  3: ['schubladen', 'notizblock', 'kopien', 'karteikasten'],
  4: ['lupe', 'kassenbon', 'staffelstaebe', 'schachbrett'],
  5: ['staffelstaebe', 'schachbrett', 'kassenbon'],
  6: ['kopien', 'notizblock', 'karteikasten', 'schachbrett', 'schubladen'],
  7: ['schere', 'schubladen'],
  8: ['lupe', 'karteikasten'],
  9: ['lupe', 'notizblock'],
  10: ['puzzle', 'schachbrett'],
  11: ['papierstuecke', 'schere'],
  12: ['karteikasten', 'umzugskartons', 'kassenbon', 'kopien'],
};
function tileOf(task: Task): ImageKey {
  const list = TILES[task.kind]!;
  return list[Math.floor((task.n - 1) / TASK_COUNT) % list.length]!;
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
/** Abbildung zur Aufgabe mit ihrer Höhe. */
function figureFor(v: View, f: Figure | null, w: number, room: number): Drawer | null {
  if (!f) return null;
  if (f.k === 'deps') {
    const list = f.deps.map(arrow);
    const lead = [v.tr('qCols', { c: f.cols.join(', ') }), ...(f.pk.length ? [v.tr('qKey', { k: f.pk.join(', ') })] : [])];
    const per = Math.max(1, Math.floor((w - 16) / 118));
    const h = 14 + lead.length * 20 + Math.ceil(list.length / per) * 24 + 4;
    return {
      h,
      draw: (r) => {
        panel(v, { ...r, h });
        lead.forEach((s, i) => text(v, s, r.x + 12, r.y + 22 + i * 20, { size: 13.5, weight: i ? 700 : 400 }));
        list.forEach((s, i) => text(v, s, r.x + 12 + (i % per) * 118, r.y + 26 + lead.length * 20 + Math.floor(i / per) * 24, { size: 14.5, weight: 700, mono: true }));
      },
    };
  }
  const o = (rowH: number): GridLook => ({ fill: f.list.length === 1, rowH });
  const items = (rowH: number) => f.list.map((t) => ({ t, o: o(rowH) }));
  const rowH = fitRow(v, w, room, v.compact ? 18 : 21, items);
  return { h: placeGrids(v, { x: 0, y: 0, w }, items(rowH)).h, draw: (r) => void drawGrids(v, r, items(rowH)) };
}

/** Breite der rechten Spalte: Tabellen mit vielen Spalten brauchen mehr Platz. */
function figureWidth(v: View, f: Figure | null): number {
  if (!f) return 270;
  if (f.k === 'deps') return 300;
  return Math.min(400, Math.max(300, ...f.list.map((t) => planGrid(v, t, 400).w)));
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
  const tw = figureWidth(v, task.figure);
  const figure = figureFor(v, task.figure, wide ? tw : r.w, wide ? r.h : r.h - asked - optH - 82);
  if (wide) {
    if (figure) figure.draw({ x: x + r.w - tw, y, w: tw, h: figure.h });
    const ty = y + (figure ? figure.h + 12 : 0);
    const free = r.y + r.h - ty;
    if (free > 80) drawTile(v, { x: x + r.w - tw, y: ty, w: tw, h: Math.min(206, free) }, tile);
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
  if (!wide && h > 90) {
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
