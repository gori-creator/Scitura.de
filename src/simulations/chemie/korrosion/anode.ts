/**
 * Opferanode rechnen (vertieft): Schiffsrumpf oder Rohrleitung mit
 * Anodenblöcken, Rechenweg Fläche → Schutzstrom → Ladung → Masse nach
 * Faraday und der Vergleich von Zink, Aluminium und Magnesium.
 */

import { drawImageFit, roundRect, subText, withAlpha } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { ANODE_METALS, anodeCalc, corrosionMetal, metalColor, protectedObject, SUBSTANCE_COLORS, type AnodeCalc, type ObjectId } from './model';
import { card, fitFont, roleColors, wrapLines, type Box, type Lang, type Theme, plate } from './util';
import type { CorrosionMetalId } from '../../../sim-core/chem';

type Img = HTMLImageElement | null | undefined;

/** Masse eines Anodenblocks in kg (Richtwert für die Anzahl im Bild). */
export const BLOCK_KG = { ship: 20, pipe: 50 } as const;

export interface AnodeSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  obj: ObjectId;
  metal: CorrosionMetalId;
  calc: AnodeCalc;
  years: number;
  /** Laufzeit-Anteil 0 … 1 (Zeitraffer, Anoden schrumpfen). */
  used: number;
  img: Img;
  hide: boolean;
  fmt: (v: number, d: number) => string;
}

/** Anzahl der Blöcke für die praktische Masse. */
export function blockCount(obj: ObjectId, practicalKg: number): number {
  return Math.max(1, Math.ceil(practicalKg / BLOCK_KG[obj]));
}

export function drawAnodeScene(g: CanvasRenderingContext2D, o: AnodeSceneOptions): void {
  const t = o.theme;
  const r = o.box;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const obj = protectedObject(o.obj);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  // Umgebung
  if (o.obj === 'ship') {
    g.fillStyle = mixColor(t.bg, t.text, 0.03);
    g.fillRect(r.x, r.y, r.w, r.h * 0.35);
    g.fillStyle = withAlpha(SUBSTANCE_COLORS.sea, t.dark ? 0.45 : 0.3);
    g.fillRect(r.x, r.y + r.h * 0.35, r.w, r.h * 0.65);
  } else {
    g.fillStyle = mixColor(t.bg, t.text, 0.03);
    g.fillRect(r.x, r.y, r.w, r.h * 0.25);
    g.fillStyle = withAlpha(SUBSTANCE_COLORS.soil, t.dark ? 0.5 : 0.35);
    g.fillRect(r.x, r.y + r.h * 0.25, r.w, r.h * 0.75);
  }
  g.restore();
  // Objekt: Foto oder gezeichnet
  const ob: Box = o.obj === 'ship' ? { x: r.x + r.w * 0.06, y: r.y + r.h * 0.12, w: r.w * 0.88, h: r.h * 0.55 } : { x: r.x + 10, y: r.y + r.h * 0.45, w: r.w - 20, h: r.h * 0.2 };
  if (o.img) drawImageFit(g, o.img, ob, 'contain');
  else if (o.obj === 'ship') {
    g.fillStyle = mixColor(SUBSTANCE_COLORS.paint, t.bg, 0.1);
    g.beginPath();
    g.moveTo(ob.x, ob.y + ob.h * 0.2);
    g.lineTo(ob.x + ob.w, ob.y + ob.h * 0.2);
    g.lineTo(ob.x + ob.w * 0.9, ob.y + ob.h);
    g.lineTo(ob.x + ob.w * 0.12, ob.y + ob.h);
    g.closePath();
    g.fill();
    g.fillStyle = mixColor(t.bg, t.text, 0.15);
    g.fillRect(ob.x + ob.w * 0.55, ob.y - ob.h * 0.15, ob.w * 0.25, ob.h * 0.35);
  } else {
    const lg = g.createLinearGradient(0, ob.y, 0, ob.y + ob.h);
    lg.addColorStop(0, mixColor(SUBSTANCE_COLORS.iron, SUBSTANCE_COLORS.shine, 0.3));
    lg.addColorStop(1, SUBSTANCE_COLORS.ironDark);
    g.fillStyle = lg;
    roundRect(g, ob.x, ob.y, ob.w, ob.h, ob.h / 2);
    g.fill();
  }
  // Anodenblöcke
  const n = blockCount(o.obj, o.calc.practical);
  const shown = Math.min(n, 12);
  const left = Math.max(0, 1 - o.used);
  const bw = Math.min(28, (ob.w * 0.7) / shown - 4) * (0.35 + 0.65 * Math.sqrt(left));
  const bh = Math.max(6, bw * 0.45);
  for (let k = 0; k < shown; k++) {
    const x = ob.x + ob.w * 0.15 + ((ob.w * 0.7) / Math.max(1, shown - 1)) * (shown === 1 ? 0.5 : k) - bw / 2;
    const y = o.obj === 'ship' ? ob.y + ob.h * 0.78 : ob.y + ob.h + 14;
    if (o.obj === 'pipe') {
      g.strokeStyle = withAlpha(t.text, 0.6);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x + bw / 2, ob.y + ob.h);
      g.lineTo(x + bw / 2, y);
      g.stroke();
    }
    g.fillStyle = metalColor(o.metal);
    roundRect(g, x, y, bw, bh, 2);
    g.fill();
    g.strokeStyle = withAlpha(t.text, 0.5);
    g.lineWidth = 0.8;
    g.stroke();
  }
  const metal = corrosionMetal(o.metal);
  const label = de
    ? `${obj.name.de}: ${n} Blöcke ${metal.name.de} zu je ${BLOCK_KG[o.obj]} kg${n > shown ? ` (${shown} gezeigt)` : ''}`
    : `${obj.name.en}: ${n} blocks of ${metal.name.en}, ${BLOCK_KG[o.obj]} kg each${n > shown ? ` (${shown} shown)` : ''}`;
  if (!o.hide) {
    const lines = wrapLines(g, label, r.w - 28, `700 11.5px ${t.font}`);
    plate(g, t, lines, r.x + 14, r.y + r.h - 14 - (lines.length - 1) * 15, { align: 'left' });
  }
  plate(g, t, [de ? `${o.fmt(o.years * left, 1)} von ${o.fmt(o.years, 0)} Jahren übrig` : `${o.fmt(o.years * left, 1)} of ${o.fmt(o.years, 0)} years left`], r.x + 14, r.y + 16, { align: 'left', color: roleColors(t).time });
}

/** Rechenweg in vier Schritten. */
export function calcLines(o: { lang: Lang; area: number; years: number; metal: CorrosionMetalId; calc: AnodeCalc; fmt: (v: number, d: number) => string }): string[] {
  const de = o.lang === 'de';
  const c = o.calc;
  const f = o.fmt;
  const m = corrosionMetal(o.metal);
  const kg = (x: number) => (x >= 100 ? f(x, 0) : f(x, 1));
  return [
    de
      ? `Schutzstrom: I = A · j = ${f(o.area, 0)} m² · ${f(c.density, 0)} mA/m² = ${f(c.current, 2)} A`
      : `Protective current: I = A · j = ${f(o.area, 0)} m² · ${f(c.density, 0)} mA/m² = ${f(c.current, 2)} A`,
    de ? `Ladung: Q = I · t = ${f(c.current, 2)} A · ${f(o.years, 0)} · 8766 h = ${f(c.charge, 0)} Ah` : `Charge: Q = I · t = ${f(c.current, 2)} A · ${f(o.years, 0)} · 8766 h = ${f(c.charge, 0)} Ah`,
    de
      ? `Faraday: m = Q · M / (z · F) = ${kg(c.theoretical)} kg ${m.name.de} (${f(c.capTheo, 0)} Ah/kg)`
      : `Faraday: m = Q · M / (z · F) = ${kg(c.theoretical)} kg ${m.name.en} (${f(c.capTheo, 0)} Ah/kg)`,
    de ? `In der Praxis (${f(c.capPrac, 0)} Ah/kg): ${kg(c.practical)} kg` : `In practice (${f(c.capPrac, 0)} Ah/kg): ${kg(c.practical)} kg`,
  ];
}

/** Balken: nötige Masse für Zink, Aluminium und Magnesium (praktisch). */
export function drawMetalBars(
  g: CanvasRenderingContext2D,
  o: { box: Box; theme: Theme; lang: Lang; obj: ObjectId; area: number; coated: boolean; years: number; metal: CorrosionMetalId; hide: boolean; fmt: (v: number, d: number) => string },
): { id: CorrosionMetalId; box: Box }[] {
  const t = o.theme;
  const r = o.box;
  const de = o.lang === 'de';
  card(g, t, { ...r, h: Math.min(r.h, BARS_HEIGHT) });
  subText(g, de ? 'Nötige Anodenmasse (Praxis)' : 'Anode mass needed (practice)', r.x + 12, r.y + 18, { size: 12.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  const rows = ANODE_METALS.map((id) => ({ id, kg: anodeCalc(o.obj, o.area, o.coated, id, o.years).practical }));
  const max = Math.max(...rows.map((x) => x.kg), 1e-9);
  const top = r.y + 34;
  const rowH = Math.min(34, (Math.min(r.h, BARS_HEIGHT) - 44) / rows.length);
  const labelW = Math.min(96, r.w * 0.3);
  const barW = r.w - labelW - 80;
  const hits: { id: CorrosionMetalId; box: Box }[] = [];
  rows.forEach((row, k) => {
    const y = top + k * rowH;
    const chosen = row.id === o.metal;
    const name = corrosionMetal(row.id).name[o.lang];
    subText(g, name, r.x + 12, y + rowH / 2, { size: 12, family: t.font, weight: chosen ? 800 : 500, color: t.text, align: 'left' });
    g.fillStyle = withAlpha(t.text, 0.07);
    g.fillRect(r.x + 12 + labelW, y + rowH * 0.22, barW, rowH * 0.56);
    g.fillStyle = chosen ? metalColor(row.id) : withAlpha(metalColor(row.id), 0.55);
    g.fillRect(r.x + 12 + labelW, y + rowH * 0.22, barW * (row.kg / max), rowH * 0.56);
    if (chosen) {
      g.strokeStyle = t.text;
      g.lineWidth = 1.2;
      g.strokeRect(r.x + 12 + labelW, y + rowH * 0.22, barW * (row.kg / max), rowH * 0.56);
    }
    if (!o.hide)
      subText(g, `${o.fmt(row.kg, row.kg >= 100 ? 0 : 1)} kg`, r.x + 18 + labelW + barW * (row.kg / max), y + rowH / 2, { size: 11.5, family: t.font, weight: 700, color: t.text, align: 'left' });
    hits.push({ id: row.id, box: { x: r.x + 6, y, w: r.w - 12, h: rowH } });
  });
  return hits;
}

/** Höhe der Balkenkarte bei voller Zeilenhöhe. */
export const BARS_HEIGHT = 146;

/** Hinweise unter dem Rechenweg. */
export function anodeNotes(lang: Lang, metal: CorrosionMetalId): string[] {
  const de = lang === 'de';
  const notes = [
    de
      ? 'Magnesium liefert viel Ladung je kg, löst sich aber auch ohne Strom schnell (Selbstkorrosion).'
      : 'Magnesium delivers a lot of charge per kg but also dissolves quickly without current (self-corrosion).',
  ];
  if (metal === 'al')
    notes.push(
      de
        ? 'Aluminium-Anoden enthalten Zusätze (z. B. Indium), damit keine schützende Oxidschicht entsteht.'
        : 'Aluminium anodes contain additives (e.g. indium) so that no protective oxide layer forms.',
    );
  if (metal === 'zn') notes.push(de ? 'Zink ist der Klassiker für Schiffe in Meerwasser.' : 'Zinc is the classic choice for ships in seawater.');
  return notes;
}

/** Text in Zeilen für die Rechenkarte. */
export function wrapCalc(g: CanvasRenderingContext2D, lines: string[], width: number, font: string): string[] {
  return lines.flatMap((l) => wrapLines(g, l, width, font));
}
