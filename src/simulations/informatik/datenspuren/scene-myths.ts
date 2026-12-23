/** Ansicht „Irrtümer“: sechs Behauptungen mit gerechnetem Gegenbeispiel. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, fitted, grid, paragraph, text, title, wrap, type View } from './common';
import { COPIES } from './model';
import { mythLines, MYTHS, MYTH_TEXTS } from './myths';
import { photos, type Photo } from './tiles';

export interface MythState {
  which: number;
  hidden: boolean;
}

type Tr = Pick<View, 'tr' | 'lang'>;

export function mythMessage(v: Tr, s: MythState): string {
  const m = MYTH_TEXTS[s.which - 1]!;
  if (s.hidden) return m.claim[v.lang];
  return `${m.claim[v.lang]} ${v.tr('yWrong')} ${m.truth[v.lang]}`;
}

const PHOTOS: Record<number, Photo[]> = {
  1: [{ key: 'karteikasten', caption: 'pShelf' }, { key: 'lupe', caption: 'pLoupe' }],
  2: [{ key: 'spuren', caption: 'pPrints' }, { key: 'fahrkarte', caption: 'pTicket' }],
  3: [{ key: 'laptop', caption: 'pLaptop' }, { key: 'router', caption: 'pRouter' }],
  4: [{ key: 'puzzle', caption: 'pPuzzle' }, { key: 'lupe', caption: 'pLoupe' }],
  5: [{ key: 'vernichter', caption: 'pShred' }, { key: 'kamera', caption: 'pCamera' }],
  6: [{ key: 'briefkasten', caption: 'pBox' }, { key: 'handy', caption: 'pPhone' }],
};

export function drawMyths(v: View, r: Rect, s: MythState): void {
  const x = 8;
  const w = r.w - 16;
  let y = title(v, v.tr('yTitle'), x, w);
  const wide = !v.compact && w >= 560;
  const cols = wide ? 3 : 2;
  const cw = (w - (cols - 1) * 6) / cols;
  const ch = 46;
  for (let i = 1; i <= MYTHS; i++) {
    const cell: Rect = { x: x + ((i - 1) % cols) * (cw + 6), y: y + Math.floor((i - 1) / cols) * (ch + 6), w: cw, h: ch };
    const on = i === s.which;
    const col = v.th.series[0]!;
    box(v, cell, on ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.15), stroke: col, width: 2.5 } : {});
    const lines = wrap(v, MYTH_TEXTS[i - 1]!.short[v.lang], cw - 14, 12.5, 700).slice(0, 2);
    lines.forEach((ln, k) => text(v, ln, cell.x + cw / 2, cell.y + ch / 2 + (k - (lines.length - 1) / 2) * 16, { size: 12.5, weight: 700, align: 'center', base: 'middle' }));
    v.hit(`ir${i}`, cell, MYTH_TEXTS[i - 1]!.claim[v.lang]);
  }
  y += Math.ceil(MYTHS / cols) * (ch + 6) + 4;
  const m = MYTH_TEXTS[s.which - 1]!;
  y += banner(v, x, y, w, `${v.tr('yClaim')} ${m.claim[v.lang]}`, 'bad') + 8;
  fitted(v, v.tr('yCheck'), x, y + 13, w, { size: 13, weight: 700, color: v.th.muted });
  y += 20;
  mythLines(s.which, v.lang, s.hidden).forEach((line, i) => {
    text(v, `${i + 1}.`, x + 14, y + 14, { size: 13, align: 'right', color: v.th.muted });
    y += paragraph(v, line, x + 22, y, w - 22, { size: v.compact ? 13.5 : 14 }) + 6;
  });
  y += 2;
  if (s.which === 5) {
    const rows = COPIES.map((c) => [{ text: c.where[v.lang] }, { text: s.hidden ? '?' : v.tr(c.own ? 'yes' : 'no') }]);
    y += grid(v, x, y, w, [v.lang === 'de' ? 'Ort der Kopie' : 'place of the copy', v.lang === 'de' ? 'gelöscht' : 'deleted'], [4.6, 1], rows, { rowH: 20, size: 12 }) + 8;
  }
  // In Aufgabenlinks (verdeckt) steht die Auflösung nirgends.
  if (!s.hidden) y += banner(v, x, y, w, m.truth[v.lang], 'ok') + 8;
  photos(v, x, y, w, r.h - 4, PHOTOS[s.which]!);
}
