/** Ansicht „Üben“: Aufgaben mit Bildern, Auswahl, Zahlen und dem Ordnen der Phasen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, paragraph, wrap, T, type BioView } from '../../../sim-core/bio';
import { drawCell } from './cell';
import type { QuizTask } from './tasks';

export interface QuizState {
  n: number;
  task: QuizTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

function picture(v: BioView, r: Rect, t: number, plant: boolean, num: number, order: number, active: boolean): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.06 : 0.03);
  g.fill();
  g.strokeStyle = active ? v.th.series[4]! : withAlpha(v.th.text, 0.18);
  g.lineWidth = active ? 2.5 : 1;
  g.stroke();
  g.restore();
  drawCell(v, { x: r.x + 3, y: r.y + 3, w: r.w - 6, h: r.h - 6 }, { t, plant, mini: true });
  if (num) {
    label(v, String(num), r.x + 10, r.y + 12, { size: 13, weight: 700, halo: true });
    if (order) {
      g.fillStyle = v.th.series[4]!;
      g.beginPath();
      g.arc(r.x + r.w - 13, r.y + 13, 10, 0, Math.PI * 2);
      g.fill();
      label(v, `${order}.`, r.x + r.w - 13, r.y + 13.5, { size: 11.5, weight: 700, align: 'center', color: v.th.bg });
    }
  }
}

export function drawQuiz(v: BioView, r: Rect, s: QuizState): void {
  const pad = 12;
  const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const task = s.task;
  const accent = task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  let y = cardTitle(v, c, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, accent);
  const x0 = c.x + 16;
  const bottom = c.y + c.h - 10;
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (c.w >= 560) label(v, score, c.x + c.w - 16, c.y + 22, { size: 12.5, align: 'right', color: v.th.muted });
  else {
    label(v, score, x0, y + 2, { size: 12.5, color: v.th.muted });
    y += 18;
  }
  const wide = c.w >= 640;
  // Bildaufgabe: auf breiten Flächen Bild links, Antworten rechts
  const single = task.pictures && !task.order;
  let w = c.w - 32;
  let ax = x0;
  if (single && wide) {
    const pw = Math.round(c.w * 0.46);
    picture(v, { x: x0, y, w: pw, h: bottom - y }, task.pictures![0]!, !!task.plant, 0, 0, false);
    ax = x0 + pw + 16;
    w = c.x + c.w - 16 - ax;
  }
  y += paragraph(v, loc(v, task.question), ax, y, w, { size: 15.5, weight: 500 }) + 10;
  if (single && !wide) {
    const ph = Math.min(170, Math.max(96, (bottom - y) * 0.3));
    picture(v, { x: ax, y, w, h: ph }, task.pictures![0]!, !!task.plant, 0, 0, false);
    y += ph + 10;
  }
  if (task.order) {
    const picks = s.answer.replace(/\D/g, '');
    const cols = wide ? 3 : 2;
    const rows = Math.ceil(5 / cols);
    const gap = 8;
    const pw = (w - (cols - 1) * gap) / cols;
    const ph = Math.min(pw * 0.72, Math.max(70, (bottom - y - (s.verdict ? 110 : 40)) / rows - gap));
    task.pictures!.forEach((t, i) => {
      const rect: Rect = { x: ax + (i % cols) * (pw + gap), y: y + Math.floor(i / cols) * (ph + gap), w: pw, h: ph };
      const at = picks.indexOf(String(i + 1));
      picture(v, rect, t, false, i + 1, at + 1, at >= 0);
      v.hit(`pic${i + 1}`, rect, `${T(v, 'Bild', 'Picture')} ${i + 1}`);
    });
    y += rows * (ph + gap) + 4;
    y += paragraph(v, picks ? v.tr('qYour', { a: picks.split('').join(', ') }) : v.tr('qHowOrder'), ax, y, w, { size: picks ? 15 : 12.5, weight: picks ? 600 : 400, color: picks ? v.th.text : v.th.muted }) + 8;
  } else if (task.options) {
    label(v, v.tr('qHow'), ax, y + 6, { size: 12.5, color: v.th.muted });
    y += 20;
    task.options.forEach((o, i) => {
      const lines = Math.min(3, wrap(v, loc(v, o), w - 44, 14).length);
      const h = Math.max(38, 14 + lines * 18);
      const selected = s.answer.trim() === String(i + 1);
      const correct = s.verdict === 'ok' && i === task.answer;
      const rr = { x: ax, y, w, h };
      v.g.save();
      roundRect(v.g, rr.x, rr.y, rr.w, rr.h, 10);
      v.g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.16) : selected ? withAlpha(accent, v.th.dark ? 0.22 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
      v.g.fill();
      v.g.strokeStyle = correct ? v.th.series[2]! : selected ? accent : withAlpha(v.th.text, 0.15);
      v.g.lineWidth = selected || correct ? 2 : 1;
      v.g.stroke();
      v.g.restore();
      label(v, String(i + 1), rr.x + 16, rr.y + rr.h / 2, { size: 15, weight: 700, align: 'center', color: accent });
      paragraph(v, loc(v, o), rr.x + 34, rr.y + (rr.h - lines * 18) / 2 + 1, rr.w - 44, { size: 14, lineHeight: 18, maxH: 3 * 18 });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${loc(v, o)}`);
      y += h + 6;
    });
  } else {
    label(v, v.tr('qHowNum', { unit: task.unit ? ` (in ${task.unit})` : '' }), ax, y + 6, { size: 12.5, color: v.th.muted });
    y += 22;
    if (s.answer.trim()) {
      label(v, v.tr('qYour', { a: s.answer.trim() + (task.unit ? ` ${task.unit}` : '') }), ax, y + 6, { size: 15, weight: 600 });
      y += 24;
    }
  }
  y += 4;
  if (s.verdict === 'invalid') {
    label(v, v.tr(task.order ? 'qBadOrder' : 'qBad'), ax, y + 6, { size: 14, weight: 650, color: v.th.series[1] });
    y += 24;
  } else if (s.verdict) {
    const ok = s.verdict === 'ok';
    label(v, v.tr(ok ? 'qOk' : 'qNo'), ax, y + 6, { size: 15, weight: 700, color: v.th.series[ok ? 2 : 1] });
    y += 24;
  }
  if (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2)) {
    label(v, v.tr('qSol'), ax, y + 6, { size: 14, weight: 700 });
    y += 16;
    paragraph(v, loc(v, task.solution), ax, y, w, { size: 14, maxH: Math.max(20, bottom - y) });
  } else if (task.figure !== undefined && bottom - y > 130) {
    const h = Math.min(bottom - y - 26, w * 0.7, 250);
    const top = Math.min(y + 24, bottom - 20 - h);
    drawCell(v, { x: ax, y: top, w, h }, { t: task.figure, plant: false });
    label(v, T(v, 'Modellzelle mit 2n = 4', 'model cell with 2n = 4'), ax + w / 2, top + h + 12, { size: 12, align: 'center', color: v.th.muted });
  }
}
