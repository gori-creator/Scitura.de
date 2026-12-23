/**
 * Ansicht „Anzahl Möglichkeiten“: zwei Passwortarten als Zahlenschloss
 * nebeneinander und alle Zeichenvorräte in einer Tabelle.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, card, glue, measure, paragraph, text, title, wrap, type View, type Words } from './common';
import { bigWords, CHARSETS, exactOrScientific, factorText, possibilities, powerText, scientific, SET_IDS, sizeOf, type SetId } from './model';
import { drawTiles } from './tiles';

export interface Pick {
  set: SetId;
  len: number;
}
export interface CountState {
  a: Pick;
  b: Pick;
  hidden: boolean;
}

/** Zeichen auf den Rädern (fest, nur zur Anschauung). */
export const wheelChars = (set: SetId, len: number): string[] => {
  const c = CHARSETS[set].chars;
  return Array.from({ length: len }, (_, i) => c[(i * 17 + 3) % c.length]!);
};

/** Satz zum Vergleich von A und B. */
export function countMessage(v: Words, s: CountState): { text: string } {
  const { a, b } = s;
  const na = possibilities(sizeOf(a.set), a.len);
  const nb = possibilities(sizeOf(b.set), b.len);
  if (s.hidden) return { text: v.tr('countHidden') };
  if (na === nb) return { text: v.tr('cmpEqual') };
  const [big, small, name, other] = nb > na ? [nb, na, 'B', 'A'] : [na, nb, 'A', 'B'];
  const head = v.tr('cmpMore', { x: name, y: other, f: factorText(big, small, v.lang) });
  let extra = '';
  if (a.set === b.set && (b.len === 2 * a.len || a.len === 2 * b.len)) extra = v.tr('cmpDouble', { f: factorText(big, small, v.lang) });
  else {
    const [short, long] = a.len < b.len ? [a, b] : [b, a];
    if (short.len < long.len && sizeOf(short.set) > sizeOf(long.set) && possibilities(sizeOf(long.set), long.len) > possibilities(sizeOf(short.set), short.len)) extra = v.tr('cmpLong');
    else if (a.set === b.set && Math.abs(a.len - b.len) === 1) extra = v.tr('cmpOne', { z: sizeOf(a.set) });
  }
  return { text: extra ? `${head} ${extra}` : head };
}

function lockCard(v: View, r: Rect, name: 'A' | 'B', p: Pick, hidden: boolean): void {
  const accent = v.th.series[name === 'A' ? 0 : 4]!;
  card(v, r, accent);
  const x = r.x + 12;
  const w = r.w - 24;
  const size = sizeOf(p.set);
  text(v, v.tr('lockTitle', { x: name, set: CHARSETS[p.set].name[v.lang], n: size }), x, r.y + 22, { size: 14, weight: 700, color: accent, max: w });
  // Zahlenräder
  const perRow = p.len > 10 ? 10 : p.len;
  const rows = Math.ceil(p.len / perRow);
  const cw = Math.min(30, (w - (perRow - 1) * 3) / perRow);
  const ch = rows > 1 ? 22 : 28;
  const chars = wheelChars(p.set, p.len);
  chars.forEach((c, i) => {
    const bx = x + (i % perRow) * (cw + 3);
    const by = r.y + 32 + Math.floor(i / perRow) * (ch + 3);
    box(v, { x: bx, y: by, w: cw, h: ch }, accent, { alpha: 0.12, radius: 5 });
    text(v, c, bx + cw / 2, by + ch / 2 + 1, { size: 15, weight: 700, mono: true, align: 'center', base: 'middle' });
  });
  let y = r.y + 32 + rows * (ch + 3) + 16;
  const n = possibilities(size, p.len);
  text(v, v.tr('lockFormula', { f: powerText(size, p.len), len: p.len }), x, y, { size: 13, color: v.th.muted, max: w });
  y += 21;
  if (hidden) text(v, '? ' + v.tr('possibilities'), x, y, { size: 18, weight: 700 });
  else {
    text(v, bigWords(n, v.lang), x, y, { size: 19, weight: 700, max: w });
    const exact = exactOrScientific(n, v.lang, 19);
    if (exact !== bigWords(n, v.lang)) text(v, `= ${exact}`.replace('= ≈', '≈'), x, y + 18, { size: 12.5, color: v.th.muted, max: w, mono: true });
  }
}

export function drawCount(v: View, r: Rect, s: CountState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = r.y + pad;
  const wide = w >= 620 && !v.compact;
  const rows = Math.max(...[s.a, s.b].map((p) => Math.ceil(p.len / 10)));
  const cardH = rows > 1 ? 156 : 136;
  if (wide) {
    lockCard(v, { x, y, w: (w - 10) / 2, h: cardH }, 'A', s.a, s.hidden);
    lockCard(v, { x: x + (w - 10) / 2 + 10, y, w: (w - 10) / 2, h: cardH }, 'B', s.b, s.hidden);
    y += cardH + 8;
  } else {
    lockCard(v, { x, y, w, h: cardH }, 'A', s.a, s.hidden);
    y += cardH + 6;
    lockCard(v, { x, y, w, h: cardH }, 'B', s.b, s.hidden);
    y += cardH + 6;
  }
  y += banner(v, x, y, w, countMessage(v, s).text, 'info') + 8;

  // Tabelle: alle Vorräte bei Länge von A und eins mehr
  const n = s.a.len;
  const colW = [w * 0.42, w * 0.29, w * 0.29];
  const rowH = 24;
  const head = [v.tr('tabSet'), v.tr('tabLen', { n }), v.tr('tabLen', { n: n + 1 })];
  y += title(v, v.tr('tabTitle'), x, y, w) + 2;
  let cx = x;
  head.forEach((h, i) => {
    text(v, h, i ? cx + colW[i]! - 6 : cx + 6, y + 13, { size: 12.5, weight: 700, align: i ? 'right' : 'left', max: colW[i]! - 10 });
    cx += colW[i]!;
  });
  y += 19;
  for (const id of SET_IDS) {
    const active = id === s.a.set;
    if (active) box(v, { x, y, w, h: rowH - 2 }, v.th.series[0]!, { alpha: 0.14, radius: 5 });
    const name = `${active ? '▶ ' : ''}${CHARSETS[id].short[v.lang]}`;
    text(v, name, x + 6, y + 15, { size: 12.5, weight: active ? 700 : 400, max: colW[0]! - 10 });
    [n, n + 1].forEach((len, i) => {
      const count = possibilities(sizeOf(id), len);
      const words = bigWords(count, v.lang);
      // Passt das Zahlwort nicht in die Spalte, steht die Zehnerpotenz da
      const val = s.hidden ? '?' : measure(v, words, 12.5, 700) > colW[1]! - 10 ? scientific(count, v.lang) : words;
      text(v, val, x + colW[0]! + colW[1]! * (i + 1) - 6, y + 15, { size: 12.5, align: 'right', weight: active ? 700 : 400, max: colW[1]! - 8 });
    });
    v.g.fillStyle = withAlpha(v.th.text, 0.12);
    v.g.fillRect(x, y + rowH - 2, w, 1);
    y += rowH;
  }
  const note = glue(v.tr('tabNote', { z: sizeOf(s.a.set) }));
  const noteH = wrap(v, note, w, 12.5).length * 18 + 6;
  if (!s.hidden && y + noteH < r.y + r.h) y += paragraph(v, note, x, y + 2, w, { size: 12.5, color: v.th.muted }) + 6;
  drawTiles(v, { x, y: y + 4, w, h: r.y + r.h - y - 10 }, ['zahlen', 'rad', 'tresor', 'tasten']);
}
