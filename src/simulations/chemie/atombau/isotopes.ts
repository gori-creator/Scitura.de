/**
 * Ansicht „Isotope“: Stichprobe von 100 Atomen eines Elements, Massenspektrum
 * (Häufigkeit über der Masse) und die mittlere Atommasse als gewichteter
 * Mittelwert. Im vertieften Niveau lässt sich die Mischung verstellen.
 */

import { drawImageFit, formatNumber, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawSphere, elementByZ } from '../../../sim-core/chem';
import { isotopeName, mixMass, nuclideText, sample100, shownIsotopes } from './model';
import { card, drawLines, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

export interface IsotopeSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  z: number;
  /** Häufigkeiten in % je Isotop (Reihenfolge wie `isotopesOf`) */
  mix: readonly number[];
  /** Mischung verstellt? */
  custom: boolean;
  hide: boolean;
  adv: boolean;
  time: number;
  photo: HTMLImageElement | null;
  photoLabel: string;
  /** Freigestelltes Foto: ganz auf einer Kachel zeigen */
  photoCutout?: boolean;
}

/** Farbe je Isotop (Theme-Reihen, gut unterscheidbar). */
export function isoColor(t: Theme, k: number): string {
  const order = [0, 1, 2, 4, 3, 5];
  return t.series[order[k % order.length]!] ?? t.text;
}

export function drawIsotopeScene(g: CanvasRenderingContext2D, o: IsotopeSceneOptions): void {
  const sampleBox: Box = o.narrow ? { x: o.box.x, y: o.box.y, w: o.box.w, h: o.box.h * 0.42 } : { x: o.box.x, y: o.box.y, w: o.box.w * 0.46, h: o.box.h };
  const side: Box = o.narrow
    ? { x: o.box.x, y: sampleBox.y + sampleBox.h + 10, w: o.box.w, h: o.box.h - sampleBox.h - 10 }
    : { x: sampleBox.x + sampleBox.w + 12, y: o.box.y, w: o.box.w - sampleBox.w - 12, h: o.box.h };
  drawSample(g, sampleBox, o);
  const sh = side.h * (o.narrow ? 0.48 : 0.5);
  drawSpectrum(g, { x: side.x, y: side.y, w: side.w, h: sh }, o);
  drawMean(g, { x: side.x, y: side.y + sh + 10, w: side.w, h: side.h - sh - 10 }, o);
}

function drawSample(g: CanvasRenderingContext2D, b: Box, o: IsotopeSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const el = elementByZ(o.z)!;
  const iso = shownIsotopes(o.z);
  const all = iso.map((i) => i);
  const counts = sample100(o.mix);
  card(g, t, b);
  subText(g, de ? `100 Atome ${el.name.de}` : `100 atoms of ${el.name.en}`, b.x + 14, b.y + 22, { size: o.narrow ? 12.5 : 14, family: t.font, weight: 700, color: t.text, align: 'left' });

  // Foto rechts oben, ohne Foto eine Kachel wie im Periodensystem
  let top = b.y + 34;
  if (!o.photo && !o.narrow && b.h > 380) {
    const r: Box = { x: b.x + b.w - 96, y: b.y + 10, w: 84, h: 92 };
    g.save();
    g.fillStyle = withAlpha(t.text, t.dark ? 0.08 : 0.05);
    g.strokeStyle = withAlpha(t.axis, 0.6);
    roundRect(g, r.x, r.y, r.w, r.h, 8);
    g.fill();
    g.stroke();
    g.restore();
    subText(g, String(o.z), r.x + 8, r.y + 18, { size: 12, family: t.font, weight: 700, color: t.muted, align: 'left' });
    subText(g, el.symbol, r.x + r.w / 2, r.y + 58, { size: 32, family: t.font, weight: 700, color: t.text });
    subText(g, formatNumber(el.molarMass, o.lang, { decimals: 2 }), r.x + r.w / 2, r.y + r.h - 10, { size: 11, family: t.font, weight: 600, color: t.muted });
    top = r.y + r.h + 12;
  }
  if (o.photo && !o.narrow && b.h > 380) {
    const pw = Math.min(150, b.w * 0.4);
    const ph = pw * 0.75;
    const r: Box = { x: b.x + b.w - pw - 12, y: b.y + 10, w: pw, h: ph };
    g.save();
    roundRect(g, r.x, r.y, r.w, r.h, 8);
    if (o.photoCutout) {
      g.fillStyle = withAlpha(t.text, t.dark ? 0.08 : 0.05);
      g.fill();
      g.strokeStyle = withAlpha(t.axis, 0.6);
      g.stroke();
      drawImageFit(g, o.photo, { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: r.h - 8 }, 'contain');
    } else {
      g.clip();
      const s = Math.max(r.w / o.photo.width, r.h / o.photo.height);
      g.drawImage(o.photo, r.x + (r.w - o.photo.width * s) / 2, r.y + (r.h - o.photo.height * s) / 2, o.photo.width * s, o.photo.height * s);
    }
    g.restore();
    subText(g, o.photoLabel, r.x + r.w / 2, r.y + r.h + 13, { size: 10.5, family: t.font, weight: 600, color: t.muted });
    top = r.y + r.h + 22;
  }

  // Legende
  // zwei Spalten nur bei zwei Isotopen und genug Platz
  const legendCols = all.length <= 2 && b.w > 380 ? 2 : 1;
  const legendH = 18 * Math.ceil(all.length / legendCols) + 6;
  const legend: Box = { x: b.x + 14, y: b.y + b.h - legendH - 8, w: b.w - 28, h: legendH };
  // Raster 10 × 10
  const grid: Box = { x: b.x + 14, y: top, w: b.w - 28, h: legend.y - top - 8 };
  const cell = Math.min(grid.w / 10, grid.h / 10);
  const gx = grid.x + (grid.w - cell * 10) / 2;
  const gy = grid.y + (grid.h - cell * 10) / 2;
  // Atome nach Isotop sortiert, aber gemischt verteilt (feste Reihenfolge)
  const list: number[] = [];
  counts.forEach((c, k) => {
    for (let j = 0; j < c; j++) list.push(k);
  });
  const order = Array.from({ length: 100 }, (_, i) => (i * 37) % 100);
  order.forEach((pos, idx) => {
    const k = list[idx];
    if (k === undefined) return;
    const x = gx + (pos % 10) * cell + cell / 2;
    const y = gy + Math.floor(pos / 10) * cell + cell / 2;
    const r = cell * 0.36 * (0.9 + 0.1 * Math.min(1, (iso[k]!.a - iso[0]!.a) / 4));
    drawSphere(g, x, y, r, isoColor(t, k), { dark: t.dark });
  });

  // Legende
  all.forEach((i, k) => {
    const col = k % legendCols;
    const row = Math.floor(k / legendCols);
    const x = legend.x + col * (legend.w / legendCols);
    const y = legend.y + row * 18 + 10;
    g.save();
    g.fillStyle = isoColor(t, k);
    g.beginPath();
    g.arc(x + 6, y - 4, 5.5, 0, Math.PI * 2);
    g.fill();
    g.restore();
    const n = counts[k] ?? 0;
    const label = `${nuclideText(i.a, o.z, el.symbol)} ${isotopeName(o.z, i.a, o.lang)}: ${n}${i.radioactive ? (de ? ' (radioaktiv)' : ' (radioactive)') : ''}`;
    subText(g, label, x + 16, y, { size: o.narrow ? 10.5 : 11.5, family: t.font, weight: 600, color: t.text, align: 'left' });
  });
}

function drawSpectrum(g: CanvasRenderingContext2D, b: Box, o: IsotopeSceneOptions): void {
  const t = o.theme;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  const fmt = (x: number, d: number) => formatNumber(x, o.lang, { decimals: d });
  const el = elementByZ(o.z)!;
  const iso = shownIsotopes(o.z);
  card(g, t, b);
  subText(g, de ? 'Massenspektrum' : 'Mass spectrum', b.x + 14, b.y + 22, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  const plot: Box = { x: b.x + 44, y: b.y + 40, w: b.w - 62, h: b.h - 40 - 34 };
  const aMin = iso[0]!.a - 1;
  const aMax = iso[iso.length - 1]!.a + 1;
  const xOf = (m: number) => plot.x + ((m - aMin) / (aMax - aMin)) * plot.w;
  const yOf = (p: number) => plot.y + plot.h - (p / 100) * plot.h;
  // Achsen und Gitter
  g.save();
  g.strokeStyle = withAlpha(t.grid, 0.9);
  g.lineWidth = 1;
  for (const p of [25, 50, 75, 100]) {
    g.beginPath();
    g.moveTo(plot.x, yOf(p));
    g.lineTo(plot.x + plot.w, yOf(p));
    g.stroke();
  }
  g.strokeStyle = t.axis;
  g.beginPath();
  g.moveTo(plot.x, plot.y);
  g.lineTo(plot.x, plot.y + plot.h);
  g.lineTo(plot.x + plot.w, plot.y + plot.h);
  g.stroke();
  g.restore();
  for (const p of [0, 50, 100]) subText(g, `${p} %`, plot.x - 6, yOf(p) + 4, { size: 10, family: t.font, weight: 600, color: t.muted, align: 'right' });
  for (let a = aMin + 1; a <= aMax - 1; a++) if (aMax - aMin <= 12 || a % 2 === 0) subText(g, String(a), xOf(a), plot.y + plot.h + 14, { size: 10, family: t.font, weight: 600, color: t.muted });
  subText(g, de ? 'Masse in u' : 'mass in u', plot.x + plot.w, plot.y + plot.h + 28, { size: 10, family: t.font, weight: 600, color: t.muted, align: 'right' });

  // Linien
  const bw = Math.max(5, Math.min(18, plot.w / (aMax - aMin) / 3));
  iso.forEach((i, k) => {
    const p = o.mix[k] ?? 0;
    const x = xOf(i.mass);
    const y = yOf(p);
    g.save();
    g.fillStyle = isoColor(t, k);
    g.fillRect(x - bw / 2, y, bw, plot.y + plot.h - y);
    g.restore();
    if (p > 0.5) subText(g, `${fmt(p, p >= 10 ? 1 : 2)} %`, x, y - 6, { size: 10.5, family: t.font, weight: 700, color: t.text });
    else subText(g, nuclideText(i.a, o.z, el.symbol, 0, false), x, plot.y + plot.h - 8, { size: 10, family: t.font, weight: 600, color: t.muted });
  });
  // Mittelwert
  const m = mixMass(o.z, o.mix);
  if (!o.hide && m > 0) {
    const x = xOf(m);
    g.save();
    g.strokeStyle = rc.accent;
    g.lineWidth = 2;
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(x, plot.y - 4);
    g.lineTo(x, plot.y + plot.h);
    g.stroke();
    g.restore();
    // Beschriftung neben die Linie, wenn ein Balken mit Prozentzahl direkt darunter steht
    const near = iso.map((i, k) => ({ x: xOf(i.mass), p: o.mix[k] ?? 0 })).find((q) => q.p > 0.5 && Math.abs(q.x - x) < 46);
    const align = !near ? 'center' : near.x >= x ? 'right' : 'left';
    const dx = !near ? 0 : near.x >= x ? -(26 - (near.x - x)) : 26 - (x - near.x);
    subText(g, `${fmt(m, 2)} u`, x + dx, plot.y - 8, { size: 11, family: t.font, weight: 700, color: rc.accent, align });
  }
}

function drawMean(g: CanvasRenderingContext2D, b: Box, o: IsotopeSceneOptions): void {
  const t = o.theme;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  const fmt = (x: number, d: number) => formatNumber(x, o.lang, { decimals: d });
  const el = elementByZ(o.z)!;
  const iso = shownIsotopes(o.z).filter((_, k) => (o.mix[k] ?? 0) > 0);
  const idx = shownIsotopes(o.z)
    .map((_, k) => k)
    .filter((k) => (o.mix[k] ?? 0) > 0);
  const m = mixMass(o.z, o.mix);
  card(g, t, b, rc.accent);
  subText(g, de ? 'Mittlere Atommasse' : 'Average atomic mass', b.x + 18, b.y + 20, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  const lines: CardLine[] = [];
  lines.push({ text: de ? 'Jedes Isotop zählt so stark, wie es häufig ist:' : 'Each isotope counts as much as it is common:', head: true });
  const terms = iso.map((i, j) => `${fmt((o.mix[idx[j]!] ?? 0) / 100, (o.mix[idx[j]!] ?? 0) < 1 ? 4 : 3)} · ${fmt(i.mass, 3)} u`);
  if (o.hide) {
    lines.push({ text: `m̄ = ${terms.join(' + ')} = ?` });
  } else {
    lines.push({ text: `m̄ = ${terms.join(' + ')}` });
    lines.push({ text: `m̄ = ${fmt(m, 3)} u`, bold: true, color: rc.accent });
    const table = el.molarMass;
    lines.push({
      text: o.custom
        ? de
          ? `Natürliche Mischung: ${fmt(table, 2)} u. Andere Mischung, andere mittlere Masse.`
          : `Natural mixture: ${fmt(table, 2)} u. A different mixture gives a different average mass.`
        : de
          ? `Periodensystem: ${fmt(table, 2)} u. Darum ist die Atommasse selten ganzzahlig.`
          : `Periodic table: ${fmt(table, 2)} u. That is why atomic masses are rarely whole numbers.`,
      head: true,
    });
  }
  lines.push({ text: de ? 'Kerne der Isotope' : 'Nuclei of the isotopes', head: true });
  lines.push({
    text: shownIsotopes(o.z)
      .map((i) => `${isotopeName(o.z, i.a, o.lang)}: ${o.z} p, ${i.a - o.z} n`)
      .join(' · '),
  });
  if (o.adv && iso.length >= 2 && !o.hide)
    lines.push({
      text: de ? 'Zwei Isotope: x · m₁ + (1 − x) · m₂ = m̄ ergibt x = (m₂ − m̄) / (m₂ − m₁).' : 'Two isotopes: x · m₁ + (1 − x) · m₂ = m̄ gives x = (m₂ − m̄) / (m₂ − m₁).',
      head: true,
    });
  drawLines(g, t, { x: b.x + 18, y: b.y + 28, w: b.w - 30, h: b.h - 34 }, lines, o.narrow ? 12.5 : 14);
}
