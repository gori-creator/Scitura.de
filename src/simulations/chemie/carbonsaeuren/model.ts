/**
 * Rechenlogik „Carbonsäuren“: homologe Reihe der Alkansäuren (Methansäure bis
 * Decansäure) mit Siede- und Schmelztemperatur, Löslichkeit und pK_S;
 * Säurestärke (pH einer Lösung, Protolysegrad), Einfluss von Chlor-Atomen;
 * Strukturen als Gitter-Koordinaten; Aufgaben.
 *
 * Stoffdaten bei 1013 hPa und 25 °C, gerundet nach CRC Handbook of Chemistry
 * and Physics (97. Aufl.); Löslichkeiten bei etwa 20 °C.
 */

const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

export type El = 'C' | 'O' | 'Cl';
/** Atom: Element, x, y (Gitter, y nach unten), optional Ladung */
export type FAtom = [el: El, x: number, y: number, charge?: number];
export type FBond = [a: number, b: number, order?: 1 | 2];
export interface Frame {
  atoms: FAtom[];
  bonds: FBond[];
  /** Atome der Carboxy- bzw. Carboxylatgruppe (zum Hervorheben) */
  group: number[];
}

export interface AcidData {
  n: number;
  name: Loc;
  trivial?: Loc;
  bp: number;
  mp: number;
  /** Löslichkeit in Wasser in g/L (Infinity = beliebig mischbar) */
  sol: number;
  pKa: number;
  /** Vorkommen oder Verwendung */
  info: Loc;
}

export const SERIES: AcidData[] = [
  { n: 1, name: L('Methansäure', 'methanoic acid'), trivial: L('Ameisensäure', 'formic acid'), bp: 100.8, mp: 8.4, sol: Infinity, pKa: 3.75, info: L('in Ameisen und Brennnesseln; Entkalker', 'in ants and stinging nettles; descaler') },
  { n: 2, name: L('Ethansäure', 'ethanoic acid'), trivial: L('Essigsäure', 'acetic acid'), bp: 118.1, mp: 16.6, sol: Infinity, pKa: 4.75 /* IQB-Formelsammlung */, info: L('Speiseessig (etwa 5 %); reine Säure erstarrt bei 17 °C zu „Eisessig“', 'vinegar (about 5 %); the pure acid freezes at 17 °C (“glacial acetic acid”)') },
  { n: 3, name: L('Propansäure', 'propanoic acid'), trivial: L('Propionsäure', 'propionic acid'), bp: 141.2, mp: -20.7, sol: Infinity, pKa: 4.87, info: L('Konservierungsstoff in Brot (E 280)', 'preservative in bread (E 280)') },
  { n: 4, name: L('Butansäure', 'butanoic acid'), trivial: L('Buttersäure', 'butyric acid'), bp: 163.7, mp: -5.1, sol: Infinity, pKa: 4.82, info: L('riecht nach ranziger Butter und Schweiß', 'smells of rancid butter and sweat') },
  { n: 5, name: L('Pentansäure', 'pentanoic acid'), trivial: L('Valeriansäure', 'valeric acid'), bp: 186.1, mp: -34, sol: 40, pKa: 4.84, info: L('in der Baldrianwurzel; unangenehmer Geruch', 'in valerian root; unpleasant smell') },
  { n: 6, name: L('Hexansäure', 'hexanoic acid'), trivial: L('Capronsäure', 'caproic acid'), bp: 205.8, mp: -3.4, sol: 10.3, pKa: 4.88, info: L('in Ziegenmilch und Kokosfett', 'in goat milk and coconut fat') },
  { n: 7, name: L('Heptansäure', 'heptanoic acid'), bp: 223, mp: -7.5, sol: 2.8, pKa: 4.89, info: L('ölige Flüssigkeit, riecht ranzig', 'oily liquid, rancid smell') },
  { n: 8, name: L('Octansäure', 'octanoic acid'), trivial: L('Caprylsäure', 'caprylic acid'), bp: 239, mp: 16.5, sol: 0.68, pKa: 4.89, info: L('in Kokos- und Palmkernfett', 'in coconut and palm kernel fat') },
  { n: 9, name: L('Nonansäure', 'nonanoic acid'), bp: 254.5, mp: 12.4, sol: 0.28, pKa: 4.96, info: L('Unkrautvernichter (Pelargonsäure)', 'herbicide (pelargonic acid)') },
  { n: 10, name: L('Decansäure', 'decanoic acid'), trivial: L('Caprinsäure', 'capric acid'), bp: 268.7, mp: 31.6, sol: 0.15, pKa: 4.9, info: L('fest bei Raumtemperatur; in Ziegenmilch', 'solid at room temperature; in goat milk') },
];
export const N_MAX = SERIES.length;

/** Siedetemperatur des Alkan-1-ols mit gleicher C-Zahl (zum Vergleich) */
export const ALCOHOL_BP = [64.7, 78.3, 97.2, 117.7, 138, 157, 176, 195, 214, 231];
const ALCOHOL_NAME = ['Methanol', 'Ethanol', 'Propan-1-ol', 'Butan-1-ol', 'Pentan-1-ol', 'Hexan-1-ol', 'Heptan-1-ol', 'Octan-1-ol', 'Nonan-1-ol', 'Decan-1-ol'];
export const alcoholName = (n: number): string => ALCOHOL_NAME[n - 1] ?? '';

export function acid(n: number): AcidData {
  return SERIES[Math.max(1, Math.min(N_MAX, Math.round(n))) - 1]!;
}

/** Summenformel als Halbstrukturformel (CH₃COOH, C₃H₇COOH …) */
export function formula(n: number): string {
  const sub = (k: number) => String(k).split('').map((d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]).join('');
  if (n === 1) return 'HCOOH';
  if (n === 2) return 'CH₃COOH';
  const m = n - 1;
  return `C${sub(m)}H${sub(2 * m + 1)}COOH`;
}

export function molarMass(n: number): number {
  return 12.011 * n + 1.008 * 2 * n + 15.999 * 2;
}

export function miscible(a: AcidData): boolean {
  return !Number.isFinite(a.sol) || a.sol >= 30;
}

/** Strukturgerüst: Kette waagerecht, am letzten C =O nach oben und –OH (bzw. –O⁻) nach rechts */
export function acidFrame(n: number, anion = false, cl = 0): Frame {
  const atoms: FAtom[] = Array.from({ length: n }, (_, i) => ['C', i, 0] as FAtom);
  const bonds: FBond[] = Array.from({ length: n - 1 }, (_, i) => [i, i + 1] as FBond);
  const k = n - 1;
  atoms.push(['O', k, -1]);
  bonds.push([k, atoms.length - 1, 2]);
  const oh = atoms.length;
  atoms.push(['O', n, 0, anion ? -1 : 0]);
  bonds.push([k, oh]);
  // Chlor-Atome am C-Atom neben der Carboxygruppe (nur bei n = 2): links, unten, oben
  const spots: [number, number][] = [[-1, 0], [0, 1], [0, -1]];
  for (let j = 0; j < cl && n >= 2; j++) {
    atoms.push(['Cl', spots[j]![0], spots[j]![1]]);
    bonds.push([0, atoms.length - 1]);
  }
  return { atoms, bonds, group: [k, n, oh] };
}

/**
 * Lage für die Skelettformel: Kette als Zickzack (120°), an jedem Knick und Ende ein
 * C-Atom. Das C der Carboxygruppe liegt oben, =O senkrecht darüber, –OH setzt den
 * Zickzack nach rechts unten fort. Chlor am ersten C: senkrecht nach unten, dann
 * schräg nach oben links, dann nach links (nie gerade gegenüber der Kette).
 */
export function zigzagFrame(f: Frame): Frame {
  const zx = Math.sqrt(3) / 2;
  const n = f.atoms.filter(([el]) => el === 'C').length;
  const k = n - 1;
  const pos = (p: number): [number, number] => [p * zx, (p - k) % 2 === 0 ? -0.5 : 0];
  const deg = (d: number): [number, number] => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)];
  const clDirs = [90, 210, 170];
  let cl = 0;
  const atoms = f.atoms.map(([el, x, y, ch], i): FAtom => {
    if (el === 'C') return ['C', ...pos(x)];
    if (el === 'Cl') {
      const d = deg(clDirs[cl++]!);
      const [px, py] = pos(0);
      return ['Cl', px + d[0], py + d[1]];
    }
    const [px, py] = pos(k);
    // =O (y < 0) senkrecht nach oben, –OH (y = 0) als nächster Zickzack-Schritt
    return (y < 0 ? [el, px, py - 1, ch] : [el, px + zx, py + 0.5, ch]) as FAtom;
  });
  return { ...f, atoms };
}

/** Zahl der H-Atome je Atom (C 4, O 2, Cl 1 minus Bindungen; Ladung bei O) */
export function hCounts(f: Pick<Frame, 'atoms' | 'bonds'>): number[] {
  return f.atoms.map(([el, , , ch], i) => {
    const sum = f.bonds.reduce((s, [a, b, o]) => s + (a === i || b === i ? (o ?? 1) : 0), 0);
    const val = el === 'C' ? 4 : el === 'O' ? 2 + (ch ?? 0) : 1;
    return Math.max(0, val - sum);
  });
}

export function countAtoms(f: Pick<Frame, 'atoms' | 'bonds'>): Record<string, number> {
  const r: Record<string, number> = { C: 0, H: 0, O: 0, Cl: 0 };
  f.atoms.forEach(([el]) => (r[el] = (r[el] ?? 0) + 1));
  r.H = hCounts(f).reduce((s, x) => s + x, 0);
  return r;
}

/* ---------- Säurestärke ---------- */

export interface StrengthItem {
  id: string;
  name: Loc;
  formula: string;
  pKa: number;
  frame: () => Frame;
  anion: () => Frame;
}

export const STRENGTH: StrengthItem[] = [
  { id: 'ameise', name: L('Methansäure', 'methanoic acid'), formula: 'HCOOH', pKa: 3.75, frame: () => acidFrame(1), anion: () => acidFrame(1, true) },
  { id: 'essig', name: L('Essigsäure', 'acetic acid'), formula: 'CH₃COOH', pKa: 4.75 /* IQB-Formelsammlung */, frame: () => acidFrame(2), anion: () => acidFrame(2, true) },
  { id: 'propion', name: L('Propansäure', 'propanoic acid'), formula: 'C₂H₅COOH', pKa: 4.87, frame: () => acidFrame(3), anion: () => acidFrame(3, true) },
  { id: 'cl1', name: L('Chloressigsäure', 'chloroacetic acid'), formula: 'CH₂ClCOOH', pKa: 2.87, frame: () => acidFrame(2, false, 1), anion: () => acidFrame(2, true, 1) },
  { id: 'cl2', name: L('Dichloressigsäure', 'dichloroacetic acid'), formula: 'CHCl₂COOH', pKa: 1.35, frame: () => acidFrame(2, false, 2), anion: () => acidFrame(2, true, 2) },
  { id: 'cl3', name: L('Trichloressigsäure', 'trichloroacetic acid'), formula: 'CCl₃COOH', pKa: 0.66, frame: () => acidFrame(2, false, 3), anion: () => acidFrame(2, true, 3) },
];
export const strengthById = (id: string): StrengthItem => STRENGTH.find((s) => s.id === id) ?? STRENGTH[1]!;

const KW = 1e-14;

/** pH einer Lösung einer einprotonigen Säure (Konzentration c in mol/L), mit Autoprotolyse */
export function acidPH(pKa: number, c: number): number {
  const Ka = 10 ** -pKa;
  // [H₃O⁺] = c·Ka/(Ka + h) + Kw/h, Bisektion in log h
  let lo = -14;
  let hi = 1;
  for (let k = 0; k < 80; k++) {
    const mid = (lo + hi) / 2;
    const h = 10 ** mid;
    const f = h - (c * Ka) / (Ka + h) - KW / h;
    if (f > 0) hi = mid;
    else lo = mid;
  }
  return -(lo + hi) / 2;
}

/** Protolysegrad α: Anteil der Säure-Moleküle, die ihr Proton abgegeben haben */
export function protolysis(pKa: number, pH: number): number {
  const Ka = 10 ** -pKa;
  const h = 10 ** -pH;
  return Ka / (Ka + h);
}

/* ---------- Aufgaben ---------- */

export type TaskKind = 'formula' | 'trivial' | 'bpCompare' | 'reason' | 'sol' | 'molar' | 'phEssig' | 'stronger' | 'clEffect' | 'neutral' | 'magnesium' | 'alpha';
export const TASK_KINDS: TaskKind[] = ['formula', 'trivial', 'bpCompare', 'reason', 'sol', 'molar', 'phEssig', 'stronger', 'clEffect', 'neutral', 'magnesium', 'alpha'];

export interface AcidTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  solution: Loc;
  show?: Frame;
}

const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;
const de = (x: number, d: number) => x.toFixed(d).replace('.', ',').replace('-', '−');

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

export function makeTask(kind: TaskKind, r: () => number): AcidTask {
  switch (kind) {
    case 'formula': {
      const n = pick(r, [3, 4, 5, 6]);
      const a = acid(n);
      return { kind, level: 1, text: L(`Wie viele H-Atome hat ein Molekül ${a.name.de} (${n} C-Atome)?`, `How many H atoms does a molecule of ${a.name.en} (${n} carbon atoms) have?`), answer: 2 * n, tol: 0, solution: L(`${2 * n}: allgemeine Formel CₙH₂ₙO₂, also ${formula(n)}.`, `${2 * n}: general formula CₙH₂ₙO₂, i.e. ${formula(n)}.`) };
    }
    case 'trivial': {
      const a = pick(r, [SERIES[0]!, SERIES[1]!, SERIES[3]!]);
      const s = shuffled(r, a.name, SERIES.filter((x) => x !== a).slice(0, 3).filter((x) => x.n !== a.n).slice(0, 2).map((x) => x.name));
      return { kind, level: 1, text: L(`Welcher systematische Name gehört zu ${a.trivial!.de}?`, `Which systematic name belongs to ${a.trivial!.en}?`), ...s, tol: 0, show: acidFrame(a.n), solution: L(`${a.name.de}: ${a.n} C-Atom${a.n > 1 ? 'e' : ''}, ${a.info.de}.`, `${a.name.en}: ${a.n} carbon atom${a.n > 1 ? 's' : ''}, ${a.info.en}.`) };
    }
    case 'bpCompare': {
      const n = pick(r, [2, 3, 4]);
      const a = acid(n);
      const s = shuffled(r, a.name, [L(alcoholName(n), alcoholName(n)), L('beide gleich', 'both the same')]);
      return { kind, level: 1, text: L(`Was siedet höher: ${a.name.de} oder ${alcoholName(n)}?`, `Which boils at a higher temperature: ${a.name.en} or ${alcoholName(n)}?`), ...s, tol: 0, show: acidFrame(n), solution: L(`${a.name.de} (${de(a.bp, 1)} °C gegenüber ${de(ALCOHOL_BP[n - 1]!, 1)} °C): Je zwei Säure-Moleküle bilden über zwei Wasserstoffbrücken ein Doppelmolekül.`, `${a.name.en} (${a.bp} °C compared with ${ALCOHOL_BP[n - 1]} °C): pairs of acid molecules form a double molecule through two hydrogen bonds.`) };
    }
    case 'reason': {
      const s = shuffled(r, L('Doppelmoleküle durch zwei Wasserstoffbrücken', 'double molecules held by two hydrogen bonds'), [L('Ionenbindungen zwischen den Molekülen', 'ionic bonds between the molecules'), L('größere Moleküle als Alkane', 'larger molecules than alkanes')]);
      return { kind, level: 2, text: L('Warum sieden Carbonsäuren höher als Alkohole mit gleicher C-Zahl?', 'Why do carboxylic acids boil higher than alcohols with the same number of carbon atoms?'), ...s, tol: 0, solution: L('Die Carboxygruppe enthält eine C=O- und eine O–H-Gruppe. Zwei Moleküle bilden so zwei Wasserstoffbrücken zueinander (Dimer); diese müssen beim Sieden überwunden werden.', 'The carboxy group contains a C=O and an O–H group. Two molecules thus form two hydrogen bonds to each other (dimer), which have to be overcome on boiling.') };
    }
    case 'sol': {
      const s = shuffled(r, L('Ethansäure', 'ethanoic acid'), [L('Hexansäure', 'hexanoic acid'), L('Decansäure', 'decanoic acid')]);
      return { kind, level: 1, text: L('Welche Säure ist am besten in Wasser löslich?', 'Which acid is the most soluble in water?'), ...s, tol: 0, solution: L('Ethansäure ist beliebig mischbar. Je länger der unpolare Rest, desto schlechter löst sich die Säure in Wasser.', 'Ethanoic acid is miscible in all proportions. The longer the non-polar part, the less soluble the acid is in water.') };
    }
    case 'molar': {
      const n = pick(r, [1, 2, 3, 4]);
      const M = molarMass(n);
      return { kind, level: 1, text: L(`Berechne die molare Masse von ${acid(n).name.de} in g/mol (C 12,0; H 1,0; O 16,0).`, `Calculate the molar mass of ${acid(n).name.en} in g/mol (C 12.0; H 1.0; O 16.0).`), answer: 12 * n + 2 * n + 32, tol: 0.6, show: acidFrame(n), solution: L(`${12 * n + 2 * n + 32} g/mol (genauer ${de(M, 2)} g/mol).`, `${12 * n + 2 * n + 32} g/mol (more precisely ${M.toFixed(2)} g/mol).`) };
    }
    case 'phEssig': {
      const c = pick(r, [0.1, 1, 0.01]);
      const pH = acidPH(4.75, c);
      return { kind, level: 2, text: L(`Welchen pH-Wert hat Essigsäure mit c = ${de(c, c < 0.1 ? 2 : 1)} mol/L (pK_S = 4,75)? Auf eine Stelle nach dem Komma.`, `What is the pH of acetic acid with c = ${c} mol/L (pKa = 4.75)? To one decimal place.`), answer: Math.round(pH * 10) / 10, tol: 0.1, solution: L(`pH ≈ ½ · (pK_S − lg c) = ${de(pH, 1)}. Nur ein kleiner Teil der Moleküle gibt sein Proton ab.`, `pH ≈ ½ · (pKa − lg c) = ${pH.toFixed(1)}. Only a small fraction of the molecules releases its proton.`) };
    }
    case 'stronger': {
      const pair = pick(r, [['ameise', 'essig'], ['essig', 'cl1'], ['cl2', 'cl1']] as const);
      const a = strengthById(pair[0]);
      const b = strengthById(pair[1]);
      const st = a.pKa < b.pKa ? a : b;
      const s = shuffled(r, st.name, [(st === a ? b : a).name, L('beide gleich stark', 'equally strong')]);
      return { kind, level: 1, text: L(`Welche Säure ist stärker: ${a.name.de} (pK_S ${de(a.pKa, 2)}) oder ${b.name.de} (pK_S ${de(b.pKa, 2)})?`, `Which acid is stronger: ${a.name.en} (pKa ${a.pKa}) or ${b.name.en} (pKa ${b.pKa})?`), ...s, tol: 0, solution: L(`${st.name.de}: Kleinerer pK_S-Wert bedeutet stärkere Säure.`, `${st.name.en}: a smaller pKa means a stronger acid.`) };
    }
    case 'clEffect': {
      const s = shuffled(r, L('Das Cl-Atom zieht Elektronen an und schwächt die O–H-Bindung.', 'The Cl atom withdraws electrons and weakens the O–H bond.'), [L('Das Cl-Atom gibt selbst ein Proton ab.', 'The Cl atom releases a proton itself.'), L('Das Molekül wird dadurch kleiner.', 'This makes the molecule smaller.')]);
      return { kind, level: 2, text: L('Warum ist Chloressigsäure stärker als Essigsäure?', 'Why is chloroacetic acid stronger than acetic acid?'), ...s, tol: 0, show: acidFrame(2, false, 1), solution: L('Chlor ist sehr elektronegativ (−I-Effekt). Es zieht Elektronendichte von der Carboxygruppe ab; das Proton löst sich leichter, und das Anion wird stabilisiert.', 'Chlorine is very electronegative (−I effect). It draws electron density from the carboxy group; the proton is released more easily and the anion is stabilised.') };
    }
    case 'neutral': {
      const v = pick(r, [10, 20, 25]);
      const c = 0.1;
      return { kind, level: 2, text: L(`Wie viel mL Natronlauge (c = 0,1 mol/L) braucht man, um ${v} mL Essigsäure (c = 0,1 mol/L) zu neutralisieren?`, `How many mL of sodium hydroxide solution (c = 0.1 mol/L) are needed to neutralise ${v} mL of acetic acid (c = 0.1 mol/L)?`), answer: v, tol: 0.1, solution: L(`${v} mL: CH₃COOH + NaOH → CH₃COONa + H₂O, Stoffmengen 1 : 1 (n = ${de(c * v, 1)} mmol).`, `${v} mL: CH₃COOH + NaOH → CH₃COONa + H₂O, amounts 1 : 1 (n = ${(c * v).toFixed(1)} mmol).`) };
    }
    case 'magnesium': {
      const s = shuffled(r, L('Wasserstoff', 'hydrogen'), [L('Sauerstoff', 'oxygen'), L('Kohlenstoffdioxid', 'carbon dioxide')]);
      return { kind, level: 1, text: L('Magnesium wird in Essigsäure gegeben. Welches Gas entsteht?', 'Magnesium is added to acetic acid. Which gas is formed?'), ...s, tol: 0, solution: L('Wasserstoff: Mg + 2 CH₃COOH → Mg(CH₃COO)₂ + H₂. Es entsteht das Salz Magnesiumacetat.', 'Hydrogen: Mg + 2 CH₃COOH → Mg(CH₃COO)₂ + H₂. The salt magnesium acetate is formed.') };
    }
    case 'alpha': {
      const c = pick(r, [0.1, 0.01]);
      const pH = acidPH(4.75, c);
      const a = protolysis(4.75, pH) * 100;
      return { kind, level: 2, text: L(`Wie viel Prozent der Essigsäure-Moleküle haben bei c = ${de(c, 2)} mol/L ihr Proton abgegeben (pH = ${de(pH, 2)})? Auf eine Stelle nach dem Komma.`, `What percentage of the acetic acid molecules have released their proton at c = ${c} mol/L (pH = ${pH.toFixed(2)})? To one decimal place.`), answer: Math.round(a * 10) / 10, tol: 0.15, solution: L(`α = [H₃O⁺] / c = 10^(−${de(pH, 2)}) / ${de(c, 2)} ≈ ${de(a, 1)} %.`, `α = [H₃O⁺] / c = 10^(−${pH.toFixed(2)}) / ${c} ≈ ${a.toFixed(1)} %.`) };
    }
  }
}

/** Aufgabe Nr. qn: Art reihum, Zahlen aus einem festen Zufallsstrom */
export function taskFor(qn: number): AcidTask {
  const n = Math.max(1, Math.round(qn));
  let seed = (n * 7919 + 17) % 2147483647;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return makeTask(TASK_KINDS[(n - 1) % TASK_KINDS.length]!, r);
}

export function checkTask(t: AcidTask, raw: string): boolean | null {
  const v = Number(raw.trim().replace('−', '-').replace(',', '.'));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}
