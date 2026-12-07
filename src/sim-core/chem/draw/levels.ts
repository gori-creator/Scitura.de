/**
 * Enthalpie-Niveauschema (Satz von Hess, Born-Haber-Kreisprozess,
 * Bindungsenthalpien): waagrechte Niveaus auf einer senkrechten
 * Enthalpie-Achse und senkrechte Pfeile zwischen ihnen. Pfeile nach oben:
 * Energie wird zugeführt (endotherm), nach unten: Energie wird frei
 * (exotherm). Ein Pfeil kann teilweise gezeichnet werden (`progress`), damit
 * eine Simulation einen Weg Schritt für Schritt ablaufen lassen kann.
 */
import type { Lang } from '../../../i18n/config';
import { drawArrowHead, measureSubText, roundRect, subText, withAlpha } from '../../draw';
import { formatNumber, NBSP } from '../../format';
import type { ChemTheme } from './atoms';

export interface LevelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface EnthalpyLevel {
  id: string;
  /** Enthalpie in kJ/mol (Bezugspunkt beliebig, z. B. Elemente = 0). */
  H: number;
  /** Beschriftung in `subText`-Schreibweise (z. B. „CO(g) + ½ O_2(g)“). */
  label: string;
  /** Waagrechte Lage als Anteil der Zeichenbreite (0 … 1). */
  x0: number;
  x1: number;
  color?: string;
  /** Beschriftung links statt über der Linie. */
  labelLeft?: boolean;
  /** Linie dicker zeichnen (Anfangs- und Endzustand). */
  strong?: boolean;
}

export interface EnthalpyArrow {
  id: string;
  from: string;
  to: string;
  /** Waagrechte Lage als Anteil der Zeichenbreite. */
  x: number;
  /** Zusatz vor dem Wert, z. B. „Δ_fH°“ oder „1. Ionisierung“. */
  label?: string;
  color?: string;
  dashed?: boolean;
  /** Hervorheben (dicker, mit Hintergrund). */
  highlight?: boolean;
  /** Anteil der Pfeillänge, der gezeichnet wird (0 … 1); Standard 1. */
  progress?: number;
  /** Beschriftung links vom Pfeil. */
  labelLeft?: boolean;
  /** Wert verdecken („?“). */
  hideValue?: boolean;
}

export interface LevelDiagramOptions {
  theme: ChemTheme;
  lang: Lang;
  levels: readonly EnthalpyLevel[];
  arrows: readonly EnthalpyArrow[];
  /** Einheit der Pfeilwerte; Standard „kJ/mol“. */
  unit?: string;
  /** Nachkommastellen der Pfeilwerte; Standard 1. */
  decimals?: number;
  /** Beschriftung der Achse; Standard „H“. */
  axisLabel?: string;
  /** Gestrichelte Nulllinie mit dieser Beschriftung zeichnen (z. B. „Elemente“). */
  zeroLabel?: string;
  /** Schriftgröße (Standard aus der Breite). */
  size?: number;
}

export interface LevelDiagramResult {
  /** Enthalpie → Bild-y. */
  Y: (H: number) => number;
  /** Bild-x zu einem Anteil der Zeichenbreite. */
  X: (f: number) => number;
  /** Trefferflächen der Pfeile (zum Antippen). */
  arrows: { id: string; x: number; y0: number; y1: number }[];
  /** Trefferflächen der Niveaus. */
  levels: { id: string; x0: number; x1: number; y: number }[];
}

/** Lage der Niveaus: Enthalpiebereich mit Rand, damit Beschriftungen Platz haben. */
export function levelRange(levels: readonly { H: number }[], zero = false): [number, number] {
  const hs = levels.map((l) => l.H);
  if (zero) hs.push(0);
  let lo = Math.min(...hs);
  let hi = Math.max(...hs);
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [0, 1];
  if (hi - lo < 1e-9) {
    lo -= 1;
    hi += 1;
  }
  const pad = (hi - lo) * 0.08;
  return [lo - pad, hi + pad];
}

/** Wert eines Pfeils mit Vorzeichen und Einheit (echtes Minus, Dezimalkomma). */
export function arrowValueText(dH: number, lang: Lang, unit = 'kJ/mol', decimals = 1): string {
  return `${formatNumber(dH, lang, { decimals, fixed: true, signed: true })}${NBSP}${unit}`;
}

/** Zeichnet das Niveauschema und gibt Maßstab und Trefferflächen zurück. */
export function drawLevelDiagram(g: CanvasRenderingContext2D, rect: LevelRect, o: LevelDiagramOptions): LevelDiagramResult {
  const t = o.theme;
  const size = o.size ?? Math.max(10.5, Math.min(13.5, rect.w / 46));
  const unit = o.unit ?? 'kJ/mol';
  const decimals = o.decimals ?? 1;
  const byId = new Map(o.levels.map((l) => [l.id, l]));
  const [lo, hi] = levelRange(o.levels, o.zeroLabel !== undefined);
  const ax = rect.x + size * 1.6;
  const top = rect.y + size * 1.4;
  const bottom = rect.y + rect.h - size * 0.6;
  const Y = (H: number) => bottom - ((H - lo) / (hi - lo)) * (bottom - top);
  const x0 = ax + size * 0.8;
  const X = (f: number) => x0 + f * (rect.x + rect.w - x0);
  const st = (color: string, align: CanvasTextAlign = 'left', bold = false) => ({ size, family: t.font, color, align, halo: t.bg, weight: bold ? 600 : 400 });

  g.save();
  // Achse
  g.strokeStyle = t.axis;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(ax, bottom);
  g.lineTo(ax, top - size * 0.2);
  g.stroke();
  drawArrowHead(g, ax, top - size * 0.8, -Math.PI / 2, 9, t.axis);
  subText(g, o.axisLabel ?? 'H', ax - size * 0.5, top - size * 0.6, { ...st(t.muted, 'right'), size: size * 1.05 });

  // Nulllinie
  if (o.zeroLabel !== undefined) {
    const y = Y(0);
    g.strokeStyle = withAlpha(t.muted, 0.7);
    g.lineWidth = 1;
    g.setLineDash([4, 5]);
    g.beginPath();
    g.moveTo(ax, y);
    g.lineTo(rect.x + rect.w, y);
    g.stroke();
    g.setLineDash([]);
    if (o.zeroLabel) subText(g, o.zeroLabel, rect.x + rect.w - 2, y - size * 0.5, st(t.muted, 'right'));
  }

  // Niveaus
  const levelHits: LevelDiagramResult['levels'] = [];
  for (const l of o.levels) {
    const y = Y(l.H);
    const a = X(l.x0);
    const b = X(l.x1);
    g.strokeStyle = l.color ?? t.text;
    g.lineWidth = l.strong ? 3.2 : 2.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(a, y);
    g.lineTo(b, y);
    g.stroke();
    if (l.labelLeft) subText(g, l.label, a - size * 0.5, y + size * 0.35, st(l.color ?? t.text, 'right', l.strong));
    else subText(g, l.label, (a + b) / 2, y - size * 0.55, st(l.color ?? t.text, 'center', l.strong));
    levelHits.push({ id: l.id, x0: a, x1: b, y });
  }

  // Pfeile
  const arrowHits: LevelDiagramResult['arrows'] = [];
  for (const ar of o.arrows) {
    const from = byId.get(ar.from);
    const to = byId.get(ar.to);
    if (!from || !to) continue;
    const x = X(ar.x);
    const ya = Y(from.H);
    const yb = Y(to.H);
    arrowHits.push({ id: ar.id, x, y0: Math.min(ya, yb), y1: Math.max(ya, yb) });
    const p = Math.max(0, Math.min(1, ar.progress ?? 1));
    if (p <= 0) continue;
    const yEnd = ya + (yb - ya) * p;
    const color = ar.color ?? t.text;
    const dir = yb < ya ? -1 : 1;
    const head = Math.min(10, Math.abs(yb - ya) * 0.4);
    if (ar.highlight) {
      g.fillStyle = withAlpha(color, t.dark ? 0.2 : 0.12);
      roundRect(g, x - size * 0.9, Math.min(ya, yEnd) - 2, size * 1.8, Math.abs(yEnd - ya) + 4, 5);
      g.fill();
    }
    g.strokeStyle = color;
    g.lineWidth = ar.highlight ? 3.4 : 2.3;
    if (ar.dashed) g.setLineDash([6, 5]);
    g.beginPath();
    g.moveTo(x, ya);
    g.lineTo(x, yEnd - dir * (p >= 1 ? head * 0.6 : 0));
    g.stroke();
    g.setLineDash([]);
    if (Math.abs(yb - ya) > 2) drawArrowHead(g, x, yEnd, dir < 0 ? -Math.PI / 2 : Math.PI / 2, head, color);
    if (p >= 1) {
      const value = ar.hideValue ? '?' : arrowValueText(to.H - from.H, o.lang, unit, decimals);
      const lines = ar.label ? [ar.label, value] : [value];
      const mid = (ya + yb) / 2;
      const lx = ar.labelLeft ? x - size * 0.6 : x + size * 0.6;
      const align: CanvasTextAlign = ar.labelLeft ? 'right' : 'left';
      lines.forEach((line, i) => subText(g, line, lx, mid + (i - (lines.length - 1) / 2) * size * 1.2 + size * 0.35, st(color, align, ar.highlight && i === lines.length - 1)));
    }
  }
  g.restore();
  return { Y, X, arrows: arrowHits, levels: levelHits };
}

/** Breite einer Beschriftung im Diagramm (für Platzplanung der Aufrufer). */
export function levelLabelWidth(g: CanvasRenderingContext2D, label: string, theme: ChemTheme, size: number): number {
  return measureSubText(g, label, { size, family: theme.font, color: theme.text });
}
