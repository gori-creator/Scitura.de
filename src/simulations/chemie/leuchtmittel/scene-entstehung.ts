/**
 * Ansicht „So entsteht das Licht“: Glühdraht (Temperatur, schwingende
 * Atome, Glühfarbe, Schmelzgrenze), Leuchtstofflampe in fünf Schritten
 * (Elektron stößt Quecksilberatom, Sprung, UV-Photon, Leuchtstoff, sichtbares
 * Photon und Wärme) und LED (p-n-Übergang, Bandlücke, Farbe).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { formulaText, mixColor } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, measure, paragraph, T, wavelengthColor, zoomCircle, hash, type View } from './common';
import { drawAtom, drawElectron, drawPhoton, drawTiles, glassEdge, pearPath, glowColor, lightColor } from './devices';
import { colorName, filamentKelvin, HALOGEN_EQ, glowStage, HC, LED_MATERIALS, ledWavelength, phosphorLoss, photonEnergy, TUNGSTEN_MELT, VIS_MAX, VIS_MIN, wienPeak, type Localized } from './model';
import { thermalStats } from './scene-spektrum';

export type Part = 'draht' | 'leuchtstoff' | 'led';
export const PARTS: Part[] = ['draht', 'leuchtstoff', 'led'];
export const STEP_COUNT = 5;

export interface EntstehungState {
  part: Part;
  cu: number;
  step: number;
  eg: number;
  simple: boolean;
  /** Aufgabenmodus: Lösungswerte (Wellenlänge, Farbe, Energien) nicht anzeigen */
  hideKey: boolean;
}

const STAGE_NAME: Record<ReturnType<typeof glowStage>, Localized> = {
  dark: { de: 'dunkel (noch kein Glühen)', en: 'dark (not glowing yet)' },
  darkred: { de: 'dunkelrot', en: 'dark red' },
  red: { de: 'rot', en: 'red' },
  orange: { de: 'orange', en: 'orange' },
  yellow: { de: 'gelb', en: 'yellow' },
  white: { de: 'gelbweiß', en: 'yellowish white' },
};

const PART_IMAGE: Record<Part, string> = { draht: 'wolfram', leuchtstoff: 'leuchtstoff', led: 'led' };

interface Lay {
  tiles: Rect;
  exp: Rect;
  side: Rect;
}

function layout(r: Rect): Lay {
  const pad = 10;
  if (r.w >= 560) {
    const th = Math.round(Math.max(70, Math.min(92, r.h * 0.16)));
    const y = pad + th + pad;
    const H = r.h - y - pad;
    const ew = Math.round((r.w - 3 * pad) * (r.w < 760 ? 0.5 : 0.6));
    return { tiles: { x: pad, y: pad, w: r.w - 2 * pad, h: th }, exp: { x: pad, y, w: ew, h: H }, side: { x: 2 * pad + ew, y, w: r.w - 3 * pad - ew, h: H } };
  }
  const th = 92;
  const y = pad + th + pad;
  const rest = r.h - y - pad;
  const eh = Math.round((rest - pad) * 0.54);
  return { tiles: { x: pad, y: pad, w: r.w - 2 * pad, h: th }, exp: { x: pad, y, w: r.w - 2 * pad, h: eh }, side: { x: pad, y: y + eh + pad, w: r.w - 2 * pad, h: rest - eh - pad } };
}

export function drawEntstehungView(v: View, r: Rect, s: EntstehungState): void {
  const lay = layout(r);
  const names: Record<Part, [string, string]> = { draht: ['Glühdraht', 'Hot wire'], leuchtstoff: ['Leuchtstoff\u00ADlampe', 'Fluorescent lamp'], led: ['LED', 'LED'] };
  drawTiles(
    v,
    lay.tiles,
    PARTS.map((id) => ({ id: `pt:${id}`, text: v.lang === 'de' ? names[id][0] : names[id][1], sel: id === s.part, image: PART_IMAGE[id], icon: (b: Rect) => drawPartIcon(v, b, id) })),
    v.th.series[5],
  );
  drawExperiment(v, lay.exp, s);
  drawSideCard(v, lay.side, s);
}

/** Kachelsymbole als Ersatzgrafik */
function drawPartIcon(v: View, b: Rect, id: Part): void {
  const g = v.g;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  g.save();
  g.lineWidth = 2.2;
  g.lineCap = 'round';
  if (id === 'draht') {
    g.strokeStyle = glowColor(v, 2500);
    g.beginPath();
    const w = Math.min(b.w * 0.8, 70);
    for (let i = 0; i <= 14; i++) {
      const x = cx - w / 2 + (w * i) / 14;
      const y = cy + (i % 2 ? -1 : 1) * Math.min(b.h * 0.25, 8);
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  } else if (id === 'leuchtstoff') {
    const w = Math.min(b.w * 0.8, 74);
    roundRect(g, cx - w / 2, cy - 7, w, 14, 7);
    g.fillStyle = withAlpha(lightColor(v), 0.55);
    g.fill();
    g.strokeStyle = glassEdge(v);
    g.stroke();
    g.fillStyle = withAlpha(v.th.muted, 0.8);
    for (const dx of [-w / 2 - 3, w / 2 - 1]) g.fillRect(cx + dx, cy - 5, 4, 10);
  } else {
    g.strokeStyle = v.th.text;
    g.beginPath();
    g.moveTo(cx - 16, cy - 10);
    g.lineTo(cx - 16, cy + 10);
    g.lineTo(cx + 6, cy);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(cx + 6, cy - 10);
    g.lineTo(cx + 6, cy + 10);
    g.stroke();
    g.strokeStyle = v.th.series[3]!;
    g.beginPath();
    g.moveTo(cx + 12, cy - 8);
    g.lineTo(cx + 22, cy - 18);
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Versuch                                                             */
/* ------------------------------------------------------------------ */

function drawExperiment(v: View, r: Rect, s: EntstehungState): void {
  const accent = v.th.series[5]!;
  card(v, r, accent);
  const title = { draht: T(v, 'Glühdraht aus Wolfram', 'Hot tungsten wire'), leuchtstoff: T(v, 'Leuchtstofflampe', 'Fluorescent lamp'), led: T(v, 'LED: p-n-Übergang', 'LED: p-n junction') }[s.part];
  const y0 = cardTitle(v, r, title, accent);
  clipTo(v, r, () => {
    const A: Rect = { x: r.x + 14, y: y0 + 2, w: r.w - 28, h: r.y + r.h - 10 - y0 - 2 };
    if (s.part === 'draht') drawWire(v, A, s);
    else if (s.part === 'leuchtstoff') drawTube(v, A, s);
    else drawLed(v, A, s);
  });
}

/** Temperatur in °C */
const celsius = (k: number): number => k - 273.15;

/** Foto-Schlüssel der Glühlampe */
const PART_PHOTO = 'gluehlampe';

/**
 * Foto der Glühlampe vor dunklem Glas. Die im Foto feste Farbe der Wendel wird
 * entfärbt und mit der Glühfarbe neu getönt. Maße in Foto-Pixeln (512 × 640).
 * Gibt das rechte Ende der Wendel zurück (Start der Lupenlinie).
 */
function drawPhotoBulb(v: View, img: CanvasImageSource & { width: number; height: number }, at: { x: number; y: number; h: number }, col: string, glow: number): { x: number; y: number } {
  const g = v.g;
  const s = at.h / 640;
  const x0 = at.x - 256 * s;
  const y0 = at.y - 320 * s;
  const px = (x: number) => x0 + x * s;
  const py = (y: number) => y0 + y * s;
  const coil = { x: px(255), y: py(178) };
  g.save();
  // Lichtschein um die Lampe
  if (glow > 0) radialGlow(g, coil.x, coil.y, 300 * s, col, 0.55 * glow);
  pearPath(g, px(255), py(16), 342 * s, 428 * s, 140 * s);
  g.fillStyle = mixColor(v.th.bg, '#000000', 0.78);
  g.fill();
  g.drawImage(img, x0, y0, img.width * s * (512 / img.width), img.height * s * (640 / img.height));
  // Foto-Glühen entfärben, dann in der Glühfarbe tönen
  pearPath(g, px(255), py(16), 342 * s, 428 * s, 140 * s);
  g.clip();
  g.globalCompositeOperation = 'saturation';
  g.fillStyle = '#808080';
  g.fill();
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = col;
  g.fill();
  g.globalCompositeOperation = 'source-over';
  if (glow > 0) radialGlow(g, coil.x, coil.y, 170 * s, col, 0.45 * glow);
  // Wendel
  g.strokeStyle = col;
  g.lineWidth = Math.max(2.5, 8 * s);
  g.lineJoin = 'round';
  g.shadowColor = glow > 0 ? col : 'transparent';
  g.shadowBlur = 16 * glow;
  g.beginPath();
  for (let i = 0; i <= 14; i++) {
    const x = px(194 + (122 * i) / 14);
    const y = py(178 + (i % 2 ? -12 : 12));
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  g.restore();
  return { x: px(318), y: coil.y };
}

function radialGlow(g: CanvasRenderingContext2D, x: number, y: number, rad: number, col: string, alpha: number): void {
  const grad = g.createRadialGradient(x, y, rad * 0.05, x, y, rad);
  grad.addColorStop(0, withAlpha(col, alpha));
  grad.addColorStop(1, withAlpha(col, 0));
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, rad, 0, Math.PI * 2);
  g.fill();
}

/** Ersatzgrafik ohne Foto */
function drawDrawnBulb(v: View, bx: number, by: number, bulbR: number, col: string, glow: number): { x: number; y: number } {
  const g = v.g;
  g.save();
  if (glow > 0) {
    const hg = g.createRadialGradient(bx, by, bulbR * 0.1, bx, by, bulbR * 1.6);
    hg.addColorStop(0, withAlpha(col, 0.5 * glow));
    hg.addColorStop(1, withAlpha(col, 0));
    g.fillStyle = hg;
    g.beginPath();
    g.arc(bx, by, bulbR * 1.6, 0, Math.PI * 2);
    g.fill();
  }
  g.beginPath();
  g.arc(bx, by, bulbR, 0, Math.PI * 2);
  g.fillStyle = mixColor(v.th.bg, '#000000', 0.82);
  g.fill();
  if (glow > 0) {
    const hg2 = g.createRadialGradient(bx, by, 2, bx, by, bulbR);
    hg2.addColorStop(0, withAlpha(col, 0.5 * glow));
    hg2.addColorStop(1, withAlpha(col, 0));
    g.fillStyle = hg2;
    g.fill();
  }
  g.strokeStyle = glassEdge(v);
  g.lineWidth = 2;
  g.stroke();
  // Sockel und Zuleitungen
  const sw = bulbR * 0.7;
  roundRect(g, bx - sw / 2, by + bulbR - 4, sw, bulbR * 0.5, 4);
  g.fillStyle = withAlpha(v.th.muted, 0.5);
  g.fill();
  g.stroke();
  g.strokeStyle = withAlpha('#ffffff', 0.55);
  g.lineWidth = 1.6;
  const wl = bulbR * 1.05;
  const cyc = by - bulbR * 0.1;
  g.beginPath();
  g.moveTo(bx - 6, by + bulbR - 2);
  g.lineTo(bx - wl / 2, cyc + 9);
  g.moveTo(bx + 6, by + bulbR - 2);
  g.lineTo(bx + wl / 2, cyc + 9);
  g.stroke();
  // Wendel
  g.strokeStyle = col;
  g.lineWidth = 5;
  g.lineJoin = 'round';
  g.shadowColor = glow > 0 ? col : 'transparent';
  g.shadowBlur = 14 * glow;
  g.beginPath();
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const x = bx - wl / 2 + (wl * i) / n;
    const y = cyc + (i % 2 ? -9 : 9);
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  g.restore();
  return { x: bx + (bulbR * 1.05) / 2, y: by - 6 };
}

function drawWire(v: View, A: Rect, s: EntstehungState): void {
  const g = v.g;
  const K = filamentKelvin(s.cu);
  const col = glowColor(v, K);
  const glow = Math.max(0, Math.min(1, (K - 700) / 2200));
  const scaleH = 46;
  const H = A.h - scaleH;
  const narrow = A.w < 400;
  const bulbR = Math.max(34, Math.min(A.w * (narrow ? 0.2 : 0.17), H * 0.36));
  const bx = A.x + (narrow ? A.w * 0.26 : A.w * 0.27);
  const by = A.y + H * 0.46;
  // Glühlampe: Foto mit Glühfarbe, sonst gezeichneter Kolben
  const img = v.image(PART_PHOTO);
  const tip = img && img.width > 0 ? drawPhotoBulb(v, img, { x: bx, y: by, h: Math.min(H - 4, (A.w * (narrow ? 0.5 : 0.42)) / 0.8) }, col, glow) : drawDrawnBulb(v, bx, by, bulbR, col, glow);
  // Zoom: schwingende Atome
  const zr = Math.max(34, Math.min(A.w * 0.2, H * 0.44, 96));
  const zx = A.x + A.w - zr - (narrow ? 4 : A.w * 0.1);
  const zy = A.y + H * 0.46;
  const amp = 0.4 + 6.5 * Math.pow(Math.max(0, (K - 300) / 2700), 0.9);
  const t = v.still ? 0 : v.time;
  zoomCircle(
    v,
    zx,
    zy,
    zr,
    (box) => {
      const cols = 4;
      const sp = box.w / (cols + 0.9);
      const ar = sp * 0.34;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < cols; j++) {
          const k = i * 7 + j;
          const ph = hash(k * 3.1) * 6.28;
          const ph2 = hash(k * 5.7) * 6.28;
          const w = 5 + K / 260;
          const x = box.x + sp * (0.95 + i) + Math.sin(t * w + ph) * amp * (v.still ? 0.8 * (hash(k) - 0.5) * 2 : 1);
          const y = box.y + sp * (0.95 + j) + Math.cos(t * w * 1.13 + ph2) * amp * (v.still ? 0.8 * (hash(k + 9) - 0.5) * 2 : 1);
          drawAtom(v, x, y, ar, v.th.series[5]!, undefined);
        }
      }
    },
    tip,
    T(v, 'Wolframatome im Draht', 'tungsten atoms in the wire'),
  );
  // Temperaturleiste
  const sy = A.y + A.h - scaleH + 8;
  const tc = celsius(K);
  // lange Form, sonst ohne Farbname (der Draht zeigt die Farbe selbst)
  const tLong = T(v, `Temperatur ${v.fmt.num(K, 0)} K = ${v.fmt.num(tc, 0)} °C · Farbe: ${loc(v, STAGE_NAME[glowStage(K)])}`, `Temperature ${v.fmt.num(K, 0)} K = ${v.fmt.num(tc, 0)} °C · colour: ${loc(v, STAGE_NAME[glowStage(K)])}`);
  const tShort = T(v, `Temperatur ${v.fmt.num(K, 0)} K = ${v.fmt.num(tc, 0)} °C`, `Temperature ${v.fmt.num(K, 0)} K = ${v.fmt.num(tc, 0)} °C`);
  label(v, measure(v, tLong, 13, 650) <= A.w ? tLong : tShort, A.x, sy, { size: 13, weight: 650 });
  const bw = A.w;
  const by2 = sy + 12;
  g.save();
  roundRect(g, A.x, by2, bw, 10, 5);
  g.fillStyle = withAlpha(v.th.text, 0.08);
  g.fill();
  const fx = Math.min(1, tc / TUNGSTEN_MELT) * bw;
  roundRect(g, A.x, by2, Math.max(8, fx), 10, 5);
  g.fillStyle = col;
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1;
  roundRect(g, A.x, by2, bw, 10, 5);
  g.stroke();
  g.restore();
  label(v, T(v, `Schmelzpunkt Wolfram ${v.fmt.num(TUNGSTEN_MELT, 0)} °C`, `melting point of tungsten ${v.fmt.num(TUNGSTEN_MELT, 0)} °C`), A.x + bw, by2 + 22, { size: 11.5, align: 'right', color: v.th.series[1] });
  label(v, '0 °C', A.x, by2 + 22, { size: 11.5, color: v.th.muted });
}

/* ------------------------------------------------------------------ */
/* Leuchtstofflampe                                                    */
/* ------------------------------------------------------------------ */

const UV_NM = 254;
const VIS_EX = 546;

function drawTube(v: View, A: Rect, s: EntstehungState): void {
  const g = v.g;
  const th = v.th;
  const tubeH = Math.max(80, Math.min(160, A.h * 0.44));
  const tx0 = A.x + 6;
  const tx1 = A.x + A.w - 6;
  const ty = A.y + 22;
  const step = Math.max(0, Math.min(STEP_COUNT - 1, s.step));
  const t = v.still ? 0.4 : v.time;
  const uv = th.series[4]!;
  const visCol = wavelengthColor(VIS_EX) ?? th.series[2]!;
  // Glasrohr mit Leuchtstoffschicht
  g.save();
  // Metallkappen mit Kontaktstiften
  for (const [x, dir] of [[tx0, -1], [tx1, 1]] as [number, number][]) {
    const cap = g.createLinearGradient(0, ty + tubeH * 0.22, 0, ty + tubeH * 0.78);
    cap.addColorStop(0, mixColor(th.muted, th.bg, 0.55));
    cap.addColorStop(0.35, mixColor(th.muted, th.bg, 0.2));
    cap.addColorStop(1, mixColor(th.muted, '#000000', 0.25));
    g.fillStyle = cap;
    roundRect(g, x - 5, ty + tubeH * 0.22, 10, tubeH * 0.56, 3);
    g.fill();
    g.fillRect(x + (dir < 0 ? -9 : 5), ty + tubeH * 0.46, 4, tubeH * 0.08);
  }
  roundRect(g, tx0, ty, tx1 - tx0, tubeH, tubeH / 2.4);
  g.fillStyle = withAlpha(th.series[5]!, th.dark ? 0.1 : 0.06);
  g.fill();
  const bulge = g.createLinearGradient(0, ty, 0, ty + tubeH);
  bulge.addColorStop(0, withAlpha(th.muted, 0.22));
  bulge.addColorStop(0.18, 'rgba(255, 255, 255, 0)');
  bulge.addColorStop(0.72, 'rgba(255, 255, 255, 0)');
  bulge.addColorStop(1, withAlpha(th.muted, 0.3));
  g.fillStyle = bulge;
  g.fill();
  g.strokeStyle = glassEdge(v);
  g.lineWidth = 2;
  g.stroke();
  // Leuchtstoff innen (obere und untere Wand)
  const lit = step >= 4;
  g.fillStyle = lit ? withAlpha(visCol, 0.85) : withAlpha(mixWhite(v), 0.9);
  const wallH = 7;
  roundRect(g, tx0 + 22, ty + 4, tx1 - tx0 - 44, wallH, 3);
  g.fill();
  roundRect(g, tx0 + 22, ty + tubeH - 4 - wallH, tx1 - tx0 - 44, wallH, 3);
  g.fill();
  roundRect(g, tx0 + tubeH * 0.3, ty + tubeH * 0.14, tx1 - tx0 - tubeH * 0.6, Math.max(4, tubeH * 0.06), 3);
  g.fillStyle = `rgba(255, 255, 255, ${th.dark ? 0.12 : 0.75})`;
  g.fill();
  g.restore();
  label(v, T(v, 'Glas', 'glass'), tx0 + 6, ty - 9, { size: 11.5, color: th.muted });
  label(v, T(v, 'Leuchtstoff (innen an der Wand)', 'phosphor (inside the wall)'), tx1 - 6, ty + tubeH + 11, { size: 11.5, color: th.muted, align: 'right' });
  // Elektroden
  g.save();
  g.strokeStyle = th.text;
  g.lineWidth = 3;
  for (const [x, dir] of [[tx0 + 10, 1], [tx1 - 10, -1]] as [number, number][]) {
    g.beginPath();
    g.moveTo(x, ty + tubeH * 0.3);
    g.lineTo(x + 6 * dir, ty + tubeH * 0.38);
    g.lineTo(x, ty + tubeH * 0.46);
    g.lineTo(x + 6 * dir, ty + tubeH * 0.54);
    g.lineTo(x, ty + tubeH * 0.62);
    g.lineTo(x + 6 * dir, ty + tubeH * 0.7);
    g.stroke();
  }
  g.restore();
  // Gasteilchen (Argon klein) und Quecksilberatome
  const cy = ty + tubeH / 2;
  for (let i = 0; i < 16; i++) {
    const x = tx0 + 40 + (tx1 - tx0 - 80) * hash(i * 2.3);
    const y = ty + 16 + (tubeH - 32) * hash(i * 4.1 + 1);
    g.fillStyle = withAlpha(th.muted, 0.35);
    g.beginPath();
    g.arc(x, y, 2.4, 0, Math.PI * 2);
    g.fill();
  }
  const hgR = Math.max(8, Math.min(11, tubeH * 0.11));
  const hgX = [0.26, 0.45, 0.64, 0.8];
  const active = 1;
  hgX.forEach((f, i) => {
    const x = tx0 + (tx1 - tx0) * f;
    // drittes Atom tief, damit die UV-Beschriftung darüber Platz hat
    const y = cy + [-10, 14, 20, -4][i]! * (tubeH / 100);
    const isActive = i === active;
    drawAtom(v, x, y, hgR, th.muted, 'Hg', isActive && (step === 2 || step === 3) ? 1 : 0);
  });
  const ax = tx0 + (tx1 - tx0) * hgX[active]!;
  const ay = cy + 14 * (tubeH / 100);
  // Elektron
  let ex: number;
  let ey: number;
  const eStart = tx0 + 26;
  const eHit = ax - hgR - 8;
  if (step === 0) {
    const f = (t * 0.28) % 1;
    ex = eStart + (eHit - eStart) * f;
    ey = ay - 6 * Math.sin(f * 9);
  } else if (step === 1) {
    ex = eHit;
    ey = ay;
  } else if (step === 2) {
    ex = ax - 30 - 6 * Math.sin(t * 2);
    ey = ay - 30;
  } else {
    // zwischen dem ersten und dem aktiven Atom, damit es keines verdeckt
    ex = tx0 + (tx1 - tx0) * ((hgX[0]! + hgX[active]!) / 2);
    ey = ay - 36;
  }
  drawElectron(v, ex, ey, 6.5);
  if (step === 0) label(v, T(v, 'Elektron', 'electron'), ex, ey - 14, { size: 11.5, align: 'center', color: th.muted, halo: true });
  if (step === 1) {
    g.save();
    g.strokeStyle = th.series[1]!;
    g.lineWidth = 2;
    for (const a of [-0.6, 0, 0.6]) {
      g.beginPath();
      g.moveTo(eHit + 10, ay + Math.sin(a) * 6);
      g.lineTo(eHit + 18, ay + Math.sin(a) * 12);
      g.stroke();
    }
    g.restore();
    label(v, T(v, 'Stoß', 'collision'), eHit + 4, ay - 23, { size: 12, weight: 700, color: th.series[1], halo: true, align: 'center' });
  }
  // UV-Photon vom Atom zur oberen Wand
  const wallTop = ty + 4 + wallH;
  if (step === 3) {
    drawPhoton(v, ax, ay - hgR, ax + 30, wallTop + 3, uv, { amp: 4, wave: 12, phase: v.still ? 0 : t * 8, dashed: true });
    label(v, 'UV 254 nm', ax + 40, wallTop + 22, { size: 11.5, weight: 700, color: uv, halo: true });
    label(v, T(v, '(unsichtbar)', '(invisible)'), ax + 40, wallTop + 36, { size: 11, color: th.muted, halo: true });
  }
  if (step === 4) {
    drawPhoton(v, ax, ay - hgR, ax + 30, wallTop + 3, uv, { amp: 4, wave: 12, dashed: true });
    // sichtbares Photon geht nach außen, Wärme bleibt
    const px = ax + 36;
    drawPhoton(v, px, wallTop, px + 6, ty - 14, visCol, { amp: 4, wave: 11, phase: v.still ? 0 : t * 8 });
    label(v, `${VIS_EX} nm`, px + 14, ty - 4, { size: 11.5, weight: 700, color: th.text, halo: true });
    g.save();
    g.strokeStyle = th.series[1]!;
    g.lineWidth = 1.8;
    for (let i = 0; i < 3; i++) {
      const x = px + 40 + i * 12;
      g.beginPath();
      g.moveTo(x, wallTop + 4);
      g.bezierCurveTo(x - 4, wallTop + 12, x + 4, wallTop + 18, x, wallTop + 26);
      g.stroke();
    }
    g.restore();
    label(v, T(v, 'Wärme', 'heat'), Math.min(px + 70, tx1 - 22 - measure(v, T(v, 'Wärme', 'heat'), 11.5, 700)), wallTop + 40, { size: 11.5, weight: 700, color: th.series[1], halo: true });
  }
  // Energiestufen
  const ly = ty + tubeH + 28;
  drawLevels(v, { x: A.x, y: ly, w: A.w, h: A.y + A.h - ly }, step, s.simple, s.hideKey);
}

/** weißlich passend zum Thema */
function mixWhite(v: View): string {
  return mixColor(v.th.bg, v.th.text, 0.04);
}

/** Energiestufen des Quecksilberatoms mit Elektron und Photon */
function drawLevels(v: View, r: Rect, step: number, simple: boolean, hideKey: boolean): void {
  const g = v.g;
  const th = v.th;
  const x0 = r.x + 10;
  const w = Math.min(r.w - 20, 300);
  label(v, T(v, 'Energiestufen im Quecksilberatom (Hg)', 'Energy levels in the mercury atom (Hg)'), r.x + 4, r.y + 4, { size: 12.5, weight: 650 });
  const yTop = r.y + 26;
  const yBot = r.y + r.h - 28;
  g.save();
  g.strokeStyle = th.text;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(x0, yTop);
  g.lineTo(x0 + w * 0.42, yTop);
  g.moveTo(x0, yBot);
  g.lineTo(x0 + w * 0.42, yBot);
  g.stroke();
  g.restore();
  label(v, T(v, 'angeregte Stufe', 'excited level'), x0 + w * 0.46, yTop, { size: 11.5, color: th.muted });
  label(v, T(v, 'Grundzustand', 'ground state'), x0 + w * 0.46, yBot, { size: 11.5, color: th.muted });
  const mx = x0 + w * 0.21;
  const up = step === 2;
  const down = step === 3;
  const eyy = step === 2 || step === 1 ? (step === 2 ? yTop : yBot) : step === 3 ? (v.still ? (yTop + yBot) / 2 : yTop + (yBot - yTop) * (0.5 + 0.5 * Math.sin(v.time * 3))) : yBot;
  if (up || down) {
    g.save();
    g.strokeStyle = up ? th.series[1]! : th.series[4]!;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(mx + 14, up ? yBot - 4 : yTop + 4);
    g.lineTo(mx + 14, up ? yTop + 6 : yBot - 6);
    g.stroke();
    g.fillStyle = g.strokeStyle;
    g.beginPath();
    const ty = up ? yTop + 2 : yBot - 2;
    g.moveTo(mx + 14, ty);
    g.lineTo(mx + 9, ty + (up ? 8 : -8));
    g.lineTo(mx + 19, ty + (up ? 8 : -8));
    g.closePath();
    g.fill();
    g.restore();
  }
  drawElectron(v, mx - 6, eyy + (eyy === yTop ? 10 : -10), 6);
  if (!simple && !hideKey) {
    const e = photonEnergy(UV_NM);
    const txt = step === 2 ? T(v, `ΔE = ${v.fmt.num(e, 2)} eV (aufgenommen)`, `ΔE = ${v.fmt.num(e, 2)} eV (absorbed)`) : step === 3 ? T(v, `ΔE = ${v.fmt.num(e, 2)} eV (abgegeben als UV-Photon)`, `ΔE = ${v.fmt.num(e, 2)} eV (emitted as UV photon)`) : step === 4 ? T(v, `sichtbar ${v.fmt.num(photonEnergy(VIS_EX), 2)} eV + Wärme ${v.fmt.num(phosphorLoss(UV_NM, VIS_EX), 2)} eV`, `visible ${v.fmt.num(photonEnergy(VIS_EX), 2)} eV + heat ${v.fmt.num(phosphorLoss(UV_NM, VIS_EX), 2)} eV`) : '';
    if (txt) label(v, txt, x0, r.y + r.h - 6, { size: 12.5, weight: 650, color: th.text });
  }
}

/* ------------------------------------------------------------------ */
/* LED                                                                 */
/* ------------------------------------------------------------------ */

function drawLed(v: View, A: Rect, s: EntstehungState): void {
  const g = v.g;
  const th = v.th;
  const lam = ledWavelength(s.eg);
  const col = s.hideKey ? th.muted : (wavelengthColor(lam) ?? th.series[4]!);
  const visible = lam >= VIS_MIN && lam <= VIS_MAX;
  const narrow = A.w < 400;
  const chipH = 40;
  const noteH = narrow ? 44 : 34;
  const D: Rect = { x: A.x + 22, y: A.y + 16, w: A.w - 22, h: A.h - chipH - noteH - 24 };
  const J = D.x + D.w * 0.42;
  const yMid = D.y + D.h * 0.55;
  const gapPx = Math.max(26, (s.eg / 3.3) * D.h * 0.62);
  const yC = yMid - gapPx / 2;
  const yV = yMid + gapPx / 2;
  const xr = D.x + D.w - (narrow ? 50 : 70);
  // Bänder
  g.save();
  g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.2 : 0.12);
  g.fillRect(D.x, D.y + 14, xr - D.x, yC - D.y - 14);
  g.fillStyle = withAlpha(th.series[1]!, th.dark ? 0.2 : 0.1);
  g.fillRect(D.x, yV, xr - D.x, D.y + D.h - yV);
  g.strokeStyle = th.text;
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(D.x, yC);
  g.lineTo(xr, yC);
  g.moveTo(D.x, yV);
  g.lineTo(xr, yV);
  g.stroke();
  // Übergang
  g.setLineDash([4, 4]);
  g.strokeStyle = withAlpha(th.text, 0.5);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(J, D.y + 14);
  g.lineTo(J, D.y + D.h);
  g.stroke();
  g.setLineDash([]);
  // Energieachse
  g.strokeStyle = withAlpha(th.text, 0.6);
  g.beginPath();
  g.moveTo(A.x + 10, D.y + D.h);
  g.lineTo(A.x + 10, D.y + 18);
  g.stroke();
  g.fillStyle = withAlpha(th.text, 0.6);
  g.beginPath();
  g.moveTo(A.x + 10, D.y + 12);
  g.lineTo(A.x + 6, D.y + 20);
  g.lineTo(A.x + 14, D.y + 20);
  g.closePath();
  g.fill();
  g.restore();
  label(v, A.w < 420 ? 'E' : T(v, 'Energie', 'energy'), A.x + 2, D.y + 2, { size: 11.5, color: th.muted });
  label(v, T(v, 'p-Seite (Löcher)', 'p side (holes)'), D.x + (J - D.x) / 2, D.y + 3, { size: 12, weight: 650, align: 'center' });
  label(v, T(v, 'n-Seite (Elektronen)', 'n side (electrons)'), J + (xr - J) / 2, D.y + 3, { size: 12, weight: 650, align: 'center' });
  label(v, T(v, 'Leitungsband', 'conduction band'), D.x + 6, yC - 10, { size: 11.5, color: th.muted, halo: true });
  label(v, T(v, 'Valenzband', 'valence band'), D.x + 6, narrow ? Math.min(yV + 32, D.y + D.h - 8) : yV + 12, { size: 11.5, color: th.muted, halo: true });
  // ruhende Elektronen (n) und Löcher (p)
  for (let i = 0; i < 3; i++) drawElectron(v, J + 34 + i * 26, yC - 8 - (i % 2) * 8, 5.5);
  for (let i = 0; i < 3; i++) {
    const hx = J - 34 - i * 26;
    const hy = yV + 9 + (i % 2) * 8;
    g.save();
    g.beginPath();
    g.arc(hx, hy, 5.5, 0, Math.PI * 2);
    g.strokeStyle = th.series[1]!;
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }
  // Elektron fällt über die Lücke
  const T0 = v.still ? 0.62 : (v.time % 3.2) / 3.2;
  let ex = J + 34;
  let ey = yC - 8;
  let photon = 0;
  if (T0 < 0.4) {
    ex = J + 34 - (34 / 0.4) * T0 * 0.97;
  } else if (T0 < 0.62) {
    ex = J + 1;
    ey = yC - 8 + ((yV + 9 - (yC - 8)) * (T0 - 0.4)) / 0.22;
  } else {
    ex = J + 1;
    ey = yV + 9;
    photon = Math.min(1, (T0 - 0.62) / 0.3);
  }
  drawElectron(v, ex, ey, 6.5);
  if (photon > 0 || v.still) {
    const len = (xr - J - 22) * Math.max(0.35, photon);
    drawPhoton(v, J + 12, yMid, J + 12 + len, yMid, col, { amp: 5, wave: Math.max(8, Math.min(28, lam / 25)), phase: v.still ? 0 : v.time * 8, dashed: !visible });
  }
  // Lückenpfeil und Beschriftung
  const gx = D.x + (J - D.x) * 0.5;
  g.save();
  g.strokeStyle = th.text;
  g.fillStyle = th.text;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(gx, yC + 4);
  g.lineTo(gx, yV - 4);
  g.stroke();
  for (const [yy, d] of [[yC + 2, 1], [yV - 2, -1]] as [number, number][]) {
    g.beginPath();
    g.moveTo(gx, yy);
    g.lineTo(gx - 4, yy + d * 8);
    g.lineTo(gx + 4, yy + d * 8);
    g.closePath();
    g.fill();
  }
  g.restore();
  const egText = `E_g = ${v.fmt.num(s.eg, 2)} eV`;
  // schmale Bühne (Handy): Beschriftung über die Photonenwelle legen statt darauf
  const egY = gx + 8 + measure(v, egText, 13, 700) > J + 10 ? yMid - 16 : yMid;
  label(v, egText, gx + 8, egY, { size: 13, weight: 700, halo: true });
  // LED-Leuchtfläche
  const px = xr + (D.x + D.w - xr) / 2 + 2;
  const pr = Math.min(24, (D.x + D.w - xr) / 2 - 2);
  const hg = g.createRadialGradient(px, yMid, 2, px, yMid, pr * 1.8);
  hg.addColorStop(0, withAlpha(col, visible ? 0.8 : 0.2));
  hg.addColorStop(1, withAlpha(col, 0));
  g.save();
  g.fillStyle = hg;
  g.beginPath();
  g.arc(px, yMid, pr * 1.8, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(px, yMid, pr, 0, Math.PI * 2);
  g.fillStyle = visible ? col : withAlpha(th.series[4]!, 0.4);
  g.fill();
  // Glanzlicht: Linse wirkt gewölbt
  const gl = g.createRadialGradient(px - pr * 0.35, yMid - pr * 0.4, 1, px, yMid, pr);
  gl.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  gl.addColorStop(0.35, 'rgba(255, 255, 255, 0.15)');
  gl.addColorStop(0.7, 'rgba(0, 0, 0, 0)');
  gl.addColorStop(1, 'rgba(0, 0, 0, 0.28)');
  g.fillStyle = gl;
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.5);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  if (!s.hideKey) {
    label(v, `${v.fmt.num(lam, 0)} nm`, px, yMid + pr + 14, { size: 12.5, weight: 700, align: 'center' });
    label(v, loc(v, colorName(lam)), px, yMid + pr + 29, { size: 12, align: 'center', color: th.muted });
  } else label(v, '? nm', px, yMid + pr + 14, { size: 12.5, weight: 700, align: 'center' });
  // Beispiele für Halbleiterstoffe
  const cy = A.y + A.h - noteH - chipH - 4;
  const cw = (A.w - 16) / LED_MATERIALS.length;
  const names = [T(v, 'rot', 'red'), T(v, 'grün', 'green'), T(v, 'blau', 'blue')];
  LED_MATERIALS.forEach((m, i) => {
    const sel = Math.abs(s.eg - m.gap) < 0.02;
    const rc: Rect = { x: A.x + i * (cw + 8), y: cy, w: cw, h: chipH };
    g.save();
    roundRect(g, rc.x, rc.y, rc.w, rc.h, 9);
    g.fillStyle = sel ? withAlpha(th.series[5]!, th.dark ? 0.26 : 0.12) : withAlpha(th.text, th.dark ? 0.06 : 0.035);
    g.fill();
    g.strokeStyle = sel ? th.series[5]! : withAlpha(th.text, 0.22);
    g.lineWidth = sel ? 2.2 : 1.1;
    g.stroke();
    const sc = s.hideKey ? th.muted : (wavelengthColor(ledWavelength(m.gap)) ?? th.text);
    g.beginPath();
    g.arc(rc.x + 13, rc.y + rc.h / 2, 5.5, 0, Math.PI * 2);
    g.fillStyle = sc;
    g.fill();
    g.restore();
    label(v, m.name, rc.x + 24, rc.y + rc.h / 2 - 7, { size: 12, weight: 650 });
    label(v, `${v.fmt.num(m.gap, 2)} eV`, rc.x + 24, rc.y + rc.h / 2 + 9, { size: 11.5, color: th.muted });
    v.hit(`eg:${m.gap}`, rc, s.hideKey ? `${m.name} ${v.fmt.num(m.gap, 2)} eV` : `${m.name} ${v.fmt.num(m.gap, 2)} eV ${names[i]}`);
  });
  paragraph(v, T(v, 'Weiße LED = blaue LED + gelber Leuchtstoff. Die Solarzelle ist die Umkehrung: Licht hinein, Strom heraus.', 'White LED = blue LED + yellow phosphor. The solar cell is the reverse: light in, current out.'), A.x, A.y + A.h - noteH + 4, A.w, { size: 12, color: th.muted, maxH: noteH });
}

/* ------------------------------------------------------------------ */
/* Seitenkarte                                                         */
/* ------------------------------------------------------------------ */

/** Text je Schritt der Leuchtstofflampe */
export function stepText(v: View, step: number): string {
  const de = [
    'Strom fließt: Elektronen fliegen durch das Gas im Rohr (Quecksilber und Argon).',
    'Ein Elektron stößt auf ein Quecksilberatom (Hg).',
    'Das Atom nimmt Energie auf: Eines seiner Elektronen springt auf eine höhere Stufe.',
    'Es fällt zurück und gibt die Energie als Photon ab: UV-Licht mit 254 nm. Das Auge sieht es nicht.',
    'Das UV-Photon trifft den Leuchtstoff an der Glaswand. Er sendet ein sichtbares Photon aus. Ein Teil der Energie wird Wärme.',
  ];
  const en = [
    'Current flows: electrons fly through the gas in the tube (mercury and argon).',
    'An electron hits a mercury atom (Hg).',
    'The atom takes up energy: one of its electrons jumps to a higher level.',
    'It falls back and gives the energy off as a photon: UV light of 254 nm. The eye cannot see it.',
    'The UV photon hits the phosphor on the glass wall. It emits a visible photon. Part of the energy becomes heat.',
  ];
  const i = Math.max(0, Math.min(4, step));
  return v.lang === 'de' ? de[i]! : en[i]!;
}

function drawSideCard(v: View, r: Rect, s: EntstehungState): void {
  const accent = v.th.series[5]!;
  card(v, r, accent);
  const f = v.fmt;
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  let y: number;
  if (s.part === 'draht') {
    y = cardTitle(v, r, T(v, 'Der Draht wird heiß', 'The wire gets hot'), accent);
    const K = filamentKelvin(s.cu);
    let t = T(
      v,
      `Je mehr Strom, desto stärker schwingen die Wolframatome. Der Draht glüht erst dunkelrot, dann orange, dann gelbweiß. Wolfram schmilzt erst bei ${f.num(TUNGSTEN_MELT, 0)} °C, verdampft aber schon darunter immer schneller. Darum betreibt man den Draht nur bei etwa 2700 bis 3000 K.`,
      `The more current, the more strongly the tungsten atoms vibrate. The wire glows first dark red, then orange, then yellowish white. Tungsten only melts at ${f.num(TUNGSTEN_MELT, 0)} °C, but it evaporates faster and faster even below that. So the wire is only run at about 2700 to 3000 K.`,
    );
    if (!s.simple) {
      const st = thermalStats(K);
      t += T(v, ` Bei ${f.num(K, 0)} K: Maximum der Strahlung bei ${f.num(wienPeak(K), 0)} nm, sichtbar nur etwa ${f.num(st.vis * 100, st.vis < 0.1 ? 1 : 0)} %.`, ` At ${f.num(K, 0)} K: maximum of the radiation at ${f.num(wienPeak(K), 0)} nm, only about ${f.num(st.vis * 100, st.vis < 0.1 ? 1 : 0)} % visible.`);
    }
    const eq = `W(s) + 2 ${formulaText('Br2')}(g) ⇌ ${formulaText('WBr4')}(g)`;
    y += paragraph(v, t, x0, y, w, { size: 13.5, maxH: Math.max(70, (bottom - y) * 0.6) }) + 8;
    if (y < bottom - 50) {
      label(v, T(v, 'Halogenlampe', 'Halogen lamp'), x0, y + 6, { size: 13.5, weight: 700 });
      y += 18;
      paragraph(v, T(v, `Verdampftes Wolfram bildet mit Brom ein Gas (${eq}, vereinfacht). Am heißen Draht zerfällt es wieder, das Wolfram setzt sich am Draht ab. So wird der Glaskolben nicht schwarz, und die Lampe hält länger. Der Draht wird trotzdem langsam dünner.`, `Evaporated tungsten forms a gas with bromine (${eq}, simplified). At the hot wire it breaks down again and the tungsten is deposited on the wire. So the glass bulb does not turn black and the lamp lasts longer. The wire still slowly gets thinner.`), x0, y, w, { size: 13, color: v.th.muted, maxH: bottom - y });
    }
    return;
  }
  if (s.part === 'leuchtstoff') {
    y = cardTitle(v, r, T(v, `Schritt ${s.step + 1} von ${STEP_COUNT}`, `Step ${s.step + 1} of ${STEP_COUNT}`), accent);
    y += paragraph(v, stepText(v, s.step), x0, y, w, { size: 14.5, weight: 600, maxH: Math.max(60, (bottom - y) * 0.6) }) + 8;
    if (!s.simple && !s.hideKey && y < bottom - 20) {
      const e = photonEnergy(UV_NM);
      const extra =
        s.step === 2 ? T(v, `Aufgenommene Energie: ${f.num(e, 2)} eV.`, `Energy taken up: ${f.num(e, 2)} eV.`) : s.step === 3 ? T(v, `E = h·c : λ = ${f.num(HC, 0)} eV·nm : ${UV_NM} nm = ${f.num(e, 2)} eV.`, `E = h·c ÷ λ = ${f.num(HC, 0)} eV·nm ÷ ${UV_NM} nm = ${f.num(e, 2)} eV.`) : s.step === 4 ? T(v, `${f.num(e, 2)} eV (UV) − ${f.num(photonEnergy(VIS_EX), 2)} eV (${VIS_EX} nm) = ${f.num(phosphorLoss(UV_NM, VIS_EX), 2)} eV Wärme.`, `${f.num(e, 2)} eV (UV) − ${f.num(photonEnergy(VIS_EX), 2)} eV (${VIS_EX} nm) = ${f.num(phosphorLoss(UV_NM, VIS_EX), 2)} eV heat.`) : '';
      if (extra) y += paragraph(v, extra, x0, y, w, { size: 13, color: v.th.muted, maxH: bottom - y - 4 }) + 6;
    }
    if (y < bottom - 16) paragraph(v, s.step < STEP_COUNT - 1 ? T(v, 'Weiter mit „Weiter“.', 'Continue with “Next”.') : T(v, 'Mit „Weiter“ beginnt es von vorn.', '“Next” starts again.'), x0, y, w, { size: 13, color: v.th.muted, maxH: bottom - y - 2 });
    return;
  }
  const lam = ledWavelength(s.eg);
  const cn = loc(v, colorName(lam));
  y = s.hideKey ? cardTitle(v, r, `E_g = ${f.num(s.eg, 2)} eV → ? nm`, accent, '? nm') : cardTitle(v, r, T(v, `${f.num(s.eg, 2)} eV → ${f.num(lam, 0)} nm: ${cn}`, `${f.num(s.eg, 2)} eV → ${f.num(lam, 0)} nm: ${cn}`), accent, `${f.num(lam, 0)} nm: ${cn}`);
  let t = T(
    v,
    'Im p-n-Übergang fallen Elektronen aus dem Leitungsband in ein „Loch“ im Valenzband. Die frei werdende Energie E_g geht als ein Photon weg. Die Bandlücke legt die Farbe fest, nicht gefärbter Kunststoff.',
    'In the p-n junction electrons fall from the conduction band into a “hole” in the valence band. The released energy E_g leaves as one photon. The band gap fixes the colour, not coloured plastic.',
  );
  if (!s.simple && !s.hideKey) t += T(v, ` λ = h·c : E_g = ${f.num(HC, 0)} eV·nm : ${f.num(s.eg, 2)} eV = ${f.num(lam, 0)} nm.`, ` λ = h·c ÷ E_g = ${f.num(HC, 0)} eV·nm ÷ ${f.num(s.eg, 2)} eV = ${f.num(lam, 0)} nm.`);
  if (lam < VIS_MIN && !s.hideKey) t += T(v, ' Das ist UV: Das Auge sieht nichts.', ' That is UV: the eye sees nothing.');
  paragraph(v, t, x0, y, w, { size: 14.5, maxH: bottom - y });
}
