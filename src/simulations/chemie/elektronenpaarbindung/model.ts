/**
 * Rechenlogik zur Elektronenpaarbindung: Lewis-Formeln kleiner Moleküle,
 * Elektronenzählung, Edelgasregel, Schritte zur Valenzstrichformel,
 * Bindungslängen und -enthalpien, Aggregatzustände und Aufgaben.
 */
import { bondLength, MEAN_BOND_ENTHALPY } from "../../../sim-core/chem";

export type Txt = { de: string; en: string };
const L = (de: string, en: string): Txt => ({ de, en });

/** Valenzelektronen der verwendeten Nichtmetalle. */
export const VALENCE: Readonly<Record<string, number>> = {
  H: 1,
  C: 4,
  N: 5,
  O: 6,
  F: 7,
  Cl: 7,
  Br: 7,
  I: 7,
};

/** Ziel der Edelgasregel: Wasserstoff 2 (Helium), sonst 8. */
export const target = (el: string): number => (el === "H" ? 2 : 8);

export interface MolAtom {
  el: string;
  /** Lage in Bindungslängen-Einheiten (y nach unten) */
  x: number;
  y: number;
  /** Zahl der freien Elektronenpaare */
  lp: number;
}

export interface Mol {
  id: string;
  /** Summenformel mit tiefgestellten Ziffern */
  formula: string;
  name: Txt;
  atoms: MolAtom[];
  /** Bindungen: Atom a, Atom b, Bindungsordnung */
  bonds: [number, number, 1 | 2 | 3][];
}

const a = (el: string, x: number, y: number, lp: number): MolAtom => ({
  el,
  x,
  y,
  lp,
});
const D = Math.SQRT1_2;

export const MOLECULES: readonly Mol[] = [
  {
    id: "h2",
    formula: "H₂",
    name: L("Wasserstoff", "hydrogen"),
    atoms: [a("H", -0.5, 0, 0), a("H", 0.5, 0, 0)],
    bonds: [[0, 1, 1]],
  },
  {
    id: "cl2",
    formula: "Cl₂",
    name: L("Chlor", "chlorine"),
    atoms: [a("Cl", -0.5, 0, 3), a("Cl", 0.5, 0, 3)],
    bonds: [[0, 1, 1]],
  },
  {
    id: "hcl",
    formula: "HCl",
    name: L("Chlorwasserstoff", "hydrogen chloride"),
    atoms: [a("H", -0.5, 0, 0), a("Cl", 0.5, 0, 3)],
    bonds: [[0, 1, 1]],
  },
  {
    id: "h2o",
    formula: "H₂O",
    name: L("Wasser", "water"),
    atoms: [a("O", 0, 0, 2), a("H", -1, 0, 0), a("H", 0, 1, 0)],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
    ],
  },
  {
    id: "nh3",
    formula: "NH₃",
    name: L("Ammoniak", "ammonia"),
    atoms: [
      a("N", 0, 0, 1),
      a("H", -1, 0, 0),
      a("H", 1, 0, 0),
      a("H", 0, 1, 0),
    ],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
      [0, 3, 1],
    ],
  },
  {
    id: "ch4",
    formula: "CH₄",
    name: L("Methan", "methane"),
    atoms: [
      a("C", 0, 0, 0),
      a("H", -1, 0, 0),
      a("H", 1, 0, 0),
      a("H", 0, -1, 0),
      a("H", 0, 1, 0),
    ],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
      [0, 3, 1],
      [0, 4, 1],
    ],
  },
  {
    id: "o2",
    formula: "O₂",
    name: L("Sauerstoff", "oxygen"),
    atoms: [a("O", -0.5, 0, 2), a("O", 0.5, 0, 2)],
    bonds: [[0, 1, 2]],
  },
  {
    id: "n2",
    formula: "N₂",
    name: L("Stickstoff", "nitrogen"),
    atoms: [a("N", -0.5, 0, 1), a("N", 0.5, 0, 1)],
    bonds: [[0, 1, 3]],
  },
  {
    id: "co2",
    formula: "CO₂",
    name: L("Kohlenstoffdioxid", "carbon dioxide"),
    atoms: [a("C", 0, 0, 0), a("O", -1, 0, 2), a("O", 1, 0, 2)],
    bonds: [
      [0, 1, 2],
      [0, 2, 2],
    ],
  },
  {
    id: "hf",
    formula: "HF",
    name: L("Fluorwasserstoff", "hydrogen fluoride"),
    atoms: [a("H", -0.5, 0, 0), a("F", 0.5, 0, 3)],
    bonds: [[0, 1, 1]],
  },
  {
    id: "c2h6",
    formula: "C₂H₆",
    name: L("Ethan", "ethane"),
    atoms: [
      a("C", -0.5, 0, 0),
      a("C", 0.5, 0, 0),
      a("H", -1.5, 0, 0),
      a("H", -0.5, -1, 0),
      a("H", -0.5, 1, 0),
      a("H", 1.5, 0, 0),
      a("H", 0.5, -1, 0),
      a("H", 0.5, 1, 0),
    ],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
      [0, 3, 1],
      [0, 4, 1],
      [1, 5, 1],
      [1, 6, 1],
      [1, 7, 1],
    ],
  },
  {
    id: "c2h4",
    formula: "C₂H₄",
    name: L("Ethen", "ethene"),
    atoms: [
      a("C", -0.5, 0, 0),
      a("C", 0.5, 0, 0),
      a("H", -0.5 - D, -D, 0),
      a("H", -0.5 - D, D, 0),
      a("H", 0.5 + D, -D, 0),
      a("H", 0.5 + D, D, 0),
    ],
    bonds: [
      [0, 1, 2],
      [0, 2, 1],
      [0, 3, 1],
      [1, 4, 1],
      [1, 5, 1],
    ],
  },
  {
    id: "c2h2",
    formula: "C₂H₂",
    name: L("Ethin", "ethyne"),
    atoms: [
      a("C", -0.5, 0, 0),
      a("C", 0.5, 0, 0),
      a("H", -1.5, 0, 0),
      a("H", 1.5, 0, 0),
    ],
    bonds: [
      [0, 1, 3],
      [0, 2, 1],
      [1, 3, 1],
    ],
  },
  {
    id: "ch3oh",
    formula: "CH₃OH",
    name: L("Methanol", "methanol"),
    atoms: [
      a("C", -0.5, 0, 0),
      a("O", 0.5, 0, 2),
      a("H", -1.5, 0, 0),
      a("H", -0.5, -1, 0),
      a("H", -0.5, 1, 0),
      a("H", 1.5, 0, 0),
    ],
    bonds: [
      [0, 1, 1],
      [0, 2, 1],
      [0, 3, 1],
      [0, 4, 1],
      [1, 5, 1],
    ],
  },
  {
    id: "f2",
    formula: "F₂",
    name: L("Fluor", "fluorine"),
    atoms: [a("F", -0.5, 0, 3), a("F", 0.5, 0, 3)],
    bonds: [[0, 1, 1]],
  },
  {
    id: "br2",
    formula: "Br₂",
    name: L("Brom", "bromine"),
    atoms: [a("Br", -0.5, 0, 3), a("Br", 0.5, 0, 3)],
    bonds: [[0, 1, 1]],
  },
  {
    id: "i2",
    formula: "I₂",
    name: L("Iod", "iodine"),
    atoms: [a("I", -0.5, 0, 3), a("I", 0.5, 0, 3)],
    bonds: [[0, 1, 1]],
  },
];

/** Moleküle der Ansicht „Bildung“ (Grundniveau zuerst). */
export const FORMATION_IDS = [
  "h2",
  "cl2",
  "hcl",
  "o2",
  "n2",
  "h2o",
  "nh3",
  "ch4",
] as const;
/** Moleküle der Ansicht „Formel“. */
export const FORMULA_IDS = [
  "h2o",
  "nh3",
  "ch4",
  "hcl",
  "co2",
  "n2",
  "o2",
  "c2h4",
  "c2h2",
  "ch3oh",
] as const;

export function molecule(id: string): Mol {
  return MOLECULES.find((m) => m.id === id) ?? MOLECULES[0]!;
}

/** Summe der Valenzelektronen. */
export function valenceSum(m: Mol): number {
  return m.atoms.reduce((s, x) => s + (VALENCE[x.el] ?? 0), 0);
}

export function bondingPairs(m: Mol): number {
  return m.bonds.reduce((s, b) => s + b[2], 0);
}

export function lonePairs(m: Mol): number {
  return m.atoms.reduce((s, x) => s + x.lp, 0);
}

/** Bindungen (Summe der Ordnungen) eines Atoms. */
export function bondCount(m: Mol, i: number, bonds = m.bonds): number {
  return bonds.reduce((s, b) => s + (b[0] === i || b[1] === i ? b[2] : 0), 0);
}

/** Elektronen in der Außenschale eines Atoms (gemeinsame Paare zählen für beide). */
export function shellCount(
  m: Mol,
  i: number,
  bonds = m.bonds,
  lp = m.atoms.map((x) => x.lp),
): number {
  return 2 * bondCount(m, i, bonds) + 2 * (lp[i] ?? 0);
}

/** Erfüllt jedes Atom die Edelgasregel und stimmt die Elektronenzahl? */
export function isValid(m: Mol): boolean {
  if (2 * (bondingPairs(m) + lonePairs(m)) !== valenceSum(m)) return false;
  return m.atoms.every((x, i) => shellCount(m, i) === target(x.el));
}

/** Bindigkeit eines Elements (Zahl der Bindungen bei Edelgaskonfiguration). */
export function valency(el: string): number {
  return el === "H" ? 1 : 8 - (VALENCE[el] ?? 0);
}

/* ------------------------------------------------------------------ */
/* Schritte zur Valenzstrichformel                                     */
/* ------------------------------------------------------------------ */

export interface FormulaState {
  bonds: [number, number, 1 | 2 | 3][];
  lp: number[];
  /** Elektronen, die noch nicht verteilt sind */
  left: number;
}

/**
 * Zustand nach Schritt 1–5: 1 Zählen (nichts gezeichnet), 2 Gerüst aus
 * Einfachbindungen, 3 freie Paare zuerst an die äußeren Atome, Rest an die
 * inneren, 4 Mehrfachbindungen (fertige Formel), 5 Prüfung (wie 4).
 */
export function formulaState(m: Mol, step: number): FormulaState {
  const total = valenceSum(m);
  if (step <= 1) return { bonds: [], lp: m.atoms.map(() => 0), left: total };
  const singles = m.bonds.map((b) => [b[0], b[1], 1] as [number, number, 1]);
  if (step === 2)
    return {
      bonds: singles,
      lp: m.atoms.map(() => 0),
      left: total - 2 * singles.length,
    };
  if (step >= 4)
    return {
      bonds: m.bonds.map((b) => [...b] as [number, number, 1 | 2 | 3]),
      lp: m.atoms.map((x) => x.lp),
      left: 0,
    };
  let pairs = (total - 2 * singles.length) / 2;
  const lp = m.atoms.map(() => 0);
  const deg = m.atoms.map((_, i) => bondCount(m, i, singles));
  // zuerst die äußeren Atome (eine Bindung, nicht H)
  m.atoms.forEach((x, i) => {
    if (x.el === "H" || deg[i] !== 1 || m.atoms.length === 1) return;
    const need = (8 - 2 * deg[i]!) / 2;
    const give = Math.min(need, pairs);
    lp[i] = give;
    pairs -= give;
  });
  // Rest an die inneren Atome
  m.atoms.forEach((x, i) => {
    if (x.el === "H" || pairs <= 0) return;
    const need = (8 - 2 * deg[i]! - 2 * lp[i]!) / 2;
    const give = Math.min(Math.max(0, need), pairs);
    lp[i] = lp[i]! + give;
    pairs -= give;
  });
  return { bonds: singles, lp, left: 2 * pairs };
}

/* ------------------------------------------------------------------ */
/* Bindungslänge und -stärke                                           */
/* ------------------------------------------------------------------ */

export interface BondRow {
  key: string;
  mol: string;
  label: string;
  length: number;
  enthalpy: number;
}

const row = (key: string, mol: string, label: string): BondRow => ({
  key,
  mol,
  label,
  length: bondLength(key),
  enthalpy: MEAN_BOND_ENTHALPY[key]!,
});

export const SERIES: Readonly<
  Record<"kohlenstoff" | "elemente" | "halogene", BondRow[]>
> = {
  kohlenstoff: [
    row("C-C", "c2h6", "C–C"),
    row("C=C", "c2h4", "C=C"),
    row("C#C", "c2h2", "C≡C"),
  ],
  elemente: [
    row("F-F", "f2", "F–F"),
    row("O=O", "o2", "O=O"),
    row("N#N", "n2", "N≡N"),
  ],
  halogene: [
    row("F-F", "f2", "F–F"),
    row("Cl-Cl", "cl2", "Cl–Cl"),
    row("Br-Br", "br2", "Br–Br"),
    row("I-I", "i2", "I–I"),
  ],
};

/* ------------------------------------------------------------------ */
/* Stoffe: Aggregatzustand                                             */
/* ------------------------------------------------------------------ */

export interface Substance {
  id: string;
  mol: string;
  /** Schmelz- und Siedetemperatur in °C (Richtwerte, 1013 hPa) */
  mp: number;
  bp: number;
}

export const SUBSTANCES: readonly Substance[] = [
  { id: "h2", mol: "h2", mp: -259, bp: -253 },
  { id: "n2", mol: "n2", mp: -210, bp: -196 },
  { id: "o2", mol: "o2", mp: -219, bp: -183 },
  { id: "ch4", mol: "ch4", mp: -182, bp: -162 },
  { id: "cl2", mol: "cl2", mp: -101, bp: -34 },
  { id: "h2o", mol: "h2o", mp: 0, bp: 100 },
];

export function substance(id: string): Substance {
  return SUBSTANCES.find((s) => s.id === id) ?? SUBSTANCES[5]!;
}

export type Phase = "fest" | "fluessig" | "gas";

export function phaseAt(s: Substance, T: number): Phase {
  if (T < s.mp) return "fest";
  if (T < s.bp) return "fluessig";
  return "gas";
}

/** Vergleich: Molekülsubstanz, Salz, Metall (Schmelztemperatur in °C). */
export const COMPARE = [
  {
    kind: L("Molekülsubstanz", "molecular substance"),
    ex: "H₂O",
    mp: 0,
    cond: false,
    particles: L("Moleküle", "molecules"),
  },
  {
    kind: L("Salz", "salt"),
    ex: "NaCl",
    mp: 801,
    cond: false,
    particles: L("Ionen", "ions"),
  },
  {
    kind: L("Metall", "metal"),
    ex: "Cu",
    mp: 1085,
    cond: true,
    particles: L("Atomrümpfe, Elektronen", "cations, electrons"),
  },
] as const;

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export const TASK_KINDS = [
  "valenz",
  "bindend",
  "frei",
  "bindigkeit",
  "ordnung",
  "wasserstoff",
  "zentralfrei",
  "dreifach",
  "staerke",
  "laenge",
  "sieden",
  "ionen",
] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export interface BondTask {
  kind: TaskKind;
  text: Txt;
  choices?: Txt[];
  /** richtige Zahl (bei Auswahl: Nummer ab 1) */
  answer: number;
  solution: Txt;
}

function rng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pick<T>(r: () => number, list: readonly T[]): T {
  return list[Math.floor(r() * list.length)]!;
}

/** Mischt die Auswahl; gibt neue Liste und Nummer (ab 1) der richtigen zurück. */
function shuffled(
  r: () => number,
  right: Txt,
  wrong: Txt[],
): { choices: Txt[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

const QUIZ_MOLS = [
  "h2o",
  "nh3",
  "ch4",
  "hcl",
  "co2",
  "n2",
  "o2",
  "c2h4",
  "c2h2",
  "cl2",
  "ch3oh",
];

export function makeTask(kind: TaskKind, r: () => number): BondTask {
  const m = molecule(pick(r, QUIZ_MOLS));
  const nm = (x: Mol) => ({
    de: `${x.name.de} (${x.formula})`,
    en: `${x.name.en} (${x.formula})`,
  });
  switch (kind) {
    case "valenz": {
      const n = valenceSum(m);
      const parts = m.atoms.map((x) => VALENCE[x.el]).join(" + ");
      return {
        kind,
        text: L(
          `Wie viele Valenzelektronen hat ein Molekül ${nm(m).de} insgesamt?`,
          `How many valence electrons does a molecule of ${nm(m).en} have in total?`,
        ),
        answer: n,
        solution: L(
          `${parts} = ${n} Valenzelektronen, also ${n / 2} Elektronenpaare.`,
          `${parts} = ${n} valence electrons, i.e. ${n / 2} electron pairs.`,
        ),
      };
    }
    case "bindend": {
      const n = bondingPairs(m);
      return {
        kind,
        text: L(
          `Wie viele bindende Elektronenpaare hat ${nm(m).de}?`,
          `How many bonding electron pairs does ${nm(m).en} have?`,
        ),
        answer: n,
        solution: L(
          `Jeder Strich zwischen zwei Atomen ist ein bindendes Paar; Doppelbindung zählt 2, Dreifachbindung 3. ${nm(m).de}: ${n}.`,
          `Each line between two atoms is a bonding pair; a double bond counts 2, a triple bond 3. ${nm(m).en}: ${n}.`,
        ),
      };
    }
    case "frei": {
      const n = lonePairs(m);
      return {
        kind,
        text: L(
          `Wie viele freie (nichtbindende) Elektronenpaare hat ${nm(m).de} insgesamt?`,
          `How many lone (non-bonding) electron pairs does ${nm(m).en} have in total?`,
        ),
        answer: n,
        solution: L(
          `Valenzelektronen ${valenceSum(m)} = 2 · ${bondingPairs(m)} bindend + 2 · ${n} frei.`,
          `Valence electrons ${valenceSum(m)} = 2 · ${bondingPairs(m)} bonding + 2 · ${n} lone.`,
        ),
      };
    }
    case "bindigkeit": {
      const el = pick(r, ["H", "O", "N", "C", "Cl", "F"]);
      const n = valency(el);
      return {
        kind,
        text: L(
          `Wie viele Elektronenpaarbindungen bildet ein ${el}-Atom normalerweise?`,
          `How many covalent bonds does ${/^[HNOF]$/.test(el) ? "an" : "a"} ${el} atom normally form?`,
        ),
        answer: n,
        solution: L(
          el === "H"
            ? "Wasserstoff hat 1 Valenzelektron und braucht 2 (wie Helium): 1 Bindung."
            : `${el} hat ${VALENCE[el]} Valenzelektronen und braucht 8: es fehlen ${n}, also ${n} Bindung${n === 1 ? "" : "en"}.`,
          el === "H"
            ? "Hydrogen has 1 valence electron and needs 2 (like helium): 1 bond."
            : `${el} has ${VALENCE[el]} valence electrons and needs 8: ${n} missing, so ${n} bond${n === 1 ? "" : "s"}.`,
        ),
      };
    }
    case "ordnung": {
      const opts = [
        { m: "n2", o: 3 },
        { m: "o2", o: 2 },
        { m: "cl2", o: 1 },
        { m: "c2h4", o: 2 },
        { m: "c2h2", o: 3 },
        { m: "h2", o: 1 },
      ];
      const c = pick(r, opts);
      const mm = molecule(c.m);
      const names = [
        L("Einfachbindung", "single bond"),
        L("Doppelbindung", "double bond"),
        L("Dreifachbindung", "triple bond"),
      ];
      return {
        kind,
        text: L(
          `Welche Bindung verbindet die beiden ${mm.atoms[0]!.el}-Atome in ${nm(mm).de}?`,
          `Which bond joins the two ${mm.atoms[0]!.el} atoms in ${nm(mm).en}?`,
        ),
        choices: names,
        answer: c.o,
        solution: L(
          `${names[c.o - 1]!.de}: Erst mit ${c.o} gemeinsamen Elektronenpaar${c.o === 1 ? "" : "en"} haben beide Atome die Edelgaskonfiguration.`,
          `${names[c.o - 1]!.en}: only with ${c.o} shared electron pair${c.o === 1 ? "" : "s"} do both atoms reach the noble-gas configuration.`,
        ),
      };
    }
    case "wasserstoff": {
      const mol = pick(r, [molecule("h2o"), molecule("nh3"), molecule("ch4"), molecule("hcl")]);
      return {
        kind,
        text: L(
          `Wie viele Elektronen zählt ein Wasserstoffatom in ${nm(mol).de} in seiner Schale?`,
          `How many electrons does a hydrogen atom count in its shell in ${nm(mol).en}?`,
        ),
        answer: 2,
        solution: L(
          "2 – das gemeinsame Elektronenpaar zählt für beide Atome. Wasserstoff erreicht so die Edelgaskonfiguration von Helium, nicht 8.",
          "2 – the shared pair counts for both atoms. Hydrogen thus reaches the noble-gas configuration of helium, not 8.",
        ),
      };
    }
    case "zentralfrei": {
      const c = pick(r, [
        { m: "h2o", n: 2 },
        { m: "nh3", n: 1 },
        { m: "ch4", n: 0 },
        { m: "co2", n: 0 },
      ]);
      const mm = molecule(c.m);
      return {
        kind,
        text: L(
          `Wie viele freie Elektronenpaare hat das Zentralatom (${mm.atoms[0]!.el}) in ${nm(mm).de}?`,
          `How many lone pairs does the central atom (${mm.atoms[0]!.el}) have in ${nm(mm).en}?`,
        ),
        answer: c.n,
        solution: L(
          `${mm.atoms[0]!.el}: ${VALENCE[mm.atoms[0]!.el]} Valenzelektronen, ${bondCount(mm, 0)} davon in Bindungen → ${c.n} ${c.n === 1 ? "freies Paar" : "freie Paare"}.`,
          `${mm.atoms[0]!.el}: ${VALENCE[mm.atoms[0]!.el]} valence electrons, ${bondCount(mm, 0)} of them in bonds → ${c.n} lone ${c.n === 1 ? "pair" : "pairs"}.`,
        ),
      };
    }
    case "dreifach":
      return {
        kind,
        text: L(
          "Wie viele Elektronen teilen sich die beiden Atome bei einer Dreifachbindung?",
          "How many electrons do the two atoms share in a triple bond?",
        ),
        answer: 6,
        solution: L(
          "Drei gemeinsame Elektronenpaare = 6 Elektronen, je Atom 3 beigetragen.",
          "Three shared pairs = 6 electrons, each atom contributes 3.",
        ),
      };
    case "staerke": {
      const { choices, answer } = shuffled(
        r,
        L(
          "Nein, schwächer: 612 kJ/mol statt 2 · 348 = 696 kJ/mol",
          "No, weaker: 612 kJ/mol instead of 2 · 348 = 696 kJ/mol",
        ),
        [
          L("Ja, genau doppelt so stark", "Yes, exactly twice as strong"),
          L(
            "Nein, schwächer als die Einfachbindung",
            "No, weaker than the single bond",
          ),
          L("Nein, mehr als doppelt so stark", "No, more than twice as strong"),
        ],
      );
      return {
        kind,
        text: L(
          "Ist die C=C-Doppelbindung doppelt so stark wie die C–C-Einfachbindung (348 kJ/mol)?",
          "Is the C=C double bond twice as strong as the C–C single bond (348 kJ/mol)?",
        ),
        choices,
        answer,
        solution: L(
          "C=C 612 kJ/mol < 696 kJ/mol: stärker als eine Einfachbindung, aber nicht doppelt so stark.",
          "C=C 612 kJ/mol < 696 kJ/mol: stronger than a single bond, but not twice as strong.",
        ),
      };
    }
    case "laenge": {
      const { choices, answer } = shuffled(
        r,
        L("C≡C (120 pm)", "C≡C (120 pm)"),
        [
          L("C–C (154 pm)", "C–C (154 pm)"),
          L("C=C (134 pm)", "C=C (134 pm)"),
          L("alle gleich lang", "all the same length"),
        ],
      );
      return {
        kind,
        text: L(
          "Welche Bindung zwischen zwei Kohlenstoffatomen ist am kürzesten?",
          "Which bond between two carbon atoms is the shortest?",
        ),
        choices,
        answer,
        solution: L(
          "Je mehr gemeinsame Elektronenpaare, desto stärker ziehen sie die Kerne zusammen: C≡C 120 pm < C=C 134 pm < C–C 154 pm.",
          "The more shared pairs, the more strongly they pull the nuclei together: C≡C 120 pm < C=C 134 pm < C–C 154 pm.",
        ),
      };
    }
    case "sieden": {
      const { choices, answer } = shuffled(
        r,
        L(
          "Die Moleküle trennen sich voneinander, sie bleiben aber ganz.",
          "The molecules separate from each other, but stay whole.",
        ),
        [
          L(
            "Die Moleküle zerfallen in Wasserstoff und Sauerstoff.",
            "The molecules break into hydrogen and oxygen.",
          ),
          L(
            "Die Elektronenpaarbindungen im Molekül brechen auf.",
            "The covalent bonds inside the molecule break.",
          ),
          L("Die Moleküle werden größer.", "The molecules get bigger."),
        ],
      );
      return {
        kind,
        text: L(
          "Was passiert mit den Wassermolekülen, wenn Wasser siedet?",
          "What happens to the water molecules when water boils?",
        ),
        choices,
        answer,
        solution: L(
          "Beim Sieden werden nur die schwachen Kräfte zwischen den Molekülen überwunden. Die starken Bindungen im Molekül bleiben.",
          "Boiling only overcomes the weak forces between the molecules. The strong bonds inside the molecule remain.",
        ),
      };
    }
    case "ionen": {
      const { choices, answer } = shuffled(
        r,
        L(
          "Die Atome teilen sich Elektronenpaare.",
          "The atoms share electron pairs.",
        ),
        [
          L(
            "Ein Atom gibt Elektronen ganz an das andere ab.",
            "One atom gives electrons completely to the other.",
          ),
          L(
            "Es entstehen positiv und negativ geladene Ionen.",
            "Positive and negative ions form.",
          ),
          L(
            "Freie Elektronen bewegen sich zwischen Atomrümpfen.",
            "Free electrons move between cations.",
          ),
        ],
      );
      return {
        kind,
        text: L(
          "Was ist typisch für die Elektronenpaarbindung zwischen zwei Nichtmetallatomen?",
          "What is typical of the covalent bond between two non-metal atoms?",
        ),
        choices,
        answer,
        solution: L(
          "Elektronenpaarbindung: gemeinsame Paare. Abgabe und Ionen sind die Ionenbindung, freie Elektronen die Metallbindung.",
          "Covalent bond: shared pairs. Transfer and ions are ionic bonding, free electrons metallic bonding.",
        ),
      };
    }
  }
}

export function taskFor(n: number): BondTask {
  const k = TASK_KINDS[(Math.max(1, Math.round(n)) - 1) % TASK_KINDS.length]!;
  return makeTask(k, rng((Math.round(n) * 7919 + 13) % 2147483647));
}

/** Prüft eine Eingabe; null bei unlesbarer Eingabe. */
export function checkTask(t: BondTask, input: string): boolean | null {
  const s = input.trim().replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Math.abs(Number(s) - t.answer) < 1e-9;
}
