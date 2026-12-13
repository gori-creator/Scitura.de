/**
 * Zeichenbausteine für die Atomspektren: Brenner mit Flamme, Magnesiastäbchen,
 * Cobaltglas, Spektrum-Streifen (Emission und Absorption), Wellenlängenachse,
 * Photon als Wellenzug. Farben des Lichts werden aus der Wellenlänge berechnet;
 * alle anderen Farben kommen aus dem Theme.
 */
import { roundRect, withAlpha } from '../../../sim-core';
import type { ChemTheme as Theme } from '../../../sim-core/chem';
import { isVisible, lineProfile, wavelengthRGB, type SpecLine } from './model';

export type Rect = { x: number; y: number; w: number; h: number };

/** RGB 0–255 als CSS-Farbe */
export const rgb = (c: [number, number, number], a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

/** Farbe einer Wellenlänge als CSS-Farbe (unsichtbar → grau aus dem Theme) */
export function lightColor(nm: number, t: Theme, alpha = 1): string {
  if (nm < 380 || nm > 780) return withAlpha(t.muted, alpha);
  const [r, g, b] = wavelengthRGB(nm);
  const m = Math.max(r, g, b, 0.001);
  // für Linien kräftig: auf volle Helligkeit strecken, aber am Rand dunkler lassen
  const k = Math.min(1, m * 1.6) / m;
  return `rgba(${Math.round(255 * r * k)}, ${Math.round(255 * g * k)}, ${Math.round(255 * b * k)}, ${alpha})`;
}

/* ------------------------------------------------------------------ */
/* Spektrum                                                            */
/* ------------------------------------------------------------------ */

export interface SpectrumOptions {
  /** Bereich in nm */
  from: number;
  to: number;
  kind: 'emission' | 'absorption';
  /** Linienbreite in px (Emission) */
  lineW?: number;
  /** Markierungen (gestrichelt) an diesen Wellenlängen */
  marks?: { nm: number; color: string }[];
  /** hervorgehobene Wellenlänge (Rahmen) */
  highlight?: number;
  /** Achse mit Beschriftung unter dem Streifen */
  axis?: boolean;
  /** Schrittweite der Achse in nm */
  tick?: number;
  /** Zahlenformat */
  fmt?: (x: number) => string;
  /** unsichtbare Bereiche schraffieren und benennen */
  regionLabels?: { uv: string; ir: string };
}

/** x-Position einer Wellenlänge im Streifen */
export const spectrumX = (r: Rect, o: { from: number; to: number }, nm: number) => r.x + ((nm - o.from) / (o.to - o.from)) * r.w;

/** Spektrum-Streifen zeichnen. Gibt die Unterkante (inklusive Achse) zurück. */
export function drawSpectrum(g: CanvasRenderingContext2D, r: Rect, lines: SpecLine[], o: SpectrumOptions, t: Theme): number {
  const X = (nm: number) => spectrumX(r, o, nm);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 4);
  g.clip();
  if (o.kind === 'emission') {
    g.fillStyle = t.dark ? '#05070b' : '#11141a';
    g.fillRect(r.x, r.y, r.w, r.h);
    // Banden als weiche Flächen, Linien als schmale Striche
    const step = Math.max(1, Math.floor(r.w / 400));
    for (let px = 0; px < r.w; px += step) {
      const nm = o.from + (px / r.w) * (o.to - o.from);
      let sum = 0;
      for (const l of lines) if (l.band) sum += lineProfile(l, nm);
      if (sum > 0.01) {
        g.fillStyle = lightColor(nm, t, Math.min(1, sum));
        g.fillRect(r.x + px, r.y, step + 0.5, r.h);
      }
    }
    for (const l of lines) {
      if (l.band || l.nm < o.from || l.nm > o.to) continue;
      const x = X(l.nm);
      const w = o.lineW ?? 2.2;
      g.fillStyle = lightColor(l.nm, t, Math.min(1, 0.25 + l.i));
      g.fillRect(x - w / 2, r.y, w, r.h);
      // Glanz
      g.fillStyle = lightColor(l.nm, t, Math.min(0.35, l.i * 0.35));
      g.fillRect(x - w * 1.6, r.y, w * 3.2, r.h);
    }
  } else {
    // Absorption: Regenbogen mit dunklen Linien
    const step = Math.max(1, Math.floor(r.w / 400));
    for (let px = 0; px < r.w; px += step) {
      const nm = o.from + (px / r.w) * (o.to - o.from);
      g.fillStyle = nm < 380 || nm > 780 ? withAlpha(t.muted, 0.25) : lightColor(nm, t, 0.95);
      g.fillRect(r.x + px, r.y, step + 0.5, r.h);
    }
    for (const l of lines) {
      if (l.nm < o.from || l.nm > o.to) continue;
      const x = X(l.nm);
      const w = (o.lineW ?? 2) * (0.6 + l.i * 0.8);
      g.fillStyle = `rgba(0, 0, 0, ${Math.min(0.92, 0.45 + l.i * 0.5)})`;
      g.fillRect(x - w / 2, r.y, w, r.h);
    }
  }
  // unsichtbare Bereiche
  if (o.regionLabels) {
    g.fillStyle = withAlpha(t.bg, 0.55);
    if (o.from < 400) g.fillRect(r.x, r.y, X(Math.min(400, o.to)) - r.x, r.h);
    if (o.to > 780) g.fillRect(X(Math.max(780, o.from)), r.y, r.x + r.w - X(Math.max(780, o.from)), r.h);
  }
  g.restore();
  // Markierungen
  for (const m of o.marks ?? []) {
    if (m.nm < o.from || m.nm > o.to) continue;
    const x = X(m.nm);
    g.save();
    g.strokeStyle = m.color;
    g.lineWidth = 1.6;
    g.setLineDash([3, 3]);
    g.beginPath();
    g.moveTo(x, r.y - 5);
    g.lineTo(x, r.y + r.h + 5);
    g.stroke();
    g.restore();
  }
  if (o.highlight !== undefined && o.highlight >= o.from && o.highlight <= o.to) {
    const x = X(o.highlight);
    g.save();
    g.strokeStyle = t.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x - 6, r.y - 9);
    g.lineTo(x, r.y - 2);
    g.lineTo(x + 6, r.y - 9);
    g.stroke();
    g.restore();
  }
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.35);
  g.lineWidth = 1;
  roundRect(g, r.x, r.y, r.w, r.h, 4);
  g.stroke();
  g.restore();
  let bottom = r.y + r.h;
  if (o.regionLabels) {
    g.save();
    g.font = `600 10px ${t.font}`;
    g.fillStyle = t.muted;
    g.textBaseline = 'middle';
    if (o.from < 400 && X(400) - r.x > 34) {
      g.textAlign = 'center';
      g.fillText(o.regionLabels.uv, (r.x + X(400)) / 2, r.y + r.h / 2);
    }
    if (o.to > 780 && r.x + r.w - X(780) > 34) {
      g.textAlign = 'center';
      g.fillText(o.regionLabels.ir, (X(780) + r.x + r.w) / 2, r.y + r.h / 2);
    }
    g.restore();
  }
  if (o.axis) {
    const tick = o.tick ?? 50;
    g.save();
    g.strokeStyle = withAlpha(t.text, 0.5);
    g.fillStyle = t.muted;
    g.font = `500 10px ${t.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'top';
    const first = Math.ceil(o.from / tick) * tick;
    let lastX = -1e9;
    for (let nm = first; nm <= o.to + 1e-9; nm += tick) {
      const x = X(nm);
      g.beginPath();
      g.moveTo(x, r.y + r.h);
      g.lineTo(x, r.y + r.h + 4);
      g.stroke();
      const s = o.fmt ? o.fmt(nm) : String(nm);
      if (x - lastX > g.measureText(s).width + 8) {
        g.fillText(s, x, r.y + r.h + 6);
        lastX = x;
      }
    }
    g.restore();
    bottom += 20;
  }
  return bottom;
}

/** Mini-Regenbogen als Hinweis auf das sichtbare Spektrum */
export function drawRainbow(g: CanvasRenderingContext2D, r: Rect, t: Theme): void {
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 3);
  g.clip();
  for (let px = 0; px < r.w; px++) {
    const nm = 400 + (px / r.w) * 380;
    g.fillStyle = lightColor(nm, t, 0.9);
    g.fillRect(r.x + px, r.y, 1.5, r.h);
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Brenner, Flamme, Stäbchen, Cobaltglas                               */
/* ------------------------------------------------------------------ */

/** Bunsenbrenner (Rohr und Fuß); gibt die Rohröffnung zurück */
export function drawBurner(g: CanvasRenderingContext2D, cx: number, baseY: number, s: number, t: Theme, photo?: (CanvasImageSource & { width: number; height: number }) | null): { x: number; y: number } {
  if (photo && photo.width > 0) {
    // Foto des Brennerkörpers (Rohrachse in der Bildmitte, Mündung an der Oberkante); die Flamme zeichnet die Simulation
    const h = 112 * s;
    g.drawImage(photo, cx - (h * photo.width) / photo.height / 2, baseY - h, (h * photo.width) / photo.height, h);
    return { x: cx, y: baseY - h };
  }
  const tubeW = 16 * s;
  const tubeH = 92 * s;
  const footW = 70 * s;
  const footH = 12 * s;
  g.save();
  // Fuß
  g.fillStyle = withAlpha(t.text, t.dark ? 0.35 : 0.55);
  roundRect(g, cx - footW / 2, baseY - footH, footW, footH, 4 * s);
  g.fill();
  // Rohr mit Glanz
  const grad = g.createLinearGradient(cx - tubeW / 2, 0, cx + tubeW / 2, 0);
  grad.addColorStop(0, withAlpha(t.text, t.dark ? 0.45 : 0.6));
  grad.addColorStop(0.45, withAlpha(t.text, t.dark ? 0.2 : 0.3));
  grad.addColorStop(1, withAlpha(t.text, t.dark ? 0.5 : 0.65));
  g.fillStyle = grad;
  g.fillRect(cx - tubeW / 2, baseY - footH - tubeH, tubeW, tubeH);
  // Luftregulierung
  g.fillStyle = withAlpha(t.text, t.dark ? 0.55 : 0.7);
  g.fillRect(cx - tubeW / 2 - 3 * s, baseY - footH - 26 * s, tubeW + 6 * s, 9 * s);
  // Gasschlauch
  g.strokeStyle = withAlpha(t.series[3]!, 0.7);
  g.lineWidth = 5 * s;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx + tubeW / 2, baseY - footH - 6 * s);
  g.quadraticCurveTo(cx + 46 * s, baseY - footH, cx + 64 * s, baseY - 2 * s);
  g.stroke();
  g.restore();
  return { x: cx, y: baseY - footH - tubeH };
}

/**
 * Flamme über der Rohröffnung. color: Mischfarbe der Probe (oder null),
 * strength 0–1, phase für das Flackern.
 */
export function drawFlame(
  g: CanvasRenderingContext2D,
  top: { x: number; y: number },
  s: number,
  color: [number, number, number] | null,
  strength: number,
  phase: number,
  t: Theme,
): { x: number; y: number; h: number } {
  const h = 120 * s * (1 + 0.04 * Math.sin(phase * 7.3) + 0.03 * Math.sin(phase * 13.1));
  const w = 30 * s;
  const sway = 3 * s * Math.sin(phase * 3.1);
  const outline = (scale: number) => {
    g.beginPath();
    g.moveTo(top.x - (w / 2) * scale, top.y);
    g.bezierCurveTo(top.x - w * scale, top.y - h * 0.35 * scale, top.x - w * 0.3 * scale + sway, top.y - h * 0.8 * scale, top.x + sway * 1.5, top.y - h * scale);
    g.bezierCurveTo(top.x + w * 0.3 * scale + sway, top.y - h * 0.8 * scale, top.x + w * scale, top.y - h * 0.35 * scale, top.x + (w / 2) * scale, top.y);
    g.closePath();
  };
  g.save();
  // schwach bläuliche nichtleuchtende Flamme
  g.globalCompositeOperation = t.dark ? 'lighter' : 'source-over';
  outline(1);
  g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.18 : 0.12);
  g.fill();
  if (color && strength > 0) {
    const grad = g.createLinearGradient(0, top.y, 0, top.y - h);
    grad.addColorStop(0, rgb(color, 0.15 * strength));
    grad.addColorStop(0.3, rgb(color, 0.85 * strength));
    grad.addColorStop(0.75, rgb(color, 0.75 * strength));
    grad.addColorStop(1, rgb(color, 0.05));
    outline(1.06);
    g.fillStyle = grad;
    g.fill();
    // Leuchten um die Flamme
    const glow = g.createRadialGradient(top.x, top.y - h * 0.5, 0, top.x, top.y - h * 0.5, h * 0.75);
    glow.addColorStop(0, rgb(color, 0.22 * strength));
    glow.addColorStop(1, rgb(color, 0));
    g.fillStyle = glow;
    g.fillRect(top.x - h, top.y - h * 1.3, 2 * h, 1.4 * h);
  }
  // innerer Kegel
  g.beginPath();
  g.moveTo(top.x - w * 0.32, top.y);
  g.quadraticCurveTo(top.x, top.y - h * 0.42, top.x + w * 0.32, top.y);
  g.closePath();
  g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.45 : 0.35);
  g.fill();
  g.restore();
  return { x: top.x, y: top.y, h };
}

/** Magnesiastäbchen mit Probe, schräg in die Flamme gehalten */
export function drawRod(g: CanvasRenderingContext2D, tip: { x: number; y: number }, s: number, inFlame: boolean, t: Theme): void {
  const len = 150 * s;
  const ang = -0.38;
  const ex = tip.x + Math.cos(ang) * len;
  const ey = tip.y - Math.sin(ang) * len;
  g.save();
  g.lineCap = 'round';
  // Halter
  g.strokeStyle = withAlpha(t.text, 0.55);
  g.lineWidth = 7 * s;
  g.beginPath();
  g.moveTo(tip.x + Math.cos(ang) * len * 0.62, tip.y - Math.sin(ang) * len * 0.62);
  g.lineTo(ex, ey);
  g.stroke();
  // Stäbchen
  g.strokeStyle = withAlpha(t.text, t.dark ? 0.75 : 0.35);
  g.lineWidth = 3 * s;
  g.beginPath();
  g.moveTo(tip.x, tip.y);
  g.lineTo(tip.x + Math.cos(ang) * len * 0.66, tip.y - Math.sin(ang) * len * 0.66);
  g.stroke();
  // Salzperle
  g.fillStyle = inFlame ? withAlpha(t.series[3]!, 0.9) : withAlpha(t.text, t.dark ? 0.85 : 0.3);
  g.beginPath();
  g.arc(tip.x, tip.y, 4.5 * s, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Cobaltglas vor der Flamme (halbdurchsichtige blaue Scheibe) */
export function drawCobaltGlass(g: CanvasRenderingContext2D, r: Rect, t: Theme): void {
  g.save();
  g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.35 : 0.28);
  g.strokeStyle = withAlpha(t.series[0]!, 0.9);
  g.lineWidth = 2;
  roundRect(g, r.x, r.y, r.w, r.h, 6);
  g.fill();
  g.stroke();
  // Spiegelung
  g.strokeStyle = withAlpha('#ffffff', 0.35);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(r.x + r.w * 0.2, r.y + 10);
  g.lineTo(r.x + r.w * 0.2, r.y + r.h * 0.45);
  g.stroke();
  g.restore();
}

/** Photon als kurzer Wellenzug mit Pfeil */
export function drawPhoton(g: CanvasRenderingContext2D, x: number, y: number, len: number, angle: number, wavelengthPx: number, color: string, alpha = 1): void {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.strokeStyle = color;
  g.globalAlpha = alpha;
  g.lineWidth = 2.2;
  g.beginPath();
  for (let i = 0; i <= len; i += 1) {
    const yy = Math.sin((i / wavelengthPx) * Math.PI * 2) * 5 * Math.min(1, i / 10, (len - i) / 10);
    if (i === 0) g.moveTo(i, yy);
    else g.lineTo(i, yy);
  }
  g.stroke();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(len + 8, 0);
  g.lineTo(len, -5);
  g.lineTo(len, 5);
  g.closePath();
  g.fill();
  g.restore();
}

/** Pfeil von (x1, y1) nach (x2, y2) */
export function arrow(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, width = 2, head = 8, dash: number[] = []): void {
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.setLineDash(dash);
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2 - Math.cos(a) * head * 0.8, y2 - Math.sin(a) * head * 0.8);
  g.stroke();
  g.setLineDash([]);
  g.beginPath();
  g.moveTo(x2, y2);
  g.lineTo(x2 - Math.cos(a - 0.4) * head, y2 - Math.sin(a - 0.4) * head);
  g.lineTo(x2 - Math.cos(a + 0.4) * head, y2 - Math.sin(a + 0.4) * head);
  g.closePath();
  g.fill();
  g.restore();
}

/** Spektroskop (Rohr mit Okular) als kleines Symbol */
export function drawSpectroscope(g: CanvasRenderingContext2D, x: number, y: number, s: number, t: Theme): void {
  g.save();
  g.fillStyle = withAlpha(t.text, t.dark ? 0.45 : 0.55);
  roundRect(g, x, y - 7 * s, 58 * s, 14 * s, 4 * s);
  g.fill();
  roundRect(g, x + 54 * s, y - 10 * s, 12 * s, 20 * s, 3 * s);
  g.fill();
  g.fillStyle = withAlpha(t.text, 0.25);
  g.fillRect(x - 3 * s, y - 4 * s, 4 * s, 8 * s);
  g.restore();
}

/** sichtbar? (für Beschriftungen in den Zeichnungen) */
export const visibleNm = isVisible;
