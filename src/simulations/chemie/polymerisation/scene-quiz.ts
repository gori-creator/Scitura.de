/**
 * Ansicht „Üben“: 12 Aufgabenarten zur Polymerisation auf zwei Niveaus. Auswahlantworten zum
 * Antippen (oder Nummer eingeben), Rechenaufgaben mit Toleranz, Lösungsweg
 * nach dem Prüfen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, paragraph, wrap, type View } from './common';
import type { PolyTask } from './tasks';

export interface QuizState {
  n: number;
  task: PolyTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const pad = 12;
  const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const accent = s.task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  let y = cardTitle(v, c, `${v.tr('qTitle', { n: s.n })} · ${v.tr(s.task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, accent);
  const x0 = c.x + 16;
  const w = c.w - 32;
  if (c.w >= 560) label(v, v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak }), c.x + c.w - 16, c.y + 22, { size: 12, align: 'right', color: v.th.muted });
  else {
    label(v, v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak }), c.x + 16, y + 2, { size: 12, color: v.th.muted });
    y += 18;
  }
  // Lange Strukturformeln dürfen an Bindungen umbrechen, nicht in Atomgruppen.
  const formulaBreaks = (value: string) => value.replace(/([₂₃₄₅A-Z)])–(?=[A-Z(])/g, '$1–\u200b');
  y += paragraph(v, formulaBreaks(loc(v, s.task.question)), x0, y, w, { size: 15, weight: 500 }) + 10;
  if (s.task.options) {
    label(v, v.tr('qHow'), x0, y + 6, { size: 12, color: v.th.muted });
    y += 20;
    s.task.options.forEach((o, i) => {
      const displayed = formulaBreaks(loc(v, o));
      const lines = wrap(v, displayed, w - 44, 13).length;
      const h = Math.max(36, 16 + lines * 17);
      const selected = s.answer.trim() === String(i + 1);
      const correct = s.verdict === 'ok' && i === s.task.answer;
      const rr = { x: x0, y, w, h };
      v.g.save();
      roundRect(v.g, rr.x, rr.y, rr.w, rr.h, 9);
      v.g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.16) : selected ? withAlpha(accent, v.th.dark ? 0.22 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
      v.g.fill();
      v.g.strokeStyle = correct ? v.th.series[2]! : selected ? accent : withAlpha(v.th.text, 0.15);
      v.g.lineWidth = selected || correct ? 2 : 1;
      v.g.stroke();
      v.g.restore();
      label(v, String(i + 1), rr.x + 16, rr.y + rr.h / 2, { size: 14, weight: 700, align: 'center', color: accent });
      paragraph(v, displayed, rr.x + 34, rr.y + (rr.h - lines * 17) / 2 + 1, rr.w - 44, { size: 13, lineHeight: 17 });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${loc(v, o)}`);
      y += h + 6;
    });
  } else {
    label(v, v.tr('qHowNum', { unit: s.task.unit ? ` (in ${s.task.unit})` : '' }), x0, y + 6, { size: 12, color: v.th.muted });
    y += 22;
    if (s.answer.trim()) {
      label(v, v.tr('qYour', { a: s.answer.trim() + (s.task.unit ? ` ${s.task.unit}` : '') }), x0, y + 6, { size: 14, weight: 600 });
      y += 24;
    }
  }
  y += 4;
  if (s.verdict === 'invalid') {
    label(v, v.tr('qBad'), x0, y + 6, { size: 13.5, weight: 650, color: v.th.series[1] });
    y += 24;
  } else if (s.verdict === 'ok') {
    label(v, v.tr('qOk'), x0, y + 6, { size: 14, weight: 700, color: v.th.series[2] });
    y += 24;
  } else if (s.verdict === 'wrong') {
    label(v, v.tr('qNo'), x0, y + 6, { size: 14, weight: 700, color: v.th.series[1] });
    y += 24;
  }
  if (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2)) {
    label(v, v.tr('qSol'), x0, y + 6, { size: 13, weight: 700 });
    y += 16;
    let sol = formulaBreaks(loc(v, s.task.solution));
    if (!s.task.options) sol += ` ${v.tr('qTol', { tol: v.fmt.num(s.task.tolerance ?? 0, 1), unit: s.task.unit ?? '' })}`;
    paragraph(v, sol, x0, y, w, { size: 13, maxLines: Math.floor((c.y + c.h - y - 8) / 18), whole: true });
  }
}
