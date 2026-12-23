/**
 * Gemeinsame Teile der Ansichten: Schaltbild mit antippbaren Schaltern,
 * Wahrheitstafel, schriftliche Addition und die Kette kleiner Bausteine.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawCircuit, evaluate, fitGeom, nodeRect, type Circuit, type Signal } from '../../../sim-core/info';
import { carryWord, measure, sub, sumSym, text, type View } from './common';
import type { Bit, FirstStage, WrittenColumn } from './model';

/* ------------------------------ Schaltbild ---------------------------- */

export interface CircuitViewOptions {
  /** Namen der Schalter (Reihenfolge der Eingänge) und Lampen. */
  inNames: readonly string[];
  outNames: readonly string[];
  inputs: readonly Bit[];
  /** Kennung der Tippfläche je Schalter (`sw0`, `sw1` …); ohne sind sie nicht antippbar. */
  taps?: readonly string[];
  maxU?: number;
  /** Ausgänge verdecken (Aufgabenmodus, Aufgabe). */
  veil?: boolean;
}

/** Schaltbild zeichnen; mit `veil` bleiben Ausgänge und Gatter offen (gestrichelt, „?“). */
export function drawNet(v: View, r: Rect, c: Circuit, o: CircuitViewOptions): void {
  const values: Signal[] = evaluate(c, o.inputs);
  if (o.veil) c.nodes.forEach((n, i) => n.type !== 'in' && (values[i] = null));
  const ins = c.nodes.flatMap((n, i) => (n.type === 'in' ? [i] : []));
  const outs = c.nodes.flatMap((n, i) => (n.type === 'out' ? [i] : []));
  const names = (i: number) => (c.nodes[i]!.type === 'in' ? (o.inNames[ins.indexOf(i)] ?? '') : c.nodes[i]!.type === 'out' ? (o.outNames[outs.indexOf(i)] ?? '') : '');
  const gm = fitGeom(r, c, o.maxU ?? 24);
  // In kleinen Lampen ist neben „?“ kein Platz für den Tiefzeiger
  const short = (i: number) => (gm.u < 13 && c.nodes[i]!.type === 'out' ? names(i).slice(0, 1) : names(i));
  drawCircuit(v.g, v.th, gm, c, { style: v.style, values, names: short, digits: gm.u >= 10 && !o.veil });
  if (!o.taps) return;
  ins.forEach((i, k) => {
    const q = nodeRect(gm, c.nodes[i]!);
    const mx = Math.max(0, (46 - q.w) / 2);
    const my = Math.max(0, (46 - q.h) / 2);
    const id = o.taps![k];
    if (id) v.hit(id, { x: q.x - mx, y: q.y - my, w: q.w + 2 * mx, h: q.h + 2 * my }, v.tr('kSwitch', { n: o.inNames[k]!, v: o.inputs[k]! }));
  });
}

/* ----------------------------- Wahrheitstafel ------------------------- */

export interface TableColumn {
  label: string;
  cells: string[];
  /** Ergebnisspalte: abgesetzt und fett. */
  result?: boolean;
  /** Breite im Verhältnis zu den anderen Spalten (Standard 1). */
  flex?: number;
  marks?: ('ok' | 'no' | null)[];
}

/** Tafel in ein Rechteck zeichnen; die Zeilen passen sich der Höhe an. */
export function drawTable(v: View, r: Rect, columns: readonly TableColumn[], current: number, rowLabel: ((k: number) => string) | null): number {
  const g = v.g;
  const rows = columns[0]!.cells.length;
  const rh = Math.min(30, r.h / (rows + 1));
  const total = columns.reduce((a, c) => a + (c.flex ?? 1), 0);
  const xs: { x: number; w: number }[] = [];
  let x = r.x;
  for (const c of columns) {
    const w = (r.w * (c.flex ?? 1)) / total;
    xs.push({ x, w });
    x += w;
  }
  const size = Math.max(11, Math.min(15, rh * 0.56));
  if (current >= 0) {
    roundRect(g, r.x, r.y + rh * (current + 1), r.w, rh, 5);
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.3 : 0.16);
    g.fill();
    g.strokeStyle = v.th.series[0]!;
    g.lineWidth = 1.6;
    g.stroke();
  }
  columns.forEach((c, i) => {
    const q = xs[i]!;
    text(v, c.label, q.x + q.w / 2, r.y + rh * 0.68, { size: Math.min(13, size), weight: 700, align: 'center' });
    c.cells.forEach((s, k) => {
      const y = r.y + rh * (k + 1) + rh / 2 + 1;
      const mark = c.marks?.[k];
      text(v, s, q.x + q.w / 2 - (mark ? 7 : 0), y, { size, mono: true, weight: c.result ? 700 : 400, align: 'center', base: 'middle' });
      if (mark) text(v, mark === 'ok' ? '✓' : '✗', q.x + q.w / 2 + measure(v, s, size, 700, true) / 2 + 2, y, { size: size + 1, weight: 700, align: 'center', base: 'middle', color: mark === 'ok' ? v.th.series[2]! : v.th.series[1]! });
    });
  });
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(r.x, r.y + rh);
  g.lineTo(r.x + r.w, r.y + rh);
  const first = columns.findIndex((c) => c.result);
  if (first > 0) {
    g.moveTo(xs[first]!.x, r.y);
    g.lineTo(xs[first]!.x, r.y + rh * (rows + 1));
  }
  g.stroke();
  g.restore();
  if (rowLabel) for (let k = 0; k < rows; k++) v.hit(`row${k}`, { x: r.x, y: r.y + rh * (k + 1), w: r.w, h: rh }, rowLabel(k));
  return rh * (rows + 1);
}

/* ------------------------- Schriftliche Addition ---------------------- */

export interface WrittenOptions {
  /** Ergebniszeile als „?“ (Aufgabe). */
  blank?: boolean;
  /** Spalten, deren Ergebnis noch nicht feststeht (Stelle i). */
  pending?: (i: number) => boolean;
  /** Stelle 0 bekommt keinen Übertrag (Halbaddierer). */
  first?: FirstStage;
  /** Letzter Übertrag zählt zum Ergebnis, auch wenn er 0 ist. */
  keepLead?: boolean;
}

/**
 * Schriftliche Addition im Binärsystem: Zeilen Übertrag, A, B, Ergebnis.
 * Die linke Spalte ist der Übertrag aus der höchsten Stelle.
 */
export function drawWritten(v: View, r: Rect, cols: readonly WrittenColumn[], o: WrittenOptions = {}): void {
  const g = v.g;
  const labelW = 26;
  const cw = Math.min(30, (r.w - labelW) / cols.length);
  const rh = Math.min(24, r.h / 4);
  const size = Math.max(11, Math.min(17, rh * 0.68, cw * 0.72));
  const x0 = r.x + labelW + Math.max(0, (r.w - labelW - cw * cols.length) / 2);
  const cx = (k: number) => x0 + cw * (k + 0.5);
  const cy = (row: number) => r.y + rh * (row + 0.5) + 1;
  const top = cols.length;
  text(v, carryWord(v.lang), x0 - 8, cy(0), { size: 12, align: 'right', base: 'middle', color: v.th.muted });
  text(v, 'A', x0 - 8, cy(1), { size: 13, weight: 700, align: 'right', base: 'middle' });
  text(v, '+ B', x0 - 8, cy(2), { size: 13, weight: 700, align: 'right', base: 'middle' });
  text(v, '=', x0 - 8, cy(3), { size: 14, weight: 700, align: 'right', base: 'middle' });
  cols.forEach((c, k) => {
    const lead = k === 0 && top > 1;
    // Gruppen von vier Bit leicht hinterlegen
    if (!lead && Math.floor(c.i / 4) % 2 === 1) {
      g.fillStyle = withAlpha(v.th.text, 0.05);
      g.fillRect(cx(k) - cw / 2, r.y, cw, rh * 4);
    }
    const carryShown = !(c.i === 0 && o.first === 'halb');
    if (carryShown && !lead) {
      // ohne Werte (Aufgabe, verdeckt) darf auch die Farbe nichts verraten
      const known = !o.blank && !v.hidden && c.carry === 1;
      const col = known ? v.th.series[3]! : v.th.muted;
      text(v, o.blank ? '·' : v.hidden ? '?' : String(c.carry), cx(k), cy(0), { size: Math.max(11, size - 3), mono: true, weight: known ? 700 : 400, align: 'center', base: 'middle', color: col });
    }
    if (c.a !== null) text(v, String(c.a), cx(k), cy(1), { size, mono: true, align: 'center', base: 'middle' });
    if (c.b !== null) text(v, String(c.b), cx(k), cy(2), { size, mono: true, align: 'center', base: 'middle' });
    if (lead && !o.blank && !o.keepLead && c.digit === 0 && !v.hidden) return;
    const unsure = !o.blank && !v.hidden && !lead && o.pending?.(c.i) === true;
    const s = o.blank || v.hidden ? '?' : String(c.digit);
    text(v, s, cx(k), cy(3), { size, mono: true, weight: 700, align: 'center', base: 'middle', color: lead && c.digit === 1 && !o.blank && !v.hidden ? v.th.series[1]! : unsure ? v.th.muted : v.th.text });
    if (unsure) {
      g.save();
      g.strokeStyle = v.th.muted;
      g.setLineDash([3, 2]);
      g.strokeRect(cx(k) - cw * 0.34, cy(3) - rh * 0.42, cw * 0.68, rh * 0.82);
      g.restore();
    }
  });
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x0 - labelW + 2, r.y + rh * 3);
  g.lineTo(x0 + cw * cols.length, r.y + rh * 3);
  g.stroke();
  // Trennstrich zwischen Überlaufspalte und den Stellen
  if (top > 1) {
    g.setLineDash([3, 3]);
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x0 + cw, r.y);
    g.lineTo(x0 + cw, r.y + rh * 4);
    g.stroke();
  }
  g.restore();
}

/* ------------------------------ Bausteinkette ------------------------- */

/** Kleine Kette aus n Bausteinen (Aufgaben, Vergleich), Stelle 0 rechts. */
export function drawMiniChain(v: View, r: Rect, n: number, first: FirstStage): void {
  const g = v.g;
  const shown = Math.min(n, 8);
  const cw = r.w / shown;
  const h = Math.min(44, r.h - 22, cw * 0.9);
  for (let k = 0; k < shown; k++) {
    const i = shown - 1 - k;
    const stage = n > shown && k < 4 ? n - 1 - k : i;
    const x = r.x + cw * k + cw * 0.14;
    const half = stage === 0 && first === 'halb';
    roundRect(g, x, r.y, cw * 0.72, h, 6);
    g.fillStyle = withAlpha(v.th.series[half ? 3 : 0]!, v.th.dark ? 0.3 : 0.15);
    g.fill();
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.4;
    g.stroke();
    text(v, v.tr(half ? 'haShort' : 'faShort'), x + cw * 0.36, r.y + h / 2 + 1, { size: 12, weight: 700, align: 'center', base: 'middle' });
    text(v, sub(stage) === '' ? '' : `${sumSym(v.lang)}${sub(stage)}`, x + cw * 0.36, r.y + h + 16, { size: 11.5, align: 'center', color: v.th.muted });
    if (k < shown - 1) {
      g.beginPath();
      g.moveTo(x + cw * 0.72, r.y + h / 2);
      g.lineTo(x + cw, r.y + h / 2);
      g.stroke();
    }
  }
  if (n > shown) text(v, '…', r.x + cw * 4, r.y - 6, { size: 14, align: 'center' });
}

