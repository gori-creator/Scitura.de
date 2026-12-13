/**
 * Ansicht „Enzym“: Biokatalysator Katalase. Links ein Teilchenbild mit
 * Enzymen (aktives Zentrum), Substrat, Hemmstoff und zerstörten (denaturierten)
 * Enzymen; rechts die Geschwindigkeit gegen die Substratkonzentration
 * (Michaelis-Menten), gegen die Temperatur (Optimum) und gegen den pH-Wert.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, card, cardTitle, clipTo, label, paragraph, polyline, ticks, type Axes, type View } from './common';
import { boundFraction, ENZYME, enzymeRate, hash, K0, nativeFraction, optimumTemperature, phFactor } from './model';

export interface EnzymeView {
  /** Substratkonzentration (mmol/L) */
  S: number;
  /** Temperatur (K) */
  T: number;
  pH: number;
  inhibitor: boolean;
  numbers: boolean;
  simple: boolean;
}

const S_MAX = 200;
const ENZYMES = 6;

export function drawEnzyme(v: View, r: Rect, s: EnzymeView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.44);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.4) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawPicture(v, left, s));
  clipTo(v, right, () => drawPlots(v, right, s));
}

/* ---------------- Teilchenbild ---------------- */

/** Anteile der Enzyme: aktiv mit Substrat, mit Hemmstoff, frei, zerstört */
export function enzymeStates(s: { S: number; T: number; pH: number; inhibitor: boolean }): { bound: number; inhibited: number; free: number; dead: number } {
  const active = nativeFraction(s.T) * phFactor(s.pH);
  const i = s.inhibitor ? ENZYME.inhib : 0;
  const sk = s.S / ENZYME.km;
  const den = 1 + i + sk;
  return { bound: (active * sk) / den, inhibited: (active * i) / den, free: active / den, dead: 1 - active };
}

function drawPicture(v: View, r: Rect, s: EnzymeView): void {
  const g = v.g;
  card(v, r, v.th.series[4]);
  const y0 = cardTitle(v, r, v.tr('enzTitle'), v.th.series[4]);
  const st = enzymeStates(s);
  // ganze Enzyme je Zustand (Summe = ENZYMES)
  const nDead = Math.round(st.dead * ENZYMES);
  const nBound = Math.min(ENZYMES - nDead, Math.round(st.bound * ENZYMES));
  const nInh = Math.min(ENZYMES - nDead - nBound, Math.round(st.inhibited * ENZYMES));
  const legendH = s.simple ? 46 : 64;
  const area: Rect = { x: r.x + 12, y: y0 + 4, w: r.w - 24, h: r.y + r.h - y0 - legendH - 8 };
  const cols = area.w > area.h * 1.2 ? 3 : 2;
  const rows = Math.ceil(ENZYMES / cols);
  const cw = area.w / cols;
  const ch = area.h / rows;
  const R = Math.min(cw, ch) * 0.3;
  const enzColor = v.th.series[4]!;
  const subColor = v.th.series[1]!;
  const inhColor = v.th.series[3]!;
  // freie Substratteilchen (Zahl nach Konzentration)
  const nSub = Math.round(Math.min(16, (s.S / S_MAX) * 16));
  for (let i = 0; i < nSub; i++) {
    const px = area.x + hash(i * 3 + 1) * area.w + (v.still ? 0 : Math.sin(v.time * 0.9 + i) * 4);
    const py = area.y + hash(i * 5 + 2) * area.h + (v.still ? 0 : Math.cos(v.time * 0.8 + i * 2) * 4);
    substrate(v, px, py, R * 0.34, subColor, hash(i) * 6);
  }
  if (s.inhibitor) {
    for (let i = 0; i < 5; i++) {
      const px = area.x + hash(i * 7 + 11) * area.w;
      const py = area.y + hash(i * 11 + 13) * area.h;
      inhibitorShape(v, px, py, R * 0.3, inhColor);
    }
  }
  for (let k = 0; k < ENZYMES; k++) {
    const cx = area.x + ((k % cols) + 0.5) * cw + (v.still ? 0 : Math.sin(v.time * 0.6 + k) * 2);
    const cy = area.y + (Math.floor(k / cols) + 0.5) * ch + R * 0.25;
    if (k < nDead) {
      denatured(v, cx, cy, R, enzColor, k);
      continue;
    }
    enzymeShape(v, cx, cy, R, enzColor);
    const site = { x: cx, y: cy - R * 0.72 };
    if (k < nDead + nBound) substrate(v, site.x, site.y + R * 0.06, R * 0.34, subColor, 0);
    else if (k < nDead + nBound + nInh) inhibitorShape(v, site.x, site.y + R * 0.02, R * 0.3, inhColor);
  }
  // Legende
  let ly = r.y + r.h - legendH + 4;
  const lx = r.x + 16;
  const item = (text: string, color: string, x: number) => {
    g.save();
    g.fillStyle = color;
    g.fillRect(x, ly - 5, 10, 10);
    g.restore();
    return x + 16 + label(v, text, x + 16, ly, { size: 11.5, color: v.th.muted }) + 12;
  };
  let x = item(v.tr('legEnzyme'), enzColor, lx);
  x = item(v.tr('legSubstrate'), subColor, x);
  if (s.inhibitor) item(v.tr('legInhibitor'), inhColor, x);
  ly += 18;
  paragraph(v, v.tr('enzCount', { b: nBound, n: ENZYMES, d: nDead }), lx, ly - 6, r.w - 32, { size: 12, weight: 600, maxLines: 2 });
}

/** Enzym: rundliche Form mit keilförmigem aktiven Zentrum oben */
function enzymeShape(v: View, x: number, y: number, R: number, color: string): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(color, v.th.dark ? 0.55 : 0.45);
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.beginPath();
  const notchW = R * 0.42;
  const notchD = R * 0.5;
  const a0 = -Math.PI / 2 + Math.asin(notchW / R);
  const a1 = -Math.PI / 2 - Math.asin(notchW / R) + Math.PI * 2;
  g.arc(x, y, R, a0, a1);
  g.lineTo(x - notchW, y - R * 0.92);
  g.lineTo(x, y - R + notchD);
  g.lineTo(x + notchW, y - R * 0.92);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}

/** Zerstörtes Enzym: verformte Kette ohne aktives Zentrum */
function denatured(v: View, x: number, y: number, R: number, color: string, seed: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(color, 0.8);
  g.lineWidth = 2.5;
  g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i <= 14; i++) {
    const px = x - R + (2 * R * i) / 14;
    const py = y + (hash(seed * 17 + i) - 0.5) * R * 1.1;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.stroke();
  g.restore();
}

/** Substrat: Keil, der ins aktive Zentrum passt */
function substrate(v: View, x: number, y: number, a: number, color: string, angle: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(-a * 1.2, -a * 0.8);
  g.lineTo(a * 1.2, -a * 0.8);
  g.lineTo(0, a * 1.3);
  g.closePath();
  g.fill();
  g.restore();
}

/** Hemmstoff: ähnliche Form, blockiert das aktive Zentrum (kompetitiv) */
function inhibitorShape(v: View, x: number, y: number, a: number, color: string): void {
  const g = v.g;
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x - a * 1.3, y - a);
  g.lineTo(x + a * 1.3, y - a);
  g.lineTo(x + a * 0.4, y + a * 1.2);
  g.lineTo(x - a * 0.4, y + a * 1.2);
  g.closePath();
  g.fill();
  g.restore();
}

/* ---------------- Diagramme ---------------- */

function drawPlots(v: View, r: Rect, s: EnzymeView): void {
  card(v, r, v.th.series[0]);
  const y = cardTitle(v, r, v.tr('enzPlots'), v.th.series[0]);
  const infoH = (s.simple ? 40 : 58) + (r.w < 520 ? 16 : 0);
  const avail = r.y + r.h - y - infoH;
  const vMax = Math.max(1.2, enzymeRate(1e6, optimumTemperature(), 7, false) * 1.1);
  // oben breit v-[S], darunter v-T und v-pH nebeneinander (oder übereinander, wenn schmal)
  const topH = Math.round(avail * 0.5);
  const sPlot: Rect = { x: r.x + 6, y, w: r.w - 18, h: topH };
  const botY = y + topH + 2;
  const botH = avail - topH - 2;
  const tPlot: Rect = { x: r.x + 6, y: botY, w: (r.w - 18) / 2, h: botH };
  const pPlot: Rect = { x: r.x + 6 + (r.w - 18) / 2, y: botY, w: (r.w - 18) / 2, h: botH };
  // v gegen [S]
  const ax = axes(v, sPlot, { x1: S_MAX, y1: vMax, xTicks: ticks(S_MAX, 5), yTicks: ticks(vMax, 3), xLabel: '[S] in mmol/L', yLabel: v.tr('axisVrel'), xFmt: (x) => v.fmt.num(x, 0), yFmt: (n) => v.fmt.num(n, 1), padLeft: 34 });
  const curveS = (inh: boolean) => Array.from({ length: 121 }, (_, i) => [(S_MAX * i) / 120, enzymeRate((S_MAX * i) / 120, s.T, s.pH, inh)] as [number, number]);
  if (s.inhibitor) polyline(v, ax, curveS(false), withAlpha(v.th.series[0]!, 0.35), { width: 2 });
  polyline(v, ax, curveS(s.inhibitor), v.th.series[0]!, { width: 2.6, dash: s.inhibitor ? [7, 5] : [] });
  marker(v, ax, s.S, enzymeRate(s.S, s.T, s.pH, s.inhibitor), v.th.series[0]!);
  if (s.numbers) {
    // v_max/2 bei K_M
    const km = ENZYME.km * (s.inhibitor ? 1 + ENZYME.inhib : 1);
    const half = enzymeRate(1e9, s.T, s.pH, false) / 2;
    guide(v, ax, km, half);
    label(v, `K_M = ${v.fmt.num(km, 0)}`, ax.X(km) + 4, ax.bottom - 8, { size: 11, color: v.th.muted, halo: true });
  }
  // v gegen T
  const axT = axes(v, tPlot, { x1: 80, y1: vMax, xTicks: ticks(80, 4), yTicks: ticks(vMax, 2), xLabel: 'ϑ in °C', yLabel: '', xFmt: (x) => v.fmt.num(x, 0), yFmt: (n) => v.fmt.num(n, 1), padLeft: 34 });
  polyline(v, axT, Array.from({ length: 161 }, (_, i) => [(80 * i) / 160, enzymeRate(s.S, (80 * i) / 160 + K0, s.pH, s.inhibitor)] as [number, number]), v.th.series[3]!, { width: 2.4 });
  marker(v, axT, s.T - K0, enzymeRate(s.S, s.T, s.pH, s.inhibitor), v.th.series[3]!);
  // v gegen pH
  const axP = axes(v, pPlot, { x0: 2, x1: 12, y1: vMax, xTicks: [2, 4, 6, 8, 10, 12], yTicks: ticks(vMax, 2), xLabel: 'pH', yLabel: '', xFmt: (x) => v.fmt.num(x, 0), yFmt: (n) => v.fmt.num(n, 1), padLeft: 34 });
  polyline(v, axP, Array.from({ length: 121 }, (_, i) => [2 + (10 * i) / 120, enzymeRate(s.S, s.T, 2 + (10 * i) / 120, s.inhibitor)] as [number, number]), v.th.series[2]!, { width: 2.4 });
  marker(v, axP, s.pH, enzymeRate(s.S, s.T, s.pH, s.inhibitor), v.th.series[2]!);
  // Kennzahlen
  const x0 = r.x + 16;
  let ty = r.y + r.h - infoH + 4;
  const vNow = enzymeRate(s.S, s.T, s.pH, s.inhibitor);
  ty += paragraph(v, v.tr('vNow', { v: v.fmt.num(vNow, 2), b: v.fmt.num(boundFraction(s.S, s.inhibitor) * 100, 0) }), x0, ty, r.w - 32, { size: 12.5, weight: 650, maxLines: 2 }) + 2;
  if (!s.simple) paragraph(v, v.tr('optLine', { t: v.fmt.num(optimumTemperature() - K0, 0) }), x0, ty, r.w - 32, { size: 11.5, color: v.th.muted, maxLines: Math.min(2, Math.floor((r.y + r.h - ty - 4) / 16)), whole: true });
}

function marker(v: View, ax: Axes, x: number, y: number, color: string): void {
  const g = v.g;
  g.save();
  g.fillStyle = color;
  g.strokeStyle = v.th.bg;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(ax.X(x), ax.Y(y), 5, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
}

function guide(v: View, ax: Axes, x: number, y: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.muted, 0.8);
  g.setLineDash([3, 4]);
  g.beginPath();
  g.moveTo(ax.left, ax.Y(y));
  g.lineTo(ax.X(x), ax.Y(y));
  g.lineTo(ax.X(x), ax.bottom);
  g.stroke();
  g.restore();
}
