/**
 * Ansicht „Grenzen“: aus wahren Sätzen entstehen falsche, ein einseitiger Text
 * gibt einseitige Sätze, und ein vorsichtiger Vergleich mit großen Modellen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { bottomBanner, box, chips, chipsHeight, heading, paragraph, paragraphHeight, text, type Chip, type Message, type View, type Words } from './common';
import { BIAS_WORD, HABITAT, TEXTS, type Lang } from './corpora';
import { biasShare, falseShare, generate, isTrue, modelOf, percentText, sentence, sentenceProb, type Model } from './model';
import { drawTiles } from './tiles';

export const LIMIT_CASES = ['tiere', 'sport', 'gross'] as const;
export type LimitCase = (typeof LIMIT_CASES)[number];
export const readLimit = (v: unknown): LimitCase => LIMIT_CASES.find((c) => c === v) ?? 'tiere';

export const SHOWN = 6;
export const COUNTED = 100;

export interface LimitState {
  fall: LimitCase;
  order: number;
  seed: number;
  /** Mehr wahre Sätze im Text. */
  more: boolean;
  hidden: boolean;
}

export interface LimitSample {
  words: string[];
  /** Wahrheit nur in der Tierwelt, sonst `null`. */
  truth: boolean | null;
  p: number;
}

export function limitSamples(lang: Lang, m: Model, seed: number, n: number): LimitSample[] {
  return Array.from({ length: n }, (_, i) => {
    const run = generate(m, { strategy: 'zufall', temp: 1, k: 1 }, seed + i);
    return { words: run.words, truth: isTrue(lang, run.words), p: sentenceProb(m, run.words) };
  });
}

export function animalModel(lang: Lang, s: Pick<LimitState, 'order' | 'more'>): Model {
  return modelOf(lang, s.more ? 'tiereMehr' : 'tiere', s.order);
}

export interface AnimalData {
  samples: LimitSample[];
  /** Falsche unter den ersten `COUNTED` erzeugten Sätzen. */
  counted: number;
  /** Anteil falscher Sätze über alle möglichen. */
  share: number;
  /** Anteil beim kleineren Text (nur wenn `more`). */
  before: number;
}

export function animalData(lang: Lang, s: LimitState): AnimalData {
  const m = animalModel(lang, s);
  const many = limitSamples(lang, m, s.seed, COUNTED);
  return { samples: many.slice(0, SHOWN), counted: many.filter((x) => x.truth === false).length, share: falseShare(lang, m), before: falseShare(lang, modelOf(lang, 'tiere', s.order)) };
}

/** Lebensraum → Tiere, aus den Sätzen des Textes gelesen. */
export function habitatRows(lang: Lang, more: boolean): { place: string; animals: string[] }[] {
  const rows: { place: string; animals: string[] }[] = [];
  for (const line of TEXTS[lang][more ? 'tiereMehr' : 'tiere']) {
    const words = line.split(' ');
    const animal = lang === 'de' ? words[1]! : words[0]!;
    const place = HABITAT[lang][animal]!;
    let row = rows.find((x) => x.place === place);
    if (!row) rows.push((row = { place, animals: [] }));
    if (!row.animals.includes(animal)) row.animals.push(animal);
  }
  return rows;
}

/** Sätze mit dem Wort, gezählt im Text. */
export function biasCount(lang: Lang, id: 'einseitig' | 'gemischt'): { a: number; b: number } {
  const list = TEXTS[lang][id];
  return { a: list.filter((x) => x.split(' ').includes(BIAS_WORD[lang])).length, b: list.length };
}

export function limitMessage(v: Words, s: LimitState): Message {
  if (s.fall === 'gross') return { text: v.tr('limBigMsg'), tone: 'info' };
  if (s.fall === 'sport') {
    if (s.hidden) return { text: v.tr('reveal'), tone: 'info' };
    const c = biasCount(v.lang, 'einseitig');
    return { text: v.tr('limSport', { w: BIAS_WORD[v.lang], a: c.a, b: c.b }), tone: 'no' };
  }
  if (s.hidden) return { text: v.tr('limHidden'), tone: 'info' };
  const d = animalData(v.lang, s);
  if (d.share === 0) return { text: v.tr('limLong', { n: s.order }), tone: 'info' };
  return { text: v.tr('limSure'), tone: 'no' };
}

function drawAnimals(v: View, x: number, y: number, w: number, bottom: number, s: LimitState, wide: boolean): void {
  const d = animalData(v.lang, s);
  const lw = wide ? Math.round(w * 0.4) : w;
  const rx = wide ? x + lw + 16 : x;
  const rw = wide ? w - lw - 16 : w;

  heading(v, v.tr('limHabitat'), x, y + 12);
  let ty = y + 18;
  const placeW = Math.max(...habitatRows(v.lang, s.more).map((row) => row.place.length)) * 8 + 16;
  for (const row of habitatRows(v.lang, s.more)) {
    const list = row.animals.join(', ');
    const h = Math.max(20, paragraphHeight(v, list, lw - placeW, 12.5)) + 4;
    text(v, row.place, x + 4, ty + 15, { size: 13, weight: 700, max: placeW - 8 });
    paragraph(v, list, x + placeW, ty + 2, lw - placeW, { size: 12.5 });
    v.g.fillStyle = withAlpha(v.th.text, 0.15);
    v.g.fillRect(x, ty + h - 1, lw, 1);
    ty += h;
  }

  let sy = wide ? y : ty + 8;
  heading(v, v.tr('limSamples'), rx, sy + 12, { max: rw });
  sy += 18;
  const probW = 56;
  const verdictW = 62;
  for (const sample of d.samples) {
    const line = sentence(sample.words);
    const lh = paragraphHeight(v, line, rw - probW - verdictW - 10, 13);
    const h = Math.max(24, lh + 6);
    if (sy + h > bottom) break;
    const truth = s.hidden ? null : sample.truth;
    if (truth !== null) box(v, { x: rx, y: sy + 1, w: rw, h: h - 2 }, v.th.series[truth ? 2 : 1]!, { alpha: v.th.dark ? 0.12 : 0.07, dash: !truth, radius: 6 });
    paragraph(v, line, rx + 6, sy + 3, rw - probW - verdictW - 10, { size: 13 });
    text(v, percentText(sample.p, v.lang, 1), rx + rw - verdictW - 6, sy + h / 2, { size: 12, color: v.th.muted, align: 'right', base: 'middle' });
    const mark = truth === null ? '?' : truth ? `✓ ${v.tr('limTrue')}` : `✗ ${v.tr('limFalse')}`;
    text(v, mark, rx + rw - 5, sy + h / 2, { size: 12.5, weight: 700, align: 'right', base: 'middle', max: verdictW - 4 });
    sy += h + 3;
  }
  if (!s.hidden) {
    let line = v.tr('limCount', { n: COUNTED, k: d.counted });
    line += ` ${v.tr('limExact', { p: percentText(d.share, v.lang) })}`;
    if (s.more) line += ` ${v.tr('limMore', { a: percentText(d.share, v.lang), b: percentText(d.before, v.lang) })}`;
    const h = paragraphHeight(v, line, rw, 13, 600);
    if (sy + h <= bottom) sy += paragraph(v, line, rx, sy + 2, rw, { size: 13, weight: 600 }) + 4;
  }
  const tiles = [{ key: 'delfin' as const, caption: v.tr('pDolphin') }, { key: 'fisch' as const, caption: v.tr('pFish') }, { key: 'frosch' as const, caption: v.tr('pFrog') }];
  if (wide) {
    drawTiles(v, { x, y: ty + 6, w: lw, h: bottom - ty - 10 }, tiles);
    drawTiles(v, { x: rx, y: sy + 4, w: rw, h: bottom - sy - 8 }, [{ key: 'papagei', caption: v.tr('pParrot') }]);
  } else drawTiles(v, { x, y: sy + 4, w, h: bottom - sy - 8 }, tiles);
}

function drawSport(v: View, x: number, y: number, w: number, bottom: number, s: LimitState, wide: boolean): void {
  const word = BIAS_WORD[v.lang];
  const cols = wide ? 2 : 1;
  const cw = (w - (cols - 1) * 14) / cols;
  let cy = y;
  (['einseitig', 'gemischt'] as const).forEach((id, i) => {
    const bx = x + (wide ? i * (cw + 14) : 0);
    let ty = wide ? y : cy;
    const m = modelOf(v.lang, id, s.order);
    const share = biasShare(v.lang, m);
    heading(v, v.tr(id === 'einseitig' ? 'limOne' : 'limMix'), bx, ty + 12, { color: v.th.text });
    ty += 18;
    const label = s.hidden ? '?' : v.tr('limShare', { w: word, p: percentText(share, v.lang) });
    ty += paragraph(v, label, bx, ty, cw, { size: 13 }) + 3;
    box(v, { x: bx, y: ty, w: cw, h: 12 }, v.th.text, { alpha: 0.05, radius: 4 });
    if (!s.hidden) {
      v.g.fillStyle = withAlpha(v.th.series[id === 'einseitig' ? 1 : 2]!, 0.85);
      v.g.fillRect(bx + 1, ty + 1, (cw - 2) * share, 10);
    }
    ty += 18;
    for (const sample of limitSamples(v.lang, m, s.seed, wide ? 5 : 3)) {
      const line = s.hidden ? '?' : sentence(sample.words);
      const h = paragraphHeight(v, line, cw - 14, 13) + 6;
      if (ty + h > bottom) break;
      const has = !s.hidden && sample.words.includes(word);
      box(v, { x: bx, y: ty, w: cw, h }, v.th.series[has ? 1 : 0]!, { alpha: v.th.dark ? 0.12 : 0.06, width: has ? 1.5 : 1, radius: 6 });
      paragraph(v, line, bx + 7, ty + 3, cw - 14, { size: 13 });
      ty += h + 4;
    }
    cy = wide ? Math.max(cy, ty) : ty + 6;
  });
  drawTiles(v, { x, y: cy + 4, w, h: bottom - cy - 8 }, [{ key: 'zettel', caption: v.tr('pNotes') }, { key: 'kartei', caption: v.tr('pFiles') }, { key: 'karten', caption: v.tr('pCards') }]);
}

function drawBig(v: View, x: number, y: number, w: number, bottom: number, wide: boolean): void {
  const rows = [1, 2, 3, 4, 5, 6].map((i) => ({ head: v.tr(`big${i}h`), small: v.tr(`big${i}s`), big: v.tr(`big${i}b`) }));
  const size = 13;
  let ty = y;
  if (wide) {
    const hw = w * 0.2;
    const cw = (w - hw) / 2;
    text(v, v.tr('limSmall'), x + hw + 6, ty + 14, { size: 13, weight: 700 });
    text(v, v.tr('limBig'), x + hw + cw + 6, ty + 14, { size: 13, weight: 700 });
    ty += 22;
    for (const row of rows) {
      const h = Math.max(paragraphHeight(v, row.small, cw - 14, size), paragraphHeight(v, row.big, cw - 14, size)) + 10;
      text(v, row.head, x + 4, ty + 18, { size: 13, weight: 700, color: v.th.muted, max: hw - 6 });
      box(v, { x: x + hw, y: ty + 2, w: cw - 4, h: h - 4 }, v.th.series[0]!, { alpha: v.th.dark ? 0.12 : 0.06 });
      box(v, { x: x + hw + cw, y: ty + 2, w: cw - 4, h: h - 4 }, v.th.series[4]!, { alpha: v.th.dark ? 0.12 : 0.06 });
      paragraph(v, row.small, x + hw + 7, ty + 5, cw - 14, { size });
      paragraph(v, row.big, x + hw + cw + 7, ty + 5, cw - 14, { size });
      ty += h;
    }
  } else {
    for (const row of rows) {
      const a = `${v.tr('limSmall')}: ${row.small}`;
      const b = `${v.tr('limBig')}: ${row.big}`;
      const h = 18 + paragraphHeight(v, a, w - 14, 12.5) + paragraphHeight(v, b, w - 14, 12.5) + 6;
      box(v, { x, y: ty, w, h }, v.th.series[0]!, { alpha: v.th.dark ? 0.08 : 0.04 });
      text(v, row.head, x + 7, ty + 15, { size: 13, weight: 700 });
      let iy = ty + 18;
      iy += paragraph(v, a, x + 7, iy, w - 14, { size: 12.5 });
      paragraph(v, b, x + 7, iy, w - 14, { size: 12.5, color: v.th.muted });
      ty += h + 4;
    }
  }
  const example: Chip[] = [{ word: v.tr('token1'), kind: 'context' }, { word: v.tr('token2'), kind: 'next' }];
  const note = v.tr('tokenExample');
  const need = paragraphHeight(v, note, w, 12.5) + chipsHeight(v, w, example) + 10;
  if (ty + need <= bottom) {
    ty += 4;
    ty += paragraph(v, note, x, ty, w, { size: 12.5, color: v.th.muted }) + 4;
    ty += chips(v, x, ty, w, example) + 6;
  }
  drawTiles(v, { x, y: ty + 4, w, h: bottom - ty - 8 }, [{ key: 'server', caption: v.tr('pServer') }, { key: 'laptop', caption: v.tr('pLaptop') }, { key: 'buch', caption: v.tr('pBook') }]);
}

export function drawLimits(v: View, r: Rect, s: LimitState): void {
  const x = 8;
  const w = r.w - 16;
  const bottom = bottomBanner(v, r, limitMessage(v, s)) - 6;
  const wide = !v.compact && w >= 620;
  const title = s.fall === 'tiere' ? 'limTierTitle' : s.fall === 'sport' ? (s.hidden ? 'limSportAsk' : 'limSportTitle') : 'limBigTitle';
  text(v, v.tr(title), x, 20, { size: 15, weight: 700, max: w });
  if (s.fall === 'tiere') drawAnimals(v, x, 28, w, bottom, s, wide);
  else if (s.fall === 'sport') drawSport(v, x, 28, w, bottom, s, wide);
  else drawBig(v, x, 28, w, bottom, wide);
}
