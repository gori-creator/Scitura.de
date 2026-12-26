/**
 * Rechenlogik der Veresterung: Formeln der Mechanismus-Stufen (Atome auf
 * einem Raster, Bindungen, freie Elektronenpaare, Ladungen, Pfeile),
 * Estergleichgewicht (K_c = 4) mit Kinetik, Le-Chatelier-Eingriffen und
 * ¹⁸O-Markierung, Ester-Baukasten (Name, Formel, Molare Masse,
 * Siedetemperatur, Geruch), Versuch im Wasserbad mit Titration und
 * 14 Übungsaufgaben.
 */
import { checkBalance, molarMass, parseEquation } from '../../../sim-core/chem';

export type Localized = { de: string; en: string };
const L = (de: string, en: string): Localized => ({ de, en });

/* ------------------------------------------------------------------ */
/* Formeln: Atome auf einem Raster                                      */
/* ------------------------------------------------------------------ */

/** Atom bzw. Gruppe einer Formel; x, y in Bindungslängen, y nach unten. */
export interface FAtom {
  id: string;
  /** Anzeige (mit _{} für tiefgestellte Ziffern) */
  t: string;
  /** Zusammensetzung für die Bilanz (z. B. „CH3“) */
  f: string;
  x: number;
  y: number;
  /** Richtungen der freien Elektronenpaare in Grad (0 = rechts, 90 = unten) */
  lp?: number[];
  charge?: number;
  /** Sauerstoff aus dem Alkohol (¹⁸O-Markierung möglich) */
  iso?: boolean;
  /** Teilchen, zu dem das Atom gehört (für Grenzformeln und Beschriftung) */
  mol: string;
}

export interface FBond {
  a: string;
  b: string;
  order: 1 | 2;
}

/** Anker eines Pfeils: Atom, freies Elektronenpaar (Index in lp) oder Bindung. */
export type Anchor = { atom: string } | { lp: string; k: number } | { bond: [string, string] };

export interface ArrowSpec {
  from: Anchor;
  to: Anchor;
  /** Krümmung (Vorzeichen = Seite) */
  bend?: number;
  /** Erklärung beim Antippen */
  text: Localized;
}

export interface Stage {
  id: string;
  name: Localized;
  atoms: FAtom[];
  bonds: FBond[];
  /** Pfeile, die zur nächsten Stufe führen */
  arrows: ArrowSpec[];
  /** ein falscher Pfeil für die Pfeilprüfung */
  wrong?: ArrowSpec & { why: Localized };
  /** Teilchen der Stufe mit Namen (Beschriftung unter der Formel) */
  species: { mol: string; name: Localized; formula: string }[];
  /** Erklärung des Schritts, der von hier aus folgt */
  step: Localized;
  /** Hinweis zur Stufe */
  note: Localized;
  /** Grenzformel (Teilchen-ID und veränderte Atome/Bindungen) */
  resonance?: { mol: string; atoms: Partial<Record<string, Partial<FAtom>>>; bonds: FBond[] };
}

export type Direction = 'ver' | 'sap';
export const DIRECTIONS: readonly Direction[] = ['ver', 'sap'];

const ME = (x: number, y: number, mol = 'acid'): FAtom => ({ id: 'Me', t: 'H_{3}C', f: 'CH3', x, y, mol });
const ET = (x: number, y: number, mol: string): FAtom => ({ id: 'Et', t: 'C_{2}H_{5}', f: 'C2H5', x, y, mol });

/* Positionen (in Bindungslängen); das Carbonyl-C liegt im Ursprung. */
const P = {
  C: [0, 0],
  Me: [-1.2, 0],
  O1: [0, -1],
  H1: [-0.85, -1.5],
  Hplus: [-1.7, -1.95],
  O2: [0, 1],
  H2: [-0.85, 1.5],
  O3far: [2.45, 0],
  O3: [1.15, 0],
} as const;

function a(id: string, t: string, f: string, xy: readonly number[], mol: string, o: Partial<FAtom> = {}): FAtom {
  return { id, t, f, x: xy[0]!, y: xy[1]!, mol, ...o };
}

/** Stufen der säurekatalysierten Veresterung (Ethansäure + Ethanol). */
function esterificationStages(): Stage[] {
  const acidO1 = (o: Partial<FAtom> = {}) => a('O1', 'O', 'O', P.O1, 'acid', { lp: [-150, -30], ...o });
  const o2 = (o: Partial<FAtom> = {}) => a('O2', 'O', 'O', P.O2, 'acid', { lp: [20, 85], ...o });
  const h2 = () => a('H2', 'H', 'H', P.H2, 'acid');
  const c = (mol = 'acid') => a('C', 'C', 'C', P.C, mol);
  const s0: Stage = {
    id: 'edukte',
    name: L('Edukte und Katalysator', 'Reactants and catalyst'),
    atoms: [
      ME(-1.2, 0),
      c(),
      acidO1(),
      o2(),
      h2(),
      a('O3', 'O', 'O', P.O3far, 'alc', { lp: [180, -90], iso: true }),
      a('H3', 'H', 'H', [2.45, 0.95], 'alc'),
      ET(3.7, 0, 'alc'),
      a('H1', 'H', 'H', P.Hplus, 'cat', { charge: 1 }),
    ],
    bonds: [
      { a: 'Me', b: 'C', order: 1 },
      { a: 'C', b: 'O1', order: 2 },
      { a: 'C', b: 'O2', order: 1 },
      { a: 'O2', b: 'H2', order: 1 },
      { a: 'O3', b: 'H3', order: 1 },
      { a: 'O3', b: 'Et', order: 1 },
    ],
    arrows: [
      {
        from: { lp: 'O1', k: 0 },
        to: { atom: 'H1' },
        bend: -0.3,
        text: L('Ein freies Elektronenpaar des Carbonyl-Sauerstoffs bindet das Proton des Katalysators.', 'A lone pair of the carbonyl oxygen binds the proton of the catalyst.'),
      },
    ],
    wrong: {
      from: { atom: 'H1' },
      to: { lp: 'O1', k: 0 },
      bend: 0.3,
      text: L('Pfeil vom Proton zum Sauerstoff', 'Arrow from the proton to the oxygen'),
      why: L('Falsch: Das Proton hat keine Elektronen. Pfeile beginnen immer an einem Elektronenpaar (hier am Sauerstoff) und zeigen zum Elektronenmangel.', 'Wrong: the proton has no electrons. Arrows always start at an electron pair (here at the oxygen) and point to the electron-poor atom.'),
    },
    species: [
      { mol: 'acid', name: L('Ethansäure', 'Ethanoic acid'), formula: 'CH3COOH' },
      { mol: 'alc', name: L('Ethanol', 'Ethanol'), formula: 'C2H5OH' },
      { mol: 'cat', name: L('Katalysator', 'Catalyst'), formula: 'H+' },
    ],
    step: L('Protonierung: Das Proton der Schwefelsäure (genauer H₃O⁺) lagert sich an den Carbonyl-Sauerstoff an.', 'Protonation: the proton from sulfuric acid (more precisely H₃O⁺) adds to the carbonyl oxygen.'),
    note: L('Ethansäure und Ethanol reagieren ohne Katalysator nur sehr langsam. Der Carbonyl-Kohlenstoff ist positiv polarisiert, aber noch kein starkes Elektrophil.', 'Ethanoic acid and ethanol react only very slowly without a catalyst. The carbonyl carbon is positively polarised but not yet a strong electrophile.'),
  };
  const s1: Stage = {
    id: 'protoniert',
    name: L('Protonierte Säure', 'Protonated acid'),
    atoms: [
      ME(-1.2, 0),
      c(),
      acidO1({ lp: [-30], charge: 1 }),
      a('H1', 'H', 'H', P.H1, 'acid'),
      o2(),
      h2(),
      a('O3', 'O', 'O', P.O3far, 'alc', { lp: [180, -90], iso: true }),
      a('H3', 'H', 'H', [2.45, 0.95], 'alc'),
      ET(3.7, 0, 'alc'),
    ],
    bonds: [
      { a: 'Me', b: 'C', order: 1 },
      { a: 'C', b: 'O1', order: 2 },
      { a: 'O1', b: 'H1', order: 1 },
      { a: 'C', b: 'O2', order: 1 },
      { a: 'O2', b: 'H2', order: 1 },
      { a: 'O3', b: 'H3', order: 1 },
      { a: 'O3', b: 'Et', order: 1 },
    ],
    arrows: [
      {
        from: { bond: ['C', 'O1'] },
        to: { atom: 'O1' },
        bend: 0.45,
        text: L('Grenzformel: Das π-Elektronenpaar der C=O-Bindung gehört dem Sauerstoff, die positive Ladung sitzt am Kohlenstoff (Carbenium-Ion). Das ist keine Reaktion, nur eine andere Schreibweise.', 'Resonance: the π electron pair of the C=O bond belongs to the oxygen, the positive charge sits on the carbon (carbenium ion). This is not a reaction, just another way of writing it.'),
      },
    ],
    wrong: {
      from: { atom: 'O1' },
      to: { bond: ['C', 'O1'] },
      bend: -0.45,
      text: L('Pfeil vom O⁺ zur C=O-Bindung', 'Arrow from O⁺ to the C=O bond'),
      why: L('Falsch: Das positiv geladene O-Atom gibt kein weiteres Elektronenpaar in die Bindung; sonst hätte der Kohlenstoff zehn Elektronen. Das Bindungselektronenpaar wandert zum Sauerstoff.', 'Wrong: the positively charged O atom does not push another pair into the bond; the carbon would then have ten electrons. The bonding pair moves to the oxygen.'),
    },
    species: [
      { mol: 'acid', name: L('protonierte Säure (Kation)', 'protonated acid (cation)'), formula: 'CH3C(OH)2+' },
      { mol: 'alc', name: L('Ethanol', 'Ethanol'), formula: 'C2H5OH' },
    ],
    step: L('Mesomerie: Die positive Ladung verteilt sich auf Sauerstoff und Kohlenstoff. In der Grenzformel mit C⁺ sieht man das starke Elektrophil.', 'Resonance: the positive charge is shared by oxygen and carbon. The structure with C⁺ shows the strong electrophile.'),
    note: L('Das Kation ist mesomeriestabilisiert. Durch die Protonierung wird der Carbonyl-Kohlenstoff deutlich elektrophiler.', 'The cation is resonance-stabilised. Protonation makes the carbonyl carbon much more electrophilic.'),
    resonance: {
      mol: 'acid',
      atoms: { O1: { lp: [-30, -90], charge: 0 }, C: { charge: 1 } },
      bonds: [{ a: 'C', b: 'O1', order: 1 }],
    },
  };
  const s2: Stage = {
    id: 'carbenium',
    name: L('Carbenium-Grenzformel', 'Carbenium structure'),
    atoms: [
      ME(-1.2, 0),
      a('C', 'C', 'C', P.C, 'acid', { charge: 1 }),
      acidO1({ lp: [-30, -90] }),
      a('H1', 'H', 'H', P.H1, 'acid'),
      o2(),
      h2(),
      a('O3', 'O', 'O', [2.2, 0], 'alc', { lp: [180, -90], iso: true }),
      a('H3', 'H', 'H', [2.2, 0.95], 'alc'),
      ET(3.45, 0, 'alc'),
    ],
    bonds: [
      { a: 'Me', b: 'C', order: 1 },
      { a: 'C', b: 'O1', order: 1 },
      { a: 'O1', b: 'H1', order: 1 },
      { a: 'C', b: 'O2', order: 1 },
      { a: 'O2', b: 'H2', order: 1 },
      { a: 'O3', b: 'H3', order: 1 },
      { a: 'O3', b: 'Et', order: 1 },
    ],
    arrows: [
      {
        from: { lp: 'O3', k: 0 },
        to: { atom: 'C' },
        bend: 0.25,
        text: L('Nukleophiler Angriff: Ein freies Elektronenpaar des Alkohol-Sauerstoffs bildet die neue C–O-Bindung zum Carbenium-C.', 'Nucleophilic attack: a lone pair of the alcohol oxygen forms the new C–O bond to the carbenium carbon.'),
      },
    ],
    wrong: {
      from: { atom: 'C' },
      to: { lp: 'O3', k: 0 },
      bend: -0.25,
      text: L('Pfeil vom C⁺ zum Alkohol-Sauerstoff', 'Arrow from C⁺ to the alcohol oxygen'),
      why: L('Falsch: Das Carbenium-C hat ein Elektronensextett und keine freien Elektronen. Der Pfeil startet am freien Elektronenpaar des Nukleophils (Alkohol-O).', 'Wrong: the carbenium carbon has an electron sextet and no free electrons. The arrow starts at the lone pair of the nucleophile (alcohol O).'),
    },
    species: [
      { mol: 'acid', name: L('Carbenium-Ion (Elektrophil)', 'Carbenium ion (electrophile)'), formula: 'CH3C(OH)2+' },
      { mol: 'alc', name: L('Ethanol (Nukleophil)', 'Ethanol (nucleophile)'), formula: 'C2H5OH' },
    ],
    step: L('Nukleophiler Angriff: Der Alkohol-Sauerstoff greift mit einem freien Elektronenpaar das positive C-Atom an (Addition).', 'Nucleophilic attack: the alcohol oxygen attacks the positive carbon with a lone pair (addition).'),
    note: L('Elektrophil: Carbenium-C (Elektronenmangel). Nukleophil: Sauerstoff des Alkohols (freie Elektronenpaare).', 'Electrophile: carbenium carbon (electron-poor). Nucleophile: oxygen of the alcohol (lone pairs).'),
  };
  const tetra = (o3: Partial<FAtom>, o2o: Partial<FAtom>, h3: readonly number[], h3mol: string): FAtom[] => [
    ME(-1.2, 0, 'inter'),
    a('C', 'C', 'C', P.C, 'inter'),
    a('O1', 'O', 'O', P.O1, 'inter', { lp: [-30, -90] }),
    a('H1', 'H', 'H', P.H1, 'inter'),
    a('O2', 'O', 'O', P.O2, 'inter', { lp: [20, 85], ...o2o }),
    a('H2', 'H', 'H', P.H2, 'inter'),
    a('O3', 'O', 'O', P.O3, 'inter', { lp: [-90], iso: true, ...o3 }),
    a('H3', 'H', 'H', h3, h3mol),
    ET(2.4, 0, 'inter'),
  ];
  const tetraBonds = (h3on: 'O3' | 'O2'): FBond[] => [
    { a: 'Me', b: 'C', order: 1 },
    { a: 'C', b: 'O1', order: 1 },
    { a: 'O1', b: 'H1', order: 1 },
    { a: 'C', b: 'O2', order: 1 },
    { a: 'O2', b: 'H2', order: 1 },
    { a: 'C', b: 'O3', order: 1 },
    { a: 'O3', b: 'Et', order: 1 },
    { a: h3on, b: 'H3', order: 1 },
  ];
  const s3: Stage = {
    id: 'tetraeder',
    name: L('Tetraedrisches Zwischenprodukt', 'Tetrahedral intermediate'),
    atoms: tetra({ charge: 1 }, {}, [1.15, 0.95], 'inter'),
    bonds: tetraBonds('O3'),
    arrows: [
      {
        from: { lp: 'O2', k: 0 },
        to: { atom: 'H3' },
        bend: 0.35,
        text: L('Ein freies Elektronenpaar einer OH-Gruppe nimmt das Proton auf …', 'A lone pair of an OH group takes the proton …'),
      },
      {
        from: { bond: ['O3', 'H3'] },
        to: { atom: 'O3' },
        bend: -0.6,
        text: L('… das Bindungselektronenpaar O–H bleibt am Alkohol-Sauerstoff; seine positive Ladung verschwindet.', '… the O–H bonding pair stays on the alcohol oxygen; its positive charge disappears.'),
      },
    ],
    wrong: {
      from: { bond: ['C', 'O3'] },
      to: { atom: 'C' },
      bend: 0.5,
      text: L('Pfeil von der neuen C–O-Bindung zum C', 'Arrow from the new C–O bond to the C'),
      why: L('Falsch: Das C-Atom hat schon vier Bindungen (Oktett). Ein Pfeil zum C würde ihm zehn Elektronen geben. Hier wandert nur ein Proton zu einer OH-Gruppe.', 'Wrong: the carbon already has four bonds (octet). An arrow to the C would give it ten electrons. Here only a proton moves to an OH group.'),
    },
    species: [{ mol: 'inter', name: L('Zwischenprodukt (Oxonium-Ion)', 'Intermediate (oxonium ion)'), formula: 'CH3C(OH)2OHC2H5+' }],
    step: L('Protonenwanderung: Ein Proton wechselt vom Alkohol-Sauerstoff zu einer OH-Gruppe (in Wirklichkeit über Lösungsmittelmoleküle).', 'Proton transfer: a proton moves from the alcohol oxygen to an OH group (in reality via solvent molecules).'),
    note: L('Der Kohlenstoff ist jetzt sp³-hybridisiert und trägt vier Substituenten. Die positive Ladung sitzt am ehemaligen Alkohol-Sauerstoff.', 'The carbon is now sp³-hybridised with four substituents. The positive charge sits on the former alcohol oxygen.'),
  };
  const s4: Stage = {
    id: 'umgelagert',
    name: L('Nach der Protonenwanderung', 'After the proton transfer'),
    atoms: tetra({ charge: 0, lp: [-90, 90] }, { lp: [90], charge: 1 }, [0.85, 1.5], 'inter'),
    bonds: tetraBonds('O2'),
    arrows: [
      {
        from: { bond: ['C', 'O2'] },
        to: { atom: 'O2' },
        bend: -0.55,
        text: L('Das Bindungselektronenpaar C–O wandert zum Sauerstoff: Wasser löst sich ab (gute Abgangsgruppe).', 'The C–O bonding pair moves to the oxygen: water leaves (good leaving group).'),
      },
      {
        from: { lp: 'O1', k: 0 },
        to: { bond: ['C', 'O1'] },
        bend: -0.4,
        text: L('Ein freies Elektronenpaar der anderen OH-Gruppe bildet gleichzeitig die C=O-Doppelbindung.', 'At the same time a lone pair of the other OH group forms the C=O double bond.'),
      },
    ],
    wrong: {
      from: { bond: ['C', 'O3'] },
      to: { atom: 'O3' },
      bend: -0.5,
      text: L('Pfeil von der C–O-Bindung zum Alkohol-Sauerstoff', 'Arrow from the C–O bond to the alcohol oxygen'),
      why: L('Falsch: Dann ginge der Alkohol wieder weg (Rückreaktion). Abgespalten wird die protonierte OH-Gruppe als Wasser.', 'Wrong: then the alcohol would leave again (reverse reaction). It is the protonated OH group that leaves as water.'),
    },
    species: [{ mol: 'inter', name: L('Zwischenprodukt mit –OH₂⁺', 'Intermediate with –OH₂⁺'), formula: 'CH3C(OH)(OH2)OC2H5+' }],
    step: L('Wasserabspaltung (Eliminierung): Die protonierte OH-Gruppe verlässt das Molekül als Wasser; die C=O-Bindung bildet sich zurück.', 'Loss of water (elimination): the protonated OH group leaves as water; the C=O bond forms again.'),
    note: L('–OH₂⁺ ist eine gute Abgangsgruppe (neutrales Wasser), –OH dagegen nicht. Deshalb braucht die Reaktion die Säure.', '–OH₂⁺ is a good leaving group (neutral water), –OH is not. That is why the reaction needs the acid.'),
  };
  const water = (x: number, y: number): FAtom[] => [
    a('O2', 'O', 'O', [x, y], 'water', { lp: [-60, -120] }),
    a('H2', 'H', 'H', [x - 0.8, y + 0.55], 'water'),
    a('H3', 'H', 'H', [x + 0.8, y + 0.55], 'water'),
  ];
  const waterBonds: FBond[] = [
    { a: 'O2', b: 'H2', order: 1 },
    { a: 'O2', b: 'H3', order: 1 },
  ];
  const s5: Stage = {
    id: 'abgespalten',
    name: L('Protonierter Ester und Wasser', 'Protonated ester and water'),
    atoms: [
      ME(-1.2, 0, 'pester'),
      a('C', 'C', 'C', P.C, 'pester'),
      a('O1', 'O', 'O', P.O1, 'pester', { lp: [-30], charge: 1 }),
      a('H1', 'H', 'H', P.H1, 'pester'),
      a('O3', 'O', 'O', P.O3, 'pester', { lp: [-90, 90], iso: true }),
      ET(2.4, 0, 'pester'),
      ...water(0.5, 1.95),
    ],
    bonds: [
      { a: 'Me', b: 'C', order: 1 },
      { a: 'C', b: 'O1', order: 2 },
      { a: 'O1', b: 'H1', order: 1 },
      { a: 'C', b: 'O3', order: 1 },
      { a: 'O3', b: 'Et', order: 1 },
      ...waterBonds,
    ],
    arrows: [
      {
        from: { bond: ['O1', 'H1'] },
        to: { atom: 'O1' },
        bend: 0.5,
        text: L('Deprotonierung: Das Bindungselektronenpaar O–H bleibt am Sauerstoff, das Proton wird abgegeben (an Wasser oder Hydrogensulfat).', 'Deprotonation: the O–H bonding pair stays on the oxygen, the proton is released (to water or hydrogen sulfate).'),
      },
    ],
    wrong: {
      from: { atom: 'H1' },
      to: { atom: 'C' },
      bend: 0.3,
      text: L('Pfeil vom H zum Carbonyl-C', 'Arrow from the H to the carbonyl C'),
      why: L('Falsch: Das Proton wandert nicht an den Kohlenstoff. Es wird abgegeben; der Katalysator H⁺ bildet sich zurück.', 'Wrong: the proton does not move to the carbon. It is released; the catalyst H⁺ is regenerated.'),
    },
    species: [
      { mol: 'pester', name: L('protonierter Ester', 'protonated ester'), formula: 'CH3C(OH)OC2H5+' },
      { mol: 'water', name: L('Wasser', 'Water'), formula: 'H2O' },
    ],
    step: L('Deprotonierung: Das Proton wird abgegeben, der Katalysator ist zurückgebildet.', 'Deprotonation: the proton is released, the catalyst is regenerated.'),
    note: L('Das Wasser enthält den Sauerstoff der Säure – nicht den des Alkohols.', 'The water contains the oxygen of the acid – not the one from the alcohol.'),
    resonance: {
      mol: 'pester',
      atoms: { O1: { lp: [-30, -90], charge: 0 }, C: { charge: 1 } },
      bonds: [{ a: 'C', b: 'O1', order: 1 }],
    },
  };
  const s6: Stage = {
    id: 'produkte',
    name: L('Produkte: Ester, Wasser, Katalysator', 'Products: ester, water, catalyst'),
    atoms: [
      ME(-1.2, 0, 'ester'),
      a('C', 'C', 'C', P.C, 'ester'),
      a('O1', 'O', 'O', P.O1, 'ester', { lp: [-150, -30] }),
      a('O3', 'O', 'O', P.O3, 'ester', { lp: [-90, 90], iso: true }),
      ET(2.4, 0, 'ester'),
      a('H1', 'H', 'H', P.Hplus, 'cat', { charge: 1 }),
      ...water(0.5, 1.95),
    ],
    bonds: [
      { a: 'Me', b: 'C', order: 1 },
      { a: 'C', b: 'O1', order: 2 },
      { a: 'C', b: 'O3', order: 1 },
      { a: 'O3', b: 'Et', order: 1 },
      ...waterBonds,
    ],
    arrows: [],
    species: [
      { mol: 'ester', name: L('Ethylethanoat (Ester)', 'Ethyl ethanoate (ester)'), formula: 'CH3COOC2H5' },
      { mol: 'water', name: L('Wasser', 'Water'), formula: 'H2O' },
      { mol: 'cat', name: L('Katalysator', 'Catalyst'), formula: 'H+' },
    ],
    step: L('Fertig. Alle Schritte sind umkehrbar: Rückwärts gelesen ist das die saure Esterhydrolyse.', 'Done. All steps are reversible: read backwards, this is the acid-catalysed ester hydrolysis.'),
    note: L('Gesamtreaktion: Kondensation (Additions-Eliminierung). Der Katalysator H⁺ steht links und rechts in der Bilanz.', 'Overall: condensation (addition–elimination). The catalyst H⁺ appears on both sides of the balance.'),
  };
  return [s0, s1, s2, s3, s4, s5, s6];
}

/** Stufen der alkalischen Esterhydrolyse (Verseifung). */
function saponificationStages(): Stage[] {
  const esterBase = (mol: string, o1: Partial<FAtom> = {}): FAtom[] => [
    ME(-1.2, 0, mol),
    a('C', 'C', 'C', P.C, mol),
    a('O1', 'O', 'O', P.O1, mol, { lp: [-150, -30], ...o1 }),
  ];
  const s0: Stage = {
    id: 'edukte',
    name: L('Ester und Hydroxid-Ion', 'Ester and hydroxide ion'),
    atoms: [
      ...esterBase('ester'),
      a('O3', 'O', 'O', P.O3, 'ester', { lp: [-90, 90], iso: true }),
      ET(2.4, 0, 'ester'),
      a('O4', 'O', 'O', [0, 2.0], 'oh', { lp: [-90, 160, 95], charge: -1 }),
      a('H4', 'H', 'H', [0.85, 2.5], 'oh'),
    ],
    bonds: [
      { a: 'Me', b: 'C', order: 1 },
      { a: 'C', b: 'O1', order: 2 },
      { a: 'C', b: 'O3', order: 1 },
      { a: 'O3', b: 'Et', order: 1 },
      { a: 'O4', b: 'H4', order: 1 },
    ],
    arrows: [
      {
        from: { lp: 'O4', k: 0 },
        to: { atom: 'C' },
        bend: 0.3,
        text: L('Das Hydroxid-Ion greift mit einem freien Elektronenpaar den positiv polarisierten Carbonyl-Kohlenstoff an.', 'The hydroxide ion attacks the positively polarised carbonyl carbon with a lone pair.'),
      },
      {
        from: { bond: ['C', 'O1'] },
        to: { atom: 'O1' },
        bend: 0.45,
        text: L('Gleichzeitig klappt das π-Elektronenpaar der C=O-Bindung zum Sauerstoff (Alkoholat-O⁻).', 'At the same time the π electron pair of the C=O bond moves to the oxygen (alkoxide O⁻).'),
      },
    ],
    wrong: {
      from: { atom: 'C' },
      to: { lp: 'O4', k: 0 },
      bend: -0.3,
      text: L('Pfeil vom Carbonyl-C zum Hydroxid-Ion', 'Arrow from the carbonyl C to the hydroxide ion'),
      why: L('Falsch: Das Hydroxid-Ion ist das Nukleophil und gibt das Elektronenpaar ab. Der Pfeil beginnt am O⁻.', 'Wrong: the hydroxide ion is the nucleophile and donates the electron pair. The arrow starts at O⁻.'),
    },
    species: [
      { mol: 'ester', name: L('Ethylethanoat', 'Ethyl ethanoate'), formula: 'CH3COOC2H5' },
      { mol: 'oh', name: L('Hydroxid-Ion (Nukleophil)', 'Hydroxide ion (nucleophile)'), formula: 'OH-' },
    ],
    step: L('Nukleophiler Angriff des Hydroxid-Ions am Carbonyl-C (Addition).', 'Nucleophilic attack of the hydroxide ion at the carbonyl carbon (addition).'),
    note: L('In Natronlauge greift das starke Nukleophil OH⁻ direkt an; eine Protonierung ist nicht nötig.', 'In sodium hydroxide solution the strong nucleophile OH⁻ attacks directly; no protonation is needed.'),
  };
  const s1: Stage = {
    id: 'tetraeder',
    name: L('Tetraedrisches Zwischenprodukt', 'Tetrahedral intermediate'),
    atoms: [
      ...esterBase('inter', { lp: [-150, -30, -90], charge: -1 }),
      a('O3', 'O', 'O', P.O3, 'inter', { lp: [-90, 90], iso: true }),
      ET(2.4, 0, 'inter'),
      a('O4', 'O', 'O', P.O2, 'inter', { lp: [160, 95] }),
      a('H4', 'H', 'H', [0.85, 1.5], 'inter'),
    ],
    bonds: [
      { a: 'Me', b: 'C', order: 1 },
      { a: 'C', b: 'O1', order: 1 },
      { a: 'C', b: 'O3', order: 1 },
      { a: 'O3', b: 'Et', order: 1 },
      { a: 'C', b: 'O4', order: 1 },
      { a: 'O4', b: 'H4', order: 1 },
    ],
    arrows: [
      {
        from: { lp: 'O1', k: 0 },
        to: { bond: ['C', 'O1'] },
        bend: -0.5,
        text: L('Ein freies Elektronenpaar des O⁻ bildet die C=O-Doppelbindung zurück …', 'A lone pair of O⁻ forms the C=O double bond again …'),
      },
      {
        from: { bond: ['C', 'O3'] },
        to: { atom: 'O3' },
        bend: -0.5,
        text: L('… und das Ethanolat-Ion (C₂H₅O⁻) wird abgespalten (Eliminierung).', '… and the ethoxide ion (C₂H₅O⁻) is released (elimination).'),
      },
    ],
    wrong: {
      from: { bond: ['C', 'O4'] },
      to: { atom: 'O4' },
      bend: 0.5,
      text: L('Pfeil von der C–OH-Bindung zum OH', 'Arrow from the C–OH bond to the OH'),
      why: L('Möglich, aber nutzlos: Dann ginge das OH⁻ wieder weg und der Ester bliebe. Zur Hydrolyse führt nur die Abspaltung des Ethanolats.', 'Possible but useless: OH⁻ would leave again and the ester would remain. Only the loss of ethoxide leads to hydrolysis.'),
    },
    species: [{ mol: 'inter', name: L('Zwischenprodukt (Alkoholat)', 'Intermediate (alkoxide)'), formula: 'CH3C(O)(OH)OC2H5-' }],
    step: L('Eliminierung: Die C=O-Bindung bildet sich zurück, das Ethanolat-Ion wird abgespalten.', 'Elimination: the C=O bond forms again, the ethoxide ion is released.'),
    note: L('Der Kohlenstoff ist sp³-hybridisiert; die negative Ladung sitzt am ehemaligen Carbonyl-Sauerstoff.', 'The carbon is sp³-hybridised; the negative charge sits on the former carbonyl oxygen.'),
  };
  const s2: Stage = {
    id: 'abgespalten',
    name: L('Säure und Ethanolat-Ion', 'Acid and ethoxide ion'),
    atoms: [
      ...esterBase('acid'),
      a('O4', 'O', 'O', P.O2, 'acid', { lp: [160, 95] }),
      a('H4', 'H', 'H', [0.85, 1.5], 'acid'),
      a('O3', 'O', 'O', [2.45, 0.35], 'eto', { lp: [-90, 90, 180], charge: -1, iso: true }),
      ET(3.7, 0.35, 'eto'),
    ],
    bonds: [
      { a: 'Me', b: 'C', order: 1 },
      { a: 'C', b: 'O1', order: 2 },
      { a: 'C', b: 'O4', order: 1 },
      { a: 'O4', b: 'H4', order: 1 },
      { a: 'O3', b: 'Et', order: 1 },
    ],
    arrows: [
      {
        from: { lp: 'O3', k: 1 },
        to: { atom: 'H4' },
        bend: -0.3,
        text: L('Das stark basische Ethanolat-Ion nimmt das Proton der Carboxygruppe auf …', 'The strongly basic ethoxide ion takes the proton of the carboxy group …'),
      },
      {
        from: { bond: ['O4', 'H4'] },
        to: { atom: 'O4' },
        bend: 0.6,
        text: L('… das Bindungselektronenpaar bleibt am Sauerstoff: Es entsteht das Carboxylat-Ion.', '… the bonding pair stays on the oxygen: the carboxylate ion forms.'),
      },
    ],
    wrong: {
      from: { atom: 'H4' },
      to: { lp: 'O3', k: 1 },
      bend: 0.3,
      text: L('Pfeil vom H zum Ethanolat-O⁻', 'Arrow from the H to the ethoxide O⁻'),
      why: L('Falsch: Der Pfeil zeigt die Bewegung der Elektronen, nicht des Protons. Er beginnt am freien Elektronenpaar des O⁻.', 'Wrong: the arrow shows how electrons move, not the proton. It starts at the lone pair of O⁻.'),
    },
    species: [
      { mol: 'acid', name: L('Ethansäure', 'Ethanoic acid'), formula: 'CH3COOH' },
      { mol: 'eto', name: L('Ethanolat-Ion (starke Base)', 'Ethoxide ion (strong base)'), formula: 'C2H5O-' },
    ],
    step: L('Protonenübertragung: Säure und starke Base reagieren sofort zu Carboxylat-Ion und Alkohol.', 'Proton transfer: acid and strong base react at once to give carboxylate ion and alcohol.'),
    note: L('Dieser Schritt ist praktisch nicht umkehrbar: Das Carboxylat-Ion ist mesomeriestabilisiert und wird vom Alkohol nicht angegriffen.', 'This step is practically irreversible: the carboxylate ion is resonance-stabilised and is not attacked by the alcohol.'),
  };
  const s3: Stage = {
    id: 'produkte',
    name: L('Produkte: Carboxylat-Ion und Alkohol', 'Products: carboxylate ion and alcohol'),
    atoms: [
      ...esterBase('carb'),
      a('O4', 'O', 'O', P.O2, 'carb', { lp: [150, 30, 90], charge: -1 }),
      a('O3', 'O', 'O', [2.45, 0.35], 'alc', { lp: [-90, 180], iso: true }),
      a('H4', 'H', 'H', [2.45, 1.3], 'alc'),
      ET(3.7, 0.35, 'alc'),
    ],
    bonds: [
      { a: 'Me', b: 'C', order: 1 },
      { a: 'C', b: 'O1', order: 2 },
      { a: 'C', b: 'O4', order: 1 },
      { a: 'O3', b: 'H4', order: 1 },
      { a: 'O3', b: 'Et', order: 1 },
    ],
    arrows: [],
    species: [
      { mol: 'carb', name: L('Ethanoat-Ion (Acetat)', 'Ethanoate ion (acetate)'), formula: 'CH3COO-' },
      { mol: 'alc', name: L('Ethanol', 'Ethanol'), formula: 'C2H5OH' },
    ],
    step: L('Fertig. Die Hydroxid-Ionen werden verbraucht (kein Katalysator): Man braucht mindestens 1 mol OH⁻ je mol Ester.', 'Done. The hydroxide ions are used up (not a catalyst): at least 1 mol OH⁻ per mol ester is needed.'),
    note: L('Mit Fetten entstehen so Seifen (Carboxylat-Ionen langer Fettsäuren) – daher der Name Verseifung.', 'With fats this gives soaps (carboxylate ions of long fatty acids) – hence the name saponification.'),
    resonance: {
      mol: 'carb',
      atoms: { O1: { lp: [-150, -30, -90], charge: -1 }, O4: { lp: [150, 30], charge: 0 } },
      bonds: [
        { a: 'C', b: 'O1', order: 1 },
        { a: 'C', b: 'O4', order: 2 },
      ],
    },
  };
  return [s0, s1, s2, s3];
}

const STAGES: Record<Direction, Stage[]> = { ver: esterificationStages(), sap: saponificationStages() };

export function stages(dir: Direction): readonly Stage[] {
  return STAGES[dir] ?? STAGES.ver;
}

export function stageCount(dir: Direction): number {
  return stages(dir).length;
}

/** Größte Stufenzahl (für den Regler). */
export const MAX_STAGES = Math.max(...DIRECTIONS.map(stageCount));

/** Gesamtzusammensetzung einer Stufe (alle Atome). */
export function stageComposition(s: Stage): Record<string, number> {
  const out: Record<string, number> = {};
  for (const at of s.atoms) {
    for (const m of at.f.matchAll(/([A-Z][a-z]?)(\d*)/g)) out[m[1]!] = (out[m[1]!] ?? 0) + (m[2] ? Number(m[2]) : 1);
  }
  return out;
}

export function stageCharge(s: Stage): number {
  return s.atoms.reduce((sum, at) => sum + (at.charge ?? 0), 0);
}

/** Bindungsordnungssumme eines Atoms in einer Stufe. */
export function bondSum(s: Stage, id: string): number {
  return s.bonds.filter((b) => b.a === id || b.b === id).reduce((sum, b) => sum + b.order, 0);
}

/**
 * Valenzelektronen eines Atoms (Bindungselektronen zählen voll):
 * Oktett-Prüfung für C und O, Duett für H. Gruppen (CH₃, C₂H₅) werden nicht geprüft.
 */
export function electronCount(s: Stage, id: string): number | null {
  const at = s.atoms.find((x) => x.id === id);
  if (!at || !['C', 'O', 'H'].includes(at.f)) return null;
  return 2 * bondSum(s, id) + 2 * (at.lp?.length ?? 0);
}

/** Formale Ladung aus Valenzelektronen, Bindungen und freien Paaren. */
export function formalCharge(s: Stage, id: string): number | null {
  const at = s.atoms.find((x) => x.id === id);
  if (!at) return null;
  const valence: Record<string, number> = { C: 4, O: 6, H: 1 };
  const ve = valence[at.f];
  if (ve === undefined) return null;
  return ve - bondSum(s, id) - 2 * (at.lp?.length ?? 0);
}

/** Gesamtgleichung je Richtung. */
export function overallEquation(dir: Direction): string {
  return dir === 'ver' ? 'CH3COOH + C2H5OH <=> CH3COOC2H5 + H2O' : 'CH3COOC2H5 + OH- -> CH3COO- + C2H5OH';
}

export function equationBalanced(eq: string): boolean {
  return checkBalance(parseEquation(eq)).balanced;
}

/** Wo landet das Sauerstoff-Atom aus dem Alkohol? (Teilchen-ID der letzten Stufe) */
export function isotopeDestination(dir: Direction): string {
  const last = stages(dir)[stageCount(dir) - 1]!;
  return last.atoms.find((x) => x.iso)!.mol;
}

/** Hybridisierung des Carbonyl-C in einer Stufe. */
export function carbonHybrid(s: Stage): 'sp2' | 'sp3' {
  const bonds = s.bonds.filter((b) => b.a === 'C' || b.b === 'C');
  return bonds.length >= 4 ? 'sp3' : 'sp2';
}

/* ------------------------------------------------------------------ */
/* Gleichgewicht und Kinetik                                            */
/* ------------------------------------------------------------------ */

/** Gleichgewichtskonstante der Veresterung Ethansäure/Ethanol (Lehrbuchwert). */
export const K_EST = 4;

export interface Amounts {
  acid: number;
  alc: number;
  ester: number;
  water: number;
}

/** Reaktionsquotient Q = n(E)·n(W) / (n(S)·n(A)); Δν = 0, Volumen kürzt sich. */
export function quotient(n: Amounts): number {
  const den = n.acid * n.alc;
  const num = n.ester * n.water;
  if (den <= 0) return num > 0 ? Infinity : NaN;
  return num / den;
}

/**
 * Umsatz x bis zum Gleichgewicht (positiv: Hinreaktion, negativ: Rückreaktion).
 * (e + x)(w + x) = K (a − x)(b − x) → (K − 1) x² − (K(a + b) + e + w) x + K a b − e w = 0.
 */
export function equilibriumExtent(n: Amounts, K = K_EST): number {
  const { acid: s, alc: b, ester: e, water: w } = n;
  const A = K - 1;
  const B = -(K * (s + b) + e + w);
  const C = K * s * b - e * w;
  let x: number;
  if (Math.abs(A) < 1e-12) x = -C / B;
  else {
    const disc = Math.max(0, B * B - 4 * A * C);
    // physikalische Wurzel: Mengen bleiben ≥ 0
    x = (-B - Math.sqrt(disc)) / (2 * A);
  }
  const lo = -Math.min(e, w);
  const hi = Math.min(s, b);
  return Math.max(lo, Math.min(hi, x));
}

export function equilibriumAmounts(n: Amounts, K = K_EST): Amounts {
  const x = equilibriumExtent(n, K);
  return { acid: n.acid - x, alc: n.alc - x, ester: n.ester + x, water: n.water + x };
}

/** Ausbeute an Ester bezogen auf das unterschüssige Edukt (Säure oder Alkohol), 0–1. */
export function yieldOf(n0: Amounts, n: Amounts): number {
  const limit = Math.min(n0.acid, n0.alc) + n0.ester;
  if (limit <= 0) return 0;
  return n.ester / limit;
}

/** Geschwindigkeitskonstanten (Modellwerte, mol⁻¹ · h⁻¹ im 1-mol-Ansatz). */
export const K0 = 0.004;
export const CAT_FACTOR = 50;
export const WARM_FACTOR = 6;

export function rateConstant(cat: boolean, warm: boolean): number {
  return K0 * (cat ? CAT_FACTOR : 1) * (warm ? WARM_FACTOR : 1);
}

/** Geschwindigkeiten der Hin- und Rückreaktion (mol/h). */
export function rates(n: Amounts, k: number, K = K_EST): { fwd: number; back: number } {
  return { fwd: k * Math.max(0, n.acid) * Math.max(0, n.alc), back: (k / K) * Math.max(0, n.ester) * Math.max(0, n.water) };
}

export interface Event {
  /** Zeitpunkt in h */
  t: number;
  kind: 'water' | 'ester' | 'alcohol' | 'cat';
}

export interface EqRun {
  n0: Amounts;
  cat: boolean;
  warm: boolean;
  /** Anteil des Esters mit ¹⁸O im Alkohol-Teil zu Beginn (0–1) */
  mark: boolean;
  events: Event[];
}

export interface Sample {
  t: number;
  n: Amounts;
  /** markierte Ester- und Alkoholmoleküle (mol) */
  eStar: number;
  aStar: number;
  /** aufsummierte Umsätze (mol) */
  fwd: number;
  back: number;
}

/** Wendet einen Eingriff auf die Mengen an. */
export function applyEvent(s: Sample, kind: Event['kind']): Sample {
  const n = { ...s.n };
  let eStar = s.eStar;
  if (kind === 'water') n.water = 0;
  else if (kind === 'ester') {
    n.ester = 0;
    eStar = 0;
  } else if (kind === 'alcohol') n.alc += 1;
  return { ...s, n, eStar };
}

function deriv(n: Amounts, eStar: number, aStar: number, k: number): { dx: number; dE: number; f: number; b: number } {
  const r = rates(n, k);
  // markierte Teilchen: Rückreaktion setzt markierten Alkohol frei, Hinreaktion baut ihn ein
  const fe = n.ester > 1e-12 ? eStar / n.ester : 0;
  const fa = n.alc > 1e-12 ? aStar / n.alc : 0;
  return { dx: r.fwd - r.back, dE: r.fwd * fa - r.back * fe, f: r.fwd, b: r.back };
}

/** Ein RK4-Schritt der Länge h (h). */
export function stepAmounts(s: Sample, k: number, h: number): Sample {
  const at = (n: Amounts, x: number): Amounts => ({ acid: n.acid - x, alc: n.alc - x, ester: n.ester + x, water: n.water + x });
  const k1 = deriv(s.n, s.eStar, s.aStar, k);
  const k2 = deriv(at(s.n, (k1.dx * h) / 2), s.eStar + (k1.dE * h) / 2, s.aStar - (k1.dE * h) / 2, k);
  const k3 = deriv(at(s.n, (k2.dx * h) / 2), s.eStar + (k2.dE * h) / 2, s.aStar - (k2.dE * h) / 2, k);
  const k4 = deriv(at(s.n, k3.dx * h), s.eStar + k3.dE * h, s.aStar - k3.dE * h, k);
  const dx = ((k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx) * h) / 6;
  const dE = ((k1.dE + 2 * k2.dE + 2 * k3.dE + k4.dE) * h) / 6;
  const f = ((k1.f + 2 * k2.f + 2 * k3.f + k4.f) * h) / 6;
  const b = ((k1.b + 2 * k2.b + 2 * k3.b + k4.b) * h) / 6;
  const n = at(s.n, dx);
  for (const key of ['acid', 'alc', 'ester', 'water'] as const) if (n[key] < 0 && n[key] > -1e-9) n[key] = 0;
  const eStar = Math.max(0, Math.min(n.ester, s.eStar + dE));
  const totalStar = s.eStar + s.aStar;
  return { t: s.t + h, n, eStar, aStar: Math.max(0, totalStar - eStar), fwd: s.fwd + f, back: s.back + b };
}

export function startSample(run: EqRun): Sample {
  return { t: 0, n: { ...run.n0 }, eStar: run.mark ? run.n0.ester : 0, aStar: 0, fwd: 0, back: 0 };
}

/**
 * Rechnet den Verlauf bis tEnd (h) mit `steps` Stützstellen; Eingriffe zu
 * ihren Zeitpunkten. Gibt die Stützstellen zurück (erste bei t = 0).
 */
export function simulate(run: EqRun, tEnd: number, steps = 240): Sample[] {
  const out: Sample[] = [];
  let s = startSample(run);
  let cat = run.cat;
  out.push(s);
  const events = [...run.events].sort((p, q) => p.t - q.t);
  let ei = 0;
  const h = tEnd / steps;
  const sub = 8;
  for (let i = 0; i < steps; i++) {
    const tNext = (i + 1) * h;
    while (ei < events.length && events[ei]!.t <= tNext + 1e-12) {
      const ev = events[ei]!;
      // bis zum Eingriff rechnen
      const dt = ev.t - s.t;
      if (dt > 1e-12) {
        const kk = rateConstant(cat, run.warm);
        for (let j = 0; j < sub; j++) s = stepAmounts(s, kk, dt / sub);
      }
      if (ev.kind === 'cat') cat = !cat;
      else s = applyEvent(s, ev.kind);
      ei++;
    }
    const dt = tNext - s.t;
    if (dt > 1e-12) {
      const kk = rateConstant(cat, run.warm);
      for (let j = 0; j < sub; j++) s = stepAmounts(s, kk, dt / sub);
    }
    out.push(s);
  }
  return out;
}

/** Zustand zu einem Zeitpunkt (h). */
export function sampleAt(run: EqRun, t: number): Sample {
  if (t <= 0) return startSample(run);
  const steps = Math.max(20, Math.min(2000, Math.ceil(t / Math.max(1e-6, 0.02 / rateConstant(true, true)))));
  const all = simulate(run, t, Math.min(steps, 600));
  return all[all.length - 1]!;
}

/**
 * Mengen, ab denen das Gleichgewicht neu zu rechnen ist: direkt nach dem
 * letzten Eingriff in die Mengen bis zur Zeit t, sonst die Startmengen.
 */
export function baseAmounts(run: EqRun, t: number): { n: Amounts; changed: boolean } {
  const done = run.events.filter((e) => e.kind !== 'cat' && e.t <= t).sort((p, q) => p.t - q.t);
  if (done.length === 0) return { n: run.n0, changed: false };
  const last = done[done.length - 1]!.t;
  if (last <= 0) return { n: done.reduce((s, e) => applyEvent(s, e.kind), startSample(run)).n, changed: true };
  return { n: sampleAt(run, last).n, changed: true };
}

/** Passendes Zeitfenster (h) für das Diagramm. */
export function timeWindow(cat: boolean, warm: boolean): number {
  const k = rateConstant(cat, warm);
  const raw = 6 / k;
  const nice = [2, 4, 6, 10, 20, 40, 60, 100, 200, 400, 600, 1000, 2000];
  return nice.find((x) => x >= raw) ?? 2000;
}

/** Zeit (h), bis 95 % des Umsatzes zum Gleichgewicht erreicht sind (ohne Eingriffe). */
export function timeTo95(run: EqRun): number {
  const xe = equilibriumExtent(run.n0);
  if (Math.abs(xe) < 1e-9) return 0;
  const k = rateConstant(run.cat, run.warm);
  let s = startSample({ ...run, events: [] });
  const h = 0.02 / k;
  for (let i = 0; i < 100000; i++) {
    s = stepAmounts(s, k, h);
    if (Math.abs(s.n.ester - run.n0.ester) >= 0.95 * Math.abs(xe)) return s.t;
  }
  return Infinity;
}

/* ------------------------------------------------------------------ */
/* Ester-Baukasten                                                      */
/* ------------------------------------------------------------------ */

export interface Acid {
  id: string;
  c: number;
  name: Localized;
  trivial: Localized;
  /** Wortstamm des Esters (…ethanoat) */
  stem: Localized;
  /** Rest R–COO in der Halbstrukturformel */
  rcoo: string;
  bp: number;
}

export interface Alcohol {
  id: string;
  c: number;
  name: Localized;
  alkyl: Localized;
  /** Alkylrest in der Halbstrukturformel */
  r: string;
  bp: number;
}

export const ACIDS: readonly Acid[] = [
  { id: 'c1', c: 1, name: L('Methansäure', 'Methanoic acid'), trivial: L('Ameisensäure', 'formic acid'), stem: L('methanoat', 'methanoate'), rcoo: 'HCOO', bp: 101 },
  { id: 'c2', c: 2, name: L('Ethansäure', 'Ethanoic acid'), trivial: L('Essigsäure', 'acetic acid'), stem: L('ethanoat', 'ethanoate'), rcoo: 'CH3COO', bp: 118 },
  { id: 'c3', c: 3, name: L('Propansäure', 'Propanoic acid'), trivial: L('Propionsäure', 'propionic acid'), stem: L('propanoat', 'propanoate'), rcoo: 'C2H5COO', bp: 141 },
  { id: 'c4', c: 4, name: L('Butansäure', 'Butanoic acid'), trivial: L('Buttersäure', 'butyric acid'), stem: L('butanoat', 'butanoate'), rcoo: 'C3H7COO', bp: 164 },
];

export const ALCOHOLS: readonly Alcohol[] = [
  { id: 'me', c: 1, name: L('Methanol', 'Methanol'), alkyl: L('Methyl', 'methyl'), r: 'CH3', bp: 65 },
  { id: 'et', c: 2, name: L('Ethanol', 'Ethanol'), alkyl: L('Ethyl', 'ethyl'), r: 'C2H5', bp: 78 },
  { id: 'pr', c: 3, name: L('Propan-1-ol', 'Propan-1-ol'), alkyl: L('Propyl', 'propyl'), r: 'C3H7', bp: 97 },
  { id: 'bu', c: 4, name: L('Butan-1-ol', 'Butan-1-ol'), alkyl: L('Butyl', 'butyl'), r: 'C4H9', bp: 118 },
  { id: 'pe', c: 5, name: L('Pentan-1-ol', 'Pentan-1-ol'), alkyl: L('Pentyl', 'pentyl'), r: 'C5H11', bp: 138 },
  { id: 'iso', c: 5, name: L('3-Methylbutan-1-ol', '3-Methylbutan-1-ol'), alkyl: L('3-Methylbutyl', '3-methylbutyl'), r: 'CH2CH2CH(CH3)2', bp: 131 },
  { id: 'oc', c: 8, name: L('Octan-1-ol', 'Octan-1-ol'), alkyl: L('Octyl', 'octyl'), r: 'C8H17', bp: 195 },
];

export type Fruit = 'banane' | 'ananas' | 'apfel' | 'birne' | 'orange' | 'aprikose' | 'rum' | 'klebstoff';

/** Siedetemperaturen der Ester (°C, gerundete Literaturwerte); null = nicht angegeben. */
const ESTER_BP: Record<string, number | null> = {
  'c1-me': 32, 'c1-et': 54, 'c1-pr': 81, 'c1-bu': 107, 'c1-pe': 130, 'c1-iso': 124, 'c1-oc': null,
  'c2-me': 57, 'c2-et': 77, 'c2-pr': 102, 'c2-bu': 126, 'c2-pe': 149, 'c2-iso': 142, 'c2-oc': 211,
  'c3-me': 80, 'c3-et': 99, 'c3-pr': 122, 'c3-bu': 146, 'c3-pe': null, 'c3-iso': null, 'c3-oc': null,
  'c4-me': 102, 'c4-et': 121, 'c4-pr': 143, 'c4-bu': 166, 'c4-pe': 186, 'c4-iso': 179, 'c4-oc': null,
};

/** Geruch (nur gut belegte Beispiele). */
const ESTER_SMELL: Record<string, Fruit> = {
  'c1-et': 'rum',
  'c2-et': 'klebstoff',
  'c2-pr': 'birne',
  'c2-pe': 'banane',
  'c2-iso': 'banane',
  'c2-oc': 'orange',
  'c4-me': 'apfel',
  'c4-et': 'ananas',
  'c4-bu': 'ananas',
  'c4-pe': 'aprikose',
};

export const FRUIT_NAMES: Record<Fruit, Localized> = {
  banane: L('Banane', 'banana'),
  ananas: L('Ananas', 'pineapple'),
  apfel: L('Apfel', 'apple'),
  birne: L('Birne', 'pear'),
  orange: L('Orange', 'orange'),
  aprikose: L('Aprikose', 'apricot'),
  rum: L('Rum', 'rum'),
  klebstoff: L('Klebstoff, Nagellackentferner', 'glue, nail polish remover'),
};

export function acid(id: string): Acid {
  return ACIDS.find((x) => x.id === id) ?? ACIDS[1]!;
}

export function alcohol(id: string): Alcohol {
  return ALCOHOLS.find((x) => x.id === id) ?? ALCOHOLS[1]!;
}

export interface Ester {
  key: string;
  acid: Acid;
  alcohol: Alcohol;
  /** Halbstrukturformel, z. B. CH3COOC2H5 */
  condensed: string;
  /** Summenformel in Hill-Reihenfolge, z. B. C4H8O2 */
  molecular: string;
  /** Name nach IUPAC (Alkylalkanoat) */
  iupac: Localized;
  /** deutscher Name „Ethansäureethylester“ */
  classic: Localized;
  M: number;
  bp: number | null;
  smell: Fruit | null;
  equation: string;
}

/** Summenformel aus C-Zahlen von Säure und Alkohol: C(n+m)H2(n+m)O2. */
export function esterFormula(cAcid: number, cAlc: number): string {
  const c = cAcid + cAlc;
  return `C${c}H${2 * c}O2`;
}

export function acidFormula(ac: Acid): string {
  return `C${ac.c > 1 ? ac.c : ''}H${2 * ac.c}O2`.replace(/^C1H/, 'CH');
}

export function alcoholFormula(al: Alcohol): string {
  return `C${al.c > 1 ? al.c : ''}H${2 * al.c + 2}O`;
}

export function ester(acidId: string, alcId: string): Ester {
  const ac = acid(acidId);
  const al = alcohol(alcId);
  const key = `${ac.id}-${al.id}`;
  const condensed = `${ac.rcoo}${al.r}`;
  const molecular = esterFormula(ac.c, al.c);
  const alkylDe = al.alkyl.de;
  const iupacDe = `${alkylDe}${ac.stem.de}`;
  const iupacEn = `${al.alkyl.en} ${ac.stem.en}`;
  const classicDe = /^\d/.test(alkylDe) ? `${ac.name.de}-${alkylDe.charAt(0)}${alkylDe.charAt(1)}${alkylDe.charAt(2).toLowerCase()}${alkylDe.slice(3)}ester` : `${ac.name.de}${alkylDe.charAt(0).toLowerCase()}${alkylDe.slice(1)}ester`;
  return {
    key,
    acid: ac,
    alcohol: al,
    condensed,
    molecular,
    iupac: L(iupacDe, iupacEn.charAt(0).toUpperCase() + iupacEn.slice(1)),
    classic: L(classicDe, `${ac.name.en} ${al.alkyl.en} ester`),
    M: molarMass(molecular),
    bp: ESTER_BP[key] ?? null,
    smell: ESTER_SMELL[key] ?? null,
    equation: `${ac.rcoo}H + ${al.r}OH <=> ${condensed} + H2O`,
  };
}

/** Alle Ester des Baukastens. */
export function allEsters(): Ester[] {
  return ACIDS.flatMap((ac) => ALCOHOLS.map((al) => ester(ac.id, al.id)));
}

/** Siedetemperatur-Vergleich: Säure, Alkohol, Ester, Wasser (°C). */
export function boilingComparison(e: Ester): { id: 'acid' | 'alcohol' | 'ester' | 'water'; bp: number | null; M: number; hbond: boolean }[] {
  return [
    { id: 'acid', bp: e.acid.bp, M: molarMass(acidFormula(e.acid)), hbond: true },
    { id: 'alcohol', bp: e.alcohol.bp, M: molarMass(alcoholFormula(e.alcohol)), hbond: true },
    { id: 'ester', bp: e.bp, M: e.M, hbond: false },
    { id: 'water', bp: 100, M: molarMass('H2O'), hbond: true },
  ];
}

/* ------------------------------------------------------------------ */
/* Versuch: drei Gläser im Wasserbad, Ausgießen, Titration               */
/* ------------------------------------------------------------------ */

export type TubeKind = 'ohne' | 'kat' | 'ueber';
export const TUBE_KINDS: readonly TubeKind[] = ['ohne', 'kat', 'ueber'];

/** Ansatz je Glas in mol (0,1-mol-Maßstab). */
export const SCALE = 0.1;
/** Schwefelsäure im Glas mit Katalysator (mol), etwa 0,1 mL konz. */
export const N_H2SO4 = 0.001875;
/** Probe für die Titration: Anteil der Mischung */
export const SAMPLE_FRACTION = 0.1;
/** Konzentration der Natronlauge (mol/L) */
export const C_NAOH = 0.5;

export interface Tube {
  kind: TubeKind;
  /** Umsatz in Einheiten des 1-mol-Ansatzes */
  sample: Sample;
  poured: boolean;
}

export interface Bench {
  tubes: Tube[];
  /** Zeit im Wasserbad (min) */
  minutes: number;
  heat: boolean;
}

export function tubeRun(kind: TubeKind, heat: boolean): EqRun {
  return {
    n0: { acid: 1, alc: kind === 'ueber' ? 2 : 1, ester: 0, water: 0 },
    cat: kind !== 'ohne',
    warm: heat,
    mark: false,
    events: [],
  };
}

export function newBench(heat: boolean): Bench {
  return { tubes: TUBE_KINDS.map((kind) => ({ kind, sample: startSample(tubeRun(kind, heat)), poured: false })), minutes: 0, heat };
}

/** Wasserbad weiterlaufen lassen (dt in min). */
export function stepBench(b: Bench, dtMin: number): void {
  if (dtMin <= 0) return;
  b.minutes += dtMin;
  for (const t of b.tubes) {
    if (t.poured) continue;
    const run = tubeRun(t.kind, b.heat);
    const k = rateConstant(run.cat, b.heat);
    const h = dtMin / 60;
    const sub = Math.max(1, Math.ceil((h * k) / 0.01));
    for (let i = 0; i < sub; i++) t.sample = stepAmounts(t.sample, k, h / sub);
  }
}

/** Esterstoffmenge im Glas (mol). */
export function tubeEster(t: Tube): number {
  return t.sample.n.ester * SCALE;
}

/** Geruchsstufe 0 (kein) bis 3 (stark) nach der Estermenge. */
export function smellLevel(t: Tube): 0 | 1 | 2 | 3 {
  const e = tubeEster(t);
  if (e < 0.002) return 0;
  if (e < 0.015) return 1;
  if (e < 0.045) return 2;
  return 3;
}

/** Volumen der Esterphase nach dem Ausgießen (mL; M = 88,11 g/mol, ρ = 0,90 g/mL). */
export function esterVolume(t: Tube): number {
  return (tubeEster(t) * 88.11) / 0.9;
}

export interface Titration {
  /** Blindwert der Schwefelsäure (mL) */
  blank: number;
  /** Verbrauch an Natronlauge (mL) */
  volume: number;
  /** n(Säure) in der ganzen Mischung (mol), aus der Titration zurückgerechnet */
  nAcid: number;
  /** Ester, Alkohol, Wasser daraus (mol) */
  nEster: number;
  nAlc: number;
  /** Q bzw. K_c */
  q: number;
}

/** Titration einer Probe (1/10) mit Natronlauge c = 0,5 mol/L. */
export function titrate(t: Tube): Titration {
  const nAcidTube = t.sample.n.acid * SCALE;
  const cat = t.kind !== 'ohne';
  const blankMol = cat ? 2 * N_H2SO4 * SAMPLE_FRACTION : 0;
  const naoh = nAcidTube * SAMPLE_FRACTION + blankMol;
  const volume = (naoh / C_NAOH) * 1000;
  const blank = (blankMol / C_NAOH) * 1000;
  // Rückrechnung wie im Unterricht (gerundete Ablesung auf 0,05 mL)
  const read = Math.round(volume * 20) / 20;
  const nAcid = (((read - blank) / 1000) * C_NAOH) / SAMPLE_FRACTION;
  const n0 = tubeRun(t.kind, true).n0;
  const nE = Math.max(0, n0.acid * SCALE - nAcid);
  const nAlc = n0.alc * SCALE - nE;
  return { blank, volume: read, nAcid, nEster: nE, nAlc, q: nAcid > 0 && nAlc > 0 ? (nE * nE) / (nAcid * nAlc) : Infinity };
}

export type Observation = 'none' | 'weak' | 'clear' | 'strong';

export function observation(t: Tube): Observation {
  return (['none', 'weak', 'clear', 'strong'] as const)[smellLevel(t)];
}

/** Gleichung zum Ausgießen in Natriumcarbonat-Lösung (Restsäure). */
export const CARBONATE_EQUATION = '2 CH3COOH + CO3^2- -> 2 CH3COO- + H2O + CO2';

/* ------------------------------------------------------------------ */
/* Übungsaufgaben                                                       */
/* ------------------------------------------------------------------ */

export const TASK_COUNT = 14;

export interface EsTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Localized;
  options: Localized[] | null;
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

const pick = <T,>(items: readonly T[], rand: () => number): T => items[Math.floor(rand() * items.length) % items.length]!;

const de = (v: number, d = 0) => v.toFixed(d).replace('.', ',').replace('-', '−');
const en = (v: number, d = 0) => v.toFixed(d).replace('-', '−');

/** Formel mit tiefgestellten Ziffern (für Aufgabentexte). */
export function sub(formula: string): string {
  const map: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  return formula.replace(/([A-Za-z)])(\d+)/g, (_m, p: string, d: string) => p + d.replace(/\d/g, (x) => map[x]!));
}

/** Aufgabe Nummer n (1, 2, … ; nach 14 beginnt die Reihe mit neuen Zahlen von vorn). */
export function makeTask(n: number): EsTask {
  const nn = Math.max(1, Math.round(n));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = rng(nn * 37 + kind);
  const level: 'basic' | 'advanced' = kind <= 7 ? 'basic' : 'advanced';
  const choice = (question: Localized, opts: Localized[], correct: number, solution: Localized): EsTask => {
    const s = shuffled(opts, correct, rand);
    return { n: nn, kind, level, question, options: s.items, answer: s.answer, solution };
  };
  const numeric = (question: Localized, answer: number, tolerance: number, unit: string, solution: Localized): EsTask => ({ n: nn, kind, level, question, options: null, answer, tolerance, unit, solution });
  switch (kind) {
    case 1:
      return choice(
        L('Ethansäure und Ethanol reagieren zu Ethylethanoat und Wasser. Welcher Reaktionstyp ist das?', 'Ethanoic acid and ethanol react to give ethyl ethanoate and water. Which type of reaction is it?'),
        [L('Kondensation (Veresterung)', 'condensation (esterification)'), L('Neutralisation', 'neutralisation'), L('Redoxreaktion', 'redox reaction'), L('radikalische Substitution', 'radical substitution')],
        0,
        L('Zwei Moleküle verbinden sich unter Abspaltung eines kleinen Moleküls (Wasser): Kondensation. Es entstehen keine Ionen, es ist keine Neutralisation.', 'Two molecules join and a small molecule (water) is released: condensation. No ions form; it is not a neutralisation.'),
      );
    case 2: {
      const ac = pick(ACIDS.slice(0, 4), rand);
      const al = pick(ALCOHOLS.filter((x) => x.id !== 'iso' && x.id !== 'oc'), rand);
      const e = ester(ac.id, al.id);
      const others = allEsters().filter((x) => x.key !== e.key && (x.acid.id === ac.id || x.alcohol.id === al.id));
      const wrong1 = others[0] ?? ester('c1', 'me');
      const wrong2 = others[others.length - 1] ?? ester('c4', 'bu');
      return choice(
        L(`Wie heißt der Ester aus ${ac.name.de} und ${al.name.de}?`, `What is the name of the ester made from ${ac.name.en.toLowerCase()} and ${al.name.en.toLowerCase()}?`),
        [e.iupac, wrong1.iupac, wrong2.iupac, L(`${al.alkyl.de}${ac.name.de.toLowerCase()}`, `${al.alkyl.en} ${ac.name.en.toLowerCase()}`)],
        0,
        L(`Alkylrest des Alkohols + Stamm der Säure + „-oat“: ${e.iupac.de} (${e.classic.de}), ${sub(e.condensed)}.`, `Alkyl group of the alcohol + stem of the acid + “-oate”: ${e.iupac.en}, ${sub(e.condensed)}.`),
      );
    }
    case 3: {
      const pairs: [string, string][] = [
        ['c2', 'iso'],
        ['c4', 'et'],
        ['c4', 'me'],
        ['c2', 'pr'],
        ['c2', 'oc'],
        ['c1', 'et'],
      ];
      const [ai, li] = pairs[(round + Math.floor(rand() * pairs.length)) % pairs.length]!;
      const e = ester(ai, li);
      const wrongs = [ester(li === 'me' ? 'c1' : 'c2', ai === 'c4' ? 'bu' : 'me'), ester(ai === 'c1' ? 'c2' : 'c1', li), ester(ai, li === 'et' ? 'me' : 'et')];
      const label = (x: Ester) => L(`${x.acid.name.de} + ${x.alcohol.name.de}`, `${x.acid.name.en} + ${x.alcohol.name.en.toLowerCase()}`);
      const smell = e.smell ? L(` (riecht nach ${FRUIT_NAMES[e.smell].de})`, ` (smells of ${FRUIT_NAMES[e.smell].en})`) : L('', '');
      return choice(
        L(`Aus welcher Säure und welchem Alkohol entsteht ${e.iupac.de}${smell.de}?`, `Which acid and which alcohol give ${e.iupac.en}${smell.en}?`),
        [label(e), ...wrongs.filter((w, i) => w.key !== e.key && wrongs.findIndex((x) => x.key === w.key) === i).slice(0, 3).map(label)],
        0,
        L(`Der vordere Teil des Namens (${e.alcohol.alkyl.de}) stammt vom Alkohol ${e.alcohol.name.de}, der hintere (-${e.acid.stem.de}) von der ${e.acid.name.de}.`, `The first part of the name (${e.alcohol.alkyl.en}) comes from the alcohol ${e.alcohol.name.en.toLowerCase()}, the second (-${e.acid.stem.en}) from ${e.acid.name.en.toLowerCase()}.`),
      );
    }
    case 4:
      return choice(
        L('Warum gibt man bei der Estersynthese einige Tropfen konzentrierte Schwefelsäure zu?', 'Why are a few drops of concentrated sulfuric acid added in the ester synthesis?'),
        [
          L('Sie ist Katalysator (H⁺) und bindet Wasser; die Reaktion wird schneller, das Gleichgewicht verschiebt sich etwas zum Ester.', 'It is the catalyst (H⁺) and binds water; the reaction gets faster and the equilibrium shifts a little towards the ester.'),
          L('Sie neutralisiert die Ethansäure.', 'It neutralises the ethanoic acid.'),
          L('Sie liefert den Sauerstoff für das Wasser.', 'It provides the oxygen for the water.'),
          L('Sie wird zum Ester umgesetzt.', 'It is turned into the ester.'),
        ],
        0,
        L('H⁺ protoniert den Carbonyl-Sauerstoff und wird am Ende zurückgebildet (Katalysator). Konzentrierte Schwefelsäure ist außerdem hygroskopisch und entzieht Wasser (Le Chatelier).', 'H⁺ protonates the carbonyl oxygen and is regenerated at the end (catalyst). Concentrated sulfuric acid is also hygroscopic and removes water (Le Chatelier).'),
      );
    case 5:
      return choice(
        L('Man setzt Ethansäure mit der dreifachen Stoffmenge Ethanol um. Was bewirkt der Überschuss?', 'Ethanoic acid reacts with three times the amount of ethanol. What does the excess do?'),
        [
          L('Das Gleichgewicht verschiebt sich zum Ester; es wird mehr Säure umgesetzt.', 'The equilibrium shifts towards the ester; more acid reacts.'),
          L('Die Gleichgewichtskonstante wird größer.', 'The equilibrium constant gets larger.'),
          L('Nichts, nur die Geschwindigkeit ändert sich.', 'Nothing, only the rate changes.'),
          L('Es bildet sich weniger Ester, weil mehr Wasser entsteht.', 'Less ester forms because more water is produced.'),
        ],
        0,
        L('Le Chatelier: Mehr Edukt → Q < K → Hinreaktion, bis Q = K. K_c bleibt 4. Bei 1 : 3 werden etwa 90 % der Säure umgesetzt statt 67 %.', 'Le Chatelier: more reactant → Q < K → forward reaction until Q = K. K_c stays 4. At 1 : 3 about 90 % of the acid react instead of 67 %.'),
      );
    case 6:
      return choice(
        L('Warum ist die Verseifung (Ester + Natronlauge) im Gegensatz zur Veresterung nicht umkehrbar?', 'Why is saponification (ester + sodium hydroxide) not reversible, unlike esterification?'),
        [
          L('Es entsteht das Carboxylat-Ion; es ist kein Elektrophil mehr und reagiert nicht mit dem Alkohol zurück.', 'The carboxylate ion forms; it is no longer an electrophile and does not react back with the alcohol.'),
          L('Natronlauge ist ein Katalysator, der nur in eine Richtung wirkt.', 'Sodium hydroxide is a catalyst that works only in one direction.'),
          L('Der Alkohol verdampft immer sofort.', 'The alcohol always evaporates at once.'),
          L('Bei der Verseifung entsteht kein Alkohol.', 'No alcohol forms in saponification.'),
        ],
        0,
        L('Im letzten Schritt reagiert die Säure mit dem stark basischen Alkoholat zum mesomeriestabilisierten Carboxylat-Ion. Dessen Carbonyl-C ist durch die negative Ladung kaum noch elektrophil. OH⁻ wird verbraucht.', 'In the last step the acid reacts with the strongly basic alkoxide to give the resonance-stabilised carboxylate ion. Its carbonyl carbon is hardly electrophilic because of the negative charge. OH⁻ is used up.'),
      );
    case 7:
      return choice(
        L('Ethylethanoat (M = 88 g/mol) siedet bei 77 °C, Ethansäure (M = 60 g/mol) bei 118 °C. Warum?', 'Ethyl ethanoate (M = 88 g/mol) boils at 77 °C, ethanoic acid (M = 60 g/mol) at 118 °C. Why?'),
        [
          L('Zwischen Estermolekülen gibt es keine Wasserstoffbrücken, zwischen Säuremolekülen schon.', 'There are no hydrogen bonds between ester molecules, but there are between acid molecules.'),
          L('Der Ester ist leichter als die Säure.', 'The ester is lighter than the acid.'),
          L('Der Ester ist ein Salz.', 'The ester is a salt.'),
          L('Die Säure enthält mehr Sauerstoff-Atome.', 'The acid contains more oxygen atoms.'),
        ],
        0,
        L('Der Ester hat kein H-Atom am Sauerstoff; es wirken nur Dipol-Dipol- und Van-der-Waals-Kräfte. Carbonsäuren bilden über Wasserstoffbrücken sogar Doppelmoleküle (Dimere).', 'The ester has no H atom on oxygen; only dipole–dipole and van der Waals forces act. Carboxylic acids even form double molecules (dimers) through hydrogen bonds.'),
      );
    case 8:
      return choice(
        L('Ethanol mit ¹⁸O-markiertem Sauerstoff reagiert mit Ethansäure (Säurekatalyse). Wo findet man das ¹⁸O?', 'Ethanol labelled with ¹⁸O reacts with ethanoic acid (acid catalysis). Where is the ¹⁸O found?'),
        [L('im Ester (Ethoxy-Gruppe)', 'in the ester (ethoxy group)'), L('im Wasser', 'in the water'), L('je zur Hälfte in Ester und Wasser', 'half in the ester, half in the water'), L('in der Schwefelsäure', 'in the sulfuric acid')],
        0,
        L('Der Alkohol-Sauerstoff greift als Nukleophil am Carbonyl-C an und bleibt gebunden. Abgespalten wird eine (protonierte) OH-Gruppe der Säure: Das Wasser enthält Säure-Sauerstoff.', 'The alcohol oxygen attacks the carbonyl carbon as a nucleophile and stays bonded. A (protonated) OH group of the acid leaves: the water contains acid oxygen.'),
      );
    case 9: {
      const ac = pick(ACIDS, rand);
      const al = pick(ALCOHOLS, rand);
      const e = ester(ac.id, al.id);
      return numeric(
        L(`Berechne die molare Masse von ${e.iupac.de} (${sub(e.molecular)}). Atommassen: C 12,011; H 1,008; O 15,999 g/mol.`, `Calculate the molar mass of ${e.iupac.en} (${sub(e.molecular)}). Atomic masses: C 12.011; H 1.008; O 15.999 g/mol.`),
        Math.round(e.M * 100) / 100,
        0.2,
        'g/mol',
        L(
          `${ac.c + al.c} · 12,011 + ${2 * (ac.c + al.c)} · 1,008 + 2 · 15,999 = ${de(e.M, 2)} g/mol.`,
          `${ac.c + al.c} · 12.011 + ${2 * (ac.c + al.c)} · 1.008 + 2 · 15.999 = ${en(e.M, 2)} g/mol.`,
        ),
      );
    }
    case 10: {
      const sets = [
        [0.4, 0.4, 0.8, 0.8],
        [0.2, 0.8, 0.8, 0.8],
        [0.5, 2.0, 2.0, 2.0],
        [0.25, 1.0, 1.0, 1.0],
        [0.1, 0.9, 0.6, 0.6],
      ] as const;
      const [s, b, e, w] = sets[(round + Math.floor(rand() * sets.length)) % sets.length]!;
      const K = (e * w) / (s * b);
      return numeric(
        L(`Im Gleichgewicht liegen ${de(s, 2)} mol Ethansäure, ${de(b, 2)} mol Ethanol, ${de(e, 2)} mol Ester und ${de(w, 2)} mol Wasser vor. Berechne K_c.`, `At equilibrium there are ${en(s, 2)} mol ethanoic acid, ${en(b, 2)} mol ethanol, ${en(e, 2)} mol ester and ${en(w, 2)} mol water. Calculate K_c.`),
        Math.round(K * 100) / 100,
        0.05,
        '',
        L(
          `K_c = n(Ester) · n(Wasser) / (n(Säure) · n(Alkohol)) = ${de(e, 2)} · ${de(w, 2)} / (${de(s, 2)} · ${de(b, 2)}) = ${de(K, 2)}. Das Volumen kürzt sich, weil links und rechts gleich viele Teilchen stehen.`,
          `K_c = n(ester) · n(water) / (n(acid) · n(alcohol)) = ${en(e, 2)} · ${en(w, 2)} / (${en(s, 2)} · ${en(b, 2)}) = ${en(K, 2)}. The volume cancels because both sides have the same number of particles.`,
        ),
      );
    }
    case 11: {
      const b = pick([2, 3, 4, 0.5], rand);
      const x = equilibriumExtent({ acid: 1, alc: b, ester: 0, water: 0 });
      const Bq = 4 * (1 + b);
      const Cq = 4 * b;
      return numeric(
        L(`1 mol Ethansäure und ${de(b, 1)} mol Ethanol werden bis zum Gleichgewicht umgesetzt (K_c = 4). Wie viel Ester (mol) entsteht?`, `1 mol ethanoic acid and ${en(b, 1)} mol ethanol react until equilibrium (K_c = 4). How much ester (mol) forms?`),
        Math.round(x * 1000) / 1000,
        0.01,
        'mol',
        L(
          `x² / ((1 − x)(${de(b, 1)} − x)) = 4 → 3x² − ${de(Bq, 1)}x + ${de(Cq, 1)} = 0 → x = (${de(Bq, 1)} − √(${de(Bq * Bq - 12 * Cq, 1)})) / 6 = ${de(x, 3)} mol (die zweite Lösung ist größer als die Startmenge).`,
          `x² / ((1 − x)(${en(b, 1)} − x)) = 4 → 3x² − ${en(Bq, 1)}x + ${en(Cq, 1)} = 0 → x = (${en(Bq, 1)} − √(${en(Bq * Bq - 12 * Cq, 1)})) / 6 = ${en(x, 3)} mol (the other root is larger than the starting amount).`,
        ),
      );
    }
    case 12:
      return choice(
        L('Welches Teilchen ist im Schritt „nukleophiler Angriff“ der säurekatalysierten Veresterung das Nukleophil?', 'Which particle is the nucleophile in the step “nucleophilic attack” of the acid-catalysed esterification?'),
        [
          L('das O-Atom des Alkohols mit seinem freien Elektronenpaar', 'the O atom of the alcohol with its lone pair'),
          L('das positiv geladene C-Atom der protonierten Säure', 'the positively charged C atom of the protonated acid'),
          L('das Proton H⁺', 'the proton H⁺'),
          L('das Hydrogensulfat-Ion', 'the hydrogen sulfate ion'),
        ],
        0,
        L('Nukleophil = Teilchen mit freiem Elektronenpaar, das ein Elektronenmangel-Zentrum angreift: der Alkohol-Sauerstoff. Das Carbenium-C der protonierten Säure ist das Elektrophil.', 'Nucleophile = particle with a lone pair that attacks an electron-poor centre: the alcohol oxygen. The carbenium carbon of the protonated acid is the electrophile.'),
      );
    case 13: {
      const sets = [
        [1, 1, 1, 1],
        [0.5, 0.5, 2, 2],
        [1, 2, 1, 0.5],
        [0.4, 0.4, 0.8, 0.8],
      ] as const;
      const [s, b, e, w] = sets[(round + Math.floor(rand() * sets.length)) % sets.length]!;
      const Q = (e * w) / (s * b);
      const dir = Q < K_EST - 1e-9 ? 0 : Q > K_EST + 1e-9 ? 1 : 2;
      return choice(
        L(`Eine Mischung enthält ${de(s, 1)} mol Ethansäure, ${de(b, 1)} mol Ethanol, ${de(e, 1)} mol Ester und ${de(w, 1)} mol Wasser (K_c = 4, Katalysator vorhanden). Was passiert?`, `A mixture contains ${en(s, 1)} mol ethanoic acid, ${en(b, 1)} mol ethanol, ${en(e, 1)} mol ester and ${en(w, 1)} mol water (K_c = 4, catalyst present). What happens?`),
        [
          L('Es bildet sich weiterer Ester (Hinreaktion überwiegt).', 'More ester forms (forward reaction wins).'),
          L('Ester wird gespalten (Rückreaktion überwiegt).', 'Ester is split (reverse reaction wins).'),
          L('Nichts ändert sich an den Mengen (Gleichgewicht).', 'The amounts do not change (equilibrium).'),
        ],
        dir,
        L(
          `Q = ${de(e, 1)} · ${de(w, 1)} / (${de(s, 1)} · ${de(b, 1)}) = ${de(Q, 2)}. ${dir === 0 ? 'Q < K: Hinreaktion, bis Q = 4.' : dir === 1 ? 'Q > K: Rückreaktion, bis Q = 4.' : 'Q = K: Gleichgewicht; Hin- und Rückreaktion laufen gleich schnell weiter.'}`,
          `Q = ${en(e, 1)} · ${en(w, 1)} / (${en(s, 1)} · ${en(b, 1)}) = ${en(Q, 2)}. ${dir === 0 ? 'Q < K: forward reaction until Q = 4.' : dir === 1 ? 'Q > K: reverse reaction until Q = 4.' : 'Q = K: equilibrium; forward and reverse reactions continue at the same rate.'}`,
        ),
      );
    }
    case 14: {
      const m = pick([30, 15, 12, 24, 45], rand);
      const y = pick([0.67, 0.6, 0.75, 0.5], rand);
      const nA = m / 60.05;
      const mm = nA * y * 88.11;
      return numeric(
        L(`${de(m)} g Ethansäure (M = 60,05 g/mol) werden mit Ethanol verestert. Die Ausbeute beträgt ${de(y * 100)} %. Welche Masse Ethylethanoat (M = 88,11 g/mol) erhält man?`, `${en(m)} g ethanoic acid (M = 60.05 g/mol) are esterified with ethanol. The yield is ${en(y * 100)} %. What mass of ethyl ethanoate (M = 88.11 g/mol) is obtained?`),
        Math.round(mm * 10) / 10,
        0.3,
        'g',
        L(
          `n(Säure) = ${de(m)} g : 60,05 g/mol = ${de(nA, 4)} mol; Verhältnis 1 : 1, also m(Ester) = ${de(nA, 4)} mol · 88,11 g/mol · ${de(y, 2)} = ${de(mm, 1)} g.`,
          `n(acid) = ${en(m)} g : 60.05 g/mol = ${en(nA, 4)} mol; ratio 1 : 1, so m(ester) = ${en(nA, 4)} mol · 88.11 g/mol · ${en(y, 2)} = ${en(mm, 1)} g.`,
        ),
      );
    }
    default:
      return makeTask(1);
  }
}

export function checkTask(task: EsTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  const s = raw.trim().replace(/\s+/g, '').replace(/g\/mol$/i, '').replace(/mol$/i, '').replace(/g$/i, '').replace('−', '-').replace(',', '.');
  if (!s) return 'invalid';
  const v = Number(s);
  if (!Number.isFinite(v)) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) <= (task.tolerance ?? 0.5) + 1e-9 ? 'ok' : 'wrong';
}
