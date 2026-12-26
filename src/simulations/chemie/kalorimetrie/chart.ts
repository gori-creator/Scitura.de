/**
 * Temperatur-Zeit-Diagramm einer Kalorimeter-Messung: Messpunkte alle 30 s,
 * Zugabezeitpunkt, Ausgleichsgeraden durch Vor- und Nachperiode, extrapoliertes
 * und abgelesenes ΔT. Die Achsen bleiben während der Messung fest (Bereich aus
 * der ganzen Messung), damit nichts springt.
 */
import { drawArrowHead, drawCard, formatNumber, subText, withAlpha } from '../../../sim-core';
import { lineAt, type ChemTheme, type ExtrapolationResult, type TemperatureSample } from '../../../sim-core/chem';
import type { Box, Lang } from './util';

export interface ChartOptions {
  theme: ChemTheme;
  lang: Lang;
  title: string;
  /** Bisher aufgenommene Messpunkte. */
  samples: readonly TemperatureSample[];
  /** Temperaturbereich der ganzen Messung (für feste Achsen). */
  range: [number, number];
  tAdd: number;
  duration: number;
  /** Aktuelle Zeit (s) als senkrechter Strich, null ohne. */
  now?: number | null;
  /** Ausgleichsgeraden und Extrapolation. */
  fit?: ExtrapolationResult | null;
  /** Beginn der Nachperiode (s), markiert als Band. */
  postStart?: number;
  /** Abgelesenes ΔT (Extremwert) zeigen. */
  showRead?: boolean;
  /** Zahlen an ΔT verdecken (Aufgabenmodus). */
  hideValues?: boolean;
  /** Blasse Vorschau des Verlaufs (vor dem Start). */
  preview?: readonly TemperatureSample[];
  /** Farbe der Messpunkte. */
  color?: string;
}

/** Schöne Schrittweite für eine Achse (1, 2, 5 · 10^k). */
export function niceStep(span: number, target: number): number {
  const raw = span / Math.max(1, target);
  const p = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 2, 5, 10]) if (m * p >= raw) return m * p;
  return 10 * p;
}

/** Temperaturbereich mit Rand, mindestens 4 K breit, auf ganze Grad gerundet. */
export function chartRange(values: readonly number[]): [number, number] {
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [15, 25];
  const pad = Math.max(0.6, (hi - lo) * 0.12);
  lo -= pad;
  hi += pad;
  if (hi - lo < 4) {
    const mid = (hi + lo) / 2;
    lo = mid - 2;
    hi = mid + 2;
  }
  return [Math.floor(lo), Math.ceil(hi)];
}

/** Zeichnet das Diagramm in eine Karte; gibt die Umrechnung zurück. */
export function drawTemperatureChart(g: CanvasRenderingContext2D, box: Box, o: ChartOptions): { X: (t: number) => number; Y: (T: number) => number } {
  const t = o.theme;
  const de = o.lang === 'de';
  drawCard(g, box, t);
  const size = Math.max(10.5, Math.min(12.5, box.w / 42));
  // zu langer Titel: erst verkleinern, dann ohne den Zusatz nach „·“
  let title = o.title;
  let titleSize = size + 1;
  g.font = `700 ${titleSize}px ${t.font}`;
  if (g.measureText(title).width > box.w - 22) titleSize = 11;
  g.font = `700 ${titleSize}px ${t.font}`;
  if (g.measureText(title).width > box.w - 22) title = title.split(' · ')[0]!;
  subText(g, title, box.x + 13, box.y + 17, { size: titleSize, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  const left = box.x + size * 3.6;
  const right = box.x + box.w - 14;
  const top = box.y + 36;
  const bottom = box.y + box.h - size * 2.9;
  const [Tmin, Tmax] = o.range;
  const X = (s: number) => left + (s / o.duration) * (right - left);
  const Y = (T: number) => bottom - ((T - Tmin) / (Tmax - Tmin)) * (bottom - top);
  if (bottom - top < 30 || right - left < 60) return { X, Y };

  g.save();
  // Gitter und Achsen
  const stepT = niceStep(Tmax - Tmin, Math.max(3, Math.floor((bottom - top) / 34)));
  g.lineWidth = 1;
  for (let v = Math.ceil(Tmin / stepT) * stepT; v <= Tmax + 1e-9; v += stepT) {
    g.strokeStyle = withAlpha(t.grid, 0.9);
    g.beginPath();
    g.moveTo(left, Y(v));
    g.lineTo(right, Y(v));
    g.stroke();
    subText(g, formatNumber(v, o.lang, { decimals: stepT < 1 ? 1 : 0 }), left - 6, Y(v), { size: size - 0.5, family: t.font, color: t.muted, align: 'right', baseline: 'middle' });
  }
  const minutes = o.duration / 60;
  const stepM = minutes > 12 ? 2 : 1;
  for (let m = 0; m <= minutes + 1e-9; m += stepM) {
    g.strokeStyle = withAlpha(t.grid, 0.6);
    g.beginPath();
    g.moveTo(X(m * 60), top);
    g.lineTo(X(m * 60), bottom);
    g.stroke();
    subText(g, formatNumber(m, o.lang, { decimals: 0 }), X(m * 60), bottom + size * 0.9, { size: size - 0.5, family: t.font, color: t.muted, baseline: 'middle' });
  }
  g.strokeStyle = t.axis;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(left, top - 6);
  g.lineTo(left, bottom);
  g.lineTo(right + 4, bottom);
  g.stroke();
  drawArrowHead(g, left, top - 10, -Math.PI / 2, 8, t.axis);
  drawArrowHead(g, right + 8, bottom, 0, 8, t.axis);
  subText(g, de ? 't in min' : 't in min', right, bottom + size * 2.1, { size: size - 0.5, family: t.font, weight: 600, color: t.muted, align: 'right', baseline: 'middle' });
  subText(g, 'ϑ in °C', left + 6, top - 4, { size: size - 0.5, family: t.font, weight: 600, color: t.muted, align: 'left', baseline: 'middle' });

  // Nachperiode als Band, Zugabe als senkrechte Linie
  if (o.fit && o.postStart !== undefined) {
    g.fillStyle = withAlpha(t.series[4]!, t.dark ? 0.1 : 0.06);
    g.fillRect(X(o.postStart), top, right - X(o.postStart), bottom - top);
    g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.1 : 0.06);
    g.fillRect(left, top, X(o.tAdd) - left, bottom - top);
  }
  g.setLineDash([5, 4]);
  g.strokeStyle = withAlpha(t.text, 0.55);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(X(o.tAdd), top);
  g.lineTo(X(o.tAdd), bottom);
  g.stroke();
  g.setLineDash([]);
  subText(g, de ? 'Zugabe' : 'addition', X(o.tAdd) + 4, top + size * 0.6, { size: size - 1, family: t.font, weight: 600, color: t.muted, align: 'left', baseline: 'middle', halo: t.bg, haloWidth: 3 });
  if (o.fit && o.postStart !== undefined) {
    subText(g, de ? 'Vorperiode' : 'fore period', (left + X(o.tAdd)) / 2, bottom - size * 0.8, { size: size - 1.5, family: t.font, weight: 600, color: t.series[0]!, baseline: 'middle', halo: t.bg, haloWidth: 3 });
    subText(g, de ? 'Nachperiode' : 'after period', (X(o.postStart) + right) / 2, bottom - size * 0.8, { size: size - 1.5, family: t.font, weight: 600, color: t.series[4]!, baseline: 'middle', halo: t.bg, haloWidth: 3 });
  }

  // Messpunkte und Verbindungslinie
  const color = o.color ?? t.series[1]!;
  if (o.preview && o.preview.length > 1) {
    g.strokeStyle = withAlpha(color, 0.35);
    g.lineWidth = 2;
    g.setLineDash([6, 5]);
    g.beginPath();
    o.preview.forEach((p, i) => (i === 0 ? g.moveTo(X(p.t), Y(p.T)) : g.lineTo(X(p.t), Y(p.T))));
    g.stroke();
    g.setLineDash([]);
    subText(g, de ? 'blass: Vorschau' : 'faint: preview', right, top - 4, { size: 11, family: t.font, weight: 500, color: t.muted, align: 'right', baseline: 'middle' });
  }
  if (o.samples.length > 1) {
    g.strokeStyle = withAlpha(color, 0.55);
    g.lineWidth = 1.5;
    g.beginPath();
    o.samples.forEach((p, i) => (i === 0 ? g.moveTo(X(p.t), Y(p.T)) : g.lineTo(X(p.t), Y(p.T))));
    g.stroke();
  }
  for (const p of o.samples) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(X(p.t), Y(p.T), 3.2, 0, Math.PI * 2);
    g.fill();
  }

  // Ausgleichsgeraden und ΔT
  if (o.fit) {
    const f = o.fit;
    g.lineWidth = 1.8;
    g.strokeStyle = t.series[0]!;
    g.beginPath();
    g.moveTo(X(0), Y(lineAt(f.pre, 0)));
    g.lineTo(X(o.tAdd + 40), Y(lineAt(f.pre, o.tAdd + 40)));
    g.stroke();
    g.strokeStyle = t.series[4]!;
    g.setLineDash([6, 4]);
    g.beginPath();
    g.moveTo(X(o.tAdd), Y(lineAt(f.post, o.tAdd)));
    g.lineTo(X(o.postStart ?? o.tAdd), Y(lineAt(f.post, o.postStart ?? o.tAdd)));
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.moveTo(X(o.postStart ?? o.tAdd), Y(lineAt(f.post, o.postStart ?? o.tAdd)));
    g.lineTo(X(o.duration), Y(lineAt(f.post, o.duration)));
    g.stroke();
    // Doppelpfeil ΔT (extrapoliert) beim Zugabezeitpunkt
    const xa = X(o.tAdd) - 8;
    const y0 = Y(f.before);
    const y1 = Y(f.after);
    const accent = t.series[3]!;
    if (Math.abs(y1 - y0) > 12) {
      g.strokeStyle = accent;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(xa, y0);
      g.lineTo(xa, y1);
      g.stroke();
      const dir = y1 < y0 ? -1 : 1;
      drawArrowHead(g, xa, y1, (dir * Math.PI) / 2, 8, accent);
      drawArrowHead(g, xa, y0, (-dir * Math.PI) / 2, 8, accent);
    }
    const label = o.hideValues ? 'ΔT_extr = ?' : `ΔT_extr = ${formatNumber(f.dT, o.lang, { decimals: 2, signed: true })} K`;
    // links vom Pfeil; reicht der Platz bis zur Achse nicht, rechts daneben (vorher über die Achse hinaus abgeschnitten)
    g.font = `700 ${size}px ${t.font}`;
    const roomLeft = xa - 6 - g.measureText(label.replace('_extr', 'extr')).width > left + 4;
    subText(g, label, roomLeft ? xa - 6 : xa + 8, (y0 + y1) / 2, { size, family: t.font, weight: 700, color: accent, align: roomLeft ? 'right' : 'left', baseline: 'middle', halo: t.bg, haloWidth: 3 });
    if (o.showRead) {
      const yr = Y(f.before + f.read);
      g.strokeStyle = withAlpha(t.series[1]!, 0.8);
      g.setLineDash([3, 3]);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(X(o.tAdd), yr);
      g.lineTo(right, yr);
      g.stroke();
      g.setLineDash([]);
      const rl = o.hideValues ? (de ? 'abgelesen: ΔT = ?' : 'read off: ΔT = ?') : `${de ? 'abgelesen' : 'read off'}: ΔT = ${formatNumber(f.read, o.lang, { decimals: 2, signed: true })} K`;
      subText(g, rl, right - 4, yr + (f.dT >= 0 ? -size * 0.8 : size * 0.8), { size: size - 0.5, family: t.font, weight: 700, color: t.series[1]!, align: 'right', baseline: 'middle', halo: t.bg, haloWidth: 3 });
    }
  }

  // Zeitstrich
  if (o.now !== null && o.now !== undefined && o.now < o.duration) {
    g.strokeStyle = withAlpha(t.series[2]!, 0.7);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(X(o.now), top);
    g.lineTo(X(o.now), bottom);
    g.stroke();
  }
  g.restore();
  return { X, Y };
}
