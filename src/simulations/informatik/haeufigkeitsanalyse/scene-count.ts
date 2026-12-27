/**
 * Ansicht „Häufigkeiten zählen“: Text mit Strichliste, Säulen gegen die
 * Sprachverteilung; Buchstabenpaare und häufige Wörter.
 */
import type { Rect } from '../../../sim-core';
import { ALPHABET, letterIndex } from '../../../sim-core/info';
import { heading, paragraph, text, type View } from './common';
import { COMMON_PAIRS, COMMON_WORDS, distance, letterList, letterTotal, pairList, ranking, reference, shares, wordList, type Count, type Lang } from './model';
import { banner, barChart, legend, rankList, textBlock, textColor, type Tone } from './parts';
import { drawTile } from './tiles';

export type Unit = 'b' | 'p' | 'w';

export interface CountState {
  text: string;
  /** Sprache des Textes (Vergleichswerte). */
  lang: Lang;
  /** Vergleich mit dieser Sprache. */
  cmp: Lang;
  unit: Unit;
  sort: boolean;
  /** So viele Buchstaben sind schon gezählt. */
  pos: number;
  hidden: boolean;
  /** Verdeckt: Weiterzählen wurde versucht und ist gesperrt. */
  blocked?: boolean;
}

type Tr = Pick<View, 'tr' | 'fmt'>;

/** Textanfang bis zum `pos`-ten Buchstaben. */
export function countedPart(t: string, pos: number): string {
  let n = 0;
  let i = 0;
  for (; i < t.length && n < pos; i++) if (letterIndex(t[i]!) >= 0) n++;
  return t.slice(0, i);
}

export function countMessage(v: Tr, s: CountState): { text: string; tone: Tone } {
  const total = letterTotal(s.text);
  if (!total) return { text: v.tr('nEmpty'), tone: 'info' };
  if (s.hidden) return { text: v.tr(s.blocked ? 'locked' : 'nHidden'), tone: 'info' };
  if (s.pos === 0) return { text: v.tr('nStart'), tone: 'info' };
  if (s.pos < total) return { text: v.tr('nRun', { n: s.pos, m: total }), tone: 'info' };
  const top = letterList(s.text)[0]!;
  const b = ranking(s.cmp)[0]!;
  const vars = { a: top.item, p: v.fmt.num(top.share, 1), b, q: v.fmt.num(reference(s.cmp)[letterIndex(b)]!, 1) };
  return { text: v.tr(top.item === b ? 'nTopSame' : 'nTop', vars), tone: top.item === b ? 'ok' : 'no' };
}

/** Reihenfolge der Säulen: Alphabet oder nach Häufigkeit im Text. */
export function barOrder(t: string, sort: boolean): number[] {
  const all = Array.from({ length: 26 }, (_, i) => i);
  if (!sort) return all;
  const sh = shares(t);
  return all.sort((a, b) => sh[b]! - sh[a]! || a - b);
}

function drawLetters(v: View, r: Rect, s: CountState): void {
  const part = countedPart(s.text, s.pos);
  const sh = shares(part);
  // Verdeckt im Alphabet: Die Reihenfolge würde den häufigsten Buchstaben verraten
  const order = barOrder(part || s.text, s.sort && !s.hidden);
  const ref = reference(s.cmp);
  const lh = legend(v, r.x, r.y, r.w, v.tr('legText'), textColor(v), v.tr('legRef', { lang: v.tr(s.cmp) }));
  const max = Math.max(20, Math.ceil(Math.max(...shares(s.text), ...ref) / 5) * 5);
  const cur = s.pos > 0 && s.pos < letterTotal(s.text) ? order.indexOf(letterIndex(part.slice(-1))) : null;
  barChart(v, { x: r.x, y: r.y + lh, w: r.w, h: r.h - lh }, { values: order.map((i) => sh[i]!), marks: order.map((i) => ref[i]!), labels: order.map((i) => ALPHABET[i]!), color: textColor(v), active: cur, max });
}

function drawList(v: View, r: Rect, items: Count[], usual: readonly string[], title: string): void {
  const rowH = Math.min(30, Math.max(17, (r.h - 58) / 10));
  const lw = v.compact ? r.w * 0.6 : r.w * 0.56;
  heading(v, title, r.x, r.y + 12);
  rankList(v, { x: r.x, y: r.y + 20, w: lw - 12, h: 0 }, items.slice(0, 10), textColor(v), rowH);
  const ux = r.x + lw + 6;
  heading(v, v.tr('nUsual'), ux, r.y + 12);
  usual.forEach((u, k) => text(v, `${k + 1}. ${u}`, ux, r.y + 20 + k * rowH + rowH / 2, { size: 13.5, mono: true, base: 'middle' }));
  paragraph(v, v.tr('nUsualNote'), ux, r.y + 24 + 10 * rowH, r.w - (ux - r.x), { size: 12, color: v.th.muted, maxLines: 3 });
}

export function drawCount(v: View, r: Rect, s: CountState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 6;
  const part = countedPart(s.text, s.pos);
  heading(v, v.tr('nLetters', { n: letterTotal(part) }), x, y + 12, textColor(v));
  y += 18;
  y += textBlock(v, x, y, w, s.text, textColor(v), { size: v.compact ? 13 : 14, maxLines: v.compact ? 6 : 4, done: part.length }) + 8;
  const msg = countMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone, v.compact ? 54 : 0) + 10;

  const wide = !v.compact && r.w >= 700;
  const side = wide ? 176 : 0;
  const main: Rect = { x, y, w: w - (side ? side + 14 : 0), h: r.h - y - 8 };
  if (s.unit === 'b') {
    let h = main.h;
    let extra = 0;
    if (v.compact) {
      extra = 40;
      h = Math.min(main.h - extra, 330);
    }
    drawLetters(v, { ...main, h }, s);
    if (v.compact) {
      let ey = main.y + h + 6;
      if (!s.hidden && s.pos >= letterTotal(s.text) && letterTotal(s.text)) ey += paragraph(v, v.tr('nDistance', { lang: v.tr(s.cmp), d: v.fmt.num(distance(s.text, s.cmp), 1) }), x, ey, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 6;
      const rest = r.h - ey - 6;
      if (rest >= 80) {
        const tw = (w - 8) / 2;
        const th = Math.min(rest, 230);
        drawTile(v, { x, y: ey, w: tw, h: th }, 'striche', '');
        drawTile(v, { x: x + tw + 8, y: ey, w: tw, h: th }, 'zeitung', '');
      }
    }
  } else {
    const items = s.unit === 'p' ? pairList(part) : wordList(part);
    const usual = s.unit === 'p' ? COMMON_PAIRS[s.cmp] : COMMON_WORDS[s.cmp];
    const h = Math.min(main.h - 20, 370);
    drawList(v, { ...main, h }, items, usual, v.tr(s.unit === 'p' ? 'nPairs' : 'nWords'));
    const rest = r.h - (main.y + h) - 6;
    if (s.unit === 'p') paragraph(v, v.tr('nPairNote'), x, main.y + h + 10, main.w, { size: 12, color: v.th.muted, maxLines: 1 });
    if (v.compact && rest >= 100) drawTile(v, { x, y: main.y + h + 32, w, h: Math.min(rest - 28, 230) }, s.unit === 'p' ? 'steine' : 'buch', '');
  }
  if (wide) {
    const sx = x + w - side;
    const th = Math.min(150, (r.h - y - 30) / 2);
    drawTile(v, { x: sx, y, w: side, h: th }, 'zeitung', v.tr('nCapture'));
    drawTile(v, { x: sx, y: y + th + 10, w: side, h: th }, 'buch', v.tr('nCapDict'));
    if (s.unit === 'b' && !s.hidden && s.pos >= letterTotal(s.text) && letterTotal(s.text) && r.h - (y + 2 * th + 20) > 40)
      paragraph(v, v.tr('nDistance', { lang: v.tr(s.cmp), d: v.fmt.num(distance(s.text, s.cmp), 1) }), sx, y + 2 * th + 18, side, { size: 12, color: v.th.muted, maxLines: 4 });
  }
}
