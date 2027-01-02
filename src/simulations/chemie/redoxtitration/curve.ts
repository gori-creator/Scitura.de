/**
 * Ansicht „Kurve“: potentiometrische Titrationskurve E(V) der Eisen-Titrationen
 * mit Bereichen, Kennpunkten, Indikatorbändern, Vergleich und Ableitung.
 * Rechnung im Kern (`calc/redox-titration.ts`).
 */

import { drawImageFit, formatNumber, subText, withAlpha } from '../../../sim-core';
import { redoxTitrationCurve } from '../../../sim-core/chem';
import { drawAxes, drawBand, drawDot, drawGuides, drawLine, drawSpan, type Chart } from './chart';
import { CURVE_SYSTEMS, curveMarks, curveRegion, E_FE_PHOSPHORIC, flaskState, indicatorError, REDOX_INDICATORS, setupFor, SLOPE, slopeAt, SUBSTANCE_COLORS, type TitrationSystem } from './model';
import { card, drawLines, linesCard, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

type Img = (CanvasImageSource & { width: number; height: number }) | null;

export interface CurveSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  system: TitrationSystem;
  v: number;
  compare: boolean;
  deriv: boolean;
  pH: number;
  phosphoric: boolean;
  hide: boolean;
  adv: boolean;
  img: Img;
}

export interface CurveHits {
  chart: Chart;
}

/** Größter Wert der x-Achse (mL): doppeltes Äquivalenzvolumen. */
export const CURVE_MAX_V = 40;

/** Farbe einer Kurve im Vergleich (je System eine Reihe). */
function curveColor(t: Theme, id: string): string {
  const i = CURVE_SYSTEMS.findIndex((s) => s.id === id);
  return [t.series[0]!, t.series[3]!, t.series[2]!][Math.max(0, i)]!;
}

export function drawCurveScene(g: CanvasRenderingContext2D, o: CurveSceneOptions): CurveHits {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const lang = o.lang;
  const fmt = (x: number, d: number) => formatNumber(x, lang, { decimals: d });
  const s = o.system;
  const opts = { pH: o.pH, phosphoric: o.phosphoric };
  const setup = setupFor(s, opts)!;

  const chartBox: Box = o.narrow ? { x: o.box.x, y: o.box.y, w: o.box.w, h: o.box.h * 0.46 } : { x: o.box.x, y: o.box.y, w: o.box.w * 0.62, h: o.box.h };
  const side: Box = o.narrow
    ? { x: o.box.x, y: chartBox.y + chartBox.h + 10, w: o.box.w, h: o.box.h - chartBox.h - 10 }
    : { x: chartBox.x + chartBox.w + 12, y: o.box.y, w: o.box.w - chartBox.w - 12, h: o.box.h };

  card(g, t, chartBox);
  const long = de ? `Potentiometrische Titration: ${s.name.de}` : `Potentiometric titration: ${s.name.en}`;
  g.save();
  g.font = `700 14px ${t.font}`;
  const title = o.narrow || g.measureText(long).width > chartBox.w - 28 ? s.name[lang] : long;
  g.restore();
  subText(g, title, chartBox.x + 14, chartBox.y + 22, { size: o.narrow ? 12.5 : 14, family: t.font, weight: 700, color: t.text, align: 'left' });
  const c = drawAxes(
    g,
    t,
    { x: chartBox.x + 6, y: chartBox.y + 32, w: chartBox.w - 14, h: chartBox.h - 38 },
    { x: [0, CURVE_MAX_V], y: [0.4, 1.6], xStep: 5, yStep: 0.2, xLabel: 'V in mL', yLabel: 'E in V', fmtX: (v) => fmt(v, 0), fmtY: (v) => fmt(v, 1) },
    o.narrow ? 10.5 : 11.5,
  );
  const marks = curveMarks(s, opts);

  // Bereiche: Paar der Probe bestimmt E (links), Paar der Maßlösung (rechts)
  drawSpan(g, c, 0, marks.vEq, rc.red, 0.06);
  drawSpan(g, c, marks.vEq, CURVE_MAX_V, rc.ox, 0.06);
  const regionSize = o.narrow ? 10 : 11;
  // schmal: beide Hinweise unten, wo die Kurve nicht verläuft, und kurz
  const sets = o.narrow ? '' : de ? ' bestimmt E' : ' sets E';
  subText(g, `Fe³⁺/Fe²⁺${sets}`, c.X(marks.vEq / 2), o.narrow ? c.plot.y + c.plot.h - 10 : c.plot.y + 30, { size: regionSize, family: t.font, weight: 600, color: rc.red });
  subText(g, `${titrantCouple(s)}${sets}`, c.X((marks.vEq + CURVE_MAX_V) / 2), c.plot.y + c.plot.h - 10, {
    size: regionSize,
    family: t.font,
    weight: 600,
    color: rc.ox,
  });

  // Indikatorbänder (Umschlagbereich E° ± s/z)
  for (const ind of REDOX_INDICATORS) {
    const col = SUBSTANCE_COLORS[ind.ox];
    drawBand(g, c, ind.E0 - SLOPE / ind.z, ind.E0 + SLOPE / ind.z, col, t.dark ? 0.22 : 0.16);
    subText(g, ind.name[lang], c.plot.x + c.plot.w - 6, c.Y(ind.E0) + 4, {
      size: 10,
      family: t.font,
      weight: 600,
      color: t.dark ? withAlpha(t.text, 0.75) : col,
      align: 'right',
      halo: t.bg,
      haloWidth: 3,
    });
  }

  // Vergleich: alle drei Kurven
  if (o.compare)
    for (const other of CURVE_SYSTEMS) {
      if (other.id === s.id) continue;
      const st = setupFor(other, { pH: o.pH })!;
      drawLine(
        g,
        c,
        redoxTitrationCurve(st, CURVE_MAX_V, 240).map((p) => ({ x: p.v, y: p.E })),
        withAlpha(curveColor(t, other.id), 0.65),
        2,
        [6, 4],
      );
    }

  // Hauptkurve (verdeckt bis zum gewählten Volumen, wenn Lösungen verborgen)
  const curve = redoxTitrationCurve(setup, CURVE_MAX_V, 320).map((p) => ({ x: p.v, y: p.E }));
  const shown = o.hide ? curve.filter((p) => p.x <= o.v + 1e-9) : curve;
  drawLine(g, c, shown, curveColor(t, s.id), 3);

  // Ableitung dE/dV (vertieft), auf die rechte Hälfte skaliert
  if (o.deriv && !o.hide) {
    const pts: { x: number; y: number }[] = [];
    let max = 0;
    for (let i = 1; i < 200; i++) {
      const v = (CURVE_MAX_V * i) / 200;
      const d = slopeAt(s, v, opts);
      max = Math.max(max, d);
      pts.push({ x: v, y: d });
    }
    const scaled = pts.map((p) => ({ x: p.x, y: 0.42 + (p.y / Math.max(1e-9, max)) * 1.1 }));
    drawLine(g, c, scaled, withAlpha(rc.electron, 0.85), 1.6);
    subText(g, 'dE/dV', c.X(marks.vEq) + 8, c.Y(1.5), { size: 11, family: t.font, weight: 700, color: rc.electron, align: 'left', halo: t.bg, haloWidth: 3 });
  }

  // Kennpunkte
  if (!o.hide) {
    drawGuides(g, c, marks.half.v, marks.half.E, rc.red);
    drawDot(g, t, c, marks.half.v, marks.half.E, rc.red, 5);
    drawGuides(g, c, marks.eq.v, marks.eq.E, rc.ok);
    drawDot(g, t, c, marks.eq.v, marks.eq.E, rc.ok, 5.5);
    if (s.pairs!.titrant.r === 1) drawDot(g, t, c, marks.double.v, marks.double.E, rc.ox, 5);
    const lab = o.narrow ? 10 : 11;
    subText(g, de ? '½ ÄP' : '½ EP', c.X(marks.half.v), c.Y(marks.half.E) - 10, { size: lab, family: t.font, weight: 700, color: rc.red, halo: t.bg, haloWidth: 3 });
    subText(g, de ? 'ÄP' : 'EP', c.X(marks.eq.v) - 12, c.Y(marks.eq.E) + 4, { size: lab, family: t.font, weight: 700, color: rc.ok, align: 'right', halo: t.bg, haloWidth: 3 });
  }

  // aktueller Punkt
  const st = flaskState(s, o.v, opts);
  if (st.E !== null) {
    g.save();
    g.strokeStyle = withAlpha(t.text, 0.5);
    g.setLineDash([2, 3]);
    g.beginPath();
    g.moveTo(c.X(o.v), c.plot.y);
    g.lineTo(c.X(o.v), c.plot.y + c.plot.h);
    g.stroke();
    g.restore();
    drawDot(g, t, c, o.v, st.E, t.text, 6);
  }

  drawCurveSide(g, o, side, st.E ?? 0, marks);
  return { chart: c };
}

/** Kurzname des Paars der Maßlösung. */
export function titrantCouple(s: TitrationSystem): string {
  switch (s.id) {
    case 'fe-mno4':
      return 'MnO₄⁻/Mn²⁺';
    case 'fe-ce':
      return 'Ce⁴⁺/Ce³⁺';
    default:
      return 'Cr₂O₇²⁻/Cr³⁺';
  }
}

/**
 * Nernst-Gleichung des bestimmenden Paars mit eingesetzten Werten.
 * Gibt Zeilen für die Karte zurück.
 */
export function nernstLines(s: TitrationSystem, v: number, opts: { pH: number; phosphoric: boolean }, lang: Lang): CardLine[] {
  const de = lang === 'de';
  const fmt = (x: number, d: number) => formatNumber(x, lang, { decimals: d });
  const st = flaskState(s, v, opts);
  const core = st.core!;
  const region = curveRegion(s, v);
  const p = s.pairs!;
  const eFe = opts.phosphoric ? E_FE_PHOSPHORIC : p.analyte.E0;
  const s59 = fmt(SLOPE, 3);
  const lines: CardLine[] = [];
  if (region === 'start') {
    lines.push({ text: de ? 'Noch keine Maßlösung: nur Spuren Fe³⁺ aus der Luft.' : 'No titrant yet: only traces of Fe³⁺ from the air.' });
    lines.push({ text: de ? 'Modellannahme: 0,1 % Fe³⁺, daher E ≈ 0,59 V.' : 'Model assumption: 0.1 % Fe³⁺, so E ≈ 0.59 V.', head: true });
  } else if (region === 'buffer') {
    const ratio = core.analyteOx / Math.max(1e-30, core.analyteRed);
    lines.push({ text: `E = ${fmt(eFe, 2)} V + ${s59} V · lg(c(Fe³⁺)/c(Fe²⁺))`, bold: true });
    lines.push({ text: `= ${fmt(eFe, 2)} V + ${s59} V · lg ${fmt(ratio, ratio < 10 ? 3 : 1)} = ${fmt(core.E, 3)} V` });
    lines.push({
      text: de
        ? 'Fe²⁺ und Fe³⁺ liegen nebeneinander vor: Das Potenzial ändert sich nur langsam (Pufferbereich).'
        : 'Fe²⁺ and Fe³⁺ are both present: the potential changes only slowly (buffer region).',
      head: true,
    });
  } else if (region === 'equivalence') {
    const zT = p.titrant.z;
    const hT = p.titrant.h;
    const ph = hT ? ` − ${hT} · ${s59} V/${1 + zT} · pH` : '';
    lines.push({ text: `E = (1 · ${fmt(eFe, 2)} V + ${zT} · ${fmt(p.titrant.E0, 2)} V)/${1 + zT}${ph}`, bold: true });
    lines.push({ text: `≈ ${fmt(core.E, 3)} V` });
    lines.push({
      text: de ? 'Fe²⁺ ist fast aufgebraucht, Maßlösung noch nicht im Überschuss: das Potenzial springt.' : 'Fe²⁺ is almost used up, titrant not yet in excess: the potential jumps.',
      head: true,
    });
  } else {
    const z = p.titrant.z;
    const factor = z === 1 ? `${s59} V` : `(${s59} V/${z})`;
    let q: string;
    let val: number;
    if (s.id === 'fe-ce') {
      q = 'c(Ce⁴⁺)/c(Ce³⁺)';
      val = core.titrantOx / core.titrantRed;
    } else if (s.id === 'fe-mno4') {
      q = 'c(MnO₄⁻) · c⁸(H⁺)/c(Mn²⁺)';
      val = (core.titrantOx * 10 ** (-8 * opts.pH)) / core.titrantRed;
    } else {
      q = 'c(Cr₂O₇²⁻) · c¹⁴(H⁺)/c²(Cr³⁺)';
      val = (core.titrantOx * 10 ** (-14 * opts.pH)) / core.titrantRed ** 2;
    }
    lines.push({ text: `E = ${fmt(p.titrant.E0, 2)} V + ${factor} · lg(${q})`, bold: true });
    lines.push({ text: `= ${fmt(p.titrant.E0, 2)} V + ${factor} · lg ${fmt(val, val < 10 ? 3 : 1)} = ${fmt(core.E, 3)} V` });
    lines.push({ text: de ? 'Fe²⁺ ist verbraucht; jetzt bestimmt das Paar der Maßlösung das Potenzial.' : 'Fe²⁺ is used up; now the couple of the titrant sets the potential.', head: true });
  }
  return lines;
}

function drawCurveSide(g: CanvasRenderingContext2D, o: CurveSceneOptions, side: Box, E: number, marks: ReturnType<typeof curveMarks>): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const lang = o.lang;
  const fmt = (x: number, d: number) => formatNumber(x, lang, { decimals: d });
  const s = o.system;
  const gap = 10;
  const h1 = Math.min(o.narrow ? 118 : 150, side.h * 0.36);
  const h2 = Math.min(o.narrow ? 100 : 122, side.h * 0.3);
  const r1: Box = { x: side.x, y: side.y, w: side.w, h: h1 };
  const r2: Box = { x: side.x, y: r1.y + h1 + gap, w: side.w, h: h2 };
  const r3: Box = { x: side.x, y: r2.y + h2 + gap, w: side.w, h: side.y + side.h - (r2.y + h2 + gap) };

  const head = `V = ${fmt(o.v, 2)} mL · E = ${fmt(E, 3)} V`;
  const nernst: CardLine[] = o.hide
    ? [{ text: de ? 'Rechenweg verdeckt – erst selbst überlegen.' : 'Working hidden – think it through yourself first.', head: true }]
    : nernstLines(s, o.v, { pH: o.pH, phosphoric: o.phosphoric }, lang);
  linesCard(g, t, r1, head, nernst, rc.unknown, o.narrow ? 11.5 : 12.5);

  const key: CardLine[] = o.hide
    ? [{ text: de ? 'Kennpunkte verdeckt – erst die Kurve vorhersagen.' : 'Key points hidden – predict the curve first.', head: true }]
    : [
        {
          text: de ? `½ ÄP (${fmt(marks.half.v, 1)} mL): E = ${fmt(marks.half.E, 3)} V = E°(Fe³⁺/Fe²⁺)` : `½ EP (${fmt(marks.half.v, 1)} mL): E = ${fmt(marks.half.E, 3)} V = E°(Fe³⁺/Fe²⁺)`,
          color: rc.red,
        },
        {
          text: de
            ? `ÄP (${fmt(marks.eq.v, 1)} mL): E = ${fmt(marks.eq.E, 3)} V (Formel: ${fmt(marks.eq.school, 3)} V)`
            : `EP (${fmt(marks.eq.v, 1)} mL): E = ${fmt(marks.eq.E, 3)} V (formula: ${fmt(marks.eq.school, 3)} V)`,
          color: rc.ok,
        },
        { text: de ? `2 · ÄP (${fmt(marks.double.v, 1)} mL): E = ${fmt(marks.double.E, 3)} V` : `2 · EP (${fmt(marks.double.v, 1)} mL): E = ${fmt(marks.double.E, 3)} V`, color: rc.ox },
      ];
  if (!o.hide && o.adv && s.id === 'fe-mno4')
    key.push({ text: de ? `pH = ${fmt(o.pH, 1)}: je pH-Stufe sinkt E(ÄP) um 8 · 0,059/6 V ≈ 0,079 V` : `pH = ${fmt(o.pH, 1)}: E(EP) falls by 8 · 0.059/6 V ≈ 0.079 V per pH unit`, head: true });
  linesCard(g, t, r2, de ? 'Kennpunkte' : 'Key points', key, rc.ok, o.narrow ? 11.5 : 12.5);

  if (r3.h < 56) return;
  const ind: CardLine[] = [];
  for (const i of REDOX_INDICATORS) {
    const err = indicatorError(s, i, { pH: o.pH, phosphoric: o.phosphoric });
    const range = `${fmt(i.E0 - SLOPE / i.z, 2)} … ${fmt(i.E0 + SLOPE / i.z, 2)} V`;
    if (!err) ind.push({ text: `${i.name[lang]} (${range}): ${de ? 'schlägt nicht um' : 'does not change'}` });
    else {
      const good = Math.abs(err.error) < 0.1;
      const text = o.hide
        ? `${i.name[lang]} (${range})`
        : de
          ? `${i.name.de} (${range}): Umschlag bei ${fmt(err.v, 2)} mL, Fehler ${fmt(err.error, 2)} %`
          : `${i.name.en} (${range}): change at ${fmt(err.v, 2)} mL, error ${fmt(err.error, 2)} %`;
      ind.push({ text, color: o.hide ? undefined : good ? rc.ok : rc.warn });
    }
  }
  if (!o.hide && s.id === 'fe-cr')
    ind.push({
      text: o.phosphoric
        ? de
          ? 'Phosphorsäure bindet Fe³⁺: Formalpotenzial 0,44 V, der Umschlag rückt an den Äquivalenzpunkt.'
          : 'Phosphoric acid binds Fe³⁺: formal potential 0.44 V, the change moves to the equivalence point.'
        : de
          ? 'Ohne Phosphorsäure liegt der Umschlag noch im Pufferbereich: zu früh.'
          : 'Without phosphoric acid the change lies still in the buffer region: too early.',
      head: true,
    });
  if (s.id === 'fe-mno4') ind.push({ text: de ? 'Permanganat braucht keinen Indikator: Es färbt sich selbst.' : 'Permanganate needs no indicator: it colours itself.', head: true });
  card(g, t, r3);
  const pad = 14;
  const inner: Box = { x: r3.x + pad, y: r3.y + 28, w: r3.w - 2 * pad, h: r3.h - 36 };
  subText(g, de ? 'Redoxindikatoren' : 'Redox indicators', r3.x + pad, r3.y + 20, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left' });
  // Foto passend zur Titration (Ferroin bei Cer, Permanganat-Endpunkt bei Permanganat)
  if (o.img && inner.w > 260) {
    const iw = Math.min(inner.w * 0.34, inner.h * 1.3);
    drawImageFit(g, o.img, { x: inner.x + inner.w - iw, y: inner.y, w: iw, h: inner.h }, 'contain');
    drawLines(g, t, { x: inner.x, y: inner.y, w: inner.w - iw - 10, h: inner.h }, ind, 12);
  } else drawLines(g, t, inner, ind, 12);
}
