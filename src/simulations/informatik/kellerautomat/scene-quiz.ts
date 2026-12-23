/**
 * Ansicht „Üben“: Aufgabe mit Regeltabelle oder Keller, Auswahlantworten zum
 * Antippen oder Zahl im Eingabefeld, danach der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, paragraph, text, wrap, type View } from './common';
import { drawRules, tableHeight, tableLayout } from './diagram';
import { drawStack, drawWord } from './stack';
import type { PdaTask } from './tasks';
import { drawTile, type ImageKey } from './tiles';

export interface QuizState {
  n: number;
  task: PdaTask;
  answer: string;
  verdict: 'ok' | 'wrong' | 'invalid' | null;
  tries: number;
  score: { right: number; total: number; streak: number };
}

/** Zweite Kachel im freien Platz (verrät nichts über die Lösung). */
const EXTRA: readonly ImageKey[] = ['buecher', 'korb', 'pfannkuchen', 'roehre', 'stapelbecher', 'kartons'];
/** Kacheln unter den Antworten, je Aufgabenart. */
const BELOW: readonly (readonly [ImageKey, ImageKey])[] = [
  ['muenzen', 'klotz'],
  ['ringe', 'kartons'],
  ['reifen', 'puppen'],
  ['stapelbecher', 'untersetzer'],
  ['korb', 'muenzen'],
  ['spiess', 'klotz'],
  ['pfannkuchen', 'stuehle'],
  ['roehre', 'buecher'],
  ['teller', 'faecher'],
  ['puppen', 'ringe'],
  ['untersetzer', 'korb'],
  ['kartons', 'teller'],
];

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
  const extra = EXTRA[task.n % EXTRA.length]!;
  const scene = task.scene;

  let w = full;
  let qx = x;
  if (wide) {
    // Links: Keller bzw. Regeln und Bild; rechts: Frage und Antworten
    const gw = Math.round(full * 0.4);
    let gy = y;
    const bottom = c.y + c.h - 14;
    if (scene) {
      gy += drawWord(v, x, gy, gw, scene.word, scene.pos, 28);
      drawStack(v, { x, y: gy, w: 112, h: 230 }, scene.stack);
      drawTile(v, { x: x + 124, y: gy + 20, w: gw - 124, h: 130 }, task.picture);
      gy += 236;
    }
    if (m) {
      const layout = tableLayout(v, m.rules, gw, 260);
      const h = Math.min(bottom - gy, tableHeight(m.rules.length, layout.cols, 22));
      gy += drawRules(v, x, gy, gw, h, m.rules) + 12;
    }
    const free = bottom - gy;
    if (free >= 90) {
      if (scene) drawTile(v, { x, y: gy, w: gw, h: Math.min(free, 170) }, extra);
      else if (free >= 270) {
        drawTile(v, { x, y: gy, w: gw, h: Math.min(230, free / 2) }, task.picture);
        drawTile(v, { x, y: gy + Math.min(230, free / 2) + 8, w: gw, h: Math.min(200, free / 2 - 8) }, extra);
      } else {
        const tw = (gw - 8) / 2;
        drawTile(v, { x, y: gy, w: tw, h: Math.min(free, 200) }, task.picture);
        drawTile(v, { x: x + tw + 8, y: gy, w: tw, h: Math.min(free, 200) }, extra);
      }
    }
    qx = x + gw + 18;
    w = full - gw - 18;
  } else {
    if (scene) {
      y += drawWord(v, x, y, full, scene.word, scene.pos, 28);
      drawStack(v, { x, y, w: 102, h: 150 }, scene.stack);
      // Daneben die Regeln des abgebildeten Zustands
      const here = m ? m.rules.filter((q) => q.q === scene.state) : [];
      const hh = drawRules(v, x + 105, y + 16, full - 105, 130, here);
      y += Math.max(154, hh + 20);
    } else if (m) y += drawRules(v, x, y, full, tableHeight(m.rules.length, m.rules.length > 4 ? 2 : 1, 18), m.rules) + 8;
  }

  y += paragraph(v, task.question[v.lang], qx, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 7 }) + 6;
  if (task.options) {
    // Am Handy braucht die Rückmeldung den Platz des Bedienhinweises
    const tight = v.compact && s.verdict !== null;
    if (!tight) y += paragraph(v, v.tr('qHow'), qx, y, w, { size: 11.5, color: v.th.muted, maxLines: 2 }) + 3;
    const rowH = tight ? 40 : v.compact ? 44 : 42;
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
    if (s.answer.trim()) {
      text(v, v.tr('qYour', { a: s.answer.trim() }), qx, y + 12, { size: 16, weight: 700, mono: true });
      y += 26;
    }
  }

  if (s.verdict) {
    const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
    const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
    y += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), qx, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
    if (solution) {
      const room = Math.max(36, c.y + c.h - 8 - y);
      y += paragraph(v, task.solution[v.lang], qx, y, w, { size: 13.5, color: v.th.muted, maxLines: Math.max(2, Math.floor(room / 18)) });
    } else if (s.verdict === 'wrong') y += paragraph(v, v.tr('qAgain'), qx, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
  }
  // Freier Platz unter den Antworten: Fotos
  const left = c.y + c.h - 14 - y - 8;
  if (left >= (wide ? 90 : 70)) {
    const tw = (w - 8) / 2;
    const h = Math.min(left, wide ? 160 : 140);
    // Kein Motiv doppelt: links belegte Kacheln auslassen
    const [a, b] = [...BELOW[task.kind - 1]!, 'teller', 'muenzen', 'klotz', 'kartons'].filter((key): key is ImageKey => key !== task.picture && key !== extra);
    drawTile(v, { x: qx, y: y + 8, w: tw, h }, a!);
    drawTile(v, { x: qx + tw + 8, y: y + 8, w: tw, h }, b!);
  }
}
