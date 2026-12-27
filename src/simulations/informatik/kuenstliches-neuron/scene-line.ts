/** Ansicht „Trenngerade“: Punkte in zwei Gruppen, die Gerade folgt Gewichten und Schwellenwert. */
import type { Rect } from '../../../sim-core';
import { neuronMistakes, neuronOutput, separableByLine, weightedSum, type Neuron } from '../../../sim-core/info';
import { heading, paragraph, text, type View } from './common';
import type { PointSet } from './data';
import { compareText, lineText, sumText } from './model';
import { banner, drawPlane, marker, panel, setLegend, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface LineState {
  set: PointSet;
  n: Neuron;
  /** Gewählter Punkt. */
  at: number;
  hidden: boolean;
}

export function lineMessage(v: Tv, s: LineState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const total = s.set.rows.length;
  const wrong = neuronMistakes(s.n, s.set.rows);
  if (s.n.w.every((w) => w === 0)) return { text: v.tr('gFlat', { o: s.n.s <= 0 ? 1 : 0 }), tone: 'info' };
  if (!wrong) return { text: v.tr('gDone', { n: total }), tone: 'ok' };
  const note = v.tr(wrong === 1 ? 'gWrong1' : 'gWrong', { k: wrong, n: total });
  return separableByLine(s.set.rows) ? { text: note, tone: 'info' } : { text: `${note} ${v.tr('gNever')}`, tone: 'no' };
}

export function drawLine(v: View, r: Rect, s: LineState): void {
  titleRow(v, v.tr('gTitle', { s: s.set.label[v.lang] }), r.w);
  const m = lineMessage(v, s);
  if (!v.compact) {
    const bh = banner(v, 8, r.h - 58, r.w - 16, m, 50);
    setLegend(v, s.set, 8, 40);
    drawPlane(v, { x: 6, y: 52, w: 440, h: r.h - bh - 66 }, s.set, s.n, { selected: s.at, tap: true, hidden: s.hidden, bare: s.hidden });
    drawSide(v, { x: 460, y: 34, w: r.w - 468, h: r.h - bh - 50 }, s);
    return;
  }
  const bh = banner(v, 8, r.h - 74, r.w - 16, m, 66);
  setLegend(v, s.set, 8, 38);
  const sideH = 150;
  const y1 = r.h - bh - 14 - sideH;
  drawPlane(v, { x: 4, y: 48, w: r.w - 8, h: y1 - 56 }, s.set, s.n, { selected: s.at, tap: true, hidden: s.hidden, bare: s.hidden });
  drawSide(v, { x: 8, y: y1, w: r.w - 16, h: sideH }, s);
}

function drawSide(v: View, r: Rect, s: LineState): void {
  panel(v, r);
  const x = r.x + 10;
  const w = r.w - 20;
  const size = v.compact ? 13 : 13.5;
  const row = s.set.rows[s.at]!;
  let y = r.y + 8;
  heading(v, v.tr('gLine'), x, y + 11);
  y += 16;
  y += paragraph(v, s.n.w.some((q) => q !== 0) ? lineText(s.n, v.fmt) : v.tr('gNoLine'), x, y, w, { size, weight: 700, maxLines: 1 }) + 7;
  heading(v, v.tr('gPoint', { a: v.fmt.num(row.x[0]!, 2), b: v.fmt.num(row.x[1]!, 2) }), x, y + 11);
  y += 16;
  if (s.hidden) {
    y += paragraph(v, `${v.tr('sum')}: ?`, x, y, w, { size, maxLines: 1 });
  } else {
    const sum = weightedSum(s.n, row.x);
    const out = neuronOutput(s.n, row.x);
    y += paragraph(v, `${v.tr('sum')}: ${sumText(s.n, row.x, v.fmt)}`, x, y, w, { size, maxLines: 1 });
    y += paragraph(v, `${compareText(sum, s.n.s, v.fmt)} → ${v.tr('outputIs', { o: out })}`, x, y, w, { size, maxLines: 1 });
    marker(v, row.t, x + 7, y + 10, 5);
    text(v, `${v.tr('want')} ${row.t}: ${v.tr(out === row.t ? 'right' : 'wrong')}`, x + 20, y + 10.5, { size, weight: 700, base: 'middle' });
    y += 24;
  }
  if (v.compact) return;
  y += paragraph(v, v.tr('gHelp'), x, y + 4, w, { size: 12.5, color: v.th.muted, maxLines: 6 }) + 12;
  drawPictures(v, { x, y, w, h: r.y + r.h - y - 8 }, s.set);
}
/** Freier Platz: zwei Bilder zu den Gruppen, bei reiner Logik die Wahrheitstabelle. */
export function drawPictures(v: View, r: Rect, set: PointSet): void {
  const { image } = set;
  if (image && r.h > 70) {
    const h = Math.min(r.h, 130);
    const tw = (r.w - 8) / 2;
    drawTile(v, { x: r.x, y: r.y, w: tw, h }, image.one, set.logic ? v.tr('legOne') : set.one[v.lang]);
    drawTile(v, { x: r.x + tw + 8, y: r.y, w: tw, h }, image.zero, set.logic ? v.tr('legZero') : set.zero[v.lang]);
  } else if (set.logic && r.h > 60) drawTruth(v, r, set);
}
/** Wahrheitstabelle der Logik-Beispiele. */
function drawTruth(v: View, r: Rect, set: PointSet): void {
  const col = r.w / 5;
  const heads = ['x₁', 'x₂', v.tr('want')];
  heads.forEach((h, k) => {
    text(v, h, r.x + 4, r.y + 14 + k * 20, { size: 12.5, weight: 700, color: v.th.muted });
    set.rows.forEach((q, i) => text(v, String(k < 2 ? q.x[k] : q.t), r.x + (i + 1.5) * col, r.y + 14 + k * 20, { size: 13, weight: k === 2 ? 700 : 400, align: 'center' }));
  });
}
