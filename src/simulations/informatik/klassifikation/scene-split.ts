/**
 * Ansicht „Training und Test“: Karteikarten mit zwei Messwerten teilen,
 * trainieren und mit ungesehenen Daten prüfen, Schritt für Schritt.
 */
import type { Rect } from '../../../sim-core';
import { bottomBanner, card, heading, measure, paragraph, paragraphHeight, table, text, type Message, type View, type Words } from './common';
import { boundary, classify, DATASETS, distance, itemsOf, knows, percentText, score, split, train, type Dataset, type Item, type Learner, type Model, type SetId, type Split } from './model';
import { axes, diamond, frameOf, legend, line, mark, shapeOf, type LegendItem, type Scale } from './plot';
import { drawTile, type ImageKey } from './tiles';

export const SPLIT_STEPS = 4;

export interface SplitState {
  set: SetId;
  percent: number;
  seed: number;
  learner: Learner;
  step: number;
  /** Nummer des ausgewählten Beispiels, 0 = keins. */
  sel: number;
  hidden: boolean;
}

export interface SplitRun {
  data: Dataset;
  items: Item[];
  parts: Split;
  model: Model;
  other: Model;
}

export function runSplit(s: SplitState): SplitRun {
  const data = DATASETS[s.set];
  const items = itemsOf(s.set);
  const parts = split(items, s.percent, s.seed);
  return { data, items, parts, model: train(parts.train, s.learner, data.features), other: train(parts.train, s.learner === 'mittel' ? 'merken' : 'mittel', data.features) };
}

export function splitMessage(v: Words, s: SplitState): Message {
  const r = runSplit(s);
  const d = r.data;
  const n = r.items.length;
  if (s.step === 1) return { text: `${v.tr('splitAll')} ${v.tr('invented')}`, tone: 'info' };
  if (s.step === 2) return { text: v.tr('splitDivide', { k: r.parts.train.length, m: r.parts.test.length }), tone: 'info' };
  if (s.step === 3) {
    if (s.learner === 'mittel') return { text: v.tr('splitTrainMeans'), tone: 'info' };
    return { text: v.tr('splitTrainMemo', { c: d.names[r.model.majority][v.lang] }), tone: 'info' };
  }
  if (s.hidden) return { text: v.tr('splitHidden'), tone: 'info' };
  const tr = score(r.model, r.parts.test);
  const tn = score(r.model, r.parts.train);
  const test = percentText((100 * tr.right) / tr.total, v.lang);
  if (s.learner === 'merken') return { text: `${v.tr('splitMemo', { p: test })} ${v.tr('splitGap')}`, tone: 'no' };
  const extra = r.parts.train.length <= n / 4 ? v.tr('splitFew') : v.tr('splitGap');
  return { text: `${v.tr('splitTested', { tr: `${tr.right}/${tr.total}`, tn: `${tn.right}/${tn.total}` })} ${extra}`, tone: tr.right / tr.total >= 0.75 ? 'ok' : 'no' };
}

/** Kurztext „170 g und 74 mm“. */
export const valuesText = (d: Dataset, i: { x: number; y: number }, lang: 'de' | 'en'): [string, string] => [
  `${d.features.ax.name[lang]} ${i.x} ${d.features.ax.unit[lang]}`,
  `${d.features.ay.name[lang]} ${i.y} ${d.features.ay.unit[lang]}`,
];

const PHOTO: Record<SetId, [ImageKey, ImageKey]> = { obst: ['apfel', 'birne'], teile: ['schraube', 'mutter'], tiere: ['katze', 'hund'] };
const EXTRA: Record<SetId, [ImageKey, ImageKey]> = { obst: ['waage', 'karteikasten'], teile: ['sortierband', 'karteikasten'], tiere: ['waage', 'karteikasten'] };

/** Das Beispiel, dessen Karte „Was das Modell sieht“ gezeigt wird. */
export function selectedItem(r: SplitRun, s: SplitState): Item {
  return r.items.find((i) => i.id === s.sel) ?? r.parts.test[0]!;
}

function drawPlot(v: View, area: Rect, s: SplitState, r: SplitRun): Scale {
  const d = r.data;
  const sc = axes(v, area, frameOf(d.features, v.lang));
  if (s.step >= 3) {
    const ends = boundary(r.model);
    if (ends) line(v, sc, ends, v.th.text, true);
  }
  const trained = new Set(r.parts.train.map((i) => i.id));
  const test = s.step >= 4 && !s.hidden;
  const sel = selectedItem(r, s);
  for (const it of r.items) {
    const col = v.th.series[it.cls === 0 ? 0 : 3]!;
    const isTrain = trained.has(it.id);
    const hollow = s.step >= 2 && !isTrain;
    const wrong = test && !isTrain && classify(r.model, it) !== it.cls;
    const x = sc.px(it.x);
    const y = sc.py(it.y);
    mark(v, x, y, { shape: shapeOf(it.cls), color: col, size: v.compact ? 4.5 : 5.5, hollow, wrong, selected: it.id === sel.id });
    v.hit(`item${it.id}`, { x: x - 9, y: y - 9, w: 18, h: 18 });
  }
  if (s.step >= 3 && s.learner === 'mittel')
    r.model.means.forEach((m, cls) => {
      if (m) diamond(v, sc.px(m.x), sc.py(m.y), v.th.series[cls === 0 ? 0 : 3]!, shapeOf(cls));
    });
  return sc;
}

function legendItems(v: View, s: SplitState, d: Dataset): LegendItem[] {
  const col = (cls: number) => v.th.series[cls === 0 ? 0 : 3]!;
  const items: LegendItem[] = [0, 1].map((cls) => ({ label: d.plural[cls as 0 | 1][v.lang], draw: (w, x, y) => mark(w, x, y, { shape: shapeOf(cls), color: col(cls) }) }));
  if (s.step >= 2) items.push({ label: v.tr('legendTest'), draw: (w, x, y) => mark(w, x, y, { shape: 'circle', color: w.th.muted, hollow: true }) });
  if (s.step >= 3 && s.learner === 'mittel') items.push({ label: v.tr('legendCentroid'), draw: (w, x, y) => diamond(w, x, y, w.th.muted, 'circle', 6) });
  if (s.step >= 4 && !s.hidden) items.push({ label: v.tr('legendWrong'), draw: (w, x, y) => mark(w, x, y, { shape: 'circle', color: w.th.muted, hollow: true, wrong: true }) });
  return items;
}

/** Zahlen der Karten je Klasse: Training und Test. */
export function countRows(v: Words, r: SplitRun, step: number): string[][] {
  const d = r.data;
  const n = (list: Item[], cls: number) => list.filter((i) => i.cls === cls).length;
  const split = step >= 2;
  const rows: string[][] = [[v.tr('cardsHead'), v.tr('train'), v.tr('test'), v.tr('total')]];
  for (const cls of [0, 1] as const) rows.push([d.plural[cls][v.lang], split ? String(n(r.parts.train, cls)) : '–', split ? String(n(r.parts.test, cls)) : '–', String(n(r.items, cls))]);
  return rows;
}

/** Richtig eingeordnet: beide Verfahren auf Training und Test. */
export function resultRows(v: Words, r: SplitRun, s: SplitState): string[][] {
  const names: Record<Learner, string> = { mittel: v.tr('meansName'), merken: v.tr('memoName') };
  const cell = (m: Model, list: Item[]) => {
    if (s.step < 4) return '–';
    if (s.hidden) return '?';
    const x = score(m, list);
    return `${x.right}/${x.total}`;
  };
  const pct = (m: Model, list: Item[]) => {
    if (s.step < 4) return '–';
    if (s.hidden) return '?';
    const x = score(m, list);
    return percentText((100 * x.right) / x.total, v.lang);
  };
  const models: Model[] = s.learner === 'mittel' ? [r.model, r.other] : [r.other, r.model];
  const rows: string[][] = [[v.tr('method'), `${v.tr('train')}`, `${v.tr('test')}`, `${v.tr('test')} in %`]];
  for (const m of models) rows.push([names[m.learner], cell(m, r.parts.train), cell(m, r.parts.test), pct(m, r.parts.test)]);
  return rows;
}

/** Karte „Was das Modell sieht“; gibt die belegte Höhe zurück. */
function drawSeen(v: View, r: Rect, s: SplitState, run: SplitRun, draw: boolean): number {
  const it = selectedItem(run, s);
  const d = run.data;
  const [a, b] = valuesText(d, it, v.lang);
  const lines: string[] = [v.tr('seenNr', { n: it.id, x: a, y: b })];
  if (s.step >= 3 && !s.hidden) {
    if (s.learner === 'mittel') {
      const [ma, mb] = run.model.means;
      if (ma && mb) lines.push(v.tr('seenDist', { a: d.names[0][v.lang], da: v.fmt.fixed(distance(it, ma, d.features), 2), b: d.names[1][v.lang], db: v.fmt.fixed(distance(it, mb, d.features), 2) }));
    } else lines.push(knows(run.model, it) ? v.tr('seenKnown') : v.tr('seenUnknown', { c: d.names[run.model.majority][v.lang] }));
  }
  if (s.step >= 4) lines.push(v.tr('seenSays', { c: s.hidden ? '?' : d.names[classify(run.model, it)][v.lang], r: d.names[it.cls][v.lang] }));
  else lines.push(v.tr('seenNoPic'));
  const photo = Math.min(v.compact ? 92 : 100, r.w * 0.3);
  const tw = r.w - photo - 18;
  let y = r.y;
  if (draw) heading(v, v.tr('seen'), r.x, y + 12, { max: tw });
  y += 18;
  const start = y;
  for (const l of lines) {
    if (draw) y += paragraph(v, l, r.x, y, tw, { size: 12.5 });
    else y += paragraphHeight(v, l, tw, 12.5);
  }
  if (draw) drawTile(v, { x: r.x + r.w - photo, y: r.y, w: photo, h: Math.max(70, Math.min(photo, y - start + 14)) }, PHOTO[s.set][it.cls]);
  return y - r.y;
}

export function drawSplit(v: View, r: Rect, s: SplitState): void {
  const run = runSplit(s);
  const title = v.tr('splitTitle', { s: run.data.label[v.lang], n: run.items.length });
  const step = v.tr('stepOf', { i: s.step, n: SPLIT_STEPS });
  text(v, title, 8, 19, { size: v.compact ? 14 : 16, weight: 700, max: r.w - 30 - measure(v, step, 12.5) });
  text(v, step, r.w - 8, 19, { size: 12.5, color: v.th.muted, align: 'right' });
  const m = splitMessage(v, s);
  const bottom = bottomBanner(v, r, m) - 6;
  const items = legendItems(v, s, run.data);
  if (!v.compact) {
    const plotW = Math.round(r.w * 0.56);
    const lh = legend(v, 8, 28, plotW, items);
    drawPlot(v, { x: 6, y: 30 + lh, w: plotW, h: bottom - 30 - lh }, s, run);
    const x = 8 + plotW + 10;
    const w = r.w - x - 8;
    let y = 28;
    const rows = countRows(v, run, s.step);
    y += table(v, { x, y, w, h: 0 }, rows, { widths: [1.5, 1, 1, 1.1] }) + 10;
    heading(v, v.tr('resultHead'), x, y + 12, { max: w });
    y += 18;
    y += table(v, { x, y, w, h: 0 }, resultRows(v, run, s), { widths: [1.7, 1, 1, 1.1], mark: s.step >= 4 ? (s.learner === 'mittel' ? 1 : 2) : undefined }) + 10;
    const room = bottom - y;
    const need = drawSeen(v, { x: x + 8, y: y + 8, w: w - 16, h: room }, s, run, false) + 14;
    card(v, { x, y, w, h: Math.min(room, Math.max(need, 90)) });
    drawSeen(v, { x: x + 8, y: y + 8, w: w - 16, h: room }, s, run, true);
    y += Math.min(room, Math.max(need, 90)) + 6;
    if (bottom - y > 70) {
      const tw = (w - 8) / 2;
      drawTile(v, { x, y, w: tw, h: Math.min(150, bottom - y) }, EXTRA[s.set][0]);
      drawTile(v, { x: x + tw + 8, y, w: tw, h: Math.min(150, bottom - y) }, EXTRA[s.set][1]);
    }
    return;
  }
  const lh = legend(v, 8, 28, r.w - 16, items);
  const rows = resultRows(v, run, s);
  const tableH = rows.length * 21 + 6;
  const seenH = drawSeen(v, { x: 14, y: 0, w: r.w - 28, h: 0 }, s, run, false) + 12;
  const plotY = 30 + lh;
  const plotH = Math.max(180, bottom - plotY - tableH - seenH - 8);
  drawPlot(v, { x: 2, y: plotY, w: r.w - 4, h: plotH }, s, run);
  let y = plotY + plotH + 4;
  table(v, { x: 10, y, w: r.w - 20, h: 0 }, rows, { widths: [1.7, 0.9, 0.9, 1.1], size: 12.5, mark: s.step >= 4 ? (s.learner === 'mittel' ? 1 : 2) : undefined });
  y += tableH;
  if (bottom - y >= seenH - 6) {
    card(v, { x: 8, y, w: r.w - 16, h: Math.min(seenH, bottom - y) });
    drawSeen(v, { x: 16, y: y + 6, w: r.w - 32, h: bottom - y }, s, run, true);
  }
}
