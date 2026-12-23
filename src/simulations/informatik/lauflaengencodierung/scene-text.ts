/** Ansicht „Text packen“: Buchstabenfolge als Läufe schreiben und wieder entpacken. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { deepColor, footer, mainColor, sizeBars, titleRow, type Message, type Tv } from './parts';
import { letterOf, readText, textRuns, unpackText, writeRun, type Run, type Unpacked } from './rle';
import { drawTile } from './tiles';

export const MAX_TEXT = 24;
/** Entpackt darf das Ergebnis etwas länger sein. */
export const MAX_OUT = 48;
export type Direction = 'packen' | 'entpacken';
export interface TextView {
  dir: Direction;
  /** Anzahl 1 weglassen. */
  skip: boolean;
  word: string;
  runs: Run[];
  packed: string;
  error: (Unpacked & { ok: false })['why'] | null;
  hidden: boolean;
}
export function textView(dir: Direction, raw: string, code: string, skip: boolean): Omit<TextView, 'hidden'> {
  if (dir === 'packen') {
    const word = readText(raw, MAX_TEXT);
    const runs = textRuns(word);
    return { dir, skip, word, runs, packed: runs.map((r) => writeRun(r, skip)).join(''), error: word ? null : 'empty' };
  }
  const u = unpackText(code, MAX_OUT);
  const packed = [...code.toUpperCase()].filter((c) => /[0-9A-Z]/.test(c)).join('');
  if (!u.ok) return { dir, skip, word: '', runs: [], packed, error: u.why };
  return { dir, skip, word: u.text, runs: u.runs, packed, error: null };
}
export function textMessage(tv: Tv, s: TextView): Message {
  const { tr } = tv;
  if (s.error) return { text: tr(`tErr_${s.error}`, { n: MAX_OUT }), tone: 'no' };
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const a = s.word.length;
  const b = s.packed.length;
  if (s.dir === 'entpacken') return { text: tr('tOut', { a: b, b: a }), tone: 'ok' };
  return { text: tr(b < a ? 'tShorter' : b > a ? 'tLonger' : 'tSame', { a, b, d: Math.abs(a - b) }), tone: b < a ? 'ok' : b > a ? 'no' : 'info' };
}

export function drawText(v: View, r: Rect, s: TextView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr(s.dir === 'packen' ? 'tTitle' : 'tTitleOut'), r.w);
  const bottom = footer(v, r, textMessage(v, s));
  const w = r.w - 16;
  let y = 36;
  const known = s.dir === 'packen';
  // Oben steht, was gegeben ist, darunter das Ergebnis
  const parts = known ? (['word', 'code'] as const) : (['code', 'word'] as const);
  parts.forEach((part, i) => {
    const cover = i === 1 && s.hidden;
    heading(v, tr(part === 'word' ? (s.hidden ? 'tWordPlain' : 'tWord') : 'tCode'), 8, y + 11);
    y += 18;
    if (s.error || cover) {
      text(v, cover ? '?' : s.packed && part === 'code' ? s.packed : '–', 12, y + 22, { size: 18, weight: 700, color: v.th.muted });
      y += 40;
    } else y += (part === 'word' ? drawLetters(v, 8, y, w, s) : drawCodes(v, 8, y, w, s)) + 10;
  });
  if (s.error) return;
  sizeBars(v, { x: 8, y, w, h: 48 }, s.hidden && !known ? null : s.word.length, s.hidden && known ? null : s.packed.length, (n) => tr('chars', { n }));
  y += 58;
  const free = bottom - y;
  if (wide) {
    const tw = 230;
    y += paragraph(v, tr(known ? 'tHow' : 'tHowOut'), 8, y, w - tw * 2 - 32, { size: 13.5, maxLines: 6 }) + 6;
    if (known && bottom - y > 40) paragraph(v, tr(s.skip ? 'tSkip' : 'tAlways'), 8, y, w - tw * 2 - 32, { size: 13, color: v.th.muted, maxLines: Math.max(1, Math.floor((bottom - y) / 18)) });
    if (free > 70) {
      drawTile(v, { x: r.w - 8 - tw * 2 - 12, y: bottom - free, w: tw, h: free }, 'fax', tr('picFax'));
      drawTile(v, { x: r.w - 8 - tw, y: bottom - free, w: tw, h: free }, 'strick', tr('picKnit'));
    }
    return;
  }
  y += paragraph(v, tr(known ? 'tHow' : 'tHowOut'), 8, y, w, { size: 13, maxLines: 4 }) + 8;
  if (bottom - y > 90) drawTile(v, { x: 8, y, w, h: bottom - y }, known ? 'fax' : 'strick', tr(known ? 'picFax' : 'picKnit'));
}
/** Abwechselnd zwei Farben, damit man sieht, wo ein Lauf endet. */
const runColor = (v: View, k: number): string => (k % 2 ? deepColor(v) : mainColor(v));

/** Buchstaben als Kacheln, Läufe unterstrichen; gibt die Höhe zurück. */
function drawLetters(v: View, x0: number, y0: number, w: number, s: TextView): number {
  const g = v.g;
  const long = s.word.length > MAX_TEXT;
  const per = v.compact ? (long ? 12 : 8) : long ? MAX_TEXT : Math.max(12, Math.min(MAX_TEXT, s.word.length));
  const cw = Math.min(46, w / per);
  const ch = v.compact ? (long ? 28 : 32) : 38;
  let at = 0;
  s.runs.forEach((run, k) => {
    // Verdeckt: Die Läufe selbst wären schon die halbe Lösung
    const col = s.hidden ? v.th.muted : runColor(v, k);
    for (let j = 0; j < run.n; j++, at++) {
      const x = x0 + (at % per) * cw;
      const y = y0 + Math.floor(at / per) * (ch + 4);
      g.fillStyle = withAlpha(col, v.th.dark ? 0.3 : 0.15);
      g.fillRect(x + 1, y, cw - 2, ch - 6);
      // Strich ohne Lücke innerhalb eines Laufs
      g.fillStyle = col;
      if (!s.hidden) g.fillRect(x + (j ? 0 : 2), y + ch - 5, cw - (j ? 0 : 2) - (j === run.n - 1 ? 2 : 0), 3.5);
      text(v, letterOf(run.v), x + cw / 2, y + ch / 2 - 2, { size: Math.min(19, cw * 0.62), weight: 700, align: 'center', base: 'middle' });
    }
  });
  return Math.ceil(at / per) * (ch + 4);
}
/** Gepackte Läufe als Kärtchen; gibt die Höhe zurück. */
function drawCodes(v: View, x0: number, y0: number, w: number, s: TextView): number {
  const g = v.g;
  const labels = s.runs.map((r) => writeRun(r, s.skip && s.dir === 'packen'));
  const cw = Math.min(56, w / (v.compact ? 8 : Math.max(12, Math.min(MAX_TEXT, labels.length))));
  const per = Math.floor(w / cw + 0.001);
  const ch = v.compact ? 28 : 34;
  labels.forEach((label, k) => {
    const x = x0 + (k % per) * cw;
    const y = y0 + Math.floor(k / per) * (ch + 3);
    g.save();
    roundRect(g, x + 1, y, cw - 4, ch - 2, 6);
    g.fillStyle = withAlpha(runColor(v, k), v.th.dark ? 0.3 : 0.15);
    g.fill();
    g.strokeStyle = runColor(v, k);
    g.lineWidth = 1.5;
    g.stroke();
    g.restore();
    text(v, label, x + cw / 2 - 1, y + ch / 2, { size: Math.min(17, cw * (label.length > 2 ? 0.34 : 0.42)), weight: 700, align: 'center', base: 'middle' });
  });
  return Math.ceil(labels.length / per) * (ch + 3);
}
