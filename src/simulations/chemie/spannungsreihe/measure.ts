/**
 * Ansicht „Messen“: Bezugshalbzelle (Standard-Wasserstoff-Halbzelle oder
 * Kupfer-Halbzelle) links, Messhalbzelle rechts, Salzbrücke, Voltmeter mit
 * COM (schwarz) am Bezug und V (rot) an der Messhalbzelle. Die Anzeige ist
 * E°(Messhalbzelle) − E°(Bezug), also mit Vorzeichen.
 *
 * Dazu die Messwerttabelle: Einträge nach Wert sortiert, mit kleiner Leiter,
 * damit die Reihe aus den eigenen Messungen entsteht.
 */
import { drawArrowHead, drawCard, mixColor, roundRect, subText, withAlpha } from '../../../sim-core';
import {
  drawBeaker,
  drawCable,
  drawElectrode,
  drawGasElectrode,
  drawMeter,
  drawSaltBridge,
  metalSurfaceColor,
  redoxRoleColors,
  type ChemTheme,
} from '../../../sim-core/chem';
import { metalSymbolOf, pair, pairForms, spreadPositions, type Measurement, type ReferenceKey, type Tint } from './model';
import { plateText, tintColor, wrapLines, type Box, type Lang } from './util';

type Img = HTMLImageElement | null;

export interface MeasureImages {
  bench: Img;
  voltmeter: Img;
  /** Elektrodenblech je Elementsymbol (klein geschrieben) */
  plate: (symbol: string) => Img;
}

export interface MeasureOptions {
  theme: ChemTheme;
  lang: Lang;
  reference: ReferenceKey;
  /** Redoxpaar der Messhalbzelle */
  cell: string;
  /** Fertiger Text der Anzeige („−0,76“ oder „?“) */
  meterText: string;
  /** Pole anzeigen (−/+ an den Elektroden), sonst verdeckt */
  showPoles: boolean;
  images: MeasureImages;
  /** Zeit für die Gasbläschen */
  time: number;
}

export interface MeasureLayout {
  /** Lage der Messhalbzelle (zum Antippen: nächste Halbzelle) */
  cellRect: Box;
  refRect: Box;
  meterRect: Box;
}

/** Farbton der Lösung einer Halbzelle (Schulfarben). */
export function halfCellTint(id: string): Tint {
  switch (id) {
    case 'cu':
      return 'blue';
    case 'ni':
      return 'green';
    case 'fe2':
      return 'paleGreen';
    case 'fe3-fe2':
    case 'br2':
    case 'i2':
      return 'yellow';
    case 'cl2':
      return 'paleGreen';
    default:
      return 'none';
  }
}

/** Gelöste Teilchen der Halbzelle als kurze Beschriftung („Zn²⁺(aq)“ bzw. „Fe³⁺, Fe²⁺“). */
export function solutionLabel(id: string, lang: Lang): string {
  const de = lang === 'de';
  switch (id) {
    case 'h':
      return de ? 'H⁺ 1 mol/L' : 'H⁺ 1 mol/L';
    case 'fe3-fe2':
      return 'Fe³⁺, Fe²⁺';
    case 'i2':
      return 'I₂, I⁻';
    case 'br2':
      return 'Br₂, Br⁻';
    case 'cl2':
      return 'Cl⁻ 1 mol/L';
    default: {
      const f = pairForms(pair(id));
      return `${f.ox} 1 mol/L`;
    }
  }
}

/** Lage aller Teile in der Szene. */
function layoutOf(r: Box): {
  base: number;
  beakerH: number;
  left: number;
  right: number;
  meter: Box;
} {
  // Unter den Gläsern bleibt Platz für die Schilder (schmal bis zu vier Zeilen)
  const base = r.y + r.h - Math.max(76, r.h * (r.w < 500 ? 0.15 : 0.1));
  const beakerH = Math.min(r.h * 0.36, r.w * 0.28);
  const meterW = Math.min(r.w * 0.3, r.h * 0.3, 210);
  const meterH = meterW * 0.77;
  return {
    base,
    beakerH,
    left: r.x + r.w * 0.26,
    right: r.x + r.w * 0.74,
    meter: { x: r.x + r.w / 2 - meterW / 2, y: r.y + Math.max(30, r.h * 0.07), w: meterW, h: meterH },
  };
}

/** Hintergrund: Foto des Labortischs oder schlichte Tischplatte. */
export function drawBench(g: CanvasRenderingContext2D, r: Box, t: ChemTheme, img: Img, base: number): void {
  if (img) {
    g.save();
    g.beginPath();
    g.rect(r.x, r.y, r.w, r.h);
    g.clip();
    const scale = Math.max(r.w / img.width, (r.h * 1.05) / img.height);
    const iw = img.width * scale;
    const ih = img.height * scale;
    const top = Math.min(r.y, base + ih * 0.06 - ih * 0.75);
    g.globalAlpha = t.dark ? 0.55 : 0.9;
    g.drawImage(img, r.x + (r.w - iw) / 2, top, iw, ih);
    g.restore();
    return;
  }
  g.save();
  const top = base - 4;
  const desk = t.dark ? mixColor(t.bg, '#ffffff', 0.08) : mixColor(t.bg, t.muted, 0.12);
  const grad = g.createLinearGradient(0, top, 0, r.y + r.h);
  grad.addColorStop(0, mixColor(desk, '#ffffff', t.dark ? 0.06 : 0.35));
  grad.addColorStop(1, desk);
  g.fillStyle = grad;
  g.fillRect(r.x, top, r.w, r.y + r.h - top);
  g.strokeStyle = withAlpha(t.axis, 0.35);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(r.x, top + 0.5);
  g.lineTo(r.x + r.w, top + 0.5);
  g.stroke();
  g.restore();
}

/** Eine Halbzelle: Becherglas mit Lösung und Elektrode. Gibt den Anschlusspunkt oben zurück. */
function drawHalfCell(g: CanvasRenderingContext2D, o: MeasureOptions & { center: number }, id: string, x: number, base: number, h: number): { terminal: { x: number; y: number }; rect: Box } {
  const t = o.theme;
  const tint = halfCellTint(id);
  const strength = id === 'fe3-fe2' || id === 'br2' ? 0.55 : id === 'i2' ? 0.85 : id === 'cl2' ? 0.25 : 0.6;
  const liquid = tintColor(tint, strength, t);
  drawBeaker(g, { x, y: base, h, theme: t, level: 0.78, liquid, marks: false });
  const liquidTop = base - h * 0.8 * 0.78;
  const elTop = base - h * 1.25;
  const elBottom = base - h * 0.14;
  const plateW = Math.max(12, h * 0.15);
  const sym = metalSymbolOf(pair(id));
  if (id === 'h' || id === 'cl2') {
    const res = drawGasElectrode(g, {
      x,
      top: elTop,
      bottom: elBottom,
      w: h * 0.34,
      theme: t,
      color: metalSurfaceColor('Pt', t),
      bubbles: 0.9,
      time: o.time,
    });
    // Gasangabe außen neben der Glocke: oben laufen Kabel und Rohr
    const outer = x < o.center ? -1 : 1;
    plateText(g, t, [{ text: id === 'h' ? 'H₂ 1 bar' : 'Cl₂ 1 bar', size: 11 }], x + outer * (h * 0.34 * (outer < 0 ? 0.5 : 0.6) + 30), elTop + (elBottom - elTop) * 0.26);
    return { terminal: res.terminal, rect: { x: x - h * 0.45, y: elTop, w: h * 0.9, h: base - elTop } };
  }
  const plateSym = sym ?? 'Pt';
  const img = o.images.plate(plateSym);
  if (img) g.drawImage(img, x - plateW / 2, elTop, plateW, elBottom - elTop);
  else drawElectrode(g, { x, top: elTop, bottom: elBottom, w: plateW, color: metalSurfaceColor(plateSym, t), theme: t });
  subText(g, plateSym, x, elTop + (elBottom - elTop) * 0.2, { size: Math.max(11, Math.min(15, plateW * 0.85)), family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 4 });
  // Bei Platin: Hinweis, dass das Blech nur Elektronen leitet
  if (!sym) plateText(g, t, [{ text: o.lang === 'de' ? 'Platin' : 'platinum', size: 11, weight: 600 }], x, liquidTop - 11);
  return { terminal: { x, y: elTop - 4 }, rect: { x: x - h * 0.45, y: elTop, w: h * 0.9, h: base - elTop } };
}

/** Voltmeter: Foto mit gezeichneter Anzeige oder Kern-Baustein. Gibt die Buchsen zurück. */
function drawVoltmeter(g: CanvasRenderingContext2D, o: MeasureOptions, d: Box): { com: { x: number; y: number }; v: { x: number; y: number } } {
  const t = o.theme;
  const img = o.images.voltmeter;
  const value = o.meterText || '– – –';
  if (img) {
    const scale = Math.min(d.w / img.width, d.h / img.height);
    const iw = img.width * scale;
    const ih = img.height * scale;
    const x = d.x + (d.w - iw) / 2;
    const y = d.y + (d.h - ih) / 2;
    g.drawImage(img, x, y, iw, ih);
    // Lage von Anzeige und Buchsen am Foto ausgemessen
    const dx = x + iw * 0.1;
    const dy = y + ih * 0.195;
    const dw = iw * 0.8;
    const dh = ih * 0.23;
    const size = Math.min(dh * 0.7, dw / 5);
    g.save();
    g.fillStyle = '#1b2430';
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    g.font = `500 ${size * 0.55}px ${t.font}`;
    const uw = g.measureText('V').width;
    g.fillText('V', dx + dw - 6, dy + dh * 0.58);
    g.font = `600 ${size}px ${t.font}`;
    g.fillText(value, dx + dw - 10 - uw, dy + dh * 0.55);
    g.restore();
    return { com: { x: x + iw * 0.212, y: y + ih * 0.737 }, v: { x: x + iw * 0.785, y: y + ih * 0.737 } };
  }
  const m = drawMeter(g, { x: d.x + d.w / 2, y: d.y + d.h / 2, w: d.w, h: d.h, value, unit: 'V', theme: t });
  return { com: m.minus, v: m.plus };
}

/** Messaufbau zeichnen. */
export function drawMeasureScene(g: CanvasRenderingContext2D, r: Box, o: MeasureOptions): MeasureLayout {
  const t = o.theme;
  const de = o.lang === 'de';
  const L = layoutOf(r);
  drawBench(g, r, t, o.images.bench, L.base);
  // Salzbrücke hinter den Gläsern
  const bridgeW = Math.max(10, L.beakerH * 0.11);
  const bridgeTop = L.base - L.beakerH * 1.08;
  drawSaltBridge(g, {
    x1: L.left + L.beakerH * 0.2,
    x2: L.right - L.beakerH * 0.2,
    top: bridgeTop,
    bottom: L.base - L.beakerH * 0.3,
    w: bridgeW,
    theme: t,
  });
  const cells = { ...o, center: r.x + r.w / 2 };
  const ref = drawHalfCell(g, cells, o.reference, L.left, L.base, L.beakerH);
  const meas = drawHalfCell(g, cells, o.cell, L.right, L.base, L.beakerH);
  const jacks = drawVoltmeter(g, o, L.meter);
  // Kabel: schwarz (COM) zum Bezug, rot (V) zur Messhalbzelle
  drawCable(g, jacks.com.x, jacks.com.y, ref.terminal.x, ref.terminal.y, t.dark ? mixColor(t.text, t.bg, 0.25) : '#1b2430', 26);
  drawCable(g, jacks.v.x, jacks.v.y, meas.terminal.x, meas.terminal.y, mixColor(t.series[1]!, '#d02020', 0.5), 26);
  // Buchsennamen über den Buchsen, das Kabel geht nach unten; beim kleinen Gerät außen daneben
  const small = jacks.v.x - jacks.com.x < 80;
  plateText(g, t, [{ text: 'COM', size: 11 }], jacks.com.x - (small ? 26 : 0), jacks.com.y - (small ? 0 : 16));
  plateText(g, t, [{ text: 'V', size: 11, color: t.series[1]! }], jacks.v.x + (small ? 17 : 0), jacks.v.y - (small ? 0 : 16));

  // Beschriftungen unter den Gläsern
  const labelSize = Math.max(11, Math.min(13.5, r.w / 48));
  const refTitle = o.reference === 'h' ? (de ? 'Bezug: Wasserstoff-Halbzelle' : 'Reference: hydrogen half-cell') : de ? 'Bezug: Kupfer-Halbzelle' : 'Reference: copper half-cell';
  const cellPair = pair(o.cell);
  const under = L.base + 17;
  const maxW = Math.min(L.right - L.left, (L.left - r.x) * 2) - 16;
  for (const [x, title, sub] of [
    [L.left, refTitle, `${pair(o.reference).couple} · ${solutionLabel(o.reference, o.lang)}`],
    [L.right, de ? `Messhalbzelle ${cellPair.couple}` : `Test half-cell ${cellPair.couple}`, solutionLabel(o.cell, o.lang)],
  ] as const) {
    const subSize = Math.max(11, labelSize - 1.5);
    const subFont = `600 ${subSize}px ${t.font}`;
    const lines = [
      ...wrapLines(g, title, maxW, `700 ${labelSize}px ${t.font}`).map((text) => ({ text, size: labelSize, weight: 700 })),
      // Passt Paar und Lösung nicht in eine Zeile, wird am Punkt getrennt
      ...(wrapLines(g, sub, maxW, subFont).length > 1 ? sub.split(' · ') : [sub])
        .flatMap((part) => wrapLines(g, part, maxW, subFont))
        .map((text) => ({ text, size: subSize, weight: 600 })),
    ];
    plateText(g, t, lines, x, under);
  }

  // Pole: Minuspol ist die Halbzelle mit dem niedrigeren E°
  const dE = pair(o.cell).E0 - pair(o.reference).E0;
  if (o.showPoles && Math.abs(dE) > 1e-9) {
    const rc = redoxRoleColors(t);
    const minusX = dE < 0 ? L.right : L.left;
    const plusX = dE < 0 ? L.left : L.right;
    const py = L.base - L.beakerH * 1.38;
    // Kleines Messgerät: rechts außen, sonst läge das Zeichen auf der Buchse V
    const dx = (x: number) => L.beakerH * (small && x === L.right ? 0.36 : -0.36);
    poleBadge(g, t, minusX + dx(minusX), py, '−', rc.red);
    poleBadge(g, t, plusX + dx(plusX), py, '+', rc.ox);
  }
  // Hinweis zur Anzeige (nur, wenn zwischen Messgerät und Salzbrücke Platz ist)
  const hintY = L.meter.y + L.meter.h + 32;
  const hint = de ? 'Anzeige = E°(rechts) − E°(Bezug)' : 'Reading = E°(right) − E°(reference)';
  if (r.w >= 500 && hintY < bridgeTop - 10) plateText(g, t, [{ text: hint, size: 11.5, weight: 600 }], r.x + r.w / 2, hintY);

  return {
    cellRect: meas.rect,
    refRect: ref.rect,
    meterRect: L.meter,
  };
}

function poleBadge(g: CanvasRenderingContext2D, t: ChemTheme, x: number, y: number, sign: string, color: string): void {
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, 11, 0, Math.PI * 2);
  g.fill();
  g.restore();
  subText(g, sign, x, y + 0.5, { size: 16, family: t.font, weight: 800, color: t.dark ? t.bg : '#ffffff', baseline: 'middle' });
}

/* ------------------------------------------------------------------ */
/* Messwerttabelle mit Leiter                                           */
/* ------------------------------------------------------------------ */

export interface TableOptions {
  theme: ChemTheme;
  lang: Lang;
  list: readonly Measurement[];
  reference: ReferenceKey;
  /** Wert formatieren („+0,34 V“) */
  fmtE: (v: number) => string;
  /** Aktuell gewählte Messhalbzelle (wird hervorgehoben) */
  current: string;
  /** Werte verdeckt (Aufgabenmodus) */
  hideValues: boolean;
}

/**
 * Messwerttabelle und daneben eine kleine Leiter der gemessenen Werte.
 * Einträge mit einem anderen Bezug als dem aktuellen werden umgerechnet
 * angezeigt und mit „↻“ markiert, damit sichtbar wird: Der Bezug verschiebt
 * nur die Null, die Abstände bleiben.
 */
export function drawMeasureTable(g: CanvasRenderingContext2D, r: Box, o: TableOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  drawCard(g, r, t);
  const refName = o.reference === 'h' ? (de ? 'Wasserstoff' : 'hydrogen') : de ? 'Kupfer' : 'copper';
  subText(g, de ? `Messwerte (Bezug: ${refName})` : `Readings (reference: ${refName})`, r.x + 14, r.y + 18, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  // Alle Einträge auf den aktuellen Bezug umrechnen
  const shift = (m: Measurement) => (m.reference === o.reference ? 0 : pair(m.reference).E0 - pair(o.reference).E0);
  const rows = o.list.map((m) => ({ ...m, shown: m.value + shift(m), converted: m.reference !== o.reference })).sort((a, b) => b.shown - a.shown);
  // Bezug selbst gehört als 0 V in die Tabelle
  const all = [...rows];
  if (!all.some((m) => m.id === o.reference)) all.push({ id: o.reference, reference: o.reference, value: 0, shown: 0, converted: false });
  all.sort((a, b) => b.shown - a.shown);

  const tableW = Math.min(r.w - 28, Math.max(200, r.w * 0.56));
  const ladderX = r.x + 14 + tableW + 16;
  const ladderW = r.x + r.w - 14 - ladderX;
  const top = r.y + 40;
  const rowH = Math.max(18, Math.min(26, (r.h - 60) / Math.max(6, all.length + 1)));
  // Kopfzeile
  subText(g, de ? 'Redoxpaar' : 'Couple', r.x + 16, top, { size: 11.5, family: t.font, weight: 600, color: t.muted, align: 'left', baseline: 'middle' });
  subText(g, de ? 'Anzeige' : 'Reading', r.x + 14 + tableW - 4, top, { size: 11.5, family: t.font, weight: 600, color: t.muted, align: 'right', baseline: 'middle' });
  g.save();
  g.strokeStyle = withAlpha(t.grid, 0.9);
  g.beginPath();
  g.moveTo(r.x + 14, top + rowH * 0.55);
  g.lineTo(r.x + 14 + tableW, top + rowH * 0.55);
  g.stroke();
  g.restore();
  if (o.list.length === 0) {
    const msg = de ? 'Noch keine Messwerte. „Messwert eintragen“ übernimmt die Anzeige.' : 'No readings yet. “Record reading” adds the display value.';
    wrapLines(g, msg, tableW - 4, `500 12px ${t.font}`).forEach((line, i) =>
      subText(g, line, r.x + 16, top + rowH * 2.3 + i * 16, { size: 12, family: t.font, weight: 500, color: t.muted, align: 'left', baseline: 'middle' }),
    );
  }
  const maxRows = Math.floor((r.y + r.h - 12 - (top + rowH)) / rowH);
  all.slice(0, Math.max(0, maxRows)).forEach((m, i) => {
    const y = top + rowH * (i + 1.15);
    const isRef = m.id === o.reference;
    const isCur = m.id === o.current;
    if (isCur) {
      g.save();
      g.fillStyle = withAlpha(t.series[3]!, t.dark ? 0.22 : 0.14);
      roundRect(g, r.x + 10, y - rowH / 2, tableW + 8, rowH, 5);
      g.fill();
      g.restore();
    }
    subText(g, pair(m.id).couple, r.x + 16, y, { size: 12.5, family: t.font, weight: isRef ? 800 : 600, color: t.text, align: 'left', baseline: 'middle' });
    const value = isRef ? `${o.fmtE(0)} ${de ? '(Bezug)' : '(ref.)'}` : o.hideValues ? '?' : `${m.converted ? '↻ ' : ''}${o.fmtE(m.shown)}`;
    subText(g, value, r.x + 14 + tableW - 4, y, { size: 12.5, family: t.font, weight: 700, color: m.shown < 0 ? redoxRoleColors(t).red : m.shown > 0 ? redoxRoleColors(t).ox : t.muted, align: 'right', baseline: 'middle' });
  });
  if (rows.some((m) => m.converted)) {
    subText(g, de ? '↻ mit anderem Bezug gemessen, umgerechnet' : '↻ measured with the other reference, converted', r.x + 16, r.y + r.h - 12, { size: 10.5, family: t.font, weight: 500, color: t.muted, align: 'left', baseline: 'middle' });
  }
  if (ladderW > 60 && !o.hideValues) drawMiniLadder(g, t, { x: ladderX, y: top - 6, w: ladderW, h: r.y + r.h - 24 - (top - 6) }, all.map((m) => ({ id: m.id, v: m.shown })));
}

/** Kleine senkrechte Achse mit den Messwerten als Strichen und Paarnamen. */
function drawMiniLadder(g: CanvasRenderingContext2D, t: ChemTheme, r: Box, values: readonly { id: string; v: number }[]): void {
  if (values.length === 0) return;
  const vs = values.map((x) => x.v);
  const lo = Math.min(...vs, -0.2) - 0.1;
  const hi = Math.max(...vs, 0.2) + 0.1;
  const Y = (v: number) => r.y + r.h - ((v - lo) / (hi - lo)) * r.h;
  const ax = r.x + 8;
  g.save();
  g.strokeStyle = t.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(ax, r.y + r.h);
  g.lineTo(ax, r.y + 4);
  g.stroke();
  g.restore();
  drawArrowHead(g, ax, r.y, -Math.PI / 2, 7, t.axis);
  const sorted = [...values].sort((a, b) => a.v - b.v);
  // spreadPositions erwartet aufsteigende Werte: −Y wächst mit v
  const placed = spreadPositions(sorted.map((x) => -Y(x.v)), 15, -(r.y + r.h), -(r.y + 8));
  sorted.forEach((x, i) => {
    const y = Y(x.v);
    const ly = -placed[i]!;
    g.save();
    g.strokeStyle = x.v === 0 ? t.muted : t.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(ax - 5, y);
    g.lineTo(ax + 5, y);
    g.stroke();
    g.strokeStyle = withAlpha(t.muted, 0.5);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(ax + 5, y);
    g.lineTo(ax + 14, ly);
    g.stroke();
    g.restore();
    const f = pairForms(pair(x.id));
    subText(g, `${f.ox}/${f.red}`, ax + 17, ly, { size: 11, family: t.font, weight: 600, color: t.text, align: 'left', baseline: 'middle' });
  });
}
