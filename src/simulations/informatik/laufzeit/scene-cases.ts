/** Ansicht „Drei Fälle“: Verteilung der Vergleiche über alle Eingaben, dazu ein Beispiel je Balken. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { cardLine } from './cards';
import { chip, heading, measure, paragraph, text, type View } from './common';
import { binaryPath, casesOf, isSearch, searchList, type CaseAlgo, type Cases } from './model';
import { badColor, footer, mainColor, okColor, panel, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface CaseState {
  algo: CaseAlgo;
  n: number;
  /** Gewählter Balken (Index). */
  at: number;
  hidden: boolean;
}
export const caseState = (algo: CaseAlgo, n: number, at: number, hidden: boolean): CaseState => ({ algo, n, at: Math.max(0, Math.min(casesOf(algo, n).bars.length - 1, at)), hidden });
const TILE: Record<CaseAlgo, ImageKey> = { linear: 'lupe', binaer: 'buch', insertion: 'karten', quick: 'treppe' };

/** Bester, schlechtester oder ein anderer Fall? */
export const gradeOf = (c: Cases, cmp: number): 'best' | 'worst' | 'mid' => (cmp === c.best ? 'best' : cmp === c.worst ? 'worst' : 'mid');

/** „1 Vergleich“, „2 Vergleiche“. */
export const cmpText = (v: Pick<Tv, 'tr'>, k: number): string => v.tr(k === 1 ? 'fCmp1' : 'fCmp', { k });

export function caseMessage(v: Tv, s: CaseState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const c = casesOf(s.algo, s.n);
  const b = c.bars[s.at]!;
  const g = gradeOf(c, b.cmp);
  const what = v.tr(isSearch(s.algo) ? (b.inputs === 1 ? 'fPlace1' : 'fPlaces') : b.inputs === 1 ? 'fOrder1' : 'fOrders', { k: v.fmt.num(b.inputs), t: v.fmt.num(c.total) });
  return { text: `${v.tr(`f_${g}`, { c: cmpText(v, b.cmp) })} ${what} ${v.tr(`fNote_${s.algo}`)}`, tone: g === 'best' ? 'ok' : g === 'worst' ? 'no' : 'info' };
}

/**
 * Zahl über einem Balken nur zeigen, wenn sie in die Spalte passt. Die Zahl des
 * gewählten Balkens steht immer da; ragt sie heraus, weichen die Nachbarn.
 */
export function barLabelFits(v: View, c: Cases, i: number, at: number, sw: number): boolean {
  if (i === at) return true;
  const width = (k: number) => measure(v, v.fmt.num(c.bars[k]!.inputs), 12, k === at ? 700 : 400);
  const gap = Math.abs(c.bars[i]!.cmp - c.bars[at]!.cmp);
  return width(i) <= sw - 3 && (gap !== 1 || (width(i) + width(at)) / 2 + 3 <= sw);
}

function histogram(v: View, r: Rect, s: CaseState, c: Cases): void {
  const g = v.g;
  panel(v, r);
  heading(v, v.tr(isSearch(s.algo) ? 'fHeadPlace' : 'fHeadOrder'), r.x + 10, r.y + 18);
  const plot: Rect = { x: r.x + 10, y: r.y + 40, w: r.w - 20, h: r.h - 84 };
  const slots = c.worst - c.best + 1;
  const sw = plot.w / slots;
  const top = Math.max(...c.bars.map((b) => b.inputs));
  c.bars.forEach((b, i) => {
    const x = plot.x + (b.cmp - c.best) * sw;
    const h = Math.max(4, (b.inputs / top) * plot.h);
    const grade = gradeOf(c, b.cmp);
    const col = grade === 'best' ? okColor(v) : grade === 'worst' ? badColor(v) : mainColor(v);
    const on = i === s.at;
    g.save();
    roundRect(g, x + sw * 0.1, plot.y + plot.h - h, sw * 0.8, h, 3);
    g.fillStyle = withAlpha(col, on ? 0.85 : 0.35);
    g.fill();
    g.strokeStyle = col;
    g.lineWidth = on ? 2.5 : 1;
    g.stroke();
    g.restore();
    if (barLabelFits(v, c, i, s.at, sw)) text(v, v.fmt.num(b.inputs), x + sw / 2, plot.y + plot.h - h - 5, { size: 12, align: 'center', weight: on ? 700 : 400 });
    text(v, String(b.cmp), x + sw / 2, plot.y + plot.h + 16, { size: 12.5, weight: on ? 700 : 400, align: 'center' });
    // Mindestens 44 px hoch, die ganze Spalte ist antippbar
    v.hit(`bar-${i}`, { x, y: plot.y - 10, w: sw, h: plot.h + 34 }, v.tr('fPick', { c: cmpText(v, b.cmp), k: v.fmt.num(b.inputs) }));
  });
  // Mittelwert als Dreieck auf der Achse
  const mx = plot.x + (c.mean - c.best + 0.5) * sw;
  const my = plot.y + plot.h + 22;
  g.save();
  g.beginPath();
  g.moveTo(mx, my);
  g.lineTo(mx + 6, my + 10);
  g.lineTo(mx - 6, my + 10);
  g.closePath();
  g.fillStyle = warmColor(v);
  g.fill();
  g.restore();
  const share = (mx - plot.x) / plot.w;
  text(v, v.tr('fMean'), mx + (share > 0.6 ? -10 : 10), my + 10, { size: 12, align: share > 0.6 ? 'right' : 'left', color: v.th.muted });
}

export function drawCases(v: View, r: Rect, s: CaseState): void {
  const wide = !v.compact;
  const c = casesOf(s.algo, s.n);
  titleRow(v, v.tr(`fTitle_${s.algo}`, { n: c.n }), r.w);
  const bottom = footer(v, r, caseMessage(v, s));
  const hide = (x: string) => (s.hidden ? '?' : x);
  const items = [
    { label: v.tr('fBest'), value: hide(String(c.best)), color: okColor(v) },
    { label: v.tr('fAvg'), value: hide(v.fmt.num(c.mean, 1)), color: warmColor(v) },
    { label: v.tr('fWorst'), value: hide(String(c.worst)), color: badColor(v) },
  ];
  const b = c.bars[s.at]!;
  const example = (box: Rect) => {
    const search = isSearch(s.algo);
    const target = b.example[0]!;
    const list = search ? searchList(c.n) : b.example;
    heading(v, search ? v.tr('fSeek', { a: list[target]! }) : v.tr('fStart'), box.x, box.y + 13);
    const seen = search ? (s.algo === 'linear' ? Array.from({ length: target + 1 }, (_, i) => i) : binaryPath(c.n, target)) : [];
    cardLine(v, { x: box.x, y: box.y + 22, w: box.w, h: search ? 52 : 40 }, list, { seen, hit: search ? target : -1 });
  };
  // Verdeckte Aufgabe: Verteilung und Beispiel würden die Antwort zeigen
  const cover = (box: Rect) => {
    panel(v, box);
    paragraph(v, v.tr('fCovered'), box.x + 14, box.y + 14, box.w - 28, { size: 14 });
  };
  const nav = (x: number, y: number, w: number) => {
    const cw = (w - 12) / 3;
    (['best', 'mid', 'worst'] as const).forEach((k, i) => {
      const box: Rect = { x: x + i * (cw + 6), y, w: cw, h: 50 };
      chip(v, box, v.tr(k === 'worst' && wide ? 'fWorst' : `fGo_${k}`), { active: !s.hidden && gradeOf(c, b.cmp) === k, size: wide ? 13 : 12 });
      v.hit(`go-${k}`, box, v.tr(`fGo_${k}`));
    });
  };
  if (wide) {
    const lw = 250;
    stats(v, { x: 8, y: 34, w: lw, h: 60 }, items);
    paragraph(v, v.tr(`fRule_${s.algo}`), 8, 104, lw, { size: 13.5, maxLines: 7 });
    drawTile(v, { x: 8, y: 238, w: lw, h: bottom - 238 }, TILE[s.algo]);
    const x = lw + 20;
    const w = r.w - x - 8;
    if (s.hidden) return cover({ x, y: 34, w, h: bottom - 34 });
    histogram(v, { x, y: 34, w, h: bottom - 34 - 152 }, s, c);
    nav(x, bottom - 144, w);
    example({ x, y: bottom - 84, w, h: 84 });
    return;
  }
  stats(v, { x: 8, y: 32, w: r.w - 16, h: 54 }, items);
  if (s.hidden) return cover({ x: 8, y: 96, w: r.w - 16, h: bottom - 96 });
  const h = bottom - 96 - 56 - 88;
  histogram(v, { x: 8, y: 94, w: r.w - 16, h }, s, c);
  nav(8, 94 + h + 6, r.w - 16);
  example({ x: 8, y: bottom - 82, w: r.w - 16, h: 82 });
}
