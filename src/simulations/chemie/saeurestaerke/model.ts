/**
 * Rechenlogik der Simulation „Säurestärke und Protolyse“.
 *
 * - Brønsted: Protonenübergänge mit korrespondierenden Säure-Base-Paaren; die Lage
 *   folgt aus den pK_S-Werten der beiden Säuren (lg K = pK_S(Säure 2) − pK_S(Säure 1)).
 * - pK_S-Leiter: Säuren und ihre korrespondierenden Basen, pK_S + pK_B = 14.
 * - Protolysegleichgewicht: Protolysegrad α in Abhängigkeit von pK_S und c₀,
 *   exakt über den Chemie-Kern (`solvePH`), dazu das Ostwald-Verdünnungsgesetz.
 * - Aufgaben auf zwei Niveaus.
 *
 * pK_S-Werte aus der Tabelle des Chemie-Kerns (Harris, CRC). Für H₃O⁺ und H₂O
 * gelten hier die heute üblichen Werte 0 und 14 (ältere Bücher: −1,74 und 15,74).
 */
import { acidById, solvePH, speciesFractions } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/** Reproduzierbarer Zufall (Mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pk = (id: string) => acidById(id)!.pKa[0]!;

// ---------------------------------------------------------------------------
// Säure-Base-Paare (pK_S-Leiter)
// ---------------------------------------------------------------------------

export interface AcidPair {
  id: string;
  acid: string;
  base: string;
  name: Loc;
  pKa: number;
}

/** Säure-Base-Paare, nach pK_S sortiert. */
export const PAIRS: AcidPair[] = [
  { id: 'hcl', acid: 'HCl', base: 'Cl⁻', name: L('Chlorwasserstoff', 'Hydrogen chloride'), pKa: pk('hcl') },
  { id: 'h2so4', acid: 'H₂SO₄', base: 'HSO₄⁻', name: L('Schwefelsäure', 'Sulfuric acid'), pKa: pk('h2so4') },
  { id: 'hno3', acid: 'HNO₃', base: 'NO₃⁻', name: L('Salpetersäure', 'Nitric acid'), pKa: pk('hno3') },
  { id: 'h3o', acid: 'H₃O⁺', base: 'H₂O', name: L('Oxoniumion', 'Oxonium ion'), pKa: 0 },
  { id: 'h3po4', acid: 'H₃PO₄', base: 'H₂PO₄⁻', name: L('Phosphorsäure', 'Phosphoric acid'), pKa: pk('h3po4') },
  { id: 'hf', acid: 'HF', base: 'F⁻', name: L('Fluorwasserstoff', 'Hydrogen fluoride'), pKa: pk('hf') },
  { id: 'formic', acid: 'HCOOH', base: 'HCOO⁻', name: L('Ameisensäure', 'Formic acid'), pKa: pk('formic') },
  { id: 'acetic', acid: 'CH₃COOH', base: 'CH₃COO⁻', name: L('Essigsäure', 'Acetic acid'), pKa: pk('acetic') },
  { id: 'h2co3', acid: 'H₂CO₃', base: 'HCO₃⁻', name: L('Kohlensäure', 'Carbonic acid'), pKa: pk('h2co3') },
  { id: 'nh4', acid: 'NH₄⁺', base: 'NH₃', name: L('Ammoniumion', 'Ammonium ion'), pKa: pk('nh4') },
  { id: 'hcn', acid: 'HCN', base: 'CN⁻', name: L('Blausäure', 'Hydrogen cyanide'), pKa: pk('hcn') },
  { id: 'hco3', acid: 'HCO₃⁻', base: 'CO₃²⁻', name: L('Hydrogencarbonation', 'Hydrogen carbonate ion'), pKa: acidById('h2co3')!.pKa[1]! },
  { id: 'h2o', acid: 'H₂O', base: 'OH⁻', name: L('Wasser', 'Water'), pKa: 14 },
].sort((a, b) => a.pKa - b.pKa);

export function pairById(id: string): AcidPair {
  return PAIRS.find((p) => p.id === id) ?? PAIRS[0]!;
}

/** pK_B der korrespondierenden Base (25 °C). */
export function pKb(pKa: number): number {
  return 14 - pKa;
}

/** K aus pK. */
export function fromP(p: number): number {
  return 10 ** -p;
}

/** In Wasser vollständig protolysiert? (pK_S unter dem von H₃O⁺, Nivellierung) */
export function leveled(pKa: number): boolean {
  return pKa < 0;
}

/** Grobe Einordnung (Faustregel) der Säurestärke in Wasser. */
export type Strength = 'veryStrong' | 'strong' | 'weak' | 'veryWeak';
export function strength(pKa: number): Strength {
  if (pKa < 0) return 'veryStrong';
  if (pKa < 4.5) return 'strong';
  if (pKa < 9.5) return 'weak';
  return 'veryWeak';
}
export const STRENGTH_NAME: Record<Strength, Loc> = {
  veryStrong: L('sehr stark', 'very strong'),
  strong: L('mittelstark bis stark', 'moderately strong'),
  weak: L('schwach', 'weak'),
  veryWeak: L('sehr schwach', 'very weak'),
};

// ---------------------------------------------------------------------------
// Brønsted-Reaktionen
// ---------------------------------------------------------------------------

export interface Reaction {
  id: string;
  title: Loc;
  /** Säure 1 und Base 2 (links), Base 1 und Säure 2 (rechts) */
  acid1: string;
  base2: string;
  base1: string;
  acid2: string;
  /** Paar 1: Säure 1/Base 1, Paar 2: Säure 2/Base 2 */
  pair1: string;
  pair2: string;
  /** Zustandsangaben (für die Gleichung); leer = keine Angabe (Ionen im Salzkristall) */
  phases?: [string, string, string, string];
  note: Loc;
}

export const REACTIONS: Reaction[] = [
  {
    id: 'hcl',
    title: L('Chlorwasserstoff in Wasser', 'Hydrogen chloride in water'),
    acid1: 'HCl',
    base2: 'H₂O',
    base1: 'Cl⁻',
    acid2: 'H₃O⁺',
    pair1: 'hcl',
    pair2: 'h3o',
    note: L('Salzsäure entsteht: HCl gibt sein Proton praktisch vollständig an Wasser ab.', 'Hydrochloric acid forms: HCl gives its proton to water practically completely.'),
  },
  {
    id: 'acetic',
    title: L('Essigsäure in Wasser', 'Acetic acid in water'),
    acid1: 'CH₃COOH',
    base2: 'H₂O',
    base1: 'CH₃COO⁻',
    acid2: 'H₃O⁺',
    pair1: 'acetic',
    pair2: 'h3o',
    note: L('Nur ein kleiner Teil der Essigsäure-Moleküle gibt ein Proton ab; das Gleichgewicht liegt links.', 'Only a small part of the acetic acid molecules gives up a proton; the equilibrium lies to the left.'),
  },
  {
    id: 'nh3',
    title: L('Ammoniak in Wasser', 'Ammonia in water'),
    acid1: 'H₂O',
    base2: 'NH₃',
    base1: 'OH⁻',
    acid2: 'NH₄⁺',
    pair1: 'h2o',
    pair2: 'nh4',
    note: L('Hier ist Wasser die Säure: Es gibt ein Proton an das freie Elektronenpaar des Ammoniaks ab.', 'Here water is the acid: it gives a proton to the lone pair of ammonia.'),
  },
  {
    id: 'water',
    title: L('Autoprotolyse des Wassers', 'Autoprotolysis of water'),
    acid1: 'H₂O',
    base2: 'H₂O',
    base1: 'OH⁻',
    acid2: 'H₃O⁺',
    pair1: 'h2o',
    pair2: 'h3o',
    note: L('Ein Wassermolekül ist Säure, das andere Base. Wasser ist ein Ampholyt.', 'One water molecule is the acid, the other the base. Water is an ampholyte.'),
  },
  {
    id: 'hco3',
    title: L('Hydrogencarbonat als Base', 'Hydrogen carbonate as a base'),
    acid1: 'H₂O',
    base2: 'HCO₃⁻',
    base1: 'OH⁻',
    acid2: 'H₂CO₃',
    pair1: 'h2o',
    pair2: 'h2co3',
    note: L('Hydrogencarbonat kann ein Proton aufnehmen (hier) oder abgeben – auch HCO₃⁻ ist ein Ampholyt. Natronlösung ist deshalb schwach basisch.', 'Hydrogen carbonate can accept a proton (here) or donate one – HCO₃⁻ is an ampholyte too. Baking soda solution is therefore weakly basic.'),
  },
  {
    id: 'gas',
    title: L('Chlorwasserstoff und Ammoniak (Gase)', 'Hydrogen chloride and ammonia (gases)'),
    acid1: 'HCl',
    base2: 'NH₃',
    base1: 'Cl⁻',
    acid2: 'NH₄⁺',
    pair1: 'hcl',
    pair2: 'nh4',
    phases: ['g', 'g', '', ''],
    note: L('Ohne Wasser: Es entsteht weißer Rauch aus festem Ammoniumchlorid. Säure-Base-Reaktionen brauchen kein Wasser.', 'Without water: white smoke of solid ammonium chloride forms. Acid–base reactions do not need water.'),
  },
];

export function reactionById(id: string): Reaction {
  return REACTIONS.find((r) => r.id === id) ?? REACTIONS[0]!;
}

/**
 * lg K der Reaktion Säure 1 + Base 2 ⇌ Base 1 + Säure 2 aus den pK_S-Werten
 * (Wasser als Lösemittel nicht im Massenwirkungsgesetz). Positiv: Gleichgewicht rechts.
 */
export function lgK(r: Reaction): number {
  return pairById(r.pair2).pKa - pairById(r.pair1).pKa;
}

/** Seite, auf der das Gleichgewicht liegt: Seite der schwächeren Säure. */
export function side(r: Reaction): 'left' | 'right' | 'both' {
  const k = lgK(r);
  if (Math.abs(k) < 1e-9) return 'both';
  return k > 0 ? 'right' : 'left';
}

// ---------------------------------------------------------------------------
// Protolysegleichgewicht einer schwachen Säure HA
// ---------------------------------------------------------------------------

/** pH einer Lösung der Säure HA (pK_S, c₀ in mol/L), exakt. */
export function acidPH(pKa: number, c: number): number {
  return solvePH({ components: [{ pKa: [pKa], charge: 0, c }] });
}

/** Protolysegrad α (Anteil A⁻) exakt. */
export function alphaExact(pKa: number, c: number): number {
  return speciesFractions([pKa], acidPH(pKa, c))[1]!;
}

/** Ostwald-Verdünnungsgesetz: K_S = α²·c₀/(1 − α) → α. */
export function alphaOstwald(pKa: number, c: number): number {
  const K = fromP(pKa);
  return (-K + Math.sqrt(K * K + 4 * K * c)) / (2 * c);
}

/** Näherung für schwache Säuren: α ≈ √(K_S/c₀) (nur sinnvoll für α ≪ 1). */
export function alphaApprox(pKa: number, c: number): number {
  return Math.sqrt(fromP(pKa) / c);
}

/** pK_S aus gemessenem pH und c₀ (schwache Säure, Näherung): pK_S = 2·pH + lg c₀. */
export function pKaFromPH(pH: number, c: number): number {
  return 2 * pH + Math.log10(c);
}

// ---------------------------------------------------------------------------
// Zahlformat (Aufgabentexte)
// ---------------------------------------------------------------------------

function sci(x: number, d: number, lang: 'de' | 'en'): string {
  let e = Math.floor(Math.log10(Math.abs(x)));
  let m = x / 10 ** e;
  if (Math.abs(Number(m.toFixed(d))) >= 10) {
    m /= 10;
    e += 1;
  }
  const sup = String(e)
    .split('')
    .map((ch) => (ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)]!))
    .join('');
  const ms = m.toFixed(d);
  return `${lang === 'de' ? ms.replace('.', ',') : ms} · 10${sup}`;
}
function fmt(lang: 'de' | 'en', x: number, d = 2): string {
  const s = Math.abs(x) >= 1e5 || (Math.abs(x) < Math.max(1e-3, 10 ** -d) && x !== 0) ? sci(x, d, lang) : x.toFixed(d);
  return lang === 'de' ? s.replace('.', ',').replace('-', '−') : s.replace('-', '−');
}
export const de = (x: number, d = 2) => fmt('de', x, d);
export const en = (x: number, d = 2) => fmt('en', x, d);

// ---------------------------------------------------------------------------
// Aufgaben
// ---------------------------------------------------------------------------

export type TaskKind = 'donor' | 'conjugate' | 'stronger' | 'ampholyte' | 'ksFromPk' | 'pkFromKs' | 'side' | 'pkb' | 'alpha' | 'compare' | 'pkFromPH' | 'level';
export const TASK_KINDS: TaskKind[] = ['donor', 'conjugate', 'stronger', 'ampholyte', 'ksFromPk', 'pkFromKs', 'side', 'pkb', 'alpha', 'compare', 'pkFromPH', 'level'];

export interface AcidTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  tol: number;
  absTol?: number;
  solution: Loc;
  choices?: Loc[];
}

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  const order = all.map((_, i) => i).sort(() => r() - 0.5);
  return { choices: order.map((i) => all[i]!), answer: order.indexOf(0) + 1 };
}

const same = (s: string): Loc => L(s, s);

export function makeTask(n: number): AcidTask {
  const kind = TASK_KINDS[(n - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 977);
  const pick = <T>(xs: T[]): T => xs[Math.floor(r() * xs.length)]!;
  switch (kind) {
    case 'donor': {
      const rx = pick(REACTIONS);
      const { choices, answer } = shuffled(r, same(rx.acid1), [same(rx.base2), same(rx.base1), same(rx.acid2)].filter((c, i, a) => c.de !== rx.acid1 && a.findIndex((x) => x.de === c.de) === i));
      return {
        kind,
        level: 1,
        text: L(
          `${rx.acid1} + ${rx.base2} → ${rx.base1} + ${rx.acid2}. Welches Teilchen ist auf der linken Seite die Säure (Protonendonator)? Gib die Nummer an.`,
          `${rx.acid1} + ${rx.base2} → ${rx.base1} + ${rx.acid2}. Which particle on the left is the acid (proton donor)? Enter the number.`,
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): ${rx.acid1} gibt ein Proton ab und wird zu ${rx.base1}. ${rx.base2} nimmt das Proton auf und wird zu ${rx.acid2}.`,
          `(${answer}): ${rx.acid1} gives up a proton and becomes ${rx.base1}. ${rx.base2} accepts the proton and becomes ${rx.acid2}.`,
        ),
      };
    }
    case 'conjugate': {
      const pair = pick(PAIRS.filter((p) => p.id !== 'h3o'));
      const wrong = PAIRS.filter((p) => p.base !== pair.base)
        .map((p) => p.base)
        .filter((b, i, a) => a.indexOf(b) === i);
      const w = [wrong[Math.floor(r() * wrong.length)]!];
      while (w.length < 3) {
        const b = wrong[Math.floor(r() * wrong.length)]!;
        if (!w.includes(b)) w.push(b);
      }
      const { choices, answer } = shuffled(r, same(pair.base), w.map(same));
      return {
        kind,
        level: 1,
        text: L(`Welches Teilchen ist die korrespondierende Base zur Säure ${pair.acid}? Gib die Nummer an.`, `Which particle is the conjugate base of the acid ${pair.acid}? Enter the number.`),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(`(${answer}): ${pair.acid} gibt ein Proton (H⁺) ab: ${pair.acid} → ${pair.base} + H⁺.`, `(${answer}): ${pair.acid} gives up a proton (H⁺): ${pair.acid} → ${pair.base} + H⁺.`),
      };
    }
    case 'stronger': {
      const pool = PAIRS.filter((p) => p.pKa > -2 && p.pKa < 13);
      const a = pick(pool);
      let b = pick(pool);
      while (b.id === a.id || Math.abs(b.pKa - a.pKa) < 0.5) b = pick(pool);
      const strong = a.pKa < b.pKa ? a : b;
      const weak = strong === a ? b : a;
      const { choices, answer } = shuffled(r, same(`${strong.acid} (pK_S = ${de(strong.pKa, 2)})`), [same(`${weak.acid} (pK_S = ${de(weak.pKa, 2)})`)]);
      return {
        kind,
        level: 1,
        text: L('Welche der beiden Säuren ist stärker? Gib die Nummer an.', 'Which of the two acids is stronger? Enter the number.'),
        answer,
        unit: '',
        tol: 0,
        choices: choices.map((c) => L(c.de, c.en.replace('pK_S', 'pK_a').replace(/(\d),(\d)/g, '$1.$2'))),
        solution: L(
          `(${answer}): Je kleiner der pK_S-Wert, desto stärker die Säure. ${strong.acid} gibt Protonen leichter ab als ${weak.acid}.`,
          `(${answer}): The smaller the pK_a, the stronger the acid. ${strong.acid} gives up protons more easily than ${weak.acid}.`,
        ),
      };
    }
    case 'ampholyte': {
      const amph = pick(['H₂O', 'HCO₃⁻', 'H₂PO₄⁻', 'HSO₄⁻']);
      const { choices, answer } = shuffled(r, same(amph), [same('Cl⁻'), same('NH₄⁺'), same('CO₃²⁻')]);
      return {
        kind,
        level: 1,
        text: L('Welches Teilchen ist ein Ampholyt (kann ein Proton abgeben und aufnehmen)? Gib die Nummer an.', 'Which particle is an ampholyte (can both donate and accept a proton)? Enter the number.'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): ${amph} hat noch ein abspaltbares H-Atom und kann zugleich ein Proton aufnehmen. Cl⁻ und CO₃²⁻ können nur aufnehmen, NH₄⁺ nur abgeben.`,
          `(${answer}): ${amph} still has a removable H atom and can also accept a proton. Cl⁻ and CO₃²⁻ can only accept, NH₄⁺ can only donate.`,
        ),
      };
    }
    case 'ksFromPk': {
      const pair = pick(PAIRS.filter((p) => p.pKa > 1 && p.pKa < 12));
      const K = fromP(pair.pKa);
      return {
        kind,
        level: 1,
        text: L(
          `${pair.name.de} (${pair.acid}) hat den pK_S-Wert ${de(pair.pKa, 2)}. Berechne K_S in mol/L.`,
          `${pair.name.en} (${pair.acid}) has pK_a = ${en(pair.pKa, 2)}. Calculate K_a in mol/L.`,
        ),
        answer: K,
        unit: 'mol/L',
        tol: 0.03,
        solution: L(`K_S = 10^(−pK_S) mol/L = 10^(−${de(pair.pKa, 2)}) mol/L = ${de(K, 2)} mol/L.`, `K_a = 10^(−pK_a) mol/L = 10^(−${en(pair.pKa, 2)}) mol/L = ${en(K, 2)} mol/L.`),
      };
    }
    case 'pkFromKs': {
      const m = pick([1.8, 2.5, 4.9, 6.3, 7.2]);
      const e = pick([3, 4, 5, 6, 10]);
      const K = m * 10 ** -e;
      const p = -Math.log10(K);
      return {
        kind,
        level: 1,
        text: L(`Eine Säure hat K_S = ${de(K, 1)} mol/L. Berechne pK_S.`, `An acid has K_a = ${en(K, 1)} mol/L. Calculate pK_a.`),
        answer: p,
        unit: '',
        tol: 0,
        absTol: 0.02,
        solution: L(`pK_S = −lg K_S = −lg(${de(K, 1)}) = ${de(p, 2)}.`, `pK_a = −lg K_a = −lg(${en(K, 1)}) = ${en(p, 2)}.`),
      };
    }
    case 'side': {
      const rx = pick(REACTIONS.filter((x) => side(x) !== 'both'));
      const s = side(rx);
      const { choices, answer } = shuffled(r, s === 'right' ? L('rechts (Produkte)', 'right (products)') : L('links (Edukte)', 'left (reactants)'), [
        s === 'right' ? L('links (Edukte)', 'left (reactants)') : L('rechts (Produkte)', 'right (products)'),
      ]);
      const p1 = pairById(rx.pair1);
      const p2 = pairById(rx.pair2);
      const weaker = p1.pKa > p2.pKa ? p1.acid : p2.acid;
      return {
        kind,
        level: 2,
        text: L(
          `${rx.acid1} + ${rx.base2} ⇌ ${rx.base1} + ${rx.acid2}. pK_S(${p1.acid}) = ${de(p1.pKa, 2)}, pK_S(${p2.acid}) = ${de(p2.pKa, 2)}. Auf welcher Seite liegt das Gleichgewicht? Gib die Nummer an.`,
          `${rx.acid1} + ${rx.base2} ⇌ ${rx.base1} + ${rx.acid2}. pK_a(${p1.acid}) = ${en(p1.pKa, 2)}, pK_a(${p2.acid}) = ${en(p2.pKa, 2)}. On which side does the equilibrium lie? Enter the number.`,
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): Das Gleichgewicht liegt auf der Seite der schwächeren Säure (größerer pK_S): ${weaker}. lg K = ${de(p2.pKa, 2)} − (${de(p1.pKa, 2)}) = ${de(lgK(rx), 2)}.`,
          `(${answer}): The equilibrium lies on the side of the weaker acid (larger pK_a): ${weaker}. lg K = ${en(p2.pKa, 2)} − (${en(p1.pKa, 2)}) = ${en(lgK(rx), 2)}.`,
        ),
      };
    }
    case 'pkb': {
      const pair = pick(PAIRS.filter((p) => p.pKa > 2 && p.pKa < 12));
      const b = pKb(pair.pKa);
      return {
        kind,
        level: 2,
        text: L(
          `${pair.acid} hat pK_S = ${de(pair.pKa, 2)}. Berechne den pK_B-Wert der korrespondierenden Base ${pair.base} (25 °C).`,
          `${pair.acid} has pK_a = ${en(pair.pKa, 2)}. Calculate pK_b of the conjugate base ${pair.base} (25 °C).`,
        ),
        answer: b,
        unit: '',
        tol: 0,
        absTol: 0.02,
        solution: L(
          `pK_S + pK_B = 14, also pK_B = 14 − ${de(pair.pKa, 2)} = ${de(b, 2)}. Je stärker die Säure, desto schwächer ihre korrespondierende Base.`,
          `pK_a + pK_b = 14, so pK_b = 14 − ${en(pair.pKa, 2)} = ${en(b, 2)}. The stronger the acid, the weaker its conjugate base.`,
        ),
      };
    }
    case 'alpha': {
      const pair = pick([pairById('acetic'), pairById('formic'), pairById('hcn')]);
      const c = pick([0.1, 0.01]);
      const a = alphaApprox(pair.pKa, c);
      return {
        kind,
        level: 2,
        text: L(
          `Berechne den Protolysegrad α (in %) von ${pair.name.de} (pK_S = ${de(pair.pKa, 2)}) mit c₀ = ${de(c, 2)} mol/L mit der Näherung α ≈ √(K_S/c₀).`,
          `Calculate the degree of protolysis α (in %) of ${pair.name.en.toLowerCase()} (pK_a = ${en(pair.pKa, 2)}) with c₀ = ${en(c, 2)} mol/L using α ≈ √(K_a/c₀).`,
        ),
        answer: a * 100,
        unit: '%',
        tol: 0.03,
        solution: L(
          `K_S = ${de(fromP(pair.pKa), 2)} mol/L. α = √(${de(fromP(pair.pKa), 2)} / ${de(c, 2)}) = ${de(a, 4)} = ${de(a * 100, a < 1e-3 ? 4 : 2)} %. Genau: ${de(alphaExact(pair.pKa, c) * 100, a < 1e-3 ? 4 : 2)} %.`,
          `K_a = ${en(fromP(pair.pKa), 2)} mol/L. α = √(${en(fromP(pair.pKa), 2)} / ${en(c, 2)}) = ${en(a, 4)} = ${en(a * 100, a < 1e-3 ? 4 : 2)} %. Exact: ${en(alphaExact(pair.pKa, c) * 100, a < 1e-3 ? 4 : 2)} %.`,
        ),
      };
    }
    case 'compare': {
      const c = pick([0.1, 0.01]);
      const pair = pick([pairById('acetic'), pairById('formic'), pairById('hf')]);
      const pHw = 0.5 * (pair.pKa - Math.log10(c));
      const pHs = -Math.log10(c);
      // gelöster Fluorwasserstoff heißt auf Deutsch Flusssäure („der Flusssäure“)
      const nameDe = pair.id === 'hf' ? 'Flusssäure' : pair.name.de;
      return {
        kind,
        level: 2,
        text: L(
          `Salzsäure und ${nameDe} (pK_S = ${de(pair.pKa, 2)}) haben beide c₀ = ${de(c, 2)} mol/L. Um wie viel ist der pH-Wert der ${nameDe} größer? (Näherung für schwache Säuren)`,
          `Hydrochloric acid and ${pair.name.en.toLowerCase()} (pK_a = ${en(pair.pKa, 2)}) both have c₀ = ${en(c, 2)} mol/L. By how much is the pH of the ${pair.name.en.toLowerCase()} larger? (approximation for weak acids)`,
        ),
        answer: pHw - pHs,
        unit: '',
        tol: 0,
        absTol: 0.03,
        solution: L(
          `Salzsäure: pH = ${de(pHs, 0)}. ${nameDe}: pH = ½ · (${de(pair.pKa, 2)} − lg ${de(c, 2)}) = ${de(pHw, 2)}. Unterschied ${de(pHw - pHs, 2)}.`,
          `Hydrochloric acid: pH = ${en(pHs, 0)}. ${pair.name.en}: pH = ½ · (${en(pair.pKa, 2)} − lg ${en(c, 2)}) = ${en(pHw, 2)}. Difference ${en(pHw - pHs, 2)}.`,
        ),
      };
    }
    case 'pkFromPH': {
      const pair = pick([pairById('acetic'), pairById('formic'), pairById('hf'), pairById('nh4')]);
      const c = pick([0.1, 0.05, 0.01]);
      const pH = Math.round(0.5 * (pair.pKa - Math.log10(c)) * 100) / 100;
      const p = pKaFromPH(pH, c);
      return {
        kind,
        level: 2,
        text: L(
          `Eine Lösung einer schwachen Säure mit c₀ = ${de(c, 2)} mol/L hat den pH-Wert ${de(pH, 2)}. Berechne pK_S.`,
          `A solution of a weak acid with c₀ = ${en(c, 2)} mol/L has pH ${en(pH, 2)}. Calculate pK_a.`,
        ),
        answer: p,
        unit: '',
        tol: 0,
        absTol: 0.03,
        solution: L(
          `Aus pH = ½ · (pK_S − lg c₀) folgt pK_S = 2 · pH + lg c₀ = 2 · ${de(pH, 2)} + (${de(Math.log10(c), 2)}) = ${de(p, 2)}. Das passt zu ${pair.name.de}.`,
          `From pH = ½ · (pK_a − lg c₀) it follows that pK_a = 2 · pH + lg c₀ = 2 · ${en(pH, 2)} + (${en(Math.log10(c), 2)}) = ${en(p, 2)}. This matches ${pair.name.en.toLowerCase()}.`,
        ),
      };
    }
    case 'level': {
      const { choices, answer } = shuffled(r, L('Beide geben ihr Proton vollständig an Wasser ab; die stärkste Säure in Wasser ist H₃O⁺.', 'Both give their proton to water completely; the strongest acid in water is H₃O⁺.'), [
        L('HCl und HNO₃ haben denselben pK_S-Wert.', 'HCl and HNO₃ have the same pK_a.'),
        L('Salpetersäure ist eine schwache Säure.', 'Nitric acid is a weak acid.'),
        L('Der pH-Wert hängt nicht von der Konzentration ab.', 'The pH does not depend on the concentration.'),
      ]);
      return {
        kind,
        level: 2,
        text: L(
          'Salzsäure (pK_S(HCl) ≈ −7) und Salpetersäure (pK_S ≈ −1,37) mit je 0,1 mol/L haben beide pH 1. Warum? Gib die Nummer an.',
          'Hydrochloric acid (pK_a(HCl) ≈ −7) and nitric acid (pK_a ≈ −1.37), each 0.1 mol/L, both have pH 1. Why? Enter the number.',
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): Säuren mit pK_S < 0 sind in Wasser vollständig protolysiert. Ihre Stärke wird auf die von H₃O⁺ „eingeebnet“ (nivellierender Effekt des Wassers).`,
          `(${answer}): acids with pK_a < 0 are completely protolysed in water. Their strength is "levelled" to that of H₃O⁺ (levelling effect of water).`,
        ),
      };
    }
  }
}

/** Zahl aus der Eingabe (Komma oder Punkt, „−“, auch 1,8e-5 oder 1,8·10^-5). */
export function parseAnswer(input: string): number | null {
  let s = input.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/[·x×*]10\^?/i, 'e');
  // „10^-5“ und „10-5“ als Zehnerpotenz, aber „100“ bleibt hundert
  if (/^10(\^-?|-)\d+$/.test(s)) s = s.replace(/^10\^?/, '1e');
  if (!s) return null;
  s = s.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: AcidTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.absTol !== undefined) return Math.abs(x - task.answer) <= task.absTol + 1e-12;
  if (task.tol === 0) return Math.abs(x - task.answer) < 1e-9;
  return Math.abs(x - task.answer) <= Math.abs(task.answer) * task.tol + 1e-12;
}
