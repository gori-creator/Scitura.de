/**
 * Ansicht „Text erzeugen“: Satz aus Wortkarten, Verteilung des letzten Zuges
 * und Glücksrad mit der gezogenen Zufallszahl.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { bottomBanner, chips, distTable, heading, quote, segmentColor, text, veiledOrder, type Chip, type DistRow, type Message, type View, type Words } from './common';
import { type CorpusId } from './corpora';
import { END, START, generate, isCopy, modelOf, percentText, total, MAX_WORDS, type Model, type Run, type Step } from './model';
import { drawTiles } from './tiles';

export interface GenState {
  corpus: CorpusId;
  order: number;
  seed: number;
  /** Zahl der gezogenen Wörter (mehr als vorhanden = fertig). */
  step: number;
  hidden: boolean;
  /** „Weiter“ wurde verdeckt gedrückt. */
  blocked?: boolean;
}

export interface GenData {
  m: Model;
  run: Run;
  /** Gezeigte Zahl der Züge. */
  k: number;
  /** Der gezeigte Zug: bei k = 0 der erste (noch nicht gezogen). */
  shown: Step;
  /** Wörter des Satzes nach k Zügen. */
  words: string[];
  finished: boolean;
}

export function genData(lang: View['lang'], s: GenState): GenData {
  const m = modelOf(lang, s.corpus, s.order);
  const run = generate(m, { strategy: 'zufall', temp: 1, k: 1 }, s.seed);
  // Verdeckt steht nur der Anfang da: Jede Wortkarte wäre ein Teil der Lösung
  const k = s.hidden ? 0 : Math.min(run.steps.length, Math.max(0, s.step));
  const shown = run.steps[Math.max(0, k - 1)]!;
  const words = run.steps.slice(0, k).map((x) => x.word).filter((word) => word !== END);
  return { m, run, k, shown, words: words.slice(0, MAX_WORDS), finished: k === run.steps.length };
}

export const genSteps = (lang: View['lang'], s: Pick<GenState, 'corpus' | 'order' | 'seed'>): number => generate(modelOf(lang, s.corpus, s.order), { strategy: 'zufall', temp: 1, k: 1 }, s.seed).steps.length;

export function genMessage(v: Words, s: GenState): Message {
  const d = genData(v.lang, s);
  if (s.hidden) return { text: v.tr(s.blocked ? 'locked' : 'reveal'), tone: 'info' };
  if (d.k === 0) return { text: v.tr('genStart'), tone: 'info' };
  if (d.finished) {
    if (!d.run.done) return { text: v.tr('genCut', { n: MAX_WORDS }), tone: 'no' };
    return isCopy(d.m, d.run.words) ? { text: v.tr('genDoneCopy'), tone: 'info' } : { text: v.tr('genDoneNew'), tone: 'ok' };
  }
  return d.shown.word === END ? { text: v.tr('genStepEnd'), tone: 'ok' } : { text: v.tr('genStep', { w: quote(v, [d.shown.word]) }), tone: 'info' };
}

export function genRows(v: Words, d: GenData, hidden: boolean): DistRow[] {
  const t = total(d.shown.cands);
  const rows = d.shown.cands.map((c, i) => ({
    word: c.word,
    count: hidden ? '?' : String(c.count),
    share: hidden ? '?' : percentText(c.count / t, v.lang),
    p: hidden ? 0 : c.count / t,
    mark: !hidden && d.k > 0 && i === d.shown.pick,
  }));
  return veiledOrder(rows, hidden);
}

/** Glücksrad: Feldgrößen wie die Wahrscheinlichkeiten, Zeiger bei r (Start oben). */
export function wheel(v: View, cx: number, cy: number, rad: number, ps: readonly number[], r: number | null, veiled = false): void {
  const g = v.g;
  let a = -Math.PI / 2;
  g.save();
  if (veiled) {
    // Verdeckt: ohne Felder, sonst sähe ein volles Rad wie „100 %“ für das erste Wort aus
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.fillStyle = withAlpha(v.th.muted, 0.14);
    g.fill();
  }
  ps.forEach((p, i) => {
    const next = a + p * 2 * Math.PI;
    g.beginPath();
    g.moveTo(cx, cy);
    g.arc(cx, cy, rad, a, next);
    g.closePath();
    g.fillStyle = withAlpha(segmentColor(v, i), 0.85);
    g.fill();
    g.strokeStyle = v.th.bg;
    g.lineWidth = 2;
    g.stroke();
    a = next;
  });
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  g.arc(cx, cy, rad * 0.14, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.stroke();
  if (r !== null) {
    const ang = -Math.PI / 2 + r * 2 * Math.PI;
    const tip = rad + 3;
    const out = rad + 16;
    const px = (d: number, turn = 0) => cx + d * Math.cos(ang + turn);
    const py = (d: number, turn = 0) => cy + d * Math.sin(ang + turn);
    g.beginPath();
    g.moveTo(px(tip - 10), py(tip - 10));
    g.lineTo(px(out, 0.09), py(out, 0.09));
    g.lineTo(px(out, -0.09), py(out, -0.09));
    g.closePath();
    g.fillStyle = v.th.text;
    g.fill();
    g.strokeStyle = v.th.bg;
    g.lineWidth = 1.5;
    g.stroke();
  }
  g.restore();
  if (veiled) text(v, '?', cx, cy - rad * 0.4, { size: 26, weight: 700, color: v.th.muted, align: 'center' });
}

export function drawGenerate(v: View, r: Rect, s: GenState): void {
  const d = genData(v.lang, s);
  const msg = genMessage(v, s);
  const x = 8;
  const w = r.w - 16;
  const bottom = bottomBanner(v, r, msg) - 6;
  const wide = !v.compact && w >= 620;

  text(v, v.tr('genTitle'), x, 20, { size: 15, weight: 700, max: w - 90 });
  text(v, v.tr('genSeed', { s: s.seed }), r.w - 8, 20, { size: 12.5, color: v.th.muted, align: 'right' });
  let y = 30;
  heading(v, v.tr('genSentence'), x, y + 12);
  y += 18;
  const items: Chip[] = [{ word: START }, ...d.words.map((word, i): Chip => ({ word, kind: i >= d.words.length - s.order ? 'context' : 'plain' }))];
  if (d.finished && d.run.done) items.push({ word: END });
  else items.push({ word: '?', kind: 'ghost' });
  y += chips(v, x, y, w, items, { maxRows: wide ? 3 : 4 }) + 10;

  const context = d.shown.context;
  const rows = genRows(v, d, s.hidden).map((row, i) => ({ ...row, swatch: segmentColor(v, i) }));
  const lw = wide ? Math.round(w * 0.55) : w;
  const rx = wide ? x + lw + 16 : x;
  const rw = wide ? w - lw - 16 : w;
  const ps = s.hidden ? [] : d.shown.cands.map((c) => c.count / total(d.shown.cands));
  const needR = d.k > 0 && !s.hidden;
  const rText = needR ? v.tr('genRandom', { r: v.lang === 'de' ? d.shown.r.toFixed(2).replace('.', ',') : d.shown.r.toFixed(2) }) : v.tr('genRandomNone');

  const drawWheelBlock = (top: number, bw: number, bx: number, maxH: number): number => {
    const rad = Math.max(40, Math.min(wide ? 96 : 72, (maxH - 24 - 36) / 2, bw / 2 - 24));
    wheel(v, bx + bw / 2, top + rad + 18, rad, ps, needR ? d.shown.r : null, s.hidden);
    text(v, rText, bx + bw / 2, top + 2 * rad + 52, { size: 13, weight: 600, align: 'center', max: bw });
    return 2 * rad + 58;
  };

  if (wide) {
    heading(v, v.tr('genNext', { c: quote(v, context) }), x, y + 12, { max: lw });
    const th = distTable(v, x, y + 18, lw, rows, { head: [v.tr('hWord'), v.tr('hCount'), v.tr('hShare')], max: 7, rowH: 28 });
    drawTiles(v, { x, y: y + th + 26, w: lw, h: bottom - y - th - 30 }, [{ key: 'zettel', caption: v.tr('pNotes') }, { key: 'kartei', caption: v.tr('pFiles') }, { key: 'karten', caption: v.tr('pCards') }]);
    const used = drawWheelBlock(y, rw, rx, bottom - y);
    drawTiles(v, { x: rx, y: y + used + 4, w: rw, h: bottom - y - used - 6 }, [{ key: 'rad', caption: v.tr('pWheel') }, { key: 'wuerfel', caption: v.tr('pDice') }]);
  } else {
    const max = 7;
    const rowH = 25;
    const tableH = 18 + 21 + Math.min(rows.length, max) * rowH;
    const used = drawWheelBlock(y, w, x, Math.max(110, bottom - y - tableH - 6));
    y += used;
    heading(v, v.tr('genNext', { c: quote(v, context) }), x, y + 12, { max: w });
    y += 18;
    y += distTable(v, x, y, w, rows, { head: [v.tr('hWord'), v.tr('hCount'), v.tr('hShare')], max, rowH });
    drawTiles(v, { x, y: y + 6, w, h: bottom - y - 8 }, [{ key: 'rad', caption: v.tr('pWheel') }, { key: 'wuerfel', caption: v.tr('pDice') }]);
  }
}
