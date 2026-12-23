/** Ansicht „Verwirrung und Streuung“: Was passiert, wenn das Ersetzen oder das Vertauschen fehlt? */
import type { Rect } from '../../../sim-core';
import { banner, chips, paragraph, text, title, type Message, type Tv, type View } from './common';
import { avalanche, hex4, linearity, VARIANTS, type Variant } from './model';
import { grid, gridHeight, gridWidth, table, tableHeight } from './parts';
import { photos } from './tiles';

export interface MixState {
  variant: Variant;
  a: number;
  b: number;
  c: number;
  key: number;
  rounds: number;
  bit: number;
  hidden: boolean;
  notice: string;
}

export const VARIANT_KEY: Record<Variant, string> = { full: 'vFull', nosub: 'vNosub', noperm: 'vNoperm' };
const MSG: Record<Variant, string> = { full: 'msgFull', nosub: 'msgNosub', noperm: 'msgNoperm' };

/** Ausgabe-Unterschied nach dem Kippen eines Klartextbits und die betroffenen Gruppen. */
export function spread(s: MixState): { before: number; after: number; diff: number; groups: number } {
  const x = avalanche(s.a, s.key, s.rounds, s.bit, 'text', s.variant);
  const last = x.diff.length - 1;
  const diff = x.diff[last]!;
  return { before: s.a ^ (1 << (16 - s.bit)), after: x.b[last]!, diff, groups: [0, 1, 2, 3].filter((g) => (diff >>> (12 - 4 * g)) & 15).length };
}

export function mixMessage(v: Tv, s: MixState): Message {
  const base = s.hidden ? v.tr('guess') : v.tr(MSG[s.variant]);
  return { text: s.notice ? `${s.notice} ${base}` : base, tone: s.notice ? 'no' : 'info' };
}

/** Tabelle a, b, c, d mit Ausgaben und darunter Vorhersage gegen Wirklichkeit; gibt die Höhe zurück. */
export function linearBlock(v: View, x: number, y: number, w: number, s: Pick<MixState, 'a' | 'b' | 'c' | 'key' | 'rounds' | 'variant' | 'hidden'>, rowH = 21): number {
  const l = linearity(s.a, s.b, s.c, s.key, s.rounds, s.variant);
  const rows = ['a', 'b', 'c', 'd'].map((n, i) => [n, hex4(l.inputs[i]!), s.hidden && i === 3 ? '?' : hex4(l.outputs[i]!)]);
  const th = table(v, x, y, w, [v.tr('colBlock'), v.tr('colPlain'), v.tr('colCipher')], rows, { mono: true, rowH, highlight: (k, c) => k === 3 && c === 2 });
  let h = th + 6;
  const pred = `E(a) ⊕ E(b) ⊕ E(c) = ${s.hidden ? '?' : hex4(l.predicted)} (${v.tr('mPred')})`;
  h += paragraph(v, pred, x, y + h, w, { size: 13, weight: 600 });
  h += paragraph(v, `E(d) = ${s.hidden ? '?' : hex4(l.outputs[3])} (${v.tr('mReal')})`, x, y + h, w, { size: 13, weight: 600 }) + 4;
  if (!s.hidden) h += banner(v, x, y + h, w, { text: v.tr(l.holds ? 'mYes' : 'mNo'), tone: l.holds ? 'no' : 'ok' });
  return h;
}

export function drawMix(v: View, r: Rect, s: MixState): void {
  const w = r.w - 16;
  const narrow = r.w < 620;
  let y = title(v, v.tr('mTitle'), r.w) + 2;
  y += chips(v, 8, y, w, VARIANTS.map((id) => ({ id: `v-${id}`, label: v.tr(VARIANT_KEY[id]), active: id === s.variant })), 3, narrow ? 38 : 30);
  y += banner(v, 8, y, w, mixMessage(v, s)) + 8;
  const left = narrow ? w : Math.round(w * 0.52);
  const top = y;
  const cell = Math.min(narrow ? 26 : 34, Math.floor((left - 24 - 64) / 8));
  const gw = gridWidth(cell);
  const x0 = 8 + (left - 2 * gw - 20) / 2;
  const sp = spread(s);
  grid(v, x0, y, cell, sp.before, { head: v.tr('mIn', { b: s.bit }), changed: 1 << (16 - s.bit), hex: true, tap: 'fl', tapLabel: (i) => v.tr('mIn', { b: i }) });
  text(v, '→', x0 + gw + 10, y + 19 + 2 * cell, { size: 20, weight: 700, align: 'center', base: 'middle' });
  grid(v, x0 + gw + 20, y, cell, sp.after, { head: v.tr('mOut'), changed: sp.diff, hidden: s.hidden });
  y += gridHeight(cell, true) + 6;
  y += paragraph(v, `${v.tr('mGroups', { n: s.hidden ? '?' : sp.groups })} · ${v.tr('changed')}`, 8, y, left, { size: 12.5, weight: 600 }) + 8;

  const x = narrow ? 8 : 8 + left + 16;
  const rw = narrow ? w : w - left - 16;
  let ry = narrow ? y : top;
  text(v, v.tr('mLinear'), x, ry + 14, { size: 14, weight: 700 });
  ry += 20;
  ry += paragraph(v, v.tr('mIntro'), x, ry, rw, { size: 12.5, color: v.th.muted }) + 4;
  const rowH = narrow ? 18 : 21;
  if (ry + tableHeight(4, rowH) <= r.h) ry += linearBlock(v, x, ry, rw, s, rowH) + 8;
  const pics = [
    { key: 'stempel', caption: 'pStamp' },
    { key: 'karten', caption: 'pCards' },
    { key: 'bausteine', caption: 'pBricks' },
  ] as const;
  if (narrow) photos(v, 8, ry, w, r.h - 8, pics, 160);
  else photos(v, 8, y, left, r.h - 8, pics, 240);
}
