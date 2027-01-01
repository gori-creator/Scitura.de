/** Ansicht „Baum der Aufrufe“: jeder Aufruf von quicksort mit Nummer, Pivot und wartenden Aufrufen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawCard1 } from './cards';
import { heading, paragraph, text, type View } from './common';
import { levelsOf, waiting, type Call } from './model';
import { badColor, deepColor, footer, mainColor, okColor, panel, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface TreeState {
  calls: readonly Call[];
  /** Gewählter Aufruf, ab 1. */
  at: number;
  /** Werte beim Aufruf (`vor`) oder nach dem Aufteilen (`teil`). */
  when: 'vor' | 'teil';
  hidden: boolean;
}

export function treeMessage(v: Tv, s: TreeState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const c = s.calls[s.at - 1]!;
  const wait = waiting(s.calls, s.at);
  if (c.lo === c.hi) return { text: v.tr('cLeaf', { k: c.no, p: c.pivot, i: c.at }), tone: 'ok' };
  if (s.when === 'teil') return { text: v.tr('cSplit', { p: c.pivot, i: c.at, a: c.at - c.lo, b: c.hi - c.at }), tone: 'ok' };
  if (!wait.length) return { text: v.tr('cFirst', { p: c.pivot }), tone: 'info' };
  return { text: v.tr(wait.length === 1 ? 'cWait1' : 'cWaitN', { k: c.no, p: c.pivot, w: wait.join(', ') }), tone: 'info' };
}

function drawCalls(v: View, r: Rect, s: TreeState): void {
  const g = v.g;
  const n = s.calls[0]!.hi + 1;
  const depth = Math.max(...s.calls.map((c) => c.depth)) + 1;
  const row = Math.min(50, r.h / depth);
  // Bei vielen Ebenen steht die Nummer neben dem Teil statt darüber
  const tight = row < 32;
  const side = tight ? 18 : 0;
  const cw = Math.min(46, (r.w - side) / n);
  const x0 = r.x + side + (r.w - side - cw * n) / 2;
  const ch = tight ? row - 3 : Math.min(28, row - 18);
  const y = (d: number) => r.y + d * row + (tight ? 2 : 14);
  const midX = (c: Call) => x0 + ((c.lo + c.hi + 1) / 2) * cw;
  const wait = waiting(s.calls, s.at);
  // Die Linie beginnt beim Pivot, sobald er an seinem Platz liegt
  const from = (p: Call) => (s.hidden || s.when === 'vor' ? midX(p) : x0 + (p.at + 0.5) * cw);
  g.save();
  for (const c of s.calls) {
    const p = s.calls[c.parent - 1];
    if (!p || tight) continue;
    const onWay = !s.hidden && (c.no === s.at || wait.includes(c.no));
    g.strokeStyle = onWay ? warmColor(v) : withAlpha(v.th.text, 0.35);
    g.lineWidth = onWay ? 2.4 : 1.2;
    g.beginPath();
    g.moveTo(from(p), y(p.depth) + ch);
    g.lineTo(midX(c), y(c.depth));
    g.stroke();
  }
  g.restore();
  for (const c of s.calls) {
    const chosen = c.no === s.at;
    const color = chosen ? mainColor(v) : !s.hidden && wait.includes(c.no) ? warmColor(v) : undefined;
    const x = x0 + c.lo * cw;
    const w = (c.hi - c.lo + 1) * cw;
    const inset = Math.min(2.5, cw * 0.08);
    const done = s.when === 'teil' && !s.hidden;
    const values = done ? c.after : c.before;
    // Pivot: beim Aufruf hinten, nach dem Aufteilen auf seinem endgültigen Platz
    const pivotAt = done || c.lo === c.hi ? c.at - c.lo : values.lastIndexOf(c.pivot);
    values.forEach((q, i) =>
      drawCard1(v, { x: x + i * cw + (i ? 0.5 : inset), y: y(c.depth), w: cw - (i ? 0.5 : inset) - (i === values.length - 1 ? inset : 0.5), h: ch }, s.hidden && c.no > 1 ? '?' : String(q), {
        color: i === pivotAt && !s.hidden ? (done || c.lo === c.hi ? okColor(v) : deepColor(v)) : color,
        strong: chosen || (i === pivotAt && !s.hidden),
      }),
    );
    // Nummer über dem Teil auf der Seite, auf der die Linie nicht ankommt
    const p = s.calls[c.parent - 1];
    const right = !tight && p !== undefined && from(p) < midX(c);
    const label = s.hidden ? '?' : String(c.no);
    text(v, label, tight ? x - 4 : right ? x + w - inset : x + inset, tight ? y(c.depth) + ch / 2 + 4 : y(c.depth) - 3, { size: 11, weight: 700, align: tight || right ? 'right' : 'left', color: chosen ? mainColor(v) : v.th.muted });
    const tw = Math.max(44, w);
    v.hit(`call-${c.no}`, { x: x + w / 2 - tw / 2, y: y(c.depth) - 14, w: tw, h: Math.max(44, ch + 16) }, v.tr(s.hidden ? 'cNoHidden' : 'cAria', { k: c.no, a: c.lo, b: c.hi }));
  }
}

/** Was dieser Aufruf tut, Zeile für Zeile. */
function callText(v: Tv, s: TreeState): string[] {
  const c = s.calls[s.at - 1]!;
  if (c.lo === c.hi) return [v.tr('cBase', { a: c.lo })];
  const kid = (no: number, key: string): string => {
    const k = s.calls[no - 1];
    return k ? v.tr(key, { k: k.no, a: k.lo, b: k.hi }) : v.tr(`${key}None`);
  };
  return [v.tr(c.cmp === 1 ? 'cPart1' : 'cPartN', { n: c.cmp }), v.tr('cPivot', { p: c.pivot, i: c.at }), kid(c.left, 'cKid1'), kid(c.right, 'cKid2')];
}

export function drawTree(v: View, r: Rect, s: TreeState): void {
  const wide = !v.compact;
  const n = s.calls[0]!.hi + 1;
  const c = s.calls[s.at - 1]!;
  titleRow(v, v.tr('cTitle'), r.w, `n = ${n}`);
  const bottom = footer(v, r, treeMessage(v, s));
  const treeH = wide ? 226 : 216;
  drawCalls(v, { x: 8, y: 32, w: r.w - 16, h: treeH }, s);
  let y = 32 + treeH + 6;
  const levels = levelsOf(s.calls);
  const q = (x: number) => (s.hidden ? '?' : String(x));
  const box = [
    { label: v.tr('cCalls'), value: q(s.calls.length), color: mainColor(v) },
    { label: v.tr('stDepth'), value: q(levels.length), color: deepColor(v) },
    { label: v.tr('stCmp'), value: q(s.calls.reduce((a, x) => a + x.cmp, 0)), color: badColor(v) },
  ];
  const pw = wide ? 286 : r.w - 16;
  const lines = s.hidden ? ['?'] : callText(v, s);
  const ph = wide ? bottom - y : 98;
  panel(v, { x: 8, y, w: pw, h: ph });
  text(v, s.hidden ? v.tr('cNoHidden', { a: c.lo, b: c.hi }) : v.tr('cNo', { k: c.no, a: c.lo, b: c.hi }), 18, y + 20, { size: wide ? 14 : 13, weight: 700, color: mainColor(v) });
  let ty = y + 28;
  for (const ln of lines) ty += paragraph(v, ln, 18, ty, pw - 20, { size: wide ? 13 : 12, maxLines: 2 });
  if (!wide) {
    y += ph + 8;
    stats(v, { x: 8, y, w: pw, h: 50 }, box);
    y += 58;
    if (bottom - y > 60) drawTile(v, { x: 8, y, w: pw, h: bottom - y }, 'wippe');
    return;
  }
  // Vergleiche je Ebene
  const lx = 8 + pw + 14;
  const lw = 166;
  heading(v, v.tr('cLevels'), lx, y + 12);
  levels.forEach((l, d) => {
    const yy = y + 30 + d * Math.min(19, (bottom - y - 34) / Math.max(1, levels.length - 1));
    text(v, v.tr('cLevel', { d: d + 1 }), lx, yy, { size: 12.5 });
    text(v, v.tr(l.parts === 1 ? 'cPart' : 'cParts', { n: l.parts }), lx + 104, yy, { size: 12.5, align: 'right', color: v.th.muted });
    text(v, v.tr('cCmp', { n: q(l.cmp) }), lx + lw, yy, { size: 12.5, weight: 700, align: 'right' });
  });
  const x = lx + lw + 16;
  const w = r.w - x - 8;
  stats(v, { x, y: bottom - 52, w, h: 52 }, box);
  drawTile(v, { x, y, w, h: bottom - y - 60 }, 'wippe', v.tr('tSeesaw'));
}
