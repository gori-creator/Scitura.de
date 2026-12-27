/**
 * Ansicht „One-Time-Pad“: Sender verschlüsselt, Empfänger entschlüsselt. Ein
 * gekipptes Bit im Geheimtext kippt genau dasselbe Bit im Klartext.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { bitCells, heading, measure, paragraph, text, valueBox, type View } from './common';
import { bitText, byteBits, charOf, hex, textOf, type Padded } from './model';
import { drawTile } from './tiles';

export interface PadState {
  p: Padded;
  seed: number;
  dir: 'ver' | 'ent';
  /** Ausgewähltes Zeichen (0 = erstes). */
  sel: number;
  /** Bereits übersetzte Zeichen. */
  pos: number;
  hidden: boolean;
}

export function padMessage(v: Pick<View, 'tr'>, s: PadState): string {
  const { p } = s;
  if (s.hidden) return v.tr('pHidden');
  if (s.pos < p.plain.length) return fill(v.tr(s.dir === 'ver' ? 'pStepVer' : 'pStepEnt'), { n: s.pos, m: p.plain.length });
  if (s.dir === 'ver') return v.tr('pDoneVer');
  if (!p.flipped) return v.tr('pDoneEnt');
  const i = Math.floor((p.flipped - 1) / 8);
  return fill(v.tr('pTampered'), { a: charOf(p.plain[i]!), b: charOf(p.decrypted[i]!), n: i + 1 });
}

export function drawPad(v: View, r: Rect, s: PadState): void {
  const { p, dir } = s;
  const th = v.th;
  const g = v.g;
  const wide = r.w >= 600;
  const pad = 8;
  const x0 = r.x + pad;
  const tableW = wide ? Math.min(560, r.w * 0.64) : r.w - 2 * pad;
  const size = wide ? 14 : 12.5;
  let y = r.y + pad;
  text(v, v.tr(dir === 'ver' ? 'pSender' : 'pReceiver'), x0, y + 14, { size: wide ? 16 : 14.5, weight: 700, color: th.series[0]! });
  y += 20;
  y += paragraph(v, fill(v.tr('pSeed'), { s: s.seed }), x0, y, tableW, { size: 12, color: th.muted, maxLines: 2 }) + 4;

  // Spalten: Nummer, Zeichen, drei Bitfolgen, Zeichen
  const cw = measure(v, '0000 0000', size, 400, true);
  const gap = Math.max(10, (tableW - 26 - 2 * 22 - 3 * cw) / 4);
  const cCh = x0 + 26 + 4;
  const cA = cCh + 14 + gap;
  const cB = cA + cw + gap;
  const cC = cB + cw + gap;
  const cOut = Math.min(x0 + tableW - 12, cC + cw + gap + 4);
  const head = dir === 'ver' ? [v.tr('pPlain'), v.tr('pKey'), v.tr('pCipher')] : [v.tr('pCipherIn'), v.tr('pKey'), v.tr('pPlain')];
  const headColors = dir === 'ver' ? [th.series[0]!, th.series[3]!, th.series[4]!] : [th.series[4]!, th.series[3]!, th.series[0]!];
  [cA, cB, cC].forEach((cx, i) => text(v, head[i]!, cx + cw / 2, y + 12, { size: 12, weight: 700, align: 'center', color: headColors[i]! }));
  text(v, '⊕', cB - gap / 2, y + 12, { size: 14, weight: 700, align: 'center' });
  text(v, '=', cC - gap / 2, y + 12, { size: 14, weight: 700, align: 'center' });
  y += 20;

  const n = p.plain.length;
  const buttons = dir === 'ent' ? (wide ? 92 : 104) : 0;
  const below = buttons + (wide ? 58 : 74);
  const rowH = Math.max(17, Math.min(wide ? 40 : 30, (r.y + r.h - pad - y - below) / n));
  for (let i = 0; i < n; i++) {
    const yy = y + i * rowH;
    const done = i < s.pos;
    const veiled = s.hidden || !done;
    const sel = dir === 'ent' && i === s.sel;
    const flippedHere = p.flipped > 0 && Math.floor((p.flipped - 1) / 8) === i;
    if (i % 2 === 0 || sel) {
      g.fillStyle = sel ? withAlpha(th.series[0]!, th.dark ? 0.24 : 0.13) : withAlpha(th.text, th.dark ? 0.05 : 0.03);
      g.fillRect(x0, yy, tableW, rowH);
    }
    const mid = yy + rowH / 2 + 1;
    const cell = (s2: string, cx: number, color?: string, weight: 400 | 700 = 400) => text(v, s2, cx, mid, { size, mono: true, base: 'middle', align: 'center', color, weight });
    cell(String(i + 1), x0 + 13, th.muted);
    const input = dir === 'ver' ? p.plain[i]! : p.received[i]!;
    const output = dir === 'ver' ? p.cipher[i]! : p.decrypted[i]!;
    cell(dir === 'ver' ? charOf(p.plain[i]!) : hex(p.received[i]!), cCh + 8, undefined, 700);
    cell(bitText(input), cA + cw / 2, flippedHere ? th.series[1]! : undefined, flippedHere ? 700 : 400);
    cell(bitText(p.key[i]!), cB + cw / 2);
    cell(veiled ? '·' : bitText(output), cC + cw / 2, flippedHere && dir === 'ent' ? th.series[1]! : undefined, flippedHere ? 700 : 400);
    cell(veiled ? '?' : dir === 'ver' ? hex(output) : charOf(output), cOut, flippedHere && dir === 'ent' ? th.series[1]! : th.text, 700);
    // Gekipptes Bit unterstreichen
    if (flippedHere && !veiled) {
      const bit = (p.flipped - 1) % 8;
      const one = cw / 9;
      const off = (bit + (bit >= 4 ? 1 : 0)) * one;
      g.fillStyle = th.series[1]!;
      g.fillRect(cA + off, mid + size / 2 + 1, one, 2);
      g.fillRect(cC + off, mid + size / 2 + 1, one, 2);
    }
    if (dir === 'ent') v.hit(`row${i}`, { x: x0, y: yy, w: tableW, h: rowH }, fill(v.tr('pRowSay'), { n: i + 1 }));
  }
  y += n * rowH + 8;

  if (dir === 'ent') {
    const sel = Math.min(n - 1, s.sel);
    text(v, fill(v.tr('pFlipTitle'), { n: sel + 1 }), x0, y + 11, { size: 12.5, weight: 700, color: th.muted });
    const flipAt = p.flipped > 0 && Math.floor((p.flipped - 1) / 8) === sel ? (p.flipped - 1) % 8 : -1;
    bitCells(v, { x: x0, y: y + 17, w: tableW, h: wide ? 40 : 46 }, byteBits(p.received[sel]!), {
      accent: th.series[4]!,
      flip: flipAt,
      hit: 'flip',
      label: (i) => fill(v.tr('pFlipSay'), { n: i + 1 }),
    });
    y += buttons - 30;
    text(v, v.tr('pFlipHow'), x0, y + 14, { size: 12, color: th.muted });
    y += 24;
  }
  // Verdeckt wäre die gesendete Nachricht schon die Lösung des Empfängers
  const sent = s.hidden && dir === 'ent' && !p.flipped ? '?' : textOf(p.plain);
  const got = s.hidden ? '?' : textOf(p.decrypted.slice(0, s.pos));
  const cipherText = s.hidden ? '?' : p.cipher.slice(0, s.pos).map(hex).join(' ') || '…';
  if (wide) {
    // Rechts: Nachricht, Ergebnis, Alltagsfotos
    const x = x0 + tableW + 14;
    const w = r.x + r.w - pad - x;
    let yy = r.y + pad;
    valueBox(v, { x, y: yy, w, h: 62 }, v.tr('pSent'), sent);
    yy += 70;
    if (dir === 'ver') valueBox(v, { x, y: yy, w, h: 62 }, v.tr('pCipherHex'), cipherText, { accent: th.series[4]!, size: 15 });
    else valueBox(v, { x, y: yy, w, h: 62 }, v.tr(p.flipped ? 'pGotFlipped' : 'pGot'), got, { accent: p.flipped ? th.series[1]! : th.series[2]! });
    yy += 72;
    const rest = r.y + r.h - pad - yy;
    const h = (rest - 8) / 2;
    if (h > 70) {
      drawTile(v, { x, y: yy, w, h }, 'wuerfel', v.tr('pPhotoDice'));
      drawTile(v, { x, y: yy + h + 8, w, h }, dir === 'ver' ? 'block' : 'umschlag', v.tr(dir === 'ver' ? 'pPhotoPad' : 'pPhotoMail'));
    } else if (rest > 70) drawTile(v, { x, y: yy, w, h: rest }, 'block', v.tr('pPhotoPad'));
    if (y + 40 < r.y + r.h) paragraph(v, v.tr('pLength'), x0, y, tableW, { size: 12, color: th.muted, maxLines: 2 });
  } else {
    if (dir === 'ent') valueBox(v, { x: x0, y, w: tableW, h: 56 }, v.tr(p.flipped ? 'pGotFlipped' : 'pGot'), got, { accent: p.flipped ? th.series[1]! : th.series[2]!, size: 16 });
    else valueBox(v, { x: x0, y, w: tableW, h: 56 }, v.tr('pCipherHex'), cipherText, { accent: th.series[4]!, size: 15 });
    y += 62;
    const rest = r.y + r.h - pad - y;
    if (rest > 100) {
      const w = (tableW - 8) / 2;
      drawTile(v, { x: x0, y, w, h: rest }, 'wuerfel', v.tr('pPhotoDice'));
      drawTile(v, { x: x0 + w + 8, y, w, h: rest }, 'block', v.tr('pPhotoPad'));
    } else if (rest > 20) {
      heading(v, v.tr('pLength'), x0, y + 14);
    }
  }
}

export const padResult = (s: PadState): string => (s.dir === 'ver' ? s.p.cipher.map(hex).join(' ') : textOf(s.p.decrypted));
