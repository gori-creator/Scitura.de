/**
 * Die Teile der Maschine: Band mit Schreib-/Lesekopf, Regeltabelle und das
 * Band-Zeit-Bild (eine Zeile je Schritt).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { BLANK, columns, readAt, ruleText, show, stateCount, stateName, type Config, type Machine } from './model';

/** Farbe eines Bandzeichens (immer zusammen mit dem Zeichen selbst). */
export function symbolColor(v: View, symbol: string): string | null {
  if (symbol === BLANK) return null;
  const i = ['1', '0', 'a', 'b', 'c', 'X', 'Y', 'Z', 'A', 'B', '#', '+'].indexOf(symbol);
  const series = [0, 3, 0, 4, 2, 5, 1, 3, 5, 1, 1, 2][i] ?? 0;
  return v.th.series[series]!;
}

export interface TapeOptions {
  /** Position, um die das Band zentriert wird (darf zwischen Feldern liegen). */
  centre: number;
  /** Gezeichnete Kopfposition (für die Bewegung). */
  headAt: number;
  /** Feldgröße; ohne Angabe nach der Höhe. */
  cell?: number;
  /** Positionszahlen unter den Feldern. */
  index?: boolean;
}

/**
 * Band in `r`: oben der Kopf mit dem Zustand, darunter die Felder. Die Enden
 * blassen aus und tragen „…“, weil das Band weitergeht.
 */
export function drawTape(v: View, r: Rect, m: Pick<Machine, 'names'>, c: Config, o: TapeOptions): void {
  const g = v.g;
  const th = v.th;
  const index = o.index ?? true;
  const headH = Math.min(34, r.h * 0.4);
  const size = Math.max(20, Math.min(o.cell ?? 46, r.h - headH - (index ? 18 : 4)));
  const top = r.y + headH;
  const mid = r.x + r.w / 2;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  const first = Math.floor(o.centre - r.w / size / 2) - 1;
  const last = Math.ceil(o.centre + r.w / size / 2) + 1;
  for (let pos = first; pos <= last; pos++) {
    const x = mid + (pos - o.centre - 0.5) * size;
    const s = readAt(c, pos);
    const color = symbolColor(v, s);
    g.fillStyle = color ? withAlpha(color, th.dark ? 0.3 : 0.16) : withAlpha(th.text, th.dark ? 0.05 : 0.025);
    g.fillRect(x, top, size, size);
    g.strokeStyle = withAlpha(th.text, 0.35);
    g.lineWidth = 1;
    g.strokeRect(x + 0.5, top + 0.5, size - 1, size - 1);
    text(v, show(s), x + size / 2, top + size / 2 + 1, { size: s === BLANK ? size * 0.4 : size * 0.52, weight: 700, mono: true, align: 'center', base: 'middle', color: s === BLANK ? th.muted : th.text });
    if (index && x > r.x + 4 && x + size < r.x + r.w - 4) text(v, String(pos).replace('-', '−'), x + size / 2, top + size + 13, { size: 11, align: 'center', color: th.muted });
  }
  // Ausblenden an den Rändern mit „…“
  for (const side of [0, 1]) {
    const fw = Math.min(28, r.w * 0.08);
    const x0 = side ? r.x + r.w - fw : r.x;
    const grad = g.createLinearGradient(x0, 0, x0 + fw, 0);
    grad.addColorStop(side, th.bg);
    grad.addColorStop(1 - side, withAlpha(th.bg, 0));
    g.fillStyle = grad;
    g.fillRect(x0, top - 1, fw, size + 2);
    text(v, '…', side ? r.x + r.w - 2 : r.x + 2, top + size / 2, { size: 15, weight: 700, align: side ? 'right' : 'left', base: 'middle', color: th.muted });
  }
  // Kopf: Rahmen um das Feld, Dreieck und Zustand darüber
  const hx = mid + (o.headAt - o.centre) * size;
  const accent = th.series[0]!;
  g.strokeStyle = accent;
  g.lineWidth = 3;
  roundRect(g, hx - size / 2 + 1, top + 1, size - 2, size - 2, 5);
  g.stroke();
  const label = stateName(m, c.q);
  const lw = Math.max(30, measure(v, label, 14, 700, true) + 16);
  const lh = headH - 11;
  g.fillStyle = accent;
  roundRect(g, hx - lw / 2, r.y + 1, lw, lh, 7);
  g.fill();
  g.beginPath();
  g.moveTo(hx - 8, r.y + lh);
  g.lineTo(hx + 8, r.y + lh);
  g.lineTo(hx, top - 1);
  g.closePath();
  g.fill();
  text(v, label, hx, r.y + 1 + lh / 2, { size: 14, weight: 700, mono: true, align: 'center', base: 'middle', color: th.bg });
  g.restore();
}

export interface TableOptions {
  /** Regel, die als Nächstes angewendet wird. */
  next?: { q: number; symbol: string } | null;
  /** Gerade angewendete Regel. */
  used?: { q: number; symbol: string } | null;
  /** Im Editor ausgewähltes Feld. */
  selected?: { q: number; col: number } | null;
  /** Zustandsname antippbar (`st0` …). */
  stateHits?: boolean;
  /** Felder antippbar (`cell0-1` …). */
  cellHits?: boolean;
  /** Hervorgehobene Zeile (Zustand). */
  row?: number | null;
  rowH?: number;
}

/** Höhe der Tabelle bei gegebener Zeilenhöhe. */
export const tableHeight = (m: Machine, rowH: number): number => 22 + stateCount(m) * rowH;

/** Regeltabelle: Zeile = Zustand, Spalte = gelesenes Zeichen, Eintrag = schreiben, Richtung, Folgezustand. */
export function drawTable(v: View, x: number, y: number, w: number, m: Machine, o: TableOptions = {}): number {
  const g = v.g;
  const th = v.th;
  const cols = columns(m);
  const rowH = o.rowH ?? 24;
  const headW = Math.min(56, Math.max(36, w * 0.12));
  const cw = (w - headW) / cols.length;
  const headH = 22;
  g.save();
  g.fillStyle = withAlpha(th.text, th.dark ? 0.09 : 0.05);
  roundRect(g, x, y, w, headH, 5);
  g.fill();
  g.restore();
  cols.forEach((s, i) => text(v, show(s), x + headW + (i + 0.5) * cw, y + headH / 2 + 1, { size: 14, weight: 700, mono: true, align: 'center', base: 'middle' }));
  for (let q = 0; q < stateCount(m); q++) {
    const ry = y + headH + q * rowH;
    if (o.row === q) {
      g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.18 : 0.08);
      g.fillRect(x, ry, w, rowH);
    }
    g.fillStyle = withAlpha(th.text, 0.14);
    g.fillRect(x, ry + rowH - 1, w, 1);
    const end = m.ends.includes(q);
    const name = stateName(m, q) + (end ? '*' : '');
    text(v, name, x + 6, ry + rowH / 2, { size: 13, weight: 700, mono: true, base: 'middle', color: q === 0 ? th.series[0] : th.text });
    if (o.stateHits) v.hit(`st${q}`, { x, y: ry, w: headW, h: rowH }, v.tr(end ? 'endOff' : 'endOn', { q: stateName(m, q) }));
    // Trennstriche zwischen den Spalten
    g.fillStyle = withAlpha(th.text, 0.14);
    for (let i = 0; i < cols.length; i++) g.fillRect(x + headW + i * cw, ry, 1, rowH);
    cols.forEach((s, i) => {
      const cell: Rect = { x: x + headW + i * cw, y: ry, w: cw, h: rowH };
      const rule = m.rules[q]![i] ?? null;
      const next = o.next?.q === q && o.next.symbol === s;
      const used = o.used?.q === q && o.used.symbol === s;
      const selected = o.selected?.q === q && o.selected.col === i;
      if (next || selected) {
        g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.4 : 0.2);
        roundRect(g, cell.x + 1, cell.y + 1, cell.w - 2, cell.h - 3, 5);
        g.fill();
        g.strokeStyle = th.series[0]!;
        g.lineWidth = 2;
        g.stroke();
      } else if (used) {
        g.save();
        g.strokeStyle = th.series[3]!;
        g.lineWidth = 2;
        g.setLineDash([4, 3]);
        roundRect(g, cell.x + 1.5, cell.y + 1.5, cell.w - 3, cell.h - 4, 5);
        g.stroke();
        g.restore();
      }
      let label = rule ? ruleText(m, rule) : '–';
      let fs = 13;
      // In schmalen Spalten etwas kleiner, damit zwischen den Nachbarn Luft bleibt
      while (fs > 10.5 && measure(v, label, fs, next ? 700 : 400, true) > cell.w - 8) fs -= 0.5;
      if (rule && measure(v, label, fs, next ? 700 : 400, true) > cell.w - 2) label = label.replace(/ /g, '');
      text(v, label, cell.x + cell.w / 2, cell.y + cell.h / 2, { size: fs, mono: true, weight: next || selected ? 700 : 400, align: 'center', base: 'middle', color: rule ? th.text : th.muted });
      if (o.cellHits) v.hit(`cell${q}-${i}`, cell, v.tr('cellAria', { q: stateName(m, q), s: show(s), r: rule ? ruleText(m, rule) : v.tr('noRule') }));
    });
  }
  return headH + stateCount(m) * rowH;
}

/**
 * Band-Zeit-Bild: Jede Zeile ist eine Lage, von oben nach unten. Farbige
 * Felder sind beschriebene Zellen, der Rahmen ist der Kopf. `upto` begrenzt
 * die gezeigten Schritte.
 */
export function drawHistory(v: View, r: Rect, list: readonly Config[], upto: number): void {
  const g = v.g;
  const th = v.th;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.05 : 0.025);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.18);
  g.stroke();
  const end = list[list.length - 1]!;
  const lo = end.min - 1;
  const cells = end.max - lo + 2;
  const inner: Rect = { x: r.x + 34, y: r.y + 6, w: r.w - 40, h: r.h - 12 };
  const cw = Math.min(30, inner.w / cells);
  const x0 = inner.x + (inner.w - cw * cells) / 2;
  const rh = Math.min(22, inner.h / list.length);
  const shown = Math.min(upto, list.length - 1);
  for (let k = 0; k <= shown; k++) {
    const c = list[k]!;
    const y = inner.y + k * rh;
    for (let i = 0; i < cells; i++) {
      const s = readAt(c, lo + i);
      const color = symbolColor(v, s);
      if (color) {
        g.fillStyle = withAlpha(color, th.dark ? 0.75 : 0.6);
        g.fillRect(x0 + i * cw, y, Math.max(1, cw - (cw > 4 ? 1 : 0)), Math.max(1, rh - (rh > 4 ? 1 : 0)));
      }
      if (cw >= 13 && rh >= 13 && s !== BLANK) text(v, s, x0 + (i + 0.5) * cw, y + rh / 2, { size: 11, mono: true, weight: 700, align: 'center', base: 'middle' });
    }
    g.strokeStyle = th.text;
    g.lineWidth = Math.min(2, Math.max(1, rh / 4));
    g.strokeRect(x0 + (c.head - lo) * cw + 0.5, y + 0.5, Math.max(1, cw - 1.5), Math.max(1, rh - 1));
  }
  // Schrittzahlen am linken Rand
  const every = Math.max(1, Math.ceil(16 / rh));
  const marks = new Set<number>([0, shown]);
  for (let k = 0; k <= shown; k += every * 5) marks.add(k);
  let lastY = -Infinity;
  for (const k of [...marks].sort((a, b) => a - b)) {
    const y = inner.y + k * rh + rh / 2;
    if (y - lastY < 13) continue;
    lastY = y;
    text(v, String(k), inner.x - 5, y, { size: 11, align: 'right', base: 'middle', color: th.muted });
  }
  g.restore();
}
