/**
 * Ansicht „Rechnung“: Auswertung echter Anwendungen Schritt für Schritt –
 * Messwerte, Gleichung, Stoffmengen, Verdünnung, Ergebnis und Vergleich.
 */

import { drawImageFit, formatNumber, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawErlenmeyer, mixColor } from '../../../sim-core/chem';
import { CALC_STEP_TITLE, CALC_STEPS, evaluate, OXALIC_MASS, SUBSTANCE_COLORS, TITRATED_VOLUME, type Application } from './model';
import { card, drawLines, fmtEquation, fmtFormula, inBox, L, roleColors, type Box, type Localized, type CardLine, type Lang, type Theme } from './util';

type Img = (CanvasImageSource & { width: number; height: number }) | null;

export interface CalcSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  app: Application;
  step: number;
  hide: boolean;
  img: Img;
  time: number;
}

export interface CalcHits {
  steps: { step: number; box: Box }[];
}

/** Zeilen eines Rechenschritts (1 … 6). */
export function calcLines(a: Application, step: number, lang: Lang): CardLine[] {
  const de = lang === 'de';
  const f = (x: number, d: number) => formatNumber(x, lang, { decimals: d });
  const e = evaluate(a);
  const titrant = fmtFormula(a.titrant.formula);
  const target = fmtFormula(a.target.formula);
  const urtiter = a.result === 'titrant';
  switch (step) {
    case 1: {
      const lines: CardLine[] = [{ text: a.readings.map((v, i) => `V${'₁₂₃'[i]} = ${f(v, 2)} mL`).join('   ') }];
      if (e.outlier !== null)
        lines.push({
          text: de ? `${f(e.outlier, 2)} mL weicht um mehr als 0,2 mL ab (übertitriert): verwerfen.` : `${f(e.outlier, 2)} mL deviates by more than 0.2 mL (over-titrated): discard.`,
          color: 'warn',
        });
      lines.push({ text: `V̄ = (${e.used.map((v) => f(v, 2)).join(' + ')}) mL / ${e.used.length} = ${f(e.mean, 2)} mL`, bold: true });
      return lines;
    }
    case 2: {
      const lines: CardLine[] = a.equations.map((q) => ({ text: fmtEquation(q) }));
      lines.push({ text: `n(${target}) : n(${titrant}) = ${a.ratio[0]} : ${a.ratio[1]}`, bold: true });
      if (a.equations.length > 1)
        lines.push({
          text: de ? 'Das Verhältnis ergibt sich über alle Gleichungen (über das freigesetzte Iod).' : 'The ratio follows from all equations (via the iodine released).',
          head: true,
        });
      return lines;
    }
    case 3:
      if (urtiter)
        return [
          {
            text: `n(${target}) = m/M = ${f(OXALIC_MASS, 4)} g / ${f(a.target.M, 2)} g/mol = ${f(e.nTotal, 4)} mmol`,
            bold: true,
          },
          { text: de ? 'Die Urtitersubstanz ist genau abgewogen: Ihre Stoffmenge ist bekannt.' : 'The primary standard is weighed exactly: its amount is known.', head: true },
        ];
      return [
        { text: `n(${titrant}) = c · V̄ = ${f(a.titrant.c, 3)} mol/L · ${f(e.mean, 2)} mL = ${f(e.nTitrant, 4)} mmol`, bold: true },
        { text: de ? 'mol/L · mL = mmol' : 'mol/L · mL = mmol', head: true },
      ];
    case 4:
      if (urtiter) return [{ text: `n(${titrant}) = ${a.ratio[1]}/${a.ratio[0]} · ${f(e.nTotal, 4)} mmol = ${f(e.nTitrant, 4)} mmol`, bold: true }];
      return [{ text: `n(${target}) = ${ratioText(a)} · ${f(e.nTitrant, 4)} mmol = ${f(e.nTarget, 4)} mmol`, bold: true }];
    case 5:
      if (urtiter) return [{ text: `c(${titrant}) = n/V̄ = ${f(e.nTitrant, 4)} mmol / ${f(e.mean, 2)} mL = ${f(e.value, 5)} mol/L`, bold: true }];
      if (a.factor === 1) return [{ text: de ? 'Die ganze Probe wurde titriert: kein Faktor.' : 'The whole sample was titrated: no factor.' }];
      return [{ text: a.factorText![lang] }, { text: `n = ${f(a.factor, 0)} · ${f(e.nTarget, 4)} mmol = ${f(e.nTotal, 4)} mmol`, bold: true }];
    default:
      return resultLines(a, lang);
  }
}

/** Faktor aus dem Verhältnis als Text („5“, „5/2“, „1/2“). */
function ratioText(a: Application): string {
  const [p, q] = a.ratio;
  return q === 1 ? String(p) : `${p}/${q}`;
}

function resultLines(a: Application, lang: Lang): CardLine[] {
  const de = lang === 'de';
  const f = (x: number, d: number) => formatNumber(x, lang, { decimals: d });
  const e = evaluate(a);
  const target = fmtFormula(a.target.formula);
  const lines: CardLine[] = [];
  switch (a.result) {
    case 'mass':
      lines.push({ text: `m(${target}) = n · M = ${f(e.nTotal, 4)} mmol · ${f(a.target.M, 2)} g/mol = ${f(e.value, 1)} mg`, bold: true });
      break;
    case 'mass-per-volume': {
      const m = e.nTotal * a.target.M;
      const vTit = TITRATED_VOLUME[a.id];
      lines.push({ text: `m = ${f(e.nTotal, 4)} mmol · ${f(a.target.M, 2)} g/mol = ${f(m, 2)} mg ${de ? 'in' : 'in'} ${vTit} mL` });
      lines.push({ text: `→ ${f(e.value, 1)} ${a.expected.unit}`, bold: true });
      break;
    }
    case 'percent': {
      const c = (e.value * 10) / a.target.M;
      lines.push({ text: `c = ${f(e.nTarget, 4)} mmol / ${TITRATED_VOLUME[a.id]} mL · ${f(a.factor, 0)} = ${f(c, 3)} mol/L` });
      lines.push({ text: `β = c · M = ${f(c * a.target.M, 1)} g/L → w ≈ ${f(e.value, 2)} %`, bold: true });
      break;
    }
    case 'concentration':
      lines.push({ text: `c(${target}) = ${f(e.nTarget, 4)} mmol / ${TITRATED_VOLUME[a.id]} mL · ${f(a.factor, 0)} = ${f(e.value, 3)} mol/L`, bold: true });
      break;
    case 'titrant':
      lines.push({ text: `${de ? 'Faktor' : 'Factor'} f = ${f(e.value, 5)} / ${f(a.expected.value, 3)} = ${f(e.value / a.expected.value, 3)}`, bold: true });
      lines.push({ text: de ? 'Bei späteren Titrationen rechnet man mit c = f · 0,02 mol/L.' : 'Later titrations use c = f · 0.02 mol/L.', head: true });
      break;
  }
  lines.push({ text: a.expected.text[lang], head: true });
  lines.push({ text: de ? `Abweichung: ${f(e.deviation, 1)} %` : `Deviation: ${f(e.deviation, 1)} %`, color: Math.abs(e.deviation) < 2 ? 'ok' : 'warn' });
  return lines;
}

/** Kurztitel der Schritte für schmale Bildschirme. */
const STEP_SHORT: Localized[] = [L('Mittelwert', 'Mean'), L('Verhältnis', 'Ratio'), L('n(Maßlösung)', 'n(titrant)'), L('n(Probe)', 'n(sample)'), L('Verdünnung', 'Dilution'), L('Ergebnis', 'Result')];

export function drawCalcScene(g: CanvasRenderingContext2D, o: CalcSceneOptions): CalcHits {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const lang = o.lang;
  const a = o.app;
  const hits: CalcHits = { steps: [] };

  const left: Box = o.narrow ? { x: o.box.x, y: o.box.y, w: o.box.w, h: o.box.h * 0.42 } : { x: o.box.x, y: o.box.y, w: o.box.w * 0.36, h: o.box.h };
  const work: Box = o.narrow ? { x: o.box.x, y: left.y + left.h + 10, w: o.box.w, h: o.box.h - left.h - 10 } : { x: left.x + left.w + 12, y: o.box.y, w: o.box.w - left.w - 12, h: o.box.h };

  // Probe: Bild oder Zeichnung und Beschreibung
  const sampleH = o.narrow ? left.h : left.h * 0.56;
  const sampleBox: Box = o.narrow ? { x: left.x, y: left.y, w: left.w * 0.5 - 5, h: left.h } : { x: left.x, y: left.y, w: left.w, h: sampleH };
  card(g, t, sampleBox, rc.unknown);
  subText(g, a.name[lang], sampleBox.x + 18, sampleBox.y + 21, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  const picH = Math.max(50, sampleBox.h * (o.narrow ? 0.42 : 0.5));
  const pic: Box = { x: sampleBox.x + 14, y: sampleBox.y + 32, w: sampleBox.w - 28, h: picH - 8 };
  if (o.img) drawImageFit(g, o.img, pic, 'contain');
  else drawSampleFallback(g, t, a, pic);
  drawLines(g, t, { x: sampleBox.x + 18, y: pic.y + pic.h + 8, w: sampleBox.w - 32, h: sampleBox.y + sampleBox.h - (pic.y + pic.h + 14) }, [{ text: a.sample[lang] }], 12);

  // Schrittliste
  const listBox: Box = o.narrow
    ? { x: left.x + left.w * 0.5 + 5, y: left.y, w: left.w * 0.5 - 5, h: left.h }
    : { x: left.x, y: sampleBox.y + sampleBox.h + 10, w: left.w, h: left.h - sampleBox.h - 10 };
  card(g, t, listBox);
  subText(g, de ? 'Schritte (antippen)' : 'Steps (tap)', listBox.x + 14, listBox.y + 20, { size: 12.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  const rowH = Math.min(30, (listBox.h - 32) / CALC_STEPS);
  for (let i = 1; i <= CALC_STEPS; i++) {
    const r: Box = { x: listBox.x + 8, y: listBox.y + 28 + (i - 1) * rowH, w: listBox.w - 16, h: rowH - 2 };
    hits.steps.push({ step: i, box: r });
    const active = i === o.step;
    if (active) {
      g.save();
      g.fillStyle = withAlpha(rc.unknown, t.dark ? 0.3 : 0.14);
      roundRect(g, r.x, r.y, r.w, r.h, 6);
      g.fill();
      g.restore();
    }
    const done = i < o.step;
    g.save();
    g.fillStyle = done ? rc.ok : active ? rc.unknown : withAlpha(t.muted, 0.5);
    g.beginPath();
    g.arc(r.x + 10, r.y + r.h / 2, Math.min(8, r.h * 0.32), 0, Math.PI * 2);
    g.fill();
    g.restore();
    subText(g, done ? '✓' : String(i), r.x + 10, r.y + r.h / 2 + 4, { size: 10, family: t.font, weight: 700, color: t.bg });
    const size = o.narrow ? 11 : 12;
    // Langer Titel nur, wenn er in die Zeile passt, sonst der Kurztitel
    const longTitle = CALC_STEP_TITLE[i - 1]![lang];
    g.save();
    g.font = `700 ${size}px ${t.font}`;
    const label = !o.narrow && g.measureText(longTitle).width <= r.w - 30 ? longTitle : STEP_SHORT[i - 1]![lang];
    g.restore();
    subText(g, label, r.x + 24, r.y + r.h / 2 + size * 0.35, { size, family: t.font, weight: active ? 700 : 500, color: t.text, align: 'left' });
  }

  // Rechnung bis zum aktuellen Schritt
  card(g, t, work, rc.ok);
  subText(g, de ? 'Auswertung' : 'Evaluation', work.x + 18, work.y + 22, { size: 14, family: t.font, weight: 700, color: t.text, align: 'left' });
  const lines: CardLine[] = [];
  const last = o.hide ? Math.min(o.step, CALC_STEPS - 1) : o.step;
  for (let i = 1; i <= last; i++) {
    lines.push({ text: `${i}. ${CALC_STEP_TITLE[i - 1]![lang]}`, head: true });
    for (const l of calcLines(a, i, lang)) lines.push({ ...l, color: l.color === 'warn' ? rc.warn : l.color === 'ok' ? rc.ok : l.color });
  }
  if (o.hide && o.step >= CALC_STEPS) lines.push({ text: de ? 'Ergebnis verdeckt – erst selbst rechnen.' : 'Result hidden – work it out yourself first.', head: true });
  if (o.step < CALC_STEPS) lines.push({ text: de ? '„Nächster Schritt“ führt weiter.' : '“Next step” continues.', head: true });
  drawLines(g, t, { x: work.x + 18, y: work.y + 34, w: work.w - 32, h: work.h - 44 }, lines, o.narrow ? 12.5 : 14);
  return hits;
}

/** Ersatzzeichnung für die Probe: Kolben mit passender Farbe und kleines Symbol. */
function drawSampleFallback(g: CanvasRenderingContext2D, t: Theme, a: Application, pic: Box): void {
  const col: keyof typeof SUBSTANCE_COLORS = a.id === 'vitc' ? 'juice' : a.id === 'bleiche' ? 'water' : a.id === 'eisen' ? 'fe2' : 'water';
  const h = Math.min(pic.h, pic.w * 0.9);
  const liquid = t.dark ? mixColor(SUBSTANCE_COLORS[col], t.bg, 0.2) : SUBSTANCE_COLORS[col];
  drawErlenmeyer(g, { x: pic.x + pic.w * 0.35, y: pic.y + pic.h, h, theme: t, level: 0.6, liquid, marks: false });
  // Symbol rechts daneben
  const sx = pic.x + pic.w * 0.72;
  const sy = pic.y + pic.h * 0.62;
  const r = Math.min(pic.w * 0.12, pic.h * 0.22);
  g.save();
  g.strokeStyle = withAlpha(t.axis, 0.7);
  g.lineWidth = 1.5;
  if (a.id === 'eisen') {
    // Tablette
    g.fillStyle = t.dark ? mixColor(SUBSTANCE_COLORS.tablet, t.bg, 0.3) : SUBSTANCE_COLORS.tablet;
    g.beginPath();
    g.ellipse(sx, sy, r, r * 0.6, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(sx - r * 0.8, sy);
    g.lineTo(sx + r * 0.8, sy);
    g.stroke();
  } else if (a.id === 'oxal') {
    // Kristalle auf dem Wägeschälchen
    g.fillStyle = withAlpha(t.text, 0.08);
    roundRect(g, sx - r * 1.2, sy + r * 0.2, r * 2.4, r * 0.5, 3);
    g.fill();
    g.stroke();
    g.fillStyle = t.bg;
    for (let i = 0; i < 5; i++) {
      const x = sx - r * 0.8 + i * r * 0.4;
      g.beginPath();
      g.moveTo(x, sy + r * 0.2);
      g.lineTo(x + r * 0.18, sy - r * 0.25);
      g.lineTo(x + r * 0.36, sy + r * 0.2);
      g.closePath();
      g.fill();
      g.stroke();
    }
  } else {
    // Flasche
    g.fillStyle = withAlpha(t.text, 0.06);
    roundRect(g, sx - r * 0.7, sy - r * 1.1, r * 1.4, r * 2.1, 6);
    g.fill();
    g.stroke();
    g.fillRect(sx - r * 0.25, sy - r * 1.5, r * 0.5, r * 0.4);
    g.strokeRect(sx - r * 0.25, sy - r * 1.5, r * 0.5, r * 0.4);
  }
  g.restore();
}

export function calcStepAt(h: CalcHits, x: number, y: number): number | null {
  for (const s of h.steps) if (inBox(s.box, x, y)) return s.step;
  return null;
}
