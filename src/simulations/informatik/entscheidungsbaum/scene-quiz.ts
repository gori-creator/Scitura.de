/**
 * Ansicht „Üben“: Aufgabe mit Baum, Tabelle oder Fehlerliste, Antworten zum
 * Antippen, Zahl im Eingabefeld oder ein selbst gebauter Baum, danach der Lösungsweg.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { isPureNode, treeNodeAt, treeQuestionCount, type DecisionNode } from '../../../sim-core/info';
import { card, paragraph, text, wrap, type View } from './common';
import { cleanPath, decodeTree, questionText } from './model';
import { drawGrowing, drawNames, drawNav, drawOffers } from './scene-build';
import { drawTable } from './scene-data';
import { badColor, drawTree, legend, mainColor, okColor, type Tv } from './scene-parts';
import { judgeBuild, type Judgement, type TreeTask, type Verdict } from './tasks';
import type { DataItem } from './datasets';
import { drawPictures, drawTile, type ImageKey } from './tiles';

/** Kachel je Aufgabenart (nur bei Aufgaben ohne eigene Zeichnung). */
const TASK_TILE: Partial<Record<number, ImageKey>> = { 3: 'zielscheibe', 4: 'sortieren', 5: 'karteikarten', 7: 'sortieren', 8: 'waage', 9: 'messschieber', 10: 'auswendig', 11: 'weggabelung' };

/** Rückmeldung zum eigenen Baum in Worten. */
export function judgeText(v: Tv, j: Judgement): string {
  return j.why === 'mixed' ? v.tr(j.count === 1 ? 'f_mixed1' : 'f_mixed', { n: j.count }) : v.tr('f_long', { n: j.used });
}

export interface QuizState {
  n: number;
  task: TreeTask;
  answer: string;
  verdict: Verdict | null;
  tries: number;
  score: { right: number; total: number; streak: number };
  /** Beim Bauen: gewählter Ast und gewünschte Grenzen. */
  path: string;
  wishes: ReadonlyMap<number, number>;
}

export function drawQuiz(v: View, r: Rect, s: QuizState): void {
  const { task } = s;
  const c: Rect = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
  const accent = task.level === 'basic' ? mainColor(v) : v.th.series[4]!;
  card(v, c, accent);
  const wide = !v.compact;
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
  const area: Rect = { x, y, w: full, h: c.y + c.h - 8 - y };
  if (task.build) drawBuildTask(v, area, s, solution);
  else drawPlainTask(v, area, s, solution, accent);
}

/** Baum, Tabelle oder Fehlerliste zur Aufgabe; gibt die Höhe zurück. */
function drawFigure(v: View, r: Rect, task: TreeTask): number {
  if (task.tree) {
    drawTree(v, r, task.tree.ds, task.tree.root, { plain: true });
    return r.h;
  }
  if (task.table) {
    legend(v, task.table, r.x, r.y + 7);
    return 18 + drawTable({ ...v, compact: true }, { ...r, y: r.y + 16, h: r.h - 18 }, task.table, { rows: task.table.train, test: false, at: -1, hidden: false }, false);
  }
  if (task.errors) {
    const rows: [string, (string | number)[]][] = [
      [v.tr('oAxisShort'), [1, 2, 3, 4, 5, 6]],
      [v.tr('oTrain'), task.errors.train],
      [v.tr('oTest'), task.errors.test],
    ];
    const nameW = 78;
    const cw = (r.w - nameW) / 6;
    rows.forEach(([name, cells], k) => {
      const y = r.y + k * 30;
      const g = v.g;
      g.save();
      roundRect(g, r.x, y + 1, r.w, 28, 5);
      g.fillStyle = withAlpha(k ? mainColor(v) : v.th.text, k ? 0.07 : 0.1);
      g.fill();
      g.restore();
      text(v, name, r.x + 8, y + 15.5, { size: 13, weight: 700, base: 'middle' });
      cells.forEach((e, i) => text(v, String(e), r.x + nameW + (i + 0.5) * cw, y + 15.5, { size: 13.5, weight: k ? 400 : 700, align: 'center', base: 'middle' }));
    });
    return 92;
  }
  return 0;
}

function drawPlainTask(v: View, r: Rect, s: QuizState, solution: boolean, accent: string): void {
  const { task } = s;
  const wide = !v.compact;
  const figure = Boolean(task.tree || task.table || task.errors);
  const { x } = r;
  let { y } = r;
  let w = r.w;
  const tile = TASK_TILE[task.kind];
  if (wide) {
    const tw = figure ? 340 : 270;
    const right: Rect = { x: x + r.w - tw, y: y - 2, w: tw, h: figure ? Math.min(340, r.h - 10) : 206 };
    const used = drawFigure(v, right, task);
    if (tile && right.y + used + 160 < r.y + r.h) drawTile(v, { ...right, y: right.y + used + (used ? 12 : 0), h: 200 }, tile);
    w = r.w - tw - 20;
  }
  y += paragraph(v, task.question[v.lang], x, y, w, { size: wide ? 15 : 13.5, weight: 500, maxLines: 8 }) + 6;
  if (!wide && figure) y += drawFigure(v, { x, y, w: r.w, h: task.tree ? 190 : 250 }, task) + 8;
  const bottom = r.y + r.h;
  if (task.options) {
    text(v, v.tr('qHow'), x, y + 11, { size: 12.5, color: v.th.muted });
    y += 19;
    const rowH = v.compact ? 48 : 46;
    task.options.forEach((o, i) => {
      drawOption(v, { x, y, w, h: rowH }, o[v.lang], i, s, solution, accent);
      y += rowH + 6;
    });
  } else {
    y += paragraph(v, v.tr(task.tolerance ? 'qHowDec' : 'qHowNum'), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
    const mine = s.answer.trim();
    if (mine) {
      text(v, v.tr('qYour', { a: mine }), x, y + 12, { size: 16, weight: 700 });
      y += 26;
    }
  }
  // Schmal: Das Bild steht unten, wenn neben der Rückmeldung noch Platz ist
  let end = bottom;
  if (!wide && tile && bottom - y > 250) {
    const h = Math.min(170, bottom - y - 120);
    drawTile(v, { x, y: bottom - h, w: r.w, h }, tile);
    end -= h + 8;
  }
  if (s.verdict) drawVerdict(v, x, y, w, end, s, solution);
}

function drawOption(v: View, rr: Rect, label: string, i: number, s: QuizState, solution: boolean, accent: string): void {
  const selected = s.answer.trim() === String(i + 1);
  const correct = solution && i === s.task.answer;
  const wrong = s.verdict === 'wrong' && selected;
  const g = v.g;
  g.save();
  roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
  g.fillStyle = correct ? withAlpha(okColor(v), 0.18) : wrong ? withAlpha(badColor(v), 0.14) : selected ? withAlpha(accent, v.th.dark ? 0.24 : 0.1) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = correct ? okColor(v) : wrong ? badColor(v) : selected ? accent : withAlpha(v.th.text, 0.2);
  g.lineWidth = selected || correct ? 2 : 1;
  g.setLineDash(wrong ? [5, 3] : []);
  g.stroke();
  g.restore();
  const mid = rr.y + rr.h / 2;
  text(v, String(i + 1), rr.x + 18, mid, { size: 14, weight: 700, align: 'center', base: 'middle', color: accent });
  let size = 13.5;
  let lines = wrap(v, label, rr.w - 60, size);
  // Drei Zeilen passen nur knapp: erst etwas kleiner versuchen
  if (lines.length > 2) {
    size = 12.5;
    lines = wrap(v, label, rr.w - 60, size).slice(0, 3);
  }
  const lh = lines.length > 2 ? 14 : 17;
  lines.forEach((ln, k) => text(v, ln, rr.x + 36, mid + (k - (lines.length - 1) / 2) * lh, { size, base: 'middle' }));
  if (correct || wrong) text(v, correct ? '✓' : '✗', rr.x + rr.w - 14, mid, { size: 16, weight: 700, color: correct ? okColor(v) : badColor(v), align: 'center', base: 'middle' });
  v.hit(`opt${i + 1}`, rr, `${i + 1}: ${label}`);
}

function drawVerdict(v: View, x: number, y0: number, w: number, bottom: number, s: QuizState, solution: boolean): void {
  let y = y0;
  const { task, verdict } = s;
  const col = verdict === 'ok' ? okColor(v) : verdict === 'wrong' ? badColor(v) : v.th.muted;
  const mark = verdict === 'ok' ? '✓ ' : verdict === 'wrong' ? '✗ ' : '';
  y += paragraph(v, mark + v.tr(verdict === 'ok' ? 'qOk' : verdict === 'wrong' ? 'qNo' : task.build ? 'qEmpty' : 'qInvalid'), x, y, w, { size: 14, weight: 700, color: col, maxLines: 2 }) + 2;
  const fb = task.build && verdict === 'wrong' ? judgeBuild(task.build, s.answer) : null;
  if (fb) y += paragraph(v, judgeText(v, fb), x, y, w, { size: 13.5, maxLines: 3 }) + 2;
  if (solution) paragraph(v, task.solution[v.lang], x, y, w, { size: 13.5, color: v.th.muted, maxLines: Math.max(2, Math.floor((bottom - y) / 19)) });
  else if (verdict === 'wrong') paragraph(v, v.tr('qAgain'), x, y, w, { size: 13, color: v.th.muted, maxLines: 2 });
}

/** Baum selbst bauen: links der Baum, rechts (schmal: darunter) die Fragen zum gewählten Ast. */
function drawBuildTask(v: View, r: Rect, s: QuizState, solution: boolean): void {
  const goal = s.task.build!;
  const { ds } = goal;
  const root = decodeTree(s.answer, ds);
  const path = cleanPath(root, s.path);
  const node: DecisionNode = treeNodeAt(root, path)!;
  const wide = !v.compact;
  const pw = wide ? 290 : r.w;
  const lw = wide ? r.w - pw - 16 : r.w;
  let { y } = r;
  y += paragraph(v, s.task.question[v.lang], r.x, y, lw, { size: wide ? 15 : 13.5, weight: 500, maxLines: 4 }) + 4;
  legend(v, ds, r.x, y + 7);
  text(v, v.tr('hCount', { n: treeQuestionCount(root) }), r.x + lw, y + 11, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
  y += 20;
  const bottom = r.y + r.h;
  const listH = ds.features.length * 50;
  // Lösung nach zwei Fehlversuchen: Musterbaum statt des eigenen
  const model = solution && s.verdict === 'wrong';
  const shown = model ? decodeTree(goal.model, ds) : root;
  const look = { selected: solution ? null : path, tap: !solution, open: !solution };
  if (wide) {
    const verdictH = s.verdict ? 96 : 0;
    if (model) text(v, v.tr('qModel'), r.x, y + 12, { size: 13, weight: 600 });
    drawGrowing(v, { x: r.x, y: y + (model ? 18 : 4), w: lw, h: bottom - y - verdictH - (model ? 22 : 8) }, ds, { tree: shown }, look);
    if (s.verdict) drawVerdict(v, r.x, bottom - verdictH, lw, bottom, s, solution);
    const px = r.x + r.w - pw;
    text(v, v.tr('hBranch', { n: node.rows.length }), px, r.y + 12, { size: 12.5, weight: 700, color: v.th.muted });
    const y1 =
      r.y +
      20 +
      drawNames(
        v,
        px,
        r.y + 18,
        pw,
        ds.train.filter((d) => node.rows.includes(d)),
      ) +
      6;
    drawSide(v, { x: px, y: y1, w: pw, h: bottom - y1 }, s, node, solution, 54);
    return;
  }
  const sideY = bottom - listH;
  const navY = sideY - 54;
  const treeH = (solution ? bottom - 150 : navY - 6) - y;
  if (model) text(v, v.tr('qModel'), r.x, y + 12, { size: 13, weight: 600 });
  drawGrowing(v, { x: r.x - 6, y: y + (model ? 18 : 2), w: r.w + 12, h: treeH - (model ? 18 : 2) }, ds, { tree: shown }, look);
  if (solution) {
    drawVerdict(v, r.x, bottom - 140, r.w, bottom, s, true);
    return;
  }
  drawNav(v, { x: r.x, y: navY, w: r.w, h: 46 }, root, path);
  if (s.verdict) drawVerdict(v, r.x, sideY + 4, r.w, bottom, s, false);
  else drawSide(v, { x: r.x, y: sideY, w: r.w, h: listH }, s, node, false, 50);
}

function drawSide(v: View, r: Rect, s: QuizState, node: DecisionNode, solution: boolean, rowH: number): void {
  const { ds, preview } = s.task.build!;
  if (solution) {
    drawPictures(
      v,
      { ...r, h: Math.min(r.h, 280) },
      (node.rows as readonly DataItem[]).map((d) => d.image),
      2,
    );
    return;
  }
  if (node.question) {
    const label = v.tr('hRemove', { q: questionText(ds, node.question, v.lang, v.fmt) });
    const b: Rect = { x: r.x, y: r.y, w: r.w, h: 46 };
    const g = v.g;
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 9);
    g.fillStyle = withAlpha(v.th.text, 0.05);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.25);
    g.stroke();
    g.restore();
    text(v, wrap(v, label, b.w - 12, 12.5, 600)[0]!, b.x + b.w / 2, b.y + b.h / 2, { size: 12.5, weight: 600, align: 'center', base: 'middle' });
    v.hit('cut', b, label);
  } else if (isPureNode(node)) paragraph(v, v.tr('hPureNote'), r.x, r.y + 4, r.w, { size: 13.5, color: v.th.muted, maxLines: 4 });
  else drawOffers(v, r, rowH, ds, node, { wishes: s.wishes, preview });
}
