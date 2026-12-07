/**
 * Rechenlogik der galvanischen Zelle (ohne Zeichnen).
 *
 * Modell: zwei Halbzellen mit je einem Volumen V und den gelösten Teilchen
 * der Halbgleichung (Konzentration = Stoffmenge / V). Elektrodenpotenziale
 * nach Nernst aus der Kern-Tabelle `HALF_CELLS` (Konzentrationen statt
 * Aktivitäten, Gase mit p = 1 bar, Feststoffe und Wasser mit Aktivität 1).
 *
 * Betrieb: Mit einem Verbraucher (Widerstand R) fließt I = U/(R + R_i).
 * Zustandsgröße ist die Stoffmenge der übertragenen Elektronen n_e; alle
 * Stoffmengen hängen linear von n_e ab (Faraday: n = n_e·ν/z). Die Spannung
 * fällt nach Nernst, bis U = 0 (Gleichgewicht) oder ein Elektrodenmetall
 * aufgebraucht ist.
 */
import {
  chargeFor,
  elementBySymbol,
  equilibriumConstantFromVoltage,
  FARADAY,
  galvanicReaction,
  GAS_CONSTANT,
  halfCellById,
  halfCellPotential,
  T_STANDARD,
  type Equation,
  type GalvanicReaction,
  type HalfCell,
} from '../../../sim-core/chem';

/* ------------------------------------------------------------------ */
/* Auswahl der Halbzellen                                              */
/* ------------------------------------------------------------------ */

export type HalfCellKey = 'zn' | 'cu' | 'ag' | 'fe' | 'ni' | 'pb' | 'sn' | 'mg' | 'al' | 'h' | 'fe3' | 'sn4' | 'cl2';

/** Farbe der Lösung (Schlüssel für die Zeichnung). */
export type SolutionTint = 'none' | 'blue' | 'green' | 'yellow' | 'paleGreen';

export interface HalfCellOption {
  key: HalfCellKey;
  /** Eintrag in der Kern-Tabelle. */
  cell: HalfCell;
  /** Elektrodenmaterial (Elementsymbol): das Metall selbst oder Pt. */
  electrode: string;
  /** Metall der Elektrode, das an der Reaktion teilnimmt (sonst undefined). */
  metal?: string;
  /** Gelöste Teilchen, deren Konzentration die Simulation verfolgt (Quelle wie in der Halbgleichung). */
  ions: string[];
  /** Gas der Halbzelle (H₂ oder Cl₂), mit p = 1 bar nachgeliefert. */
  gas?: string;
  /** Nur in der vertieften Ansicht wählbar. */
  advanced: boolean;
  /** Typische Elektrolytlösung (Beschriftung). */
  solution: { de: string; en: string };
  tint: SolutionTint;
  name: { de: string; en: string };
}

const L = (de: string, en: string) => ({ de, en });

function cellOf(id: string): HalfCell {
  const c = halfCellById(id);
  if (!c) throw new Error(`Halbzelle ${id} fehlt in HALF_CELLS`);
  return c;
}

export const HALF_CELL_OPTIONS: readonly HalfCellOption[] = [
  { key: 'mg', cell: cellOf('mg'), electrode: 'Mg', metal: 'Mg', ions: ['Mg^2+'], advanced: false, solution: L('MgSO₄-Lösung', 'MgSO₄ solution'), tint: 'none', name: L('Magnesium', 'Magnesium') },
  { key: 'al', cell: cellOf('al'), electrode: 'Al', metal: 'Al', ions: ['Al^3+'], advanced: false, solution: L('Al₂(SO₄)₃-Lösung', 'Al₂(SO₄)₃ solution'), tint: 'none', name: L('Aluminium', 'Aluminium') },
  { key: 'zn', cell: cellOf('zn'), electrode: 'Zn', metal: 'Zn', ions: ['Zn^2+'], advanced: false, solution: L('ZnSO₄-Lösung', 'ZnSO₄ solution'), tint: 'none', name: L('Zink', 'Zinc') },
  { key: 'fe', cell: cellOf('fe2'), electrode: 'Fe', metal: 'Fe', ions: ['Fe^2+'], advanced: false, solution: L('FeSO₄-Lösung', 'FeSO₄ solution'), tint: 'paleGreen', name: L('Eisen', 'Iron') },
  { key: 'ni', cell: cellOf('ni'), electrode: 'Ni', metal: 'Ni', ions: ['Ni^2+'], advanced: false, solution: L('NiSO₄-Lösung', 'NiSO₄ solution'), tint: 'green', name: L('Nickel', 'Nickel') },
  { key: 'sn', cell: cellOf('sn'), electrode: 'Sn', metal: 'Sn', ions: ['Sn^2+'], advanced: false, solution: L('SnCl₂-Lösung', 'SnCl₂ solution'), tint: 'none', name: L('Zinn', 'Tin') },
  { key: 'pb', cell: cellOf('pb'), electrode: 'Pb', metal: 'Pb', ions: ['Pb^2+'], advanced: false, solution: L('Pb(NO₃)₂-Lösung', 'Pb(NO₃)₂ solution'), tint: 'none', name: L('Blei', 'Lead') },
  { key: 'h', cell: cellOf('h'), electrode: 'Pt', ions: ['H+'], gas: 'H2', advanced: true, solution: L('Salzsäure', 'hydrochloric acid'), tint: 'none', name: L('Wasserstoff (Pt)', 'Hydrogen (Pt)') },
  { key: 'sn4', cell: cellOf('sn4'), electrode: 'Pt', ions: ['Sn^4+', 'Sn^2+'], advanced: true, solution: L('SnCl₄/SnCl₂-Lösung', 'SnCl₄/SnCl₂ solution'), tint: 'none', name: L('Zinn(IV)/Zinn(II) (Pt)', 'Tin(IV)/tin(II) (Pt)') },
  { key: 'cu', cell: cellOf('cu'), electrode: 'Cu', metal: 'Cu', ions: ['Cu^2+'], advanced: false, solution: L('CuSO₄-Lösung', 'CuSO₄ solution'), tint: 'blue', name: L('Kupfer', 'Copper') },
  { key: 'fe3', cell: cellOf('fe3-fe2'), electrode: 'Pt', ions: ['Fe^3+', 'Fe^2+'], advanced: true, solution: L('FeCl₃/FeCl₂-Lösung', 'FeCl₃/FeCl₂ solution'), tint: 'yellow', name: L('Eisen(III)/Eisen(II) (Pt)', 'Iron(III)/iron(II) (Pt)') },
  { key: 'ag', cell: cellOf('ag'), electrode: 'Ag', metal: 'Ag', ions: ['Ag+'], advanced: false, solution: L('AgNO₃-Lösung', 'AgNO₃ solution'), tint: 'none', name: L('Silber', 'Silver') },
  { key: 'cl2', cell: cellOf('cl2'), electrode: 'Pt', ions: ['Cl-'], gas: 'Cl2', advanced: true, solution: L('KCl-Lösung', 'KCl solution'), tint: 'none', name: L('Chlor (Pt)', 'Chlorine (Pt)') },
];

const BY_KEY = new Map(HALF_CELL_OPTIONS.map((o) => [o.key, o]));

export function halfCellOption(key: string): HalfCellOption {
  return BY_KEY.get(key as HalfCellKey) ?? BY_KEY.get('zn')!;
}

/* ------------------------------------------------------------------ */
/* Aufbau einer Zelle                                                  */
/* ------------------------------------------------------------------ */

export type Side = 'left' | 'right';

export interface CompartmentSetup {
  option: HalfCellOption;
  /** Konzentration der Ionen in mol/L (bei Redoxpaaren gilt sie für beide Teilchen). */
  c: number;
  /** Volumen der Lösung in L. */
  V: number;
  /** Masse des Elektrodenmetalls in g (nur bei Metallelektroden). */
  mass: number;
}

export interface CellSetup {
  left: CompartmentSetup;
  right: CompartmentSetup;
  /** Temperatur in K. */
  T: number;
  /** Elektrodenfläche in cm² (beide gleich). */
  area: number;
  /** Salzbrücke eingesetzt? */
  bridge: boolean;
}

/** Innenwiderstand R_i in Ω: Salzbrücke plus Übergang an den Elektroden (∝ 1/Fläche). */
export const R_BRIDGE = 15;
export const R_ELECTRODES_10CM2 = 5;

export function internalResistance(setup: Pick<CellSetup, 'area' | 'bridge'>): number {
  if (!setup.bridge) return Infinity;
  return R_BRIDGE + (R_ELECTRODES_10CM2 * 10) / Math.max(0.5, setup.area);
}

/** Stoffmengen eines Halbzellenraums: gelöste Teilchen in mol, Metall in mol. */
export interface CompartmentState {
  n: Record<string, number>;
  metal: number;
}

export function initialCompartment(c: CompartmentSetup): CompartmentState {
  const n: Record<string, number> = {};
  for (const ion of c.option.ions) n[ion] = c.c * c.V;
  const M = c.option.metal ? molarMassOf(c.option.metal) : 0;
  return { n, metal: c.option.metal ? c.mass / M : 0 };
}

export function molarMassOf(symbol: string): number {
  return elementBySymbol(symbol)?.molarMass ?? NaN;
}

/** Konzentrationen der verfolgten Teilchen in mol/L. */
export function concentrations(state: CompartmentState, V: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(state.n)) out[k] = Math.max(0, v) / V;
  return out;
}

/** Elektrodenpotenzial E (V) der Halbzelle bei den aktuellen Konzentrationen. */
export function electrodePotential(option: HalfCellOption, conc: Record<string, number>, T = T_STANDARD): number {
  const acts: Record<string, number> = {};
  for (const ion of option.ions) acts[ion] = Math.max(conc[ion] ?? 0, 1e-300);
  return halfCellPotential(option.cell, acts, T);
}

/* ------------------------------------------------------------------ */
/* Zelle: Anode, Kathode, Reaktion                                     */
/* ------------------------------------------------------------------ */

export interface CellAnalysis {
  /** Potenziale links und rechts (V). */
  eLeft: number;
  eRight: number;
  /** Seite der Kathode (Reduktion, Pluspol). */
  cathode: Side;
  anode: Side;
  /** Leerlaufspannung |ΔE| in V. */
  U: number;
  /** Spannung, die ein Messgerät mit COM links und V rechts anzeigt: E(rechts) − E(links). */
  meterLeftToRight: number;
  reaction: GalvanicReaction;
  /** Standard-Zellspannung ΔE° (Kathode − Anode) in V. */
  dE0: number;
  /** ΔG = −z·F·ΔE in kJ/mol (aktuelle Konzentrationen) und ΔG° mit ΔE°. */
  dG: number;
  dG0: number;
  /** Gleichgewichtskonstante K aus ΔE°. */
  K: number;
  /** Reaktionsquotient Q der Gesamtreaktion bei den aktuellen Konzentrationen. */
  Q: number;
}

/**
 * Wertet die Zelle aus. Die Kathode ist die Halbzelle mit dem höheren
 * Potenzial; bei gleichem Potenzial (z. B. zweimal dieselbe Halbzelle unter
 * gleichen Bedingungen) gilt rechts als Kathode, U = 0.
 */
export function analyzeCell(
  left: HalfCellOption,
  right: HalfCellOption,
  concLeft: Record<string, number>,
  concRight: Record<string, number>,
  T = T_STANDARD,
): CellAnalysis {
  const eLeft = electrodePotential(left, concLeft, T);
  const eRight = electrodePotential(right, concRight, T);
  const cathode: Side = eRight >= eLeft ? 'right' : 'left';
  const anode: Side = cathode === 'right' ? 'left' : 'right';
  const cat = cathode === 'right' ? right : left;
  const an = cathode === 'right' ? left : right;
  const reaction = galvanicReaction(cat.cell, an.cell);
  const U = Math.abs(eRight - eLeft);
  const dE0 = reaction.dE0;
  const dG = (-reaction.z * FARADAY * U) / 1000;
  const dG0 = (-reaction.z * FARADAY * dE0) / 1000;
  const K = equilibriumConstantFromVoltage(dE0, reaction.z, T);
  // Q aus ΔE = ΔE° − RT/(zF)·ln Q
  const Q = Math.exp(((dE0 - U) * reaction.z * FARADAY) / (GAS_CONSTANT * T));
  return { eLeft, eRight, cathode, anode, U, meterLeftToRight: eRight - eLeft, reaction, dE0, dG, dG0, K, Q };
}

/** Zelldiagramm, z. B. „Zn | Zn²⁺ ‖ Cu²⁺ | Cu“ (Anode links, wie üblich). */
export function cellDiagram(anode: HalfCellOption, cathode: HalfCellOption): string {
  return `${halfDiagram(anode, 'anode')} ‖ ${halfDiagram(cathode, 'cathode')}`;
}

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };

/** „Cu^2+“ → „Cu²⁺“, „H2“ → „H₂“ (einfache Teilchen der Auswahl). */
export function speciesText(src: string): string {
  const [body, charge] = src.split('^');
  let out = '';
  for (const ch of body!) out += SUB[ch] ?? ch;
  if (charge !== undefined) for (const ch of charge) out += SUP[ch] ?? ch;
  else if (out.endsWith('+') || out.endsWith('-')) out = out.slice(0, -1) + SUP[out.slice(-1)]!;
  return out;
}

function halfDiagram(o: HalfCellOption, role: 'anode' | 'cathode'): string {
  const ions = o.ions.map(speciesText).join(', ');
  if (o.metal) return role === 'anode' ? `${o.metal} | ${ions}` : `${ions} | ${o.metal}`;
  const gas = o.gas ? speciesText(o.gas) : '';
  if (gas) return role === 'anode' ? `Pt | ${gas} | ${ions}` : `${ions} | ${gas} | Pt`;
  return role === 'anode' ? `Pt | ${ions}` : `${ions} | Pt`;
}

/* ------------------------------------------------------------------ */
/* Stoffbilanz je Elektron                                             */
/* ------------------------------------------------------------------ */

/** Änderung der Stoffmengen je mol übertragener Elektronen (aus der Halbgleichung). */
export interface PerElectron {
  ions: Record<string, number>;
  metal: number;
}

function perElectron(eq: Equation, z: number, option: HalfCellOption): PerElectron {
  const ions: Record<string, number> = {};
  let metal = 0;
  const add = (src: string, d: number) => {
    if (option.metal && src === option.metal) metal += d;
    else if (option.ions.includes(src)) ions[src] = (ions[src] ?? 0) + d;
  };
  for (const t of eq.reactants) if (!t.formula.electron) add(t.formula.source, -t.coefficient / z);
  for (const t of eq.products) if (!t.formula.electron) add(t.formula.source, t.coefficient / z);
  return { ions, metal };
}

/* ------------------------------------------------------------------ */
/* Betrieb (Entladung)                                                 */
/* ------------------------------------------------------------------ */

export interface RunState {
  /** Zeit in s. */
  t: number;
  /** übertragene Elektronen in mol. */
  ne: number;
  /** geflossene Ladung in C. */
  Q: number;
  /** abgegebene elektrische Energie (am Verbraucher und innen) in J. */
  W: number;
  /** Energie am Verbraucher in J. */
  Wload: number;
  /** Ende erreicht: Gleichgewicht oder Metall aufgebraucht. */
  done: 'running' | 'equilibrium' | 'metal';
}

export interface Cell {
  setup: CellSetup;
  /** Kathode/Anode werden beim Start festgelegt (die Zelle polt sich beim Entladen nie um). */
  cathode: Side;
  reaction: GalvanicReaction;
  perLeft: PerElectron;
  perRight: PerElectron;
  start: { left: CompartmentState; right: CompartmentState };
  /** Höchste Elektronenmenge, bis ein Reaktionspartner verbraucht ist (mol). */
  neMax: number;
  /** Was zuerst ausgeht: Teilchen (Quelle) oder Metall (Symbol) und Seite. */
  limiting: { side: Side; species: string; metal: boolean };
}

export function createCell(setup: CellSetup): Cell {
  const start = { left: initialCompartment(setup.left), right: initialCompartment(setup.right) };
  const a = analyzeCell(setup.left.option, setup.right.option, concentrations(start.left, setup.left.V), concentrations(start.right, setup.right.V), setup.T);
  const z = a.reaction.z;
  const catOpt = a.cathode === 'left' ? setup.left.option : setup.right.option;
  const anOpt = a.cathode === 'left' ? setup.right.option : setup.left.option;
  const perCat = perElectron(a.reaction.reduction, z, catOpt);
  const perAn = perElectron(a.reaction.oxidation, z, anOpt);
  const perLeft = a.cathode === 'left' ? perCat : perAn;
  const perRight = a.cathode === 'left' ? perAn : perCat;
  let neMax = Infinity;
  let limiting: Cell['limiting'] = { side: a.cathode, species: '', metal: false };
  for (const side of ['left', 'right'] as const) {
    const per = side === 'left' ? perLeft : perRight;
    const st = start[side];
    for (const [ion, d] of Object.entries(per.ions)) {
      if (d < 0) {
        const lim = (st.n[ion] ?? 0) / -d;
        if (lim < neMax) {
          neMax = lim;
          limiting = { side, species: ion, metal: false };
        }
      }
    }
    if (per.metal < 0) {
      const lim = st.metal / -per.metal;
      if (lim < neMax) {
        neMax = lim;
        const opt = side === 'left' ? setup.left.option : setup.right.option;
        limiting = { side, species: opt.metal ?? '', metal: true };
      }
    }
  }
  return { setup, cathode: a.cathode, reaction: a.reaction, perLeft, perRight, start, neMax, limiting };
}

/** Stoffmengen beider Halbzellen nach n_e übertragenen Elektronen. */
export function compartmentsAt(cell: Cell, ne: number): { left: CompartmentState; right: CompartmentState } {
  const at = (st: CompartmentState, per: PerElectron): CompartmentState => {
    const n: Record<string, number> = {};
    for (const [k, v] of Object.entries(st.n)) n[k] = Math.max(0, v + (per.ions[k] ?? 0) * ne);
    return { n, metal: Math.max(0, st.metal + per.metal * ne) };
  };
  return { left: at(cell.start.left, cell.perLeft), right: at(cell.start.right, cell.perRight) };
}

/** Leerlaufspannung (V, ≥ 0 in Entladerichtung) nach n_e übertragenen Elektronen. */
export function voltageAt(cell: Cell, ne: number): number {
  const { left, right } = compartmentsAt(cell, ne);
  const s = cell.setup;
  const eL = electrodePotential(s.left.option, concentrations(left, s.left.V), s.T);
  const eR = electrodePotential(s.right.option, concentrations(right, s.right.V), s.T);
  return Math.max(0, cell.cathode === 'right' ? eR - eL : eL - eR);
}

/** Leerlaufspannung, wenn alles umgesetzt ist, aber vom begrenzenden Teilchen noch x mol übrig sind. */
function voltageWithRest(cell: Cell, x: number): number {
  const { left, right } = compartmentsAt(cell, cell.neMax);
  const lim = cell.limiting.side === 'left' ? left : right;
  lim.n[cell.limiting.species] = x;
  const s = cell.setup;
  const eL = electrodePotential(s.left.option, concentrations(left, s.left.V), s.T);
  const eR = electrodePotential(s.right.option, concentrations(right, s.right.V), s.T);
  return cell.cathode === 'right' ? eR - eL : eL - eR;
}

/**
 * Endzustand der Entladung. Ist ein Elektrodenmetall zuerst aufgebraucht,
 * endet der Betrieb dort (Spannung noch > 0). Sonst stellt sich das
 * Gleichgewicht ein (U = 0): Vom begrenzenden Teilchen bleibt eine winzige
 * Restmenge, die die Bisektion über den Logarithmus findet (beim
 * Daniell-Element c(Cu²⁺) ≈ 10⁻³⁸ mol/L, weit unter jeder Messgrenze).
 * Werden nur Gase verbraucht, endet die Zelle nie (`gas`).
 */
export function finalElectrons(cell: Cell): { ne: number; reason: 'equilibrium' | 'metal' | 'gas'; rest: number } {
  if (!Number.isFinite(cell.neMax)) return { ne: Infinity, reason: 'gas', rest: NaN };
  if (voltageAt(cell, 0) <= 0) return { ne: 0, reason: 'equilibrium', rest: NaN };
  if (cell.limiting.metal) return { ne: cell.neMax, reason: 'metal', rest: 0 };
  const per = cell.limiting.side === 'left' ? cell.perLeft : cell.perRight;
  const d = -(per.ions[cell.limiting.species] ?? -1);
  const st = cell.limiting.side === 'left' ? cell.start.left : cell.start.right;
  let lo = -330;
  let hi = Math.log10(Math.max(1e-300, st.n[cell.limiting.species] ?? 1));
  if (voltageWithRest(cell, 10 ** lo) > 0) return { ne: cell.neMax, reason: 'equilibrium', rest: 0 };
  for (let i = 0; i < 120; i++) {
    const mid = (lo + hi) / 2;
    if (voltageWithRest(cell, 10 ** mid) > 0) hi = mid;
    else lo = mid;
  }
  const rest = 10 ** ((lo + hi) / 2);
  return { ne: cell.neMax - rest / d, reason: 'equilibrium', rest };
}

/** Stromstärke in A bei Lastwiderstand R (Ω) und n_e. */
export function currentAt(cell: Cell, ne: number, R: number): number {
  const Ri = internalResistance(cell.setup);
  if (!Number.isFinite(Ri) || !Number.isFinite(R)) return 0;
  if (ne >= cell.neMax) return 0;
  const U = voltageAt(cell, ne);
  return U > 0 ? U / (R + Ri) : 0;
}

/** Klemmenspannung (am Verbraucher) in V. */
export function terminalVoltage(cell: Cell, ne: number, R: number): number {
  if (!Number.isFinite(R)) return voltageAt(cell, ne);
  return currentAt(cell, ne, R) * R;
}

export function initialRun(): RunState {
  return { t: 0, ne: 0, Q: 0, W: 0, Wload: 0, done: 'running' };
}

/**
 * Betrieb um `dt` Sekunden weiterrechnen (RK4 in Teilschritten). Die
 * Schrittweite wird so begrenzt, dass je Schritt höchstens 2 % des noch
 * vorhandenen Vorrats umgesetzt werden: so bleibt das steile Ende der
 * Entladekurve genau.
 */
export function advance(cell: Cell, run: RunState, dt: number, R: number): RunState {
  if (run.done !== 'running') return run;
  const Ri = internalResistance(cell.setup);
  if (!Number.isFinite(Ri) || !Number.isFinite(R) || dt <= 0) return { ...run, t: run.t + Math.max(0, dt) };
  const rate = (ne: number) => currentAt(cell, ne, R) / FARADAY;
  let { t, ne, Q, W, Wload } = run;
  let left = dt;
  let guard = 0;
  while (left > 0 && guard++ < 20000) {
    const r0 = rate(ne);
    if (r0 <= 0) break;
    const remaining = cell.neMax - ne;
    let h = Math.min(left, (0.02 * remaining) / r0);
    if (h < dt * 1e-9) h = Math.min(left, dt * 1e-9);
    const k1 = r0;
    const k2 = rate(Math.min(cell.neMax, ne + (h / 2) * k1));
    const k3 = rate(Math.min(cell.neMax, ne + (h / 2) * k2));
    const k4 = rate(Math.min(cell.neMax, ne + h * k3));
    const dne = (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    const I = dne * FARADAY / h;
    const U = voltageAt(cell, ne);
    ne = Math.min(cell.neMax, ne + dne);
    Q += I * h;
    W += U * I * h;
    Wload += I * I * R * h;
    t += h;
    left -= h;
  }
  t += Math.max(0, left);
  let done: RunState['done'] = 'running';
  if (Number.isFinite(cell.neMax) && cell.neMax - ne <= cell.neMax * 1e-9) done = cell.limiting.metal ? 'metal' : 'equilibrium';
  else if (voltageAt(cell, ne) < 1e-4) done = 'equilibrium';
  return { t, ne, Q, W, Wload, done };
}

/* ------------------------------------------------------------------ */
/* Kleine Rechnungen für Anzeigen und Aufgaben                         */
/* ------------------------------------------------------------------ */

/** Massenänderung (g) eines Metalls bei geflossener Ladung Q (C) und Ladungszahl z. */
export function massChange(symbol: string, z: number, Q: number): number {
  return (molarMassOf(symbol) * Q) / (z * FARADAY);
}

/** Ladung in C, die n mol eines Teilchens mit z Elektronen entsprechen. */
export function chargeOfAmount(n: number, z: number): number {
  return chargeFor(n, z);
}

/**
 * Wie viele Elektronen (mol) müssten übergehen, bis eine Halbzelle ohne
 * Salzbrücke eine Gegenspannung von `U` aufbaut? Abschätzung: Becher als
 * Kugel mit Radius r (m), Kapazität C = 4π·ε₀·r, n = C·U/F.
 */
export const EPSILON_0 = 8.8541878128e-12;
export function chargeWithoutBridge(U: number, radius = 0.05): number {
  return (4 * Math.PI * EPSILON_0 * radius * U) / FARADAY;
}

/** Ionenwanderung in der Salzbrücke (KNO₃): je Elektron im Draht wandern t₊ K⁺ zur Kathode und t₋ NO₃⁻ zur Anode. */
export const TRANSFERENCE_K = 0.49;
export const TRANSFERENCE_NO3 = 0.51;

/** Verbraucher und ihr Widerstand (Ω); Messgerät mit 10 MΩ Innenwiderstand. */
export type LoadKind = 'meter' | 'resistor' | 'motor' | 'bulb' | 'open';
export const METER_RESISTANCE = 10e6;
export const MOTOR_RESISTANCE = 20;
/** Anlaufspannung des Solarmotors (V). */
export const MOTOR_START_VOLTAGE = 0.2;
export const BULB_RESISTANCE = 12;
/** Nennleistung der Glühlampe (W), bei der sie voll leuchtet. */
export const BULB_POWER = 0.5;

export function loadResistance(kind: LoadKind, R: number): number {
  switch (kind) {
    case 'meter':
      return METER_RESISTANCE;
    case 'motor':
      return MOTOR_RESISTANCE;
    case 'bulb':
      return BULB_RESISTANCE;
    case 'resistor':
      return R;
    default:
      return Infinity;
  }
}

/** Helligkeit 0–1 der Glühlampe aus der Leistung (sichtbar erst ab etwa 5 % der Nennleistung). */
export function bulbBrightness(P: number): number {
  const f = P / BULB_POWER;
  return f < 0.05 ? 0 : Math.min(1, (f - 0.05) / 0.95);
}

/** Drehzahl des Motors (Umdrehungen je Sekunde, angezeigt) aus der Klemmenspannung. */
export function motorSpeed(U: number): number {
  return U < MOTOR_START_VOLTAGE ? 0 : Math.min(8, (U - MOTOR_START_VOLTAGE) * 6);
}

/** Nernst-Faktor für die Anzeige: RT·ln10/F. */
export function nernstFactor(T = T_STANDARD): number {
  return (GAS_CONSTANT * T * Math.LN10) / FARADAY;
}

/** Größte Standardspannung unter allen Kombinationen der Auswahl (für Aufgaben). */
export function largestStandardVoltage(advanced: boolean): { anode: HalfCellKey; cathode: HalfCellKey; dE0: number } {
  const opts = HALF_CELL_OPTIONS.filter((o) => advanced || !o.advanced);
  let best = { anode: opts[0]!.key, cathode: opts[0]!.key, dE0: -Infinity };
  for (const a of opts) for (const c of opts) if (c.cell.E0 - a.cell.E0 > best.dE0) best = { anode: a.key, cathode: c.key, dE0: c.cell.E0 - a.cell.E0 };
  return best;
}
