/** Ansicht „Testen“: Beispiele laufen durch den Baum, rechts Trefferliste, Genauigkeit und Vertauschungstafel. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { DecisionNode } from '../../../sim-core/info';
import { answerQuestion } from '../../../sim-core/info';
import { heading, measure, paragraph, text, wrap, type View } from './common';
import type { DataItem, DataSet } from './datasets';
import { questionText, valueText, type TestStop } from './model';
import { badColor, banner, classTag, drawTree, legend, mainColor, marker, okColor, titleRow, type Message, type Tv } from './scene-parts';
import { drawTile } from './tiles';

export interface TestState {
  tree: DecisionNode;
  rows: readonly DataItem[];
  stops: readonly TestStop[];
  /** Aktueller Halt; gleich der Anzahl heißt: alles ausgewertet. */
  at: number;
  test: boolean;
  own: boolean;
  without: number | null;
  hidden: boolean;
}

/** Fertig zugeordnete Beispiele bis zum aktuellen Halt. */
export function finished(s: Pick<TestState, 'stops' | 'at'>): TestStop[] {
  return s.stops.slice(0, s.at + 1).filter((t) => t.result !== null);
}
const percent = (v: Tv, k: number, n: number): string => (n ? `${v.fmt.num((100 * k) / n, 0)}${v.lang === 'de' ? ' %' : '%'}` : '–');

export function testMessage(v: Tv, ds: DataSet, s: TestState): Message {
  const stop = s.stops[s.at];
  if (!stop) {
    const done = finished(s);
    const right = done.filter((t) => t.result === s.rows[t.example]!.label).length;
    if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
    const missing = s.without === null ? '' : ` ${v.tr('tMissing', { c: ds.classes[s.without]!.many[v.lang] })}`;
    return { text: v.tr(s.test ? 'tDoneTest' : 'tDoneTrain', { k: right, n: done.length, p: percent(v, right, done.length) }) + missing, tone: right === done.length ? 'ok' : 'info' };
  }
  const row = s.rows[stop.example]!;
  const name = row.name[v.lang];
  if (stop.result === null) {
    const q = stop.node.question!;
    const value = valueText(ds, q.feature, row.x[q.feature]!, { yes: v.tr('yes'), no: v.tr('no') }, v.fmt);
    const ans = v.tr(answerQuestion(q, row.x) ? 'yes' : 'no');
    return { text: v.tr(q.limit === null ? 'tAsk' : 'tAskNum', { name, q: questionText(ds, q, v.lang, v.fmt), a: ans, x: value }), tone: 'info' };
  }
  const good = stop.result === row.label;
  if (s.hidden) return { text: v.tr('tHidden', { name }), tone: 'info' };
  return { text: v.tr(good ? 'tRight' : 'tWrong', { name, p: ds.classes[stop.result]!.one[v.lang], w: ds.classes[row.label]!.one[v.lang] }), tone: good ? 'ok' : 'no' };
}

export function drawTest(v: View, r: Rect, ds: DataSet, s: TestState): void {
  titleRow(v, v.tr(s.test ? 'tTitleTest' : 'tTitleTrain'), r.w, v.compact ? '' : v.tr(s.own ? 'tOwn' : 'tLearned'));
  const m = testMessage(v, ds, s);
  const stop = s.stops[s.at];
  const trail = stop ? stop.node.path : null;
  const row = s.rows[stop?.example ?? s.rows.length - 1]!;
  const look = { trail, hidden: s.hidden, plain: true };
  if (!v.compact) {
    const pw = 300;
    const tx = r.w - pw - 8;
    const bh = banner(v, 8, r.h - 58, r.w - 16, m, 50);
    const h = r.h - bh - 50;
    legend(v, ds, 8, 42);
    const treeH = h - 24;
    drawTree(v, { x: 8, y: 56, w: tx - 22, h: treeH }, ds, s.tree, look);
    drawTile(v, { x: tx, y: 34, w: 126, h: 96 }, row.image);
    drawScore(v, { x: tx + 136, y: 34, w: pw - 136, h: 96 }, ds, s, row);
    const listH = s.rows.length > 12 ? 118 : Math.ceil(s.rows.length / 2) * 23 + 20;
    drawResults(v, { x: tx, y: 138, w: pw, h: listH }, s, stop?.example ?? -1);
    drawMatrix(v, { x: tx, y: 138 + listH + 6, w: pw, h: h - 110 - listH }, ds, s);
    return;
  }
  legend(v, ds, 8, 36);
  const bh = banner(v, 8, r.h - 74, r.w - 16, m, 66);
  const y0 = r.h - bh - 14;
  const matH = 116;
  const listH = s.rows.length > 12 ? 104 : Math.ceil(s.rows.length / 3) * 23 + 20;
  const tileH = 84;
  drawMatrix(v, { x: 8, y: y0 - matH, w: r.w - 16, h: matH }, ds, s);
  drawResults(v, { x: 8, y: y0 - matH - listH - 2, w: r.w - 16, h: listH }, s, stop?.example ?? -1);
  const ty = y0 - matH - listH - tileH - 6;
  drawTile(v, { x: 8, y: ty, w: 112, h: tileH }, row.image);
  drawScore(v, { x: 128, y: ty, w: r.w - 136, h: tileH }, ds, s, row);
  drawTree(v, { x: 6, y: 48, w: r.w - 12, h: ty - 56 }, ds, s.tree, look);
}

/** Name des Beispiels und Genauigkeit bis hierher. */
function drawScore(v: View, r: Rect, ds: DataSet, s: TestState, row: DataItem): void {
  const done = finished(s);
  const right = done.filter((t) => t.result === s.rows[t.example]!.label).length;
  text(v, row.name[v.lang], r.x, r.y + 15, { size: 15, weight: 700 });
  if (s.hidden) text(v, v.tr('tLabelHidden'), r.x, r.y + 34, { size: 12.5, color: v.th.muted });
  else {
    const word = v.tr('tLabel');
    text(v, word, r.x, r.y + 34, { size: 12.5, color: v.th.muted });
    classTag(v, ds, row.label, r.x + measure(v, word, 12.5) + 6, r.y + 30, 12.5);
  }
  text(v, v.tr('tAccuracy'), r.x, r.y + 56, { size: 12.5, color: v.th.muted });
  text(v, s.hidden ? '?' : !done.length ? '–' : `${v.tr('tOf', { k: right, n: done.length })} = ${percent(v, right, done.length)}`, r.x, r.y + 76, { size: 15, weight: 700 });
}

/** Ergebnis je Beispiel: Haken oder Kreuz; bei vielen nur Zeichen. */
function drawResults(v: View, r: Rect, s: TestState, now: number): void {
  const g = v.g;
  heading(v, v.tr('tResults'), r.x, r.y + 12);
  const done = new Map(finished(s).map((t) => [t.example, t.result!]));
  const many = s.rows.length > 12;
  const cols = many ? 10 : v.compact ? 3 : 2;
  const cw = r.w / cols;
  const rh = many ? Math.min(24, (r.h - 18) / Math.ceil(s.rows.length / cols)) : 23;
  s.rows.forEach((row, i) => {
    const x = r.x + (i % cols) * cw;
    const y = r.y + 18 + Math.floor(i / cols) * rh;
    const result = done.get(i);
    const good = result === row.label;
    if (i === now) {
      g.save();
      roundRect(g, x, y, many ? cw : cw - 3, rh - 2, 5);
      g.strokeStyle = mainColor(v);
      g.lineWidth = 2;
      g.stroke();
      g.restore();
    }
    const mid = y + rh / 2 - 1;
    const sign = result === undefined ? '·' : s.hidden ? '?' : good ? '✓' : '✗';
    const col = result === undefined || s.hidden ? v.th.muted : good ? okColor(v) : badColor(v);
    text(v, sign, x + (many ? 8 : 10), mid + 0.5, { size: 13.5, weight: 700, align: 'center', base: 'middle', color: col });
    if (many) {
      if (!s.hidden) marker(v, row.label, x + 20, mid, 4);
    } else text(v, wrap(v, row.name[v.lang], cw - 24, 12.5)[0]!, x + 20, mid + 0.5, { size: 12.5, base: 'middle', weight: i === now ? 700 : 400 });
  });
}

/** Vertauschungstafel: Zeilen wahr, Spalten vorhergesagt. */
function drawMatrix(v: View, r: Rect, ds: DataSet, s: TestState): void {
  const g = v.g;
  const n = ds.classes.length;
  const m = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (const t of finished(s)) m[s.rows[t.example]!.label]![t.result!]!++;
  heading(v, v.tr('tMatrix'), r.x, r.y + 12);
  const nameW = v.compact ? 96 : 92;
  const y0 = r.y + 36;
  const cw = Math.min(84, (r.w - nameW) / n);
  const rh = Math.min(26, (r.y + r.h - y0) / n);
  ds.classes.forEach((c, i) => {
    text(v, c.one[v.lang], r.x + nameW + i * cw + cw / 2, y0 - 5, { size: 11.5, weight: 600, align: 'center', color: v.th.muted });
    classTag(v, ds, i, r.x, y0 + i * rh + rh / 2, 12, 500);
    for (let j = 0; j < n; j++) {
      const k = m[i]![j]!;
      const b: Rect = { x: r.x + nameW + j * cw + 1.5, y: y0 + i * rh + 1.5, w: cw - 3, h: rh - 3 };
      const col = i === j ? okColor(v) : badColor(v);
      g.save();
      roundRect(g, b.x, b.y, b.w, b.h, 4);
      g.fillStyle = k && !s.hidden ? withAlpha(col, v.th.dark ? 0.35 : 0.2) : withAlpha(v.th.text, 0.05);
      g.fill();
      g.restore();
      text(v, s.hidden ? '?' : String(k), b.x + b.w / 2, b.y + b.h / 2 + 0.5, { size: 13, weight: k && !s.hidden ? 700 : 400, align: 'center', base: 'middle', color: k && !s.hidden ? v.th.text : v.th.muted });
    }
  });
  if (!v.compact && y0 + n * rh + 34 < r.y + r.h) paragraph(v, v.tr('tMatrixNote'), r.x, y0 + n * rh + 4, r.w, { size: 11.5, color: v.th.muted, maxLines: 2 });
}
