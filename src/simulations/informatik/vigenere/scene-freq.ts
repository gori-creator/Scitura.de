/**
 * Ansicht „Häufigkeiten“: Derselbe Text als Klartext, mit Caesar und mit
 * Vigenère. Mit längerem Schlüssel wird die Verteilung flacher; derselbe
 * Klartextbuchstabe wird zu verschiedenen Geheimbuchstaben.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { ALPHABET, letterCounts, letterIndex, shiftLetter } from '../../../sim-core/info';
import { banner, chip, cipherColor, keyColor, letterCell, paragraph, plainColor, text, type View } from './common';
import { coincidence, encrypt, imagesOf, IC_LANGUAGE, IC_RANDOM, period, possibleImages } from './model';
import { drawTiles } from './tiles';

export interface FreqState {
  plain: string;
  name: string;
  key: string;
  /** Ausgewählter Klartextbuchstabe. */
  letter: string;
  hidden: boolean;
}

type Tr = Pick<View, 'tr' | 'lang' | 'fmt'>;

/** Caesar zum Vergleich: die Verschiebung des ersten Schlüsselbuchstabens (nie 0). */
export const caesarShift = (key: string): number => letterIndex(key[0]!) || 3;

export function freqTexts(s: Pick<FreqState, 'plain' | 'key'>): { caesar: string; vig: string } {
  return { caesar: [...s.plain].map((c) => shiftLetter(c, caesarShift(s.key))).join(''), vig: encrypt(s.plain, s.key) };
}

export function freqMessage(v: Tr, s: FreqState): string {
  const c = shiftLetter(s.letter, caesarShift(s.key));
  const im = imagesOf(s.plain, s.key, s.letter);
  if (s.hidden) return v.tr('guess');
  const n = im.reduce((a, b) => a + b.count, 0);
  if (!n) return v.tr('fNone', { p: s.letter });
  return v.tr('fMsg', {
    p: s.letter,
    c,
    k: im.length,
    n,
    list: im.map((x) => `${x.letter} (${x.count})`).join(', '),
  });
}

/** Höchster Anteil eines Buchstabens (in Prozent). */
export const peak = (t: string): number => {
  const n = letterCounts(t);
  const total = n.reduce((a, b) => a + b, 0);
  return total ? (100 * Math.max(...n)) / total : 0;
};

function bars(v: View, r: Rect, t: string, color: string, max: number, marked: ReadonlySet<string>): void {
  const g = v.g;
  const n = letterCounts(t);
  const total = n.reduce((a, b) => a + b, 0) || 1;
  const bw = r.w / 26;
  const base = r.y + r.h - 18;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(r.x, base);
  g.lineTo(r.x + r.w, base);
  g.stroke();
  g.restore();
  for (let i = 0; i < 26; i++) {
    const h = (((100 * n[i]!) / total / max) * (r.h - 22));
    const on = marked.has(ALPHABET[i]!);
    const bx = r.x + i * bw;
    g.save();
    g.fillStyle = withAlpha(color, on ? 0.95 : 0.42);
    g.fillRect(bx + 1, base - h, Math.max(1, bw - 2), h);
    if (on) {
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.5;
      g.strokeRect(bx + 1, base - Math.max(h, 2), Math.max(1, bw - 2), Math.max(h, 2));
      g.fillStyle = withAlpha(color, 0.3);
      g.fillRect(bx, base + 2, bw, 15);
    }
    g.restore();
    text(v, ALPHABET[i]!, bx + bw / 2, base + 14, { size: v.compact ? 12 : 12, weight: on ? 700 : 400, align: 'center', color: on ? v.th.text : v.th.muted });
  }
}

export function drawFreq(v: View, r: Rect, s: FreqState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 6;
  const { caesar, vig } = freqTexts(s);
  const images = new Set(imagesOf(s.plain, s.key, s.letter).map((q) => q.letter));
  const c = shiftLetter(s.letter, caesarShift(s.key));
  const max = Math.max(peak(s.plain), peak(caesar), peak(vig), 10);
  const ic = (t: string) => v.fmt.fixed(coincidence(t), 3);
  const rows = [
    { title: v.tr('fPlain'), t: s.plain, color: plainColor(v), marked: new Set([s.letter]) },
    { title: v.tr('fCaesar', { k: caesarShift(s.key) }), t: caesar, color: cipherColor(v), marked: s.hidden ? new Set<string>() : new Set([c]) },
    { title: v.tr('fVig', { k: s.key }), t: vig, color: keyColor(v), marked: s.hidden ? new Set<string>() : images },
  ];
  const chartH = v.compact ? Math.min(100, r.h * 0.15) : Math.min(84, r.h * 0.155);
  // Buchstabe wählen: Knöpfe rechts, Titel links
  const bw = 40;
  const bx = x + w - 2 * bw - 40;
  const th = paragraph(v, v.tr('fTitle', { t: s.name, n: s.plain.length }), x, y + 4, bx - x - 8, { size: v.compact ? 13.5 : 15, weight: 700, maxLines: 3 });
  chip(v, { x: bx, y, w: bw, h: 34 }, '◀');
  v.hit('fprev', { x: bx, y, w: bw, h: 34 }, v.tr('prevOf', { n: v.tr('plain') }));
  letterCell(v, { x: bx + bw + 4, y, w: 32, h: 34 }, s.letter, { color: plainColor(v), strong: true, size: 19 });
  chip(v, { x: bx + bw + 40, y, w: bw, h: 34 }, '▶');
  v.hit('fnext', { x: bx + bw + 40, y, w: bw, h: 34 }, v.tr('nextOf', { n: v.tr('plain') }));
  y += Math.max(38, th + 8);
  for (const row of rows) {
    text(v, row.title, x, y + 13, { size: 13, weight: 700, color: row.color });
    const info = v.tr('fPeak', { m: v.fmt.num(Math.round(peak(row.t) * 10) / 10), i: ic(row.t) });
    if (v.compact) {
      y += 16;
      text(v, info, x, y + 13, { size: 12, color: v.th.muted });
    } else text(v, info, x + w, y + 13, { size: 12.5, color: v.th.muted, align: 'right' });
    y += 18;
    bars(v, { x, y, w, h: chartH }, row.t, row.color, max, row.marked);
    for (let i = 0; i < 26; i++) v.hit(`fl${ALPHABET[i]}`, { x: x + (i * w) / 26, y: y + chartH - 20, w: w / 26, h: 20 });
    y += chartH + 6;
  }
  // Buchstabe wählen (auch per Tastatur)
  y += banner(v, x, y, w, freqMessage(v, s), images.size > 1 && !s.hidden ? 'no' : 'info') + 6;
  const poss = possibleImages(s.letter, s.key).length;
  const p = period(s.key);
  const note = v.tr(p.length < s.key.length ? 'fPeriod' : 'fAlphabets', { n: p.length, p, k: s.key, a: poss });
  // Verdeckt ist die Zahl der Alphabete selbst die Frage
  if (!s.hidden) y += paragraph(v, note, x, y, w, { size: 13, color: v.th.muted, maxLines: 3 }) + 4;
  y += paragraph(v, v.tr('fIc', { l: v.fmt.fixed(IC_LANGUAGE[v.lang], 3), r: v.fmt.fixed(IC_RANDOM, 3) }), x, y, w, { size: 12.5, color: v.th.muted, maxLines: 4 }) + 6;
  drawTiles(v, { x, y, w, h: r.h - y - 6 }, [
    ['lupe', v.tr('capLens')],
    ['buch', v.tr('capBook')],
    ['perlen', v.tr('capBeads')],
    ['schreibmaschine', v.tr('capType')],
  ], 56, 130);
}
