/**
 * Ansicht „Üben“: Aufgaben auf zwei Niveaus. Auswahlantworten zum Antippen
 * (oder Nummer eingeben), Zahlenantworten im Eingabefeld; nach dem Prüfen
 * folgt der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, drawSortArray, paragraph, text, wrap, type View } from './common';
import type { SortState } from './model';
import type { SortTask } from './tasks';

export interface QuizState {
  n: number;
  task: SortTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

function plain(values: number[]): SortState {
  return { values, ids: values.map((_, i) => i), roles: values.map(() => null), ptrs: [], vars: [], sorted: 0 };
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const pad = 10;
  const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const accent = s.task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  const x0 = c.x + 14;
  const w = c.w - 28;
  const wide = c.w >= 600 && !v.compact;
  let y = c.y + 12;
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(s.task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x0, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (wide) text(v, score, c.x + c.w - 14, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 20;
    text(v, score, x0, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 26;

  // gezeigte Reihungen
  const arrays: { values: number[]; label: string }[] = [];
  if (s.task.show.length) arrays.push({ values: s.task.show, label: s.task.showLabel[v.lang] });
  if (s.task.show2) arrays.push({ values: s.task.show2, label: s.task.show2Label?.[v.lang] ?? '' });
  const arrH = wide ? 64 : 54;
  for (const a of arrays) {
    text(v, a.label, x0, y + 10, { size: 12.5, color: v.th.muted });
    const area: Rect = { x: x0, y: y + 14, w: Math.min(w, a.values.length * 62), h: arrH };
    drawSortArray(v, area, plain(a.values), { style: 'cells', showIndex: false, noPointers: true, showValue: true });
    y += 14 + arrH + 8;
  }

  y += paragraph(v, s.task.question[v.lang], x0, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 5 }) + 8;

  if (s.task.options) {
    text(v, v.tr('qHow'), x0, y + 11, { size: 12.5, color: v.th.muted });
    y += 20;
    const rowH = v.compact ? 49 : 40;
    // Kurze Verfahrensnamen passen breit in zwei Spalten; so bleibt Platz für den Lösungsweg
    const cols = wide && s.task.kind >= 13 && s.task.kind !== 15 ? 2 : 1;
    const colW = (w - (cols - 1) * 8) / cols;
    s.task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      const correct = s.verdict === 'ok' && i === s.task.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const rr: Rect = { x: x0 + (i % cols) * (colW + 8), y, w: colW, h: rowH };
      const g = v.g;
      g.save();
      roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
      g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.18) : wrong ? withAlpha(v.th.series[1]!, 0.14) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
      g.fill();
      g.strokeStyle = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : withAlpha(v.th.text, 0.2);
      g.lineWidth = selected || correct ? 2 : 1;
      g.setLineDash(wrong ? [5, 3] : []);
      g.stroke();
      g.restore();
      text(v, String(i + 1), rr.x + 18, rr.y + rr.h / 2, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
      const lines = wrap(v, o[v.lang], rr.w - 56, 13.5).slice(0, 2);
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 17, { size: 13.5, base: 'middle', mono: s.task.kind !== 5 && s.task.kind !== 11 && s.task.kind < 13 }));
      if (correct) text(v, '✓', rr.x + rr.w - 16, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[2]!, align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 16, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      if (i % cols === cols - 1 || i === s.task.options!.length - 1) y += rowH + 6;
    });
  } else {
    const unit = s.task.unit ? ` (${s.task.unit[v.lang]})` : '';
    text(v, v.tr('qHowNum', { unit }), x0, y + 11, { size: 12.5, color: v.th.muted });
    y += 24;
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() + (s.task.unit ? ` ${s.task.unit[v.lang]}` : '') }), x0, y + 12, { size: 15, weight: 700, mono: true });
      y += 26;
    }
  }

  // Urteil und Lösung
  if (s.verdict) {
    const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), x0, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
    if (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2)) {
      const room = Math.max(40, c.y + c.h - 8 - y);
      paragraph(v, s.task.solution[v.lang], x0, y, w, { size: wide ? 13.5 : 12.5, color: v.th.muted, maxLines: Math.max(2, Math.floor(room / 17)) });
    } else if (s.verdict === 'wrong') {
      paragraph(v, v.tr('qAgain'), x0, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
    }
  }
}
