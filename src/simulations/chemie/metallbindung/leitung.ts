/**
 * Ansicht „Leitung“: Stromkreis mit Draht, Lampe und Strommesser; darunter ein
 * vergrößerter Ausschnitt des Drahts mit schwingenden Rümpfen und Elektronen
 * (ungeordnet ohne Spannung, Drift zum Pluspol mit Spannung, Stöße häufiger
 * bei hoher Temperatur). Umschalter „Wärme“: Stab über der Flamme, die
 * Erwärmung breitet sich aus (Vergleich mit einem zweiten Metall).
 */

import { roundRect, subText, withAlpha } from '../../../sim-core';
import { drawSphere, elementBySymbol, metalData, mixColor } from '../../../sim-core/chem';
import { celsiusText, driftSpeed, electronAt, hash01, heatAt, lampBrightness, metalColor, num, SUBSTANCE_COLORS, wireState, type WireState } from './model';
import { arrow, card, fitFont, ionColors, linesCard, roleColors, solidPill, type Box, type CardLine, type Lang, type Theme } from './util';

export interface WireSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  metal: string;
  celsius: number;
  on: boolean;
  /** Wärmeleitung statt Strom */
  heat: boolean;
  /** Sekunden seit Beginn des Erwärmens */
  heatTime: number;
  time: number;
  hide: boolean;
  adv: boolean;
  photo: CanvasImageSource | null;
  /** Foto zeigt die Stäbe über der Flamme (Wärmeleitung) statt des Kupferkabels */
  heatPhoto?: boolean;
}

export interface WireHits {
  switchBox: Box | null;
}

/** Vergleichsmetall in der Wärmeansicht. */
export function heatPartner(id: string): string {
  return id === 'Cu' ? 'Fe' : 'Cu';
}

export function drawWireScene(g: CanvasRenderingContext2D, o: WireSceneOptions): WireHits {
  const b = o.box;
  const gap = 12;
  let top: Box;
  let info: Box;
  let zoom: Box;
  let photo: Box;
  if (o.narrow) {
    const h1 = b.h * 0.27;
    const h2 = b.h * 0.33;
    const h3 = b.h * 0.25;
    top = { x: b.x, y: b.y, w: b.w, h: h1 };
    zoom = { x: b.x, y: b.y + h1 + gap, w: b.w, h: h2 - gap };
    info = { x: b.x, y: b.y + h1 + h2 + gap, w: b.w, h: h3 - gap };
    photo = { x: b.x, y: b.y + h1 + h2 + h3 + gap, w: b.w, h: b.h - h1 - h2 - h3 - gap };
  } else {
    const h1 = b.h * 0.45;
    const w1 = b.w * 0.6;
    const w2 = b.w * 0.72;
    top = { x: b.x, y: b.y, w: w1, h: h1 };
    info = { x: b.x + w1 + gap, y: b.y, w: b.w - w1 - gap, h: h1 };
    zoom = { x: b.x, y: b.y + h1 + gap, w: w2, h: b.h - h1 - gap };
    photo = { x: b.x + w2 + gap, y: b.y + h1 + gap, w: b.w - w2 - gap, h: b.h - h1 - gap };
  }
  const st = wireState(o.metal, o.celsius);
  const hits: WireHits = { switchBox: null };
  if (o.heat) drawRods(g, top, o);
  else hits.switchBox = drawCircuit(g, top, o, st);
  drawZoom(g, zoom, o, st);
  drawInfo(g, info, o, st);
  drawPhoto(g, photo, o);
  return hits;
}

/* ------------------------------------------------------------------ */
/* Stromkreis                                                          */
/* ------------------------------------------------------------------ */

function drawCircuit(g: CanvasRenderingContext2D, b: Box, o: WireSceneOptions, st: WireState): Box {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  card(g, t, b);
  const name = elementBySymbol(st.symbol)!.name[o.lang];
  const title = de ? `Stromkreis mit ${name}draht` : `Circuit with ${name.toLowerCase()} wire`;
  subText(g, title, b.x + 14, b.y + 20, { size: fitFont(g, title, b.w - 28, 14, t.font) || 11, family: t.font, weight: 700, color: t.text, align: 'left' });
  const L = b.x + b.w * 0.1;
  const R = b.x + b.w * 0.9;
  const T = b.y + 52;
  const B = b.y + b.h - 26;
  const wireCol = t.text;
  g.save();
  g.strokeStyle = wireCol;
  g.lineWidth = 2.2;
  g.lineJoin = 'round';
  // Rahmen ohne die Bauteilstellen
  const mid = (L + R) / 2;
  const sx0 = L + (R - L) * 0.16;
  const sx1 = L + (R - L) * 0.62;
  g.beginPath();
  g.moveTo(mid - 18, B);
  g.lineTo(L, B);
  g.lineTo(L, T);
  g.lineTo(sx0 - 22, T);
  g.moveTo(sx0 + 22, T);
  g.lineTo(sx1 - 8, T);
  g.moveTo(sx1 + (R - L) * 0.22 + 8, T);
  g.lineTo(R, T);
  g.lineTo(R, (T + B) / 2 - 16);
  g.moveTo(R, (T + B) / 2 + 16);
  g.lineTo(R, B);
  g.lineTo(mid + 18, B);
  g.stroke();
  g.restore();

  // Schalter (antippbar)
  const swBox: Box = { x: sx0 - 26, y: T - 26, w: 52, h: 40 };
  g.save();
  g.fillStyle = withAlpha(rc.accent, 0.08);
  roundRect(g, swBox.x, swBox.y, swBox.w, swBox.h, 8);
  g.fill();
  g.strokeStyle = wireCol;
  g.lineWidth = 2.2;
  g.beginPath();
  g.arc(sx0 - 18, T, 3, 0, Math.PI * 2);
  g.arc(sx0 + 18, T, 3, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(sx0 - 18, T);
  if (o.on) g.lineTo(sx0 + 18, T - 1);
  else g.lineTo(sx0 + 14, T - 18);
  g.stroke();
  g.restore();
  subText(g, o.on ? (de ? 'ein' : 'on') : de ? 'aus' : 'off', sx0, T + 20, { size: 11, family: t.font, weight: 700, color: o.on ? rc.ok : t.muted });

  // Draht als Probe
  const wx0 = sx1;
  const wx1 = sx1 + (R - L) * 0.22;
  const mc = metalColor(st.symbol);
  g.save();
  const grad = g.createLinearGradient(0, T - 7, 0, T + 7);
  grad.addColorStop(0, mixColor(mc, SUBSTANCE_COLORS.shine, 0.45));
  grad.addColorStop(0.5, mc);
  grad.addColorStop(1, mixColor(mc, SUBSTANCE_COLORS.shade, 0.35));
  g.fillStyle = grad;
  roundRect(g, wx0 - 8, T - 6, wx1 - wx0 + 16, 12, 6);
  g.fill();
  g.restore();
  // Lupe: Ausschnitt unten
  g.save();
  g.strokeStyle = rc.accent;
  g.lineWidth = 1.5;
  g.setLineDash([4, 3]);
  g.strokeRect(wx0 + (wx1 - wx0) * 0.3, T - 10, (wx1 - wx0) * 0.4, 20);
  g.restore();
  // lange Beschriftung nur, wenn sie zwischen Schalter und Lampe passt
  const longSec = de ? 'Ausschnitt: unten vergrößert' : 'section: enlarged below';
  const shortSec = o.narrow || fitFont(g, longSec, (wx1 - wx0) * 0.55, 10.5, t.font, 600) < 10.5;
  subText(g, shortSec ? (de ? 'Ausschnitt ↓' : 'section ↓') : longSec, (wx0 + wx1) / 2, T + 22, {
    size: 10.5,
    family: t.font,
    weight: 600,
    color: rc.accent,
  });

  // Lampe rechts
  const ly = (T + B) / 2;
  const bright = lampBrightness(st, o.on);
  if (bright > 0.02) {
    g.save();
    const glow = g.createRadialGradient(R, ly, 4, R, ly, 46);
    glow.addColorStop(0, withAlpha(SUBSTANCE_COLORS.lamp, 0.85 * bright));
    glow.addColorStop(1, withAlpha(SUBSTANCE_COLORS.lamp, 0));
    g.fillStyle = glow;
    g.beginPath();
    g.arc(R, ly, 46, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.save();
  g.fillStyle = bright > 0.02 ? mixColor(t.bg, SUBSTANCE_COLORS.lamp, 0.3 + 0.7 * bright) : t.bg;
  g.strokeStyle = wireCol;
  g.lineWidth = 2.2;
  g.beginPath();
  g.arc(R, ly, 16, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(R - 11, ly - 11);
  g.lineTo(R + 11, ly + 11);
  g.moveTo(R + 11, ly - 11);
  g.lineTo(R - 11, ly + 11);
  g.stroke();
  g.restore();

  // Spannungsquelle unten
  g.save();
  g.strokeStyle = wireCol;
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(mid - 18, B);
  g.lineTo(mid - 6, B);
  g.moveTo(mid + 6, B);
  g.lineTo(mid + 18, B);
  g.stroke();
  g.lineWidth = 3.5;
  g.beginPath();
  g.moveTo(mid - 6, B - 9);
  g.lineTo(mid - 6, B + 9);
  g.stroke();
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(mid + 6, B - 16);
  g.lineTo(mid + 6, B + 16);
  g.stroke();
  g.restore();
  subText(g, '−', mid - 18, B - 12, { size: 15, family: t.font, weight: 700, color: t.text });
  subText(g, '+', mid + 20, B - 12, { size: 15, family: t.font, weight: 700, color: t.text });

  // Strommesser links
  const ax = L;
  const ay = (T + B) / 2;
  g.save();
  g.fillStyle = t.bg;
  g.strokeStyle = wireCol;
  g.lineWidth = 2.2;
  g.beginPath();
  g.arc(ax, ay, 17, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
  subText(g, 'A', ax, ay, { size: 14, family: t.font, weight: 700, color: t.text });
  const cur = o.on ? `${num(Math.round(st.relCurrent * 100), o.lang)} %` : '0 %';
  solidPill(g, t, o.hide && o.on ? '? %' : cur, ax + 52, ay, rc.accent, 11);

  // Elektronenfluss außen (Pfeile), Richtung: vom Minuspol weg
  if (o.on) {
    const phase = (o.time * 0.5) % 1;
    const path: [number, number][] = [
      [mid - 18, B],
      [L, B],
      [L, T],
      [R, T],
      [R, B],
      [mid + 18, B],
    ];
    const lens = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i]![0], p[1] - path[i]![1]));
    const total = lens.reduce((a, c) => a + c, 0);
    for (let k = 0; k < 8; k++) {
      let s = ((k + phase) / 8) * total;
      let i = 0;
      while (i < lens.length - 1 && s > lens[i]!) {
        s -= lens[i]!;
        i += 1;
      }
      const p0 = path[i]!;
      const p1 = path[i + 1]!;
      const f = s / lens[i]!;
      const x = p0[0] + (p1[0] - p0[0]) * f;
      const y = p0[1] + (p1[1] - p0[1]) * f;
      g.save();
      g.fillStyle = rc.electron;
      g.beginPath();
      g.arc(x, y, 3.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }
  return swBox;
}

/* ------------------------------------------------------------------ */
/* Wärmeleitung: zwei Stäbe über der Flamme                            */
/* ------------------------------------------------------------------ */

function drawRods(g: CanvasRenderingContext2D, b: Box, o: WireSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  card(g, t, b);
  const title = de ? 'Wärmeleitung: Stäbe über der Flamme' : 'Heat conduction: rods over the flame';
  subText(g, title, b.x + 14, b.y + 20, { size: fitFont(g, title, b.w - 28, 14, t.font) || 11, family: t.font, weight: 700, color: t.text, align: 'left' });
  const ids = [o.metal, heatPartner(o.metal)];
  const x0 = b.x + 70;
  const x1 = b.x + b.w - 70;
  const area = { y: b.y + 44, h: b.h - 70 };
  const rodH = Math.min(18, area.h / 5);
  ids.forEach((id, k) => {
    const y = area.y + area.h * (k === 0 ? 0.3 : 0.75);
    const mc = metalColor(id);
    const steps = 40;
    for (let i = 0; i < steps; i++) {
      const x = i / steps;
      const h = heatAt(id, x, o.heatTime);
      g.fillStyle = mc;
      g.fillRect(x0 + (x1 - x0) * x, y - rodH / 2, (x1 - x0) / steps + 0.6, rodH);
      // Wärmestreifen unter dem Stab: kalt (Theme-Blau) → heiß (Glut)
      g.fillStyle = heatColor(t, h);
      g.fillRect(x0 + (x1 - x0) * x, y + rodH / 2 + 3, (x1 - x0) / steps + 0.6, 6);
    }
    g.save();
    g.strokeStyle = mixColor(mc, SUBSTANCE_COLORS.shade, 0.4);
    g.lineWidth = 1;
    g.strokeRect(x0, y - rodH / 2, x1 - x0, rodH);
    g.restore();
    const name = elementBySymbol(id)!.name[o.lang];
    subText(g, `${name} (${id})`, x1 - 2, y - rodH / 2 - 10, { size: 11.5, family: t.font, weight: 700, color: t.text, align: 'right' });
    // Flamme am linken Ende
    drawFlame(g, x0 + 4, y + rodH / 2 + 2, o.time + k, Math.min(22, rodH * 1.4));
    // Wachstropfen als Marke in der Mitte: fällt, wenn heiß genug
    const mx = x0 + (x1 - x0) * 0.5;
    const hot = heatAt(id, 0.5, o.heatTime) > 0.35;
    g.save();
    g.fillStyle = withAlpha(t.text, hot ? 0.25 : 0.7);
    g.beginPath();
    g.arc(mx, hot ? y + rodH / 2 + 12 : y - rodH / 2 - 4, 4, 0, Math.PI * 2);
    g.fill();
    g.restore();
  });
  const sec = Math.round(o.heatTime);
  const label = de ? `Modellzeit ${sec} s – Wachsperle in der Mitte` : `model time ${sec} s – wax bead in the middle`;
  subText(g, label, b.x + b.w / 2, b.y + b.h - 14, { size: 11, family: t.font, weight: 600, color: t.muted });
}

/** Farbe der Erwärmung 0 … 1: kalt Theme-Blau, warm Glut, heiß gelb. */
export function heatColor(t: Theme, h: number): string {
  const x = Math.max(0, Math.min(1, h));
  return x < 0.5 ? mixColor(t.series[0]!, SUBSTANCE_COLORS.glow, x * 2) : mixColor(SUBSTANCE_COLORS.glow, SUBSTANCE_COLORS.lamp, (x - 0.5) * 2);
}

function drawFlame(g: CanvasRenderingContext2D, x: number, y: number, time: number, h: number): void {
  const flick = 1 + 0.1 * Math.sin(time * 13) + 0.06 * Math.sin(time * 7.3);
  g.save();
  g.fillStyle = withAlpha(SUBSTANCE_COLORS.flame, 0.85);
  g.beginPath();
  g.moveTo(x - h * 0.35, y + h);
  g.quadraticCurveTo(x - h * 0.45, y + h * 0.3, x, y + h - h * 1.3 * flick);
  g.quadraticCurveTo(x + h * 0.45, y + h * 0.3, x + h * 0.35, y + h);
  g.closePath();
  g.fill();
  g.fillStyle = withAlpha(SUBSTANCE_COLORS.lamp, 0.9);
  g.beginPath();
  g.ellipse(x, y + h * 0.7, h * 0.15, h * 0.3 * flick, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Vergrößerter Ausschnitt                                             */
/* ------------------------------------------------------------------ */

function drawZoom(g: CanvasRenderingContext2D, b: Box, o: WireSceneOptions, st: WireState): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const ic = ionColors(t);
  card(g, t, b, rc.accent);
  const title = o.heat ? (de ? 'Teilchen im heißen Stab' : 'Particles in the hot rod') : de ? 'Im Draht vergrößert' : 'Inside the wire, enlarged';
  subText(g, title, b.x + 18, b.y + 20, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  const area: Box = { x: b.x + 40, y: b.y + 38, w: b.w - 80, h: b.h - 70 };
  const cols = o.narrow ? 7 : 10;
  const rows = o.narrow ? 3 : 4;
  const d = Math.min(area.w / cols, area.h / rows);
  const ox = area.x + (area.w - d * cols) / 2;
  const oy = area.y + (area.h - d * rows) / 2;
  const coreR = d * 0.27;
  // Metallfläche
  g.save();
  g.fillStyle = withAlpha(rc.electron, t.dark ? 0.14 : 0.07);
  roundRect(g, ox - 8, oy - 6, d * cols + 16, d * rows + 12, 10);
  g.fill();
  g.restore();

  // Rümpfe mit Schwingung
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const xRel = (c + 0.5) / cols;
      const local = o.heat ? heatAt(o.metal, xRel, o.heatTime) : 0;
      const amp = o.heat ? d * 0.03 * (1 + 3 * local) : d * 0.045 * st.vibration * (st.celsius > 150 ? 1.25 : 1);
      const w = 11 + hash01(i, 9) * 6;
      const x = ox + d * (c + 0.5) + amp * Math.sin(o.time * w + i * 1.7);
      const y = oy + d * (r + 0.5) + amp * Math.cos(o.time * (w + 2.3) + i * 2.1);
      const col = o.heat ? mixColor(ic.cation, SUBSTANCE_COLORS.lamp, Math.min(1, local) * 0.85) : ic.cation;
      drawSphere(g, x, y, coreR, col, { dark: t.dark });
    }
  }

  // Elektronen
  const n = cols * rows + 6;
  const drift = o.heat ? 0 : driftSpeed(st, o.on);
  const wander = o.heat ? 1.1 : 1;
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const p = electronAt(i, o.time * 1.3, drift / 1.3, wander);
    pts.push({ x: ox + p.x * d * cols, y: oy + p.y * d * rows });
  }
  // Stöße (nur Stromansicht)
  if (!o.heat && (o.on || st.celsius > 60)) {
    const rate = st.collisionRate * (o.on ? 1 : 0.6);
    for (let k = 0; k < 3; k++) {
      const tt = o.time * rate + k * 0.37;
      const slot = Math.floor(tt);
      const age = tt - slot;
      if (age > 0.55) continue;
      const j = Math.floor(hash01(slot, 11 + k) * n);
      const p = pts[j]!;
      g.save();
      g.strokeStyle = withAlpha(rc.warn, 1 - age / 0.55);
      g.lineWidth = 2;
      g.beginPath();
      g.arc(p.x, p.y, 6 + 14 * age, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  }
  g.save();
  g.fillStyle = rc.electron;
  for (const p of pts) {
    g.beginPath();
    g.arc(p.x, p.y, Math.max(2.5, d * 0.06), 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  // Pole und Richtung
  if (!o.heat) {
    subText(g, '−', b.x + 22, b.y + b.h / 2 + 4, { size: 22, family: t.font, weight: 700, color: o.on ? t.text : t.muted });
    subText(g, '+', b.x + b.w - 22, b.y + b.h / 2 + 4, { size: 22, family: t.font, weight: 700, color: o.on ? t.text : t.muted });
  }
  const msg = o.heat
    ? de
      ? 'Links heiß: Rümpfe schwingen stark; Elektronen und Schwingungen tragen die Energie nach rechts.'
      : 'Hot on the left: cores vibrate strongly; electrons and vibrations carry the energy to the right.'
    : o.on
      ? de
        ? 'Spannung an: Alle Elektronen driften zum Pluspol. Kreise = Stöße mit Rümpfen.'
        : 'Voltage on: all electrons drift towards the positive terminal. Circles = collisions with cores.'
      : de
        ? 'Keine Spannung: Die Elektronen bewegen sich ungeordnet, im Mittel fließt nichts.'
        : 'No voltage: the electrons move randomly, on average nothing flows.';
  const short = o.heat
    ? de
      ? 'Links heiß: Rümpfe schwingen stark.'
      : 'Hot on the left: cores vibrate strongly.'
    : o.on
      ? de
        ? 'Drift zum Pluspol; Kreise = Stöße.'
        : 'Drift to the + terminal; circles = collisions.'
      : de
        ? 'Keine Spannung: ungeordnete Bewegung.'
        : 'No voltage: random motion.';
  const fs = fitFont(g, msg, b.w - 36, 12, t.font, 600);
  const text = fs ? msg : short;
  subText(g, text, b.x + b.w / 2, b.y + b.h - 16, { size: fs || fitFont(g, short, b.w - 24, 12, t.font, 600) || 9, family: t.font, weight: 600, color: t.muted });
  if (!o.heat && o.on) arrow(g, b.x + b.w - 120, b.y + 20, b.x + b.w - 50, b.y + 20, rc.electron, 2.5, 10);
}

/* ------------------------------------------------------------------ */
/* Werte                                                               */
/* ------------------------------------------------------------------ */

function drawInfo(g: CanvasRenderingContext2D, b: Box, o: WireSceneOptions, st: WireState): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const lang = o.lang;
  const name = elementBySymbol(st.symbol)!.name[lang];
  const q = (x: string) => (o.hide ? '?' : x);
  const lines: CardLine[] = [];
  if (o.heat) {
    const partner = heatPartner(o.metal);
    lines.push({ head: true, text: de ? 'Wärmeleitfähigkeit (Richtwert, 300 K)' : 'Thermal conductivity (reference, 300 K)' });
    for (const id of [o.metal, partner]) {
      const m = elementBySymbol(id)!;
      lines.push({ text: `${m.name[lang]}: ${q(num(metalData(id)!.thermalConductivity, lang, 0))} W/(m·K)` });
    }
    lines.push({
      text: de
        ? 'Gute Stromleiter leiten auch Wärme gut: Die freien Elektronen tragen die Bewegungsenergie weiter.'
        : 'Good electrical conductors also conduct heat well: the free electrons carry the energy of motion onwards.',
    });
    lines.push({ text: de ? 'Modell: Ausbreitung nur nach der Wärmeleitfähigkeit, ohne Wärmekapazität.' : 'Model: spreading only by thermal conductivity, ignoring heat capacity.', head: true });
  } else {
    lines.push({ head: true, text: de ? `${name}draht bei ${celsiusText(st.celsius, 'de')}` : `${name} wire at ${celsiusText(st.celsius, 'en')}` });
    lines.push({ text: `${de ? 'spez. Widerstand' : 'resistivity'} ρ = ${q(num(st.rho, lang, 1, true))} nΩ·m` });
    lines.push({ text: `${de ? 'Leitfähigkeit' : 'conductivity'} σ = ${q(num(st.sigma, lang, 1, true))} MS/m` });
    lines.push({
      text: de ? `Stromstärke: ${q(num(Math.round(st.relCurrent * 100), lang))} % von Kupfer bei 20 °C` : `Current: ${q(num(Math.round(st.relCurrent * 100), lang))} % of copper at 20 °C`,
      color: rc.accent,
    });
    lines.push({
      text:
        st.celsius > 40
          ? de
            ? 'Heiß: Die Rümpfe schwingen stärker, die Elektronen stoßen öfter an – der Widerstand steigt.'
            : 'Hot: the cores vibrate more, the electrons collide more often – the resistance rises.'
          : st.celsius < 0
            ? de
              ? 'Kalt: Die Rümpfe schwingen weniger, die Elektronen kommen besser durch.'
              : 'Cold: the cores vibrate less, the electrons get through more easily.'
            : de
              ? 'Gleicher Draht, gleiche Spannung: Nur das Metall und die Temperatur ändern sich.'
              : 'Same wire, same voltage: only the metal and the temperature change.',
    });
    if (o.adv) lines.push({ head: true, text: de ? 'ρ(T) = ρ₂₀ · (1 + α · (T − 20 °C)), lineare Näherung' : 'ρ(T) = ρ₂₀ · (1 + α · (T − 20 °C)), linear approximation' });
  }
  linesCard(g, t, b, o.heat ? (de ? 'Wärme' : 'Heat') : de ? 'Messwerte' : 'Values', lines, rc.accent, o.narrow ? 12 : 13);
}

function drawPhoto(g: CanvasRenderingContext2D, b: Box, o: WireSceneOptions): void {
  const t = o.theme;
  card(g, t, b);
  const caption = o.heatPhoto ? (o.lang === 'de' ? 'Kupfer- und Eisenstab' : 'Copper and iron rod') : o.lang === 'de' ? 'Kupferkabel, abisoliert' : 'Copper cable, stripped';
  if (o.photo) {
    const img = o.photo as unknown as { width: number; height: number };
    const s = Math.min((b.w - 16) / img.width, (b.h - 16) / img.height);
    const w = img.width * s;
    const h = img.height * s;
    const x = b.x + (b.w - w) / 2;
    const y = b.y + (b.h - h) / 2;
    g.drawImage(o.photo, x, y, w, h);
    solidPill(g, t, caption, x + w / 2, y + h - 14, t.text, 10.5);
    return;
  }
  drawCable(g, { x: b.x + 12, y: b.y + 10, w: b.w - 24, h: b.h - 40 }, t);
  subText(g, caption, b.x + b.w / 2, b.y + b.h - 15, { size: 11, family: t.font, weight: 600, color: t.muted });
}

/** Gezeichneter Ersatz: Kabel mit grauer Hülle, abisoliertes Ende mit Kupferlitzen. */
export function drawCable(g: CanvasRenderingContext2D, b: Box, t: Theme): void {
  const cy = b.y + b.h / 2;
  const h = Math.min(26, b.h * 0.35);
  const x0 = b.x;
  const x1 = b.x + b.w * 0.58;
  g.save();
  const grad = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  grad.addColorStop(0, mixColor(t.muted, t.bg, 0.3));
  grad.addColorStop(0.5, t.muted);
  grad.addColorStop(1, mixColor(t.muted, t.text, 0.4));
  g.fillStyle = grad;
  roundRect(g, x0, cy - h / 2, x1 - x0, h, h / 2);
  g.fill();
  g.restore();
  const cu = SUBSTANCE_COLORS.copper;
  const strands = 7;
  for (let i = 0; i < strands; i++) {
    const dy = ((i - (strands - 1) / 2) / strands) * h * 0.8;
    const spread = 1 + (i % 3) * 0.08;
    g.save();
    g.strokeStyle = mixColor(cu, i % 2 ? SUBSTANCE_COLORS.shine : SUBSTANCE_COLORS.shade, 0.2);
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x1 - 2, cy + dy * 0.6);
    g.quadraticCurveTo(x1 + (b.x + b.w - x1) * 0.5, cy + dy * spread, b.x + b.w - 4, cy + dy * spread * 1.4);
    g.stroke();
    g.restore();
  }
}
