/**
 * Ansicht „Beliebige Substitution“: Tauschtabelle bearbeiten (zwei Felder
 * antippen), Text gleichzeitig verschlüsselt, häufigsten Buchstaben verfolgen.
 */
import type { Rect } from '../../../sim-core';
import { ALPHABET, mostFrequent, shiftOf, substitute } from '../../../sim-core/info';
import { paragraph, text, type View } from './common';
import { fixedLetters, type Message } from './model';
import { banner, cipherColor, drawPairs, letterCell, plainColor, swatch, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface SubState {
  msg: Message;
  alphabet: string;
  /** Zum Tauschen vorgemerktes Feld. */
  picked: number | null;
  /** Verschlüsselten Text verdecken (Aufgabenlink). */
  hidden?: boolean;
}

type Tr = Pick<View, 'tr'>;

export function subMessage(v: Tr, s: SubState): { text: string; tone: Tone } {
  if (s.picked !== null) return { text: v.tr('sPicked', { p: ALPHABET[s.picked]!, c: s.alphabet[s.picked]! }), tone: 'info' };
  const k = shiftOf(s.alphabet);
  if (k === 0) return { text: v.tr('sSame'), tone: 'no' };
  if (k !== null) return { text: v.tr('sCaesar', { k }), tone: 'info' };
  const n = fixedLetters(s.alphabet);
  return { text: v.tr(n === 0 ? 'sMixed' : n === 1 ? 'sMixedFix1' : 'sMixedFix', { n }), tone: 'ok' };
}

/** Satz zum häufigsten Buchstaben: gleicher Buchstabe, gleicher Geheimbuchstabe. */
export function frequentText(v: Tr, s: SubState): string {
  const f = mostFrequent(s.msg.text);
  if (!f || f.count < 2) return v.tr('sFewLetters');
  return v.tr(f.tie ? 'sFrequentTie' : 'sFrequent', { p: f.letter, n: f.count, c: substitute(f.letter, s.alphabet) });
}

export function drawSub(v: View, r: Rect, s: SubState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 16;
  const sw = swatch(v, x, y, v.tr('plain'), plainColor(v));
  swatch(v, x + sw + 18, y, v.tr('cipher'), cipherColor(v));
  if (!v.compact) text(v, v.tr('sHow'), x + w, y, { size: 12.5, color: v.th.muted, align: 'right' });
  y += 10;
  const cols = v.compact ? 7 : 13;
  const cw = w / cols;
  const ch = v.compact ? 25 : 30;
  for (let i = 0; i < 26; i++) {
    const cx = x + (i % cols) * cw;
    const cy = y + Math.floor(i / cols) * (2 * ch + 7);
    const on = s.picked === i;
    letterCell(v, { x: cx, y: cy, w: cw, h: ch }, ALPHABET[i]!, { color: plainColor(v), size: 15, strong: on });
    letterCell(v, { x: cx, y: cy + ch, w: cw, h: ch }, s.alphabet[i]!, { color: cipherColor(v), size: 15, strong: on, mark: s.alphabet[i] === ALPHABET[i] });
    v.hit(`sub${i}`, { x: cx, y: cy, w: cw, h: 2 * ch }, v.tr('sCell', { p: ALPHABET[i]!, c: s.alphabet[i]! }));
  }
  y += Math.ceil(26 / cols) * (2 * ch + 7) + 4;
  const m = subMessage(v, s);
  y += banner(v, x, y, w, m.text, m.tone, v.compact ? 50 : 0) + 12;
  const f = mostFrequent(s.msg.text);
  const freq = s.hidden ? v.tr('guess') : frequentText(v, s);
  const wide = !v.compact;
  const tw = wide ? 190 : 0;
  const pw = w - (tw ? tw + 18 : 0);
  const room = r.h - y - 48;
  const out = substitute(s.msg.text, s.alphabet);
  const h = drawPairs(v, x, y, pw, room, s.msg.text, out, { pos: s.hidden ? 0 : s.msg.text.length, top: plainColor(v), bottom: cipherColor(v), highlight: f && f.count > 1 ? f.letter : null });
  if (tw) drawTile(v, { x: x + pw + 18, y, w: tw, h: Math.min(r.h - y - 8, 190) }, 'buchstaben', v.tr('capTiles'));
  y += h + 8;
  paragraph(v, freq, x, y, pw, { size: 13, color: v.th.muted, maxLines: Math.max(1, Math.floor((r.h - y - 2) / 17)) });
}
