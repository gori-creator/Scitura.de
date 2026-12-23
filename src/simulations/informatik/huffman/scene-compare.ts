/** Ansicht „Vergleich“: Häufigkeiten einstellen, mittlere Codelänge gegen feste Länge und untere Grenze. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, text, type View } from './common';
import { entropy, fixedLength, fullTree, readCodes, totalBits, totalCount, type Code, type Count } from './huffman';
import { bars, deepColor, footer, mainColor, okColor, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';
import { codeTree, drawTrees, height } from './tree';

export const NAMES = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
export const MAX_COUNT = 40;
export const PROFILES = {
  halb: [16, 8, 4, 2, 1, 1],
  schief: [40, 2, 2, 2, 1, 1],
  gleich: [10, 10, 10, 10, 0, 0],
  leicht: [12, 11, 10, 9, 8, 7],
} as const;
export type Profile = keyof typeof PROFILES;

export interface CompareView {
  /** Alle sechs Zeichen, auch mit Anzahl 0. */
  all: Count[];
  code: Code;
  total: number;
  fixed: number;
  mean: number;
  /** Untere Grenze (Entropie). */
  bound: number;
  hidden: boolean;
}
export function compareView(values: readonly number[]): Omit<CompareView, 'hidden'> {
  const all = NAMES.map((s, i) => ({ s, n: Math.max(0, Math.round(values[i] ?? 0)) }));
  const counts = all.filter((c) => c.n > 0);
  if (!counts.length) return { all, code: new Map(), total: 0, fixed: 0, mean: 0, bound: 0 };
  const code = readCodes(fullTree(counts));
  const total = totalCount(counts);
  return { all, code, total, fixed: fixedLength(counts.length), mean: totalBits(counts, code) / total, bound: entropy(counts) };
}
export function compareMessage(tv: Tv, s: CompareView): Message {
  const { tr, fmt } = tv;
  if (!s.total) return { text: tr('vNone'), tone: 'no' };
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (s.code.size === 1) return { text: tr('vOne'), tone: 'info' };
  const vars = { m: fmt.num(s.mean, 2), f: s.fixed, p: fmt.num(100 * (1 - s.mean / s.fixed), 0) };
  if (s.mean >= s.fixed) return { text: tr('vEven', vars), tone: 'info' };
  return { text: tr('vSave', vars), tone: 'ok' };
}

export function drawCompare(v: View, r: Rect, s: CompareView): void {
  const { tr, fmt } = v;
  const wide = !v.compact;
  titleRow(v, tr('vTitle'), r.w, s.total ? tr('chars', { n: s.total }) : '');
  const bottom = footer(v, r, compareMessage(v, s));
  const w = r.w - 16;
  const tw = wide ? 430 : w;
  const barH = 74;
  const y0 = 38;
  drawTable(v, { x: 8, y: y0, w: tw, h: 18 + 6 * 26 }, s);
  const barY = bottom - barH;
  if (s.total) {
    const unit = (x: number) => tr('perSymbol', { b: fmt.num(x, 2) });
    heading(v, tr('vMean'), 8, barY - 6);
    bars(v, { x: 8, y: barY, w: wide ? tw : w, h: barH }, [
      { name: tr('fixedName'), value: s.fixed, label: unit(s.fixed), color: v.th.muted },
      { name: tr('huffName'), value: s.hidden ? null : s.mean, label: unit(s.mean), color: s.mean < s.fixed ? okColor(v) : mainColor(v) },
      { name: tr('boundName'), value: s.hidden ? null : s.bound, label: unit(s.bound), color: deepColor(v) },
    ]);
  }
  const area: Rect = wide ? { x: 8 + tw + 24, y: y0, w: w - tw - 24, h: 230 } : { x: 8, y: y0 + 190, w, h: barY - 26 - y0 - 190 };
  if (s.total && !s.hidden) {
    const tree = codeTree(s.code);
    drawTrees(v, area, [tree], { levels: height(tree), fromBelow: false });
  } else if (area.h > 80) drawTile(v, area, 'steine');
  if (!wide) return;
  const free = barY - y0 - 200;
  const py = area.y + area.h + 12;
  drawTile(v, { x: area.x, y: py, w: area.w, h: bottom - py }, 'zwinge', tr('picClamp'));
  if (free > 100) drawTile(v, { x: 8, y: y0 + 190, w: tw, h: free - 20 }, 'setzkasten', tr('picType'));
}
/** Tabelle: Zeichen, Anzahl mit Balken, Anteil, Code und Länge. */
function drawTable(v: View, r: Rect, s: CompareView): void {
  const { tr, fmt } = v;
  const g = v.g;
  const wide = !v.compact;
  const bx = r.x + 62;
  const x = { share: r.x + r.w * (wide ? 0.6 : 0.58), code: r.x + r.w * (wide ? 0.65 : 0.63), len: r.x + r.w - 6 };
  const head = { size: 11.5, weight: 600, color: v.th.muted } as const;
  text(v, tr('colSymbol'), r.x, r.y + 10, head);
  text(v, tr('colCount'), r.x + 56, r.y + 10, { ...head, align: 'right' });
  text(v, tr('colShare'), x.share, r.y + 10, { ...head, align: 'right' });
  text(v, tr('colCode'), x.code, r.y + 10, head);
  text(v, tr('colLength'), x.len, r.y + 10, { ...head, align: 'right' });
  const most = Math.max(1, ...s.all.map((c) => c.n));
  s.all.forEach((c, i) => {
    const y = r.y + 18 + i * 26;
    const mid = y + 13;
    const col = c.n ? v.th.text : v.th.muted;
    text(v, c.s, r.x + 14, mid, { size: 15, weight: 700, align: 'center', base: 'middle', color: col });
    text(v, String(c.n), r.x + 56, mid, { size: 14, align: 'right', base: 'middle', color: col });
    if (c.n) {
      g.fillStyle = withAlpha(mainColor(v), 0.55);
      g.fillRect(bx, y + 6, ((x.share - 46 - bx) * c.n) / most, 14);
    }
    text(v, tr('percent', { p: fmt.num(s.total ? (100 * c.n) / s.total : 0, 0) }), x.share, mid, { size: 13, align: 'right', base: 'middle', color: col });
    const code = s.code.get(c.s);
    text(v, !code ? '–' : s.hidden ? '?' : code, x.code, mid, { size: 14, weight: 700, mono: true, base: 'middle', color: col });
    text(v, !code ? '–' : s.hidden ? '?' : String(code.length), x.len, mid, { size: 14, align: 'right', base: 'middle', color: col });
  });
}
