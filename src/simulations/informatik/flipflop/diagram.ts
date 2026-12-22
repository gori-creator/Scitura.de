/**
 * Zeitdiagramm mit Signalzeilen: Werte 0, 1, `v` (verboten) und `x`
 * (unbestimmt), Marke für die aktuelle Zeit, hervorgehobene Flanken und
 * antippbare Zellen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { text, type View } from './common';
import type { Level } from './model';

export interface DiagramRow {
  label: string;
  /** Ein Wert je Abschnitt. */
  values: readonly Level[];
  color: string;
  /** Verdeckt (Aufgabenmodus): nur die leere Zeile. */
  veil?: boolean;
  /** Abschnitte je Tippfläche (z. B. 2) mit Kennung und Vorlesetext. */
  tap?: { width: number; id: (cell: number) => string; label: (cell: number) => string };
  /** Nach dieser Zeile eine Trennlinie. */
  rule?: boolean;
}

export interface DiagramOptions {
  rows: readonly DiagramRow[];
  /** Zahl der Abschnitte. */
  count: number;
  /** Aktuelle Zeit (letzter gezeigter Abschnitt, 0 … count − 1). */
  now: number;
  /** Beschriftung der Achse: Abschnitt → Text (leer = keine). */
  tick?: (i: number) => string;
  /** Senkrechte Linien mit Pfeil nach oben (steigende Flanken). */
  edges?: readonly number[];
  /** Antippen der Achse setzt die Zeit. */
  timeTap?: boolean;
  labelW?: number;
  /** Je zwei Abschnitte gehören zusammen: Achsenzahl mittig darüber (Kennung am zweiten). */
  paired?: boolean;
  /** Ohne Wertespalte rechts. */
  noValues?: boolean;
  /** Höchste Zeilenhöhe. */
  maxRow?: number;
}

export function drawDiagram(v: View, r: Rect, o: DiagramOptions): void {
  const g = v.g;
  const th = v.th;
  const labelW = o.labelW ?? 34;
  const valueW = 20;
  const x0 = r.x + labelW;
  const w = (r.w - labelW - valueW) / o.count;
  const head = 18;
  const rh = Math.min(o.maxRow ?? 46, (r.h - head - 2) / o.rows.length);
  const bottom = r.y + head + rh * o.rows.length;
  for (let k = 0; k < o.count; k++) {
    if (k % 2) {
      g.fillStyle = withAlpha(th.text, 0.035);
      g.fillRect(x0 + k * w, r.y + head, w, rh * o.rows.length);
    }
    const label = o.tick?.(k);
    const current = !v.hidden && (o.paired ? (k >> 1) === (o.now >> 1) : k === o.now);
    if (label) text(v, label, x0 + (o.paired ? k : k + 0.5) * w, r.y + 12, { size: 11, mono: true, align: 'center', color: current ? th.text : th.muted, weight: current ? 700 : 400 });
    if (o.timeTap) v.hit(`t${k}`, { x: x0 + k * w, y: r.y, w, h: head });
  }
  for (const e of o.edges ?? []) {
    const x = x0 + e * w;
    g.save();
    g.strokeStyle = withAlpha(th.series[4]!, 0.8);
    g.lineWidth = 1;
    g.setLineDash([3, 4]);
    g.beginPath();
    g.moveTo(x, r.y + head);
    g.lineTo(x, bottom);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = th.series[4]!;
    g.beginPath();
    g.moveTo(x, r.y + head - 5);
    g.lineTo(x - 4, r.y + head + 2);
    g.lineTo(x + 4, r.y + head + 2);
    g.closePath();
    g.fill();
    g.restore();
  }
  o.rows.forEach((row, j) => {
    const top = r.y + head + j * rh;
    const hi = top + rh * 0.22;
    const lo = top + rh * 0.8;
    const yOf = (value: Level) => (value === 1 ? hi : value === 'x' ? (hi + lo) / 2 : lo);
    text(v, row.label, x0 - 6, top + rh / 2 + 1, { size: 12.5, weight: 700, align: 'right', base: 'middle' });
    if (row.rule) {
      g.fillStyle = withAlpha(th.text, 0.35);
      g.fillRect(r.x, top + rh - 0.75, r.w, 1.5);
    }
    if (row.veil) {
      text(v, '?', x0 + (o.count * w) / 2, top + rh / 2 + 1, { size: 15, weight: 700, align: 'center', base: 'middle', color: th.muted });
      return;
    }
    let prev: Level | null = null;
    for (let k = 0; k < o.count; k++) {
      const value = row.values[k] ?? 0;
      const x = x0 + k * w;
      const y = yOf(value);
      const bad = value === 'v' || value === 'x';
      const color = bad ? th.series[1]! : value === 1 ? row.color : th.muted;
      g.save();
      g.globalAlpha = k <= o.now ? 1 : 0.22;
      if (value === 1) {
        g.fillStyle = withAlpha(row.color, 0.28);
        g.fillRect(x, hi, w + 0.5, lo - hi);
      }
      if (bad) {
        // Schraffur, damit man es auch ohne Farbe erkennt
        g.fillStyle = withAlpha(th.series[1]!, 0.16);
        g.fillRect(x, hi, w + 0.5, lo - hi);
        g.strokeStyle = th.series[1]!;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x, lo);
        g.lineTo(x + w, hi);
        g.stroke();
      }
      g.strokeStyle = color;
      g.lineWidth = value === 1 ? 2.8 : 1.5;
      g.beginPath();
      if (prev !== null && yOf(prev) !== y) {
        g.moveTo(x, yOf(prev));
        g.lineTo(x, y);
      } else g.moveTo(x, y);
      g.lineTo(x + w, y);
      g.stroke();
      g.restore();
      prev = value;
    }
    const cur = row.values[Math.min(o.now, o.count - 1)] ?? 0;
    const shown = cur === 'x' ? '?' : cur === 'v' ? '0' : String(cur);
    if (!o.noValues) text(v, shown, r.x + r.w - 7, top + rh / 2 + 1, { size: 12.5, mono: true, weight: 700, align: 'center', base: 'middle', color: cur === 'v' || cur === 'x' ? th.series[1]! : th.text });
    if (row.tap) {
      for (let c = 0; c * row.tap.width < o.count; c++) {
        const rect = { x: x0 + c * row.tap.width * w, y: top + 1, w: row.tap.width * w, h: rh - 2 };
        g.save();
        g.strokeStyle = withAlpha(th.text, 0.14);
        g.lineWidth = 1;
        g.strokeRect(rect.x + 0.5, rect.y + 2, rect.w - 1, rect.h - 4);
        g.restore();
        v.hit(row.tap.id(c), rect, row.tap.label(c));
      }
    }
  });
  if (o.now < o.count - 1 && !v.hidden) {
    const x = x0 + (o.now + 1) * w;
    g.save();
    g.strokeStyle = th.series[4]!;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, r.y + head - 2);
    g.lineTo(x, bottom);
    g.stroke();
    g.restore();
  }
}
