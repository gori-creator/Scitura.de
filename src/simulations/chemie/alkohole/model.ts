/**
 * Rechenlogik „Alkohole“: homologe Reihe der Alkan-1-ole (Methanol bis
 * Decan-1-ol) mit Siedetemperatur, Löslichkeit in Wasser und Vergleich mit dem
 * Alkan ähnlicher Masse; Butanole (primär, sekundär, tertiär) und mehrwertige
 * Alkohole; 2D-Gerüste; Aufgaben.
 *
 * Daten bei 1013 hPa bzw. 20–25 °C, gerundet nach CRC Handbook of Chemistry and
 * Physics (97. Aufl.) und GESTIS-Stoffdatenbank.
 */

const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

const STEM_DE = ['Meth', 'Eth', 'Prop', 'But', 'Pent', 'Hex', 'Hept', 'Oct', 'Non', 'Dec', 'Undec'];
const STEM_EN = ['meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec', 'undec'];

export const N_MAX = 10;

/** Name des Alkan-1-ols mit n C-Atomen */
export function alkanolName(n: number): Loc {
  const s = STEM_DE[n - 1]!;
  const e = STEM_EN[n - 1]!;
  return n <= 2 ? L(`${s}anol`, `${e}anol`) : L(`${s}an-1-ol`, `${e}an-1-ol`);
}
export const alkaneName = (n: number): Loc => L(`${STEM_DE[n - 1]}an`, `${STEM_EN[n - 1]}ane`);

export interface Alkanol {
  n: number;
  /** Siedetemperatur in °C */
  bp: number;
  /** Löslichkeit in Wasser in g/L; Infinity = in jedem Verhältnis mischbar */
  sol: number;
}

export const SERIES: Alkanol[] = [
  { n: 1, bp: 64.7, sol: Infinity },
  { n: 2, bp: 78.3, sol: Infinity },
  { n: 3, bp: 97.2, sol: Infinity },
  { n: 4, bp: 117.7, sol: 73 },
  { n: 5, bp: 138.0, sol: 22 },
  { n: 6, bp: 157.0, sol: 5.9 },
  { n: 7, bp: 176.0, sol: 1.7 },
  { n: 8, bp: 195.0, sol: 0.54 },
  { n: 9, bp: 214.0, sol: 0.13 },
  { n: 10, bp: 231.0, sol: 0.037 },
];

/** Siedetemperaturen der Alkane C₂…C₁₁ (für den Vergleich gleicher Masse) */
const ALKANE_BP = [-88.6, -42.1, -0.5, 36.1, 68.7, 98.4, 125.7, 150.8, 174.1, 195.9];

/** Alkan mit fast gleicher molarer Masse: CₙH₂ₙ₊₁OH (14n + 18) ≈ Cₙ₊₁H₂ₙ₊₄ (14n + 16) */
export function partnerAlkane(n: number): { n: number; name: Loc; bp: number; M: number } {
  const m = n + 1;
  return { n: m, name: alkaneName(m), bp: ALKANE_BP[m - 2]!, M: 12.011 * m + 1.008 * (2 * m + 2) };
}

export const molarMass = (n: number): number => 12.011 * n + 1.008 * (2 * n + 2) + 15.999;

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const subs = (k: number) => String(k).replace(/\d/g, (d) => SUB[Number(d)]!);
/** Halbstrukturformel CₙH₂ₙ₊₁OH */
export const formulaPlain = (n: number): string => (n === 1 ? 'CH₃OH' : `C${subs(n)}H${subs(2 * n + 1)}OH`);

/** Mit Wasser mischbar? */
export const miscible = (a: Alkanol): boolean => !Number.isFinite(a.sol);

/** Vollständige Verbrennung: 1 CₙH₂ₙ₊₁OH + 3n/2 O₂ → n CO₂ + (n+1) H₂O (kleinste ganze Zahlen) */
export function combustion(n: number): { alc: number; o2: number; co2: number; h2o: number } {
  const f = (3 * n) % 2 === 0 ? 1 : 2;
  return { alc: f, o2: (3 * n * f) / 2, co2: n * f, h2o: (n + 1) * f };
}

/* ------------------------------------------------------------------ */
/* Gerüste mit O-Atomen                                                */
/* ------------------------------------------------------------------ */

export type AlcClass = 'prim' | 'sek' | 'tert';
export const CLASS_NAME: Record<AlcClass, Loc> = {
  prim: L('primärer Alkohol', 'primary alcohol'),
  sek: L('sekundärer Alkohol', 'secondary alcohol'),
  tert: L('tertiärer Alkohol', 'tertiary alcohol'),
};

export interface Frame {
  id: string;
  name: Loc;
  trivial?: Loc;
  /** Elemente der Hauptkette (C oder O) */
  chain: ('C' | 'O')[];
  /** Seitengruppen an Kettenatomen */
  branches?: { at: number; el: 'C' | 'O' }[];
  bp: number;
  /** Löslichkeit in g/L (Infinity = mischbar) */
  sol: number;
  /** Klasse für einwertige Alkohole */
  cls?: AlcClass;
}

export const SETS: { id: string; name: Loc; list: Frame[] }[] = [
  {
    id: 'butanole',
    name: L('Butanole C₄H₉OH', 'Butanols C₄H₉OH'),
    list: [
      { id: 'b1', name: L('Butan-1-ol', 'butan-1-ol'), chain: ['C', 'C', 'C', 'C', 'O'], bp: 117.7, sol: 73, cls: 'prim' },
      { id: 'b2', name: L('Butan-2-ol', 'butan-2-ol'), chain: ['C', 'C', 'C', 'C'], branches: [{ at: 1, el: 'O' }], bp: 99.5, sol: 125, cls: 'sek' },
      { id: 'ib', name: L('2-Methylpropan-1-ol', '2-methylpropan-1-ol'), chain: ['C', 'C', 'C', 'O'], branches: [{ at: 1, el: 'C' }], bp: 108.0, sol: 85, cls: 'prim' },
      { id: 'tb', name: L('2-Methylpropan-2-ol', '2-methylpropan-2-ol'), chain: ['C', 'C', 'C'], branches: [{ at: 1, el: 'C' }, { at: 1, el: 'O' }], bp: 82.4, sol: Infinity, cls: 'tert' },
    ],
  },
  {
    id: 'mehrwertig',
    name: L('Ein- und mehrwertige Alkohole', 'Mono- and polyhydric alcohols'),
    list: [
      { id: 'eth', name: L('Ethanol', 'ethanol'), chain: ['C', 'C', 'O'], bp: 78.3, sol: Infinity, cls: 'prim' },
      { id: 'prop', name: L('Propan-1-ol', 'propan-1-ol'), chain: ['C', 'C', 'C', 'O'], bp: 97.2, sol: Infinity, cls: 'prim' },
      { id: 'gly', name: L('Ethan-1,2-diol', 'ethane-1,2-diol'), trivial: L('Glykol', 'glycol'), chain: ['O', 'C', 'C', 'O'], bp: 197.3, sol: Infinity },
      { id: 'glc', name: L('Propan-1,2,3-triol', 'propane-1,2,3-triol'), trivial: L('Glycerin', 'glycerol'), chain: ['O', 'C', 'C', 'C', 'O'], branches: [{ at: 2, el: 'O' }], bp: 290, sol: Infinity },
    ],
  },
];

export const setById = (id: string) => SETS.find((s) => s.id === id) ?? SETS[0]!;

/** Gerüst eines Alkan-1-ols */
export function alkanolFrame(n: number): Frame {
  const a = SERIES[n - 1]!;
  return { id: `ol${n}`, name: alkanolName(n), chain: [...Array<'C'>(n).fill('C'), 'O'], bp: a.bp, sol: a.sol, cls: 'prim' };
}

export interface Pt {
  x: number;
  y: number;
}

/** Atome (Element, Lage in Bindungslängen) und Bindungen eines Gerüsts */
export function frameGeometry(fr: Frame, straight = false): { atoms: { el: 'C' | 'O'; x: number; y: number }[]; bonds: [number, number][] } {
  const atoms: { el: 'C' | 'O'; x: number; y: number }[] = [];
  const bonds: [number, number][] = [];
  const ZX = Math.sqrt(3) / 2;
  fr.chain.forEach((el, i) => {
    atoms.push(straight ? { el, x: i, y: 0 } : { el, x: i * ZX, y: i % 2 === 0 ? 0 : -0.5 });
    if (i > 0) bonds.push([i - 1, i]);
  });
  if (straight) {
    // Strukturformel: Kette waagerecht, Seitengruppen senkrecht mit doppelter Länge (Platz für die H-Atome)
    const used = new Map<number, number>();
    for (const b of fr.branches ?? []) {
      const k = used.get(b.at) ?? 0;
      used.set(b.at, k + 1);
      const a = atoms[b.at]!;
      atoms.push({ el: b.el, x: a.x, y: a.y + (k === 0 ? -2 : 2) });
      bonds.push([b.at, atoms.length - 1]);
    }
    return { atoms, bonds };
  }
  const per = new Map<number, ('C' | 'O')[]>();
  for (const b of fr.branches ?? []) per.set(b.at, [...(per.get(b.at) ?? []), b.el]);
  for (const [at, els] of per) {
    const a = atoms[at]!;
    // nach außen: oben bei ungeraden, unten bei geraden Kettenplätzen
    const out = at % 2 === 1 ? -Math.PI / 2 : Math.PI / 2;
    // zwei Reste („Y“ wie im Lehrbuch): einer senkrecht nach außen, der andere senkrecht nach
    // innen zwischen die beiden Kettennachbarn; ein O steht außen, ein C innen.
    // So läuft über das C keine gerade C–C–C-Linie.
    const outer = Math.max(0, els.indexOf('O'));
    const dirs = els.map((_, k) => (els.length === 1 || k === outer ? out : -out));
    els.forEach((el, k) => {
      atoms.push({ el, x: a.x + Math.cos(dirs[k]!), y: a.y + Math.sin(dirs[k]!) });
      bonds.push([at, atoms.length - 1]);
    });
  }
  return { atoms, bonds };
}

/** Summenformel aus dem Gerüst: C, H, O */
export function frameCounts(fr: Frame): { c: number; h: number; o: number } {
  const { atoms, bonds } = frameGeometry(fr);
  const deg = atoms.map(() => 0);
  for (const [a, b] of bonds) {
    deg[a]!++;
    deg[b]!++;
  }
  let h = 0;
  atoms.forEach((a, i) => (h += (a.el === 'C' ? 4 : 2) - deg[i]!));
  return { c: atoms.filter((a) => a.el === 'C').length, h, o: atoms.filter((a) => a.el === 'O').length };
}

/** Klasse eines einwertigen Alkohols aus dem Gerüst: Zahl der C-Nachbarn des C-Atoms mit OH */
export function classify(fr: Frame): AlcClass | null {
  const { atoms, bonds } = frameGeometry(fr);
  const oIdx = atoms.map((a, i) => (a.el === 'O' ? i : -1)).filter((i) => i >= 0);
  if (oIdx.length !== 1) return null;
  const o = oIdx[0]!;
  const nb = (i: number) => bonds.filter((b) => b[0] === i || b[1] === i).map((b) => (b[0] === i ? b[1] : b[0]));
  const c = nb(o)[0]!;
  const k = nb(c).filter((j) => atoms[j]!.el === 'C').length;
  return k <= 1 ? 'prim' : k === 2 ? 'sek' : 'tert';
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

export type TaskKind = 'hCount' | 'name' | 'bpCompare' | 'reason' | 'solTrend' | 'cls' | 'group' | 'molar' | 'o2' | 'ohCount' | 'mix' | 'isoCount';
export const TASK_KINDS: TaskKind[] = ['hCount', 'name', 'bpCompare', 'reason', 'solTrend', 'cls', 'group', 'molar', 'o2', 'ohCount', 'mix', 'isoCount'];

export interface AlcTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
  show?: Frame;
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

const dec = (l: 'de' | 'en', x: number, d = 1) => (l === 'de' ? x.toFixed(d).replace('.', ',') : x.toFixed(d));

export function makeTask(n: number): AlcTask {
  const k = TASK_KINDS[(Math.max(1, Math.round(n)) - 1) % TASK_KINDS.length]!;
  const r = rng(n * 4099 + 73);
  switch (k) {
    case 'hCount': {
      const c = pick(r, [3, 4, 5, 6, 8, 10]);
      return {
        kind: k,
        level: 1,
        text: L(`Wie viele H-Atome hat ein Molekül ${alkanolName(c).de} insgesamt?`, `How many hydrogen atoms does one molecule of ${alkanolName(c).en} have in total?`),
        answer: 2 * c + 2,
        tol: 0,
        solution: L(`${formulaPlain(c)}: ${2 * c + 1} H am Kohlenstoff und 1 H in der OH-Gruppe, zusammen ${2 * c + 2}.`, `${formulaPlain(c)}: ${2 * c + 1} H on carbon and 1 H in the OH group, ${2 * c + 2} in total.`),
      };
    }
    case 'name': {
      const c = pick(r, [1, 2, 3, 5]);
      const wrong = [alkaneName(c), alkanolName(c + 1), c > 1 ? alkanolName(c - 1) : L('Methan', 'methane')];
      return {
        kind: k,
        level: 1,
        text: L(`Wie heißt ${formulaPlain(c)}?`, `What is the name of ${formulaPlain(c)}?`),
        ...shuffle(r, alkanolName(c), wrong),
        tol: 0,
        solution: L(`${c} C-Atome und eine OH-Gruppe: Endung -ol, ${alkanolName(c).de}.`, `${c} carbon atoms and an OH group: ending -ol, ${alkanolName(c).en}.`),
      };
    }
    case 'bpCompare': {
      const c = pick(r, [1, 2, 3]);
      const pa = partnerAlkane(c);
      const right = alkanolName(c);
      return {
        kind: k,
        level: 1,
        text: L(`${alkanolName(c).de} und ${pa.name.de} haben fast die gleiche molare Masse. Welcher Stoff siedet höher?`, `${alkanolName(c).en} and ${pa.name.en} have almost the same molar mass. Which substance boils higher?`),
        ...shuffle(r, right, [pa.name, L('Beide gleich', 'Both the same')]),
        tol: 0,
        solution: L(
          `${right.de} (${dec('de', SERIES[c - 1]!.bp)} °C statt ${dec('de', pa.bp)} °C): Zwischen den OH-Gruppen bilden sich Wasserstoffbrücken.`,
          `${right.en} (${dec('en', SERIES[c - 1]!.bp)} °C instead of ${dec('en', pa.bp)} °C): hydrogen bonds form between the OH groups.`,
        ),
      };
    }
    case 'reason': {
      const right = L('Wasserstoffbrücken zwischen den OH-Gruppen', 'Hydrogen bonds between the OH groups');
      return {
        kind: k,
        level: 1,
        text: L('Warum sieden Alkohole viel höher als Alkane ähnlicher Masse?', 'Why do alcohols boil much higher than alkanes of similar mass?'),
        ...shuffle(r, right, [L('Alkohole sind schwerer', 'Alcohols are heavier'), L('Alkohole haben längere Ketten', 'Alcohols have longer chains'), L('Ionenbindungen zwischen den Molekülen', 'Ionic bonds between the molecules')]),
        tol: 0,
        solution: L('Die O–H-Bindung ist stark polar. Das H-Atom einer OH-Gruppe wird vom O-Atom einer anderen angezogen: Wasserstoffbrücke. Sie ist stärker als Van-der-Waals-Kräfte.', 'The O–H bond is strongly polar. The H atom of one OH group is attracted by the O atom of another: a hydrogen bond. It is stronger than van der Waals forces.'),
      };
    }
    case 'solTrend': {
      const right = L('Sie nimmt ab', 'It decreases');
      return {
        kind: k,
        level: 1,
        text: L('Wie ändert sich die Löslichkeit der Alkohole in Wasser mit wachsender Kettenlänge?', 'How does the solubility of alcohols in water change as the chain gets longer?'),
        ...shuffle(r, right, [L('Sie nimmt zu', 'It increases'), L('Sie bleibt gleich', 'It stays the same')]),
        tol: 0,
        solution: L('Sie nimmt ab: Die OH-Gruppe ist hydrophil (wasserfreundlich), die Alkylkette hydrophob. Je länger die Kette, desto stärker überwiegt der wasserabweisende Teil.', 'It decreases: the OH group is hydrophilic (water-loving), the alkyl chain hydrophobic. The longer the chain, the more the water-repelling part dominates.'),
      };
    }
    case 'cls': {
      const fr = pick(r, SETS[0]!.list);
      const right = CLASS_NAME[fr.cls!];
      return {
        kind: k,
        level: 2,
        text: L(`Ist ${fr.name.de} ein primärer, sekundärer oder tertiärer Alkohol?`, `Is ${fr.name.en} a primary, secondary or tertiary alcohol?`),
        ...shuffle(r, right, (['prim', 'sek', 'tert'] as AlcClass[]).filter((c) => c !== fr.cls).map((c) => CLASS_NAME[c])),
        tol: 0,
        show: fr,
        solution: L('Man zählt, an wie viele C-Atome das C-Atom mit der OH-Gruppe gebunden ist: eins → primär, zwei → sekundär, drei → tertiär.', 'Count how many carbon atoms the carbon carrying the OH group is bonded to: one → primary, two → secondary, three → tertiary.'),
      };
    }
    case 'group': {
      const right = L('Hydroxygruppe', 'hydroxyl group');
      return {
        kind: k,
        level: 1,
        text: L('Wie heißt die funktionelle Gruppe –OH der Alkohole?', 'What is the functional group –OH of alcohols called?'),
        ...shuffle(r, right, [L('Hydroxid-Ion', 'hydroxide ion'), L('Carboxygruppe', 'carboxyl group'), L('Methylgruppe', 'methyl group')]),
        tol: 0,
        solution: L('Hydroxygruppe. Sie ist kein Hydroxid-Ion: Alkohole bilden in Wasser keine OH⁻-Ionen und reagieren neutral.', 'Hydroxyl group. It is not a hydroxide ion: alcohols do not form OH⁻ ions in water and are neutral.'),
      };
    }
    case 'molar': {
      const c = pick(r, [1, 2, 3, 4]);
      const M = 12 * c + (2 * c + 2) + 16;
      return {
        kind: k,
        level: 1,
        text: L(`Berechne die molare Masse von ${alkanolName(c).de} (${formulaPlain(c)}). M(C) = 12, M(H) = 1, M(O) = 16 g/mol.`, `Calculate the molar mass of ${alkanolName(c).en} (${formulaPlain(c)}). M(C) = 12, M(H) = 1, M(O) = 16 g/mol.`),
        answer: M,
        tol: 0.02,
        unit: 'g/mol',
        solution: L(`${c} · 12 + ${2 * c + 2} · 1 + 16 = ${M} g/mol.`, `${c} · 12 + ${2 * c + 2} · 1 + 16 = ${M} g/mol.`),
      };
    }
    case 'o2': {
      const c = 2;
      const q = combustion(c);
      return {
        kind: k,
        level: 2,
        text: L('Ergänze die Verbrennung von Ethanol: C₂H₅OH + ? O₂ → 2 CO₂ + 3 H₂O. Wie viele O₂?', 'Complete the combustion of ethanol: C₂H₅OH + ? O₂ → 2 CO₂ + 3 H₂O. How many O₂?'),
        answer: q.o2,
        tol: 0,
        solution: L('Rechts 4 + 3 = 7 O-Atome, links bringt Ethanol schon 1 mit: 6 O-Atome, also 3 O₂.', 'On the right 4 + 3 = 7 O atoms; ethanol already brings 1: 6 O atoms, so 3 O₂.'),
      };
    }
    case 'ohCount': {
      return {
        kind: k,
        level: 1,
        text: L('Wie viele OH-Gruppen hat ein Molekül Glycerin (Propan-1,2,3-triol)?', 'How many OH groups does one molecule of glycerol (propane-1,2,3-triol) have?'),
        answer: 3,
        tol: 0,
        show: SETS[1]!.list[3],
        solution: L('Drei: Die Endung -triol und die Zahlen 1,2,3 zeigen eine OH-Gruppe an jedem C-Atom.', 'Three: the ending -triol and the numbers 1,2,3 show one OH group on each carbon atom.'),
      };
    }
    case 'mix': {
      const right = alkanolName(2);
      return {
        kind: k,
        level: 1,
        text: L('Welcher Alkohol mischt sich in jedem Verhältnis mit Wasser?', 'Which alcohol mixes with water in any proportion?'),
        ...shuffle(r, right, [alkanolName(5), alkanolName(8), alkanolName(10)]),
        tol: 0,
        solution: L('Ethanol: Die kurze Kette stört kaum, die OH-Gruppe bildet Wasserstoffbrücken mit Wasser. Methanol und Propan-1-ol mischen sich ebenso.', 'Ethanol: the short chain hardly interferes and the OH group forms hydrogen bonds with water. Methanol and propan-1-ol mix just as well.'),
      };
    }
    case 'isoCount': {
      return {
        kind: k,
        level: 2,
        text: L('Wie viele Alkohole mit der Formel C₄H₉OH gibt es?', 'How many alcohols with the formula C₄H₉OH are there?'),
        answer: 4,
        tol: 0,
        solution: L('Vier: Butan-1-ol, Butan-2-ol, 2-Methylpropan-1-ol und 2-Methylpropan-2-ol.', 'Four: butan-1-ol, butan-2-ol, 2-methylpropan-1-ol and 2-methylpropan-2-ol.'),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const t = input.trim().replace(/\s/g, '').replace(',', '.').replace(/g\/mol$/i, '');
  if (!t || !/^[-+]?\d*\.?\d+$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: AlcTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.choices) return Math.round(x) === task.answer;
  return Math.abs(x - task.answer) <= Math.max(task.tol * Math.abs(task.answer), 1e-9);
}
