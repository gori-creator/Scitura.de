/**
 * Ansicht „Üben“: Aufgabe mit Programmliste, Antworten zum Antippen, Zahl oder
 * selbst geschriebenes Programm im Eingabefeld, danach der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { splitAsm } from '../../../sim-core/info';
import { card, paragraph, text, wrap, type View } from './common';
import { mustRun } from './model';
import { listing, num } from './scene-parts';
import { errorText } from './scene-program';
import { judgeProgram, type AsmTask, type Judgement, type Verdict } from './tasks';
import { drawTile, type ImageKey } from './tiles';

/** Kachel je Aufgabenart. */
const TASK_TILE: Record<number, ImageKey> = {
  1: 'taktstock',
  2: 'taschenrechner',
  3: 'schliessfach',
  4: 'lesezeichen',
  5: 'rezept',
  6: 'lesezeichen',
  7: 'rezept',
  8: 'schliessfach',
  9: 'notizzettel',
  10: 'foerderband',
  11: 'flasche',
  12: 'tastatur',
};

/** Programm in Spalten zu je zwei Befehlen, damit lange Lösungen Platz finden. */
function drawSourceBox(v: View, x: number, y: number, w: number, source: string, bad = -1): number {
  const size = v.compact ? 12 : 13;
  const lines = splitAsm(source);
  const cols = lines.length > 5 ? 2 : 1;
  const rows = Math.ceil(lines.length / cols);
  const lh = 19;
  const h = rows * lh + 10;
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 7);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.07 : 0.04);
  g.fill();
  g.restore();
  lines.forEach((ln, i) => {
    const cx = x + 8 + Math.floor(i / rows) * (w / cols);
    const cy = y + 5 + (i % rows) * lh;
    if (i === bad) {
      g.save();
      g.fillStyle = withAlpha(v.th.series[1]!, 0.28);
      g.fillRect(cx - 4, cy, w / cols - 8, lh);
      g.restore();
    }
    text(v, wrap(v, ln || ' ', w / cols - 16, size, 400, true)[0]!, cx, cy + lh / 2 + 0.5, { size, mono: true, base: 'middle', weight: i === bad ? 700 : 400 });
  });
  return h;
}

/** Rückmeldung zum eigenen Programm in Worten. */
export function judgeText(v: Pick<View, 'tr' | 'lang' | 'fmt'>, j: Judgement): string {
  if (j.why === 'error') return errorText(v, j.error);
  const i = j.input.map(num).join(', ');
  if (j.why === 'endless') return v.tr('f_endless', { i });
  if (j.why === 'stop') return v.tr(j.reason === 'input' ? 'f_input' : 'f_data', { i });
  return v.tr('f_output', { i, g: j.got.map(num).join(', ') || v.tr('f_nothing'), w: j.want.map(num).join(', ') });
}

export interface QuizState {
  n: number;
  task: AsmTask;
  answer: string;
  verdict: Verdict | null;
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
  const list = (lx: number, ly: number, lw: number, h: number) => (task.code ? listing(v, { x: lx, y: ly, w: lw, h }, mustRun(task.code[v.lang]), {}) : 0);
  if (wide) {
    const tw = 300;
    const used = list(x + full - tw, y - 2, tw, c.h - 150);
    const left = c.y + c.h - (y + used) - 12;
    if (left > 90) drawTile(v, { x: x + full - tw, y: y + used + (used ? 10 : -2), w: tw, h: Math.min(230, left) }, TASK_TILE[task.kind] ?? 'rezept');
    w = full - tw - 18;
  }
  y += paragraph(v, task.question[v.lang], qx, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 7 });
  y += 6;
  if (!wide && task.code) y += list(qx, y, full, 290) + 6;
  if (task.options) {
    text(v, v.tr('qHow'), qx, y + 11, { size: 12.5, color: v.th.muted });
    y += 19;
    const rowH = v.compact ? 46 : 40;
    task.options.forEach((o, i) => {
      const selected = s.answer.trim() === String(i + 1);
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
      const code = /^[A-Z]{2,5} /.test(o[v.lang]);
      let size = code ? 12 : 13.5;
      let lines = wrap(v, o[v.lang], rr.w - 60, size, 400, code);
      // Drei Zeilen passen nur knapp: erst etwas kleiner versuchen
      if (lines.length > 2) {
        size = code ? 11 : 12.5;
        lines = wrap(v, o[v.lang], rr.w - 60, size, 400, code).slice(0, 3);
      }
      const lh = lines.length > 2 ? 12.5 : 17;
      lines.forEach((ln, k) => text(v, ln, rr.x + 36, rr.y + rr.h / 2 + (k - (lines.length - 1) / 2) * lh, { size, mono: code, base: 'middle' }));
      if (correct) text(v, '✓', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[2]!, align: 'center', base: 'middle' });
      if (wrong) text(v, '✗', rr.x + rr.w - 14, rr.y + rr.h / 2, { size: 16, weight: 700, color: v.th.series[1]!, align: 'center', base: 'middle' });
      v.hit(`opt${i + 1}`, rr, `${i + 1}: ${o[v.lang]}`);
      y += rowH + 6;
    });
  } else {
    y += paragraph(v, v.tr(task.program ? 'qHowProg' : 'qHowNum'), qx, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
    const mine = s.answer.trim();
    if (mine && task.program) {
      const e = s.verdict === 'wrong' ? judgeProgram(task.program, mine) : null;
      y += drawSourceBox(v, qx, y, w, mine, e?.why === 'error' ? e.error.line : -1) + 8;
    } else if (mine) {
      text(v, v.tr('qYour', { a: mine }), qx, y + 12, { size: 16, weight: 700, mono: true });
      y += 26;
    }
  }

  let bottom = c.y + c.h - 8;
  // Schmal: Das Bild füllt den freien Platz zwischen Aufgabe und Hilfe
  if (!wide && bottom - y > 230 && !(solution && task.program)) {
    const h = Math.min(170, bottom - y - 110);
    drawTile(v, { x, y: bottom - h - 10, w: full, h }, TASK_TILE[task.kind] ?? 'rezept');
    bottom -= h + 10;
  }

  if (!s.verdict) return;
  const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
  const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
  y += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), qx, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
  const fb = task.program && s.verdict === 'wrong' ? judgeProgram(task.program, s.answer.trim()) : null;
  if (fb) y += paragraph(v, judgeText(v, fb), qx, y, w, { size: 13.5, maxLines: 4 }) + 4;
  if (solution) {
    y += paragraph(v, task.solution[v.lang], qx, y, w, { size: 13.5, color: v.th.muted, maxLines: Math.max(2, Math.floor((bottom - y) / 19)) }) + 4;
    if (task.program && s.verdict === 'wrong') {
      y += paragraph(v, v.tr('qModel'), qx, y, w, { size: 13, weight: 600 }) + 2;
      drawSourceBox(v, qx, y, w, task.program.model[v.lang]);
    }
  } else if (s.verdict === 'wrong') paragraph(v, v.tr('qAgain'), qx, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
}
