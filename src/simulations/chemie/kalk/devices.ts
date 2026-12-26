/**
 * Gezeichnete Geräte und Stoffe der Simulation „Kalk und Carbonate“:
 * Auswahlkacheln (mit Foto, wenn vorhanden), Kalkofen, Steine und Pulver,
 * Schale, Mauer mit Mörtel, Reagenzglas mit Kalkwasser und Gasrohr,
 * Bläschen, Dampf, Wasserkocher mit Kesselstein, Uhrglas mit Kalkrand,
 * Teilchen im Zoom, Warnhinweis.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawSphere, drawTestTube, drawVessel, mixColor, roundProfile, type TestTubeGeometry, drawLabBench } from '../../../sim-core/chem';
import { label, measure, wrap, type View } from './common';
import { hash } from './model';

/* ------------------------------------------------------------------ */
/* Farben der Stoffe (aus dem Thema gemischt)                          */
/* ------------------------------------------------------------------ */

/** Kalkstein, Marmor: hellgrau-beige */
export const stoneColor = (v: View): string => mixColor(mixColor(v.th.muted, v.th.series[3]!, 0.18), '#ffffff', v.th.dark ? 0.25 : 0.45);
/** Branntkalk, Löschkalk, Natron, Soda, Kalk-Niederschlag: weiß */
export const whiteColor = (v: View): string => mixColor('#ffffff', v.th.muted, v.th.dark ? 0.12 : 0.06);
/** Sand */
export const sandColor = (v: View): string => mixColor(v.th.series[3]!, '#ffffff', 0.45);
/** Wasser */
export const waterColor = (v: View): string => mixColor(v.th.series[0]!, v.th.bg, v.th.dark ? 0.72 : 0.82);
/** Mörtel */
export const mortarColor = (v: View): string => mixColor(v.th.muted, '#ffffff', v.th.dark ? 0.15 : 0.35);
/** Ziegel */
export const brickColor = (v: View): string => mixColor(v.th.series[1]!, v.th.series[3]!, 0.55);
/** Kalkwasser mit Trübung 0…1 */
export const limeWaterColor = (v: View, turbid: number): string => mixColor(waterColor(v), milkColor(v), Math.max(0, Math.min(1, turbid)));
/** milchig-trübes Kalkwasser: deckendes Grauweiß */
export const milkColor = (v: View): string => mixColor('#ffffff', v.th.muted, v.th.dark ? 0.2 : 0.32);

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
  /** gesperrt (blass) */
  dim?: boolean;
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
    if (it.dim) g.globalAlpha = 0.5;
    roundRect(g, t.x, t.y, t.w, t.h, 10);
    g.fillStyle = it.sel ? withAlpha(acc, v.th.dark ? 0.26 : 0.12) : v.th.dark ? '#141b26' : '#ffffff';
    g.fill();
    g.strokeStyle = it.sel ? acc : withAlpha(v.th.text, 0.16);
    g.lineWidth = it.sel ? 2.4 : 1;
    g.stroke();
    g.restore();
    // weiches Trennzeichen (\u00AD) erlaubt bei langen Einzelwörtern eine Trennung
    const plain = it.text.replace(/\u00AD/g, '');
    let size = 13;
    while (size > 10 && measure(v, plain, size, 700) > t.w - 8) size -= 0.5;
    const twoLines = measure(v, plain, size, 700) > t.w - 8 && (plain.includes(' ') || it.text.includes('\u00AD'));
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
        const k = it.text.indexOf('\u00AD');
        a = it.text.slice(0, k) + '-';
        b = it.text.slice(k + 1).replace(/\u00AD/g, '');
      }
      let s2 = size;
      while (s2 > 9.5 && Math.max(measure(v, a, s2, 700), measure(v, b, s2, 700)) > t.w - 8) s2 -= 0.5;
      const y0 = drawn ? t.y + t.h - 23 : t.y + t.h / 2 - 7;
      label(v, a, t.x + t.w / 2, y0, { size: s2, align: 'center', weight });
      label(v, b, t.x + t.w / 2, y0 + 14, { size: s2, align: 'center', weight });
    } else label(v, plain, t.x + t.w / 2, drawn ? t.y + t.h - 11 : t.y + t.h / 2, { size, align: 'center', weight });
    v.hit(it.id, t, plain);
  });
}

/* ------------------------------------------------------------------ */
/* Steine, Pulver, Schalen                                             */
/* ------------------------------------------------------------------ */

/** unregelmäßiger Stein (Kalkstein, Marmor, Branntkalk) */
export function drawStone(v: View, cx: number, cy: number, r: number, color: string, seed: number): void {
  const g = v.g;
  const n = 9;
  g.save();
  g.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (0.78 + 0.3 * hash(seed * 13 + (i % n)));
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr * 0.78;
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.closePath();
  const grad = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  grad.addColorStop(0, mixColor(color, '#ffffff', 0.35));
  grad.addColorStop(1, mixColor(color, '#000000', 0.18));
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  g.stroke();
  // Maserung
  g.strokeStyle = withAlpha(v.th.text, 0.12);
  g.beginPath();
  g.moveTo(cx - r * 0.5, cy - r * 0.1 + hash(seed) * 4);
  g.quadraticCurveTo(cx, cy + r * 0.2, cx + r * 0.45, cy - r * 0.05);
  g.stroke();
  g.restore();
}

/** Häufchen Pulver */
export function drawPowder(v: View, cx: number, base: number, w: number, h: number, color: string, grains = true): void {
  if (w < 2 || h < 1) return;
  const g = v.g;
  g.save();
  g.beginPath();
  g.moveTo(cx - w / 2, base);
  g.quadraticCurveTo(cx - w * 0.2, base - h * 1.05, cx, base - h);
  g.quadraticCurveTo(cx + w * 0.2, base - h * 1.05, cx + w / 2, base);
  g.closePath();
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 1;
  g.stroke();
  if (grains) {
    g.fillStyle = withAlpha(v.th.text, 0.18);
    for (let i = 0; i < 14; i++) {
      const x = cx + (hash(i * 7.1) - 0.5) * w * 0.7;
      const y = base - hash(i * 3.3) * h * 0.7;
      g.fillRect(x, y, 1.5, 1.5);
    }
  }
  g.restore();
}

/** Stück Eierschale (gewölbt) */
export function drawShell(v: View, cx: number, cy: number, r: number): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.moveTo(cx - r, cy + r * 0.2);
  g.quadraticCurveTo(cx - r * 0.6, cy - r * 0.9, cx + r * 0.2, cy - r * 0.7);
  g.lineTo(cx + r * 0.5, cy - r * 0.4);
  g.lineTo(cx + r * 0.35, cy - r * 0.1);
  g.lineTo(cx + r, cy + r * 0.05);
  g.quadraticCurveTo(cx + r * 0.4, cy + r * 0.55, cx - r, cy + r * 0.2);
  g.closePath();
  g.fillStyle = mixColor(v.th.series[3]!, '#ffffff', 0.72);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}

/** flache Abdampfschale; fill 0…1 */
export function drawDish(v: View, cx: number, base: number, w: number, color: string, fill: number): { surface: number; inner: number } {
  const h = w * 0.24;
  const profile = roundProfile(
    [
      [0, 0],
      [w * 0.3, 0],
      [w * 0.46, h * 0.55],
      [w * 0.5, h],
    ],
    Math.min(10, h * 0.4),
  );
  const fh = Math.max(0, Math.min(1, fill)) * h * 0.8;
  drawVessel(v.g, profile, { x: cx, y: base, theme: v.th, fillHeight: fh, liquid: color });
  return { surface: base - fh, inner: w * 0.3 + (w * 0.16 * Math.min(fh, h * 0.55)) / (h * 0.55) };
}

/** Uhrglas mit Kalkrand (residue 0…1) */
export function drawWatchGlass(v: View, cx: number, base: number, w: number, water: number, residue: number): void {
  const g = v.g;
  const h = w * 0.13;
  g.save();
  g.beginPath();
  g.moveTo(cx - w / 2, base - h);
  g.quadraticCurveTo(cx, base + h * 0.9, cx + w / 2, base - h);
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 2;
  g.stroke();
  // Wasser
  if (water > 0.02) {
    const ww = w * (0.35 + 0.55 * water);
    g.beginPath();
    g.ellipse(cx, base - h * 0.15, ww / 2, Math.max(2, h * 0.45 * water), 0, 0, Math.PI * 2);
    g.fillStyle = withAlpha(waterColor(v), 0.9);
    g.fill();
  }
  // Kalkrand: grauweißer Belag entlang der Glaswölbung
  if (residue > 0.01) {
    const k = Math.min(1, residue);
    const col = mixColor(milkColor(v), v.th.text, 0.15);
    const P = (t: number) => {
      // Punkt auf der Wölbung (quadratische Kurve wie oben), etwas über dem Glas
      const x0 = cx - w / 2;
      const x2 = cx + w / 2;
      const y0 = base - h;
      const y1 = base + h * 0.9;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x2;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y0;
      return { x, y: y - 2 - 2.5 * k };
    };
    g.strokeStyle = withAlpha(col, 0.55 + 0.45 * k);
    g.lineWidth = 2 + 5 * k;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i <= 20; i++) {
      const q = P(0.15 + (0.7 * i) / 20);
      if (i === 0) g.moveTo(q.x, q.y);
      else g.lineTo(q.x, q.y);
    }
    g.stroke();
    g.fillStyle = withAlpha(mixColor(col, v.th.text, 0.25), 0.85);
    const n = Math.round(8 + 40 * k);
    for (let i = 0; i < n; i++) {
      const q = P(0.15 + 0.7 * hash(i * 5.7));
      g.fillRect(q.x, q.y - 3 * k * hash(i * 1.3) - 1, 2, 2);
    }
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Kalkofen, Mauer                                                     */
/* ------------------------------------------------------------------ */

/** Schachtofen mit Feuer; gibt die Innenfläche zurück */
export function drawKiln(v: View, cx: number, base: number, w: number, h: number, heat: number, time: number): Rect {
  const g = v.g;
  const th = v.th;
  const wall = Math.max(6, w * 0.12);
  g.save();
  g.fillStyle = brickColor(v);
  g.beginPath();
  g.moveTo(cx - w / 2, base);
  g.lineTo(cx - w * 0.36, base - h);
  g.lineTo(cx + w * 0.36, base - h);
  g.lineTo(cx + w / 2, base);
  g.closePath();
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.45);
  g.lineWidth = 1.4;
  g.stroke();
  // Ziegelfugen
  g.strokeStyle = withAlpha(mortarColor(v), 0.8);
  g.lineWidth = 1;
  for (let y = base - 10; y > base - h + 4; y -= 10) {
    const f = (base - y) / h;
    const hw = w / 2 - f * w * 0.14;
    g.beginPath();
    g.moveTo(cx - hw, y);
    g.lineTo(cx + hw, y);
    g.stroke();
  }
  // Innenraum
  const inner: Rect = { x: cx - w * 0.36 + wall, y: base - h + wall * 0.6, w: w * 0.72 - 2 * wall, h: h - wall * 2.2 };
  const glow = Math.max(0, Math.min(1, heat));
  const grad = g.createLinearGradient(0, inner.y + inner.h, 0, inner.y);
  grad.addColorStop(0, mixColor(th.dark ? '#1a1410' : '#3a2a20', th.series[3]!, glow * 0.85));
  grad.addColorStop(1, mixColor(th.dark ? '#1a1410' : '#3a2a20', th.series[1]!, glow * 0.4));
  g.fillStyle = grad;
  g.fillRect(inner.x, inner.y, inner.w, inner.h);
  // Feuer unten
  if (glow > 0.02) {
    const fy = base - wall * 0.9;
    for (let i = 0; i < 5; i++) {
      const x = inner.x + ((i + 0.5) / 5) * inner.w;
      const fh = (10 + 10 * Math.sin(time * 7 + i * 1.7)) * glow;
      g.fillStyle = withAlpha(mixColor(th.series[3]!, '#ffd060', 0.4), 0.85);
      g.beginPath();
      g.moveTo(x - 6, fy);
      g.quadraticCurveTo(x - 3, fy - fh * 0.6, x, fy - fh - 6);
      g.quadraticCurveTo(x + 3, fy - fh * 0.6, x + 6, fy);
      g.closePath();
      g.fill();
    }
  }
  // Öffnung unten (Feuerloch)
  g.fillStyle = withAlpha(th.text, 0.55);
  roundRect(g, cx - w * 0.1, base - wall * 0.9, w * 0.2, wall * 0.9, 3);
  g.fill();
  g.restore();
  return inner;
}

/** Mauerstück mit Mörtelfugen; set 0…1 färbt den Mörtel von feucht-grau nach hell */
export function drawWall(v: View, r: Rect, set: number): void {
  const g = v.g;
  // Foto einer Ziegelwand (Runde 20): „cover“ beschnitten; der Fortschritt zeigt sich als dunkle, halbtransparente Überlagerung „feucht“
  const photo = v.image('ziegelwand');
  if (photo && photo.width > 0) {
    const k = Math.max(r.w / photo.width, r.h / photo.height);
    const pw = photo.width * k;
    const ph = photo.height * k;
    g.save();
    g.beginPath();
    g.rect(r.x, r.y, r.w, r.h);
    g.clip();
    g.drawImage(photo, r.x + (r.w - pw) / 2, r.y + (r.h - ph) / 2, pw, ph);
    g.fillStyle = withAlpha(v.th.dark ? v.th.bg : v.th.text, 0.35 * (1 - Math.max(0, Math.min(1, set))));
    g.fillRect(r.x, r.y, r.w, r.h);
    if (v.th.dark) {
      g.fillStyle = withAlpha(v.th.bg, 0.3);
      g.fillRect(r.x, r.y, r.w, r.h);
    }
    g.restore();
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.3);
    g.lineWidth = 1;
    g.strokeRect(r.x, r.y, r.w, r.h);
    g.restore();
    return;
  }
  const rows = Math.max(3, Math.round(r.h / 26));
  const bh = r.h / rows;
  const joint = Math.max(4, bh * 0.22);
  const wet = mixColor(mortarColor(v), v.th.text, 0.25);
  const dry = mixColor(stoneColor(v), '#ffffff', 0.3);
  g.save();
  g.fillStyle = mixColor(wet, dry, Math.max(0, Math.min(1, set)));
  g.fillRect(r.x, r.y, r.w, r.h);
  const bw = Math.max(30, r.w / 3.2);
  for (let i = 0; i < rows; i++) {
    const y = r.y + i * bh + joint / 2;
    const off = i % 2 ? bw / 2 : 0;
    for (let x = r.x - off; x < r.x + r.w; x += bw) {
      const x0 = Math.max(r.x, x + joint / 2);
      const x1 = Math.min(r.x + r.w, x + bw - joint / 2);
      if (x1 - x0 < 3) continue;
      g.fillStyle = mixColor(brickColor(v), '#000000', 0.08 * hash(i * 9 + x));
      g.fillRect(x0, y, x1 - x0, bh - joint);
    }
  }
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 1;
  g.strokeRect(r.x, r.y, r.w, r.h);
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Gas, Bläschen, Dampf                                                */
/* ------------------------------------------------------------------ */

/** aufsteigende Bläschen in einem Rechteck; rate 0…1 */
export function drawBubbles(v: View, r: Rect, rate: number, time: number, seed = 0, still = false): void {
  if (rate <= 0.01) return;
  const g = v.g;
  const n = Math.round(4 + 22 * Math.min(1, rate));
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.25 : 0.55);
  g.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    const sp = 0.4 + hash(seed + i * 3.1) * 0.6;
    const ph = still ? hash(seed + i * 1.7) : (time * sp * (0.5 + rate) + hash(seed + i * 1.7)) % 1;
    const x = r.x + hash(seed + i * 5.3) * r.w + Math.sin(time * 4 + i) * 1.5;
    const y = r.y + r.h - ph * r.h;
    const rad = 1.4 + hash(seed + i * 2.9) * 2.4;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/** Dampfschwaden über einer Stelle; strength 0…1 */
export function drawSteam(v: View, cx: number, y: number, w: number, strength: number, time: number): void {
  if (strength <= 0.02) return;
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.muted, 0.25 + 0.45 * strength);
  g.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const x = cx - w * 0.3 + (i * w * 0.6) / 3;
    const ph = (time * 0.6 + i * 0.27) % 1;
    const y0 = y - 6 - ph * 30;
    g.globalAlpha = (1 - ph) * Math.min(1, strength + 0.2);
    g.beginPath();
    for (let k = 0; k <= 12; k++) {
      const yy = y0 - k * 2.2;
      const xx = x + Math.sin(k * 0.8 + time * 3 + i) * 3.5;
      if (k === 0) g.moveTo(xx, yy);
      else g.lineTo(xx, yy);
    }
    g.stroke();
  }
  g.restore();
}

/** Pfeil mit Text für Gase, die entweichen oder aufgenommen werden */
export function gasArrow(v: View, x: number, y: number, len: number, up: boolean, text: string, color: string): void {
  const g = v.g;
  const y1 = up ? y - len : y + len;
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = 2.2;
  g.setLineDash([5, 4]);
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y1);
  g.stroke();
  g.setLineDash([]);
  const d = up ? -1 : 1;
  g.beginPath();
  g.moveTo(x, y1 + d * 2);
  g.lineTo(x - 6, y1 - d * 8);
  g.lineTo(x + 6, y1 - d * 8);
  g.closePath();
  g.fill();
  g.restore();
  label(v, text, x + 10, up ? y1 + 8 : y1 - 8, { size: 12.5, weight: 650, color, halo: true });
}

/* ------------------------------------------------------------------ */
/* Reagenzglas mit Kalkwasser und Einleitungsrohr                      */
/* ------------------------------------------------------------------ */

export interface LimeTubeGeo extends TestTubeGeometry {
  x: number;
  bottom: number;
}

/** Reagenzglas mit Kalkwasser; Trübung 0…1, Bläschen am Rohrende, Niederschlag am Boden */
export function drawLimeTube(v: View, cx: number, base: number, h: number, turbid: number, bubbling: number, time: number, solid = turbid): LimeTubeGeo {
  const geo = drawTestTube(v.g, { x: cx, y: base, h, theme: v.th, level: 0.55, liquid: limeWaterColor(v, turbid) });
  const g = v.g;
  // Einleitungsrohr von oben bis fast zum Boden
  const tx = cx + geo.halfWidth * 0.35;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(tx, geo.top - 22);
  g.lineTo(tx, base - h * 0.08);
  g.stroke();
  g.strokeStyle = withAlpha(v.th.bg, 0.6);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  // Trübung als Schleier aus feinen Körnchen
  if (turbid > 0.03 && geo.halfWidth > 2) {
    const hw = geo.halfWidth;
    g.save();
    g.beginPath();
    g.moveTo(cx - hw, geo.surface);
    g.lineTo(cx + hw, geo.surface);
    g.lineTo(cx + hw, base - hw);
    g.arc(cx, base - hw - 1.5, hw, 0, Math.PI);
    g.closePath();
    g.clip();
    g.fillStyle = withAlpha(milkColor(v), 0.55 * turbid);
    g.fillRect(cx - hw, geo.surface, 2 * hw, base - geo.surface);
    g.fillStyle = withAlpha(mixColor(milkColor(v), v.th.text, 0.25), 0.7);
    const n = Math.round(60 * turbid);
    for (let i = 0; i < n; i++) g.fillRect(cx - hw + hash(i * 3.1) * 2 * hw, geo.surface + hash(i * 7.3) * (base - geo.surface), 1.3, 1.3);
    g.restore();
  }
  // Niederschlag setzt sich ab (nur angedeutet)
  if (solid > 0.05) {
    g.save();
    g.fillStyle = withAlpha(whiteColor(v), 0.9);
    g.beginPath();
    g.ellipse(cx, base - h * 0.04, Math.max(0.5, geo.halfWidth * 0.8), Math.max(1.5, h * 0.03 * solid), 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  drawBubbles(v, { x: tx - 5, y: geo.surface + 4, w: 10, h: base - h * 0.08 - geo.surface - 4 }, bubbling, time, 11, v.still);
  return { ...geo, x: tx, bottom: base };
}

/* ------------------------------------------------------------------ */
/* Wasserkocher                                                        */
/* ------------------------------------------------------------------ */

/** Wasserkocher von vorn mit Fenster; scale 0…1 Kesselstein am Boden und an der Heizplatte */
export function drawKettle(v: View, cx: number, base: number, h: number, scale: number, water: number, boiling: number, time: number): Rect {
  const g = v.g;
  const th = v.th;
  const w = h * 0.72;
  const body = mixColor(th.bg, th.muted, th.dark ? 0.35 : 0.18);
  g.save();
  // Sockel
  g.fillStyle = mixColor(th.text, th.bg, 0.35);
  roundRect(g, cx - w * 0.55, base - h * 0.08, w * 1.1, h * 0.08, 5);
  g.fill();
  // Körper
  g.beginPath();
  g.moveTo(cx - w * 0.42, base - h * 0.09);
  g.lineTo(cx - w * 0.36, base - h * 0.92);
  g.quadraticCurveTo(cx, base - h * 1.0, cx + w * 0.36, base - h * 0.92);
  g.lineTo(cx + w * 0.42, base - h * 0.09);
  g.closePath();
  g.fillStyle = body;
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.45);
  g.lineWidth = 1.4;
  g.stroke();
  // Griff
  g.strokeStyle = mixColor(th.text, th.bg, 0.3);
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(cx + w * 0.38, base - h * 0.8);
  g.quadraticCurveTo(cx + w * 0.72, base - h * 0.62, cx + w * 0.4, base - h * 0.28);
  g.stroke();
  // Ausguss
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(cx - w * 0.36, base - h * 0.88);
  g.lineTo(cx - w * 0.52, base - h * 0.95);
  g.lineTo(cx - w * 0.36, base - h * 0.78);
  g.closePath();
  g.fill();
  g.stroke();
  // Sichtfenster mit Wasser und Kesselstein
  const win: Rect = { x: cx - w * 0.28, y: base - h * 0.82, w: w * 0.56, h: h * 0.66 };
  g.fillStyle = th.dark ? '#0f151e' : '#f4f8fc';
  roundRect(g, win.x, win.y, win.w, win.h, 8);
  g.fill();
  g.save();
  roundRect(g, win.x, win.y, win.w, win.h, 8);
  g.clip();
  const wl = win.y + win.h * (1 - 0.85 * Math.max(0, Math.min(1, water)));
  g.fillStyle = waterColor(v);
  g.fillRect(win.x, wl, win.w, win.y + win.h - wl);
  const s = Math.max(0, Math.min(1, scale));
  if (s > 0.005) {
    // Kesselstein: Belag unten und Flecken an der Wand
    const sh = 3 + 12 * s;
    g.fillStyle = mixColor(stoneColor(v), th.series[3]!, 0.12);
    g.beginPath();
    g.moveTo(win.x, win.y + win.h);
    for (let i = 0; i <= 12; i++) {
      const x = win.x + (i / 12) * win.w;
      g.lineTo(x, win.y + win.h - sh * (0.7 + 0.5 * hash(i * 3.7)));
    }
    g.lineTo(win.x + win.w, win.y + win.h);
    g.closePath();
    g.fill();
    g.fillStyle = withAlpha(stoneColor(v), 0.4 + 0.5 * s);
    for (let i = 0; i < Math.round(30 * s); i++) {
      const x = win.x + hash(i * 1.9) * win.w;
      const y = win.y + win.h - sh - hash(i * 4.1) * win.h * 0.5 * s;
      g.beginPath();
      g.arc(x, y, 1 + 2 * hash(i * 2.3), 0, Math.PI * 2);
      g.fill();
    }
  }
  if (boiling > 0.02) drawBubbles(v, { x: win.x + 6, y: wl + 3, w: win.w - 12, h: win.y + win.h - wl - 8 }, boiling, time, 23, v.still);
  g.restore();
  g.strokeStyle = withAlpha(th.text, 0.4);
  g.lineWidth = 1.2;
  roundRect(g, win.x, win.y, win.w, win.h, 8);
  g.stroke();
  g.restore();
  return win;
}

/* ------------------------------------------------------------------ */
/* Kleine Symbole für Kacheln                                          */
/* ------------------------------------------------------------------ */

/** Flasche mit Etikett (Säure, Essig, Seifenlösung) */
export function drawBottle(v: View, b: Rect, color: string, tag?: string): void {
  const g = v.g;
  const h = Math.min(b.h, b.w * 1.6);
  const w = h * 0.5;
  const cx = b.x + b.w / 2;
  const base = b.y + (b.h + h) / 2;
  g.save();
  g.fillStyle = withAlpha(color, 0.75);
  roundRect(g, cx - w / 2, base - h * 0.72, w, h * 0.72, w * 0.18);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1;
  g.stroke();
  g.fillStyle = mixColor(v.th.text, v.th.bg, 0.3);
  g.fillRect(cx - w * 0.18, base - h, w * 0.36, h * 0.3);
  g.fillStyle = v.th.dark ? '#e8eef6' : '#ffffff';
  g.fillRect(cx - w * 0.38, base - h * 0.5, w * 0.76, h * 0.24);
  g.restore();
  if (tag) label(v, tag, cx, base - h * 0.38, { size: Math.max(8, Math.min(11, w * 0.32)), align: 'center', weight: 700, color: '#1a2230' });
}

/** Gasquelle als Symbol: Luftpumpe, Strohhalm, Gasentwickler, Gasflasche */
export function drawGasIcon(v: View, b: Rect, kind: 'luft' | 'atem' | 'co2' | 'o2'): void {
  const g = v.g;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const s = Math.min(b.w, b.h) / 2;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 1.6;
  if (kind === 'luft') {
    // Pumpe
    g.fillStyle = mixColor(v.th.series[0]!, v.th.bg, 0.4);
    roundRect(g, cx - s * 0.25, cy - s * 0.4, s * 0.5, s * 1.2, 4);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(cx, cy - s * 0.4);
    g.lineTo(cx, cy - s * 0.85);
    g.moveTo(cx - s * 0.35, cy - s * 0.85);
    g.lineTo(cx + s * 0.35, cy - s * 0.85);
    g.stroke();
  } else if (kind === 'atem') {
    // Strohhalm mit Atemwölkchen
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(cx - s * 0.6, cy - s * 0.5);
    g.lineTo(cx + s * 0.3, cy + s * 0.8);
    g.stroke();
    g.strokeStyle = withAlpha(v.th.muted, 0.7);
    g.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.arc(cx - s * 0.75 - i * 6, cy - s * 0.7 - i * 5, 3 + i, 0, Math.PI * 2);
      g.stroke();
    }
  } else {
    // Flasche bzw. Gasentwickler-Kolben
    const col = kind === 'co2' ? v.th.muted : v.th.series[0]!;
    g.fillStyle = mixColor(col, v.th.bg, 0.35);
    roundRect(g, cx - s * 0.3, cy - s * 0.6, s * 0.6, s * 1.5, s * 0.25);
    g.fill();
    g.stroke();
    g.fillStyle = mixColor(v.th.text, v.th.bg, 0.3);
    g.fillRect(cx - s * 0.12, cy - s * 0.9, s * 0.24, s * 0.3);
  }
  g.restore();
}

/** Wassertropfen; c 0…1 als Kalkpunkte */
export function drawDrop(v: View, b: Rect, lime: number): void {
  const g = v.g;
  const cx = b.x + b.w / 2;
  const s = Math.min(b.w * 0.36, b.h * 0.42);
  const cy = b.y + b.h / 2 + s * 0.2;
  g.save();
  g.beginPath();
  g.moveTo(cx, cy - s * 1.25);
  g.bezierCurveTo(cx + s * 0.2, cy - s * 0.8, cx + s, cy - s * 0.1, cx + s * 0.8, cy + s * 0.35);
  g.arc(cx, cy + s * 0.15, s * 0.82, 0.25, Math.PI - 0.25);
  g.bezierCurveTo(cx - s, cy - s * 0.1, cx - s * 0.2, cy - s * 0.8, cx, cy - s * 1.25);
  g.closePath();
  g.fillStyle = mixColor(v.th.series[0]!, v.th.bg, 0.45);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  g.stroke();
  const n = Math.round(Math.max(0, Math.min(1, lime)) * 12);
  g.fillStyle = whiteColor(v);
  for (let i = 0; i < n; i++) {
    g.beginPath();
    g.arc(cx + (hash(i * 4.4) - 0.5) * s * 1.1, cy + (hash(i * 2.2) - 0.3) * s * 0.9, 1.8, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** kleine Flamme (Erhitzen) */
export function drawFlameIcon(v: View, b: Rect, time: number): void {
  const g = v.g;
  const cx = b.x + b.w / 2;
  const base = b.y + b.h * 0.92;
  const h = b.h * 0.8 * (1 + 0.05 * Math.sin(time * 9));
  g.save();
  g.fillStyle = mixColor(v.th.series[3]!, '#ffd060', 0.3);
  g.beginPath();
  g.moveTo(cx - h * 0.25, base);
  g.quadraticCurveTo(cx - h * 0.3, base - h * 0.55, cx, base - h);
  g.quadraticCurveTo(cx + h * 0.3, base - h * 0.55, cx + h * 0.25, base);
  g.closePath();
  g.fill();
  g.fillStyle = mixColor(v.th.series[0]!, '#ffffff', 0.3);
  g.beginPath();
  g.moveTo(cx - h * 0.1, base);
  g.quadraticCurveTo(cx, base - h * 0.45, cx + h * 0.1, base);
  g.closePath();
  g.fill();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Teilchen                                                            */
/* ------------------------------------------------------------------ */

/** Teilchenarten im Zoom */
export type PartKind = 'ca' | 'oh' | 'co2' | 'caco3' | 'hco3' | 'h2o';

/** ein Teilchen zeichnen; Größe r */
export function drawPart(v: View, kind: PartKind, x: number, y: number, r: number, simple: boolean): void {
  const g = v.g;
  const c = v.colors;
  const dark = v.th.dark;
  if (kind === 'ca') {
    drawSphere(g, x, y, r, c.alkaline, { dark });
    if (!simple && r >= 6) label(v, '+', x + r * 0.75, y - r * 0.75, { size: 10, weight: 800, align: 'center', halo: true });
  } else if (kind === 'oh') {
    drawSphere(g, x - r * 0.25, y, r * 0.75, c.o, { dark });
    drawSphere(g, x + r * 0.45, y - r * 0.3, r * 0.42, c.h, { dark });
    if (!simple && r >= 6) label(v, '−', x + r * 0.7, y + r * 0.6, { size: 10, weight: 800, align: 'center', halo: true });
  } else if (kind === 'co2') {
    drawSphere(g, x - r * 0.9, y, r * 0.62, c.o, { dark });
    drawSphere(g, x + r * 0.9, y, r * 0.62, c.o, { dark });
    drawSphere(g, x, y, r * 0.6, c.c, { dark });
  } else if (kind === 'h2o') {
    drawSphere(g, x, y, r * 0.65, c.o, { dark });
    drawSphere(g, x - r * 0.55, y + r * 0.4, r * 0.36, c.h, { dark });
    drawSphere(g, x + r * 0.55, y + r * 0.4, r * 0.36, c.h, { dark });
  } else if (kind === 'hco3') {
    drawSphere(g, x, y, r * 0.55, c.c, { dark });
    drawSphere(g, x - r * 0.7, y + r * 0.35, r * 0.48, c.o, { dark });
    drawSphere(g, x + r * 0.7, y + r * 0.35, r * 0.48, c.o, { dark });
    drawSphere(g, x, y - r * 0.75, r * 0.48, c.o, { dark });
    drawSphere(g, x + r * 0.45, y - r * 1.05, r * 0.28, c.h, { dark });
  } else {
    // Calciumcarbonat: weißes Körnchen
    g.save();
    g.fillStyle = whiteColor(v);
    g.strokeStyle = withAlpha(v.th.text, 0.45);
    g.lineWidth = 1;
    g.beginPath();
    g.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
    g.fill();
    g.stroke();
    g.restore();
  }
}

/* ------------------------------------------------------------------ */
/* Hinweise                                                            */
/* ------------------------------------------------------------------ */

/** Zeilen und Höhe eines Warnhinweises: eine Zeile, sonst Schrift bis 11 px, sonst mehrere Zeilen. */
function safetyLayout(v: View, w: number, text: string): { lines: string[]; size: number; h: number } {
  let size = 12;
  while (size > 11 && measure(v, text, size, 600) > w - 30) size -= 0.5;
  if (measure(v, text, size, 600) <= w - 30) return { lines: [text], size, h: 24 };
  const lines = wrap(v, text, w - 30, size, 600);
  return { lines, size, h: lines.length * Math.round(size * 1.25) + 10 };
}

/** Höhe eines Warnhinweises für die Platzplanung der Aufrufer */
export function safetyNoteH(v: View, w: number, text: string): number {
  return safetyLayout(v, w, text).h;
}

/** Warnhinweis mit Dreieck (Text bricht bei Platzmangel um, nichts wird abgeschnitten); gibt die Höhe zurück */
export function safetyNote(v: View, x: number, y: number, w: number, text: string): number {
  const g = v.g;
  const lay = safetyLayout(v, w, text);
  const h = lay.h;
  g.save();
  roundRect(g, x, y, w, h, 6);
  g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.2 : 0.12);
  g.fill();
  g.strokeStyle = withAlpha(v.th.series[3]!, 0.6);
  g.lineWidth = 1;
  g.stroke();
  const cx = x + 13;
  const cy = y + h / 2;
  g.beginPath();
  g.moveTo(cx, cy - 7);
  g.lineTo(cx + 7, cy + 5);
  g.lineTo(cx - 7, cy + 5);
  g.closePath();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
  label(v, '!', cx, cy + 0.5, { size: 9, align: 'center', weight: 800, color: v.th.series[3] });
  const lh = Math.round(lay.size * 1.25);
  lay.lines.forEach((ln, i) => label(v, ln, x + 25, y + h / 2 + (i - (lay.lines.length - 1) / 2) * lh + 0.5, { size: lay.size, weight: 600 }));
  return h;
}

/** waagrechter Balken mit Beschriftung (Masse, Gas, Härte); frac 0…1 */
export function bar(v: View, r: Rect, frac: number, color: string, text: string): void {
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
  // am Handy kleiner, damit der Satz in den Balken passt
  let size = 12;
  while (size > 11 && measure(v, text, size, 650) > r.w - 12) size -= 0.5;
  label(v, text, r.x + 6, r.y + r.h / 2, { size, weight: 650, halo: true });
}

/**
 * Labortisch hinter dem Versuch (Foto `bench`, sonst gezeichnet) im Bereich
 * `area` einer Karte. Gibt die Höhe zurück, auf der Geräte stehen.
 */
export function drawBench(v: View, area: Rect): number {
  const below = Math.max(30, Math.min(80, area.h * 0.2));
  const top = area.y + area.h - below;
  const g = v.g;
  g.save();
  roundRect(g, area.x, area.y, area.w, area.h, 8);
  g.clip();
  drawLabBench(g, { ...area, top, theme: v.th, image: v.image('bench') });
  g.restore();
  return top + below * 0.6;
}

/**
 * Text auf deckender Plakette, damit er nicht auf dem Foto steht; bricht in
 * `w` um. `x` ist je nach `align` linker Rand, Mitte oder rechter Rand, `y`
 * die Oberkante (mit `up` die Unterkante). Gibt die Höhe zurück.
 */
export function plate(
  v: View,
  text: string,
  x: number,
  y: number,
  w: number,
  o: { size?: number; weight?: number; color?: string; align?: 'left' | 'center' | 'right'; up?: boolean } = {},
): number {
  const size = o.size ?? 12.5;
  const weight = o.weight ?? 600;
  const lines = wrap(v, text, w - 14, size, weight);
  const lh = Math.round(size * 1.25);
  const bw = Math.max(...lines.map((l) => measure(v, l, size, weight))) + 14;
  const h = lines.length * lh + 8;
  const left = o.align === 'center' ? x - bw / 2 : o.align === 'right' ? x - bw : x;
  const g = v.g;
  g.save();
  const top = o.up ? y - h : y;
  roundRect(g, left, top, bw, h, 7);
  g.fillStyle = withAlpha(v.th.bg, 0.94);
  g.fill();
  g.restore();
  lines.forEach((l, i) => label(v, l, left + 7, top + 4 + lh * (i + 0.5), { size, weight, color: o.color }));
  return h;
}
