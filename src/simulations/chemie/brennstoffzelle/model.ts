/**
 * Rechenlogik der Brennstoffzelle (Simulation Nr. 29).
 *
 * Thermodynamik, Kennlinie und Stoffströme kommen aus dem Kern
 * (`calc/fuelcell.ts`, `data/fuelcells.ts`). Hier stehen die Teile, die nur
 * diese Simulation braucht: Gleichungen mit Zuständen und Oxidationszahlen,
 * der Ablauf der Teilchen im Schnitt, Gaszufuhr, Energiebilanz,
 * Anwendungen für den Stapel und der Kreislauf aus Elektrolyse und
 * Brennstoffzelle im Schulversuch.
 */

import {
  carnotEfficiency,
  cellLosses,
  FARADAY,
  fuelCell,
  fuelEnergetics,
  FUEL_CELLS,
  heatPower,
  maxPowerPoint,
  polarizationCurve,
  molarVolume,
  stackFlows,
  thermodynamicEfficiency,
  thermoneutralVoltage,
  voltageEfficiency,
  type CellLosses,
  type FuelCellId,
  type GasConditions,
} from '../../../sim-core/chem';
import { L, type Lang, type Localized } from './util';

export { FUEL_CELLS, fuelCell, type FuelCellId };

/** Kurzname für Karten und Legenden. */
export const SHORT_NAME: Record<FuelCellId, Localized> = {
  pem: L('PEM-Zelle', 'PEM cell'),
  afc: L('Alkalische Zelle', 'Alkaline cell'),
  sofc: L('Festoxid-Zelle', 'Solid oxide cell'),
  dmfc: L('Direkt-Methanol-Zelle', 'Direct methanol cell'),
};

/** Molares Volumen bei 25 °C und 1,013 bar in L/mol (24,47). */
export const VM_25 = molarVolume(298.15, 101325);

/* ------------------------------------------------------------------ */
/* Gleichungen                                                         */
/* ------------------------------------------------------------------ */

export interface ReactionSet {
  /** Halbgleichung am Minuspol (Anode, Oxidation) – je Mol Brennstoff. */
  anode: string;
  /** Halbgleichung am Pluspol (Kathode, Reduktion) – so geschrieben, wie sie in der Schule steht. */
  cathode: string;
  /** Faktoren, mit denen beide Halbgleichungen zur Gesamtgleichung addiert werden. */
  factors: [number, number];
  overall: string;
}

/**
 * Elektrodenreaktionen mit Aggregatzuständen (Schreibweise formula.ts). In der
 * PEM- und Methanol-Zelle sind H⁺ und in der alkalischen Zelle OH⁻ im
 * Elektrolyten gelöst; O²⁻ wandert im Kristallgitter der Keramik (ohne Zustand).
 */
export const REACTIONS: Record<FuelCellId, ReactionSet> = {
  pem: { anode: 'H2(g) -> 2 H+(aq) + 2 e-', cathode: 'O2(g) + 4 H+(aq) + 4 e- -> 2 H2O(l)', factors: [2, 1], overall: '2 H2(g) + O2(g) -> 2 H2O(l)' },
  afc: {
    anode: 'H2(g) + 2 OH-(aq) -> 2 H2O(l) + 2 e-',
    cathode: 'O2(g) + 2 H2O(l) + 4 e- -> 4 OH-(aq)',
    factors: [2, 1],
    overall: '2 H2(g) + O2(g) -> 2 H2O(l)',
  },
  sofc: { anode: 'H2(g) + O^2- -> H2O(g) + 2 e-', cathode: 'O2(g) + 4 e- -> 2 O^2-', factors: [2, 1], overall: '2 H2(g) + O2(g) -> 2 H2O(g)' },
  dmfc: {
    anode: 'CH3OH(l) + H2O(l) -> CO2(g) + 6 H+(aq) + 6 e-',
    cathode: 'O2(g) + 4 H+(aq) + 4 e- -> 2 H2O(l)',
    factors: [2, 3],
    overall: '2 CH3OH(l) + 3 O2(g) -> 2 CO2(g) + 4 H2O(l)',
  },
};

/** Elektrolyse im Schulversuch (PEM-Elektrolyseur): Umkehrung der PEM-Zelle. */
export const ELECTROLYSIS: ReactionSet = {
  anode: '2 H2O(l) -> O2(g) + 4 H+(aq) + 4 e-',
  cathode: '2 H+(aq) + 2 e- -> H2(g)',
  factors: [1, 2],
  overall: '2 H2O(l) -> 2 H2(g) + O2(g)',
};

/** Änderungen der Oxidationszahlen (Element, vorher, nachher). */
export const OX_CHANGES: Record<FuelCellId, { anode: [string, string, string]; cathode: [string, string, string] }> = {
  pem: { anode: ['H', '0', '+I'], cathode: ['O', '0', '−II'] },
  afc: { anode: ['H', '0', '+I'], cathode: ['O', '0', '−II'] },
  sofc: { anode: ['H', '0', '+I'], cathode: ['O', '0', '−II'] },
  dmfc: { anode: ['C', '−II', '+IV'], cathode: ['O', '0', '−II'] },
};

export function oxText(id: FuelCellId, side: 'anode' | 'cathode', lang: Lang): string {
  const [el, a, b] = OX_CHANGES[id][side];
  return lang === 'de' ? `${el}: ${a} → ${b} (${side === 'anode' ? 'Oxidation' : 'Reduktion'})` : `${el}: ${a} → ${b} (${side === 'anode' ? 'oxidation' : 'reduction'})`;
}

/** Name des wandernden Ions. */
export function ionText(id: FuelCellId): string {
  return { pem: 'H⁺', afc: 'OH⁻', sofc: 'O²⁻', dmfc: 'H⁺' }[id];
}

/** Satz zur Ionenwanderung. */
export function ionNote(id: FuelCellId, lang: Lang): string {
  const f = fuelCell(id);
  const ion = ionText(id);
  const de = lang === 'de';
  return f.ionDirection === 1
    ? de
      ? `${ion} wandert durch die Membran vom Minuspol zum Pluspol.`
      : `${ion} moves through the membrane from the negative to the positive pole.`
    : de
      ? `${ion} wandert durch den Elektrolyten vom Pluspol zum Minuspol.`
      : `${ion} moves through the electrolyte from the positive to the negative pole.`;
}

/* ------------------------------------------------------------------ */
/* Bauteile                                                            */
/* ------------------------------------------------------------------ */

export type PartId = 'chanA' | 'gdlA' | 'catA' | 'electrolyte' | 'catC' | 'gdlC' | 'chanC' | 'plateA' | 'plateC' | 'load';
export const PART_IDS: readonly PartId[] = ['chanA', 'gdlA', 'catA', 'electrolyte', 'catC', 'gdlC', 'chanC', 'plateA', 'plateC', 'load'];

/** Lage der Schichten quer durch die Zelle (Anteil der Breite, Minuspol links). */
export const LAYERS: Record<Exclude<PartId, 'plateA' | 'plateC' | 'load'>, [number, number]> = {
  chanA: [0, 0.18],
  gdlA: [0.18, 0.27],
  catA: [0.27, 0.33],
  electrolyte: [0.33, 0.67],
  catC: [0.67, 0.73],
  gdlC: [0.73, 0.82],
  chanC: [0.82, 1],
};

export function partText(id: FuelCellId, part: PartId): { name: Localized; text: Localized } {
  const f = fuelCell(id);
  const fuelName = f.fuel === 'CH3OH(l)' ? L('Methanol-Lösung', 'methanol solution') : L('Wasserstoff', 'hydrogen');
  switch (part) {
    case 'chanA':
      return { name: L('Gaskanal (Minuspol)', 'Gas channel (negative pole)'), text: L(`Hier strömt ${fuelName.de} zu.`, `${fuelName.en[0]!.toUpperCase()}${fuelName.en.slice(1)} flows in here.`) };
    case 'gdlA':
    case 'gdlC':
      return {
        name: L('Gasdiffusionslage', 'Gas diffusion layer'),
        text: L('Poröses Kohlenstoffpapier: verteilt das Gas und leitet die Elektronen.', 'Porous carbon paper: spreads the gas and conducts the electrons.'),
      };
    case 'catA':
      return {
        name: L('Katalysator an der Anode', 'Catalyst at the anode'),
        text:
          id === 'sofc'
            ? L('Nickel-Keramik: Hier wird Wasserstoff oxidiert.', 'Nickel ceramic: hydrogen is oxidised here.')
            : L('Feine Platinkörner: Hier gibt der Brennstoff Elektronen ab (Oxidation).', 'Fine platinum grains: here the fuel gives off electrons (oxidation).'),
      };
    case 'catC':
      return {
        name: L('Katalysator an der Kathode', 'Catalyst at the cathode'),
        text:
          id === 'sofc'
            ? L('Perowskit-Keramik: Hier nimmt Sauerstoff Elektronen auf.', 'Perovskite ceramic: oxygen takes up electrons here.')
            : L('Platinkörner: Hier nimmt Sauerstoff Elektronen auf (Reduktion).', 'Platinum grains: oxygen takes up electrons here (reduction).'),
      };
    case 'electrolyte':
      return {
        name: id === 'afc' ? L('Elektrolyt (Kalilauge)', 'Electrolyte (KOH solution)') : id === 'sofc' ? L('Elektrolyt (Keramik)', 'Electrolyte (ceramic)') : L('Membran', 'Membrane'),
        text: L(`Lässt nur ${ionText(id)} durch, keine Elektronen und kein Gas.`, `Lets only ${ionText(id)} through, no electrons and no gas.`),
      };
    case 'chanC':
      return { name: L('Gaskanal (Pluspol)', 'Gas channel (positive pole)'), text: L('Hier strömt Luft zu; genutzt wird nur der Sauerstoff.', 'Air flows in here; only the oxygen is used.') };
    case 'plateA':
      return {
        name: L('Minuspol', 'Negative pole'),
        text: L('Platte mit Gaskanälen; von hier fließen die Elektronen in den Draht.', 'Plate with gas channels; electrons flow from here into the wire.'),
      };
    case 'plateC':
      return { name: L('Pluspol', 'Positive pole'), text: L('Hier kommen die Elektronen aus dem Draht an.', 'Here the electrons arrive from the wire.') };
    case 'load':
      return { name: L('Verbraucher', 'Load'), text: L('Die Elektronen geben hier Energie ab.', 'The electrons release energy here.') };
  }
}

/* ------------------------------------------------------------------ */
/* Teilchen im Schnitt                                                 */
/* ------------------------------------------------------------------ */

export type ParticleKind = 'h2' | 'o2' | 'h2o' | 'hplus' | 'oh' | 'o2m' | 'e' | 'meoh' | 'co2' | 'n2';

export interface Particle {
  kind: ParticleKind;
  /** Quer durch die Zelle (0 = Gaskanal Minuspol, 1 = Gaskanal Pluspol). */
  u: number;
  /** Höhe innerhalb der Zeile (−0,5 … 0,5). */
  v: number;
  /** Elektron im äußeren Draht: Anteil des Weges (sonst undefined). */
  wire?: number;
  /** Deckkraft (Ein- und Ausblenden am Rand des Zyklus). */
  alpha: number;
}

/** Atome und Ladung jeder Teilchensorte (für den Erhaltungstest). */
export const PARTICLE_INFO: Record<ParticleKind, { H: number; O: number; C: number; charge: number }> = {
  h2: { H: 2, O: 0, C: 0, charge: 0 },
  o2: { H: 0, O: 2, C: 0, charge: 0 },
  h2o: { H: 2, O: 1, C: 0, charge: 0 },
  hplus: { H: 1, O: 0, C: 0, charge: 1 },
  oh: { H: 1, O: 1, C: 0, charge: -1 },
  o2m: { H: 0, O: 1, C: 0, charge: -2 },
  e: { H: 0, O: 0, C: 0, charge: -1 },
  meoh: { H: 4, O: 1, C: 1, charge: 0 },
  co2: { H: 0, O: 2, C: 1, charge: 0 },
  n2: { H: 0, O: 0, C: 0, charge: 0 },
};

/** Zeitpunkte im Zyklus: Reaktion an der Anode und an der Kathode. */
export const T_ANODE = 0.25;
export const T_CATHODE = 0.6;

const mid = (k: keyof typeof LAYERS) => (LAYERS[k][0] + LAYERS[k][1]) / 2;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** Anteil von s zwischen a und b (0 … 1). */
const seg = (s: number, a: number, b: number) => clamp01((s - a) / (b - a));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
/** Weich ein- und ausblenden. */
const fade = (s: number) => Math.min(1, s / 0.06, (1 - s) / 0.06);

/** Senkrechte Versätze für n Teilchen in einer Gruppe. */
function spread(n: number, i: number, width = 0.5): number {
  return n <= 1 ? 0 : -width / 2 + (width * i) / (n - 1);
}

/** Elektronen: Katalysator → Draht → Katalysator (z Stück). */
function electrons(n: number, s: number, out: Particle[]): void {
  const a = mid('catA');
  const c = mid('catC');
  for (let i = 0; i < n; i++) {
    const v = spread(n, i, 0.6);
    // kleine Staffelung, damit die Elektronen im Draht eine Kette bilden
    const lag = (i / n) * 0.06;
    const s0 = T_ANODE + lag;
    const s1 = T_CATHODE - 0.06 + lag;
    if (s < T_ANODE || s >= T_CATHODE) continue;
    if (s < s0 + 0.05) out.push({ kind: 'e', u: mix(a, LAYERS.gdlA[0], seg(s, T_ANODE, s0 + 0.05)), v, alpha: 1 });
    else if (s < s1) out.push({ kind: 'e', u: 0, v, wire: seg(s, s0 + 0.05, s1), alpha: 1 });
    else out.push({ kind: 'e', u: mix(LAYERS.gdlC[1], c, seg(s, s1, T_CATHODE)), v, alpha: 1 });
  }
}

/**
 * Alle Teilchen einer Zeile zum Zeitpunkt s des Zyklus (0 … 1). Ein Zyklus
 * ist ein Formelumsatz der Gesamtgleichung (2 H₂ + O₂ bzw. 2 CH₃OH + 3 O₂).
 * Atome und Ladungen bleiben zu jedem Zeitpunkt erhalten (Test).
 */
export function cycleParticles(id: FuelCellId, s: number): Particle[] {
  s = ((s % 1) + 1) % 1;
  const out: Particle[] = [];
  const a = mid('catA');
  const c = mid('catC');
  const al = fade(s);
  if (id === 'pem' || id === 'dmfc') {
    const meoh = id === 'dmfc';
    // Brennstoff strömt an die Anode
    if (s < T_ANODE) {
      const f = seg(s, 0, T_ANODE);
      if (meoh) {
        for (let i = 0; i < 2; i++) out.push({ kind: 'meoh', u: mix(0.07, a - 0.02, f), v: spread(2, i, 0.55), alpha: al });
        for (let i = 0; i < 2; i++) out.push({ kind: 'h2o', u: mix(0.12, a - 0.02, f), v: spread(2, i, 0.55) + 0.14, alpha: al });
      } else for (let i = 0; i < 2; i++) out.push({ kind: 'h2', u: mix(0.07, a - 0.02, f), v: spread(2, i, 0.5), alpha: al });
    } else if (meoh) {
      // CO₂ verlässt die Anode als Gas
      const f = seg(s, T_ANODE, 1);
      for (let i = 0; i < 2; i++) out.push({ kind: 'co2', u: mix(a - 0.03, 0.06, Math.min(1, f * 1.6)), v: spread(2, i, 0.5) + f * 0.25, alpha: al });
    }
    // H⁺ durch die Membran
    const nH = meoh ? 12 : 4;
    if (s >= T_ANODE && s < T_CATHODE) {
      const f = seg(s, T_ANODE, T_CATHODE);
      for (let i = 0; i < nH; i++) out.push({ kind: 'hplus', u: mix(a, c, f), v: spread(nH, i, 0.7), alpha: 1 });
    }
    electrons(nH, s, out);
    // Sauerstoff kommt an die Kathode, Stickstoff strömt vorbei
    const nO = meoh ? 3 : 1;
    if (s < T_CATHODE) {
      const f = seg(s, 0.15, T_CATHODE);
      for (let i = 0; i < nO; i++) out.push({ kind: 'o2', u: mix(0.93, c + 0.02, f), v: spread(nO, i, 0.6), alpha: al });
    }
    out.push({ kind: 'n2', u: 0.9, v: ((s * 1.4) % 1) - 0.5, alpha: 0.85 * al });
    // Wasser verlässt die Kathode
    if (s >= T_CATHODE) {
      const f = seg(s, T_CATHODE, 1);
      const nW = 2 * nO;
      for (let i = 0; i < nW; i++) out.push({ kind: 'h2o', u: mix(c + 0.02, 0.92, Math.min(1, f * 1.5)), v: spread(nW, i, 0.55) + f * 0.3, alpha: al });
    }
    return out;
  }
  // Alkalische und Festoxid-Zelle: Das Anion kommt vom Pluspol
  const anion: ParticleKind = id === 'afc' ? 'oh' : 'o2m';
  const nA = id === 'afc' ? 4 : 2;
  if (s < T_ANODE) {
    const f = seg(s, 0, T_ANODE);
    for (let i = 0; i < 2; i++) out.push({ kind: 'h2', u: mix(0.07, a - 0.02, f), v: spread(2, i, 0.5), alpha: al });
    // Anionen warten an der Anode (aus dem vorigen Zyklus)
    for (let i = 0; i < nA; i++) out.push({ kind: anion, u: a + 0.02, v: spread(nA, i, 0.7), alpha: 1 });
  } else {
    // Wasser entsteht an der Anode; bei der AFC wandern 2 H₂O zur Kathode zurück
    const f = seg(s, T_ANODE, 1);
    for (let i = 0; i < 2; i++) out.push({ kind: 'h2o', u: mix(a - 0.02, 0.08, Math.min(1, f * 1.5)), v: spread(2, i, 0.5) + f * 0.3, alpha: al });
    if (id === 'afc' && s < T_CATHODE) {
      const g = seg(s, T_ANODE, T_CATHODE);
      for (let i = 0; i < 2; i++) out.push({ kind: 'h2o', u: mix(a + 0.03, c - 0.03, g), v: spread(2, i, 0.4) + 0.2, alpha: 1 });
    }
  }
  electrons(4, s, out);
  if (s < T_CATHODE) {
    const f = seg(s, 0.15, T_CATHODE);
    out.push({ kind: 'o2', u: mix(0.93, c + 0.02, f), v: 0, alpha: al });
  } else {
    // neue Anionen wandern zum Minuspol
    const f = seg(s, T_CATHODE, 1);
    for (let i = 0; i < nA; i++) out.push({ kind: anion, u: mix(c - 0.02, a + 0.02, f), v: spread(nA, i, 0.7), alpha: 1 });
  }
  out.push({ kind: 'n2', u: 0.9, v: ((s * 1.4) % 1) - 0.5, alpha: 0.85 * al });
  return out;
}

/** Atome und Ladungen einer Teilchenliste (ohne N₂, der nicht reagiert). */
export function particleBalance(list: readonly Particle[]): { H: number; O: number; C: number; charge: number } {
  const sum = { H: 0, O: 0, C: 0, charge: 0 };
  for (const p of list) {
    const i = PARTICLE_INFO[p.kind];
    sum.H += i.H;
    sum.O += i.O;
    sum.C += i.C;
    sum.charge += i.charge;
  }
  return sum;
}

/* ------------------------------------------------------------------ */
/* Gaszufuhr                                                           */
/* ------------------------------------------------------------------ */

/** Zeitkonstanten (s, Animationszeit): Gas strömt nach bzw. wird aufgebraucht. */
export const SUPPLY_FILL = 0.6;
export const SUPPLY_DRAIN = 1.5;

/** Füllstand der Gaskanäle (0 … 1) nach dt Sekunden. */
export function supplyStep(level: number, on: boolean, dt: number): number {
  return on ? 1 - (1 - level) * Math.exp(-dt / SUPPLY_FILL) : level * Math.exp(-dt / SUPPLY_DRAIN);
}

/* ------------------------------------------------------------------ */
/* Arbeitspunkt und Kennlinie                                          */
/* ------------------------------------------------------------------ */

/** Temperatur in den sinnvollen Bereich des Zelltyps legen. */
export function clampTemperature(id: FuelCellId, T: number): number {
  const [a, b] = fuelCell(id).temperatureRange;
  return Math.max(a, Math.min(b, T));
}

export function conditions(id: FuelCellId, T: number, pressure = 1, air = true): GasConditions {
  return { temperature: clampTemperature(id, T), pressure, air };
}

export interface OperatingPoint extends CellLosses {
  P: number;
  /** Spannungswirkungsgrad bezogen auf den Brennwert (flüssiges Wasser). */
  etaHHV: number;
  /** … auf den Heizwert (gasförmiges Wasser). */
  etaLHV: number;
  /** Wärmeleistungsdichte (Brennwert) in W/cm². */
  heat: number;
}

export function operatingPoint(id: FuelCellId, j: number, c: GasConditions): OperatingPoint {
  const l = cellLosses(id, j, c);
  return { ...l, P: l.U * l.j, etaHHV: voltageEfficiency(id, l.U), etaLHV: voltageEfficiency(id, l.U, true), heat: heatPower(id, l.U, l.j) };
}

/** Größte sinnvolle Stromdichte (Grenzstrom) für den Regler. */
export function maxCurrentDensity(id: FuelCellId, c: GasConditions): number {
  const pts = maxPowerPoint(id, c);
  // Nicht über den Grenzstrom hinaus: letzter Punkt der Kennlinie mit positiver Spannung
  const curve = polarizationCurve(id, c);
  const end = curve.filter((q) => q.U > 0.005).pop()?.j ?? pts.j * 1.4;
  return Math.max(Math.min(pts.j * 1.4, end), 0.2);
}

/* ------------------------------------------------------------------ */
/* Energiebilanz                                                       */
/* ------------------------------------------------------------------ */

export type Basis = 'hhv' | 'lhv';

export interface EnergyBalance {
  /** Beträge je Mol Brennstoff in kJ/mol. */
  dH: number;
  dG: number;
  TdS: number;
  /** Elektrisch genutzt am Arbeitspunkt (z·F·U). */
  electric: number;
  /** Wärme am Arbeitspunkt (|ΔH| − elektrisch). */
  heat: number;
  /** Größter Wirkungsgrad ΔG/ΔH. */
  etaMax: number;
  /** Wirkungsgrad am Arbeitspunkt. */
  eta: number;
  waterGas: boolean;
}

/**
 * Energiebilanz je Mol Brennstoff bei der Temperatur T (°C) und der
 * Zellspannung U (V). Über 100 °C wird immer mit gasförmigem Wasser
 * gerechnet; darunter wählt `basis` zwischen Brennwert und Heizwert.
 */
export function energyBalance(id: FuelCellId, T: number, basis: Basis, U: number): EnergyBalance {
  const waterGas = T >= 100 || basis === 'lhv';
  const e = fuelEnergetics(id, T, waterGas);
  const dH = -e.dH;
  const dG = -e.dG;
  const electric = Math.min(dG, (fuelCell(id).z * FARADAY * Math.max(0, U)) / 1000);
  return { dH, dG, TdS: dH - dG, electric, heat: dH - electric, etaMax: dG / dH, eta: electric / dH, waterGas };
}

/** Punkte für den Wirkungsgrad gegen die Temperatur (Brennstoffzelle und Carnot). */
export function efficiencyCurves(id: FuelCellId, from = 25, to = 1100, step = 5): { T: number; fc: number; carnot: number }[] {
  const out: { T: number; fc: number; carnot: number }[] = [];
  for (let T = from; T <= to + 1e-9; T += step) out.push({ T, fc: thermodynamicEfficiency(id, T, true), carnot: carnotEfficiency(T) });
  return out;
}

/** Größter Wirkungsgrad einer Wärmekraftmaschine im Alltag: etwa 60 % des Carnot-Werts (Richtwert). */
export const REAL_ENGINE_FACTOR = 0.6;

/* ------------------------------------------------------------------ */
/* Stapel und Anwendungen                                              */
/* ------------------------------------------------------------------ */

export type AppId = 'school' | 'backup' | 'home' | 'car' | 'bus';

export interface Application {
  id: AppId;
  name: Localized;
  /** Zellen, Fläche je Zelle (cm²), Strom (A), Wasserstoff im Tank (kg). Richtwerte. */
  cells: number;
  area: number;
  current: number;
  tank: number;
  image: string;
  note: Localized;
}

export const APPLICATIONS: readonly Application[] = [
  {
    id: 'school',
    name: L('Schulversuch', 'School experiment'),
    cells: 1,
    area: 4,
    current: 0.3,
    tank: 0.0000025,
    image: 'kit',
    note: L('Gasspeicher mit etwa 30 mL Wasserstoff aus dem Elektrolyseur.', 'Gas store with about 30 mL of hydrogen from the electrolyser.'),
  },
  {
    id: 'backup',
    name: L('Notstrom (Funkmast)', 'Backup power (radio mast)'),
    cells: 48,
    area: 100,
    current: 40,
    tank: 4,
    image: 'backup',
    note: L('Springt ein, wenn das Netz ausfällt; Wasserstoff aus Druckflaschen.', 'Steps in when the grid fails; hydrogen from pressure cylinders.'),
  },
  {
    id: 'home',
    name: L('Hausheizung', 'Home heating'),
    cells: 60,
    area: 80,
    current: 25,
    tank: 0,
    image: 'home',
    note: L(
      'Liefert Strom und Wärme; den Wasserstoff gewinnt sie meist aus Erdgas im Gerät (Reformer).',
      'Delivers electricity and heat; it usually makes the hydrogen from natural gas inside the unit (reformer).',
    ),
  },
  {
    id: 'car',
    name: L('Auto', 'Car'),
    cells: 330,
    area: 300,
    current: 300,
    tank: 5.6,
    image: 'car',
    note: L('Etwa 5–6 kg Wasserstoff bei 700 bar im Tank.', 'About 5–6 kg of hydrogen at 700 bar in the tank.'),
  },
  {
    id: 'bus',
    name: L('Linienbus', 'City bus'),
    cells: 400,
    area: 400,
    current: 350,
    tank: 35,
    image: 'bus',
    note: L('Mehrere Tanks auf dem Dach, etwa 35 kg bei 350 bar.', 'Several tanks on the roof, about 35 kg at 350 bar.'),
  },
];

export function application(id: string): Application {
  return APPLICATIONS.find((a) => a.id === id) ?? APPLICATIONS[0]!;
}

/** Molare Masse von H₂ und CH₃OH in g/mol. */
export const FUEL_MOLAR_MASS: Record<FuelCellId, number> = { pem: 2.016, afc: 2.016, sofc: 2.016, dmfc: 32.042 };
export const WATER_MOLAR_MASS = 18.015;

export interface StackState {
  j: number;
  cellU: number;
  U: number;
  P: number;
  /** Brennstoff in mol/s und g/h. */
  fuelMol: number;
  fuelGH: number;
  /** Wasserstoff in L/min bei 25 °C (nur Gas). */
  fuelLMin: number;
  oxygenMol: number;
  airLMin: number;
  waterGH: number;
  co2Mol: number;
  /** Laufzeit mit dem Tank in h (Infinity ohne Verbrauch). */
  runtime: number;
  /** Wärmeleistung (Brennwert) in W. */
  heat: number;
  overLimit: boolean;
}

export function stackState(id: FuelCellId, cells: number, area: number, current: number, tankKg: number, c: GasConditions): StackState {
  const j = current / Math.max(area, 1e-9);
  const l = cellLosses(id, j, c);
  const fl = stackFlows(id, current, cells);
  const fuelGH = fl.fuel * FUEL_MOLAR_MASS[id] * 3600;
  const P = cells * l.U * current;
  return {
    j,
    cellU: l.U,
    U: cells * l.U,
    P,
    fuelMol: fl.fuel,
    fuelGH,
    fuelLMin: fuelCell(id).fuel === 'H2(g)' ? fl.fuel * VM_25 * 60 : 0,
    oxygenMol: fl.oxygen,
    airLMin: fl.air * VM_25 * 60,
    waterGH: fl.water * WATER_MOLAR_MASS * 3600,
    co2Mol: fl.co2,
    runtime: fuelGH > 0 ? (tankKg * 1000) / fuelGH : Infinity,
    heat: Math.max(0, thermoneutralVoltage(id) - l.U) * current * cells,
    overLimit: l.U <= 0,
  };
}

/** Zellen in Reihe für eine Zielspannung bei der Zellspannung U. */
export function cellsFor(target: number, cellU: number): number {
  return Math.ceil(target / Math.max(cellU, 1e-9) - 1e-9);
}

/* ------------------------------------------------------------------ */
/* Kreislauf: Elektrolyseur – Gasspeicher – Brennstoffzelle             */
/* ------------------------------------------------------------------ */

/** Schulversuch (Richtwerte): Speicher, Ströme und Spannungen. */
export const KIT = {
  /** Fassungsvermögen des Wasserstoffspeichers in mL (Sauerstoff: gleich groß, füllt sich halb). */
  storeML: 30,
  /** Strom des Elektrolyseurs bei voller Sonne in A. */
  electrolysisCurrent: 0.6,
  /** Spannung am Elektrolyseur in V. */
  electrolysisVoltage: 1.8,
  /** Strom der Brennstoffzelle mit dem Ventilator in A. */
  fuelCellCurrent: 0.3,
  /** Fläche der Brennstoffzelle in cm². */
  area: 4,
  /** Raumtemperatur in °C. */
  temperature: 25,
};

export type CyclePhase = 'store' | 'use';

export interface CycleState {
  /** Zeit in s. */
  t: number;
  /** Gasvolumina in mL (25 °C, 1,013 bar). */
  h2: number;
  o2: number;
  /** Energie hinein (Elektrolyse) und heraus (Brennstoffzelle) in J. */
  energyIn: number;
  energyOut: number;
  /** Strom und Spannung im Moment. */
  current: number;
  voltage: number;
}

/** mL Gas je Coulomb für z Elektronen je Molekül. */
export const mlPerCoulomb = (z: number): number => (VM_25 * 1000) / (z * FARADAY);

export function startCycle(h2 = 0): CycleState {
  return { t: 0, h2, o2: h2 / 2, energyIn: 0, energyOut: 0, current: 0, voltage: 0 };
}

/** Voller Speicher, als wäre er eben mit dem Elektrolyseur gefüllt worden. */
export function fullStore(): CycleState {
  const q = KIT.storeML / mlPerCoulomb(2);
  return { ...startCycle(KIT.storeML), energyIn: KIT.electrolysisVoltage * q };
}

/** Spannung der Schul-Brennstoffzelle beim Strom I (A). */
export function kitFuelCellVoltage(current: number): number {
  return operatingPoint('pem', current / KIT.area, conditions('pem', KIT.temperature, 1, true)).U;
}

/**
 * Ein Zeitschritt dt (s) im Kreislauf: Speichern mit Sonne (Anteil 0 … 1)
 * oder Nutzen mit dem Ventilator. Der Speicher läuft nicht über und nicht leer.
 */
export function stepCycle(s: CycleState, phase: CyclePhase, sun: number, dt: number): CycleState {
  if (phase === 'store') {
    const I = KIT.electrolysisCurrent * Math.max(0, Math.min(1, sun));
    const room = Math.max(0, KIT.storeML - s.h2);
    const tMax = I > 0 ? room / (I * mlPerCoulomb(2)) : 0;
    const used = Math.min(dt, tMax);
    const q = I * used;
    return {
      t: s.t + dt,
      h2: s.h2 + q * mlPerCoulomb(2),
      o2: s.o2 + q * mlPerCoulomb(4),
      energyIn: s.energyIn + KIT.electrolysisVoltage * q,
      energyOut: s.energyOut,
      current: used > 0 ? I : 0,
      voltage: used > 0 ? KIT.electrolysisVoltage : 0,
    };
  }
  const I = KIT.fuelCellCurrent;
  const U = kitFuelCellVoltage(I);
  const tMax = s.h2 / (I * mlPerCoulomb(2));
  const used = Math.min(dt, tMax);
  const q = I * used;
  return {
    t: s.t + dt,
    h2: Math.max(0, s.h2 - q * mlPerCoulomb(2)),
    o2: Math.max(0, s.o2 - q * mlPerCoulomb(4)),
    energyIn: s.energyIn,
    energyOut: s.energyOut + U * q,
    current: used > 0 ? I : 0,
    voltage: used > 0 ? U : 0,
  };
}

/** Zeit (s), bis der Speicher voll (Speichern) bzw. leer (Nutzen) ist. */
export function cycleDuration(phase: CyclePhase, sun: number, h2 = phase === 'store' ? 0 : KIT.storeML): number {
  if (phase === 'store') {
    const I = KIT.electrolysisCurrent * sun;
    return I > 0 ? (KIT.storeML - h2) / (I * mlPerCoulomb(2)) : Infinity;
  }
  return h2 / (KIT.fuelCellCurrent * mlPerCoulomb(2));
}

/** Wirkungsgrad der Kette Strom → Wasserstoff → Strom (Faraday-Wirkungsgrad 100 %). */
export function roundTripEfficiency(): number {
  return kitFuelCellVoltage(KIT.fuelCellCurrent) / KIT.electrolysisVoltage;
}

/** Richtwerte für die Kette im Großen (Elektrolyseur, Brennstoffzelle, Akku). */
export const CHAIN = { electrolyser: 0.7, fuelCell: 0.5, battery: 0.9 };

/* ------------------------------------------------------------------ */
/* Stofffarben (Hex nur hier, wie bei den Aggregatzuständen)           */
/* ------------------------------------------------------------------ */

export const SUBSTANCE_COLORS = {
  hydrogen: '#e9eef5',
  oxygen: '#e0483e',
  nitrogen: '#8fa3bf',
  water: '#3b8fd9',
  carbon: '#3a3a3c',
  methanol: '#c9a2d8',
  platinum: '#a9adb3',
  carbonPaper: '#4a4f57',
  membrane: '#e6d79a',
  koh: '#cfe6f2',
  ceramic: '#efe2cf',
  graphitePlate: '#5d636c',
  steelPlate: '#9aa3ad',
};
