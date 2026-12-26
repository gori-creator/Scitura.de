/**
 * Ansicht Kreislauf (Schulversuch): Solarmodul → Elektrolyseur →
 * Gasspeicher für Wasserstoff und Sauerstoff → Brennstoffzelle → Ventilator.
 * Gasstände, Bläschen, Strom und Flügel sind immer gezeichnet; Fotos nur für
 * Solarmodul, Brennstoffzelle und Ventilator.
 */

import { roundRect, subText, withAlpha } from '../../../sim-core';
import { atomColor, drawSphere, mixColor } from '../../../sim-core/chem';
import { KIT, kitFuelCellVoltage, SUBSTANCE_COLORS, type CyclePhase, type CycleState } from './model';
import { alongPath, arrow, atomPalette, card, fitBottom, fitFont, roleColors, type Box, type Lang, type Pt, type Theme } from './util';

type Img = CanvasImageSource & { width: number; height: number };

export interface CycleViewOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  state: CycleState;
  phase: CyclePhase;
  sun: number;
  /** Animationszeit in s (Bläschen, Flügel, Elektronen). */
  time: number;
  fanAngle: number;
  solarImg: Img | null;
  kitImg: Img | null;
  fanImg: Img | null;
  hide: boolean;
  fmt: (v: number, d: number) => string;
}

export interface CycleLayout {
  scene: Box;
  /** Antippbare Geräte: Sonne/Solarmodul (Speichern) und Ventilator (Nutzen). */
  hits: { id: CyclePhase; box: Box }[];
}

/** Sonne mit Strahlen; Stärke 0 … 1. */
function drawSun(g: CanvasRenderingContext2D, t: Theme, x: number, y: number, r: number, sun: number, time: number): void {
  const c = t.series[1]!;
  g.save();
  g.globalAlpha = 0.25 + 0.75 * sun;
  g.fillStyle = withAlpha(c, 0.85);
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = c;
  g.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + time * 0.2;
    g.beginPath();
    g.moveTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3);
    g.lineTo(x + Math.cos(a) * r * (1.6 + 0.3 * sun), y + Math.sin(a) * r * (1.6 + 0.3 * sun));
    g.stroke();
  }
  g.restore();
}

/** Solarmodul (Foto oder gezeichnet); gibt die Anschlüsse zurück. */
function drawSolar(g: CanvasRenderingContext2D, t: Theme, b: Box, img: Img | null): { minus: Pt; plus: Pt } {
  if (img) {
    const r = fitBottom(img, b);
    g.drawImage(img, r.x, r.y, r.w, r.h);
  } else {
    g.save();
    g.fillStyle = mixColor(t.series[0]!, t.bg, t.dark ? 0.55 : 0.35);
    g.strokeStyle = withAlpha(t.text, 0.6);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(b.x + b.w * 0.1, b.y + b.h * 0.1);
    g.lineTo(b.x + b.w * 0.95, b.y + b.h * 0.1);
    g.lineTo(b.x + b.w * 0.85, b.y + b.h * 0.72);
    g.lineTo(b.x, b.y + b.h * 0.72);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = withAlpha(t.bg, 0.6);
    g.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const f = i / 4;
      g.beginPath();
      g.moveTo(b.x + b.w * (0.1 + 0.85 * f), b.y + b.h * 0.1);
      g.lineTo(b.x + b.w * 0.85 * f, b.y + b.h * 0.72);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(b.x + b.w * 0.05, b.y + b.h * 0.41);
    g.lineTo(b.x + b.w * 0.9, b.y + b.h * 0.41);
    g.stroke();
    g.strokeStyle = withAlpha(t.text, 0.55);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(b.x + b.w * 0.45, b.y + b.h * 0.72);
    g.lineTo(b.x + b.w * 0.45, b.y + b.h);
    g.stroke();
    g.restore();
  }
  return { minus: { x: b.x + b.w * 0.3, y: b.y + b.h * 0.9 }, plus: { x: b.x + b.w * 0.62, y: b.y + b.h * 0.9 } };
}

/** Messzylinder mit Gasspeicher: Gas oben, Wasser unten, Skala in mL. */
function drawStore(g: CanvasRenderingContext2D, t: Theme, b: Box, ml: number, label: string, color: string, fmt: (v: number, d: number) => string, hide: boolean): void {
  g.save();
  // Gas verdrängt das Wasser von oben: Gasraum hell mit Gasfarbe am Rand, Wasser darunter blau
  const f = Math.max(0, Math.min(1, ml / KIT.storeML));
  const gasH = b.h * f;
  g.fillStyle = withAlpha(SUBSTANCE_COLORS.water, t.dark ? 0.4 : 0.28);
  g.fillRect(b.x, b.y + gasH, b.w, b.h - gasH);
  if (gasH > 1) {
    g.fillStyle = withAlpha(mixColor(color, t.text, 0.3), t.dark ? 0.16 : 0.08);
    g.fillRect(b.x, b.y, b.w, gasH);
    // Gasteilchen als kleine Kreise im Gasraum
    const count = Math.round(f * 14);
    for (let i = 0; i < count; i++) {
      const px = b.x + 6 + (((i * 37) % 100) / 100) * (b.w - 12);
      const py = b.y + 5 + (((i * 61) % 100) / 100) * Math.max(0, gasH - 10);
      drawSphere(g, px, py, 3, mixColor(color, t.text, 0.25), { dark: t.dark, alpha: 0.9 });
    }
  }
  g.strokeStyle = withAlpha(t.text, 0.6);
  g.lineWidth = 1.5;
  g.strokeRect(b.x, b.y, b.w, b.h);
  // Wasseroberfläche
  g.strokeStyle = withAlpha(SUBSTANCE_COLORS.water, 0.9);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(b.x, b.y + gasH);
  g.lineTo(b.x + b.w, b.y + gasH);
  g.stroke();
  // Skala 0 … 30 mL (von oben gezählt, wie am Schulgerät)
  g.strokeStyle = withAlpha(t.text, 0.5);
  g.lineWidth = 1;
  for (let v = 0; v <= KIT.storeML; v += 5) {
    const y = b.y + (v / KIT.storeML) * b.h;
    g.beginPath();
    g.moveTo(b.x + b.w, y);
    g.lineTo(b.x + b.w - (v % 10 === 0 ? 9 : 5), y);
    g.stroke();
    if (v % 10 === 0) subText(g, String(v), b.x + b.w + 4, y, { size: 10.5, family: t.font, color: t.muted, align: 'left' });
  }
  g.restore();
  subText(g, label, b.x + b.w / 2, b.y - 12, { size: 13, family: t.font, weight: 700, color: t.text });
  subText(g, hide ? '? mL' : `${fmt(ml, 1)} mL`, b.x + b.w / 2, b.y + b.h + 14, { size: 12.5, family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 3 });
}

/** Ventilator (Foto oder gezeichnet) mit drehendem Flügel. */
function drawFan(g: CanvasRenderingContext2D, t: Theme, b: Box, angle: number, img: Img | null): { minus: Pt; plus: Pt } {
  if (img) {
    const r = fitBottom(img, b);
    g.drawImage(img, r.x, r.y, r.w, r.h);
  } else {
    g.save();
    g.fillStyle = withAlpha(t.text, 0.1);
    g.strokeStyle = withAlpha(t.text, 0.55);
    g.lineWidth = 1.5;
    roundRect(g, b.x + b.w * 0.25, b.y + b.h * 0.8, b.w * 0.5, b.h * 0.16, 4);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(b.x + b.w / 2, b.y + b.h * 0.8);
    g.lineTo(b.x + b.w / 2, b.y + b.h * 0.42);
    g.stroke();
    g.restore();
  }
  // Flügel immer gezeichnet
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h * 0.35;
  const r = Math.min(b.w, b.h) * 0.3;
  g.save();
  g.translate(cx, cy);
  g.rotate(angle);
  g.fillStyle = withAlpha(t.series[0]!, 0.6);
  for (let i = 0; i < 3; i++) {
    g.rotate((Math.PI * 2) / 3);
    g.beginPath();
    g.ellipse(r * 0.5, 0, r * 0.5, r * 0.18, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = withAlpha(t.text, 0.6);
  g.beginPath();
  g.arc(0, 0, r * 0.12, 0, Math.PI * 2);
  g.fill();
  g.restore();
  return { minus: { x: b.x + b.w * 0.35, y: b.y + b.h * 0.92 }, plus: { x: b.x + b.w * 0.65, y: b.y + b.h * 0.92 } };
}

/** Elektrolyseur bzw. Brennstoffzelle als kleiner Block (PEM, umkehrbar). */
function drawCellBlock(g: CanvasRenderingContext2D, t: Theme, b: Box, label: string, active: boolean, img: Img | null, time: number, gasUp: boolean): { minus: Pt; plus: Pt } {
  if (img) {
    const r = fitBottom(img, b);
    g.drawImage(img, r.x, r.y, r.w, r.h);
  } else {
    g.save();
    g.fillStyle = withAlpha(t.text, 0.06);
    g.strokeStyle = withAlpha(t.text, 0.55);
    g.lineWidth = 1.5;
    roundRect(g, b.x, b.y, b.w, b.h, 6);
    g.fill();
    g.stroke();
    // Membran in der Mitte
    g.fillStyle = mixColor(SUBSTANCE_COLORS.membrane, t.bg, t.dark ? 0.5 : 0.2);
    g.fillRect(b.x + b.w * 0.46, b.y + 6, b.w * 0.08, b.h - 12);
    g.restore();
  }
  // Bläschen: steigen beim Elektrolysieren auf, werden beim Nutzen kleiner
  if (active) {
    for (let i = 0; i < 6; i++) {
      const f = (time * 0.6 + i / 6) % 1;
      const side = i % 2 === 0 ? 0.25 : 0.75;
      const y = gasUp ? b.y + b.h * (0.85 - 0.7 * f) : b.y + b.h * (0.15 + 0.7 * f);
      drawSphere(g, b.x + b.w * side, y, 3.4, atomColor(atomPalette(t), i % 2 === 0 ? 'H' : 'O'), { dark: t.dark, alpha: 0.9 });
    }
  }
  const ls = fitFont(g, label, Math.max(b.w * 1.3, 60), 12.5, t.font, 700, 8.5) || 8.5;
  subText(g, label, b.x + b.w / 2, b.y + b.h + 14, { size: ls, family: t.font, weight: 700, color: active ? t.text : t.muted, halo: t.bg, haloWidth: 3 });
  // H₂ links (Minuspol), O₂ rechts (Pluspol)
  subText(g, '−', b.x + 8, b.y - 8, { size: 15, family: t.font, weight: 800, color: roleColors(t).ox });
  subText(g, '+', b.x + b.w - 8, b.y - 8, { size: 15, family: t.font, weight: 800, color: roleColors(t).red });
  return { minus: { x: b.x + 8, y: b.y }, plus: { x: b.x + b.w - 8, y: b.y } };
}

/** Leitung mit Elektronen (laufen nur, wenn Strom fließt). */
function wireWithElectrons(g: CanvasRenderingContext2D, t: Theme, path: Pt[], active: boolean, time: number): void {
  g.save();
  g.strokeStyle = withAlpha(t.text, active ? 0.65 : 0.3);
  g.lineWidth = 2.4;
  g.lineJoin = 'round';
  g.beginPath();
  path.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.stroke();
  if (active) {
    for (let i = 0; i < 8; i++) {
      const q = alongPath(path, (time * 0.25 + i / 8) % 1);
      drawSphere(g, q.x, q.y, 3.4, roleColors(t).electron, { dark: t.dark });
    }
  }
  g.restore();
}

export function drawCycleView(g: CanvasRenderingContext2D, o: CycleViewOptions): CycleLayout {
  const t = o.theme;
  const de = o.lang === 'de';
  const { box } = o;
  const s = o.state;
  const storing = o.phase === 'store';
  const flowing = s.current > 0;
  card(g, t, box);
  const pad = 14;
  const inner: Box = { x: box.x + pad, y: box.y + 34, w: box.w - 2 * pad, h: box.h - 60 };
  subText(
    g,
    storing ? (de ? 'Speichern: Sonne → Strom → Wasserstoff' : 'Storing: sun → electricity → hydrogen') : de ? 'Nutzen: Wasserstoff → Strom → Ventilator' : 'Using: hydrogen → electricity → fan',
    box.x + pad,
    box.y + 20,
    {
      size: 13.5,
      family: t.font,
      weight: 700,
      color: t.text,
      align: 'left',
    },
  );
  // Fünf Spalten: Sonne/Modul, Elektrolyseur, H₂-Speicher, O₂-Speicher, Brennstoffzelle/Ventilator
  const colW = inner.w / 5;
  const midY = inner.y + inner.h * 0.55;
  // Solarmodul mit Sonne
  const solarBox: Box = { x: inner.x + colW * 0.05, y: midY - inner.h * 0.18, w: colW * 0.9, h: inner.h * 0.36 };
  drawSun(g, t, solarBox.x + solarBox.w * 0.3, inner.y + inner.h * 0.12, Math.min(colW * 0.13, 18), o.sun, o.time);
  const solar = drawSolar(g, t, solarBox, o.solarImg);
  const solarLabel = de ? 'Solarmodul' : 'solar module';
  const narrowCols = colW < 90;
  subText(g, solarLabel, solarBox.x + solarBox.w / 2, solarBox.y + solarBox.h + (narrowCols ? 30 : 16), {
    size: fitFont(g, solarLabel, colW * 1.1, 12, t.font, 600, 8.5) || 8.5,
    family: t.font,
    weight: 600,
    color: storing ? t.text : t.muted,
    halo: t.bg,
    haloWidth: 3,
  });
  // Elektrolyseur
  const elBox: Box = { x: inner.x + colW * 1.15, y: midY - inner.h * 0.12, w: colW * 0.7, h: inner.h * 0.26 };
  // Speicher
  const stH = inner.h * 0.62;
  const stW = Math.min(colW * 0.42, 46);
  const h2Box: Box = { x: inner.x + colW * 2.5 - stW / 2, y: inner.y + inner.h * 0.16, w: stW, h: stH };
  const o2Box: Box = { x: inner.x + colW * 3.5 - stW / 2, y: inner.y + inner.h * 0.16, w: stW, h: stH };
  const fcBox: Box = { x: inner.x + colW * 4.12, y: midY + inner.h * 0.06, w: colW * 0.76, h: inner.h * 0.22 };
  // Gasleitungen (vor den Geräten, damit sie deren Namen nicht durchkreuzen)
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.35);
  g.lineWidth = 3;
  g.setLineDash([2, 4]);
  g.beginPath();
  g.moveTo(elBox.x + elBox.w * 0.25, elBox.y);
  g.lineTo(elBox.x + elBox.w * 0.25, h2Box.y + stH + 26);
  g.lineTo(h2Box.x + stW / 2, h2Box.y + stH + 26);
  g.lineTo(h2Box.x + stW / 2, h2Box.y + stH);
  g.moveTo(elBox.x + elBox.w * 0.75, elBox.y + elBox.h);
  g.lineTo(elBox.x + elBox.w * 0.75, o2Box.y + stH + 36);
  g.lineTo(o2Box.x + stW / 2, o2Box.y + stH + 36);
  g.lineTo(o2Box.x + stW / 2, o2Box.y + stH);
  g.moveTo(h2Box.x + stW / 2, h2Box.y);
  g.lineTo(h2Box.x + stW / 2, h2Box.y - 26);
  g.lineTo(fcBox.x + fcBox.w * 0.25, h2Box.y - 26);
  g.lineTo(fcBox.x + fcBox.w * 0.25, fcBox.y);
  g.moveTo(o2Box.x + stW / 2, o2Box.y);
  g.lineTo(o2Box.x + stW / 2, o2Box.y - 16);
  g.lineTo(fcBox.x + fcBox.w * 0.75, o2Box.y - 16);
  g.lineTo(fcBox.x + fcBox.w * 0.75, fcBox.y);
  g.stroke();
  g.restore();
  const el = drawCellBlock(g, t, elBox, de ? 'Elektrolyseur' : 'electrolyser', storing && flowing, o.kitImg, o.time, true);
  drawStore(g, t, h2Box, s.h2, 'H₂', SUBSTANCE_COLORS.hydrogen, o.fmt, o.hide);
  drawStore(g, t, o2Box, s.o2, 'O₂', SUBSTANCE_COLORS.oxygen, o.fmt, o.hide);
  // Brennstoffzelle und Ventilator
  const fc = drawCellBlock(g, t, fcBox, de ? 'Brennstoffzelle' : 'fuel cell', !storing && flowing, o.kitImg, o.time, false);
  const fanBox: Box = { x: inner.x + colW * 4.15, y: inner.y, w: colW * 0.7, h: inner.h * 0.36 };
  const fan = drawFan(g, t, fanBox, o.fanAngle, o.fanImg);
  // Stromkreise
  wireWithElectrons(g, t, [solar.minus, { x: solar.minus.x, y: elBox.y - 18 }, { x: el.minus.x, y: elBox.y - 18 }, el.minus], storing && flowing, o.time);
  wireWithElectrons(g, t, [el.plus, { x: el.plus.x, y: elBox.y - 30 }, { x: solar.plus.x, y: elBox.y - 30 }, solar.plus], storing && flowing, o.time);
  wireWithElectrons(g, t, [fc.minus, { x: fc.minus.x, y: fcBox.y - 14 }, { x: fan.minus.x, y: fcBox.y - 14 }, fan.minus], !storing && flowing, o.time);
  wireWithElectrons(g, t, [fan.plus, { x: fan.plus.x, y: fcBox.y - 6 }, { x: fc.plus.x, y: fcBox.y - 6 }, fc.plus], !storing && flowing, o.time);
  // Strom und Spannung
  const info = flowing
    ? o.hide
      ? 'U = ?  I = ?'
      : `U = ${o.fmt(s.voltage, 2)} V · I = ${o.fmt(s.current, 2)} A`
    : storing
      ? s.h2 >= KIT.storeML - 1e-6
        ? de
          ? 'Speicher voll'
          : 'store full'
        : o.sun > 0
          ? '' // Sonne scheint, der Ablauf läuft nur noch nicht: nichts behaupten
          : de
            ? 'keine Sonne'
            : 'no sun'
      : s.h2 > 1e-6 && s.o2 > 1e-6
        ? '' // Gas ist da, der Ablauf läuft nur noch nicht
        : de
          ? 'Speicher leer'
          : 'store empty';
  const ix = storing ? elBox.x + elBox.w / 2 : fcBox.x + fcBox.w / 2;
  subText(g, info, Math.min(ix, box.x + box.w - 90), inner.y + inner.h + 10, { size: 12.5, family: t.font, weight: 700, color: flowing ? t.text : t.series[1]!, halo: t.bg, haloWidth: 3 });
  // Richtung des Energieflusses
  arrow(g, storing ? h2Box.x - 22 : h2Box.x + stW + 8, inner.y + inner.h * 0.06, storing ? h2Box.x - 4 : o2Box.x + stW + 24, inner.y + inner.h * 0.06, withAlpha(t.text, 0.4), 2, 7);
  return {
    scene: box,
    hits: [
      { id: 'store', box: { x: solarBox.x, y: inner.y, w: colW * 1.9, h: inner.h } },
      { id: 'use', box: { x: fcBox.x - 6, y: inner.y, w: colW * 0.9, h: inner.h } },
    ],
  };
}

/** Energiebilanz des Kreislaufs als zwei Balken mit Wirkungsgrad. */
export function drawCycleEnergy(g: CanvasRenderingContext2D, t: Theme, r: Box, s: CycleState, lang: Lang, fmt: (v: number, d: number) => string, hide: boolean): void {
  const de = lang === 'de';
  const rc = roleColors(t);
  card(g, t, r);
  subText(g, de ? 'Energie im Kreislauf' : 'Energy in the cycle', r.x + 14, r.y + 20, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left' });
  const max = Math.max(s.energyIn, s.energyOut, 1e-9);
  const bx = r.x + 14;
  const bw = r.w - 28;
  const rows = [
    { label: de ? 'hinein (Elektrolyse)' : 'in (electrolysis)', v: s.energyIn, color: rc.red },
    { label: de ? 'heraus (Brennstoffzelle)' : 'out (fuel cell)', v: s.energyOut, color: rc.power },
  ];
  rows.forEach((row, i) => {
    const y = r.y + 40 + i * 36;
    subText(g, hide ? `${row.label}: ?` : `${row.label}: ${fmt(row.v, 1)} J`, bx, y, { size: 12, family: t.font, weight: 600, color: t.text, align: 'left' });
    g.fillStyle = withAlpha(t.text, 0.08);
    g.fillRect(bx, y + 8, bw, 10);
    g.fillStyle = withAlpha(row.color, 0.75);
    g.fillRect(bx, y + 8, (bw * row.v) / max, 10);
  });
  // Je Milliliter Wasserstoff fließt beim Speichern und beim Nutzen dieselbe Ladung:
  // Der Wirkungsgrad der Kette ist deshalb U(Brennstoffzelle) / U(Elektrolyse).
  const uFc = kitFuelCellVoltage(KIT.fuelCellCurrent);
  const text =
    s.energyOut <= 0
      ? de
        ? 'Erst speichern, dann nutzen.'
        : 'Store first, then use.'
      : hide
        ? de
          ? 'Wirkungsgrad: ?'
          : 'efficiency: ?'
        : `${de ? 'je mL H₂' : 'per mL H₂'}: ${fmt(uFc, 2)} V / ${fmt(KIT.electrolysisVoltage, 1)} V = ${fmt((uFc / KIT.electrolysisVoltage) * 100, 0)} %`;
  subText(g, text, bx, r.y + 40 + 2 * 36 + 4, { size: 12.5, family: t.font, weight: 700, color: t.text, align: 'left' });
}
