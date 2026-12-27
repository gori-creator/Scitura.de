/**
 * Rechenlogik der Eliminierung: Teilschritte von E2 und E1 mit Gleichungen
 * (Bilanzprüfung über den Kern), schematische Energieprofile, Regel von
 * Saytzeff (Produktanteile, Statistik, Hydrierenthalpien), Konkurrenz
 * zwischen Substitution und Eliminierung, anti-periplanare Anordnung
 * (Newman-Projektion, E/Z aus der Lage der Gruppen), Versuch „Ethen aus
 * Ethanol“ mit Bromwasser-Probe und Übungsaufgaben.
 *
 * Zahlen ohne Quelle sind als Modellwerte gekennzeichnet; sie geben
 * Reihenfolgen und Größenordnungen richtig wieder, sind aber keine Messwerte.
 */
import { joinThousands } from '../../../sim-core';
import { checkBalance, parseEquation, type EnergyStage } from '../../../sim-core/chem';

/** Zweisprachiger Text. */
export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/** Punkt im Raum (Modellkoordinaten, Einheit: Bindungslänge C–C). */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/** Gruppen am Kohlenstoff (für das räumliche Modell). */
export type Group = 'H' | 'Me' | 'Et';

/* ------------------------------------------------------------------ */
/* Reaktionen und Teilschritte                                         */
/* ------------------------------------------------------------------ */

/** Reaktionen der Ansicht „Mechanismus“. */
export type Reaction = 'e2' | 'e2b' | 'e1';
export const REACTIONS: readonly Reaction[] = ['e2', 'e2b', 'e1'];

export const REACTION_NAME: Record<Reaction, Localized> = {
  e2: L('2-Brompropan + Hydroxid-Ion (E2)', '2-Bromopropane + hydroxide ion (E2)'),
  e2b: L('Bromethan + Hydroxid-Ion (E2)', 'Bromoethane + hydroxide ion (E2)'),
  e1: L('2-Methylpropan-2-ol + Säure (E1)', '2-Methylpropan-2-ol + acid (E1)'),
};

/** Mechanismus (Weg) einer Reaktion. */
export function pathOf(r: Reaction): 'E1' | 'E2' {
  return r === 'e1' ? 'E1' : 'E2';
}

/**
 * Art eines Teilschritts: Annäherung der Base, Übergangszustand,
 * Produktbildung (E2); Protonierung, Abspaltung von Wasser zum Carbokation,
 * Abspaltung eines Protons (E1); Summe.
 */
export type StepKind = 'approach' | 'ts' | 'product' | 'protonate' | 'ionize' | 'deprot' | 'sum';

export interface MechStep {
  kind: StepKind;
  /** Gleichung in der Schreibweise des Kern-Formelwerkzeugs; `null`, wenn es keine eigene Teilgleichung gibt */
  equation: string | null;
  title: Localized;
  text: Localized;
  /** langsamster Schritt (geschwindigkeitsbestimmend) */
  slow?: boolean;
}

/** Zahl der Teilschritte je Reaktion (immer vier, mit Summe als letztem). */
export const STEP_COUNT = 4;

/** Formeln (Kern-Schreibweise). */
export const SUBSTRATE_FORMULA: Record<Reaction, string> = { e2: 'C3H7Br', e2b: 'C2H5Br', e1: 'C4H9OH' };
export const ALKENE_FORMULA: Record<Reaction, string> = { e2: 'C3H6', e2b: 'C2H4', e1: 'C4H8' };

export const SUBSTRATE_NAME: Record<Reaction, Localized> = {
  e2: L('2-Brompropan', '2-bromopropane'),
  e2b: L('Bromethan', 'bromoethane'),
  e1: L('2-Methylpropan-2-ol', '2-methylpropan-2-ol'),
};
export const ALKENE_NAME: Record<Reaction, Localized> = {
  e2: L('Propen', 'propene'),
  e2b: L('Ethen', 'ethene'),
  e1: L('2-Methylpropen', '2-methylpropene'),
};

/** Teilschritte je Reaktion. Der letzte ist immer die Summengleichung. */
export function mechanismSteps(r: Reaction): MechStep[] {
  if (r === 'e1') {
    return [
      {
        kind: 'protonate',
        equation: 'C4H9OH + H3O+ -> C4H9OH2+ + H2O',
        title: L('1 Protonierung der OH-Gruppe (schnell)', '1 Protonation of the OH group (fast)'),
        text: L(
          'Ein freies Elektronenpaar des O-Atoms nimmt ein Proton aus dem Oxonium-Ion auf. Aus der schlechten Abgangsgruppe OH⁻ wird so die gute Abgangsgruppe H₂O. Die Säure ist Katalysator.',
          'A lone pair on the oxygen takes a proton from the oxonium ion. This turns the poor leaving group OH⁻ into the good leaving group H₂O. The acid is a catalyst.',
        ),
      },
      {
        kind: 'ionize',
        equation: 'C4H9OH2+ -> C4H9+ + H2O',
        slow: true,
        title: L('2 Wasser geht: Carbokation entsteht (langsam)', '2 Water leaves: a carbocation forms (slow)'),
        text: L(
          'Die C–O-Bindung bricht heterolytisch, beide Elektronen gehen mit dem Wassermolekül. Zurück bleibt ein tertiäres Carbokation, eben gebaut. Dieser Schritt ist langsam und bestimmt die Geschwindigkeit – wie bei SN1.',
          'The C–O bond breaks heterolytically, both electrons leave with the water molecule. A planar tertiary carbocation remains. This step is slow and determines the rate – as in SN1.',
        ),
      },
      {
        kind: 'deprot',
        equation: 'C4H9+ + H2O -> C4H8 + H3O+',
        title: L('3 Abspaltung eines Protons vom Nachbar-C-Atom', '3 Loss of a proton from the neighbouring carbon'),
        text: L(
          'Ein Wassermolekül nimmt ein H⁺ von einem β-C-Atom (Nachbar des positiven C-Atoms). Das Bindungselektronenpaar der C–H-Bindung bildet die zweite Bindung der C=C-Doppelbindung. Das Oxonium-Ion ist zurückgewonnen.',
          'A water molecule takes an H⁺ from a β carbon (neighbour of the positive carbon). The C–H bonding pair becomes the second bond of the C=C double bond. The oxonium ion is regenerated.',
        ),
      },
      {
        kind: 'sum',
        equation: 'C4H9OH -> C4H8 + H2O',
        title: L('Summe: Dehydratisierung, E1', 'Overall: dehydration, E1'),
        text: L(
          'Insgesamt wird Wasser abgespalten (Dehydratisierung). H₃O⁺ kommt links und rechts vor und fällt in der Summe heraus: Katalysator. Im langsamen Schritt reagiert nur ein Teilchen: E1, v = k · c(R–OH₂⁺).',
          'Overall water is removed (dehydration). H₃O⁺ appears on both sides and cancels: catalyst. Only one particle reacts in the slow step: E1, v = k · c(R–OH₂⁺).',
        ),
      },
    ];
  }
  const rx = SUBSTRATE_FORMULA[r];
  const ene = ALKENE_FORMULA[r];
  const name = SUBSTRATE_NAME[r];
  const alkene = ALKENE_NAME[r];
  return [
    {
      kind: 'approach',
      equation: null,
      title: L('1 Die Base greift ein β-H-Atom an', '1 The base attacks a β hydrogen'),
      text: L(
        `Das Hydroxid-Ion (in Ethanol, warm) wirkt als Base, nicht als Nucleophil: Es greift ein H-Atom am Nachbar-C-Atom (β-C) an. Dieses H steht dem Bromatom genau gegenüber (anti-periplanar) – in ${name.de} von oben, Brom zeigt nach unten.`,
        `The hydroxide ion (in ethanol, warm) acts as a base, not as a nucleophile: it attacks a hydrogen on the neighbouring carbon (β carbon). This H sits exactly opposite the bromine atom (anti-periplanar) – in ${name.en} from above, bromine points down.`,
      ),
    },
    {
      kind: 'ts',
      equation: null,
      slow: true,
      title: L('2 Übergangszustand: alles gleichzeitig', '2 Transition state: all at once'),
      text: L(
        'Die O–H-Bindung bildet sich, die C–H-Bindung bricht, die C=C-Doppelbindung entsteht und die C–Br-Bindung bricht – in einem einzigen Schritt. Der Übergangszustand ist ein Maximum, keine Zwischenstufe.',
        'The O–H bond forms, the C–H bond breaks, the C=C double bond forms and the C–Br bond breaks – in one single step. The transition state is a maximum, not an intermediate.',
      ),
    },
    {
      kind: 'product',
      equation: `${rx} + OH- -> ${ene} + H2O + Br-`,
      title: L(`3 Produkte: ${alkene.de}, Wasser, Bromid`, `3 Products: ${alkene.en}, water, bromide`),
      text: L(
        `Aus dem C–H-Elektronenpaar wird die zweite Bindung zwischen den C-Atomen. Beide C-Atome sind nun eben gebaut (sp²). Es entstehen ${alkene.de}, Wasser und ein Bromid-Ion: Von benachbarten C-Atomen wurden H und Br abgespalten (1,2-Eliminierung).`,
        `The C–H electron pair becomes the second bond between the carbons. Both carbons are now planar (sp²). ${alkene.en.charAt(0).toUpperCase() + alkene.en.slice(1)}, water and a bromide ion form: H and Br were removed from neighbouring carbons (1,2-elimination).`,
      ),
    },
    {
      kind: 'sum',
      equation: `${rx} + OH- -> ${ene} + H2O + Br-`,
      title: L('Summe: E2, zweite Ordnung', 'Overall: E2, second order'),
      text: L(
        'Base und Halogenalkan sind am einzigen Schritt beteiligt. Deshalb gilt v = k · c(RX) · c(OH⁻): Die Reaktion ist zweiter Ordnung (E2: bimolekular). Die Eliminierung ist die Umkehrung der Addition.',
        'Base and haloalkane both take part in the single step. Hence v = k · c(RX) · c(OH⁻): the reaction is second order (E2: bimolecular). Elimination is the reverse of addition.',
      ),
    },
  ];
}

/** Prüft Atom- und Ladungsbilanz eines Teilschritts (Schritte ohne Gleichung gelten als ausgeglichen). */
export function stepBalanced(step: MechStep): boolean {
  if (!step.equation) return true;
  return checkBalance(parseEquation(step.equation)).balanced;
}

/** Ladungssumme einer Seite der Gleichung. */
export function sideCharge(equation: string, side: 'left' | 'right'): number {
  const eq = parseEquation(equation);
  const terms = side === 'left' ? eq.reactants : eq.products;
  return terms.reduce((s, t) => s + t.coefficient * t.formula.charge, 0);
}

/** Geschwindigkeitsgesetz je Reaktion (zum Anzeigen). */
export function rateLaw(r: Reaction | 'E1' | 'E2'): string {
  const p = r === 'E1' || r === 'E2' ? r : pathOf(r);
  return p === 'E1' ? 'v = k · c(R–OH_{2}⁺)' : 'v = k · c(RX) · c(OH⁻)';
}

/** Ordnung bezüglich Substrat und Base. */
export function orders(path: 'E1' | 'E2'): { substrate: number; base: number; total: number } {
  return path === 'E2' ? { substrate: 1, base: 1, total: 2 } : { substrate: 1, base: 0, total: 1 };
}

/** Faktor, um den v steigt, wenn c(Substrat) um fS und c(Base) um fB wächst. */
export function rateFactor(path: 'E1' | 'E2', fS: number, fB: number): number {
  const o = orders(path);
  return fS ** o.substrate * fB ** o.base;
}

/** Base, abgespaltene Teilchen und Abgangsgruppe je Reaktion. */
export const BASE: Record<Reaction, string> = { e2: 'OH⁻', e2b: 'OH⁻', e1: 'H_{2}O' };
export const LEAVING: Record<Reaction, Localized> = {
  e2: L('Br⁻ (mit H⁺ als H_{2}O)', 'Br⁻ (with H⁺ as H_{2}O)'),
  e2b: L('Br⁻ (mit H⁺ als H_{2}O)', 'Br⁻ (with H⁺ as H_{2}O)'),
  e1: L('H_{2}O (nach Protonierung)', 'H_{2}O (after protonation)'),
};
/** Was insgesamt abgespalten wird. */
export const ELIMINATED: Record<Reaction, Localized> = {
  e2: L('H und Br (als H_{2}O und Br⁻)', 'H and Br (as H_{2}O and Br⁻)'),
  e2b: L('H und Br (als H_{2}O und Br⁻)', 'H and Br (as H_{2}O and Br⁻)'),
  e1: L('H und OH (als H_{2}O)', 'H and OH (as H_{2}O)'),
};

/** Schematisches Energieprofil (kJ/mol, Höhen geschätzt): E2 ein Maximum, E1 drei Maxima mit zwei Zwischenstufen. */
export function mechanismProfile(r: Reaction): EnergyStage[] {
  if (r === 'e1') {
    return [
      { kind: 'state', energy: 0, label: L('Edukte', 'reactants') },
      { kind: 'ts', energy: 26 },
      { kind: 'state', energy: 10, label: L('Oxonium-Ion', 'oxonium ion') },
      { kind: 'ts', energy: 98 },
      { kind: 'state', energy: 74, label: L('Carbokation', 'carbocation') },
      { kind: 'ts', energy: 84 },
      { kind: 'state', energy: 28, label: L('Produkte', 'products') },
    ];
  }
  return [
    { kind: 'state', energy: 0, label: L('Edukte', 'reactants') },
    { kind: 'ts', energy: r === 'e2' ? 88 : 96, label: L('Übergangszustand', 'transition state') },
    { kind: 'state', energy: -22, label: L('Produkte', 'products') },
  ];
}

/** Stelle im Profil, die zum Mechanismus-Schritt passt. */
export function profileIndexForStep(r: Reaction, step: number): number {
  if (r === 'e1') return [2, 4, 6, 6][step] ?? 0;
  return [0, 1, 2, 2][step] ?? 0;
}

/** Zahl der Zwischenstufen (Minima zwischen Edukten und Produkten). */
export function intermediateCount(r: Reaction): number {
  const p = mechanismProfile(r);
  return p.filter((s, i) => s.kind === 'state' && i > 0 && i < p.length - 1).length;
}

/** Summe der Teilgleichungen von E1 (Atome je Element und Ladung) gleich der Summengleichung? */
export function e1SumConsistent(): boolean {
  const steps = mechanismSteps('e1');
  const count = (eqs: string[], side: 'reactants' | 'products') => {
    const m = new Map<string, number>();
    for (const e of eqs) {
      for (const t of parseEquation(e)[side]) {
        for (const [el, n] of Object.entries(t.formula.atoms)) m.set(el, (m.get(el) ?? 0) + n * t.coefficient);
        m.set('±', (m.get('±') ?? 0) + t.coefficient * t.formula.charge);
      }
    }
    return m;
  };
  const parts = steps.slice(0, 3).map((s) => s.equation!);
  const l = count(parts, 'reactants');
  const r = count(parts, 'products');
  // Netto: rechts − links muss der Summengleichung (rechts − links) entsprechen
  const sum = steps[3]!.equation!;
  const ls = count([sum], 'reactants');
  const rs = count([sum], 'products');
  const keys = new Set([...l.keys(), ...r.keys(), ...ls.keys(), ...rs.keys()]);
  for (const k of keys) {
    const net = (r.get(k) ?? 0) - (l.get(k) ?? 0);
    const netSum = (rs.get(k) ?? 0) - (ls.get(k) ?? 0);
    if (Math.abs(net - netSum) > 1e-9) return false;
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Regel von Saytzeff                                                  */
/* ------------------------------------------------------------------ */

export type SaySubstrate = 'bb' | 'bmb';
export type SayBase = 'small' | 'bulky';

export interface Alkene {
  id: string;
  name: Localized;
  /** Halbstrukturformel */
  condensed: string;
  /** Zahl der Alkylgruppen an der Doppelbindung */
  alkyl: number;
  /** Standard-Hydrierenthalpie in kJ/mol (Lehrbuchwerte, gerundet) */
  dHhyd: number;
  /** Index des β-C-Atoms (Kette ab 1), von dem das H stammt */
  betaC: number;
  /** E/Z-Isomer oder null */
  ez: 'E' | 'Z' | null;
}

export interface SaySubstrateInfo {
  name: Localized;
  condensed: string;
  /** β-C-Atome mit Zahl der H-Atome */
  beta: { c: number; h: number; label: Localized }[];
  alkenes: Alkene[];
}

export const SAY_SUBSTRATES: Record<SaySubstrate, SaySubstrateInfo> = {
  bb: {
    name: L('2-Brombutan', '2-bromobutane'),
    condensed: 'CH_{3}–CHBr–CH_{2}–CH_{3}',
    beta: [
      { c: 1, h: 3, label: L('C1 (CH_{3})', 'C1 (CH_{3})') },
      { c: 3, h: 2, label: L('C3 (CH_{2})', 'C3 (CH_{2})') },
    ],
    alkenes: [
      { id: 'b1', name: L('But-1-en', 'but-1-ene'), condensed: 'CH_{2}=CH–CH_{2}–CH_{3}', alkyl: 1, dHhyd: -126, betaC: 1, ez: null },
      { id: 'b2e', name: L('(E)-But-2-en', '(E)-but-2-ene'), condensed: 'CH_{3}–CH=CH–CH_{3}', alkyl: 2, dHhyd: -115, betaC: 3, ez: 'E' },
      { id: 'b2z', name: L('(Z)-But-2-en', '(Z)-but-2-ene'), condensed: 'CH_{3}–CH=CH–CH_{3}', alkyl: 2, dHhyd: -119, betaC: 3, ez: 'Z' },
    ],
  },
  bmb: {
    name: L('2-Brom-2-methylbutan', '2-bromo-2-methylbutane'),
    condensed: '(CH_{3})_{2}CBr–CH_{2}–CH_{3}',
    beta: [
      { c: 1, h: 6, label: L('2 × CH_{3}', '2 × CH_{3}') },
      { c: 3, h: 2, label: L('C3 (CH_{2})', 'C3 (CH_{2})') },
    ],
    alkenes: [
      { id: 'm1', name: L('2-Methylbut-1-en', '2-methylbut-1-ene'), condensed: 'CH_{2}=C(CH_{3})–CH_{2}–CH_{3}', alkyl: 2, dHhyd: -119, betaC: 1, ez: null },
      { id: 'm2', name: L('2-Methylbut-2-en', '2-methylbut-2-ene'), condensed: '(CH_{3})_{2}C=CH–CH_{3}', alkyl: 3, dHhyd: -113, betaC: 3, ez: null },
    ],
  },
};

/**
 * Produktanteile in % (Größenordnung aus Lehrbüchern; Modellwerte):
 * 2-Brombutan mit Ethanolat: 2-Buten 81 % (E : Z ≈ 3 : 1), 1-Buten 19 %;
 * mit tert-Butanolat 1-Buten 53 %. 2-Brom-2-methylbutan: Ethanolat 70 %
 * 2-Methylbut-2-en, tert-Butanolat 72 % 2-Methylbut-1-en.
 */
export const SAY_SHARES: Record<SaySubstrate, Record<SayBase, Record<string, number>>> = {
  bb: { small: { b1: 19, b2e: 61, b2z: 20 }, bulky: { b1: 53, b2e: 32, b2z: 15 } },
  bmb: { small: { m1: 30, m2: 70 }, bulky: { m1: 72, m2: 28 } },
};

/** Anteil eines Alkens in % (0, wenn unbekannt). */
export function sayShare(s: SaySubstrate, b: SayBase, id: string): number {
  return SAY_SHARES[s][b][id] ?? 0;
}

/** Statistischer Anteil (nur nach Zahl der β-H-Atome) je β-C-Atom, in %. */
export function statisticalShare(s: SaySubstrate, betaC: number): number {
  const info = SAY_SUBSTRATES[s];
  const total = info.beta.reduce((a, b) => a + b.h, 0);
  const own = info.beta.find((b) => b.c === betaC)?.h ?? 0;
  return (own / total) * 100;
}

/** Hauptprodukt (größter Anteil). */
export function mainAlkene(s: SaySubstrate, b: SayBase): Alkene {
  const info = SAY_SUBSTRATES[s];
  return info.alkenes.reduce((best, a) => (sayShare(s, b, a.id) > sayShare(s, b, best.id) ? a : best), info.alkenes[0]!);
}

/** Saytzeff-Produkt: das am höchsten substituierte Alken (bei Gleichstand das stabilere). */
export function saytzeffAlkene(s: SaySubstrate): Alkene {
  return SAY_SUBSTRATES[s].alkenes.reduce((best, a) => (a.alkyl > best.alkyl || (a.alkyl === best.alkyl && a.dHhyd > best.dHhyd) ? a : best));
}

/** Hofmann-Produkt: das am wenigsten substituierte Alken. */
export function hofmannAlkene(s: SaySubstrate): Alkene {
  return SAY_SUBSTRATES[s].alkenes.reduce((best, a) => (a.alkyl < best.alkyl ? a : best));
}

/** Stabilste zuerst (am wenigsten negative Hydrierenthalpie). */
export function byStability(s: SaySubstrate): Alkene[] {
  return [...SAY_SUBSTRATES[s].alkenes].sort((a, b) => b.dHhyd - a.dHhyd);
}

/** Zahl verschiedener Alkene (E/Z zählen getrennt). */
export function alkeneCount(s: SaySubstrate): number {
  return SAY_SUBSTRATES[s].alkenes.length;
}

/* ------------------------------------------------------------------ */
/* Konkurrenz Substitution – Eliminierung                              */
/* ------------------------------------------------------------------ */

export type CompSubstrate = 'prim' | 'sek' | 'tert';
export type Reagent = 'aq' | 'eth' | 'tbu';
export type CompPath = 'SN2' | 'SN1' | 'E2' | 'E1';
export const COMP_PATHS: readonly CompPath[] = ['SN2', 'SN1', 'E2', 'E1'];

/**
 * Anteile der Wege bei 25 °C (Modellwerte nach Lehrbuchgrößen, z. B.
 * 2-Brompropan + Ethanolat ≈ 80 % E2; tert-Butylbromid in Wasser/Ethanol
 * ≈ 80 % SN1, 20 % E1; mit starker Base > 90 % E2).
 */
const COMP_BASE: Record<CompSubstrate, Record<Reagent, Record<CompPath, number>>> = {
  prim: { aq: { SN2: 94, SN1: 0, E2: 6, E1: 0 }, eth: { SN2: 85, SN1: 0, E2: 15, E1: 0 }, tbu: { SN2: 15, SN1: 0, E2: 85, E1: 0 } },
  sek: { aq: { SN2: 58, SN1: 8, E2: 30, E1: 4 }, eth: { SN2: 20, SN1: 1, E2: 78, E1: 1 }, tbu: { SN2: 3, SN1: 0, E2: 97, E1: 0 } },
  tert: { aq: { SN2: 0, SN1: 80, E2: 3, E1: 17 }, eth: { SN2: 0, SN1: 5, E2: 93, E1: 2 }, tbu: { SN2: 0, SN1: 0, E2: 99, E1: 1 } },
};

/** Temperaturfaktor: Das Verhältnis E : S steigt von 25 °C auf 80 °C etwa auf das Dreifache (Modell). */
export const TEMP_BETA = Math.log(3) / 55;

/** Anteile der vier Wege bei Temperatur T (°C), Summe 1. */
export function competition(s: CompSubstrate, rg: Reagent, T: number): Record<CompPath, number> {
  const base = COMP_BASE[s][rg];
  const f = Math.exp(TEMP_BETA * (T - 25));
  const w: Record<CompPath, number> = { SN2: base.SN2, SN1: base.SN1, E2: base.E2 * f, E1: base.E1 * f };
  const sum = w.SN2 + w.SN1 + w.E2 + w.E1;
  return { SN2: w.SN2 / sum, SN1: w.SN1 / sum, E2: w.E2 / sum, E1: w.E1 / sum };
}

/** Anteil der Eliminierung (E1 + E2). */
export function eliminationShare(s: CompSubstrate, rg: Reagent, T: number): number {
  const c = competition(s, rg, T);
  return c.E1 + c.E2;
}

/** Hauptweg. */
export function mainPath(s: CompSubstrate, rg: Reagent, T: number): CompPath {
  const c = competition(s, rg, T);
  return COMP_PATHS.reduce((best, p) => (c[p] > c[best] ? p : best), 'SN2' as CompPath);
}

export const COMP_SUBSTRATE: Record<CompSubstrate, { name: Localized; formula: string; product: Record<'S' | 'E', Localized> }> = {
  prim: { name: L('1-Brompropan (primär)', '1-bromopropane (primary)'), formula: 'CH_{3}–CH_{2}–CH_{2}Br', product: { S: L('Propan-1-ol', 'propan-1-ol'), E: L('Propen', 'propene') } },
  sek: { name: L('2-Brompropan (sekundär)', '2-bromopropane (secondary)'), formula: 'CH_{3}–CHBr–CH_{3}', product: { S: L('Propan-2-ol', 'propan-2-ol'), E: L('Propen', 'propene') } },
  tert: { name: L('2-Brom-2-methylpropan (tertiär)', '2-bromo-2-methylpropane (tertiary)'), formula: '(CH_{3})_{3}CBr', product: { S: L('2-Methylpropan-2-ol', '2-methylpropan-2-ol'), E: L('2-Methylpropen', '2-methylpropene') } },
};

export const REAGENT: Record<Reagent, { name: Localized; short: string }> = {
  aq: { name: L('verdünnte Natronlauge (Wasser)', 'dilute sodium hydroxide (water)'), short: 'OH⁻/H_{2}O' },
  eth: { name: L('Kalilauge in Ethanol (konzentriert)', 'potassium hydroxide in ethanol (concentrated)'), short: 'KOH/EtOH' },
  tbu: { name: L('Kalium-tert-butanolat (sperrige Base)', 'potassium tert-butoxide (bulky base)'), short: 'tBuO⁻' },
};

/** Begründungen (Schlüssel in `strings`) für die gewählte Kombination. */
export function competitionReasons(s: CompSubstrate, rg: Reagent, T: number): string[] {
  const out: string[] = [];
  out.push(s === 'prim' ? 'whyPrim' : s === 'sek' ? 'whySek' : 'whyTert');
  out.push(rg === 'aq' ? 'whyAq' : rg === 'eth' ? 'whyEth' : 'whyTbu');
  if (T >= 55) out.push('whyHot');
  else if (T <= 30) out.push('whyCold');
  return out;
}

/* ------------------------------------------------------------------ */
/* Anti-periplanare Anordnung (Newman-Projektion von 2-Brombutan)      */
/* ------------------------------------------------------------------ */

/**
 * Blick entlang C2 → C3. Winkel in Grad auf dem Bildschirm, 0° = oben,
 * im Uhrzeigersinn. Vorn (C2): Br 0°, CH₃ (C1) 120°, H 240°.
 * Hinten (C3), um `theta` gedreht: Hₐ bei θ, CH₃ (C4) bei θ + 120°, H_b bei θ + 240°.
 */
export const FRONT_ANGLES = { Br: 0, Me: 120, H: 240 } as const;
export type BackH = 'a' | 'b';

export function backAngles(theta: number): { Ha: number; Me: number; Hb: number } {
  const n = (x: number) => ((x % 360) + 360) % 360;
  return { Ha: n(theta), Me: n(theta + 120), Hb: n(theta + 240) };
}

/** Diederwinkel zwischen zwei Richtungen (0…180°). */
export function dihedral(a: number, b: number): number {
  const d = Math.abs((((a - b) % 360) + 360) % 360);
  return d > 180 ? 360 - d : d;
}

/** Diederwinkel H–C3–C2–Br für das gewählte H-Atom. */
export function hBrDihedral(theta: number, h: BackH): number {
  const back = backAngles(theta);
  return dihedral(h === 'a' ? back.Ha : back.Hb, FRONT_ANGLES.Br);
}

/** Toleranz für „anti-periplanar“ im Modell (±15°). */
export const ANTI_TOL = 15;

/** E2 möglich: H und Br anti-periplanar. */
export function antiPossible(theta: number, h: BackH): boolean {
  return hBrDihedral(theta, h) >= 180 - ANTI_TOL;
}

/** Drehwinkel θ, bei dem das gewählte H anti-periplanar zu Br steht. */
export function antiTheta(h: BackH): number {
  return h === 'a' ? 180 : 300;
}

/**
 * Konfiguration des entstehenden But-2-ens: Nach der Abspaltung von H
 * (hinten, 180°) und Br (vorn, 0°) bilden die übrigen Gruppen die Ebene der
 * Doppelbindung. Liegen beide Methylgruppen auf derselben Seite der
 * H–Br-Achse, entsteht (Z), sonst (E).
 */
export function productEZ(theta: number, h: BackH): 'E' | 'Z' | null {
  if (!antiPossible(theta, h)) return null;
  const back = backAngles(theta);
  const side = (deg: number) => Math.sign(Math.sin((deg * Math.PI) / 180));
  return side(FRONT_ANGLES.Me) === side(back.Me) ? 'Z' : 'E';
}

/**
 * Torsionsenergie (Modell, kJ/mol) entlang C2–C3: Grundterm mit drei
 * Minima (gestaffelt) und Zusatz, wenn große Gruppen sich nahe kommen.
 */
export function torsionEnergy(theta: number): number {
  const back = backAngles(theta);
  const t = (deg: number) => (deg * Math.PI) / 180;
  let e = (6 * (1 + Math.cos(3 * t(theta)))) / 2;
  // Br und CH₃ vorn gegen CH₃ hinten: Abstoßung bei kleinem Winkel
  const near = (a: number, b: number, k: number) => k * Math.max(0, Math.cos(t(dihedral(a, b))));
  e += near(back.Me, FRONT_ANGLES.Me, 9) + near(back.Me, FRONT_ANGLES.Br, 7);
  return e;
}

/** Gruppen der Newman-Projektion bei θ (für Zeichnung und Tests). */
export function newmanGroups(theta: number): { front: { el: string; angle: number; id: string }[]; back: { el: string; angle: number; id: string }[] } {
  const b = backAngles(theta);
  return {
    front: [
      { el: 'Br', angle: FRONT_ANGLES.Br, id: 'Br' },
      { el: 'CH3', angle: FRONT_ANGLES.Me, id: 'C1' },
      { el: 'H', angle: FRONT_ANGLES.H, id: 'H2' },
    ],
    back: [
      { el: 'H', angle: b.Ha, id: 'Ha' },
      { el: 'CH3', angle: b.Me, id: 'C4' },
      { el: 'H', angle: b.Hb, id: 'Hb' },
    ],
  };
}

/** Konformation benennen: gestaffelt oder ekliptisch (Toleranz 15°). */
export function conformationKind(theta: number): 'staggered' | 'eclipsed' | 'between' {
  const m = ((theta % 120) + 120) % 120;
  if (Math.abs(m - 60) <= 15) return 'staggered';
  if (m <= 15 || m >= 105) return 'eclipsed';
  return 'between';
}

/* ------------------------------------------------------------------ */
/* Versuch: Ethen aus Ethanol an Aluminiumoxid, Bromwasser-Probe       */
/* ------------------------------------------------------------------ */

/** Molares Volumen bei 20 °C (L/mol). */
export const VM = 24;
/** Ethanol: Dichte g/mL und molare Masse g/mol. */
export const RHO_ETHANOL = 0.789;
export const M_ETHANOL = 46.07;
/** Zahl und Volumen der Auffanggläser (mL). */
export const TUBE_COUNT = 5;
export const TUBE_VOL = 20;
/** Volumen der Apparatur mit Luft (mL) und davon erhitzter Teil (mL). */
export const DEAD_VOL = 45;
export const HOT_VOL = 25;
/** Temperatur am Kontakt: Ziel mit Brenner, Zeitkonstanten (s). */
export const T_ROOM = 20;
export const T_FLAME = 420;
export const TAU_HEAT = 25;
export const TAU_COOL = 60;
/** Bildung von Ethen: Höchstrate (mL/s) und Lage der Schwelle (°C). */
export const RATE_MAX = 1.2;
export const T_HALF = 310;
export const T_WIDTH = 22;
/** Bromwasser je Glas: 4 mL mit c(Br₂) = 0,02 mol/L. */
export const N_BR2 = 8e-5;

/** Stoffmenge Ethanol (mol) aus Volumen (mL). */
export function ethanolMoles(volML: number): number {
  return (volML * RHO_ETHANOL) / M_ETHANOL;
}

/** Größtmögliches Volumen Ethen (mL) aus V(Ethanol) in mL: n(Ethen) = n(Ethanol). */
export function maxEtheneML(volML: number): number {
  return ethanolMoles(volML) * VM * 1000;
}

/** Bildungsrate von Ethen (mL/s) bei T (°C), solange Ethanol da ist. */
export function etheneRate(T: number): number {
  return RATE_MAX / (1 + Math.exp(-(T - T_HALF) / T_WIDTH));
}

export interface ExpTube {
  air: number;
  ethene: number;
}

export interface ExpState {
  t: number;
  T: number;
  burner: boolean;
  /** Ableitungsrohr aus dem Wasser gehoben */
  lifted: boolean;
  /** Luft in der Apparatur (mL) */
  air: number;
  /** Ethen in der Apparatur (mL) */
  etheneIn: number;
  /** gebildetes Ethen insgesamt (mL) */
  etheneMade: number;
  /** Ethanol noch vorhanden (mL Ethen-Äquivalent) */
  etheneLeft: number;
  tubes: ExpTube[];
  /** Index des Glases, das gerade gefüllt wird (TUBE_COUNT = alle voll) */
  current: number;
  /** Gas, das ins Freie (Abzug) ging (mL) */
  escaped: number;
  /** Wasser zurückgestiegen (Sicherheitsfehler) */
  suckBack: boolean;
  /** Bromwasser zugegeben (je Glas Zeitpunkt oder null) */
  tested: (number | null)[];
}

export function newExperiment(volML: number): ExpState {
  return {
    t: 0,
    T: T_ROOM,
    burner: false,
    lifted: false,
    air: DEAD_VOL,
    etheneIn: 0,
    etheneMade: 0,
    etheneLeft: maxEtheneML(volML),
    tubes: Array.from({ length: TUBE_COUNT }, () => ({ air: 0, ethene: 0 })),
    current: 0,
    escaped: 0,
    suckBack: false,
    tested: new Array<number | null>(TUBE_COUNT).fill(null),
  };
}

/** Füllstand eines Glases (0…1). */
export function tubeFill(tube: ExpTube): number {
  return Math.min(1, (tube.air + tube.ethene) / TUBE_VOL);
}

/** Anteil Ethen im Glas (0…1). */
export function tubeEtheneFraction(tube: ExpTube): number {
  const v = tube.air + tube.ethene;
  return v > 0 ? tube.ethene / v : 0;
}

/** Entfärbung des Bromwassers (0…1): Ethen reagiert mit Br₂ im Verhältnis 1 : 1. */
export function decolorization(tube: ExpTube): number {
  const nEthene = tube.ethene / 1000 / VM;
  return Math.min(1, nEthene / N_BR2);
}

/**
 * Ein Zeitschritt des Versuchs (dt in s). Gasbilanz: Erwärmung dehnt die
 * Luft im heißen Teil aus, Ethen kommt hinzu; was die Apparatur verlässt,
 * hat die Zusammensetzung der Apparatur (gut durchmischt). Beim Abkühlen
 * zieht sich das Gas zusammen: Ist das Rohr noch im Wasser und kommt kein
 * Gas nach, steigt Wasser zurück.
 */
export function stepExperiment(s: ExpState, dt: number): void {
  if (s.suckBack) return;
  const T0 = s.T;
  const target = s.burner ? T_FLAME : T_ROOM;
  const tau = s.burner ? TAU_HEAT : TAU_COOL;
  s.T = target + (T0 - target) * Math.exp(-dt / tau);
  s.t += dt;
  const expand = (HOT_VOL * (s.T - T0)) / (T0 + 273.15);
  const made = Math.min(s.etheneLeft, etheneRate((s.T + T0) / 2) * dt);
  s.etheneLeft -= made;
  s.etheneMade += made;
  const out = expand + made;
  s.etheneIn += made;
  if (out >= 0) {
    // Gas tritt aus; Zusammensetzung wie in der Apparatur (gut durchmischt)
    const total = s.air + s.etheneIn;
    const xAir = total > 0 ? s.air / total : 0;
    const airOut = out * xAir;
    const ethOut = out - airOut;
    s.air -= airOut;
    s.etheneIn -= ethOut;
    if (s.lifted) s.escaped += out;
    else collect(s, airOut, ethOut);
  } else {
    // Zusammenziehen: Ist das Rohr noch im Wasser, wird Wasser angesaugt (Rücksteigen)
    if (!s.lifted && -out > 0.05 * dt && s.T > 60) s.suckBack = true;
    s.air += -out;
  }
}

function collect(s: ExpState, air: number, ethene: number): void {
  let a = air;
  let e = ethene;
  while ((a > 1e-12 || e > 1e-12) && s.current < TUBE_COUNT) {
    const tube = s.tubes[s.current]!;
    const room = TUBE_VOL - tube.air - tube.ethene;
    const v = a + e;
    const take = Math.min(room, v);
    const fa = v > 0 ? a / v : 0;
    tube.air += take * fa;
    tube.ethene += take * (1 - fa);
    a -= take * fa;
    e -= take * (1 - fa);
    if (TUBE_VOL - tube.air - tube.ethene <= 1e-9) s.current++;
  }
  s.escaped += a + e;
}

/** Gleichungen des Versuchs. */
export const EXP_EQUATIONS = {
  dehydration: 'C2H5OH -> C2H4 + H2O',
  bromine: 'C2H4 + Br2 -> C2H4Br2',
} as const;

/* ------------------------------------------------------------------ */
/* Übungsaufgaben                                                      */
/* ------------------------------------------------------------------ */

export const TASK_COUNT = 14;

export interface ElTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Localized;
  /** Auswahl oder `null` bei Zahl */
  options: Localized[] | null;
  /** Index der richtigen Auswahl (0-basiert) oder Zahlenwert */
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

/** Zahl mit Dezimalkomma bzw. -punkt für Aufgabentexte. */
function num(v: number, digits: number): Localized {
  const s = v.toFixed(digits);
  return L(s.replace('.', ','), s);
}

const pick = <T,>(items: readonly T[], rand: () => number): T => items[Math.floor(rand() * items.length) % items.length]!;

/** Aufgabe Nummer n (1, 2, … ; nach 14 beginnt die Reihe mit neuen Zahlen von vorn). */
export function makeTask(n: number): ElTask {
  const nn = Math.max(1, Math.round(n));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = rng(nn * 31 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): ElTask => {
    const s = shuffled(opts, correct, rand);
    return { n: nn, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): ElTask => ({ n: nn, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1: {
      const ex = pick(
        [
          { q: L('C₂H₅OH → C₂H₄ + H₂O', 'C₂H₅OH → C₂H₄ + H₂O'), a: 0 },
          { q: L('C₂H₄ + Br₂ → C₂H₄Br₂', 'C₂H₄ + Br₂ → C₂H₄Br₂'), a: 1 },
          { q: L('CH₃Br + OH⁻ → CH₃OH + Br⁻', 'CH₃Br + OH⁻ → CH₃OH + Br⁻'), a: 2 },
        ],
        rand,
      );
      return choice(
        L(`Welcher Reaktionstyp liegt vor? ${ex.q.de}`, `Which type of reaction is this? ${ex.q.en}`),
        [L('Eliminierung', 'elimination'), L('Addition', 'addition'), L('Substitution', 'substitution'), L('Neutralisation', 'neutralisation')],
        ex.a,
        L(
          'Eliminierung: Aus einem Molekül werden zwei Teile von benachbarten C-Atomen abgespalten, eine Doppelbindung entsteht. Addition: Teilchen lagern sich an eine Doppelbindung an. Substitution: Ein Atom wird gegen ein anderes ausgetauscht.',
          'Elimination: two parts are removed from neighbouring carbons of one molecule, a double bond forms. Addition: particles add to a double bond. Substitution: one atom is exchanged for another.',
        ),
      );
    }
    case 2:
      return choice(
        L('2-Brompropan wird mit Kalilauge in Ethanol erhitzt. Welches organische Produkt entsteht hauptsächlich?', '2-Bromopropane is heated with potassium hydroxide in ethanol. Which organic product mainly forms?'),
        [L('Propen', 'propene'), L('Propan-2-ol', 'propan-2-ol'), L('Propan', 'propane'), L('1,2-Dibrompropan', '1,2-dibromopropane')],
        0,
        L('Starke Base, Ethanol als Lösemittel und Wärme begünstigen die Eliminierung (E2): CH₃–CHBr–CH₃ + OH⁻ → CH₂=CH–CH₃ + H₂O + Br⁻. Propan-2-ol entstünde durch Substitution, eher in Wasser und in der Kälte.', 'Strong base, ethanol as solvent and heat favour elimination (E2): CH₃–CHBr–CH₃ + OH⁻ → CH₂=CH–CH₃ + H₂O + Br⁻. Propan-2-ol would come from substitution, rather in water and cold.'),
      );
    case 3:
      return choice(
        L('Ethanol wird an heißem Aluminiumoxid zu Ethen umgesetzt. Welche Atome werden dabei abgespalten?', 'Ethanol is converted to ethene over hot aluminium oxide. Which atoms are removed?'),
        [L('die OH-Gruppe und ein H-Atom vom Nachbar-C-Atom (als H₂O)', 'the OH group and an H atom from the neighbouring carbon (as H₂O)'), L('zwei H-Atome vom selben C-Atom (als H₂)', 'two H atoms from the same carbon (as H₂)'), L('das O-Atom allein', 'the oxygen atom alone'), L('ein C-Atom als CO₂', 'one carbon atom as CO₂')],
        0,
        L('C₂H₅OH → C₂H₄ + H₂O: Die OH-Gruppe und ein H-Atom vom benachbarten C-Atom gehen zusammen als Wasser (Dehydratisierung, 1,2-Eliminierung).', 'C₂H₅OH → C₂H₄ + H₂O: the OH group and an H atom from the neighbouring carbon leave together as water (dehydration, 1,2-elimination).'),
      );
    case 4:
      return choice(
        L('2-Brombutan reagiert mit Natriumethanolat (Eliminierung). Welches Alken ist nach der Regel von Saytzeff das Hauptprodukt?', '2-Bromobutane reacts with sodium ethoxide (elimination). Which alkene is the main product according to Zaitsev’s rule?'),
        [L('(E)-But-2-en', '(E)-but-2-ene'), L('But-1-en', 'but-1-ene'), L('(Z)-But-2-en', '(Z)-but-2-ene'), L('Butan', 'butane')],
        0,
        L('Saytzeff: Bevorzugt entsteht das höher substituierte, stabilere Alken. But-2-en trägt zwei Alkylgruppen an der Doppelbindung, But-1-en nur eine. Von den beiden But-2-enen ist das (E)-Isomer stabiler (die Methylgruppen stören sich nicht): etwa 60 % E, 20 % Z, 20 % But-1-en.', 'Zaitsev: the more substituted, more stable alkene is preferred. But-2-ene carries two alkyl groups on the double bond, but-1-ene only one. Of the two but-2-enes the (E) isomer is more stable (the methyl groups do not crowd each other): about 60 % E, 20 % Z, 20 % but-1-ene.'),
      );
    case 5:
      return choice(
        L('Ein Gas wird in Bromwasser geleitet. Das Bromwasser wird farblos. Was zeigt das?', 'A gas is bubbled into bromine water. The bromine water turns colourless. What does this show?'),
        [L('Das Gas enthält C=C-Doppelbindungen (Addition von Brom).', 'The gas contains C=C double bonds (addition of bromine).'), L('Das Gas ist Sauerstoff.', 'The gas is oxygen.'), L('Das Gas ist Kohlenstoffdioxid.', 'The gas is carbon dioxide.'), L('Das Gas ist ein Alkan.', 'The gas is an alkane.')],
        0,
        L('Brom addiert schnell an die Doppelbindung: C₂H₄ + Br₂ → C₂H₄Br₂ (1,2-Dibromethan, farblos). Alkane reagieren im Dunkeln nicht mit Bromwasser.', 'Bromine adds rapidly to the double bond: C₂H₄ + Br₂ → C₂H₄Br₂ (1,2-dibromoethane, colourless). Alkanes do not react with bromine water in the dark.'),
      );
    case 6:
      return choice(
        L('Beim Versuch „Ethen aus Ethanol“ entfärbt das erste aufgefangene Glas Bromwasser nicht, die späteren schon. Warum?', 'In the experiment “ethene from ethanol” the first collected tube does not decolourise bromine water, the later ones do. Why?'),
        [L('Das erste Glas enthält vor allem Luft aus der Apparatur, die sich beim Erhitzen ausdehnt.', 'The first tube contains mostly air from the apparatus, which expands on heating.'), L('Ethen entsteht erst nach dem Abkühlen.', 'Ethene only forms after cooling.'), L('Das erste Glas enthält Wasserstoff.', 'The first tube contains hydrogen.'), L('Brom reagiert nur mit warmem Ethen.', 'Bromine only reacts with warm ethene.')],
        0,
        L('Beim Erhitzen dehnt sich zuerst die Luft in der Apparatur aus. Ethen bildet sich erst bei etwa 300 °C am Aluminiumoxid. Deshalb verwirft man die ersten Gasblasen.', 'On heating, the air in the apparatus expands first. Ethene only forms at about 300 °C on the aluminium oxide. That is why the first gas bubbles are discarded.'),
      );
    case 7: {
      const f = pick([2, 3, 4], rand);
      return numeric(
        L(`Bei einer E2-Reaktion wird c(OH⁻) ver-${f}-facht, c(Halogenalkan) bleibt gleich. Um welchen Faktor steigt die Geschwindigkeit?`, `In an E2 reaction c(OH⁻) is multiplied by ${f}, c(haloalkane) stays the same. By what factor does the rate increase?`),
        f,
        0.01,
        '',
        L(`E2: v = k · c(RX) · c(OH⁻). Die Base ist am einzigen Schritt beteiligt, also steigt v um den Faktor ${f}.`, `E2: v = k · c(RX) · c(OH⁻). The base takes part in the single step, so v increases by a factor of ${f}.`),
      );
    }
    case 8: {
      const f = pick([2, 3, 5], rand);
      return numeric(
        L(`Bei einer E1-Reaktion (tertiäres Substrat) wird die Konzentration der Base ver-${f}-facht. Um welchen Faktor ändert sich die Geschwindigkeit?`, `In an E1 reaction (tertiary substrate) the concentration of the base is multiplied by ${f}. By what factor does the rate change?`),
        1,
        0.01,
        '',
        L('Faktor 1: Im langsamen Schritt (Bildung des Carbokations) kommt die Base nicht vor. Sie nimmt das Proton erst danach auf.', 'Factor 1: the base does not appear in the slow step (formation of the carbocation). It takes the proton only afterwards.'),
      );
    }
    case 9:
      return numeric(
        L('Wie groß muss der Diederwinkel zwischen dem β-H-Atom und dem Bromatom (Newman-Projektion) für eine E2-Reaktion sein (in Grad)?', 'What must the dihedral angle between the β hydrogen and the bromine atom (Newman projection) be for an E2 reaction (in degrees)?'),
        180,
        15,
        '°',
        L('180° (anti-periplanar): Dann liegen die C–H- und die C–Br-Bindung in einer Ebene und zeigen in entgegengesetzte Richtungen. Das C–H-Elektronenpaar kann von der Rückseite in das σ*-Orbital der C–Br-Bindung schieben.', '180° (anti-periplanar): then the C–H and C–Br bonds lie in one plane and point in opposite directions. The C–H electron pair can push into the σ* orbital of the C–Br bond from the back.'),
      );
    case 10:
      return choice(
        L('2-Brom-2-methylbutan reagiert mit der sperrigen Base Kalium-tert-butanolat. Welches Alken entsteht hauptsächlich?', '2-Bromo-2-methylbutane reacts with the bulky base potassium tert-butoxide. Which alkene mainly forms?'),
        [L('2-Methylbut-1-en (Hofmann-Produkt)', '2-methylbut-1-ene (Hofmann product)'), L('2-Methylbut-2-en (Saytzeff-Produkt)', '2-methylbut-2-ene (Zaitsev product)'), L('2-Methylbutan-2-ol', '2-methylbutan-2-ol'), L('3-Methylbut-1-en', '3-methylbut-1-ene')],
        0,
        L('Die sperrige Base erreicht die H-Atome der äußeren CH₃-Gruppen leichter als die am CH₂ in der Kette. Es entsteht vor allem das weniger substituierte Alken (etwa 70 %): Hofmann-Produkt.', 'The bulky base reaches the hydrogens of the outer CH₃ groups more easily than those on the CH₂ in the chain. Mainly the less substituted alkene forms (about 70 %): Hofmann product.'),
      );
    case 11:
      return choice(
        L('Ein sekundäres Halogenalkan reagiert mit Natronlauge. Wie verschiebt eine höhere Temperatur das Verhältnis der Produkte?', 'A secondary haloalkane reacts with sodium hydroxide. How does a higher temperature shift the product ratio?'),
        [L('mehr Eliminierung (Alken)', 'more elimination (alkene)'), L('mehr Substitution (Alkohol)', 'more substitution (alcohol)'), L('gar nicht', 'not at all'), L('nur noch SN1', 'only SN1')],
        0,
        L('Bei der Eliminierung entstehen aus zwei Teilchen drei (Alken, Wasser, Bromid): Die Entropie nimmt zu. Höhere Temperatur begünstigt deshalb die Eliminierung; außerdem hat sie meist die höhere Aktivierungsenergie.', 'In elimination two particles become three (alkene, water, bromide): entropy increases. Higher temperature therefore favours elimination; it also usually has the higher activation energy.'),
      );
    case 12: {
      const vol = pick([1, 1.5, 2, 0.5], rand) + round * 0.5;
      const V = maxEtheneML(vol);
      return numeric(
        L(`${num(vol, 1).de} mL Ethanol (ρ = 0,789 g/mL, M = 46,07 g/mol) werden vollständig zu Ethen umgesetzt. Welches Volumen Ethen entsteht bei 20 °C (V_m = 24 L/mol), in mL?`, `${num(vol, 1).en} mL of ethanol (ρ = 0.789 g/mL, M = 46.07 g/mol) is converted completely to ethene. What volume of ethene forms at 20 °C (V_m = 24 L/mol), in mL?`),
        V,
        Math.max(2, V * 0.02),
        'mL',
        L(`m = ${num(vol, 1).de} mL · 0,789 g/mL = ${num(vol * RHO_ETHANOL, 3).de} g; n = m/M = ${num(ethanolMoles(vol), 4).de} mol; n(Ethen) = n(Ethanol); V = n · V_m = ${num(V, 0).de} mL.`, `m = ${num(vol, 1).en} mL · 0.789 g/mL = ${num(vol * RHO_ETHANOL, 3).en} g; n = m/M = ${num(ethanolMoles(vol), 4).en} mol; n(ethene) = n(ethanol); V = n · V_m = ${num(V, 0).en} mL.`),
      );
    }
    case 13:
      return choice(
        L('Hydrierenthalpien: But-1-en −126 kJ/mol, (Z)-But-2-en −119 kJ/mol, (E)-But-2-en −115 kJ/mol. Welches Alken ist am stabilsten?', 'Hydrogenation enthalpies: but-1-ene −126 kJ/mol, (Z)-but-2-ene −119 kJ/mol, (E)-but-2-ene −115 kJ/mol. Which alkene is the most stable?'),
        [L('(E)-But-2-en', '(E)-but-2-ene'), L('But-1-en', 'but-1-ene'), L('(Z)-But-2-en', '(Z)-but-2-ene'), L('alle gleich, sie haben dieselbe Formel', 'all the same, they have the same formula')],
        0,
        L('Alle drei werden zu Butan hydriert. Wer dabei am wenigsten Energie abgibt, lag schon am tiefsten: (E)-But-2-en. Mehr Alkylgruppen an der Doppelbindung stabilisieren; bei Z stören sich die Methylgruppen.', 'All three are hydrogenated to butane. The one releasing the least energy was lowest already: (E)-but-2-ene. More alkyl groups on the double bond stabilise; in Z the methyl groups crowd each other.'),
      );
    default:
      return numeric(
        L('Wie viele verschiedene Alkene (Konstitutions- und E/Z-Isomere) können bei der Eliminierung von HBr aus 2-Brombutan entstehen?', 'How many different alkenes (constitutional and E/Z isomers) can form when HBr is eliminated from 2-bromobutane?'),
        alkeneCount('bb'),
        0.01,
        '',
        L('Drei: But-1-en (H von C1) sowie (E)- und (Z)-But-2-en (H von C3). Bei 2-Brom-2-methylbutan wären es nur zwei, denn 2-Methylbut-2-en hat keine E/Z-Isomere.', 'Three: but-1-ene (H from C1) and (E)- and (Z)-but-2-ene (H from C3). For 2-bromo-2-methylbutane there would be only two, since 2-methylbut-2-ene has no E/Z isomers.'),
      );
  }
}

/** Prüft eine Antwort: Auswahl als Nummer (1 …), Zahlen mit Komma oder Punkt. */
export function checkTask(task: ElTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  raw = joinThousands(raw, task.answer);
  const s = raw.trim().replace(/\s+/g, '').replace(/mL$|°$/i, '').replace('−', '-').replace(',', '.');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) ? 'ok' : 'wrong';
}
