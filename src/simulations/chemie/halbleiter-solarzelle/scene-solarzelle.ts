/**
 * Ansicht „Solarzelle“: Querschnitt mit Lampe, Photonen, Elektron-Loch-Paaren
 * und äußerem Stromkreis (Strom, Spannung), Kennlinie I(U) und Leistung P(U)
 * mit Arbeitspunkt und Punkt größter Leistung, Wirkungsgrad. Teil „Farbe“:
 * ein Photon, Energiebalken (nutzbar, Wärme, geht durch).
 */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, label, loc, measure, paragraph, T, wrap, type View } from './common';
import { drawCellSection, drawElectron, drawHole, drawLamp, drawLoad, drawMeter, drawWave, legendRow, lightColor, lightName } from './devices';
import {
  cellCurrent,
  cutoffWavelength,
  efficiency,
  fillFactor,
  lightCurrent,
  maxPowerPoint,
  MATERIALS,
  openCircuitVoltage,
  operatingPoint,
  photonSplit,
  thermalVoltage,
  type CellState,
} from './model';
import { drawSide, type GuessOption, type SideSpec } from './scene-side';

export type ColorGuess = 'blau' | 'rot' | 'gleich';

export const COLOR_GUESS_NAME: Record<ColorGuess, { de: string; en: string }> = {
  blau: { de: 'blaues Licht', en: 'blue light' },
  rot: { de: 'rotes Licht', en: 'red light' },
  gleich: { de: 'kein Unterschied', en: 'no difference' },
};

/** Größter Lastwiderstand im Regler: ab hier gilt der Stromkreis als offen (Ω) */
export const LOAD_OPEN = 10;
/** Achsen der Kennlinie (fest, damit Vergleiche sichtbar bleiben) */
export const U_MAX = 0.8;
const I_MAX = 4.4;
const P_MAX = 2.6;

export interface SolarViewState {
  part: 'kennlinie' | 'farbe';
  on: boolean;
  ir: number;
  ld: number;
  ct: number;
  wl: number;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
  /** Leistung und Wirkungsgrad verdeckt (Aufgabenmodus) */
  hide: boolean;
}

export const cellOf = (s: Pick<SolarViewState, 'ir' | 'ct'>): CellState => ({ irradiance: s.ir, celsius: s.ct });
export const resistance = (ld: number): number => (ld >= LOAD_OPEN ? Infinity : ld);

/** Arbeitspunkt (bei Licht aus: alles 0) */
export function workPoint(s: Pick<SolarViewState, 'on' | 'ir' | 'ct' | 'ld'>): { u: number; i: number; p: number } {
  return s.on ? operatingPoint(resistance(s.ld), cellOf(s)) : { u: 0, i: 0, p: 0 };
}

/** Lastwiderstand (Ω) für einen Punkt (U, I) der Kennlinie */
export function loadAtVoltage(u: number, cs: CellState): number {
  const voc = openCircuitVoltage(cs);
  if (voc <= 0) return 0;
  if (u >= voc * 0.995) return LOAD_OPEN;
  const i = cellCurrent(Math.max(0, u), cs);
  if (i <= 1e-6) return LOAD_OPEN;
  return Math.max(0, Math.min(LOAD_OPEN, Math.round((u / i) * 100) / 100));
}

/* ------------------------------------------------------------------ */
/* Aufteilung                                                          */
/* ------------------------------------------------------------------ */

interface SolarLayout {
  cell: Rect;
  chart: Rect;
  info: Rect;
  narrow: boolean;
}

function layout(r: Rect, part: 'kennlinie' | 'farbe'): SolarLayout {
  const pad = 10;
  const narrow = r.w < 560;
  if (!narrow) {
    const lw = Math.round((r.w - 3 * pad) * 0.5);
    const rw = r.w - 3 * pad - lw;
    const h = r.h - 2 * pad;
    const top = Math.round(h * (part === 'kennlinie' ? 0.6 : 0.44));
    return {
      cell: { x: pad, y: pad, w: lw, h },
      chart: { x: 2 * pad + lw, y: pad, w: rw, h: top },
      info: { x: 2 * pad + lw, y: 2 * pad + top, w: rw, h: h - top - pad },
      narrow,
    };
  }
  const h = r.h - 2 * pad;
  const a = Math.round((h - 2 * pad) * (part === 'kennlinie' ? 0.37 : 0.44));
  const b = Math.round((h - 2 * pad) * (part === 'kennlinie' ? 0.37 : 0.24));
  return {
    cell: { x: pad, y: pad, w: r.w - 2 * pad, h: a },
    chart: { x: pad, y: 2 * pad + a, w: r.w - 2 * pad, h: b },
    info: { x: pad, y: 3 * pad + a + b, w: r.w - 2 * pad, h: h - a - b - 2 * pad },
    narrow,
  };
}

export function drawSolarView(v: View, r: Rect, s: SolarViewState): void {
  const lay = layout(r, s.part);
  const cs = cellOf(s);
  const op = workPoint(s);
  drawCellScene(v, lay.cell, s, op);
  if (s.part === 'kennlinie') {
    drawChart(v, lay.chart, s, cs, op);
    drawValues(v, lay.info, s, cs, op);
  } else {
    drawEnergyBar(v, lay.chart, s);
    drawSide(v, lay.info, colorSide(v, s));
  }
}

/* ------------------------------------------------------------------ */
/* Zelle und Stromkreis                                                */
/* ------------------------------------------------------------------ */

function drawCellScene(v: View, r: Rect, s: SolarViewState, op: { u: number; i: number; p: number }): void {
  const g = v.g;
  const accent = v.th.series[3]!;
  card(v, r, accent);
  const farbe = s.part === 'farbe';
  const y0 = cardTitle(v, r, farbe ? T(v, 'Solarzelle im Querschnitt', 'Solar cell in cross-section') : T(v, 'Solarzelle im Stromkreis', 'Solar cell in a circuit'), accent, T(v, 'Solarzelle', 'Solar cell'));
  clipTo(v, r, () => {
    const A: Rect = { x: r.x + 12, y: y0 - 2, w: r.w - 24, h: r.y + r.h - y0 - 30 };
    const cellW = farbe ? Math.max(120, Math.min(A.w * 0.56, 260)) : Math.max(110, Math.min(A.w * 0.46, 200));
    const lampW = Math.min(farbe ? 80 : 64, cellW * 0.5);
    const lampTop = A.y + 2;
    const showLoad = s.part === 'kennlinie';
    const cellX = A.x + 6;
    const lampH = Math.max(22, lampW * 0.42);
    const cellTop = lampTop + lampH + (farbe ? (A.w < 330 ? 14 : 34) : A.w < 330 ? 30 : Math.max(46, A.h * 0.2));
    // Teil „Farbe“: unten bleibt Platz für „Photon geht durch“ und das Spektralband
    const specY = r.y + r.h - 36;
    const cellH = farbe ? Math.max(50, Math.min(specY - 40 - cellTop, 300)) : Math.max(60, Math.min(A.h - (cellTop - A.y) - (showLoad ? 8 : 22), 230));
    const { color, dashed } = farbe ? lightColor(v, s.wl) : { color: v.th.series[3]!, dashed: false };
    const lamp = drawLamp(v, cellX + cellW / 2, lampTop, lampW, s.on, color, { y: cellTop - 4, x0: cellX + cellW * 0.1, x1: cellX + cellW * 0.9 });
    const geo = drawCellSection(v, { x: cellX, y: cellTop, w: cellW, h: cellH }, { depletion: true, label: false });
    // Photonen und Paare
    const split = photonSplit(s.wl);
    const n = s.on && s.ir > 0 ? (farbe ? 3 : Math.max(1, Math.round((s.ir / 1000) * 6))) : 0;
    const absorbed = !farbe || split.absorbed;
    const rand = seededRandom(31);
    const time = v.still ? 0.37 : v.time;
    const open = !Number.isFinite(resistance(s.ld)) && s.part === 'kennlinie';
    const exitY = geo.cell.y + geo.cell.h + (farbe ? 12 : 4);
    for (let k = 0; k < n; k++) {
      const px = cellX + cellW * (farbe ? 0.3 + 0.2 * k : 0.12 + 0.76 * ((k + 0.5) / n)) + (rand() - 0.5) * 6;
      const sx = lamp.x + (px - lamp.x) * 0.5;
      const ph = (time * 0.4 + k / Math.max(1, n)) % 1;
      const run = Math.min(1, ph / 0.32);
      const tipY = lamp.y + 4 + (geo.junction - lamp.y - 4) * run;
      const tipX = sx + (px - sx) * run;
      if (ph < 0.32 || !absorbed) {
        const endY = absorbed ? tipY : Math.min(exitY, lamp.y + 4 + (exitY - lamp.y) * Math.min(1, ph / 0.55));
        const endX = absorbed ? tipX : sx + (px - sx) * Math.min(1, ph / 0.55);
        if (ph < 0.97) {
          const tail = Math.max(lamp.y + 2, endY - 30);
          const tailX = sx + (endX - sx) * ((tail - lamp.y) / Math.max(1, endY - lamp.y));
          g.save();
          g.globalAlpha = absorbed ? 1 : Math.max(0.2, 1 - ph);
          drawWave(v, tailX, tail, endX, endY, color, dashed, { amp: 3.2, waves: 2.2, phase: v.still ? 0 : time * 9 });
          g.restore();
        }
      }
      if (absorbed && farbe && split.heat > 0.05 && ph >= 0.32 && ph < 0.62) {
        // Überschussenergie wird Wärme: kurze Wellenlinien am Absorptionspunkt
        const len = 8 + 26 * (split.heat / split.energy);
        const fadeH = ph > 0.5 ? Math.max(0, 1 - (ph - 0.5) / 0.12) : 1;
        g.save();
        g.globalAlpha = fadeH;
        for (const dx of [-9, 0, 9]) drawWave(v, px + dx, geo.junction - 2, px + dx, geo.junction - 2 - len, v.th.series[3]!, false, { head: false, amp: 2, waves: 1.5, width: 1.8, phase: v.still ? 0 : time * 9 });
        g.restore();
      }
      if (absorbed && ph >= 0.32) {
        const u = Math.min(1, (ph - 0.32) / 0.5);
        const fade = ph > 0.88 ? Math.max(0, 1 - (ph - 0.88) / 0.12) : 1;
        const nTarget = geo.nLayer.y + geo.nLayer.h / 2;
        const pTarget = geo.cell.y + geo.cell.h - 8;
        const ey = geo.junction + (nTarget - geo.junction) * u;
        const hy = geo.junction + (pTarget - geo.junction) * u;
        drawElectron(v, px - 6, ey, 4.4, open ? 1 : fade);
        drawHole(v, px + 6, hy, 4.6, fade);
      }
    }
    if (n > 0 && farbe && !split.absorbed) label(v, T(v, 'Photon geht durch', 'photon passes through'), cellX + cellW / 2, geo.cell.y + geo.cell.h + 24, { size: 12, weight: 700, align: 'center', color: v.th.muted, halo: true });
    label(v, A.w > 330 ? T(v, 'n-Schicht (dünn)', 'n layer (thin)') : T(v, 'n-Schicht', 'n layer'), cellX + 8, geo.nLayer.y + geo.nLayer.h / 2, { size: 11.5, weight: 650, color: v.th.series[0], halo: true });
    label(v, A.w > 330 ? T(v, 'p-Schicht (dick)', 'p layer (thick)') : T(v, 'p-Schicht', 'p layer'), cellX + 8, geo.pLayer.y + geo.pLayer.h - 12, { size: 11.5, weight: 650, color: v.th.series[1], halo: true });
    if (A.w > 330) label(v, T(v, 'Sperrschicht', 'depletion layer'), cellX + cellW - 6, geo.junction + 12, { size: 11, color: v.th.muted, align: 'right', halo: true });
    if (farbe) {
      if (!s.on) label(v, T(v, 'Licht aus', 'light off'), cellX + cellW / 2, geo.cell.y + geo.cell.h / 2, { size: 12.5, color: v.th.muted, align: 'center' });
      else if (split.absorbed && split.heat > 0.05) {
        const txt = T(v, 'Überschuss → Wärme', 'excess → heat');
        const lx = cellX + cellW + 10;
        const room = A.x + A.w - lx;
        // passt das Wort nicht in eine Zeile, in zwei Zeilen setzen
        const lines = measure(v, txt, 11.5, 650) <= room ? [txt] : txt.split(' → ').map((t, i) => (i ? `→ ${t}` : t));
        lines.forEach((ln, i) => label(v, ln, lx, geo.junction - 12 + i * 14, { size: 11.5, weight: 650, color: v.th.series[3] }));
      }
      // Foto „So sieht sie aus“ in der freien Fläche rechts neben dem Querschnitt, unter dem Wärme-Hinweis
      const ph = v.image('zelle');
      if (ph && ph.width > 0) {
        const px0 = cellX + cellW + 10;
        const top = geo.junction + 38;
        const bot = geo.cell.y + geo.cell.h - 4;
        const side = Math.min(A.x + A.w - px0, bot - top - 14, 96);
        if (side >= 56) {
          const k = Math.min(side / ph.width, side / ph.height);
          const iw = ph.width * k;
          const ih = ph.height * k;
          const ix = px0 + (A.x + A.w - px0 - iw) / 2;
          g.drawImage(ph, ix, bot - 14 - ih, iw, ih);
          label(v, T(v, 'So sieht sie aus', 'What it looks like'), ix + iw / 2, bot - 6, { size: 11, color: v.th.muted, align: 'center' });
        }
      }
      drawSpectrum(v, { x: A.x + 6, y: specY, w: A.w - 12, h: 10 }, s, color);
      return;
    }
    // äußerer Stromkreis
    const xr = A.x + A.w - 16;
    const x0 = cellX + cellW + 12;
    const yTop = A.y + 8;
    const yBot = geo.botPin.y;
    const lineCol = v.th.text;
    const state: 'load' | 'short' | 'open' = s.ld <= 0 ? 'short' : s.ld >= LOAD_OPEN ? 'open' : 'load';
    g.save();
    g.strokeStyle = lineCol;
    g.lineWidth = 2;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(geo.topPin.x, geo.topPin.y);
    g.lineTo(x0, geo.topPin.y);
    g.lineTo(x0, yTop);
    g.lineTo(xr, yTop);
    g.lineTo(xr, yTop + 1);
    g.stroke();
    g.beginPath();
    g.moveTo(geo.botPin.x + 3, yBot);
    g.lineTo(xr, yBot);
    g.stroke();
    g.restore();
    drawLoad(v, xr, yTop, yBot, state);
    // Voltmeter parallel zur Zelle
    const xv = x0 + (xr - x0) * 0.34;
    const xa = x0 + (xr - x0) * 0.72;
    const ym = (yTop + yBot) / 2;
    g.save();
    g.strokeStyle = lineCol;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(xv, yTop);
    g.lineTo(xv, ym - 14);
    g.moveTo(xv, ym + 14);
    g.lineTo(xv, yBot);
    g.stroke();
    g.fillStyle = lineCol;
    for (const yy of [yTop, yBot]) {
      g.beginPath();
      g.arc(xv, yy, 2.6, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    const f = v.fmt;
    drawMeter(v, xv, ym, 'V', `${f.num(op.u, 2)} V`);
    drawMeter(v, xa, yTop, 'A', `${f.num(op.i, 2)} A`);
    // Elektronen im äußeren Kreis (Geschwindigkeit wächst mit dem Strom)
    if (op.i > 0.01) {
      const path: [number, number][] = [
        [geo.topPin.x, geo.topPin.y],
        [x0, geo.topPin.y],
        [x0, yTop],
        [xr, yTop],
        [xr, yBot],
        [geo.botPin.x + 3, yBot],
      ];
      let total = 0;
      const segs = path.slice(1).map((p, i) => {
        const a = path[i]!;
        const len = Math.hypot(p[0] - a[0], p[1] - a[1]);
        total += len;
        return { a, p, len };
      });
      const spacing = 26;
      const speed = 14 + (op.i / 4) * 46;
      const off = v.still ? 0 : (time * speed) % spacing;
      for (let d = off; d < total; d += spacing) {
        let rem = d;
        for (const sg of segs) {
          if (rem <= sg.len) {
            const x = sg.a[0] + ((sg.p[0] - sg.a[0]) * rem) / sg.len;
            const y = sg.a[1] + ((sg.p[1] - sg.a[1]) * rem) / sg.len;
            const nearMeter = Math.hypot(x - xa, y - yTop) < 16;
            if (!nearMeter && !(Math.abs(x - xr) < 12 && y > yTop + (yBot - yTop) * 0.3 && y < yTop + (yBot - yTop) * 0.7 && state !== 'short')) drawElectron(v, x, y, 3.4);
            break;
          }
          rem -= sg.len;
        }
      }
    }
    const loadText = state === 'short' ? T(v, 'Kurzschluss', 'short circuit') : state === 'open' ? T(v, 'offen', 'open') : T(v, `Last ${f.num(s.ld, 2)} Ω`, `Load ${f.num(s.ld, 2)} Ω`);
    label(v, loadText, xr - 14, yBot - 12, { size: 12, weight: 650, align: 'right', halo: true });
    if (A.w > 330) label(v, T(v, 'Elektronen fließen außen von der n- zur p-Seite', 'Electrons flow outside from the n to the p side'), A.x + 4, A.y + A.h - 4, { size: 11.5, color: v.th.muted });
  });
}


/** Spektralband 300–1500 nm mit Marke für das gewählte Licht und die Grenze von Silicium */
function drawSpectrum(v: View, b: Rect, s: SolarViewState, lightCol: string): void {
  const g = v.g;
  const NM0 = 300;
  const NM1 = 1500;
  const X = (nm: number) => b.x + (b.w * (nm - NM0)) / (NM1 - NM0);
  const steps = Math.max(24, Math.round(b.w / 2));
  g.save();
  roundRect(g, b.x, b.y, b.w, b.h, 4);
  g.clip();
  for (let k = 0; k < steps; k++) {
    const nm = NM0 + ((NM1 - NM0) * (k + 0.5)) / steps;
    const lc = lightColor(v, nm);
    g.fillStyle = withAlpha(lc.color, lc.dashed ? 0.28 : 0.9);
    g.fillRect(b.x + (b.w * k) / steps, b.y, b.w / steps + 0.6, b.h);
  }
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  roundRect(g, b.x, b.y, b.w, b.h, 4);
  g.stroke();
  g.restore();
  const limit = cutoffWavelength(MATERIALS.si.gap);
  const xl = X(limit);
  g.save();
  g.setLineDash([3, 2]);
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(xl, b.y - 7);
  g.lineTo(xl, b.y + b.h);
  g.stroke();
  g.restore();
  const limText = s.simple ? T(v, 'Grenze Silicium', 'silicon limit') : T(v, `Grenze Silicium ${v.fmt.num(limit, 0)} nm`, `silicon limit ${v.fmt.num(limit, 0)} nm`);
  const lw = measure(v, limText, 11.5, 600);
  label(v, limText, Math.max(b.x, Math.min(b.x + b.w - lw, xl - lw / 2)), b.y - 15, { size: 11.5, weight: 600, color: v.th.muted });
  // gewähltes Licht
  const xw = X(Math.max(NM0, Math.min(NM1, s.wl)));
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(xw, b.y - 3);
  g.lineTo(xw, b.y + b.h + 3);
  g.stroke();
  g.restore();
  const nm = `${v.fmt.num(s.wl, 0)} nm · ${lightName(v, s.wl)}`;
  const tw = measure(v, nm, 12.5, 650);
  label(v, nm, Math.max(b.x, Math.min(b.x + b.w - tw, xw - tw / 2)), b.y + b.h + 15, { size: 12.5, weight: 650, color: s.on ? lightCol : v.th.muted });
}

/* ------------------------------------------------------------------ */
/* Kennlinie                                                           */
/* ------------------------------------------------------------------ */

function drawChart(v: View, r: Rect, s: SolarViewState, cs: CellState, op: { u: number; i: number; p: number }): void {
  const g = v.g;
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Kennlinie: Strom und Leistung', 'Characteristic: current and power'), accent, T(v, 'Kennlinie', 'Characteristic'));
  clipTo(v, r, () => {
    const legH = r.w < 420 ? 36 : 20;
    const L = 44;
    const R = 36;
    const plot: Rect = { x: r.x + L, y: y0 + legH, w: r.w - L - R - 6, h: r.y + r.h - y0 - legH - 30 };
    if (plot.w < 60 || plot.h < 50) return;
    const X = (u: number) => plot.x + (plot.w * Math.min(u, U_MAX)) / U_MAX;
    const YI = (i: number) => plot.y + plot.h - (plot.h * Math.max(0, Math.min(i, I_MAX))) / I_MAX;
    const YP = (p: number) => plot.y + plot.h - (plot.h * Math.max(0, Math.min(p, P_MAX))) / P_MAX;
    const iCol = v.th.series[0]!;
    const pCol = v.th.series[3]!;
    // Gitter und Achsen
    g.save();
    g.strokeStyle = v.th.grid;
    g.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      g.beginPath();
      g.moveTo(plot.x, YI(i));
      g.lineTo(plot.x + plot.w, YI(i));
      g.stroke();
    }
    g.strokeStyle = v.th.axis;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(plot.x, plot.y);
    g.lineTo(plot.x, plot.y + plot.h);
    g.lineTo(plot.x + plot.w, plot.y + plot.h);
    g.stroke();
    g.restore();
    for (let i = 0; i <= 4; i++) label(v, String(i), plot.x - 6, YI(i), { size: 11, color: iCol, align: 'right' });
    for (const p of [0, 1, 2]) label(v, String(p), plot.x + plot.w + 6, YP(p), { size: 11, color: pCol });
    for (const u of [0, 0.2, 0.4, 0.6, 0.8]) label(v, v.fmt.num(u, 1), X(u), plot.y + plot.h + 11, { size: 11, color: v.th.muted, align: 'center' });
    label(v, T(v, 'Spannung U in V', 'Voltage U in V'), plot.x + plot.w / 2, plot.y + plot.h + 24, { size: 11.5, color: v.th.muted, align: 'center' });
    legendRow(v, r.x + 14, y0 - 4, r.w - 28, [
      {
        draw: (x, y) => {
          g.save();
          g.strokeStyle = iCol;
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(x - 6, y);
          g.lineTo(x + 6, y);
          g.stroke();
          g.restore();
        },
        text: T(v, 'Strom I in A (links)', 'current I in A (left)'),
      },
      {
        draw: (x, y) => {
          g.save();
          g.strokeStyle = pCol;
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(x - 6, y);
          g.lineTo(x + 6, y);
          g.stroke();
          g.restore();
        },
        text: T(v, 'Leistung P in W (rechts)', 'power P in W (right)'),
      },
    ]);
    const voc = openCircuitVoltage(cs);
    const isc = lightCurrent(cs);
    const curve = (fn: (u: number) => number, col: string) => {
      g.save();
      g.strokeStyle = col;
      g.lineWidth = 2.6;
      g.globalAlpha = s.on ? 1 : 0.45;
      g.beginPath();
      const end = Math.min(voc, U_MAX);
      const N = 80;
      for (let k = 0; k <= N; k++) {
        const u = (end * k) / N;
        const yy = fn(u);
        if (k === 0) g.moveTo(X(u), yy);
        else g.lineTo(X(u), yy);
      }
      g.stroke();
      g.restore();
    };
    if (voc > 0) {
      curve((u) => YI(cellCurrent(u, cs)), iCol);
      curve((u) => YP(u * cellCurrent(u, cs)), pCol);
    }
    // Punkt größter Leistung und Kurzschluss/Leerlauf
    if (voc > 0) {
      const mpp = maxPowerPoint(cs);
      g.save();
      g.setLineDash([4, 3]);
      g.strokeStyle = withAlpha(v.th.text, 0.5);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(X(mpp.u), plot.y + plot.h);
      g.lineTo(X(mpp.u), YP(mpp.p));
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = pCol;
      g.strokeStyle = v.th.bg;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(X(mpp.u), YP(mpp.p) - 7);
      g.lineTo(X(mpp.u) + 7, YP(mpp.p));
      g.lineTo(X(mpp.u), YP(mpp.p) + 7);
      g.lineTo(X(mpp.u) - 7, YP(mpp.p));
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
      const mppLeft = X(mpp.u) - plot.x > 120;
      // nicht auf die Beschriftung „Kurzschluss“ legen (z. B. bei halber Lichtstärke): dann über die Stromkurve
      let mppY = plot.y + plot.h * 0.6;
      if (Math.abs(mppY - (YI(isc) + 12)) < 16) mppY = YI(isc) - 14;
      if (plot.h > 115 && s.on) label(v, T(v, 'größte Leistung', 'maximum power'), X(mpp.u) + (mppLeft ? -7 : 7), mppY, { size: 11.5, weight: 650, color: pCol, align: mppLeft ? 'right' : 'left', halo: true });
      // Kurzschlussstrom und Leerlaufspannung
      g.save();
      g.fillStyle = iCol;
      g.beginPath();
      g.arc(X(0), YI(isc), 4.5, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(X(voc), YI(0), 4.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
      label(v, T(v, 'Kurzschluss', 'short circuit'), X(0) + 9, YI(isc) + 12, { size: 11.5, weight: 650, color: iCol, halo: true });
      label(v, T(v, 'Leerlauf', 'open circuit'), Math.min(X(voc), plot.x + plot.w - 4), YI(0) - 11, { size: 11.5, weight: 650, color: iCol, align: voc / U_MAX > 0.8 ? 'right' : 'center', halo: true });
    }
    // Arbeitspunkt
    if (s.on && voc > 0) {
      g.save();
      g.setLineDash([3, 3]);
      g.strokeStyle = withAlpha(v.th.text, 0.6);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(X(op.u), plot.y + plot.h);
      g.lineTo(X(op.u), YI(op.i));
      g.stroke();
      g.setLineDash([]);
      for (const [yy, col] of [
        [YI(op.i), iCol],
        [YP(op.p), pCol],
      ] as const) {
        g.fillStyle = v.th.bg;
        g.strokeStyle = col;
        g.lineWidth = 3;
        g.beginPath();
        g.arc(X(op.u), yy, 6, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      g.restore();
      const opLeft = X(op.u) - plot.x > 120;
      if (plot.h > 115) label(v, T(v, 'Arbeitspunkt', 'operating point'), X(op.u) + (opLeft ? -7 : 7), plot.y + plot.h * 0.8, { size: 11.5, weight: 700, align: opLeft ? 'right' : 'left', halo: true });
    }
    if (!s.on) label(v, T(v, 'Licht aus: So würde die Kurve aussehen.', 'Light off: this is what the curve would look like.'), plot.x + plot.w * 0.5, plot.y + plot.h * 0.5, { size: 12.5, weight: 600, color: v.th.muted, align: 'center', halo: true });
    v.hit('chart', plot);
  });
}

/* ------------------------------------------------------------------ */
/* Werte                                                               */
/* ------------------------------------------------------------------ */

export function situationText(v: View, s: SolarViewState, op: { u: number; i: number }, cs: CellState): string {
  const voc = openCircuitVoltage(cs);
  if (!s.on) return T(v, 'Das Licht ist aus: Es fließt kein Strom. Tippe „Licht an“.', 'The light is off: no current flows. Tap “Light on”.');
  if (s.ir <= 0) return T(v, 'Ohne Licht entstehen keine Elektron-Loch-Paare.', 'Without light no electron-hole pairs form.');
  if (s.ld <= 0) return T(v, 'Kurzschluss: Der Strom ist am größten, die Spannung ist 0, also auch die Leistung.', 'Short circuit: the current is largest, the voltage is 0, so the power is 0 too.');
  if (s.ld >= LOAD_OPEN) return T(v, 'Offener Stromkreis: Die Spannung ist am größten (Leerlaufspannung), der Strom ist 0, also auch die Leistung.', 'Open circuit: the voltage is largest (open-circuit voltage), the current is 0, so the power is 0 too.');
  const mpp = maxPowerPoint(cs);
  if (Math.abs(op.u - mpp.u) < 0.012 * Math.max(1, voc)) return T(v, 'Hier gibt die Zelle die größte Leistung ab.', 'Here the cell delivers its maximum power.');
  return T(v, 'Ändere die Last: Wo ist die Leistung am größten?', 'Change the load: where is the power largest?');
}

function drawValues(v: View, r: Rect, s: SolarViewState, cs: CellState, op: { u: number; i: number; p: number }): void {
  const accent = v.th.series[2]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Messwerte', 'Readings'), accent);
  clipTo(v, r, () => {
    const f = v.fmt;
    const q = (txt: string) => (s.hide ? '?' : txt);
    const rows: [string, string][] = [
      [T(v, 'Strom I', 'Current I'), `${f.num(op.i, 2)} A`],
      [T(v, 'Spannung U', 'Voltage U'), `${f.num(op.u, 3)} V`],
      [T(v, 'Leistung P = U · I', 'Power P = U · I'), q(`${f.num(op.p, 2)} W`)],
      [T(v, 'Wirkungsgrad', 'Efficiency'), q(`${f.num(efficiency(op.p, s.ir) * 100, 1)} %`)],
    ];
    if (!s.simple) {
      const ff = fillFactor(cs);
      rows.push([T(v, 'Füllfaktor FF', 'Fill factor FF'), q(f.num(ff, 3))]);
    }
    const sit = situationText(v, s, op, cs);
    const sitLines = Math.min(3, wrap(v, sit, r.w - 32, 13.5, 600).length);
    const lineH = Math.max(16, Math.min(24, (r.y + r.h - y0 - 24 - sitLines * 19) / rows.length));
    let y = y0 + 4;
    const x = r.x + 16;
    rows.forEach(([name, val], i) => {
      label(v, name, x, y + lineH / 2, { size: 13.5, color: v.th.muted });
      label(v, val, r.x + r.w - 16, y + lineH / 2, { size: 14.5, weight: 700, align: 'right' });
      if (i < rows.length - 1) {
        v.g.save();
        v.g.strokeStyle = withAlpha(v.th.text, 0.1);
        v.g.beginPath();
        v.g.moveTo(x, y + lineH);
        v.g.lineTo(r.x + r.w - 16, y + lineH);
        v.g.stroke();
        v.g.restore();
      }
      y += lineH;
    });
    y += 6;
    if (!s.simple && r.h > 190) {
      const ut = thermalVoltage(s.ct);
      const formula = T(v, `I = I_L − I_0 · (e^(U/U_T) − 1),  U_T = ${f.num(ut * 1000, 1)} mV`, `I = I_L − I_0 · (e^(U/U_T) − 1),  U_T = ${f.num(ut * 1000, 1)} mV`);
      y += paragraph(v, formula, x, y, r.w - 32, { size: 12.5, color: v.th.muted, maxH: 36 }) + 2;
      const iK = f.num(lightCurrent(cs), 2);
      const uL = f.num(openCircuitVoltage(cs), 3);
      y += paragraph(v, T(v, `Kurzschlussstrom I_K = ${iK} A, Leerlaufspannung U_L = ${uL} V`, `Short-circuit current I_K = ${iK} A, open-circuit voltage U_L = ${uL} V`), x, y, r.w - 32, { size: 12.5, color: v.th.muted, maxH: 36 }) + 2;
    }
    paragraph(v, sit, x, y, r.w - 32, { size: 13.5, weight: 600, color: v.th.series[2], maxH: r.y + r.h - y - 8 });
  });
}

/* ------------------------------------------------------------------ */
/* Teil „Farbe“                                                        */
/* ------------------------------------------------------------------ */

function drawEnergyBar(v: View, r: Rect, s: SolarViewState): void {
  const g = v.g;
  const accent = v.th.series[2]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Energie eines Photons', 'Energy of one photon'), accent);
  clipTo(v, r, () => {
    const f = v.fmt;
    const gap = MATERIALS.si.gap;
    const sp = photonSplit(s.wl);
    const E = sp.energy;
    const SCALE = 4.2;
    const x0 = r.x + 20;
    const w = r.w - 40;
    const barY = y0 + 38;
    const barH = 26;
    const X = (e: number) => x0 + (w * Math.min(e, SCALE)) / SCALE;
    const { color } = lightColor(v, s.wl);
    label(v, T(v, `${f.num(s.wl, 0)} nm: ${f.num(E, 2)} eV`, `${f.num(s.wl, 0)} nm: ${f.num(E, 2)} eV`), x0, y0 + 12, { size: 14, weight: 700, color });
    // Skala
    g.save();
    g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.1 : 0.06);
    roundRect(g, x0, barY, w, barH, 6);
    g.fill();
    g.restore();
    const usable = sp.absorbed ? sp.usable : 0;
    // Vor „Licht an“ (und beim Vermuten) nur der Gesamtbalken, die Aufteilung kommt erst danach
    const early = s.ask && !s.on;
    if (early) {
      g.save();
      g.fillStyle = withAlpha(color, 0.5);
      roundRect(g, x0, barY, X(E) - x0, barH, 6);
      g.fill();
      g.restore();
    } else if (sp.absorbed) {
      g.save();
      g.fillStyle = withAlpha(v.th.series[2]!, 0.8);
      roundRect(g, x0, barY, X(usable) - x0, barH, 6);
      g.fill();
      g.fillStyle = withAlpha(v.th.series[3]!, 0.85);
      g.fillRect(X(usable), barY, X(E) - X(usable), barH);
      g.restore();
    } else {
      g.save();
      g.setLineDash([5, 4]);
      g.strokeStyle = color;
      g.lineWidth = 2;
      roundRect(g, x0, barY, X(E) - x0, barH, 6);
      g.stroke();
      g.restore();
    }
    // Bandlücke als Marke
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(X(gap), barY - 6);
    g.lineTo(X(gap), barY + barH + 6);
    g.stroke();
    g.restore();
    label(v, s.simple ? T(v, 'Bandlücke', 'band gap') : T(v, `Bandlücke ${f.num(gap, 2)} eV`, `band gap ${f.num(gap, 2)} eV`), X(gap) + 6, barY - 12, { size: 12, weight: 650 });
    // Beschriftung unter dem Balken
    const ty = barY + barH + 16;
    let rows = 1;
    if (early) return;
    if (sp.absorbed) {
      const share = (sp.usable / E) * 100;
      let a = s.simple ? T(v, `nutzbar ${f.num(share, 0)} %`, `usable ${f.num(share, 0)} %`) : T(v, `nutzbar ${f.num(sp.usable, 2)} eV (${f.num(share, 0)} %)`, `usable ${f.num(sp.usable, 2)} eV (${f.num(share, 0)} %)`);
      let b = s.simple ? T(v, `Wärme ${f.num(100 - share, 0)} %`, `heat ${f.num(100 - share, 0)} %`) : T(v, `Wärme ${f.num(sp.heat, 2)} eV (${f.num(100 - share, 0)} %)`, `heat ${f.num(sp.heat, 2)} eV (${f.num(100 - share, 0)} %)`);
      // Aufgabenmodus: Lösung nicht verraten
      if (s.hide) {
        a = T(v, 'nutzbar: ?', 'usable: ?');
        b = T(v, 'Wärme: ?', 'heat: ?');
      }
      label(v, a, x0, ty, { size: 12.5, weight: 650, color: v.th.series[2] });
      const bx = Math.max(x0 + measure(v, a, 12.5, 650) + 14, X(usable));
      // passt „Wärme“ nicht mehr daneben, kommt es in die nächste Zeile
      if (bx + measure(v, b, 12.5, 650) > x0 + w) {
        rows = 2;
        label(v, b, x0, ty + 18, { size: 12.5, weight: 650, color: v.th.series[3] });
      } else label(v, b, bx, ty, { size: 12.5, weight: 650, color: v.th.series[3] });
    } else {
      label(v, T(v, 'Zu wenig Energie: Das Photon geht durch die Zelle.', 'Too little energy: the photon passes through the cell.'), x0, ty, { size: 12.5, weight: 650, color: v.th.muted });
    }
    const ruleC = ty + 22 + 18 * (rows - 1);
    const room = r.y + r.h - (ruleC - 8) - 6;
    if (r.h > 120 && room >= 16) {
      const long = T(v, 'Ein Photon → höchstens ein Elektron-Loch-Paar.', 'One photon → at most one electron-hole pair.');
      const short = T(v, 'Max. 1 Elektron-Loch-Paar pro Photon.', 'At most 1 electron-hole pair per photon.');
      const rule = room < 32 && measure(v, long, 12) > w ? short : long;
      if (measure(v, rule, 12) > w && room < 32) {
        // zu wenig Platz für zwei Zeilen: Satz weglassen statt abschneiden
      } else if (measure(v, rule, 12) > w) paragraph(v, rule, x0, ruleC - 8, w, { size: 12, color: v.th.muted, maxH: Math.min(34, room) });
      else label(v, rule, x0, ruleC, { size: 12, color: v.th.muted });
    }
  });
}

/** Richtige Vermutung zu „blau oder rot“: bei gleicher Lichtleistung nutzt die Zelle rotes Licht besser */
export const COLOR_RIGHT: ColorGuess = 'rot';

function colorSide(v: View, s: SolarViewState): SideSpec {
  const accent = v.th.series[2]!;
  const f = v.fmt;
  const gap = MATERIALS.si.gap;
  const blue = photonSplit(450);
  const red = photonSplit(650);
  const options: GuessOption[] = (['blau', 'rot', 'gleich'] as ColorGuess[]).map((id) => ({ id, text: loc(v, COLOR_GUESS_NAME[id]) }));
  const cur = photonSplit(s.wl);
  const shareCur = cur.absorbed ? (cur.usable / cur.energy) * 100 : 0;
  const base = T(
    v,
    `Blau (450 nm): ${f.num((gap / blue.energy) * 100, 0)} % der Energie nutzbar, Rot (650 nm): ${f.num((gap / red.energy) * 100, 0)} %; der Rest wird Wärme. Bei gleicher Lichtenergie hat rotes Licht mehr Photonen (650/450 ≈ 1,4-mal so viele), und jedes liefert ein Elektron. Das Elektron hat höchstens die Energie der Bandlücke; der Überschuss wird Wärme. Mehr Energie ist also nicht besser.`,
    `Blue (450 nm): ${f.num((gap / blue.energy) * 100, 0)} % of the energy usable, red (650 nm): ${f.num((gap / red.energy) * 100, 0)} %; the rest becomes heat. With the same light energy, red light has more photons (650/450 ≈ 1.4 times as many), and each yields one electron. That electron has at most the energy of the band gap; the excess becomes heat. More energy is therefore not better.`,
  );
  const now = cur.absorbed
    ? T(v, ` Dein Licht (${f.num(s.wl, 0)} nm): ${f.num(shareCur, 0)} % nutzbar.`, ` Your light (${f.num(s.wl, 0)} nm): ${f.num(shareCur, 0)} % usable.`)
    : T(v, ` Dein Licht (${f.num(s.wl, 0)} nm) hat zu wenig Energie und geht durch.`, ` Your light (${f.num(s.wl, 0)} nm) has too little energy and passes through.`);
  return {
    accent,
    question: T(v, 'Gleich viel Lichtenergie, einmal blau (450 nm), einmal rot (650 nm). Welches nutzt die Silicium-Zelle besser?', 'The same light energy, once blue (450 nm), once red (650 nm). Which does the silicon cell use better?'),
    options,
    guess: s.guess,
    ask: s.ask,
    done: s.on,
    started: s.on,
    hintIdle: T(v, 'Jetzt „Licht an“ antippen und die Wellenlänge verändern.', 'Now tap “Light on” and change the wavelength.'),
    warn: s.warn,
    result: { head: T(v, 'Rotes Licht wird besser genutzt.', 'Red light is used better.'), right: COLOR_RIGHT, text: s.hide ? base : base + now },
  };
}
