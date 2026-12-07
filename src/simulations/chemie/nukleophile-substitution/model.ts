/**
 * Rechenlogik der nukleophilen Substitution: Teilschritte von SN2 und SN1 mit
 * Gleichungen (Bilanzprüfung über den Kern), schematische Energieprofile,
 * Kinetik (Geschwindigkeitsgesetze, Halbwertszeiten, Verläufe über den Kern),
 * Modell der Einflüsse (Substrat, Abgangsgruppe, Nucleophil, Lösemittel),
 * Stereochemie (R/S aus Koordinaten, Walden-Umkehr, Racemat),
 * Silbernitrat-Probe und Übungsaufgaben.
 *
 * Zahlen ohne Quelle sind als Modellwerte gekennzeichnet; sie geben
 * Reihenfolgen und Größenordnungen richtig wieder, sind aber keine Messwerte.
 */
import { checkBalance, concentrationAt, halfLife, integrate, parseEquation, type EnergyStage, type KineticStep } from '../../../sim-core/chem';

/** Zweisprachiger Text. */
export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Reaktionen und Teilschritte                                         */
/* ------------------------------------------------------------------ */

/** Reaktionen der Ansicht „Mechanismus“. */
export type Reaction = 'sn2' | 'sn2b' | 'sn1';
export const REACTIONS: readonly Reaction[] = ['sn2', 'sn2b', 'sn1'];

export const REACTION_NAME: Record<Reaction, Localized> = {
  sn2: L('Brommethan + Hydroxid-Ion (SN2)', 'Bromomethane + hydroxide ion (SN2)'),
  sn2b: L('Bromethan + Hydroxid-Ion (SN2)', 'Bromoethane + hydroxide ion (SN2)'),
  sn1: L('2-Brom-2-methylpropan + Wasser (SN1)', '2-Bromo-2-methylpropane + water (SN1)'),
};

/** Mechanismus (Weg) einer Reaktion. */
export function pathOf(r: Reaction): 'SN1' | 'SN2' {
  return r === 'sn1' ? 'SN1' : 'SN2';
}

/**
 * Art eines Teilschritts: Annäherung (Rückseitenangriff), Übergangszustand,
 * Produktbildung, Heterolyse zum Carbokation, Angriff des Nucleophils,
 * Abspaltung H⁺, Summe.
 */
export type StepKind = 'approach' | 'ts' | 'product' | 'ionize' | 'attack' | 'deprot' | 'sum';

export interface MechStep {
  kind: StepKind;
  /** Gleichung in der Schreibweise des Kern-Formelwerkzeugs (für die Bilanz); `null`, wenn es keine eigene Teilgleichung gibt */
  equation: string | null;
  title: Localized;
  text: Localized;
  /** langsamster Schritt (geschwindigkeitsbestimmend) */
  slow?: boolean;
}

/** Zahl der Teilschritte je Reaktion (immer vier, mit Summe als letztem). */
export const STEP_COUNT = 4;

/** Formeln der Edukte und Produkte je Reaktion (Kern-Schreibweise). */
export const SUBSTRATE_FORMULA: Record<Reaction, string> = { sn2: 'CH3Br', sn2b: 'C2H5Br', sn1: 'C4H9Br' };
export const PRODUCT_FORMULA: Record<Reaction, string> = { sn2: 'CH3OH', sn2b: 'C2H5OH', sn1: 'C4H9OH' };

export const SUBSTRATE_NAME: Record<Reaction, Localized> = {
  sn2: L('Brommethan', 'bromomethane'),
  sn2b: L('Bromethan', 'bromoethane'),
  sn1: L('2-Brom-2-methylpropan', '2-bromo-2-methylpropane'),
};
export const PRODUCT_NAME: Record<Reaction, Localized> = {
  sn2: L('Methanol', 'methanol'),
  sn2b: L('Ethanol', 'ethanol'),
  sn1: L('2-Methylpropan-2-ol', '2-methylpropan-2-ol'),
};

/** Teilschritte je Reaktion. Der letzte ist immer die Summengleichung. */
export function mechanismSteps(r: Reaction): MechStep[] {
  if (r === 'sn1') {
    return [
      {
        kind: 'ionize',
        equation: 'C4H9Br -> C4H9+ + Br-',
        slow: true,
        title: L('1 Heterolyse: Carbokation entsteht (langsam)', '1 Heterolysis: a carbocation forms (slow)'),
        text: L(
          'Die polare C–Br-Bindung bricht heterolytisch: Beide Bindungselektronen gehen mit dem Bromid-Ion weg. Zurück bleibt ein tertiäres Carbokation, eben gebaut (sp²). Dieser Schritt ist langsam und bestimmt die Geschwindigkeit.',
          'The polar C–Br bond breaks heterolytically: both bonding electrons leave with the bromide ion. A tertiary carbocation remains, planar (sp²). This step is slow and determines the rate.',
        ),
      },
      {
        kind: 'attack',
        equation: 'C4H9+ + H2O -> C4H9OH2+',
        title: L('2 Angriff des Nucleophils von beiden Seiten', '2 The nucleophile attacks from either side'),
        text: L(
          'Ein Wassermolekül greift mit einem freien Elektronenpaar das positive C-Atom an – von oben oder von unten, beide Seiten sind gleich gut erreichbar. Es entsteht ein Alkyloxonium-Ion.',
          'A water molecule attacks the positive carbon with a lone pair – from above or below, both faces are equally accessible. An alkyloxonium ion forms.',
        ),
      },
      {
        kind: 'deprot',
        equation: 'C4H9OH2+ + H2O -> C4H9OH + H3O+',
        title: L('3 Abspaltung eines Protons', '3 Loss of a proton'),
        text: L(
          'Ein weiteres Wassermolekül nimmt ein Proton auf. Zurück bleibt der Alkohol 2-Methylpropan-2-ol, dazu entsteht ein Oxonium-Ion – die Lösung wird sauer.',
          'Another water molecule takes a proton. The alcohol 2-methylpropan-2-ol remains, and an oxonium ion forms – the solution turns acidic.',
        ),
      },
      {
        kind: 'sum',
        equation: 'C4H9Br + 2H2O -> C4H9OH + H3O+ + Br-',
        title: L('Summe: SN1, erste Ordnung', 'Overall: SN1, first order'),
        text: L(
          'Im langsamen ersten Schritt kommt nur das Halogenalkan vor. Deshalb gilt v = k · c(RX): Die Reaktion ist erster Ordnung, die Konzentration des Nucleophils spielt keine Rolle (SN1: monomolekular).',
          'Only the haloalkane appears in the slow first step. Hence v = k · c(RX): the reaction is first order, the nucleophile concentration does not matter (SN1: unimolecular).',
        ),
      },
    ];
  }
  const rx = SUBSTRATE_FORMULA[r];
  const roh = PRODUCT_FORMULA[r];
  const name = SUBSTRATE_NAME[r];
  return [
    {
      kind: 'approach',
      equation: null,
      title: L('1 Rückseitenangriff', '1 Backside attack'),
      text: L(
        `Das Hydroxid-Ion nähert sich dem δ+-C-Atom von ${name.de} genau gegenüber vom Bromatom. Von vorn ginge es nicht: Dort stoßen die freien Elektronenpaare des Broms ab.`,
        `The hydroxide ion approaches the δ+ carbon of ${name.en} exactly opposite the bromine atom. From the front it would not work: the bromine's lone pairs repel it there.`,
      ),
    },
    {
      kind: 'ts',
      equation: null,
      slow: true,
      title: L('2 Übergangszustand', '2 Transition state'),
      text: L(
        'Die O–C-Bindung bildet sich, während die C–Br-Bindung bricht – gleichzeitig. Im Übergangszustand ist das C-Atom fünffach umgeben, die drei übrigen Atome liegen in einer Ebene. Er ist ein Energiemaximum und keine Zwischenstufe.',
        'The O–C bond forms while the C–Br bond breaks – at the same time. In the transition state the carbon is surrounded by five atoms and the other three lie in one plane. It is an energy maximum, not an intermediate.',
      ),
    },
    {
      kind: 'product',
      equation: `${rx} + OH- -> ${roh} + Br-`,
      title: L('3 Produkt: Umklappen wie ein Regenschirm', '3 Product: flipping like an umbrella'),
      text: L(
        `Das Bromid-Ion geht mit dem Bindungselektronenpaar weg. Die drei übrigen Atome klappen auf die andere Seite um (Walden-Umkehr). Es entsteht ${PRODUCT_NAME[r].de}.`,
        `The bromide ion leaves with the bonding pair. The other three atoms flip over to the other side (Walden inversion). ${PRODUCT_NAME[r].en.charAt(0).toUpperCase() + PRODUCT_NAME[r].en.slice(1)} forms.`,
      ),
    },
    {
      kind: 'sum',
      equation: `${rx} + OH- -> ${roh} + Br-`,
      title: L('Summe: SN2, zweite Ordnung', 'Overall: SN2, second order'),
      text: L(
        'Alles geschieht in einem Schritt, an dem beide Teilchen beteiligt sind. Deshalb gilt v = k · c(RX) · c(OH⁻): Die Reaktion ist zweiter Ordnung (SN2: bimolekular).',
        'Everything happens in one step involving both particles. Hence v = k · c(RX) · c(OH⁻): the reaction is second order (SN2: bimolecular).',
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
export function rateLaw(r: Reaction | 'SN1' | 'SN2'): string {
  const p = r === 'SN1' || r === 'SN2' ? r : pathOf(r);
  return p === 'SN1' ? 'v = k · c(RX)' : 'v = k · c(RX) · c(OH⁻)';
}

/** Nucleophil, Elektrophil und Abgangsgruppe je Reaktion. */
export const NUCLEOPHILE: Record<Reaction, string> = { sn2: 'OH⁻', sn2b: 'OH⁻', sn1: 'H_{2}O' };
export const ELECTROPHILE: Record<Reaction, Localized> = {
  sn2: L('Cδ+ in CH_{3}Br', 'Cδ+ in CH_{3}Br'),
  sn2b: L('Cδ+ in C_{2}H_{5}Br', 'Cδ+ in C_{2}H_{5}Br'),
  sn1: L('Carbokation C_{4}H_{9}⁺', 'carbocation C_{4}H_{9}⁺'),
};
export const LEAVING_GROUP = 'Br⁻';

/** Schematisches Energieprofil (kJ/mol, Höhen geschätzt): SN2 ein Maximum, SN1 drei Maxima mit zwei Zwischenstufen. */
export function mechanismProfile(r: Reaction): EnergyStage[] {
  if (r === 'sn1') {
    return [
      { kind: 'state', energy: 0, label: L('Edukte', 'reactants') },
      { kind: 'ts', energy: 92 },
      { kind: 'state', energy: 70, label: L('Carbokation', 'carbocation') },
      { kind: 'ts', energy: 76 },
      { kind: 'state', energy: 20, label: L('Oxonium-Ion', 'oxonium ion') },
      { kind: 'ts', energy: 30 },
      { kind: 'state', energy: -18, label: L('Produkte', 'products') },
    ];
  }
  return [
    { kind: 'state', energy: 0, label: L('Edukte', 'reactants') },
    { kind: 'ts', energy: r === 'sn2' ? 78 : 86, label: L('Übergangszustand', 'transition state') },
    { kind: 'state', energy: -30, label: L('Produkte', 'products') },
  ];
}

/** Stelle im Profil, die zum Mechanismus-Schritt passt. */
export function profileIndexForStep(r: Reaction, step: number): number {
  if (r === 'sn1') return [2, 4, 6, 6][step] ?? 0;
  return [0, 1, 2, 2][step] ?? 0;
}

/** Zahl der Zwischenstufen (Minima zwischen Edukten und Produkten). */
export function intermediateCount(r: Reaction): number {
  const p = mechanismProfile(r);
  return p.filter((s, i) => s.kind === 'state' && i > 0 && i < p.length - 1).length;
}

/* ------------------------------------------------------------------ */
/* Kinetik                                                             */
/* ------------------------------------------------------------------ */

/** Modellwerte: k(SN2, Brommethan + OH⁻) in L/(mol·s) und k(SN1, 2-Brom-2-methylpropan) in 1/s. */
export const K_SN2 = 0.05;
export const K_SN1 = 0.02;

export type Path = 'SN1' | 'SN2';

/** Anfangsgeschwindigkeit in mol/(L·s). */
export function initialRate(path: Path, cRX: number, cNu: number): number {
  return path === 'SN2' ? K_SN2 * cRX * cNu : K_SN1 * cRX;
}

/** Ordnung bezüglich RX und Nu. */
export function orders(path: Path): { rx: number; nu: number; total: number } {
  return path === 'SN2' ? { rx: 1, nu: 1, total: 2 } : { rx: 1, nu: 0, total: 1 };
}

/** Faktor, um den v₀ steigt, wenn c(RX) um fRX und c(Nu) um fNu wächst. */
export function rateFactor(path: Path, fRX: number, fNu: number): number {
  const o = orders(path);
  return fRX ** o.rx * fNu ** o.nu;
}

/** Reaktionsnetz für den Kern-Integrator: Arten [RX, Nu, ROH, X⁻]. */
export function kineticSteps(path: Path): KineticStep[] {
  return path === 'SN2'
    ? [{ reactants: { 0: 1, 1: 1 }, products: { 2: 1, 3: 1 }, k: K_SN2 }]
    : [{ reactants: { 0: 1, 1: 1 }, products: { 2: 1, 3: 1 }, k: K_SN1, orders: { 0: 1, 1: 0 } }];
}

/** Verläufe c(t) für RX, Nu, ROH, X⁻ bis tEnd. */
export function kineticCurves(path: Path, cRX: number, cNu: number, tEnd: number, points = 120): { t: number; c: number[] }[] {
  // SN1 mit c(Nu) < c(RX): OH⁻ ist aufgebraucht, dann übernimmt Wasser (Modell: Rate bleibt k · c(RX))
  return integrate(kineticSteps(path), [cRX, path === 'SN1' ? Math.max(cNu, cRX) : cNu, 0, 0], tEnd, points, 8).map((p) =>
    path === 'SN1' ? { t: p.t, c: [p.c[0]!, Math.max(0, cNu - (cRX - p.c[0]!)), p.c[2]!, p.c[3]!] } : p,
  );
}

/**
 * Halbwertszeit des Halogenalkans in s. SN1: ln 2 / k. SN2 mit gleichen
 * Startkonzentrationen: 1 / (k · c₀); sonst aus dem integrierten Gesetz
 * zweiter Ordnung mit zwei Edukten; `Infinity`, wenn zu wenig Nucleophil da ist.
 */
export function rxHalfLife(path: Path, cRX: number, cNu: number): number {
  if (path === 'SN1') return halfLife(1, cRX, K_SN1);
  if (Math.abs(cNu - cRX) < 1e-9) return halfLife(2, cRX, K_SN2);
  if (cNu <= cRX / 2) return Infinity;
  return Math.log((2 * cNu - cRX) / cNu) / ((cNu - cRX) * K_SN2);
}

/** c(RX) nach der Zeit t (geschlossene Lösung). */
export function rxAt(path: Path, cRX: number, cNu: number, t: number): number {
  if (path === 'SN1') return concentrationAt(1, cRX, K_SN1, t);
  if (Math.abs(cNu - cRX) < 1e-9) return concentrationAt(2, cRX, K_SN2, t);
  // A + B mit a₀ ≠ b₀: ln(b·a₀ / (a·b₀)) = (b₀ − a₀)·k·t
  const d = cNu - cRX;
  const e = Math.exp(d * K_SN2 * t);
  return (d * cRX) / (cNu * e - cRX);
}

/** Simulationsdauer, in der der größte Teil umgesetzt ist (für die Achse). */
export function kineticWindow(path: Path, cRX: number, cNu: number): number {
  const t = rxHalfLife(path, cRX, cNu);
  const base = Number.isFinite(t) ? t * 4 : 400;
  const nice = [20, 50, 100, 200, 300, 500, 1000, 2000, 5000];
  return nice.find((n) => n >= base) ?? 5000;
}

/* ------------------------------------------------------------------ */
/* Einflüsse: Substrat, Abgangsgruppe, Nucleophil, Lösemittel          */
/* ------------------------------------------------------------------ */

export type Substrate = 'me' | 'prim' | 'sek' | 'tert';
export type LeavingGroup = 'Cl' | 'Br' | 'I';
export type Nucleophile = 'OH' | 'CN' | 'H2O';
export type Solvent = 'protic' | 'aprotic';

export const SUBSTRATES: readonly Substrate[] = ['me', 'prim', 'sek', 'tert'];
export const LEAVING_GROUPS: readonly LeavingGroup[] = ['Cl', 'Br', 'I'];
export const NUCLEOPHILES: readonly Nucleophile[] = ['OH', 'CN', 'H2O'];

export const SUBSTRATE_CLASS: Record<Substrate, Localized> = {
  me: L('Methyl', 'methyl'),
  prim: L('primär', 'primary'),
  sek: L('sekundär', 'secondary'),
  tert: L('tertiär', 'tertiary'),
};

/** Zahl der Alkylgruppen am C-Atom mit der Abgangsgruppe. */
export function alkylCount(s: Substrate): number {
  return { me: 0, prim: 1, sek: 2, tert: 3 }[s];
}

const HALOGEN_NAME: Record<LeavingGroup, Localized> = { Cl: L('Chlor', 'chloro'), Br: L('Brom', 'bromo'), I: L('Iod', 'iodo') };

/** Name des Halogenalkans. */
export function haloalkaneName(s: Substrate, x: LeavingGroup): Localized {
  const h = HALOGEN_NAME[x];
  switch (s) {
    case 'me':
      return L(`${h.de}methan`, `${h.en}methane`);
    case 'prim':
      return L(`${h.de}ethan`, `${h.en}ethane`);
    case 'sek':
      return L(`2-${h.de}propan`, `2-${h.en}propane`);
    case 'tert':
      return L(`2-${h.de}-2-methylpropan`, `2-${h.en}-2-methylpropane`);
  }
}

/** Summenformel des Halogenalkans (Kern-Schreibweise). */
export function haloalkaneFormula(s: Substrate, x: LeavingGroup): string {
  return `${{ me: 'CH3', prim: 'C2H5', sek: 'C3H7', tert: 'C4H9' }[s]}${x}`;
}

/** Produktname der Substitution. */
export function substitutionProduct(s: Substrate, nu: Nucleophile): Localized {
  if (nu === 'CN') {
    return {
      me: L('Ethannitril', 'ethanenitrile'),
      prim: L('Propannitril', 'propanenitrile'),
      sek: L('2-Methylpropannitril', '2-methylpropanenitrile'),
      tert: L('2,2-Dimethylpropannitril', '2,2-dimethylpropanenitrile'),
    }[s];
  }
  return {
    me: L('Methanol', 'methanol'),
    prim: L('Ethanol', 'ethanol'),
    sek: L('Propan-2-ol', 'propan-2-ol'),
    tert: L('2-Methylpropan-2-ol', '2-methylpropan-2-ol'),
  }[s];
}

/** Gleichung der Substitution (Kern-Schreibweise). */
export function substitutionEquation(s: Substrate, x: LeavingGroup, nu: Nucleophile): string {
  const r = { me: 'CH3', prim: 'C2H5', sek: 'C3H7', tert: 'C4H9' }[s];
  if (nu === 'H2O') return `${r}${x} + 2H2O -> ${r}OH + H3O+ + ${x}-`;
  if (nu === 'CN') return `${r}${x} + CN- -> ${r}CN + ${x}-`;
  return `${r}${x} + OH- -> ${r}OH + ${x}-`;
}

/**
 * Modell der Einflüsse (Modellwerte, dekadische Logarithmen, Einheit wie
 * L/(mol·s) bei c(Nu) = 1 mol/L). SN2 nach den bekannten relativen
 * Geschwindigkeiten Methyl : primär : sekundär ≈ 30 : 1 : 0,03 (tertiär praktisch 0);
 * Nucleophile nach der Nucleophilie-Reihe CN⁻ > OH⁻ ≫ H₂O (Swain-Scott-Werte);
 * SN1 nach der Stabilität der Carbokationen (tertiär ≫ sekundär ≫ primär, Methyl);
 * Abgangsgruppe I⁻ : Br⁻ : Cl⁻ ≈ 3 : 1 : 0,02 für beide Wege.
 */
export const SN2_SUBSTRATE: Record<Substrate, number> = { me: 1.5, prim: 0, sek: -1.6, tert: -6 };
export const SN1_SUBSTRATE: Record<Substrate, number> = { me: -9, prim: -7, sek: -2.2, tert: 3.5 };
export const LG_EFFECT: Record<LeavingGroup, number> = { Cl: -1.7, Br: 0, I: 0.5 };
export const NU_EFFECT: Record<Nucleophile, number> = { OH: 0, CN: 0.9, H2O: -4.2 };
export const SOLVENT_SN2: Record<Solvent, number> = { protic: 0, aprotic: 2 };
export const SOLVENT_SN1: Record<Solvent, number> = { protic: 0, aprotic: -4 };
const BASE = -3;

export interface FactorResult {
  /** lg k für SN2 und SN1 */
  lg2: number;
  lg1: number;
  /** Anteil, der über SN2 läuft */
  shareSN2: number;
  /** überwiegender Weg */
  path: Path;
  /** lg der Gesamtgeschwindigkeit */
  lgTotal: number;
}

export function factorModel(s: Substrate, x: LeavingGroup, nu: Nucleophile, solv: Solvent): FactorResult {
  const lg2 = BASE + SN2_SUBSTRATE[s] + LG_EFFECT[x] + NU_EFFECT[nu] + SOLVENT_SN2[solv];
  const lg1 = BASE + SN1_SUBSTRATE[s] + LG_EFFECT[x] + SOLVENT_SN1[solv];
  const k2 = 10 ** lg2;
  const k1 = 10 ** lg1;
  const shareSN2 = k2 / (k1 + k2);
  return { lg2, lg1, shareSN2, path: shareSN2 >= 0.5 ? 'SN2' : 'SN1', lgTotal: Math.log10(k1 + k2) };
}

/** Kurze Begründungen je Einfluss (für die Seitenkarte). */
export function factorReasons(s: Substrate, x: LeavingGroup, nu: Nucleophile, solv: Solvent): Localized[] {
  const out: Localized[] = [];
  out.push(
    s === 'me' || s === 'prim'
      ? L('Wenig Alkylgruppen: Die Rückseite ist frei (SN2 leicht), ein Carbokation wäre sehr instabil (SN1 kaum).', 'Few alkyl groups: the back is open (SN2 easy), a carbocation would be very unstable (SN1 hardly).')
      : s === 'sek'
        ? L('Zwei Alkylgruppen: Die Rückseite ist teilweise verdeckt, das Carbokation ist mäßig stabil – beide Wege sind möglich.', 'Two alkyl groups: the back is partly blocked, the carbocation is moderately stable – both paths are possible.')
        : L('Drei Alkylgruppen: Die Rückseite ist versperrt (kein SN2), das tertiäre Carbokation wird durch drei +I-Effekte stabilisiert (SN1 schnell).', 'Three alkyl groups: the back is blocked (no SN2), the tertiary carbocation is stabilised by three +I effects (SN1 fast).'),
  );
  out.push(
    x === 'I'
      ? L('Iodid ist eine gute Abgangsgruppe: lange, schwache C–I-Bindung, großes, gut stabilisiertes Anion.', 'Iodide is a good leaving group: long, weak C–I bond, large, well-stabilised anion.')
      : x === 'Cl'
        ? L('Chlorid geht schwerer ab: Die C–Cl-Bindung ist stärker – beide Wege werden langsamer.', 'Chloride leaves less easily: the C–Cl bond is stronger – both paths slow down.')
        : L('Bromid ist eine gute Abgangsgruppe (Bezugswert).', 'Bromide is a good leaving group (reference).'),
  );
  out.push(
    nu === 'H2O'
      ? L('Wasser ist ein schwaches Nucleophil: SN2 wird sehr langsam, SN1 hängt davon nicht ab.', 'Water is a weak nucleophile: SN2 becomes very slow, SN1 does not depend on it.')
      : nu === 'CN'
        ? L('Das Cyanid-Ion ist ein starkes Nucleophil: SN2 wird schneller, SN1 bleibt gleich.', 'Cyanide is a strong nucleophile: SN2 speeds up, SN1 stays the same.')
        : L('Das Hydroxid-Ion ist ein starkes Nucleophil (Bezugswert für SN2).', 'Hydroxide is a strong nucleophile (reference for SN2).'),
  );
  out.push(
    solv === 'protic'
      ? L('Protisches Lösemittel (Wasser, Ethanol): stabilisiert Carbokation und Abgangsgruppe durch Wasserstoffbrücken – günstig für SN1.', 'Protic solvent (water, ethanol): stabilises carbocation and leaving group by hydrogen bonds – favours SN1.')
      : L('Aprotisches Lösemittel (Aceton): Das Nucleophil ist kaum solvatisiert und greift stärker an – günstig für SN2; Ionen werden schlechter stabilisiert.', 'Aprotic solvent (acetone): the nucleophile is hardly solvated and attacks more strongly – favours SN2; ions are stabilised less.'),
  );
  return out;
}

/* ------------------------------------------------------------------ */
/* Stereochemie                                                        */
/* ------------------------------------------------------------------ */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const sub3 = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const cross = (a: Vec3, b: Vec3): Vec3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const dot = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;

/**
 * R/S aus Koordinaten: `pos` sind die Lagen der vier Substituenten nach
 * absteigender Priorität (1 bis 4), `center` das Stereozentrum. Blickt man so,
 * dass 4 nach hinten zeigt, und läuft 1 → 2 → 3 im Uhrzeigersinn, ist es R.
 * Rechnerisch: Spatprodukt (v₁ × v₂) · v₃ mit vᵢ relativ zu v₄; negativ ⇒ R
 * (rechtshändiges System, z zum Betrachter).
 */
export function cipDescriptor(center: Vec3, pos: readonly [Vec3, Vec3, Vec3, Vec3]): 'R' | 'S' {
  const v4 = sub3(pos[3], center);
  const v = pos.slice(0, 3).map((p) => sub3(sub3(p, center), v4));
  const t = dot(cross(v[0]!, v[1]!), v[2]!);
  return t < 0 ? 'R' : 'S';
}

/** Gruppen am Stereozentrum von 2-Brombutan bzw. Butan-2-ol. */
export type Group = 'Br' | 'OH' | 'Et' | 'Me' | 'H';
/** CIP-Priorität (1 = höchste) je Gruppe in beiden Molekülen. */
export const PRIORITY: Record<Group, number> = { Br: 1, OH: 1, Et: 2, Me: 3, H: 4 };

/** Lagen der Substituenten (Einheitsvektoren) im räumlichen Modell. */
export interface StereoModel {
  /** Abgangsgruppe bzw. Nucleophil auf der x-Achse */
  groups: { group: Group; p: Vec3 }[];
}

const TET = Math.acos(-1 / 3); // Tetraederwinkel
/** Lage eines der drei „Schirm“-Substituenten: Neigung `u` (−1/3 Schirm nach links, 0 eben, +1/3 nach rechts), Winkel φ um die x-Achse. */
export function umbrella(u: number, phiDeg: number): Vec3 {
  const phi = (phiDeg * Math.PI) / 180;
  const r = Math.sqrt(Math.max(0, 1 - u * u));
  return { x: u, y: r * Math.cos(phi), z: r * Math.sin(phi) };
}

/** Winkel der drei Schirm-Substituenten von (R)-2-Brombutan (Br bei +x). */
export const UMBRELLA_PHI: Record<'Et' | 'Me' | 'H', number> = { Et: 90, Me: 330, H: 210 };

/**
 * 2-Brombutan bzw. Butan-2-ol im Verlauf von SN2: `t` = 0 Edukt (Br rechts,
 * Schirm nach links), 1 Produkt (OH links, Schirm nach rechts).
 */
export function sn2Geometry(t: number): { groups: { group: Group; p: Vec3 }[] } {
  // Schirm von x = −1/3 (vom Br weg) nach x = +1/3 (vom OH weg)
  const u = Math.cos(Math.PI - TET) * (-1 + 2 * smooth(t));
  const umb = (['Et', 'Me', 'H'] as const).map((g) => ({ group: g as Group, p: umbrella(u, UMBRELLA_PHI[g]) }));
  return { groups: [{ group: t < 0.5 ? 'Br' : 'OH', p: t < 0.5 ? { x: 1, y: 0, z: 0 } : { x: -1, y: 0, z: 0 } }, ...umb] };
}

function smooth(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/** Konfiguration aus einem Satz Gruppen (Stereozentrum im Ursprung). */
export function configuration(groups: readonly { group: Group; p: Vec3 }[]): 'R' | 'S' {
  const sorted = [...groups].sort((a, b) => PRIORITY[a.group] - PRIORITY[b.group]).map((g) => g.p);
  return cipDescriptor({ x: 0, y: 0, z: 0 }, sorted as [Vec3, Vec3, Vec3, Vec3]);
}

/** Edukt von SN2/SN1 in der Stereo-Ansicht. */
export function startGroups(): { group: Group; p: Vec3 }[] {
  return sn2Geometry(0).groups;
}

/** Produkt bei SN2 (Rückseitenangriff). */
export function sn2ProductGroups(): { group: Group; p: Vec3 }[] {
  return sn2Geometry(1).groups;
}

/** Gedachter Angriff von vorn (Retention) – gibt es bei SN2 nicht. */
export function frontProductGroups(): { group: Group; p: Vec3 }[] {
  return startGroups().map((g) => (g.group === 'Br' ? { group: 'OH' as Group, p: g.p } : g));
}

/** SN1: beide Produkte (Angriff von links bzw. rechts am ebenen Kation). */
export function sn1ProductGroups(): { left: { group: Group; p: Vec3 }[]; right: { group: Group; p: Vec3 }[] } {
  const left = sn2ProductGroups();
  const right = left.map((g) => ({ group: g.group, p: { x: -g.p.x, y: g.p.y, z: g.p.z } }));
  return { left, right };
}

/** Drehsinn am Polarimeter (Vorzeichen aus Tabellen, ungeprüft): (S)-2-Brombutan (+), (S)-Butan-2-ol (+). */
export function rotationSign(config: 'R' | 'S'): 1 | -1 {
  return config === 'S' ? 1 : -1;
}

/** Netto-Drehwert (−1 … 1) eines Gemischs aus Anteil `fS` des S-Enantiomers. */
export function netRotation(fS: number): number {
  return 2 * fS - 1;
}

/* ------------------------------------------------------------------ */
/* Silbernitrat-Probe                                                  */
/* ------------------------------------------------------------------ */

export type AgSample = 'clbutan' | 'brbutan' | 'ibutan' | 'brbutan2' | 'tbubr';
export type AgSeries = 'abgang' | 'substrat';
export const AG_SERIES: Record<AgSeries, readonly AgSample[]> = {
  abgang: ['clbutan', 'brbutan', 'ibutan', 'tbubr'],
  substrat: ['brbutan', 'brbutan2', 'tbubr'],
};

export const AG_NAME: Record<AgSample, Localized> = {
  clbutan: L('1-Chlorbutan', '1-chlorobutane'),
  brbutan: L('1-Brombutan', '1-bromobutane'),
  ibutan: L('1-Iodbutan', '1-iodobutane'),
  brbutan2: L('2-Brombutan', '2-bromobutane'),
  tbubr: L('2-Brom-2-methylpropan', '2-bromo-2-methylpropane'),
};
export const AG_SHORT: Record<AgSample, Localized> = {
  clbutan: L('1-Cl-Butan', '1-Cl-butane'),
  brbutan: L('1-Br-Butan', '1-Br-butane'),
  ibutan: L('1-I-Butan', '1-I-butane'),
  brbutan2: L('2-Br-Butan', '2-Br-butane'),
  tbubr: L('tert-Butylbromid', 'tert-butyl bromide'),
};
export const AG_HALIDE: Record<AgSample, LeavingGroup> = { clbutan: 'Cl', brbutan: 'Br', ibutan: 'I', brbutan2: 'Br', tbubr: 'Br' };
export const AG_CLASS: Record<AgSample, Substrate> = { clbutan: 'prim', brbutan: 'prim', ibutan: 'prim', brbutan2: 'sek', tbubr: 'tert' };

/** Modellwerte: Zeitkonstante τ (s) der Fällung bei Raumtemperatur; im Wasserbad (etwa 60 °C) sechsmal schneller. */
export const AG_TAU: Record<AgSample, number> = { tbubr: 4, brbutan2: 200, ibutan: 400, brbutan: 1200, clbutan: 20000 };
export const WARM_FACTOR = 6;
/** Ab diesem Anteil der möglichen Fällung ist die Trübung sichtbar. */
export const VISIBLE = 0.05;

export function agTau(s: AgSample, warm: boolean): number {
  return AG_TAU[s] / (warm ? WARM_FACTOR : 1);
}

/** Anteil der möglichen Fällung nach t s (erste Ordnung). */
export function precipitate(s: AgSample, warm: boolean, t: number): number {
  return 1 - Math.exp(-Math.max(0, t) / agTau(s, warm));
}

/** Zeit bis zur sichtbaren Trübung in s. */
export function timeToCloud(s: AgSample, warm: boolean): number {
  return -agTau(s, warm) * Math.log(1 - VISIBLE);
}

/** Niederschlag je Halogenid (Name, Formel, Farbbeschreibung). */
export const SILVER_HALIDE: Record<LeavingGroup, { formula: string; name: Localized; color: Localized }> = {
  Cl: { formula: 'AgCl', name: L('Silberchlorid', 'silver chloride'), color: L('weiß', 'white') },
  Br: { formula: 'AgBr', name: L('Silberbromid', 'silver bromide'), color: L('gelblich-weiß', 'pale yellow') },
  I: { formula: 'AgI', name: L('Silberiodid', 'silver iodide'), color: L('gelb', 'yellow') },
};

/** Reihenfolge der Fällung (schnellste zuerst). */
export function cloudOrder(series: AgSeries, warm: boolean): AgSample[] {
  return [...AG_SERIES[series]].sort((a, b) => timeToCloud(a, warm) - timeToCloud(b, warm));
}

/** Fällungsgleichung (Kern-Schreibweise). */
export function precipitationEquation(x: LeavingGroup): string {
  return `Ag+ + ${x}- -> Ag${x}`;
}

/* ------------------------------------------------------------------ */
/* Übungsaufgaben                                                      */
/* ------------------------------------------------------------------ */

export const TASK_COUNT = 14;

export interface SnTask {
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

/** Aufgabe Nummer n (1, 2, … ; nach 14 beginnt die Reihe mit neuen Zahlen von vorn). */
export function makeTask(n: number): SnTask {
  const kind = ((Math.max(1, Math.round(n)) - 1) % TASK_COUNT) + 1;
  const round = Math.floor((Math.max(1, Math.round(n)) - 1) / TASK_COUNT);
  const rand = rng(n * 31 + kind);
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): SnTask => {
    const s = shuffled(opts, correct, rand);
    return { n, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): SnTask => ({ n, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1:
      return choice(
        L('Brommethan reagiert mit Natronlauge: CH₃Br + OH⁻ → CH₃OH + Br⁻. Welches Teilchen ist das Nucleophil?', 'Bromomethane reacts with sodium hydroxide: CH₃Br + OH⁻ → CH₃OH + Br⁻. Which particle is the nucleophile?'),
        [L('das Hydroxid-Ion OH⁻', 'the hydroxide ion OH⁻'), L('das Bromid-Ion Br⁻', 'the bromide ion Br⁻'), L('das C-Atom in CH₃Br', 'the carbon atom in CH₃Br'), L('das Natrium-Ion Na⁺', 'the sodium ion Na⁺')],
        0,
        L('Nucleophile („kernliebend“) haben ein freies Elektronenpaar und greifen positive Stellen an. OH⁻ greift das δ+-C-Atom an; Br⁻ ist die Abgangsgruppe, Na⁺ ist nur Zuschauer-Ion.', 'Nucleophiles (“nucleus-loving”) have a lone pair and attack positive sites. OH⁻ attacks the δ+ carbon; Br⁻ is the leaving group, Na⁺ is just a spectator ion.'),
      );
    case 2:
      return choice(
        L('Welches Teilchen ist bei der Hydrolyse von Bromethan die Abgangsgruppe?', 'Which particle is the leaving group in the hydrolysis of bromoethane?'),
        [L('das Bromid-Ion Br⁻', 'the bromide ion Br⁻'), L('das Hydroxid-Ion OH⁻', 'the hydroxide ion OH⁻'), L('ein Wasserstoff-Atom', 'a hydrogen atom'), L('die Ethylgruppe', 'the ethyl group')],
        0,
        L('Die Abgangsgruppe verlässt das Molekül mit dem Bindungselektronenpaar. Hier geht Brom als Bromid-Ion Br⁻.', 'The leaving group leaves the molecule with the bonding pair. Here bromine leaves as the bromide ion Br⁻.'),
      );
    case 3:
      return choice(
        L('Welches Produkt entsteht aus Bromethan und Natronlauge?', 'Which product forms from bromoethane and sodium hydroxide solution?'),
        [L('Ethanol', 'ethanol'), L('Ethen', 'ethene'), L('Ethan', 'ethane'), L('1,2-Dibromethan', '1,2-dibromoethane')],
        0,
        L('Die OH-Gruppe ersetzt das Bromatom: C₂H₅Br + OH⁻ → C₂H₅OH + Br⁻. So gewinnt man Alkohole aus Halogenalkanen. (Ethen entstünde durch Eliminierung, vor allem in der Wärme mit konzentrierter Lauge.)', 'The OH group replaces the bromine atom: C₂H₅Br + OH⁻ → C₂H₅OH + Br⁻. This is how alcohols are made from haloalkanes. (Ethene would come from elimination, mainly hot with concentrated base.)'),
      );
    case 4:
      return choice(
        L('In wie vielen Schritten verläuft eine SN2-Reaktion?', 'In how many steps does an SN2 reaction proceed?'),
        [L('in einem Schritt (Bindung bildet sich, während die andere bricht)', 'in one step (one bond forms while the other breaks)'), L('in zwei Schritten über ein Carbokation', 'in two steps via a carbocation'), L('in drei Schritten über Radikale', 'in three steps via radicals'), L('gar nicht, es ist ein Gleichgewicht ohne Mechanismus', 'not at all, it is an equilibrium without mechanism')],
        0,
        L('SN2 ist eine Ein-Schritt-Reaktion: Im Übergangszustand bildet sich die O–C-Bindung, während die C–Br-Bindung bricht. Ein Carbokation gibt es nur bei SN1.', 'SN2 is a one-step reaction: in the transition state the O–C bond forms while the C–Br bond breaks. A carbocation only occurs in SN1.'),
      );
    case 5:
      return choice(
        L('Vier Halogenalkane werden mit ethanolischer Silbernitrat-Lösung versetzt. Wo bildet sich zuerst ein Niederschlag?', 'Four haloalkanes are mixed with ethanolic silver nitrate solution. Where does a precipitate form first?'),
        [L('2-Brom-2-methylpropan', '2-bromo-2-methylpropane'), L('1-Brombutan', '1-bromobutane'), L('1-Chlorbutan', '1-chlorobutane'), L('1-Iodbutan', '1-iodobutane')],
        0,
        L('Das tertiäre Halogenalkan bildet schnell ein stabiles Carbokation (SN1), das Bromid-Ion wird sofort frei und fällt als AgBr aus. Unter den primären fällt das Iodid vor dem Bromid und dem Chlorid.', 'The tertiary haloalkane quickly forms a stable carbocation (SN1); the bromide ion is released at once and precipitates as AgBr. Among the primary ones iodide comes before bromide and chloride.'),
      );
    case 6:
      return choice(
        L('Welches Halogenalkan reagiert in Wasser bevorzugt nach SN1?', 'Which haloalkane reacts preferably by SN1 in water?'),
        [L('2-Brom-2-methylpropan (tertiär)', '2-bromo-2-methylpropane (tertiary)'), L('Brommethan', 'bromomethane'), L('Bromethan (primär)', 'bromoethane (primary)'), L('Alle gleich', 'all equally')],
        0,
        L('SN1 braucht ein stabiles Carbokation. Drei Alkylgruppen stabilisieren es durch +I-Effekte; gleichzeitig verdecken sie die Rückseite, sodass SN2 kaum möglich ist.', 'SN1 needs a stable carbocation. Three alkyl groups stabilise it by +I effects; at the same time they block the back, so SN2 is hardly possible.'),
      );
    case 7: {
      const cR = [0.1, 0.2, 0.05, 0.15][Math.floor(rand() * 4) % 4]! + round * 0.05;
      const cN = [0.2, 0.1, 0.3, 0.4][Math.floor(rand() * 4) % 4]!;
      const v = K_SN2 * cR * cN;
      return numeric(
        L(`SN2 mit k = 0,05 L/(mol·s), c(RX) = ${num(cR, 2).de} mol/L und c(OH⁻) = ${num(cN, 2).de} mol/L. Berechne die Anfangsgeschwindigkeit v₀ in 10⁻³ mol/(L·s).`, `SN2 with k = 0.05 L/(mol·s), c(RX) = ${num(cR, 2).en} mol/L and c(OH⁻) = ${num(cN, 2).en} mol/L. Calculate the initial rate v₀ in 10⁻³ mol/(L·s).`),
        v * 1000,
        0.02 * Math.max(1, v * 1000),
        '10⁻³ mol/(L·s)',
        L(`v₀ = k · c(RX) · c(OH⁻) = 0,05 · ${num(cR, 2).de} · ${num(cN, 2).de} = ${num(v * 1000, 2).de} · 10⁻³ mol/(L·s).`, `v₀ = k · c(RX) · c(OH⁻) = 0.05 · ${num(cR, 2).en} · ${num(cN, 2).en} = ${num(v * 1000, 2).en} · 10⁻³ mol/(L·s).`),
      );
    }
    case 8: {
      const f = [2, 3, 4][Math.floor(rand() * 3) % 3]!;
      return numeric(
        L(`Bei einer SN1-Reaktion wird c(OH⁻) ver-${f}-facht, c(RX) bleibt gleich. Um welchen Faktor ändert sich v₀?`, `In an SN1 reaction c(OH⁻) is multiplied by ${f}, c(RX) stays the same. By what factor does v₀ change?`),
        1,
        0.01,
        '',
        L('Faktor 1: Bei SN1 gilt v = k · c(RX). Das Nucleophil reagiert erst nach dem langsamen Schritt und steht nicht im Geschwindigkeitsgesetz.', 'Factor 1: for SN1, v = k · c(RX). The nucleophile reacts only after the slow step and does not appear in the rate law.'),
      );
    }
    case 9: {
      const a = [2, 3][Math.floor(rand() * 2) % 2]!;
      const b = [2, 3][Math.floor(rand() * 2) % 2]!;
      return numeric(
        L(`Bei einer SN2-Reaktion wird c(RX) ver-${a}-facht und c(OH⁻) ver-${b}-facht. Um welchen Faktor steigt v₀?`, `In an SN2 reaction c(RX) is multiplied by ${a} and c(OH⁻) by ${b}. By what factor does v₀ increase?`),
        a * b,
        0.01,
        '',
        L(`v = k · c(RX) · c(OH⁻): Beide Faktoren multiplizieren sich, ${a} · ${b} = ${a * b}.`, `v = k · c(RX) · c(OH⁻): both factors multiply, ${a} · ${b} = ${a * b}.`),
      );
    }
    case 10:
      return choice(
        L('(R)-2-Brombutan reagiert nach SN2 mit OH⁻. Welches Produkt entsteht?', '(R)-2-bromobutane reacts with OH⁻ by SN2. Which product forms?'),
        [L('(S)-Butan-2-ol', '(S)-butan-2-ol'), L('(R)-Butan-2-ol', '(R)-butan-2-ol'), L('Racemat aus (R)- und (S)-Butan-2-ol', 'racemate of (R)- and (S)-butan-2-ol'), L('Butan-1-ol', 'butan-1-ol')],
        0,
        L('Rückseitenangriff: Die drei übrigen Gruppen klappen um wie ein Regenschirm (Walden-Umkehr). OH steht gegenüber der früheren Br-Position; die Prioritäten OH > Ethyl > Methyl > H entsprechen denen von Br > Ethyl > Methyl > H, also wird aus R hier S.', 'Backside attack: the three other groups flip like an umbrella (Walden inversion). OH sits opposite the former Br position; the priorities OH > ethyl > methyl > H match Br > ethyl > methyl > H, so here R becomes S.'),
      );
    case 11:
      return choice(
        L('Ein optisch aktives tertiäres Halogenalkan reagiert vollständig nach SN1. Was zeigt das Polarimeter beim Produkt?', 'An optically active tertiary haloalkane reacts completely by SN1. What does the polarimeter show for the product?'),
        [L('keine Drehung (Racemat)', 'no rotation (racemate)'), L('dieselbe Drehung wie vorher', 'the same rotation as before'), L('die entgegengesetzte Drehung', 'the opposite rotation'), L('doppelt so starke Drehung', 'twice as much rotation')],
        0,
        L('Das Carbokation ist eben. Das Nucleophil greift von beiden Seiten gleich oft an; es entstehen beide Enantiomere 1 : 1. Ihre Drehungen heben sich auf (in Wirklichkeit oft ein kleiner Überschuss des invertierten Produkts).', 'The carbocation is planar. The nucleophile attacks both faces equally often; both enantiomers form 1 : 1. Their rotations cancel (in reality often a small excess of the inverted product).'),
      );
    case 12: {
      const k = [0.02, 0.01, 0.05, 0.004][Math.floor(rand() * 4) % 4]!;
      const t = Math.LN2 / k;
      return numeric(
        L(`SN1-Reaktion mit k = ${num(k, 3).de} 1/s. Berechne die Halbwertszeit des Halogenalkans in s.`, `SN1 reaction with k = ${num(k, 3).en} 1/s. Calculate the half-life of the haloalkane in s.`),
        t,
        Math.max(0.5, t * 0.01),
        's',
        L(`Erste Ordnung: t½ = ln 2 / k = 0,693 / ${num(k, 3).de} = ${num(t, 1).de} s – unabhängig von der Startkonzentration.`, `First order: t½ = ln 2 / k = 0.693 / ${num(k, 3).en} = ${num(t, 1).en} s – independent of the initial concentration.`),
      );
    }
    case 13:
      return choice(
        L('Warum ist Iodid eine bessere Abgangsgruppe als Chlorid?', 'Why is iodide a better leaving group than chloride?'),
        [
          L('Die C–I-Bindung ist schwächer und I⁻ ist eine sehr schwache Base.', 'The C–I bond is weaker and I⁻ is a very weak base.'),
          L('Iod ist elektronegativer als Chlor.', 'Iodine is more electronegative than chlorine.'),
          L('Iodid ist kleiner und bindet fester.', 'Iodide is smaller and binds more tightly.'),
          L('Iodid ist ein Radikal.', 'Iodide is a radical.'),
        ],
        0,
        L('Gute Abgangsgruppen sind schwache Basen, die die negative Ladung gut tragen: I⁻ ist groß, die Ladung verteilt sich. Die C–I-Bindung (≈ 238 kJ/mol) ist viel schwächer als C–Cl (≈ 338 kJ/mol).', 'Good leaving groups are weak bases that carry the negative charge well: I⁻ is large, the charge spreads out. The C–I bond (≈ 238 kJ/mol) is much weaker than C–Cl (≈ 338 kJ/mol).'),
      );
    default: {
      const c0 = [0.1, 0.2, 0.08][Math.floor(rand() * 3) % 3]!;
      const t = [50, 25, 100][Math.floor(rand() * 3) % 3]! + round * 10;
      const c = concentrationAt(1, c0, K_SN1, t);
      return numeric(
        L(`SN1 mit k = 0,02 1/s und c₀(RX) = ${num(c0, 2).de} mol/L. Wie groß ist c(RX) nach ${t} s (in mol/L)?`, `SN1 with k = 0.02 1/s and c₀(RX) = ${num(c0, 2).en} mol/L. What is c(RX) after ${t} s (in mol/L)?`),
        c,
        Math.max(0.0005, c * 0.02),
        'mol/L',
        L(`Erste Ordnung: c = c₀ · e^(−k·t) = ${num(c0, 2).de} · e^(−${num(K_SN1 * t, 2).de}) = ${num(c, 4).de} mol/L.`, `First order: c = c₀ · e^(−k·t) = ${num(c0, 2).en} · e^(−${num(K_SN1 * t, 2).en}) = ${num(c, 4).en} mol/L.`),
      );
    }
  }
}

/** Prüft eine Antwort: Auswahl als Nummer (1 …), Zahlen mit Komma oder Punkt. */
export function checkTask(task: SnTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  const s = raw.trim().replace(/\s+/g, '').replace(/mol\/L|s$/gi, '').replace('−', '-').replace(',', '.');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) ? 'ok' : 'wrong';
}
