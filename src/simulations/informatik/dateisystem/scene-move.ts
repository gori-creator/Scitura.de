/** Ansicht „Verschieben“: Baum vorher und nachher, neue Pfade, und ob ein Verweis im Dokument noch stimmt. */
import type { Rect } from '../../../sim-core';
import { heading, measure, text, type View } from './common';
import { absolutePath, below, byId, copyId, nodeOr, relativePath, resolve, transfer, TREES, type Lang, type Tree } from './fs';
import { badColor, footer, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { pathBox, pathLine } from './scene-tree';
import { drawTile } from './tiles';
import { drawTree, type Mark } from './tree-view';

/** Das Dokument und das Bild, auf das es verweist. */
export const DOC = 'v';
export const PICTURE = 'h';
/** Was sich verschieben lässt und wohin. */
export const MOVABLE = ['v', 'h', 'i', 'b'] as const;
export const TARGETS = ['l', 'o', 'm', 'r'] as const;

export interface MoveView {
  before: Tree;
  after: Tree;
  /** Kürzel des verschobenen Eintrags, vorher und nachher. */
  id: string;
  newId: string;
  copy: boolean;
  /** Dokument, dessen Verweis geprüft wird: bei einer Kopie die Kopie. */
  doc: string;
  link: string;
  relative: boolean;
  /** Eintrag, auf den der Verweis jetzt zeigt, oder `null`. */
  hit: string | null;
  /** Verweis, der nach dem Umzug stimmen würde. */
  repaired: string;
  hidden: boolean;
}
export function moveView(id: string, to: string, copy: boolean, relative: boolean, lang: Lang): Omit<MoveView, 'hidden'> {
  const before = TREES.schule;
  const after = transfer(before, id, to, copy);
  const link = relative ? relativePath(before, nodeOr(before, DOC).parent!, PICTURE, lang) : absolutePath(before, PICTURE, lang);
  const newId = copy ? copyId(id) : id;
  // Wird das Dokument mitkopiert, interessiert die Kopie
  const doc = copy && byId(after, copyId(DOC)) ? copyId(DOC) : DOC;
  const folder = byId(after, doc)!.parent!;
  const picture = copy && byId(after, copyId(PICTURE)) && doc !== DOC ? copyId(PICTURE) : PICTURE;
  return {
    before,
    after,
    id,
    newId,
    copy,
    doc,
    link,
    relative,
    hit: resolve(after, folder, link, lang),
    repaired: relative ? relativePath(after, folder, picture, lang) : absolutePath(after, picture, lang),
  };
}
export function moveMessage(tv: Tv, s: MoveView): Message {
  const { tr, lang } = tv;
  const doc = nodeOr(s.before, DOC).name[lang];
  const pic = nodeOr(s.before, PICTURE).name[lang];
  if (s.hidden) return { text: tr('mHidden', { d: doc, p: pic }), tone: 'info' };
  if (s.hit === null && s.doc !== DOC) return { text: tr('mCopyBroken'), tone: 'no' };
  if (s.hit === null) return { text: tr('mBroken', { d: doc, p: pic }), tone: 'no' };
  if (s.hit === copyId(PICTURE)) return { text: tr('mToCopy', { p: pic }), tone: 'ok' };
  if (s.doc !== DOC) return { text: tr('mToOld', { p: pic }), tone: 'ok' };
  // Das Dokument ist umgezogen, das Bild auch: Darum stimmt der relative Verweis
  const both = [s.id, ...below(s.before, s.id).map((n) => n.id)];
  if (!s.copy && both.includes(DOC) && both.includes(PICTURE)) return { text: tr('mTogether', { p: pic }), tone: 'ok' };
  return { text: tr('mWorks', { p: pic }), tone: 'ok' };
}
export function drawMove(v: View, r: Rect, s: MoveView): void {
  const { tr, lang } = v;
  const wide = !v.compact;
  const name = nodeOr(s.before, s.id).name[lang];
  titleRow(v, tr('mTitle'), r.w, tr(s.copy ? 'mCopied' : 'mMoved', { n: name }));
  const bottom = footer(v, r, moveMessage(v, s));
  const infoH = wide ? 148 : 74;
  const areaH = Math.max(60, bottom - 34 - infoH);
  const half = wide ? { w: (r.w - 34) / 2, h: areaH } : { w: r.w - 16, h: areaH / 2 };
  const all = [s.id, ...below(s.before, s.id).map((n) => n.id)];
  const old = new Map<string, Mark>([[s.id, { color: warmColor(v) }]]);
  const fresh = new Map<string, Mark>([[s.newId, { color: okColor(v), tag: `${tr('tagNew')} ` }]]);
  const edge = (c: string, copied: boolean) => new Map(all.map((id) => [copied ? copyId(id) : id, c] as const));
  heading(v, tr('mBefore'), 8, 46);
  drawTree(v, s.before, { x: 12, y: 52, w: half.w - 8, h: Math.max(20, half.h - 22) }, { marks: old, edges: edge(warmColor(v), false) });
  const x2 = wide ? 8 + half.w + 18 : 8;
  const y2 = wide ? 34 : 34 + half.h;
  heading(v, tr('mAfter'), x2, y2 + 12);
  const area2: Rect = { x: x2 + 4, y: y2 + 18, w: half.w - 8, h: Math.max(20, half.h - 22) };
  if (s.hidden) text(v, '?', area2.x + area2.w / 2, area2.y + area2.h / 2, { size: 40, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
  else drawTree(v, s.after, area2, { marks: fresh, edges: edge(okColor(v), s.copy) });

  const show = (x: string) => (s.hidden ? '?' : x);
  const moved = show(absolutePath(s.after, s.newId, lang));
  const broken = !s.hidden && s.hit === null;
  if (!wide) {
    const y = bottom - infoH + 16;
    pathLine(v, 8, y, r.w - 16, tr('mShortPath'), moved);
    pathLine(v, 8, y + 22, r.w - 16, tr('mShortLink'), s.link);
    pathLine(v, 8, y + 44, r.w - 16, tr(broken ? 'mShortNew' : 'mShortOk'), s.hidden ? '?' : broken ? s.repaired : tr('mShortYes'), s.hidden ? v.th.muted : broken ? badColor(v) : okColor(v));
    return;
  }
  const w = r.w - 16 - 190;
  let y = bottom - infoH + 4;
  heading(v, tr('mPath', { n: name }), 8, y + 11);
  y += 17;
  y += pathBox(v, 8, y, w, moved, 13) + 6;
  heading(v, tr('mLink', { d: nodeOr(s.before, DOC).name[lang] }), 8, y + 11);
  y += 17;
  y += pathBox(v, 8, y, w, s.link, 13) + 6;
  heading(v, tr('mCheck'), 8, y + 11);
  const label = s.hidden ? '?' : broken ? tr('mNo', { p: s.repaired }) : tr('mYes');
  let size = 13.5;
  while (size > 11 && measure(v, label, size, 700) > w) size -= 0.5;
  text(v, label, 8, y + 30, { size, weight: 700, color: s.hidden ? v.th.muted : broken ? badColor(v) : okColor(v) });
  drawTile(v, { x: r.w - 188, y: bottom - infoH + 8, w: 180, h: infoH - 10 }, 'umzug');
}
