/**
 * Ansicht „Auswahlstrategie“: die Verteilung vor und nach der Strategie und
 * fünf erzeugte Sätze zum Vergleich.
 */
import { type Rect } from '../../../sim-core';
import { bottomBanner, box, distHeight, distTable, heading, paragraph, paragraphHeight, quote, text, veiledOrder, type DistRow, type Message, type View, type Words } from './common';
import { type CorpusId } from './corpora';
import { MAX_WORDS, START, adjust, contexts, generate, isCopy, modelOf, percentText, probs, sentence, type Choice, type Model, type Run, type Strategy } from './model';
import { drawTiles } from './tiles';

export interface StratState {
  corpus: CorpusId;
  order: number;
  w: number;
  strategy: Strategy;
  temp: number;
  k: number;
  seed: number;
  hidden: boolean;
}

export const SAMPLES = 5;

/** Kontext mit den meisten Folgewörtern (ohne Satzanfang, wenn möglich). */
export function richContext(m: Model): number {
  const list = contexts(m);
  let best = 0;
  let score = -1;
  list.forEach((c, i) => {
    const value = c.kinds * 100 + c.total - (c.context.includes(START) ? 1000 : 0);
    if (value > score) {
      score = value;
      best = i;
    }
  });
  return best + 1;
}

export interface Sample {
  words: string[];
  done: boolean;
  seeds: number[];
  copy: boolean;
}

export interface StratData {
  m: Model;
  context: string[];
  cands: { word: string; count: number }[];
  before: number[];
  after: number[];
  /** Gleiche Sätze zusammengefasst. */
  samples: Sample[];
}

const choiceOf = (s: StratState): Choice => ({ strategy: s.strategy, temp: s.temp, k: s.k });

export function stratData(lang: View['lang'], s: StratState): StratData {
  const m = modelOf(lang, s.corpus, s.order);
  const list = contexts(m);
  const index = s.w > 0 ? Math.min(s.w, list.length) : richContext(m);
  const context = list[index - 1]!.context;
  const cands = m.tables[m.order]!.get(context.join(' '))!;
  const samples: Sample[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    const seed = s.seed + i;
    const run: Run = generate(m, choiceOf(s), seed);
    const same = samples.find((x) => x.done === run.done && sentence(x.words) === sentence(run.words));
    if (same) same.seeds.push(seed);
    else samples.push({ words: run.words, done: run.done, seeds: [seed], copy: isCopy(m, run.words) });
  }
  return { m, context, cands, before: probs(cands), after: adjust(cands, choiceOf(s)), samples };
}

export function stratName(v: Words, s: StratState): string {
  return v.tr(`stratName_${s.strategy}`, { t: v.lang === 'de' ? String(s.temp).replace('.', ',') : String(s.temp), k: s.k });
}

export function stratMessage(v: Words, s: StratState): Message {
  if (s.hidden) return { text: v.tr('reveal'), tone: 'info' };
  const d = stratData(v.lang, s);
  if (s.strategy === 'max') {
    return d.samples.some((x) => !x.done) ? { text: v.tr('stratCycle'), tone: 'no' } : { text: v.tr('stratMax'), tone: 'info' };
  }
  if (s.strategy === 'temp' && s.temp < 0.8) return { text: v.tr('stratLow'), tone: 'info' };
  if (s.strategy === 'temp' && s.temp > 1.4) return { text: v.tr('stratHigh'), tone: 'info' };
  return d.samples.length > 1 ? { text: v.tr('stratMany', { n: d.samples.length }), tone: 'ok' } : { text: v.tr('stratOne'), tone: 'info' };
}

export function stratRows(v: Words, d: StratData, hidden: boolean): DistRow[] {
  const rows = d.cands.map((c, i) => ({
    word: c.word,
    count: hidden ? '?' : String(c.count),
    share: hidden ? '?' : percentText(d.after[i]!, v.lang),
    p: hidden ? 0 : d.after[i]!,
    before: hidden ? 0 : d.before[i]!,
  }));
  return veiledOrder(rows, hidden);
}

export function formula(v: Words, s: StratState): string {
  if (s.strategy === 'temp') return v.tr('formulaTemp');
  if (s.strategy === 'top') return v.tr('formulaTop', { k: s.k });
  return v.tr(s.strategy === 'max' ? 'formulaMax' : 'formulaRandom');
}

function sampleText(v: Words, x: Sample, hidden: boolean): { line: string; note: string } {
  if (hidden) return { line: '?', note: '' };
  const line = sentence(x.words) + (x.done ? '' : ' …');
  const notes = [x.done ? v.tr(x.copy ? 'copyShort' : 'newShort') : v.tr('cutShort', { n: MAX_WORDS })];
  if (x.seeds.length > 1) notes.unshift(v.tr('times', { n: x.seeds.length }));
  return { line, note: notes.join(' · ') };
}

export function drawStrategy(v: View, r: Rect, s: StratState): void {
  const d = stratData(v.lang, s);
  const x = 8;
  const w = r.w - 16;
  const bottom = bottomBanner(v, r, stratMessage(v, s)) - 6;
  const wide = !v.compact && w >= 620;
  text(v, v.tr('stratTitle', { c: quote(v, d.context) }), x, 20, { size: 15, weight: 700, max: w });
  let y = 28;
  text(v, stratName(v, s), x, y + 13, { size: 13, weight: 600, color: v.th.series[0]!, max: w });
  y += 20;
  y += paragraph(v, formula(v, s), x, y, w, { size: 13 }) + 6;

  const lw = wide ? Math.round(w * 0.48) : w;
  const rx = wide ? x + lw + 16 : x;
  const rw = wide ? w - lw - 16 : w;
  const rows = stratRows(v, d, s.hidden);
  const max = wide ? 8 : 6;
  const rowH = wide ? 29 : 25;
  const head = [v.tr('hWord'), v.tr('hCount'), v.tr('hShare')] as const;
  const tableH = distHeight(v, rows.length, { max, rowH });
  distTable(v, x, y, lw, rows, { head, max, rowH });
  const afterTable = y + tableH + 2;
  paragraph(v, v.tr('stratBefore'), x, afterTable, lw, { size: 12, color: v.th.muted });
  const noteH = paragraphHeight(v, v.tr('stratBefore'), lw, 12);

  let sy = wide ? y : afterTable + noteH + 8;
  heading(v, v.tr('samples', { a: s.seed, b: s.seed + SAMPLES - 1 }), rx, sy + 12, { max: rw });
  sy += 18;
  // Verdeckt immer fünf Kästen: Sonst verriete ihre Zahl, wie viele Sätze verschieden sind
  const veil: Sample[] = Array.from({ length: SAMPLES }, () => ({ words: [], done: true, seeds: [], copy: false }));
  for (const sample of s.hidden ? veil : d.samples) {
    const t = sampleText(v, sample, s.hidden);
    const h = paragraphHeight(v, t.line, rw - 16, 13) + (t.note ? 17 : 0) + 8;
    if (sy + h > bottom) break;
    box(v, { x: rx, y: sy, w: rw, h }, v.th.series[sample.done ? 0 : 1]!, { alpha: v.th.dark ? 0.1 : 0.05, dash: !sample.done });
    const used = paragraph(v, t.line, rx + 8, sy + 3, rw - 16, { size: 13 });
    if (t.note) text(v, t.note, rx + 8, sy + used + 17, { size: 12, color: v.th.muted, max: rw - 16 });
    sy += h + 5;
  }
  const tiles = [{ key: 'wuerfel' as const, caption: v.tr('pDice') }, { key: 'tastatur' as const, caption: v.tr('pKeyboard') }, { key: 'rad' as const, caption: v.tr('pWheel') }];
  if (wide) {
    const free = bottom - (afterTable + noteH) - 8;
    drawTiles(v, { x, y: afterTable + noteH + 4, w: lw, h: free }, tiles.slice(0, 2));
    if (bottom - sy > 80) drawTiles(v, { x: rx, y: sy + 4, w: rw, h: bottom - sy - 8 }, [{ key: 'handy', caption: v.tr('pPhone') }]);
  } else drawTiles(v, { x, y: sy + 4, w, h: bottom - sy - 8 }, tiles.slice(0, 2));
}
