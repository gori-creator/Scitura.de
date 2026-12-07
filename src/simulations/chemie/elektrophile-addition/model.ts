/**
 * Rechenlogik der elektrophilen Addition: Teilschritte der Mechanismen mit
 * Gleichungen (Bilanzprüfung über den Kern), Reaktionsenthalpien aus mittleren
 * Bindungsenthalpien und über Bildungsenthalpien (Hess), schematische
 * Energieprofile, Markownikow-Modell, Stereochemie der anti-Addition,
 * Bromwasser-Probe, Konkurrenzmodell, Bromzahl und Übungsaufgaben.
 *
 * Zahlen ohne Quelle sind als Modellwerte gekennzeichnet; sie geben Verhältnisse
 * richtig wieder, sind aber keine Messwerte.
 */
import { GAS_CONSTANT, MEAN_BOND_ENTHALPY, THERMO, checkBalance, parseEquation, type EnergyStage } from '../../../sim-core/chem';

/** Zweisprachiger Text. */
export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Reaktionen und Teilschritte                                         */
/* ------------------------------------------------------------------ */

/** Reaktionen der Ansicht „Mechanismus“. */
export type Reaction = 'br2' | 'hbr' | 'h2o' | 'hcl';
export const REACTIONS: readonly Reaction[] = ['br2', 'hbr', 'h2o', 'hcl'];

export const REACTION_NAME: Record<Reaction, Localized> = {
  br2: L('Ethen + Brom', 'Ethene + bromine'),
  hbr: L('Ethen + Bromwasserstoff', 'Ethene + hydrogen bromide'),
  h2o: L('Ethen + Wasser (Säure als Katalysator)', 'Ethene + water (acid catalyst)'),
  hcl: L('Ethin + Chlorwasserstoff → Vinylchlorid', 'Ethyne + hydrogen chloride → vinyl chloride'),
};

/** Art eines Teilschritts: Polarisierung, Bildung der Zwischenstufe, Angriff des Nucleophils, Abspaltung H⁺, Summe. */
export type StepKind = 'polar' | 'ion' | 'attack' | 'deprot' | 'sum';

export interface MechStep {
  kind: StepKind;
  /** Gleichung in der Schreibweise des Kern-Formelwerkzeugs (für die Bilanz); `null` beim π-Komplex */
  equation: string | null;
  /** Gleichung zum Anzeigen (mit Zwischenstufen in Worten) */
  title: Localized;
  /** Erklärung in einem Satz */
  text: Localized;
}

/** Zahl der Teilschritte je Reaktion (immer vier, mit Summe als letztem). */
export const STEP_COUNT = 4;

/** Teilschritte je Reaktion. Der letzte ist immer die Summengleichung. */
export function mechanismSteps(r: Reaction): MechStep[] {
  switch (r) {
    case 'br2':
      return [
        {
          kind: 'polar',
          equation: null,
          title: L('1 Polarisierung: π-Komplex', '1 Polarisation: π complex'),
          text: L(
            'Das Br₂-Molekül nähert sich der elektronenreichen Doppelbindung. Die π-Elektronen stoßen die Elektronen der Br–Br-Bindung ab: Das nahe Bromatom wird δ+, das ferne δ−.',
            'The Br₂ molecule approaches the electron-rich double bond. The π electrons repel the electrons of the Br–Br bond: the near bromine atom becomes δ+, the far one δ−.',
          ),
        },
        {
          kind: 'ion',
          equation: 'C2H4 + Br2 -> C2H4Br+ + Br-',
          title: L('2 Bromonium-Ion und Bromid-Ion', '2 Bromonium ion and bromide ion'),
          text: L(
            'Das π-Elektronenpaar greift das δ+-Bromatom an, die Br–Br-Bindung bricht heterolytisch. Es entstehen ein ringförmiges Bromonium-Ion und ein Bromid-Ion.',
            'The π electron pair attacks the δ+ bromine atom and the Br–Br bond breaks heterolytically. A cyclic bromonium ion and a bromide ion form.',
          ),
        },
        {
          kind: 'attack',
          equation: 'C2H4Br+ + Br- -> C2H4Br2',
          title: L('3 Rückseitenangriff des Bromid-Ions', '3 Back-side attack of the bromide ion'),
          text: L(
            'Das Bromid-Ion (Nucleophil) greift ein C-Atom von der Seite an, die das Bromatom nicht abschirmt. Der Ring öffnet sich: 1,2-Dibromethan.',
            'The bromide ion (nucleophile) attacks a carbon atom from the side not shielded by the bromine atom. The ring opens: 1,2-dibromoethane.',
          ),
        },
        {
          kind: 'sum',
          equation: 'C2H4 + Br2 -> C2H4Br2',
          title: L('Summe: Addition', 'Sum: addition'),
          text: L('Aus zwei Teilchen wird eines; die Doppelbindung wird zur Einfachbindung.', 'Two particles become one; the double bond becomes a single bond.'),
        },
      ];
    case 'hbr':
      return [
        {
          kind: 'polar',
          equation: null,
          title: L('1 Polarisierung: π-Komplex', '1 Polarisation: π complex'),
          text: L(
            'HBr ist schon polar (δ+ am H). Das H-Atom nähert sich der Doppelbindung; die Polarisierung wird stärker.',
            'HBr is already polar (δ+ on H). The hydrogen atom approaches the double bond and the polarisation increases.',
          ),
        },
        {
          kind: 'ion',
          equation: 'C2H4 + HBr -> C2H5+ + Br-',
          title: L('2 Carbokation und Bromid-Ion', '2 Carbocation and bromide ion'),
          text: L(
            'Das π-Elektronenpaar bindet das Proton. Am anderen C-Atom fehlt jetzt ein Elektronenpaar: ein Carbokation (Ethyl-Kation).',
            'The π electron pair binds the proton. The other carbon atom now lacks an electron pair: a carbocation (ethyl cation).',
          ),
        },
        {
          kind: 'attack',
          equation: 'C2H5+ + Br- -> C2H5Br',
          title: L('3 Angriff des Bromid-Ions', '3 Attack of the bromide ion'),
          text: L('Das Bromid-Ion gibt ein freies Elektronenpaar an das positive C-Atom: Bromethan.', 'The bromide ion donates a lone pair to the positive carbon atom: bromoethane.'),
        },
        {
          kind: 'sum',
          equation: 'C2H4 + HBr -> C2H5Br',
          title: L('Summe: Addition', 'Sum: addition'),
          text: L('H und Br addieren an die beiden C-Atome der Doppelbindung.', 'H and Br add to the two carbon atoms of the double bond.'),
        },
      ];
    case 'h2o':
      return [
        {
          kind: 'ion',
          equation: 'C2H4 + H3O+ -> C2H5+ + H2O',
          title: L('1 Protonierung durch H₃O⁺', '1 Protonation by H₃O⁺'),
          text: L(
            'Wasser allein ist ein zu schwaches Elektrophil. Das Oxonium-Ion der Säure gibt ein Proton an die Doppelbindung ab: Carbokation.',
            'Water alone is too weak an electrophile. The oxonium ion of the acid transfers a proton to the double bond: carbocation.',
          ),
        },
        {
          kind: 'attack',
          equation: 'C2H5+ + H2O -> C2H5OH2+',
          title: L('2 Angriff eines Wassermoleküls', '2 Attack of a water molecule'),
          text: L('Ein Wassermolekül (Nucleophil) bindet mit einem freien Elektronenpaar an das Carbokation.', 'A water molecule (nucleophile) binds to the carbocation with a lone pair.'),
        },
        {
          kind: 'deprot',
          equation: 'C2H5OH2+ + H2O -> C2H5OH + H3O+',
          title: L('3 Abgabe des Protons', '3 Loss of the proton'),
          text: L(
            'Ein weiteres Wassermolekül nimmt ein Proton auf. Ethanol entsteht, und das Oxonium-Ion ist wieder da: Es ist ein Katalysator.',
            'Another water molecule takes up a proton. Ethanol forms and the oxonium ion is back: it is a catalyst.',
          ),
        },
        {
          kind: 'sum',
          equation: 'C2H4 + H2O -> C2H5OH',
          title: L('Summe: Hydratisierung', 'Sum: hydration'),
          text: L('H₃O⁺ steht links und rechts und fällt in der Summe heraus.', 'H₃O⁺ appears on both sides and cancels in the sum.'),
        },
      ];
    case 'hcl':
      return [
        {
          kind: 'polar',
          equation: null,
          title: L('1 Polarisierung: π-Komplex', '1 Polarisation: π complex'),
          text: L(
            'Ethin hat eine Dreifachbindung (zwei π-Bindungen). Das δ+-H-Atom des Chlorwasserstoffs nähert sich ihr.',
            'Ethyne has a triple bond (two π bonds). The δ+ hydrogen atom of hydrogen chloride approaches it.',
          ),
        },
        {
          kind: 'ion',
          equation: 'C2H2 + HCl -> C2H3+ + Cl-',
          title: L('2 Vinyl-Kation und Chlorid-Ion', '2 Vinyl cation and chloride ion'),
          text: L(
            'Ein π-Elektronenpaar bindet das Proton; eine π-Bindung bleibt. Das Vinyl-Kation ist wenig stabil, deshalb braucht man in der Technik einen Katalysator (Quecksilber(II)-chlorid).',
            'One π electron pair binds the proton and one π bond remains. The vinyl cation is not very stable, so industry uses a catalyst (mercury(II) chloride).',
          ),
        },
        {
          kind: 'attack',
          equation: 'C2H3+ + Cl- -> C2H3Cl',
          title: L('3 Angriff des Chlorid-Ions', '3 Attack of the chloride ion'),
          text: L('Das Chlorid-Ion bindet an das positive C-Atom: Chlorethen (Vinylchlorid), der Grundstoff für PVC.', 'The chloride ion binds to the positive carbon atom: chloroethene (vinyl chloride), the monomer of PVC.'),
        },
        {
          kind: 'sum',
          equation: 'C2H2 + HCl -> C2H3Cl',
          title: L('Summe: Addition an die Dreifachbindung', 'Sum: addition to the triple bond'),
          text: L('Aus der Dreifachbindung wird eine Doppelbindung.', 'The triple bond becomes a double bond.'),
        },
      ];
  }
}

/** Ist die Gleichung eines Schritts ausgeglichen (Atome und Ladung)? `true` für Schritte ohne Gleichung. */
export function stepBalanced(step: MechStep): boolean {
  if (!step.equation) return true;
  return checkBalance(parseEquation(step.equation)).balanced;
}

/** Ladungssumme einer Seite der Gleichung (zur Anzeige „Ladung links = rechts“). */
export function sideCharge(equation: string, side: 'left' | 'right'): number {
  const eq = parseEquation(equation);
  const terms = side === 'left' ? eq.reactants : eq.products;
  return terms.reduce((s, t) => s + t.coefficient * t.formula.charge, 0);
}

/** Elektrophil und Nucleophil je Reaktion (als Formeltext). */
export const ELECTROPHILE: Record<Reaction, string> = { br2: 'Br_{2} (Brδ+)', hbr: 'Hδ+ in HBr', h2o: 'H_{3}O⁺', hcl: 'Hδ+ in HCl' };
export const NUCLEOPHILE: Record<Reaction, string> = { br2: 'Br⁻', hbr: 'Br⁻', h2o: 'H_{2}O', hcl: 'Cl⁻' };

/** Zwischenstufe je Reaktion. */
export const INTERMEDIATE: Record<Reaction, Localized> = {
  br2: L('Bromonium-Ion (Dreiring)', 'bromonium ion (three-membered ring)'),
  hbr: L('Carbokation (Ethyl-Kation)', 'carbocation (ethyl cation)'),
  h2o: L('Carbokation, dann Alkyloxonium-Ion', 'carbocation, then alkyloxonium ion'),
  hcl: L('Vinyl-Kation', 'vinyl cation'),
};

export const PRODUCT_NAME: Record<Reaction, Localized> = {
  br2: L('1,2-Dibromethan', '1,2-dibromoethane'),
  hbr: L('Bromethan', 'bromoethane'),
  h2o: L('Ethanol', 'ethanol'),
  hcl: L('Chlorethen (Vinylchlorid)', 'chloroethene (vinyl chloride)'),
};

/* ------------------------------------------------------------------ */
/* Energetik                                                          */
/* ------------------------------------------------------------------ */

/** Reagenzien der Ansicht „Energie“ (an Ethen, außer `c2h2-hcl` an Ethin). */
export type Addend = 'br2' | 'cl2' | 'hbr' | 'hcl' | 'h2o' | 'h2' | 'c2h2-hcl';
export const ADDENDS: readonly Addend[] = ['br2', 'cl2', 'hbr', 'hcl', 'h2o', 'h2', 'c2h2-hcl'];

export const ADDEND_LABEL: Record<Addend, string> = {
  br2: 'Br_{2}',
  cl2: 'Cl_{2}',
  hbr: 'HBr',
  hcl: 'HCl',
  h2o: 'H_{2}O',
  h2: 'H_{2}',
  'c2h2-hcl': 'C_{2}H_{2} + HCl',
};

export const ADDEND_EQUATION: Record<Addend, string> = {
  br2: 'C2H4 + Br2 -> C2H4Br2',
  cl2: 'C2H4 + Cl2 -> C2H4Cl2',
  hbr: 'C2H4 + HBr -> C2H5Br',
  hcl: 'C2H4 + HCl -> C2H5Cl',
  h2o: 'C2H4 + H2O -> C2H5OH',
  h2: 'C2H4 + H2 -> C2H6',
  'c2h2-hcl': 'C2H2 + HCl -> C2H3Cl',
};

export const ADDEND_PRODUCT: Record<Addend, Localized> = {
  br2: L('1,2-Dibromethan', '1,2-dibromoethane'),
  cl2: L('1,2-Dichlorethan', '1,2-dichloroethane'),
  hbr: L('Bromethan', 'bromoethane'),
  hcl: L('Chlorethan', 'chloroethane'),
  h2o: L('Ethanol', 'ethanol'),
  h2: L('Ethan', 'ethane'),
  'c2h2-hcl': L('Chlorethen', 'chloroethene'),
};

/** Gebrochene und gebildete Bindungen (Schlüssel der Tabelle `MEAN_BOND_ENTHALPY`). */
export const BONDS: Record<Addend, { broken: string[]; formed: string[] }> = {
  br2: { broken: ['C=C', 'Br-Br'], formed: ['C-C', 'C-Br', 'C-Br'] },
  cl2: { broken: ['C=C', 'Cl-Cl'], formed: ['C-C', 'C-Cl', 'C-Cl'] },
  hbr: { broken: ['C=C', 'H-Br'], formed: ['C-C', 'C-H', 'C-Br'] },
  hcl: { broken: ['C=C', 'H-Cl'], formed: ['C-C', 'C-H', 'C-Cl'] },
  h2o: { broken: ['C=C', 'O-H'], formed: ['C-C', 'C-H', 'C-O'] },
  h2: { broken: ['C=C', 'H-H'], formed: ['C-C', 'C-H', 'C-H'] },
  'c2h2-hcl': { broken: ['C#C', 'H-Cl'], formed: ['C=C', 'C-H', 'C-Cl'] },
};

/** Mittlere Bindungsenthalpie (kJ/mol) aus der Kern-Tabelle. */
export function meanBond(key: string): number {
  const v = MEAN_BOND_ENTHALPY[key];
  if (v === undefined) throw new Error(`Bindung fehlt: ${key}`);
  return v;
}

export interface BondEnergetics {
  broken: number;
  formed: number;
  /** Δ_rH = Σ gebrochen − Σ gebildet */
  dH: number;
}

/** Reaktionsenthalpie aus mittleren Bindungsenthalpien. */
export function bondEnergetics(a: Addend): BondEnergetics {
  const b = BONDS[a];
  const broken = b.broken.reduce((s, k) => s + meanBond(k), 0);
  const formed = b.formed.reduce((s, k) => s + meanBond(k), 0);
  return { broken, formed, dH: broken - formed };
}

/** Bildungsenthalpien (Kern THERMO, alles gasförmig) für den Hess-Weg; nicht für jede Reaktion vorhanden. */
export const HESS_SPECIES: Partial<Record<Addend, { left: string[]; right: string }>> = {
  h2: { left: ['C2H4(g)', 'H2(g)'], right: 'C2H6(g)' },
  h2o: { left: ['C2H4(g)', 'H2O(g)'], right: 'C2H5OH(g)' },
  hcl: { left: ['C2H4(g)', 'HCl(g)'], right: 'C2H5Cl(g)' },
};

export function formationEnthalpy(species: string): number {
  const e = THERMO.find((t) => t.species === species);
  if (!e) throw new Error(`Stoff fehlt: ${species}`);
  return e.dHf;
}

/** Δ_rH über Bildungsenthalpien oder `null`, wenn die Daten fehlen. */
export function hessEnthalpy(a: Addend): number | null {
  const s = HESS_SPECIES[a];
  if (!s) return null;
  return formationEnthalpy(s.right) - s.left.reduce((sum, x) => sum + formationEnthalpy(x), 0);
}

/**
 * Schematisches Energieprofil (Modellwerte in kJ/mol relativ zu den Edukten):
 * nur Δ_rH ist ein Rechenwert (aus mittleren Bindungsenthalpien), Höhen der
 * Übergangszustände und der Zwischenstufe sind gewählt, damit die Reihenfolge
 * stimmt (Carbokation höher als Bromonium-Ion, Vinyl-Kation am höchsten).
 */
export function additionProfile(r: Reaction | Addend): EnergyStage[] {
  const end = r === 'hcl' ? bondEnergetics('c2h2-hcl').dH : bondEnergetics(r as Addend).dH;
  const lab = (de: string, en: string) => ({ de, en });
  const reactants = { kind: 'state' as const, energy: 0, label: lab('Edukte', 'reactants') };
  const products = { kind: 'state' as const, energy: end, label: lab('Produkt', 'product') };
  if (r === 'h2o') {
    return [
      reactants,
      { kind: 'ts', energy: 92 },
      { kind: 'state', energy: 58, label: lab('Carbokation', 'carbocation') },
      { kind: 'ts', energy: 64 },
      { kind: 'state', energy: 18, label: lab('Oxonium-Ion', 'oxonium ion') },
      { kind: 'ts', energy: 32 },
      products,
    ];
  }
  const shape: Record<string, [number, number, number]> = {
    br2: [72, 28, 44],
    cl2: [64, 18, 34],
    hbr: [86, 48, 56],
    hcl: [112, 84, 92],
    'c2h2-hcl': [112, 84, 92],
    h2: [150, 120, 130],
  };
  const [ts1, mid, ts2] = shape[r] ?? [80, 40, 50];
  const midLabel = r === 'br2' ? lab('Bromonium-Ion', 'bromonium ion') : r === 'cl2' ? lab('Chloronium-Ion', 'chloronium ion') : r === 'hcl' || r === 'c2h2-hcl' ? lab('Vinyl-Kation', 'vinyl cation') : lab('Carbokation', 'carbocation');
  return [reactants, { kind: 'ts', energy: ts1 }, { kind: 'state', energy: mid, label: midLabel }, { kind: 'ts', energy: ts2 }, products];
}

/** Zum Mechanismus-Schritt passende Stelle im Profil (Index der Stufe, die hervorgehoben wird). */
export function profileIndexForStep(r: Reaction, step: number): number {
  const steps = mechanismSteps(r);
  const kind = steps[Math.max(0, Math.min(steps.length - 1, step))]!.kind;
  if (r === 'h2o') return [2, 4, 6, 6][step] ?? 6;
  if (kind === 'polar') return 0;
  if (kind === 'ion') return 2;
  return 4;
}

/* ------------------------------------------------------------------ */
/* Markownikow                                                         */
/* ------------------------------------------------------------------ */

export type Alkene = 'propen' | 'methylpropen';
export type Reagent = 'HBr' | 'HCl' | 'H2O';
export const ALKENES: readonly Alkene[] = ['propen', 'methylpropen'];
export const REAGENTS: readonly Reagent[] = ['HBr', 'HCl', 'H2O'];

export const ALKENE_NAME: Record<Alkene, Localized> = {
  propen: L('Propen', 'propene'),
  methylpropen: L('2-Methylpropen', '2-methylpropene'),
};

export const ALKENE_FORMULA: Record<Alkene, string> = { propen: 'CH_{2}=CH–CH_{3}', methylpropen: 'CH_{2}=C(CH_{3})_{2}' };

/** Klasse des Carbokations auf dem Markownikow-Weg (M) und dem anderen Weg (anti). */
export const CATION_CLASS: Record<Alkene, { M: 'sekundär' | 'tertiär'; anti: 'primär' }> = {
  propen: { M: 'sekundär', anti: 'primär' },
  methylpropen: { M: 'tertiär', anti: 'primär' },
};

/** Zahl der Alkylgruppen am positiven C-Atom (je eine +I-Wirkung). */
export function alkylGroups(cls: 'primär' | 'sekundär' | 'tertiär'): number {
  return cls === 'primär' ? 1 : cls === 'sekundär' ? 2 : 3;
}

export const CLASS_NAME: Record<'primär' | 'sekundär' | 'tertiär', Localized> = {
  primär: L('primär', 'primary'),
  sekundär: L('sekundär', 'secondary'),
  tertiär: L('tertiär', 'tertiary'),
};

/**
 * Modell: Unterschied der Aktivierungsenergien (kJ/mol) zwischen dem Weg über
 * das primäre Carbokation und dem Markownikow-Weg. Modellwerte, nach dem
 * Hammond-Postulat von der Stabilität der Kationen abgeleitet (je +I-Gruppe
 * mehr wird der Übergangszustand niedriger).
 */
export const ACTIVATION_GAP: Record<Alkene, number> = { propen: 20, methylpropen: 35 };

/** Anteil des Markownikow-Produkts bei der Temperatur T (K) im Modell gleicher Stoßfaktoren. */
export function markovnikovShare(a: Alkene, T = 298.15): number {
  const ratio = Math.exp((ACTIVATION_GAP[a] * 1000) / (GAS_CONSTANT * T));
  return ratio / (1 + ratio);
}

/** Verhältnis Markownikow-Produkt : anderes Produkt. */
export function markovnikovRatio(a: Alkene, T = 298.15): number {
  return Math.exp((ACTIVATION_GAP[a] * 1000) / (GAS_CONSTANT * T));
}

/** Produktnamen: Markownikow-Produkt (M) und anderes Produkt (anti). */
export function markovnikovProducts(a: Alkene, r: Reagent): { M: Localized; anti: Localized } {
  if (a === 'propen') {
    if (r === 'HBr') return { M: L('2-Brompropan', '2-bromopropane'), anti: L('1-Brompropan', '1-bromopropane') };
    if (r === 'HCl') return { M: L('2-Chlorpropan', '2-chloropropane'), anti: L('1-Chlorpropan', '1-chloropropane') };
    return { M: L('Propan-2-ol', 'propan-2-ol'), anti: L('Propan-1-ol', 'propan-1-ol') };
  }
  if (r === 'HBr') return { M: L('2-Brom-2-methylpropan', '2-bromo-2-methylpropane'), anti: L('1-Brom-2-methylpropan', '1-bromo-2-methylpropane') };
  if (r === 'HCl') return { M: L('2-Chlor-2-methylpropan', '2-chloro-2-methylpropane'), anti: L('1-Chlor-2-methylpropan', '1-chloro-2-methylpropane') };
  return { M: L('2-Methylpropan-2-ol', '2-methylpropan-2-ol'), anti: L('2-Methylpropan-1-ol', '2-methylpropan-1-ol') };
}

/** Gleichung der Addition (zur Bilanz) für Alken und Reagenz. */
export function markovnikovEquation(a: Alkene, r: Reagent): string {
  const alk = a === 'propen' ? 'C3H6' : 'C4H8';
  const prod = a === 'propen' ? { HBr: 'C3H7Br', HCl: 'C3H7Cl', H2O: 'C3H7OH' }[r] : { HBr: 'C4H9Br', HCl: 'C4H9Cl', H2O: 'C4H9OH' }[r];
  return `${alk} + ${r} -> ${prod}`;
}

/**
 * Schematisches Profil für beide Wege (Modellwerte in kJ/mol): gleiche Edukte
 * und Produktenergie, der Markownikow-Weg mit niedrigerem Übergangszustand und
 * stabilerem Kation.
 */
export function markovnikovProfiles(a: Alkene): { M: EnergyStage[]; anti: EnergyStage[] } {
  const gap = ACTIVATION_GAP[a];
  const end = -60;
  const lab = (de: string, en: string) => ({ de, en });
  const anti: EnergyStage[] = [
    { kind: 'state', energy: 0, label: lab('Edukte', 'reactants') },
    { kind: 'ts', energy: 95 },
    { kind: 'state', energy: 70, label: lab('primär', 'primary') },
    { kind: 'ts', energy: 78 },
    { kind: 'state', energy: end, label: lab('Produkt', 'product') },
  ];
  const M: EnergyStage[] = [
    { kind: 'state', energy: 0, label: lab('Edukte', 'reactants') },
    { kind: 'ts', energy: 95 - gap },
    { kind: 'state', energy: 70 - gap * 1.4, label: lab(a === 'propen' ? 'sekundär' : 'tertiär', a === 'propen' ? 'secondary' : 'tertiary') },
    { kind: 'ts', energy: 78 - gap * 1.4 + 2 },
    { kind: 'state', energy: end - 4, label: lab('Produkt', 'product') },
  ];
  return { M, anti };
}

/* ------------------------------------------------------------------ */
/* Stereochemie                                                        */
/* ------------------------------------------------------------------ */

export type StereoSubstrate = 'cyclohexen' | 'zbuten' | 'ebuten';
export const STEREO_SUBSTRATES: readonly StereoSubstrate[] = ['cyclohexen', 'zbuten', 'ebuten'];
export type AttackSide = 'unten' | 'oben';

export const SUBSTRATE_NAME: Record<StereoSubstrate, Localized> = {
  cyclohexen: L('Cyclohexen', 'cyclohexene'),
  zbuten: L('(Z)-But-2-en (cis)', '(Z)-but-2-ene (cis)'),
  ebuten: L('(E)-But-2-en (trans)', '(E)-but-2-ene (trans)'),
};

export interface StereoOutcome {
  /** Ist der gewählte Angriff möglich? (von der Seite des Bromonium-Brom nicht) */
  possible: boolean;
  /** Lage der Bromatome im Produkt */
  relation: 'anti' | 'syn';
  product: Localized;
  /** Art des Produkts: Enantiomerenpaar (Racemat) oder meso-Form */
  kind: 'racemat' | 'meso';
}

/**
 * Ergebnis der Addition von Br₂: Das Bromonium-Ion liegt auf einer Seite
 * (hier oben), der Angriff des Bromids ist nur von der anderen Seite möglich
 * (anti-Addition).
 */
export function stereoOutcome(s: StereoSubstrate, side: AttackSide): StereoOutcome {
  const possible = side === 'unten';
  const relation = possible ? 'anti' : 'syn';
  if (s === 'cyclohexen') {
    return {
      possible,
      relation,
      product: possible ? L('trans-1,2-Dibromcyclohexan', 'trans-1,2-dibromocyclohexane') : L('cis-1,2-Dibromcyclohexan (entsteht nicht)', 'cis-1,2-dibromocyclohexane (does not form)'),
      kind: possible ? 'racemat' : 'meso',
    };
  }
  // anti-Addition: (E) → meso, (Z) → Racemat; syn wäre umgekehrt
  const eMeso = s === 'ebuten';
  const meso = possible ? eMeso : !eMeso;
  return {
    possible,
    relation,
    product: meso ? L('meso-2,3-Dibrombutan', 'meso-2,3-dibromobutane') : L('(2R,3R)- und (2S,3S)-2,3-Dibrombutan (Racemat)', '(2R,3R)- and (2S,3S)-2,3-dibromobutane (racemate)'),
    kind: meso ? 'meso' : 'racemat',
  };
}

/* ------------------------------------------------------------------ */
/* Bromwasser-Probe                                                    */
/* ------------------------------------------------------------------ */

export type Sample = 'hexan' | 'hexen' | 'oel' | 'kokos';
export const SAMPLES: readonly Sample[] = ['hexan', 'hexen', 'oel', 'kokos'];

export const SAMPLE_NAME: Record<Sample, Localized> = {
  hexan: L('Hexan', 'hexane'),
  hexen: L('Hex-1-en', 'hex-1-ene'),
  oel: L('Pflanzenöl', 'vegetable oil'),
  kokos: L('Kokosfett', 'coconut fat'),
};

/**
 * Wie viele Tropfen Bromwasser die Probe durch Addition entfärbt (Modell,
 * proportional zur Stoffmenge an C=C-Doppelbindungen in der Probe; Hexan hat
 * keine). Pflanzenöl (viel Öl- und Linolsäure) gegen Kokosfett (fast nur
 * gesättigte Fettsäuren).
 */
export const ADDITION_CAPACITY: Record<Sample, number> = { hexan: 0, hexen: 12, oel: 6, kokos: 1 };

/** Geschwindigkeit der Substitution im Licht (Tropfen je s bei voller Lichtstärke, Modell). */
export const SUBSTITUTION_RATE = 0.06;

export interface TubeState {
  /** zugegebene Tropfen */
  added: number;
  /** durch Addition verbraucht */
  addition: number;
  /** durch Substitution verbraucht (im Licht) */
  substitution: number;
}

export function emptyTube(): TubeState {
  return { added: 0, addition: 0, substitution: 0 };
}

/** Noch freies Brom (in Tropfen). */
export function freeBromine(t: TubeState): number {
  return Math.max(0, t.added - t.addition - t.substitution);
}

/** Einen Tropfen zugeben: Die Addition läuft sofort ab, solange Doppelbindungen da sind. */
export function addDrop(t: TubeState, s: Sample): TubeState {
  const added = t.added + 1;
  const room = Math.max(0, ADDITION_CAPACITY[s] - t.addition);
  const free = added - t.addition - t.substitution;
  const take = Math.min(room, free);
  return { added, addition: t.addition + take, substitution: t.substitution };
}

/** Zeit vergeht: Im Licht wird freies Brom langsam durch Substitution verbraucht (es entsteht HBr). */
export function advanceTube(t: TubeState, light: number, dt: number): TubeState {
  const free = freeBromine(t);
  if (free <= 0 || light <= 0) return t;
  const used = Math.min(free, SUBSTITUTION_RATE * light * dt);
  return { ...t, substitution: t.substitution + used };
}

/** Färbt sich das feuchte Indikatorpapier (HBr aus der Substitution)? */
export function hbrFormed(t: TubeState): boolean {
  return t.substitution > 0.05;
}

/** Bromzahl: g Br₂, die 100 g Stoff addieren (n Doppelbindungen je Molekül, molare Masse in g/mol). */
export const M_BR2 = 159.808;
export function bromineNumber(molarMass: number, doubleBonds: number): number {
  return (doubleBonds * M_BR2 * 100) / molarMass;
}

export const FATTY_ACIDS: readonly { id: string; name: Localized; formula: string; M: number; db: number }[] = [
  { id: 'stearin', name: L('Stearinsäure', 'stearic acid'), formula: 'C_{18}H_{36}O_{2}', M: 284.48, db: 0 },
  { id: 'oel', name: L('Ölsäure', 'oleic acid'), formula: 'C_{18}H_{34}O_{2}', M: 282.46, db: 1 },
  { id: 'linol', name: L('Linolsäure', 'linoleic acid'), formula: 'C_{18}H_{32}O_{2}', M: 280.45, db: 2 },
  { id: 'linolen', name: L('Linolensäure', 'linolenic acid'), formula: 'C_{18}H_{30}O_{2}', M: 278.43, db: 3 },
];

/* ------------------------------------------------------------------ */
/* Konkurrenzversuch                                                   */
/* ------------------------------------------------------------------ */

/** Nucleophile, die das Bromonium-Ion öffnen können. */
export type Nucleophile = 'Br' | 'Cl' | 'H2O';

/** Relative Geschwindigkeitskonstanten je mol/L (Modellwerte). */
export const NUCLEOPHILE_K: Record<Nucleophile, number> = { Br: 1, Cl: 0.5, H2O: 0.01 };
/** Stoffmengenkonzentration von Wasser in verdünnter Lösung (mol/L). */
export const WATER_CONC = 55.5;

export const COMPETITION_PRODUCT: Record<Nucleophile, Localized> = {
  Br: L('1,2-Dibromethan', '1,2-dibromoethane'),
  Cl: L('1-Brom-2-chlorethan', '1-bromo-2-chloroethane'),
  H2O: L('2-Bromethanol', '2-bromoethanol'),
};

export const COMPETITION_FORMULA: Record<Nucleophile, string> = { Br: 'BrCH_{2}CH_{2}Br', Cl: 'BrCH_{2}CH_{2}Cl', H2O: 'BrCH_{2}CH_{2}OH' };

/**
 * Anteile der Produkte, wenn ein Bromonium-Ion von Br⁻, Cl⁻ oder Wasser
 * geöffnet wird (Konzentrationen in mol/L). `water` = false: ohne Wasser
 * (z. B. Brom in Dichlormethan).
 */
export function competitionShares(cCl: number, cBr: number, water = true): Record<Nucleophile, number> {
  const w: Record<Nucleophile, number> = {
    Br: NUCLEOPHILE_K.Br * Math.max(0, cBr),
    Cl: NUCLEOPHILE_K.Cl * Math.max(0, cCl),
    H2O: water ? NUCLEOPHILE_K.H2O * WATER_CONC : 0,
  };
  const sum = w.Br + w.Cl + w.H2O;
  if (sum <= 0) return { Br: 0, Cl: 0, H2O: 0 };
  return { Br: w.Br / sum, Cl: w.Cl / sum, H2O: w.H2O / sum };
}

/** Gleichungen der drei Konkurrenzprodukte aus dem Bromonium-Ion. */
export const COMPETITION_EQUATION: Record<Nucleophile, string> = {
  Br: 'C2H4Br+ + Br- -> C2H4Br2',
  Cl: 'C2H4Br+ + Cl- -> C2H4BrCl',
  H2O: 'C2H4Br+ + H2O -> C2H4BrOH + H+',
};

/* ------------------------------------------------------------------ */
/* Übungsaufgaben                                                      */
/* ------------------------------------------------------------------ */

export const TASK_COUNT = 14;

export interface AeTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Localized;
  /** Auswahl (Texte, `subText`-Schreibweise erlaubt) oder `null` bei Zahl */
  options: Localized[] | null;
  /** Index der richtigen Auswahl (0-basiert) oder Zahlenwert */
  answer: number;
  /** zulässige Abweichung bei Zahlen (absolut) */
  tolerance?: number;
  unit?: string;
  solution: Localized;
}

/** Einfacher Zufallsgenerator (gleiche Aufgabe für gleiche Nummer). */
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

/** Aufgabe Nummer n (ab 1). Die Art wiederholt sich alle 14 Aufgaben, Zahlen und Reihenfolge wechseln. */
export function makeTask(n: number): AeTask {
  const kind = ((Math.max(1, Math.round(n)) - 1) % TASK_COUNT) + 1;
  const rand = rng(n * 31 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): AeTask => {
    const s = shuffled(opts, correct, rand);
    return { n, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  switch (kind) {
    case 1:
      return choice(
        L('Welches Teilchen greift bei der Addition von Brom an Ethen als Elektrophil an?', 'Which particle attacks as the electrophile in the addition of bromine to ethene?'),
        [L('das polarisierte Br₂-Molekül (Brδ+)', 'the polarised Br₂ molecule (Brδ+)'), L('das Bromid-Ion Br⁻', 'the bromide ion Br⁻'), L('das Brom-Radikal Br·', 'the bromine radical Br·'), L('die C=C-Doppelbindung', 'the C=C double bond')],
        0,
        L(
          'Elektrophile suchen Elektronen. Das δ+-Bromatom des polarisierten Br₂ wird von den π-Elektronen angegriffen. Die Doppelbindung ist der Elektronenpaar-Spender, Br⁻ ist das Nucleophil im zweiten Schritt.',
          'Electrophiles seek electrons. The δ+ bromine atom of the polarised Br₂ is attacked by the π electrons. The double bond donates the electron pair; Br⁻ is the nucleophile in the second step.',
        ),
      );
    case 2:
      return choice(
        L('In welcher Reihenfolge laufen die Teilschritte der Addition von Brom ab?', 'In which order do the steps of the bromine addition happen?'),
        [
          L('Polarisierung → Bromonium-Ion → Angriff von Br⁻', 'polarisation → bromonium ion → attack of Br⁻'),
          L('Bromonium-Ion → Polarisierung → Angriff von Br⁻', 'bromonium ion → polarisation → attack of Br⁻'),
          L('Spaltung in Br-Radikale → Kette → Abbruch', 'splitting into Br radicals → chain → termination'),
          L('Angriff von Br⁻ → Bromonium-Ion → Polarisierung', 'attack of Br⁻ → bromonium ion → polarisation'),
        ],
        0,
        L('Erst wird Br₂ an der Doppelbindung polarisiert, dann entsteht das Bromonium-Ion, zuletzt öffnet das Bromid-Ion den Ring.', 'First Br₂ is polarised at the double bond, then the bromonium ion forms, finally the bromide ion opens the ring.'),
      );
    case 3:
      return choice(
        L('Welches Produkt entsteht aus Ethen und Brom?', 'Which product forms from ethene and bromine?'),
        [L('1,2-Dibromethan', '1,2-dibromoethane'), L('1,1-Dibromethan', '1,1-dibromoethane'), L('Bromethan und HBr', 'bromoethane and HBr'), L('Bromethen und HBr', 'bromoethene and HBr')],
        0,
        L('Je ein Bromatom bindet an eines der beiden C-Atome der Doppelbindung: BrCH₂–CH₂Br. Bei einer Addition entsteht kein zweites Produkt wie HBr.', 'One bromine atom binds to each carbon atom of the double bond: BrCH₂–CH₂Br. An addition gives no second product such as HBr.'),
      );
    case 4:
      return choice(
        L('Hexan und Hex-1-en stehen im Dunkeln. In beide gibt man Bromwasser. Was beobachtet man?', 'Hexane and hex-1-ene are kept in the dark. Bromine water is added to both. What do you observe?'),
        [
          L('Nur Hex-1-en entfärbt sich sofort.', 'Only hex-1-ene decolourises at once.'),
          L('Nur Hexan entfärbt sich sofort.', 'Only hexane decolourises at once.'),
          L('Beide entfärben sich sofort.', 'Both decolourise at once.'),
          L('Keines entfärbt sich, auch nicht im Licht.', 'Neither decolourises, not even in light.'),
        ],
        0,
        L('Die Addition an die Doppelbindung braucht kein Licht. Hexan reagiert nur im Licht und langsam (radikalische Substitution, dabei entsteht HBr).', 'The addition to the double bond needs no light. Hexane only reacts in light and slowly (free-radical substitution, forming HBr).'),
      );
    case 5:
      return choice(
        L('Warum ist das Bromonium-Ion positiv geladen?', 'Why is the bromonium ion positively charged?'),
        [
          L('Das Bromatom bildet zwei Bindungen und hat nur noch zwei freie Elektronenpaare.', 'The bromine atom forms two bonds and has only two lone pairs left.'),
          L('Es hat ein Elektron zu wenig (Radikal).', 'It has one electron too few (radical).'),
          L('Ethen war schon positiv geladen.', 'Ethene was already positively charged.'),
          L('Ein Proton hat sich angelagert.', 'A proton has been added.'),
        ],
        0,
        L(
          'Ein neutrales Bromatom hat eine Bindung und drei freie Elektronenpaare (7 Valenzelektronen). Im Ring hat es zwei Bindungen und zwei Paare: Es besitzt formal nur 6 Elektronen → Formalladung +1.',
          'A neutral bromine atom has one bond and three lone pairs (7 valence electrons). In the ring it has two bonds and two pairs: it formally owns only 6 electrons → formal charge +1.',
        ),
      );
    case 6:
      return choice(
        L('Ethen wird in Bromwasser mit viel Natriumchlorid eingeleitet. Welcher Stoff entsteht NICHT?', 'Ethene is bubbled into bromine water containing much sodium chloride. Which substance does NOT form?'),
        [L('1,2-Dichlorethan', '1,2-dichloroethane'), L('1-Brom-2-chlorethan', '1-bromo-2-chloroethane'), L('1,2-Dibromethan', '1,2-dibromoethane'), L('2-Bromethanol', '2-bromoethanol')],
        0,
        L(
          'Den ersten Schritt macht immer Br₂ (es gibt kein Cl₂). Das Bromonium-Ion wird dann von Br⁻, Cl⁻ oder Wasser geöffnet. Ein Produkt ohne Brom kann so nicht entstehen – ein Beleg für den Mechanismus in zwei Schritten.',
          'The first step is always made by Br₂ (there is no Cl₂). The bromonium ion is then opened by Br⁻, Cl⁻ or water. A product without bromine cannot form this way – evidence for the two-step mechanism.',
        ),
      );
    case 7: {
      const e = bondEnergetics('br2');
      return {
        n,
        kind,
        level,
        question: L(
          'Berechne Δ_{r}H für C₂H₄ + Br₂ → C₂H₄Br₂ aus mittleren Bindungsenthalpien (C=C 612, Br–Br 193, C–C 348, C–Br 276 kJ/mol). Angabe in kJ/mol.',
          'Calculate Δ_{r}H for C₂H₄ + Br₂ → C₂H₄Br₂ from mean bond enthalpies (C=C 612, Br–Br 193, C–C 348, C–Br 276 kJ/mol). Answer in kJ/mol.',
        ),
        options: null,
        answer: e.dH,
        tolerance: 2,
        unit: 'kJ/mol',
        solution: L('Gebrochen: 612 + 193 = 805. Gebildet: 348 + 2 · 276 = 900. Δ_{r}H = 805 − 900 = −95 kJ/mol.', 'Broken: 612 + 193 = 805. Formed: 348 + 2 · 276 = 900. Δ_{r}H = 805 − 900 = −95 kJ/mol.'),
      };
    }
    case 8: {
      const a: Alkene = rand() < 0.5 ? 'propen' : 'methylpropen';
      const p = markovnikovProducts(a, 'HBr');
      const other = a === 'propen' ? L('Propan', 'propane') : L('2-Methylpropan', '2-methylpropane');
      return choice(
        L(`Welches Hauptprodukt entsteht bei der Addition von HBr an ${ALKENE_NAME[a].de}?`, `Which main product forms when HBr adds to ${ALKENE_NAME[a].en}?`),
        [p.M, p.anti, other, L('1,2-Dibrompropan', '1,2-dibromopropane')],
        0,
        L(
          `Das Proton bindet an das C-Atom mit mehr H-Atomen; so entsteht das stabilere ${a === 'propen' ? 'sekundäre' : 'tertiäre'} Carbokation. Daran bindet Br⁻: ${p.M.de} (Markownikow-Regel).`,
          `The proton binds to the carbon with more hydrogen atoms; this gives the more stable ${a === 'propen' ? 'secondary' : 'tertiary'} carbocation. Br⁻ binds to it: ${p.M.en} (Markovnikov's rule).`,
        ),
      );
    }
    case 9:
      return choice(
        L('Warum ist ein sekundäres Carbokation stabiler als ein primäres?', 'Why is a secondary carbocation more stable than a primary one?'),
        [
          L('Zwei Alkylgruppen schieben Elektronendichte zum positiven C-Atom (+I-Effekt) und verteilen die Ladung.', 'Two alkyl groups push electron density towards the positive carbon (+I effect) and spread the charge.'),
          L('Es hat mehr H-Atome am positiven C-Atom.', 'It has more hydrogen atoms on the positive carbon.'),
          L('Alkylgruppen ziehen Elektronen ab (−I-Effekt).', 'Alkyl groups withdraw electrons (−I effect).'),
          L('Es ist ein Radikal und kein Ion.', 'It is a radical, not an ion.'),
        ],
        0,
        L('Alkylgruppen haben einen +I-Effekt. Je mehr Alkylgruppen am positiven C-Atom sitzen, desto besser wird die positive Ladung ausgeglichen: tertiär > sekundär > primär.', 'Alkyl groups have a +I effect. The more alkyl groups on the positive carbon, the better the positive charge is compensated: tertiary > secondary > primary.'),
      );
    case 10:
      return choice(
        L('Welches Produkt entsteht aus Cyclohexen und Brom?', 'Which product forms from cyclohexene and bromine?'),
        [L('trans-1,2-Dibromcyclohexan', 'trans-1,2-dibromocyclohexane'), L('cis-1,2-Dibromcyclohexan', 'cis-1,2-dibromocyclohexane'), L('ein Gemisch aus cis und trans (1 : 1)', 'a 1 : 1 mixture of cis and trans'), L('Bromcyclohexan und HBr', 'bromocyclohexane and HBr')],
        0,
        L('Das Bromonium-Ion schirmt eine Seite des Rings ab. Das Bromid-Ion greift von der anderen Seite an (anti-Addition): Die Bromatome stehen trans.', 'The bromonium ion shields one face of the ring. The bromide ion attacks from the opposite face (anti addition): the bromine atoms end up trans.'),
      );
    case 11: {
      const fa = rand() < 0.5 ? FATTY_ACIDS[1]! : FATTY_ACIDS[2]!;
      const bz = bromineNumber(fa.M, fa.db);
      return {
        n,
        kind,
        level,
        question: L(
          `Berechne die Bromzahl von ${fa.name.de} (${fa.db} C=C, M = ${String(fa.M).replace('.', ',')} g/mol; M(Br₂) = 159,81 g/mol): Wie viel Gramm Brom addieren 100 g?`,
          `Calculate the bromine number of ${fa.name.en} (${fa.db} C=C, M = ${fa.M} g/mol; M(Br₂) = 159.81 g/mol): how many grams of bromine do 100 g add?`,
        ),
        options: null,
        answer: bz,
        tolerance: 0.6,
        unit: 'g',
        solution: L(
          `n = 100 g / ${String(fa.M).replace('.', ',')} g/mol; je Molekül ${fa.db} Br₂. m(Br₂) = ${fa.db} · 159,81 · 100 / ${String(fa.M).replace('.', ',')} g ≈ ${bz.toFixed(1).replace('.', ',')} g.`,
          `n = 100 g / ${fa.M} g/mol; ${fa.db} Br₂ per molecule. m(Br₂) = ${fa.db} · 159.81 · 100 / ${fa.M} g ≈ ${bz.toFixed(1)} g.`,
        ),
      };
    }
    case 12: {
      const cCl = [0.5, 1, 2][Math.floor(rand() * 3)]!;
      const s = competitionShares(cCl, 0.5, false);
      return {
        n,
        kind,
        level,
        question: L(
          `Modell ohne Wasser: Ein Bromonium-Ion trifft auf Br⁻ (0,5 mol/L, k = 1) und Cl⁻ (${String(cCl).replace('.', ',')} mol/L, k = 0,5). Wie viel Prozent 1-Brom-2-chlorethan entstehen?`,
          `Model without water: a bromonium ion meets Br⁻ (0.5 mol/L, k = 1) and Cl⁻ (${cCl} mol/L, k = 0.5). What percentage of 1-bromo-2-chloroethane forms?`,
        ),
        options: null,
        answer: s.Cl * 100,
        tolerance: 1,
        unit: '%',
        solution: L(
          `Anteil = k(Cl)·c(Cl) / (k(Br)·c(Br) + k(Cl)·c(Cl)) = ${String(0.5 * cCl).replace('.', ',')} / (0,5 + ${String(0.5 * cCl).replace('.', ',')}) ≈ ${(s.Cl * 100).toFixed(1).replace('.', ',')} %.`,
          `share = k(Cl)·c(Cl) / (k(Br)·c(Br) + k(Cl)·c(Cl)) = ${0.5 * cCl} / (0.5 + ${0.5 * cCl}) ≈ ${(s.Cl * 100).toFixed(1)} %.`,
        ),
      };
    }
    case 13:
      return choice(
        L('Warum wird H₃O⁺ bei der säurekatalysierten Addition von Wasser an Ethen nicht verbraucht?', 'Why is H₃O⁺ not used up in the acid-catalysed addition of water to ethene?'),
        [
          L('Es gibt im ersten Schritt ein Proton ab und bekommt im letzten Schritt wieder eines.', 'It gives a proton in the first step and gets one back in the last step.'),
          L('Es reagiert gar nicht, es beschleunigt nur durch Wärme.', 'It does not react at all; it only speeds things up by heat.'),
          L('Es wird zu H₂ reduziert und wieder oxidiert.', 'It is reduced to H₂ and oxidised again.'),
          L('Es bindet an das Ethanol.', 'It binds to the ethanol.'),
        ],
        0,
        L('Schritt 1: H₃O⁺ protoniert die Doppelbindung. Schritt 3: Das Alkyloxonium-Ion gibt ein Proton an Wasser ab, H₃O⁺ entsteht neu. In der Summe kommt H₃O⁺ nicht vor: Katalysator.', 'Step 1: H₃O⁺ protonates the double bond. Step 3: the alkyloxonium ion gives a proton to water and H₃O⁺ forms again. H₃O⁺ does not appear in the sum: catalyst.'),
      );
    default: {
      const bonds = bondEnergetics('h2').dH;
      const hess = hessEnthalpy('h2')!;
      return {
        n,
        kind,
        level,
        question: L(
          `Hydrierung von Ethen: Aus mittleren Bindungsenthalpien folgt Δ_{r}H = ${String(bonds).replace('-', '−')} kJ/mol, über Bildungsenthalpien ${hess.toFixed(1).replace('.', ',').replace('-', '−')} kJ/mol. Um wie viel kJ/mol weichen die Werte ab (Betrag)?`,
          `Hydrogenation of ethene: mean bond enthalpies give Δ_{r}H = ${String(bonds).replace('-', '−')} kJ/mol, formation enthalpies ${hess.toFixed(1).replace('-', '−')} kJ/mol. By how many kJ/mol do they differ (magnitude)?`,
        ),
        options: null,
        answer: Math.abs(bonds - hess),
        tolerance: 0.6,
        unit: 'kJ/mol',
        solution: L(
          `|${bonds} − (${hess.toFixed(1).replace('.', ',')})| = ${Math.abs(bonds - hess).toFixed(1).replace('.', ',')} kJ/mol. Mittlere Bindungsenthalpien sind Durchschnitte aus vielen Molekülen; die Bindungen in Ethan und Ethen sind etwas anders stark.`,
          `|${bonds} − (${hess.toFixed(1)})| = ${Math.abs(bonds - hess).toFixed(1)} kJ/mol. Mean bond enthalpies are averages over many molecules; the bonds in ethane and ethene differ slightly.`,
        ),
      };
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer (1, 2, …) oder Zahl mit Komma oder Punkt. */
export function checkTask(task: AeTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  const s = raw.trim().replace(/\s+/g, '').replace(/kJ\/mol|%|g$/gi, '').replace('−', '-').replace(',', '.');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) ? 'ok' : 'wrong';
}
