/** Ansicht „Üben“: Auswahl, Zahlen und Basenfolgen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, paragraph, wrap, T, type BioView } from '../../../sim-core/bio';
import { chip, fitLabel } from './common';
import { cleanSequence, type QuizTask } from './tasks';

export interface QuizState {
  n: number;
  task: QuizTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

export function drawQuiz(v: BioView, r: Rect, s: QuizState): void {
  const c: Rect = { x: r.x + 12, y: r.y + 12, w: r.w - 24, h: r.h - 24 };
  const task = s.task;
  const accent = task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  let y = cardTitle(v, c, `${T(v, 'Aufgabe', 'Task')} ${s.n} · ${task.level === 'basic' ? T(v, 'grundlegend', 'basic') : T(v, 'erhöht', 'advanced')}`, accent);
  const w = Math.min(760, c.w - 32);
  const x = c.x + (c.w - w) / 2;
  const bottom = c.y + c.h - 12;
  label(v, T(v, `richtig ${s.score.right} von ${s.score.total} · Serie ${s.score.streak}`, `correct ${s.score.right} of ${s.score.total} · streak ${s.score.streak}`), x, y + 4, { size: 12.5, color: v.th.muted });
  y += 24;
  y += paragraph(v, loc(v, task.question), x, y, w, { size: 17, weight: 600 }) + 16;

  if (task.options) {
    task.options.forEach((o, i) => {
      const lines = Math.min(3, wrap(v, loc(v, o), w - 56, 15).length);
      const h = Math.max(44, 18 + lines * 20);
      const selected = s.answer.trim() === String(i + 1);
      const correct = s.verdict === 'ok' && i === task.answer;
      const rr = { x, y, w, h };
      v.g.save();
      roundRect(v.g, rr.x, rr.y, rr.w, rr.h, 11);
      v.g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.18) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.11) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
      v.g.fill();
      v.g.strokeStyle = correct ? v.th.series[2]! : selected ? accent : withAlpha(v.th.text, 0.16);
      v.g.lineWidth = selected || correct ? 2 : 1;
      v.g.stroke();
      v.g.restore();
      label(v, String(i + 1), x + 20, y + h / 2, { size: 16, weight: 800, align: 'center', color: accent });
      paragraph(v, loc(v, o), x + 42, y + (h - lines * 20) / 2 + 1, w - 56, { size: 15, lineHeight: 20, maxH: 3 * 20 });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${loc(v, o)}`);
      y += h + 8;
    });
  } else {
    const seq = !!task.sequence;
    const value = seq ? cleanSequence(s.answer).replace(/.{3}(?=.)/g, '$& ') : s.answer.trim();
    roundRect(v.g, x, y, w, 52, 11);
    v.g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.07 : 0.04);
    v.g.fill();
    v.g.strokeStyle = accent;
    v.g.lineWidth = 1.5;
    v.g.stroke();
    fitLabel(v, value || (seq ? T(v, 'Basen antippen oder eingeben', 'tap or type the bases') : T(v, 'Zahl eingeben (Feld „Antwort“)', 'type a number (field “Answer”)')), x + w / 2, y + 27, w - 20, value ? 22 : 14, { align: 'center', weight: value ? 800 : 400, color: value ? v.th.text : v.th.muted });
    y += 62;
    const keys = seq ? task.keys! : ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
    const cols = seq ? keys.length + 1 : w < 520 ? 6 : 11;
    const kw = Math.min(seq ? 90 : 58, (w - (cols - 1) * 7) / cols);
    const all = [...keys, '⌫'];
    const rowW = Math.min(all.length, cols) * (kw + 7) - 7;
    all.forEach((k, i) => chip(v, { x: x + (w - rowW) / 2 + (i % cols) * (kw + 7), y: y + Math.floor(i / cols) * 49, w: kw, h: 42 }, k, `key:${k}`, false, accent, k === '⌫' ? T(v, 'löschen', 'delete') : k, 19));
    y += Math.ceil(all.length / cols) * 49 + 6;
  }
  y += 6;
  if (s.verdict === 'invalid') {
    paragraph(v, T(v, 'Bitte erst eine Antwort eingeben.', 'Please enter an answer first.'), x, y, w, { size: 14.5, weight: 650, color: v.th.series[1] });
    return;
  }
  if (s.verdict) {
    const ok = s.verdict === 'ok';
    label(v, ok ? T(v, 'Richtig!', 'Correct!') : T(v, 'Noch nicht richtig.', 'Not right yet.'), x, y + 8, { size: 17, weight: 750, color: v.th.series[ok ? 2 : 1] });
    y += 28;
  }
  if (s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2)) {
    label(v, T(v, 'Lösung', 'Solution'), x, y + 6, { size: 14, weight: 700 });
    y += 18;
    paragraph(v, loc(v, task.solution), x, y, w, { size: 14.5, maxH: Math.max(20, bottom - y) });
  }
}
