/**
 * Gezeichnete Geräte der Simulation „Leuchtmittel“: Auswahlkacheln (mit Foto,
 * wenn vorhanden), vier Lampen als Ersatzgrafik, Leistungsmessgerät,
 * Wärmebild-Andeutung, Spektroskop-Fenster, Wellen für Photonen, Elektronen,
 * Warnhinweis und Balken.
 */
import { roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { label, measure, wavelengthColor, type View } from './common';
import { spectrum, type LampId, type SpectrumId } from './model';

/* ------------------------------------------------------------------ */
/* Farben                                                              */
/* ------------------------------------------------------------------ */

/** Glaskörper einer Lampe (aus dem Thema) */
export const glassFill = (v: View): string => withAlpha(v.th.series[5]!, v.th.dark ? 0.16 : 0.1);
export const glassEdge = (v: View): string => withAlpha(v.th.text, v.th.dark ? 0.6 : 0.5);
/** Metallsockel */
export const baseColor = (v: View): string => mixColor(v.th.muted, v.th.bg, v.th.dark ? 0.3 : 0.2);
/** Licht der Lampen (warmweiß, aus dem Thema gemischt) */
export const lightColor = (v: View): string => mixColor(v.th.series[3]!, v.th.dark ? '#fff4c8' : '#ffe9a0', 0.6);
/** Wärme-Farbe (rot) */
export const heatColor = (v: View): string => v.th.series[1]!;

/**
 * Glühfarbe eines Drahts bei der Temperatur K (aus Theme-Farben gemischt).
 * Ausnahme von „Farben nur über ctx.theme“: Die Glühfarbe ist hier Messgröße
 * (Temperatur), nicht Gestaltung; Weiß und Gelb am heißen Ende sind fest.
 */
export function glowColor(v: View, kelvin: number): string {
  const th = v.th;
  const metal = mixColor(th.muted, th.bg, 0.25);
  const dark = mixColor(th.series[1]!, '#2a0808', 0.6);
  const red = th.series[1]!;
  const orange = th.series[3]!;
  const yellow = mixColor(th.series[3]!, '#fff1a8', 0.6);
  const white = mixColor('#fff6d6', '#ffffff', 0.6);
  const stops: [number, string][] = [
    [600, metal],
    [850, dark],
    [1100, red],
    [1600, orange],
    [2200, yellow],
    [2900, white],
  ];
  if (kelvin <= stops[0]![0]) return stops[0]![1];
  for (let i = 1; i < stops.length; i++) {
    const [k1, c1] = stops[i]!;
    if (kelvin <= k1) {
      const [k0, c0] = stops[i - 1]!;
      return mixColor(c0, c1, (kelvin - k0) / (k1 - k0));
    }
  }
  return stops[stops.length - 1]![1];
}

/* ------------------------------------------------------------------ */
/* Auswahlkacheln                                                      */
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

/** Bild passend in ein Rechteck zeichnen; gibt false zurück, wenn es fehlt */
export function drawImageFit(v: View, key: string | undefined, box: Rect): boolean {
  const img = key ? v.image(key) : null;
  if (!img || !(img.width > 0)) return false;
  const s = Math.min(box.w / img.width, box.h / img.height);
  const w = img.width * s;
  const h = img.height * s;
  v.g.drawImage(img, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h);
  return true;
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
    g.fillStyle = it.sel ? withAlpha(acc, v.th.dark ? 0.26 : 0.12) : v.th.bg;
    g.fill();
    g.strokeStyle = it.sel ? acc : withAlpha(v.th.text, 0.16);
    g.lineWidth = it.sel ? 2.4 : 1;
    g.stroke();
    g.restore();
    // weiches Trennzeichen (­) erlaubt bei langen Einzelwörtern eine Trennung
    const plain = it.text.replace(/­/g, '');
    let size = 13;
    while (size > 11 && measure(v, plain, size, 700) > t.w - 8) size -= 0.5;
    const twoLines = measure(v, plain, size, 700) > t.w - 8 && (plain.includes(' ') || it.text.includes('­'));
    const textH = twoLines ? 28 : 18;
    const iconBox: Rect = { x: t.x + 6, y: t.y + 5, w: t.w - 12, h: t.h - textH - 8 };
    let drawn = false;
    if (iconBox.h > 16) {
      drawn = drawImageFit(v, it.image, iconBox);
      if (!drawn && it.icon) {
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
        a = it.text.slice(0, k) + '-';
        b = it.text.slice(k + 1).replace(/­/g, '');
      }
      let s2 = size;
      while (s2 > 11 && Math.max(measure(v, a, s2, 700), measure(v, b, s2, 700)) > t.w - 8) s2 -= 0.5;
      const y0 = drawn ? t.y + t.h - 23 : t.y + t.h / 2 - 7;
      label(v, a, t.x + t.w / 2, y0, { size: s2, align: 'center', weight });
      label(v, b, t.x + t.w / 2, y0 + 14, { size: s2, align: 'center', weight });
    } else label(v, plain, t.x + t.w / 2, drawn ? t.y + t.h - 11 : t.y + t.h / 2, { size, align: 'center', weight });
    v.hit(it.id, t, plain);
  });
}

/* ------------------------------------------------------------------ */
/* Lampen (Ersatzgrafik)                                               */
/* ------------------------------------------------------------------ */

/** Lichtschein hinter einer Lampe */
function halo(v: View, cx: number, cy: number, rad: number, strength: number): void {
  const g = v.g;
  const grad = g.createRadialGradient(cx, cy, rad * 0.15, cx, cy, rad);
  grad.addColorStop(0, withAlpha(lightColor(v), 0.55 * strength));
  grad.addColorStop(1, withAlpha(lightColor(v), 0));
  g.fillStyle = grad;
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.fill();
}

/** birnenförmiger Glaskörper: Kugel oben, Hals zum Sockel */
function pearPath(g: CanvasRenderingContext2D, cx: number, top: number, w: number, h: number, neck: number): void {
  const r = w / 2;
  const cy = top + r;
  const nb = neck / 2;
  const baseY = top + h;
  g.beginPath();
  g.moveTo(cx - nb, baseY);
  g.bezierCurveTo(cx - nb, baseY - h * 0.2, cx - r * 0.55, cy + r * 0.85, cx - r * 0.93, cy + r * 0.3);
  g.arc(cx, cy, r, Math.PI * 0.84, Math.PI * 0.16, false);
  g.bezierCurveTo(cx + r * 0.55, cy + r * 0.85, cx + nb, baseY - h * 0.2, cx + nb, baseY);
  g.closePath();
}

function screwBase(v: View, cx: number, y: number, w: number, h: number): void {
  const g = v.g;
  g.save();
  roundRect(g, cx - w / 2, y, w, h, 3);
  g.fillStyle = baseColor(v);
  g.fill();
  g.strokeStyle = glassEdge(v);
  g.lineWidth = 1;
  g.stroke();
  g.globalAlpha = 0.5;
  g.beginPath();
  for (let i = 1; i < 4; i++) {
    g.moveTo(cx - w / 2 + 1, y + (h * i) / 4);
    g.lineTo(cx + w / 2 - 1, y + (h * i) / 4);
  }
  g.stroke();
  g.restore();
}

/** Lampe als Ersatzgrafik in das Rechteck (leuchtend, wenn `on` > 0) */
export function drawLamp(v: View, box: Rect, id: LampId, on = 1): void {
  const g = v.g;
  const cx = box.x + box.w / 2;
  const h = Math.min(box.h, box.w * 1.55);
  const top = box.y + (box.h - h) / 2;
  const w = Math.min(box.w * 0.92, h * 0.66);
  const baseH = h * 0.2;
  const bodyH = h - baseH;
  if (on > 0) halo(v, cx, top + w * 0.5, w * 0.95, on);
  g.save();
  g.lineWidth = 1.6;
  g.strokeStyle = glassEdge(v);
  if (id === 'gluehlampe' || id === 'halogen') {
    pearPath(g, cx, top, w, bodyH, w * 0.34);
    g.fillStyle = on > 0 ? withAlpha(lightColor(v), 0.3) : glassFill(v);
    g.fill();
    g.stroke();
    const cy = top + w * 0.42;
    if (id === 'halogen') {
      // kleine Kapsel mit Wendel
      roundRect(g, cx - w * 0.12, cy - w * 0.17, w * 0.24, w * 0.4, w * 0.1);
      g.fillStyle = withAlpha(v.th.text, 0.06);
      g.fill();
      g.stroke();
    }
    // Stützdrähte und Wendel
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(cx - w * 0.07, top + bodyH);
    g.lineTo(cx - w * 0.16, cy + w * 0.08);
    g.moveTo(cx + w * 0.07, top + bodyH);
    g.lineTo(cx + w * 0.16, cy + w * 0.08);
    g.stroke();
    g.strokeStyle = on > 0 ? mixColor(v.th.series[3]!, '#ffffff', 0.5) : withAlpha(v.th.text, 0.7);
    g.lineWidth = 2.2;
    g.beginPath();
    const n = 7;
    for (let i = 0; i <= n; i++) {
      const x = cx - w * 0.16 + (w * 0.32 * i) / n;
      const y = cy + w * 0.08 + (i % 2 ? -1 : 1) * w * 0.05;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  } else if (id === 'leuchtstoff') {
    // Spirale: drei Rohrbögen, vereinfacht als Rohre mit Bogen
    const tw = w * 0.66;
    const tubeW = Math.max(4, w * 0.11);
    g.lineCap = 'round';
    const colors = on > 0 ? mixColor('#ffffff', lightColor(v), 0.45) : mixColor('#ffffff', v.th.muted, 0.2);
    const xs = [cx - tw / 2, cx, cx + tw / 2];
    for (const x of xs) {
      g.strokeStyle = glassEdge(v);
      g.lineWidth = tubeW + 2.6;
      g.beginPath();
      g.moveTo(x, top + bodyH);
      g.lineTo(x, top + w * 0.28);
      g.stroke();
      g.strokeStyle = colors;
      g.lineWidth = tubeW;
      g.stroke();
    }
    for (const [a, b] of [[xs[0]!, xs[1]!], [xs[1]!, xs[2]!]] as [number, number][]) {
      const m = (a + b) / 2;
      const up = top + w * 0.05;
      g.beginPath();
      g.moveTo(a, top + w * 0.28);
      g.bezierCurveTo(a, up, b, up, b, top + w * 0.28);
      g.strokeStyle = glassEdge(v);
      g.lineWidth = tubeW + 2.6;
      g.stroke();
      g.strokeStyle = colors;
      g.lineWidth = tubeW;
      g.stroke();
      void m;
    }
  } else {
    // LED-Lampe: matter Kolben, Kühlkörper, Leuchtflächen
    pearPath(g, cx, top, w, bodyH, w * 0.4);
    g.fillStyle = on > 0 ? withAlpha(lightColor(v), 0.34) : glassFill(v);
    g.fill();
    g.stroke();
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const y = top + bodyH - 3 - i * (bodyH * 0.07);
      g.beginPath();
      g.moveTo(cx - w * 0.2, y);
      g.lineTo(cx + w * 0.2, y);
      g.stroke();
    }
    g.fillStyle = on > 0 ? mixColor(v.th.series[3]!, '#ffffff', 0.55) : withAlpha(v.th.text, 0.4);
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.arc(cx + (i - 1) * w * 0.15, top + w * 0.45, w * 0.045, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  screwBase(v, cx, top + bodyH, w * (id === 'leuchtstoff' ? 0.5 : 0.38), baseH);
}

/** Lampe: Foto, sonst Ersatzgrafik */
export function drawLampImage(v: View, box: Rect, id: LampId, on = 1): void {
  if (on > 0) halo(v, box.x + box.w / 2, box.y + box.h * 0.4, Math.min(box.w, box.h) * 0.62, on * 0.8);
  if (!drawImageFit(v, id, box)) drawLamp(v, box, id, on);
}

/* ------------------------------------------------------------------ */
/* Leistungsmessgerät und Wärmebild                                    */
/* ------------------------------------------------------------------ */

/** Steckdosen-Leistungsmessgerät mit Anzeige (text leer: „– – –“) */
export function drawPowerMeter(v: View, r: Rect, text: string, unit: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = mixColor(v.th.bg, v.th.text, 0.06);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1.4;
  g.stroke();
  const dp: Rect = { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h * 0.55 };
  roundRect(g, dp.x, dp.y, dp.w, dp.h, 5);
  g.fillStyle = mixColor(v.th.bg, v.th.series[2]!, 0.12);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.stroke();
  g.restore();
  let size = Math.min(30, dp.h * 0.7);
  const full = `${text} ${unit}`;
  while (size > 12 && measure(v, full, size, 700) > dp.w - 12) size -= 1;
  label(v, full, dp.x + dp.w - 8, dp.y + dp.h / 2 + 1, { size, align: 'right', weight: 700, color: v.th.series[2] });
  // Stecker-Andeutung
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.5);
  const py = r.y + r.h - 12;
  for (const dx of [-10, 10]) {
    roundRect(g, r.x + r.w / 2 + dx - 3, py - 3, 6, 6, 2);
    g.fill();
  }
  g.restore();
}

/** dunkler Grund des Wärmebilds (immer dunkel, damit Schrift darauf lesbar bleibt) */
export const heatBg = (v: View): string => mixColor(v.th.series[0]!, v.th.dark ? '#000000' : '#0b1a3a', 0.55);

/** Wärmebild-Andeutung: Farbverlauf von kalt (blau) über warm (orange) bis heiß (rot/weiß) um eine Lampe */
export function drawHeatImage(v: View, r: Rect, level: number, id: LampId): void {
  const g = v.g;
  const lv = Math.max(0, Math.min(1, level));
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.clip();
  g.fillStyle = heatBg(v);
  g.fillRect(r.x, r.y, r.w, r.h);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h * 0.42;
  const rad = Math.min(r.w * 0.5, r.h * 0.95) * (0.55 + 0.6 * lv);
  const grad = g.createRadialGradient(cx, cy, 2, cx, cy, rad);
  const hot = lv > 0.6 ? mixColor(v.th.series[3]!, '#fff3c0', 0.5) : v.th.series[3]!;
  grad.addColorStop(0, hot);
  grad.addColorStop(0.35, lv > 0.3 ? v.th.series[1]! : v.th.series[3]!);
  grad.addColorStop(0.7, withAlpha(v.th.series[4]!, 0.7));
  grad.addColorStop(1, withAlpha(v.th.series[0]!, 0));
  g.fillStyle = grad;
  g.fillRect(r.x, r.y, r.w, r.h);
  g.restore();
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  void id;
}

/* ------------------------------------------------------------------ */
/* Spektren: Symbole und Spektroskop                                   */
/* ------------------------------------------------------------------ */

/** Höchstwert eines Spektrums im Sichtbaren (für Normierung der Anzeige) */
function visMax(id: SpectrumId, kelvin?: number): number {
  let m = 0;
  for (let nm = 380; nm <= 780; nm += 4) m = Math.max(m, spectrum(id, nm, kelvin));
  return m || 1;
}

/** Spektroskop-Fenster: Helligkeit je Wellenlänge im Sichtbaren (dunkler Hintergrund) */
export function drawSpectroscope(v: View, r: Rect, id: SpectrumId, kelvin?: number): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 6);
  g.clip();
  g.fillStyle = mixColor(v.th.bg, '#000000', 0.94);
  g.fillRect(r.x, r.y, r.w, r.h);
  const m = visMax(id, kelvin);
  // Bei Temperaturstrahlern ist die Kurve im Sichtbaren schwach geneigt; Helligkeit bleibt so vergleichbar
  const steps = Math.max(40, Math.floor(r.w / 2));
  for (let i = 0; i < steps; i++) {
    const nm = 380 + (400 * (i + 0.5)) / steps;
    const c = wavelengthColor(nm);
    if (!c) continue;
    const b = Math.pow(Math.min(1, spectrum(id, nm, kelvin) / m), 0.6);
    if (b < 0.02) continue;
    g.globalAlpha = b;
    g.fillStyle = c;
    g.fillRect(r.x + (r.w * i) / steps, r.y, r.w / steps + 0.6, r.h);
  }
  g.restore();
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 6);
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
}

/** Mini-Spektrum als Kachelsymbol (Kurve im Bereich 250–2500 nm, im Sichtbaren eingefärbt) */
export function drawSpecIcon(v: View, b: Rect, id: SpectrumId): void {
  const g = v.g;
  const x0 = b.x + 2;
  const x1 = b.x + b.w - 2;
  const y0 = b.y + b.h - 3;
  const y1 = b.y + 3;
  const lo = 300;
  const hi = id === 'sonne' ? 1800 : 2200;
  let max = 0;
  const N = 60;
  for (let i = 0; i <= N; i++) max = Math.max(max, spectrum(id, lo + ((hi - lo) * i) / N));
  g.save();
  g.beginPath();
  for (let i = 0; i <= N; i++) {
    const nm = lo + ((hi - lo) * i) / N;
    const x = x0 + ((x1 - x0) * i) / N;
    const y = y0 - (y0 - y1) * (spectrum(id, nm) / max);
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 1.8;
  g.stroke();
  // sichtbarer Bereich als Regenbogenband unten
  const vx0 = x0 + ((x1 - x0) * (380 - lo)) / (hi - lo);
  const vx1 = x0 + ((x1 - x0) * (780 - lo)) / (hi - lo);
  const cols = 10;
  for (let i = 0; i < cols; i++) {
    const c = wavelengthColor(380 + (400 * (i + 0.5)) / cols);
    if (!c) continue;
    g.fillStyle = c;
    g.fillRect(vx0 + ((vx1 - vx0) * i) / cols, y0 - 3, (vx1 - vx0) / cols + 0.5, 4);
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Wellen, Teilchen, Hinweise, Balken                                  */
/* ------------------------------------------------------------------ */

/** Wellenlinie eines Photons von (x1,y1) nach (x2,y2) mit Pfeilspitze; `wave` ist die Wellenlänge der Zeichnung in px */
export function drawPhoton(v: View, x1: number, y1: number, x2: number, y2: number, color: string, o: { amp?: number; wave?: number; phase?: number; dashed?: boolean; head?: boolean } = {}): void {
  const g = v.g;
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 4) return;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const nx = -uy;
  const ny = ux;
  const amp = o.amp ?? 5;
  const wave = o.wave ?? 18;
  const ph = o.phase ?? 0;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  if (o.dashed) g.setLineDash([5, 4]);
  g.beginPath();
  const n = Math.max(8, Math.round(len / 3));
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * len;
    const e = Math.min(1, Math.min(t, len - t) / 10);
    const w = Math.sin((t / wave) * Math.PI * 2 - ph) * amp * e;
    const x = x1 + ux * t + nx * w;
    const y = y1 + uy * t + ny * w;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  g.setLineDash([]);
  if (o.head !== false) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(x2 - ux * 9 + nx * 5, y2 - uy * 9 + ny * 5);
    g.lineTo(x2 - ux * 9 - nx * 5, y2 - uy * 9 - ny * 5);
    g.closePath();
    g.fill();
  }
  g.restore();
}

/** Elektron: kleiner Kreis mit Minus */
export function drawElectron(v: View, x: number, y: number, r = 6.5): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = v.th.series[0]!;
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1;
  g.stroke();
  g.strokeStyle = textOn(v.th.series[0]!, v.th);
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(x - r * 0.45, y);
  g.lineTo(x + r * 0.45, y);
  g.stroke();
  g.restore();
}

/** Atom als Kugel mit Beschriftung */
export function drawAtom(v: View, x: number, y: number, r: number, color: string, text?: string, glow = 0): void {
  const g = v.g;
  g.save();
  if (glow > 0) {
    const grad = g.createRadialGradient(x, y, r * 0.5, x, y, r * 2.4);
    grad.addColorStop(0, withAlpha(v.th.series[4]!, 0.55 * glow));
    grad.addColorStop(1, withAlpha(v.th.series[4]!, 0));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r * 2.4, 0, Math.PI * 2);
    g.fill();
  }
  const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  grad.addColorStop(0, mixColor(color, '#ffffff', 0.55));
  grad.addColorStop(1, mixColor(color, '#000000', 0.25));
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  if (text) label(v, text, x, y + 0.5, { size: Math.max(11, Math.min(13, r * 0.9)), align: 'center', weight: 700, color: textOn(color, v.th) });
}

/** Warnhinweis mit Dreieck; gibt die Höhe zurück */
export function safetyNote(v: View, x: number, y: number, w: number, text: string): number {
  const g = v.g;
  const h = 24;
  g.save();
  roundRect(g, x, y, w, h, 6);
  g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.2 : 0.12);
  g.fill();
  g.strokeStyle = withAlpha(v.th.series[3]!, 0.6);
  g.lineWidth = 1;
  g.stroke();
  const cx = x + 14;
  const cy = y + h / 2;
  g.beginPath();
  g.moveTo(cx, cy - 9);
  g.lineTo(cx + 9, cy + 7);
  g.lineTo(cx - 9, cy + 7);
  g.closePath();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
  label(v, '!', cx, cy + 2, { size: 11, align: 'center', weight: 800, color: v.th.series[3] });
  let s = 12;
  while (s > 11 && measure(v, text, s, 600) > w - 34) s -= 0.5;
  label(v, text, x + 28, cy, { size: s, weight: 600 });
  return h;
}

/** waagrechter Balken mit Beschriftung; frac 0…1 */
export function bar(v: View, r: Rect, frac: number, color: string, text?: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 4);
  g.fillStyle = withAlpha(v.th.text, 0.06);
  g.fill();
  const w = Math.max(0, Math.min(1, frac)) * r.w;
  if (w > 1) {
    roundRect(g, r.x, r.y, w, r.h, 4);
    g.fillStyle = withAlpha(color, 0.65);
    g.fill();
  }
  g.restore();
  if (text) label(v, text, r.x + 6, r.y + r.h / 2, { size: 12, weight: 650, halo: true });
}
