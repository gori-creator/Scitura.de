/**
 * Ansicht „Gedächtnis“: Kontext von 1 bis 3 Wörtern, Rückfall auf kürzeren
 * Kontext bei unbekanntem Anfang und der Vergleich der drei Modelle.
 */
import { type Rect } from '../../../sim-core';
import { bottomBanner, box, chips, distTable, heading, paragraph, paragraphHeight, text, veiledOrder, type Chip, type DistRow, type Message, type View, type Words } from './common';
import { type CorpusId } from './corpora';
import { START, copyShare, generate, isCopy, lookup, modelOf, percentText, sentence, total, type Lookup, type Model } from './model';
import { drawTiles } from './tiles';

export interface MemState {
  corpus: CorpusId;
  order: number;
  seed: number;
  start: string[];
  hidden: boolean;
}

export interface MemRow {
  order: number;
  words: string[];
  done: boolean;
  copy: boolean;
  copyShare: number;
}

export interface MemData {
  m: Model;
  look: Lookup;
  rows: MemRow[];
}

export function memData(lang: View['lang'], s: MemState): MemData {
  const m = modelOf(lang, s.corpus, s.order);
  const look = lookup(m, s.start);
  const rows = [1, 2, 3].map((n): MemRow => {
    const mn = modelOf(lang, s.corpus, n);
    const run = generate(mn, { strategy: 'zufall', temp: 1, k: 1 }, s.seed, s.start);
    return { order: n, words: run.words, done: run.done, copy: isCopy(mn, run.words), copyShare: copyShare(mn) };
  });
  return { m, look, rows };
}

export function memMessage(v: Words, s: MemState): Message {
  if (s.hidden) return { text: v.tr('reveal'), tone: 'info' };
  const { look } = memData(v.lang, s);
  if (look.order === 0) return { text: v.tr('memNone'), tone: 'no' };
  if (look.missed.length) return { text: v.tr('memFallback'), tone: 'no' };
  return s.order === 1 ? { text: v.tr('memShort'), tone: 'info' } : { text: v.tr('memLong', { n: s.order }), tone: 'info' };
}

/** Kontextzeilen: erst die unbekannten, dann der benutzte Kontext. */
export function ladder(v: Words, s: MemState, hidden: boolean): { context: string[]; note: string; used: boolean }[] {
  const { look } = memData(v.lang, s);
  if (hidden) {
    // Alle Stufen gleich zeigen, sonst sieht man, welcher Kontext benutzt wird
    const full = look.missed[0] ?? look.context;
    return Array.from({ length: full.length + 1 }, (_, i) => ({ context: full.slice(i), note: '?', used: false }));
  }
  const rows = look.missed.map((context) => ({ context, note: v.tr('memMissed'), used: false }));
  const note = look.order === 0 ? v.tr('memUsedZero', { k: look.cands.length }) : v.tr('memUsed', { k: look.cands.length });
  rows.push({ context: look.context, note, used: true });
  return rows;
}

export function memRows(v: Words, look: Lookup, hidden: boolean): DistRow[] {
  const t = total(look.cands);
  const rows = look.cands.map((c) => ({ word: c.word, count: hidden ? '?' : String(c.count), share: hidden ? '?' : percentText(c.count / t, v.lang), p: hidden ? 0 : c.count / t }));
  return veiledOrder(rows, hidden);
}

const chipsFor = (context: readonly string[], used: boolean): Chip[] =>
  context.length ? context.map((word): Chip => ({ word, kind: word === START ? 'start' : used ? 'context' : 'faint' })) : [{ word: '…', kind: 'ghost' }];

export function drawMemory(v: View, r: Rect, s: MemState): void {
  const d = memData(v.lang, s);
  const x = 8;
  const w = r.w - 16;
  const bottom = bottomBanner(v, r, memMessage(v, s)) - 6;
  const wide = !v.compact && w >= 620;
  text(v, v.tr(s.order === 1 ? 'memTitle1' : 'memTitle', { n: s.order }), x, 20, { size: 15, weight: 700, max: w });
  let y = 28;
  heading(v, v.tr('memGiven'), x, y + 12);
  y += 18;
  y += chips(v, x, y, w, [{ word: START }, ...s.start.map((word): Chip => ({ word }))], { maxRows: 2 }) + 8;

  const lw = wide ? Math.round(w * 0.46) : w;
  const rx = wide ? x + lw + 16 : x;
  const rw = wide ? w - lw - 16 : w;

  heading(v, v.tr('memLook'), x, y + 12, { max: lw });
  y += 18;
  for (const row of ladder(v, s, s.hidden)) {
    const items = chipsFor(row.context, row.used);
    const opts = { size: 12.5, rowH: 22, gap: 4, maxRows: 1 };
    const cw = lw * 0.6;
    chips(v, x, y, cw, items, opts);
    const h = Math.max(22, paragraphHeight(v, row.note, lw - cw - 8, 12.5));
    paragraph(v, row.note, x + cw + 8, y + 1, lw - cw - 8, { size: 12.5, color: row.used ? v.th.text : v.th.muted, weight: row.used ? 700 : 400 });
    y += h + 5;
  }
  y += 4;
  const rows = memRows(v, d.look, s.hidden);
  const head = [v.tr('hWord'), v.tr('hCount'), v.tr('hShare')] as const;
  y += distTable(v, x, y, lw, rows, { head, max: wide ? 7 : 4, rowH: wide ? 27 : 24 }) + 8;

  let cy = wide ? 28 + 18 + 30 : y;
  heading(v, v.tr('memCompare'), rx, cy + 12, { max: rw });
  cy += 18;
  for (const row of d.rows) {
    const line = s.hidden ? '?' : sentence(row.words) + (row.done ? '' : ' …');
    const head2 = v.tr('memRow', { n: row.order });
    const note = s.hidden ? '' : `${v.tr(row.copy ? 'copyShort' : 'newShort')} · ${v.tr('memCopyShare', { p: percentText(row.copyShare, v.lang) })}`;
    const h = 18 + paragraphHeight(v, line, rw - 16, 13) + 4;
    if (cy + h > bottom) break;
    box(v, { x: rx, y: cy, w: rw, h }, v.th.series[row.order === s.order ? 2 : 0]!, { alpha: v.th.dark ? 0.12 : 0.06, width: row.order === s.order ? 2 : 1 });
    text(v, head2, rx + 8, cy + 15, { size: 12.5, weight: 700 });
    text(v, note, rx + rw - 8, cy + 15, { size: 12, color: v.th.muted, align: 'right', max: rw - 80 });
    paragraph(v, line, rx + 8, cy + 18, rw - 16, { size: 13 });
    cy += h + 5;
  }
  const tiles = [{ key: 'papagei' as const, caption: v.tr('pParrot') }, { key: 'kuehlschrank' as const, caption: v.tr('pFridge') }, { key: 'magnete' as const, caption: v.tr('pMagnets') }, { key: 'steine' as const, caption: v.tr('pLetters') }];
  if (wide) {
    drawTiles(v, { x, y, w: lw, h: bottom - y - 4 }, tiles.slice(0, 2));
    drawTiles(v, { x: rx, y: cy, w: rw, h: bottom - cy - 4 }, tiles.slice(2));
  } else drawTiles(v, { x, y: cy, w, h: bottom - cy - 4 }, [tiles[0]!, tiles[1]!]);
}
