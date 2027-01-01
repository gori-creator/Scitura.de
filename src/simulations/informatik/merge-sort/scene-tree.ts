/** Ansicht „Baum der Aufrufe“: jeder Aufruf von merge_sort mit Nummer, Grenzen und wartenden Aufrufen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawCard1 } from './cards';
import { heading, paragraph, text, type View } from './common';
import { levelsOf, waiting, type Call } from './model';
import { deepColor, footer, mainColor, okColor, panel, stats, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface TreeState {
  calls: readonly Call[];
  /** Gewählter Aufruf, ab 1. */
  at: number;
  /** Werte beim Aufruf (`vor`) oder nach der Rückkehr (`nach`). */
  when: 'vor' | 'nach';
  hidden: boolean;
}

export function treeMessage(v: Tv, s: TreeState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const c = s.calls[s.at - 1]!;
  const wait = waiting(s.calls, s.at);
  if (s.when === 'nach') return { text: v.tr(c.kids.length ? 'cAfter' : 'cAfterLeaf', { k: c.no, n: c.cmp }), tone: 'ok' };
  if (!wait.length) return { text: v.tr('cFirst'), tone: 'info' };
  return { text: v.tr(wait.length === 1 ? 'cWait1' : 'cWaitN', { k: c.no, w: wait.join(', ') }), tone: 'info' };
}

function drawCalls(v: View, r: Rect, s: TreeState): void {
  const g = v.g;
  const n = s.calls[0]!.hi + 1;
  const depth = Math.max(...s.calls.map((c) => c.depth)) + 1;
  const cw = Math.min(46, r.w / n);
  const x0 = r.x + (r.w - cw * n) / 2;
  const row = Math.min(50, r.h / depth);
  const ch = Math.min(28, row - 18);
  const y = (d: number) => r.y + d * row + 14;
  const midX = (c: Call) => x0 + ((c.lo + c.hi + 1) / 2) * cw;
  const wait = waiting(s.calls, s.at);
  g.save();
  for (const c of s.calls) {
    const p = s.calls[c.parent - 1];
    if (!p) continue;
    const onWay = !s.hidden && (c.no === s.at || wait.includes(c.no));
    g.strokeStyle = onWay ? warmColor(v) : withAlpha(v.th.text, 0.35);
    g.lineWidth = onWay ? 2.4 : 1.2;
    g.beginPath();
    g.moveTo(midX(p), y(p.depth) + ch);
    g.lineTo(midX(c), y(c.depth));
    g.stroke();
  }
  g.restore();
  for (const c of s.calls) {
    const chosen = c.no === s.at;
    const color = chosen ? mainColor(v) : !s.hidden && wait.includes(c.no) ? warmColor(v) : s.when === 'nach' ? okColor(v) : undefined;
    const x = x0 + c.lo * cw;
    const w = (c.hi - c.lo + 1) * cw;
    const inset = Math.min(2.5, cw * 0.08);
    const values = s.when === 'nach' && !s.hidden ? c.after : c.before;
    values.forEach((q, i) => drawCard1(v, { x: x + i * cw + (i ? 0.5 : inset), y: y(c.depth), w: cw - (i ? 0.5 : inset) - (i === values.length - 1 ? inset : 0.5), h: ch }, String(q), { color, strong: chosen }));
    // Nummer des Aufrufs links über dem Teil, damit die Linie sie nicht trifft
    const label = s.hidden ? '?' : String(c.no);
    text(v, label, x + inset, y(c.depth) - 3, { size: 11, weight: 700, color: chosen ? mainColor(v) : v.th.muted });
    const tw = Math.max(44, w);
    v.hit(`call-${c.no}`, { x: x + w / 2 - tw / 2, y: y(c.depth) - 14, w: tw, h: Math.max(44, ch + 16) }, v.tr(s.hidden ? 'cNoHidden' : 'cAria', { k: c.no, a: c.lo, b: c.hi }));
  }
}

/** Was dieser Aufruf tut, Zeile für Zeile. */
function callText(v: Tv, s: TreeState): string[] {
  const c = s.calls[s.at - 1]!;
  if (!c.kids.length) return [v.tr('cBase', { a: c.lo })];
  const [p, q] = [s.calls[c.kids[0]! - 1]!, s.calls[c.kids[1]! - 1]!];
  return [`mid = (${c.lo} + ${c.hi}) // 2 = ${c.mid}`, v.tr('cKid1', { k: p.no, a: p.lo, b: p.hi }), v.tr('cKid2', { k: q.no, a: q.lo, b: q.hi }), v.tr(c.cmp === 1 ? 'cMerge1' : 'cMerge', { a: c.lo, m: c.mid, b: c.hi, n: c.cmp })];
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
    { label: v.tr('cMerges'), value: q(s.calls.filter((x) => x.kids.length).length), color: okColor(v) },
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
    if (bottom - y > 60) drawTile(v, { x: 8, y, w: pw, h: bottom - y }, 'baum');
    return;
  }
  // Vergleiche je Ebene
  const lx = 8 + pw + 14;
  const lw = 196;
  heading(v, v.tr('cLevels'), lx, y + 12);
  levels.forEach((l, d) => {
    const yy = y + 32 + d * 19;
    text(v, v.tr('cLevel', { d: d + 1 }), lx, yy, { size: 12.5 });
    text(v, v.tr(l.parts === 1 ? 'cPart' : 'cParts', { n: l.parts }), lx + 108, yy, { size: 12.5, align: 'right', color: v.th.muted });
    text(v, v.tr('cCmp', { n: q(l.cmp) }), lx + lw, yy, { size: 12.5, weight: 700, align: 'right' });
  });
  const x = lx + lw + 16;
  const w = r.w - x - 8;
  stats(v, { x, y: bottom - 52, w, h: 52 }, box);
  if (bottom - y - 60 >= 56) drawTile(v, { x, y, w, h: bottom - y - 60 }, 'baum', bottom - y - 60 >= 100 ? v.tr('tTree') : '');
}
