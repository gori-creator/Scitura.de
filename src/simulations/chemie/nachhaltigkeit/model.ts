/**
 * Rechenlogik „Nachhaltigkeit und Energiebilanz“ (Nr. 94, Welle 6, schlank):
 * zwei Herstellungswege je Produkt (Energie und CO₂ je kg), Atomökonomie und
 * E-Faktor, Energiebilanz mit Mindestbedarf aus Reaktionsenthalpien.
 *
 * Die Werte der Wege sind Modellwerte in der Größenordnung veröffentlichter
 * Ökobilanzen (PlasticsEurope, International Aluminium Institute, IEA 2021).
 * Prüfwerte von Hand im Steckbrief `docs/chemie/steckbriefe/nachhaltigkeit.md`.
 */
import { checkBalance, molarMass, parseEquation, THERMO, type Equation } from '../../../sim-core/chem';

export interface Localized {
  de: string;
  en: string;
}

const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Wege vergleichen                                                    */
/* ------------------------------------------------------------------ */

export type ProductId = 'pet' | 'alu' | 'nh3';

export interface Route {
  id: string;
  name: Localized;
  /** Rohstoff in Kurzform */
  source: Localized;
  /** Energiebedarf in MJ je kg Produkt */
  energy: number;
  /** CO₂ in kg je kg Produkt (bei Strom-Wegen ohne Strom) */
  co2: number;
  /** Strombedarf in kWh je kg (nur grüner Ammoniak; CO₂ hängt am Strommix) */
  electricity?: number;
  /** erneuerbar bzw. aus Altmaterial */
  green: boolean;
}

export interface Product {
  id: ProductId;
  name: Localized;
  /** Masse eines Stücks in kg (Flasche, Dose, Ammoniak für 1 kg Dünger-Stickstoff) */
  pieceKg: number;
  piece: Localized;
  routes: [Route, Route];
  /** Regler: Recyclinganteil (Mischung) oder Strom-CO₂ */
  slider: 'mix' | 'grid';
}

/** Ammoniak je kg Stickstoff: M(NH₃)/M(N) */
export const NH3_PER_N = molarMass('NH3') / molarMass('N');

export const PRODUCTS: Record<ProductId, Product> = {
  pet: {
    id: 'pet',
    name: L('PET für Getränkeflaschen', 'PET for drinks bottles'),
    pieceKg: 0.025,
    piece: L('eine Flasche (25 g)', 'one bottle (25 g)'),
    slider: 'mix',
    routes: [
      { id: 'neu', name: L('neu aus Erdöl', 'new from crude oil'), source: L('Erdöl und Erdgas', 'crude oil and natural gas'), energy: 80, co2: 2.2, green: false },
      { id: 'rec', name: L('recycelt', 'recycled'), source: L('gesammelte Altflaschen', 'collected used bottles'), energy: 25, co2: 0.6, green: true },
    ],
  },
  alu: {
    id: 'alu',
    name: L('Aluminium', 'Aluminium'),
    pieceKg: 0.013,
    piece: L('eine Getränkedose (13 g)', 'one drinks can (13 g)'),
    slider: 'mix',
    routes: [
      { id: 'prim', name: L('primär aus Bauxit', 'primary from bauxite'), source: L('Bauxit, Strom für die Elektrolyse', 'bauxite, electricity for electrolysis'), energy: 170, co2: 10, green: false },
      { id: 'rec', name: L('recycelt', 'recycled'), source: L('Altmetall (Dosen, Schrott)', 'scrap (cans, scrap metal)'), energy: 10, co2: 0.6, green: true },
    ],
  },
  nh3: {
    id: 'nh3',
    name: L('Ammoniak', 'Ammonia'),
    pieceKg: NH3_PER_N,
    piece: L('Ammoniak für 1 kg Stickstoff im Dünger', 'ammonia for 1 kg of nitrogen in fertiliser'),
    slider: 'grid',
    routes: [
      { id: 'grau', name: L('grau (aus Erdgas)', 'grey (from natural gas)'), source: L('Erdgas, Luft', 'natural gas, air'), energy: 32, co2: 1.8, green: false },
      { id: 'gruen', name: L('grün (Wasserstoff aus Elektrolyse)', 'green (hydrogen from electrolysis)'), source: L('Wasser, Luft, Strom', 'water, air, electricity'), energy: 37.8, co2: 0, electricity: 10.5, green: true },
    ],
  },
};

export const PRODUCT_IDS: readonly ProductId[] = ['pet', 'alu', 'nh3'];

/** 1 kWh = 3,6 MJ */
export const MJ_PER_KWH = 3.6;

/** Markierungen am Strom-Regler in g CO₂ je kWh */
export const GRID_MARKS: readonly { g: number; name: Localized }[] = [
  { g: 10, name: L('Wind', 'wind') },
  { g: 40, name: L('Sonne', 'solar') },
  { g: 380, name: L('Strommix (DE, etwa)', 'grid mix (DE, approx.)') },
  { g: 800, name: L('Kohle', 'coal') },
];

/** Energie und CO₂ eines Wegs; Strom-CO₂ in g/kWh */
export function routeValues(r: Route, gridG: number): { energy: number; co2: number } {
  const co2 = r.co2 + (r.electricity ?? 0) * (gridG / 1000);
  return { energy: r.energy, co2 };
}

/** Mischung aus neuem und recyceltem Material: Anteil recycelt 0 … 1 */
export function mixValues(p: Product, recycled: number): { energy: number; co2: number } {
  const [a, b] = p.routes;
  return { energy: (1 - recycled) * a.energy + recycled * b.energy, co2: (1 - recycled) * a.co2 + recycled * b.co2 };
}

/** Ersparnis von Weg B gegenüber Weg A in Prozent (Energie) */
export function energySaving(p: Product): number {
  const [a, b] = p.routes;
  return (1 - b.energy / a.energy) * 100;
}

/** Strom-CO₂ (g/kWh), bei dem grüner und grauer Ammoniak gleich viel CO₂ verursachen */
export function breakEvenGrid(): number {
  const [grey, green] = PRODUCTS.nh3.routes;
  return (grey.co2 / green.electricity!) * 1000;
}

/** Welcher Weg verursacht weniger CO₂? 0 = A, 1 = B, -1 = gleich (±2 %) */
export function lowerCo2(p: Product, gridG: number): 0 | 1 | -1 {
  const a = routeValues(p.routes[0], gridG).co2;
  const b = routeValues(p.routes[1], gridG).co2;
  if (Math.abs(a - b) <= 0.02 * Math.max(a, b)) return -1;
  return b < a ? 1 : 0;
}

/* ------------------------------------------------------------------ */
/* Atomökonomie und E-Faktor                                           */
/* ------------------------------------------------------------------ */

export interface Reaction {
  id: string;
  name: Localized;
  /** Gleichung im Kern-Format */
  eq: string;
  /** Formel des gewünschten Produkts (Index auf der Produktseite) */
  product: number;
  note: Localized;
}

export interface ReactionPair {
  id: string;
  name: Localized;
  reactions: Reaction[];
  /** Hinweis zum Vergleich */
  lesson: Localized;
}

export const PAIRS: readonly ReactionPair[] = [
  {
    id: 'eo',
    name: L('Ethylenoxid (Oxiran)', 'Ethylene oxide (oxirane)'),
    reactions: [
      { id: 'chlorhydrin', name: L('Chlorhydrinverfahren (alt)', 'chlorohydrin process (old)'), eq: 'C2H4(g) + Cl2(g) + Ca(OH)2(aq) -> C2H4O(g) + CaCl2(aq) + H2O(l)', product: 0, note: L('Calciumchlorid fällt als Salzabfall an.', 'Calcium chloride is left over as salt waste.') },
      { id: 'direkt', name: L('Direktoxidation mit Sauerstoff (heute)', 'direct oxidation with oxygen (today)'), eq: '2 C2H4(g) + O2(g) -> 2 C2H4O(g)', product: 0, note: L('Silber-Katalysator; Nebenreaktion zu CO₂ und Wasser senkt die Ausbeute auf etwa 80–90 %.', 'Silver catalyst; a side reaction to CO₂ and water lowers the yield to about 80–90 %.') },
    ],
    lesson: L('Der neue Weg spart Chlor und Salzabfall.', 'The new route saves chlorine and salt waste.'),
  },
  {
    id: 'ethanol',
    name: L('Ethanol', 'Ethanol'),
    reactions: [
      { id: 'gaerung', name: L('Gärung aus Zucker', 'fermentation of sugar'), eq: 'C6H12O6(aq) -> 2 C2H5OH(l) + 2 CO2(g)', product: 0, note: L('Rohstoff nachwachsend; CO₂ als Nebenprodukt.', 'Renewable raw material; CO₂ as by-product.') },
      { id: 'hydratisierung', name: L('Hydratisierung von Ethen', 'hydration of ethene'), eq: 'C2H4(g) + H2O(g) -> C2H5OH(g)', product: 0, note: L('Rohstoff aus Erdöl; alle Atome im Produkt.', 'Raw material from crude oil; all atoms end up in the product.') },
    ],
    lesson: L('Atomökonomie und nachwachsender Rohstoff zeigen in verschiedene Richtungen.', 'Atom economy and renewable feedstock point in different directions.'),
  },
  {
    id: 'h2',
    name: L('Wasserstoff', 'Hydrogen'),
    reactions: [
      { id: 'reform', name: L('Dampfreformierung von Erdgas', 'steam reforming of natural gas'), eq: 'CH4(g) + 2 H2O(g) -> CO2(g) + 4 H2(g)', product: 1, note: L('Nebenprodukt CO₂ (Treibhausgas).', 'By-product CO₂ (greenhouse gas).') },
      { id: 'elektrolyse', name: L('Elektrolyse von Wasser', 'electrolysis of water'), eq: '2 H2O(l) -> 2 H2(g) + O2(g)', product: 0, note: L('Nebenprodukt Sauerstoff (harmlos); braucht Strom.', 'By-product oxygen (harmless); needs electricity.') },
    ],
    lesson: L('Die Elektrolyse hat die kleinere Atomökonomie, ihr Nebenprodukt ist aber harmlos.', 'Electrolysis has the lower atom economy, but its by-product is harmless.'),
  },
  {
    id: 'einzeln',
    name: L('Zwei Einzelreaktionen', 'Two single reactions'),
    reactions: [
      { id: 'nh3', name: L('Ammoniaksynthese', 'ammonia synthesis'), eq: 'N2(g) + 3 H2(g) -> 2 NH3(g)', product: 0, note: L('Synthese ohne Nebenprodukt: alle Atome im Produkt.', 'Synthesis without by-product: all atoms end up in the product.') },
      { id: 'ass', name: L('Acetylsalicylsäure aus Salicylsäure', 'aspirin from salicylic acid'), eq: 'C7H6O3(s) + C4H6O3(l) -> C9H8O4(s) + C2H4O2(l)', product: 0, note: L('Nebenprodukt Essigsäure, kann wieder genutzt werden.', 'By-product acetic acid can be reused.') },
    ],
    lesson: L('Entsteht nur ein Produkt (Synthese, Addition), ist die Atomökonomie 100 %. Entsteht ein Nebenprodukt wie Essigsäure, liegt sie darunter.', 'If only one product forms (synthesis, addition) the atom economy is 100 %; if a by-product such as acetic acid forms, it is lower.'),
  },
];

export function pairById(id: string): ReactionPair {
  return PAIRS.find((p) => p.id === id) ?? PAIRS[0]!;
}

export function parsed(r: Reaction): Equation {
  return parseEquation(r.eq);
}

export interface Economy {
  /** Masse der Edukte (g je Formelumsatz) */
  massIn: number;
  /** Masse des gewünschten Produkts */
  massProduct: number;
  /** Atomökonomie 0 … 1 */
  ae: number;
  balanced: boolean;
}

/** Atomökonomie = M(Produkt) · ν / Σ M(Edukte) · ν */
export function economy(r: Reaction): Economy {
  const eq = parsed(r);
  const massIn = eq.reactants.reduce((s, t) => s + t.coefficient * molarMass(t.formula), 0);
  const pt = eq.products[r.product]!;
  const massProduct = pt.coefficient * molarMass(pt.formula);
  return { massIn, massProduct, ae: massProduct / massIn, balanced: checkBalance(eq).balanced };
}

/**
 * E-Faktor = Abfall / Produkt (Masse). Nicht umgesetzte Edukte und alle
 * Nebenprodukte zählen als Abfall, dazu Hilfsstoffe (kg je kg Produkt).
 * E = 1 / (AE · η) − 1 + Hilfsstoffe.
 */
export function eFactor(ae: number, yieldFrac: number, auxPerKg: number): number {
  if (ae <= 0 || yieldFrac <= 0) return Infinity;
  return 1 / (ae * yieldFrac) - 1 + auxPerKg;
}

/* ------------------------------------------------------------------ */
/* Energiebilanz                                                       */
/* ------------------------------------------------------------------ */

const dHf = (species: string): number => {
  const t = THERMO.find((x) => x.species === species);
  if (!t) throw new Error(`Δ_{f}H° fehlt für ${species}`);
  return t.dHf;
};

/** Molare Masse Aluminium */
export const M_AL = molarMass('Al');
/** Wärmekapazität Aluminium in J/(g·K) (Modellannahme, Wert bei 25 °C; IQB-Formelsammlung: 0,90) */
export const C_AL = 0.9;
/** Schmelztemperatur Aluminium in °C */
export const T_MELT_AL = 660;
/** Schmelzenthalpie Aluminium in kJ/mol (CRC) */
export const H_FUS_AL = 10.71;

/** Mindestbedarf primäres Aluminium in MJ/kg: −Δ_{f}H°(Al₂O₃) je 2 mol Al */
export function minPrimaryAl(): number {
  return -dHf('Al2O3(s)') / (2 * M_AL); // kJ/g = MJ/kg
}

/** Mindestbedarf Umschmelzen in MJ/kg: Erwärmen von 25 °C und Schmelzen */
export function minRecycledAl(): number {
  const heat = (C_AL * (T_MELT_AL - 25)) / 1000; // kJ/g
  const fus = H_FUS_AL / M_AL; // kJ/g
  return heat + fus;
}

/**
 * Mindestbedarf Ammoniak in MJ/kg = unterer Heizwert:
 * NH₃ + ¾ O₂ → ½ N₂ + 1½ H₂O(g), −Δ_{r}H = 1,5 · 241,8 − 45,9 kJ/mol.
 */
export function minAmmonia(): number {
  const dH = 1.5 * dHf('H2O(g)') - dHf('NH3(g)');
  return -dH / molarMass('NH3');
}

export type EnergyCaseId = 'alu-prim' | 'alu-rec' | 'nh3-grau' | 'nh3-gruen';

export interface EnergyCase {
  id: EnergyCaseId;
  product: ProductId;
  route: number;
  /** Mindestbedarf in MJ/kg */
  min: () => number;
  minText: Localized;
}

export const ENERGY_CASES: readonly EnergyCase[] = [
  { id: 'alu-prim', product: 'alu', route: 0, min: minPrimaryAl, minText: L('Aluminiumoxid zerlegen (aus Δ_{f}H°)', 'decompose aluminium oxide (from Δ_{f}H°)') },
  { id: 'alu-rec', product: 'alu', route: 1, min: minRecycledAl, minText: L('Erwärmen auf 660 °C und Schmelzen', 'heat to 660 °C and melt') },
  { id: 'nh3-grau', product: 'nh3', route: 0, min: minAmmonia, minText: L('Heizwert des Ammoniaks', 'heating value of ammonia') },
  { id: 'nh3-gruen', product: 'nh3', route: 1, min: minAmmonia, minText: L('Heizwert des Ammoniaks', 'heating value of ammonia') },
];

export function energyCase(id: string): EnergyCase {
  return ENERGY_CASES.find((c) => c.id === id) ?? ENERGY_CASES[0]!;
}

export interface EnergyBalance {
  /** tatsächlicher Aufwand in MJ/kg */
  input: number;
  /** Mindestbedarf */
  min: number;
  /** Verluste (Abwärme) */
  loss: number;
  /** davon genutzt */
  recovered: number;
  /** Aufwand netto nach Abwärmenutzung */
  net: number;
  /** Wirkungsgrad = Mindestbedarf / Aufwand (netto) */
  efficiency: number;
}

/** Energiebilanz mit Anteil genutzter Abwärme (0 … 1 der Verluste) */
export function energyBalance(c: EnergyCase, recoveredShare: number): EnergyBalance {
  const input = PRODUCTS[c.product].routes[c.route]!.energy;
  const min = c.min();
  const loss = Math.max(0, input - min);
  const recovered = loss * recoveredShare;
  const net = input - recovered;
  return { input, min, loss, recovered, net, efficiency: min / net };
}
