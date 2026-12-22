/**
 * Ansicht „Knacken“: Brute Force. Alle 25 Schlüssel stehen in einer Liste;
 * ein Schlüssel nach dem anderen (oder alle auf einmal) wird ausprobiert.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { KeyGuess } from '../../../sim-core/info';
import { chip, heading, text, type View } from './common';
import { keyLetter } from './model';
import { banner, cipherBlock, cipherColor, plainColor, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface CrackState {
  cipher: string;
  guesses: KeyGuess[];
  /** Gerade gewählter Schlüssel 1 … 25. */
  key: number;
  tried: ReadonlySet<number>;
  /** Balken: Ähnlichkeit mit der Sprache. */
  hint: boolean;
  /** Schlüssel des Rätsels oder `null` bei eigenem Geheimtext. */
  answer: number | null;
  verdict: 'ok' | 'wrong' | null;
}

type Tr = Pick<View, 'tr'>;

/** Schlüssel mit der kleinsten Abweichung von der Sprache. */
export const bestGuess = (g: readonly KeyGuess[]): KeyGuess => g.reduce((a, b) => (b.distance < a.distance ? b : a));

export function crackMessage(v: Tr, s: CrackState): { text: string; tone: Tone } {
  if (s.verdict === 'ok') return { text: v.tr('cOk', { k: s.key, c: keyLetter(s.key), n: s.tried.size }), tone: 'ok' };
  if (s.verdict === 'wrong') return { text: v.tr('cNo', { k: s.key }), tone: 'no' };
  if (s.tried.size >= 25) return { text: v.tr(s.answer === null ? 'cAllOwn' : 'cAll'), tone: 'info' };
  return { text: v.tr(s.answer === null ? 'cTriedOwn' : 'cTried', { n: s.tried.size, k: s.key }), tone: 'info' };
}

/** Text auf die Breite kürzen. */
function fit(v: View, t: string, w: number, size: number): string {
  const g = v.g;
  g.save();
  g.font = `400 ${size}px ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`;
  const cw = g.measureText('M').width;
  g.restore();
  const n = Math.floor(w / cw);
  return t.length <= n ? t : `${t.slice(0, Math.max(1, n - 1))}…`;
}

function row(v: View, s: CrackState, g: KeyGuess, r: Rect, min: number): void {
  const c = v.g;
  const active = g.key === s.key;
  const seen = s.tried.has(g.key);
  const right = s.verdict === 'ok' && active;
  const col = right ? v.th.series[2]! : plainColor(v);
  c.save();
  roundRect(c, r.x, r.y + 1, r.w, r.h - 2, 5);
  c.fillStyle = active ? withAlpha(col, v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.025);
  c.fill();
  if (active) {
    c.strokeStyle = col;
    c.lineWidth = 2;
    c.stroke();
  }
  c.restore();
  const my = r.y + r.h / 2;
  text(v, String(g.key), r.x + 24, my, { size: 13, weight: 700, align: 'right', base: 'middle' });
  text(v, keyLetter(g.key), r.x + 38, my, { size: 11.5, align: 'center', base: 'middle', color: v.th.muted });
  const bar = s.hint ? 44 : 0;
  const size = v.compact ? 13.5 : 12.5;
  text(v, seen ? fit(v, g.text, r.w - 58 - bar, size) : '· · ·', r.x + 50, my, { size, mono: true, base: 'middle', weight: active ? 700 : 400, color: seen ? v.th.text : v.th.muted });
  if (s.hint && seen) {
    const share = Math.sqrt(min / Math.max(min, g.distance, 1e-9));
    const bx = r.x + r.w - 44;
    c.save();
    c.fillStyle = withAlpha(v.th.text, 0.1);
    c.fillRect(bx, my - 4, 38, 8);
    c.fillStyle = v.th.series[4]!;
    c.fillRect(bx, my - 4, Math.max(2, 38 * share), 8);
    c.restore();
  }
  v.hit(`key${g.key}`, r, seen ? v.tr('cRowSeen', { k: g.key, t: g.text }) : v.tr('cRow', { k: g.key }));
}

export function drawCrack(v: View, r: Rect, s: CrackState): void {
  const min = bestGuess(s.guesses).distance;
  const now = s.guesses[s.key - 1]!;
  const seen = s.tried.has(s.key);
  const msg = crackMessage(v, s);
  if (v.compact) {
    const x = 8;
    const w = r.w - 16;
    let y = 4;
    heading(v, v.tr(s.hint ? 'cipher' : 'cCipher'), x, y + 12, cipherColor(v));
    if (s.hint) text(v, v.tr('cHintLegend'), x + w, y + 12, { size: 11, weight: 600, align: 'right', color: v.th.series[4]! });
    y += 18;
    y += cipherBlock(v, x, y, w, s.cipher, cipherColor(v), { size: 13.5, maxLines: 3 }) + 6;
    heading(v, v.tr('cPlain', { k: s.key }), x, y + 12, plainColor(v));
    y += 18;
    y += cipherBlock(v, x, y, w, seen ? now.text : '· · ·', plainColor(v), { size: 13.5, maxLines: 3 }) + 8;
    y += banner(v, x, y, w, msg.text, msg.tone, 50) + 8;
    // Seiten zu je 7 Schlüsseln, damit die Zeilen groß genug zum Antippen sind
    const page = Math.floor((s.key - 1) / 7);
    const pw = (w - 18) / 4;
    for (let p = 0; p < 4; p++) {
      const a = p * 7 + 1;
      const b = Math.min(25, a + 6);
      const pr: Rect = { x: x + p * (pw + 6), y, w: pw, h: 46 };
      chip(v, pr, `${a}–${b}`, { active: p === page });
      v.hit(`page${a}`, pr, v.tr('cPage', { a, b }));
    }
    y += 52;
    const rh = Math.min(48, (r.h - y - 4) / 7);
    s.guesses.slice(page * 7, page * 7 + 7).forEach((g, i) => row(v, s, g, { x, y: y + i * rh, w, h: rh }, min));
    return;
  }
  const lw = Math.round(r.w * 0.64);
  const colW = (lw - 8 - 10) / 2;
  text(v, v.tr('cList'), 8, 24, { size: 14.5, weight: 700 });
  if (s.hint) text(v, v.tr('cHintLegend'), lw, 24, { size: 11.5, color: v.th.series[4]!, align: 'right', weight: 600 });
  const top = 36;
  const rh = (r.h - top - 8) / 13;
  s.guesses.forEach((g, i) => row(v, s, g, { x: 8 + (i >= 13 ? colW + 10 : 0), y: top + (i % 13) * rh, w: colW, h: rh }, min));
  const x = lw + 18;
  const w = r.w - x - 8;
  let y = 10;
  heading(v, v.tr('cCipher'), x, y + 12, cipherColor(v));
  y += 20;
  y += cipherBlock(v, x, y, w, s.cipher, cipherColor(v), { size: 14, maxLines: 4 }) + 10;
  heading(v, v.tr('cPlain', { k: s.key }), x, y + 12, plainColor(v));
  y += 20;
  y += cipherBlock(v, x, y, w, seen ? now.text : '· · ·', plainColor(v), { size: 14, maxLines: 4 }) + 12;
  y += banner(v, x, y, w, msg.text, msg.tone, 50) + 12;
  const rest = r.h - y - 10;
  if (rest > 80) drawTile(v, { x, y, w, h: Math.min(190, rest) }, s.hint ? 'lupe' : 'bund', rest > 130 ? v.tr(s.hint ? 'capLens' : 'capBunch') : '');
}
