/**
 * Texte der Seitenfelder: Nernst-Gleichung mit eingesetzten Werten und
 * Rechenweg je Ansicht, dazu die kleine Potenzialleiter der Ansicht „Zelle“.
 * Verborgene Werte (Aufgabenmodus, Vorhersage offen) erscheinen als „?“.
 */
import { drawCard, formatNumber, subText, withAlpha } from '../../../sim-core';
import {
  drawLabelPill,
  formatSci,
  galvanicReaction,
  redoxRoleColors,
  superscriptInt,
  withHalfCellStates,
  type ChemTheme,
} from '../../../sim-core/chem';
import {
  concCellAnode,
  crossingPh,
  kspFromVoltage,
  logRatio,
  phCellVoltage,
  phPair,
  phPotential,
  protonsPerElectron,
  silverOverPrecipitate,
  slope,
  zFromSlope,
  type CellAnalysis,
  type HalfState,
  type LineFit,
  type PairConc,
  type PairOption,
  type PhPair,
  type SaltOption,
  type Side,
} from './model';
import { concText, eqText, plainVolt, signedVolt, type Box, type Lang, type PanelLine } from './util';

export interface PanelContext {
  theme: ChemTheme;
  lang: Lang;
  states: boolean;
  advanced: boolean;
  /** Temperatur in K. */
  T: number;
}

const num = (v: number, lang: Lang, d: number) => formatNumber(v, lang, { decimals: d, fixed: true });

/** Konzentrationswert für den Rechenweg: „0,01“, „10⁻⁵“ oder „3,2 · 10⁻⁵“. */
export function concValue(c: number, lang: Lang): string {
  const e = Math.log10(c);
  const n = Math.round(e);
  if (Math.abs(e - n) < 1e-9) {
    if (n >= -3) return formatNumber(c, lang, { decimals: Math.max(0, -n) });
    return `10${superscriptInt(n)}`;
  }
  return formatSci(c, lang, 2);
}

/** Nernst-Faktor als Text, z. B. „0,059 V“ (bei 25 °C) oder „0,0661 V“. */
export function slopeText(T: number, lang: Lang): string {
  return Math.abs(T - 298.15) < 0.01 ? `${num(0.059, lang, 3)} V` : `${num(slope(T), lang, 4)} V`;
}

/** Konzentrationsterm der Nernst-Gleichung als Text: „lg c(Cu²⁺)“ oder „lg (c(Fe³⁺)/c(Fe²⁺))“. */
export function lgTerm(opt: PairOption): string {
  return opt.red.aqueous ? `lg (c(${opt.ox.text})/c(${opt.red.text}))` : `lg c(${opt.ox.text})`;
}

/** Nernst-Gleichung des Paars in Schulform. */
export function nernstFormula(opt: PairOption, T: number, lang: Lang): string {
  const z = opt.cell.z;
  const k = slopeText(T, lang);
  return `E = E° + (${k}/${z}) · ${lgTerm(opt)}`;
}

/* ------------------------------------------------------------------ */
/* Halbzelle                                                           */
/* ------------------------------------------------------------------ */

export function halfCellLines(pc: PanelContext, opt: PairOption, c: PairConc, E: number, hide: boolean, fit: LineFit | null, hideFit: boolean): PanelLine[] {
  const { lang } = pc;
  const de = lang === 'de';
  const z = opt.cell.z;
  const lr = logRatio(opt, c);
  const k = slope(pc.T) / z;
  const lines: PanelLine[] = [];
  lines.push({ label: de ? 'Halbgleichung' : 'Half-equation', text: `${opt.ox.text} + ${z === 1 ? '' : `${z} `}e⁻ ⇌ ${opt.red.text}` });
  lines.push({ label: de ? 'Nernst-Gleichung' : 'Nernst equation', text: nernstFormula(opt, pc.T, lang) });
  const concPart = opt.red.aqueous ? `lg (${concValue(c.ox, lang)}/${concValue(c.red ?? 1, lang)})` : `lg ${concValue(c.ox, lang)}`;
  lines.push({
    label: de ? 'Eingesetzt' : 'Substituted',
    text: `E = ${signedVolt(opt.cell.E0, lang)} + ${num(k, lang, 4)} V · ${concPart}`,
  });
  lines.push({ text: `E = ${signedVolt(opt.cell.E0, lang)} + ${num(k, lang, 4)} V · (${formatNumber(lr, lang, { decimals: 2, fixed: true })}) = ${signedVolt(E, lang, 3)}`, bold: true, hidden: hide });
  lines.push({
    label: de ? 'Regel' : 'Rule',
    text: de
      ? `Zehnmal ${opt.red.aqueous ? 'kleineres Verhältnis' : 'verdünnter'}: E sinkt um ${slopeText(pc.T, lang)}/${z} = ${num(k, lang, 3)} V.`
      : `Ten times ${opt.red.aqueous ? 'smaller ratio' : 'more dilute'}: E falls by ${slopeText(pc.T, lang)}/${z} = ${num(k, lang, 3)} V.`,
  });
  if (fit && fit.n >= 2) {
    const zz = zFromSlope(fit.slope, pc.T);
    lines.push({
      label: de ? `Messreihe (${fit.n} Punkte)` : `Data (${fit.n} points)`,
      text: de
        ? `Steigung ${num(fit.slope, lang, 4)} V je Zehnerpotenz → z = ${zz}`
        : `Slope ${num(fit.slope, lang, 4)} V per power of ten → z = ${zz}`,
      hidden: hideFit,
    });
  }
  return lines;
}

/* ------------------------------------------------------------------ */
/* Konzentrationszelle                                                 */
/* ------------------------------------------------------------------ */

export interface ConcPanelState {
  cLeft: number;
  cRight: number;
  U: number;
  running: boolean;
  /** Zeit in s, Ladung in C. */
  t: number;
  Q: number;
  done: boolean;
  R: number;
}

export function concCellLines(pc: PanelContext, opt: PairOption, s: ConcPanelState, hide: boolean, hidePoles: boolean, fmtTime: (s: number) => string): PanelLine[] {
  const { lang } = pc;
  const de = lang === 'de';
  const z = opt.cell.z;
  const anode = concCellAnode(s.cLeft, s.cRight);
  const lines: PanelLine[] = [];
  lines.push({ label: de ? 'Spannung der Konzentrationszelle' : 'Voltage of the concentration cell', text: `U = (${slopeText(pc.T, lang)}/${z}) · lg (c${de ? '(konz.)' : '(conc.)'}/c${de ? '(verd.)' : '(dil.)'})` });
  const hi = Math.max(s.cLeft, s.cRight);
  const lo = Math.min(s.cLeft, s.cRight);
  lines.push({ text: `U = ${num(slope(pc.T) / z, lang, 4)} V · lg (${formatSci(hi, lang, 2)}/${formatSci(lo, lang, 2)}) = ${plainVolt(s.U, lang, 3)}`, bold: true, hidden: hide });
  if (!anode) {
    lines.push({ text: de ? 'Gleiche Konzentrationen: keine Spannung.' : 'Equal concentrations: no voltage.' });
  } else {
    const dilute = anode === 'left' ? (de ? 'links' : 'left') : de ? 'rechts' : 'right';
    lines.push({
      label: de ? 'Pole' : 'Poles',
      text: de
        ? `Minuspol ist die verdünnte Seite (${dilute}): Dort gehen ${opt.red.text}-Atome als ${opt.ox.text} in Lösung.`
        : `The dilute side (${dilute}) is the negative pole: ${opt.red.text} atoms go into solution as ${opt.ox.text} there.`,
      hidden: hidePoles,
    });
    lines.push({
      text: de ? `In der konzentrierten Lösung scheidet sich ${opt.red.text} ab.` : `${opt.red.text} is deposited from the concentrated solution.`,
      hidden: hidePoles,
    });
  }
  if (s.running || s.t > 0) {
    lines.push({
      label: de ? `Betrieb mit R = ${s.R} Ω` : `Operation with R = ${s.R} Ω`,
      text: de
        ? `nach ${fmtTime(s.t)}: links ${concText(s.cLeft, lang)}, rechts ${concText(s.cRight, lang)}`
        : `after ${fmtTime(s.t)}: left ${concText(s.cLeft, lang)}, right ${concText(s.cRight, lang)}`,
    });
    lines.push({ text: de ? `geflossene Ladung ${formatNumber(s.Q, lang, { decimals: 0 })} C` : `charge passed ${formatNumber(s.Q, lang, { decimals: 0 })} C` });
    if (s.done) lines.push({ text: de ? 'Konzentrationen gleich: U = 0, kein Strom mehr.' : 'Concentrations equal: U = 0, no more current.', bold: true });
  }
  return lines;
}

/* ------------------------------------------------------------------ */
/* Zelle aus zwei verschiedenen Halbzellen                             */
/* ------------------------------------------------------------------ */

/** Gesamtgleichung in tatsächlicher Richtung (nach den Elektrodenpotenzialen). */
export function actualReaction(a: CellAnalysis, left: HalfState, right: HalfState): ReturnType<typeof galvanicReaction> | null {
  if (!a.cathode || left.opt.key === right.opt.key) return null;
  const cat = a.cathode === 'right' ? right : left;
  const an = a.cathode === 'right' ? left : right;
  return galvanicReaction(cat.opt.cell, an.opt.cell);
}

export function cellLines(pc: PanelContext, left: HalfState, right: HalfState, a: CellAnalysis, hide: boolean, hidePoles: boolean, progress: number | null): PanelLine[] {
  const { lang } = pc;
  const de = lang === 'de';
  const lines: PanelLine[] = [];
  const side = (s: Side) => (s === 'left' ? (de ? 'links' : 'left') : de ? 'rechts' : 'right');
  lines.push({
    label: de ? 'Elektrodenpotenziale (Nernst), links und rechts' : 'Electrode potentials (Nernst), left and right',
    text: `E(${left.opt.ox.text}/${left.opt.red.text}) = ${signedVolt(a.eLeft, lang, 3)} · E(${right.opt.ox.text}/${right.opt.red.text}) = ${signedVolt(a.eRight, lang, 3)}`,
    hidden: hide,
  });
  lines.push({ label: de ? 'Zellspannung' : 'Cell voltage', text: `ΔE = E(${de ? 'Kathode' : 'cathode'}) − E(${de ? 'Anode' : 'anode'}) = ${plainVolt(Math.abs(a.signed), lang, 3)}`, bold: true, hidden: hide });
  if (a.cathode) {
    lines.push({
      text: de ? `Pluspol (Kathode): ${side(a.cathode)}, Minuspol (Anode): ${side(a.cathode === 'left' ? 'right' : 'left')}` : `Positive pole (cathode): ${side(a.cathode)}, negative pole (anode): ${side(a.cathode === 'left' ? 'right' : 'left')}`,
      hidden: hidePoles,
    });
    const reac = actualReaction(a, left, right);
    if (reac) lines.push({ label: de ? 'Freiwillige Reaktion' : 'Spontaneous reaction', text: eqText(pc.states ? withHalfCellStates(reac.overall) : reac.overall, pc.states), hidden: hidePoles });
    if (a.reversed) {
      lines.push({
        text: de ? 'Umpolung: Die Reaktion läuft entgegen der Standardrichtung, weil die Konzentrationen weit vom Standard entfernt sind.' : 'Reversal: the reaction runs against the standard direction because the concentrations are far from standard.',
        color: pc.theme.series[3],
        bold: true,
        hidden: hidePoles,
      });
    }
  } else {
    lines.push({ text: de ? 'ΔE = 0: Die Zelle ist im Gleichgewicht.' : 'ΔE = 0: the cell is at equilibrium.', bold: true });
  }
  if (pc.advanced) {
    const st = a.standard;
    const k = slopeText(pc.T, lang);
    lines.push({
      label: de ? 'Nernst für die ganze Zelle (Standardrichtung)' : 'Nernst for the whole cell (standard direction)',
      text: `ΔE = ΔE° − (${k}/${st.z}) · lg Q = ${plainVolt(st.dE0, lang)} − ${num(slope(pc.T) / st.z, lang, 4)} V · ${formatNumber(st.lgQ, lang, { decimals: 2, fixed: true })}`,
    });
    lines.push({ text: `ΔE = ${signedVolt(st.dE, lang, 3)}, lg K = ${formatNumber(st.lgK, lang, { decimals: 1, fixed: true })}`, hidden: hide });
    if (a.cathode) lines.push({ text: `ΔᵣG = −z · F · ΔE = ${formatNumber(a.dG, lang, { decimals: 1, fixed: true })} kJ/mol (z = ${st.z})`, hidden: hide });
    if (progress !== null && progress > 0) {
      lines.push({
        label: de ? 'Betrieb' : 'Operation',
        text: progress >= 1 ? (de ? 'Gleichgewicht: Q = K, ΔE = 0. Die Stoffe sind nicht verbraucht.' : 'Equilibrium: Q = K, ΔE = 0. The substances are not used up.') : de ? 'Die Reaktion läuft: Q wächst, ΔE sinkt.' : 'The reaction proceeds: Q grows, ΔE falls.',
        bold: progress >= 1,
      });
    }
  }
  return lines;
}

/** Kleine senkrechte Potenzialachse: E° (grau) und E (farbig) beider Halbzellen, ΔE als Pfeil. */
export function drawPotentialScale(
  g: CanvasRenderingContext2D,
  r: Box,
  o: { theme: ChemTheme; lang: Lang; left: HalfState; right: HalfState; analysis: CellAnalysis; hide: boolean; hidePoles: boolean },
): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = redoxRoleColors(t);
  const a = o.analysis;
  drawCard(g, r, t);
  subText(g, de ? 'Potenziale' : 'Potentials', r.x + 14, r.y + 18, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  const vals = [a.eLeft, a.eRight, o.left.opt.cell.E0, o.right.opt.cell.E0];
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  const span = Math.max(0.3, hi - lo);
  lo -= span * 0.18;
  hi += span * 0.18;
  const top = r.y + 44;
  const bottom = r.y + r.h - 18;
  const axisX = r.x + r.w * 0.5;
  const Y = (v: number) => bottom - ((v - lo) / (hi - lo)) * (bottom - top);
  g.save();
  g.strokeStyle = t.axis;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(axisX, bottom);
  g.lineTo(axisX, top - 6);
  g.stroke();
  g.restore();
  subText(g, 'E in V', axisX + 6, top - 12, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'left', baseline: 'middle' });
  // Standardwerte grau, aktuelle farbig; links die linke Halbzelle, rechts die rechte
  const entries: { side: Side; h: HalfState; E: number }[] = [
    { side: 'left', h: o.left, E: a.eLeft },
    { side: 'right', h: o.right, E: a.eRight },
  ];
  for (const e of entries) {
    const dir = e.side === 'left' ? -1 : 1;
    const x0 = axisX + dir * 8;
    const x1 = axisX + dir * Math.min(r.w * 0.36, 130);
    const y0 = Y(e.h.opt.cell.E0);
    g.save();
    g.strokeStyle = withAlpha(t.muted, 0.8);
    g.setLineDash([4, 3]);
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y0);
    g.stroke();
    g.restore();
    subText(g, `E° ${formatNumber(e.h.opt.cell.E0, o.lang, { decimals: 2, fixed: true, signed: true })}`, x1, y0 - 8, { size: 10.5, family: t.font, weight: 600, color: t.muted, align: e.side === 'left' ? 'left' : 'right', baseline: 'middle' });
    if (!o.hide) {
      const y1 = Y(e.E);
      const isCat = a.cathode === e.side;
      const col = a.cathode ? (isCat ? rc.red : rc.ox) : t.text;
      g.save();
      g.strokeStyle = col;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x0, y1);
      g.lineTo(x1, y1);
      g.stroke();
      g.restore();
      subText(g, `${e.h.opt.ox.text}/${e.h.opt.red.text}`, x1, y1 + 10, { size: 11, family: t.font, weight: 700, color: col, align: e.side === 'left' ? 'left' : 'right', baseline: 'middle', halo: t.bg, haloWidth: 3 });
      if (!o.hidePoles && a.cathode) drawLabelPill(g, t, isCat ? '+' : '−', x1 + dir * 14, y1, col, 11);
    }
  }
  if (!o.hide && a.cathode) {
    const y1 = Y(Math.max(a.eLeft, a.eRight));
    const y2 = Y(Math.min(a.eLeft, a.eRight));
    g.save();
    g.strokeStyle = rc.electron;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(axisX, y1);
    g.lineTo(axisX, y2);
    g.stroke();
    g.restore();
    subText(g, `ΔE = ${plainVolt(Math.abs(a.signed), o.lang, 3)}`, axisX + 6, (y1 + y2) / 2, { size: 11.5, family: t.font, weight: 700, color: rc.electron, align: 'left', baseline: 'middle', halo: t.bg, haloWidth: 3 });
  }
}

/* ------------------------------------------------------------------ */
/* pH                                                                  */
/* ------------------------------------------------------------------ */

export function phLines(pc: PanelContext, pH: number, pairs: readonly PhPair[], hide: boolean): PanelLine[] {
  const { lang } = pc;
  const de = lang === 'de';
  const k = slopeText(pc.T, lang);
  const lines: PanelLine[] = [];
  lines.push({ label: de ? 'Wasserstoff-Halbzelle' : 'Hydrogen half-cell', text: `E = −${k} · pH = ${signedVolt(phPotential(phPair('h'), pH, pc.T), lang, 3)}`, hidden: hide });
  lines.push({ label: de ? 'Messkette (Probe gegen Standard)' : 'Measuring chain (sample vs standard)', text: `U = ${k} · pH = ${plainVolt(phCellVoltage(pH, pc.T), lang, 3)}`, bold: true, hidden: hide });
  const rows = pairs.filter((p) => p.key !== 'h');
  const slopes = rows.filter((p) => protonsPerElectron(p) > 0);
  if (slopes.length) {
    lines.push({
      label: de ? 'Steigung je pH-Stufe' : 'Slope per pH unit',
      text: slopes.map((p) => `${p.label}: −${num(protonsPerElectron(p) * slope(pc.T), lang, 3)} V`).join(' · '),
    });
  }
  const mno4 = pairs.find((p) => p.key === 'mno4');
  const cl2 = pairs.find((p) => p.key === 'cl2');
  if (mno4 && cl2) {
    const x = crossingPh(mno4, cl2, pc.T);
    if (x !== null) {
      const oxidizes = phPotential(mno4, pH, pc.T) > phPotential(cl2, pH, pc.T);
      lines.push({
        label: de ? 'Permanganat und Chlorid' : 'Permanganate and chloride',
        text: de
          ? `Unter pH ${formatNumber(x, lang, { decimals: 1, fixed: true })} oxidiert MnO₄⁻ Chlorid zu Chlor; jetzt: ${oxidizes ? 'ja' : 'nein'}.`
          : `Below pH ${formatNumber(x, lang, { decimals: 1, fixed: true })} MnO₄⁻ oxidises chloride to chlorine; now: ${oxidizes ? 'yes' : 'no'}.`,
        hidden: hide,
      });
    }
  }
  const o2 = pairs.find((p) => p.key === 'o2');
  if (o2) {
    lines.push({
      text: de ? 'H₂ und O₂ verschieben sich gleich stark: Die Zersetzungsspannung von Wasser bleibt 1,23 V.' : 'H₂ and O₂ shift equally: the decomposition voltage of water stays 1.23 V.',
    });
  }
  return lines;
}

/* ------------------------------------------------------------------ */
/* Löslichkeitsprodukt                                                 */
/* ------------------------------------------------------------------ */

export function kspLines(pc: PanelContext, salt: SaltOption, cSilver: number, cAnion: number, Umeter: number, hide: boolean): PanelLine[] {
  const { lang } = pc;
  const de = lang === 'de';
  const back = kspFromVoltage(Umeter, cSilver, cAnion, pc.T);
  const k = slopeText(pc.T, lang);
  const lines: PanelLine[] = [];
  lines.push({ label: de ? 'Gemessen' : 'Measured', text: `U = ${plainVolt(Umeter, lang, 3)}`, bold: true, hidden: hide });
  lines.push({ label: de ? '1. Silberionen rechts' : '1. Silver ions on the right', text: `U = ${k} · lg (c${de ? '(links)' : '(left)'}/c${de ? '(rechts)' : '(right)'})` });
  lines.push({ text: `c(Ag⁺) = ${formatSci(cSilver, lang, 2)} mol/L · 10^(−U/${k}) = ${concText(back.cAg, lang)}`, hidden: hide });
  lines.push({ label: de ? '2. Löslichkeitsprodukt' : '2. Solubility product', text: `K_L = c(Ag⁺) · c(${salt.anion.text}) = ${formatSci(back.cAg, lang, 2)} · ${formatSci(cAnion, lang, 2)} = ${formatSci(back.Ksp, lang, 2)} mol²/L²`, bold: true, hidden: hide });
  lines.push({ label: de ? 'Tabellenwert' : 'Table value', text: `K_L(${salt.formula}) = ${formatSci(salt.Ksp, lang, 2)} mol²/L²`, hidden: hide });
  const cTrue = silverOverPrecipitate(salt, cAnion);
  lines.push({
    text: de
      ? `So wenig Ag⁺ (${concText(cTrue, lang)}) kann man nicht titrieren, aber über die Spannung messen.`
      : `So little Ag⁺ (${concText(cTrue, lang)}) cannot be titrated, but it can be measured via the voltage.`,
    hidden: hide,
  });
  lines.push({
    text: de ? 'Annahme: Das gelöste Salz ändert c(X⁻) nicht (Überschuss).' : 'Assumption: the dissolved salt does not change c(X⁻) (excess).',
    color: pc.theme.muted,
  });
  return lines;
}

/** Zusammenfassung für Antwortfelder („Minuspol: links“). */
export function poleText(side: Side | null, lang: Lang): string {
  const de = lang === 'de';
  if (!side) return de ? 'keiner (U = 0)' : 'none (U = 0)';
  return side === 'left' ? (de ? 'links' : 'left') : de ? 'rechts' : 'right';
}

