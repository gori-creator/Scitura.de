/** Ansicht „Struktur“: Quelltext und Seite nebeneinander, auf Wunsch mit einem Fehler. */
import type { Rect } from '../../../sim-core';
import { text, type View } from './common';
import { drawCode } from './code';
import { DOCS, elementAt, FAKE_TAG, type DocView } from './data';
import { isKnown, titleOf, type ElementNode } from './dom';
import { drawPage, drawWindow, frameElement, tapPage } from './page';
import { footer, mainColor, titleRow, type Message, type Tv } from './parts';

export interface StructState extends DocView {
  hidden: boolean;
}
/** Kurzer Name für Bildschirmleser und Ergebnis. */
export const tagText = (e: ElementNode): string => `<${e.tag}>`;
export const roleOf = (v: Tv, e: ElementNode): string => v.tr(isKnown(e.tag) ? `r_${e.tag}` : 'r_fake');

export function structMessage(v: Tv, s: StructState): Message {
  if (s.hidden) return { text: v.tr(s.fault === 'ohne' ? 'sAsk' : 'sAskFault'), tone: 'info' };
  const e = s.els[s.sel]!;
  if (s.fault !== 'ohne') {
    const tag = s.fault === 'fett' ? s.dom.problems[0]!.tag : s.fault === 'titel' ? 'h1' : FAKE_TAG[v.lang];
    return { text: v.tr(s.fault === 'titel' && !s.els.some((q) => q.tag === 'h2') ? 'sFault_titelAll' : `sFault_${s.fault}`, { t: tag, x: v.tr(tag === 'em' ? 'sItalic' : 'sBold') }), tone: 'no' };
  }
  return { text: v.tr('sRole', { t: tagText(e), x: roleOf(v, e) }), tone: 'info' };
}
/** Zeilen des Quelltexts, die der Fehler betrifft. */
export const badLines = (s: DocView): number[] => (s.fault === 'ohne' ? [] : s.dom.problems.map((p) => p.line).filter((n, i, a) => a.indexOf(n) === i));

export function drawStruct(v: View, r: Rect, s: StructState): void {
  titleRow(v, v.tr('sTitle'), r.w, DOCS[s.id].name[v.lang]);
  const end = footer(v, r, structMessage(v, s));
  const wide = !v.compact;
  const y = wide ? 58 : 48;
  const cw = wide ? 352 : r.w - 16;
  const e = s.els[s.sel]!;
  const rowH = wide ? Math.min(34, (end - y - 8) / s.lines.length) : Math.min(24, 214 / s.lines.length);
  text(v, v.tr('sCode'), 8, y - 6, { size: 12.5, weight: 700, color: v.th.muted });
  const bottom = drawCode(v, { x: 8, y, w: cw, h: 0 }, rowH, {
    lines: s.lines,
    kind: 'html',
    from: e.line,
    // Verdeckt würde das Ende des Elements den Fehler verraten
    to: s.hidden && s.fault !== 'ohne' ? e.line : e.parent ? e.endLine : s.id === 'geruest' ? e.endLine : e.line - 1,
    bad: s.hidden ? [] : badLines(s),
    tap: (i) => `e${elementAt(s.els, i) + 1}`,
  });
  const box: Rect = wide ? { x: 376, y, w: r.w - 384, h: end - y } : { x: 8, y: bottom + 24, w: r.w - 16, h: end - bottom - 24 };
  text(v, v.tr('sPage'), box.x, box.y - 6, { size: 12.5, weight: 700, color: v.th.muted });
  if (s.hidden) {
    const inner = drawWindow(v, box, '', DOCS[s.id].address);
    text(v, '?', inner.x + inner.w / 2, inner.y + inner.h / 2, { size: 44, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    return;
  }
  const d = drawPage(v, box, s.dom.root, [], { title: titleOf(s.dom.root), address: DOCS[s.id].address });
  if (e.parent && d.layout.rects.has(e)) frameElement(v, d, e, mainColor(v));
  tapPage(v, d, s.els, (q, i) => v.tr('labElement', { n: i + 1, t: tagText(q) }));
}
