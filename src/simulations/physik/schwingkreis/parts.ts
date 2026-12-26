/** Gezeichnete Bauteile: Kondensator, Spule, Widerstand, Lampe, Spannungsquelle, Schraubenfeder. */
import { roundRect, withAlpha } from '../../../sim-core';
import { elColor, magColor, text, type View } from './common';
import { arrow, segment, wire } from './graph';

/** Fläche hinter einem Bauteil freiräumen, damit die Leitung dort unterbrochen ist. */
function clear(v: View, x: number, y: number, w: number, h: number): void {
  v.g.fillStyle = v.th.bg;
  v.g.fillRect(x, y, w, h);
}

/**
 * Kondensator mit waagerechten Platten im senkrechten Leitungsstück um (x, y).
 * `charge` = Ladung als Anteil (−1 … 1): positiv heißt obere Platte positiv.
 */
export function capacitor(v: View, x: number, y: number, w: number, charge: number): void {
  const g = v.g;
  const gap = Math.max(18, w * 0.42);
  clear(v, x - w / 2, y - gap / 2, w, gap);
  const a = Math.min(1, Math.abs(charge));
  const plus = v.th.series[1]!;
  const minus = v.th.series[0]!;
  const top = charge >= 0 ? plus : minus;
  const bottom = charge >= 0 ? minus : plus;
  // Feldlinien: Anzahl nach der Ladung, Richtung von plus nach minus
  const n = Math.round(4 * a);
  for (let k = 0; k < n; k++) {
    const fx = x - w / 2 + ((k + 0.5) * w) / n;
    const d = charge >= 0 ? 1 : -1;
    arrow(v, fx, y - (gap / 2 - 4) * d, fx, y + (gap / 2 - 4) * d, withAlpha(elColor(v), 0.9), 1.5);
  }
  g.save();
  g.fillStyle = a > 0.04 ? top : v.th.text;
  g.fillRect(x - w / 2, y - gap / 2 - 3, w, 6);
  g.fillStyle = a > 0.04 ? bottom : v.th.text;
  g.fillRect(x - w / 2, y + gap / 2 - 3, w, 6);
  g.restore();
  if (a > 0.04) {
    text(v, charge >= 0 ? '+' : '−', x - w / 2 - 10, y - gap / 2, { size: 16, weight: 800, color: top, align: 'center', base: 'middle' });
    text(v, charge >= 0 ? '−' : '+', x - w / 2 - 10, y + gap / 2, { size: 16, weight: 800, color: bottom, align: 'center', base: 'middle' });
  }
}

/** Spule im senkrechten Leitungsstück um (x, y); `current` −1 … 1 gibt das Feld an (positiv: nach oben). */
export function coilVertical(v: View, x: number, y: number, len: number, current: number): void {
  const g = v.g;
  const turns = 6;
  const r = len / turns / 2;
  const half = Math.max(13, r * 1.7);
  clear(v, x - half, y - len / 2, half * 2, len);
  const a = Math.min(1, Math.abs(current));
  if (a > 0.05) {
    const d = current > 0 ? 1 : -1;
    for (const dx of [-half * 0.4, half * 0.4]) arrow(v, x + dx, y + (len / 2 - 6) * d, x + dx, y - (len / 2 - 6) * d, withAlpha(magColor(v), 0.25 + 0.75 * a), 2);
  }
  g.save();
  g.strokeStyle = v.th.series[4]!;
  g.lineWidth = 3.5;
  g.lineCap = 'round';
  for (let k = 0; k < turns; k++) {
    g.beginPath();
    g.ellipse(x, y - len / 2 + r + k * 2 * r, half, r, 0, -Math.PI / 2, Math.PI / 2);
    g.stroke();
  }
  g.restore();
}

/** Spule im waagerechten Leitungsstück. */
export function coilHorizontal(v: View, x: number, y: number, len: number): void {
  const g = v.g;
  const turns = 5;
  const r = len / turns / 2;
  clear(v, x - len / 2, y - 3, len, 6);
  g.save();
  g.strokeStyle = v.th.series[4]!;
  g.lineWidth = 3;
  for (let k = 0; k < turns; k++) {
    g.beginPath();
    g.ellipse(x - len / 2 + r + k * 2 * r, y, r, Math.min(12, r * 1.6), 0, Math.PI, 0);
    g.stroke();
  }
  g.restore();
}

/** Widerstand als leeres Rechteck (DIN). */
export function resistor(v: View, x: number, y: number, w = 40, h = 16): void {
  const g = v.g;
  g.save();
  g.fillStyle = v.th.bg;
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.fillRect(x - w / 2, y - h / 2, w, h);
  g.strokeRect(x - w / 2, y - h / 2, w, h);
  g.restore();
}

/** Lampe als Schaltzeichen; `glow` 0 … 1 ist die Leistung als Anteil. */
export function lamp(v: View, x: number, y: number, r: number, glow: number): void {
  const g = v.g;
  const a = Math.max(0, Math.min(1, glow));
  const light = v.th.series[3]!;
  g.save();
  if (a > 0.02) {
    const grad = g.createRadialGradient(x, y, r * 0.4, x, y, r * 2.1);
    grad.addColorStop(0, withAlpha(light, 0.75 * a));
    grad.addColorStop(1, withAlpha(light, 0));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r * 2.1, 0, Math.PI * 2);
    g.fill();
  }
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(light, a * 0.85);
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.stroke();
  const d = r * 0.7;
  segment(v, x - d, y - d, x + d, y + d, v.th.text, 1.8);
  segment(v, x + d, y - d, x - d, y + d, v.th.text, 1.8);
  g.restore();
}

/** Gleichspannungsquelle im senkrechten Leitungsstück (lange Platte = Pluspol, oben). */
export function cell(v: View, x: number, y: number): void {
  clear(v, x - 16, y - 7, 32, 14);
  segment(v, x - 14, y - 6, x + 14, y - 6, v.th.text, 2.5);
  segment(v, x - 8, y + 6, x + 8, y + 6, v.th.text, 5);
  text(v, '+', x - 22, y - 7, { size: 14, weight: 700, align: 'center', base: 'middle' });
}

/** Schraubenfeder von (x, y0) bis (x, y1). */
export function spring(v: View, x: number, y0: number, y1: number, half = 11, coils = 11): void {
  const pts: [number, number][] = [
    [x, y0],
    [x, y0 + 6],
  ];
  const body = y1 - y0 - 12;
  for (let k = 1; k <= coils; k++) pts.push([x + (k % 2 ? half : -half), y0 + 6 + (body * (k - 0.5)) / coils]);
  pts.push([x, y1 - 6], [x, y1]);
  wire(v, pts, v.th.text, 2);
}

/** Aufhängung mit Schraffur. */
export function ceiling(v: View, x: number, y: number, w: number): void {
  segment(v, x - w / 2, y, x + w / 2, y, v.th.text, 3);
  for (let i = 0; i <= 6; i++) {
    const sx = x - w / 2 + (i * w) / 6;
    segment(v, sx, y, sx + 6, y - 7, v.th.muted, 1.5);
  }
}

/** Kasten mit Text, z. B. Verstärker im Blockbild. */
export function block(v: View, x: number, y: number, w: number, h: number, label: string, color: string, active: boolean): void {
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(color, active ? 0.18 : 0.04);
  g.fill();
  g.strokeStyle = active ? color : v.th.muted;
  g.lineWidth = active ? 2 : 1.2;
  g.setLineDash(active ? [] : [5, 4]);
  g.stroke();
  g.restore();
  text(v, label, x + w / 2, y + h / 2, { size: 12.5, weight: 700, color: active ? v.th.text : v.th.muted, align: 'center', base: 'middle' });
}
