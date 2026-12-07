/**
 * Rechenlogik „Neutralisation“ (Sek. I, qualitativ mit einfachen Zahlen):
 * Natronlauge wird mit Salzsäure versetzt, pH-Verlauf, Teilchenbilanz
 * (H₃O⁺ + OH⁻ → 2 H₂O), Salzbildung aus Säure und Lauge, Aufgaben.
 */
import { INDICATORS, indicatorBaseFraction } from '../../../sim-core/chem';

const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

/* ------------------------------------------------------------------ */
/* Versuch: 10 mL Natronlauge (0,1 mol/L) + Salzsäure (0,1 mol/L)      */
/* ------------------------------------------------------------------ */

export const BASE_ML = 10;
export const CONC = 0.1;
const KW = 1e-14;

/**
 * pH-Wert nach Zugabe von vAcid mL Salzsäure zu vBase mL Natronlauge
 * (beide starke Elektrolyte, gleiche Konzentration c in mol/L).
 * Eigenprotolyse des Wassers berücksichtigt, damit der Verlauf stetig ist.
 */
export function mixPH(vAcid: number, vBase = BASE_ML, cAcid = CONC, cBase = CONC): number {
  const V = (vAcid + vBase) / 1000;
  if (V <= 0) return 7;
  const d = (cAcid * vAcid - cBase * vBase) / 1000 / V; // Überschuss H₃O⁺ (mol/L), negativ = OH⁻
  // numerisch stabile Lösung von h² − d·h − Kw = 0
  const root = Math.sqrt(d * d + 4 * KW);
  const h = d >= 0 ? (d + root) / 2 : (2 * KW) / (root - d);
  return -Math.log10(h);
}

/** Säurevolumen bis zum Neutralpunkt */
export const equivalenceML = (vBase = BASE_ML, cAcid = CONC, cBase = CONC, protons = 1): number => (cBase * vBase) / (cAcid * protons);

export type Kind = 'sauer' | 'neutral' | 'alkalisch';
export function kindOf(pH: number): Kind {
  return Math.abs(pH - 7) < 0.25 ? 'neutral' : pH < 7 ? 'sauer' : 'alkalisch';
}
export const KIND_NAME: Record<Kind, Loc> = {
  sauer: L('sauer', 'acidic'),
  neutral: L('neutral', 'neutral'),
  alkalisch: L('alkalisch', 'alkaline'),
};

/**
 * Teilchenbilanz im Modell: 10 mL Lauge = 10 OH⁻ + 10 Na⁺;
 * jeder mL Säure bringt 1 H₃O⁺ + 1 Cl⁻ mit.
 */
export function particles(vAcid: number, vBase = BASE_ML): { oh: number; h3o: number; na: number; cl: number; water: number } {
  const k = Math.max(0, Math.round(vAcid));
  const b = Math.round(vBase);
  const react = Math.min(k, b);
  return { oh: b - react, h3o: k - react, na: b, cl: k, water: 2 * react };
}

/** Freiwerdende Wärme grob: ΔT ≈ 0,68 K bei vollständiger Neutralisation (0,1 mol/L, 57 kJ/mol) */
export function deltaT(vAcid: number, vBase = BASE_ML, c = CONC): number {
  const n = (Math.min(vAcid, vBase) * c) / 1000;
  const V = vAcid + vBase; // mL ≈ g
  return V > 0 ? (n * 57_000) / (V * 4.18) : 0;
}

/* ------------------------------------------------------------------ */
/* Indikatoren                                                         */
/* ------------------------------------------------------------------ */

export type Hue = 'colorless' | 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'violet' | 'pink';
export type IndId = 'universal' | 'btb' | 'phph';

export const IND_NAME: Record<IndId, Loc> = {
  universal: L('Universalindikator', 'Universal indicator'),
  btb: L('Bromthymolblau', 'Bromothymol blue'),
  phph: L('Phenolphthalein', 'Phenolphthalein'),
};

const STOPS: Record<Exclude<IndId, 'phph'>, [number, Hue][]> = {
  universal: [
    [1, 'red'],
    [3.5, 'orange'],
    [5.5, 'yellow'],
    [7, 'green'],
    [9.5, 'blue'],
    [12, 'violet'],
  ],
  btb: [
    [6, 'yellow'],
    [6.9, 'green'],
    [7.6, 'blue'],
  ],
};

/** Zwei Farbstufen und Mischanteil t für einen pH-Wert */
export function indMix(id: IndId, pH: number): { a: Hue; b: Hue; t: number } {
  if (id === 'phph') {
    const core = INDICATORS.find((i) => i.id === 'phenolphthalein')!;
    return { a: 'colorless', b: 'pink', t: indicatorBaseFraction(core, pH) };
  }
  const s = STOPS[id];
  if (pH <= s[0]![0]) return { a: s[0]![1], b: s[0]![1], t: 0 };
  for (let i = 1; i < s.length; i++) {
    const [p1, c1] = s[i]!;
    const [p0, c0] = s[i - 1]!;
    if (pH <= p1) return { a: c0, b: c1, t: (pH - p0) / (p1 - p0) };
  }
  const last = s[s.length - 1]![1];
  return { a: last, b: last, t: 0 };
}

export const HUE_NAME: Record<Hue, Loc> = {
  colorless: L('farblos', 'colourless'),
  red: L('rot', 'red'),
  orange: L('orange', 'orange'),
  yellow: L('gelb', 'yellow'),
  green: L('grün', 'green'),
  blue: L('blau', 'blue'),
  violet: L('violett', 'violet'),
  pink: L('pink', 'pink'),
};

export function mainHue(id: IndId, pH: number): Hue {
  const m = indMix(id, pH);
  return m.t < 0.5 ? m.a : m.b;
}

/* ------------------------------------------------------------------ */
/* Salze aus Säure und Lauge                                           */
/* ------------------------------------------------------------------ */

export interface Acid {
  id: string;
  name: Loc;
  formula: string;
  /** Anzahl abgebbarer H⁺ = Ladung des Säurerest-Ions */
  protons: number;
  anion: string;
  anionName: Loc;
  /** Namensteil im Salz, z. B. „chlorid“ */
  saltPart: Loc;
}

export interface Base {
  id: string;
  name: Loc;
  formula: string;
  /** Anzahl OH⁻ = Ladung des Metall-Ions */
  oh: number;
  cation: string;
  saltPart: Loc;
}

export const ACIDS: Acid[] = [
  { id: 'hcl', name: L('Salzsäure', 'Hydrochloric acid'), formula: 'HCl', protons: 1, anion: 'Cl^-', anionName: L('Chlorid-Ion', 'chloride ion'), saltPart: L('chlorid', 'chloride') },
  { id: 'hno3', name: L('Salpetersäure', 'Nitric acid'), formula: 'HNO3', protons: 1, anion: 'NO3^-', anionName: L('Nitrat-Ion', 'nitrate ion'), saltPart: L('nitrat', 'nitrate') },
  { id: 'h2so4', name: L('Schwefelsäure', 'Sulfuric acid'), formula: 'H2SO4', protons: 2, anion: 'SO4^2-', anionName: L('Sulfat-Ion', 'sulfate ion'), saltPart: L('sulfat', 'sulfate') },
  { id: 'h3po4', name: L('Phosphorsäure', 'Phosphoric acid'), formula: 'H3PO4', protons: 3, anion: 'PO4^3-', anionName: L('Phosphat-Ion', 'phosphate ion'), saltPart: L('phosphat', 'phosphate') },
];

export const BASES: Base[] = [
  { id: 'naoh', name: L('Natronlauge', 'Sodium hydroxide solution'), formula: 'NaOH', oh: 1, cation: 'Na^+', saltPart: L('Natrium', 'sodium') },
  { id: 'koh', name: L('Kalilauge', 'Potassium hydroxide solution'), formula: 'KOH', oh: 1, cation: 'K^+', saltPart: L('Kalium', 'potassium') },
  { id: 'caoh2', name: L('Kalkwasser', 'Limewater'), formula: 'Ca(OH)2', oh: 2, cation: 'Ca^2+', saltPart: L('Calcium', 'calcium') },
];

export const acidById = (id: string): Acid => ACIDS.find((a) => a.id === id) ?? ACIDS[0]!;
export const baseById = (id: string): Base => BASES.find((b) => b.id === id) ?? BASES[0]!;

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export interface Salt {
  /** Formel in Eingabeschreibweise, z. B. „Na2SO4“, „Ca3(PO4)2“ */
  formula: string;
  name: Loc;
  /** Anzahl Metall-Ionen und Säurerest-Ionen in der Formel */
  nCation: number;
  nAnion: number;
  /** Koeffizienten der Gleichung Säure + Lauge → Salz + Wasser */
  coefAcid: number;
  coefBase: number;
  coefWater: number;
  /** schwer löslich: fällt aus */
  insoluble: boolean;
}

function anionCore(a: Acid): string {
  return a.anion.replace(/\^.*$/, '');
}

function cationCore(b: Base): string {
  return b.cation.replace(/\^.*$/, '');
}

/** Salz aus Säure und Lauge, Formel über das kleinste gemeinsame Vielfache der Ladungen */
export function saltOf(a: Acid, b: Base): Salt {
  const g = gcd(a.protons, b.oh);
  const nCation = a.protons / g;
  const nAnion = b.oh / g;
  const cat = cationCore(b);
  const an = anionCore(a);
  const anPart = nAnion > 1 ? (an.length > 2 || /\d/.test(an) ? `(${an})${nAnion}` : `${an}${nAnion}`) : an;
  const formula = `${cat}${nCation > 1 ? nCation : ''}${anPart}`;
  const coefAcid = nAnion;
  const coefBase = nCation;
  const coefWater = coefAcid * a.protons;
  const insoluble = b.id === 'caoh2' && (a.id === 'h3po4' || a.id === 'h2so4');
  const name = L(`${b.saltPart.de}${a.saltPart.de}`, `${b.saltPart.en} ${a.saltPart.en}`);
  return { formula, name, nCation, nAnion, coefAcid, coefBase, coefWater, insoluble };
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export function rng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export type TaskKind = 'ions' | 'saltName' | 'after' | 'ohLeft' | 'water' | 'eqVolume' | 'phph' | 'acidFor' | 'coefBase' | 'heat' | 'eqConc' | 'everyday';
export const TASK_KINDS: TaskKind[] = ['ions', 'saltName', 'after', 'ohLeft', 'water', 'eqVolume', 'phph', 'acidFor', 'coefBase', 'heat', 'eqConc', 'everyday'];

export interface NeutTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
}

const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;

function shuffle(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong.slice(0, 3)];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

/** Formel mit tiefgestellten Ziffern und hochgestellten Ladungen für Aufgabentexte */
export function plain(f: string): string {
  const sub = '₀₁₂₃₄₅₆₇₈₉';
  const sup: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };
  const m = /^(.*?)(?:\^(\d*[+-]))?$/.exec(f)!;
  const body = m[1]!.replace(/\d/g, (d) => sub[Number(d)]!);
  return body + (m[2] ? [...m[2]].map((c) => sup[c]!).join('') : '');
}

const coef = (n: number) => (n > 1 ? `${n} ` : '');

/** Gleichung als Text, z. B. „H₂SO₄ + 2 NaOH → Na₂SO₄ + 2 H₂O“ */
export function equationText(a: Acid, b: Base): string {
  const s = saltOf(a, b);
  return `${coef(s.coefAcid)}${plain(a.formula)} + ${coef(s.coefBase)}${plain(b.formula)} → ${plain(s.formula)} + ${coef(s.coefWater)}H₂O`;
}

export function makeTask(n: number): NeutTask {
  const k = TASK_KINDS[(Math.max(1, Math.round(n)) - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 113);
  switch (k) {
    case 'ions': {
      const right = L('H₃O⁺ und OH⁻', 'H₃O⁺ and OH⁻');
      const c = shuffle(r, right, [L('Na⁺ und Cl⁻', 'Na⁺ and Cl⁻'), L('H₃O⁺ und Cl⁻', 'H₃O⁺ and Cl⁻'), L('Na⁺ und OH⁻', 'Na⁺ and OH⁻')]);
      return {
        kind: k,
        level: 1,
        text: L('Salzsäure und Natronlauge werden gemischt. Welche Ionen reagieren miteinander?', 'Hydrochloric acid and sodium hydroxide solution are mixed. Which ions react with each other?'),
        ...c,
        tol: 0,
        solution: L('H₃O⁺ + OH⁻ → 2 H₂O. Na⁺ und Cl⁻ bleiben gelöst und reagieren nicht.', 'H₃O⁺ + OH⁻ → 2 H₂O. Na⁺ and Cl⁻ stay dissolved and do not react.'),
      };
    }
    case 'saltName': {
      const a = pick(r, ACIDS.slice(0, 3));
      const b = pick(r, BASES.slice(0, 2));
      const s = saltOf(a, b);
      const other = BASES.find((x) => x.id !== b.id && x.oh === 1)!;
      const wrong = [saltOf(a, other).name, saltOf(ACIDS.find((x) => x.id !== a.id)!, b).name, L(`${b.saltPart.de}hydroxid`, `${b.saltPart.en} hydroxide`)];
      const c = shuffle(r, s.name, wrong);
      return {
        kind: k,
        level: 1,
        text: L(`Welches Salz entsteht aus ${a.name.de} und ${b.name.de}?`, `Which salt forms from ${a.name.en.toLowerCase()} and ${b.name.en.toLowerCase()}?`),
        ...c,
        tol: 0,
        solution: L(`Metall-Ion aus der Lauge (${plain(b.cation)}) + Säurerest-Ion aus der Säure (${plain(a.anion)}): ${s.name.de}, ${plain(s.formula)}.`, `Metal ion from the alkali (${plain(b.cation)}) + acid anion from the acid (${plain(a.anion)}): ${s.name.en}, ${plain(s.formula)}.`),
      };
    }
    case 'after': {
      const v = pick(r, [4, 6, 10, 14, 18]);
      const right = KIND_NAME[kindOf(mixPH(v))];
      const c = shuffle(r, right, Object.values(KIND_NAME).filter((x) => x !== right));
      return {
        kind: k,
        level: 1,
        text: L(`Zu 10 mL Natronlauge gibt man ${v} mL Salzsäure (gleiche Konzentration). Ist die Lösung danach sauer, neutral oder alkalisch?`, `${v} mL of hydrochloric acid are added to 10 mL of sodium hydroxide solution (same concentration). Is the solution then acidic, neutral or alkaline?`),
        ...c,
        tol: 0,
        solution: L(
          v < 10 ? 'Weniger Säure als Lauge: Es bleiben OH⁻-Ionen übrig, die Lösung ist alkalisch.' : v === 10 ? 'Gleich viel Säure und Lauge: Alle H₃O⁺- und OH⁻-Ionen haben reagiert, die Lösung ist neutral.' : 'Mehr Säure als Lauge: Es bleiben H₃O⁺-Ionen übrig, die Lösung ist sauer.',
          v < 10 ? 'Less acid than alkali: OH⁻ ions are left over, the solution is alkaline.' : v === 10 ? 'Equal amounts of acid and alkali: all H₃O⁺ and OH⁻ ions have reacted, the solution is neutral.' : 'More acid than alkali: H₃O⁺ ions are left over, the solution is acidic.',
        ),
      };
    }
    case 'ohLeft': {
      const oh = pick(r, [8, 10, 12]);
      const h = pick(r, [3, 5, 7]);
      return {
        kind: k,
        level: 1,
        text: L(`In einem Modell sind ${oh} OH⁻-Ionen. Es kommen ${h} H₃O⁺-Ionen dazu. Wie viele OH⁻-Ionen bleiben übrig?`, `A model contains ${oh} OH⁻ ions. ${h} H₃O⁺ ions are added. How many OH⁻ ions are left?`),
        answer: oh - h,
        tol: 0,
        solution: L(`Jedes H₃O⁺ reagiert mit einem OH⁻: ${oh} − ${h} = ${oh - h} OH⁻ bleiben übrig.`, `Each H₃O⁺ reacts with one OH⁻: ${oh} − ${h} = ${oh - h} OH⁻ are left.`),
      };
    }
    case 'water': {
      const h = pick(r, [3, 4, 5, 6]);
      return {
        kind: k,
        level: 1,
        text: L(`${h} H₃O⁺-Ionen reagieren mit ${h} OH⁻-Ionen. Wie viele Wassermoleküle entstehen?`, `${h} H₃O⁺ ions react with ${h} OH⁻ ions. How many water molecules form?`),
        answer: 2 * h,
        tol: 0,
        solution: L(`H₃O⁺ + OH⁻ → 2 H₂O: aus jedem Paar zwei Wassermoleküle, also ${2 * h}.`, `H₃O⁺ + OH⁻ → 2 H₂O: two water molecules from each pair, so ${2 * h}.`),
      };
    }
    case 'eqVolume': {
      const v = pick(r, [10, 15, 20, 25]);
      return {
        kind: k,
        level: 1,
        text: L(`Wie viel mL Salzsäure (0,1 mol/L) braucht man, um ${v} mL Natronlauge (0,1 mol/L) zu neutralisieren?`, `How many mL of hydrochloric acid (0.1 mol/L) are needed to neutralise ${v} mL of sodium hydroxide solution (0.1 mol/L)?`),
        answer: v,
        tol: 0.02,
        unit: 'mL',
        solution: L(`Gleiche Konzentration, 1 H₃O⁺ je OH⁻: gleiches Volumen, ${v} mL.`, `Same concentration, 1 H₃O⁺ per OH⁻: same volume, ${v} mL.`),
      };
    }
    case 'phph': {
      const right = L('farblos', 'colourless');
      const c = shuffle(r, right, [L('pink', 'pink'), L('blau', 'blue'), L('gelb', 'yellow')]);
      return {
        kind: k,
        level: 1,
        text: L('Natronlauge mit Phenolphthalein ist pink. Man gibt Salzsäure zu, bis die Lösung genau neutral ist. Welche Farbe hat sie dann?', 'Sodium hydroxide solution with phenolphthalein is pink. Hydrochloric acid is added until the solution is exactly neutral. What colour is it then?'),
        ...c,
        tol: 0,
        solution: L('Phenolphthalein ist nur in alkalischen Lösungen (ab etwa pH 8,2) pink. Neutral und sauer ist es farblos.', 'Phenolphthalein is only pink in alkaline solutions (from about pH 8.2). In neutral and acidic solutions it is colourless.'),
      };
    }
    case 'acidFor': {
      const a = pick(r, ACIDS.slice(1));
      const right = a.name;
      const c = shuffle(r, right, ACIDS.filter((x) => x.id !== a.id).map((x) => x.name));
      return {
        kind: k,
        level: 1,
        text: L(`Man möchte Natrium${a.saltPart.de} herstellen. Welche Säure gibt man zur Natronlauge?`, `You want to make sodium ${a.saltPart.en}. Which acid do you add to the sodium hydroxide solution?`),
        ...c,
        tol: 0,
        solution: L(`Das Säurerest-Ion ${plain(a.anion)} (${a.saltPart.de}) stammt aus der ${a.name.de} ${plain(a.formula)}.`, `The acid anion ${plain(a.anion)} (${a.saltPart.en}) comes from ${a.name.en.toLowerCase()} ${plain(a.formula)}.`),
      };
    }
    case 'coefBase': {
      const a = pick(r, ACIDS.slice(2));
      const b = BASES[0]!;
      const s = saltOf(a, b);
      return {
        kind: k,
        level: 2,
        text: L(`Ergänze: ${plain(a.formula)} + ? NaOH → ${plain(s.formula)} + ? H₂O. Wie viele NaOH braucht man?`, `Complete: ${plain(a.formula)} + ? NaOH → ${plain(s.formula)} + ? H₂O. How many NaOH are needed?`),
        answer: s.coefBase,
        tol: 0,
        solution: L(`${a.name.de} gibt ${a.protons} H⁺ ab, jedes reagiert mit einem OH⁻: ${equationText(a, b)}.`, `${a.name.en} gives off ${a.protons} H⁺, each reacts with one OH⁻: ${equationText(a, b)}.`),
      };
    }
    case 'heat': {
      const right = L('Die Lösung wird wärmer.', 'The solution gets warmer.');
      const c = shuffle(r, right, [L('Die Lösung wird kälter.', 'The solution gets colder.'), L('Die Temperatur bleibt gleich.', 'The temperature stays the same.'), L('Es entsteht ein Gas.', 'A gas forms.')]);
      return {
        kind: k,
        level: 1,
        text: L('Was beobachtet man mit dem Thermometer bei einer Neutralisation?', 'What does the thermometer show during a neutralisation?'),
        ...c,
        tol: 0,
        solution: L('Die Neutralisation ist exotherm: Bei der Bildung von Wasser aus H₃O⁺ und OH⁻ wird Wärme frei.', 'Neutralisation is exothermic: heat is released when water forms from H₃O⁺ and OH⁻.'),
      };
    }
    case 'eqConc': {
      const cA = pick(r, [0.2, 0.5]);
      const vB = pick(r, [10, 20]);
      const v = equivalenceML(vB, cA, 0.1);
      const de = (x: number) => String(x).replace('.', ',');
      return {
        kind: k,
        level: 2,
        text: L(`${vB} mL Natronlauge (0,1 mol/L) sollen mit Salzsäure der Konzentration ${de(cA)} mol/L neutralisiert werden. Wie viel mL Säure braucht man?`, `${vB} mL of sodium hydroxide solution (0.1 mol/L) are to be neutralised with hydrochloric acid of concentration ${cA} mol/L. How many mL of acid are needed?`),
        answer: v,
        tol: 0.02,
        unit: 'mL',
        solution: L(
          `n(OH⁻) = 0,1 mol/L · ${vB} mL = ${de(0.1 * vB)} mmol. V(Säure) = ${de(0.1 * vB)} mmol : ${de(cA)} mol/L = ${de(v)} mL.`,
          `n(OH⁻) = 0.1 mol/L · ${vB} mL = ${0.1 * vB} mmol. V(acid) = ${0.1 * vB} mmol : ${cA} mol/L = ${v} mL.`,
        ),
      };
    }
    case 'everyday': {
      const right = L('Ein Mittel gegen Sodbrennen bindet überschüssige Magensäure.', 'An antacid binds excess stomach acid.');
      const c = shuffle(r, right, [L('Zucker löst sich in Tee.', 'Sugar dissolves in tea.'), L('Eisen rostet an feuchter Luft.', 'Iron rusts in moist air.'), L('Wasser verdunstet aus einer Pfütze.', 'Water evaporates from a puddle.')]);
      return {
        kind: k,
        level: 1,
        text: L('Welches Beispiel aus dem Alltag ist eine Neutralisation?', 'Which everyday example is a neutralisation?'),
        ...c,
        tol: 0,
        solution: L('Mittel gegen Sodbrennen enthalten basische Stoffe (z. B. Magnesiumhydroxid), die mit der Salzsäure im Magen reagieren.', 'Antacids contain basic substances (e.g. magnesium hydroxide) that react with the hydrochloric acid in the stomach.'),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const t = input.trim().replace(/\s/g, '').replace(',', '.').replace(/ml$/i, '');
  if (!t || !/^[-+]?\d*\.?\d+$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: NeutTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.choices) return Math.round(x) === task.answer;
  return Math.abs(x - task.answer) <= Math.max(task.tol * Math.abs(task.answer), 1e-9);
}
