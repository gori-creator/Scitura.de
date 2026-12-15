/**
 * Zeichnungen der Leitfähigkeitstitration: Leitfähigkeits-Messzelle,
 * Teilchen-Lupe mit Ionen, die im Wechselfeld hin- und herwandern, und
 * kleine Kurvenbilder für die Übungsaufgabe „Welche Kurve?“.
 * Farben nur aus dem Theme.
 */
import { roundRect, withAlpha } from '../../../sim-core';
import { drawChargeBadge, drawCrystalSolid, drawSmallCharge, drawSphere, drawSphereShadow, mixColor, SMALL_ION_RADIUS, type ChemTheme } from '../../../sim-core/chem';
import type { LensItem } from './model';

type G = CanvasRenderingContext2D;

/** Farbe je Ion: feste Zuordnung zu den Themefarben, damit gleiche Ionen überall gleich aussehen. */
const ION_SERIES: Record<string, number> = {
  'H+': 3,
  'OH-': 5,
  'Na+': 0,
  'Cl-': 2,
  'CH3COO-': 4,
  'NH4+': 1,
  'Ba^2+': 1,
  'SO4^2-': 4,
  'HSO4-': 2,
  'Ag+': 1,
  'NO3-': 4,
};

export function ionColor(th: ChemTheme, key: string): string {
  const i = ION_SERIES[key];
  if (i === undefined) return mixColor(th.muted, th.bg, 0.2);
  return th.series[i]!;
}

/** Farbe für Moleküle (grau) und Niederschlag (fast weiß bzw. hell). */
export function neutralColor(th: ChemTheme, kind: LensItem['kind']): string {
  return kind === 'solid' ? mixColor(th.text, th.bg, th.dark ? 0.25 : 0.82) : mixColor(th.muted, th.bg, 0.3);
}

/** Relative Größe der Ionen in der Lupe (Modellstaffelung nach dem Ionenradius, übertrieben flach gehalten). */
const ION_SIZE: Record<string, number> = {
  'H+': 0.85,
  'OH-': 0.9,
  'Na+': 0.95,
  'Ag+': 1,
  'NH4+': 1.05,
  'Ba^2+': 1.1,
  'Cl-': 1.15,
  'NO3-': 1.15,
  'CH3COO-': 1.2,
  'HSO4-': 1.2,
  'SO4^2-': 1.25,
};

/** Teilchen im Teilchenstil „Glossy 3D“: Schatten, Glanzkugel in `color`, Ladung (kleines Vorzeichen bzw. Abzeichen). */
export function drawLensBall(g: G, x: number, y: number, r: number, color: string, charge: number, theme: ChemTheme): void {
  drawSphereShadow(g, x, y, r, theme.dark);
  drawSphere(g, x, y, r, color, { dark: theme.dark });
  if (charge === 0) return;
  if (r < SMALL_ION_RADIUS) drawSmallCharge(g, x, y, r, charge, theme);
  else drawChargeBadge(g, x + r * 0.72, y - r * 0.72, charge, Math.max(7, Math.min(r * 0.42, 12)), theme);
}

/**
 * Leitfähigkeits-Messzelle: Kunststoffschaft, unten eine offene Glasglocke
 * mit zwei Platinblechen. Gibt den Kabelanschluss oben zurück.
 */
export function drawConductivityCell(g: G, o: { x: number; top: number; bottom: number; w: number; theme: ChemTheme; active: boolean }): { cable: { x: number; y: number } } {
  const t = o.theme;
  const H = o.bottom - o.top;
  const shaftW = o.w * 0.45;
  const bellTop = o.top + H * 0.55;
  g.save();
  // Schaft
  const grad = g.createLinearGradient(o.x - shaftW / 2, 0, o.x + shaftW / 2, 0);
  grad.addColorStop(0, mixColor(t.text, t.bg, t.dark ? 0.35 : 0.1));
  grad.addColorStop(0.45, mixColor(t.text, t.bg, t.dark ? 0.55 : 0.4));
  grad.addColorStop(1, mixColor(t.text, t.bg, t.dark ? 0.3 : 0.05));
  g.fillStyle = grad;
  roundRect(g, o.x - shaftW / 2, o.top, shaftW, bellTop - o.top + 4, 3);
  g.fill();
  // Glasglocke
  g.fillStyle = withAlpha(mixColor(t.bg, t.text, 0.08), 0.55);
  g.strokeStyle = withAlpha(t.text, 0.45);
  g.lineWidth = 1.2;
  roundRect(g, o.x - o.w / 2, bellTop, o.w, o.bottom - bellTop, Math.min(6, o.w * 0.2));
  g.fill();
  g.stroke();
  // Öffnungen in der Glocke
  g.fillStyle = withAlpha(t.bg, 0.7);
  for (const dy of [0.35, 0.65]) {
    g.beginPath();
    g.ellipse(o.x, bellTop + (o.bottom - bellTop) * dy, o.w * 0.12, o.w * 0.06, 0, 0, Math.PI * 2);
    g.fill();
  }
  // Platinbleche (platiniert: dunkelgrau)
  const plateH = (o.bottom - bellTop) * 0.62;
  const plateY = bellTop + (o.bottom - bellTop) * 0.22;
  const plate = mixColor(t.text, t.bg, t.dark ? 0.55 : 0.25);
  for (const side of [-1, 1]) {
    const px = o.x + side * o.w * 0.28;
    g.fillStyle = plate;
    g.fillRect(px - 1.6, plateY, 3.2, plateH);
    g.strokeStyle = withAlpha(t.text, 0.5);
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(px, plateY);
    g.lineTo(o.x + side * shaftW * 0.2, bellTop);
    g.stroke();
  }
  // Feldlinien andeuten, wenn gemessen wird
  if (o.active) {
    g.strokeStyle = withAlpha(t.series[4]!, 0.5);
    g.setLineDash([2, 3]);
    for (let k = 1; k <= 3; k++) {
      const y = plateY + (plateH * k) / 4;
      g.beginPath();
      g.moveTo(o.x - o.w * 0.25, y);
      g.lineTo(o.x + o.w * 0.25, y);
      g.stroke();
    }
    g.setLineDash([]);
  }
  g.restore();
  return { cable: { x: o.x, y: o.top } };
}

/** Gleichmäßig verteilte Plätze in einem Kreis (Sonnenblumen-Muster). */
export function lensSpots(n: number, R: number): [number, number][] {
  const out: [number, number][] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const rr = R * Math.sqrt((i + 0.5) / n);
    const a = i * golden;
    out.push([rr * Math.cos(a), rr * Math.sin(a)]);
  }
  return out;
}

/**
 * Teilchen-Lupe: Ionen wandern im Wechselfeld der Elektroden hin und her,
 * Weg ∝ Ionenleitfähigkeit (H₃O⁺ und OH⁻ am weitesten). Moleküle ruhen,
 * Niederschlag liegt unten. `phase` ist die Zeit in Sekunden.
 */
export function drawIonLens(
  g: G,
  o: { cx: number; cy: number; r: number; items: readonly LensItem[]; theme: ChemTheme; phase: number; moving: boolean; tint: string; labels: { field: string } },
): void {
  const t = o.theme;
  const { cx, cy, r } = o;
  // Elektroden links und rechts
  const field = o.moving ? Math.sin(o.phase * 2.2) : 0;
  g.save();
  for (const side of [-1, 1]) {
    const x = cx + side * (r + 7);
    g.fillStyle = mixColor(t.text, t.bg, t.dark ? 0.5 : 0.3);
    roundRect(g, x - 3, cy - r * 0.7, 6, r * 1.4, 2);
    g.fill();
    // Polung im Wechselfeld
    const sign = side * field;
    if (Math.abs(sign) > 0.25) {
      g.fillStyle = sign > 0 ? t.series[1]! : t.series[0]!;
      g.font = `700 ${Math.max(11, r * 0.16)}px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(sign > 0 ? '+' : '−', x, cy - r * 0.7 - 9);
    }
  }
  g.restore();
  // Kreis
  g.save();
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fillStyle = mixColor(o.tint, t.bg, 0.6);
  g.fill();
  g.clip();
  const mobile = o.items.filter((x) => x.kind !== 'solid');
  const kinds: LensItem[] = [];
  for (const it of mobile) for (let k = 0; k < it.count; k++) kinds.push(it);
  const n = kinds.length;
  const pr = Math.max(3.5, Math.min(r * 0.12, (r * 1.45) / Math.sqrt(Math.max(1, n)) / 2));
  const spots = lensSpots(n, r - pr - 3);
  // Plätze mischen, damit gleiche Teilchen nicht in Reihe stehen
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const mult = [7, 5, 11, 13, 3, 1].find((k) => gcd(k, Math.max(1, n)) === 1) ?? 1;
  const order = spots.map((_, i) => (i * mult + 3) % Math.max(1, n));
  kinds.forEach((it, i) => {
    const [sx, sy] = spots[order[i]!] ?? spots[i]!;
    // Feld nach rechts positiv: Kationen folgen dem Feld, Anionen laufen entgegen
    const amp = it.kind === 'ion' ? (it.lambda / 350) * r * 0.32 : 0;
    const drift = it.charge > 0 ? field : -field;
    const jx = o.moving ? Math.sin(o.phase * 1.3 + i * 2.1) * pr * 0.25 : 0;
    const jy = o.moving ? Math.cos(o.phase * 1.1 + i * 1.7) * pr * 0.25 : 0;
    const x = cx + sx + amp * drift + jx;
    const y = cy + sy + jy;
    const col = it.kind === 'ion' ? ionColor(t, it.key) : neutralColor(t, it.kind);
    const size = (it.kind === 'molecule' ? 1.1 : ION_SIZE[it.key] ?? 1) * pr;
    drawLensBall(g, x, y, size, col, it.charge, t);
  });
  // Niederschlag am Boden der Lupe
  const solid = o.items.find((x) => x.kind === 'solid');
  if (solid) {
    const col = neutralColor(t, 'solid');
    const s = Math.max(5, pr * 1.5);
    // Haufen kleiner Kristalle: obere Reihen zuerst, die unteren überdecken sie
    const rows = Math.ceil(solid.count / 7);
    for (let row = rows - 1; row >= 0; row--) {
      const inRow = Math.min(7, solid.count - row * 7);
      for (let colI = 0; colI < inRow; colI++) {
        const k = row * 7 + colI;
        const x = cx + (colI - (inRow - 1) / 2) * s * 0.8 + (row % 2) * s * 0.3;
        const y = cy + r - s * 0.7 - row * s * 0.55;
        drawCrystalSolid(g, { kind: 'salt', x, y, size: s, theme: t, color: col, shadow: false, yaw: 0.35 + (k % 5) * 0.3, pitch: 0.42, seed: k });
      }
    }
  }
  g.restore();
  g.save();
  g.lineWidth = 3;
  g.strokeStyle = t.text;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

/** Legende unter der Lupe: Farbe, Formel, Anzahl, für Ionen λ. Gibt die Höhe zurück. */
export function drawLensLegend(g: G, o: { x: number; y: number; w: number; items: readonly LensItem[]; theme: ChemTheme; fs: number; fmt: (x: number, d: number) => string }): number {
  const t = o.theme;
  const fs = o.fs;
  let y = o.y;
  const cols = o.w > fs * 22 ? 2 : 1;
  const colW = o.w / cols;
  g.save();
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  o.items.forEach((it, i) => {
    const cx = o.x + (i % cols) * colW;
    const cy = y + Math.floor(i / cols) * fs * 1.4;
    const col = it.kind === 'ion' ? ionColor(t, it.key) : neutralColor(t, it.kind);
    if (it.kind === 'solid') drawCrystalSolid(g, { kind: 'salt', x: cx + fs * 0.4, y: cy, size: fs * 0.95, theme: t, color: col, shadow: false, seed: 3 });
    else drawLensBall(g, cx + fs * 0.4, cy, fs * 0.42, col, 0, t);
    g.fillStyle = t.text;
    g.font = `600 ${fs}px ${t.font}`;
    const lbl = it.kind === 'ion' ? `${it.label}  λ ${o.fmt(it.lambda, 0)}` : it.kind === 'solid' ? `${it.label}(s)` : it.label;
    g.fillText(lbl, cx + fs * 1.05, cy);
  });
  const rows = Math.ceil(o.items.length / cols);
  y += rows * fs * 1.4;
  g.restore();
  return y - o.y;
}

/** Kleines Kurvenbild (für „Welche Kurve?“): Rahmen, Achsen, Kurve, Nummer. */
export function drawMiniCurve(g: G, o: { x: number; y: number; w: number; h: number; pts: readonly [number, number][]; xmax: number; ymax: number; theme: ChemTheme; n: number; xLabel: string; yLabel: string }): void {
  const t = o.theme;
  g.save();
  g.fillStyle = withAlpha(t.bg, 0.9);
  g.strokeStyle = withAlpha(t.axis, 0.6);
  g.lineWidth = 1;
  roundRect(g, o.x, o.y, o.w, o.h, 8);
  g.fill();
  g.stroke();
  const pad = { l: 22, r: 8, t: 22, b: 18 };
  const X = (x: number) => o.x + pad.l + (x / o.xmax) * (o.w - pad.l - pad.r);
  const Y = (y: number) => o.y + o.h - pad.b - (y / o.ymax) * (o.h - pad.t - pad.b);
  g.strokeStyle = t.axis;
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(X(0), Y(o.ymax));
  g.lineTo(X(0), Y(0));
  g.lineTo(X(o.xmax), Y(0));
  g.stroke();
  g.strokeStyle = t.series[0]!;
  g.lineWidth = 2.4;
  g.beginPath();
  o.pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
  g.stroke();
  g.fillStyle = t.text;
  g.font = `800 14px ${t.font}`;
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillText(String(o.n), o.x + 8, o.y + 5);
  g.font = `500 10px ${t.font}`;
  g.fillStyle = t.muted;
  g.textAlign = 'right';
  g.textBaseline = 'bottom';
  g.fillText(o.xLabel, o.x + o.w - 6, o.y + o.h - 3);
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillText(o.yLabel, X(0) + 4, o.y + 6);
  g.restore();
}
