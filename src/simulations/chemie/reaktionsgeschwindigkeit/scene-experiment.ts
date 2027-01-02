/**
 * Ansicht „Versuch“: drei Schulversuche zur Reaktionsgeschwindigkeit.
 * Links das Labor (Kolbenprober, Waage bzw. Kreuz von oben gesehen) mit
 * Teilchen-Zoom, rechts Messkurve, Messwerttabelle und Gleichungen.
 * Ein Vergleichsversuch ändert genau einen Faktor.
 */
import { drawSyringePhoto } from './syringe-photo';
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { atomColor, drawDigitalBalance, drawLabBench, drawErlenmeyer, drawSphere, drawStopwatch, mixColor } from '../../../sim-core/chem';
import { axes, card, cardTitle, clipTo, dot, equationText, label, loc, measure, paragraph, polyline, table, ticks, wrap, type View } from './common';
import {
  controlledFactors,
  crossTime,
  C_CROSS,
  BALANCE_START,
  equationBalanced,
  EXP,
  finalValue,
  initialRate,
  ION_EQUATIONS,
  niceCeil,
  rgtFactor,
  sampleAt,
  type ExpSample,
  type ExpSetup,
  type Factor,
  type SeriesPoint,
} from './model';

export interface ExpView {
  a: ExpSetup;
  b: ExpSetup | null;
  curveA: ExpSample[];
  curveB: ExpSample[] | null;
  /** Länge der Zeitachse (s) */
  window: number;
  /** angezeigte Zeit (s) */
  t: number;
  running: boolean;
  factor: Factor;
  series: 'c' | 'T';
  seriesPts: SeriesPoint[];
  numbers: boolean;
  simple: boolean;
  /** Aufgabenmodus, noch nicht aufgedeckt: Endwert, Variablenkontrolle und Deutung verdecken */
  hide: boolean;
}

/** Bild als Gerätebild (Kern erwartet HTMLImageElement) */
function deviceImage(v: View, key: string): HTMLImageElement | null {
  return v.image(key) as HTMLImageElement | null;
}

/** Deckendes Schild hinter Schrift auf dem Labortisch */
function plate(v: View, x: number, y: number, w: number, h: number): void {
  v.g.save();
  v.g.fillStyle = withAlpha(v.th.bg, 0.94);
  roundRect(v.g, x, y, w, h, 5);
  v.g.fill();
  v.g.restore();
}

/** Pseudozufall aus einer Zahl (für feste Teilchenlagen) */
function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Beschriftung eines Ansatzes: „1 mol/L · 20 °C · Band“ */
export function setupText(v: View, s: ExpSetup): string {
  const info = EXP[s.exp];
  const parts = [`${v.fmt.num(s.c, s.exp === 'thio' ? 2 : 2)} mol/L`, `${v.fmt.num(s.T, 0)} °C`];
  if (info.grains) parts.push(loc(v, info.grains[['grob', 'mittel', 'fein'].indexOf(s.grain)]!));
  if (s.exp === 'mg') parts.push(`${v.fmt.num(s.m, 2)} g Mg`);
  return parts.join(' · ');
}

/** Einheit und Name der Messgröße */
function quantity(v: View, s: ExpSetup): { name: string; unit: string; digits: number } {
  if (s.exp === 'mg') return { name: v.tr('qVolume'), unit: 'mL', digits: 1 };
  if (s.exp === 'marmor') return { name: v.tr('qMass'), unit: 'g', digits: 3 };
  return { name: 'c(S)', unit: 'mol/L', digits: 4 };
}

export function drawExperiment(v: View, r: Rect, s: ExpView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  // gestapelt: die Datenkarte bekommt, was Tabelle und Texte brauchen; reicht die Höhe nicht für Labor (mindestens 220)
  // und ein Diagramm von 80, entfällt am Handy das Diagramm (die Messwerte stehen in der Tabelle)
  const below = s.a.exp === 'thio' ? 0 : curveInfo(v, r.w - 2 * pad, s).belowH;
  const cap = Math.min(s.a.exp === 'thio' ? 330 : s.b ? 420 : 250, Math.round(r.h * (s.b ? 0.55 : 0.46)));
  const withPlot = r.h - 3 * pad - (40 + 80 + 8 + below);
  const labH = narrow ? (s.a.exp === 'thio' ? cap : withPlot >= 220 || !below ? Math.max(150, Math.min(cap, withPlot)) : Math.max(150, Math.min(cap, r.h - 3 * pad - (40 + below)))) : r.h - 2 * pad;
  const labW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.5);
  const lab: Rect = { x: pad, y: pad, w: labW, h: labH };
  const data: Rect = narrow ? { x: pad, y: lab.y + lab.h + pad, w: r.w - 2 * pad, h: r.h - lab.h - 3 * pad } : { x: lab.x + lab.w + pad, y: pad, w: r.w - lab.w - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, lab, () => drawLab(v, lab, s));
  clipTo(v, data, () => (s.a.exp === 'thio' ? drawSeriesData(v, data, s) : drawCurveData(v, data, s)));
}

/* ---------------- Labor ---------------- */

function drawLab(v: View, r: Rect, s: ExpView): void {
  const g = v.g;
  card(v, r, v.th.series[3]);
  // lange Namen werden kleiner, damit die Stoppuhr sie nicht verdeckt
  const title = loc(v, EXP[s.a.exp].name);
  const room = r.w - 22 - Math.min(58, r.w * 0.12) - 18;
  let size = 14;
  while (size > 11 && measure(v, title, size, 650) > room) size -= 0.5;
  const y0 = cardTitle(v, r, size === 14 ? title : '', v.th.series[3]);
  if (size < 14) label(v, title, r.x + 22, r.y + 21, { size, weight: 650 });
  const inner: Rect = { x: r.x + 10, y: y0 + 4, w: r.w - 20, h: r.y + r.h - y0 - 14 };
  if (s.a.exp === 'thio') {
    // Stoppuhr oben rechts
    const sw = Math.min(58, r.w * 0.12);
    drawStopwatch(g, { x: r.x + r.w - sw - 12, y: r.y + 8, w: sw, h: sw * 1.17, theme: v.th, image: deviceImage(v, 'stopwatch'), seconds: s.t, running: s.running, time: v.time });
    drawCrossRow(v, inner, s);
    return;
  }
  const rows = s.b ? [s.a, s.b] : [s.a];
  const rowH = inner.h / rows.length;
  const top = inner.y;
  // Labortisch hinter dem Aufbau (ein Ansatz); die Tischkante liegt unter den Geräten
  if (rows.length === 1) {
    g.save();
    roundRect(g, r.x + 1, inner.y - 4, r.w - 2, r.y + r.h - inner.y + 3, 9);
    g.clip();
    drawLabBench(g, { x: r.x + 1, y: inner.y - 4, w: r.w - 2, h: r.y + r.h - inner.y + 4, top: r.y + r.h - 30, theme: v.th, image: deviceImage(v, 'bench') });
    g.restore();
  }
  // Stoppuhr oben rechts
  const sw = Math.min(58, r.w * 0.12);
  drawStopwatch(g, { x: r.x + r.w - sw - 12, y: r.y + 8, w: sw, h: sw * 1.17, theme: v.th, image: deviceImage(v, 'stopwatch'), seconds: s.t, running: s.running, time: v.time });
  rows.forEach((setup, i) => {
    const rr: Rect = { x: inner.x, y: top + i * rowH, w: inner.w, h: rowH };
    const curve = i === 0 ? s.curveA : s.curveB!;
    const c = sampleAt(curve, s.t, (p) => p.c);
    const x = sampleAt(curve, s.t, (p) => p.x);
    const color = i === 0 ? v.th.series[0]! : v.th.series[3]!;
    // Kopfzeile des Ansatzes
    g.save();
    g.fillStyle = color;
    roundRect(g, rr.x, rr.y + 2, 22, 18, 5);
    g.fill();
    g.restore();
    label(v, i === 0 ? 'A' : 'B', rr.x + 11, rr.y + 11.5, { size: 12, weight: 700, align: 'center', color: v.th.dark ? '#0b1018' : '#ffffff' });
    plate(v, rr.x + 26, rr.y + 2, measure(v, setupText(v, setup), 12, 600) + 8, 18);
    label(v, setupText(v, setup), rr.x + 30, rr.y + 11.5, { size: 12, weight: 600 });
    const body: Rect = { x: rr.x, y: rr.y + 24, w: rr.w, h: rr.h - (rows.length === 1 ? 46 : 28) };
    const tall = rows.length === 1 && body.h > 215;
    const zoomR = Math.min(body.h * (rows.length === 1 && !tall ? 0.29 : 0.42), body.w * (tall ? 0.17 : 0.15), 62);
    const rate = rateNow(curve, s.t, s.window);
    const solid = setup.exp === 'mg' ? Math.max(0, 1 - x / Math.max(1e-9, finalValue(setup))) : 1;
    if (setup.exp === 'mg') {
      // Kolbenprober oben über die ganze Breite, Zoom unten rechts
      drawMgSetup(v, body, setup, x, rate, 2 * zoomR + 16, tall);
      drawZoom(v, body.x + body.w - zoomR - 6, body.y + body.h - zoomR - (rows.length === 1 ? 24 : 14), zoomR, setup, c, rate, i, solid);
    } else {
      drawMarbleSetup(v, { x: body.x, y: body.y, w: body.w - 2 * zoomR - 16, h: body.h }, setup, x, rate);
      drawZoom(v, body.x + body.w - zoomR - 6, body.y + body.h / 2, zoomR, setup, c, rate, i, solid);
    }
    if (i === 0 && rows.length > 1) {
      g.save();
      g.strokeStyle = v.th.grid;
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(rr.x, rr.y + rr.h - 2);
      g.lineTo(rr.x + rr.w, rr.y + rr.h - 2);
      g.stroke();
      g.restore();
    }
  });
}

/** Momentane Geschwindigkeit relativ zur größten Anfangsgeschwindigkeit (0…1) für Blasen */
function rateNow(curve: readonly ExpSample[], t: number, window: number): number {
  const dt = window / 120;
  const x1 = sampleAt(curve, Math.max(0, t - dt), (p) => p.x);
  const x2 = sampleAt(curve, t + dt, (p) => p.x);
  const x0 = sampleAt(curve, 0, (p) => p.x);
  const xd = sampleAt(curve, 2 * dt, (p) => p.x);
  const r0 = Math.max(1e-12, xd - x0);
  return t <= 0 ? 0 : Math.max(0, Math.min(1.5, (x2 - x1) / r0));
}

function bubbles(v: View, x: number, y: number, w: number, top: number, rate: number, seed: number): void {
  const g = v.g;
  const n = Math.round(Math.min(14, rate * 10));
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.25 : 0.6);
  g.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    const ph = (hash(seed + i) + v.time * (0.6 + hash(seed + i * 3) * 0.6)) % 1;
    const bx = x + (hash(seed + i * 7) - 0.5) * w + Math.sin(v.time * 3 + i) * 2;
    const by = y - ph * (y - top);
    const br = 1.5 + hash(seed + i * 11) * 2.5;
    g.beginPath();
    g.arc(bx, by, br, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/** Magnesium in Salzsäure, Gas in den Kolbenprober */
function drawMgSetup(v: View, r: Rect, s: ExpSetup, vol: number, rate: number, zoomW: number, tall: boolean): void {
  const g = v.g;
  // hohe Fläche: Kolben groß, der Kolbenprober liegt darüber
  // niedrige Zeile (zwei Ansätze): Kolbenprober kürzer, damit seine Skala unter der Kopfzeile bleibt
  const wMax = tall ? Infinity : Math.max(110, r.h * 2);
  const scaleTop = tall ? 0 : Math.min(wMax, r.w) * 0.07 + 17;
  const fh = tall ? Math.min(r.h - 68, (r.w - zoomW) * 0.95, 250) : Math.min(r.h * 0.78, r.h - scaleTop, (r.w - zoomW) * 0.5, 210);
  const fx = r.x + fh * 0.48 + 6;
  const fy = r.y + r.h - 4;
  const liquid = mixColor(v.th.series[5]!, v.th.bg, v.th.dark ? 0.35 : 0.6);
  drawErlenmeyer(g, { x: fx, y: fy, h: fh, theme: v.th, level: 0.72, liquid, marks: false });
  // Magnesium am Boden (schrumpft)
  const frac = Math.max(0, 1 - vol / Math.max(1e-9, finalValue(s)));
  const mgColor = atomColor(v.colors, 'Mg');
  g.save();
  g.fillStyle = mixColor(mgColor, '#9aa3ad', 0.5);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1;
  const base = fy - 6;
  if (s.grain === 'grob') {
    const len = fh * 0.42 * Math.sqrt(frac) * (s.m / 0.05) ** 0.5;
    if (len > 1) {
      roundRect(g, fx - len / 2, base - 4, len, 4, 2);
      g.fill();
      g.stroke();
    }
  } else {
    const n = s.grain === 'mittel' ? 9 : 40;
    for (let i = 0; i < n; i++) {
      const rr = (s.grain === 'mittel' ? 3.2 : 1.3) * Math.sqrt(frac) * (s.m / 0.05) ** 0.33;
      if (rr < 0.4) continue;
      g.beginPath();
      g.arc(fx + (hash(i + 1) - 0.5) * fh * 0.55, base - rr - hash(i + 9) * 3, rr, 0, Math.PI * 2);
      g.fill();
      if (s.grain === 'mittel') g.stroke();
    }
  }
  g.restore();
  bubbles(v, fx, base - 4, fh * 0.45, fy - fh * 0.72 * 0.55 + 4, rate, 3);
  // Stopfen und Schlauch zum Kolbenprober
  const neckTop = fy - fh;
  const stopperW = Math.max(10, fh * 0.15);
  g.save();
  g.fillStyle = mixColor(v.th.series[3]!, v.th.bg, v.th.dark ? 0.35 : 0.1);
  roundRect(g, fx - stopperW * 0.9, neckTop - 6, stopperW * 1.8, 14, 3);
  g.fill();
  g.restore();
  const syX = tall ? fx + 22 : fx + fh * 0.55;
  const syW = Math.min(wMax, Math.max(80, r.x + r.w - syX - 4));
  const syH = Math.max(16, Math.min(26, fh * 0.18));
  const syY = Math.max(r.y + (tall ? syH + 6 : scaleTop), neckTop - (tall ? 34 : 18));
  g.save();
  g.strokeStyle = mixColor(v.th.text, v.th.bg, 0.45);
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(fx, neckTop - 6);
  g.lineTo(fx, syY);
  g.lineTo(syX, syY);
  g.stroke();
  g.restore();
  drawSyringe(v, syX, syY, syW, syH, vol);
}

/** Kolbenprober (100 mL) waagerecht, Gasfüllung bis zur Kolbenstellung */
function drawSyringe(v: View, x: number, cy: number, w: number, h0: number, vol: number): void {
  const g = v.g;
  const cylW = w * 0.74;
  const frac = Math.max(0, Math.min(1, vol / 100));
  const img = v.image('syringe');
  // Mit Foto bestimmt dessen Seitenverhältnis die Höhe des Glaskörpers
  const h = img ? drawSyringePhoto(g, img, x, cy, cylW) : h0;
  const top = cy - h / 2;
  if (!img) {
    g.save();
    g.fillStyle = withAlpha(mixColor(v.th.series[5]!, v.th.bg, 0.6), v.th.dark ? 0.25 : 0.35);
    roundRect(g, x, top, cylW, h, h * 0.3);
    g.fill();
    g.strokeStyle = withAlpha(v.th.axis, 0.8);
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
  }
  // Gas
  g.save();
  g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.3 : 0.22);
  g.fillRect(x + 3, top + 3, (cylW - 6) * frac, h - 6);
  // Kolben und Stange
  const px = x + 3 + (cylW - 6) * frac;
  g.fillStyle = mixColor(v.th.text, v.th.bg, 0.35);
  g.fillRect(px, top + 2, 5, h - 4);
  g.strokeStyle = mixColor(v.th.text, v.th.bg, 0.35);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(px + 5, cy);
  g.lineTo(Math.min(x + w, px + cylW * 0.55), cy);
  g.stroke();
  g.fillRect(Math.min(x + w, px + cylW * 0.55) - 3, cy - h * 0.35, 6, h * 0.7);
  // Teilung (gezeichnet)
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 1;
  for (let k = 0; k <= 10; k++) {
    const tx = x + 3 + ((cylW - 6) * k) / 10;
    g.beginPath();
    g.moveTo(tx, top);
    g.lineTo(tx, top + (k % 2 === 0 ? 7 : 4));
    g.stroke();
  }
  g.restore();
  plate(v, x - 6, top - 16, cylW + 28, 15);
  for (let k = 0; k <= 100; k += 20) label(v, String(k), x + 3 + ((cylW - 6) * k) / 100, top - 8, { size: 11, align: 'center', color: v.th.muted });
  label(v, 'mL', x + cylW + 4, top - 8, { size: 11, color: v.th.muted });
}

/** Marmor in Salzsäure auf der Waage */
function drawMarbleSetup(v: View, r: Rect, s: ExpSetup, dm: number, rate: number): void {
  const g = v.g;
  // hohe Fläche (ein Versuch): Waage und Kolben größer
  const big = r.h > 215;
  const bw = big ? Math.min(r.w * 0.85, (r.h - 10) * 1.5, 280) : Math.min(r.w * 0.62, (r.h - 10) * 2.2, 230);
  const bh = bw / 2;
  const bx = r.x + (r.w - bw) / 2;
  const by = r.y + r.h - bh - 4;
  const mass = BALANCE_START - dm;
  const res = drawDigitalBalance(g, { x: bx, y: by, w: bw, h: bh, theme: v.th, image: deviceImage(v, 'balance'), value: `${v.fmt.num(mass, 2)} g` });
  const fh = Math.min(r.h - bh * 0.85 - 6, bw * (big ? 0.8 : 0.62));
  const fx = res.pan.x;
  const fy = res.pan.y + 2;
  const liquid = mixColor(v.th.series[5]!, v.th.bg, v.th.dark ? 0.35 : 0.6);
  drawErlenmeyer(g, { x: fx, y: fy, h: fh, theme: v.th, level: 0.7, liquid, marks: false });
  // Watte im Hals
  g.save();
  g.fillStyle = v.th.dark ? '#d9d9d9' : '#ffffff';
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  const neck = Math.max(4, fh * 0.8 * 0.15);
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.arc(fx + (i - 1.5) * neck * 0.6, fy - fh - 2 + (i % 2) * 3, neck * 0.55, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
  // Marmor (im Überschuss)
  g.save();
  g.fillStyle = v.th.dark ? '#cfd3d6' : '#eef0f1';
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 1;
  const n = s.grain === 'grob' ? 3 : s.grain === 'mittel' ? 10 : 34;
  const size = s.grain === 'grob' ? fh * 0.09 : s.grain === 'mittel' ? fh * 0.04 : fh * 0.016;
  for (let i = 0; i < n; i++) {
    const cx = fx + (hash(i + 4) - 0.5) * fh * 0.55;
    const cy = fy - 5 - size - hash(i + 13) * size * 0.6;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const rr = size * (0.75 + hash(i * 7 + k) * 0.4);
      const px = cx + Math.cos(a) * rr * 1.2;
      const py = cy + Math.sin(a) * rr * 0.8;
      if (k === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
  bubbles(v, fx, fy - 6, fh * 0.45, fy - fh * 0.55 * 0.7 + 4, rate, 8);
}

/** Teilchen-Zoom an der Oberfläche */
function drawZoom(v: View, cx: number, cy: number, R: number, s: ExpSetup, c: number, rate: number, seed: number, solid: number): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fillStyle = mixColor(v.th.series[5]!, v.th.bg, v.th.dark ? 0.82 : 0.88);
  g.fill();
  g.clip();
  const pr = Math.max(3, R * 0.1);
  const solidColor = s.exp === 'mg' ? mixColor(atomColor(v.colors, 'Mg'), '#9aa3ad', 0.4) : v.th.dark ? '#cfd3d6' : '#e4e7ea';
  // Oberfläche unten (Zerteilungsgrad: nur die Oberfläche ist zugänglich)
  const rowsY = [cy + R * 0.78, cy + R * 0.55];
  // Magnesium wird verbraucht: Die Oberfläche lichtet sich (Anteil solid)
  let n = 0;
  for (const [k, yy] of rowsY.entries()) {
    for (let x = cx - R; x <= cx + R; x += pr * 2.05, n++) {
      if (hash(n * 3 + 1) > solid) continue;
      drawSphere(g, x + (k % 2) * pr, yy, pr, solidColor, { dark: v.th.dark });
    }
  }
  // Säureteilchen (H₃O⁺), Anzahl nach Konzentration
  const acid = s.exp === 'mg' || s.exp === 'marmor' ? Math.round(Math.min(16, c * 6)) : 0;
  const ox = atomColor(v.colors, 'O');
  for (let i = 0; i < acid; i++) {
    const ph = v.time * (0.25 + hash(seed * 31 + i) * 0.3);
    const x = cx + Math.sin(ph * 2 + i * 1.7) * R * 0.75 * hash(i + 2) + (hash(i + 5) - 0.5) * R * 0.5;
    const y = cy - R * 0.1 + Math.cos(ph * 1.6 + i) * R * 0.45 * hash(i + 3);
    drawSphere(g, x, y, pr * 0.75, ox, { dark: v.th.dark });
    label(v, '+', x + pr * 0.75, y - pr * 0.7, { size: 11, weight: 700, color: v.th.text });
  }
  // Gasteilchen steigen auf
  const gas = solid > 0.01 ? Math.round(Math.min(6, rate * 5)) : 0;
  const gasColor = s.exp === 'mg' ? atomColor(v.colors, 'H') : atomColor(v.colors, 'C');
  for (let i = 0; i < gas; i++) {
    const ph = (hash(seed * 17 + i * 5) + v.time * 0.35) % 1;
    const x = cx + (hash(i * 13 + seed) - 0.5) * R * 1.3;
    const y = rowsY[1]! - pr - ph * R * 1.6;
    if (s.exp === 'mg') {
      drawSphere(g, x - pr * 0.45, y, pr * 0.6, gasColor, { dark: v.th.dark });
      drawSphere(g, x + pr * 0.45, y, pr * 0.6, gasColor, { dark: v.th.dark });
    } else {
      // CO₂: O=C=O
      drawSphere(g, x - pr * 0.85, y, pr * 0.55, ox, { dark: v.th.dark });
      drawSphere(g, x + pr * 0.85, y, pr * 0.55, ox, { dark: v.th.dark });
      drawSphere(g, x, y, pr * 0.6, gasColor, { dark: v.th.dark });
    }
  }
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(v.th.axis, 0.8);
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  // Beschriftung nicht über den rechten Rand der Karte hinausschieben
  const zoomText = v.tr('zoomAcid', { n: acid });
  const zw = measure(v, zoomText, 11);
  const zx = Math.min(cx, cx + R + 6 - zw / 2);
  plate(v, zx - zw / 2 - 5, cy + R + 2, zw + 10, 16);
  label(v, zoomText, zx, cy + R + 10, { size: 11, align: 'center', color: v.th.muted });
}

/** Kreuz-Versuch: fünf Bechergläser von oben über einem Kreuz (Messreihe) */
function drawCrossRow(v: View, r: Rect, s: ExpView): void {
  const g = v.g;
  const n = s.seriesPts.length;
  const narrow = r.w < 420;
  const cols = narrow ? 3 : n;
  const rowsN = Math.ceil(n / cols);
  const cellW = r.w / cols;
  const cellH = Math.min((r.h - 62) / rowsN, cellW + 40);
  const size = Math.min(cellW - 14, cellH - 44);
  s.seriesPts.forEach((p, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = r.x + cellW * (col + 0.5);
    const top = r.y + 22 + row * cellH;
    // Papier mit Kreuz
    const px = cx - size / 2;
    g.save();
    g.fillStyle = v.th.dark ? '#e9e6df' : '#ffffff';
    g.strokeStyle = withAlpha(v.th.text, 0.3);
    roundRect(g, px, top, size, size, 4);
    g.fill();
    g.stroke();
    g.strokeStyle = '#1b1b1b';
    g.lineWidth = Math.max(3, size * 0.06);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(px + size * 0.25, top + size * 0.25);
    g.lineTo(px + size * 0.75, top + size * 0.75);
    g.moveTo(px + size * 0.75, top + size * 0.25);
    g.lineTo(px + size * 0.25, top + size * 0.75);
    g.stroke();
    // Becherglas von oben, Trübung durch Schwefel
    const k = crossTime(p.c, p.T);
    // c(S) = c₀·(1 − e^(−k·t)), k so, dass c(S) zur Zeit t_x die Schwelle erreicht
    const rateK = -Math.log(1 - C_CROSS / p.c) / Math.max(1e-9, k);
    const cS = p.c * (1 - Math.exp(-rateK * s.t));
    const turb = Math.min(1, cS / C_CROSS);
    g.beginPath();
    g.arc(cx, top + size / 2, size * 0.44, 0, Math.PI * 2);
    g.fillStyle = `rgba(236, 226, 160, ${0.04 + 0.93 * turb ** 1.3})`;
    g.fill();
    g.strokeStyle = withAlpha(v.th.axis, 0.9);
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    const gone = s.t >= k;
    label(v, s.series === 'c' ? `${v.fmt.num(p.c, 2)} mol/L` : `${v.fmt.num(p.T, 0)} °C`, cx, top + size + 12, { size: 11.5, weight: 650, align: 'center' });
    label(v, gone ? `${v.fmt.num(k, 1)} s ✓` : '…', cx, top + size + 28, { size: 11.5, align: 'center', color: gone ? v.th.series[2] : v.th.muted });
  });
  const fixedText = s.series === 'c' ? v.tr('seriesFixedT', { T: v.fmt.num(s.a.T, 0) }) : v.tr('seriesFixedC', { c: v.fmt.num(s.a.c, 2) });
  paragraph(v, `${v.tr('crossHint')} ${fixedText}`, r.x + 4, r.y + r.h - 50, r.w - 8, { size: 11.5, color: v.th.muted, maxLines: 3, whole: true });
}

/* ---------------- Messwerte ---------------- */

/** Texte und Platzbedarf unter dem Diagramm (Gleichungen, Tabelle, Endwert, Geschwindigkeit, Erklärung); Schrift 11 px */
function curveInfo(v: View, cardW: number, s: ExpView): { notes: { t: string; color?: string; weight?: number }[]; noteText: string; narrowTable: boolean; tableW: number; tw: number; belowH: number } {
  const q = quantity(v, s.a);
  const w = cardW - 28;
  const finals = [finalValue(s.a), s.b ? finalValue(s.b) : 0];
  const rate = (setup: ExpSetup) => v.fmt.num(initialRate(setup), s.a.exp === 'marmor' ? 4 : 2);
  const unitRate = s.a.exp === 'mg' ? 'mL/s' : 'g/s';
  const notes: { t: string; color?: string; weight?: number }[] = [];
  if (s.numbers) {
    notes.push({ t: v.tr('finalVal', { a: v.fmt.num(finals[0]!, q.digits), u: q.unit }) + (s.b ? ` ${v.tr(Math.abs(finals[0]! - finals[1]!) < 1e-9 ? 'finalSame' : 'finalDiff', { b: v.fmt.num(finals[1]!, q.digits), u: q.unit })}` : '') });
    notes.push({ t: v.tr('initRate', { a: rate(s.a), u: unitRate }) + (s.b ? ` ${v.tr('initRateB', { b: rate(s.b), u: unitRate, f: v.fmt.num(initialRate(s.b) / initialRate(s.a), 2) })}` : '') });
  }
  if (s.b && !s.hide) {
    const kept = controlledFactors(s.a, s.b);
    const same = kept.map((k) => v.tr(`fac_${k}`)).join(', ');
    // B mit demselben Wert wie A: nichts geändert
    const changed = (kept as string[]).includes(s.factor) ? 'none' : s.factor;
    notes.push({ t: v.tr('controlled', { changed: v.tr(`fac_${changed}`), same }), color: v.th.series[2], weight: 600 });
    if (s.factor === 'T' && s.numbers) notes.push({ t: v.tr('rgtLine', { T: v.fmt.num(s.a.T, 0), f: v.fmt.num(rgtFactor(EXP[s.a.exp].ea, s.a.T), 2), ea: v.fmt.num(EXP[s.a.exp].ea, 0) }), color: v.th.muted });
  }
  const noteText = v.tr(`note_${s.a.exp}`);
  const narrowTable = cardW < 340;
  const tableW = narrowTable ? w : Math.min(w * 0.42, 230);
  const tw = narrowTable ? w : w - tableW - 14;
  // schmal: Tabelle liegend (Zeit in der Kopfzeile), sonst stehend
  const tableH = narrowTable ? (s.b ? 3 : 2) * 17 + 4 : 7 * 17 + 4;
  const textsH = notes.reduce((a, n) => a + wrap(v, n.t, tw, 11, n.weight ?? 400).length * 15 + 3, 0) + wrap(v, noteText, tw, 11).length * 15 + 2;
  const colH = narrowTable ? tableH + 8 + textsH : Math.max(tableH, textsH);
  const belowH = 20 + (s.simple ? 0 : 20) + 4 + colH + 10;
  return { notes, noteText, narrowTable, tableW, tw, belowH };
}

function drawCurveData(v: View, r: Rect, s: ExpView): void {
  card(v, r, v.th.series[0]);
  const q = quantity(v, s.a);
  let y = cardTitle(v, r, v.tr('curveTitle', { q: q.name }), v.th.series[0]);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const finals = [finalValue(s.a), s.b ? finalValue(s.b) : 0];
  const yMax = niceCeil(Math.max(...finals) * 1.1);
  const { notes, noteText, narrowTable, tableW, tw, belowH } = curveInfo(v, r.w, s);
  const plotH = Math.min(r.h * 0.42, 230, r.y + r.h - y - 8 - belowH);
  // zu wenig Höhe (Handy, Vergleich mit Zahlen): kein Diagramm, die Texte gehen vor; die Messwerte stehen in der Tabelle
  const showPlot = plotH >= 80;
  if (showPlot) {
  const ax = axes(v, { x: x0 - 4, y, w: w + 4, h: plotH }, {
    x1: s.window,
    y1: yMax,
    xTicks: ticks(s.window, 5),
    yTicks: ticks(yMax, 4),
    xLabel: 't in s',
    yLabel: `${q.name} in ${q.unit}`,
    yFmt: (val) => v.fmt.num(val, yMax < 2 ? 1 : 0),
  });
  const curves: [readonly ExpSample[], string][] = [[s.curveA, v.th.series[0]!]];
  if (s.curveB) curves.push([s.curveB, v.th.series[3]!]);
  for (const [curve, color] of curves) {
    const pts = curve.filter((p) => p.t <= s.t + 1e-9).map((p) => [p.t, p.x] as [number, number]);
    if (pts.length && pts[pts.length - 1]![0] < s.t) pts.push([s.t, sampleAt(curve, s.t, (p) => p.x)]);
    polyline(v, ax, pts, color, { width: 2.6 });
    // Messpunkte in gleichen Abständen
    for (let k = 0; k <= 10; k++) {
      const tk = (s.window * k) / 10;
      if (tk > s.t + 1e-9) break;
      dot(v, ax.X(tk), ax.Y(sampleAt(curve, tk, (p) => p.x)), color, 3.2);
    }
  }
  // Endwert als gestrichelte Linie
  if (!s.simple && !s.hide) {
    const g = v.g;
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(ax.left, ax.Y(finals[0]!));
    g.lineTo(ax.right, ax.Y(finals[0]!));
    g.stroke();
    g.restore();
    label(v, v.tr('finalLine'), ax.right - 4, ax.Y(finals[0]!) - 9, { size: 11, align: 'right', color: v.th.muted, halo: true });
  }
  }
  if (showPlot) y += plotH + 8;
  // Gleichungen über die ganze Breite
  const fit = (text: string, size: number, room: number) => {
    let sz = size;
    while (sz > 10 && measure(v, text, sz, 600) > room) sz -= 0.5;
    return sz;
  };
  const eq = equationText(EXP[s.a.exp].equation);
  label(v, `${eq}  ${equationBalanced(EXP[s.a.exp].equation) ? '✓' : ''}`, x0, y + 8, { size: fit(eq, 13, w - 20), weight: 600 });
  y += 20;
  if (!s.simple) {
    const ion = equationText(ION_EQUATIONS[s.a.exp]);
    label(v, ion, x0, y + 8, { size: fit(ion, 12, w), color: v.th.muted });
    y += 20;
  }
  y += 4;
  // Tabelle der Messwerte, daneben (bzw. darunter) Endwert, Anfangsgeschwindigkeit, Variablenkontrolle
  const times = [0, 0.1, 0.2, 0.4, 0.6, 1].map((f) => f * s.window);
  const head = ['t in s', `A in ${q.unit}`];
  if (s.b) head.push(`B in ${q.unit}`);
  const rows = times.map((t) => {
    const row = [v.fmt.num(t, 0), t <= s.t + 1e-9 ? v.fmt.num(sampleAt(s.curveA, t, (p) => p.x), q.digits) : '–'];
    if (s.curveB) row.push(t <= s.t + 1e-9 ? v.fmt.num(sampleAt(s.curveB, t, (p) => p.x), q.digits) : '–');
    return row;
  });
  let th: number;
  if (narrowTable) {
    // liegend: Zeit in der Kopfzeile, je Ansatz eine Zeile
    const tHead = ['t in s', ...times.map((t) => v.fmt.num(t, 0))];
    const tRows = [[`A in ${q.unit}`, ...rows.map((rw) => rw[1]!)]];
    if (s.b) tRows.push([`B in ${q.unit}`, ...rows.map((rw) => rw[2]!)]);
    const cw = 0.8 / times.length;
    th = table(v, x0, y, tableW, [0, 0.2, ...times.slice(1).map((_, i) => 0.2 + cw * (i + 1))], tHead, tRows, { size: 11, rowH: 17, align: ['left', ...times.map(() => 'right' as const)] });
  } else {
    const cols = s.b ? [0, 0.3, 0.65] : [0, 0.45];
    th = table(v, x0, y, tableW, cols, head, rows, { size: 11, rowH: 17, align: s.b ? ['left', 'right', 'right'] : ['left', 'right'] });
  }
  let ty = narrowTable ? y + th + 8 : y;
  const tx = narrowTable ? x0 : x0 + tableW + 14;
  // Schrift 11,5 px, bei Platzmangel bis 11 px (paragraph verkleinert, bevor Sätze entfallen)
  for (const n of notes) ty += paragraph(v, n.t, tx, ty, tw, { size: 11.5, lineHeight: 15, color: n.color, weight: n.weight, maxLines: Math.max(1, Math.floor((r.y + r.h - ty - 6) / 15)) }) + 3;
  paragraph(v, noteText, tx, ty + 2, tw, { size: 11.5, lineHeight: 15, color: v.th.muted, maxLines: Math.max(1, Math.floor((r.y + r.h - ty - 8) / 15)), whole: true });
}

/** Kreuz-Versuch: Messreihe als Tabelle und Diagramm */
function drawSeriesData(v: View, r: Rect, s: ExpView): void {
  card(v, r, v.th.series[0]);
  let y = cardTitle(v, r, v.tr(s.series === 'c' ? 'seriesTitleC' : 'seriesTitleT'), v.th.series[0]);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const pts = s.seriesPts;
  const measured = pts.filter((p) => s.t >= p.t);
  const plotH = Math.min(r.h * 0.46, 240);
  if (s.series === 'c') {
    const yMax = niceCeil(Math.max(...pts.map((p) => 1 / p.t)) * 1.1);
    const ax = axes(v, { x: x0 - 4, y, w: w + 4, h: plotH }, {
      x1: 0.16,
      y1: yMax,
      xTicks: [0, 0.03, 0.06, 0.09, 0.12, 0.15],
      yTicks: ticks(yMax, 4),
      xLabel: 'c(S₂O₃²⁻) in mol/L',
      yLabel: '1/t in 1/s',
      xFmt: (x) => v.fmt.num(x, 2),
      yFmt: (val) => v.fmt.num(val, 3),
    });
    if (measured.length >= 2 && !s.simple) {
      // Ursprungsgerade durch die Messpunkte (kleinste Quadrate)
      const m = measured.reduce((a, p) => a + p.c / p.t, 0) / measured.reduce((a, p) => a + p.c * p.c, 0);
      polyline(v, ax, [[0, 0], [0.16, 0.16 * m]], withAlpha(v.th.text, 0.45), { width: 1.5, dash: [5, 4] });
    }
    for (const p of measured) dot(v, ax.X(p.c), ax.Y(1 / p.t), v.th.series[0]!, 4);
  } else {
    const yMax = niceCeil(Math.max(...pts.map((p) => p.t)) * 1.1);
    const ax = axes(v, { x: x0 - 4, y, w: w + 4, h: plotH }, {
      x0: 0,
      x1: 60,
      y1: yMax,
      xTicks: [0, 10, 20, 30, 40, 50, 60],
      yTicks: ticks(yMax, 4),
      xLabel: 'T in °C',
      yLabel: 't in s',
    });
    if (measured.length >= 2) {
      const sorted = [...measured].sort((a, b) => a.T - b.T);
      polyline(v, ax, sorted.map((p) => [p.T, p.t] as [number, number]), withAlpha(v.th.series[0]!, 0.6), { width: 1.5 });
    }
    for (const p of measured) dot(v, ax.X(p.T), ax.Y(p.t), v.th.series[0]!, 4);
  }
  y += plotH + 8;
  const head = s.series === 'c' ? ['c in mol/L', 't in s', '1/t in 1/s'] : ['T in °C', 't in s', v.tr('ratioHead')];
  const rows = pts.map((p, i) => {
    const done = s.t >= p.t;
    const first = s.series === 'c' ? v.fmt.num(p.c, 2) : v.fmt.num(p.T, 0);
    const third = s.series === 'c' ? v.fmt.num(1 / p.t, 4) : i === 0 ? '–' : v.fmt.num(pts[i - 1]!.t / p.t, 2);
    return [first, done ? v.fmt.num(p.t, 1) : '–', done && s.numbers ? third : '–'];
  });
  const th = table(v, x0, y, Math.min(w, 330), [0, 0.26, 0.56], head, rows, { size: 11.5, rowH: 18, align: ['left', 'right', 'right'] });
  y += th + 8;
  const eq = equationText(EXP.thio.equation);
  let sz = 13;
  while (sz > 10 && measure(v, eq, sz, 600) > w) sz -= 0.5;
  label(v, `${eq}  ${equationBalanced(EXP.thio.equation) ? '✓' : ''}`, x0, y + 8, { size: sz, weight: 600 });
  y += 22;
  const text = s.series === 'c' ? v.tr('seriesInterpC') : v.tr('seriesInterpT', { f: v.fmt.num(rgtFactor(EXP.thio.ea, 20), 2) });
  if (!s.hide && y < r.y + r.h - 24) paragraph(v, text, x0, y, w, { size: 12, color: v.th.muted, maxLines: Math.floor((r.y + r.h - y - 8) / 17), whole: true });
}
