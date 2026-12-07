/**
 * Geometrie und Zeichnung der Tafel: 18 Spalten, 7 Perioden, darunter die
 * beiden f-Reihen. Farben kommen als fertige Werte vom Aufrufer, damit die
 * Tafel in allen Ansichten gleich gezeichnet wird.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { ELEMENTS, elementByZ, lightness, mixColor } from '../../../sim-core/chem';
import { cellOf } from './model';

/** Abstand zwischen Hauptteil und f-Reihen in Zellhöhen. */
const F_GAP = 0.38;
/** Höhe der Tafel in Zellen (7 Perioden + Abstand + 2 f-Reihen). */
export const TABLE_ROWS = 7 + F_GAP + 2;

export interface TableGeometry {
  /** linke obere Ecke der Zelle (Gruppe 1, Periode 1) */
  x: number;
  y: number;
  /** Kantenlänge einer Zelle */
  c: number;
  /** Platz für Gruppennummern oben und Periodennummern links */
  labels: boolean;
  /** Gesamtrahmen */
  rect: Rect;
}

/** Zellgröße und Lage der Tafel in einem Rechteck (zentriert, so groß wie möglich). */
export function tableGeometry(r: Rect, maxCell = 64): TableGeometry {
  // erst ohne, dann mit Beschriftung probieren
  const fit = (labels: boolean) => {
    const extraW = labels ? 0.7 : 0;
    const extraH = labels ? 0.55 : 0;
    return Math.min((r.w - 8) / (18 + extraW), (r.h - 8) / (TABLE_ROWS + extraH), maxCell);
  };
  let c = fit(true);
  const labels = c >= 27;
  if (!labels) c = fit(false);
  c = Math.floor(c * 2) / 2;
  const lw = labels ? c * 0.7 : 0;
  const lh = labels ? c * 0.55 : 0;
  const w = 18 * c + lw;
  const h = TABLE_ROWS * c + lh;
  const x0 = r.x + (r.w - w) / 2 + lw;
  const y0 = r.y + Math.max(4, (r.h - h) / 2) + lh;
  return { x: x0, y: y0, c, labels, rect: { x: x0 - lw, y: y0 - lh, w, h } };
}

/** Natürliche Höhe der Tafel bei gegebener Breite (für Layouts). */
export function tableHeightFor(width: number, maxCell = 64): number {
  const c = Math.min((width - 8) / 18.7, maxCell);
  return Math.ceil((c >= 27 ? TABLE_ROWS + 0.55 : TABLE_ROWS) * c + 10);
}

/** Rechteck der Zelle eines Elements. */
export function cellRect(t: TableGeometry, z: number): Rect {
  const { row, col } = cellOf(z);
  const yRow = row <= 7 ? row - 1 : 7 + F_GAP + (row - 8);
  return { x: t.x + (col - 1) * t.c, y: t.y + yRow * t.c, w: t.c, h: t.c };
}

/** Rechteck einer ganzen Spalte (Gruppe) im Hauptteil, Perioden 1 bis 7. */
export function columnRect(t: TableGeometry, group: number, fromPeriod = 1): Rect {
  return { x: t.x + (group - 1) * t.c, y: t.y + (fromPeriod - 1) * t.c, w: t.c, h: (8 - fromPeriod) * t.c };
}

/** Rechteck einer Periode (Zeile im Hauptteil). */
export function rowRect(t: TableGeometry, period: number): Rect {
  return { x: t.x, y: t.y + (period - 1) * t.c, w: 18 * t.c, h: t.c };
}

/** Freie Fläche über den Nebengruppen (Perioden 1–3, Gruppen 3–12) für Legenden und Pfeile. */
export function gapRect(t: TableGeometry): Rect {
  return { x: t.x + 2 * t.c + t.c * 0.15, y: t.y + t.c * 0.05, w: 10 * t.c - t.c * 0.3, h: 3 * t.c - t.c * 0.15 };
}

/** Ordnungszahl am Punkt (px, py) oder null. */
export function hitTable(t: TableGeometry, px: number, py: number): number | null {
  for (const e of ELEMENTS) {
    const r = cellRect(t, e.z);
    if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) return e.z;
  }
  return null;
}

/** Spalte (Gruppe) im Hauptteil am Punkt oder null (für Antippen ganzer Gruppen). */
export function hitColumn(t: TableGeometry, px: number, py: number): number | null {
  if (py < t.y - (t.labels ? t.c * 0.55 : 0) || py > t.y + 7 * t.c) return null;
  const col = Math.floor((px - t.x) / t.c) + 1;
  return col >= 1 && col <= 18 ? col : null;
}

export interface CellStyle {
  fill: string | null;
  /** Kreis statt Fläche: Radius relativ zur halben Zellbreite (0 … 1). */
  circle?: number;
  circleColor?: string;
  /** Element nur angedeutet (z. B. noch nicht entdeckt, nicht in der Familie). */
  faded?: boolean;
  /** gestrichelter Rand (Werte nur vorhergesagt oder unbekannt) */
  dashed?: boolean;
  /** Text unter dem Symbol (z. B. Wert), nur bei großen Zellen */
  note?: string;
  /** Rahmenfarbe (Hervorhebung) */
  outline?: string;
}

export interface TableTheme {
  dark: boolean;
  bg: string;
  text: string;
  muted: string;
  grid: string;
  font: string;
}

/** Zeichnet alle 118 Zellen; `style(z)` liefert Füllung und Zusatzangaben. */
export function drawTable(g: CanvasRenderingContext2D, t: TableGeometry, th: TableTheme, lang: 'de' | 'en', style: (z: number) => CellStyle, selected: number | null): void {
  const c = t.c;
  const pad = Math.max(1, c * 0.05);
  const rad = Math.max(2, c * 0.12);
  g.save();
  // Beschriftung: Gruppen oben, Perioden links
  if (t.labels) {
    g.fillStyle = th.muted;
    g.font = `600 ${Math.max(11, c * 0.3)}px ${th.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'bottom';
    for (let gr = 1; gr <= 18; gr++) {
      // über der obersten Zelle der Gruppe
      const top = gr === 1 || gr === 18 ? 1 : gr === 2 || gr >= 13 ? 2 : 4;
      g.fillText(String(gr), t.x + (gr - 0.5) * c, t.y + (top - 1) * c - c * 0.08);
    }
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    for (let p = 1; p <= 7; p++) g.fillText(String(p), t.x - c * 0.18, t.y + (p - 0.5) * c);
  }
  // Platzhalter-Verbindung zu den f-Reihen (Gruppe 3, Perioden 6 und 7)
  const f1 = cellRect(t, 58);
  g.strokeStyle = withAlpha(th.muted, 0.45);
  g.lineWidth = 1;
  g.setLineDash([3, 3]);
  g.beginPath();
  g.moveTo(t.x + 2.5 * c, t.y + 7 * c);
  g.lineTo(t.x + 2.5 * c, f1.y + c * 0.5);
  g.lineTo(f1.x - pad, f1.y + c * 0.5);
  g.stroke();
  g.setLineDash([]);
  for (const e of ELEMENTS) {
    const r = cellRect(t, e.z);
    const s = style(e.z);
    const x = r.x + pad;
    const y = r.y + pad;
    const w = r.w - 2 * pad;
    const h = r.h - 2 * pad;
    g.globalAlpha = s.faded ? 0.32 : 1;
    const base = mixColor(th.bg, th.muted, 0.12);
    if (s.circle !== undefined) {
      roundRect(g, x, y, w, h, rad);
      g.fillStyle = base;
      g.fill();
      const cr = Math.max(1.5, (w / 2) * Math.max(0, Math.min(1, s.circle)));
      g.beginPath();
      g.arc(x + w / 2, y + h / 2, cr, 0, Math.PI * 2);
      g.fillStyle = s.circleColor ?? th.muted;
      g.fill();
    } else {
      roundRect(g, x, y, w, h, rad);
      g.fillStyle = s.fill ?? base;
      g.fill();
    }
    if (s.dashed) {
      g.setLineDash([3, 2]);
      g.strokeStyle = withAlpha(th.muted, 0.8);
      g.lineWidth = 1;
      roundRect(g, x + 0.5, y + 0.5, w - 1, h - 1, rad);
      g.stroke();
      g.setLineDash([]);
    }
    // Schrift: auf der Füllung gut lesbar
    const fillForText = s.circle !== undefined ? base : (s.fill ?? base);
    const ink = inkOn(fillForText, th);
    g.fillStyle = s.fill === null && s.circle === undefined ? th.text : ink;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const big = c >= 34;
    const fs = Math.max(11, Math.min(c * (big ? 0.38 : 0.5), 22));
    g.font = `700 ${fs}px ${th.font}`;
    const symY = big ? y + h * 0.56 : y + h / 2;
    if (s.circle !== undefined && big) {
      // Symbol über dem Kreis klein oben, damit der Kreis sichtbar bleibt
      g.font = `700 ${Math.max(11, c * 0.28)}px ${th.font}`;
      g.fillStyle = th.text;
      g.textBaseline = 'top';
      g.fillText(e.symbol, x + w / 2, y + 1);
    } else {
      g.fillText(e.symbol, x + w / 2, symY);
    }
    if (big) {
      g.font = `500 ${Math.max(11, c * 0.22)}px ${th.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillStyle = s.circle !== undefined ? th.muted : withAlpha(ink, 0.85);
      if (s.circle === undefined) g.fillText(String(e.z), x + c * 0.08, y + c * 0.05);
      if (s.note && c >= 46) {
        g.textAlign = 'center';
        g.textBaseline = 'bottom';
        g.fillText(s.note, x + w / 2, y + h - 1);
      }
    }
    g.globalAlpha = 1;
    if (s.outline) {
      g.strokeStyle = s.outline;
      g.lineWidth = Math.max(2, c * 0.07);
      roundRect(g, x + 1, y + 1, w - 2, h - 2, rad);
      g.stroke();
    }
  }
  // Auswahl
  if (selected !== null) {
    const r = cellRect(t, selected);
    g.strokeStyle = th.text;
    g.lineWidth = Math.max(2.5, c * 0.09);
    roundRect(g, r.x - 1, r.y - 1, r.w + 2, r.h + 2, rad + 2);
    g.stroke();
  }
  // f-Reihen beschriften, wenn links Platz ist
  if (c >= 30) {
    g.fillStyle = th.muted;
    g.font = `600 ${Math.max(11, c * 0.27)}px ${th.font}`;
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    const r8 = cellRect(t, 58);
    const r9 = cellRect(t, 90);
    g.fillText(lang === 'de' ? 'Lanthanoide' : 'Lanthanides', r8.x - c * 0.2, r8.y + c / 2);
    g.fillText(lang === 'de' ? 'Actinoide' : 'Actinides', r9.x - c * 0.2, r9.y + c / 2);
  }
  g.restore();
}

/** Sequenzielle Farbskala (eine Farbe, hell → kräftig) für Werte 0 … 1. */
export function heatColor(level: number, accent: string, th: Pick<TableTheme, 'bg' | 'muted'>): string {
  const t = Math.max(0, Math.min(1, level));
  return mixColor(mixColor(th.bg, th.muted, 0.08), accent, 0.12 + 0.88 * t);
}

/** Schriftfarbe auf einer Füllung: dunkel auf hellem Grund, hell auf dunklem (aus dem Theme). */
export function inkOn(fill: string, th: Pick<TableTheme, 'dark' | 'bg' | 'text'>): string {
  const darkInk = th.dark ? th.bg : th.text;
  const lightInk = th.dark ? th.text : th.bg;
  return lightness(fill) > 0.55 ? darkInk : lightInk;
}

/** Elementsymbol-Kachel für Karten (groß, mit Ordnungszahl und Masse). */
export function drawTile(g: CanvasRenderingContext2D, r: Rect, z: number, fill: string, th: TableTheme, mass: string): void {
  const e = elementByZ(z)!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, Math.max(4, r.w * 0.1));
  g.fillStyle = fill;
  g.fill();
  const ink = inkOn(fill, th);
  g.fillStyle = ink;
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.font = `600 ${Math.max(11, r.w * 0.17)}px ${th.font}`;
  g.fillText(String(z), r.x + r.w * 0.09, r.y + r.h * 0.07);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `800 ${r.w * 0.42}px ${th.font}`;
  g.fillText(e.symbol, r.x + r.w / 2, r.y + r.h * 0.53);
  g.font = `500 ${Math.max(11, r.w * 0.14)}px ${th.font}`;
  g.textBaseline = 'bottom';
  g.fillText(mass, r.x + r.w / 2, r.y + r.h - r.h * 0.05);
  g.restore();
}
