/** Ansicht „Falsch gelesen“: mit einer Tabelle schreiben, mit einer anderen lesen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { box } from './cells';
import { encodePoint, encodeText, hex, points, readBytes, REPLACEMENT, visible, type Piece } from './code';
import { heading, text, type View } from './common';
import { badColor, footer, mainColor, okColor, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export type Table = 'utf8' | 'latin1';
export const MAX_WRONG = 10;
export interface WrongView {
  cps: number[];
  write: Table;
  read: Table;
  /** Bytes je geschriebenem Zeichen. */
  bytes: number[][];
  /** Stelle des verlorenen Bytes oder −1. */
  lost: number;
  pieces: Piece[];
  hidden: boolean;
}
export function wrongView(raw: string, write: Table, read: Table, lost = -1): Omit<WrongView, 'hidden'> {
  const cps = points(raw).slice(0, MAX_WRONG);
  const bytes = encodeText(cps.map((c) => String.fromCodePoint(c)).join(''), write);
  const flat = bytes.flat();
  const gap = lost < flat.length ? lost : -1;
  const pieces = readBytes(
    flat.filter((_, i) => i !== gap),
    read,
  );
  /** Stelle in den übrigen Bytes → Stelle in allen Bytes. */
  const place = (i: number) => (gap >= 0 && i >= gap ? i + 1 : i);
  return { cps, write, read, bytes, lost: gap, pieces: pieces.map((p) => ({ ...p, from: place(p.from), length: place(p.from + p.length - 1) - place(p.from) + 1 })) };
}
export const same = (s: Pick<WrongView, 'cps' | 'pieces'>): boolean => s.pieces.length === s.cps.length && s.pieces.every((p, i) => p.cp === s.cps[i]);
/** Zeichen, die die Schreibtabelle nicht kennt. */
export const missing = (s: Pick<WrongView, 'cps' | 'write'>): number => s.cps.filter((cp) => !encodePoint(cp, s.write)).length;
export function wrongMessage(tv: Tv, s: WrongView): Message {
  const { tr } = tv;
  if (!s.cps.length) return { text: tr('uEmpty'), tone: 'info' };
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const w = tr(`enc_${s.write}`);
  const lost = missing(s);
  if (lost) return { text: tr('wLost', { k: lost, w }), tone: 'no' };
  if (s.lost >= 0) return { text: tr(s.write === 'utf8' && s.read === 'utf8' ? 'wGapUtf' : 'wGap', { h: hex(s.bytes.flat()[s.lost]!) }), tone: 'no' };
  if (s.write === s.read) return { text: tr('wOk', { w }), tone: 'ok' };
  if (same(s)) return { text: tr('wAscii'), tone: 'ok' };
  // Latin-1-Bytes können zufällig gültiges UTF-8 sein, etwa „Ã¤“
  if (s.read === 'utf8' && !s.pieces.some((p) => p.cp === REPLACEMENT)) return { text: tr('wChance'), tone: 'no' };
  return { text: tr(s.write === 'utf8' ? 'wLatin' : 'wUtf', { r: tr(`enc_${s.read}`) }), tone: 'no' };
}
export function drawWrong(v: View, r: Rect, s: WrongView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('wTitle'), r.w, v.tr('bytes', { n: s.bytes.flat().length }));
  const bottom = footer(v, r, wrongMessage(v, s));
  const w = r.w - 16;
  const flat = s.bytes.flat();
  const cols = wide ? 16 : 7;
  // Lange Texte: Zeilen aus Bytes, darüber das Geschriebene, darunter das Gelesene
  const lines = Math.max(1, Math.ceil(flat.length / cols));
  const top = wide ? 40 : 34;
  heading(v, v.tr('wWrite', { t: v.tr(`enc_${s.write}`) }), 8, top + 4);
  heading(v, v.tr('wRead', { t: v.tr(`enc_${s.read}`) }), wide ? 260 : 8, top + (wide ? 4 : 20));
  const y0 = top + (wide ? 14 : 30);
  const lh = Math.min(104, (bottom - y0) / lines);
  const cw = Math.min(47, w / cols);
  const part = Math.min(30, (lh - 10) / 3);
  const owner: number[] = s.bytes.flatMap((b, i) => b.map(() => i));
  /** Kasten über mehrere Bytes, am Zeilenende geteilt. */
  const span = (from: number, length: number, dy: number, label: string, color: string, dashed = false) => {
    for (let k = from; k < from + length;) {
      const line = Math.floor(k / cols);
      const end = Math.min(from + length, (line + 1) * cols);
      box(v, { x: 8 + (k % cols) * cw + 1.5, y: y0 + line * lh + dy, w: (end - k) * cw - 3, h: part }, k === from ? label : '…', { size: 16, color, dashed });
      k = end;
    }
  };
  let at = 0;
  s.bytes.forEach((b, i) => {
    span(at, b.length, 0, visible(s.cps[i]!), okColor(v));
    at += b.length;
  });
  flat.forEach((b, i) => {
    const x = 8 + (i % cols) * cw;
    const y = y0 + Math.floor(i / cols) * lh + part + 3;
    v.g.fillStyle = withAlpha(v.th.text, owner[i]! % 2 ? 0.05 : 0.1);
    v.g.fillRect(x, y, cw, part - 2);
    const gone = i === s.lost;
    text(v, gone ? '✗' : hex(b), x + cw / 2, y + part / 2, { size: 14, weight: 700, mono: true, align: 'center', base: 'middle', color: gone ? badColor(v) : undefined });
    v.hit(`x-${i}`, { x, y: y0 + Math.floor(i / cols) * lh, w: cw, h: lh - 6 }, v.tr(gone ? 'wBack' : 'wDrop', { n: i + 1, h: hex(b) }));
  });
  // Verdeckt: weder die Zahl der Zeichen noch richtig oder falsch verraten
  if (s.hidden) for (let k = 0; k < flat.length; k += cols) span(k, Math.min(cols, flat.length - k), 2 * part + 4, '?', mainColor(v), true);
  else
    for (const p of s.pieces) {
      const right = s.cps[owner[p.from]!] === p.cp;
      span(p.from, p.length, 2 * part + 4, visible(p.cp), right ? okColor(v) : badColor(v), !right);
    }
  const y = y0 + lines * lh + 6;
  if (bottom - y > 80) drawTile(v, { x: 8, y, w, h: Math.min(220, bottom - y) }, 'umschlag');
}
/** Gelesener Text für Ergebnis und Bildschirmleser. */
export const readText = (s: Pick<WrongView, 'pieces'>): string => s.pieces.map((p) => visible(p.cp)).join('');
