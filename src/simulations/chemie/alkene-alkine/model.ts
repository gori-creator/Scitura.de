/**
 * Rechenlogik „Alkene und Alkine“: Vergleich Alkan – Alken – Alkin gleicher
 * C-Zahl (Formel, Bindung, Bindungslänge, Winkel, Siedetemperatur),
 * Isomere C₄H₈, C₅H₁₀, C₄H₆, C₅H₈ (offenkettig) mit cis/trans,
 * 2D-Koordinaten mit passenden Winkeln, Aufgaben.
 *
 * Siedetemperaturen bei 1013 hPa, gerundet nach CRC Handbook of Chemistry and
 * Physics (97. Aufl.); Bindungslängen aus gängigen Schulbuchtabellen;
 * mittlere Bindungsenthalpien aus der gemeinsamen Tabelle des Chemie-Kerns.
 */

import { MEAN_BOND_ENTHALPY } from '../../../sim-core/chem';

const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

export type Family = 'an' | 'en' | 'in';
export const FAMILIES: Family[] = ['an', 'en', 'in'];

export const FAMILY_NAME: Record<Family, Loc> = {
  an: L('Alkan', 'alkane'),
  en: L('Alken', 'alkene'),
  in: L('Alkin', 'alkyne'),
};

export interface BondInfo {
  order: 1 | 2 | 3;
  name: Loc;
  /** Bindungslänge C–C in pm */
  length: number;
  /** mittlere Bindungsenthalpie in kJ/mol */
  energy: number;
  /** Bindungswinkel am C-Atom der Mehrfachbindung in ° */
  angle: number;
  shape: Loc;
}

export const BONDS: Record<Family, BondInfo> = {
  an: { order: 1, name: L('Einfachbindung C–C', 'single bond C–C'), length: 154, energy: MEAN_BOND_ENTHALPY['C-C']!, angle: 109.5, shape: L('tetraedrisch', 'tetrahedral') },
  en: { order: 2, name: L('Doppelbindung C=C', 'double bond C=C'), length: 134, energy: MEAN_BOND_ENTHALPY['C=C']!, angle: 120, shape: L('eben (trigonal-planar)', 'flat (trigonal planar)') },
  in: { order: 3, name: L('Dreifachbindung C≡C', 'triple bond C≡C'), length: 120, energy: MEAN_BOND_ENTHALPY['C#C']!, angle: 180, shape: L('linear', 'linear') },
};

const STEM_DE = ['Meth', 'Eth', 'Prop', 'But', 'Pent', 'Hex'];
const STEM_EN = ['meth', 'eth', 'prop', 'but', 'pent', 'hex'];

export const N_MIN = 2;
export const N_MAX = 6;

/** Name des unverzweigten Kohlenwasserstoffs; Mehrfachbindung an C1 */
export function seriesName(f: Family, n: number): Loc {
  const s = STEM_DE[n - 1]!;
  const e = STEM_EN[n - 1]!;
  if (f === 'an') return L(`${s}an`, `${e}ane`);
  const loc = n >= 4;
  if (f === 'en') return L(loc ? `${s}-1-en` : `${s}en`, loc ? `${e}-1-ene` : `${e}ene`);
  return L(loc ? `${s}-1-in` : `${s}in`, loc ? `${e}-1-yne` : `${e}yne`);
}

export const hCount = (f: Family, n: number): number => (f === 'an' ? 2 * n + 2 : f === 'en' ? 2 * n : 2 * n - 2);

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const subs = (n: number) => String(n).replace(/\d/g, (d) => SUB[Number(d)]!);
export const formulaPlain = (f: Family, n: number) => `C${n > 1 ? subs(n) : ''}H${subs(hCount(f, n))}`;
export const GENERAL: Record<Family, string> = { an: 'CₙH₂ₙ₊₂', en: 'CₙH₂ₙ', in: 'CₙH₂ₙ₋₂' };

/** Siedetemperaturen (°C) der unverzweigten Glieder n = 2…6, Mehrfachbindung an C1 */
export const BP: Record<Family, number[]> = {
  an: [-88.6, -42.1, -0.5, 36.1, 68.7],
  en: [-103.7, -47.6, -6.3, 30.0, 63.4],
  in: [-84.0, -23.2, 8.1, 40.2, 71.3],
};
export const bp = (f: Family, n: number): number => BP[f][n - N_MIN]!;

export const molarMass = (f: Family, n: number): number => 12.011 * n + 1.008 * hCount(f, n);

/* ------------------------------------------------------------------ */
/* Gerüste mit Mehrfachbindungen                                       */
/* ------------------------------------------------------------------ */

/**
 * Gerüst: Hauptkette mit Bindungsordnungen, Methylreste, Knicke.
 * `turns[i]` legt die Drehrichtung an Kettenatom i fest (±1); ohne Angabe
 * wechselt sie ab (Zickzack). An sp-Atomen (Dreifachbindung) geht es gerade weiter.
 */
export interface Frame {
  id: string;
  name: Loc;
  family: Family;
  /** Bindungsordnungen zwischen Kettenatom i und i+1 */
  orders: (1 | 2 | 3)[];
  /** Methylreste an Kettenatomen (Index) */
  methyl?: number[];
  turns?: Record<number, 1 | -1>;
  /** cis/trans-Bezeichnung, falls vorhanden */
  ez?: 'cis' | 'trans';
  bp: number;
}

const F = (id: string, de: string, en: string, family: Family, orders: (1 | 2 | 3)[], bp: number, o: Partial<Frame> = {}): Frame => ({ id, name: L(de, en), family, orders, bp, ...o });

/** Alle offenkettigen Isomere je Summenformel (Ringe sind nicht dabei) */
export const ISOMER_SETS: { id: string; family: Family; n: number; list: Frame[] }[] = [
  {
    id: 'c4h8',
    family: 'en',
    n: 4,
    list: [
      F('but1en', 'But-1-en', 'but-1-ene', 'en', [2, 1, 1], -6.3),
      F('cisbut2en', 'cis-But-2-en', 'cis-but-2-ene', 'en', [1, 2, 1], 3.7, { ez: 'cis', turns: { 1: 1, 2: 1 } }),
      F('transbut2en', 'trans-But-2-en', 'trans-but-2-ene', 'en', [1, 2, 1], 0.9, { ez: 'trans' }),
      F('methylpropen', '2-Methylpropen', '2-methylpropene', 'en', [2, 1], -6.9, { methyl: [1] }),
    ],
  },
  {
    id: 'c5h10',
    family: 'en',
    n: 5,
    list: [
      F('pent1en', 'Pent-1-en', 'pent-1-ene', 'en', [2, 1, 1, 1], 30.0),
      F('cispent2en', 'cis-Pent-2-en', 'cis-pent-2-ene', 'en', [1, 2, 1, 1], 36.9, { ez: 'cis', turns: { 1: 1, 2: 1, 3: -1 } }),
      F('transpent2en', 'trans-Pent-2-en', 'trans-pent-2-ene', 'en', [1, 2, 1, 1], 36.3, { ez: 'trans' }),
      F('2mbut1en', '2-Methylbut-1-en', '2-methylbut-1-ene', 'en', [2, 1, 1], 31.2, { methyl: [1] }),
      F('3mbut1en', '3-Methylbut-1-en', '3-methylbut-1-ene', 'en', [2, 1, 1], 20.1, { methyl: [2] }),
      F('2mbut2en', '2-Methylbut-2-en', '2-methylbut-2-ene', 'en', [1, 2, 1], 38.6, { methyl: [1] }),
    ],
  },
  {
    id: 'c4h6',
    family: 'in',
    n: 4,
    list: [F('but1in', 'But-1-in', 'but-1-yne', 'in', [3, 1, 1], 8.1), F('but2in', 'But-2-in', 'but-2-yne', 'in', [1, 3, 1], 27.0)],
  },
  {
    id: 'c5h8',
    family: 'in',
    n: 5,
    list: [
      F('pent1in', 'Pent-1-in', 'pent-1-yne', 'in', [3, 1, 1, 1], 40.2),
      F('pent2in', 'Pent-2-in', 'pent-2-yne', 'in', [1, 3, 1, 1], 56.1),
      F('3mbut1in', '3-Methylbut-1-in', '3-methylbut-1-yne', 'in', [3, 1, 1], 26.4, { methyl: [2] }),
    ],
  },
];

export const setById = (id: string) => ISOMER_SETS.find((s) => s.id === id) ?? ISOMER_SETS[0]!;

/** Gerüst eines unverzweigten Glieds der Reihe (Mehrfachbindung an C1) */
export function seriesFrame(f: Family, n: number): Frame {
  const orders = Array.from({ length: n - 1 }, (_, i) => (i === 0 ? BONDS[f].order : 1)) as (1 | 2 | 3)[];
  return { id: `${f}${n}`, name: seriesName(f, n), family: f, orders, bp: bp(f, n) };
}

/** Zahl der C-Atome eines Gerüsts */
export const carbonCount = (fr: Frame): number => fr.orders.length + 1 + (fr.methyl?.length ?? 0);

export interface Pt {
  x: number;
  y: number;
}

/** Koordinaten (Bindungslänge 1) und Bindungen der C-Atome */
export function frameGeometry(fr: Frame): { P: Pt[]; bonds: [number, number, 1 | 2 | 3][] } {
  const n = fr.orders.length + 1;
  const P: Pt[] = [{ x: 0, y: 0 }];
  const bonds: [number, number, 1 | 2 | 3][] = [];
  let dir = -Math.PI / 6;
  for (let i = 1; i < n; i++) {
    const prev = P[i - 1]!;
    P.push({ x: prev.x + Math.cos(dir), y: prev.y + Math.sin(dir) });
    bonds.push([i - 1, i, fr.orders[i - 1]!]);
    if (i === n - 1) break;
    // Knick an Atom i; an sp-Atomen (Dreifachbindung) geht es gerade weiter
    const sp = fr.orders[i - 1] === 3 || fr.orders[i] === 3;
    const s = fr.turns?.[i] ?? (i % 2 === 1 ? 1 : -1);
    if (!sp) dir += (s * Math.PI) / 3;
  }
  // Methylreste in die freie Richtung (Winkelhalbierende nach außen)
  for (const at of fr.methyl ?? []) {
    const nb = bonds.filter((b) => b[0] === at || b[1] === at).map((b) => (b[0] === at ? b[1] : b[0]));
    const a = P[at]!;
    let vx = 0;
    let vy = 0;
    for (const j of nb) {
      const d = Math.hypot(P[j]!.x - a.x, P[j]!.y - a.y);
      vx += (P[j]!.x - a.x) / d;
      vy += (P[j]!.y - a.y) / d;
    }
    let ang = Math.atan2(-vy, -vx);
    if (Math.hypot(vx, vy) < 1e-6) ang = -Math.PI / 2;
    // sp³-Atom mit zwei Nachbarn: zweite freie Richtung ist gleichwertig, eine reicht
    P.push({ x: a.x + Math.cos(ang), y: a.y + Math.sin(ang) });
    bonds.push([at, P.length - 1, 1]);
  }
  return { P, bonds };
}

/** H-Atome je C-Atom (4 − Summe der Bindungsordnungen) */
export function hPerCarbon(fr: Frame): number[] {
  const { P, bonds } = frameGeometry(fr);
  const sum = P.map(() => 0);
  for (const [a, b, o] of bonds) {
    sum[a]! += o;
    sum[b]! += o;
  }
  return sum.map((s) => 4 - s);
}

/** Summenformel aus dem Gerüst (Prüfung der Daten) */
export function frameFormula(fr: Frame): { c: number; h: number } {
  const h = hPerCarbon(fr).reduce((x, y) => x + y, 0);
  return { c: carbonCount(fr), h };
}

/** Brom-Wasser-Probe: entfärbt sich sofort? */
export const decolorsBromine = (f: Family): boolean => f !== 'an';

/** Wasserstoff-Moleküle, bis das Molekül gesättigt ist */
export const h2ToSaturate = (f: Family): number => (f === 'an' ? 0 : f === 'en' ? 1 : 2);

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

export type TaskKind = 'hAlkene' | 'hAlkyne' | 'family' | 'nameSeries' | 'length' | 'angle' | 'bromine' | 'cisTrans' | 'isoName' | 'h2' | 'isoCount' | 'energy';
export const TASK_KINDS: TaskKind[] = ['hAlkene', 'hAlkyne', 'family', 'nameSeries', 'length', 'angle', 'bromine', 'cisTrans', 'isoName', 'h2', 'isoCount', 'energy'];

export interface AeTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
  /** Gerüst zum Anzeigen */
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

export function makeTask(n: number): AeTask {
  const k = TASK_KINDS[(Math.max(1, Math.round(n)) - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7907 + 389);
  switch (k) {
    case 'hAlkene': {
      const c = pick(r, [5, 6, 7, 8, 10, 12]);
      return {
        kind: k,
        level: 1,
        text: L(`Ein Alken mit einer Doppelbindung hat ${c} C-Atome. Wie viele H-Atome hat es?`, `An alkene with one double bond has ${c} carbon atoms. How many hydrogen atoms does it have?`),
        answer: 2 * c,
        tol: 0,
        solution: L(`Allgemeine Formel CₙH₂ₙ: 2 · ${c} = ${2 * c}. Die Doppelbindung „kostet“ zwei H-Atome gegenüber dem Alkan.`, `General formula CₙH₂ₙ: 2 · ${c} = ${2 * c}. The double bond “costs” two hydrogen atoms compared with the alkane.`),
      };
    }
    case 'hAlkyne': {
      const c = pick(r, [3, 4, 5, 6, 8]);
      return {
        kind: k,
        level: 1,
        text: L(`Wie viele H-Atome hat ein Alkin mit ${c} C-Atomen und einer Dreifachbindung?`, `How many hydrogen atoms does an alkyne with ${c} carbon atoms and one triple bond have?`),
        answer: 2 * c - 2,
        tol: 0,
        solution: L(`CₙH₂ₙ₋₂: 2 · ${c} − 2 = ${2 * c - 2}.`, `CₙH₂ₙ₋₂: 2 · ${c} − 2 = ${2 * c - 2}.`),
      };
    }
    case 'family': {
      const f = pick(r, FAMILIES);
      const c = pick(r, [4, 5, 6, 7]);
      const s = shuffle(r, FAMILY_NAME[f], FAMILIES.filter((x) => x !== f).map((x) => FAMILY_NAME[x]));
      return {
        kind: k,
        level: 1,
        text: L(`Zu welcher Stoffklasse gehört ein unverzweigter Kohlenwasserstoff ${formulaPlain(f, c)} ohne Ring?`, `Which class does an unbranched hydrocarbon ${formulaPlain(f, c)} without a ring belong to?`),
        ...s,
        tol: 0,
        solution: L(`${formulaPlain(f, c)} passt zu ${GENERAL[f]}: ${FAMILY_NAME[f].de}.`, `${formulaPlain(f, c)} fits ${GENERAL[f]}: ${FAMILY_NAME[f].en}.`),
      };
    }
    case 'nameSeries': {
      const f = pick(r, ['en', 'in'] as Family[]);
      const c = pick(r, [2, 3]);
      const right = seriesName(f, c);
      const other: Family = f === 'en' ? 'in' : 'en';
      const s = shuffle(r, right, [seriesName('an', c), seriesName(other, c), seriesName(f, c + 1)]);
      return {
        kind: k,
        level: 1,
        text: L(`Wie heißt ${formulaPlain(f, c)}?`, `What is the name of ${formulaPlain(f, c)}?`),
        ...s,
        tol: 0,
        solution: L(`${c} C-Atome, ${f === 'en' ? 'Doppelbindung: Endung -en' : 'Dreifachbindung: Endung -in'}: ${right.de}.`, `${c} carbon atoms, ${f === 'en' ? 'double bond: ending -ene' : 'triple bond: ending -yne'}: ${right.en}.`),
      };
    }
    case 'length': {
      const right = L('C≡C', 'C≡C');
      const s = shuffle(r, right, [L('C–C', 'C–C'), L('C=C', 'C=C'), L('Alle gleich lang', 'All the same length')]);
      return {
        kind: k,
        level: 1,
        text: L('Welche Bindung zwischen zwei C-Atomen ist am kürzesten?', 'Which bond between two carbon atoms is the shortest?'),
        ...s,
        tol: 0,
        solution: L('C≡C mit 120 pm (C=C 134 pm, C–C 154 pm). Je mehr Elektronenpaare, desto stärker werden die Atome zusammengezogen.', 'C≡C at 120 pm (C=C 134 pm, C–C 154 pm). The more electron pairs, the more strongly the atoms are pulled together.'),
      };
    }
    case 'angle': {
      const f = pick(r, ['en', 'in'] as Family[]);
      return {
        kind: k,
        level: 1,
        text: L(`Wie groß ist der Bindungswinkel H–C–C in ${seriesName(f, 2).de}?`, `What is the H–C–C bond angle in ${seriesName(f, 2).en}?`),
        answer: BONDS[f].angle,
        tol: 0.02,
        unit: '°',
        solution: L(
          f === 'en' ? 'Etwa 120°: Drei Elektronenpaar-Bereiche (zwei Einfachbindungen, eine Doppelbindung) stoßen sich ab, das Molekül ist eben.' : '180°: Zwei Bereiche (Einfachbindung und Dreifachbindung) liegen sich gegenüber, das Molekül ist linear.',
          f === 'en' ? 'About 120°: three electron domains (two single bonds, one double bond) repel each other, the molecule is flat.' : '180°: two domains (single bond and triple bond) point in opposite directions, the molecule is linear.',
        ),
      };
    }
    case 'bromine': {
      const c = pick(r, [5, 6]);
      const right = seriesName('en', c);
      const s = shuffle(r, right, [seriesName('an', c), L('Keiner von beiden', 'Neither')]);
      return {
        kind: k,
        level: 1,
        text: L(`Du gibst Bromwasser zu ${seriesName('an', c).de} und zu ${seriesName('en', c).de}. Welcher Stoff entfärbt das Bromwasser sofort?`, `You add bromine water to ${seriesName('an', c).en} and to ${seriesName('en', c).en}. Which substance decolourises the bromine water at once?`),
        ...s,
        tol: 0,
        solution: L('Das Alken: Brom addiert an die Doppelbindung, das braune Brom wird verbraucht. Alkane reagieren im Dunkeln nicht.', 'The alkene: bromine adds to the double bond and the brown bromine is used up. Alkanes do not react in the dark.'),
      };
    }
    case 'cisTrans': {
      const right = L('But-2-en', 'but-2-ene');
      const s = shuffle(r, right, [L('But-1-en', 'but-1-ene'), L('2-Methylpropen', '2-methylpropene'), L('But-2-in', 'but-2-yne')]);
      return {
        kind: k,
        level: 2,
        text: L('Von welchem Stoff gibt es eine cis- und eine trans-Form?', 'Which substance has a cis and a trans form?'),
        ...s,
        tol: 0,
        solution: L(
          'But-2-en: Beide C-Atome der Doppelbindung tragen zwei verschiedene Gruppen (H und CH₃). Um die Doppelbindung kann sich das Molekül nicht drehen. Bei But-1-en und 2-Methylpropen trägt ein C-Atom zwei gleiche Gruppen, die Dreifachbindung in But-2-in ist linear.',
          'But-2-ene: both carbon atoms of the double bond carry two different groups (H and CH₃). The molecule cannot rotate about the double bond. In but-1-ene and 2-methylpropene one carbon carries two identical groups; the triple bond in but-2-yne is linear.',
        ),
      };
    }
    case 'isoName': {
      const set = pick(r, ISOMER_SETS.filter((x) => x.list.length >= 3));
      const fr = pick(r, set.list);
      const s = shuffle(
        r,
        fr.name,
        set.list.filter((x) => x.id !== fr.id).map((x) => x.name),
      );
      return {
        kind: k,
        level: 2,
        text: L('Wie heißt der abgebildete Stoff?', 'What is the name of the substance shown?'),
        ...s,
        tol: 0,
        show: fr,
        solution: L(
          `${fr.name.de}: Die Hauptkette enthält die Mehrfachbindung und wird so nummeriert, dass diese eine möglichst kleine Nummer bekommt.`,
          `${fr.name.en}: the main chain contains the multiple bond and is numbered so that it gets the lowest possible number.`,
        ),
      };
    }
    case 'h2': {
      const f = pick(r, ['en', 'in'] as Family[]);
      const c = pick(r, [2, 3, 4]);
      return {
        kind: k,
        level: 1,
        text: L(`Wie viele H₂-Moleküle braucht ein Molekül ${seriesName(f, c).de}, bis daraus ${seriesName('an', c).de} wird?`, `How many H₂ molecules does one molecule of ${seriesName(f, c).en} need to become ${seriesName('an', c).en}?`),
        answer: h2ToSaturate(f),
        tol: 0,
        solution: L(`${formulaPlain(f, c)} → ${formulaPlain('an', c)}: Es fehlen ${hCount('an', c) - hCount(f, c)} H-Atome, also ${h2ToSaturate(f)} H₂.`, `${formulaPlain(f, c)} → ${formulaPlain('an', c)}: ${hCount('an', c) - hCount(f, c)} hydrogen atoms are missing, so ${h2ToSaturate(f)} H₂.`),
      };
    }
    case 'isoCount': {
      const set = setById(pick(r, ['c4h8', 'c5h8']));
      return {
        kind: k,
        level: 2,
        text: L(`Wie viele offenkettige ${set.family === 'in' ? 'Alkine' : 'Alkene'} (cis/trans einzeln gezählt) gibt es mit der Formel ${formulaPlain(set.family, set.n)}?`, `How many open-chain ${set.family === 'in' ? 'alkynes' : 'alkenes'} (cis/trans counted separately) have the formula ${formulaPlain(set.family, set.n)}?`),
        answer: set.list.length,
        tol: 0,
        solution: L(`${set.list.length}: ${set.list.map((x) => x.name.de).join(', ')}.`, `${set.list.length}: ${set.list.map((x) => x.name.en).join(', ')}.`),
      };
    }
    case 'energy': {
      const right = L('Nein, weniger als doppelt so stark', 'No, less than twice as strong');
      const s = shuffle(r, right, [L('Ja, genau doppelt so stark', 'Yes, exactly twice as strong'), L('Nein, mehr als doppelt so stark', 'No, more than twice as strong')]);
      return {
        kind: k,
        level: 2,
        text: L('Die Bindungsenthalpie von C–C beträgt 348 kJ/mol, die von C=C 612 kJ/mol. Ist die Doppelbindung doppelt so stark?', 'The bond enthalpy of C–C is 348 kJ/mol, that of C=C is 612 kJ/mol. Is the double bond twice as strong?'),
        ...s,
        tol: 0,
        solution: L('Nein: 2 · 348 = 696 kJ/mol > 612 kJ/mol. Die zweite Bindung ist schwächer als die erste – deshalb reagieren Alkene leicht unter Addition.', 'No: 2 · 348 = 696 kJ/mol > 612 kJ/mol. The second bond is weaker than the first – which is why alkenes readily undergo addition.'),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const t = input.trim().replace(/\s/g, '').replace(',', '.').replace(/°$/, '');
  if (!t || !/^[-+]?\d*\.?\d+$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: AeTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.choices) return Math.round(x) === task.answer;
  return Math.abs(x - task.answer) <= Math.max(task.tol * Math.abs(task.answer), 1e-9);
}
