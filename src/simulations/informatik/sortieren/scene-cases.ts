/**
 * Ansicht „Welches Verfahren passt?“: ein Alltagsfall mit Bild, fünf Verfahren
 * zur Wahl. Nach der Wahl stehen Urteil, Begründung und gezählte Schritte da.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { card, paragraph, text, type View } from './common';
import { algoMark, ALGO_SERIES, starName } from './scene-curves';
import { ANY_SHORT, FIVE, type FiveAlgo } from './model';
import { caseWork, CASES, type SortCase, type Verdict } from './cases';
import { drawPicture } from './tiles';

export interface CasesState {
  no: number;
  data: SortCase;
  choice: FiveAlgo | null;
  /** Geteilter Aufgabenlink: Urteil und Zahlen erst nach „Aufdecken“. */
  hidden?: boolean;
}

const MARK: Record<Verdict, string> = { 2: '✓', 1: '○', 0: '×' };
const TONE: Record<Verdict, number> = { 2: 2, 1: 3, 0: 1 };

export function caseReason(v: View, c: SortCase, algo: FiveAlgo): string {
  const w = caseWork(c, algo);
  return fill(c.verdict[algo][1][v.lang], { c: v.fmt.num(w.cmp), m: v.fmt.num(w.mov) });
}

export function caseMessage(v: View, s: CasesState): string {
  if (!s.choice) return v.tr('caseAsk');
  if (s.hidden) return v.tr('caseHidden');
  const verdict = s.data.verdict[s.choice][0];
  return `${v.tr(`case${verdict}`, { alg: ANY_SHORT[s.choice][v.lang] })} ${caseReason(v, s.data, s.choice)}`;
}

export function drawCases(v: View, r: Rect, s: CasesState): void {
  const wide = r.w >= 600 && !v.compact;
  const pad = 10;
  const x0 = r.x + pad;
  const { data } = s;
  text(v, v.tr('caseTitle'), x0, r.y + pad + 14, { size: wide ? 16 : 14.5, weight: 700 });
  text(v, v.tr('caseNo', { k: s.no, n: CASES.length }), r.x + r.w - pad, r.y + pad + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  const top = r.y + pad + 26;
  const bottom = r.y + r.h - pad;
  const lw = wide ? 300 : r.w - 2 * pad;

  // Fall
  let y = top;
  if (wide) {
    drawPicture(v, data.image, { x: x0, y, w: lw, h: 128 });
    y += 138;
  }
  const picS = 92;
  if (!wide) drawPicture(v, data.image, { x: x0 + lw - picS, y, w: picS, h: picS });
  const tw = wide ? lw : lw - picS - 10;
  y += paragraph(v, data.title[v.lang], x0, y, tw, { size: wide ? 15 : 14, weight: 700, maxLines: 2 }) + 2;
  y += paragraph(v, data.story[v.lang], x0, y, tw, { size: wide ? 13.5 : 13, maxLines: wide ? 6 : 9 }) + 4;
  if (!wide) y = Math.max(y, top + picS + 4);
  y += paragraph(v, v.tr('caseNeed', { need: data.need[v.lang] }), x0, y, lw, { size: 13, weight: 600, maxLines: 3 }) + 8;

  // Verfahren
  const rx = wide ? x0 + lw + 16 : x0;
  const rw = r.x + r.w - pad - rx;
  const msgH = wide ? 92 : 104;
  let ry = wide ? top : y;
  const colM = rx + rw - 40;
  const colC = colM - (wide ? 92 : 74);
  const shown = s.choice !== null && !s.hidden;
  if (shown) {
    if (wide) text(v, v.tr('star'), rx, ry + 11, { size: 11.5, color: v.th.muted });
    text(v, v.tr('mCmp'), colC, ry + 11, { size: 11.5, color: v.th.muted, align: 'right' });
    text(v, v.tr('mMov'), colM, ry + 11, { size: 11.5, color: v.th.muted, align: 'right' });
  } else text(v, v.tr('caseTap'), rx, ry + 11, { size: 12, color: v.th.muted });
  ry += 17;
  const room = bottom - msgH - 8 - ry;
  const rowH = Math.max(46, Math.min(54, room / FIVE.length));
  const g = v.g;
  for (const a of FIVE) {
    const verdict = data.verdict[a][0];
    const tone = v.th.series[TONE[verdict]]!;
    const c: Rect = { x: rx, y: ry, w: rw, h: rowH - 4 };
    g.save();
    roundRect(g, c.x, c.y, c.w, c.h, 9);
    g.fillStyle = shown ? withAlpha(tone, v.th.dark ? 0.2 : 0.09) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.03);
    g.fill();
    g.strokeStyle = a === s.choice ? v.th.text : shown ? withAlpha(tone, 0.6) : withAlpha(v.th.text, 0.25);
    g.lineWidth = a === s.choice ? 2.5 : 1;
    g.stroke();
    g.restore();
    const my = c.y + c.h / 2;
    algoMark(v, a, c.x + 15, my, 5.5);
    text(v, starName(a, v.lang), c.x + 28, my + 1, { size: 13.5, weight: a === s.choice ? 700 : 600, base: 'middle' });
    if (shown) {
      const w = caseWork(data, a);
      text(v, v.fmt.num(w.cmp), colC, my + 1, { size: 13, mono: true, align: 'right', base: 'middle' });
      text(v, v.fmt.num(w.mov), colM, my + 1, { size: 13, mono: true, align: 'right', base: 'middle' });
      text(v, MARK[verdict], c.x + c.w - 17, my + 1, { size: 17, weight: 700, color: tone, align: 'center', base: 'middle' });
    }
    v.hit(`case-${a}`, { x: rx, y: ry - 1, w: rw, h: rowH - 1 }, ANY_SHORT[a][v.lang] + (shown ? `: ${v.tr(`caseV${verdict}`)}` : ''));
    ry += rowH;
  }
  const box: Rect = { x: rx, y: wide ? bottom - msgH : Math.min(ry + 6, bottom - msgH), w: rw, h: msgH };
  card(v, box, s.choice && !s.hidden ? v.th.series[TONE[data.verdict[s.choice][0]]]! : v.th.series[ALGO_SERIES.merge]!);
  paragraph(v, caseMessage(v, s), box.x + 12, box.y + 9, box.w - 24, { size: wide ? 14 : 13.5, weight: 500, maxLines: 5 });
}
