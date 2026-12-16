/**
 * Rechenlogik der elektrophilen aromatischen Substitution: Reaktionen mit
 * Elektrophil, Katalysator und Stoffbilanz je Schritt, Grenzformeln des
 * σ-Komplexes (Lage der positiven Ladung), Erstsubstituenten mit Effekten,
 * dirigierender Wirkung und Produktverteilung, Energieprofile (Substitution,
 * Addition, ohne Katalysator) aus Bindungsenthalpien, Versuch mit Toluol und
 * Phenol (KKK/SSS) und Übungsaufgaben.
 *
 * Ringzählung: Ecke 0 oben, im Uhrzeigersinn; Bindung i verbindet die Ecken
 * i und i + 1. Ecke 0 ist das angegriffene C-Atom (Mechanismus) bzw. das
 * C-Atom mit dem Erstsubstituenten (Zweitsubstitution).
 */
import { checkBalance, MEAN_BOND_ENTHALPY, molarMass, parseEquation, type EnergyStage } from '../../../sim-core/chem';

export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/** Die beiden Ecken einer Ringbindung. */
export function bondAtoms(bond: number): [number, number] {
  const b = ((bond % 6) + 6) % 6;
  return [b, (b + 1) % 6];
}

/** Ecke modulo 6. */
export const mod6 = (k: number): number => ((k % 6) + 6) % 6;

/** Bindung zwischen zwei benachbarten Ecken (oder −1). */
export function bondBetween(a: number, b: number): number {
  const x = mod6(a);
  const y = mod6(b);
  if (mod6(x + 1) === y) return x;
  if (mod6(y + 1) === x) return y;
  return -1;
}

/* ------------------------------------------------------------------ */
/* Bindungsenthalpien und Energien                                     */
/* ------------------------------------------------------------------ */

/** Mittlere Bindungsenthalpien in kJ/mol aus der gemeinsamen Tabelle des Chemie-Kerns (`MEAN_BOND_ENTHALPY`). */
export const BOND = {
  CH: MEAN_BOND_ENTHALPY['C-H']!,
  BrBr: MEAN_BOND_ENTHALPY['Br-Br']!,
  ClCl: MEAN_BOND_ENTHALPY['Cl-Cl']!,
  CBr: MEAN_BOND_ENTHALPY['C-Br']!,
  CCl: MEAN_BOND_ENTHALPY['C-Cl']!,
  HBr: MEAN_BOND_ENTHALPY['H-Br']!,
  HCl: MEAN_BOND_ENTHALPY['H-Cl']!,
} as const;

export type Halogen = 'Br' | 'Cl';

/** Δ_rH der Halogenierung C₆H₆ + X₂ → C₆H₅X + HX aus Bindungsenthalpien. */
export function halogenationEnthalpy(x: Halogen, b: Partial<Record<keyof typeof BOND, number>> = {}): number {
  const e = { ...BOND, ...b };
  return x === 'Br' ? e.CH + e.BrBr - e.CBr - e.HBr : e.CH + e.ClCl - e.CCl - e.HCl;
}

/** Addition von Br₂ an eine isolierte C=C-Doppelbindung (kJ/mol, Lehrbuchwert gerundet). */
export const ADD_ALKENE = -121;
/** Mesomerieenergie des Benzols (kJ/mol, aus Hydrierenthalpien, vgl. Nr. 16). */
export const RESONANCE = 152;
/** Konjugationsenergie eines Cyclohexa-1,3-diens (kJ/mol). */
export const CONJUGATION = 8;

/** Gedachte Addition von Br₂ an Benzol (zu 5,6-Dibromcyclohexa-1,3-dien). */
export function additionEnthalpy(add = ADD_ALKENE, res = RESONANCE, conj = CONJUGATION): number {
  return add + res - conj;
}

export type EnergyPath = 'sub' | 'add' | 'kat';
export const ENERGY_PATHS: readonly EnergyPath[] = ['sub', 'add', 'kat'];

/** Modellwerte (kJ/mol) der Übergangszustände und des σ-Komplexes, bezogen auf die Edukte. */
export const PROFILE = {
  ts1: 72,
  sigma: 48,
  ts2: 58,
  tsAdd: 66,
  ts1Uncat: 138,
  sigmaUncat: 112,
  ts2Uncat: 122,
} as const;

const st = (energy: number, de: string, en: string): EnergyStage => ({ kind: 'state', energy, label: L(de, en) });
const ts = (energy: number): EnergyStage => ({ kind: 'ts', energy });

/** Profil der Bromierung (mit oder ohne Katalysator). */
export function substitutionProfile(catalyst = true): EnergyStage[] {
  const dH = halogenationEnthalpy('Br');
  return catalyst
    ? [st(0, 'Benzol + Br_{2}', 'benzene + Br_{2}'), ts(PROFILE.ts1), st(PROFILE.sigma, 'σ-Komplex', 'σ complex'), ts(PROFILE.ts2), st(dH, 'Brombenzol + HBr', 'bromobenzene + HBr')]
    : [st(0, 'Benzol + Br_{2}', 'benzene + Br_{2}'), ts(PROFILE.ts1Uncat), st(PROFILE.sigmaUncat, 'σ-Komplex', 'σ complex'), ts(PROFILE.ts2Uncat), st(dH, 'Brombenzol + HBr', 'bromobenzene + HBr')];
}

/** Gedachter Additionsweg: gleich bis zum σ-Komplex, dann Anlagerung von Br⁻. */
export function additionProfile(): EnergyStage[] {
  const sub = substitutionProfile(true);
  return [sub[0]!, sub[1]!, sub[2]!, ts(PROFILE.tsAdd), st(additionEnthalpy(), 'Dibromcyclohexadien', 'dibromocyclohexadiene')];
}

/** Aktivierungsenergie (höchstes Maximum − Edukte). */
export function activationEnergy(stages: readonly EnergyStage[]): number {
  return Math.max(...stages.filter((s) => s.kind === 'ts').map((s) => s.energy)) - stages[0]!.energy;
}

/** Zweiter Weg zum Vergleich (oder null). */
export function secondProfile(path: EnergyPath): EnergyStage[] | null {
  if (path === 'add') return additionProfile();
  if (path === 'kat') return substitutionProfile(false);
  return null;
}

/* ------------------------------------------------------------------ */
/* Reaktionen (Erstsubstitution)                                       */
/* ------------------------------------------------------------------ */

export type ReactionId = 'brom' | 'chlor' | 'nitro' | 'alkyl' | 'acyl';
export const REACTION_IDS: readonly ReactionId[] = ['brom', 'chlor', 'nitro', 'alkyl', 'acyl'];

/** Teilchen eines Schritts (Kern-Schreibweise für die Bilanz, z. B. „FeBr4-“). */
export interface Stage {
  species: readonly string[];
}

export interface Reaction {
  id: ReactionId;
  name: Localized;
  /** im Einstieg sichtbar */
  basic: boolean;
  /** Reagenz und Katalysator als Text */
  reagent: string;
  catalyst: string;
  /** Elektrophil (Anzeige, Kern-Schreibweise) */
  electrophile: string;
  /** Substituent am Ring (Anzeige) */
  group: string;
  /** Base, die im letzten Schritt das Proton aufnimmt */
  base: string;
  /** Produkt und Nebenprodukt */
  product: Localized;
  productFormula: string;
  byproduct: string;
  /** Gleichung der Bildung des Elektrophils */
  formation: string;
  /** Gesamtgleichung */
  overall: string;
  /** fünf Stufen: Edukte, Elektrophil, π-Komplex, σ-Komplex, Produkte */
  stages: readonly [Stage, Stage, Stage, Stage, Stage];
  /** Hinweis zur Reaktion */
  note: Localized;
  /** Bedingungen */
  conditions: Localized;
}

const R = (r: Reaction) => r;

export const REACTIONS: Readonly<Record<ReactionId, Reaction>> = {
  brom: R({
    id: 'brom',
    name: L('Bromierung', 'Bromination'),
    basic: true,
    reagent: 'Br2',
    catalyst: 'FeBr3',
    electrophile: 'Br+',
    group: 'Br',
    base: 'FeBr4-',
    product: L('Brombenzol', 'bromobenzene'),
    productFormula: 'C6H5Br',
    byproduct: 'HBr',
    formation: 'Br2 + FeBr3 -> Br+ + FeBr4-',
    overall: 'C6H6 + Br2 -> C6H5Br + HBr',
    stages: [
      { species: ['C6H6', 'Br2', 'FeBr3'] },
      { species: ['C6H6', 'Br+', 'FeBr4-'] },
      { species: ['C6H6Br+', 'FeBr4-'] },
      { species: ['C6H6Br+', 'FeBr4-'] },
      { species: ['C6H5Br', 'HBr', 'FeBr3'] },
    ],
    note: L(
      'FeBr₃ entsteht im Versuch aus Eisen und Brom. Ein freies Br⁺ gibt es nicht: Angreifer ist das stark polarisierte Br–Br···FeBr₃.',
      'FeBr₃ forms from iron and bromine in the experiment. There is no free Br⁺: the attacker is the strongly polarised Br–Br···FeBr₃.',
    ),
    conditions: L('Brom, Eisen(III)-bromid, Raumtemperatur, Dunkelheit', 'bromine, iron(III) bromide, room temperature, dark'),
  }),
  chlor: R({
    id: 'chlor',
    name: L('Chlorierung', 'Chlorination'),
    basic: false,
    reagent: 'Cl2',
    catalyst: 'FeCl3',
    electrophile: 'Cl+',
    group: 'Cl',
    base: 'FeCl4-',
    product: L('Chlorbenzol', 'chlorobenzene'),
    productFormula: 'C6H5Cl',
    byproduct: 'HCl',
    formation: 'Cl2 + FeCl3 -> Cl+ + FeCl4-',
    overall: 'C6H6 + Cl2 -> C6H5Cl + HCl',
    stages: [
      { species: ['C6H6', 'Cl2', 'FeCl3'] },
      { species: ['C6H6', 'Cl+', 'FeCl4-'] },
      { species: ['C6H6Cl+', 'FeCl4-'] },
      { species: ['C6H6Cl+', 'FeCl4-'] },
      { species: ['C6H5Cl', 'HCl', 'FeCl3'] },
    ],
    note: L('Statt FeCl₃ wird oft AlCl₃ verwendet. Wie bei der Bromierung greift ein polarisierter Komplex an.', 'AlCl₃ is often used instead of FeCl₃. As in bromination, a polarised complex attacks.'),
    conditions: L('Chlor, Eisen(III)-chlorid, Raumtemperatur, Dunkelheit', 'chlorine, iron(III) chloride, room temperature, dark'),
  }),
  nitro: R({
    id: 'nitro',
    name: L('Nitrierung', 'Nitration'),
    basic: true,
    reagent: 'HNO3',
    catalyst: 'H2SO4',
    electrophile: 'NO2+',
    group: 'NO2',
    base: 'HSO4-',
    product: L('Nitrobenzol', 'nitrobenzene'),
    productFormula: 'C6H5NO2',
    byproduct: 'H2O',
    formation: 'HNO3 + 2 H2SO4 -> NO2+ + H3O+ + 2 HSO4-',
    overall: 'C6H6 + HNO3 -> C6H5NO2 + H2O',
    stages: [
      { species: ['C6H6', 'HNO3', '2 H2SO4'] },
      { species: ['C6H6', 'NO2+', 'H3O+', '2 HSO4-'] },
      { species: ['C6H6NO2+', 'H3O+', '2 HSO4-'] },
      { species: ['C6H6NO2+', 'H3O+', '2 HSO4-'] },
      { species: ['C6H5NO2', 'H2SO4', 'H3O+', 'HSO4-'] },
    ],
    note: L(
      'Nitriersäure: konzentrierte Salpetersäure und Schwefelsäure. Die Schwefelsäure protoniert HNO₃, Wasser spaltet sich ab – es entsteht das Nitronium-Ion NO₂⁺ (O=N⁺=O).',
      'Nitrating acid: concentrated nitric and sulfuric acid. Sulfuric acid protonates HNO₃, water leaves – the nitronium ion NO₂⁺ (O=N⁺=O) forms.',
    ),
    conditions: L('Nitriersäure (konz. HNO₃ + konz. H₂SO₄), unter 50 °C', 'nitrating acid (conc. HNO₃ + conc. H₂SO₄), below 50 °C'),
  }),
  alkyl: R({
    id: 'alkyl',
    name: L('Friedel-Crafts-Alkylierung', 'Friedel–Crafts alkylation'),
    basic: false,
    reagent: 'CH3Cl',
    catalyst: 'AlCl3',
    electrophile: 'CH3+',
    group: 'CH3',
    base: 'AlCl4-',
    product: L('Toluol (Methylbenzol)', 'toluene (methylbenzene)'),
    productFormula: 'C6H5CH3',
    byproduct: 'HCl',
    formation: 'CH3Cl + AlCl3 -> CH3+ + AlCl4-',
    overall: 'C6H6 + CH3Cl -> C6H5CH3 + HCl',
    stages: [
      { species: ['C6H6', 'CH3Cl', 'AlCl3'] },
      { species: ['C6H6', 'CH3+', 'AlCl4-'] },
      { species: ['C6H6CH3+', 'AlCl4-'] },
      { species: ['C6H6CH3+', 'AlCl4-'] },
      { species: ['C6H5CH3', 'HCl', 'AlCl3'] },
    ],
    note: L(
      'Das Produkt Toluol ist reaktiver als Benzol und wird leicht mehrfach alkyliert; längere Alkylgruppen lagern sich um. CH₃⁺ ist nur formal – es greift der polarisierte Komplex CH₃–Cl···AlCl₃ an.',
      'The product toluene is more reactive than benzene and is easily alkylated several times; longer alkyl groups rearrange. CH₃⁺ is only formal – the polarised complex CH₃–Cl···AlCl₃ attacks.',
    ),
    conditions: L('Chlormethan, Aluminiumchlorid (wasserfrei)', 'chloromethane, aluminium chloride (anhydrous)'),
  }),
  acyl: R({
    id: 'acyl',
    name: L('Friedel-Crafts-Acylierung', 'Friedel–Crafts acylation'),
    basic: false,
    reagent: 'CH3COCl',
    catalyst: 'AlCl3',
    electrophile: 'CH3CO+',
    group: 'COCH3',
    base: 'AlCl4-',
    product: L('Acetophenon (1-Phenylethanon)', 'acetophenone (1-phenylethanone)'),
    productFormula: 'C6H5COCH3',
    byproduct: 'HCl',
    formation: 'CH3COCl + AlCl3 -> CH3CO+ + AlCl4-',
    overall: 'C6H6 + CH3COCl -> C6H5COCH3 + HCl',
    stages: [
      { species: ['C6H6', 'CH3COCl', 'AlCl3'] },
      { species: ['C6H6', 'CH3CO+', 'AlCl4-'] },
      { species: ['C6H6COCH3+', 'AlCl4-'] },
      { species: ['C6H6COCH3+', 'AlCl4-'] },
      { species: ['C6H5COCH3', 'HCl', 'AlCl3'] },
    ],
    note: L(
      'Das Acylium-Ion CH₃–C≡O⁺ ist mesomeriestabilisiert und lagert sich nicht um. Das Produkt ist weniger reaktiv als Benzol – keine Mehrfachacylierung. AlCl₃ bindet an das Produkt und wird in Stoffmengen eingesetzt.',
      'The acylium ion CH₃–C≡O⁺ is resonance-stabilised and does not rearrange. The product is less reactive than benzene – no multiple acylation. AlCl₃ binds to the product and is used in stoichiometric amounts.',
    ),
    conditions: L('Acetylchlorid, Aluminiumchlorid (wasserfrei)', 'acetyl chloride, aluminium chloride (anhydrous)'),
  }),
};

export function reaction(id: string): Reaction {
  return REACTIONS[(REACTION_IDS as readonly string[]).includes(id) ? (id as ReactionId) : 'brom'];
}

/** Gleichung aus zwei Stufen (Teilchen links → rechts). */
export function stageEquation(r: Reaction, i: number): string {
  const a = r.stages[i]!;
  const b = r.stages[i + 1]!;
  return `${a.species.join(' + ')} -> ${b.species.join(' + ')}`;
}

export function equationBalanced(eq: string): boolean {
  return checkBalance(parseEquation(eq)).balanced;
}

/** Gesamtladung einer Stufe. */
export function stageCharge(s: Stage): number {
  const eq = parseEquation(`${s.species.join(' + ')} -> ${s.species.join(' + ')}`);
  return eq.reactants.reduce((sum, t) => sum + t.coefficient * t.formula.charge, 0);
}

/* ------------------------------------------------------------------ */
/* Mechanismus: Schritte und Pfeile                                     */
/* ------------------------------------------------------------------ */

export const STEP_COUNT = 5;

export type StepId = 'edukte' | 'elektrophil' | 'pi' | 'sigma' | 'produkte';
export const STEP_IDS: readonly StepId[] = ['edukte', 'elektrophil', 'pi', 'sigma', 'produkte'];

/**
 * Elektronenpaar-Pfeile, die von Stufe i zur Stufe i + 1 führen.
 * from/to sind Namen von Ankerpunkten, die die Zeichnung auflöst.
 */
export interface ArrowSpec {
  from: ArrowAnchor;
  to: ArrowAnchor;
  text: Localized;
}

export type ArrowAnchor =
  | 'XX' // Bindung im Reagenz (X–X, C–Cl, N–O)
  | 'cat' // Lewis-Säure (Fe, Al) bzw. Proton der Schwefelsäure
  | 'pi' // π-Elektronen des Rings (Bindung 0/5 bei Ecke 0)
  | 'E' // Elektrophil
  | 'baseLp' // freies Elektronenpaar der Base
  | 'H' // H-Atom am sp³-C
  | 'CH' // C–H-Bindung am sp³-C
  | 'ring'; // Ring (Rückkehr zum aromatischen System)

export function stepArrows(stage: number): ArrowSpec[] {
  switch (stage) {
    case 0:
      return [{ from: 'XX', to: 'cat', text: L('Das bindende Elektronenpaar wandert zum Katalysator: Das Elektrophil entsteht.', 'The bonding electron pair moves towards the catalyst: the electrophile forms.') }];
    case 2:
      return [{ from: 'pi', to: 'E', text: L('Zwei π-Elektronen des Rings bilden die neue Bindung zum Elektrophil.', 'Two π electrons of the ring form the new bond to the electrophile.') }];
    case 3:
      return [
        { from: 'baseLp', to: 'H', text: L('Die Base nimmt das Proton auf.', 'The base takes the proton.') },
        { from: 'CH', to: 'ring', text: L('Das C–H-Elektronenpaar geht in den Ring zurück: Das aromatische System entsteht wieder.', 'The C–H electron pair returns into the ring: the aromatic system forms again.') },
      ];
    default:
      return [];
  }
}

/** Falscher Pfeil für die Pfeilprüfung: Richtung vertauscht. */
export function wrongArrow(stage: number): ArrowSpec | null {
  const a = stepArrows(stage)[0];
  if (!a) return null;
  return { from: a.to, to: a.from, text: L('Falsch: Der Pfeil startet am Elektronenmangel. Elektronenpfeile beginnen immer an einem Elektronenpaar.', 'Wrong: the arrow starts at the electron-poor centre. Curly arrows always start at an electron pair.') };
}

/** Hybridisierung des angegriffenen C-Atoms (Ecke 0) je Stufe. */
export function attackedHybrid(stage: number): 'sp2' | 'sp3' {
  return stage === 3 ? 'sp3' : 'sp2';
}

/** Zahl der π-Elektronen im Ring je Stufe (6 aromatisch, 4 im σ-Komplex). */
export function ringPiElectrons(stage: number): number {
  return stage === 3 ? 4 : 6;
}

/* ------------------------------------------------------------------ */
/* Grenzformeln des σ-Komplexes                                         */
/* ------------------------------------------------------------------ */

export interface SigmaStructure {
  /** Ecke mit der positiven Ladung (oder −1, wenn sie am Substituenten sitzt) */
  plus: number;
  /** Doppelbindungen im Ring (Bindungsnummern) */
  doubles: number[];
  /** zusätzliche Grenzformel: Doppelbindung zum Substituenten an Ecke 0 */
  exo?: boolean;
}

/**
 * Grenzformeln für einen Angriff an Ecke a (sp³). Die positive Ladung sitzt
 * nacheinander an a+1, a+3, a+5 (ortho, para, ortho zum angegriffenen C).
 */
export function sigmaStructures(a: number): SigmaStructure[] {
  const k = (d: number) => mod6(a + d);
  return [
    { plus: k(1), doubles: [bondBetween(k(2), k(3)), bondBetween(k(4), k(5))] },
    { plus: k(3), doubles: [bondBetween(k(1), k(2)), bondBetween(k(4), k(5))] },
    { plus: k(5), doubles: [bondBetween(k(1), k(2)), bondBetween(k(3), k(4))] },
  ];
}

/** Ecken mit positiver (Teil-)Ladung im σ-Komplex. */
export function sigmaChargeSites(a: number): number[] {
  return sigmaStructures(a).map((s) => s.plus);
}

/** Elektronenbilanz einer Grenzformel: π-Elektronen im Ring (2 je Doppelbindung) + Ladung. */
export function structurePiElectrons(s: SigmaStructure): number {
  return 2 * s.doubles.length;
}

/* ------------------------------------------------------------------ */
/* Erstsubstituenten (Zweitsubstitution)                                */
/* ------------------------------------------------------------------ */

export type SubId = 'ch3' | 'oh' | 'nh2' | 'cl' | 'no2' | 'cooh';
export const SUB_IDS: readonly SubId[] = ['ch3', 'oh', 'nh2', 'cl', 'no2', 'cooh'];

export type Position = 'o' | 'm' | 'p';
export const POSITIONS: readonly Position[] = ['o', 'm', 'p'];
/** Ecke des Angriffs für o/m/p (Substituent an Ecke 0). */
export const POS_VERTEX: Readonly<Record<Position, number>> = { o: 1, m: 2, p: 3 };

export function vertexPosition(k: number): Position | null {
  const m = mod6(k);
  if (m === 1 || m === 5) return 'o';
  if (m === 2 || m === 4) return 'm';
  if (m === 3) return 'p';
  return null;
}

export interface Substituent {
  id: SubId;
  /** Anzeige am Ring */
  label: string;
  /** Anzeige mit Doppelbindung in der zusätzlichen Grenzformel */
  exoLabel?: string;
  name: Localized;
  compound: Localized;
  /** induktiver Effekt: +1 (Elektronen schiebend) / −1 (ziehend) */
  I: 1 | -1;
  /** mesomerer Effekt: +1 (freies Elektronenpaar), −1 (π-Akzeptor), 0 */
  M: 1 | -1 | 0;
  /** gerundete Produktverteilung bei der Nitrierung in % (o, m, p) oder null */
  nitration: { o: number; m: number; p: number } | null;
  /** Geschwindigkeit relativ zu Benzol (Nitrierung) oder null */
  relRate: number | null;
  /** grobe Einordnung, wenn relRate fehlt */
  rateClass: 'faster' | 'slower';
  note: Localized;
}

const S = (s: Substituent) => s;

export const SUBSTITUENTS: Readonly<Record<SubId, Substituent>> = {
  ch3: S({
    id: 'ch3',
    label: 'CH₃',
    name: L('Methylgruppe', 'methyl group'),
    compound: L('Toluol', 'toluene'),
    I: 1,
    M: 0,
    nitration: { o: 58, m: 5, p: 37 },
    relRate: 25,
    rateClass: 'faster',
    note: L(
      'Die Methylgruppe schiebt Elektronen in den Ring (+I). Beim ortho- und para-Angriff sitzt die Ladung in einer Grenzformel am C-Atom mit der Methylgruppe – ein tertiäres, besser stabilisiertes Carbenium-Ion.',
      'The methyl group pushes electrons into the ring (+I). In ortho and para attack, one structure puts the charge on the carbon carrying the methyl group – a tertiary, better stabilised carbocation.',
    ),
  }),
  oh: S({
    id: 'oh',
    label: 'OH',
    exoLabel: 'OH',
    name: L('Hydroxygruppe', 'hydroxy group'),
    compound: L('Phenol', 'phenol'),
    I: -1,
    M: 1,
    nitration: { o: 40, m: 0, p: 60 },
    relRate: 1000,
    rateClass: 'faster',
    note: L(
      'Das freie Elektronenpaar am O-Atom überwiegt (+M > −I). Beim ortho- und para-Angriff gibt es eine vierte Grenzformel, in der alle Atome ein Oktett haben (C=O⁺–H). Phenol entfärbt Bromwasser ohne Katalysator.',
      'The lone pair on oxygen dominates (+M > −I). In ortho and para attack there is a fourth structure in which every atom has an octet (C=O⁺–H). Phenol decolourises bromine water without a catalyst.',
    ),
  }),
  nh2: S({
    id: 'nh2',
    label: 'NH₂',
    exoLabel: 'NH₂',
    name: L('Aminogruppe', 'amino group'),
    compound: L('Anilin', 'aniline'),
    I: -1,
    M: 1,
    nitration: null,
    relRate: null,
    rateClass: 'faster',
    note: L(
      'Sehr starker +M-Effekt: Anilin reagiert mit Bromwasser sofort zu 2,4,6-Tribromanilin. In Nitriersäure wird die Aminogruppe aber protoniert (–NH₃⁺, −I) und lenkt dann nach meta – darum hier keine Verteilung.',
      'Very strong +M effect: aniline reacts with bromine water at once to give 2,4,6-tribromoaniline. In nitrating acid, however, the amino group is protonated (–NH₃⁺, −I) and then directs meta – so no distribution is shown here.',
    ),
  }),
  cl: S({
    id: 'cl',
    label: 'Cl',
    exoLabel: 'Cl',
    name: L('Chloratom', 'chlorine atom'),
    compound: L('Chlorbenzol', 'chlorobenzene'),
    I: -1,
    M: 1,
    nitration: { o: 30, m: 1, p: 69 },
    relRate: 0.033,
    rateClass: 'slower',
    note: L(
      'Sonderfall Halogen: Der −I-Effekt überwiegt, der Ring wird elektronenärmer (desaktiviert, langsamer als Benzol). Die freien Elektronenpaare stabilisieren aber den σ-Komplex beim ortho- und para-Angriff (+M) – deshalb ortho/para.',
      'Special case halogen: the −I effect dominates and the ring becomes electron-poor (deactivated, slower than benzene). But the lone pairs stabilise the σ complex in ortho and para attack (+M) – hence ortho/para.',
    ),
  }),
  no2: S({
    id: 'no2',
    label: 'NO₂',
    name: L('Nitrogruppe', 'nitro group'),
    compound: L('Nitrobenzol', 'nitrobenzene'),
    I: -1,
    M: -1,
    nitration: { o: 6, m: 93, p: 1 },
    relRate: 6e-8,
    rateClass: 'slower',
    note: L(
      'Die Nitrogruppe zieht Elektronen ab (−I, −M); das N-Atom trägt eine positive Formalladung. Beim ortho- und para-Angriff säße die positive Ladung direkt daneben – sehr ungünstig. Nur der meta-Angriff vermeidet diese Grenzformel.',
      'The nitro group withdraws electrons (−I, −M); its nitrogen carries a positive formal charge. In ortho and para attack the positive charge would sit right next to it – very unfavourable. Only meta attack avoids that structure.',
    ),
  }),
  cooh: S({
    id: 'cooh',
    label: 'COOH',
    name: L('Carboxygruppe', 'carboxy group'),
    compound: L('Benzoesäure', 'benzoic acid'),
    I: -1,
    M: -1,
    nitration: { o: 19, m: 80, p: 1 },
    relRate: null,
    rateClass: 'slower',
    note: L(
      'Das C-Atom der Carboxygruppe ist positiv polarisiert (−I, −M). Wie bei der Nitrogruppe ist die Grenzformel mit der Ladung am C-Atom des Substituenten ungünstig: meta, desaktiviert.',
      'The carboxy carbon is positively polarised (−I, −M). As with the nitro group, the structure with the charge on the ring carbon next to it is unfavourable: meta, deactivated.',
    ),
  }),
};

export function substituent(id: string): Substituent {
  return SUBSTITUENTS[(SUB_IDS as readonly string[]).includes(id) ? (id as SubId) : 'ch3'];
}

/** Dirigierende Wirkung aus den Effekten: +M oder (+I ohne M) → o/p, sonst meta. */
export function directing(s: Substituent): 'op' | 'm' {
  return s.M > 0 || (s.M === 0 && s.I > 0) ? 'op' : 'm';
}

/** Aktivierend? Halogene: −I überwiegt; O/N: +M überwiegt; Alkyl: +I. */
export function activating(s: Substituent): boolean {
  if (s.M > 0) return s.id !== 'cl';
  return s.I > 0;
}

export type StructureRating = 'extra' | 'good' | 'bad' | 'normal';

/**
 * Bewertung der Grenzformeln für Angriff an der Stellung pos: Liegt die
 * Ladung am C-Atom mit dem Substituenten (Ecke 0)?
 * - +M: zusätzliche Grenzformel (extra)
 * - +I (Alkyl): tertiäres Carbenium-Ion (good)
 * - −M: Ladung neben positiv polarisiertem Atom (bad)
 */
export function rateStructures(s: Substituent, pos: Position): { structures: SigmaStructure[]; ratings: StructureRating[] } {
  const a = POS_VERTEX[pos];
  const base = sigmaStructures(a);
  const ratings: StructureRating[] = base.map((x) => {
    if (x.plus !== 0) return 'normal';
    if (s.M > 0) return 'normal';
    return s.M < 0 ? 'bad' : 'good';
  });
  const structures = [...base];
  if (s.M > 0) {
    const ipso = base.find((x) => x.plus === 0);
    if (ipso) {
      structures.push({ plus: -1, doubles: [...ipso.doubles], exo: true });
      ratings.push('extra');
    }
  }
  return { structures, ratings };
}

/** Statistische Verteilung: 2 ortho, 2 meta, 1 para → 40 : 40 : 20. */
export const STATISTICAL = { o: 40, m: 40, p: 20 } as const;

/** Teilgeschwindigkeitsfaktor f (je Position, relativ zu einer Position im Benzol). */
export function partialRateFactor(s: Substituent, pos: Position): number | null {
  if (!s.nitration || s.relRate === null) return null;
  const share = s.nitration[pos] / 100;
  const positions = pos === 'p' ? 1 : 2;
  return (6 * s.relRate * share) / positions;
}

/** Bevorzugte Stellung(en) laut Daten. */
export function preferredFromData(s: Substituent): 'op' | 'm' | null {
  if (!s.nitration) return null;
  const { o, m, p } = s.nitration;
  return o + p > m ? 'op' : 'm';
}

/* ------------------------------------------------------------------ */
/* Versuch: Toluol und Phenol mit Brom                                  */
/* ------------------------------------------------------------------ */

export type TubeKind = 'dunkel' | 'eisen' | 'licht' | 'phenol';
export const TUBE_KINDS: readonly TubeKind[] = ['dunkel', 'eisen', 'licht', 'phenol'];

export const TUBE_NAMES: Readonly<Record<TubeKind, Localized>> = {
  dunkel: L('Toluol, dunkel', 'toluene, dark'),
  eisen: L('Toluol + Eisen', 'toluene + iron'),
  licht: L('Toluol, Licht', 'toluene, light'),
  phenol: L('Phenol-Lösung', 'phenol solution'),
};

/** Geschwindigkeitskonstanten des Modells (1/s), Modellwerte. */
export const K_KERN = 0.14;
export const K_KETTE = 0.18;
export const K_PHENOL = 4;
/** Brom je Zugabe (Modelleinheiten); Phenol: 1 Einheit (braucht 3 Br₂). */
export const BR_PORTION = 1;
export const PHENOL_AMOUNT = 1;
export const MAX_BR = 4;

export interface Tube {
  kind: TubeKind;
  /** Brom insgesamt zugegeben */
  added: number;
  /** Brom noch vorhanden */
  br: number;
  /** gebildetes Produkt (Kern- bzw. Seitenkettenprodukt, Tribromphenol) */
  product: number;
  /** gebildeter Bromwasserstoff */
  hbr: number;
  /** Phenol noch vorhanden */
  phenol: number;
}

export interface Bench {
  tubes: Tube[];
  iron: boolean;
  light: boolean;
}

export function newBench(iron = true, light = true): Bench {
  return {
    tubes: TUBE_KINDS.map((kind) => ({ kind, added: 0, br: 0, product: 0, hbr: 0, phenol: kind === 'phenol' ? PHENOL_AMOUNT : 0 })),
    iron,
    light,
  };
}

export function addBromine(b: Bench, i: number): boolean {
  const t = b.tubes[i];
  if (!t || t.added >= MAX_BR - 1e-9) return false;
  t.added += BR_PORTION;
  t.br += BR_PORTION;
  return true;
}

/** Reaktionsart im Glas unter den gewählten Bedingungen. */
export function tubeMechanism(b: Bench, t: Tube): 'none' | 'kern' | 'kette' | 'phenol' {
  if (t.kind === 'eisen') return b.iron ? 'kern' : 'none';
  if (t.kind === 'licht') return b.light ? 'kette' : 'none';
  if (t.kind === 'phenol') return 'phenol';
  return 'none';
}

/** Geschwindigkeitskonstante im Glas. */
export function tubeRate(b: Bench, t: Tube): number {
  const m = tubeMechanism(b, t);
  return m === 'kern' ? K_KERN : m === 'kette' ? K_KETTE : m === 'phenol' ? K_PHENOL : 0;
}

/** Ein Zeitschritt: Brom reagiert (erste Ordnung in Br₂; Phenol: 3 Br₂ je Phenol). */
export function stepBench(b: Bench, dt: number): void {
  for (const t of b.tubes) {
    const k = tubeRate(b, t);
    if (k <= 0 || t.br <= 0) continue;
    let used = t.br * (1 - Math.exp(-k * dt));
    // Reste unter 10⁻⁶ ganz umsetzen (Bilanz bleibt exakt)
    if (t.br - used < 1e-6) used = t.br;
    if (t.kind === 'phenol') used = Math.min(used, 3 * t.phenol);
    if (used <= 0) continue;
    t.br -= used;
    t.hbr += used;
    if (t.kind === 'phenol') {
      t.phenol -= used / 3;
      t.product += used / 3;
    } else t.product += used;
  }
}

/** Brombilanz eines Glases: zugegeben = vorhanden + im Produkt + im HBr (in Br-Atomen). */
export function bromineAtoms(t: Tube): { added: number; found: number } {
  const inProduct = t.kind === 'phenol' ? 3 * t.product : t.product;
  return { added: 2 * t.added, found: 2 * t.br + inProduct + t.hbr };
}

/** Farbstärke des Broms (0–1). */
export function bromineStrength(t: Tube): number {
  return Math.max(0, Math.min(1, t.br / BR_PORTION));
}

/** Indikatorpapier: Anteil rot (HBr). */
export function indicatorRed(t: Tube): number {
  return Math.max(0, Math.min(1, t.hbr / 0.4));
}

export type Observation = 'empty' | 'orange' | 'fading' | 'decolorized' | 'precipitate' | 'excess';

export function observation(b: Bench, t: Tube): Observation {
  if (t.added <= 0) return 'empty';
  if (t.kind === 'phenol') return t.phenol <= 1e-3 && t.br > 0.05 ? 'excess' : 'precipitate';
  if (tubeRate(b, t) <= 0 || t.hbr < 0.02) return 'orange';
  return t.br > 0.1 ? 'fading' : 'decolorized';
}

/** Reaktionsgleichung je Glas (null: keine Reaktion). */
export function tubeEquation(b: Bench, t: Tube): string | null {
  const m = tubeMechanism(b, t);
  if (m === 'kern' || m === 'kette') return 'C6H5CH3 + Br2 -> C7H7Br + HBr';
  if (m === 'phenol') return 'C6H5OH + 3 Br2 -> C6H2Br3OH + 3 HBr';
  return null;
}

export const EXP_PRODUCT: Readonly<Record<'kern' | 'kette' | 'phenol', Localized>> = {
  kern: L('2- und 4-Bromtoluol (am Ring)', '2- and 4-bromotoluene (on the ring)'),
  kette: L('Benzylbromid (an der Seitenkette)', 'benzyl bromide (on the side chain)'),
  phenol: L('2,4,6-Tribromphenol (weiß, fest)', '2,4,6-tribromophenol (white, solid)'),
};

export const EXP_TYPE: Readonly<Record<'kern' | 'kette' | 'phenol', Localized>> = {
  kern: L('elektrophile Substitution (SE) – Kälte, Katalysator → Kern', 'electrophilic substitution (SE) – cold, catalyst → ring'),
  kette: L('radikalische Substitution (SR) – Sonnenlicht, Siedehitze → Seitenkette', 'radical substitution (SR) – light, heat → side chain'),
  phenol: L('elektrophile Substitution ohne Katalysator (stark aktivierter Ring)', 'electrophilic substitution without catalyst (strongly activated ring)'),
};

/** Molare Massen (g/mol) aus dem Kern. */
export function molar(formula: string): number {
  return molarMass(formula);
}

/** Masse an Produkt aus einer Masse Edukt (1 : 1) bei Ausbeute y (0–1). */
export function productMass(mEduct: number, educt: string, product: string, y = 1): number {
  return (mEduct / molar(educt)) * molar(product) * y;
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                             */
/* ------------------------------------------------------------------ */

export const TASK_COUNT = 14;

export interface SeTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Localized;
  options: Localized[] | null;
  answer: number;
  tolerance?: number;
  unit?: string;
  solution: Localized;
}

function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], correct: number, rand: () => number): { items: T[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(correct) };
}

const pick = <T,>(items: readonly T[], rand: () => number): T => items[Math.floor(rand() * items.length) % items.length]!;

const de = (v: number, d = 0) => v.toFixed(d).replace('.', ',').replace('-', '−');
const en = (v: number, d = 0) => v.toFixed(d).replace('-', '−');

/** Aufgabe Nummer n (1, 2, … ; nach 14 beginnt die Reihe mit neuen Zahlen von vorn). */
export function makeTask(n: number): SeTask {
  const nn = Math.max(1, Math.round(n));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = rng(nn * 31 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): SeTask => {
    const s = shuffled(opts, correct, rand);
    return { n: nn, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): SeTask => ({ n: nn, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1:
      return choice(
        L('Benzol reagiert mit Brom und Eisen(III)-bromid. Welcher Reaktionstyp liegt vor?', 'Benzene reacts with bromine and iron(III) bromide. Which type of reaction is it?'),
        [
          L('elektrophile Substitution (SE)', 'electrophilic substitution (SE)'),
          L('elektrophile Addition (AE)', 'electrophilic addition (AE)'),
          L('radikalische Substitution (SR)', 'radical substitution (SR)'),
          L('nukleophile Substitution (SN)', 'nucleophilic substitution (SN)'),
        ],
        0,
        L('Ein Elektrophil (Br⁺ bzw. polarisiertes Br₂) greift das π-System an; ein H-Atom wird durch Br ersetzt. Das aromatische System bleibt erhalten.', 'An electrophile (Br⁺ or polarised Br₂) attacks the π system; an H atom is replaced by Br. The aromatic system is kept.'),
      );
    case 2:
      return choice(
        L('Welche Aufgabe hat Eisen(III)-bromid bei der Bromierung von Benzol?', 'What does iron(III) bromide do in the bromination of benzene?'),
        [
          L('Es polarisiert Br₂ (Lewis-Säure) und macht daraus ein stärkeres Elektrophil; es wird zurückgebildet.', 'It polarises Br₂ (Lewis acid) and turns it into a stronger electrophile; it is regenerated.'),
          L('Es liefert die Bromatome für das Produkt.', 'It supplies the bromine atoms for the product.'),
          L('Es spaltet Br₂ mit Licht in Radikale.', 'It splits Br₂ into radicals with light.'),
          L('Es nimmt das Wasser auf.', 'It absorbs the water.'),
        ],
        0,
        L('FeBr₃ hat eine Elektronenpaarlücke und zieht das Elektronenpaar der Br–Br-Bindung an: Br^{δ+}–Br···FeBr₃ bzw. Br⁺ + FeBr₄⁻. Im letzten Schritt wird FeBr₃ zurückgebildet (Katalysator).', 'FeBr₃ has an empty orbital and pulls the electron pair of the Br–Br bond: Br^{δ+}–Br···FeBr₃ or Br⁺ + FeBr₄⁻. In the last step FeBr₃ is formed again (catalyst).'),
      );
    case 3:
      return choice(
        L('Wie heißt das Zwischenprodukt, in dem das angegriffene C-Atom H und E trägt?', 'What is the intermediate called in which the attacked carbon carries both H and E?'),
        [L('σ-Komplex (Arenium-Ion)', 'σ complex (arenium ion)'), L('Bromonium-Ion', 'bromonium ion'), L('Radikal', 'radical'), L('Übergangszustand', 'transition state')],
        0,
        L('Im σ-Komplex ist das angegriffene C-Atom sp³-hybridisiert; die positive Ladung ist über die übrigen fünf C-Atome verteilt (drei Grenzformeln). Er ist ein Zwischenprodukt (Minimum), kein Übergangszustand.', 'In the σ complex the attacked carbon is sp³ hybridised; the positive charge is spread over the other five carbons (three structures). It is an intermediate (minimum), not a transition state.'),
      );
    case 4:
      return choice(
        L('Welches Nebenprodukt entsteht bei der Bromierung von Benzol?', 'Which by-product forms in the bromination of benzene?'),
        [L('Bromwasserstoff (HBr)', 'hydrogen bromide (HBr)'), L('Wasserstoff (H₂)', 'hydrogen (H₂)'), L('Wasser', 'water'), L('kein Nebenprodukt', 'no by-product')],
        0,
        L('C₆H₆ + Br₂ → C₆H₅Br + HBr. Das abgespaltene Proton verbindet sich mit dem Bromid aus FeBr₄⁻. HBr färbt feuchtes Indikatorpapier rot.', 'C₆H₆ + Br₂ → C₆H₅Br + HBr. The released proton combines with the bromide from FeBr₄⁻. HBr turns moist indicator paper red.'),
      );
    case 5:
      return choice(
        L('Welches Teilchen greift bei der Nitrierung von Benzol an?', 'Which particle attacks in the nitration of benzene?'),
        [L('das Nitronium-Ion NO₂⁺', 'the nitronium ion NO₂⁺'), L('das Nitrat-Ion NO₃⁻', 'the nitrate ion NO₃⁻'), L('das Hydroxid-Ion OH⁻', 'the hydroxide ion OH⁻'), L('das Sulfat-Ion SO₄²⁻', 'the sulfate ion SO₄²⁻')],
        0,
        L('HNO₃ + 2 H₂SO₄ → NO₂⁺ + H₃O⁺ + 2 HSO₄⁻. Das Nitronium-Ion ist ein starkes Elektrophil; Anionen wie NO₃⁻ oder OH⁻ sind Nukleophile.', 'HNO₃ + 2 H₂SO₄ → NO₂⁺ + H₃O⁺ + 2 HSO₄⁻. The nitronium ion is a strong electrophile; anions such as NO₃⁻ or OH⁻ are nucleophiles.'),
      );
    case 6:
      return choice(
        L('Warum spaltet der σ-Komplex ein Proton ab, statt ein Bromid-Ion anzulagern?', 'Why does the σ complex lose a proton instead of adding a bromide ion?'),
        [
          L('So entsteht wieder das energiearme aromatische System; eine Addition wäre endotherm.', 'This restores the low-energy aromatic system; an addition would be endothermic.'),
          L('Bromid-Ionen gibt es in der Lösung nicht.', 'There are no bromide ions in the solution.'),
          L('Das Proton ist größer als das Bromid-Ion.', 'The proton is bigger than the bromide ion.'),
          L('Der Katalysator verbietet die Addition.', 'The catalyst forbids the addition.'),
        ],
        0,
        L('Bei der Abspaltung des Protons kehrt das Elektronenpaar in den Ring zurück; die Mesomerieenergie (≈ 152 kJ/mol) wird zurückgewonnen. Das Additionsprodukt wäre nicht aromatisch und läge energetisch über den Edukten.', 'When the proton leaves, the electron pair returns into the ring and the resonance energy (≈ 152 kJ/mol) is regained. The addition product would not be aromatic and would lie above the reactants.'),
      );
    case 7: {
      const x: Halogen = (round + Math.floor(rand() * 2)) % 2 === 0 ? 'Br' : 'Cl';
      const ch = BOND.CH + [0, 0, 2, -2][round % 4]!;
      const dh = halogenationEnthalpy(x, { CH: ch });
      const xx = x === 'Br' ? BOND.BrBr : BOND.ClCl;
      const cx = x === 'Br' ? BOND.CBr : BOND.CCl;
      const hx = x === 'Br' ? BOND.HBr : BOND.HCl;
      return numeric(
        L(
          `Berechne Δ_rH für C₆H₆ + ${x}₂ → C₆H₅${x} + H${x} aus den Bindungsenthalpien (kJ/mol): C–H ${ch}, ${x}–${x} ${xx}, C–${x} ${cx}, H–${x} ${hx}.`,
          `Calculate Δ_rH for C₆H₆ + ${x}₂ → C₆H₅${x} + H${x} from the bond enthalpies (kJ/mol): C–H ${ch}, ${x}–${x} ${xx}, C–${x} ${cx}, H–${x} ${hx}.`,
        ),
        dh,
        2,
        'kJ/mol',
        L(
          `Gespalten: C–H + ${x}–${x} = ${ch + xx} kJ/mol. Gebildet: C–${x} + H–${x} = ${cx + hx} kJ/mol. Δ_rH = ${ch + xx} − ${cx + hx} = ${de(dh)} kJ/mol (exotherm).`,
          `Broken: C–H + ${x}–${x} = ${ch + xx} kJ/mol. Formed: C–${x} + H–${x} = ${cx + hx} kJ/mol. Δ_rH = ${ch + xx} − ${cx + hx} = ${en(dh)} kJ/mol (exothermic).`,
        ),
      );
    }
    case 8: {
      const add = ADD_ALKENE + [0, 2, -2, 1][round % 4]!;
      const res = RESONANCE + [0, -2, 0, -1][round % 4]!;
      const dh = additionEnthalpy(add, res, CONJUGATION);
      return numeric(
        L(
          `Gedachte Addition von Br₂ an Benzol zu 5,6-Dibromcyclohexa-1,3-dien. Addition an eine isolierte C=C-Bindung: ${de(add)} kJ/mol; Mesomerieenergie des Benzols: ${res} kJ/mol; Konjugationsenergie des Diens: ${CONJUGATION} kJ/mol. Wie groß ist Δ_rH?`,
          `Imagined addition of Br₂ to benzene giving 5,6-dibromocyclohexa-1,3-diene. Addition to an isolated C=C bond: ${en(add)} kJ/mol; resonance energy of benzene: ${res} kJ/mol; conjugation energy of the diene: ${CONJUGATION} kJ/mol. What is Δ_rH?`,
        ),
        dh,
        2,
        'kJ/mol',
        L(
          `Δ_rH = ${de(add)} + ${res} − ${CONJUGATION} = ${de(dh)} kJ/mol. Die Mesomerieenergie geht verloren (+), das Dien behält nur die kleine Konjugationsenergie (−). Die Addition wäre endotherm – Benzol wird substituiert.`,
          `Δ_rH = ${en(add)} + ${res} − ${CONJUGATION} = ${en(dh)} kJ/mol. The resonance energy is lost (+), the diene keeps only the small conjugation energy (−). The addition would be endothermic – benzene is substituted.`,
        ),
      );
    }
    case 9:
      return choice(
        L('Toluol (Methylbenzol) wird nitriert. Wohin geht die Nitrogruppe bevorzugt?', 'Toluene (methylbenzene) is nitrated. Where does the nitro group mainly go?'),
        [L('ortho und para', 'ortho and para'), L('meta', 'meta'), L('gleich verteilt (40 : 40 : 20)', 'evenly (40 : 40 : 20)'), L('an die Methylgruppe', 'onto the methyl group')],
        0,
        L('Die Methylgruppe schiebt Elektronen (+I). Beim o- und p-Angriff liegt die Ladung in einer Grenzformel am tertiären C-Atom – besser stabilisiert. Gemessen etwa 58 % o, 5 % m, 37 % p; Toluol reagiert etwa 25-mal schneller als Benzol.', 'The methyl group pushes electrons (+I). In o and p attack one structure puts the charge on the tertiary carbon – better stabilised. Measured about 58 % o, 5 % m, 37 % p; toluene reacts about 25 times faster than benzene.'),
      );
    case 10:
      return choice(
        L('Nitrobenzol wird ein zweites Mal nitriert. Welches Produkt entsteht hauptsächlich?', 'Nitrobenzene is nitrated a second time. Which product forms mainly?'),
        [L('1,3-Dinitrobenzol (meta)', '1,3-dinitrobenzene (meta)'), L('1,2-Dinitrobenzol (ortho)', '1,2-dinitrobenzene (ortho)'), L('1,4-Dinitrobenzol (para)', '1,4-dinitrobenzene (para)'), L('gar keins – Nitrobenzol reagiert nicht', 'none – nitrobenzene does not react')],
        0,
        L('Die Nitrogruppe zieht Elektronen ab (−I, −M). Beim o- und p-Angriff säße die positive Ladung neben dem positiv geladenen N-Atom. Der meta-Angriff vermeidet das (etwa 93 % meta). Die Reaktion ist viel langsamer als bei Benzol, findet aber statt.', 'The nitro group withdraws electrons (−I, −M). In o and p attack the positive charge would sit next to the positively charged nitrogen. Meta attack avoids this (about 93 % meta). The reaction is much slower than with benzene, but it does happen.'),
      );
    case 11: {
      const sub = pick(['oh', 'ch3', 'nh2'] as const, rand);
      const pos = pick(['o', 'p', 'm'] as const, rand);
      const s = SUBSTITUENTS[sub];
      const n = rateStructures(s, pos).structures.length;
      const posName = { o: L('ortho', 'ortho'), m: L('meta', 'meta'), p: L('para', 'para') }[pos];
      return numeric(
        L(`Wie viele Grenzformeln hat der σ-Komplex beim ${posName.de}-Angriff an ${s.compound.de}? (Alle Grenzformeln mit Oktett an C, N, O zählen.)`, `How many resonance structures does the σ complex have for ${posName.en} attack on ${s.compound.en}? (Count all structures with octets on C, N, O.)`),
        n,
        0,
        '',
        n === 4
          ? L(`4: drei mit der Ladung im Ring, eine davon am C-Atom mit dem Substituenten – dort hilft das freie Elektronenpaar von ${s.label} mit einer vierten Grenzformel (C=${s.exoLabel ?? s.label}⁺).`, `4: three with the charge in the ring, one of them on the carbon with the substituent – there the lone pair of ${s.label} adds a fourth structure (C=${s.exoLabel ?? s.label}⁺).`)
          : L(`3: Die Ladung sitzt ortho und para zum angegriffenen C-Atom.${s.M > 0 ? ' Beim meta-Angriff erreicht sie das C-Atom mit dem Substituenten nie – keine vierte Grenzformel.' : ' Eine Methylgruppe hat kein freies Elektronenpaar.'}`, `3: the charge sits ortho and para to the attacked carbon.${s.M > 0 ? ' In meta attack it never reaches the carbon with the substituent – no fourth structure.' : ' A methyl group has no lone pair.'}`),
      );
    }
    case 12:
      return choice(
        L('Welcher Stoff reagiert am schnellsten mit Brom (elektrophile Substitution)?', 'Which substance reacts fastest with bromine (electrophilic substitution)?'),
        [L('Phenol', 'phenol'), L('Benzol', 'benzene'), L('Chlorbenzol', 'chlorobenzene'), L('Nitrobenzol', 'nitrobenzene')],
        0,
        L('Phenol ist durch den +M-Effekt der OH-Gruppe stark aktiviert und entfärbt sogar Bromwasser ohne Katalysator. Chlorbenzol und Nitrobenzol sind desaktiviert (langsamer als Benzol).', 'Phenol is strongly activated by the +M effect of the OH group and even decolourises bromine water without a catalyst. Chlorobenzene and nitrobenzene are deactivated (slower than benzene).'),
      );
    case 13:
      return choice(
        L('Toluol und Brom werden im Licht erhitzt (ohne Katalysator). Was entsteht?', 'Toluene and bromine are heated in light (no catalyst). What forms?'),
        [
          L('Benzylbromid C₆H₅CH₂Br – radikalische Substitution an der Seitenkette', 'benzyl bromide C₆H₅CH₂Br – radical substitution on the side chain'),
          L('2- und 4-Bromtoluol – elektrophile Substitution am Ring', '2- and 4-bromotoluene – electrophilic substitution on the ring'),
          L('ein Additionsprodukt am Ring', 'an addition product on the ring'),
          L('nichts', 'nothing'),
        ],
        0,
        L('Merkregel SSS: Sonnenlicht, Siedehitze → Seitenkette (Radikale). KKK: Kälte, Katalysator → Kern (elektrophil). Das Benzyl-Radikal ist mesomeriestabilisiert.', 'Rule of thumb: light and heat → side chain (radicals). Cold and catalyst → ring (electrophilic). The benzyl radical is resonance-stabilised.'),
      );
    case 14: {
      const mB = [7.81, 15.6, 3.9, 11.7][round % 4]!;
      const y = [0.8, 0.75, 0.9, 0.65][round % 4]!;
      const m = productMass(mB, 'C6H6', 'C6H5Br', y);
      const mm = Math.round(m * 100) / 100;
      return numeric(
        L(
          `${de(mB, 2)} g Benzol werden bromiert (M(C₆H₆) = 78,11 g/mol, M(C₆H₅Br) = 157,01 g/mol). Die Ausbeute beträgt ${de(y * 100)} %. Welche Masse Brombenzol erhält man (in g)?`,
          `${en(mB, 2)} g of benzene are brominated (M(C₆H₆) = 78.11 g/mol, M(C₆H₅Br) = 157.01 g/mol). The yield is ${en(y * 100)} %. What mass of bromobenzene is obtained (in g)?`,
        ),
        mm,
        0.05,
        'g',
        L(
          `n(C₆H₆) = ${de(mB, 2)} g : 78,11 g/mol = ${de(mB / 78.11, 4)} mol. Verhältnis 1 : 1, also m(C₆H₅Br) = ${de(mB / 78.11, 4)} mol · 157,01 g/mol · ${de(y, 2)} = ${de(mm, 2)} g.`,
          `n(C₆H₆) = ${en(mB, 2)} g : 78.11 g/mol = ${en(mB / 78.11, 4)} mol. Ratio 1 : 1, so m(C₆H₅Br) = ${en(mB / 78.11, 4)} mol · 157.01 g/mol · ${en(y, 2)} = ${en(mm, 2)} g.`,
        ),
      );
    }
    default:
      return makeTask(1);
  }
}

export function checkTask(task: SeTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  const s = raw.trim().replace(/\s+/g, '').replace(/kJ\/mol$/i, '').replace(/g$/i, '').replace('−', '-').replace(',', '.');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
