/** Ansicht „Üben“: Aufgabe mit Programm oder Grafik, Antworten zum Antippen, Zahl eintragen oder eine Funktion reparieren. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chip, paragraph, text, wrap, type View } from './common';
import { badColor, codeBox, mainColor, okColor, panel, type Tv } from './parts';
import { figureOf } from './programs';
import { drawSegments } from './scene-figure';
import { fixSource, judgeFix, parseFix, SLOTS, type Parts, type RecTask, type Verdict } from './tasks';
import { drawTile, type ImageKey } from './tiles';

/** Bei den Wissensfragen wechselt das Bild mit dem Thema. */
const WORD_TILES: readonly ImageKey[] = ['spiegel', 'matroschka', 'teller', 'teller'];
const DEEP_TILES: readonly ImageKey[] = ['kaninchen', 'karussell', 'teller', 'hanoi'];
/** Kachel zur Aufgabe (nur bei Aufgaben ohne eigene Zeichnung). */
function tileOf(task: RecTask): ImageKey | undefined {
  const round = Math.floor((task.n - 1) / 12);
  if (task.kind === 5) return 'hanoi';
  return task.kind === 6 ? WORD_TILES[round % 4] : task.kind === 11 ? DEEP_TILES[round % 4] : undefined;
}

export interface QuizState {
  n: number;
  task: RecTask;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}
/** Aktuelle Teile der Reparatur-Aufgabe; ohne Eingabe die fehlerhafte Fassung. */
export const partsOf = (s: Pick<QuizState, 'task' | 'answer'>): Parts => parseFix(s.answer) ?? [...s.task.fix!.start];
/** Rückmeldung zur reparierten Funktion. */
export function judgeText(v: Tv, s: Pick<QuizState, 'task' | 'answer'>): string {
  if (!s.task.fix) return '';
  const bad = judgeFix(s.task.fix, partsOf(s));
  if (!bad) return '';
  return bad.got === null ? v.tr('fNever', { n: bad.n }) : v.tr('fGot', { n: bad.n, a: v.fmt.num(bad.got), b: v.fmt.num(bad.want) });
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
  if (task.fix) drawFix(v, area, s, solution);
  else drawPlain(v, area, s, solution, accent);
}

type Drawer = { h: number; draw: (r: Rect) => void };
/** Zeichnung zur Aufgabe mit ihrer Höhe. */
function figureFor(v: View, task: RecTask): Drawer | null {
  if (task.code) {
    const h = task.code.split('\n').length * (v.compact ? 12.5 : 14) * 1.45 + 18;
    return { h, draw: (r) => void codeBox(v, { x: r.x, y: r.y, w: r.w, maxH: r.h }, task.code!) };
  }
  if (task.figure) {
    const { id, depth } = task.figure;
    return {
      h: v.compact ? 140 : 220,
      draw: (r) => {
        panel(v, r);
        drawSegments(v, { x: r.x + 14, y: r.y + 14, w: r.w - 28, h: r.h - 28 }, { figure: figureOf(id), depth, angle: 25, factor: 0.7, shown: 100, color: 'tiefe' });
      },
    };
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
    else if (tile) drawTile(v, { x: x + r.w - tw, y, w: tw, h: 206 }, tile);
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
  if (!wide && tile && bottom - y > 250) {
    const h = Math.min(170, bottom - y - 120);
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
  // Programmteile in fester Zeichenbreite
  const mono = s.task.kind === 2;
  text(v, String(i + 1), rr.x + 18, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  let size = 13.5;
  let lines = wrap(v, label, rr.w - 60, size, 400, mono);
  // Drei Zeilen passen nur knapp: erst etwas kleiner versuchen
  if (lines.length > 2) {
    size = 12.5;
    lines = wrap(v, label, rr.w - 60, size, 400, mono).slice(0, 3);
  }
  const lh = lines.length > 2 ? 14 : 17;
  lines.forEach((ln, k) => text(v, ln, rr.x + 36, mid + (k - (lines.length - 1) / 2) * lh, { size, base: 'middle', mono }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 14, mid, { size: 16, weight: 700, color: correct ? okColor(v) : badColor(v), align: 'center', base: 'middle' });
  v.hit(`opt${i + 1}`, rr, `${i + 1}: ${label}`);
}

function drawVerdict(v: View, x: number, y0: number, w: number, bottom: number, s: QuizState, solution: boolean): void {
  let y = y0;
  const { task, verdict } = s;
  const col = verdict === 'ok' ? okColor(v) : verdict === 'wrong' ? badColor(v) : v.th.muted;
  const mark = verdict === 'ok' ? '✓ ' : verdict === 'wrong' ? '✗ ' : '';
  y += paragraph(v, mark + v.tr(verdict === 'ok' ? 'qOk' : verdict === 'wrong' ? 'qNo' : task.fix ? 'qEmpty' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
  if (task.fix && verdict === 'wrong') y += paragraph(v, judgeText(v, s), x, y, w, { size: 13.5, maxLines: 3 }) + 2;
  if (solution) paragraph(v, task.solution[v.lang], x, y, w, { size: 13.5, color: v.th.muted, maxLines: Math.max(2, Math.floor((bottom - y) / 19)) });
  else if (verdict === 'wrong') paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
}

/** Funktion reparieren: vier Teile, jedes Antippen wechselt zur nächsten Möglichkeit. */
function drawFix(v: View, r: Rect, s: QuizState, solution: boolean): void {
  const parts = partsOf(s);
  const wide = !v.compact;
  const lw = wide ? r.w - 320 : r.w;
  let { y } = r;
  y += paragraph(v, s.task.question[v.lang], r.x, y, lw, { size: wide ? 15 : 13.5, weight: 500, maxLines: 6 }) + 10;
  const source = fixSource(parts, 3);
  if (wide) {
    const h = codeBox(v, { x: r.x + r.w - 300, y: r.y + 4, w: 300, maxH: 170 }, source);
    drawTile(v, { x: r.x + r.w - 300, y: r.y + h + 16, w: 300, h: 150 }, 'matroschka', v.tr('fTile'));
  } else y += codeBox(v, { x: r.x, y, w: r.w, maxH: 150 }, source) + 10;
  const rowH = 52;
  SLOTS.forEach((list, i) => {
    const mid = y + rowH / 2 - 3;
    const name = v.tr(`fSlot${i}`);
    const box: Rect = { x: r.x + lw - 104, y: y + 1, w: 104, h: rowH - 6 };
    wrap(v, name, lw - 116, 13.5, 600).forEach((ln, k, all) => text(v, ln, r.x, mid + (k - (all.length - 1) / 2) * 17, { size: 13.5, weight: 600, base: 'middle' }));
    chip(v, box, `${list[parts[i]!]!}  ⟳`, { size: 15, disabled: solution });
    if (!solution) v.hit(`slot-${i}`, box, v.tr('fChange', { n: name, a: list[parts[i]!]! }));
    y += rowH;
  });
  y += 4;
  if (s.verdict) drawVerdict(v, r.x, y, lw, r.y + r.h, s, solution);
}
