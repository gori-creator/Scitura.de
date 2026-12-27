/** Ansicht „Irrtümer“: sechs Behauptungen, jede mit gerechnetem Gegenbeispiel. */
import type { Rect } from '../../../sim-core';
import { banner, box, chips, line, paragraph, text, title, type Message, type Tv, type View } from './common';
import { decrypt, encrypt, hex4, meanChange, MAX_ROUNDS, modeResult, type ModeResult } from './model';
import { meanChart, tableHeight } from './parts';
import { countText } from './scene-key';
import { linearBlock } from './scene-mix';
import { pictureRow } from './scene-mode';
import { shown } from './scene-round';
import { photos, type Photo } from './tiles';

export const MYTHS = 6;
export interface MythState {
  which: number;
  hidden: boolean;
}

/** Feste Werte der Gegenbeispiele. */
export const DEMO = { block: 0x4869, key: 0xcdd6, wrong: 0xcdd7, rounds: 4, a: 0x4869, b: 0x1234, c: 0xf0a5, iv: 0x5c1b, tamper: 41 } as const;

export function kerckhoffs(): { cipher: number; right: number; wrong: number } {
  const cipher = encrypt(DEMO.block, DEMO.key, DEMO.rounds);
  return { cipher, right: decrypt(cipher, DEMO.key, DEMO.rounds), wrong: decrypt(cipher, DEMO.wrong, DEMO.rounds) };
}
export const ecbDemo = (): ModeResult => modeResult('schloss', DEMO.key, DEMO.rounds, 'ecb', 0);
export const tamperDemo = (): ModeResult => modeResult('haus', DEMO.key, DEMO.rounds, 'ctr', DEMO.iv, DEMO.tamper);

export function mythMessage(v: Tv, s: MythState): Message {
  const claim = v.tr(`claim${s.which}`);
  return { text: s.hidden ? claim : `${claim} ${v.tr('iWrong')} ${v.tr(`truth${s.which}`)}`, tone: 'info' };
}

const PHOTOS: Record<number, Photo[]> = {
  1: [{ key: 'schluessel', caption: 'pKeys' }, { key: 'kiste', caption: 'pBox' }],
  2: [{ key: 'teig', caption: 'pDough' }, { key: 'mixer', caption: 'pMixer' }],
  3: [{ key: 'zahlenschloss', caption: 'pCombo' }, { key: 'tresor', caption: 'pSafe' }],
  4: [{ key: 'puzzle', caption: 'pPuzzle' }, { key: 'lupe', caption: 'pLens' }],
  5: [{ key: 'wuerfel', caption: 'pDice' }, { key: 'lupe', caption: 'pLens' }],
  6: [{ key: 'brief', caption: 'pLetter' }, { key: 'siegel', caption: 'pSeal' }],
};

export function drawMyths(v: View, r: Rect, s: MythState): void {
  const w = r.w - 16;
  const narrow = r.w < 620;
  let y = title(v, v.tr('iTitle'), r.w) + 2;
  y += chips(
    v,
    8,
    y,
    w,
    Array.from({ length: MYTHS }, (_, i) => ({ id: `ir-${i + 1}`, label: v.tr(`short${i + 1}`), active: i + 1 === s.which, aria: v.tr(`claim${i + 1}`) })),
    3,
    narrow ? 38 : 30,
  );
  y += banner(v, 8, y, w, { text: `${v.tr('iClaim')} ${v.tr(`claim${s.which}`)}`, tone: 'no' }) + 8;
  const tw = Math.min(w, 560);
  const x = 8 + (w - tw) / 2;
  if (s.which === 1) {
    const k = kerckhoffs();
    const q = (n: number) => (s.hidden ? '?' : shown(v.lang, n));
    const rows = [
      [v.tr('i1Plain'), shown(v.lang, DEMO.block)],
      [v.tr('i1Cipher'), q(k.cipher)],
      [v.tr('i1Right', { k: hex4(DEMO.key) }), q(k.right)],
      [v.tr('i1Wrong', { k: hex4(DEMO.wrong) }), q(k.wrong)],
    ];
    rows.forEach(([a, b], i) => {
      box(v, { x, y, w: tw, h: 46 }, i === 3 ? { stroke: v.th.series[1], width: 2, dash: [5, 3] } : {});
      line(v, a!, x + 10, y + 18, tw - 20, { size: 12.5, color: v.th.muted });
      line(v, b!, x + 10, y + 38, tw - 20, { size: 15, weight: 700 });
      y += 52;
    });
  } else if (s.which === 2) {
    const h = narrow ? 200 : 230;
    meanChart(v, { x, y, w: tw, h }, Array.from({ length: MAX_ROUNDS }, (_, i) => (s.hidden ? null : meanChange(i + 1, 'text'))), 4, false);
    y += h + 6;
    if (!s.hidden) y += paragraph(v, v.tr('i2Keys'), x, y, tw, { size: 14, weight: 700 }) + 6;
  } else if (s.which === 3) {
    for (const bits of [16, 32]) {
      box(v, { x, y, w: tw, h: 46 });
      text(v, v.tr('i3Bits', { n: bits }), x + 10, y + 28, { size: 15, weight: 700 });
      line(v, v.tr('i3Keys', { k: s.hidden && bits === 32 ? '?' : countText(v, bits) }), x + tw - 10, y + 28, tw - 90, { size: 15, align: 'right' });
      y += 52;
    }
    // 2^32 / 2^16 = 2^16
    if (!s.hidden) y += paragraph(v, v.tr('i3Factor', { n: countText(v, 16) }), x, y, tw, { size: 16, weight: 700 }) + 6;
  } else if (s.which === 4 || s.which === 6) {
    const result = s.which === 4 ? ecbDemo() : tamperDemo();
    y += pictureRow(v, 8, y, w, narrow ? 300 : 250, result, { tamper: s.which === 6 ? DEMO.tamper : 0, hidden: s.hidden }, narrow) + 8;
  } else {
    if (y + tableHeight(4, 21) < r.h) y += linearBlock(v, x, y, tw, { a: DEMO.a, b: DEMO.b, c: DEMO.c, key: DEMO.key, rounds: DEMO.rounds, variant: 'nosub', hidden: s.hidden }) + 8;
  }
  y += banner(v, 8, y, w, s.hidden ? { text: v.tr('guess'), tone: 'info' } : { text: v.tr(`truth${s.which}`), tone: 'ok' }) + 8;
  // Verdeckt: Diese Unterschriften verraten die Antwort
  photos(v, 8, y, w, r.h - 8, PHOTOS[s.which]!.filter((x) => !s.hidden || !['schluessel', 'puzzle', 'siegel'].includes(x.key)), 180);
}
