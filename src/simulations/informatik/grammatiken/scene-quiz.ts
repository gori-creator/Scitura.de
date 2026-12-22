/**
 * Ansicht „Üben“: Aufgabe mit Material (Regeln, Automat, Baum, Ausdruck,
 * Diagramm, Foto), Antworten zum Antippen oder Eingabe, danach der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, paragraph, text, wrap, type View } from './common';
import { diagramById } from './diagrams';
import { drawRailroad } from './railroad';
import { drawAutomaton } from './scene-regular';
import { drawTree } from './scene-tree';
import { grammarById } from './grammars';
import type { GrTask } from './tasks';
import { drawTile, imageKey } from './tiles';

export interface QuizState {
  task: GrTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Höhe des Materials; 0, wenn die Aufgabe keines hat. */
function materialHeight(task: GrTask, wide: boolean): number {
  const s = task.show;
  if (s.rules) return Math.min(150, s.rules.length * 20 + 16);
  if (s.tree) return wide ? 190 : 170;
  if (s.automaton) return wide ? 180 : 165;
  if (s.diagram) return wide ? 170 : 150;
  if (s.regex) return 40;
  return 0;
}

function drawMaterial(v: View, r: Rect, task: GrTask): void {
  const s = task.show;
  const g = v.g;
  if (s.rules) {
    g.save();
    roundRect(g, r.x, r.y, r.w, r.h, 8);
    g.fillStyle = withAlpha(v.th.text, 0.05);
    g.fill();
    g.restore();
    const two = s.rules.length > 6 || (r.h < s.rules.length * 20 + 12);
    const cw = two ? r.w / 2 : r.w;
    const per = two ? Math.ceil(s.rules.length / 2) : s.rules.length;
    s.rules.forEach((line, i) => text(v, line, r.x + 10 + Math.floor(i / per) * cw, r.y + 20 + (i % per) * 20, { size: 14, weight: 700, mono: true }));
  } else if (s.tree) drawTree(v, r, grammarById(s.tree.s === 'E' ? 'mehrdeutig' : 'anbn').grammar('de'), s.tree);
  else if (s.automaton) drawAutomaton(v, r, s.automaton, {});
  else if (s.diagram) drawRailroad(v, r, diagramById(s.diagram).ast);
  else if (s.regex) text(v, s.regex, r.x, r.y + 26, { size: 22, weight: 700, mono: true });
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
  let y = c.y + 10;
  text(v, `${v.tr('qTitle', { n: task.n })} · ${v.tr(task.level === 'basic' ? 'qBasic' : 'qAdvanced')}`, x, y + 14, { size: wide ? 16 : 14, weight: 700, color: accent });
  const score = v.tr('qScore', { k: s.score.right, n: s.score.total, s: s.score.streak });
  if (wide) text(v, score, c.x + c.w - 14, y + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  else {
    y += 19;
    text(v, score, x, y + 14, { size: 12.5, color: v.th.muted });
  }
  y += 24;
  const solution = s.verdict === 'ok' || (s.verdict === 'wrong' && s.tries >= 2);
  // Auf breiten Flächen bekommt das Foto eine große eigene Spalte
  const sideW = wide ? Math.round(full * (task.show.diagram || task.show.automaton ? 0.27 : 0.4)) : 0;
  const w = full - (wide ? sideW + 16 : 0);
  const key = imageKey(task.picture);
  if (wide) drawTile(v, { x: x + full - sideW, y, w: sideW, h: Math.min(sideW * 0.9, c.y + c.h - y - 12) }, key);

  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 16 : 13.5, weight: 500, maxLines: 6 }) + 6;
  const mh = materialHeight(task, wide);
  if (mh) {
    const h = solution && !wide ? Math.min(mh, 130) : mh;
    drawMaterial(v, { x, y, w, h }, task);
    y += h + 8;
  }
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 18;
    const rowH = v.compact ? 44 : 46;
    // Mit Lösungsweg bleiben nur die gewählte und die richtige Antwort stehen
    const short = solution;
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
      if (short && !selected && i !== task.answer) return;
      const correct = solution && i === task.answer;
      const wrong = s.verdict === 'wrong' && selected;
      const rr: Rect = { x, y, w, h: rowH };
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
      const lines = wrap(v, o[v.lang], rr.w - 60, wide ? 15 : 13, 400, task.mono).slice(0, 2);
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 17, { size: wide ? 15 : 13, base: 'middle', mono: task.mono }));
      if (correct) text(v, '✓', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[2]!, align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rowH + 5;
    });
  } else {
    y += paragraph(v, v.tr(task.input === 'word' ? 'qHowWord' : 'qHowNum'), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 8;
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() }), x, y + 14, { size: 16, weight: 700, mono: true });
      y += 26;
    }
  }

  if (s.verdict) {
    const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : task.input === 'word' ? 'qInvalidWord' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
    if (solution) {
      const room = Math.max(36, c.y + c.h - 8 - y);
      y += paragraph(v, task.solution[v.lang], x, y, wide ? w : full, { size: 13, color: v.th.muted, maxLines: Math.max(2, Math.floor(room / 18)) });
    } else if (s.verdict === 'wrong') y += paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
  }
  // Freien Platz für das Bild nutzen (schmale Ansicht bzw. unter dem Foto)
  if (!wide) {
    const rest = c.y + c.h - y - 14;
    if (rest > 70) drawTile(v, { x, y: y + 6, w: full, h: Math.min(250, rest) }, key);
  }
}
