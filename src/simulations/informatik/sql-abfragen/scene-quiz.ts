/**
 * Ansicht „Üben“: Aufgabe mit Tabellen, Antworten zum Antippen, Zahl oder
 * selbst geschriebenes SQL im Eingabefeld, danach der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, heading, paragraph, text, wrap, type View } from './common';
import { DATABASES, localizeSql } from './data';
import { errorBox, grid, gridWidths, tableColumns } from './scene-parts';
import { errorText } from './scene-type';
import { judgeSql, type SqlTask } from './tasks';
import { drawTile, type ImageKey } from './tiles';

/** Kachel je Aufgabenart. */
const TASK_TILE: Record<number, ImageKey> = {
  1: 'karteikasten',
  2: 'sieb',
  3: 'sieb',
  4: 'buecherregal',
  5: 'lupe',
  6: 'zoo',
  7: 'reissverschluss',
  8: 'rechenschieber',
  9: 'muenzen',
  10: 'waesche',
  11: 'trichter',
  12: 'waesche',
};

/** Aufgaben über zwei ganze Tabellen zeigen das Motiv ihrer Datenbank. */
const tileOf = (t: SqlTask): ImageKey => (t.kind === 6 && t.db === 'bib' ? 'buecherregal' : (TASK_TILE[t.kind] ?? 'lupe'));

/** Zeilen, die ganz aus SQL oder einem Ausdruck bestehen, stehen in fester Breite. */
const isCode = (line: string) => /^(SELECT |π|σ)/.test(line);

/** Tabellen zur Aufgabe nebeneinander oder untereinander; gibt die Höhe zurück. */
function drawTables(v: View, x: number, y: number, w: number, maxH: number, task: SqlTask): number {
  const size = v.compact ? 11 : 12;
  const list = task.tables.map((i) => {
    const t = DATABASES[task.db][v.lang][i]!;
    return { t, cols: t.columns.map((_, k) => k) };
  });
  const gaps = 10 * (list.length - 1);
  const widthOf = (q: (typeof list)[number]) => {
    const all = tableColumns(q.t);
    return gridWidths(
      v,
      q.cols.map((k) => all[k]!),
      q.t.rows.map((r) => q.cols.map((k) => r[k]!)),
      size,
    ).reduce((s, n) => s + n, 0);
  };
  const total = () => list.reduce((s, q) => s + widthOf(q), gaps);
  // Schmal und zu breit: Spalten weglassen, die für den Verbund nicht wichtig sind
  while (v.compact && list.length > 1 && total() > w) {
    const q = list.find((x) => x.cols.length > 3 || (x.t.columns.length > 3 && x.cols.length > 2));
    const drop = q?.cols.find((k) => k >= 2 && !q.t.columns[k]!.key);
    if (!q || drop === undefined) break;
    q.cols = q.cols.filter((k) => k !== drop);
  }
  const widths = list.map(widthOf);
  const side = v.compact || total() <= w;
  let at = x;
  let used = 0;
  list.forEach(({ t, cols }, i) => {
    const ty = side ? y : y + used;
    heading(v, cols.length < t.columns.length ? v.tr('qPart', { t: t.name }) : t.name, at + 2, ty + 11);
    const box = grid(
      v,
      at,
      ty + 16,
      side ? widths[i]! + 1 : w,
      cols.map((k) => tableColumns(t)[k]!),
      t.rows.map((r) => cols.map((k) => r[k]!)),
      { size, rowH: v.compact ? 17 : 19, maxH: side ? maxH - 18 : undefined },
    );
    if (side) {
      at += widths[i]! + 11;
      used = Math.max(used, box.h + 20);
    } else used += box.h + 24;
  });
  return used;
}

export interface QuizState {
  n: number;
  task: SqlTask;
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
    const tw = 350;
    const used = drawTables(v, x + full - tw, y - 4, tw, c.h - 50, task);
    const left = c.y + c.h - (y + used) - 12;
    if (left > 90) drawTile(v, { x: x + full - tw, y: y + used + 4, w: tw, h: Math.min(170, left) }, tileOf(task));
    w = full - tw - 18;
  }
  for (const line of task.question[v.lang].split('\n')) y += paragraph(v, line, qx, y, w, { size: isCode(line) ? (wide ? 13.5 : 12) : wide ? 15 : 13.5, weight: 500, mono: isCode(line), maxLines: 7 });
  y += 6;
  if (!wide) y += drawTables(v, qx, y, full, 200, task) + 4;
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
      const code = /^SELECT .* FROM /.test(o[v.lang]);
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
    y += paragraph(v, v.tr(task.sql ? 'qHowSql' : 'qHowNum'), qx, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 6;
    const mine = s.answer.trim();
    if (mine && task.sql) {
      const e = s.verdict === 'wrong' ? judgeSql(task, mine, v.lang) : null;
      const shown = localizeSql(mine, task.db, v.lang);
      y += errorBox(v, qx, y, w, shown, e?.why === 'error' ? e.error.pos : -9, Math.max(1, e?.why === 'error' ? e.error.found.length : 1)) + 8;
    } else if (mine) {
      text(v, v.tr('qYour', { a: mine }), qx, y + 12, { size: 16, weight: 700, mono: true });
      y += 26;
    }
  }

  let bottom = c.y + c.h - 8;
  // Schmal: Das Bild füllt den freien Platz zwischen Aufgabe und Hilfe
  if (!wide && bottom - y > 230) {
    const h = Math.min(170, bottom - y - 110);
    drawTile(v, { x, y: bottom - h - 10, w: full, h }, tileOf(task));
    bottom -= h + 10;
  }

  if (!s.verdict) return;
  const col = s.verdict === 'ok' ? v.th.series[2]! : s.verdict === 'wrong' ? v.th.series[1]! : v.th.muted;
  const mark = s.verdict === 'ok' ? '✓ ' : s.verdict === 'wrong' ? '✗ ' : '';
  y += paragraph(v, mark + v.tr(s.verdict === 'ok' ? 'qOk' : s.verdict === 'wrong' ? 'qNo' : 'qInvalid'), qx, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
  const fb = task.sql && s.verdict === 'wrong' ? judgeSql(task, s.answer.trim(), v.lang) : null;
  if (fb) {
    const why = fb.why === 'error' ? errorText(v, fb.error) : fb.why === 'columns' || fb.why === 'rows' ? v.tr(`f_${fb.why}`, { a: fb.got, b: fb.want }) : v.tr(`f_${fb.why}`);
    y += paragraph(v, why, qx, y, w, { size: 13.5, maxLines: 3 }) + 2;
  }
  if (solution) {
    for (const line of task.solution[v.lang].split('\n')) {
      const room = Math.max(36, bottom - y);
      y += paragraph(v, line, qx, y, w, { size: isCode(line) ? 12.5 : 13.5, mono: isCode(line), color: isCode(line) ? v.th.text : v.th.muted, maxLines: Math.max(2, Math.floor(room / 18)) });
    }
  } else if (s.verdict === 'wrong') paragraph(v, v.tr('qAgain'), qx, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
}
