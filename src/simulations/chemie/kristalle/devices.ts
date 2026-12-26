/**
 * Gezeichnete Gegenstände der Simulation „Kristalle“: Kristallformen
 * (Würfel, Achtflächner, Säule, Schneeflocke), Verdunstungsschale,
 * Becherglas mit Faden und Bleistift, Löffel, Thermometer, Lupe,
 * Stoff-Kacheln und ein kleines Balkendiagramm der Löslichkeit.
 * Farben nur aus dem Theme.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { beakerProfile, drawBeaker, drawCrystalSolid, drawLabBench, drawThermometer, mixColor } from '../../../sim-core/chem';
import { label, loc, measure, T, type View } from './common';
import { hash, SHAPE_NAME, solubility, SUBSTANCE, type Shape, type SubstanceId } from './model';

/* ------------------------------------------------------------------ */
/* Farben                                                              */
/* ------------------------------------------------------------------ */

/** Farbe eines Kristalls */
export function crystalColor(v: View, id: SubstanceId | 'schnee'): string {
  const th = v.th;
  if (id === 'alaun') return mixColor(th.series[5]!, th.bg, th.dark ? 0.55 : 0.72);
  if (id === 'zucker') return mixColor(th.series[3]!, th.bg, th.dark ? 0.35 : 0.42);
  if (id === 'schnee') return mixColor(th.series[0]!, th.bg, th.dark ? 0.45 : 0.7);
  return mixColor(th.muted, th.bg, th.dark ? 0.3 : 0.72);
}

/** Farbe der Lösung (Wasser leicht getönt, Zuckerlösung gelblich) */
export function solutionColor(v: View, id: SubstanceId, strength = 1): string {
  const water = mixColor(v.th.series[0]!, v.th.bg, v.th.dark ? 0.62 : 0.8);
  if (id === 'zucker') return mixColor(water, mixColor(v.th.series[3]!, v.th.bg, 0.55), 0.35 * strength);
  if (id === 'alaun') return mixColor(water, mixColor(v.th.series[5]!, v.th.bg, 0.6), 0.25 * strength);
  return water;
}

/* ------------------------------------------------------------------ */
/* Kristallformen                                                      */
/* ------------------------------------------------------------------ */

/**
 * Kristall der Form `shape` um (cx, cy) mit Größe s (etwa halbe Breite).
 * `turn` dreht den Kristall leicht (Bogenmaß, nur in der Ebene).
 */
export function drawCrystal(v: View, shape: Shape, cx: number, cy: number, s: number, color: string, turn = 0): void {
  if (s < 0.8) return;
  const g = v.g;
  const th = v.th;
  if (shape === 'wuerfel' || shape === 'oktaeder' || shape === 'saeule') {
    // Glossy-3D-Körper aus dem Chemie-Kern (Facetten, Glanz, Schatten)
    const kind = shape === 'wuerfel' ? 'salt' : shape === 'oktaeder' ? 'alum' : 'kandis';
    const size = shape === 'wuerfel' ? s * 1.3 : shape === 'oktaeder' ? s * 2.2 : s * 2.1;
    g.save();
    g.translate(cx, cy);
    g.rotate(turn);
    drawCrystalSolid(g, { kind, x: 0, y: 0, size, theme: th, color, seed: 3 + Math.round(Math.abs(turn) * 10) });
    g.restore();
    return;
  }
  // Schneeflocke (flach, bleibt gezeichnet): sechs Arme mit Seitenästen
  g.save();
  g.translate(cx, cy);
  g.rotate(turn);
  g.lineJoin = 'round';
  {
    g.strokeStyle = mixColor(color, th.text, 0.25);
    g.lineCap = 'round';
    g.lineWidth = Math.max(1.2, s * 0.09);
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 - Math.PI / 2;
      const ex = Math.cos(ang) * s;
      const ey = Math.sin(ang) * s;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(ex, ey);
      for (const p of [0.45, 0.7]) {
        const bx = Math.cos(ang) * s * p;
        const by = Math.sin(ang) * s * p;
        const len = s * (p === 0.45 ? 0.3 : 0.2);
        for (const sgn of [-1, 1]) {
          const a2 = ang + sgn * (Math.PI / 3);
          g.moveTo(bx, by);
          g.lineTo(bx + Math.cos(a2) * len, by + Math.sin(a2) * len);
        }
      }
      g.stroke();
    }
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 - Math.PI / 2;
      const px = Math.cos(ang) * s * 0.2;
      const py = Math.sin(ang) * s * 0.2;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fillStyle = withAlpha(color, 0.8);
    g.fill();
  }
  g.restore();
}

/** Kristall als Foto (falls vorhanden), sonst gezeichnet */
export function drawCrystalPhoto(v: View, id: SubstanceId | 'schnee', box: Rect, shape: Shape): void {
  const img = v.image(id === 'schnee' ? 'schneeflocke' : SUBSTANCE[id].image);
  if (img && img.width > 0) {
    const sc = Math.min(box.w / img.width, box.h / img.height);
    const w = img.width * sc;
    const h = img.height * sc;
    v.g.drawImage(img, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h);
    return;
  }
  drawCrystal(v, shape, box.x + box.w / 2, box.y + box.h / 2, Math.min(box.w, box.h) * 0.36, crystalColor(v, id), id === 'zucker' ? -0.12 : 0);
}

/* ------------------------------------------------------------------ */
/* Gefäße                                                              */
/* ------------------------------------------------------------------ */

/** Becherglas; gibt die Höhe der Flüssigkeitsoberfläche zurück */
export function drawGlass(v: View, cx: number, base: number, h: number, color: string, level: number): number {
  drawBeaker(v.g, { x: cx, y: base, h, theme: v.th, level, liquid: color, marks: false });
  return base - h * 0.8 * level;
}

/** halbe Innenbreite des Becherglases */
export const glassHalfWidth = (h: number): number => (h * 0.78) / 2 - 3;

/**
 * Labortisch hinter dem Versuch (Foto `bench`, sonst gezeichnet) im Bereich
 * `area` einer Karte. Gibt die Höhe zurück, auf der Gefäße stehen.
 */
export function drawBench(v: View, area: Rect): number {
  const below = Math.max(40, Math.min(96, area.h * 0.24));
  const top = area.y + area.h - below;
  const g = v.g;
  g.save();
  roundRect(g, area.x, area.y, area.w, area.h, 8);
  g.clip();
  drawLabBench(g, { ...area, top, theme: v.th, image: v.image('bench') });
  g.restore();
  return top + below * 0.55;
}

/** weicher Schatten unter einem Gefäß auf dem Tisch */
export function drawContactShadow(v: View, cx: number, base: number, halfW: number): void {
  const g = v.g;
  g.save();
  g.translate(cx, base);
  g.scale(1, 0.12);
  const grad = g.createRadialGradient(0, 0, halfW * 0.5, 0, 0, halfW * 1.25);
  const dark = v.th.dark ? 0.45 : 0.2;
  grad.addColorStop(0, `rgba(0, 0, 0, ${dark})`);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(0, 0, halfW * 1.25, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Text auf deckender Plakette (mittig um cx, cy), damit er nicht auf dem Foto steht */
export function plate(v: View, text: string, cx: number, cy: number, size = 12.5): void {
  const w = measure(v, text, size, 600) + 16;
  const g = v.g;
  g.save();
  roundRect(g, cx - w / 2, cy - 11, w, 22, 7);
  g.fillStyle = withAlpha(v.th.bg, 0.94);
  g.fill();
  g.restore();
  label(v, text, cx, cy + 0.5, { size, align: 'center', weight: 600 });
}

/**
 * Flache Verdunstungsschale aus Glas, schräg von oben gesehen; `base` ist die
 * Standfläche (Mitte des Bodens), fill 0…1. `content` zeichnet die Kristalle auf
 * den Boden. Gibt Oberfläche, Bodenmitte und halbe Bodenmaße zurück.
 */
export function drawDish(
  v: View,
  cx: number,
  base: number,
  w: number,
  color: string,
  fill: number,
  content: (floor: number, halfW: number, halfH: number) => void,
): { surface: number; rim: number } {
  const g = v.g;
  const th = v.th;
  const h = w * 0.2;
  const top = w / 2;
  const bot = w * 0.39;
  const ryTop = w * 0.085;
  const ryBot = w * 0.066;
  const floor = base - ryBot;
  const rim = floor - h;
  const fh = Math.max(0, Math.min(1, fill)) * h * 0.8;
  const at = (k: number) => ({ y: floor - h * k, rx: bot + (top - bot) * k, ry: ryBot + (ryTop - ryBot) * k });
  const body = (k: number) => {
    const s = at(k);
    g.beginPath();
    g.moveTo(cx - s.rx, s.y);
    g.lineTo(cx - bot, floor);
    g.ellipse(cx, floor, bot, ryBot, 0, Math.PI, 0, true);
    g.lineTo(cx + s.rx, s.y);
  };
  const ring = (y: number, rx: number, ry: number, from = 0, to = Math.PI * 2) => {
    g.beginPath();
    g.ellipse(cx, y, rx, ry, 0, from, to);
  };
  const glass = mixColor(th.series[0]!, th.bg, 0.75);
  const edge = withAlpha(mixColor(th.series[0]!, th.text, 0.55), 0.75);
  drawContactShadow(v, cx, base - ryBot * 0.3, top * 0.92);
  g.save();
  // Glaswand
  body(1);
  g.ellipse(cx, rim, top, ryTop, 0, 0, Math.PI, true);
  g.fillStyle = withAlpha(glass, th.dark ? 0.3 : 0.45);
  g.fill();
  // hinterer Rand
  g.strokeStyle = edge;
  g.lineWidth = 1.4;
  ring(rim, top, ryTop, Math.PI, Math.PI * 2);
  g.stroke();
  // Lösung: Körper und Oberfläche
  const s = at(fh / h);
  if (fh > 0.5) {
    body(fh / h);
    g.ellipse(cx, s.y, s.rx, s.ry, 0, 0, Math.PI, true);
    g.fillStyle = withAlpha(color, 0.85);
    g.fill();
    ring(s.y, s.rx, s.ry);
    g.fillStyle = withAlpha(color, 0.6);
    g.fill();
    g.strokeStyle = withAlpha(edge, 0.55);
    g.lineWidth = 1;
    g.stroke();
  }
  g.restore();
  content(floor, bot, ryBot);
  // Vorderwand: Rand, Boden und Glanzlichter
  g.save();
  g.strokeStyle = edge;
  g.lineWidth = 1.6;
  ring(floor, bot, ryBot, 0, Math.PI);
  g.stroke();
  g.beginPath();
  g.moveTo(cx - top, rim);
  g.lineTo(cx - bot, floor);
  g.moveTo(cx + top, rim);
  g.lineTo(cx + bot, floor);
  g.stroke();
  g.lineWidth = 3;
  ring(rim, top, ryTop, 0, Math.PI);
  g.stroke();
  g.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  g.lineCap = 'round';
  g.lineWidth = Math.max(3, w * 0.014);
  g.beginPath();
  g.moveTo(cx - top * 0.86, rim + ryTop + h * 0.1);
  g.lineTo(cx - bot * 0.84, floor + ryBot * 0.3);
  g.stroke();
  g.lineWidth = 1.2;
  ring(rim, top - 1, ryTop - 1.5, 0.15 * Math.PI, 0.85 * Math.PI);
  g.stroke();
  g.restore();
  return { surface: fh > 0.5 ? s.y : floor, rim };
}

/** Bleistift quer über dem Glas mit einem Faden nach unten */
export function drawPencilThread(v: View, cx: number, top: number, w: number, bottomY: number): void {
  const g = v.g;
  const th = v.th;
  g.save();
  // Faden
  g.strokeStyle = withAlpha(th.text, 0.6);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(cx, top);
  g.lineTo(cx, bottomY);
  g.stroke();
  // Bleistift
  const ph = Math.max(6, w * 0.06);
  const x0 = cx - w * 0.62;
  const x1 = cx + w * 0.62;
  roundRect(g, x0, top - ph, x1 - x0, ph, ph / 2);
  g.fillStyle = mixColor(th.series[3]!, th.bg, 0.25);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.35);
  g.lineWidth = 1;
  g.stroke();
  // Spitze
  g.beginPath();
  g.moveTo(x1, top - ph);
  g.lineTo(x1 + ph * 1.6, top - ph / 2);
  g.lineTo(x1, top);
  g.closePath();
  g.fillStyle = mixColor(th.series[3]!, th.bg, 0.65);
  g.fill();
  g.stroke();
  // Faden-Knoten
  g.beginPath();
  g.arc(cx, top - ph / 2, ph * 0.35, 0, Math.PI * 2);
  g.fillStyle = withAlpha(th.text, 0.5);
  g.fill();
  g.restore();
}

/** Thermometer mit Zahl */
export function drawTemp(v: View, x: number, top: number, bottom: number, value: number): void {
  drawThermometer(v.g, { x, top, bottom, theme: v.th, lang: v.lang, value, min: 0, max: 100, labelStep: 20, step: 10, scale: bottom - top > 120 });
}

/** Löffel mit einem Häufchen Kristallpulver; tilt 0…1 kippt ihn */
export function drawSpoon(v: View, x: number, y: number, len: number, powder: string, tilt: number, full = true): void {
  const g = v.g;
  const th = v.th;
  g.save();
  g.translate(x, y);
  g.rotate(-0.2 + tilt * 0.9);
  const metal = mixColor(th.muted, th.bg, th.dark ? 0.15 : 0.45);
  const photo = v.image('teeloeffel');
  if (photo) {
    // Foto: Mulde bei (0, 0), Stiel nach rechts bis len
    const k = len / (photo.width * (355 / 448));
    g.drawImage(photo, -photo.width * (85 / 448) * k, -photo.height * (62 / 128) * k, photo.width * k, photo.height * k);
  } else {
    g.strokeStyle = metal;
    g.lineWidth = Math.max(3, len * 0.06);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(len * 0.25, 0);
    g.lineTo(len, -len * 0.04);
    g.stroke();
    g.beginPath();
    g.ellipse(0, 0, len * 0.27, len * 0.14, 0, 0, Math.PI * 2);
    g.fillStyle = metal;
    g.fill();
    g.strokeStyle = withAlpha(th.text, 0.35);
    g.lineWidth = 1;
    g.stroke();
  }
  if (full) {
    g.beginPath();
    g.ellipse(0, -len * 0.04, len * 0.22, len * 0.1, 0, Math.PI, 0);
    g.fillStyle = powder;
    g.fill();
    g.strokeStyle = withAlpha(th.text, 0.25);
    g.stroke();
  }
  g.restore();
}

/** Bodensatz: Häufchen am Boden des Becherglases */
export function drawSediment(v: View, cx: number, base: number, halfW: number, amount: number, color: string): void {
  if (amount <= 0) return;
  const g = v.g;
  const hgt = Math.min(halfW * 0.5, 3 + Math.sqrt(amount) * 2.2);
  const w = Math.min(halfW * 0.95, halfW * 0.35 + Math.sqrt(amount) * 3);
  g.save();
  g.beginPath();
  g.moveTo(cx - w, base - 3);
  g.quadraticCurveTo(cx, base - 3 - hgt * 2, cx + w, base - 3);
  g.closePath();
  g.fillStyle = color;
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 1;
  g.stroke();
  // Körnchen
  g.fillStyle = withAlpha(v.th.text, 0.25);
  const n = Math.min(40, Math.round(w / 3));
  for (let i = 0; i < n; i++) {
    const px = cx - w * 0.85 + hash(i * 3.1) * w * 1.7;
    const py = base - 4 - hash(i * 5.7) * hgt * 0.8;
    g.fillRect(px, py, 1.4, 1.4);
  }
  g.restore();
}

/** Kristallkörnchen, die beim Hineinschütten absinken */
export function drawFalling(v: View, cx: number, top: number, bottom: number, color: string, phase: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = color;
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  for (let i = 0; i < 14; i++) {
    const p = (phase + hash(i) * 0.6) % 1;
    const x = cx + (hash(i * 9.3) - 0.5) * 26;
    const y = top + (bottom - top) * p;
    g.globalAlpha = 1 - p * 0.9;
    g.fillRect(x, y, 3, 3);
  }
  g.restore();
}

/** Wasserdampf-Wellen über der Schale (Verdunsten) */
export function drawVapour(v: View, cx: number, y: number, w: number, strength: number, time: number): void {
  if (strength <= 0.02) return;
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.series[0]!, 0.35 * strength + 0.1);
  g.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    const x = cx - w * 0.3 + (i * w * 0.6) / 3;
    const ph = (time * 0.6 + i * 0.27) % 1;
    const y0 = y - 6 - ph * 26;
    g.globalAlpha = 1 - ph;
    g.beginPath();
    for (let k = 0; k <= 12; k++) {
      const yy = y0 - k * 2;
      const xx = x + Math.sin(k * 0.8 + time * 3 + i) * 3;
      if (k === 0) g.moveTo(xx, yy);
      else g.lineTo(xx, yy);
    }
    g.stroke();
  }
  g.restore();
}

/** Sonne bzw. warmer Ort für das Verdunsten (gezeichnet) */
export function drawSun(v: View, cx: number, cy: number, r: number): void {
  const g = v.g;
  const c = mixColor(v.th.series[3]!, v.th.bg, 0.12);
  g.save();
  const glow = g.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 2.6);
  glow.addColorStop(0, withAlpha(c, 0.3));
  glow.addColorStop(1, withAlpha(c, 0));
  g.fillStyle = glow;
  g.beginPath();
  g.arc(cx, cy, r * 2.6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = c;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = c;
  g.lineWidth = Math.max(1.5, r * 0.15);
  g.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r * 1.35, cy + Math.sin(a) * r * 1.35);
    g.lineTo(cx + Math.cos(a) * r * 1.75, cy + Math.sin(a) * r * 1.75);
    g.stroke();
  }
  g.restore();
}

/** Lupe (Ring mit Griff) */
export function drawMagnifier(v: View, cx: number, cy: number, r: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = mixColor(v.th.muted, v.th.text, 0.3);
  g.lineWidth = Math.max(3, r * 0.1);
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.stroke();
  g.lineCap = 'round';
  g.lineWidth = Math.max(5, r * 0.18);
  g.beginPath();
  g.moveTo(cx + r * 0.72, cy + r * 0.72);
  g.lineTo(cx + r * 1.35, cy + r * 1.35);
  g.stroke();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Kacheln und Diagramm                                                */
/* ------------------------------------------------------------------ */

/** Stoff-Kacheln oben (Treffer `st:<id>`) */
export function drawSubstanceTiles(v: View, r: Rect, ids: SubstanceId[], selected: SubstanceId, extra?: { id: string; text: string; sel: boolean }[]): void {
  const g = v.g;
  const items: { id: string; text: string; sel: boolean; sub?: SubstanceId }[] = ids.map((id) => ({ id: `st:${id}`, text: loc(v, SUBSTANCE[id].name), sel: id === selected, sub: id }));
  if (extra) items.push(...extra);
  const gap = 8;
  const n = items.length;
  // am Handy stehen die beiden Weg-Kacheln in einer eigenen Zeile, damit die Wörter passen
  const two = !!extra && r.w < 560;
  const wayH = two ? 40 : 0;
  items.forEach((it, i) => {
    const way = two && !it.sub;
    const per = two ? (way ? n - ids.length : ids.length) : n;
    const col = way ? i - ids.length : i;
    const tw = (r.w - gap * (per - 1)) / per;
    const t: Rect = { x: r.x + col * (tw + gap), y: way ? r.y + r.h - wayH : r.y, w: tw, h: way ? wayH : r.h - (two ? wayH + gap : 0) };
    g.save();
    roundRect(g, t.x, t.y, t.w, t.h, 10);
    g.fillStyle = it.sel ? withAlpha(v.th.series[0]!, v.th.dark ? 0.26 : 0.12) : v.th.dark ? '#141b26' : '#ffffff';
    g.fill();
    g.strokeStyle = it.sel ? v.th.series[0]! : withAlpha(v.th.text, 0.16);
    g.lineWidth = it.sel ? 2.4 : 1;
    g.stroke();
    g.restore();
    let size = 13.5;
    while (size > 10 && measure(v, it.text, size, 700) > t.w - 8) size -= 0.5;
    const iconH = t.h - 26;
    if (it.sub && iconH > 16) {
      const s = Math.min(iconH * 0.36, t.w * 0.2);
      drawCrystal(v, SUBSTANCE[it.sub].shape, t.x + t.w / 2, t.y + 6 + iconH / 2, s, crystalColor(v, it.sub), it.sub === 'zucker' ? -0.12 : 0);
    }
    label(v, it.text, t.x + t.w / 2, it.sub && iconH > 16 ? t.y + t.h - 11 : t.y + t.h / 2, { size, align: 'center', weight: it.sel ? 700 : 500 });
    v.hit(it.id, t, it.text);
  });
}

/**
 * Balken: Löslichkeit bei 20, 40, 60, 80 °C (g je 100 g Wasser), dazu die
 * zugegebene Menge als waagrechte Linie. Höhe proportional, Achse bis zum
 * größten Wert des Stoffs.
 */
export function drawSolubilityBars(v: View, r: Rect, id: SubstanceId, temps: readonly number[], current: number | null, added: number | null): void {
  const g = v.g;
  const th = v.th;
  const max = Math.max(...temps.map((t) => solubility(id, t)), added ?? 0) * 1.12;
  const top = r.y + 18;
  const bottom = r.y + r.h - 18;
  const gap = 8;
  const bw = Math.min(48, (r.w - gap * (temps.length + 1)) / temps.length);
  const total = temps.length * bw + (temps.length - 1) * gap;
  const x0 = r.x + (r.w - total) / 2;
  label(v, T(v, 'g je 100 g Wasser', 'g per 100 g water'), r.x + 4, r.y + 6, { size: 11.5, color: th.muted });
  g.save();
  g.strokeStyle = withAlpha(th.text, 0.25);
  g.beginPath();
  g.moveTo(x0 - 6, bottom);
  g.lineTo(x0 + total + 6, bottom);
  g.stroke();
  g.restore();
  temps.forEach((t, i) => {
    const s = solubility(id, t);
    const h = ((bottom - top) * s) / max;
    const x = x0 + i * (bw + gap);
    const sel = current === t;
    g.save();
    roundRect(g, x, bottom - h, bw, h, 4);
    g.fillStyle = withAlpha(th.series[0]!, sel ? 0.75 : 0.3);
    g.fill();
    g.restore();
    const val = v.fmt.num(s, s < 100 ? 1 : 0);
    label(v, val, x + bw / 2, bottom - h - 8, { size: 11, align: 'center', weight: sel ? 700 : 500 });
    label(v, `${t} °C`, x + bw / 2, bottom + 9, { size: 11, align: 'center', color: sel ? th.text : th.muted, weight: sel ? 700 : 400 });
  });
  if (added !== null && added > 0) {
    const y = bottom - ((bottom - top) * added) / max;
    g.save();
    g.strokeStyle = th.series[3]!;
    g.setLineDash([5, 4]);
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x0 - 6, y);
    g.lineTo(x0 + total + 6, y);
    g.stroke();
    g.restore();
    // Beschriftung rechts neben den Balken (sonst stößt sie an die Balkenzahlen)
    const txt = T(v, `zugegeben: ${v.fmt.num(added, 0)} g`, `added: ${v.fmt.num(added, 0)} g`);
    const right = r.x + r.w - (x0 + total + 10) >= measure(v, txt, 11, 600);
    // sonst rechtsbündig in die Kopfzeile, neben „g je 100 g Wasser“
    label(v, txt, right ? x0 + total + 10 : r.x + r.w - 4, right ? y : r.y + 6, { size: 11, align: right ? 'left' : 'right', color: th.series[3], weight: 600, halo: true });
  }
}

/** Formname, z. B. „Würfel“ */
export const shapeWord = (v: View, s: Shape): string => loc(v, SHAPE_NAME[s]);

/** Sicherheitshinweis in einer Zeile mit Warnzeichen */
export function safetyNote(v: View, x: number, y: number, w: number, text: string): number {
  const g = v.g;
  const size = 12;
  const h = 24;
  g.save();
  roundRect(g, x, y, w, h, 6);
  g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.2 : 0.12);
  g.fill();
  g.strokeStyle = withAlpha(v.th.series[3]!, 0.6);
  g.lineWidth = 1;
  g.stroke();
  // Warndreieck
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
  let s = size;
  while (s > 9.5 && measure(v, text, s, 600) > w - 30) s -= 0.5;
  label(v, text, x + 25, cy, { size: s, weight: 600 });
  return h;
}

/** Gefäßprofil-Hilfe (für Tests der Breite) */
export const beakerInner = (h: number): number => beakerProfile(h)[1]![0];
