/** Ansicht „Finden und prüfen“: Kisten für ein Zielgewicht auswählen, prüfen, alle Auswahlen durchprobieren. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { UNIVERSE } from './growth';
import { countOf, sumOf, tries, type Puzzle } from './model';
import { footer, mainColor, okColor, panel, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { durationText } from './scene-second';
import { drawTile } from './tiles';

export interface SearchState {
  puzzle: Puzzle;
  /** Gewählte Kisten als Zahl: Kiste i ↔ Bit i. */
  mask: number;
  hidden: boolean;
}
export const solved = (s: Pick<SearchState, 'puzzle' | 'mask'>): boolean => sumOf(s.puzzle.weights, s.mask) === s.puzzle.target;

export function searchMessage(v: Tv, s: SearchState): Message {
  const { weights, target } = s.puzzle;
  const all = 2 ** weights.length;
  const sum = sumOf(weights, s.mask);
  const vars = { s: sum, t: target, k: countOf(s.mask), d: Math.abs(sum - target), a: all };
  if (solved(s)) return { text: v.tr('pOk', vars), tone: 'ok' };
  if (s.mask === all - 1 && !s.puzzle.solvable && !s.hidden) return { text: v.tr('pNone', vars), tone: 'no' };
  if (!s.mask) return { text: v.tr('pStart', vars), tone: 'info' };
  return { text: v.tr(sum < target ? 'pLow' : 'pHigh', vars), tone: 'info' };
}
/** Größen für den Ausblick. */
export const OUTLOOK = [8, 20, 40, 60, 100] as const;

function boxes(v: View, r: Rect, s: SearchState): void {
  const g = v.g;
  const { weights } = s.puzzle;
  const n = weights.length;
  const cols = v.compact ? 4 : n > 6 ? 4 : 3;
  const rows = Math.ceil(n / cols);
  const gap = 8;
  const w = (r.w - gap * (cols - 1)) / cols;
  const h = Math.min(82, (r.h - gap * (rows - 1)) / rows);
  weights.forEach((kg, i) => {
    const on = (s.mask >> i) & 1;
    const b: Rect = { x: r.x + (i % cols) * (w + gap), y: r.y + Math.floor(i / cols) * (h + gap), w, h };
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 8);
    g.fillStyle = on ? withAlpha(mainColor(v), 0.25) : withAlpha(warmColor(v), v.th.dark ? 0.12 : 0.1);
    g.fill();
    g.strokeStyle = on ? mainColor(v) : withAlpha(v.th.text, 0.3);
    g.lineWidth = on ? 3 : 1;
    g.stroke();
    // Bretter der Kiste
    g.strokeStyle = withAlpha(v.th.text, 0.12);
    g.lineWidth = 1;
    for (const q of [0.3, 0.7]) {
      g.beginPath();
      g.moveTo(b.x + 6, b.y + b.h * q);
      g.lineTo(b.x + b.w - 6, b.y + b.h * q);
      g.stroke();
    }
    g.restore();
    text(v, `${kg} kg`, b.x + b.w / 2, b.y + b.h / 2, { size: v.compact ? 14 : 17, weight: 700, align: 'center', base: 'middle' });
    if (on) text(v, '✓', b.x + b.w - 12, b.y + 13, { size: 14, weight: 700, align: 'center', base: 'middle', color: mainColor(v) });
    v.hit(`box-${i}`, b, v.tr(on ? 'pTakeOut' : 'pPutIn', { k: kg }));
  });
}

export function drawSearch(v: View, r: Rect, s: SearchState): void {
  const wide = !v.compact;
  const { weights, target } = s.puzzle;
  const n = weights.length;
  const all = 2 ** n;
  titleRow(v, v.tr('pTitle', { t: target }), r.w);
  const bottom = footer(v, r, searchMessage(v, s));
  const lw = wide ? 400 : r.w - 16;
  const sum = sumOf(weights, s.mask);
  const cards = wide ? 176 : 172;
  boxes(v, { x: 8, y: 34, w: lw, h: cards }, s);
  let y = 34 + (n <= 4 && v.compact ? 90 : cards) + 8;
  // Balken: Summe gegen Ziel
  const g = v.g;
  const total = weights.reduce((a, b) => a + b, 0);
  const bar: Rect = { x: 8, y, w: lw, h: 26 };
  g.save();
  roundRect(g, bar.x, bar.y, bar.w, bar.h, 6);
  g.fillStyle = withAlpha(v.th.text, 0.06);
  g.fill();
  if (sum) {
    roundRect(g, bar.x, bar.y, Math.max(6, (bar.w * sum) / total), bar.h, 6);
    g.fillStyle = withAlpha(solved(s) ? okColor(v) : mainColor(v), 0.45);
    g.fill();
  }
  const tx = bar.x + (bar.w * target) / total;
  g.strokeStyle = v.th.text;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(tx, bar.y - 4);
  g.lineTo(tx, bar.y + bar.h + 4);
  g.stroke();
  g.restore();
  text(v, v.tr('pGoal', { t: target }), tx, bar.y + bar.h + 17, { size: 12, align: 'center', weight: 600 });
  text(v, v.fmt.num(sum), bar.x + 8, bar.y + bar.h / 2 + 1, { size: 13, weight: 700, base: 'middle' });
  y += 52;
  const found = tries(s.puzzle);
  stats(v, { x: 8, y, w: lw, h: 56 }, [
    { label: v.tr('pCheck'), value: String(countOf(s.mask)), color: okColor(v) },
    { label: v.tr('pNo'), value: v.fmt.num(s.mask + 1), color: mainColor(v) },
    { label: v.tr('pAll'), value: v.fmt.num(all), color: warmColor(v) },
  ]);
  y += 64;
  if (wide && bottom - y > 40) paragraph(v, s.hidden ? v.tr('pOrder') : v.tr(found.found === null ? 'pTriesAll' : 'pTries', { k: v.fmt.num(found.count) }), 8, y, lw, { size: 13, maxLines: 4 });
  // Ausblick: prüfen gegen durchprobieren
  const tbl: Rect = wide ? { x: lw + 20, y: 34, w: r.w - lw - 28, h: 212 } : { x: 8, y, w: lw, h: bottom - y };
  panel(v, tbl);
  heading(v, v.tr('pOutlook'), tbl.x + 10, tbl.y + 18);
  const list = !wide && tbl.h < 150 ? OUTLOOK.slice(1) : OUTLOOK;
  const rh = (tbl.h - 48) / list.length;
  const at = [0.16, 0.44, 0.98].map((k) => tbl.x + tbl.w * k - 6);
  [v.tr('pBoxes'), v.tr('pCheckShort'), v.tr('pTryAll')].forEach((h, k) => text(v, h, at[k]!, tbl.y + 37, { size: 12, align: 'right', weight: 700, color: v.th.muted }));
  list.forEach((k, i) => {
    const yy = tbl.y + 42 + rh * (i + 0.5);
    text(v, String(k), at[0]!, yy, { size: 13, align: 'right', base: 'middle', mono: true, weight: 700 });
    text(v, durationText(v, k / 1e9), at[1]!, yy, { size: 13, align: 'right', base: 'middle' });
    text(v, 2 ** k / 1e9 >= UNIVERSE ? v.tr('pForever') : durationText(v, 2 ** k / 1e9), at[2]!, yy, { size: 13, align: 'right', base: 'middle', weight: 600 });
  });
  if (!wide) return;
  const x = lw + 20;
  const used = paragraph(v, v.tr('pNp'), x, 254, r.w - x - 8, { size: 13, maxLines: Math.floor((bottom - 254) / 18) });
  if (bottom - 262 - used > 60) drawTile(v, { x, y: 262 + used, w: r.w - x - 8, h: bottom - 262 - used }, 'puzzle');
}
