/** Ansicht „Abhängigkeiten“: je Spalte bestimmen, wovon sie direkt abhängt. */
import type { Rect } from '../../../sim-core';
import { chip, heading, measure, paragraph, text, type View } from './common';
import { exampleOf, others, tablesAt, type Example } from './data';
import { allPicked, judge, PICKS, readPicks, rightPick, sourceOf, type Pick } from './depend';
import { badColor, footer, okColor, titleRow, type Message, type Tv } from './parts';
import { drawGrid, type Mark } from './table';
import { drawTile, EXAMPLE_TILE } from './tiles';
import { say } from './words';

export interface DependView {
  e: Example;
  cols: string[];
  picks: (Pick | null)[];
  at: number;
  hidden: boolean;
}
export function dependView(key: string, raw: string, at: number): Omit<DependView, 'hidden'> {
  const e = exampleOf(key);
  const cols = others(e);
  return { e, cols, picks: readPicks(e, raw), at: Math.min(Math.max(0, at), cols.length - 1) };
}
/** Nächste noch nicht richtig bestimmte Spalte nach `at`, sonst `at`. */
export function nextCol(s: Pick2, at: number): number {
  for (let k = 1; k <= s.cols.length; k++) {
    const i = (at + k) % s.cols.length;
    if (s.picks[i] !== rightPick(s.e, s.cols[i]!)) return i;
  }
  return at;
}
type Pick2 = { e: Example; cols: string[]; picks: (Pick | null)[] };
export const sourceText = (tv: Tv, e: Example, col: string, p: Pick): string =>
  sourceOf(e, col, p)
    .map((c) => say(c, tv.lang))
    .join(', ');
export function dependMessage(tv: Tv, s: DependView): Message {
  const { tr, lang } = tv;
  const col = s.cols[s.at]!;
  const c = say(col, lang);
  const p = s.picks[s.at];
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (!p) return { text: tr('fAsk', { c }), tone: 'info' };
  const j = judge(s.e, col, p);
  const x = sourceText(tv, s.e, col, p);
  if (j.k === 'data') return { text: tr('fData', { a: j.rows[0] + 1, b: j.rows[1] + 1, x, c }), tone: 'no' };
  if (j.k === 'ok') return { text: tr(p === 'g' ? 'fFull' : p === 'v' ? 'fVia' : 'fPart', { c, x }) + (allPicked(s.e, s.picks) ? ` ${tr('fDone')}` : ''), tone: 'ok' };
  if (j.k === 'less') return { text: tr('fLess', { c }), tone: 'no' };
  if (j.k === 'via') return { text: tr('fIndirect', { c, x }), tone: 'no' };
  return { text: tr('fRule', { c, x }), tone: 'no' };
}
/** `praise`: Begründung zur eben richtig bestimmten Spalte. */
export function drawDepend(v: View, r: Rect, s: DependView, praise = ''): void {
  const { e } = s;
  const wide = !v.compact;
  const right = s.cols.filter((c, i) => s.picks[i] === rightPick(e, c)).length;
  titleRow(v, `${e.title[v.lang]}: ${v.tr('fTitle')}`, r.w, v.tr('count', { n: s.hidden ? '?' : right, m: s.cols.length }));
  const bottom = footer(v, r, praise && !s.hidden ? { text: praise, tone: 'ok' } : dependMessage(v, s));
  const w = r.w - 16;
  const col = s.cols[s.at]!;
  const p = s.picks[s.at];
  const j = p && !s.hidden ? judge(e, col, p) : null;
  const from = p ? sourceOf(e, col, p) : [];
  let y = wide ? 34 : 28;
  const t = tablesAt(e, 1)[0]!;
  const mark = (row: number, i: number): Mark | null => {
    const c = e.cols[i]!;
    if (row < 0) return c === col ? 'hot' : null;
    if (j?.k !== 'data' || !j.rows.includes(row)) return null;
    return c === col ? 'bad' : from.includes(c) ? 'ok' : null;
  };
  y +=
    drawGrid(v, 8, y, w, t, {
      fill: true,
      rowH: wide ? 24 : 21,
      mark,
      sign: (row) => (j?.k === 'data' && j.rows.includes(row) ? '✗' : ''),
      tapCol: (i) => {
        const k = s.cols.indexOf(e.cols[i]!);
        return k < 0 ? null : { id: `k-${k}`, label: v.tr('fCol', { c: say(e.cols[i]!, v.lang) }) };
      },
    }).h + 10;
  heading(v, v.tr('fRules'), 8, y + 8);
  y += 14;
  y += paragraph(v, e.rules[v.lang], 8, y, w, { size: wide ? 13.5 : 12.5, maxLines: wide ? 3 : 6 }) + 8;
  heading(v, v.tr('fWhat', { c: say(col, v.lang) }), 8, y + 8);
  y += 14;
  const cols = wide ? 4 : 2;
  const gap = 6;
  const cw = (w - gap * (cols - 1)) / cols;
  PICKS.forEach((k, i) => {
    const q: Rect = { x: 8 + (i % cols) * (cw + gap), y: y + Math.floor(i / cols) * (48 + gap), w: cw, h: 48 };
    const label = k === 'g' ? v.tr('fBoth') : k === 'v' ? sourceText(v, e, col, k) : v.tr('fOnly', { x: sourceText(v, e, col, k) });
    chip(v, q, label, { active: p === k, mark: p === k && j ? (j.k === 'ok' ? 'ok' : 'no') : null, size: 13 });
    v.hit(`p-${k}`, q, label);
  });
  y += (4 / cols) * (48 + gap) + 6;
  // Schon gefundene Abhängigkeiten
  const found = s.cols.filter((c, i) => !s.hidden && s.picks[i] === rightPick(e, c));
  if (found.length && bottom - y > 34) {
    heading(v, v.tr('fFound'), 8, y + 8);
    y += 14;
    const half = (w - 12) / 2;
    const lh = 18;
    found.slice(0, Math.floor((bottom - y) / lh) * 2).forEach((c, i) => {
      const ok = rightPick(e, c) === 'g';
      const label = `${ok ? '✓' : '!'} ${sourceText(v, e, c, rightPick(e, c))} → ${say(c, v.lang)}`;
      let size = wide ? 13 : 12;
      while (size > 11 && measure(v, label, size, 700, true) > half) size -= 0.5;
      text(v, label, 8 + (i % 2) * (half + 12), y + 13 + Math.floor(i / 2) * lh, { size, mono: true, weight: 700, color: ok ? okColor(v) : badColor(v) });
    });
  } else if (!found.length && bottom - y > 50) drawTile(v, { x: 8, y: y + 2, w, h: bottom - y - 2 }, EXAMPLE_TILE[e.key]!);
}
