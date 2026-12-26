/**
 * Versuchsaufbauten der Faraday-Gesetze: Labortisch, Elektrolysezelle
 * (Becherglas mit zwei Blechen), Belag, Gasbläschen, Gascoulometer
 * (zwei Messrohre), Blech auf der Waagschale.
 *
 * Netzgerät, Strommesser, Waage, Stoppuhr und Kabel kommen aus dem Kern
 * (`sim-core/chem/draw/devices.ts`). Fotos (Labortisch, Bleche) werden
 * benutzt, wenn sie da sind; Belag, Bläschen, Gas und Lösung sind immer
 * gezeichnet.
 */
import { roundRect, subText, withAlpha } from '../../../sim-core';
import { aqueousColor, drawBeaker, drawElectrode, drawLabelPill, glassColors, liquidColor, metalSurfaceColor, mixColor, type ChemTheme } from '../../../sim-core/chem';
import type { Product } from './model';
import type { Box } from './util';

export type Img = HTMLImageElement | null;

/** Kleine, wiederholbare Pseudozufallszahl 0 … 1 (für Bläschen und Kristalle). */
export function hash01(n: number): number {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/* ------------------------------------------------------------------ */
/* Labortisch                                                          */
/* ------------------------------------------------------------------ */

/** Labortisch: Foto (Tischplatte im unteren Viertel) oder gezeichnete Platte ab `base`. */
export function drawBench(g: CanvasRenderingContext2D, o: Box & { theme: ChemTheme; image: Img }, base: number): void {
  const t = o.theme;
  g.save();
  g.beginPath();
  g.rect(o.x, o.y, o.w, o.h);
  g.clip();
  if (o.image) {
    const scale = Math.max(o.w / o.image.width, (o.h * 1.05) / o.image.height);
    const iw = o.image.width * scale;
    const ih = o.image.height * scale;
    const top = Math.min(o.y, base + ih * 0.06 - ih * 0.75);
    g.globalAlpha = t.dark ? 0.55 : 0.9;
    g.drawImage(o.image, o.x + (o.w - iw) / 2, top, iw, ih);
  } else {
    const top = base - 4;
    const desk = mixColor(t.bg, t.muted, t.dark ? 0.2 : 0.12);
    const grad = g.createLinearGradient(0, top, 0, o.y + o.h);
    grad.addColorStop(0, mixColor(desk, t.bg, 0.4));
    grad.addColorStop(1, desk);
    g.fillStyle = grad;
    g.fillRect(o.x, top, o.w, o.y + o.h - top);
    g.strokeStyle = withAlpha(t.axis, 0.35);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(o.x, top + 0.5);
    g.lineTo(o.x + o.w, top + 0.5);
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Bleche und Belag                                                    */
/* ------------------------------------------------------------------ */

/** Oberflächenfarbe eines Metalls (Gold und Chrom ergänzt). */
export function metalColor(symbol: string, t: ChemTheme): string {
  if (symbol === 'Cr') return mixColor(t.muted, t.bg, 0.45);
  return metalSurfaceColor(symbol, t);
}

/** Blech von `top` bis `bottom` (Foto oder Zeichnung in Metallfarbe). */
export function drawPlate(g: CanvasRenderingContext2D, o: { x: number; top: number; bottom: number; w: number; metal: string; theme: ChemTheme; image: Img }): void {
  if (o.image) {
    g.drawImage(o.image, o.x - o.w / 2, o.top, o.w, o.bottom - o.top);
    return;
  }
  drawElectrode(g, { x: o.x, top: o.top, bottom: o.bottom, w: o.w, color: metalColor(o.metal, o.theme), theme: o.theme });
}

/**
 * Abgeschiedener Belag auf dem eingetauchten Teil eines Blechs: Dicke und
 * Deckkraft wachsen mit `amount` (0–1). Silber wächst in kleinen Kristallen.
 */
export function drawCoating(g: CanvasRenderingContext2D, o: { x: number; top: number; bottom: number; w: number; amount: number; metal: string; theme: ChemTheme }): void {
  const a = Math.max(0, Math.min(1, o.amount));
  if (a <= 0.001) return;
  const t = o.theme;
  const col = metalColor(o.metal, t);
  const th = 1 + a * Math.max(2, o.w * 0.3);
  g.save();
  g.fillStyle = withAlpha(col, 0.35 + 0.6 * a);
  roundRect(g, o.x - o.w / 2 - th, o.top, o.w + 2 * th, o.bottom - o.top + th, th);
  g.fill();
  if (o.metal === 'Ag') {
    g.fillStyle = mixColor(col, t.bg, 0.3);
    const n = Math.round(4 + a * 18);
    for (let i = 0; i < n; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const yy = o.top + (o.bottom - o.top) * hash01(i * 4.1 + 2);
      const r = (1 + 2.5 * hash01(i * 2.3)) * a;
      g.beginPath();
      g.arc(o.x + side * (o.w / 2 + th), yy, Math.max(0, r + 0.5), 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

/** Aufsteigende Gasbläschen an einer Elektrode; `rate` 0–1, `time` in s. */
export function drawBubbles(g: CanvasRenderingContext2D, o: { x: number; w: number; from: number; to: number; rate: number; time: number; theme: ChemTheme; seed: number }): void {
  if (o.rate <= 0.001 || o.from <= o.to) return;
  const t = o.theme;
  const n = Math.round(4 + 18 * Math.min(1, o.rate));
  const speed = 26 + 30 * Math.min(1, o.rate);
  const span = o.from - o.to;
  g.save();
  g.strokeStyle = withAlpha(t.text, t.dark ? 0.75 : 0.55);
  g.fillStyle = withAlpha(t.bg, 0.35);
  g.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    const phase = hash01(o.seed * 31 + i);
    const y = o.from - ((o.time * speed + phase * span) % span);
    const x = o.x + (hash01(o.seed * 17 + i * 3) - 0.5) * o.w * 1.6 + Math.sin(o.time * 4 + i) * 1.5;
    const r = 1.3 + 2 * hash01(o.seed * 13 + i * 7);
    g.beginPath();
    g.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Elektrolysezelle (Becherglas mit zwei Blechen)                      */
/* ------------------------------------------------------------------ */

export interface CellLayout {
  /** Mitte unten des Becherglases. */
  x: number;
  y: number;
  h: number;
  /** x der Kathode (links, Minuspol) und Anode (rechts). */
  cathodeX: number;
  anodeX: number;
  /** Oberkante der Bleche (Klemme) und Unterkante. */
  plateTop: number;
  plateBottom: number;
  /** Flüssigkeitsspiegel. */
  level: number;
  plateW: number;
}

export function cellLayout(o: Box): CellLayout {
  const h = Math.min(o.h * 0.62, o.w * 0.95);
  const x = o.x + o.w / 2;
  const y = o.y + o.h;
  const bw = h * 0.78;
  const level = y - h * 0.8 * 0.85;
  const plateW = Math.max(7, bw * 0.11);
  return { x, y, h, cathodeX: x - bw * 0.24, anodeX: x + bw * 0.24, plateTop: y - h - h * 0.28, plateBottom: y - h * 0.1, level, plateW };
}

export interface CellDrawOptions {
  theme: ChemTheme;
  /** Lösungsfarbe: Kupferlösung blau, sonst farblos. */
  tint: 'blue' | 'green' | 'none';
  cathode: { metal: string; image: Img; coating: number; coatMetal: string | null };
  anode: { metal: string; image: Img; dissolve: number };
  /** Gasbläschen an Kathode bzw. Anode (0–1). */
  bubblesCathode?: number;
  bubblesAnode?: number;
  time: number;
  /** Kathode fehlt (liegt auf der Waage). */
  cathodeOut?: boolean;
  /** Beschriftung unter dem Glas. */
  label?: string;
}

/** Becherglas mit Lösung und zwei Blechen; gibt die Klemmpunkte oben zurück. */
export function drawCell(g: CanvasRenderingContext2D, c: CellLayout, o: CellDrawOptions): { cathode: { x: number; y: number }; anode: { x: number; y: number } } {
  const t = o.theme;
  const liquid = o.tint === 'blue' ? aqueousColor('blue', 0.8, t) : o.tint === 'green' ? aqueousColor('green', 0.6, t) : liquidColor(t);
  drawBeaker(g, { x: c.x, y: c.y, h: c.h, theme: t, level: 0.85, liquid });
  const coatTop = c.level;
  if (!o.cathodeOut) {
    drawPlate(g, { x: c.cathodeX, top: c.plateTop, bottom: c.plateBottom, w: c.plateW, metal: o.cathode.metal, theme: t, image: o.cathode.image });
    if (o.cathode.coatMetal) drawCoating(g, { x: c.cathodeX, top: coatTop, bottom: c.plateBottom, w: c.plateW, amount: o.cathode.coating, metal: o.cathode.coatMetal, theme: t });
  }
  // Anode: löst sich im eingetauchten Teil (schmaler)
  const aw = c.plateW * (1 - 0.35 * Math.max(0, Math.min(1, o.anode.dissolve)));
  drawPlate(g, { x: c.anodeX, top: c.plateTop, bottom: coatTop, w: c.plateW, metal: o.anode.metal, theme: t, image: o.anode.image });
  drawPlate(g, { x: c.anodeX, top: coatTop, bottom: c.plateBottom, w: aw, metal: o.anode.metal, theme: t, image: o.anode.image });
  if (o.bubblesCathode && !o.cathodeOut) drawBubbles(g, { x: c.cathodeX, w: c.plateW, from: c.plateBottom, to: c.level + 2, rate: o.bubblesCathode, time: o.time, theme: t, seed: 1 });
  if (o.bubblesAnode) drawBubbles(g, { x: c.anodeX, w: c.plateW, from: c.plateBottom, to: c.level + 2, rate: o.bubblesAnode, time: o.time, theme: t, seed: 2 });
  // Klemmen
  const clamp = (x: number) => {
    g.save();
    g.fillStyle = mixColor(t.text, t.bg, t.dark ? 0.35 : 0.25);
    roundRect(g, x - c.plateW * 0.9, c.plateTop - 4, c.plateW * 1.8, 9, 2);
    g.fill();
    g.restore();
  };
  if (!o.cathodeOut) clamp(c.cathodeX);
  clamp(c.anodeX);
  if (o.label) drawLabelPill(g, t, o.label, c.x, c.y + 12, t.muted, 11.5);
  return { cathode: { x: c.cathodeX, y: c.plateTop - 4 }, anode: { x: c.anodeX, y: c.plateTop - 4 } };
}

/* ------------------------------------------------------------------ */
/* Blech auf der Waage                                                 */
/* ------------------------------------------------------------------ */

/** Blech liegt flach (leicht schräg von vorn) auf der Waagschale. */
export function drawPlateOnPan(g: CanvasRenderingContext2D, o: { pan: { x: number; y: number }; width: number; metal: string; coatMetal: string | null; coating: number; theme: ChemTheme }): void {
  const t = o.theme;
  const w = o.width * 0.62;
  const h = Math.max(5, o.width * 0.08);
  const x = o.pan.x - w / 2;
  const y = o.pan.y - h * 0.6;
  g.save();
  const base = metalColor(o.metal, t);
  const col = o.coatMetal && o.coating > 0.001 ? mixColor(base, metalColor(o.coatMetal, t), Math.min(1, 0.4 + 0.6 * o.coating)) : base;
  const grad = g.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, mixColor(col, '#ffffff', 0.35));
  grad.addColorStop(1, mixColor(col, '#000000', 0.25));
  g.fillStyle = grad;
  roundRect(g, x, y, w, h, 2);
  g.fill();
  g.strokeStyle = withAlpha(mixColor(col, '#000000', 0.5), 0.7);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Gascoulometer: zwei Messrohre über den Elektroden                   */
/* ------------------------------------------------------------------ */

export interface GasTubesLayout {
  left: number;
  right: number;
  /** Rohr: oben (geschlossen) und unten (offen, im Becken). */
  top: number;
  bottom: number;
  tube: number;
  /** Skala: y für 0 mL und für `capacity` mL. */
  y0: number;
  yFull: number;
  capacity: number;
  /** Becken (Wanne) unten. */
  basin: Box;
}

export function gasTubesLayout(o: Box, capacity = 100): GasTubesLayout {
  const tube = Math.max(16, Math.min(o.w * 0.12, 36));
  const mid = o.x + o.w / 2;
  const dx = Math.min(o.w * 0.24, tube * 2.4);
  const basinH = Math.max(40, o.h * 0.22);
  const basin = { x: mid - dx - tube * 2, y: o.y + o.h - basinH, w: 2 * dx + tube * 4, h: basinH };
  const top = o.y + 16;
  const bottom = basin.y + basinH * 0.75;
  const y0 = top + tube * 0.6;
  const yFull = y0 + (basin.y - y0) * 0.92;
  return { left: mid - dx, right: mid + dx, top, bottom, tube, y0, yFull, capacity, basin };
}

/**
 * Zwei unten offene Messrohre, mit Lösung gefüllt, in einer Wanne; Gas
 * (Volumen in mL) sammelt sich oben und drückt die Lösung nach unten.
 * Skala 0 … capacity mL von oben nach unten.
 */
export function drawGasTubes(
  g: CanvasRenderingContext2D,
  l: GasTubesLayout,
  o: { theme: ChemTheme; vLeft: number; vRight: number; labels: [string, string]; hideVolumes?: boolean; lang: 'de' | 'en' },
): void {
  const t = o.theme;
  const c = glassColors(t);
  const liquid = liquidColor(t);
  g.save();
  // Wanne
  g.fillStyle = withAlpha(liquid, 0.9);
  g.fillRect(l.basin.x + 2, l.basin.y + l.basin.h * 0.25, l.basin.w - 4, l.basin.h * 0.75 - 2);
  g.strokeStyle = c.edge;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(l.basin.x, l.basin.y);
  g.lineTo(l.basin.x, l.basin.y + l.basin.h);
  g.lineTo(l.basin.x + l.basin.w, l.basin.y + l.basin.h);
  g.lineTo(l.basin.x + l.basin.w, l.basin.y);
  g.stroke();
  const yOf = (v: number) => l.y0 + ((l.yFull - l.y0) * Math.min(l.capacity * 1.02, Math.max(0, v))) / l.capacity;
  for (const [x, v, label] of [[l.left, o.vLeft, o.labels[0]], [l.right, o.vRight, o.labels[1]]] as const) {
    const x0 = x - l.tube / 2;
    // Lösung im Rohr unter dem Gas
    const gasBottom = yOf(v);
    g.fillStyle = liquid;
    g.fillRect(x0 + 1.5, gasBottom, l.tube - 3, l.bottom - gasBottom);
    // Gas
    g.fillStyle = withAlpha(t.bg, 0.7);
    g.fillRect(x0 + 1.5, l.top + 2, l.tube - 3, Math.max(0, gasBottom - l.top - 2));
    // Glas
    g.fillStyle = withAlpha(c.fill, 0.5);
    tubePath(g, x0, l.top, l.tube, l.bottom - l.top);
    g.fill();
    g.strokeStyle = c.edge;
    g.lineWidth = 1.6;
    tubePath(g, x0, l.top, l.tube, l.bottom - l.top);
    g.stroke();
    // Skala: Teilstriche und Beschriftung passend zum Fassungsvermögen
    const major = scaleStep(l.capacity);
    const minor = major / 2;
    g.strokeStyle = withAlpha(t.text, 0.55);
    g.lineWidth = 1;
    for (let mL = 0; mL <= l.capacity + 1e-9; mL += minor) {
      const y = yOf(mL);
      const isMajor = Math.abs(mL / major - Math.round(mL / major)) < 1e-6;
      g.beginPath();
      g.moveTo(x0 + 2, y);
      g.lineTo(x0 + (isMajor ? l.tube * 0.45 : l.tube * 0.28), y);
      g.stroke();
      // eng: nur jede zweite Zahl, damit sich nichts überlappt
      const spread = ((l.yFull - l.y0) * major) / l.capacity;
      if (isMajor && x === l.left && (spread >= 12 || Math.round(mL / major) % 2 === 0)) subText(g, String(mL), x0 - 4, y, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'right', baseline: 'middle' });
    }
    // Meniskus
    g.strokeStyle = withAlpha(t.text, 0.6);
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x0 + 1.5, gasBottom);
    g.quadraticCurveTo(x, gasBottom + 3, x0 + l.tube - 1.5, gasBottom);
    g.stroke();
    subText(g, label, x, l.top - 10, { size: 11.5, family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 3 });
    if (!o.hideVolumes && v > 0.05) {
      const txt = `${(Math.round(v * 10) / 10).toFixed(1).replace('.', o.lang === 'de' ? ',' : '.')}\u00a0mL`;
      subText(g, txt, x + l.tube * 0.8, gasBottom, { size: 11, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle', halo: t.bg, haloWidth: 3 });
    }
  }
  subText(g, 'mL', l.left - l.tube / 2 - 4, l.y0 - 12, { size: 11, family: t.font, weight: 700, color: t.muted, align: 'right', baseline: 'middle' });
  g.restore();
}

/** Beschriftete Teilstriche der Messrohre (mL): etwa fünf bis zehn Stück. */
export function scaleStep(capacity: number): number {
  for (const step of [10, 20, 50, 100, 200, 500]) if (capacity / step <= 10) return step;
  return 1000;
}

/** Rohr mit runder Kuppe oben, unten offen (als Pfad). */
function tubePath(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const r = Math.max(0, w / 2);
  g.beginPath();
  g.moveTo(x, y + h);
  g.lineTo(x, y + r);
  g.arc(x + r, y + r, r, Math.PI, 0);
  g.lineTo(x + w, y + h);
}

/* ------------------------------------------------------------------ */
/* Kleine Zelle für die Reihenschaltung                                */
/* ------------------------------------------------------------------ */

/**
 * Kleine Zelle (Becherglas, Kathode links, Anode rechts) für das zweite
 * Gesetz. Gas-Zellen haben Platinbleche mit Bläschen; die Gasmenge zeigt
 * ein kleines Messrohr über der Kathode.
 */
export function drawSeriesCell(
  g: CanvasRenderingContext2D,
  c: CellLayout,
  o: { theme: ChemTheme; p: Product; amount: number; full: number; time: number; flowing: boolean; images: { plate: Img; pt: Img }; caption: string },
): { cathode: { x: number; y: number }; anode: { x: number; y: number } } {
  const t = o.theme;
  const k = o.full > 0 ? Math.min(1, o.amount / o.full) : 0;
  const tint = o.p.key === 'cu' ? 'blue' : o.p.key === 'ni' ? 'green' : 'none';
  const plateMetal = o.p.gas ? 'Pt' : o.p.formula;
  const r = drawCell(g, c, {
    theme: t,
    tint,
    cathode: { metal: o.p.gas ? 'Pt' : o.p.key === 'au' ? 'Pt' : o.p.formula, image: o.p.gas || o.p.key === 'au' ? o.images.pt : o.images.plate, coating: k, coatMetal: o.p.gas ? null : o.p.formula },
    anode: { metal: o.p.key === 'au' ? 'Pt' : plateMetal, image: o.p.gas || o.p.key === 'au' ? o.images.pt : o.images.plate, dissolve: o.p.gas || o.p.key === 'au' ? 0 : k * 0.6 },
    bubblesCathode: o.p.gas && o.flowing ? 0.6 : 0,
    bubblesAnode: (o.p.gas || o.p.key === 'au') && o.flowing ? 0.35 : 0,
    time: o.time,
  });
  drawLabelPill(g, t, o.caption, c.x, c.y + 13, t.muted, 11.5);
  return r;
}
