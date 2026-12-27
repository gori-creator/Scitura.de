/**
 * Ansicht „Irrtümer“: sechs verbreitete Fehlvorstellungen, jede mit einem
 * gerechneten Gegenbeispiel.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import type { SmallKeyPair } from '../../../sim-core/info';
import { banner, box, fitted, paragraph, text, title, wrap, type View } from './common';
import { photos, type Photo } from './fill-photos';
import { BLOCK_BYTES, cryptRun, equalE, equalPrimes, factorize, FILE_BYTES, rsaBlocks, superscript } from './model';

export const MYTHS = 6;

export interface MythState {
  key: SmallKeyPair;
  m: number;
  which: number;
  hidden: boolean;
}

type Tr = Pick<View, 'tr' | 'fmt'>;

/** Die Rechenzeilen des Gegenbeispiels. */
export function mythLines(v: Tr, s: MythState): string[] {
  const { key } = s;
  const h = s.hidden;
  const q = (x: number | string) => (h ? '?' : String(x));
  const run = cryptRun(key, s.m % key.n);
  switch (s.which) {
    case 1:
      return [v.tr('y1a', { m: run.m, e: key.e, n: key.n, c: q(run.c) }), v.tr('y1b', { c: q(run.c), se: superscript(key.e), e: key.e, n: key.n, w: q(run.wrong) }), v.tr(run.wrong === run.m ? 'y1lucky' : 'y1c', { w: q(run.wrong), m: run.m }), v.tr('y1d', { d: q(key.d), back: q(run.back) })];
    case 2: {
      const p = key.p > 3 ? Math.min(key.p, 23) : 11;
      const eq = equalPrimes(p, equalE(p));
      const small = factorize(3 * 97);
      return [v.tr('y2a', { p, n: eq.n, phi: eq.phiWrong, t: eq.phiTrue }), v.tr('y2b', { m: q(eq.example), got: q(eq.got), f: q(eq.failures), n: eq.n }), v.tr('y2c', { t: q(small.tries) })];
    }
    case 3:
      return [v.tr('y3a', { n: key.n, e: key.e }), v.tr('y3b'), v.tr('y3c', { p: q(key.p), qq: q(key.q), phi: q(key.phi), d: q(key.d) })];
    case 4:
      return [v.tr('y4a', { e: key.e, x: v.fmt.num(1 / key.e, 4) }), v.tr('y4b', { d: q(key.d) }), v.tr('y4c', { e: key.e, d: q(key.d), prod: q(v.fmt.num(key.e * key.d, 0)), k: q((key.e * key.d - 1) / key.phi), phi: q(key.phi) })];
    case 5: {
      const f = factorize(10007 * 10009);
      return [v.tr('y5a', { n: v.fmt.num(10007 * 10009, 0) }), v.tr('y5b', { t: q(v.fmt.num(f.tries, 0)) }), v.tr('y5c')];
    }
    default:
      return [v.tr('y6a', { mb: v.fmt.num(FILE_BYTES / 1e6, 0), b: BLOCK_BYTES }), v.tr('y6b', { k: q(v.fmt.num(rsaBlocks(FILE_BYTES), 0)) }), v.tr('y6c')];
  }
}

export function mythMessage(v: Tr, s: MythState): string {
  if (s.hidden) return `${v.tr(`myth${s.which}`)} ${v.tr('guess')}`;
  return `${v.tr(`myth${s.which}`)} ${v.tr('yWrong')} ${v.tr(`truth${s.which}`)}`;
}

const PHOTOS: Record<number, Photo[]> = {
  1: [
    { key: 'schloesser', caption: 'pPublic' },
    { key: 'briefkasten', caption: 'pBox' },
  ],
  2: [
    { key: 'zahnraeder', caption: 'pGears' },
    { key: 'lupe', caption: 'pLoupe' },
  ],
  3: [
    { key: 'briefkasten', caption: 'pBox' },
    { key: 'tresor', caption: 'pSafe' },
  ],
  4: [
    { key: 'rechner', caption: 'pCalc' },
    { key: 'zahlenschloss', caption: 'pCombo' },
  ],
  5: [
    { key: 'server', caption: 'pServer' },
    { key: 'rechner', caption: 'pCalc' },
  ],
  6: [
    { key: 'paket', caption: 'pHybrid' },
    { key: 'brief', caption: 'pLetter' },
  ],
};

export function drawMyths(v: View, r: Rect, s: MythState): void {
  const x = 8;
  const w = r.w - 16;
  let y = title(v, v.tr('yTitle'), x, w);
  const wide = !v.compact && w >= 560;
  const cols = wide ? 3 : 2;
  const cw = (w - (cols - 1) * 6) / cols;
  const ch = v.compact ? 44 : 46;
  for (let i = 1; i <= MYTHS; i++) {
    const cell: Rect = { x: x + ((i - 1) % cols) * (cw + 6), y: y + Math.floor((i - 1) / cols) * (ch + 6), w: cw, h: ch };
    const on = i === s.which;
    const col = v.th.series[0]!;
    box(v, cell, on ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.15), stroke: col, width: 2.5 } : {});
    const lines = wrap(v, v.tr(`short${i}`), cw - 16, 12.5, 700).slice(0, 2);
    lines.forEach((ln, k) => text(v, ln, cell.x + cw / 2, cell.y + ch / 2 + (k - (lines.length - 1) / 2) * 16, { size: 12.5, weight: 700, align: 'center', base: 'middle' }));
    v.hit(`ir${i}`, cell, v.tr(`myth${i}`));
  }
  y += Math.ceil(MYTHS / cols) * (ch + 6) + 4;
  y += banner(v, x, y, w, `${v.tr('yClaim')} ${v.tr(`myth${s.which}`)}`, s.hidden ? 'info' : 'bad') + 8;
  fitted(v, v.tr('yCheck'), x, y + 13, w, { size: 13, weight: 700, color: v.th.muted });
  y += 20;
  // Verdeckt nur der Ansatz: Die Folgezeilen würden schon sagen, dass die Behauptung falsch ist
  mythLines(v, s).slice(0, s.hidden ? 1 : undefined).forEach((line, i) => {
    text(v, `${i + 1}.`, x + 14, y + 14, { size: 13, align: 'right', color: v.th.muted });
    y += paragraph(v, line, x + 22, y, w - 22, { size: v.compact ? 13.5 : 14 }) + 6;
  });
  y += 2;
  y += (s.hidden ? banner(v, x, y, w, v.tr('guess'), 'info') : banner(v, x, y, w, v.tr(`truth${s.which}`), 'ok')) + 8;
  photos(v, x, y, w, r.h - 4, PHOTOS[s.which]!);
}
