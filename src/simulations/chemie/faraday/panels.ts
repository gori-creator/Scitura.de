/**
 * Texte der Seitenfelder: Rechenwege mit Einheiten für Coulometer, erstes
 * und zweites Gesetz, Rechnen und Technik. Reine Funktionen (testbar).
 */
import { formatNumber } from '../../../sim-core';
import { formatSci, type ChemTheme } from '../../../sim-core/chem';
import {
  ampHoursPerKg,
  electronMoles,
  energyPerKg,
  evaluateRun,
  F_REFERENCE,
  faradayFromSlope,
  gasMolarVolume,
  H2_HHV_KWH_PER_KG,
  layerMass,
  layerThickness,
  product,
  slopePerCoulomb,
  type CalcInput,
  type CoulometerRun,
  type Process,
  type Product,
  type SeriesResult,
  type Unknown,
} from './model';
import type { Lang, PanelLine } from './util';

export interface PanelContext {
  theme: ChemTheme;
  lang: Lang;
  advanced: boolean;
}

/* ------------------------------------------------------------------ */
/* Zahlen mit Einheit                                                  */
/* ------------------------------------------------------------------ */

export const num = (v: number, lang: Lang, decimals: number) => formatNumber(v, lang, { decimals, fixed: true });

/** Zahl mit sinnvoller Stellenzahl (3 gültige Ziffern, ganze Zahlen bis 99 999). */
export function sig(v: number, lang: Lang, digits = 3): string {
  if (!Number.isFinite(v)) return '∞';
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e5 || a < 1e-3) return formatSci(v, lang, digits);
  const dec = Math.max(0, digits - 1 - Math.floor(Math.log10(a)));
  return formatNumber(v, lang, { decimals: dec, fixed: true });
}

/** Zeit lesbar: s, min, h. */
export function timeText(s: number, lang: Lang): string {
  if (!Number.isFinite(s)) return '∞';
  if (s < 120) return `${sig(s, lang)} s`;
  if (s < 7200) return `${sig(s, lang, 4)} s ≈ ${num(s / 60, lang, 1)} min`;
  return `${sig(s, lang, 4)} s ≈ ${num(s / 3600, lang, 2)} h`;
}

/** Masse lesbar (g, mg). */
export function massText(g: number, lang: Lang): string {
  return g < 0.1 ? `${sig(g * 1000, lang)} mg` : `${sig(g, lang, 4)} g`;
}

/** Menge eines Produkts mit Einheit (Masse in g oder Volumen in mL). */
export function amountText(p: Product, amount: number, lang: Lang): string {
  return p.gas ? `${sig(amount, lang)} mL` : massText(amount, lang);
}

/** Stoffmenge lesbar (mol, mmol). */
export function molText(n: number, lang: Lang): string {
  return n < 0.1 ? `${sig(n * 1000, lang)} mmol` : `${sig(n, lang)} mol`;
}

const Ftext = (lang: Lang) => `${formatNumber(F_REFERENCE, lang, { decimals: 0 })} C/mol`;

/* ------------------------------------------------------------------ */
/* Coulometer                                                          */
/* ------------------------------------------------------------------ */

export interface CoulometerState {
  I: number;
  /** Bisher gestoppte Zeit (s). */
  t: number;
  /** Masse der Kathode vor dem Versuch. */
  m0: number;
  /** Anzeige nach dem Wiegen (null = noch nicht gewogen). */
  m1: number | null;
  running: boolean;
}

export function coulometerLines(pc: PanelContext, s: CoulometerState, hideResult: boolean): PanelLine[] {
  const de = pc.lang === 'de';
  const L = pc.lang;
  const t = pc.theme;
  const cu = product('cu');
  const Q = s.I * s.t;
  const lines: PanelLine[] = [];
  lines.push({ label: de ? 'Reaktion an der Kathode (Minuspol)' : 'Reaction at the cathode (negative pole)', text: cu.equation });
  lines.push({ label: de ? '1. Vorher wiegen' : '1. Weigh before', text: `m₀ = ${num(s.m0, L, 3)} g` });
  lines.push({
    label: de ? '2. Elektrolyse' : '2. Electrolysis',
    text: `I = ${num(s.I, L, 2)} A, t = ${timeText(s.t, L)} → Q = I · t = ${sig(Q, L, 4)} C`,
  });
  if (s.m1 === null) {
    lines.push({ label: de ? '3. Nachher wiegen' : '3. Weigh after', text: s.t > 0 ? (de ? 'Kathode abspülen, trocknen und wiegen („Kathode wiegen“).' : 'Rinse, dry and weigh the cathode (“Weigh cathode”).') : de ? 'Erst den Strom fließen lassen (Abspielen).' : 'Let the current flow first (play).', color: t.muted });
    return lines;
  }
  const ev = evaluateRun({ I: s.I, t: s.t, m0: s.m0, m1: s.m1 });
  lines.push({ label: de ? '3. Nachher wiegen' : '3. Weigh after', text: `m₁ = ${num(s.m1, L, 3)} g → Δm = ${num(ev.dm, L, 3)} g` });
  if (!(ev.dm > 0) || !ev.F) {
    lines.push({ text: de ? 'Keine Massenzunahme messbar.' : 'No measurable increase in mass.', color: t.muted });
    return lines;
  }
  const nCu = ev.dm / cu.M;
  lines.push({ label: de ? 'Auswertung' : 'Evaluation', text: `n(Cu) = Δm/M = ${num(ev.dm, L, 3)} g / ${num(cu.M, L, 2)} g/mol = ${molText(nCu, L)}`, hidden: hideResult });
  lines.push({ text: `n(e⁻) = 2 · n(Cu) = ${molText(2 * nCu, L)}`, hidden: hideResult });
  lines.push({ text: `F = Q / n(e⁻) = ${sig(Q, L, 4)} C / ${molText(2 * nCu, L)} ≈ ${formatNumber(ev.F, L, { decimals: 0 })} C/mol`, bold: true, hidden: hideResult });
  lines.push({
    text: de ? `Tabellenwert ${Ftext(L)}, Abweichung ${num(ev.dev!, L, 1)} %` : `Table value ${Ftext(L)}, deviation ${num(ev.dev!, L, 1)} %`,
    color: t.muted,
    hidden: hideResult,
  });
  if (pc.advanced && ev.NA) lines.push({ label: de ? 'Avogadro-Konstante' : 'Avogadro constant', text: `N_A = F / e = ${formatSci(ev.NA, L, 3)} mol⁻¹`, hidden: hideResult });
  return lines;
}

/** Zeile der Messtabelle als Texte (I, t, Q, Δm, F). */
export function tableRow(r: CoulometerRun, lang: Lang): string[] {
  const ev = evaluateRun(r);
  return [num(r.I, lang, 2), formatNumber(Math.round(r.t), lang, { decimals: 0 }), formatNumber(Math.round(ev.Q), lang, { decimals: 0 }), num(ev.dm, lang, 3), ev.F ? formatNumber(ev.F, lang, { decimals: 0 }) : '–'];
}

/* ------------------------------------------------------------------ */
/* Erstes Gesetz                                                       */
/* ------------------------------------------------------------------ */

export function law1Lines(pc: PanelContext, p: Product, slope: number | null, nPoints: number, hideResult: boolean): PanelLine[] {
  const de = pc.lang === 'de';
  const L = pc.lang;
  const unit = p.gas ? 'mL/C' : 'g/C';
  const theory = slopePerCoulomb(p);
  const lines: PanelLine[] = [];
  lines.push({ label: de ? 'Reaktion' : 'Reaction', text: p.equation });
  lines.push({
    label: de ? 'Erstes Faraday-Gesetz' : 'Faraday’s first law',
    text: p.gas ? (de ? 'V ~ Q: Das Gasvolumen ist proportional zur Ladung.' : 'V ∝ Q: the gas volume is proportional to the charge.') : de ? 'm ~ Q: Die Masse ist proportional zur Ladung.' : 'm ∝ Q: the mass is proportional to the charge.',
    bold: true,
  });
  lines.push({
    text: p.gas
      ? `V = n · V_m = Q · V_m / (z · F), z = ${p.z}, V_m = ${num(gasMolarVolume(), L, 2)} L/mol (20 °C)`
      : `m = n · M = Q · M / (z · F), z = ${p.z}, M = ${num(p.M, L, 2)} g/mol`,
  });
  lines.push({ label: de ? 'Steigung (Theorie)' : 'Slope (theory)', text: `${p.gas ? 'V_m' : 'M'}/(z · F) = ${formatSci(theory, L, 3)} ${unit}`, hidden: hideResult });
  if (slope !== null && nPoints >= 2) {
    lines.push({ label: de ? `Ausgleichsgerade durch den Ursprung (${nPoints} Punkte)` : `Best-fit line through the origin (${nPoints} points)`, text: `k = ${formatSci(slope, L, 3)} ${unit}`, hidden: hideResult });
    if (!p.gas) {
      const F = faradayFromSlope(slope, p.M, p.z);
      lines.push({ text: `F = M / (z · k) ≈ ${formatNumber(F, L, { decimals: 0 })} C/mol`, bold: true, hidden: hideResult });
    }
  } else lines.push({ text: de ? 'Mindestens zwei Messpunkte eintragen.' : 'Record at least two points.', color: pc.theme.muted });
  if (!p.gas)
    lines.push({
    label: de ? 'Beobachtung' : 'Observation',
    text: de ? 'Punkte mit verschiedener Stromstärke und Zeit, aber gleicher Ladung, liegen übereinander.' : 'Points with different current and time but the same charge lie on top of each other.',
    color: pc.theme.muted,
  });
  return lines;
}

/* ------------------------------------------------------------------ */
/* Zweites Gesetz                                                      */
/* ------------------------------------------------------------------ */

export function law2Lines(pc: PanelContext, res: readonly SeriesResult[], Q: number, hideResult: boolean, hideTask = false): PanelLine[] {
  const de = pc.lang === 'de';
  const L = pc.lang;
  const lines: PanelLine[] = [];
  lines.push({ label: de ? 'Gleiche Ladung in allen Zellen' : 'Same charge in every cell', text: `Q = ${sig(Q, L, 4)} C → n(e⁻) = Q / F = ${molText(electronMoles(Q), L)}` });
  for (const r of res) {
    lines.push({
      label: `${r.p.name[L]} (${r.p.ion}, z = ${r.p.z})`,
      text: `n = ${molText(r.n, L)} · ${r.p.gas ? `V = ${sig(r.amount, L)} mL` : `m = ${massText(r.amount, L)}`} · n · z = ${molText(r.nz, L)}`,
      hidden: hideResult,
    });
  }
  lines.push({
    label: de ? 'Zweites Faraday-Gesetz' : 'Faraday’s second law',
    text: de
      ? 'Gleiche Ladung: Stoffmengen im Verhältnis 1/z, n · z überall gleich, Massen im Verhältnis M/z.'
      : 'Same charge: amounts in the ratio 1/z, n · z the same everywhere, masses in the ratio M/z.',
    bold: true,
    hidden: hideTask,
  });
  return lines;
}

/* ------------------------------------------------------------------ */
/* Rechnen                                                             */
/* ------------------------------------------------------------------ */

export interface CalcResult {
  I: number;
  t: number;
  amount: number;
  Q: number;
  n: number;
}

/** Rechenweg Schritt für Schritt; `hideTask`: Aufgabenmodus, Teilgleichung und z bleiben verdeckt. */
export function calcLines(pc: PanelContext, unknown: Unknown, x: CalcInput, r: CalcResult, hideResult: boolean, hideTask = false): PanelLine[] {
  const de = pc.lang === 'de';
  const L = pc.lang;
  const p = x.p;
  const perMol = p.gas ? `V_m = ${num(gasMolarVolume(), L, 2)} L/mol` : `M = ${num(p.M, L, 2)} g/mol`;
  const eff = x.efficiency < 0.9995 ? ` · η` : '';
  const lines: PanelLine[] = [];
  lines.push({ label: de ? 'Reaktion' : 'Reaction', text: hideTask ? `? (z = ?; ${perMol})` : `${p.equation} (z = ${p.z}; ${perMol})` });
  if (unknown === 'amount') {
    lines.push({ label: de ? 'Gegeben' : 'Given', text: `I = ${sig(x.I, L)} A, t = ${timeText(x.t, L)}${x.efficiency < 0.9995 ? `, η = ${num(x.efficiency * 100, L, 0)} %` : ''}` });
    lines.push({ label: de ? '1. Ladung' : '1. Charge', text: `Q = I · t = ${sig(r.Q, L, 4)} C` });
    lines.push({ label: de ? '2. Stoffmenge' : '2. Amount', text: `n = Q${eff} / (z · F) = ${molText(r.n, L)}`, hidden: hideResult });
    lines.push({
      label: de ? '3. Ergebnis' : '3. Result',
      text: p.gas ? `V = n · V_m = ${sig(r.amount, L)} mL` : `m = n · M = ${massText(r.amount, L)}`,
      bold: true,
      hidden: hideResult,
    });
    return lines;
  }
  lines.push({
    label: de ? 'Gegeben' : 'Given',
    text: `${p.gas ? `V = ${sig(x.amount, L)} mL` : `m = ${massText(x.amount, L)}`}, ${unknown === 'time' ? `I = ${sig(x.I, L)} A` : `t = ${timeText(x.t, L)}`}${x.efficiency < 0.9995 ? `, η = ${num(x.efficiency * 100, L, 0)} %` : ''}`,
  });
  lines.push({ label: de ? '1. Stoffmenge' : '1. Amount', text: p.gas ? `n = V / V_m = ${molText(r.n, L)}` : `n = m / M = ${molText(r.n, L)}` });
  lines.push({ label: de ? '2. Ladung' : '2. Charge', text: `Q = n · z · F${eff ? ' / η' : ''} = ${sig(r.Q, L, 4)} C`, hidden: hideResult });
  lines.push({
    label: de ? '3. Ergebnis' : '3. Result',
    text: unknown === 'time' ? `t = Q / I = ${timeText(r.t, L)}` : `I = Q / t = ${sig(r.I, L)} A`,
    bold: true,
    hidden: hideResult,
  });
  return lines;
}

/** Galvanik: Schicht aus Fläche und Dicke, Zeit bei Strom und Ausbeute. */
export function platingLines(pc: PanelContext, p: Product, area: number, thickness: number, I: number, efficiency: number, hideResult: boolean): PanelLine[] {
  const de = pc.lang === 'de';
  const L = pc.lang;
  const m = layerMass(p, area, thickness);
  const n = m / p.M;
  const Q = (n * p.z * F_REFERENCE) / efficiency;
  const t = Q / I;
  return [
    { label: de ? 'Galvanik' : 'Electroplating', text: `${p.name[L]}: ρ = ${num(p.density ?? 0, L, 2)} g/cm³, A = ${sig(area, L)} cm², d = ${sig(thickness, L)} µm` },
    { label: de ? '1. Masse der Schicht' : '1. Mass of the layer', text: `m = ρ · A · d = ${massText(m, L)}` },
    { label: de ? '2. Ladung' : '2. Charge', text: `Q = m · z · F / (M · η) = ${sig(Q, L, 4)} C`, hidden: hideResult },
    { label: de ? '3. Zeit' : '3. Time', text: `t = Q / I = ${timeText(t, L)}`, bold: true, hidden: hideResult },
    { text: de ? `Probe: Schichtdicke aus der Masse ${sig(layerThickness(p, area, m), L)} µm` : `Check: thickness from the mass ${sig(layerThickness(p, area, m), L)} µm`, color: pc.theme.muted, hidden: hideResult },
  ];
}

/* ------------------------------------------------------------------ */
/* Technik                                                             */
/* ------------------------------------------------------------------ */

export function techLines(pc: PanelContext, proc: Process, U: number, efficiency: number, hideResult: boolean, hideTask = false): PanelLine[] {
  const de = pc.lang === 'de';
  const L = pc.lang;
  const p = product(proc.product);
  const W = energyPerKg(p, U, efficiency);
  const lines: PanelLine[] = [];
  lines.push({ label: de ? 'Verfahren' : 'Process', text: `${proc.name[L]}: ${proc.note[L]}` });
  lines.push({ label: de ? 'Reaktion' : 'Reaction', text: `${p.equation} (z = ${p.z}, M = ${num(p.M, L, 2)} g/mol)` });
  lines.push({ label: de ? '1. Ladung je kg' : '1. Charge per kg', text: `Q = (1000 g / M) · z · F / η = ${sig(ampHoursPerKg(p, efficiency), L, 4)} Ah`, hidden: hideResult });
  lines.push({ label: de ? '2. Energie je kg' : '2. Energy per kg', text: `W = U · Q = ${num(U, L, 2)} V · Q ≈ ${sig(W, L)} kWh/kg`, bold: true, hidden: hideResult });
  lines.push({
    label: de ? 'Richtwerte' : 'Guide values',
    text: de
      ? `Zellspannung ${num(proc.Urange[0], L, 1)}–${num(proc.Urange[1], L, 1)} V, Stromausbeute etwa ${num(proc.efficiency * 100, L, 0)} %`
      : `Cell voltage ${num(proc.Urange[0], L, 1)}–${num(proc.Urange[1], L, 1)} V, current efficiency about ${num(proc.efficiency * 100, L, 0)} %`,
    color: pc.theme.muted,
  });
  if (proc.Umin !== null) {
    const ratio = proc.Umin / U;
    lines.push({
      label: de ? 'Mindestspannung' : 'Minimum voltage',
      text: de
        ? `etwa ${num(proc.Umin, L, 2)} V; Spannungswirkungsgrad ${num(ratio * 100, L, 0)} % – der Rest wird zu Wärme (Überspannung, Widerstand).`
        : `about ${num(proc.Umin, L, 2)} V; voltage efficiency ${num(ratio * 100, L, 0)} % – the rest becomes heat (overpotential, resistance).`,
      hidden: hideResult,
    });
  } else {
    lines.push({
      label: de ? 'Mindestspannung' : 'Minimum voltage',
      text: de ? 'null: An Anode und Kathode läuft dieselbe Reaktion in Gegenrichtung; die Spannung braucht man nur für den Widerstand.' : 'zero: the same reaction runs in opposite directions at anode and cathode; the voltage only overcomes the resistance.',
      hidden: hideResult,
    });
  }
  if (proc.key === 'h2') {
    lines.push({
      label: de ? 'Wirkungsgrad' : 'Efficiency',
      text: de
        ? `Brennwert ${num(H2_HHV_KWH_PER_KG, L, 1)} kWh/kg → ${num((H2_HHV_KWH_PER_KG / W) * 100, L, 0)} % der Energie stecken im Wasserstoff.`
        : `Higher heating value ${num(H2_HHV_KWH_PER_KG, L, 1)} kWh/kg → ${num((H2_HHV_KWH_PER_KG / W) * 100, L, 0)} % of the energy is stored in the hydrogen.`,
      hidden: hideResult,
    });
  }
  if (proc.key === 'al') {
    lines.push({
      label: de ? 'Recycling' : 'Recycling',
      text: de ? 'Umschmelzen braucht nur etwa 5 % dieser Energie – deshalb lohnt sich Aluminium-Recycling besonders.' : 'Remelting needs only about 5 % of this energy – which is why recycling aluminium pays off so well.',
      color: pc.theme.muted,
      hidden: hideTask,
    });
  }
  return lines;
}
