/** Ansicht „Üben“: Aufgabe mit Programmzeilen, Antworten zum Antippen oder Zahl eintragen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, box, card, line, mainColor, okColor, paragraph, text, wrap, type View } from './common';
import type { Task, Verdict } from './tasks';
import { drawTile, photos, type ImageKey } from './tiles';

/** Weitere Fotos unter der Aufgabe, wenn Platz bleibt (je Aufgabenart). */
const MORE: readonly (readonly ImageKey[])[] = [
  ['kontoauszug', 'bund', 'laptop'],
  ['sparschwein', 'bund', 'server'],
  ['badtuer', 'schluessel', 'kiste'],
  ['schranke', 'drehkreuz', 'tuer'],
  ['eier', 'paket', 'stapel'],
  ['badtuer', 'kiste', 'ampel'],
  ['laptop', 'schaltuhr', 'server'],
  ['parkhaus', 'drehkreuz', 'ampel'],
  ['enge', 'ampel', 'laptop'],
  ['teller', 'enge', 'ampel'],
  ['gabeln', 'stapel', 'bund'],
  ['server', 'laptop', 'schaltuhr'],
];

export interface QuizState {
  n: number;
  task: Task;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
  /** Verdeckte Aufgabe (geteilter Link): keine Lösung zeigen. */
  hidden: boolean;
}

/** Lösung erst nach richtiger Antwort oder zwei Fehlversuchen. */
export const showSolution = (s: Pick<QuizState, 'verdict' | 'tries'> & { hidden?: boolean }): boolean => !s.hidden && (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2));

/** Programmzeilen an Semikolons umbrechen, Folgezeilen eingerückt. */
export function codeLines(v: View, code: string, width: number): string[] {
  const parts = code.split('; ');
  const out: string[] = [];
  let row = '';
  for (const [i, part] of parts.entries()) {
    const piece = i < parts.length - 1 ? `${part};` : part;
    const next = row ? `${row} ${piece}` : piece;
    if (row && wrap(v, next, width, 13, 400, true).length > 1) {
      out.push(row);
      row = `    ${piece}`;
    } else row = next;
  }
  out.push(row);
  return out;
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
  const sideW = wide ? Math.min(260, full * 0.34) : 0;
  const w = wide ? full - sideW - 16 : full;
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500 }) + 8;
  if (task.code.length) {
    const rows = task.code.flatMap((l) => codeLines(v, l[v.lang], w - 20));
    const h = rows.length * 19 + 12;
    box(v, { x, y, w, h });
    rows.forEach((row, i) => {
      const indent = row.length - row.trimStart().length;
      line(v, row.trimStart(), x + 10 + indent * 4, y + 20 + i * 19, w - 16 - indent * 4, { size: 13, mono: true });
    });
    y += h + 8;
  }
  if (wide) drawTile(v, { x: c.x + c.w - 12 - sideW, y: c.y + 40, w: sideW, h: Math.min(250, bottom - c.y - 40) }, task.photo);
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12, color: v.th.muted });
    y += 17;
    task.options.forEach((o, i) => {
      const lines = wrap(v, o[v.lang], w - 58, 13);
      const h = Math.max(wide ? 36 : 44, lines.length * 17 + 12);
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
    if (showSolution(s)) y += paragraph(v, task.solution[v.lang], x, y, w, { size: 13, color: v.th.muted }) + 4;
    else if (bad && !s.hidden) y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted }) + 4;
  }
  if (wide && bottom - y > 110) {
    const h = Math.min(190, bottom - y - 8);
    // Nur unter der Aufgabenspalte, rechts steht schon das große Foto
    photos(v, x, bottom - h, w, bottom, MORE[task.kind]!.map((key) => ({ key })), h);
  }
  // Schmal: Die Fotos füllen den Platz darunter, bei viel Platz in zwei Reihen
  if (!wide && bottom - y > 90) {
    const free = bottom - y - 4;
    const second = free > 230 ? Math.min(170, Math.round(free * 0.4)) : 0;
    const h = Math.min(260, free - (second ? second + 8 : 0));
    drawTile(v, { x, y: bottom - h - (second ? second + 8 : 0), w: full, h }, task.photo);
    if (second) photos(v, x, bottom - second, full, bottom, MORE[task.kind]!.filter((key) => key !== task.photo).slice(0, 2).map((key) => ({ key })), second);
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
