/**
 * Gezeichnete Geräte und Bausteine der Simulation „Halbleiter und Solarzelle“:
 * Auswahlkacheln mit Stoff-Symbolen, Lichtfarbe und Wellenpfeil, Elektron und
 * Loch, Lampe, Messgeräte, Verbraucher, Zellquerschnitt.
 */
import { drawArrowHead, roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { label, measure, shine, surface, type View } from './common';
import type { MaterialId } from './model';

/* ------------------------------------------------------------------ */
/* Auswahlkacheln (Aufbau wie in kalk/devices.ts)                      */
/* ------------------------------------------------------------------ */

export interface TileItem {
  id: string;
  text: string;
  sel: boolean;
  /** Foto-Schlüssel */
  image?: string;
  /** gezeichnetes Symbol in das Rechteck */
  icon?: (box: Rect) => void;
}

/** Kachelreihe (bei vielen Kacheln und wenig Breite zweizeilig). */
export function drawTiles(v: View, r: Rect, items: TileItem[], accent?: string): void {
  const g = v.g;
  const n = items.length;
  const gap = 8;
  const rows = n > 4 && r.w / n < 72 ? 2 : 1;
  const perRow = Math.ceil(n / rows);
  const tw = (r.w - gap * (perRow - 1)) / perRow;
  const th = (r.h - gap * (rows - 1)) / rows;
  const acc = accent ?? v.th.series[0]!;
  items.forEach((it, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const t: Rect = { x: r.x + col * (tw + gap), y: r.y + row * (th + gap), w: tw, h: th };
    g.save();
    roundRect(g, t.x, t.y, t.w, t.h, 10);
    g.fillStyle = it.sel ? withAlpha(acc, v.th.dark ? 0.26 : 0.12) : surface(v);
    g.fill();
    g.strokeStyle = it.sel ? acc : withAlpha(v.th.text, 0.16);
    g.lineWidth = it.sel ? 2.4 : 1;
    g.stroke();
    g.restore();
    const plain = it.text.replace(/­/g, '');
    let size = 13;
    while (size > 10.5 && measure(v, plain, size, 700) > t.w - 8) size -= 0.5;
    const twoLines = measure(v, plain, size, 700) > t.w - 8 && (plain.includes(' ') || it.text.includes('­'));
    const textH = twoLines ? 28 : 18;
    const iconBox: Rect = { x: t.x + 6, y: t.y + 5, w: t.w - 12, h: t.h - textH - 8 };
    let drawn = false;
    if (iconBox.h > 16) {
      const img = it.image ? v.image(it.image) : null;
      if (img && img.width > 0) {
        const s = Math.min(iconBox.w / img.width, iconBox.h / img.height);
        const w = img.width * s;
        const h = img.height * s;
        g.drawImage(img, iconBox.x + (iconBox.w - w) / 2, iconBox.y + (iconBox.h - h) / 2, w, h);
        drawn = true;
      } else if (it.icon) {
        it.icon(iconBox);
        drawn = true;
      }
    }
    const weight = it.sel ? 700 : 500;
    if (twoLines) {
      let a: string;
      let b: string;
      if (plain.includes(' ')) {
        const words = plain.split(' ');
        const half = Math.ceil(words.length / 2);
        a = words.slice(0, half).join(' ');
        b = words.slice(half).join(' ');
      } else {
        const k = it.text.indexOf('­');
        a = `${it.text.slice(0, k)}-`;
        b = it.text.slice(k + 1).replace(/­/g, '');
      }
      let s2 = size;
      while (s2 > 10.5 && Math.max(measure(v, a, s2, 700), measure(v, b, s2, 700)) > t.w - 8) s2 -= 0.5;
      const y0 = drawn ? t.y + t.h - 23 : t.y + t.h / 2 - 7;
      label(v, a, t.x + t.w / 2, y0, { size: s2, align: 'center', weight });
      label(v, b, t.x + t.w / 2, y0 + 14, { size: s2, align: 'center', weight });
    } else label(v, plain, t.x + t.w / 2, drawn ? t.y + t.h - 11 : t.y + t.h / 2, { size, align: 'center', weight });
    v.hit(it.id, t, plain);
  });
}

/* ------------------------------------------------------------------ */
/* Stoff-Symbole (Ersatz, wenn das Foto fehlt)                         */
/* ------------------------------------------------------------------ */

/** Gezeichnetes Symbol je Stoff in das Rechteck. */
export function drawMaterialIcon(v: View, box: Rect, id: MaterialId): void {
  const g = v.g;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const s = Math.min(box.w, box.h * 1.25) / 2;
  const line = withAlpha(v.th.text, 0.5);
  g.save();
  g.lineWidth = 1.4;
  g.strokeStyle = line;
  if (id === 'cu') {
    // Kupferdraht: zwei Windungen
    const col = mixColor(v.th.series[3]!, v.th.series[1]!, 0.35);
    g.lineCap = 'round';
    g.strokeStyle = col;
    g.lineWidth = Math.max(4, s * 0.3);
    g.beginPath();
    g.moveTo(cx - s * 0.85, cy + s * 0.25);
    g.bezierCurveTo(cx - s * 0.4, cy - s * 0.9, cx + s * 0.1, cy + s * 0.9, cx + s * 0.85, cy - s * 0.3);
    g.stroke();
    g.strokeStyle = withAlpha(shine(v), 0.35);
    g.lineWidth = Math.max(1.2, s * 0.08);
    g.stroke();
  } else if (id === 'quarz' || id === 'diamant') {
    const col = id === 'quarz' ? mixColor(v.th.series[5]!, v.th.bg, 0.8) : mixColor(v.th.series[0]!, shine(v), 0.7);
    g.fillStyle = col;
    g.beginPath();
    if (id === 'quarz') {
      roundRect(g, cx - s * 0.9, cy - s * 0.35, s * 1.8, s * 0.7, s * 0.2);
    } else {
      g.moveTo(cx - s * 0.7, cy - s * 0.25);
      g.lineTo(cx - s * 0.35, cy - s * 0.7);
      g.lineTo(cx + s * 0.35, cy - s * 0.7);
      g.lineTo(cx + s * 0.7, cy - s * 0.25);
      g.lineTo(cx, cy + s * 0.75);
      g.closePath();
    }
    g.fill();
    g.stroke();
    if (id === 'diamant') {
      g.beginPath();
      g.moveTo(cx - s * 0.7, cy - s * 0.25);
      g.lineTo(cx + s * 0.7, cy - s * 0.25);
      g.moveTo(cx - s * 0.35, cy - s * 0.7);
      g.lineTo(cx - s * 0.2, cy - s * 0.25);
      g.lineTo(cx, cy + s * 0.75);
      g.moveTo(cx + s * 0.35, cy - s * 0.7);
      g.lineTo(cx + s * 0.2, cy - s * 0.25);
      g.lineTo(cx, cy + s * 0.75);
      g.stroke();
    }
  } else if (id === 'si') {
    // Siliciumscheibe (Wafer): runde Scheibe mit Randkerbe, Spiegelglanz und Regenbogenschimmer
    const r0 = s * 0.78;
    g.fillStyle = mixColor(v.th.muted, v.th.text, 0.35);
    g.beginPath();
    g.arc(cx, cy, r0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    const rainbow = g.createLinearGradient(cx - r0, cy - r0, cx + r0, cy + r0);
    rainbow.addColorStop(0, withAlpha(v.th.series[0]!, 0.35));
    rainbow.addColorStop(0.5, withAlpha(v.th.series[2]!, 0.2));
    rainbow.addColorStop(1, withAlpha(v.th.series[3]!, 0.35));
    g.fillStyle = rainbow;
    g.beginPath();
    g.arc(cx, cy, r0 * 0.94, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = withAlpha(shine(v), 0.3);
    g.beginPath();
    g.ellipse(cx - r0 * 0.3, cy - r0 * 0.35, r0 * 0.3, r0 * 0.14, -0.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = v.th.bg;
    g.beginPath();
    g.arc(cx, cy + r0 * 0.98, r0 * 0.1, 0, Math.PI * 2);
    g.fill();
  } else if (id === 'ge') {
    // Germanium: silbergrauer Brocken mit scharfen Bruchflächen
    const pts: [number, number][] = [[-0.75, 0.1], [-0.45, -0.5], [0.05, -0.7], [0.65, -0.35], [0.8, 0.2], [0.35, 0.6], [-0.3, 0.55]];
    g.fillStyle = mixColor(v.th.muted, v.th.bg, 0.3);
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(cx + px * s, cy + py * s) : g.moveTo(cx + px * s, cy + py * s)));
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = withAlpha(shine(v), 0.45);
    g.beginPath();
    g.moveTo(cx - 0.45 * s, cy - 0.5 * s);
    g.lineTo(cx + 0.05 * s, cy - 0.7 * s);
    g.lineTo(cx + 0.1 * s, cy - 0.05 * s);
    g.lineTo(cx - 0.4 * s, cy + 0.05 * s);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(cx + 0.1 * s, cy - 0.05 * s);
    g.lineTo(cx + 0.65 * s, cy - 0.35 * s);
    g.moveTo(cx + 0.1 * s, cy - 0.05 * s);
    g.lineTo(cx + 0.35 * s, cy + 0.6 * s);
    g.moveTo(cx - 0.4 * s, cy + 0.05 * s);
    g.lineTo(cx - 0.3 * s, cy + 0.55 * s);
    g.stroke();
  } else if (id === 'gaas') {
    // Galliumarsenid: drei Waferbruchstücke mit geraden Bruchkanten
    const col = mixColor(mixColor(v.th.series[4]!, v.th.muted, 0.6), v.th.text, 0.25);
    const tri: [number, number][][] = [
      [[-0.85, -0.1], [-0.05, -0.65], [0.05, 0.1], [-0.55, 0.45]],
      [[0.1, -0.7], [0.85, -0.2], [0.55, 0.15], [0.12, 0.02]],
      [[0.05, 0.2], [0.6, 0.25], [0.45, 0.7], [-0.3, 0.65]],
    ];
    tri.forEach((poly, k) => {
      g.fillStyle = mixColor(col, v.th.bg, 0.1 + 0.12 * k);
      g.beginPath();
      poly.forEach(([px, py], i) => (i ? g.lineTo(cx + px * s, cy + py * s) : g.moveTo(cx + px * s, cy + py * s)));
      g.closePath();
      g.fill();
      g.stroke();
      g.strokeStyle = withAlpha(shine(v), 0.45);
      g.beginPath();
      g.moveTo(cx + poly[0]![0] * s * 0.8 + poly[1]![0] * s * 0.2, cy + poly[0]![1] * s * 0.8 + poly[1]![1] * s * 0.2);
      g.lineTo(cx + poly[1]![0] * s * 0.8 + poly[0]![0] * s * 0.2, cy + poly[1]![1] * s * 0.8 + poly[0]![1] * s * 0.2);
      g.stroke();
      g.strokeStyle = line;
    });
  } else {
    // Siliciumcarbid: Gruppe schillernder Kristalle mit spitzen Flächen
    const cols = [v.th.series[0]!, v.th.series[2]!, v.th.series[3]!];
    const cr: [number, number, number, number][] = [[-0.45, 0.5, 0.5, -0.15], [0.1, 0.55, 0.7, 0.12], [0.5, 0.5, 0.45, -0.3]];
    cr.forEach(([px, base, h, tilt], k) => {
      const x0 = cx + px * s;
      const yb = cy + base * s;
      const w = s * 0.3;
      const tx = x0 + tilt * s;
      const ty = yb - h * s * 1.5;
      g.fillStyle = mixColor(cols[k]!, v.th.muted, 0.35);
      g.beginPath();
      g.moveTo(x0 - w, yb);
      g.lineTo(tx - w * 0.25, ty + s * 0.12);
      g.lineTo(tx, ty);
      g.lineTo(tx + w * 0.25, ty + s * 0.12);
      g.lineTo(x0 + w, yb);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = withAlpha(shine(v), 0.35);
      g.beginPath();
      g.moveTo(x0 - w, yb);
      g.lineTo(tx - w * 0.25, ty + s * 0.12);
      g.lineTo(tx, ty);
      g.lineTo(x0 - w * 0.1, yb);
      g.closePath();
      g.fill();
    });
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Licht                                                               */
/* ------------------------------------------------------------------ */

/** Farbe und Linienart des Lichts: sichtbar aus Theme-Farben gemischt, UV und Infrarot gestrichelt. */
export function lightColor(v: View, nm: number): { color: string; dashed: boolean } {
  const s = v.th.series;
  const stops: [number, string][] = [
    [380, s[4]!],
    [450, s[0]!],
    [520, s[2]!],
    [590, s[3]!],
    [650, s[1]!],
    [780, s[1]!],
  ];
  if (nm < 380) return { color: s[4]!, dashed: true };
  if (nm > 780) return { color: v.th.muted, dashed: true };
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i]!;
    const b = stops[i + 1]!;
    if (nm <= b[0]) return { color: mixColor(a[1], b[1], (nm - a[0]) / (b[0] - a[0])), dashed: false };
  }
  return { color: s[1]!, dashed: false };
}

/** Name des Spektralbereichs in der Sprache. */
export function lightName(v: View, nm: number): string {
  const de = v.lang === 'de';
  if (nm < 380) return de ? 'Ultraviolett' : 'ultraviolet';
  if (nm < 450) return de ? 'violett' : 'violet';
  if (nm < 495) return de ? 'blau' : 'blue';
  if (nm < 570) return de ? 'grün' : 'green';
  if (nm < 590) return de ? 'gelb' : 'yellow';
  if (nm < 630) return de ? 'orange' : 'orange';
  if (nm <= 780) return de ? 'rot' : 'red';
  return de ? 'Infrarot' : 'infrared';
}

/** Wellenpfeil von (x1,y1) nach (x2,y2); `head` zeichnet die Spitze. */
export function drawWave(v: View, x1: number, y1: number, x2: number, y2: number, color: string, dashed: boolean, o: { amp?: number; waves?: number; head?: boolean; width?: number; phase?: number } = {}): void {
  const g = v.g;
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 4) return;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const nx = -uy;
  const ny = ux;
  const amp = o.amp ?? 4;
  const waves = o.waves ?? Math.max(1.5, len / 16);
  const steps = Math.max(12, Math.round(len / 2));
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = o.width ?? 2;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (dashed) g.setLineDash([5, 3.5]);
  g.beginPath();
  const end = o.head === false ? len : len - 7;
  for (let i = 0; i <= steps; i++) {
    const d = (end * i) / steps;
    const off = amp * Math.sin((d / len) * waves * Math.PI * 2 - (o.phase ?? 0)) * Math.min(1, d / 8);
    const px = x1 + ux * d + nx * off;
    const py = y1 + uy * d + ny * off;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.stroke();
  g.setLineDash([]);
  if (o.head !== false) drawArrowHead(g, x2, y2, Math.atan2(uy, ux), 8, color);
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Ladungsträger                                                       */
/* ------------------------------------------------------------------ */

/** Freies Elektron: blauer Punkt mit Minus. */
export function drawElectron(v: View, x: number, y: number, r = 4.5, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  g.fillStyle = v.th.series[0]!;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = withAlpha(v.th.bg, 0.9);
  g.lineWidth = 1;
  g.stroke();
  if (r >= 4) {
    g.strokeStyle = textOn(v.th.series[0]!, v.th);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x - r * 0.45, y);
    g.lineTo(x + r * 0.45, y);
    g.stroke();
  }
  g.restore();
}

/** Loch: Kreis mit Rand in Rot und Plus (wirkt wie eine positive Ladung). */
export function drawHole(v: View, x: number, y: number, r = 4.8, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  g.fillStyle = surface(v);
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 1.8;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  if (r >= 4) {
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x - r * 0.45, y);
    g.lineTo(x + r * 0.45, y);
    g.moveTo(x, y - r * 0.45);
    g.lineTo(x, y + r * 0.45);
    g.stroke();
  }
  g.restore();
}

/** Festes Ion in der Sperrschicht: Kreis mit Plus oder Minus. */
export function drawIon(v: View, x: number, y: number, r: number, positive: boolean): void {
  const g = v.g;
  const col = positive ? v.th.series[1]! : v.th.series[0]!;
  g.save();
  g.fillStyle = withAlpha(col, v.th.dark ? 0.3 : 0.18);
  g.strokeStyle = col;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x - r * 0.5, y);
  g.lineTo(x + r * 0.5, y);
  if (positive) {
    g.moveTo(x, y - r * 0.5);
    g.lineTo(x, y + r * 0.5);
  }
  g.stroke();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Lampe, Messgeräte, Verbraucher                                      */
/* ------------------------------------------------------------------ */

/** Lampe von der Seite: Fassung, Schirm, Strahlfarbe. Gibt den Punkt unter dem Schirm zurück. */
/** Lampe; `beam` zeichnet bei Licht an einen Lichtkegel bis zur Höhe `y` zwischen `x0` und `x1`. */
export function drawLamp(v: View, cx: number, top: number, w: number, on: boolean, color: string, beam?: { y: number; x0: number; x1: number }): { x: number; y: number } {
  const g = v.g;
  const h = Math.max(22, w * 0.42);
  g.save();
  g.fillStyle = surface(v, 0.16);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.4;
  roundRect(g, cx - w * 0.12, top, w * 0.24, h * 0.35, 3);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(cx - w * 0.12, top + h * 0.35);
  g.lineTo(cx - w / 2, top + h);
  g.lineTo(cx + w / 2, top + h);
  g.lineTo(cx + w * 0.12, top + h * 0.35);
  g.closePath();
  g.fillStyle = surface(v, 0.07);
  g.fill();
  g.stroke();
  // Leuchtfläche
  g.fillStyle = on ? color : withAlpha(v.th.muted, 0.35);
  g.beginPath();
  g.ellipse(cx, top + h, w * 0.4, 4, 0, 0, Math.PI * 2);
  g.fill();
  if (on) {
    g.fillStyle = withAlpha(color, v.th.dark ? 0.24 : 0.11);
    g.beginPath();
    if (beam && beam.y > top + h + 6) {
      g.moveTo(cx - w * 0.4, top + h);
      g.lineTo(cx + w * 0.4, top + h);
      g.lineTo(beam.x1, beam.y);
      g.lineTo(beam.x0, beam.y);
    } else {
      g.moveTo(cx - w * 0.4, top + h);
      g.lineTo(cx + w * 0.4, top + h);
      g.lineTo(cx + w * 0.55, top + h + 26);
      g.lineTo(cx - w * 0.55, top + h + 26);
    }
    g.closePath();
    g.fill();
  }
  g.restore();
  return { x: cx, y: top + h + 4 };
}

/** Messgerät: Kreis mit Buchstabe (A oder V) auf der Leitung, Wert darunter. */
export function drawMeter(v: View, cx: number, cy: number, symbol: 'A' | 'V', value: string, valueSide: 'below' | 'right' = 'below'): void {
  const g = v.g;
  const r = 14;
  g.save();
  g.fillStyle = surface(v);
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.8;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
  label(v, symbol, cx, cy + 0.5, { size: 15, weight: 700, align: 'center' });
  if (valueSide === 'below') label(v, value, cx, cy + r + 10, { size: 12, weight: 650, align: 'center', halo: true });
  else label(v, value, cx + r + 6, cy, { size: 12, weight: 650, halo: true });
}

/** Verbraucher (Widerstand) senkrecht zwischen y1 und y2; bei Kurzschluss eine Leitung, bei offen eine Lücke. */
export function drawLoad(v: View, x: number, y1: number, y2: number, state: 'load' | 'short' | 'open'): void {
  const g = v.g;
  const mid = (y1 + y2) / 2;
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.lineCap = 'round';
  g.beginPath();
  if (state === 'short') {
    g.moveTo(x, y1);
    g.lineTo(x, y2);
    g.stroke();
  } else if (state === 'open') {
    g.moveTo(x, y1);
    g.lineTo(x, mid - 14);
    g.moveTo(x, mid + 14);
    g.lineTo(x, y2);
    g.stroke();
    g.beginPath();
    g.moveTo(x - 10, mid + 12);
    g.lineTo(x + 8, mid - 12);
    g.stroke();
  } else {
    const hh = Math.min(20, (y2 - y1) * 0.2);
    g.moveTo(x, y1);
    g.lineTo(x, mid - hh);
    g.moveTo(x, mid + hh);
    g.lineTo(x, y2);
    g.stroke();
    g.fillStyle = surface(v);
    roundRect(g, x - 9, mid - hh, 18, 2 * hh, 3);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Zellquerschnitt                                                     */
/* ------------------------------------------------------------------ */

export interface CellGeom {
  cell: Rect;
  nLayer: Rect;
  pLayer: Rect;
  /** y der Grenzfläche (Sperrschicht) */
  junction: number;
  /** Anschluss oben (Seite der n-Schicht) und unten (Rückkontakt) */
  topPin: { x: number; y: number };
  botPin: { x: number; y: number };
}

/** Zellquerschnitt: Frontkontakte, dünne n-Schicht, Sperrschicht, dicke p-Schicht, Rückkontakt. */
export function drawCellSection(v: View, r: Rect, o: { depletion: boolean; label: boolean }): CellGeom {
  const g = v.g;
  const nH = Math.max(14, r.h * 0.2);
  const backH = Math.max(7, r.h * 0.1);
  const pH = r.h - nH - backH;
  const nLayer: Rect = { x: r.x, y: r.y, w: r.w, h: nH };
  const pLayer: Rect = { x: r.x, y: r.y + nH, w: r.w, h: pH };
  const nCol = v.th.series[0]!;
  const pCol = v.th.series[1]!;
  g.save();
  g.fillStyle = withAlpha(nCol, v.th.dark ? 0.32 : 0.2);
  g.fillRect(nLayer.x, nLayer.y, nLayer.w, nLayer.h);
  g.fillStyle = withAlpha(pCol, v.th.dark ? 0.26 : 0.14);
  g.fillRect(pLayer.x, pLayer.y, pLayer.w, pLayer.h);
  // Sperrschicht
  if (o.depletion) {
    g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.14 : 0.08);
    g.fillRect(r.x, r.y + nH - 4, r.w, 12);
  }
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 1.4;
  g.strokeRect(r.x, r.y, r.w, nH + pH);
  g.setLineDash([4, 3]);
  g.beginPath();
  g.moveTo(r.x, r.y + nH);
  g.lineTo(r.x + r.w, r.y + nH);
  g.stroke();
  g.setLineDash([]);
  // Rückkontakt
  g.fillStyle = v.th.muted;
  g.fillRect(r.x - 3, r.y + nH + pH, r.w + 6, backH);
  // Frontkontakte (Finger): kleine Bügel auf der n-Schicht
  g.fillStyle = mixColor(v.th.muted, v.th.text, 0.5);
  const fingers = Math.max(3, Math.round(r.w / 46));
  for (let i = 0; i < fingers; i++) {
    const fx = r.x + ((i + 0.5) * r.w) / fingers;
    g.fillRect(fx - 3, r.y - 4, 6, 4);
  }
  g.restore();
  if (o.label) {
    label(v, 'n', r.x + 12, r.y + nH / 2, { size: 13, weight: 700, color: nCol });
    label(v, 'p', r.x + 12, r.y + nH + pH / 2, { size: 13, weight: 700, color: pCol });
  }
  return {
    cell: r,
    nLayer,
    pLayer,
    junction: r.y + nH,
    topPin: { x: r.x + r.w, y: r.y + nH / 2 },
    botPin: { x: r.x + r.w, y: r.y + nH + pH + backH / 2 },
  };
}

/* ------------------------------------------------------------------ */
/* Legende mit eigenem Zeichen                                         */
/* ------------------------------------------------------------------ */

export interface LegendItem {
  draw: (cx: number, cy: number) => void;
  text: string;
}

/** Legende in Zeilen (bricht um); gibt die Höhe zurück. Mit `draw = false` nur messen. */
export function legendRow(v: View, x: number, y: number, w: number, items: LegendItem[], draw = true): number {
  let xx = x;
  let yy = y + 8;
  let lines = 1;
  for (const it of items) {
    const tw = 18 + measure(v, it.text, 12) + 12;
    if (xx + tw > x + w + 6 && xx > x) {
      xx = x;
      yy += 18;
      lines++;
    }
    if (draw) {
      it.draw(xx + 6, yy);
      label(v, it.text, xx + 17, yy, { size: 12, color: v.th.muted });
    }
    xx += tw;
  }
  return lines * 18;
}
