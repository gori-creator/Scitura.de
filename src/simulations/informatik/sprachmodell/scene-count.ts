/**
 * Ansicht „Zählen“: Textkörper mit markierten Fundstellen eines Kontexts und
 * die Tabelle der Folgewörter. Ein Wort antippen wählt den Kontext.
 */
import { type Rect } from '../../../sim-core';
import { bottomBanner, box, distHeight, distTable, heading, measure, paragraph, quote, text, veiledOrder, wordLabel, type DistRow, type Message, type View, type Words } from './common';
import { TEXTS, type CorpusId } from './corpora';
import { END, START, contexts, countsAfter, findHits, modelOf, percentText, tokens, total, type Hit, type Model } from './model';
import { drawTiles, type ImageKey } from './tiles';

export interface CountState {
  corpus: CorpusId;
  order: number;
  /** Nummer des Kontexts (1 = häufigster), 0 = automatisch. */
  w: number;
  /** Gezählte Fundstellen. */
  step: number;
  hidden: boolean;
}

/** Automatischer Kontext: der erste mit mindestens drei Folgewörtern, ohne Satzanfang. */
export function autoContext(m: Model): number {
  const list = contexts(m);
  const i = list.findIndex((c) => c.kinds >= 3 && !c.context.includes(START));
  return i >= 0 ? i + 1 : 1;
}

export interface CountData {
  m: Model;
  context: string[];
  hits: Hit[];
  seen: number;
  /** Stelle in der Kontextliste (ab 1). */
  index: number;
}

export function countData(lang: View['lang'], s: CountState): CountData {
  const m = modelOf(lang, s.corpus, s.order);
  const list = contexts(m);
  const index = s.w > 0 ? Math.min(s.w, list.length) : autoContext(m);
  const context = list[index - 1]!.context;
  const hits = findHits(m, context);
  return { m, context, hits, seen: Math.min(hits.length, Math.max(0, s.step)), index };
}

/** Nummer des Kontexts, der vor der Stelle `at` im Satz steht (für das Antippen). */
export function contextIndexAt(m: Model, sentence: number, at: number): number {
  const lead = Math.max(m.order, 1);
  const seq = [...Array<string>(lead).fill(START), ...m.sentences[sentence]!];
  // `at` ist die Nummer des angetippten Worts (ab 1); der Kontext endet mit ihm
  const end = lead + at;
  const key = seq.slice(end - m.order, end).join(' ');
  return contexts(m).findIndex((c) => c.context.join(' ') === key) + 1;
}

export function countRows(v: Words, d: CountData, hidden: boolean): DistRow[] {
  const cands = d.m.tables[d.m.order]!.get(d.context.join(' '))!;
  const counts = countsAfter(d.m, d.context, d.hits, d.seen);
  const t = counts.reduce((a, b) => a + b, 0);
  const rows = cands.map((c, i) => ({
    word: c.word,
    count: hidden ? '?' : String(counts[i]),
    share: hidden ? '?' : t ? percentText(counts[i]! / t, v.lang) : '–',
    p: hidden || !t ? 0 : counts[i]! / t,
    mark: !hidden && d.seen > 0 && d.seen < d.hits.length && (d.m.sentences[d.hits[d.seen - 1]!.sentence]![d.hits[d.seen - 1]!.at] ?? END) === c.word,
  }));
  return veiledOrder(rows, hidden);
}

export function countMessage(v: Words, s: CountState): Message {
  const d = countData(v.lang, s);
  const c = quote(v, d.context);
  if (s.hidden) return { text: v.tr('reveal'), tone: 'info' };
  if (d.seen === 0) return { text: v.tr('countStart'), tone: 'info' };
  if (d.seen < d.hits.length) {
    const h = d.hits[d.seen - 1]!;
    return { text: v.tr('countRun', { i: d.seen, k: d.hits.length, w: quote(v, [d.m.sentences[h.sentence]![h.at] ?? END]) }), tone: 'info' };
  }
  const cands = d.m.tables[d.m.order]!.get(d.context.join(' '))!;
  const best = cands.filter((x) => x.count === cands[0]!.count);
  if (best.length > 1) return { text: v.tr('countTie', { c, n: best.length }), tone: 'info' };
  return { text: v.tr('countDone', { c, w: best[0]!.word === END ? v.tr('end') : quote(v, [best[0]!.word]), p: percentText(best[0]!.count / total(cands), v.lang) }), tone: 'ok' };
}

/** Ein Satz mit Markierungen; liefert die Höhe. */
function sentenceLine(v: View, d: CountData, i: number, x: number, y: number, w: number, size: number, shown: number, labelled: Set<number>): number {
  const words = d.m.sentences[i]!;
  const items = ['▸', ...words, '■'];
  const lineH = size + 7;
  let cx = x;
  let cy = y;
  const marked = new Map<number, 'context' | 'next'>();
  d.hits.forEach((h, k) => {
    if (h.sentence !== i || k >= shown) return;
    // items[0] ist der Anfang, items[at + 1] das Folgewort
    for (let o = 1; o <= d.context.length; o++) if (h.at + 1 - o >= 0) marked.set(h.at + 1 - o, 'context');
    marked.set(h.at + 1, 'next');
  });
  items.forEach((word, k) => {
    const ww = measure(v, word, size, marked.has(k) ? 700 : 400);
    if (cx > x && cx + ww > x + w) {
      cx = x + 10;
      cy += lineH;
    }
    const kind = marked.get(k);
    if (kind) box(v, { x: cx - 2, y: cy + 1, w: ww + 4, h: size + 5 }, v.th.series[kind === 'context' ? 0 : 2]!, { alpha: v.th.dark ? 0.34 : 0.18, radius: 4, width: kind === 'next' ? 2 : 1, dash: kind === 'context' });
    const tap = k >= 1 && k <= words.length;
    text(v, word, cx, cy + size + 2, { size, weight: kind ? 700 : 400, color: k === 0 || k === items.length - 1 ? v.th.muted : v.th.text });
    if (tap) {
      // Per Tastatur reicht je Kontext eine Stelle
      const index = contextIndexAt(d.m, i, k);
      const label = labelled.has(index) ? undefined : quote(v, contexts(d.m)[index - 1]!.context);
      labelled.add(index);
      v.hit(`w${i}-${k}`, { x: cx - 2, y: cy, w: ww + 4, h: lineH }, label);
    }
    cx += ww + 6;
  });
  return cy - y + lineH;
}

const PHOTOS: Record<CorpusId, { key: ImageKey; caption: string }[]> = {
  wetter: [{ key: 'wetterkarte', caption: 'pWeather' }, { key: 'thermometer', caption: 'pThermo' }, { key: 'wolke', caption: 'pRain' }],
  rezept: [{ key: 'kochbuch', caption: 'pCookbook' }, { key: 'topf', caption: 'pPot' }, { key: 'messbecher', caption: 'pCup' }],
  maerchen: [{ key: 'maerchenbuch', caption: 'pTale' }, { key: 'kartei', caption: 'pFiles' }, { key: 'zettel', caption: 'pNotes' }],
  nachbarn: [{ key: 'karten', caption: 'pCards' }, { key: 'zettel', caption: 'pNotes' }, { key: 'kartei', caption: 'pFiles' }],
};

export function drawCount(v: View, r: Rect, s: CountState): void {
  const d = countData(v.lang, s);
  const msg = countMessage(v, s);
  const x = 8;
  const w = r.w - 16;
  const bottom = bottomBanner(v, r, msg) - 6;
  const wide = !v.compact && w >= 620;
  const size = 13;
  const nSentences = TEXTS[v.lang][s.corpus].length;
  const rows = countRows(v, d, s.hidden);

  text(v, v.tr('countTitle', { c: quote(v, d.context) }), x, 20, { size: 15, weight: 700, max: w });
  const lw = wide ? Math.round(w * 0.55) : w;
  const rx = wide ? x + lw + 16 : x;
  const rw = wide ? w - lw - 16 : w;

  const drawTable = (y: number): number => {
    heading(v, v.tr('countTotal', { k: d.hits.length, m: nSentences }), rx, y + 12, { max: rw });
    let ty = y + 18;
    ty += distTable(v, rx, ty, rw, rows, { head: [v.tr('hWord'), v.tr('hCount'), v.tr('hShare')], max: wide ? 8 : 6, rowH: wide ? 29 : 25 }) + 4;
    ty += paragraph(v, v.tr('countFormula'), rx, ty, rw, { size: 12.5, color: v.th.muted });
    const top = rows.reduce((a, b) => (b.p > a.p ? b : a), rows[0]!);
    if (!s.hidden && d.seen > 0 && top.p > 0) {
      const counts = countsAfter(d.m, d.context, d.hits, d.seen);
      const t = counts.reduce((a, b) => a + b, 0);
      ty += paragraph(v, v.tr('countExample', { w: wordLabel(v, top.word), c: top.count, t, p: top.share }), rx, ty, rw, { size: 13, weight: 600 });
    }
    return ty;
  };

  // Text: auf schmaler Bühne nur die Sätze mit Fundstelle
  const hitSet = new Set(d.hits.map((h) => h.sentence));
  const listed = wide ? d.m.sentences.map((_, i) => i) : [...hitSet];
  const tableH = 18 + distHeight(v, rows.length, { max: wide ? 8 : 6, rowH: wide ? 29 : 25 }) + 50;
  const textTop = 28;
  const textBottom = wide ? bottom : bottom - tableH - 6;

  heading(v, v.tr('legend'), x, textTop + 12, { max: lw });
  let y = textTop + 18;
  let drawn = 0;
  const labelled = new Set<number>();
  for (const i of listed) {
    if (y + size + 7 > textBottom - (wide ? 0 : 16)) break;
    y += sentenceLine(v, d, i, x + 2, y, lw - 4, size, d.seen, labelled);
    drawn++;
  }
  const cut = listed.length - drawn;
  const rest = nSentences - hitSet.size;
  if (!wide && (cut > 0 || rest > 0) && y + 16 <= textBottom + 2) {
    text(v, cut > 0 ? v.tr('onlyHitsCut', { a: cut }) : v.tr('onlyHits', { k: rest }), x, y + 13, { size: 12, color: v.th.muted, max: w });
    y += 18;
  }

  const photos = PHOTOS[s.corpus].map((p) => ({ key: p.key, caption: v.tr(p.caption) }));
  if (wide) {
    const ty = drawTable(textTop);
    drawTiles(v, { x: rx, y: ty + 6, w: rw, h: bottom - ty - 10 }, photos);
    if (bottom - y > 90) paragraph(v, v.tr('tapWord'), x, y + 6, lw, { size: 12.5, color: v.th.muted });
  } else {
    const ty = drawTable(y + 4);
    drawTiles(v, { x, y: ty + 6, w, h: bottom - ty - 10 }, photos);
  }
}

/** Alle Sätze eines Textes als Wortlisten (für Tests). */
export const corpusWords = (lang: View['lang'], id: CorpusId): string[][] => TEXTS[lang][id].map(tokens);
