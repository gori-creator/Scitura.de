/**
 * Ansicht „Versuch“: Bürette über dem Erlenmeyerkolben auf dem Magnetrührer,
 * bei den Eisen-Titrationen Platin- und Bezugselektrode mit Spannungsmesser.
 * Rechts Karten mit Gleichung, Beobachtung und den Messpunkten E(V).
 */

import { drawImageFit, drawLabStand, formatNumber, roundRect, subText, withAlpha } from '../../../sim-core';
import { buretteY, drawBurette, drawBuretteZoom, drawCable, drawErlenmeyer, drawMagneticStirrer, drawMeter, drawStirBar, mixColor } from '../../../sim-core/chem';
import { drawAxes, drawDot, drawLine } from './chart';
import { analyteIsReductant } from './particles';
import { equivalenceVolume, SUBSTANCE_COLORS, type FlaskColor, type FlaskState, type TitrationSystem } from './model';
import { card, drawLines, fmtEquation, fmtFormula, linesCard, roleColors, solidPill, type Box, type CardLine, type Lang, type Theme } from './util';

/** Foto des Magnetrührers: Breite und Höhe in Maßstabseinheiten (Seitenverhältnis 2 : 1) */
const STIRRER_PHOTO_W = 130;
const STIRRER_PHOTO_H = (STIRRER_PHOTO_W / 2) * 0.83;

/** Fassungsvermögen der Bürette (mL). */
export const CAPACITY = 50;

type Img = (CanvasImageSource & { width: number; height: number }) | null;

export interface LabSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  system: TitrationSystem;
  state: FlaskState;
  color: FlaskColor;
  /** Anteil der Farbe des letzten Tropfens, der sich noch nicht entfärbt hat (0 … 1) */
  flash: number;
  /** fallende Tropfen: Fortschritt 0 … 1 */
  drops: number[];
  /** Rührfisch-Winkel */
  stir: number;
  time: number;
  warm: boolean;
  /** Messpunkte (Volumen, Potenzial) */
  points: readonly { v: number; E: number }[];
  /** Ergebnisse verdecken */
  hide: boolean;
  /** Vertieftes Niveau (Stoffmengen zeigen) */
  adv: boolean;
  bench: Img;
  sample: Img;
  /** Foto des Magnetrührers (`magnetruehrer.webp`) */
  stirrer?: Img;
  /** Foto des Laborstativs (`stativ.webp`) */
  stand?: Img;
  dpr?: number;
}

/** Farbe der Lösung aus Schichten (Kern `mixColor`) und dem Rest des letzten Tropfens. */
export function solutionColor(t: Theme, c: FlaskColor, flash: number, titrant: keyof typeof SUBSTANCE_COLORS): string {
  let col: string = SUBSTANCE_COLORS[c.layers[0]!.color];
  for (const l of c.layers.slice(1)) if (l.amount > 0.001) col = mixColor(col, SUBSTANCE_COLORS[l.color], Math.min(1, l.amount));
  if (flash > 0.001) col = mixColor(col, SUBSTANCE_COLORS[titrant === 'water' ? 'water' : titrant], Math.min(0.85, flash));
  // im dunklen Modus etwas abdunkeln, damit Glas und Flüssigkeit zusammenpassen
  return t.dark ? mixColor(col, t.bg, 0.18) : col;
}

/** Lage der Geräte (für Antippen und Tests). */
export interface LabLayout {
  lab: Box;
  side: Box;
  flask: { x: number; y: number; h: number };
  burette: { x: number; top: number; h: number };
}

export function labLayout(box: Box, narrow: boolean, photoStirrer = false): LabLayout {
  const lab: Box = narrow ? { x: box.x, y: box.y, w: box.w, h: box.h * 0.5 } : { x: box.x, y: box.y, w: box.w * 0.56, h: box.h };
  const side: Box = narrow ? { x: box.x, y: lab.y + lab.h + 8, w: box.w, h: box.h - lab.h - 8 } : { x: lab.x + lab.w + 12, y: box.y, w: box.w - lab.w - 12, h: box.h };
  const sc = Math.min(lab.w / 520, lab.h / 470);
  const baseY = lab.y + lab.h - 18 * sc;
  const fx = lab.x + lab.w * (narrow ? 0.42 : 0.4);
  const fh = 150 * sc;
  // Das Foto des Magnetrührers ist höher als die Zeichnung
  const stirH = (photoStirrer ? STIRRER_PHOTO_H : 34) * sc;
  return {
    lab,
    side,
    flask: { x: fx, y: baseY - stirH, h: fh },
    burette: { x: fx, top: lab.y + 10 * sc, h: Math.max(120, baseY - stirH - fh * 0.92 - lab.y - 8 * sc) },
  };
}

export function drawLabScene(g: CanvasRenderingContext2D, o: LabSceneOptions): LabLayout {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const L = labLayout(o.box, o.narrow, !!o.stirrer);
  const { lab } = L;
  const sc = Math.min(lab.w / 520, lab.h / 470);
  const s = o.system;

  // Hintergrund: Labortisch (Bild) oder gezeichnete Tischkante
  card(g, t, lab);
  g.save();
  roundRect(g, lab.x, lab.y, lab.w, lab.h, 12);
  g.clip();
  if (o.bench) {
    g.globalAlpha = t.dark ? 0.35 : 0.55;
    drawImageFit(g, o.bench, lab, 'cover');
    g.globalAlpha = 1;
  }
  const benchY = lab.y + lab.h - 18 * sc;
  g.fillStyle = withAlpha(t.muted, t.dark ? 0.25 : 0.14);
  g.fillRect(lab.x, benchY, lab.w, lab.h);
  g.strokeStyle = withAlpha(t.axis, 0.4);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(lab.x, benchY + 0.5);
  g.lineTo(lab.x + lab.w, benchY + 0.5);
  g.stroke();
  g.restore();

  // Stativ
  const rodX = L.flask.x - 92 * sc;
  const clampY = L.burette.top + L.burette.h * 0.62;
  const standPhoto = o.stand && drawLabStand(g, o.stand, { rodX, armY: clampY, armTo: L.flask.x - 4 * sc, floorY: benchY, scale: 0.5 * sc, dpr: o.dpr ?? 1, dark: t.dark });
  if (!standPhoto) {
    g.save();
    g.fillStyle = withAlpha(t.axis, 0.75);
    roundRect(g, rodX - 40 * sc, benchY - 8 * sc, 110 * sc, 8 * sc, 3);
    g.fill();
    g.fillRect(rodX - 2.5 * sc, lab.y + 12 * sc, 5 * sc, benchY - lab.y - 18 * sc);
    // Klemme zur Bürette
    g.fillRect(rodX, clampY - 3 * sc, L.flask.x - rodX - 4 * sc, 6 * sc);
    g.restore();
  }

  // Magnetrührer und Kolben
  const stirW = 150 * sc;
  const { plateY } = drawMagneticStirrer(g, { x: L.flask.x, y: benchY, w: o.stirrer ? STIRRER_PHOTO_W * sc : stirW, h: 36 * sc, theme: t, on: true, image: o.stirrer, plateTop: 0.17 });
  if (s.needsHeat && o.warm) solidPill(g, t, '60 °C', L.flask.x + stirW * 0.32, benchY - 14 * sc, rc.warn, Math.max(10, 11 * sc));
  const level = Math.min(1, (o.state.volume / 100) * 0.9 + 0.12);
  const liquid = solutionColor(t, o.color, o.flash, s.colors.titrant);
  drawErlenmeyer(g, { x: L.flask.x, y: plateY, h: L.flask.h, theme: t, level, liquid, lang: o.lang, volume: 250, marks: true });
  drawStirBar(g, { x: L.flask.x, y: plateY - 5 * sc, length: 30 * sc, angle: o.stir, theme: t });

  // Gasbläschen (O₂ bzw. CO₂), solange Tropfen reagieren
  if (s.gas && o.flash > 0.02) {
    g.save();
    g.strokeStyle = withAlpha(t.text, 0.5);
    g.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      const ph = (o.time * 0.7 + i * 0.37) % 1;
      const bx = L.flask.x + Math.sin(i * 2.1 + o.time) * 26 * sc;
      const by = plateY - 10 * sc - ph * L.flask.h * 0.45;
      g.globalAlpha = Math.min(1, o.flash * 2) * (1 - ph);
      g.beginPath();
      g.arc(bx, by, (1.5 + (i % 3)) * sc, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }

  // Elektroden und Spannungsmesser
  let meterBox: Box | null = null;
  if (s.pairs) {
    const ex = L.flask.x + 16 * sc;
    const top = plateY - L.flask.h * 1.15;
    const bottom = plateY - 14 * sc;
    // Platinelektrode (dünner Draht mit Blech) und Bezugselektrode (Glasrohr)
    g.save();
    g.strokeStyle = withAlpha(t.axis, 0.85);
    g.lineWidth = 2 * sc;
    g.beginPath();
    g.moveTo(ex, top);
    g.lineTo(ex, bottom - 10 * sc);
    g.stroke();
    g.fillStyle = SUBSTANCE_COLORS.platinum;
    g.strokeStyle = withAlpha(t.axis, 0.7);
    g.lineWidth = 1;
    g.fillRect(ex - 4 * sc, bottom - 12 * sc, 8 * sc, 12 * sc);
    g.strokeRect(ex - 4 * sc, bottom - 12 * sc, 8 * sc, 12 * sc);
    const rx = L.flask.x - 18 * sc;
    g.fillStyle = withAlpha(mixColor(t.bg, t.series[5]!, 0.25), 0.8);
    roundRect(g, rx - 5 * sc, top + 6 * sc, 10 * sc, bottom - top - 6 * sc, 4 * sc);
    g.fill();
    g.stroke();
    g.restore();
    const mw = 112 * sc;
    const mh = 78 * sc;
    const mx = lab.x + lab.w - mw / 2 - 12 * sc;
    const my = lab.y + lab.h * 0.5;
    meterBox = { x: mx - mw / 2, y: my - mh / 2, w: mw, h: mh };
    const value = o.state.E === null ? '—' : formatNumber(o.state.E * 1000, o.lang, { decimals: 0 });
    const sockets = drawMeter(g, { x: mx, y: my, w: mw, h: mh, value, unit: 'mV', theme: t, label: de ? 'Spannung' : 'Voltage' });
    drawCable(g, ex, top, sockets.plus.x, sockets.plus.y, t.series[1]!);
    drawCable(g, rx, top + 6 * sc, sockets.minus.x, sockets.minus.y, t.axis);
    // Beschriftung seitlich an den Elektroden, damit die Bürettenspitze frei bleibt
    if (!o.narrow || lab.w > 330) {
      const ly = top + 22 * sc;
      const fs = Math.max(9.5, 10.5 * sc);
      subText(g, 'Pt', ex + 6 * sc, ly, { size: fs, family: t.font, color: t.muted, align: 'left', halo: t.bg });
      subText(g, de ? 'Bezug' : 'ref.', rx - 8 * sc, ly, { size: fs, family: t.font, color: t.muted, align: 'right', halo: t.bg });
    }
  }

  // Bürette mit Tropfen
  const reading = Math.min(CAPACITY, o.state.v);
  const bw = Math.max(8, 11 * sc);
  const bur = { x: L.burette.x, top: L.burette.top, h: L.burette.h };
  const titrantLiquid = t.dark ? mixColor(SUBSTANCE_COLORS[s.colors.titrant], t.bg, 0.15) : SUBSTANCE_COLORS[s.colors.titrant];
  drawBurette(g, { ...bur, theme: t, lang: o.lang, reading, capacity: CAPACITY, liquid: titrantLiquid, open: o.drops.length > 0, width: bw });
  const tipY = bur.top + bur.h;
  const flaskTop = plateY - L.flask.h;
  for (const d of o.drops) {
    const y = tipY + 4 + d * Math.max(4, flaskTop + L.flask.h * 0.35 - tipY);
    g.save();
    g.fillStyle = titrantLiquid;
    g.strokeStyle = withAlpha(t.axis, 0.4);
    g.beginPath();
    g.ellipse(bur.x, y, 2.6 * sc + 1, 3.6 * sc + 1, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }
  // Ablesezoom
  const zr = Math.max(30, 44 * sc);
  const zx = Math.min(bur.x + zr + 34 * sc, (meterBox ? meterBox.x : lab.x + lab.w) - zr - 8);
  const by = buretteY({ top: bur.top, h: bur.h, capacity: CAPACITY }, reading);
  const zy = Math.max(lab.y + zr + 6, Math.min(by, lab.y + lab.h * 0.42));
  g.save();
  g.strokeStyle = withAlpha(t.muted, 0.7);
  g.setLineDash([3, 3]);
  g.beginPath();
  g.moveTo(bur.x + bw * 0.7, by);
  g.lineTo(zx - zr, zy);
  g.stroke();
  g.restore();
  drawBuretteZoom(g, { cx: zx, cy: zy, r: zr, reading, theme: t, lang: o.lang, capacity: CAPACITY, liquid: titrantLiquid });

  // Etiketten an Bürette und Kolben
  const fs = Math.max(10, Math.min(12.5, 12 * sc));
  solidPill(g, t, fmtFormula(s.titrant.formula), bur.x - bw - pillHalf(s.titrant.formula, fs) - 4, bur.top + bur.h * 0.3, analyteIsReductant(s) ? rc.ox : rc.red, fs);
  solidPill(g, t, fmtFormula(s.analyte.formula), L.flask.x - L.flask.h * 0.36, plateY - L.flask.h * 0.66, analyteIsReductant(s) ? rc.red : rc.ox, fs);

  drawSide(g, o, L.side);
  return L;
}

const pillHalf = (f: string, size: number) => (fmtFormula(f).length * size * 0.62 + 14) / 2;

/** Karten neben dem Versuch: Gleichung, Beobachtung, Messwerte. */
function drawSide(g: CanvasRenderingContext2D, o: LabSceneOptions, side: Box): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const s = o.system;
  const lang = o.lang;
  const fmt = (x: number, d: number) => formatNumber(x, lang, { decimals: d });
  const vEq = equivalenceVolume(s);
  const hasChart = !!s.pairs;
  const gap = 10;
  const narrowSide = o.narrow;
  // Höhen: Gleichung, Beobachtung, Diagramm/Bild
  let h1 = Math.min(o.narrow ? 96 : 128, side.h * 0.3);
  let h2 = Math.min(o.narrow ? 94 : 150, side.h * 0.34);
  // Reicht der Rest nicht für ein lesbares Diagramm (bzw. den Hinweis), bekommen die beiden Karten den Platz
  const rest = side.h - h1 - h2 - 2 * gap;
  if (rest < (hasChart ? 120 : 60)) {
    h1 += (rest + gap) / 2;
    h2 += (rest + gap) / 2;
  }
  const r1: Box = { x: side.x, y: side.y, w: side.w, h: h1 };
  const r2: Box = { x: side.x, y: r1.y + h1 + gap, w: side.w, h: h2 };
  const r3: Box = { x: side.x, y: r2.y + h2 + gap, w: side.w, h: side.y + side.h - (r2.y + h2 + gap) };

  // 1: Gleichung und Verhältnis
  const eqLines: CardLine[] = [
    { text: fmtEquation(s.equation), bold: true },
    {
      text: de
        ? `Verhältnis ${fmtFormula(s.analyte.formula)} : ${fmtFormula(s.titrant.formula)} = ${s.ratio[0]} : ${s.ratio[1]}`
        : `Ratio ${fmtFormula(s.analyte.formula)} : ${fmtFormula(s.titrant.formula)} = ${s.ratio[0]} : ${s.ratio[1]}`,
      color: rc.electron,
    },
    {
      text: de
        ? `Vorlage: ${fmt(s.sample.v, 0)} mL, c = ${fmt(s.sample.c, 3)} mol/L · Maßlösung: c = ${fmt(s.titrant.c, 4)} mol/L`
        : `Sample: ${fmt(s.sample.v, 0)} mL, c = ${fmt(s.sample.c, 3)} mol/L · Titrant: c = ${fmt(s.titrant.c, 4)} mol/L`,
      head: true,
    },
  ];
  linesCard(g, t, r1, s.name[lang], eqLines, rc.red, narrowSide ? 12 : 13);

  // 2: Beobachtung
  const st = o.state;
  const obs: CardLine[] = [
    { text: `${de ? 'Zugegeben' : 'Added'}: V = ${fmt(st.v, 2)} mL`, bold: true },
    { text: `${de ? 'Farbe' : 'Colour'}: ${o.color.text[lang]}`, color: o.color.endpoint ? rc.ok : undefined },
  ];
  if (st.E !== null) obs.push({ text: `E = ${fmt(st.E * 1000, 0)} mV`, color: rc.unknown });
  if (o.adv)
    obs.push({
      text: de
        ? `n(${fmtFormula(s.analyte.formula)}) übrig: ${fmt(st.analyteLeft, 3)} mmol · ${fmtFormula(s.titrant.formula)} im Überschuss: ${fmt(st.titrantExcess, 3)} mmol`
        : `n(${fmtFormula(s.analyte.formula)}) left: ${fmt(st.analyteLeft, 3)} mmol · ${fmtFormula(s.titrant.formula)} in excess: ${fmt(st.titrantExcess, 3)} mmol`,
      head: true,
    });
  if (!o.hide) obs.push({ text: de ? `Äquivalenzpunkt bei ${fmt(vEq, 2)} mL` : `Equivalence point at ${fmt(vEq, 2)} mL`, color: rc.ok });
  if (s.needsHeat && !o.warm) obs.push({ text: de ? 'Kalt: Die Tropfen entfärben sich sehr langsam.' : 'Cold: the drops lose their colour very slowly.', color: rc.warn });
  linesCard(g, t, r2, de ? 'Beobachtung' : 'Observation', obs, o.color.endpoint ? rc.ok : rc.unknown, narrowSide ? 12 : 13);

  // 3: Messpunkte als Kurve oder Bild/Hinweis
  // Unter 120 px wäre das Diagramm unlesbar (Achsenzahlen übereinander); E steht dann nur in der Beobachtung
  if (r3.h < (hasChart ? 120 : 60)) return;
  card(g, t, r3);
  if (hasChart) {
    subText(g, de ? 'Messpunkte E(V)' : 'Readings E(V)', r3.x + 14, r3.y + 20, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left' });
    const c = drawAxes(
      g,
      t,
      { x: r3.x + 6, y: r3.y + 26, w: r3.w - 14, h: r3.h - 32 },
      {
        x: [0, 40],
        y: [0.5, 1.6],
        xStep: 10,
        yStep: r3.h < 160 ? 0.5 : 0.25,
        xLabel: 'V in mL',
        yLabel: 'E in V',
        fmtX: (v) => fmt(v, 0),
        fmtY: (v) => fmt(v, 2),
      },
      10.5,
    );
    const pts = [...o.points].sort((a, b) => a.v - b.v);
    drawLine(
      g,
      c,
      pts.map((p) => ({ x: p.v, y: p.E })),
      withAlpha(rc.unknown, 0.5),
      1.5,
    );
    for (const p of pts) drawDot(g, t, c, p.v, p.E, rc.unknown, 3.5);
    if (!pts.length)
      subText(g, de ? 'Tropfen zugeben: Jeder Wert wird eingetragen.' : 'Add titrant: each value is recorded.', c.plot.x + c.plot.w / 2, c.plot.y + c.plot.h / 2, {
        size: 11.5,
        family: t.font,
        color: t.muted,
      });
  } else {
    const pad = 12;
    const inner: Box = { x: r3.x + pad, y: r3.y + pad, w: r3.w - 2 * pad, h: r3.h - 2 * pad };
    const note = o.hide ? (de ? 'Erklärung verdeckt – erst selbst überlegen.' : 'Explanation hidden – think it through yourself first.') : s.note[lang];
    if (o.sample) {
      const imgBox: Box = { x: inner.x, y: inner.y, w: inner.w * 0.42, h: inner.h };
      drawImageFit(g, o.sample, imgBox, 'contain');
      drawLines(g, t, { x: inner.x + inner.w * 0.46, y: inner.y, w: inner.w * 0.54, h: inner.h }, [{ text: note }], 12.5);
    } else drawLines(g, t, inner, [{ text: de ? 'So läuft es ab' : 'What happens', head: true }, { text: note }], 12.5);
  }
}
