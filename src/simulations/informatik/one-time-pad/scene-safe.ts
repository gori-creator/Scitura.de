/**
 * Ansicht „Warum sicher?“: zu einem Geheimtext passt jede Nachricht gleicher
 * Länge (jeweils mit eigenem Schlüssel), Vergleich mit Caesar und die
 * Bedingungen samt Schlüsselverteilung.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bruteForce, caesar, fill } from '../../../sim-core/info';
import { card, chip, heading, measure, paragraph, quoted, text, valueBox, type Lang, type View } from './common';
import { CANDIDATES, CAND_LENGTH, bytesOf, grouped, hex, keyCount, keyFor, secretCipher, textOf, toAscii, xorBytes } from './model';
import { drawTile, type ImageKey } from './tiles';

export type Topic = 'alle' | 'caesar' | 'bed';
export type Condition = 'zufall' | 'laenge' | 'einmal' | 'geheim' | 'transport';
export const CONDITION_IDS: readonly Condition[] = ['zufall', 'laenge', 'einmal', 'geheim', 'transport'];
export type Volume = 'sms' | 'foto' | 'film';
export const VOLUMES: Record<Volume, number> = { sms: 160, foto: 3_000_000, film: 4_000_000_000 };

export interface SafeState {
  topic: Topic;
  /** Gewählte Beispielnachricht (1 … 6, 7 = eigene). */
  ca: number;
  own: string;
  seed: number;
  bd: Condition;
  vl: Volume;
  hidden: boolean;
  lang: Lang;
}

/** Caesar-Schlüssel im Vergleich. */
export const CAESAR_KEY = 3;

/** Eigene Nachricht, nur wenn sie genau die richtige Länge hat. */
export function ownCandidate(input: string): string | null {
  const s = toAscii(input, 40);
  return s.length === CAND_LENGTH ? s : null;
}

export function candidates(s: Pick<SafeState, 'own' | 'lang'>): string[] {
  const own = ownCandidate(s.own);
  return own ? [...CANDIDATES[s.lang], own] : [...CANDIDATES[s.lang]];
}

export function chosen(s: SafeState): { index: number; text: string; cipher: number[]; key: number[] } {
  const list = candidates(s);
  const index = Math.min(list.length - 1, Math.max(0, Math.round(s.ca) - 1));
  const cipher = secretCipher(s.lang, s.seed);
  return { index, text: list[index]!, cipher, key: keyFor(cipher, bytesOf(list[index]!)) };
}

/** Größe in B, kB, MB, GB (1 kB = 1000 B). */
export function bytesText(n: number, num: (x: number) => string): string {
  if (n < 1000) return `${num(n)} B`;
  if (n < 1e6) return `${num(n / 1000)} kB`;
  if (n < 1e9) return `${num(n / 1e6)} MB`;
  return `${num(n / 1e9)} GB`;
}

export function safeMessage(v: Pick<View, 'tr'>, s: SafeState): string {
  if (s.topic === 'alle') {
    const c = chosen(s);
    return s.hidden ? v.tr('sHidden') : fill(v.tr('sFits'), { m: c.text });
  }
  if (s.topic === 'caesar') return v.tr('sCaesarSay');
  return v.tr(`bd_${s.bd}`);
}

function drawAll(v: View, r: Rect, s: SafeState): void {
  const th = v.th;
  const wide = r.w >= 600;
  const pad = 8;
  const x0 = r.x + pad;
  const full = r.w - 2 * pad;
  const list = candidates(s);
  const c = chosen(s);
  let y = r.y + pad;
  valueBox(v, { x: x0, y, w: full, h: 56 }, v.tr('sCipher'), c.cipher.map(hex).join(' '), { accent: th.series[4]!, size: wide ? 18 : 13.5 });
  y += 64;
  heading(v, v.tr('sChoose'), x0, y + 12);
  y += 20;
  const cols = wide ? 2 : 1;
  const rowH = wide ? 46 : 34;
  const cw = (full - (cols - 1) * 8) / cols;
  list.forEach((m, i) => {
    const rect: Rect = { x: x0 + (i % cols) * (cw + 8), y: y + Math.floor(i / cols) * (rowH + 5), w: cw, h: rowH };
    const active = i === c.index;
    chip(v, rect, '', { active });
    const key = keyFor(c.cipher, bytesOf(m)).map(hex).join('');
    const label = quoted(v.lang, m);
    text(v, label, rect.x + 8, rect.y + (wide ? 18 : rect.h / 2), { size: 13, weight: 700, mono: true, base: wide ? 'alphabetic' : 'middle' });
    const keyText = s.hidden ? '?' : `${v.tr('sKeyShort')} ${key}`;
    if (wide) text(v, keyText, rect.x + 8, rect.y + 36, { size: 12, mono: true, color: th.muted });
    else {
      const lw = measure(v, label, 13, 700, true);
      const room = rect.w - lw - 44;
      const short = s.hidden ? '?' : measure(v, key, 11, 400, true) <= room ? key : `${key.slice(0, 8)}…`;
      text(v, short, rect.x + rect.w - 24, rect.y + rect.h / 2, { size: 11, mono: true, color: th.muted, align: 'right', base: 'middle' });
    }
    if (!s.hidden) text(v, '✓', rect.x + rect.w - 12, rect.y + (wide ? 17 : rect.h / 2), { size: 15, weight: 700, color: th.series[2]!, align: 'center', base: wide ? 'alphabetic' : 'middle' });
    v.hit(`cand${i + 1}`, rect, fill(v.tr('sCandSay'), { m }));
  });
  y += Math.ceil(list.length / cols) * (rowH + 5) + 6;

  // Nachrechnen: C ⊕ K = P
  const labelW = wide ? 110 : 64;
  const colW = (full - labelW) / CAND_LENGTH;
  const rows: [string, string[], string][] = [
    [v.tr('pCipher'), c.cipher.map(hex), th.series[4]!],
    [v.tr('sKeyRow'), s.hidden ? c.key.map(() => '?') : c.key.map(hex), th.series[3]!],
    [v.tr('pPlain'), Array.from(c.text, (ch) => (ch === ' ' ? '␣' : ch)), th.series[0]!],
  ];
  heading(v, v.tr('sProof'), x0, y + 12);
  y += 18;
  const lh = wide ? 26 : 23;
  rows.forEach(([name, cells, color], k) => {
    const yy = y + k * lh;
    text(v, name, x0, yy + lh / 2, { size: 12, weight: 700, color, base: 'middle' });
    cells.forEach((t, i) => text(v, t, x0 + labelW + colW * (i + 0.5), yy + lh / 2 + 1, { size: wide ? 14 : 13, mono: true, weight: k === 2 ? 700 : 400, align: 'center', base: 'middle' }));
    v.g.fillStyle = withAlpha(th.text, 0.14);
    v.g.fillRect(x0, yy + lh - 1, full, 1);
  });
  y += 3 * lh + 8;
  const count = grouped(keyCount(CAND_LENGTH));
  const rest = r.y + r.h - pad - y;
  const note = fill(v.tr('sCount'), { n: count });
  const used = paragraph(v, note, x0, y, wide && rest > 120 ? full * 0.68 : full, { size: wide ? 13.5 : 12.5, maxLines: wide ? 6 : 7 });
  y += used + 4;
  if (wide && rest > 120) {
    drawTile(v, { x: x0 + full * 0.7, y: y - used - 4, w: full * 0.3, h: rest }, 'bund', v.tr('sPhotoKeys'));
  } else if (r.y + r.h - pad - y > 110) drawTile(v, { x: x0, y, w: full, h: r.y + r.h - pad - y }, 'bund', v.tr('sPhotoKeys'));
}

function drawCaesar(v: View, r: Rect, s: SafeState): void {
  const th = v.th;
  const g = v.g;
  const wide = r.w >= 600;
  const pad = 8;
  const x0 = r.x + pad;
  const full = r.w - 2 * pad;
  const word = CANDIDATES[s.lang][0]!;
  const cipherC = caesar(word, CAESAR_KEY);
  const guesses = bruteForce(cipherC, s.lang);
  const leftW = wide ? full * 0.46 : full;
  let y = r.y + pad;

  // One-Time-Pad: alle Nachrichten möglich
  const otpCipher = secretCipher(s.lang, s.seed);
  card(v, { x: x0, y, w: leftW, h: wide ? r.h - 2 * pad : 176 }, th.series[2]!);
  text(v, v.tr('sOtp'), x0 + 10, y + 18, { size: 13.5, weight: 700, color: th.series[2]! });
  let yy = y + 26;
  text(v, otpCipher.map(hex).join(' '), x0 + 10, yy + 12, { size: wide ? 13 : 12.5, mono: true });
  yy += 20;
  const shown = wide ? CANDIDATES[s.lang] : CANDIDATES[s.lang].slice(0, 5);
  shown.forEach((m) => {
    text(v, quoted(v.lang, m), x0 + 14, yy + 13, { size: 13, mono: true });
    text(v, v.tr('sFitsShort'), x0 + leftW - 12, yy + 13, { size: 12, color: th.series[2]!, align: 'right', weight: 700 });
    yy += wide ? 24 : 20;
  });
  if (wide) {
    yy += paragraph(v, v.tr('sOtpNote'), x0 + 10, yy + 6, leftW - 20, { size: 13 }) + 12;
    const rest = r.y + r.h - pad - yy - 8;
    if (rest > 90) drawTile(v, { x: x0 + 10, y: yy, w: leftW - 20, h: rest }, 'muenze', v.tr('sPhotoCoin'));
  }

  // Caesar: nur ein Schlüssel ergibt Sinn
  const x = wide ? x0 + leftW + 12 : x0;
  const w = wide ? full - leftW - 12 : full;
  y = wide ? r.y + pad : y + 184;
  const bottom = r.y + r.h - pad;
  card(v, { x, y, w, h: bottom - y }, th.series[1]!);
  text(v, v.tr('sCaesar'), x + 10, y + 18, { size: 13.5, weight: 700, color: th.series[1]! });
  text(v, cipherC, x + 10, y + 36, { size: 13, mono: true });
  y += 44;
  const rows = 13;
  const noteH = 40;
  const rowH = Math.min(26, (bottom - y - noteH) / rows);
  const colW = (w - 12) / 2;
  guesses.forEach((q, i) => {
    const cx = x + 6 + (i < rows ? 0 : colW);
    const cy = y + (i % rows) * rowH;
    const right = q.key === CAESAR_KEY;
    if (right) {
      g.save();
      roundRect(g, cx, cy, colW - 4, rowH, 4);
      g.fillStyle = withAlpha(th.series[2]!, th.dark ? 0.3 : 0.18);
      g.fill();
      g.strokeStyle = th.series[2]!;
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();
    }
    const label = `${String(q.key).padStart(2, ' ')}  ${q.text}${right ? ' ✓' : ''}`;
    let size = Math.min(12.5, rowH - 3);
    while (size > 11 && measure(v, label, size, right ? 700 : 400, true) > colW - 8) size -= 0.5;
    text(v, label, cx + 4, cy + rowH / 2 + 1, { size, mono: true, base: 'middle', weight: right ? 700 : 400, color: right ? th.text : th.muted });
  });
  paragraph(v, v.tr('sCaesarNote'), x + 10, y + rows * rowH + 4, w - 20, { size: 12, color: th.muted, maxLines: 2 });
}

const CONDITION_PHOTO: Record<Condition, ImageKey> = { zufall: 'becher', laenge: 'abreissblock', einmal: 'block', geheim: 'brief', transport: 'koffer' };

function drawConditions(v: View, r: Rect, s: SafeState): void {
  const th = v.th;
  const wide = r.w >= 600;
  const pad = 8;
  const x0 = r.x + pad;
  const full = r.w - 2 * pad;
  let y = r.y + pad;
  heading(v, v.tr('sConditions'), x0, y + 12);
  y += 20;
  const cols = wide ? 5 : 2;
  const bw = (full - (cols - 1) * 6) / cols;
  const bh = wide ? 44 : 40;
  CONDITION_IDS.forEach((id, i) => {
    const last = !wide && i === CONDITION_IDS.length - 1;
    const rect: Rect = { x: x0 + (i % cols) * (bw + 6), y: y + Math.floor(i / cols) * (bh + 6), w: last ? full : bw, h: bh };
    chip(v, rect, v.tr(`bt_${id}`), { active: s.bd === id, size: 13 });
    v.hit(`bd-${id}`, rect, v.tr(`bt_${id}`));
  });
  y += Math.ceil(CONDITION_IDS.length / cols) * (bh + 6) + 6;
  const colW = wide ? full * 0.56 : full;
  y += paragraph(v, v.tr(`bd_${s.bd}`), x0, y, colW, { size: wide ? 15 : 13.5, weight: 500 }) + 10;
  const num = (n: number) => v.fmt.num(n, 1);
  const bytes = VOLUMES[s.vl];
  const boxTop = y;
  if (s.bd === 'transport') {
    (['sms', 'foto', 'film'] as const).forEach((id, i) => {
      const w = (colW - 12) / 3;
      const rect: Rect = { x: x0 + i * (w + 6), y, w, h: 38 };
      chip(v, rect, v.tr(`vl_${id}`), { active: s.vl === id, size: 12.5 });
      v.hit(`vl-${id}`, rect, v.tr(`vl_${id}`));
    });
    y += 46;
    valueBox(v, { x: x0, y, w: colW, h: 60 }, v.tr('sKeyNeeded'), bytesText(bytes, num), { accent: th.series[1]!, size: 20 });
    y += 68;
    y += paragraph(v, v.tr('sTransportNote'), x0, y, colW, { size: 12.5, color: th.muted }) + 8;
  } else {
    y += paragraph(v, v.tr(`bx_${s.bd}`), x0, y, colW, { size: 13, color: th.muted }) + 8;
  }
  y += paragraph(v, v.tr('pLength'), x0, y, colW, { size: 12.5, color: th.series[1]!, weight: 700 }) + 8;
  const bottom = r.y + r.h - pad;
  if (wide) drawTile(v, { x: x0 + colW + 14, y: boxTop, w: full - colW - 14, h: bottom - boxTop }, CONDITION_PHOTO[s.bd], v.tr(`bc_${s.bd}`));
  else if (bottom - y > 90) drawTile(v, { x: x0, y, w: full, h: bottom - y }, CONDITION_PHOTO[s.bd], v.tr(`bc_${s.bd}`));
}

export function drawSafe(v: View, r: Rect, s: SafeState): void {
  if (s.topic === 'alle') drawAll(v, r, s);
  else if (s.topic === 'caesar') drawCaesar(v, r, s);
  else drawConditions(v, r, s);
}

export const safeResult = (s: SafeState): string => {
  const c = chosen(s);
  return textOf(xorBytes(c.cipher, c.key));
};
