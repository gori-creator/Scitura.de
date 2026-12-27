/** Ansicht „Betriebsart“: ein Pixelbild blockweise verschlüsseln (ECB, CBC, Zählerbetrieb). */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, banner, bannerHeight, chips, paragraph, text, title, type Message, type Tv, type View } from './common';
import { COLS, hex4, modeResult, PIC_H, PIC_W, PICTURES, type BlockMode, type ModeResult, type PictureId } from './model';
import { photos } from './tiles';

export interface ModeState {
  picture: PictureId;
  mode: BlockMode;
  key: number;
  rounds: number;
  iv: number;
  /** Veränderter Geheimblock 1 … 96, 0 = keiner. */
  tamper: number;
  hidden: boolean;
  notice: string;
}

export const MODE_KEY: Record<BlockMode, string> = { ecb: 'bEcb', cbc: 'bCbc', ctr: 'bCtr' };
export const PICTURE_KEY: Record<PictureId, string> = { schloss: 'pLock', haus: 'pHouse', streifen: 'pStripes' };
const RULE: Record<BlockMode, string> = { ecb: 'bEcbRule', cbc: 'bCbcRule', ctr: 'bCtrRule' };

export const resultOf = (s: Pick<ModeState, 'picture' | 'key' | 'rounds' | 'mode' | 'iv' | 'tamper'>): ModeResult => modeResult(s.picture, s.key, s.rounds, s.mode, s.iv, s.tamper);

export function modeMessage(v: Tv, s: ModeState): Message {
  let out: string;
  if (s.hidden) out = v.tr('bHidden');
  else {
    const x = resultOf(s);
    out = v.tr(s.mode === 'ecb' ? 'bMsgEcb' : s.mode === 'ctr' && s.rounds === 1 ? 'bMsgCtr1' : 'bMsgOther', { m: v.tr(MODE_KEY[s.mode]), a: x.distinctPlain, c: x.distinctCipher });
    if (s.tamper) out += ` ${v.tr('bTampered', { b: s.tamper, n: x.wrongBits, m: x.damaged.length })}`;
  }
  return { text: s.notice ? `${s.notice} ${out}` : out, tone: s.notice ? 'no' : 'info' };
}

export interface PictureOptions {
  /** Umrahmte Blöcke (0 … 95). */
  marked?: readonly number[];
  hidden?: boolean;
  tap?: boolean;
}

/** Bild aus 96 Blöcken; dunkle Punkte = 1. */
export function drawPicture(v: View, r: Rect, blocks: readonly number[], o: PictureOptions = {}): void {
  const g = v.g;
  const th = v.th;
  const s = r.w / PIC_W;
  g.save();
  g.fillStyle = withAlpha(th.text, th.dark ? 0.1 : 0.04);
  g.fillRect(r.x, r.y, r.w, r.h);
  if (o.hidden) {
    g.restore();
    text(v, '?', r.x + r.w / 2, r.y + r.h / 2, { size: 30, weight: 700, align: 'center', base: 'middle', color: th.muted });
    return;
  }
  g.fillStyle = withAlpha(th.text, 0.88);
  blocks.forEach((b, n) => {
    for (let i = 0; i < 16; i++) {
      if (!((b >>> (15 - i)) & 1)) continue;
      const x = 4 * (n % COLS) + (i % 4);
      const y = 4 * Math.floor(n / COLS) + Math.floor(i / 4);
      g.fillRect(r.x + x * s, r.y + y * s, s + 0.35, s + 0.35);
    }
  });
  g.strokeStyle = withAlpha(th.text, 0.35);
  g.lineWidth = 1;
  g.strokeRect(r.x - 0.5, r.y - 0.5, r.w + 1, r.h + 1);
  for (const n of o.marked ?? []) {
    const bx = r.x + (n % COLS) * 4 * s;
    const by = r.y + Math.floor(n / COLS) * 4 * s;
    g.strokeStyle = th.bg;
    g.lineWidth = 4;
    g.strokeRect(bx - 1, by - 1, 4 * s + 2, 4 * s + 2);
    g.strokeStyle = badColor(v);
    g.lineWidth = 2.2;
    g.strokeRect(bx - 1, by - 1, 4 * s + 2, 4 * s + 2);
  }
  g.restore();
  if (o.tap) blocks.forEach((_, n) => v.hit(`bk-${n + 1}`, { x: r.x + (n % COLS) * 4 * s, y: r.y + Math.floor(n / COLS) * 4 * s, w: 4 * s, h: 4 * s }));
}

/** Drei Bilder mit Überschrift und Blockzahl; breit nebeneinander, schmal 2 + 1. Gibt die Höhe zurück. */
export function pictureRow(v: View, x: number, y: number, w: number, maxH: number, x_: ModeResult, s: Pick<ModeState, 'tamper' | 'hidden'>, narrow: boolean): number {
  const gap = 12;
  const cols = narrow ? 2 : 3;
  const rows = narrow ? 2 : 1;
  const pw = Math.min((w - (cols - 1) * gap) / cols, ((maxH / rows - 40) * PIC_W) / PIC_H);
  const ph = (pw * PIC_H) / PIC_W;
  const x0 = x + (w - cols * pw - (cols - 1) * gap) / 2;
  const items = [
    { head: 'bPlain', blocks: x_.plain, n: x_.distinctPlain, marked: [] as number[], hidden: false, tap: false },
    { head: 'bCipher', blocks: x_.received, n: x_.distinctCipher, marked: s.tamper ? [s.tamper - 1] : [], hidden: s.hidden, tap: true },
    { head: 'bBack', blocks: x_.decrypted, n: null, marked: x_.damaged, hidden: s.hidden, tap: false },
  ];
  items.forEach((it, i) => {
    const px = narrow && i === 2 ? x + (w - pw) / 2 : x0 + (i % cols) * (pw + gap);
    const py = y + (narrow && i === 2 ? ph + 46 : 0);
    text(v, v.tr(it.head), px + pw / 2, py + 13, { size: 13, weight: 700, align: 'center' });
    drawPicture(v, { x: px, y: py + 19, w: pw, h: ph }, it.blocks, { marked: it.marked, hidden: it.hidden, tap: it.tap });
    if (it.n !== null && !it.hidden) text(v, v.tr('bBlocks', { n: it.n }), px + pw / 2, py + ph + 34, { size: 12, align: 'center', color: v.th.muted });
  });
  return rows * (ph + 46) - 6;
}

export function drawModes(v: View, r: Rect, s: ModeState): void {
  const w = r.w - 16;
  const narrow = r.w < 620;
  let y = title(v, v.tr('bTitle'), r.w) + 2;
  const modes = (['ecb', 'cbc', 'ctr'] as const).map((id) => ({ id: `bm-${id}`, label: v.tr(MODE_KEY[id]), active: id === s.mode }));
  const pics = PICTURES.map((id) => ({ id: `bild-${id}`, label: v.tr(PICTURE_KEY[id]), active: id === s.picture }));
  if (narrow) {
    y += chips(v, 8, y, w, modes, 3);
    y += chips(v, 8, y, w, pics, 3);
  } else {
    const h = chips(v, 8, y, w / 2 - 6, modes, 3);
    chips(v, 8 + w / 2 + 6, y, w / 2 - 6, pics, 3);
    y += h;
  }
  y += paragraph(v, v.tr(s.hidden && s.mode === 'ecb' ? 'bEcbShort' : RULE[s.mode], { iv: hex4(s.iv) }), 8, y, w, { size: 12.5, color: v.th.muted }) + 6;
  const result = resultOf(s);
  // Die Bilder wachsen nur so weit, dass die Meldung darunter ganz zu sehen ist
  const message = modeMessage(v, s);
  const room = r.h - y - bannerHeight(v, message, w) - 14;
  y += pictureRow(v, 8, y, w, Math.min(narrow ? 340 : 260, room), result, s, narrow) + 8;
  y += banner(v, 8, y, w, message) + 6;
  if (!s.hidden && y + 36 < r.h) y += paragraph(v, v.tr('bTap'), 8, y, w, { size: 12.5, color: v.th.muted }) + 8;
  photos(
    v,
    8,
    y,
    w,
    r.h - 8,
    [
      { key: 'puzzle', caption: 'pPuzzle' } as const,
      { key: 'brief', caption: 'pLetter' } as const,
      { key: 'siegel', caption: 'pSeal' } as const,
      // Verdeckt: Die Unterschriften von Puzzle und Siegel verraten die Antwort
    ].filter((x) => !s.hidden || x.key === 'brief'),
    170,
  );
}
