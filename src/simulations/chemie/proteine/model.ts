/**
 * Aminosäuren und Proteine: Säure-Base-Verhalten, Peptidbindung,
 * Strukturebenen, Denaturierung und Nachweise. Reine Rechenlogik.
 */
import { joinThousands } from '../../../sim-core';

type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ---------- Aminosäuren ---------- */

export type AaClass = 'unpolar' | 'polar' | 'sauer' | 'basisch';

export interface AminoAcid {
  id: string;
  name: Loc;
  three: string;
  one: string;
  cls: AaClass;
  /** pKs der α-Carboxygruppe */
  pkaC: number;
  /** pKs der α-Ammoniumgruppe */
  pkaN: number;
  /** Seitenkette: saure (gibt H⁺ ab, wird negativ) oder basische Gruppe */
  side?: { kind: 'acid' | 'base'; pka: number; prot: string; deprot: string };
  /** Rest R (ohne ionisierbare Gruppe bzw. neutrale Form) */
  r: string;
  /** molare Masse in g/mol */
  M: number;
  aromatic?: boolean;
}

export const AMINO: AminoAcid[] = [
  { id: 'gly', name: L('Glycin', 'glycine'), three: 'Gly', one: 'G', cls: 'unpolar', pkaC: 2.34, pkaN: 9.6, r: 'H', M: 75.07 },
  { id: 'ala', name: L('Alanin', 'alanine'), three: 'Ala', one: 'A', cls: 'unpolar', pkaC: 2.34, pkaN: 9.69, r: 'CH₃', M: 89.09 },
  { id: 'val', name: L('Valin', 'valine'), three: 'Val', one: 'V', cls: 'unpolar', pkaC: 2.32, pkaN: 9.62, r: 'CH(CH₃)₂', M: 117.15 },
  { id: 'leu', name: L('Leucin', 'leucine'), three: 'Leu', one: 'L', cls: 'unpolar', pkaC: 2.36, pkaN: 9.6, r: 'CH₂CH(CH₃)₂', M: 131.17 },
  { id: 'phe', name: L('Phenylalanin', 'phenylalanine'), three: 'Phe', one: 'F', cls: 'unpolar', pkaC: 1.83, pkaN: 9.13, r: 'CH₂C₆H₅', M: 165.19, aromatic: true },
  { id: 'ser', name: L('Serin', 'serine'), three: 'Ser', one: 'S', cls: 'polar', pkaC: 2.21, pkaN: 9.15, r: 'CH₂OH', M: 105.09 },
  { id: 'cys', name: L('Cystein', 'cysteine'), three: 'Cys', one: 'C', cls: 'polar', pkaC: 1.96, pkaN: 10.28, side: { kind: 'acid', pka: 8.18, prot: 'CH₂SH', deprot: 'CH₂S⁻' }, r: 'CH₂SH', M: 121.16 },
  { id: 'asp', name: L('Asparaginsäure', 'aspartic acid'), three: 'Asp', one: 'D', cls: 'sauer', pkaC: 1.88, pkaN: 9.6, side: { kind: 'acid', pka: 3.65, prot: 'CH₂COOH', deprot: 'CH₂COO⁻' }, r: 'CH₂COOH', M: 133.1 },
  { id: 'glu', name: L('Glutaminsäure', 'glutamic acid'), three: 'Glu', one: 'E', cls: 'sauer', pkaC: 2.19, pkaN: 9.67, side: { kind: 'acid', pka: 4.25, prot: 'CH₂CH₂COOH', deprot: 'CH₂CH₂COO⁻' }, r: 'CH₂CH₂COOH', M: 147.13 },
  { id: 'lys', name: L('Lysin', 'lysine'), three: 'Lys', one: 'K', cls: 'basisch', pkaC: 2.18, pkaN: 8.95, side: { kind: 'base', pka: 10.53, prot: '(CH₂)₄NH₃⁺', deprot: '(CH₂)₄NH₂' }, r: '(CH₂)₄NH₂', M: 146.19 },
];

export const aaById = (id: string): AminoAcid => AMINO.find((a) => a.id === id) ?? AMINO[0]!;

export const CLASS_NAME: Record<AaClass, Loc> = {
  unpolar: L('unpolare Seitenkette', 'non-polar side chain'),
  polar: L('polare Seitenkette', 'polar side chain'),
  sauer: L('saure Seitenkette', 'acidic side chain'),
  basisch: L('basische Seitenkette', 'basic side chain'),
};

const frac = (ph: number, pka: number) => 1 / (1 + 10 ** (ph - pka)); // Anteil protoniert

/** mittlere Nettoladung bei gegebenem pH */
export function netCharge(a: AminoAcid, ph: number): number {
  let q = frac(ph, a.pkaN) - (1 - frac(ph, a.pkaC));
  if (a.side) q += a.side.kind === 'base' ? frac(ph, a.side.pka) : -(1 - frac(ph, a.side.pka));
  return q;
}

/** isoelektrischer Punkt (Nettoladung 0), Bisektion */
export function isoelectric(a: AminoAcid): number {
  let lo = 0;
  let hi = 14;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (netCharge(a, m) > 0) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

export interface Species {
  nTerm: 'NH₃⁺' | 'NH₂';
  cTerm: 'COOH' | 'COO⁻';
  r: string;
  /** Ladung der überwiegenden Form */
  charge: number;
  /** Kation, Zwitterion, Anion oder neutral (gibt es praktisch nicht) */
  form: 'kation' | 'zwitterion' | 'anion';
}

/** überwiegende Form bei pH (jede Gruppe protoniert, wenn pH < pKs) */
export function species(a: AminoAcid, ph: number): Species {
  const nProt = ph < a.pkaN;
  const cProt = ph < a.pkaC;
  let charge = (nProt ? 1 : 0) - (cProt ? 0 : 1);
  let r = a.r;
  if (a.side) {
    const sProt = ph < a.side.pka;
    r = sProt ? a.side.prot : a.side.deprot;
    if (a.side.kind === 'acid' && !sProt) charge -= 1;
    if (a.side.kind === 'base' && sProt) charge += 1;
  }
  const form = charge > 0 ? 'kation' : charge < 0 ? 'anion' : 'zwitterion';
  return { nTerm: nProt ? 'NH₃⁺' : 'NH₂', cTerm: cProt ? 'COOH' : 'COO⁻', r, charge, form };
}

export const FORM_NAME: Record<Species['form'], Loc> = {
  kation: L('Kation', 'cation'),
  zwitterion: L('Zwitterion', 'zwitterion'),
  anion: L('Anion', 'anion'),
};

/** Wanderung in der Elektrophorese: +1 zur Kathode (−), −1 zur Anode (+), 0 bleibt */
export function migration(a: AminoAcid, ph: number): -1 | 0 | 1 {
  const q = netCharge(a, ph);
  return Math.abs(q) < 0.05 ? 0 : q > 0 ? 1 : -1;
}

/* ---------- Peptide ---------- */

export const M_WATER = 18.02;

export interface Peptide {
  seq: AminoAcid[];
  bonds: number;
  water: number;
  M: number;
  /** Kurzname N → C, z. B. Gly-Ala */
  name: string;
  oneLetter: string;
}

export function peptide(ids: string[]): Peptide {
  const seq = ids.filter((x) => x && x !== 'none').map(aaById);
  const bonds = Math.max(0, seq.length - 1);
  const M = seq.reduce((s, a) => s + a.M, 0) - bonds * M_WATER;
  return { seq, bonds, water: bonds, M, name: seq.map((a) => a.three).join('-'), oneLetter: seq.map((a) => a.one).join('') };
}

/** Zahl möglicher Sequenzen aus k verschiedenen Aminosäuren bei Kettenlänge n */
export const sequences = (n: number, k = 20): number => k ** n;

/* ---------- Strukturebenen ---------- */

export type Level = 'primaer' | 'sekundaer' | 'tertiaer' | 'quartaer';
export const LEVELS: Level[] = ['primaer', 'sekundaer', 'tertiaer', 'quartaer'];

export const LEVEL_INFO: Record<Level, { title: Loc; text: Loc; bonds: Loc }> = {
  primaer: {
    title: L('Primärstruktur', 'Primary structure'),
    text: L('Die Reihenfolge (Sequenz) der Aminosäuren in der Kette, vom N-Ende zum C-Ende. Sie ist in der DNA festgelegt.', 'The order (sequence) of the amino acids in the chain, from the N-terminus to the C-terminus. It is encoded in the DNA.'),
    bonds: L('Peptidbindungen (Atombindungen)', 'peptide bonds (covalent bonds)'),
  },
  sekundaer: {
    title: L('Sekundärstruktur', 'Secondary structure'),
    text: L('Regelmäßige Faltung des Rückgrats: α-Helix (Schraube) und β-Faltblatt (nebeneinanderliegende Stränge).', 'Regular folding of the backbone: α-helix (spiral) and β-sheet (strands lying side by side).'),
    bonds: L('Wasserstoffbrücken zwischen C=O und N–H des Rückgrats', 'hydrogen bonds between C=O and N–H of the backbone'),
  },
  tertiaer: {
    title: L('Tertiärstruktur', 'Tertiary structure'),
    text: L('Die räumliche Gestalt der ganzen Kette. Unpolare Seitenketten liegen innen, polare außen zum Wasser.', 'The three-dimensional shape of the whole chain. Non-polar side chains lie inside, polar ones outside facing the water.'),
    bonds: L('zwischen Seitenketten: Disulfidbrücken, Ionenbindungen, Wasserstoffbrücken, Van-der-Waals-Kräfte', 'between side chains: disulfide bridges, ionic bonds, hydrogen bonds, van der Waals forces'),
  },
  quartaer: {
    title: L('Quartärstruktur', 'Quaternary structure'),
    text: L('Mehrere Ketten (Untereinheiten) lagern sich zusammen. Beispiel Hämoglobin: zwei α- und zwei β-Ketten mit je einer Häm-Gruppe.', 'Several chains (subunits) come together. Example haemoglobin: two α and two β chains, each with a haem group.'),
    bonds: L('dieselben Wechselwirkungen wie in der Tertiärstruktur, zwischen den Ketten', 'the same interactions as in the tertiary structure, between the chains'),
  },
};

/* ---------- Denaturierung ---------- */

export type Interaction = 'ss' | 'ionic' | 'hbond' | 'hydrophob';
export const INTERACTIONS: Interaction[] = ['ss', 'ionic', 'hbond', 'hydrophob'];

export const INTERACTION_NAME: Record<Interaction, Loc> = {
  ss: L('Disulfidbrücke', 'disulfide bridge'),
  ionic: L('Ionenbindung', 'ionic bond'),
  hbond: L('Wasserstoffbrücke', 'hydrogen bond'),
  hydrophob: L('Van-der-Waals-Kräfte (unpolar)', 'van der Waals forces (non-polar)'),
};

export type Agent = 'hitze' | 'saeure' | 'schwermetall' | 'alkohol';

export const AGENTS: Record<Agent, { name: Loc; breaks: Interaction[]; example: Loc }> = {
  hitze: { name: L('Hitze', 'heat'), breaks: ['hbond', 'hydrophob', 'ionic'], example: L('Eiklar wird beim Kochen weiß und fest; Fieber über 42 °C ist lebensgefährlich.', 'Egg white turns white and solid when cooked; fever above 42 °C is life-threatening.') },
  saeure: { name: L('Säure oder Lauge', 'acid or alkali'), breaks: ['ionic', 'hbond'], example: L('Milch gerinnt mit Zitronensaft; Magensäure denaturiert Proteine aus der Nahrung.', 'Milk curdles with lemon juice; stomach acid denatures proteins from food.') },
  schwermetall: { name: L('Schwermetall-Ionen', 'heavy metal ions'), breaks: ['ss', 'ionic'], example: L('Pb²⁺ und Hg²⁺ binden an Schwefel und Carboxylat-Gruppen – darum sind sie giftig.', 'Pb²⁺ and Hg²⁺ bind to sulfur and carboxylate groups – this is why they are toxic.') },
  alkohol: { name: L('Ethanol', 'ethanol'), breaks: ['hydrophob', 'hbond'], example: L('Desinfektionsmittel mit 70 % Ethanol denaturieren die Proteine von Bakterien.', 'Disinfectants with 70 % ethanol denature the proteins of bacteria.') },
};

/** Ist die Wechselwirkung beim Mittel und der Stärke (0…1) noch intakt? */
export function intact(agent: Agent, strength: number, w: Interaction): boolean {
  if (!AGENTS[agent].breaks.includes(w)) return true;
  const order = AGENTS[agent].breaks.indexOf(w);
  return strength < 0.25 + order * 0.2;
}

/** Entfaltungsgrad 0…1 aus dem Anteil gebrochener Wechselwirkungen */
export function unfolding(agent: Agent, strength: number): number {
  const broken = INTERACTIONS.filter((w) => !intact(agent, strength, w)).length;
  return Math.min(1, (broken / 3) * Math.min(1, strength * 1.2));
}

/* ---------- Nachweise ---------- */

export type Sample = 'eiklar' | 'gelatine' | 'glycin' | 'staerke' | 'wasser';
export const SAMPLES: Sample[] = ['eiklar', 'gelatine', 'glycin', 'staerke', 'wasser'];
export const SAMPLE_NAME: Record<Sample, Loc> = {
  eiklar: L('Eiklar', 'egg white'),
  gelatine: L('Gelatine', 'gelatine'),
  glycin: L('Glycin', 'glycine'),
  staerke: L('Stärke', 'starch'),
  wasser: L('Wasser', 'water'),
};

export type Test = 'biuret' | 'xantho' | 'ninhydrin';
export const TESTS: Record<Test, { name: Loc; reagent: Loc; detects: Loc; positive: Loc }> = {
  biuret: { name: L('Biuret-Probe', 'biuret test'), reagent: L('Natronlauge und wenig Kupfersulfat-Lösung', 'sodium hydroxide solution and a little copper sulfate solution'), detects: L('Peptidbindungen (mindestens zwei): Cu²⁺ bildet mit ihnen einen Komplex.', 'peptide bonds (at least two): Cu²⁺ forms a complex with them.'), positive: L('violett', 'violet') },
  xantho: { name: L('Xanthoprotein-Probe', 'xanthoprotein test'), reagent: L('konzentrierte Salpetersäure (Abzug!)', 'concentrated nitric acid (fume hood!)'), detects: L('aromatische Aminosäuren: Der Benzolring wird nitriert.', 'aromatic amino acids: the benzene ring is nitrated.'), positive: L('gelb', 'yellow') },
  ninhydrin: { name: L('Ninhydrin-Probe', 'ninhydrin test'), reagent: L('Ninhydrin-Lösung, erwärmen', 'ninhydrin solution, warm'), detects: L('freie Aminogruppen (Aminosäuren, Peptide, Proteine)', 'free amino groups (amino acids, peptides, proteins)'), positive: L('blauviolett', 'blue-violet') },
};

/** Ergebnis: 'pos', 'weak' oder 'neg' */
export function testResult(test: Test, s: Sample): 'pos' | 'weak' | 'neg' {
  if (s === 'wasser' || s === 'staerke') return 'neg';
  if (test === 'biuret') return s === 'glycin' ? 'neg' : 'pos';
  if (test === 'xantho') return s === 'eiklar' ? 'pos' : s === 'gelatine' ? 'weak' : 'neg';
  return 'pos';
}

/* ---------- Aufgaben ---------- */

export type TaskKind = 'zwitter' | 'pi' | 'charge' | 'bonds' | 'seqCount' | 'mass' | 'primary' | 'helix' | 'ss' | 'denat' | 'biuret' | 'xantho';
export const TASK_KINDS: TaskKind[] = ['zwitter', 'bonds', 'primary', 'biuret', 'denat', 'helix', 'pi', 'charge', 'mass', 'seqCount', 'ss', 'xantho'];

export interface ProTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  solution: Loc;
  /** Abbildung zur Aufgabe; `after`: erst nach der Antwort zeigen (sonst verrät sie die Lösung) */
  show?: { aa: string; ph: number; after?: boolean };
}

const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

const de = (x: number, d: number) => x.toFixed(d).replace('.', ',');
const en = (x: number, d: number) => x.toFixed(d);

export function makeTask(kind: TaskKind, r: () => number): ProTask {
  switch (kind) {
    case 'zwitter': {
      const a = aaById(pick(r, ['gly', 'ala', 'ser', 'val']));
      const x = shuffled(r, L('als Zwitterion', 'as a zwitterion'), [L('als ungeladenes Molekül H₂N–CHR–COOH', 'as an uncharged molecule H₂N–CHR–COOH'), L('als Kation', 'as a cation')]);
      return { kind, level: 1, text: L(`In welcher Form liegt ${a.name.de} in Wasser bei pH 7 überwiegend vor?`, `In which form is ${a.name.en} mainly present in water at pH 7?`), ...x, tol: 0, show: { aa: a.id, ph: 7, after: true }, solution: L('Als Zwitterion: Die Carboxygruppe hat ihr Proton an die Aminogruppe abgegeben (–COO⁻ und –NH₃⁺). Darum sind Aminosäuren salzartige Feststoffe mit hohen Schmelztemperaturen.', 'As a zwitterion: the carboxyl group has passed its proton to the amino group (–COO⁻ and –NH₃⁺). This is why amino acids are salt-like solids with high melting points.') };
    }
    case 'pi': {
      const a = aaById(pick(r, ['gly', 'ala', 'val', 'leu', 'ser']));
      const pi = (a.pkaC + a.pkaN) / 2;
      return { kind, level: 2, text: L(`Berechne den isoelektrischen Punkt von ${a.name.de} (pKs₁ = ${de(a.pkaC, 2)}, pKs₂ = ${de(a.pkaN, 2)}) auf zwei Nachkommastellen.`, `Calculate the isoelectric point of ${a.name.en} (pKa₁ = ${en(a.pkaC, 2)}, pKa₂ = ${en(a.pkaN, 2)}) to two decimal places.`), answer: Math.round(pi * 100) / 100, tol: 0.011, show: { aa: a.id, ph: Math.round(pi * 10) / 10 }, solution: L(`pI = (pKs₁ + pKs₂)/2 = (${de(a.pkaC, 2)} + ${de(a.pkaN, 2)})/2 = ${de(pi, 2)}. Dort liegt fast nur das Zwitterion vor; die Aminosäure wandert im elektrischen Feld nicht.`, `pI = (pKa₁ + pKa₂)/2 = (${en(a.pkaC, 2)} + ${en(a.pkaN, 2)})/2 = ${en(pi, 2)}. There almost only the zwitterion is present; the amino acid does not move in an electric field.`) };
    }
    case 'charge': {
      const c = pick(r, [
        { aa: 'lys', ph: 7, q: 1 },
        { aa: 'asp', ph: 7, q: -1 },
        { aa: 'gly', ph: 1, q: 1 },
        { aa: 'gly', ph: 12, q: -1 },
        { aa: 'glu', ph: 7, q: -1 },
      ]);
      const a = aaById(c.aa);
      return { kind, level: 2, text: L(`Welche Ladung hat ${a.name.de} bei pH ${c.ph} überwiegend? (z. B. 1, 0 oder −1)`, `What is the main charge of ${a.name.en} at pH ${c.ph}? (e.g. 1, 0 or −1)`), answer: c.q, tol: 0, show: { aa: a.id, ph: c.ph }, solution: L(`${c.q > 0 ? '+' : ''}${c.q}: Jede Gruppe ist protoniert, solange der pH-Wert kleiner als ihr pKs-Wert ist. Bei pH ${c.ph}: ${species(a, c.ph).nTerm}, ${species(a, c.ph).cTerm}, Rest ${species(a, c.ph).r}.`, `${c.q > 0 ? '+' : ''}${c.q}: each group is protonated as long as the pH is below its pKa. At pH ${c.ph}: ${species(a, c.ph).nTerm}, ${species(a, c.ph).cTerm}, side chain ${species(a, c.ph).r}.`) };
    }
    case 'bonds': {
      const n = pick(r, [3, 4, 5, 10]);
      return { kind, level: 1, text: L(`Wie viele Peptidbindungen hat ein Peptid aus ${n} Aminosäuren (unverzweigt)?`, `How many peptide bonds does a (linear) peptide made of ${n} amino acids have?`), answer: n - 1, tol: 0, solution: L(`${n - 1}: Jede neue Aminosäure wird mit einer Peptidbindung angehängt; dabei wird je ein Wassermolekül abgespalten (Kondensation).`, `${n - 1}: each new amino acid is attached with one peptide bond, releasing one water molecule (condensation).`) };
    }
    case 'seqCount': {
      const n = pick(r, [2, 3]);
      return { kind, level: 2, text: L(`Wie viele verschiedene Peptide aus ${n} Aminosäuren lassen sich aus den 20 proteinogenen Aminosäuren bilden?`, `How many different peptides of ${n} amino acids can be made from the 20 proteinogenic amino acids?`), answer: sequences(n), tol: 0, solution: L(`20^${n} = ${sequences(n)}: An jeder Stelle kann jede der 20 Aminosäuren stehen, und die Reihenfolge zählt (Gly-Ala ist nicht Ala-Gly).`, `20^${n} = ${sequences(n)}: any of the 20 amino acids can be at each position, and the order matters (Gly-Ala is not Ala-Gly).`) };
    }
    case 'mass': {
      const pair = pick(r, [
        ['gly', 'ala'],
        ['ala', 'ser'],
        ['gly', 'gly'],
        ['phe', 'gly'],
      ]);
      const pp = peptide(pair);
      return { kind, level: 2, text: L(`Berechne die molare Masse des Dipeptids ${pp.name} in g/mol (M(${pp.seq[0]!.three}) = ${de(pp.seq[0]!.M, 2)}, M(${pp.seq[1]!.three}) = ${de(pp.seq[1]!.M, 2)}, M(H₂O) = 18,02).`, `Calculate the molar mass of the dipeptide ${pp.name} in g/mol (M(${pp.seq[0]!.three}) = ${en(pp.seq[0]!.M, 2)}, M(${pp.seq[1]!.three}) = ${en(pp.seq[1]!.M, 2)}, M(H₂O) = 18.02).`), answer: Math.round(pp.M * 100) / 100, tol: 0.05, solution: L(`${de(pp.seq[0]!.M, 2)} + ${de(pp.seq[1]!.M, 2)} − 18,02 = ${de(pp.M, 2)} g/mol: Bei der Kondensation wird ein Wassermolekül abgespalten.`, `${en(pp.seq[0]!.M, 2)} + ${en(pp.seq[1]!.M, 2)} − 18.02 = ${en(pp.M, 2)} g/mol: one water molecule is released in the condensation.`) };
    }
    case 'primary': {
      const x = shuffled(r, L('Primärstruktur', 'primary structure'), [L('Sekundärstruktur', 'secondary structure'), L('Tertiärstruktur', 'tertiary structure'), L('Quartärstruktur', 'quaternary structure')]);
      return { kind, level: 1, text: L('Wie heißt die Reihenfolge der Aminosäuren in einem Protein?', 'What is the order of amino acids in a protein called?'), ...x, tol: 0, solution: L('Primärstruktur. Sie bestimmt, wie sich die Kette faltet.', 'Primary structure. It determines how the chain folds.') };
    }
    case 'helix': {
      const x = shuffled(r, L('Wasserstoffbrücken zwischen C=O- und N–H-Gruppen des Rückgrats', 'hydrogen bonds between C=O and N–H groups of the backbone'), [L('Disulfidbrücken', 'disulfide bridges'), L('Peptidbindungen zwischen den Windungen', 'peptide bonds between the turns')]);
      return { kind, level: 1, text: L('Was hält die α-Helix zusammen?', 'What holds the α-helix together?'), ...x, tol: 0, solution: L('Wasserstoffbrücken: Die C=O-Gruppe einer Aminosäure bildet eine Brücke zur N–H-Gruppe der vierten Aminosäure danach.', 'Hydrogen bonds: the C=O group of one amino acid forms a bond to the N–H group of the fourth amino acid after it.') };
    }
    case 'ss': {
      const x = shuffled(r, L('Cystein', 'cysteine'), [L('Serin', 'serine'), L('Glycin', 'glycine')]);
      return { kind, level: 1, text: L('Zwischen welchen Aminosäuren bilden sich Disulfidbrücken?', 'Between which amino acids do disulfide bridges form?'), ...x, tol: 0, show: { aa: 'cys', ph: 7 }, solution: L('Zwischen zwei Cystein-Resten: Die SH-Gruppen werden zu –S–S– oxidiert. Das ist eine Atombindung und besonders stabil (z. B. in Haaren).', 'Between two cysteine residues: the SH groups are oxidised to –S–S–. This is a covalent bond and particularly stable (e.g. in hair).') };
    }
    case 'denat': {
      const x = shuffled(r, L('die Primärstruktur (Peptidbindungen)', 'the primary structure (peptide bonds)'), [L('die Tertiärstruktur', 'the tertiary structure'), L('die Sekundärstruktur', 'the secondary structure')]);
      return { kind, level: 1, text: L('Was bleibt beim Kochen eines Eies (Denaturierung) erhalten?', 'What remains when an egg is boiled (denaturation)?'), ...x, tol: 0, solution: L('Die Primärstruktur: Hitze bricht Wasserstoffbrücken und andere Wechselwirkungen, aber nicht die Peptidbindungen. Die Kette entfaltet sich und verklumpt.', 'The primary structure: heat breaks hydrogen bonds and other interactions, but not the peptide bonds. The chain unfolds and clumps together.') };
    }
    case 'biuret': {
      const x = shuffled(r, L('Die Lösung bleibt blau.', 'The solution stays blue.'), [L('Die Lösung wird violett.', 'The solution turns violet.'), L('Die Lösung wird gelb.', 'The solution turns yellow.')]);
      return { kind, level: 2, text: L('Man führt die Biuret-Probe mit einer Glycin-Lösung durch. Was beobachtet man?', 'The biuret test is carried out with a glycine solution. What is observed?'), ...x, tol: 0, solution: L('Sie bleibt blau (Farbe der Kupfer-Ionen): Glycin hat keine Peptidbindung. Violett zeigt erst ein Peptid mit mindestens zwei Peptidbindungen.', 'It stays blue (colour of the copper ions): glycine has no peptide bond. Violet only appears with a peptide with at least two peptide bonds.') };
    }
    case 'xantho': {
      const x = shuffled(r, L('aromatische Aminosäuren (Benzolring)', 'aromatic amino acids (benzene ring)'), [L('Peptidbindungen', 'peptide bonds'), L('Disulfidbrücken', 'disulfide bridges')]);
      return { kind, level: 2, text: L('Konzentrierte Salpetersäure färbt Eiklar gelb. Was weist die Xanthoprotein-Probe nach?', 'Concentrated nitric acid turns egg white yellow. What does the xanthoprotein test detect?'), ...x, tol: 0, show: { aa: 'phe', ph: 7 }, solution: L('Aromatische Aminosäuren wie Phenylalanin und Tyrosin: Der Benzolring wird nitriert, Nitroverbindungen sind gelb. Darum färbt Salpetersäure auch die Haut gelb.', 'Aromatic amino acids such as phenylalanine and tyrosine: the benzene ring is nitrated, nitro compounds are yellow. This is why nitric acid also stains skin yellow.') };
    }
  }
}

export function taskFor(qn: number): ProTask {
  const n = Math.max(1, Math.round(qn));
  let seed = (n * 7919 + 59) % 2147483647;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return makeTask(TASK_KINDS[(n - 1) % TASK_KINDS.length]!, r);
}

export function checkTask(t: ProTask, raw: string): boolean | null {
  raw = joinThousands(raw, t.answer);
  const v = Number(raw.trim().replace('−', '-').replace(',', '.'));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}
