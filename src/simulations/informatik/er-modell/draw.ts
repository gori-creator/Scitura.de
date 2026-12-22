/** Bausteine der Diagramme: Entitätstyp, Raute, Attribut, Tabelle und Beispielobjekt. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import type { Table } from './erm';
import { deepColor, mainColor, okColor, warmColor } from './parts';
import { say } from './words';

/** Größte Schrift, bei der `s` in die Breite passt (nie unter 11 px). */
export function fit(v: View, s: string, w: number, size: number, weight: number | string = 400, mono = false): number {
  let z = size;
  while (z > 11 && measure(v, s, z, weight, mono) > w) z -= 0.5;
  return z;
}
export interface Look {
  /** Noch nicht gefunden: gestrichelt mit Fragezeichen. */
  open?: boolean;
  active?: boolean;
}
function finish(v: View, color: string, o: Look): void {
  const g = v.g;
  g.fillStyle = o.open ? withAlpha(v.th.text, 0.03) : withAlpha(color, v.th.dark ? 0.3 : 0.16);
  g.fill();
  g.strokeStyle = o.active ? warmColor(v) : o.open ? withAlpha(v.th.text, 0.35) : color;
  g.lineWidth = o.active ? 3 : 1.6;
  g.setLineDash(o.open ? [5, 4] : []);
  g.stroke();
  g.setLineDash([]);
}
/** Entitätstyp: Rechteck. */
export function drawEntity(v: View, r: Rect, name: string, o: Look = {}): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  finish(v, mainColor(v), o);
  g.restore();
  const s = o.open ? '?' : name;
  text(v, s, r.x + r.w / 2, r.y + r.h / 2, { size: fit(v, s, r.w - 8, 14.5, 700), weight: 700, align: 'center', base: 'middle' });
}
/** Beziehung: Raute. */
export function drawDiamond(v: View, r: Rect, name: string, o: Look = {}): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.moveTo(r.x, r.y + r.h / 2);
  g.lineTo(r.x + r.w / 2, r.y);
  g.lineTo(r.x + r.w, r.y + r.h / 2);
  g.lineTo(r.x + r.w / 2, r.y + r.h);
  g.closePath();
  finish(v, deepColor(v), o);
  g.restore();
  const s = o.open ? '?' : name;
  text(v, s, r.x + r.w / 2, r.y + r.h / 2, { size: fit(v, s, r.w * 0.74, 13, 600), weight: 600, align: 'center', base: 'middle' });
}
/** Attribut: Ellipse, beim Schlüssel mit unterstrichenem Namen. */
export function drawAttr(v: View, r: Rect, name: string, o: Look & { key?: boolean } = {}): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.ellipse(r.x + r.w / 2, r.y + r.h / 2, Math.max(1, r.w / 2), Math.max(1, r.h / 2), 0, 0, Math.PI * 2);
  finish(v, okColor(v), o);
  g.restore();
  const s = o.open ? '?' : name;
  const size = fit(v, s, r.w - 12, 12.5, 500);
  const cy = r.y + r.h / 2;
  text(v, s, r.x + r.w / 2, cy, { size, weight: 500, align: 'center', base: 'middle' });
  if (!o.key || o.open) return;
  const w = measure(v, s, size, 500);
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(r.x + (r.w - w) / 2, cy + size * 0.55);
  g.lineTo(r.x + (r.w + w) / 2, cy + size * 0.55);
  g.stroke();
  g.restore();
}

/* ---------------- Tabelle ---------------- */
export interface TableLook {
  /** Zeilen, sonst nur das Schema. */
  rows?: readonly (readonly string[])[];
  /** Hervorgehobene Spalten (neu in diesem Schritt). */
  fresh?: (col: string) => boolean;
  /** Ganze Tabelle hervorheben. */
  active?: boolean;
  line?: number;
}
export const tableH = (rows: number, line = 19): number => 20 + line + 4 + rows * line;
/** Kopf mit Tabellenname, Spalten (Primärschlüssel unterstrichen, Fremdschlüssel mit Pfeil) und Zeilen. */
export function drawTable(v: View, x: number, y: number, w: number, t: Pick<Table, 'name' | 'cols'>, o: TableLook = {}): number {
  const g = v.g;
  const line = o.line ?? 19;
  const names = t.cols.map((c) => (c.ref ? '↑' : '') + say(c.name, v.lang));
  const cells = (o.rows ?? []).map((r) => r.map((c) => say(c, v.lang)));
  // Breite der Spalten nach dem längsten Inhalt
  const len = names.map((n, i) => Math.max(3, n.length, ...cells.map((r) => (r[i] ?? '').length)) + 1.4);
  const sum = len.reduce((a, b) => a + b, 0);
  const used = Math.min(w, Math.max(sum * 8.4, measure(v, say(t.name, v.lang), 14, 700) + 12));
  const cw = len.map((l) => (l / sum) * used);
  const top = y + 20;
  const h = line + 4 + cells.length * line;
  text(v, say(t.name, v.lang), x, y + 14, { size: 14, weight: 700, color: o.active ? warmColor(v) : undefined });
  g.save();
  g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.26 : 0.13);
  g.fillRect(x, top, used, line + 4);
  let cx = x;
  t.cols.forEach((c, i) => {
    if (o.fresh?.(c.name)) {
      g.fillStyle = withAlpha(warmColor(v), v.th.dark ? 0.36 : 0.26);
      g.fillRect(cx, top, cw[i]!, h);
    }
    cx += cw[i]!;
  });
  g.strokeStyle = o.active ? warmColor(v) : withAlpha(v.th.text, 0.5);
  g.lineWidth = o.active ? 2 : 1.2;
  g.strokeRect(x, top, used, h);
  g.lineWidth = 1;
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.beginPath();
  cx = x;
  for (const q of cw.slice(0, -1)) {
    cx += q;
    g.moveTo(cx, top);
    g.lineTo(cx, top + h);
  }
  for (let k = 0; k < cells.length; k++) {
    g.moveTo(x, top + line + 4 + k * line);
    g.lineTo(x + used, top + line + 4 + k * line);
  }
  g.stroke();
  cx = x;
  const size = Math.min(...names.map((n, i) => fit(v, n, cw[i]! - 6, 13, 700, true)));
  names.forEach((n, i) => {
    const mid = top + (line + 4) / 2;
    const c = t.cols[i]!;
    text(v, n, cx + 4, mid, { size, weight: c.pk || c.ref ? 700 : 400, mono: true, base: 'middle' });
    if (c.pk) {
      const arrow = c.ref ? measure(v, '↑', size, 700, true) : 0;
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(cx + 4 + arrow, mid + size * 0.55);
      g.lineTo(cx + 4 + measure(v, n, size, 700, true), mid + size * 0.55);
      g.stroke();
    }
    cells.forEach((r, k) => {
      const s = r[i] ?? '';
      text(v, s, cx + 4, top + line + 4 + (k + 0.5) * line, { size: fit(v, s, cw[i]! - 6, 12.5, 400, true), mono: true, base: 'middle' });
    });
    cx += cw[i]!;
  });
  g.restore();
  return 20 + h;
}

/** Einzelner Datensatz zum Antippen, mit zweiter Zeile. */
export function drawRecord(v: View, r: Rect, title: string, sub: string, o: { active?: boolean; color?: string } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = o.active ? withAlpha(mainColor(v), v.th.dark ? 0.26 : 0.12) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.03);
  g.fill();
  g.strokeStyle = o.active ? mainColor(v) : withAlpha(v.th.text, 0.4);
  g.lineWidth = o.active ? 2.4 : 1.3;
  g.stroke();
  g.restore();
  text(v, title, r.x + r.w / 2, r.y + r.h / 2 - 8, { size: fit(v, title, r.w - 10, 14, 600), weight: 600, align: 'center', base: 'middle' });
  text(v, sub, r.x + r.w / 2, r.y + r.h / 2 + 11, { size: fit(v, sub, r.w - 8, 12, 500), weight: 500, align: 'center', base: 'middle', color: o.color ?? v.th.muted });
}
export function line(v: View, a: readonly [number, number], b: readonly [number, number], o: { color?: string; width?: number; dashed?: boolean } = {}): void {
  const g = v.g;
  g.save();
  g.strokeStyle = o.color ?? withAlpha(v.th.text, 0.55);
  g.lineWidth = o.width ?? 1.6;
  g.setLineDash(o.dashed ? [5, 4] : []);
  g.beginPath();
  g.moveTo(...a);
  g.lineTo(...b);
  g.stroke();
  g.restore();
}
