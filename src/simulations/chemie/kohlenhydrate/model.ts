/**
 * Kohlenhydrate: Monosaccharide (Fischer und Haworth), Mutarotation,
 * Disaccharide, Polysaccharide und Nachweise. Reine Rechenlogik.
 */

import type { substanceColor } from '../../../sim-core/chem';

type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ---------- Monosaccharide ---------- */

export type SugarId = 'glc' | 'gal' | 'man' | 'fru' | 'rib';
export type Side = 'L' | 'R';

export interface Sugar {
  id: SugarId;
  name: Loc;
  kind: 'aldose' | 'ketose';
  carbons: 5 | 6;
  /** OH-Seite der Stereozentren in der Fischer-Projektion, von oben nach unten */
  sides: Side[];
  ring: 'pyranose' | 'furanose';
  formula: string;
  M: number;
  source: Loc;
}

export const SUGARS: Sugar[] = [
  { id: 'glc', name: L('D-Glucose', 'D-glucose'), kind: 'aldose', carbons: 6, sides: ['R', 'L', 'R', 'R'], ring: 'pyranose', formula: 'C₆H₁₂O₆', M: 180.16, source: L('Traubenzucker, Baustein von Stärke und Cellulose', 'grape sugar, building block of starch and cellulose') },
  { id: 'gal', name: L('D-Galactose', 'D-galactose'), kind: 'aldose', carbons: 6, sides: ['R', 'L', 'L', 'R'], ring: 'pyranose', formula: 'C₆H₁₂O₆', M: 180.16, source: L('Baustein des Milchzuckers', 'building block of milk sugar') },
  { id: 'man', name: L('D-Mannose', 'D-mannose'), kind: 'aldose', carbons: 6, sides: ['L', 'L', 'R', 'R'], ring: 'pyranose', formula: 'C₆H₁₂O₆', M: 180.16, source: L('in Früchten, z. B. Cranberrys', 'in fruit, e.g. cranberries') },
  { id: 'fru', name: L('D-Fructose', 'D-fructose'), kind: 'ketose', carbons: 6, sides: ['L', 'R', 'R'], ring: 'furanose', formula: 'C₆H₁₂O₆', M: 180.16, source: L('Fruchtzucker, Honig, Obst', 'fruit sugar, honey, fruit') },
  { id: 'rib', name: L('D-Ribose', 'D-ribose'), kind: 'aldose', carbons: 5, sides: ['R', 'R', 'R'], ring: 'furanose', formula: 'C₅H₁₀O₅', M: 150.13, source: L('Baustein der RNA und des ATP', 'building block of RNA and ATP') },
];

export const sugarById = (id: string): Sugar => SUGARS.find((s) => s.id === id) ?? SUGARS[0]!;

export const KIND_NAME = (s: Sugar): Loc =>
  s.kind === 'aldose'
    ? s.carbons === 6
      ? L('Aldohexose', 'aldohexose')
      : L('Aldopentose', 'aldopentose')
    : L('Ketohexose', 'ketohexose');

/** Zahl der Stereozentren in der offenen Kette */
export const stereoCenters = (s: Sugar): number => s.sides.length;
/** Zahl der Stereoisomere 2^n */
export const stereoIsomers = (s: Sugar): number => 2 ** stereoCenters(s);

export interface FischerRow {
  /** Nummer des C-Atoms */
  c: number;
  /** Text der Zeile, wenn kein Stereozentrum (CHO, C=O, CH₂OH) */
  label?: string;
  /** Seite der OH-Gruppe bei einem Stereozentrum */
  oh?: Side;
}

/** Zeilen der Fischer-Projektion (offene Kette) */
export function fischerRows(s: Sugar): FischerRow[] {
  const rows: FischerRow[] = [];
  if (s.kind === 'aldose') {
    rows.push({ c: 1, label: 'CHO' });
    s.sides.forEach((oh, i) => rows.push({ c: i + 2, oh }));
  } else {
    rows.push({ c: 1, label: 'CH₂OH' });
    rows.push({ c: 2, label: 'C=O' });
    s.sides.forEach((oh, i) => rows.push({ c: i + 3, oh }));
  }
  rows.push({ c: s.carbons, label: 'CH₂OH' });
  return rows;
}

/** D-Zucker: OH am untersten Stereozentrum rechts */
export const isD = (s: Sugar): boolean => s.sides[s.sides.length - 1] === 'R';

export type Anomer = 'alpha' | 'beta';

export interface RingAtom {
  /** 'O' für den Ring-Sauerstoff, sonst Nummer des C-Atoms */
  label: string;
  up: string | null;
  down: string | null;
  anomeric?: boolean;
}

/**
 * Haworth-Formel (D-Zucker). Reihenfolge der Ringatome: Ring-O, dann im
 * Uhrzeigersinn das anomere C-Atom usw. Regel: In der Fischer-Projektion
 * rechts → im Ring unten. α: anomere OH-Gruppe unten (trans zur CH₂OH-Gruppe
 * am letzten Ring-C), β: oben.
 */
export function haworth(s: Sugar, a: Anomer): RingAtom[] {
  const ohUp = a === 'beta';
  const pos = (oh: Side): { up: string; down: string } => (oh === 'R' ? { up: 'H', down: 'OH' } : { up: 'OH', down: 'H' });
  if (s.kind === 'ketose') {
    // Furanose: O, C2 (anomer), C3, C4, C5
    return [
      { label: 'O', up: null, down: null },
      { label: '2', up: ohUp ? 'OH' : 'CH₂OH', down: ohUp ? 'CH₂OH' : 'OH', anomeric: true },
      { label: '3', ...pos(s.sides[0]!) },
      { label: '4', ...pos(s.sides[1]!) },
      { label: '5', up: 'CH₂OH', down: 'H' },
    ];
  }
  const anom: RingAtom = { label: '1', up: ohUp ? 'OH' : 'H', down: ohUp ? 'H' : 'OH', anomeric: true };
  if (s.carbons === 5) {
    // Furanose: O, C1, C2, C3, C4
    return [{ label: 'O', up: null, down: null }, anom, { label: '2', ...pos(s.sides[0]!) }, { label: '3', ...pos(s.sides[1]!) }, { label: '4', up: 'CH₂OH', down: 'H' }];
  }
  // Pyranose: O, C1, C2, C3, C4, C5
  return [
    { label: 'O', up: null, down: null },
    anom,
    { label: '2', ...pos(s.sides[0]!) },
    { label: '3', ...pos(s.sides[1]!) },
    { label: '4', ...pos(s.sides[2]!) },
    { label: '5', up: 'CH₂OH', down: 'H' },
  ];
}

/** Ring-Name, z. B. α-D-Glucopyranose */
export function ringName(s: Sugar, a: Anomer, lang: 'de' | 'en'): string {
  const stem = { glc: 'Gluco', gal: 'Galacto', man: 'Manno', fru: 'Fructo', rib: 'Ribo' }[s.id];
  const end = s.ring === 'pyranose' ? 'pyranose' : 'furanose';
  const word = `${stem}${end}`;
  return `${a === 'alpha' ? 'α' : 'β'}-D-${lang === 'de' ? word : word.toLowerCase()}`;
}

/* ---------- Mutarotation (Glucose) ---------- */

/** spezifische Drehwinkel in ° (Wasser, 20 °C, Natrium-D-Linie) */
export const ROT_ALPHA = 112.2;
export const ROT_BETA = 18.7;
export const ROT_EQ = 52.7;
/** Anteil β im Gleichgewicht aus den Drehwerten */
export const BETA_EQ = (ROT_ALPHA - ROT_EQ) / (ROT_ALPHA - ROT_BETA);
/** Geschwindigkeitskonstante der Gleichgewichtseinstellung (Modellwert) in 1/min */
export const K_MUT = 0.02;

/** Anteil β nach t Minuten (Start mit reiner α- oder β-Form) */
export function betaShare(start: Anomer, tMin: number): number {
  const b0 = start === 'beta' ? 1 : 0;
  return BETA_EQ + (b0 - BETA_EQ) * Math.exp(-K_MUT * Math.max(0, tMin));
}

/** spezifische Drehung einer α/β-Mischung */
export const rotation = (beta: number): number => (1 - beta) * ROT_ALPHA + beta * ROT_BETA;

/** Halbwertszeit der Einstellung in min */
export const halfLife = (): number => Math.log(2) / K_MUT;

/* ---------- Disaccharide ---------- */

export type DiId = 'mal' | 'cel' | 'lac' | 'sac';

export interface Disaccharide {
  id: DiId;
  name: Loc;
  units: [SugarId, SugarId];
  /** Anomer der ersten Einheit, deren anomeres C die Bindung bildet */
  first: Anomer;
  bond: string;
  reducing: boolean;
  source: Loc;
}

export const M_WATER = 18.02;

export const DISACCHARIDES: Disaccharide[] = [
  { id: 'mal', name: L('Maltose', 'maltose'), units: ['glc', 'glc'], first: 'alpha', bond: 'α-1,4', reducing: true, source: L('Malzzucker: entsteht beim Abbau von Stärke (Keimen, Bierbrauen)', 'malt sugar: formed when starch is broken down (germination, brewing)') },
  { id: 'cel', name: L('Cellobiose', 'cellobiose'), units: ['glc', 'glc'], first: 'beta', bond: 'β-1,4', reducing: true, source: L('Baustein der Cellulose', 'repeating unit of cellulose') },
  { id: 'lac', name: L('Lactose', 'lactose'), units: ['gal', 'glc'], first: 'beta', bond: 'β-1,4', reducing: true, source: L('Milchzucker', 'milk sugar') },
  { id: 'sac', name: L('Saccharose', 'sucrose'), units: ['glc', 'fru'], first: 'alpha', bond: 'α-1,β-2', reducing: false, source: L('Haushaltszucker aus Zuckerrübe und Zuckerrohr', 'table sugar from sugar beet and sugar cane') },
];

export const diById = (id: string): Disaccharide => DISACCHARIDES.find((d) => d.id === id) ?? DISACCHARIDES[0]!;

/** molare Masse eines Di- oder Oligosaccharids aus n Hexosen */
export const oligoMass = (n: number): number => n * 180.16 - (n - 1) * M_WATER;

/* ---------- Polysaccharide ---------- */

export type PolyId = 'amylose' | 'amylopektin' | 'glykogen' | 'cellulose';
export const POLYS: PolyId[] = ['amylose', 'amylopektin', 'glykogen', 'cellulose'];

export const POLY_INFO: Record<PolyId, { name: Loc; bond: Loc; shape: Loc; branch: number; iodine: Loc; role: Loc; iodineColor: Parameters<typeof substanceColor>[0] }> = {
  amylose: {
    name: L('Amylose', 'amylose'),
    bond: L('α-1,4-glycosidisch', 'α-1,4-glycosidic'),
    shape: L('unverzweigt, schraubenförmig (Helix, 6 Glucose je Windung)', 'unbranched, helical (6 glucose units per turn)'),
    branch: 0,
    iodine: L('blauschwarz: Iod lagert sich in die Helix ein', 'blue-black: iodine sits inside the helix'),
    role: L('Speicherstoff der Pflanzen, 20–30 % der Stärke', 'storage in plants, 20–30 % of starch'),
    iodineColor: 'iodineAmylose',
  },
  amylopektin: {
    name: L('Amylopektin', 'amylopectin'),
    bond: L('α-1,4, Verzweigungen α-1,6', 'α-1,4, branches α-1,6'),
    shape: L('verzweigt, etwa alle 20–30 Glucose-Einheiten', 'branched, about every 20–30 glucose units'),
    branch: 25,
    iodine: L('rotviolett: nur kurze Helixstücke', 'red-violet: only short helix sections'),
    role: L('Speicherstoff der Pflanzen, 70–80 % der Stärke', 'storage in plants, 70–80 % of starch'),
    iodineColor: 'iodineAmylopectin',
  },
  glykogen: {
    name: L('Glykogen', 'glycogen'),
    bond: L('α-1,4, Verzweigungen α-1,6', 'α-1,4, branches α-1,6'),
    shape: L('stark verzweigt, etwa alle 8–12 Glucose-Einheiten', 'highly branched, about every 8–12 glucose units'),
    branch: 10,
    iodine: L('rotbraun', 'red-brown'),
    role: L('Speicherstoff bei Tieren und Menschen (Leber, Muskeln)', 'storage in animals and humans (liver, muscles)'),
    iodineColor: 'iodineGlycogen',
  },
  cellulose: {
    name: L('Cellulose', 'cellulose'),
    bond: L('β-1,4-glycosidisch', 'β-1,4-glycosidic'),
    shape: L('unverzweigt, gestreckt; Ketten durch Wasserstoffbrücken zu Fasern verbunden', 'unbranched, straight; chains linked into fibres by hydrogen bonds'),
    branch: 0,
    iodine: L('keine Färbung', 'no colour'),
    role: L('Gerüststoff der Zellwände; für Menschen unverdaulich (Ballaststoff)', 'structural material of cell walls; indigestible for humans (dietary fibre)'),
    iodineColor: 'iodineSolution',
  },
};

/** Zahl der Wassermoleküle bei der Hydrolyse einer unverzweigten Kette aus n Einheiten */
export const hydrolysisWater = (n: number): number => Math.max(0, n - 1);

/* ---------- Nachweise ---------- */

export type Sample = 'glc' | 'fru' | 'sac' | 'mal' | 'staerke';
export const SAMPLES: Sample[] = ['glc', 'fru', 'sac', 'mal', 'staerke'];
export const SAMPLE_NAME: Record<Sample, Loc> = {
  glc: L('Glucose', 'glucose'),
  fru: L('Fructose', 'fructose'),
  sac: L('Saccharose', 'sucrose'),
  mal: L('Maltose', 'maltose'),
  staerke: L('Stärke', 'starch'),
};

export type Test = 'fehling' | 'tollens' | 'iod' | 'god';
export const TEST_IDS: Test[] = ['fehling', 'tollens', 'iod', 'god'];
export const TESTS: Record<Test, { name: Loc; reagent: Loc; detects: Loc; positive: Loc; neg: Parameters<typeof substanceColor>[0] | null; pos: Parameters<typeof substanceColor>[0] }> = {
  fehling: { name: L('Fehling-Probe', 'Fehling’s test'), reagent: L('Fehling I + II, erwärmen', 'Fehling’s I + II, heat'), detects: L('reduzierende Zucker (Kupfer(II) wird zu rotem Kupfer(I)-oxid)', 'reducing sugars (copper(II) is reduced to red copper(I) oxide)'), positive: L('ziegelrot', 'brick red'), neg: 'copperSolution', pos: 'copperOxide' },
  tollens: { name: L('Tollens-Probe', 'Tollens’ test'), reagent: L('ammoniakalische Silbernitratlösung, Wasserbad', 'ammoniacal silver nitrate, water bath'), detects: L('reduzierende Zucker (Silber-Ionen werden zu Silber)', 'reducing sugars (silver ions are reduced to silver)'), positive: L('Silberspiegel', 'silver mirror'), neg: null, pos: 'silver' },
  iod: { name: L('Iod-Stärke-Probe', 'Iodine test'), reagent: L('Iod-Kaliumiodid-Lösung (Lugolsche Lösung)', 'iodine–potassium iodide solution (Lugol’s)'), detects: L('Stärke (Amylose-Helix)', 'starch (amylose helix)'), positive: L('blauschwarz', 'blue-black'), neg: 'iodineSolution', pos: 'iodineAmylose' },
  god: { name: L('Glucose-Teststreifen', 'Glucose test strip'), reagent: L('Enzym Glucoseoxidase (GOD) mit Farbstoff', 'enzyme glucose oxidase (GOD) with dye'), detects: L('nur Glucose (Enzym ist spezifisch)', 'glucose only (the enzyme is specific)'), positive: L('grün', 'green'), neg: 'glucoseStrip', pos: 'glucoseStripPositive' },
};

/** Was in der Probe nach (optionaler) saurer Hydrolyse vorliegt */
export function contents(s: Sample, hydrolysed: boolean): SugarId[] | 'staerke' | 'sac' | 'mal' {
  if (s === 'glc') return ['glc'];
  if (s === 'fru') return ['fru'];
  if (!hydrolysed) return s;
  return s === 'sac' ? ['glc', 'fru'] : ['glc'];
}

export function testResult(test: Test, s: Sample, hydrolysed: boolean): boolean {
  const c = contents(s, hydrolysed);
  if (test === 'iod') return c === 'staerke';
  if (test === 'god') return Array.isArray(c) && c.includes('glc');
  // Fehling, Tollens: reduzierende Zucker; Fructose reagiert über Umlagerung in alkalischer Lösung
  if (Array.isArray(c)) return true;
  return c === 'mal';
}

/* ---------- Aufgaben ---------- */

export type TaskKind = 'aldose' | 'stereo' | 'anomer' | 'mutaEq' | 'mutaRot' | 'mass' | 'reducing' | 'hydro' | 'starchCell' | 'iodine' | 'fructose' | 'bond';
export const TASK_KINDS: TaskKind[] = ['aldose', 'anomer', 'reducing', 'iodine', 'hydro', 'starchCell', 'stereo', 'mass', 'mutaEq', 'fructose', 'mutaRot', 'bond'];

export interface CarbTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  solution: Loc;
  show?: { sugar: SugarId; form: Anomer | 'chain' };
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

export function makeTask(kind: TaskKind, r: () => number): CarbTask {
  switch (kind) {
    case 'aldose': {
      const s = sugarById(pick(r, ['glc', 'fru', 'rib', 'gal']));
      const right = KIND_NAME(s);
      const wrong = [L('Aldohexose', 'aldohexose'), L('Ketohexose', 'ketohexose'), L('Aldopentose', 'aldopentose'), L('Ketopentose', 'ketopentose')].filter((x) => x.de !== right.de).slice(0, 3);
      const x = shuffled(r, right, wrong);
      return { kind, level: 1, text: L(`Wie ordnet man ${s.name.de} ein? (Fischer-Projektion rechts)`, `How is ${s.name.en} classified? (Fischer projection on the right)`), ...x, tol: 0, show: { sugar: s.id, form: 'chain' }, solution: L(`${right.de}: ${s.kind === 'aldose' ? 'Aldehydgruppe (CHO) am C1' : 'Ketogruppe (C=O) am C2'}, ${s.carbons} C-Atome.`, `${right.en}: ${s.kind === 'aldose' ? 'aldehyde group (CHO) at C1' : 'keto group (C=O) at C2'}, ${s.carbons} carbon atoms.`) };
    }
    case 'stereo': {
      const s = sugarById(pick(r, ['glc', 'rib', 'fru']));
      return { kind, level: 2, text: L(`Wie viele Stereoisomere gibt es zur offenkettigen Form von ${s.name.de}? (Zähle die Stereozentren.)`, `How many stereoisomers are there of the open-chain form of ${s.name.en}? (Count the stereocentres.)`), answer: stereoIsomers(s), tol: 0, show: { sugar: s.id, form: 'chain' }, solution: L(`${stereoCenters(s)} Stereozentren, also 2^${stereoCenters(s)} = ${stereoIsomers(s)} Stereoisomere (die Hälfte D-, die Hälfte L-Zucker).`, `${stereoCenters(s)} stereocentres, so 2^${stereoCenters(s)} = ${stereoIsomers(s)} stereoisomers (half D, half L sugars).`) };
    }
    case 'anomer': {
      const a: Anomer = pick(r, ['alpha', 'beta'] as const);
      const x = shuffled(r, L(a === 'alpha' ? 'α-Form' : 'β-Form', a === 'alpha' ? 'α form' : 'β form'), [L(a === 'alpha' ? 'β-Form' : 'α-Form', a === 'alpha' ? 'β form' : 'α form'), L('offenkettige Form', 'open-chain form')]);
      return { kind, level: 1, text: L('Welche Form der Glucose ist rechts gezeichnet?', 'Which form of glucose is drawn on the right?'), ...x, tol: 0, show: { sugar: 'glc', form: a }, solution: L(`${a === 'alpha' ? 'α' : 'β'}-D-Glucopyranose: Die OH-Gruppe am anomeren C1 steht ${a === 'alpha' ? 'unten (auf der anderen Seite als die CH₂OH-Gruppe)' : 'oben (auf derselben Seite wie die CH₂OH-Gruppe)'}.`, `${a === 'alpha' ? 'α' : 'β'}-D-glucopyranose: the OH group at the anomeric C1 points ${a === 'alpha' ? 'down (on the opposite side to the CH₂OH group)' : 'up (on the same side as the CH₂OH group)'}.`) };
    }
    case 'mutaEq': {
      const b = pick(r, [0.5, 0.7, 0.8, 0.25]);
      const rot = rotation(b);
      return { kind, level: 2, text: L(`Eine Glucoselösung enthält ${de(b * 100, 0)} % β- und ${de((1 - b) * 100, 0)} % α-Glucose. Berechne die spezifische Drehung in ° (α: +112,2°, β: +18,7°) auf eine Nachkommastelle.`, `A glucose solution contains ${en(b * 100, 0)} % β- and ${en((1 - b) * 100, 0)} % α-glucose. Calculate the specific rotation in ° (α: +112.2°, β: +18.7°) to one decimal place.`), answer: Math.round(rot * 10) / 10, tol: 0.11, solution: L(`${de(1 - b, 2)} · 112,2° + ${de(b, 2)} · 18,7° = ${de(rot, 1)}°. Die Drehwerte mischen sich wie die Anteile.`, `${en(1 - b, 2)} · 112.2° + ${en(b, 2)} · 18.7° = ${en(rot, 1)}°. The rotations mix like the shares.`) };
    }
    case 'mutaRot': {
      const x = shuffled(r, L('Sie sinkt auf etwa +52,7°, weil sich α- und β-Form ineinander umwandeln.', 'It falls to about +52.7° because the α and β forms convert into each other.'), [L('Sie bleibt bei +112,2°.', 'It stays at +112.2°.'), L('Sie sinkt auf 0°, weil die Glucose zerfällt.', 'It falls to 0° because the glucose decomposes.')]);
      return { kind, level: 2, text: L('Reine α-Glucose wird in Wasser gelöst. Was passiert mit dem Drehwinkel im Polarimeter?', 'Pure α-glucose is dissolved in water. What happens to the angle of rotation in the polarimeter?'), ...x, tol: 0, solution: L('Über die offene Kette (Ring öffnet und schließt sich) entsteht β-Glucose, bis sich ein Gleichgewicht mit 64 % β und 36 % α einstellt: Mutarotation.', 'Via the open chain (the ring opens and closes) β-glucose forms until an equilibrium with 64 % β and 36 % α is reached: mutarotation.') };
    }
    case 'mass': {
      const n = pick(r, [2, 3, 4]);
      const m = oligoMass(n);
      return { kind, level: 2, text: L(`Berechne die molare Masse eines Oligosaccharids aus ${n} Glucose-Einheiten in g/mol (M(Glucose) = 180,16; M(H₂O) = 18,02).`, `Calculate the molar mass of an oligosaccharide made of ${n} glucose units in g/mol (M(glucose) = 180.16; M(H₂O) = 18.02).`), answer: Math.round(m * 100) / 100, tol: 0.05, solution: L(`${n} · 180,16 − ${n - 1} · 18,02 = ${de(m, 2)} g/mol: Für jede glycosidische Bindung wird ein Wassermolekül abgespalten.`, `${n} · 180.16 − ${n - 1} · 18.02 = ${en(m, 2)} g/mol: one water molecule is released for each glycosidic bond.`) };
    }
    case 'reducing': {
      const x = shuffled(r, L('Saccharose', 'sucrose'), [L('Maltose', 'maltose'), L('Lactose', 'lactose'), L('Glucose', 'glucose')]);
      return { kind, level: 1, text: L('Welcher Zucker zeigt keine positive Fehling-Probe?', 'Which sugar does not give a positive Fehling’s test?'), ...x, tol: 0, solution: L('Saccharose: Die anomeren C-Atome von Glucose (C1) und Fructose (C2) bilden gemeinsam die glycosidische Bindung. Kein Ring kann sich öffnen, es gibt keine Aldehydgruppe.', 'Sucrose: the anomeric carbons of glucose (C1) and fructose (C2) together form the glycosidic bond. No ring can open, so there is no aldehyde group.') };
    }
    case 'hydro': {
      const d = diById(pick(r, ['sac', 'lac']));
      const right = d.id === 'sac' ? L('Glucose und Fructose', 'glucose and fructose') : L('Galactose und Glucose', 'galactose and glucose');
      const x = shuffled(r, right, [L('nur Glucose', 'glucose only'), d.id === 'sac' ? L('Galactose und Glucose', 'galactose and glucose') : L('Glucose und Fructose', 'glucose and fructose')]);
      return { kind, level: 1, text: L(`Welche Monosaccharide entstehen bei der Hydrolyse von ${d.name.de}?`, `Which monosaccharides are formed when ${d.name.en} is hydrolysed?`), ...x, tol: 0, solution: L(`${right.de}: Wasser spaltet die glycosidische Bindung (${d.bond}).`, `${right.en}: water splits the glycosidic bond (${d.bond}).`) };
    }
    case 'starchCell': {
      const x = shuffled(r, L('in der Art der glycosidischen Bindung (α-1,4 statt β-1,4)', 'in the type of glycosidic bond (α-1,4 instead of β-1,4)'), [L('in den Bausteinen (Stärke aus Fructose)', 'in the building blocks (starch made of fructose)'), L('in der Zahl der C-Atome je Baustein', 'in the number of carbon atoms per unit')]);
      return { kind, level: 1, text: L('Amylose und Cellulose bestehen beide aus Glucose. Worin unterscheiden sie sich?', 'Amylose and cellulose are both made of glucose. How do they differ?'), ...x, tol: 0, solution: L('Amylose: α-1,4 – die Kette windet sich zur Helix, unsere Enzyme können sie spalten. Cellulose: β-1,4 – gestreckte Ketten, verbunden durch Wasserstoffbrücken, für Menschen unverdaulich.', 'Amylose: α-1,4 – the chain coils into a helix, our enzymes can split it. Cellulose: β-1,4 – straight chains held together by hydrogen bonds, indigestible for humans.') };
    }
    case 'iodine': {
      const x = shuffled(r, L('Sie wird blauschwarz.', 'It turns blue-black.'), [L('Sie wird ziegelrot.', 'It turns brick red.'), L('Sie bleibt gelbbraun.', 'It stays yellow-brown.')]);
      return { kind, level: 1, text: L('Man gibt Iod-Kaliumiodid-Lösung auf eine Kartoffelscheibe. Was beobachtet man?', 'Iodine–potassium iodide solution is dropped onto a potato slice. What is observed?'), ...x, tol: 0, solution: L('Blauschwarz: Iod lagert sich in die Helix der Amylose ein. Das ist der Nachweis für Stärke.', 'Blue-black: iodine sits inside the amylose helix. This is the test for starch.') };
    }
    case 'fructose': {
      const x = shuffled(r, L('Sie ist positiv (ziegelrot).', 'It is positive (brick red).'), [L('Sie ist negativ, weil Fructose keine Aldehydgruppe hat.', 'It is negative because fructose has no aldehyde group.'), L('Sie ist nur nach Hydrolyse positiv.', 'It is only positive after hydrolysis.')]);
      return { kind, level: 2, text: L('Wie fällt die Fehling-Probe mit Fructose aus?', 'What is the result of Fehling’s test with fructose?'), ...x, tol: 0, show: { sugar: 'fru', form: 'chain' }, solution: L('Positiv: In der heißen alkalischen Fehling-Lösung lagert sich Fructose über ein Endiol teilweise in Glucose und Mannose um. Diese Aldosen reduzieren das Kupfer(II).', 'Positive: in the hot alkaline Fehling’s solution, fructose partly rearranges via an enediol into glucose and mannose. These aldoses reduce the copper(II).') };
    }
    case 'bond': {
      const x = shuffled(r, L('α-1,4-glycosidisch', 'α-1,4-glycosidic'), [L('β-1,4-glycosidisch', 'β-1,4-glycosidic'), L('α-1,6-glycosidisch', 'α-1,6-glycosidic')]);
      return { kind, level: 1, text: L('Wie sind die beiden Glucose-Einheiten in der Maltose verknüpft?', 'How are the two glucose units in maltose linked?'), ...x, tol: 0, solution: L('α-1,4: Das anomere C1 der ersten Glucose (α-Form) ist über ein O-Atom mit dem C4 der zweiten verbunden. Das C1 der zweiten Glucose bleibt frei – Maltose reduziert.', 'α-1,4: the anomeric C1 of the first glucose (α form) is linked via an O atom to C4 of the second. C1 of the second glucose stays free – maltose is reducing.') };
    }
  }
}

export function taskFor(qn: number): CarbTask {
  const n = Math.max(1, Math.round(qn));
  let seed = (n * 7919 + 73) % 2147483647;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return makeTask(TASK_KINDS[(n - 1) % TASK_KINDS.length]!, r);
}

export function checkTask(t: CarbTask, raw: string): boolean | null {
  const v = Number(raw.trim().replace('−', '-').replace(',', '.'));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}
