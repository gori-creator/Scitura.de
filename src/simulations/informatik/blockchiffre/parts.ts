/** Bitfelder, Bitstreifen, Ersetzungstabelle, Tabellen und Säulendiagramm. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { line, mainColor, measure, text, type View } from './common';
import { bitAt, hex1, SBOX, targetOf } from './model';

/* ---------------- Zeichen der vier Gruppen ---------------- */

const GROUP_SERIES = [0, 3, 2, 4] as const;
export const groupColor = (v: Pick<View, 'th'>, g: number): string => v.th.series[GROUP_SERIES[g % 4]!]!;

/** Kreis, Quadrat, Dreieck, Raute: Die Herkunft ist auch ohne Farbe erkennbar. */
export function groupMark(v: View, g: number, x: number, y: number, r: number): void {
  const c = v.g;
  c.save();
  c.beginPath();
  if (g === 0) c.arc(x, y, r, 0, Math.PI * 2);
  else if (g === 1) c.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
  else {
    const pts = g === 2 ? [[0, -1.2], [1.1, 0.85], [-1.1, 0.85]] : [[0, -1.35], [1.15, 0], [0, 1.35], [-1.15, 0]];
    pts.forEach(([a, b], i) => (i ? c.lineTo(x + a! * r, y + b! * r) : c.moveTo(x + a! * r, y + b! * r)));
    c.closePath();
  }
  c.fillStyle = groupColor(v, g);
  c.fill();
  c.restore();
}

/* ---------------- Bitzelle ---------------- */

interface CellOptions {
  changed?: boolean;
  /** Herkunftsgruppe (0 bis 3) als Zeichen oben links. */
  origin?: number | null;
  selected?: boolean;
  hidden?: boolean;
}

export function bitCell(v: View, r: Rect, bit: number, o: CellOptions = {}): void {
  const g = v.g;
  const th = v.th;
  g.save();
  roundRect(g, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 4);
  g.fillStyle = !o.hidden && bit ? withAlpha(mainColor(v), th.dark ? 0.42 : 0.24) : withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.28);
  g.lineWidth = 1;
  g.stroke();
  if (o.changed && !o.hidden) {
    // Rahmen und Strich: geändert, auch ohne Farbe erkennbar
    roundRect(g, r.x + 1.2, r.y + 1.2, r.w - 2.4, r.h - 2.4, 3);
    g.strokeStyle = th.series[1]!;
    g.lineWidth = 2.4;
    g.stroke();
    g.fillStyle = th.series[1]!;
    g.fillRect(r.x + r.w * 0.22, r.y + r.h - 5, r.w * 0.56, 2.5);
  }
  if (o.selected) {
    roundRect(g, r.x - 1.5, r.y - 1.5, r.w + 3, r.h + 3, 5);
    g.strokeStyle = th.text;
    g.lineWidth = 2;
    g.stroke();
  }
  g.restore();
  const withMark = o.origin !== null && o.origin !== undefined && r.w >= 20;
  if (withMark) groupMark(v, o.origin!, r.x + 7, r.y + 7, 3.4);
  text(v, o.hidden ? '?' : String(bit), r.x + r.w / 2 + (withMark && r.w < 30 ? 3 : 0), r.y + r.h / 2 + (withMark && r.w < 30 ? 2 : 0.5), {
    size: Math.min(17, Math.max(12, r.h * 0.5)),
    weight: 700,
    align: 'center',
    base: 'middle',
    mono: true,
  });
}

/* ---------------- 4×4-Feld ---------------- */

export interface GridOptions {
  head?: string;
  changed?: number;
  /** `'row'`: Zeichen der Zeile; `'col'`: Zeichen der Herkunft nach dem Vertauschen. */
  marks?: 'row' | 'col' | null;
  hidden?: boolean;
  /** Hex-Ziffer je Zeile rechts daneben. */
  hex?: boolean;
  /** Bits antippbar: Kennung `prefix-1` … `prefix-16`. */
  tap?: string;
  tapLabel?: (i: number) => string;
  selected?: number;
  /** Spaltennummern 1 bis 4 über dem Feld (für Aufgaben nach Zeile und Spalte). */
  cols?: boolean;
}

export const gridWidth = (cell: number): number => 14 + 4 * cell + 18;
export const gridHeight = (cell: number, head: boolean): number => (head ? 19 : 0) + 4 * cell;

/** Ein Block als 4×4-Feld: Zeile = Gruppe, links die Nummer, rechts die Hex-Ziffer. */
export function grid(v: View, x: number, y: number, cell: number, value: number, o: GridOptions = {}): void {
  let top = y;
  if (o.head) {
    line(v, o.head, x + gridWidth(cell) / 2, y + 13, gridWidth(cell) + 8, { size: 12.5, weight: 700, align: 'center' });
    top += 19;
  }
  if (o.cols) {
    for (let col = 0; col < 4; col++) text(v, String(col + 1), x + 14 + col * cell + cell / 2 - 1, top + 12, { size: 12, color: v.th.muted, align: 'center' });
    top += 17;
  }
  for (let i = 0; i < 16; i++) {
    const r: Rect = { x: x + 14 + (i % 4) * cell, y: top + Math.floor(i / 4) * cell, w: cell - 2, h: cell - 2 };
    const origin = o.marks === 'row' ? Math.floor(i / 4) : o.marks === 'col' ? Math.floor(targetOf(i) / 4) : null;
    bitCell(v, r, bitAt(value, i), { changed: !!((o.changed ?? 0) & (1 << (15 - i))), origin, hidden: o.hidden, selected: o.selected === i + 1 });
    if (o.tap) v.hit(`${o.tap}-${i + 1}`, r, o.tapLabel?.(i + 1));
  }
  for (let row = 0; row < 4; row++) {
    const cy = top + row * cell + cell / 2;
    text(v, String(row + 1), x + 6, cy, { size: 12, color: v.th.muted, align: 'center', base: 'middle' });
    if (o.hex !== false) text(v, o.hidden ? '?' : hex1(value >>> (12 - 4 * row)), x + 16 + 4 * cell + 7, cy, { size: 14, weight: 700, align: 'center', base: 'middle', mono: true });
  }
}

/* ---------------- 16 Bit in einer Zeile ---------------- */

export interface StripOptions {
  changed?: number;
  hidden?: boolean;
  tap?: string;
  tapLabel?: (i: number) => string;
  selected?: number;
}

/** Vier Gruppen nebeneinander; `w` ist die ganze Breite. */
export function strip(v: View, x: number, y: number, w: number, h: number, value: number, o: StripOptions = {}): void {
  const gap = Math.min(8, Math.max(4, w * 0.02));
  const cw = (w - 3 * gap) / 16;
  for (let i = 0; i < 16; i++) {
    const r: Rect = { x: x + i * cw + Math.floor(i / 4) * gap, y, w: cw - 1, h };
    bitCell(v, r, bitAt(value, i), { changed: !!((o.changed ?? 0) & (1 << (15 - i))), hidden: o.hidden, selected: o.selected === i + 1 });
    if (o.tap) v.hit(`${o.tap}-${i + 1}`, r, o.tapLabel?.(i + 1));
  }
}

/* ---------------- Ersetzungstabelle ---------------- */

/** Höhe der Tabelle bei Breite `w`. */
export const sboxHeight = (w: number): number => (w >= 400 ? 48 : 102);

/** Tabelle x → S(x) in Hex; benutzte Spalten sind umrahmt. Schmal in zwei Teilen. */
export function sboxTable(v: View, x: number, y: number, w: number, used: ReadonlySet<number>): number {
  const parts = w >= 400 ? 1 : 2;
  const cols = 16 / parts;
  const cw = (w - 18) / cols;
  for (let p = 0; p < parts; p++) {
    const top = y + p * 54;
    text(v, v.tr('sboxIn'), x + 8, top + 12, { size: 12, color: v.th.muted, align: 'center', base: 'middle' });
    text(v, v.tr('sboxOut'), x + 8, top + 36, { size: 12, color: v.th.muted, align: 'center', base: 'middle' });
    for (let c = 0; c < cols; c++) {
      const n = p * cols + c;
      const cx = x + 18 + c * cw;
      const on = used.has(n);
      const g = v.g;
      g.save();
      roundRect(g, cx + 0.5, top, cw - 2, 48, 4);
      g.fillStyle = withAlpha(on ? mainColor(v) : v.th.text, on ? (v.th.dark ? 0.35 : 0.18) : v.th.dark ? 0.06 : 0.035);
      g.fill();
      g.strokeStyle = on ? mainColor(v) : withAlpha(v.th.text, 0.2);
      g.lineWidth = on ? 2.2 : 1;
      g.stroke();
      g.restore();
      text(v, hex1(n), cx + cw / 2 - 0.5, top + 12, { size: 12, color: v.th.muted, align: 'center', base: 'middle', mono: true });
      text(v, hex1(SBOX[n]!), cx + cw / 2 - 0.5, top + 36, { size: 14, weight: 700, align: 'center', base: 'middle', mono: true });
    }
  }
  return sboxHeight(w);
}

/* ---------------- Tabelle ---------------- */

export interface TableOptions {
  /** Anteile der Spaltenbreiten. */
  widths?: readonly number[];
  highlight?: (row: number, col: number) => boolean;
  rowH?: number;
  mono?: boolean;
  /** Zeilen antippbar: Kennung je Zeile. */
  tap?: (row: number) => { id: string; label: string } | null;
}

export const tableHeight = (rows: number, rowH = 22): number => (rows + 1) * rowH + 2;

export function table(v: View, x: number, y: number, w: number, head: readonly string[], rows: readonly (readonly string[])[], o: TableOptions = {}): number {
  const rowH = o.rowH ?? 22;
  const parts = o.widths ?? head.map(() => 1);
  const sum = parts.reduce((a, b) => a + b, 0);
  const left = parts.map((_, i) => x + (parts.slice(0, i).reduce((a, b) => a + b, 0) / sum) * w);
  const width = parts.map((p) => (p / sum) * w);
  const g = v.g;
  head.forEach((h, i) => line(v, h, left[i]! + width[i]! / 2, y + rowH - 7, width[i]! - 4, { size: 12, weight: 700, color: v.th.muted, align: 'center' }));
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.beginPath();
  g.moveTo(x, y + rowH - 0.5);
  g.lineTo(x + w, y + rowH - 0.5);
  g.stroke();
  g.restore();
  rows.forEach((row, k) => {
    const top = y + (k + 1) * rowH;
    row.forEach((cell, i) => {
      const on = o.highlight?.(k, i) ?? false;
      if (on) {
        g.save();
        roundRect(g, left[i]! + 1.5, top + 1.5, width[i]! - 3, rowH - 3, 5);
        g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.3 : 0.14);
        g.fill();
        g.strokeStyle = mainColor(v);
        g.lineWidth = 2;
        g.stroke();
        g.restore();
      }
      line(v, cell, left[i]! + width[i]! / 2, top + rowH - 6.5, width[i]! - 4, { size: 13, weight: on ? 700 : 500, align: 'center', mono: o.mono && i > 0 });
    });
    const t = o.tap?.(k);
    if (t) v.hit(t.id, { x, y: top, w, h: rowH }, t.label);
  });
  return tableHeight(rows.length, rowH);
}

/* ---------------- Säulen: Mittel je Rundenzahl ---------------- */

/** Säulen für 1 bis n Runden, gestrichelte Linie bei der Hälfte (8 von 16). Zahlen stehen über den Säulen. */
export function meanChart(v: View, r: Rect, values: readonly (number | null)[], at: number, tap: boolean): void {
  const g = v.g;
  const th = v.th;
  text(v, v.tr('aMean'), r.x, r.y + 12, { size: 12, weight: 700, color: th.muted });
  const p: Rect = { x: r.x + 4, y: r.y + 36, w: r.w - 8, h: r.h - 72 };
  const py = (val: number) => p.y + p.h - (val / 10) * p.h;
  const cw = p.w / values.length;
  values.forEach((val, i) => {
    const bw = Math.min(46, cw - 8);
    const cx = p.x + (i + 0.5) * cw;
    if (val !== null) {
      g.save();
      g.fillStyle = withAlpha(mainColor(v), i + 1 === at ? 0.85 : 0.4);
      g.fillRect(cx - bw / 2, py(val), bw, p.y + p.h - py(val));
      if (i + 1 === at) {
        g.strokeStyle = th.text;
        g.lineWidth = 2;
        g.strokeRect(cx - bw / 2, py(val), bw, p.y + p.h - py(val));
      }
      g.restore();
    }
    const label = val === null ? '?' : v.fmt.num(val, 1);
    // Über der gestrichelten Linie ausweichen, damit keine Zahl auf ihr steht
    let ly = val === null ? p.y + p.h - 8 : py(val) - 5;
    if (Math.abs(ly - 4 - py(8)) < 10) ly = py(8) - 6;
    text(v, label, cx, ly, { size: 12, weight: i + 1 === at ? 700 : 500, align: 'center' });
    text(v, String(i + 1), cx, p.y + p.h + 15, { size: 12, weight: i + 1 === at ? 700 : 400, align: 'center', color: th.muted });
    if (tap) v.hit(`r-${i + 1}`, { x: p.x + i * cw, y: p.y, w: cw, h: p.h + 20 }, `${i + 1}: ${label}`);
  });
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.55);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(p.x, p.y + p.h + 0.5);
  g.lineTo(p.x + p.w, p.y + p.h + 0.5);
  g.stroke();
  g.setLineDash([6, 4]);
  g.lineWidth = 1.6;
  // Die Linie läuft nur zwischen den Zahlen, nicht durch sie
  const gaps = values.map((val, i) => ({ c: p.x + (i + 0.5) * cw, w: measure(v, val === null ? '?' : v.fmt.num(val, 1), { size: 12, weight: 700 }) / 2 + 4, y: val === null ? p.y + p.h - 8 : py(val) - 5 }));
  let from = p.x;
  g.beginPath();
  for (const k of gaps) {
    if (Math.abs(k.y - 4 - py(8)) >= 12) continue;
    g.moveTo(from, py(8));
    g.lineTo(k.c - k.w, py(8));
    from = k.c + k.w;
  }
  g.moveTo(from, py(8));
  g.lineTo(p.x + p.w, py(8));
  g.stroke();
  g.restore();
  text(v, v.tr('aRounds'), r.x + r.w / 2, r.y + r.h - 4, { size: 12, align: 'center', color: th.muted });
  text(v, v.tr('aHalf'), r.x, r.y + 27, { size: 12, color: th.muted });
}
