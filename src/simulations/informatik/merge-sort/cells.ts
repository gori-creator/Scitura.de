/** Zellen mit Werten: die gemeinsame Darstellung für Teile, Zeiger und Stapel. */
import { roundRect, withAlpha } from '../../../sim-core';
import { text, type View } from './common';
import type { SortItem } from '../../../sim-core/info';

export interface CellLook {
  /** Farbe von Rahmen und Tönung; ohne Angabe grau. */
  color?: string;
  /** Kräftiger Rahmen für den gerade wichtigen Wert. */
  strong?: boolean;
  /** Schon benutzt: blass. */
  faded?: boolean;
}
/** Kommt ein Wert mehrfach vor? Dann bekommen die Werte Buchstaben. */
export const hasTwins = (items: readonly SortItem[]): boolean => new Set(items.map((x) => x.v)).size < items.length;
export const itemLabel = (x: SortItem, twins: boolean): string => (twins ? `${x.v}${String.fromCharCode(97 + (x.id % 26))}` : String(x.v));

/** Eine Zelle; `null` ist ein freier Platz. */
export function drawCell(v: View, x: number, y: number, w: number, h: number, item: SortItem | null, twins: boolean, look: CellLook = {}): void {
  const g = v.g;
  const col = look.color ?? withAlpha(v.th.text, 0.45);
  g.save();
  if (look.faded) g.globalAlpha = 0.45;
  roundRect(g, x + 1, y, Math.max(4, w - 2), h, Math.min(6, h / 4));
  g.fillStyle = item && look.color ? withAlpha(look.color, look.strong ? (v.th.dark ? 0.5 : 0.32) : v.th.dark ? 0.26 : 0.14) : withAlpha(v.th.text, 0.03);
  g.fill();
  g.strokeStyle = item ? col : withAlpha(v.th.text, 0.25);
  g.lineWidth = look.strong ? 2.5 : 1;
  g.setLineDash(item ? [] : [3, 3]);
  g.stroke();
  g.restore();
  if (!item || h < 12) return;
  const s = itemLabel(item, twins);
  const size = Math.min(17, h * 0.62, (w - 3) / (s.length * 0.62));
  // Unter 11 px wäre die Zahl nicht lesbar; dann bleibt nur die Farbe
  if (size < 10) return;
  text(v, s, x + w / 2, y + h / 2 + 0.5, { size: Math.max(11, size), weight: 700, align: 'center', base: 'middle', mono: true, color: look.faded ? withAlpha(v.th.text, 0.72) : v.th.text });
}

/** Klammer mit Beschriftung unter einem Bereich. */
export function bracket(v: View, x0: number, x1: number, y: number, label: string, color: string): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x0 + 2, y);
  g.lineTo(x0 + 2, y + 5);
  g.lineTo(x1 - 2, y + 5);
  g.lineTo(x1 - 2, y);
  g.stroke();
  g.restore();
  if (label) text(v, label, (x0 + x1) / 2, y + 19, { size: 12, align: 'center', color, weight: 600 });
}

/** Spielkarte; `label` leer = Rückseite. */
export function drawPlayingCard(v: View, x: number, y: number, w: number, h: number, label: string, color: string, strong = false): void {
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 7);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(color, strong ? (v.th.dark ? 0.45 : 0.28) : v.th.dark ? 0.22 : 0.1);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = strong ? 2.5 : 1.3;
  g.stroke();
  g.restore();
  text(v, label, x + w / 2, y + h / 2 + 1, { size: Math.min(24, w * 0.5), weight: 700, align: 'center', base: 'middle', mono: true });
}
