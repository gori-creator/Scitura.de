/**
 * Ansicht „Üben“: Aufgabe mit Band und Regeltabelle, Auswahlantworten zum
 * Antippen oder Zahl im Eingabefeld, danach der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, paragraph, text, wrap, type View } from './common';
import { drawTable, drawTape, tableHeight } from './tape';
import type { TmTask } from './tasks';
import { drawTile, type ImageKey } from './tiles';

export interface QuizState {
  n: number;
  task: TmTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Kachel bei Aufgaben ohne Tabelle. */
const TASK_TILE: Partial<Record<number, ImageKey>> = { 6: 'werkbank', 11: 'uhr', 12: 'lupe' };
/** Kachel im freien Platz bei Aufgaben mit Tabelle (verrät nichts über die Lösung). */
const EXTRA_TILES: readonly ImageKey[] = ['rolle', 'stift', 'lupe', 'werkbank', 'uhr'];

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
  const m = task.machine;
  const extra = EXTRA_TILES[task.kind % EXTRA_TILES.length]!;

  let w = full;
  let qx = x;
  if (m) {
    if (wide) {
      const gw = Math.round(full * 0.52);
      let gy = y;
      if (task.config) {
        drawTape(v, { x, y: gy, w: gw, h: 90 }, m, task.config, { centre: task.config.head, headAt: task.config.head, cell: 36 });
        gy += 98;
      }
      const rowH = Math.max(22, Math.min(32, (c.y + c.h - 16 - gy - 22) / m.rules.length));
      drawTable(v, x, gy, gw, m, { rowH });
      gy += tableHeight(m, rowH) + 14;
      const free = c.y + c.h - 14 - gy;
      if (free >= 90) drawTile(v, { x, y: gy, w: Math.min(gw, 340), h: Math.min(free, 230) }, extra);
      qx = x + gw + 18;
      w = full - gw - 18;
    } else {
      if (task.config) {
        drawTape(v, { x: x - 8, y, w: full + 16, h: 76 }, m, task.config, { centre: task.config.head, headAt: task.config.head, cell: 32 });
        y += 82;
      }
      const rowH = m.rules.length > 5 ? 20 : 24;
      drawTable(v, x, y, full, m, { rowH });
      y += tableHeight(m, rowH) + 8;
    }
  } else if (wide) {
    const tw = 200;
    drawTile(v, { x: x + full - tw, y, w: tw, h: 160 }, TASK_TILE[task.kind] ?? 'werkbank');
    w = full - tw - 18;
  }

  y += paragraph(v, task.question[v.lang], qx, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 7 }) + 6;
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
      const lines = wrap(v, o[v.lang], rr.w - 60, 13.5).slice(0, 2);
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * 17, { size: 13.5, base: 'middle' }));
      if (correct) text(v, '✓', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[2]!, align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rowH + 6;
    });
  } else {
    y += paragraph(v, v.tr('qHowNum'), qx, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
    // Schmal ohne Tabelle und ohne Ergebnis: Die Kachel füllt den freien Platz
    if (!m && !wide && !s.verdict && c.y + c.h - y > 190) drawTile(v, { x, y: y + 34, w: full, h: 150 }, TASK_TILE[task.kind] ?? 'werkbank');
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() }), qx, y + 12, { size: 16, weight: 700, mono: true });
      y += 26;
    }
  }

  if (!s.verdict) {
    const free = c.y + c.h - 14 - y;
    if (m && !wide && free >= 90) drawTile(v, { x, y: c.y + c.h - 14 - Math.min(free - 6, 170), w: full, h: Math.min(free - 6, 170) }, extra);
    return;
  }
  const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
  const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
  y += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), qx, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
  if (solution) {
    const room = Math.max(36, c.y + c.h - 8 - y);
    paragraph(v, task.solution[v.lang], qx, y, w, { size: 13.5, color: v.th.muted, maxLines: Math.max(2, Math.floor(room / 18)) });
  } else if (s.verdict === 'wrong') paragraph(v, v.tr('qAgain'), qx, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
}
