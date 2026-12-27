/**
 * Ansicht „Üben“: Aufgabe mit Bild, Auswahlantworten zum Antippen oder Zahl
 * im Eingabefeld, danach der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, paragraph, text, wrap, type View } from './common';
import { parseCut } from './model';
import { drawMap } from './scene-parts';
import type { RouteTask } from './tasks';
import { drawTile, type ImageKey } from './tiles';

/** Kachel je Aufgabenart (Arten mit Netzplan zeigen den Plan). */
const TASK_TILE: Record<number, ImageKey> = {
  1: 'paket',
  2: 'puzzle',
  3: 'paket',
  4: 'wegweiser',
  6: 'navi',
  8: 'sortierfach',
  9: 'kreisel',
  10: 'dosentelefon',
  11: 'hausnummern',
  12: 'paket',
};

/** Zahl und Einheit bleiben in einer Zeile. */
const glue = (s: string): string => s.replace(/(\d) (ms|Byte|bytes)/g, '$1\u00a0$2');

/** Netzplan oder Kachel zur Aufgabe. */
function picture(v: View, r: Rect, task: RouteTask): void {
  if (task.map !== null) drawMap(v, r, { cut: parseCut(task.map) });
  else drawTile(v, r, TASK_TILE[task.kind] ?? 'paket');
}

export interface QuizState {
  n: number;
  task: RouteTask;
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

  let w = full;
  const qx = x;
  if (wide) {
    const tw = task.map !== null ? 340 : task.options ? 200 : 250;
    picture(v, { x: x + full - tw, y, w: tw, h: task.map !== null ? 260 : task.options ? 156 : 214 }, task);
    w = full - tw - 18;
  }

  if (!wide && task.map !== null) {
    picture(v, { x: c.x + 2, y, w: c.w - 4, h: 206 }, task);
    y += 210;
  }
  y += paragraph(v, glue(task.question[v.lang]), qx, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 7 }) + 6;
  if (task.options) {
    text(v, v.tr('qHow'), qx, y + 11, { size: 12.5, color: v.th.muted });
    y += 19;
    const rowH = v.compact ? 46 : 40;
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
      const lines = wrap(v, o[v.lang], rr.w - 60, 13.5, 400).slice(0, 2);
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 17, { size: 13.5, base: 'middle' }));
      if (correct) text(v, '✓', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[2]!, align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rowH + 6;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), qx, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 7;
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() }), qx, y + 12, { size: 16, weight: 700, mono: true });
      y += 26;
    }
  }

  let bottom = c.y + c.h - 8;
  // Schmal: Das Bild füllt den freien Platz zwischen Aufgabe und Hilfe
  if (!wide && task.map === null && bottom - y > 230) {
    const h = Math.min(170, bottom - y - 110);
    picture(v, { x, y: bottom - h - 10, w: full, h }, task);
    bottom -= h + 10;
  }

  if (!s.verdict) return;
  const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
  const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
  y += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), qx, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
  if (solution) {
    const room = Math.max(36, bottom - y);
    paragraph(v, glue(task.solution[v.lang]), qx, y, w, { size: 13.5, color: v.th.muted, maxLines: Math.max(2, Math.floor(room / 18)) });
  } else if (s.verdict === 'wrong') paragraph(v, v.tr('qAgain'), qx, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
}
