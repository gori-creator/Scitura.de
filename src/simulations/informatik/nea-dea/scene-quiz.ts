/** Ansicht „Üben“: Aufgabe mit Diagramm, Auswahlantworten oder Zahl, Lösungsweg. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { panel, paragraph, text, wrap, type View } from './common';
import { drawNfa, drawNfaTable, nfaHeight, tableHeight } from './graph';
import type { NeaTask } from './tasks';
import { drawTile } from './tiles';

export interface QuizState {
  n: number;
  task: NeaTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
  const accent = task.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  panel(v, c, accent);
  const wide = !v.compact;
  const x = c.x + 12;
  const full = c.w - 24;
  const bottom = c.y + c.h - 10;
  let y = c.y + 10;
  text(v, `${v.tr('qTitle', { n: s.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: accent });
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (wide) text(v, score, c.x + c.w - 12, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 19;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 26;
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);

  let w = full;
  let qx = x;
  const rowH = v.compact ? 40 : 38;
  const qSize = wide ? 14.5 : 13.5;
  const linesOf = (o: string, width: number) => Math.min(4, wrap(v, o, width - 56, 13).length);
  if (task.show) {
    const nfa = task.show;
    if (wide) {
      const gw = Math.round(full * 0.5);
      const th = tableHeight(nfa, 23);
      const gh = Math.min(400, bottom - y - th - 8);
      drawNfa(v, { x, y, w: gw, h: gh }, nfa);
      drawNfaTable(v, x, y + gh + 8, gw, nfa, 23);
      qx = x + gw + 14;
      w = full - gw - 14;
    } else {
      // Schmal: Diagramm so hoch, wie Frage, Antworten und Tabelle es zulassen
      const question = wrap(v, task.question[v.lang], full, qSize).length * 18 + 6;
      const answers = task.options ? (solution ? 2 * (rowH + 5) + 120 : task.options.reduce((s, o) => s + Math.max(rowH, linesOf(o[v.lang], full) * 16 + 10) + 5, 0)) : solution ? 150 : 70;
      const th = tableHeight(nfa, 20);
      const gh = Math.max(150, Math.min(nfaHeight(nfa, 190), bottom - y - th - question - answers - 14));
      drawNfa(v, { x: x - 4, y, w: full + 8, h: gh }, nfa);
      y += gh + 4;
      y += drawNfaTable(v, x, y, full, nfa, 20) + 8;
    }
  }

  y += paragraph(v, task.question[v.lang], qx, y, w, { size: qSize, maxLines: 8 }) + 6;
  if (task.options) {
    // Schmal: mit Lösungsweg nur die gewählte und die richtige Antwort, sonst fehlt der Platz
    const short = !wide && solution;
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      if (short && !selected && i !== task.answer) return;
      const correct = solution && i === task.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const lines = wrap(v, o[v.lang], w - 56, 13).slice(0, 4);
      const rr: Rect = { x: qx, y, w, h: Math.max(rowH, lines.length * 16 + 10) };
      const g = v.g;
      g.save();
      roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
      g.fillStyle = v.th.bg;
      g.fill();
      g.fillStyle = correct ? withAlpha(v.th.series[2]!, 0.18) : wrong ? withAlpha(v.th.series[1]!, 0.14) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.02);
      g.fill();
      g.strokeStyle = correct ? v.th.series[2]! : wrong ? v.th.series[1]! : selected ? accent : withAlpha(v.th.text, 0.22);
      g.lineWidth = selected || correct ? 2 : 1;
      g.setLineDash(wrong ? [5, 3] : []);
      g.stroke();
      g.restore();
      text(v, String(i + 1), rr.x + 16, rr.y + rr.h / 2 + 1, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
      lines.forEach((ln, k) => text(v, ln, rr.x + 32, rr.y + rr.h / 2 + 1 + (k - (lines.length - 1) / 2) * 16, { size: 13, base: 'middle', maxWidth: rr.w - 52 }));
      if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 13, rr.y + rr.h / 2 + 1, { size: 16, weight: 700, color: correct ? v.th.series[2]! : v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rr.h + 5;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), qx, y, w, { size: 12.5, color: v.th.muted }) + 6;
    if (s.answer.trim()) y += paragraph(v, v.tr('qYour', { a: s.answer.trim() }), qx, y, w, { size: 16, weight: 700 }) + 6;
  }

  /** Das Bild füllt den Platz unter Antworten und Lösung (breit mit Diagramm: rechte Spalte). */
  const picture = (top: number) => {
    const h = bottom - top;
    if (h < (wide ? 60 : 90)) return;
    const ph = Math.min(h, 240);
    const column = task.show && wide;
    const pw = Math.min(column ? w : full, ph * 1.5);
    drawTile(v, { x: column ? qx + (w - pw) / 2 : c.x + (c.w - pw) / 2, y: top, w: pw, h: ph }, task.picture);
  };
  if (!s.verdict) return picture(y + 4);
  const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
  const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
  y += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), qx, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
  if (solution) y += paragraph(v, task.solution[v.lang], qx, y, w, { size: 13, maxLines: Math.max(2, Math.floor((bottom - y) / 18)) });
  else if (s.verdict === 'wrong') y += paragraph(v, v.tr('qAgain'), qx, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
  picture(y + 8);
}
