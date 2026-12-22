/**
 * Ansicht „Ver- und Entschlüsseln“: Alphabetstreifen, Text Buchstabe für
 * Buchstabe, Klartext und Geheimtext gleichzeitig.
 */
import type { Rect } from '../../../sim-core';
import { caesar, caesarAlphabet, letterIndex } from '../../../sim-core/info';
import { text, type View } from './common';
import type { Message } from './model';
import { banner, cipherColor, drawPairs, drawStrip, plainColor, swatch } from './scene-parts';
import { sumText, type Direction } from './scene-disc';
import { drawTile } from './tiles';

export interface TextState {
  msg: Message;
  key: number;
  dir: Direction;
  /** So viele Zeichen sind übersetzt. */
  pos: number;
  numbers: boolean;
}

type Tr = Pick<View, 'tr'>;

export const resultOf = (s: Pick<TextState, 'msg' | 'key' | 'dir'>): string => caesar(s.msg.text, s.dir === 'ver' ? s.key : -s.key);

/** Nächste Leseposition: Leer- und Satzzeichen werden mit übersprungen. */
export function stepPos(t: string, pos: number, step: 1 | -1): number {
  let p = pos;
  if (step > 0) {
    if (p < t.length) p++;
    while (p < t.length && letterIndex(t[p - 1]!) < 0) p++;
  } else {
    if (p > 0) p--;
    while (p > 0 && letterIndex(t[p - 1]!) < 0) p--;
  }
  return p;
}

export function textMessage(v: Tr, s: TextState): string {
  const t = s.msg.text;
  if (!t) return v.tr('tEmpty');
  if (s.pos === 0) return v.tr(s.dir === 'ver' ? 'tStartEnc' : 'tStartDec', { k: s.key });
  if (s.pos >= t.length) return v.tr(s.dir === 'ver' ? 'tDoneEnc' : 'tDoneDec', { r: resultOf(s) });
  const a = t[s.pos - 1]!;
  if (letterIndex(a) < 0) return v.tr('tKeep');
  return v.tr('tStep', { a, b: resultOf(s)[s.pos - 1]!, sum: sumText(a, s.key, s.dir) });
}

/** Hinweise zum Text: Ersetzungen, Ziffern, gekürzt. */
export function textNotes(v: Tr, m: Message): string[] {
  const out: string[] = [];
  if (m.replaced.length) out.push(v.tr('tReplaced', { list: m.replaced.map((r) => `${r.from} → ${r.to}`).join(', ') }));
  if (m.digits) out.push(v.tr('tDigits'));
  if (m.cut) out.push(v.tr('tCut'));
  return out;
}

export function drawTextView(v: View, r: Rect, s: TextState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 16;
  const sw = swatch(v, x, y, v.tr('plain'), plainColor(v));
  swatch(v, x + sw + 18, y, v.tr('cipher'), cipherColor(v));
  text(v, v.tr('dKey', { k: s.key }), x + w, y, { size: 13.5, weight: 700, align: 'right' });
  y += 9;
  const t = s.msg.text;
  const out = resultOf(s);
  // Im Streifen steht oben immer der Klartext
  const cur = s.pos > 0 && s.pos < t.length ? (s.dir === 'ver' ? t[s.pos - 1]! : out[s.pos - 1]!) : '';
  const active = cur ? letterIndex(cur) : -1;
  y += drawStrip(v, x, y, w, caesarAlphabet(s.key), active >= 0 ? active : null) + 12;

  const notes = textNotes(v, s.msg);
  y += banner(v, x, y, w, textMessage(v, s), s.pos >= t.length && t ? 'ok' : 'info', v.compact ? 50 : 0) + 12;
  const [a, b] = s.dir === 'ver' ? [plainColor(v), cipherColor(v)] : [cipherColor(v), plainColor(v)];
  const room = r.h - y - 10 - notes.length * 18;
  y += drawPairs(v, x, y, w, room, t, out, { pos: s.pos, top: a, bottom: b, numbers: s.numbers && !v.compact, hit: true }) + 10;
  for (const n of notes) {
    text(v, n, x, y + 12, { size: v.compact ? 11.5 : 12.5, color: v.th.muted });
    y += 18;
  }
  const rest = r.h - y - 8;
  if (rest >= 100 && !v.compact) {
    const tw = (w - 32) / 3;
    drawTile(v, { x, y: y + 4, w: tw, h: Math.min(rest - 4, 230) }, 'brief', v.tr('capLetter'));
    drawTile(v, { x: x + tw + 16, y: y + 4, w: tw, h: Math.min(rest - 4, 230) }, 'tafel', v.tr('capTablet'));
    drawTile(v, { x: x + 2 * (tw + 16), y: y + 4, w: tw, h: Math.min(rest - 4, 230) }, 'zettel', v.tr('capNote'));
  } else if (rest >= 110) drawTile(v, { x, y: y + 4, w, h: Math.min(rest, 190) }, 'brief', v.tr('capLetter'));
}
