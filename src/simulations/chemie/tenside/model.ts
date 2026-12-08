/**
 * Tenside: Aufbau, Oberflächenspannung und Mizellen, Waschvorgang,
 * Seife in hartem und saurem Wasser. Reine Rechenlogik ohne Zeichnen.
 */

type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ---------- Tensid-Arten ---------- */

export type SurfKind = 'anion' | 'nichtion' | 'kation';

export interface Surfactant {
  id: string;
  name: Loc;
  short: Loc;
  kind: SurfKind;
  /** Kohlenstoffatome im unpolaren Rest */
  tailC: number;
  /** Kopfgruppe als Formeltext */
  head: string;
  /** Gegenion */
  counter: string;
  /** Summenformel des Tensid-Teilchens (Ion oder Molekül) */
  formula: string;
  /** Benzolring zwischen Kette und Kopf (LAS) */
  ring?: boolean;
  /** Wird durch Ca²⁺/Mg²⁺ gefällt */
  hardSensitive: boolean;
  /** Fällt in saurer Lösung als Fettsäure aus */
  acidSensitive: boolean;
  use: Loc;
}

export const SURFACTANTS: Surfactant[] = [
  {
    id: 'seife',
    name: L('Seife (Natriumstearat)', 'Soap (sodium stearate)'),
    short: L('Seife', 'Soap'),
    kind: 'anion',
    tailC: 17,
    head: 'COO⁻',
    counter: 'Na⁺',
    formula: 'C₁₇H₃₅COO⁻',
    hardSensitive: true,
    acidSensitive: true,
    use: L('Kernseife, Handseife. Entsteht durch Verseifung: Fett + Natronlauge → Glycerin + Seife. Die Lösung reagiert alkalisch.', 'Bar soap, hand soap. Made by saponification: fat + sodium hydroxide solution → glycerol + soap. The solution is alkaline.'),
  },
  {
    id: 'las',
    name: L('Alkylbenzolsulfonat (LAS)', 'Alkylbenzene sulfonate (LAS)'),
    short: L('LAS', 'LAS'),
    kind: 'anion',
    tailC: 12,
    head: 'SO₃⁻',
    counter: 'Na⁺',
    formula: 'C₁₂H₂₅–C₆H₄–SO₃⁻',
    ring: true,
    hardSensitive: false,
    acidSensitive: false,
    use: L('Häufigstes Tensid in Waschmitteln. Biologisch abbaubar, weil die Kette unverzweigt ist.', 'The most common surfactant in detergents. Biodegradable because the chain is unbranched.'),
  },
  {
    id: 'sds',
    name: L('Natriumdodecylsulfat (SDS)', 'Sodium dodecyl sulfate (SDS)'),
    short: L('SDS', 'SDS'),
    kind: 'anion',
    tailC: 12,
    head: 'OSO₃⁻',
    counter: 'Na⁺',
    formula: 'C₁₂H₂₅OSO₃⁻',
    hardSensitive: false,
    acidSensitive: false,
    use: L('In Shampoo und Zahnpasta (als Natriumlaurylsulfat). Bildet viel Schaum.', 'In shampoo and toothpaste (as sodium lauryl sulfate). Produces a lot of foam.'),
  },
  {
    id: 'nio',
    name: L('Fettalkoholethoxylat', 'Fatty alcohol ethoxylate'),
    short: L('nichtionisch', 'non-ionic'),
    kind: 'nichtion',
    tailC: 12,
    head: '(OCH₂CH₂)₇OH',
    counter: '',
    formula: 'C₁₂H₂₅(OCH₂CH₂)₇OH',
    hardSensitive: false,
    acidSensitive: false,
    use: L('In Wasch- und Spülmitteln. Ohne Ladung: Der Kopf ist durch viele O-Atome hydrophil (Wasserstoffbrücken). Unempfindlich gegen hartes Wasser.', 'In detergents and washing-up liquids. No charge: the head is hydrophilic because of its many O atoms (hydrogen bonds). Not affected by hard water.'),
  },
  {
    id: 'kation',
    name: L('Kationtensid (Quat)', 'Cationic surfactant (quat)'),
    short: L('kationisch', 'cationic'),
    kind: 'kation',
    tailC: 16,
    head: 'N(CH₃)₃⁺',
    counter: 'Cl⁻',
    formula: 'C₁₆H₃₃N(CH₃)₃⁺',
    hardSensitive: false,
    acidSensitive: false,
    use: L('In Weichspülern und Desinfektionsmitteln. Der positive Kopf haftet an den negativ geladenen Fasern; die Ketten nach außen machen die Wäsche weich.', 'In fabric softeners and disinfectants. The positive head sticks to the negatively charged fibres; the chains facing outwards make the laundry soft.'),
  },
];

export const surfById = (id: string): Surfactant => SURFACTANTS.find((s) => s.id === id) ?? SURFACTANTS[0]!;

export const KIND_NAME: Record<SurfKind, Loc> = {
  anion: L('Aniontensid (Kopf negativ geladen)', 'anionic surfactant (head negatively charged)'),
  nichtion: L('nichtionisches Tensid (Kopf ungeladen)', 'non-ionic surfactant (head uncharged)'),
  kation: L('Kationtensid (Kopf positiv geladen)', 'cationic surfactant (head positively charged)'),
};

/* ---------- Oberflächenspannung (SDS, 20 °C) ---------- */

/** Oberflächenspannung von Wasser in mN/m */
export const SIGMA_WATER = 72.8;
/** kritische Mizellkonzentration von SDS in mmol/L */
export const CMC = 8.2;
/** Szyszkowski-Parameter: a in mmol/L, B in mN/m (B = R·T·Γmax) */
export const SZ_A = 0.1;
export const SZ_B = 7.65;
/** Unterhalb dieser Oberflächenspannung sinkt die Büroklammer (Modellwert) */
export const CLIP_LIMIT = 50;
/** Moleküle je Mizelle (SDS, Literatur etwa 60) */
export const AGGREGATION = 62;

/** σ in mN/m bei der SDS-Konzentration c (mmol/L); über der CMC konstant */
export function surfaceTension(c: number): number {
  const ce = Math.min(Math.max(c, 0), CMC);
  return SIGMA_WATER - SZ_B * Math.log(1 + ce / SZ_A);
}

/** Bedeckung der Oberfläche 0…1 (Langmuir) */
export function coverage(c: number): number {
  const ce = Math.min(Math.max(c, 0), CMC);
  return ce / (ce + SZ_A);
}

/** Konzentration der Tensid-Teilchen, die in Mizellen gebunden sind (mmol/L) */
export function micellised(c: number): number {
  return Math.max(0, c - CMC);
}

/** Mizellen je Liter in mmol/L */
export function micelleConc(c: number): number {
  return micellised(c) / AGGREGATION;
}

export const clipFloats = (c: number): boolean => surfaceTension(c) >= CLIP_LIMIT;

/* ---------- Hartes Wasser ---------- */

/** 1 °dH = 0,1783 mmol/L Erdalkali-Ionen */
export const DH_MMOL = 0.1783;
/** Wasser im Reagenzglas in L */
export const TUBE_VOLUME = 0.1;
/** Seife im Reagenzglas in mmol */
export const SOAP_MMOL = 0.5;

/** Härte in mmol/L */
export const hardnessMmol = (dh: number): number => dh * DH_MMOL;

export type HardnessRange = 'weich' | 'mittel' | 'hart';
/** Härtebereiche nach dem Wasch- und Reinigungsmittelgesetz */
export function hardnessRange(dh: number): HardnessRange {
  const m = hardnessMmol(dh);
  return m < 1.5 ? 'weich' : m <= 2.5 ? 'mittel' : 'hart';
}

export const RANGE_NAME: Record<HardnessRange, Loc> = {
  weich: L('weich', 'soft'),
  mittel: L('mittel', 'medium'),
  hart: L('hart', 'hard'),
};

export interface HardResult {
  /** Erdalkali-Ionen im Glas in mmol */
  ions: number;
  /** als Kalkseife gefällte Seife in mmol */
  precipitated: number;
  /** freie, waschaktive Seife in mmol */
  free: number;
  /** Anteil freier Seife 0…1 */
  freeShare: number;
  /** als Fettsäure ausgefallene Seife in mmol */
  acid: number;
}

/**
 * Reagenzglas mit 100 mL Wasser der Härte dh (°dH) und 0,5 mmol Tensid.
 * Seife: 2 R–COO⁻ + Ca²⁺ → (R–COO)₂Ca↓; mit Essig: R–COO⁻ + H₃O⁺ → R–COOH↓ + H₂O.
 */
export function hardWater(dh: number, surf: 'seife' | 'synth', acid: boolean): HardResult {
  const ions = hardnessMmol(Math.max(0, dh)) * TUBE_VOLUME;
  if (surf === 'synth') return { ions, precipitated: 0, free: SOAP_MMOL, freeShare: 1, acid: 0 };
  if (acid) return { ions, precipitated: 0, free: 0, freeShare: 0, acid: SOAP_MMOL };
  const precipitated = Math.min(SOAP_MMOL, 2 * ions);
  const free = SOAP_MMOL - precipitated;
  return { ions, precipitated, free, freeShare: free / SOAP_MMOL, acid: 0 };
}

/** Härte, bei der die Seife gerade vollständig gefällt ist (°dH) */
export const soapLimitDh = (): number => SOAP_MMOL / (2 * DH_MMOL * TUBE_VOLUME);

/* ---------- Waschvorgang ---------- */

export interface WashStep {
  from: number;
  title: Loc;
  text: Loc;
}

export const WASH_STEPS: WashStep[] = [
  { from: 0, title: L('1 Benetzen', '1 Wetting'), text: L('Tenside senken die Oberflächenspannung. Das Wasser dringt in die Fasern ein und erreicht den Fettfleck.', 'Surfactants lower the surface tension. The water penetrates the fibres and reaches the grease stain.') },
  { from: 0.25, title: L('2 Anlagern', '2 Adsorbing'), text: L('Die unpolaren Schwänze dringen ins Fett ein, die Köpfe bleiben im Wasser. Auch die Faser wird mit Tensiden belegt.', 'The non-polar tails penetrate the grease, the heads stay in the water. The fibre is also covered with surfactants.') },
  { from: 0.45, title: L('3 Ablösen', '3 Rolling up'), text: L('Die gleich geladenen Köpfe auf Fett und Faser stoßen sich ab. Das Fett zieht sich zu einem Tröpfchen zusammen und löst sich (unterstützt durch Bewegung und Wärme).', 'The heads on the grease and on the fibre carry the same charge and repel each other. The grease contracts into a droplet and comes off (helped by movement and heat).') },
  { from: 0.7, title: L('4 Abtransport', '4 Dispersing'), text: L('Das Fetttröpfchen ist ganz von Tensiden umhüllt (Mizelle) und schwebt im Wasser. Die negativ geladene Hülle verhindert, dass es sich wieder an die Faser setzt.', 'The grease droplet is completely surrounded by surfactants (micelle) and floats in the water. The negatively charged shell stops it settling on the fibre again.') },
];

export function washStep(p: number): number {
  let k = 0;
  WASH_STEPS.forEach((s, i) => {
    if (p >= s.from) k = i;
  });
  return k;
}

/** Randwinkel des Fetttropfens in Grad (flach → kugelig) */
export function contactAngle(p: number): number {
  const t = Math.min(1, Math.max(0, (p - 0.4) / 0.3));
  return 35 + t * 145;
}

/* ---------- Aufgaben ---------- */

export type TaskKind = 'head' | 'surface' | 'micelle' | 'cmc' | 'sigma' | 'steps' | 'hardEq' | 'hardCalc' | 'acid' | 'kinds' | 'softener' | 'clip';
export const TASK_KINDS: TaskKind[] = ['head', 'surface', 'steps', 'hardEq', 'clip', 'kinds', 'micelle', 'cmc', 'sigma', 'hardCalc', 'acid', 'softener'];

export interface TenTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  solution: Loc;
  /** Bild zur Aufgabe: Tensid-Modell */
  show?: { surf: string };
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

const fmt = (x: number, d: number, lang: 'de' | 'en') => {
  const s = x.toFixed(d);
  return lang === 'de' ? s.replace('.', ',') : s;
};

export function makeTask(kind: TaskKind, r: () => number): TenTask {
  switch (kind) {
    case 'head': {
      const s = pick(r, SURFACTANTS.slice(0, 3));
      const x = shuffled(r, L('hydrophil (wasserfreundlich)', 'hydrophilic (water-loving)'), [L('hydrophob (wasserabweisend)', 'hydrophobic (water-repelling)'), L('weder noch', 'neither')]);
      return { kind, level: 1, text: L(`Wie verhält sich die Kopfgruppe ${s.head} des abgebildeten Tensids gegenüber Wasser?`, `How does the head group ${s.head} of the surfactant shown behave towards water?`), ...x, tol: 0, show: { surf: s.id }, solution: L('Hydrophil: Die geladene Kopfgruppe wird von Wassermolekülen umhüllt (Hydratation). Der lange Kohlenwasserstoff-Rest ist hydrophob und lipophil.', 'Hydrophilic: the charged head group is surrounded by water molecules (hydration). The long hydrocarbon chain is hydrophobic and lipophilic.') };
    }
    case 'surface': {
      const x = shuffled(r, L('Köpfe im Wasser, Schwänze in die Luft', 'heads in the water, tails in the air'), [L('Schwänze im Wasser, Köpfe in die Luft', 'tails in the water, heads in the air'), L('flach auf der Oberfläche liegend', 'lying flat on the surface')]);
      return { kind, level: 1, text: L('Wie ordnen sich Tensid-Teilchen an der Wasseroberfläche an?', 'How do surfactant particles arrange themselves at the water surface?'), ...x, tol: 0, solution: L('Die hydrophilen Köpfe tauchen ins Wasser, die hydrophoben Schwänze ragen in die Luft. So stören sie die Anziehung zwischen den Wassermolekülen an der Oberfläche, und die Oberflächenspannung sinkt.', 'The hydrophilic heads dip into the water, the hydrophobic tails stick out into the air. This disturbs the attraction between the water molecules at the surface, and the surface tension drops.') };
    }
    case 'micelle': {
      const x = shuffled(r, L('Schwänze innen, Köpfe außen', 'tails inside, heads outside'), [L('Köpfe innen, Schwänze außen', 'heads inside, tails outside'), L('ungeordnet', 'random')]);
      return { kind, level: 1, text: L('Wie sind die Tensid-Teilchen in einer Mizelle in Wasser angeordnet?', 'How are the surfactant particles arranged in a micelle in water?'), ...x, tol: 0, solution: L('Die hydrophoben Schwänze zeigen nach innen und meiden so das Wasser, die hydrophilen Köpfe bilden die Hülle zum Wasser.', 'The hydrophobic tails point inwards and so avoid the water, the hydrophilic heads form the shell facing the water.') };
    }
    case 'cmc': {
      const x = shuffled(r, L('Sie bleibt etwa gleich; es bilden sich weitere Mizellen.', 'It stays about the same; more micelles form.'), [L('Sie sinkt immer weiter.', 'It keeps on falling.'), L('Sie steigt wieder an.', 'It rises again.')]);
      return { kind, level: 2, text: L('Was geschieht mit der Oberflächenspannung, wenn man oberhalb der kritischen Mizellkonzentration (CMC) noch mehr Tensid zugibt?', 'What happens to the surface tension if more surfactant is added above the critical micelle concentration (CMC)?'), ...x, tol: 0, solution: L('Die Oberfläche ist an der CMC voll besetzt. Zusätzliches Tensid geht in Mizellen; die Oberflächenspannung ändert sich kaum noch.', 'At the CMC the surface is fully covered. Additional surfactant goes into micelles; the surface tension hardly changes any more.') };
    }
    case 'sigma': {
      const c = pick(r, [0.5, 1, 2, 4]);
      const s = surfaceTension(c);
      return { kind, level: 2, text: L(`Berechne mit σ = 72,8 mN/m − 7,65 mN/m · ln(1 + c/0,1 mmol/L) die Oberflächenspannung einer SDS-Lösung mit c = ${fmt(c, 1, 'de')} mmol/L (in mN/m, eine Nachkommastelle).`, `Using σ = 72.8 mN/m − 7.65 mN/m · ln(1 + c/0.1 mmol/L), calculate the surface tension of an SDS solution with c = ${fmt(c, 1, 'en')} mmol/L (in mN/m, one decimal place).`), answer: Math.round(s * 10) / 10, tol: 0.15, solution: L(`σ = 72,8 − 7,65 · ln(1 + ${fmt(c / SZ_A, 0, 'de')}) = ${fmt(s, 1, 'de')} mN/m.`, `σ = 72.8 − 7.65 · ln(1 + ${fmt(c / SZ_A, 0, 'en')}) = ${fmt(s, 1, 'en')} mN/m.`) };
    }
    case 'steps': {
      const x = shuffled(r, L('Benetzen – Anlagern – Ablösen – Abtransport', 'wetting – adsorbing – rolling up – dispersing'), [L('Ablösen – Benetzen – Anlagern – Abtransport', 'rolling up – wetting – adsorbing – dispersing'), L('Anlagern – Abtransport – Benetzen – Ablösen', 'adsorbing – dispersing – wetting – rolling up')]);
      return { kind, level: 1, text: L('In welcher Reihenfolge laufen die Schritte des Waschvorgangs ab?', 'In which order do the steps of washing take place?'), ...x, tol: 0, solution: L('Benetzen (Wasser dringt ein), Anlagern (Schwänze ins Fett), Ablösen (Fett rollt sich zum Tröpfchen auf), Abtransport (Tröpfchen in der Tensid-Hülle).', 'Wetting (water penetrates), adsorbing (tails into the grease), rolling up (grease forms a droplet), dispersing (droplet inside a shell of surfactant).') };
    }
    case 'hardEq': {
      const x = shuffled(r, L('2 C₁₇H₃₅COO⁻ + Ca²⁺ → (C₁₇H₃₅COO)₂Ca↓', '2 C₁₇H₃₅COO⁻ + Ca²⁺ → (C₁₇H₃₅COO)₂Ca↓'), [L('C₁₇H₃₅COO⁻ + Ca²⁺ → C₁₇H₃₅COOCa↓', 'C₁₇H₃₅COO⁻ + Ca²⁺ → C₁₇H₃₅COOCa↓'), L('C₁₇H₃₅COO⁻ + Na⁺ → C₁₇H₃₅COONa↓', 'C₁₇H₃₅COO⁻ + Na⁺ → C₁₇H₃₅COONa↓')]);
      return { kind, level: 1, text: L('Welche Gleichung beschreibt die Bildung von Kalkseife in hartem Wasser?', 'Which equation describes the formation of lime soap in hard water?'), ...x, tol: 0, show: { surf: 'seife' }, solution: L('Ein Calcium-Ion (2+) bindet zwei Seifen-Anionen (je 1−). Die Kalkseife ist schwer löslich und fällt als graue Flocken aus; diese Seife wäscht nicht mehr.', 'One calcium ion (2+) binds two soap anions (1− each). Lime soap is poorly soluble and precipitates as grey flakes; this soap no longer washes.') };
    }
    case 'hardCalc': {
      const dh = pick(r, [5, 8, 10, 12]);
      const res = hardWater(dh, 'seife', false);
      const pct = Math.round(res.freeShare * 100);
      return { kind, level: 2, text: L(`In 100 mL Wasser mit ${dh} °dH (1 °dH = 0,1783 mmol/L Ca²⁺) gibt man 0,5 mmol Seife. Wie viel Prozent der Seife bleiben waschaktiv (ganze Zahl)?`, `0.5 mmol soap is added to 100 mL water of ${dh} °dH (1 °dH = 0.1783 mmol/L Ca²⁺). What percentage of the soap stays active (whole number)?`), answer: pct, tol: 1, solution: L(`n(Ca²⁺) = ${dh} · 0,1783 mmol/L · 0,1 L = ${fmt(res.ions, 3, 'de')} mmol; gefällt werden 2 · ${fmt(res.ions, 3, 'de')} = ${fmt(res.precipitated, 3, 'de')} mmol Seife. Frei: ${fmt(res.free, 3, 'de')} mmol = ${pct} %.`, `n(Ca²⁺) = ${dh} · 0.1783 mmol/L · 0.1 L = ${fmt(res.ions, 3, 'en')} mmol; 2 · ${fmt(res.ions, 3, 'en')} = ${fmt(res.precipitated, 3, 'en')} mmol soap precipitates. Free: ${fmt(res.free, 3, 'en')} mmol = ${pct} %.`) };
    }
    case 'acid': {
      const x = shuffled(r, L('Die Seifen-Anionen werden protoniert; die Fettsäure fällt aus und wäscht nicht.', 'The soap anions are protonated; the fatty acid precipitates and does not wash.'), [L('Die Seife wird stärker, weil Essig Fett löst.', 'The soap gets stronger because vinegar dissolves grease.'), L('Nichts, Seife ist unempfindlich gegen Säuren.', 'Nothing, soap is not affected by acids.')]);
      return { kind, level: 2, text: L('Warum wäscht Seife in saurer Lösung (z. B. mit Essig) schlecht?', 'Why does soap wash poorly in acidic solution (e.g. with vinegar)?'), ...x, tol: 0, show: { surf: 'seife' }, solution: L('R–COO⁻ + H₃O⁺ → R–COOH + H₂O. Die Fettsäure hat keine geladene Kopfgruppe mehr, ist kaum wasserlöslich und schwimmt als Schicht oben.', 'R–COO⁻ + H₃O⁺ → R–COOH + H₂O. The fatty acid no longer has a charged head group, is hardly soluble in water and floats on top as a layer.') };
    }
    case 'kinds': {
      const x = shuffled(r, L('nichtionisch', 'non-ionic'), [L('anionisch', 'anionic'), L('kationisch', 'cationic')]);
      return { kind, level: 1, text: L('Zu welcher Gruppe gehört das abgebildete Tensid?', 'Which group does the surfactant shown belong to?'), ...x, tol: 0, show: { surf: 'nio' }, solution: L('Nichtionisch: Der Kopf aus mehreren Ethoxy-Gruppen (OCH₂CH₂) trägt keine Ladung, ist aber durch die O-Atome hydrophil.', 'Non-ionic: the head made of several ethoxy groups (OCH₂CH₂) carries no charge but is hydrophilic because of the O atoms.') };
    }
    case 'softener': {
      const x = shuffled(r, L('kationische', 'cationic'), [L('anionische', 'anionic'), L('nichtionische', 'non-ionic')]);
      return { kind, level: 2, text: L('Welche Tenside enthält Weichspüler, damit sie an den negativ geladenen Fasern haften?', 'Which surfactants does fabric softener contain so that they stick to the negatively charged fibres?'), ...x, tol: 0, show: { surf: 'kation' }, solution: L('Kationtenside: Der positive Kopf wird von der negativ geladenen Faser angezogen, die Ketten zeigen nach außen und machen den Stoff weich.', 'Cationic surfactants: the positive head is attracted by the negatively charged fibre, the chains point outwards and make the fabric soft.') };
    }
    case 'clip': {
      const x = shuffled(r, L('Sie sinkt.', 'It sinks.'), [L('Sie schwimmt weiter.', 'It keeps floating.'), L('Sie steigt höher.', 'It rises higher.')]);
      return { kind, level: 1, text: L('Eine Büroklammer liegt vorsichtig auf Wasser. Was passiert, wenn man einen Tropfen Spülmittel dazugibt?', 'A paper clip has been placed carefully on water. What happens when a drop of washing-up liquid is added?'), ...x, tol: 0, solution: L('Sie sinkt: Das Tensid senkt die Oberflächenspannung, die „Haut“ des Wassers trägt die Büroklammer nicht mehr.', 'It sinks: the surfactant lowers the surface tension, the "skin" of the water can no longer carry the paper clip.') };
    }
  }
}

export function taskFor(qn: number): TenTask {
  const n = Math.max(1, Math.round(qn));
  let seed = (n * 7919 + 47) % 2147483647;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return makeTask(TASK_KINDS[(n - 1) % TASK_KINDS.length]!, r);
}

export function checkTask(t: TenTask, raw: string): boolean | null {
  const v = Number(raw.trim().replace('−', '-').replace(',', '.'));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}
