/**
 * Ansicht „Üben“: 12 Aufgabenarten auf zwei Niveaus. Auswahlantworten zum
 * Antippen (oder Nummer eingeben), Rechenaufgaben mit Toleranz, Lösungsweg
 * nach dem Prüfen. Aufbau wie in `kalk/scene-quiz.ts`.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, paragraph, wrap, type View } from './common';
import type { QuizTask } from './tasks';

export interface QuizState {
  n: number;
  task: QuizTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Toleranz als Zahl: Nachkommastellen so, dass nie „0“ für eine Toleranz größer 0 erscheint */
function tolText(v: View, tol: number): string {
  if (tol <= 0) return '0';
  const dec = tol >= 1 ? (tol % 1 ? 1 : 0) : Math.min(4, Math.max(2, Math.ceil(-Math.log10(tol)) + 1));
  return v.fmt.num(tol, dec);
}

/** Geschätzte Höhe der Karte; großzügig, damit nichts abgeschnitten wird */
function neededHeight(v: View, cw: number, s: QuizState): number {
  const w = cw - 32;
  const lh = (size: number) => Math.round(size * 1.4);
  let h = 52 + (cw >= 560 ? 0 : 18);
  h += wrap(v, loc(v, s.task.question), w, 15.5).length * lh(15.5) + 10;
  if (s.task.options) {
    h += 20;
    for (const o of s.task.options) h += Math.max(40, 16 + wrap(v, loc(v, o), w - 44, 14).length * 18) + 6;
  } else h += 22 + (s.answer.trim() ? 24 : 0);
  h += 4 + (s.verdict ? 24 : 0);
  if (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2)) {
    let sol = loc(v, s.task.solution);
    if (!s.task.options) sol += ` ${v.tr('qTol', { tol: tolText(v, s.task.tolerance ?? 0), unit: s.task.unit ?? '' }).replace(/ \)$/, ')')}`;
    h += 16 + wrap(v, sol, w, 14).length * lh(14);
  }
  return Math.ceil(h + 24);
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const pad = 12;
  const full: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  // Kartenhöhe an den Inhalt anpassen (keine große Leerfläche bei Zahlenaufgaben)
  const c: Rect = { ...full, h: Math.min(full.h, neededHeight(v, full.w, s)) };
  const accent = s.task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  let y = cardTitle(v, c, `${v.tr('qTitle', { n: s.n })} · ${v.tr(s.task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, accent);
  const x0 = c.x + 16;
  const w = c.w - 32;
  const bottom = c.y + c.h - 10;
  if (c.w >= 560) label(v, v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak }), c.x + c.w - 16, c.y + 22, { size: 12.5, align: 'right', color: v.th.muted });
  else {
    label(v, v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak }), c.x + 16, y + 2, { size: 12.5, color: v.th.muted });
    y += 18;
  }
  y += paragraph(v, loc(v, s.task.question), x0, y, w, { size: 15.5, weight: 500 }) + 10;
  if (s.task.options) {
    label(v, v.tr('qHow'), x0, y + 6, { size: 12.5, color: v.th.muted });
    y += 20;
    s.task.options.forEach((o, i) => {
      const lines = wrap(v, loc(v, o), w - 44, 14).length;
      const h = Math.max(40, 16 + lines * 18);
      const selected = s.answer.trim() === String(i + 1);
      const correct = s.verdict === 'ok' && i === s.task.answer;
      const rr = { x: x0, y, w, h };
      v.g.save();
      roundRect(v.g, rr.x, rr.y, rr.w, rr.h, 10);
      v.g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.16) : selected ? withAlpha(accent, v.th.dark ? 0.22 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
      v.g.fill();
      v.g.strokeStyle = correct ? v.th.series[2]! : selected ? accent : withAlpha(v.th.text, 0.15);
      v.g.lineWidth = selected || correct ? 2 : 1;
      v.g.stroke();
      v.g.restore();
      label(v, String(i + 1), rr.x + 16, rr.y + rr.h / 2, { size: 15, weight: 700, align: 'center', color: accent });
      paragraph(v, loc(v, o), rr.x + 34, rr.y + (rr.h - lines * 18) / 2 + 1, rr.w - 44, { size: 14, lineHeight: 18 });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${loc(v, o)}`);
      y += h + 6;
    });
  } else {
    label(v, v.tr('qHowNum', { unit: s.task.unit ? ` (in ${s.task.unit})` : '' }), x0, y + 6, { size: 12.5, color: v.th.muted });
    y += 22;
    if (s.answer.trim()) {
      label(v, v.tr('qYour', { a: s.answer.trim() + (s.task.unit ? ` ${s.task.unit}` : '') }), x0, y + 6, { size: 15, weight: 600 });
      y += 24;
    }
  }
  y += 4;
  if (s.verdict === 'invalid') {
    label(v, v.tr('qBad'), x0, y + 6, { size: 14, weight: 650, color: v.th.series[1] });
    y += 24;
  } else if (s.verdict === 'ok') {
    label(v, v.tr('qOk'), x0, y + 6, { size: 15, weight: 700, color: v.th.series[2] });
    y += 24;
  } else if (s.verdict === 'wrong') {
    label(v, v.tr('qNo'), x0, y + 6, { size: 15, weight: 700, color: v.th.series[1] });
    y += 24;
  }
  if (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2)) {
    label(v, v.tr('qSol'), x0, y + 6, { size: 14, weight: 700 });
    y += 16;
    let sol = loc(v, s.task.solution);
    if (!s.task.options) sol += ` ${v.tr('qTol', { tol: tolText(v, s.task.tolerance ?? 0), unit: s.task.unit ?? '' }).replace(/ \)$/, ')')}`;
    paragraph(v, sol, x0, y, w, { size: 14, maxH: Math.max(20, bottom - y) });
  }
}
