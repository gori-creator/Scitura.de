/**
 * Fette: Triglyceride aus Glycerin und Fettsäuren, Schmelztemperaturen,
 * Iodzahl, Verseifung und Fetthärtung. Reine Rechenlogik.
 */

type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ---------- Fettsäuren ---------- */

export interface FattyAcid {
  id: string;
  name: Loc;
  /** Zahl der C-Atome */
  c: number;
  /** Lage der cis-Doppelbindungen, gezählt ab dem Carboxy-C (Δ-Zählung) */
  db: number[];
  /** Schmelztemperatur in °C (Richtwert) */
  mp: number;
  source: Loc;
}

export const ACIDS: FattyAcid[] = [
  { id: 'lau', name: L('Laurinsäure', 'lauric acid'), c: 12, db: [], mp: 44, source: L('Kokosfett', 'coconut fat') },
  { id: 'myr', name: L('Myristinsäure', 'myristic acid'), c: 14, db: [], mp: 54, source: L('Muskatbutter, Kokosfett', 'nutmeg butter, coconut fat') },
  { id: 'pal', name: L('Palmitinsäure', 'palmitic acid'), c: 16, db: [], mp: 63, source: L('Palmöl, Butter, Schmalz', 'palm oil, butter, lard') },
  { id: 'ste', name: L('Stearinsäure', 'stearic acid'), c: 18, db: [], mp: 70, source: L('Talg, Kakaobutter', 'tallow, cocoa butter') },
  { id: 'ole', name: L('Ölsäure', 'oleic acid'), c: 18, db: [9], mp: 13, source: L('Olivenöl, Rapsöl', 'olive oil, rapeseed oil') },
  { id: 'lin', name: L('Linolsäure', 'linoleic acid'), c: 18, db: [9, 12], mp: -5, source: L('Sonnenblumenöl (essenziell, ω-6)', 'sunflower oil (essential, ω-6)') },
  { id: 'aln', name: L('Linolensäure', 'linolenic acid'), c: 18, db: [9, 12, 15], mp: -11, source: L('Leinöl, Rapsöl (essenziell, ω-3)', 'linseed oil, rapeseed oil (essential, ω-3)') },
];

export const acidById = (id: string): FattyAcid => ACIDS.find((a) => a.id === id) ?? ACIDS[0]!;

const M_C = 12.011;
const M_H = 1.008;
const M_O = 15.999;
export const M_WATER = 18.015;
export const M_GLYCEROL = 92.094;
export const M_KOH = 56.106;
export const M_I2 = 253.81;

/** Hydrogen-Zahl einer Fettsäure C_nH_(2n−2d)O₂ */
export const hydrogens = (a: FattyAcid): number => 2 * a.c - 2 * a.db.length;
export const acidFormula = (a: FattyAcid): string => `C${sub(a.c)}H${sub(hydrogens(a))}O₂`;
export const acidMass = (a: FattyAcid): number => a.c * M_C + hydrogens(a) * M_H + 2 * M_O;
export const shorthand = (a: FattyAcid): string => `C${a.c}:${a.db.length}`;
/** ω-Zählung: Lage der letzten Doppelbindung vom Kettenende */
export const omega = (a: FattyAcid): number | null => (a.db.length ? a.c - a.db[a.db.length - 1]! : null);

function sub(n: number): string {
  const d = '₀₁₂₃₄₅₆₇₈₉';
  return String(n)
    .split('')
    .map((ch) => d[Number(ch)]!)
    .join('');
}

/* ---------- Triglyceride ---------- */

export interface Triglyceride {
  acids: FattyAcid[];
  M: number;
  formula: string;
  doubleBonds: number;
  /** Iodzahl: g Iod, die 100 g Fett addieren */
  iodine: number;
  /** Verseifungszahl: mg KOH je g Fett */
  saponification: number;
}

export function triglyceride(ids: string[]): Triglyceride {
  const acids = ids.map(acidById);
  const C = 3 + acids.reduce((s, a) => s + a.c, 0);
  const H = 8 + acids.reduce((s, a) => s + hydrogens(a), 0) - 6;
  const M = M_GLYCEROL + acids.reduce((s, a) => s + acidMass(a), 0) - 3 * M_WATER;
  const doubleBonds = acids.reduce((s, a) => s + a.db.length, 0);
  return {
    acids,
    M,
    formula: `C${sub(C)}H${sub(H)}O₆`,
    doubleBonds,
    iodine: (doubleBonds * M_I2 * 100) / M,
    saponification: (3 * M_KOH * 1000) / M,
  };
}

/* ---------- Fette im Alltag ---------- */

export type FatId = 'kokos' | 'butter' | 'schmalz' | 'oliven' | 'sonnenblume' | 'lein';
export const FATS: FatId[] = ['kokos', 'butter', 'schmalz', 'oliven', 'sonnenblume', 'lein'];

/** Richtwerte: Anteile gesättigt / einfach ungesättigt / mehrfach ungesättigt in %, Schmelzbereich, Iodzahl */
export const FAT_INFO: Record<FatId, { name: Loc; sat: number; mono: number; poly: number; melt: [number, number]; iodine: number; color: string }> = {
  kokos: { name: L('Kokosfett', 'coconut fat'), sat: 90, mono: 7, poly: 2, melt: [23, 26], iodine: 9, color: '#f4f1e6' },
  butter: { name: L('Butter', 'butter'), sat: 64, mono: 28, poly: 4, melt: [28, 38], iodine: 32, color: '#f2dc8a' },
  schmalz: { name: L('Schweineschmalz', 'lard'), sat: 40, mono: 46, poly: 11, melt: [30, 40], iodine: 60, color: '#f3ede0' },
  oliven: { name: L('Olivenöl', 'olive oil'), sat: 15, mono: 73, poly: 11, melt: [-6, 0], iodine: 82, color: '#b8b23a' },
  sonnenblume: { name: L('Sonnenblumenöl', 'sunflower oil'), sat: 11, mono: 23, poly: 63, melt: [-18, -16], iodine: 130, color: '#e6c84a' },
  lein: { name: L('Leinöl', 'linseed oil'), sat: 9, mono: 18, poly: 72, melt: [-24, -18], iodine: 180, color: '#c9a032' },
};

export type State = 'fest' | 'weich' | 'fluessig';

/** Zustand eines Fetts bei der Temperatur T (Fette schmelzen in einem Bereich) */
export function fatState(f: FatId, T: number): State {
  const [a, b] = FAT_INFO[f].melt;
  return T < a ? 'fest' : T > b ? 'fluessig' : 'weich';
}

/* ---------- Verseifung ---------- */

/** Stoffmengen bei der Verseifung von m Gramm Fett mit Natronlauge (Umsatz u von 0 bis 1) */
export function saponify(t: Triglyceride, mass: number, u: number): { nFat: number; nNaOH: number; nSoap: number; nGlycerol: number } {
  const nFat = mass / t.M;
  const x = Math.max(0, Math.min(1, u)) * nFat;
  return { nFat: nFat - x, nNaOH: 3 * x, nSoap: 3 * x, nGlycerol: x };
}

/* ---------- Fetthärtung ---------- */

/** Iodzahl nach Härtung: Anteil h der Doppelbindungen ist hydriert */
export const hardenedIodine = (iodine0: number, h: number): number => iodine0 * (1 - Math.max(0, Math.min(1, h)));

/** Masse Wasserstoff in g, um 100 g Fett mit Iodzahl IZ vollständig zu härten */
export const hydrogenFor = (iodine: number): number => (iodine / M_I2) * 2 * M_H;

/**
 * Konsistenz eines gehärteten Öls (Modell): Schmelzbereich steigt mit sinkender
 * Iodzahl ungefähr linear vom Öl zum vollständig gehärteten Fett (etwa 60 °C).
 */
export function hardenedMelt(f: FatId, h: number): number {
  const m0 = (FAT_INFO[f].melt[0] + FAT_INFO[f].melt[1]) / 2;
  const hh = Math.max(0, Math.min(1, h));
  return m0 + (60 - m0) * hh;
}

/** Bromwasser (fest dosiert, 1 mmol Br₂) wird von 1 g Fett entfärbt, wenn genügend Doppelbindungen da sind */
export function bromineLeft(iodine: number, grams = 1, mmolBr2 = 1): number {
  const mmolDb = ((iodine / 100) * grams * 1000) / M_I2;
  return Math.max(0, mmolBr2 - mmolDb) / mmolBr2;
}

/* ---------- Aufgaben ---------- */

export type TaskKind = 'ester' | 'glycerol' | 'mass' | 'iodine' | 'liquid' | 'soap' | 'sapNo' | 'kink' | 'omega' | 'harden' | 'bromine' | 'essential';
export const TASK_KINDS: TaskKind[] = ['glycerol', 'ester', 'liquid', 'soap', 'kink', 'bromine', 'mass', 'iodine', 'harden', 'sapNo', 'omega', 'essential'];

export interface FatTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  solution: Loc;
  show?: string[];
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

export function makeTask(kind: TaskKind, r: () => number): FatTask {
  switch (kind) {
    case 'glycerol': {
      const x = shuffled(r, L('Glycerin (Propan-1,2,3-triol)', 'glycerol (propane-1,2,3-triol)'), [L('Ethanol', 'ethanol'), L('Glucose', 'glucose'), L('Ethan-1,2-diol', 'ethane-1,2-diol')]);
      return { kind, level: 1, text: L('Welcher Alkohol ist in jedem Fettmolekül mit drei Fettsäuren verestert?', 'Which alcohol is esterified with three fatty acids in every fat molecule?'), ...x, tol: 0, show: ['pal', 'ole', 'pal'], solution: L('Glycerin: ein dreiwertiger Alkohol mit drei OH-Gruppen. Fette sind Triester (Triglyceride).', 'Glycerol: a triol with three OH groups. Fats are triesters (triglycerides).') };
    }
    case 'ester': {
      return { kind, level: 1, text: L('Wie viele Esterbindungen enthält ein Fettmolekül (Triglycerid)?', 'How many ester bonds does a fat molecule (triglyceride) contain?'), answer: 3, tol: 0, show: ['ste', 'ste', 'ste'], solution: L('3: Jede der drei OH-Gruppen des Glycerins ist mit einer Fettsäure verestert. Dabei entstehen drei Moleküle Wasser.', '3: each of the three OH groups of glycerol is esterified with a fatty acid, releasing three water molecules.') };
    }
    case 'liquid': {
      const x = shuffled(r, L('Sonnenblumenöl', 'sunflower oil'), [L('Kokosfett', 'coconut fat'), L('Butter', 'butter'), L('Schweineschmalz', 'lard')]);
      return { kind, level: 1, text: L('Welches Fett ist bei 20 °C flüssig?', 'Which fat is liquid at 20 °C?'), ...x, tol: 0, solution: L('Sonnenblumenöl: Es enthält vor allem mehrfach ungesättigte Fettsäuren. Ihre Knicke an den cis-Doppelbindungen verhindern eine dichte Packung, die Anziehung ist schwächer.', 'Sunflower oil: it contains mainly polyunsaturated fatty acids. Their kinks at the cis double bonds prevent close packing, so the attraction is weaker.') };
    }
    case 'soap': {
      const x = shuffled(r, L('Glycerin und Seife (Natriumsalze der Fettsäuren)', 'glycerol and soap (sodium salts of the fatty acids)'), [L('Glycerin und Fettsäuren', 'glycerol and fatty acids'), L('Wasser und Seife', 'water and soap')]);
      return { kind, level: 1, text: L('Was entsteht, wenn man Fett mit Natronlauge kocht?', 'What forms when fat is boiled with sodium hydroxide solution?'), ...x, tol: 0, solution: L('Glycerin und Seife: Die Lauge spaltet die Esterbindungen (Verseifung). Die Fettsäuren liegen als Natriumsalze vor.', 'Glycerol and soap: the alkali splits the ester bonds (saponification). The fatty acids are present as sodium salts.') };
    }
    case 'kink': {
      const x = shuffled(r, L('Die cis-Doppelbindung knickt die Kette; die Moleküle lassen sich nicht dicht packen.', 'The cis double bond kinks the chain; the molecules cannot pack closely.'), [L('Ölsäure ist kürzer als Stearinsäure.', 'Oleic acid is shorter than stearic acid.'), L('Ölsäure bildet Wasserstoffbrücken.', 'Oleic acid forms hydrogen bonds.')]);
      return { kind, level: 2, text: L('Stearinsäure schmilzt bei 70 °C, Ölsäure bei 13 °C – beide haben 18 C-Atome. Warum?', 'Stearic acid melts at 70 °C, oleic acid at 13 °C – both have 18 carbon atoms. Why?'), ...x, tol: 0, solution: L('Der Knick an der cis-Doppelbindung verhindert, dass sich die Ketten eng aneinanderlegen. Die London-Kräfte sind schwächer, die Schmelztemperatur sinkt.', 'The kink at the cis double bond stops the chains lying close together. The London forces are weaker and the melting point falls.') };
    }
    case 'bromine': {
      const x = shuffled(r, L('Olivenöl', 'olive oil'), [L('Kokosfett', 'coconut fat'), L('Tristearin', 'tristearin')]);
      return { kind, level: 1, text: L('Mit welchem Fett wird Bromwasser am schnellsten entfärbt?', 'Which fat decolourises bromine water fastest?'), ...x, tol: 0, solution: L('Olivenöl: Es enthält viele C=C-Doppelbindungen (Ölsäure). Brom addiert an die Doppelbindung, die braune Farbe verschwindet.', 'Olive oil: it contains many C=C double bonds (oleic acid). Bromine adds to the double bond and the brown colour disappears.') };
    }
    case 'mass': {
      const id = pick(r, ['ste', 'pal', 'ole']);
      const t = triglyceride([id, id, id]);
      const a = acidById(id);
      return { kind, level: 2, text: L(`Berechne die molare Masse des Fetts aus Glycerin und dreimal ${a.name.de} in g/mol (M(Glycerin) = 92,09; M(${a.name.de}) = ${de(acidMass(a), 2)}; M(H₂O) = 18,02).`, `Calculate the molar mass of the fat made of glycerol and three ${a.name.en} in g/mol (M(glycerol) = 92.09; M(${a.name.en}) = ${en(acidMass(a), 2)}; M(H₂O) = 18.02).`), answer: Math.round(t.M * 10) / 10, tol: 0.3, show: [id, id, id], solution: L(`92,09 + 3 · ${de(acidMass(a), 2)} − 3 · 18,02 = ${de(t.M, 1)} g/mol.`, `92.09 + 3 · ${en(acidMass(a), 2)} − 3 · 18.02 = ${en(t.M, 1)} g/mol.`) };
    }
    case 'iodine': {
      const t = triglyceride(['ole', 'ole', 'ole']);
      return { kind, level: 2, text: L(`Triolein (M = ${de(t.M, 1)} g/mol) hat drei C=C-Doppelbindungen. Berechne die Iodzahl (g Iod je 100 g Fett; M(I₂) = 253,8 g/mol) auf ganze Zahlen.`, `Triolein (M = ${en(t.M, 1)} g/mol) has three C=C double bonds. Calculate the iodine value (g iodine per 100 g fat; M(I₂) = 253.8 g/mol) to whole numbers.`), answer: Math.round(t.iodine), tol: 1, show: ['ole', 'ole', 'ole'], solution: L(`100 g sind ${de(100 / t.M, 4)} mol Fett; sie addieren 3 · ${de(100 / t.M, 4)} mol I₂ = ${de((300 / t.M) * M_I2, 1)} g. Iodzahl ≈ ${Math.round(t.iodine)}.`, `100 g is ${en(100 / t.M, 4)} mol of fat; it adds 3 · ${en(100 / t.M, 4)} mol I₂ = ${en((300 / t.M) * M_I2, 1)} g. Iodine value ≈ ${Math.round(t.iodine)}.`) };
    }
    case 'harden': {
      const x = shuffled(r, L('Wasserstoff wird an C=C-Doppelbindungen addiert; das Fett wird fester.', 'Hydrogen is added to C=C double bonds; the fat becomes firmer.'), [L('Wasser wird abgespalten; das Fett wird flüssiger.', 'Water is removed; the fat becomes more liquid.'), L('Die Esterbindungen werden gespalten.', 'The ester bonds are split.')]);
      return { kind, level: 1, text: L('Was passiert bei der Fetthärtung (z. B. für Margarine)?', 'What happens when fat is hardened (e.g. for margarine)?'), ...x, tol: 0, solution: L('Mit einem Nickel-Katalysator wird Wasserstoff an Doppelbindungen addiert. Die Ketten werden gerade, die Iodzahl sinkt, die Schmelztemperatur steigt. Nebenbei können trans-Fettsäuren entstehen.', 'With a nickel catalyst, hydrogen is added to double bonds. The chains straighten, the iodine value falls and the melting point rises. Trans fatty acids can form as a side product.') };
    }
    case 'sapNo': {
      const t = triglyceride(['ste', 'ste', 'ste']);
      return { kind, level: 2, text: L(`Berechne die Verseifungszahl von Tristearin (M = ${de(t.M, 1)} g/mol): mg KOH, die 1 g Fett verseifen (M(KOH) = 56,11 g/mol), auf ganze Zahlen.`, `Calculate the saponification value of tristearin (M = ${en(t.M, 1)} g/mol): mg KOH needed to saponify 1 g fat (M(KOH) = 56.11 g/mol), to whole numbers.`), answer: Math.round(t.saponification), tol: 1, solution: L(`1 g = ${de(1000 / t.M, 3)} mmol Fett; es braucht dreimal so viel KOH: ${de(3000 / t.M, 3)} mmol · 56,11 mg/mmol ≈ ${Math.round(t.saponification)} mg.`, `1 g = ${en(1000 / t.M, 3)} mmol of fat; it needs three times as much KOH: ${en(3000 / t.M, 3)} mmol · 56.11 mg/mmol ≈ ${Math.round(t.saponification)} mg.`) };
    }
    case 'omega': {
      return { kind, level: 2, text: L('Linolensäure (C18:3) hat Doppelbindungen am C9, C12 und C15 (gezählt ab der COOH-Gruppe). Die wievielte Omega-Fettsäure ist sie (Lage vom Kettenende)?', 'Linolenic acid (C18:3) has double bonds at C9, C12 and C15 (counted from the COOH group). Which omega fatty acid is it (position from the chain end)?'), answer: 3, tol: 0, show: ['aln', 'aln', 'aln'], solution: L('ω-3: 18 − 15 = 3. Die erste Doppelbindung vom Kettenende liegt nach dem dritten C-Atom.', 'ω-3: 18 − 15 = 3. The first double bond from the chain end is after the third carbon atom.') };
    }
    case 'essential': {
      const x = shuffled(r, L('Linolsäure und Linolensäure', 'linoleic and linolenic acid'), [L('Palmitinsäure und Stearinsäure', 'palmitic and stearic acid'), L('Ölsäure und Laurinsäure', 'oleic and lauric acid')]);
      return { kind, level: 1, text: L('Welche Fettsäuren sind essenziell, müssen also mit der Nahrung aufgenommen werden?', 'Which fatty acids are essential, i.e. must be taken in with food?'), ...x, tol: 0, solution: L('Linolsäure (ω-6) und Linolensäure (ω-3): Der Körper kann keine Doppelbindungen so nah am Kettenende einbauen. Gute Quellen sind Pflanzenöle wie Lein-, Raps- und Sonnenblumenöl.', 'Linoleic acid (ω-6) and linolenic acid (ω-3): the body cannot put double bonds so close to the chain end. Good sources are plant oils such as linseed, rapeseed and sunflower oil.') };
    }
  }
}

export function taskFor(qn: number): FatTask {
  const n = Math.max(1, Math.round(qn));
  let seed = (n * 7919 + 72) % 2147483647;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return makeTask(TASK_KINDS[(n - 1) % TASK_KINDS.length]!, r);
}

export function checkTask(t: FatTask, raw: string): boolean | null {
  const v = Number(raw.trim().replace('−', '-').replace(',', '.'));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}
