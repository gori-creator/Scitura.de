/**
 * Ansicht „Üben“: Aufgabe mit Liste oder Programm, Auswahlantworten zum
 * Antippen oder Zahl im Eingabefeld, danach der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, codeHeight, drawCode, drawList, listHeight, narrowIndent, paragraph, text, wrap, type View } from './common';
import { bugOf, type SearchTask } from './tasks';
import { drawTile, type ImageKey } from './tiles';

/** Kachel je Aufgabenart (nur breite Bühne). */
const TASK_TILE: readonly ImageKey[] = ['schluessel', 'lexikon', 'truhe', 'regal', 'nuesse', 'heuhaufen', 'lexikon', 'kartei', 'kasse', 'lexikon', 'karten', 'karten'];

export interface QuizState {
  n: number;
  task: SearchTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const pad = 8;
  const { task } = s;
  const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const accent = task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  card(v, c, accent);
  const wide = c.w >= 600 && !v.compact;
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

  if (task.show.length) {
    drawList(v, x, y, full, { values: task.show });
    y += listHeight(task.show.length, full, false) + 10;
  }
  // Programm links, sonst Kachel rechts (nur breit)
  let w = full;
  let qx = x;
  if (task.code) {
    const lines = wide ? task.code : narrowIndent(task.code);
    const mark = bugOf(s.n).line;
    if (wide) {
      const cw = Math.round(full * 0.48);
      drawCode(v, { x, y, w: cw, h: Math.min(codeHeight(lines.length, 13), c.y + c.h - 12 - y) }, lines, mark, v.tr('codeTitle'));
      qx = x + cw + 16;
      w = full - cw - 16;
    } else {
      const h = codeHeight(lines.length, 11);
      drawCode(v, { x, y, w: full, h }, lines, mark, v.tr('codeTitle'));
      y += h + 8;
    }
  } else if (wide) {
    const tw = 170;
    drawTile(v, { x: x + full - tw, y, w: tw, h: 158 }, TASK_TILE[task.kind - 1]!, '');
    w = full - tw - 18;
  }

  y += paragraph(v, task.question[v.lang], qx, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 5 }) + 6;
  if (task.options) {
    text(v, v.tr('qHow'), qx, y + 11, { size: 12.5, color: v.th.muted });
    y += 19;
    const rowH = v.compact ? 44 : 40;
    // Schmal: mit Lösungsweg nur die gewählte und die richtige Antwort zeigen, sonst fehlt der Platz
    const short = !wide && solution;
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      if (short && !selected && i !== task.answer) return;
      const correct = solution && i === task.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const rr: Rect = { x: qx, y, w, h: rowH };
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
      const lines = wrap(v, o[v.lang], rr.w - 60, 13.5, 400, task.mono).slice(0, 2);
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 17, { size: 13.5, base: 'middle', mono: task.mono }));
      if (correct) text(v, '✓', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[2]!, align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rowH + 6;
    });
  } else {
    text(v, v.tr('qHowNum'), qx, y + 11, { size: 12.5, color: v.th.muted });
    y += 24;
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() }), qx, y + 12, { size: 16, weight: 700, mono: true });
      y += 26;
    }
  }

  if (!s.verdict) return;
  const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
  const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
  y += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), qx, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
  if (solution) {
    const room = Math.max(36, c.y + c.h - 8 - y);
    paragraph(v, task.solution[v.lang].replaceAll('`', ''), qx, y, w, { size: 13.5, color: v.th.muted, maxLines: Math.max(2, Math.floor(room / 18)) });
  } else if (s.verdict === 'wrong') paragraph(v, v.tr('qAgain'), qx, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
}
