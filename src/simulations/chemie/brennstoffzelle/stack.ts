/**
 * Ansicht Stapel: viele Zellen in Reihe mit Gaszufuhr und Wasserabfluss,
 * Anwendung (Bild oder Umriss), Tank und Rechenweg nach Faraday.
 */

import { roundRect, subText, withAlpha } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { fuelCell, SUBSTANCE_COLORS, VM_25, type Application, type FuelCellId, type StackState } from './model';
import { arrow, fitBottom, linesCard, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

type Img = CanvasImageSource & { width: number; height: number };

export interface StackViewOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  id: FuelCellId;
  app: Application;
  state: StackState;
  cells: number;
  area: number;
  current: number;
  /** Tankinhalt in kg (Anfang) und noch übrig (Anteil 0 … 1). */
  tank: number;
  tankLeft: number;
  /** Animationsphase für die Gasströme. */
  phase: number;
  stackImg: Img | null;
  tankImg: Img | null;
  appImg: Img | null;
  hide: boolean;
  fmt: (v: number, d: number) => string;
  narrow: boolean;
}

/** Umriss der Anwendung, wenn kein Foto da ist. */
function drawAppOutline(g: CanvasRenderingContext2D, t: Theme, app: Application, b: Box): void {
  const c = withAlpha(t.text, 0.55);
  g.save();
  g.strokeStyle = c;
  g.fillStyle = withAlpha(t.text, 0.06);
  g.lineWidth = 2;
  g.lineJoin = 'round';
  const { x, y, w, h } = b;
  const wheel = (cx: number, cy: number, r: number) => {
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  };
  if (app.id === 'car') {
    g.beginPath();
    g.moveTo(x + w * 0.05, y + h * 0.75);
    g.lineTo(x + w * 0.08, y + h * 0.5);
    g.lineTo(x + w * 0.3, y + h * 0.45);
    g.lineTo(x + w * 0.42, y + h * 0.25);
    g.lineTo(x + w * 0.7, y + h * 0.25);
    g.lineTo(x + w * 0.85, y + h * 0.45);
    g.lineTo(x + w * 0.95, y + h * 0.52);
    g.lineTo(x + w * 0.95, y + h * 0.75);
    g.closePath();
    g.fill();
    g.stroke();
    wheel(x + w * 0.25, y + h * 0.78, h * 0.12);
    wheel(x + w * 0.77, y + h * 0.78, h * 0.12);
  } else if (app.id === 'bus') {
    roundRect(g, x + w * 0.04, y + h * 0.22, w * 0.92, h * 0.52, 8);
    g.fill();
    g.stroke();
    for (let i = 0; i < 5; i++) g.strokeRect(x + w * (0.1 + i * 0.16), y + h * 0.3, w * 0.12, h * 0.16);
    roundRect(g, x + w * 0.3, y + h * 0.12, w * 0.4, h * 0.1, 4);
    g.stroke();
    wheel(x + w * 0.2, y + h * 0.78, h * 0.1);
    wheel(x + w * 0.8, y + h * 0.78, h * 0.1);
  } else if (app.id === 'home') {
    g.beginPath();
    g.moveTo(x + w * 0.15, y + h * 0.45);
    g.lineTo(x + w * 0.5, y + h * 0.12);
    g.lineTo(x + w * 0.85, y + h * 0.45);
    g.lineTo(x + w * 0.85, y + h * 0.92);
    g.lineTo(x + w * 0.15, y + h * 0.92);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeRect(x + w * 0.42, y + h * 0.62, w * 0.16, h * 0.3);
  } else if (app.id === 'backup') {
    g.beginPath();
    g.moveTo(x + w * 0.5, y + h * 0.05);
    g.lineTo(x + w * 0.38, y + h * 0.8);
    g.moveTo(x + w * 0.5, y + h * 0.05);
    g.lineTo(x + w * 0.62, y + h * 0.8);
    for (let k = 1; k < 5; k++) {
      g.moveTo(x + w * (0.5 - 0.024 * k * 1.25), y + h * (0.05 + 0.15 * k));
      g.lineTo(x + w * (0.5 + 0.024 * k * 1.25), y + h * (0.05 + 0.15 * k));
    }
    g.stroke();
    roundRect(g, x + w * 0.12, y + h * 0.7, w * 0.3, h * 0.22, 4);
    g.fill();
    g.stroke();
  } else {
    roundRect(g, x + w * 0.2, y + h * 0.3, w * 0.6, h * 0.5, 6);
    g.fill();
    g.stroke();
    g.strokeRect(x + w * 0.32, y + h * 0.4, w * 0.36, h * 0.3);
  }
  g.restore();
}

/** Stapel aus Zellen; bei vielen Zellen wird ein Teil ausgelassen (Bruchstelle). */
function drawStack(
  g: CanvasRenderingContext2D,
  t: Theme,
  b: Box,
  cells: number,
  img: Img | null,
  flowing: boolean,
  phase: number,
): { minus: { x: number; y: number }; plus: { x: number; y: number } } {
  const rc = roleColors(t);
  const end = Math.max(8, b.w * 0.06);
  const inner: Box = { x: b.x + end, y: b.y + b.h * 0.08, w: b.w - 2 * end, h: b.h * 0.84 };
  if (img) {
    const r = fitBottom(img, b);
    g.drawImage(img, r.x, r.y, r.w, r.h);
  } else {
    // Endplatten und Zugstangen
    g.fillStyle = mixColor(SUBSTANCE_COLORS.steelPlate, t.bg, t.dark ? 0.5 : 0.1);
    roundRect(g, b.x, b.y, end, b.h, 3);
    g.fill();
    roundRect(g, b.x + b.w - end, b.y, end, b.h, 3);
    g.fill();
    g.strokeStyle = withAlpha(t.text, 0.4);
    g.lineWidth = 2;
    for (const yy of [b.y + 6, b.y + b.h - 6]) {
      g.beginPath();
      g.moveTo(b.x - 4, yy);
      g.lineTo(b.x + b.w + 4, yy);
      g.stroke();
    }
    const shown = Math.min(cells, 24);
    const sw = inner.w / shown;
    for (let i = 0; i < shown; i++) {
      const x = inner.x + i * sw;
      g.fillStyle = mixColor(SUBSTANCE_COLORS.graphitePlate, t.bg, t.dark ? 0.35 : 0.2);
      g.fillRect(x, inner.y, sw * 0.62, inner.h);
      g.fillStyle = mixColor(SUBSTANCE_COLORS.membrane, t.bg, t.dark ? 0.55 : 0.2);
      g.fillRect(x + sw * 0.62, inner.y, sw * 0.38, inner.h);
    }
    if (cells > shown) {
      // Bruchstelle in der Mitte
      const mx = inner.x + inner.w / 2;
      g.fillStyle = t.bg;
      g.beginPath();
      g.moveTo(mx - 8, inner.y - 4);
      g.lineTo(mx + 2, inner.y + inner.h * 0.3);
      g.lineTo(mx - 4, inner.y + inner.h * 0.6);
      g.lineTo(mx + 6, inner.y + inner.h + 4);
      g.lineTo(mx + 14, inner.y + inner.h + 4);
      g.lineTo(mx + 4, inner.y + inner.h * 0.6);
      g.lineTo(mx + 10, inner.y + inner.h * 0.3);
      g.lineTo(mx, inner.y - 4);
      g.closePath();
      g.fill();
    }
  }
  // Gasströme längs des Stapels (immer gezeichnet)
  if (flowing) {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const f = (phase * 0.35 + i / n) % 1;
      g.fillStyle = withAlpha(SUBSTANCE_COLORS.hydrogen, 0.95);
      g.strokeStyle = withAlpha(t.text, 0.4);
      g.beginPath();
      g.arc(inner.x + f * inner.w, inner.y + 7, 3.2, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = withAlpha(SUBSTANCE_COLORS.water, 0.9);
      g.beginPath();
      g.arc(inner.x + (1 - f) * inner.w, inner.y + inner.h - 7, 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  subText(g, '−', b.x + end / 2, b.y - 10, { size: 18, family: t.font, weight: 800, color: rc.ox });
  subText(g, '+', b.x + b.w - end / 2, b.y - 10, { size: 18, family: t.font, weight: 800, color: rc.red });
  return { minus: { x: b.x + end / 2, y: b.y }, plus: { x: b.x + b.w - end / 2, y: b.y } };
}

/** Tank als liegender Zylinder mit Füllstand. */
function drawTank(g: CanvasRenderingContext2D, t: Theme, b: Box, left: number, img: Img | null, label: string): void {
  const r = b.h / 2;
  // Mit Bild steht die Beschriftung rechts neben dem Tank (auf dem dunklen Bild wäre sie unlesbar)
  let labelAt: { x: number; align: 'left' | 'center' } = { x: b.x + b.w / 2, align: 'center' };
  if (img) {
    const fr = fitBottom(img, b);
    g.save();
    g.font = `700 12px ${t.font}`;
    const lw = g.measureText(label).width;
    g.restore();
    // Bild und Text nebeneinander, zusammen mittig im Tankbereich
    const ix = Math.max(b.x - 40, b.x + b.w / 2 - (fr.w + 8 + lw) / 2);
    g.drawImage(img, ix, fr.y, fr.w, fr.h);
    labelAt = { x: ix + fr.w + 8, align: 'left' };
  } else {
    g.fillStyle = withAlpha(t.text, 0.06);
    g.strokeStyle = withAlpha(t.text, 0.55);
    g.lineWidth = 1.6;
    roundRect(g, b.x, b.y, b.w, b.h, r);
    g.fill();
    g.stroke();
  }
  // Füllstand als Band unter dem Tank (immer gezeichnet)
  const bar: Box = { x: b.x + r * 0.6, y: b.y + b.h + 6, w: b.w - r * 1.2, h: 8 };
  g.fillStyle = withAlpha(t.text, 0.1);
  roundRect(g, bar.x, bar.y, bar.w, bar.h, 4);
  g.fill();
  g.fillStyle = withAlpha(t.series[2]!, 0.85);
  roundRect(g, bar.x, bar.y, Math.max(0, bar.w * left), bar.h, 4);
  g.fill();
  subText(g, label, labelAt.x, b.y + b.h / 2, { size: 12, family: t.font, weight: 700, color: t.text, align: labelAt.align, halo: t.bg, haloWidth: 3 });
}

export function drawStackView(g: CanvasRenderingContext2D, o: StackViewOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const st = o.state;
  const f = fuelCell(o.id);
  const { box } = o;
  const n = (v: number, d: number) => o.fmt(v, d);
  const auto = (v: number) => (Math.abs(v) >= 100 ? n(v, 0) : Math.abs(v) >= 10 ? n(v, 1) : Math.abs(v) >= 1 ? n(v, 2) : n(v, 3));
  const sceneW = o.narrow ? box.w : box.w * 0.56;
  const scene: Box = { x: box.x, y: box.y, w: sceneW, h: o.narrow ? box.h * 0.5 : box.h };
  const panel: Box = o.narrow ? { x: box.x, y: box.y + box.h * 0.5 + 8, w: box.w, h: box.h * 0.5 - 8 } : { x: box.x + sceneW + 10, y: box.y, w: box.w - sceneW - 10, h: box.h };
  // Anwendung oben
  const appBox: Box = { x: scene.x + 6, y: scene.y + 4, w: scene.w * 0.42, h: scene.h * (o.narrow ? 0.22 : 0.3) };
  if (o.appImg) {
    const r = fitBottom(o.appImg, appBox);
    g.drawImage(o.appImg, r.x, r.y, r.w, r.h);
  } else drawAppOutline(g, t, o.app, appBox);
  subText(g, o.app.name[o.lang], appBox.x + appBox.w + 10, appBox.y + 16, { size: 14, family: t.font, weight: 700, color: t.text, align: 'left' });
  const pText = o.hide ? 'P = ?' : `P = ${st.P >= 1000 ? `${n(st.P / 1000, 1)} kW` : `${auto(st.P)} W`}`;
  subText(g, pText, appBox.x + appBox.w + 10, appBox.y + 38, { size: 13, family: t.font, weight: 700, color: roleColors(t).power, align: 'left' });
  subText(g, `${o.cells} × ${f.short}`, appBox.x + appBox.w + 10, appBox.y + 58, { size: 12, family: t.font, color: t.muted, align: 'left' });
  // Stapel in der Mitte
  const sb: Box = { x: scene.x + scene.w * 0.12, y: scene.y + scene.h * 0.44, w: scene.w * 0.76, h: scene.h * 0.26 };
  const poles = drawStack(g, t, sb, o.cells, o.stackImg, !st.overLimit && o.current > 0, o.phase);
  // Zu- und Abströme
  const fuel = f.fuel === 'CH3OH(l)' ? 'CH₃OH' : 'H₂';
  arrow(g, sb.x - 46, sb.y + sb.h * 0.2, sb.x - 6, sb.y + sb.h * 0.2, t.text, 2.2, 8);
  subText(g, fuel, sb.x - 48, sb.y + sb.h * 0.2 - 12, { size: 12, family: t.font, weight: 700, color: t.text, align: 'left' });
  arrow(g, sb.x + sb.w + 46, sb.y + sb.h * 0.2, sb.x + sb.w + 6, sb.y + sb.h * 0.2, t.text, 2.2, 8);
  subText(g, de ? 'Luft' : 'air', sb.x + sb.w + 48, sb.y + sb.h * 0.2 - 12, { size: 12, family: t.font, weight: 700, color: t.text, align: 'right' });
  arrow(g, sb.x + sb.w * 0.5, sb.y + sb.h + 4, sb.x + sb.w * 0.5, sb.y + sb.h + 26, withAlpha(SUBSTANCE_COLORS.water, 0.9), 2.4, 8);
  subText(
    g,
    o.hide ? (de ? 'Wasser: ?' : 'water: ?') : `${de ? 'Wasser' : 'water'}: ${st.waterGH >= 1000 ? `${auto(st.waterGH / 1000)} kg/h` : `${auto(st.waterGH)} g/h`}`,
    sb.x + sb.w * 0.5 + 8,
    sb.y + sb.h + 20,
    {
      size: 12,
      family: t.font,
      weight: 600,
      color: t.text,
      align: 'left',
      halo: t.bg,
      haloWidth: 3,
    },
  );
  // Kabel zu den Polen mit Spannung
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.6);
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(poles.minus.x, poles.minus.y - 20);
  g.lineTo(poles.minus.x, sb.y - 34);
  g.lineTo(poles.plus.x, sb.y - 34);
  g.lineTo(poles.plus.x, poles.plus.y - 20);
  g.stroke();
  g.restore();
  subText(g, o.hide ? 'U = ?' : `U = ${auto(st.U)} V · I = ${auto(o.current)} A`, sb.x + sb.w / 2, sb.y - 42, { size: 13, family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 4 });
  // Tank unten
  if (o.tank > 0 && o.app.id !== 'school') {
    const tb: Box = { x: scene.x + scene.w * 0.2, y: scene.y + scene.h * 0.84, w: scene.w * 0.6, h: Math.min(34, scene.h * 0.09) };
    const label = `${de ? 'Tank' : 'tank'}: ${n(o.tank * o.tankLeft, o.tank < 10 ? 2 : 1)} kg ${fuel}`;
    drawTank(g, t, tb, o.tankLeft, o.tankImg, label);
  } else if (o.app.id === 'home') {
    subText(g, o.app.note[o.lang], scene.x + scene.w / 2, scene.y + scene.h * 0.9, { size: 12, family: t.font, color: t.muted, halo: t.bg, haloWidth: 3 });
  }
  // Rechenweg
  const lines: CardLine[] = [];
  const zF = `${f.z} · 96 485 C/mol`;
  lines.push({ text: de ? 'Stromdichte' : 'Current density', head: true });
  lines.push({ text: `j = I / A = ${auto(o.current)} A / ${n(o.area, 0)} cm² = ${n(st.j, 3)} A/cm²` });
  lines.push({ text: de ? 'Spannung (Kennlinie, Reihenschaltung)' : 'Voltage (characteristic, series)', head: true });
  lines.push({ text: o.hide ? `U = n · U_Zelle` : `U = ${o.cells} · ${n(st.cellU, 3)} V = ${auto(st.U)} V` });
  lines.push({ text: o.hide ? 'P = U · I' : `P = U · I = ${st.P >= 1000 ? `${n(st.P / 1000, 2)} kW` : `${auto(st.P)} W`}`, color: roleColors(t).power });
  lines.push({ text: de ? `Verbrauch (Faraday, z = ${f.z})` : `Consumption (Faraday, z = ${f.z})`, head: true });
  lines.push({ text: `ṅ = n · I / (z · F) = ${o.cells} · ${auto(o.current)} A / (${zF})` });
  if (!o.hide) {
    lines.push({ text: `ṅ(${fuel}) = ${n(st.fuelMol * 1000, st.fuelMol < 0.001 ? 4 : 2)} mmol/s = ${auto(st.fuelGH)} g/h` });
    if (st.fuelLMin > 0) lines.push({ text: `V̇ = ṅ · ${n(VM_25, 2)} L/mol = ${auto(st.fuelLMin)} L/min (25 °C)` });
    lines.push({ text: `${de ? 'Luft' : 'air'} (λ = 2): ${auto(st.airLMin)} L/min` });
    if (o.tank > 0 && o.app.id !== 'school') {
      lines.push({ text: de ? 'Laufzeit mit vollem Tank' : 'Running time with a full tank', head: true });
      lines.push({ text: `t = ${n(o.tank * 1000, 0)} g / ${auto(st.fuelGH)} g/h = ${n(st.runtime, st.runtime < 10 ? 2 : 1)} h`, bold: true });
    }
    lines.push({ text: `${de ? 'Wärme' : 'heat'}: ${st.heat >= 1000 ? `${n(st.heat / 1000, 1)} kW` : `${auto(st.heat)} W`} (${de ? 'Brennwert' : 'HHV'})`, color: roleColors(t).heat });
  }
  if (st.overLimit) lines.push({ text: de ? 'Zu viel Strom für diese Fläche: Die Zellspannung bricht zusammen.' : 'Too much current for this area: the cell voltage collapses.', color: t.series[1] });
  lines.push({ text: o.app.note[o.lang] });
  linesCard(g, t, panel, de ? 'Rechenweg' : 'Calculation', lines, roleColors(t).power);
}
