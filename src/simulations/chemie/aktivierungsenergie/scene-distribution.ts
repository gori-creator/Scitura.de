/**
 * Ansicht „Energieverteilung“: Maxwell-Boltzmann-Verteilung der Teilchenenergien
 * bei zwei Temperaturen, E_A als Linie, Fläche darüber eingefärbt, Ausläufer
 * vergrößert; dazu ein Teilchenbild und der Anteil über E_A in Zahlen.
 */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrheniusFactor } from '../../../sim-core/chem';
import { axes, card, cardTitle, clipTo, label, paragraph, ticks, wrap, type Axes, type View } from './common';
import { aboveEa, K0, mbDensity, meanEnergy, particleEnergies, perPower, tailZoom } from './model';
import { sciText } from './scene-collision';

export interface DistView {
  /** Temperaturen in K */
  T1: number;
  T2: number;
  two: boolean;
  ea: number;
  numbers: boolean;
  simple: boolean;
}

export function drawDistribution(v: View, r: Rect, s: DistView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const plotW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.62);
  const plotH = narrow ? Math.round(r.h * 0.4) : r.h - 2 * pad;
  const plot: Rect = { x: pad, y: pad, w: plotW, h: plotH };
  const side: Rect = narrow ? { x: pad, y: plot.y + plot.h + pad, w: r.w - 2 * pad, h: r.h - plot.h - 3 * pad } : { x: pad + plotW + pad, y: pad, w: r.w - plotW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, plot, () => drawPlot(v, plot, s));
  clipTo(v, side, () => drawSide(v, side, s));
}

function temps(s: DistView): number[] {
  return s.two ? [s.T1, s.T2] : [s.T1];
}

function colorFor(v: View, i: number): string {
  return i === 0 ? v.th.series[1]! : v.th.series[3]!;
}

function drawPlot(v: View, r: Rect, s: DistView): void {
  const g = v.g;
  card(v, r, v.th.series[1]);
  const y = cardTitle(v, r, v.tr('distTitle'), v.th.series[1]);
  const Ts = temps(s);
  const Tmax = Math.max(...Ts);
  const rtMax = (8.314462618 * Tmax) / 1000;
  const xMax = Math.max(s.ea * 1.25, rtMax * 10);
  const peak = Math.max(...Ts.map((T) => mbDensity((8.314462618 * T) / 2000, T)));
  const yMax = peak * 1.15;
  const ax = axes(v, { x: r.x + 6, y, w: r.w - 18, h: r.y + r.h - y - 4 }, {
    x1: xMax,
    y1: yMax,
    xTicks: ticks(xMax, 6),
    yTicks: [],
    xLabel: v.tr('axisE'),
    yLabel: v.tr('axisShare'),
    xFmt: (x) => v.fmt.num(x, 0),
    padLeft: 22,
  });
  // Flächen über E_A und Kurven
  Ts.forEach((T, i) => {
    const col = colorFor(v, i);
    area(v, ax, T, s.ea, xMax, col, 1);
    curve(v, ax, T, xMax, col, i === 1 ? [7, 5] : []);
    if (!s.simple) {
      const em = meanEnergy(T);
      g.save();
      g.strokeStyle = withAlpha(col, 0.7);
      g.setLineDash([2, 4]);
      g.beginPath();
      g.moveTo(ax.X(em), ax.bottom);
      g.lineTo(ax.X(em), ax.Y(mbDensity(em, T)));
      g.stroke();
      g.restore();
    }
  });
  // E_A
  const xe = ax.X(s.ea);
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(xe, ax.bottom);
  g.lineTo(xe, ax.top);
  g.stroke();
  g.restore();
  // E_A-Beschriftung und Legende als Block neben der E_A-Linie
  const leftHalf = xe < (ax.left + ax.right) / 2;
  const lx = leftHalf ? xe + 6 : xe - 6;
  const align = leftHalf ? 'left' : 'right';
  label(v, s.numbers ? `E_A = ${v.fmt.num(s.ea, 0)} kJ/mol` : 'E_A', lx, ax.top + 6, { size: 12, weight: 650, align, halo: true });
  let ly = ax.top + 24;
  Ts.forEach((T, i) => {
    label(v, `${v.tr(i === 0 ? 'legT1' : 'legT2')} = ${v.fmt.num(T - K0, 0)} °C`, lx, ly, { size: 12, weight: 650, color: colorFor(v, i), align, halo: true });
    ly += 17;
  });
  if (!s.simple) label(v, v.tr('meanMark'), lx, ly, { size: 11, color: v.th.muted, align, halo: true });
  // Ausschnitt: Ausläufer vergrößert
  const zoom = tailZoom(s.ea, Tmax, peak);
  // erst ab 100-fach nötig; darunter ist die Fläche im Diagramm selbst sichtbar
  if (zoom >= 100 && s.ea < xMax) {
    const w = ax.right - ax.left;
    const box: Rect = { x: ax.left + w * 0.3, y: ly + 10, w: w * 0.7 - 4, h: 0 };
    box.h = Math.min(170, ax.bottom - 30 - box.y);
    if (box.w > 120 && box.h > 70) inset(v, box, s, zoom, xMax);
  }
}

/** Kurve f(E) */
function curve(v: View, ax: Axes, T: number, xMax: number, color: string, dash: number[]): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2.6;
  g.setLineDash(dash);
  g.beginPath();
  for (let i = 0; i <= 300; i++) {
    const e = (xMax * i) / 300;
    const px = ax.X(e);
    const py = ax.Y(mbDensity(e, T));
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.stroke();
  g.restore();
}

/** Fläche unter f(E) ab E_A (mit Faktor für den vergrößerten Ausschnitt) */
function area(v: View, ax: Axes, T: number, ea: number, xMax: number, color: string, factor: number): void {
  const g = v.g;
  if (ea >= xMax) return;
  g.save();
  g.fillStyle = withAlpha(color, 0.28);
  g.beginPath();
  g.moveTo(ax.X(ea), ax.bottom);
  for (let i = 0; i <= 120; i++) {
    const e = ea + ((xMax - ea) * i) / 120;
    g.lineTo(ax.X(e), Math.max(ax.top, ax.Y(mbDensity(e, T) * factor)));
  }
  g.lineTo(ax.X(xMax), ax.bottom);
  g.closePath();
  g.fill();
  g.restore();
}

/** Kasten mit dem Ausläufer ab E_A, um 10^k vergrößert */
function inset(v: View, b: Rect, s: DistView, zoom: number, xMax: number): void {
  const g = v.g;
  roundRect(g, b.x, b.y, b.w, b.h, 6);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = withAlpha(v.th.axis, 0.6);
  g.lineWidth = 1;
  g.stroke();
  const x0 = s.ea * 0.9;
  // Höhe nach dem größten vergrößerten Wert im Ausschnitt
  const top = Math.max(...temps(s).map((T) => mbDensity(x0, T))) * zoom * 1.1;
  const ax: Axes = {
    left: b.x + 6,
    right: b.x + b.w - 6,
    top: b.y + 22,
    bottom: b.y + b.h - 6,
    X: (e: number) => b.x + 6 + ((e - x0) / (xMax - x0)) * (b.w - 12),
    Y: (d: number) => b.y + b.h - 6 - (d / top) * (b.h - 30),
    invX: (px: number) => x0 + ((px - b.x - 6) / (b.w - 12)) * (xMax - x0),
  };
  g.save();
  g.beginPath();
  g.rect(b.x, b.y, b.w, b.h);
  g.clip();
  temps(s).forEach((T, i) => {
    const col = colorFor(v, i);
    area(v, ax, T, s.ea, xMax, col, zoom);
    g.strokeStyle = col;
    g.lineWidth = 2;
    g.setLineDash(i === 1 ? [6, 4] : []);
    g.beginPath();
    for (let k = 0; k <= 100; k++) {
      const e = x0 + ((xMax - x0) * k) / 100;
      const py = Math.max(ax.top, ax.Y(mbDensity(e, T) * zoom));
      if (k === 0) g.moveTo(ax.X(e), py);
      else g.lineTo(ax.X(e), py);
    }
    g.stroke();
  });
  g.setLineDash([]);
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(ax.X(s.ea), ax.bottom);
  g.lineTo(ax.X(s.ea), ax.top);
  g.stroke();
  g.restore();
  const k = Math.round(Math.log10(zoom));
  const sup = String(k).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
  label(v, v.tr('insetTitle', { z: `10${sup}` }), b.x + 8, b.y + 10, { size: 11, weight: 600, color: v.th.muted });
}

/* ---------------- Teilchenbild und Zahlen ---------------- */

/** Faktor als Zahl, sehr große oder sehr kleine Werte mit Zehnerpotenz */
function factorText(v: View, f: number): string {
  return f >= 1e5 || f < 0.01 ? sciText(v, f) : v.fmt.num(f, f < 10 ? 2 : f < 100 ? 1 : 0);
}

function drawSide(v: View, r: Rect, s: DistView): void {
  card(v, r, v.th.series[3]);
  let y = cardTitle(v, r, v.tr('partTitle'), v.th.series[3]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  const Ts = temps(s);
  // Alle Texte vorab: Das Teilchenbild gibt Höhe ab, bevor Sätze entfallen (Schrift bis 11 px)
  type Item = { t: string; size: number; weight?: number; color?: string };
  const items: Item[] = [{ t: v.tr('gridNote'), size: 11, color: v.th.muted }];
  if (s.numbers) {
    for (const [i, T] of Ts.entries()) {
      const f = aboveEa(s.ea, T);
      const { count, power } = perPower(f);
      const sup = String(power).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
      const text = f >= 0.01 ? v.tr('shareBig', { t: v.fmt.num(T - K0, 0), p: v.fmt.num(f * 100, 1) }) : v.tr('sharePer', { t: v.fmt.num(T - K0, 0), n: v.fmt.num(count, count < 10 ? 1 : 0), z: `10${sup}`, s: sciText(v, f) });
      items.push({ t: text, size: 12, weight: 600, color: colorFor(v, i) });
    }
    if (s.two) {
      const ratio = aboveEa(s.ea, s.T2) / aboveEa(s.ea, s.T1);
      const arrFac = arrheniusFactor(s.ea, s.T1, s.T2);
      items.push({ t: v.tr('ratio', { r: factorText(v, ratio) }), size: 13, weight: 700 });
      if (!s.simple) items.push({ t: v.tr('ratioArr', { r: factorText(v, arrFac) }), size: 11.5, color: v.th.muted });
    }
  }
  items.push({ t: v.tr(s.two ? 'distExplain2' : 'distExplain1'), size: 11.5, color: v.th.muted });
  const minLines = items.map((it) => wrap(v, it.t, w, 11, it.weight ?? 400).length);
  const textNeed = minLines.reduce((a, n) => a + n * 14 + 5, 0) + 8;
  const gridW = Ts.length === 2 ? (w - 12) / 2 : Math.min(w, 220);
  // Zelle: höchstens 15 px, sonst so, dass die Texte darunter Platz haben (mindestens 6 px)
  const cell = Math.max(6, Math.min(gridW / 10, 15, (r.y + r.h - y - 4 - 28 - textNeed) / 10));
  Ts.forEach((T, i) => {
    const gx = x0 + i * (gridW + 12);
    particleGrid(v, gx, y + 4, cell, T, s.ea, colorFor(v, i), 4 * meanEnergy(Math.min(...Ts)));
    label(v, `${v.fmt.num(T - K0, 0)} °C`, gx + cell * 5, y + cell * 10 + 14, { size: 11.5, weight: 650, align: 'center', color: colorFor(v, i) });
  });
  y += cell * 10 + 28;
  // jeder Absatz: so groß wie möglich (bis zur Sollgröße), mindestens 11 px, nie weniger Zeilen als bei 11 px nötig
  items.forEach((it, i) => {
    const used = paragraph(v, it.t, x0, y, w, { size: it.size, weight: it.weight, color: it.color, lineHeight: Math.round(it.size * 1.25), maxLines: Math.max(minLines[i]!, Math.floor((r.y + r.h - y - 6 - minLines.slice(i + 1).reduce((a, n) => a + n * 14 + 5, 0)) / Math.round(it.size * 1.25))), whole: true });
    y += used + 5;
  });
}

/** 100 Teilchen (Quantile der Verteilung), Farbe nach Energie, Ring bei E ≥ E_A */
/** Farbskala für beide Bilder gleich (scale = Energie für volles Orange) */
function particleGrid(v: View, x: number, y: number, cell: number, T: number, ea: number, accent: string, scale: number): void {
  const g = v.g;
  const energies = particleEnergies(100, T);
  // gemischt anordnen, damit keine Treppe entsteht
  for (let i = 0; i < 100; i++) {
    const k = (i * 37) % 100;
    const e = energies[k]!;
    const col = i % 10;
    const row = Math.floor(i / 10);
    const cx = x + col * cell + cell / 2;
    const cy = y + row * cell + cell / 2;
    const f = Math.min(1, e / scale);
    g.fillStyle = mixColor(v.th.series[0]!, '#ff7a2a', f);
    g.beginPath();
    g.arc(cx, cy, Math.max(0, cell * 0.36), 0, Math.PI * 2);
    g.fill();
    if (e >= ea) {
      g.strokeStyle = accent;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(cx, cy, Math.max(0, cell * 0.48), 0, Math.PI * 2);
      g.stroke();
    }
  }
}
