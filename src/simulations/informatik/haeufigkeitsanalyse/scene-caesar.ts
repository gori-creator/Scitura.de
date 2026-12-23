/**
 * Ansicht „Caesar knacken“: Die Säulen des Geheimtexts werden um den Schlüssel
 * verschoben, bis sie zur Sprache passen. Unten der Abstand für alle Schlüssel.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { ALPHABET, caesar, mod } from '../../../sim-core/info';
import { chip, heading, paragraph, text, type View } from './common';
import { bestShift, reference, shares, shiftDistances, type Lang } from './model';
import { banner, barChart, cipherColor, legend, textBlock, textColor, type Tone } from './parts';
import { drawTile } from './tiles';

export interface CaesarState {
  cipher: string;
  lang: Lang;
  /** Verschiebung 0 bis 25. */
  k: number;
  /** Lösung eines Rätsels oder `null` bei eigenem Geheimtext. */
  answer: number | null;
  hidden: boolean;
}

type Tr = Pick<View, 'tr' | 'fmt'>;

export function caesarMessage(v: Tr, s: CaesarState): { text: string; tone: Tone } {
  if (s.hidden) return { text: v.tr('cDistHidden'), tone: 'info' };
  const best = bestShift(s.cipher, s.lang);
  if (s.answer !== null && s.k === s.answer) return { text: v.tr('cGood', { k: s.k }), tone: 'ok' };
  return { text: `${v.tr('cValue', { k: s.k, d: v.fmt.num(shiftDistances(s.cipher, s.lang)[s.k]!, 1) })}. ${s.k === best ? v.tr('cBest', { k: best }) : v.tr('cNot')}`, tone: s.k === best ? 'ok' : 'info' };
}

/** Säulen: Klarbuchstabe x, darunter der Geheimbuchstabe x + k. */
export function shiftedShares(cipher: string, k: number): number[] {
  const sh = shares(cipher);
  return Array.from({ length: 26 }, (_, x) => sh[mod(x + k)]!);
}

function distStrip(v: View, r: Rect, s: CaesarState): void {
  const g = v.g;
  heading(v, v.tr(s.hidden ? 'cDistHidden' : 'cDist'), r.x, r.y + 12);
  const d = shiftDistances(s.cipher, s.lang);
  const best = bestShift(s.cipher, s.lang);
  const max = Math.max(...d, 1);
  const cw = r.w / 26;
  const top = r.y + 20;
  const h = Math.max(20, r.h - 38);
  for (let k = 0; k < 26; k++) {
    const x = r.x + k * cw;
    const on = k === s.k;
    g.save();
    g.fillStyle = withAlpha(v.th.text, on ? 0.14 : 0.05);
    g.fillRect(x + 1, top, cw - 2, h);
    if (!s.hidden) {
      const bh = Math.max(2, (h * Math.sqrt(d[k]!)) / Math.sqrt(max));
      g.fillStyle = k === best ? v.th.series[2]! : withAlpha(v.th.series[4]!, on ? 1 : 0.65);
      g.fillRect(x + 2, top + h - bh, Math.max(1, cw - 4), bh);
    }
    if (on) {
      g.strokeStyle = v.th.text;
      g.lineWidth = 2;
      g.strokeRect(x + 1, top, cw - 2, h);
    }
    g.restore();
    if (k % 5 === 0) text(v, String(k), x + cw / 2, top + h + 14, { size: 11, align: 'center', color: v.th.muted });
    v.hit(`k${k}`, { x, y: top, w: cw, h: h + 16 }, v.tr('cKeyTap', { k }));
  }
}

export function drawCaesar(v: View, r: Rect, s: CaesarState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 6;
  heading(v, v.tr('cCipher'), x, y + 12, cipherColor(v));
  y += 18;
  y += textBlock(v, x, y, w, s.cipher, cipherColor(v), { size: v.compact ? 13 : 14, maxLines: v.compact ? 3 : 2 }) + 6;

  const btn = v.compact ? 52 : 64;
  const msg = caesarMessage(v, s);
  chip(v, { x, y, w: btn, h: 44 }, v.tr('cLeft'), { size: 15 });
  v.hit('sl', { x, y, w: btn, h: 44 }, v.tr('cLeftSay'));
  chip(v, { x: x + w - btn, y, w: btn, h: 44 }, v.tr('cRight'), { size: 15 });
  v.hit('sr', { x: x + w - btn, y, w: btn, h: 44 }, v.tr('cRightSay'));
  text(v, v.tr('cShift', { k: s.k }), x + w / 2, y + 17, { size: 17, weight: 700, align: 'center', base: 'middle' });
  text(v, `${ALPHABET[s.k]} → A`, x + w / 2, y + 36, { size: 12.5, align: 'center', base: 'middle', mono: true, color: v.th.muted });
  y += 52;

  const rest = r.h - y - 8;
  const chartH = v.compact ? Math.min(250, rest * 0.34) : Math.max(130, rest - 228);
  const lh = legend(v, x, y, w, v.tr('legCipher'), cipherColor(v), v.tr('legRef', { lang: v.tr(s.lang) }));
  if (!v.compact) text(v, v.tr('cLetterRows'), x + w, y + 13, { size: 12, align: 'right', color: v.th.muted });
  barChart(v, { x, y: y + lh, w, h: chartH }, {
    values: shiftedShares(s.cipher, s.k),
    marks: reference(s.lang),
    labels: [...ALPHABET],
    labels2: [...ALPHABET].map((_, i) => ALPHABET[mod(i + s.k)]!),
    color: cipherColor(v),
  });
  y += lh + chartH + 4;
  if (v.compact) {
    paragraph(v, v.tr('cLetterRows'), x, y, w, { size: 12, color: v.th.muted, maxLines: 1 });
    y += 20;
  }
  distStrip(v, { x, y, w, h: v.compact ? 96 : 60 }, s);
  y += v.compact ? 100 : 64;
  y += banner(v, x, y, w, msg.text, msg.tone, v.compact ? 54 : 0) + 8;

  const textW = !v.compact && w >= 560 ? w - 190 : w;
  heading(v, v.tr('cPlain', { k: s.k }), x, y + 12, textColor(v));
  y += 18;
  const lines = Math.max(1, Math.min(v.compact ? 4 : 2, Math.floor((r.h - y - 18) / 20)));
  const bh = textBlock(v, x, y, textW, caesar(s.cipher, -s.k), textColor(v), { size: v.compact ? 13 : 14, maxLines: lines });
  if (textW < w && r.h - y > 70) drawTile(v, { x: x + textW + 12, y: y - 14, w: w - textW - 12, h: Math.min(140, r.h - y + 8) }, 'bund', '');
  y += bh + 6;
  const free = r.h - y - 6;
  if (free >= 36) paragraph(v, v.tr('cExplain'), x, y, textW, { size: 12, color: v.th.muted, maxLines: 2 });
  if (v.compact && free >= 150) drawTile(v, { x, y: y + 44, w, h: Math.min(free - 50, 130) }, 'bund', '');
}
