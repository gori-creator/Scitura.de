/**
 * Ansicht „Normalform und KV-Diagramm“: Ergebnisspalte antippen, disjunktive
 * Normalform ablesen, Felder auswählen und zu Blöcken zusammenfassen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { dnf, kvBlocks, kvLayout, minimize, termsText, termText } from '../../../sim-core/info';
import { banner, card, fitSize, heading, keepTerms, paragraph, table, text, wrap, type Cell, type View } from './common';
import { checkBlocks, judgeSelection, type BlockCheck, type Term } from './kv';
import { assignment, VAR_NAMES, type Bit } from './model';
import { tileIfRoom } from './tiles';

export interface KvView {
  n: number;
  table: Bit[];
  selected: boolean[];
  blocks: Term[];
  solution: boolean;
  hidden: boolean;
}

export const blockColor = (v: View, i: number): string => v.th.series[[0, 4, 3, 1, 5, 2, 0, 4][i % 8]!]!;

export const shownBlocks = (s: KvView): Term[] => (s.solution && !s.hidden ? minimize(s.table) : s.blocks);

export function kvMessage(v: Pick<View, 'tr'>, s: KvView): { text: string; tone: 'ok' | 'no' | 'warn' | 'plain' } {
  if (s.hidden) return { text: v.tr('hidResult'), tone: 'plain' };
  if (!s.table.some(Boolean)) return { text: v.tr('kvZero'), tone: 'plain' };
  const rows = s.selected.flatMap((b, i) => (b ? [i] : []));
  if (rows.length && !s.solution) {
    const j = judgeSelection(rows, s.table, s.n);
    if (j.verdict === 'ok') return { text: v.tr('selOk', { t: termText(j.term!), k: rows.length }), tone: 'ok' };
    return { text: v.tr(j.verdict === 'zero' ? 'selZero' : 'selShape'), tone: 'warn' };
  }
  const blocks = shownBlocks(s);
  if (!blocks.length) return { text: v.tr('kvStart'), tone: 'plain' };
  const c: BlockCheck = checkBlocks(blocks, s.table);
  if (c.zeros.length) return { text: v.tr('kvZeros', { k: c.zeros.length }), tone: 'no' };
  if (c.missing.length) return { text: v.tr('kvMissing', { k: c.missing.length }), tone: 'warn' };
  if (c.minimal) return { text: v.tr('kvMinimal'), tone: 'ok' };
  return { text: v.tr(c.small.length ? 'kvSmall' : 'kvMore'), tone: 'warn' };
}

/** KV-Diagramm: Zellen ≥ 44 px, Blöcke als Rahmen mit Abstand zur Ziffer. */
function drawMap(v: View, x: number, y: number, maxW: number, maxH: number, s: KvView): { w: number; h: number } {
  const kv = kvLayout(s.n);
  const headW = 34;
  const headH = 36;
  const cell = Math.max(44, Math.min(76, (maxW - headW) / kv.cols, (maxH - headH) / kv.rows));
  const w = headW + cell * kv.cols;
  const h = headH + cell * kv.rows;
  const gx = x + headW;
  const gy = y + headH;
  const g = v.g;
  text(v, kv.colVars, gx + (cell * kv.cols) / 2, y + 13, { size: 13.5, weight: 700, mono: true, align: 'center' });
  text(v, kv.rowVars, x + 14, y + headH - 8, { size: 13.5, weight: 700, mono: true, align: 'center' });
  kv.colCodes.forEach((code, c) => text(v, code, gx + cell * (c + 0.5), gy - 8, { size: 12.5, mono: true, align: 'center', color: v.th.muted }));
  kv.rowCodes.forEach((code, r) => text(v, code, x + 14, gy + cell * (r + 0.5), { size: 12.5, mono: true, align: 'center', base: 'middle', color: v.th.muted }));
  for (let r = 0; r < kv.rows; r++)
    for (let c = 0; c < kv.cols; c++) {
      const row = kv.cell(r, c);
      const rr: Rect = { x: gx + c * cell, y: gy + r * cell, w: cell, h: cell };
      const one = s.table[row] === 1;
      const sel = s.selected[row] && !s.solution;
      g.save();
      if (one) {
        g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.22 : 0.13);
        g.fillRect(rr.x, rr.y, rr.w, rr.h);
      }
      g.strokeStyle = withAlpha(v.th.text, 0.3);
      g.lineWidth = 1;
      g.strokeRect(rr.x, rr.y, rr.w, rr.h);
      g.restore();
      if (sel) {
        g.save();
        g.fillStyle = withAlpha(v.th.series[3]!, 0.35);
        g.beginPath();
        g.arc(rr.x + rr.w / 2, rr.y + rr.h / 2, 14, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = v.th.text;
        g.lineWidth = 2;
        g.stroke();
        g.restore();
      }
      text(v, String(s.table[row]), rr.x + rr.w / 2, rr.y + rr.h / 2 + 1, { size: 18, weight: one ? 700 : 400, mono: true, align: 'center', base: 'middle', color: one ? v.th.text : v.th.muted });
      const bits = assignment(VAR_NAMES.slice(0, s.n), row);
      v.hit(`sel${row}`, rr, `${v.tr('cellAria')} ${Object.entries(bits).map(([k, b]) => `${k}=${b}`).join(' ')}: ${s.table[row]}${sel ? ` ${v.tr('selectedAria')}` : ''}`);
    }
  shownBlocks(s).forEach((t, i) => {
    // Abstand je Block gestaffelt, damit sich Rahmen nicht decken
    const inset = 3 + (i % 3) * 4;
    const col = blockColor(v, i);
    for (const b of kvBlocks(t)) {
      const bx = gx + b.c * cell + (b.open.l ? -2 : inset);
      const by = gy + b.r * cell + (b.open.t ? -2 : inset);
      const bw = b.w * cell - (b.open.l ? -2 : inset) - (b.open.r ? -2 : inset);
      const bh = b.h * cell - (b.open.t ? -2 : inset) - (b.open.b ? -2 : inset);
      g.save();
      // Offene Seiten am Rand abschneiden: Der Block geht gegenüber weiter
      g.beginPath();
      g.rect(gx - 2 + (b.open.l ? 2 : 0), gy - 2 + (b.open.t ? 2 : 0), kv.cols * cell + 4 - (b.open.l ? 2 : 0) - (b.open.r ? 2 : 0), kv.rows * cell + 4 - (b.open.t ? 2 : 0) - (b.open.b ? 2 : 0));
      g.clip();
      roundRect(g, bx - (b.open.l ? 14 : 0), by - (b.open.t ? 14 : 0), bw + (b.open.l ? 14 : 0) + (b.open.r ? 14 : 0), bh + (b.open.t ? 14 : 0) + (b.open.b ? 14 : 0), 13);
      g.fillStyle = withAlpha(col, 0.08);
      g.fill();
      g.strokeStyle = col;
      g.lineWidth = 2.5;
      g.stroke();
      g.restore();
    }
  });
  return { w, h };
}

/** Blockliste mit Farbfeld, Nummer und Term; gibt die Höhe zurück. */
function blockList(v: View, x: number, y: number, w: number, s: KvView, maxH: number): number {
  const blocks = shownBlocks(s);
  const cols = w >= 260 && blocks.length > 3 ? 2 : blocks.length > 4 ? 2 : 1;
  const per = Math.ceil(blocks.length / cols);
  const lh = Math.min(20, Math.max(15, maxH / Math.max(1, per)));
  blocks.forEach((t, i) => {
    const bx = x + Math.floor(i / per) * (w / cols);
    const by = y + (i % per) * lh;
    const g = v.g;
    g.fillStyle = blockColor(v, i);
    g.fillRect(bx, by + 4, 11, 11);
    const s2 = `${i + 1}: ${termText(t)}`;
    text(v, s2, bx + 17, by + 14, { size: fitSize(v, s2, w / cols - 20, 13.5, 700, true), weight: 700, mono: true });
  });
  return per * lh;
}

/** Ergebnis der gezeigten Blöcke als Formel. */
export const blocksFormula = (s: KvView): string => `X = ${termsText(shownBlocks(s))}`;

function truthTable(v: View, r: Rect, s: KvView, from: number, count: number, maxRow: number): number {
  const vars = VAR_NAMES.slice(0, s.n);
  const rows: Cell[][] = Array.from({ length: count }, (_, i) => {
    const row = from + i;
    const a = assignment(vars, row);
    return [...vars.map((n): Cell => ({ text: String(a[n]) })), { text: String(s.table[row]), value: s.table[row], hit: `tt${row}`, aria: `${v.tr('toggleRow')} ${vars.map((n) => `${n}=${a[n]}`).join(' ')}: ${s.table[row]}` }];
  });
  return table(v, r, { head: [...vars, 'X'], rows, split: vars.length, widths: [...vars.map(() => 1), 1.3] }, maxRow, 46);
}

export function drawKvView(v: View, r: Rect, s: KvView): void {
  const c: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
  card(v, c, v.th.series[4]!);
  const x = c.x + 10;
  const full = c.w - 20;
  const bottom = c.y + c.h - 8;
  const wide = c.w >= 600 && !v.compact;
  const msg = kvMessage(v, s);
  const rows = 1 << s.n;
  const full_dnf = dnf(s.table);
  const dnfText = `X = ${termsText(full_dnf)}`;
  const blocks = shownBlocks(s);

  const texts = (tx: number, ty: number, tw: number, end: number, dnfLines: number): number => {
    let y = ty;
    heading(v, v.tr('dnfHead'), tx, y);
    y += 19;
    if (s.hidden) y += paragraph(v, v.tr('hidResult'), tx, y, tw, { size: 13, color: v.th.muted, maxLines: 2 }) + 6;
    else {
      // Lange Normalformen: so viele Terme wie passen, der Rest wird gezählt
      let shown = full_dnf.length;
      const make = (k: number) => keepTerms(k === full_dnf.length ? dnfText : `X = ${termsText(full_dnf.slice(0, k))} ∨ … ${v.tr('moreTerms', { k: full_dnf.length - k })}`);
      while (shown > 1 && wrap(v, make(shown), tw, 13, 700, true).length > dnfLines) shown--;
      y += paragraph(v, make(shown), tx, y, tw, { size: 13, weight: 700, mono: true, maxLines: dnfLines + 1 }) + 6;
    }
    heading(v, v.tr(s.solution && !s.hidden ? 'solHead' : 'mineHead'), tx, y);
    y += 19;
    if (blocks.length) {
      y += blockList(v, tx, y, tw, s, Math.max(30, end - y - 90)) + 4;
      y += paragraph(v, keepTerms(blocksFormula(s)), tx, y, tw, { size: 13.5, weight: 700, mono: true, maxLines: 3 }) + 6;
    } else y += paragraph(v, v.tr('noBlocks'), tx, y, tw, { size: 13, color: v.th.muted, maxLines: 2 }) + 6;
    if (!s.hidden) y += banner(v, tx, y, tw, msg.text, msg.tone, Math.max(40, end - y)) + 6;
    return y;
  };

  if (wide) {
    let y = c.y + 8;
    const ttw = s.n === 4 ? 186 : 160;
    heading(v, v.tr('tableHead'), x, y);
    const th = truthTable(v, { x, y: y + 20, w: ttw, h: bottom - y - 58 }, s, 0, rows, 40);
    paragraph(v, v.tr('tapX'), x, y + 24 + th, ttw, { size: 12, color: v.th.muted, maxLines: 2 });
    const mx = x + ttw + 16;
    const mapW = Math.min(340, (full - ttw - 16) * 0.56);
    heading(v, v.tr('kvHead'), mx, y);
    const m = drawMap(v, mx, y + 20, mapW, bottom - y - 90, s);
    y += 26 + m.h;
    y += paragraph(v, v.tr('kvHow'), mx, y, mapW, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
    tileIfRoom(v, { x: mx, y, w: mapW, h: bottom - y }, 'presse', '', 150);
    const tx = mx + Math.max(m.w, mapW) + 16;
    texts(tx, c.y + 8, c.x + c.w - 10 - tx, bottom, 5);
    return;
  }
  let y = c.y + 8;
  const m = drawMap(v, x, y, full, s.n === 2 ? 200 : 260, s);
  if (full - m.w >= 80) tileIfRoom(v, { x: x + m.w + 8, y: y + 30, w: full - m.w - 8, h: m.h - 30 }, 'presse', '', 120);
  y += m.h + 8;
  // Tafel unten: bei 16 Zeilen in zwei Hälften
  const half = s.n === 4 ? 8 : s.n === 3 ? 4 : 2;
  const least = (half + 1) * (s.n === 4 ? 21 : 26);
  const ty = texts(x, y, full, bottom - least - 8, s.n === 4 ? 2 : 3) + 2;
  const tw = (full - 8) / 2;
  const h = Math.max(least, Math.min(bottom - ty, (half + 1) * 32));
  const th = truthTable(v, { x, y: ty, w: tw, h }, s, 0, half, 32);
  truthTable(v, { x: x + tw + 8, y: ty, w: tw, h }, s, half, half, 32);
  tileIfRoom(v, { x, y: ty + th + 8, w: full, h: bottom - ty - th - 8 }, 'presse', '', 130);
}
