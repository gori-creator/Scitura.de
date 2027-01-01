/**
 * Ansicht „Erkennen“: Schwimm-Sink-Probe mit sechs Kunststoffschnipseln in
 * drei Standardflüssigkeiten oder einer selbst gemischten Flüssigkeit
 * (Stoff), Dichteskala mit Kunststoffen und Flüssigkeit, Erkennungsschlüssel
 * und Mischungsrechnung (Symbol).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawBeaker, labelColorOn } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, paragraph, table, wrap, type View } from './common';
import { chipDepth, ethanolDensity, floats, hash, PLASTIC, PLASTICS, saltDensity, STANDARD, type LiquidId, type PlasticId } from './model';

export type FluidMode = 'drei' | 'salz' | 'ethanol';

export interface IdentView {
  fluid: FluidMode;
  /** Massenanteil Salz bzw. Ethanol (%) */
  ws: number;
  we: number;
  /** Sekunden seit dem Eintauchen */
  t: number;
  numbers: boolean;
  simple: boolean;
}

/** Flüssigkeiten der Ansicht mit Dichte */
export function fluids(s: Pick<IdentView, 'fluid' | 'ws' | 'we'>): { id: LiquidId; rho: number; w: number }[] {
  if (s.fluid === 'salz') return [{ id: 'salz', rho: saltDensity(s.ws), w: s.ws }];
  if (s.fluid === 'ethanol') return [{ id: 'ethanol', rho: ethanolDensity(s.we), w: s.we }];
  return (['ethanol', 'wasser', 'salz'] as const).map((id) => ({ id, rho: STANDARD[id].rho, w: STANDARD[id].w }));
}

/** Farbe der Flüssigkeit */
function liquidTint(v: View, id: LiquidId): string {
  return id === 'salz' ? withAlpha(v.th.series[0]!, 0.22) : id === 'ethanol' ? withAlpha(v.th.series[4]!, 0.16) : withAlpha(v.th.series[0]!, 0.12);
}

export function drawIdentify(v: View, r: Rect, s: IdentView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.56);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.43) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawBeakers(v, left, s));
  clipTo(v, right, () => drawScale(v, right, s));
}

function drawBeakers(v: View, r: Rect, s: IdentView): void {
  const g = v.g;
  card(v, r, v.th.series[0]);
  const y0 = cardTitle(v, r, v.tr('identTitle'), v.th.series[0]);
  const list = fluids(s);
  const n = list.length;
  // Legende: Recyclingcode, Kurzzeichen und Verwendung
  const cols = r.w > 520 ? 2 : 1;
  const rowH = 19;
  const showLegend = r.h - (y0 - r.y) > 300;
  // mit Fotos: eine Reihe Kacheln (Foto, Code, Kurzzeichen); Verwendung zeigt das Foto
  const photos = r.h - (y0 - r.y) > (r.w < 400 ? 210 : 230) && PLASTICS.map((id) => v.image(id)).every(Boolean);
  const tileW = (r.w - 28) / PLASTICS.length;
  const tileH = Math.min(58, tileW * 0.9);
  const legendH = photos ? tileH + 24 : showLegend ? Math.ceil(PLASTICS.length / cols) * rowH + 8 : 0;
  if (photos) {
    const byCode = [...PLASTICS].sort((a, b) => PLASTIC[a].code - PLASTIC[b].code);
    byCode.forEach((id, i) => {
      const tx = r.x + 14 + tileW * i;
      const img = v.image(id)!;
      const sc = Math.min((tileW - 6) / img.width, tileH / img.height);
      g.drawImage(img, tx + (tileW - img.width * sc) / 2, y0 + 4 + (tileH - img.height * sc) / 2, img.width * sc, img.height * sc);
      // schmal nur der Code (die Namen stehen an der Dichteskala)
      const named = tileW >= 64;
      drawChip(v, tx + tileW / 2 - (named ? 14 : 0), y0 + tileH + 14, 16, id, 0, true);
      if (named) label(v, PLASTIC[id].short, tx + tileW / 2 - 4, y0 + tileH + 14, { size: 11, color: v.th.text, weight: 600 });
    });
  } else if (showLegend) {
    const colW = (r.w - 28) / cols;
    const byCode = [...PLASTICS].sort((a, b) => PLASTIC[a].code - PLASTIC[b].code);
    byCode.forEach((id, i) => {
      const lx = r.x + 14 + colW * Math.floor(i / Math.ceil(byCode.length / cols));
      const ly = y0 + 10 + rowH * (i % Math.ceil(byCode.length / cols));
      drawChip(v, lx + 9, ly, 16, id, 0, true);
      const name = s.simple ? PLASTIC[id].short : `${PLASTIC[id].short}: ${loc(v, PLASTIC[id].use)}`;
      const lines = wrap(v, name, colW - 30, 11);
      label(v, lines.length > 1 ? `${lines[0]} …` : name, lx + 24, ly, { size: 11, color: v.th.text });
    });
  }
  const inner: Rect = { x: r.x + 12, y: y0 + 4 + legendH, w: r.w - 24, h: r.y + r.h - y0 - 30 - legendH };
  const slot = inner.w / n;
  const bh = Math.min(inner.h - 40, (slot - 16) / 0.78, 300);
  const floor = inner.y + inner.h - 26;
  list.forEach((f, i) => {
    const cx = inner.x + slot * (i + 0.5);
    const level = 0.9;
    drawBeaker(g, { x: cx, y: floor, h: bh, theme: v.th, level, liquid: liquidTint(v, f.id), marks: false });
    const full = bh * 0.8 * level;
    const surface = floor - full;
    const hw = bh * 0.39 - 6;
    // Schnipsel: je Kunststoff ein eigener Platz in x
    PLASTICS.forEach((id, k) => {
      const depth = chipDepth(PLASTIC[id].rho, f.rho, s.t, 0.45);
      const cxp = cx - hw + 8 + ((hw * 2 - 16) * (k + 0.5)) / PLASTICS.length;
      const bob = v.still ? 0 : Math.sin(v.time * 1.6 + k) * (depth <= 0 ? 1 : 0);
      // schwimmende Schnipsel ragen etwas heraus, gesunkene liegen am Boden
      const top = surface - 3;
      const bottom = floor - 10;
      const y = top + (bottom - top) * depth + bob;
      drawChip(v, cxp, y, Math.min(16, (hw * 2) / PLASTICS.length - 3), id, (hash(k * 13 + i) - 0.5) * 0.6, !s.simple || n === 1);
    });
    const name = v.tr(`liq_${f.id}`);
    label(v, name, cx, floor + 12, { size: 11, align: 'center', color: v.th.muted, weight: 600 });
    label(v, `ρ = ${v.fmt.fixed(f.rho, 3)} g/cm³`, cx, floor + 25, { size: 10.5, align: 'center', color: v.th.muted });
  });
}

/** Kunststoffschnipsel mit Recyclingcode */
export function drawChip(v: View, x: number, y: number, size: number, id: PlasticId, angle: number, code: boolean): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  const fill = PLASTIC[id].color;
  const ink = labelColorOn(fill, v.th);
  g.fillStyle = fill;
  g.strokeStyle = withAlpha(ink, 0.55);
  g.lineWidth = 1;
  roundRect(g, -size / 2, -size * 0.32, size, size * 0.64, 2);
  g.fill();
  g.stroke();
  g.restore();
  if (code && size >= 10) label(v, String(PLASTIC[id].code), x, y, { size: Math.min(10, size * 0.62), align: 'center', color: ink, weight: 700 });
}

/** Dichteskala, Tabelle und Erkennungsschlüssel */
function drawScale(v: View, r: Rect, s: IdentView): void {
  const g = v.g;
  card(v, r, v.th.series[4]);
  const y0 = cardTitle(v, r, v.tr('scaleTitle'), v.th.series[4]);
  const list = fluids(s);
  const infoH = list.length > 1 ? (s.simple ? 80 : 118) : s.simple ? 80 : s.numbers ? 150 : 104;
  const top = y0 + 8;
  const bottom = Math.max(top + 96, r.y + r.h - infoH - 8);
  const rMin = 0.85;
  const rMax = 1.45;
  const Y = (rho: number) => bottom - ((rho - rMin) / (rMax - rMin)) * (bottom - top);
  const ax = r.x + 58;
  // Achse
  g.save();
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(ax, top - 4);
  g.lineTo(ax, bottom);
  g.stroke();
  for (let rho = 0.9; rho <= 1.41; rho += 0.1) {
    const yy = Y(rho);
    g.beginPath();
    g.moveTo(ax - 4, yy);
    g.lineTo(ax, yy);
    g.stroke();
    label(v, v.fmt.fixed(rho, 1), ax - 7, yy, { size: 10.5, align: 'right', color: v.th.muted });
  }
  g.restore();
  label(v, 'ρ in g/cm³', r.x + 14, top - 10, { size: 10.5, color: v.th.muted });
  // Flüssigkeiten als waagerechte Linien
  const lx1 = r.x + r.w - 14;
  const labelsX = ax + 39;
  const labelsEnd = ax + (s.numbers && !s.simple ? 128 : 92);
  list.forEach((f) => {
    const yy = Y(f.rho);
    g.save();
    g.strokeStyle = f.id === 'salz' ? v.th.series[0]! : f.id === 'ethanol' ? v.th.series[4]! : v.th.series[2]!;
    g.lineWidth = 2;
    g.setLineDash([6, 4]);
    // Lücke, wo die Linie die Namen der Kunststoffe kreuzen würde
    g.beginPath();
    g.moveTo(ax, yy);
    g.lineTo(labelsX - 7, yy);
    if (labelsEnd < lx1) {
      g.moveTo(labelsEnd, yy);
      g.lineTo(lx1, yy);
    }
    g.stroke();
    g.restore();
    label(v, v.tr(`liq_${f.id}`), lx1, yy - 8, { size: 10.5, align: 'right', color: v.th.muted, halo: true });
  });
  // Kunststoffe als Marken; dicht liegende Namen rücken nach oben, damit sie sich nicht überdecken
  const sorted = [...PLASTICS].sort((a, b) => PLASTIC[a].rho - PLASTIC[b].rho);
  let lastY = Infinity;
  sorted.forEach((id) => {
    const yy = Y(PLASTIC[id].rho);
    drawChip(v, ax + 16, yy, 14, id, 0, false);
    const ly = Math.min(yy, lastY - 13);
    lastY = ly;
    const txt = s.numbers && !s.simple ? `${PLASTIC[id].short} (${v.fmt.fixed(PLASTIC[id].rho, 2)})` : PLASTIC[id].short;
    label(v, txt, labelsX, ly, { size: 11, color: v.th.text, halo: true });
  });
  // Kennzahlen
  const x0 = r.x + 16;
  const w = r.w - 32;
  let ty = r.y + r.h - infoH + 6;
  if (list.length === 1) {
    const f = list[0]!;
    const up = PLASTICS.filter((id) => floats(id, f.rho)).map((id) => PLASTIC[id].short);
    label(v, v.tr('floatLine', { l: up.length ? up.join(', ') : v.tr('none') }), x0, ty + 4, { size: 12.5, weight: 650 });
    ty += 20;
    if (s.numbers && !s.simple) {
      const rows = [[v.tr(f.id === 'salz' ? 'rowSalt' : 'rowEthanol'), `${v.fmt.num(f.w, 0)} %`], [v.tr('rowRho'), `${v.fmt.fixed(f.rho, 3)} g/cm³`]];
      ty += table(v, x0, ty - 2, w, [0, 0.62], [v.tr('colQty'), v.tr('colVal')], rows, { size: 11.5, rowH: 18, align: ['left', 'right'] }) + 4;
    }
    paragraph(v, v.tr(f.id === 'salz' ? 'saltRule' : 'ethanolRule'), x0, ty - 2, w, { size: 11.5, color: v.th.muted, maxLines: 3, whole: true });
  } else {
    label(v, v.tr('keyTitle'), x0, ty + 4, { size: 12.5, weight: 650 });
    ty += 18;
    paragraph(v, v.tr(s.simple ? 'keySimple' : 'key'), x0, ty - 2, w, { size: 11.5, color: v.th.muted, maxLines: s.simple ? 3 : 5, whole: true });
  }
}
