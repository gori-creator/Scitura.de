/**
 * Rechenlogik der Simulation „Nernst-Gleichung und Konzentrationszellen“.
 *
 * Alle Potenziale kommen aus dem Kern (`halfCellPotential`, `nernstSlope`,
 * Tabelle `HALF_CELLS`); hier stehen nur die Auswahl der Redoxpaare, die
 * Konzentrationszelle im Betrieb, die Zelle aus zwei verschiedenen
 * Halbzellen bis zum Gleichgewicht, die pH-Geraden und die Bestimmung eines
 * Löslichkeitsprodukts aus einer Spannung.
 *
 * Konzentrationen in mol/L statt Aktivitäten; Gase mit 1 bar.
 */
import {
  FARADAY,
  galvanicReaction,
  halfCellById,
  halfCellPotential,
  nernstSlope,
  SOLUBILITY,
  T_STANDARD,
  type AqueousTint,
  type Equation,
  type HalfCell,
} from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ------------------------------------------------------------------ */
/* Redoxpaare                                                          */
/* ------------------------------------------------------------------ */

export type PairKey = 'zn' | 'fe' | 'ni' | 'pb' | 'cu' | 'ag' | 'fe3';

export interface PairOption {
  key: PairKey;
  cell: HalfCell;
  name: Loc;
  /** Elektrodenmaterial (Elementsymbol, „Pt“ bei Redoxpaaren ohne Metall). */
  electrode: string;
  /** Oxidierte Form wie in der Halbgleichung („Cu^2+“) und als Text („Cu²⁺“). */
  ox: { src: string; text: string };
  /** Reduzierte Form, falls gelöst (Fe²⁺); sonst das Metall (Aktivität 1). */
  red: { src: string; text: string; aqueous: boolean };
  /** Lösung als Text, z. B. „CuSO₄-Lösung“. */
  solution: Loc;
  tint: AqueousTint;
  /** Nur im vertieften Niveau. */
  advanced: boolean;
}

function cellOf(id: string): HalfCell {
  const c = halfCellById(id);
  if (!c) throw new Error(`Halbzelle ${id} fehlt in HALF_CELLS`);
  return c;
}

const metalPair = (key: PairKey, id: string, sym: string, ion: string, ionText: string, salt: string, name: Loc, tint: AqueousTint = 'none'): PairOption => ({
  key,
  cell: cellOf(id),
  name,
  electrode: sym,
  ox: { src: ion, text: ionText },
  red: { src: sym, text: sym, aqueous: false },
  solution: L(`${salt}-Lösung`, `${salt} solution`),
  tint,
  advanced: false,
});

export const PAIRS: readonly PairOption[] = [
  metalPair('zn', 'zn', 'Zn', 'Zn^2+', 'Zn²⁺', 'ZnSO₄', L('Zink (Zn²⁺/Zn)', 'Zinc (Zn²⁺/Zn)')),
  metalPair('fe', 'fe2', 'Fe', 'Fe^2+', 'Fe²⁺', 'FeSO₄', L('Eisen (Fe²⁺/Fe)', 'Iron (Fe²⁺/Fe)'), 'paleGreen'),
  metalPair('ni', 'ni', 'Ni', 'Ni^2+', 'Ni²⁺', 'NiSO₄', L('Nickel (Ni²⁺/Ni)', 'Nickel (Ni²⁺/Ni)'), 'green'),
  metalPair('pb', 'pb', 'Pb', 'Pb^2+', 'Pb²⁺', 'Pb(NO₃)₂', L('Blei (Pb²⁺/Pb)', 'Lead (Pb²⁺/Pb)')),
  metalPair('cu', 'cu', 'Cu', 'Cu^2+', 'Cu²⁺', 'CuSO₄', L('Kupfer (Cu²⁺/Cu)', 'Copper (Cu²⁺/Cu)'), 'blue'),
  metalPair('ag', 'ag', 'Ag', 'Ag+', 'Ag⁺', 'AgNO₃', L('Silber (Ag⁺/Ag)', 'Silver (Ag⁺/Ag)')),
  {
    key: 'fe3',
    cell: cellOf('fe3-fe2'),
    name: L('Eisen(III)/Eisen(II) an Platin', 'Iron(III)/iron(II) on platinum'),
    electrode: 'Pt',
    ox: { src: 'Fe^3+', text: 'Fe³⁺' },
    red: { src: 'Fe^2+', text: 'Fe²⁺', aqueous: true },
    solution: L('Fe³⁺/Fe²⁺-Lösung', 'Fe³⁺/Fe²⁺ solution'),
    tint: 'yellow',
    advanced: true,
  },
];

const PAIR_BY_KEY = new Map(PAIRS.map((p) => [p.key, p]));

/** Paar zum Schlüssel; Unbekanntes fällt auf Kupfer zurück (geteilte Links). */
export function pairOption(key: string): PairOption {
  return PAIR_BY_KEY.get(key as PairKey) ?? PAIR_BY_KEY.get('cu')!;
}

/** Metallpaare (für Konzentrationszellen: gleiches Metall auf beiden Seiten). */
export const METAL_PAIRS = PAIRS.filter((p) => !p.red.aqueous);

/* ------------------------------------------------------------------ */
/* Nernst-Gleichung für ein Paar                                       */
/* ------------------------------------------------------------------ */

/** Nernst-Faktor R·T·ln 10/F in V (0,0592 V bei 25 °C). */
export function slope(T = T_STANDARD): number {
  return nernstSlope(T);
}

/** Konzentrationen eines Paars (oxidierte Form; reduzierte nur, wenn gelöst). */
export interface PairConc {
  ox: number;
  red?: number;
}

/** Elektrodenpotenzial eines Paars bei den gegebenen Konzentrationen. */
export function pairPotential(opt: PairOption, c: PairConc, T = T_STANDARD): number {
  const act: Record<string, number> = { [opt.ox.src]: c.ox };
  if (opt.red.aqueous) act[opt.red.src] = c.red ?? 1;
  return halfCellPotential(opt.cell, act, T);
}

/** lg(c(Ox)/c(Red)) – die x-Achse der Nernst-Geraden. */
export function logRatio(opt: PairOption, c: PairConc): number {
  return Math.log10(c.ox) - (opt.red.aqueous ? Math.log10(c.red ?? 1) : 0);
}

/** Ausgleichsgerade y = a + b·x durch Messpunkte (kleinste Quadrate). */
export interface LineFit {
  slope: number;
  intercept: number;
  /** Bestimmtheitsmaß; 1 bei genau einer Geraden. */
  r2: number;
  n: number;
}

export function fitLine(points: readonly { x: number; y: number }[]): LineFit | null {
  const n = points.length;
  if (n < 2) return null;
  let sx = 0;
  let sy = 0;
  for (const p of points) {
    sx += p.x;
    sy += p.y;
  }
  const mx = sx / n;
  const my = sy / n;
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const p of points) {
    sxx += (p.x - mx) ** 2;
    sxy += (p.x - mx) * (p.y - my);
    syy += (p.y - my) ** 2;
  }
  if (sxx < 1e-12) return null;
  const b = sxy / sxx;
  return { slope: b, intercept: my - b * mx, r2: syy < 1e-18 ? 1 : (sxy * sxy) / (sxx * syy), n };
}

/** Elektronenzahl z aus der gemessenen Steigung (gerundet auf eine ganze Zahl ≥ 1). */
export function zFromSlope(s: number, T = T_STANDARD): number {
  if (!(s > 0)) return 0;
  return Math.max(1, Math.round(slope(T) / s));
}

/** Die sieben Konzentrationen einer Messreihe (lg c = 0, −1, … −6). */
export const SERIES_LOGS = [0, -1, -2, -3, -4, -5, -6] as const;

/* ------------------------------------------------------------------ */
/* Konzentrationszelle                                                 */
/* ------------------------------------------------------------------ */

export type Side = 'left' | 'right';

/**
 * Spannung „rechts gegen links“ einer Konzentrationszelle: E(rechts) − E(links)
 * = (R·T/(z·F))·ln(c_rechts/c_links). Positiv: rechts ist der Pluspol.
 */
export function concCellSigned(z: number, cLeft: number, cRight: number, T = T_STANDARD): number {
  return (slope(T) / z) * Math.log10(cRight / cLeft);
}

/** Minuspol (Anode) der Konzentrationszelle: die verdünnte Seite; null bei gleichen Konzentrationen. */
export function concCellAnode(cLeft: number, cRight: number): Side | null {
  if (Math.abs(Math.log10(cLeft / cRight)) < 1e-9) return null;
  return cLeft < cRight ? 'left' : 'right';
}

/** Innenwiderstand der Zelle (Salzbrücke und Elektroden), Schätzwert in Ω. */
export const R_INTERNAL = 20;

export interface ConcCellSetup {
  z: number;
  cLeft: number;
  cRight: number;
  /** Volumen je Halbzelle in L. */
  V: number;
  T: number;
  /** Äußerer Widerstand in Ω. */
  R: number;
}

export interface ConcCellRun {
  /** Zeit in s. */
  t: number;
  /** Übergegangene Stoffmenge Elektronen in mol. */
  ne: number;
  /** Geflossene Ladung in C. */
  Q: number;
  done: boolean;
}

export function initialConcRun(): ConcCellRun {
  return { t: 0, ne: 0, Q: 0, done: false };
}

/**
 * Konzentrationen nach `ne` mol Elektronen: An der Anode (verdünnt) gehen
 * ne/z mol Ionen in Lösung, an der Kathode (konzentriert) scheiden sich
 * ne/z mol ab.
 */
export function concCellAt(s: ConcCellSetup, ne: number): { cLeft: number; cRight: number } {
  const anode = concCellAnode(s.cLeft, s.cRight);
  if (!anode) return { cLeft: s.cLeft, cRight: s.cRight };
  const dc = ne / s.z / s.V;
  return anode === 'left' ? { cLeft: s.cLeft + dc, cRight: s.cRight - dc } : { cLeft: s.cLeft - dc, cRight: s.cRight + dc };
}

/** Elektronenmenge, bei der beide Konzentrationen gleich sind (Ende des Betriebs). */
export function concCellEnd(s: ConcCellSetup): number {
  return (Math.abs(s.cRight - s.cLeft) / 2) * s.V * s.z;
}

/** Betrag der Spannung nach `ne` mol Elektronen. */
export function concCellVoltage(s: ConcCellSetup, ne: number): number {
  const c = concCellAt(s, ne);
  return Math.abs(concCellSigned(s.z, c.cLeft, c.cRight, s.T));
}

/** Strom in A durch Zelle und Widerstand. */
export function concCellCurrent(s: ConcCellSetup, ne: number): number {
  return concCellVoltage(s, ne) / (s.R + R_INTERNAL);
}

/** Betrieb um `dt` Sekunden fortsetzen (Runge-Kutta, Schrittweite nach Restmenge). */
export function advanceConc(s: ConcCellSetup, run: ConcCellRun, dt: number): ConcCellRun {
  if (run.done || !(dt > 0)) return run;
  const end = concCellEnd(s);
  if (end <= 0) return { ...run, done: true };
  const rate = (ne: number) => concCellCurrent(s, Math.min(ne, end)) / FARADAY;
  let { t, ne, Q } = run;
  let left = dt;
  let guard = 0;
  while (left > 0 && guard++ < 20000) {
    const r0 = rate(ne);
    if (r0 <= 0) break;
    // Schritt so klein, dass sich die Restmenge und die kleinere Konzentration
    // jeweils nur um wenige Prozent ändern (am Anfang ändert sich die verdünnte Seite stark)
    const c = concCellAt(s, ne);
    const cMin = Math.min(c.cLeft, c.cRight) * s.z * s.V;
    let h = Math.min(left, (0.05 * (end - ne)) / r0, (0.02 * cMin) / r0);
    if (h < dt * 1e-9) h = Math.min(left, dt * 1e-9);
    const k2 = rate(ne + (h / 2) * r0);
    const k3 = rate(ne + (h / 2) * k2);
    const k4 = rate(ne + h * k3);
    const dne = Math.min(end - ne, (h / 6) * (r0 + 2 * k2 + 2 * k3 + k4));
    ne += dne;
    Q += dne * FARADAY;
    t += h;
    left -= h;
  }
  t += Math.max(0, left);
  // Unter 0,1 mV gilt die Zelle als ausgeglichen
  const done = concCellVoltage(s, ne) < 1e-4;
  return { t, ne, Q, done };
}

/* ------------------------------------------------------------------ */
/* Zelle aus zwei verschiedenen Halbzellen                             */
/* ------------------------------------------------------------------ */

export interface HalfState {
  opt: PairOption;
  c: PairConc;
}

export interface CellAnalysis {
  eLeft: number;
  eRight: number;
  /** Anzeige des Messgeräts: E(rechts) − E(links) (COM links). */
  signed: number;
  /** Seite des Pluspols (Kathode); null ohne Spannung. */
  cathode: Side | null;
  /** Reaktion in Standard-Richtung: Kathode = Paar mit höherem E°. */
  standard: { cathode: Side; reaction: ReturnType<typeof galvanicReaction>; dE0: number; z: number; lgQ: number; lgK: number; dE: number };
  /** Reaktion in tatsächlicher Richtung (bei Umpolung umgekehrt). */
  reversed: boolean;
  /** ΔᵣG = −z·F·ΔE der tatsächlich ablaufenden Reaktion in kJ/mol. */
  dG: number;
}

/** Konzentration eines Teilchens der Gleichung, falls es gelöst ist. */
function speciesConc(src: string, halves: readonly HalfState[]): number | null {
  for (const h of halves) {
    if (h.opt.ox.src === src) return h.c.ox;
    if (h.opt.red.aqueous && h.opt.red.src === src) return h.c.red ?? 1;
  }
  return null;
}

/** lg Q der Gesamtgleichung (nur gelöste Teilchen, Feststoffe zählen 1). */
export function logQ(eq: Equation, halves: readonly HalfState[]): number {
  let lq = 0;
  for (const t of eq.products) {
    const c = speciesConc(t.formula.source, halves);
    if (c !== null) lq += t.coefficient * Math.log10(c);
  }
  for (const t of eq.reactants) {
    const c = speciesConc(t.formula.source, halves);
    if (c !== null) lq -= t.coefficient * Math.log10(c);
  }
  return lq;
}

/**
 * Zelle aus zwei Halbzellen analysieren. Gleiches Paar auf beiden Seiten ist
 * eine Konzentrationszelle; dann ist die Standard-Richtung links → rechts.
 */
export function analyzeCell(left: HalfState, right: HalfState, T = T_STANDARD): CellAnalysis {
  const eLeft = pairPotential(left.opt, left.c, T);
  const eRight = pairPotential(right.opt, right.c, T);
  const signed = eRight - eLeft;
  const cathode: Side | null = Math.abs(signed) < 1e-9 ? null : signed > 0 ? 'right' : 'left';
  const stdCathode: Side = right.opt.cell.E0 >= left.opt.cell.E0 ? 'right' : 'left';
  const cat = stdCathode === 'right' ? right : left;
  const an = stdCathode === 'right' ? left : right;
  const reaction = galvanicReaction(cat.opt.cell, an.opt.cell);
  const z = reaction.z;
  const s = slope(T);
  // Gleiches Paar: Gleichung kürzt sich weg; Q aus den Konzentrationen der Ionen
  const same = left.opt.key === right.opt.key;
  const lgQ = same ? z / cat.opt.cell.z * (Math.log10(an.c.ox) - Math.log10(cat.c.ox)) : logQ(reaction.overall, [cat, an]);
  const dE0 = reaction.dE0;
  const lgK = (z * dE0) / s;
  const dE = stdCathode === 'right' ? signed : -signed;
  const reversed = cathode !== null && cathode !== stdCathode;
  return { eLeft, eRight, signed, cathode, standard: { cathode: stdCathode, reaction, dE0, z, lgQ, lgK, dE }, reversed, dG: (-z * FARADAY * Math.abs(signed)) / 1000 };
}

/** Bildungsgrenzen und Änderungen der gelösten Teilchen je mol Elektronen (je Liter einer Halbzelle). */
interface Stoich {
  /** Änderung c(ox), c(red) je mol/L Elektronen (Kathode: ox −, red +; Anode umgekehrt). */
  dox: number;
  dred: number;
}

function stoichFor(opt: PairOption, role: 'cathode' | 'anode'): Stoich {
  const k = 1 / opt.cell.z;
  return role === 'cathode' ? { dox: -k, dred: opt.red.aqueous ? k : 0 } : { dox: k, dred: opt.red.aqueous ? -k : 0 };
}

/** Grenzen in mol/L Elektronen: bis die oxidierte Form an der Kathode bzw. die gelöste reduzierte Form an der Anode verbraucht ist. */
function electronLimits(cat: HalfState, an: HalfState): { cat: number; an: number } {
  const sc = stoichFor(cat.opt, 'cathode');
  const sa = stoichFor(an.opt, 'anode');
  return {
    cat: sc.dox < 0 ? cat.c.ox / -sc.dox : Infinity,
    an: sa.dred < 0 ? (an.c.red ?? 1) / -sa.dred : Infinity,
  };
}

/**
 * Konzentrationen, wenn bis zur Grenze noch `u` mol/L Elektronen fehlen. Für
 * den begrenzenden Stoff wird der Rest direkt aus `u` berechnet, damit sehr
 * kleine Restkonzentrationen (bis 10⁻⁶⁰ mol/L) genau bleiben.
 */
function statesAfter(cat: HalfState, an: HalfState, u: number): { cat: HalfState; an: HalfState } {
  const lims = electronLimits(cat, an);
  const catLimits = lims.cat <= lims.an;
  const lim = Math.min(lims.cat, lims.an);
  const e = lim - u;
  const sc = stoichFor(cat.opt, 'cathode');
  const sa = stoichFor(an.opt, 'anode');
  const catC: PairConc = { ox: catLimits ? u * -sc.dox : cat.c.ox + sc.dox * e };
  if (cat.opt.red.aqueous) catC.red = (cat.c.red ?? 1) + sc.dred * e;
  const anC: PairConc = { ox: an.c.ox + sa.dox * e };
  if (an.opt.red.aqueous) anC.red = !catLimits ? u * -sa.dred : (an.c.red ?? 1) + sa.dred * e;
  return { cat: { opt: cat.opt, c: catC }, an: { opt: an.opt, c: anC } };
}

export interface CellProgress {
  left: HalfState;
  right: HalfState;
  /** Zellspannung (Betrag) in V. */
  U: number;
  /** Umgesetzte Elektronen in mol/L (je Halbzelle gleichen Volumens). */
  e: number;
}

/**
 * Zustand der Zelle, wenn ihre Spannung vom Startwert U₀ auf `fraction`·U₀
 * gefallen ist (0 = Start, 1 = Gleichgewicht). Bisektion über den Rest des
 * begrenzenden Stoffs auf logarithmischer Skala.
 */
export function cellAtFraction(left: HalfState, right: HalfState, fraction: number, T = T_STANDARD): CellProgress {
  const a0 = analyzeCell(left, right, T);
  const U0 = Math.abs(a0.signed);
  if (!a0.cathode || U0 < 1e-9 || fraction <= 0) return { left, right, U: U0, e: 0 };
  const catSide = a0.cathode;
  const cat = catSide === 'right' ? right : left;
  const an = catSide === 'right' ? left : right;
  const lims = electronLimits(cat, an);
  const lim = Math.min(lims.cat, lims.an);
  const target = U0 * (1 - Math.min(1, fraction));
  const voltageAtU = (u: number) => {
    const st = statesAfter(cat, an, u);
    const l = catSide === 'right' ? st.an : st.cat;
    const r = catSide === 'right' ? st.cat : st.an;
    const a = analyzeCell(l, r, T);
    // in Startrichtung gemessen: positiv, solange die Kathode Kathode bleibt
    return { v: catSide === 'right' ? a.signed : -a.signed, l, r };
  };
  // Bereich für log10(u): von lim (Start) bis lim·10⁻⁶⁰
  let hi = Math.log10(lim);
  let lo = hi - 60;
  if (!Number.isFinite(hi)) {
    // kein begrenzender Stoff (nicht möglich bei diesen Paaren) – kein Fortschritt
    return { left, right, U: U0, e: 0 };
  }
  for (let i = 0; i < 90; i++) {
    const mid = (hi + lo) / 2;
    const v = voltageAtU(10 ** mid).v;
    if (v > target) hi = mid;
    else lo = mid;
  }
  const u = 10 ** ((hi + lo) / 2);
  const res = voltageAtU(u);
  return { left: res.l, right: res.r, U: Math.max(0, res.v), e: lim - u };
}

/* ------------------------------------------------------------------ */
/* pH-Abhängigkeit                                                     */
/* ------------------------------------------------------------------ */

export type PhPairKey = 'h' | 'o2' | 'mno4' | 'cr2o7' | 'cl2' | 'br2' | 'i2' | 'fe3';

export interface PhPair {
  key: PhPairKey;
  cell: HalfCell;
  /** Kurzname für Legende und Beschriftung. */
  label: string;
  /** Nur im vertieften Niveau gezeigt. */
  advanced: boolean;
}

export const PH_PAIRS: readonly PhPair[] = [
  { key: 'h', cell: cellOf('h'), label: 'H⁺/H₂', advanced: false },
  { key: 'o2', cell: cellOf('o2'), label: 'O₂/H₂O', advanced: false },
  { key: 'cl2', cell: cellOf('cl2'), label: 'Cl₂/Cl⁻', advanced: false },
  { key: 'mno4', cell: cellOf('mno4'), label: 'MnO₄⁻/Mn²⁺', advanced: true },
  { key: 'cr2o7', cell: cellOf('cr2o7'), label: 'Cr₂O₇²⁻/Cr³⁺', advanced: true },
  { key: 'br2', cell: cellOf('br2'), label: 'Br₂/Br⁻', advanced: true },
  { key: 'fe3', cell: cellOf('fe3-fe2'), label: 'Fe³⁺/Fe²⁺', advanced: true },
  { key: 'i2', cell: cellOf('i2'), label: 'I₂/I⁻', advanced: true },
];

export function phPair(key: string): PhPair {
  return PH_PAIRS.find((p) => p.key === key) ?? PH_PAIRS[0]!;
}

/** Potenzial eines Paars beim pH-Wert (alle anderen Teilchen 1 mol/L bzw. 1 bar). */
export function phPotential(pair: PhPair, pH: number, T = T_STANDARD): number {
  return halfCellPotential(pair.cell, { 'H+': 10 ** -pH }, T);
}

/** Anzahl H⁺ je Elektron in der Halbgleichung (Steigung in Vielfachen des Nernst-Faktors). */
export function protonsPerElectron(pair: PhPair): number {
  const m = /(\d*)\s*H\+/.exec(pair.cell.equation);
  if (!m) return 0;
  return (m[1] ? Number(m[1]) : 1) / pair.cell.z;
}

/** pH-Wert, bei dem zwei Paare gleiches Potenzial haben; null, wenn die Geraden parallel sind oder außerhalb 0–14 schneiden. */
export function crossingPh(a: PhPair, b: PhPair, T = T_STANDARD): number | null {
  const ka = protonsPerElectron(a) * slope(T);
  const kb = protonsPerElectron(b) * slope(T);
  if (Math.abs(ka - kb) < 1e-12) return null;
  const pH = (a.cell.E0 - b.cell.E0) / (ka - kb);
  return pH >= 0 && pH <= 14 ? pH : null;
}

/** Spannung der pH-Messkette: Wasserstoff-Halbzelle in der Probe gegen Standard-Wasserstoff-Halbzelle. */
export function phCellVoltage(pH: number, T = T_STANDARD): number {
  return slope(T) * pH;
}

/* ------------------------------------------------------------------ */
/* Löslichkeitsprodukt aus der Spannung                                */
/* ------------------------------------------------------------------ */

export type SaltKey = 'agcl' | 'agbr' | 'agi';

export interface SaltOption {
  key: SaltKey;
  formula: string;
  anion: { text: string; salt: string };
  Ksp: number;
  /** Farbe des Niederschlags (weiß, gelblich-weiß, gelb). */
  color: 'white' | 'cream' | 'yellow';
}

function kspOf(formula: string): number {
  const d = SOLUBILITY.find((s) => s.formula === formula);
  if (!d) throw new Error(`K_L von ${formula} fehlt`);
  return d.Ksp;
}

export const SALTS: readonly SaltOption[] = [
  { key: 'agcl', formula: 'AgCl', anion: { text: 'Cl⁻', salt: 'KCl' }, Ksp: kspOf('AgCl'), color: 'white' },
  { key: 'agbr', formula: 'AgBr', anion: { text: 'Br⁻', salt: 'KBr' }, Ksp: kspOf('AgBr'), color: 'cream' },
  { key: 'agi', formula: 'AgI', anion: { text: 'I⁻', salt: 'KI' }, Ksp: kspOf('AgI'), color: 'yellow' },
];

export function saltOption(key: string): SaltOption {
  return SALTS.find((s) => s.key === key) ?? SALTS[0]!;
}

/** c(Ag⁺) über dem Bodenkörper bei Anionenüberschuss: K_L/c(X⁻). */
export function silverOverPrecipitate(salt: SaltOption, cAnion: number): number {
  return salt.Ksp / cAnion;
}

/** Spannung der Silber-Konzentrationszelle (links AgNO₃, rechts gesättigt). */
export function kspCellVoltage(salt: SaltOption, cSilver: number, cAnion: number, T = T_STANDARD): number {
  return slope(T) * Math.log10(cSilver / silverOverPrecipitate(salt, cAnion));
}

/** Rückrechnung aus einer gemessenen Spannung: c(Ag⁺) rechts und K_L. */
export function kspFromVoltage(U: number, cSilver: number, cAnion: number, T = T_STANDARD): { cAg: number; Ksp: number } {
  const cAg = cSilver * 10 ** (-U / slope(T));
  return { cAg, Ksp: cAg * cAnion };
}

/** Auf drei Nachkommastellen gerundeter Messwert (wie das Voltmeter). */
export function meterRound(U: number): number {
  return Math.round(U * 1000) / 1000;
}

/* ------------------------------------------------------------------ */
/* Hilfen für Anzeigen                                                 */
/* ------------------------------------------------------------------ */

/** Farbstärke einer Lösung aus der Konzentration (lg c von −4 bis 0 → 0 bis 1). */
export function tintStrength(c: number): number {
  if (!(c > 0)) return 0;
  return Math.max(0, Math.min(1, (Math.log10(c) + 4) / 4));
}

/** Celsius → Kelvin. */
export const kelvin = (celsius: number) => celsius + 273.15;
