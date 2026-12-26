/**
 * Ansicht „Mehrfachsubstitution“: Stoffmengenverhältnis Cl₂ : CH₄ und Umsatz
 * bestimmen die Verteilung CH₃Cl … CCl₄ (statistisches Modell: jedes H-Atom
 * gleich reaktiv, Cl· als gemeinsamer Partner). Balken, Kurven über dem
 * Umsatz, Trennung durch Destillation (Siedetemperaturen).
 */
import { drawImageFit, withAlpha, type Rect } from '../../../sim-core';
import { drawMolecule, fitMolecule, moleculeById } from '../../../sim-core/chem';
import { card, cardTitle, formulaSub, hbar, label, legend, loc, miniPlot, paragraph, wrap, type View } from './common';
import { BOILING_POINT_C, chlorinePerCarbon, CHLOROMETHANE_NAME, CHLOROMETHANES, productFractions, substitutionDistribution } from './model';

export interface MultiState {
  /** n(Cl₂) : n(CH₄) */
  ratio: number;
  /** umgesetzter Anteil des Chlors in % */
  conversion: number;
  numbers: boolean;
  simple: boolean;
}

const MOL_IDS = ['methane', 'chloromethane', 'dichloromethane', 'trichloromethane', 'tetrachloromethane'];

export function multiColor(v: View, k: number): string {
  return [v.th.series[0]!, v.th.series[2]!, v.th.series[3]!, v.th.series[4]!, v.th.series[1]!][k]!;
}

export function drawMulti(v: View, r: Rect, s: MultiState): void {
  // Breit nach Seitenverhältnis (Handbuch): bei 700 px Fenster ≈ 610 × 370, gestapelt würde alles flachgedrückt
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  // am Handy zählt jede Zeile: kleinere Ränder
  const pad = wide ? 12 : 6;
  const dist = substitutionDistribution(s.ratio, s.conversion / 100);
  const frac = productFractions(dist);
  // Karte 1: Balken der Stoffmengen
  const mText = s.ratio < 1 ? v.tr('mLow') : s.ratio > 3 ? v.tr('mHigh') : v.tr('mMid');
  // Texte unter den Balken (Zahlen und Erklärung in 11 px) bestimmen die Höhe der oberen Karte am Handy
  const leftTextH = (s.numbers ? 40 : 0) + wrap(v, mText, (wide ? r.w * 0.5 - pad : r.w - 2 * pad) - 28, 11).length * 15 + 14;
  // Handy: unten braucht das Diagramm mindestens 130 px Zeichenhöhe (mit Titel und Siedetemperaturen 280 px)
  const topH = wide ? r.h - 2 * pad : Math.min(r.h - 3 * pad - (s.simple ? 200 : 280), 40 + 5 * 36 + leftTextH + 16);
  const left: Rect = { x: r.x + pad, y: r.y + pad, w: wide ? r.w * 0.5 - pad : r.w - 2 * pad, h: topH };
  card(v, left, v.th.series[2]);
  let y = cardTitle(v, left, v.tr('mTitle', { r: v.fmt.num(s.ratio, 2), u: Math.round(s.conversion) }), v.th.series[2]);
  const x0 = left.x + 14;
  const w = left.w - 28;
  const molW = Math.min(64, w * 0.16);
  const rowH = Math.min(62, (left.y + left.h - y - leftTextH - 6) / 5);
  for (let k = 0; k < 5; k++) {
    const mol = moleculeById(MOL_IDS[k]!)!;
    const bond = fitMolecule(mol, 'ballstick', molW, rowH - 6, 26);
    drawMolecule(v.g, mol, { style: 'ballstick', cx: x0 + molW / 2, cy: y + rowH / 2, bond, colors: v.colors, theme: v.th });
    // Formel und Name mit festem Abstand, auch in niedrigen Zeilen
    const half = Math.min(9, Math.max(7.5, rowH * 0.16));
    label(v, formulaSub(CHLOROMETHANES[k]!), x0 + molW + 8, y + rowH / 2 - half, { size: 13, weight: 650 });
    label(v, loc(v, CHLOROMETHANE_NAME[k]!), x0 + molW + 8, y + rowH / 2 + half, { size: 11.5, color: v.th.muted });
    const bx = x0 + molW + Math.min(160, w * 0.4);
    hbar(v, bx, y + rowH / 2 - 7, x0 + w - bx, 14, dist[k]!, multiColor(v, k), { value: `${v.fmt.num(dist[k]! * 100, 1)} %` });
    y += rowH;
  }
  y += 6;
  if (s.numbers) {
    const nCl = chlorinePerCarbon(dist);
    label(v, v.tr('mBalance', { n: v.fmt.num(nCl, 2), used: v.fmt.num((s.ratio * s.conversion) / 100, 2) }), x0, y + 6, { size: 12.5 });
    y += 20;
    label(v, v.tr('mShare', { p: v.fmt.num(frac[0]! * 100, 1) }), x0, y + 6, { size: 12.5, weight: 650 });
    y += 20;
  }
  const rest = left.y + left.h - y - 8;
  if (rest > 14) paragraph(v, mText, x0, y, w, { size: 12.5, maxLines: Math.max(1, Math.floor(rest / 17)) });
  // Karte 2: Kurven über dem Umsatz und Destillation
  const right: Rect = wide ? { x: r.x + r.w * 0.5 + pad / 2, y: r.y + pad, w: r.w * 0.5 - pad * 1.5, h: r.h - 2 * pad } : { x: r.x + pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad };
  card(v, right);
  y = cardTitle(v, right, s.simple ? v.tr('dTitle') : v.tr('curveTitle'));
  if (!s.simple) {
    const series = [0, 1, 2, 3, 4].map((k) => ({
      points: Array.from({ length: 51 }, (_, i) => {
        const u = i / 50;
        return [u * 100, substitutionDistribution(s.ratio, u)[k]! * 100] as [number, number];
      }),
      color: multiColor(v, k),
      label: formulaSub(CHLOROMETHANES[k]!),
    }));
    // am Handy ohne Legende: die Balken darüber zeigen dieselben Farben mit Namen
    const lg = wide ? legend(v, right.x + 14, y + 4, series.map((x) => ({ color: x.color, text: x.label })), right.w - 28) : 0;
    // Destillation unter dem Diagramm braucht Platz für die vier Siedetemperaturen und den Text (11 px, neben dem Bild)
    const dLines = wrap(v, v.tr('dText'), right.w * 0.64 - 36, 11).length;
    const distNeed = 20 + 4 * 22 + dLines * 15 + 20;
    const plotH = wide ? Math.max(100, Math.min((right.h - (y - right.y)) * 0.55, right.h - (y - right.y) - distNeed - 8)) : 184;
    miniPlot(v, { x: right.x + 8, y: y + lg + 4, w: right.w - 16, h: plotH - lg }, {
      xMax: 100,
      yMax: 100,
      xLabel: v.tr('uAxis'),
      yLabel: v.tr('nAxis'),
      series,
      xTicks: [0, 25, 50, 75, 100],
      yTicks: [0, 50, 100],
      marker: s.conversion,
    });
    y += plotH + (wide ? 8 : 2);
  }
  // Destillation: Siedetemperaturen
  if (!s.simple) label(v, v.tr('dTitle'), right.x + 14, y + 6, { size: 13, weight: 650 });
  y += s.simple ? 4 : wide ? 20 : 15;
  if (!wide) {
    // Handy: Siedetemperaturen in zwei Spalten, Text in voller Breite
    for (let k = 1; k < 5; k++) {
      const x = right.x + 14 + ((k - 1) % 2) * ((right.w - 28) / 2);
      const cy = y + 9 + Math.floor((k - 1) / 2) * 19;
      label(v, formulaSub(CHLOROMETHANES[k]!), x, cy, { size: 12.5, weight: 600, color: multiColor(v, k) });
      label(v, `${v.fmt.num(BOILING_POINT_C[k]!, 1)}\u00a0°C`, x + 58, cy, { size: 12.5 });
    }
    y += 42;
    // der Text nur, wenn er ganz in die Karte passt (Einstieg, Vollbild)
    const room = Math.floor((right.y + right.h - y - 6) / 16);
    if (room >= wrap(v, v.tr('dText'), right.w - 28, 11).length) paragraph(v, v.tr('dText'), right.x + 14, y, right.w - 28, { size: 12, color: v.th.muted, maxLines: room });
    return;
  }
  const img = v.image('loesemittel');
  const avail = right.y + right.h - y - 10;
  const imgW = img && avail > 80 ? Math.min(right.w * 0.36, avail * 1.4) : 0;
  if (img && imgW > 0) {
    const ir = { x: right.x + right.w - imgW - 12, y, w: imgW, h: Math.min(avail, imgW / 1.5) };
    drawImageFit(v.g, img, ir);
  }
  const tw = right.w - 28 - (imgW ? imgW + 8 : 0);
  const lineH = Math.max(17, Math.min(22, avail / 6));
  for (let k = 1; k < 5; k++) {
    const t = BOILING_POINT_C[k]!;
    label(v, `${formulaSub(CHLOROMETHANES[k]!)}`, right.x + 14, y + lineH / 2, { size: 12.5, weight: 600, color: multiColor(v, k) });
    label(v, `${v.fmt.num(t, 1)} °C`, right.x + 14 + Math.min(110, tw * 0.45), y + lineH / 2, { size: 12.5 });
    y += lineH;
  }
  const rest2 = right.y + right.h - y - 6;
  if (rest2 > 24) paragraph(v, v.tr('dText'), right.x + 14, y + 2, tw, { size: 12, color: v.th.muted, maxLines: Math.floor(rest2 / 16) });
  void withAlpha;
}
