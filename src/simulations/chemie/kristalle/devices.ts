/**
 * Gezeichnete Gegenstände der Simulation „Kristalle“: Kristallformen
 * (Würfel, Achtflächner, Säule, Schneeflocke), Verdunstungsschale,
 * Becherglas mit Faden und Bleistift, Löffel, Thermometer, Lupe,
 * Stoff-Kacheln und ein kleines Balkendiagramm der Löslichkeit.
 * Farben nur aus dem Theme.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { beakerProfile, drawBeaker, drawThermometer, drawVessel, mixColor, roundProfile } from '../../../sim-core/chem';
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

function face(v: View, pts: [number, number][], fill: string, edge: string): void {
  const g = v.g;
  g.beginPath();
  g.moveTo(pts[0]![0], pts[0]![1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i]![0], pts[i]![1]);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = edge;
  g.stroke();
}

/**
 * Kristall der Form `shape` um (cx, cy) mit Größe s (etwa halbe Breite).
 * `turn` dreht den Kristall leicht (Bogenmaß, nur in der Ebene).
 */
export function drawCrystal(v: View, shape: Shape, cx: number, cy: number, s: number, color: string, turn = 0): void {
  if (s < 0.8) return;
  const g = v.g;
  const th = v.th;
  const light = mixColor(color, '#ffffff', th.dark ? 0.25 : 0.55);
  const dark = mixColor(color, th.text, th.dark ? 0.15 : 0.28);
  const mid = color;
  const edge = withAlpha(mixColor(color, th.text, 0.55), 0.85);
  g.save();
  g.translate(cx, cy);
  g.rotate(turn);
  g.lineWidth = Math.max(0.7, Math.min(1.6, s * 0.06));
  g.lineJoin = 'round';
  if (shape === 'wuerfel') {
    // schräg von oben: Vorderseite, Deckfläche, rechte Seite
    const a = s * 1.1;
    const d = a * 0.42;
    const x0 = -a / 2 - d / 4;
    const y0 = -a / 2 + d / 3;
    face(v, [[x0, y0], [x0 + a, y0], [x0 + a, y0 + a], [x0, y0 + a]], mid, edge);
    face(v, [[x0, y0], [x0 + d, y0 - d * 0.75], [x0 + a + d, y0 - d * 0.75], [x0 + a, y0]], light, edge);
    face(v, [[x0 + a, y0], [x0 + a + d, y0 - d * 0.75], [x0 + a + d, y0 + a - d * 0.75], [x0 + a, y0 + a]], dark, edge);
    // Stufen auf der Vorderseite (wie bei echten Salzwürfeln, nur angedeutet)
    if (s > 14) {
      g.strokeStyle = withAlpha(th.text, 0.12);
      g.strokeRect(x0 + a * 0.2, y0 + a * 0.2, a * 0.6, a * 0.6);
    }
  } else if (shape === 'oktaeder') {
    const h = s * 1.15;
    const w = s * 0.95;
    const fx = w * 0.18;
    const fy = h * 0.1;
    const top: [number, number] = [0, -h];
    const bot: [number, number] = [0, h];
    const l: [number, number] = [-w, -fy * 0.4];
    const r: [number, number] = [w, -fy * 0.4];
    const f: [number, number] = [fx, fy];
    face(v, [top, l, f], light, edge);
    face(v, [top, f, r], mid, edge);
    face(v, [bot, f, l], mid, edge);
    face(v, [bot, r, f], dark, edge);
  } else if (shape === 'saeule') {
    // schiefe sechseckige Säule (Kandis)
    const hw = s * 0.55;
    const hh = s * 1.15;
    const k = hw * 0.35;
    const d = hw * 0.5;
    const pts = (y: number): [number, number][] => [
      [-hw, y],
      [-hw + k, y - d * 0.6],
      [hw - k + d, y - d * 0.6],
      [hw + d * 0.6, y],
    ];
    const t = pts(-hh);
    // Vorderseite
    face(v, [[-hw, -hh], [hw + d * 0.6, -hh], [hw + d * 0.6 - k * 0.6, hh], [-hw - k * 0.6, hh]], mid, edge);
    // Deckfläche
    face(v, [t[0]!, t[1]!, t[2]!, t[3]!], light, edge);
    // rechte Seite
    face(v, [t[3]!, t[2]!, [t[2]![0] - k * 0.6, hh - d * 0.6], [hw + d * 0.6 - k * 0.6, hh]], dark, edge);
  } else {
    // Schneeflocke: sechs Arme mit Seitenästen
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

/** flache Verdunstungsschale; fill 0…1; gibt Oberfläche und Breite zurück */
export function drawDish(v: View, cx: number, base: number, w: number, color: string, fill: number): { surface: number; inner: number } {
  const h = w * 0.22;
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
  return { surface: base - fh, inner: w * 0.3 + (w * 0.16 * fh) / (h * 0.55) };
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

/** Sonne bzw. warmer Ort für das Verdunsten (gezeichnet, klein) */
export function drawSun(v: View, cx: number, cy: number, r: number): void {
  const g = v.g;
  const c = mixColor(v.th.series[3]!, v.th.bg, 0.2);
  g.save();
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
  const tw = (r.w - gap * (n - 1)) / n;
  items.forEach((it, i) => {
    const t: Rect = { x: r.x + i * (tw + gap), y: r.y, w: tw, h: r.h };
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
    label(v, txt, right ? x0 + total + 10 : x0 - 6, right ? y : Math.max(top - 6, y - 22), { size: 11, align: 'left', color: th.series[3], weight: 600, halo: true });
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
