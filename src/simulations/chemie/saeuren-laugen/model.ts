/**
 * Rechenlogik „Saure und alkalische Lösungen, Indikatoren“ (Sek. I):
 * Lösungen aus Alltag und Labor, Indikatorfarben, Einordnung sauer /
 * neutral / alkalisch, Teilchenbild (H₃O⁺, OH⁻), Aufgaben.
 */
import { joinThousands } from '../../../sim-core';
import { INDICATORS, indicatorBaseFraction } from '../../../sim-core/chem';

const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

/* ------------------------------------------------------------------ */
/* Lösungen                                                            */
/* ------------------------------------------------------------------ */

export type Kind = 'sauer' | 'neutral' | 'alkalisch';

export interface Sample {
  id: string;
  name: Loc;
  /** Richtwert des pH */
  pH: number;
  /** ätzend (Gefahrenpiktogramm GHS05) */
  corrosive: boolean;
  /** Teilchen, die die Lösung sauer bzw. alkalisch machen, und Gegenion */
  ion: Loc;
  /** Herkunft */
  lab: boolean;
}

/** Richtwerte aus Schulbüchern; echte Proben schwanken. */
export const SAMPLES: Sample[] = [
  { id: 'salzsaeure', name: L('Salzsäure (verdünnt)', 'Hydrochloric acid (dilute)'), pH: 1, corrosive: true, ion: L('H₃O⁺ und Cl⁻', 'H₃O⁺ and Cl⁻'), lab: true },
  { id: 'zitrone', name: L('Zitronensaft', 'Lemon juice'), pH: 2.4, corrosive: false, ion: L('H₃O⁺ aus Citronensäure', 'H₃O⁺ from citric acid'), lab: false },
  { id: 'essig', name: L('Essig', 'Vinegar'), pH: 2.8, corrosive: false, ion: L('H₃O⁺ aus Essigsäure', 'H₃O⁺ from acetic acid'), lab: false },
  { id: 'cola', name: L('Cola', 'Cola'), pH: 2.5, corrosive: false, ion: L('H₃O⁺ aus Phosphorsäure', 'H₃O⁺ from phosphoric acid'), lab: false },
  { id: 'mineral', name: L('Sprudelwasser', 'Sparkling water'), pH: 5, corrosive: false, ion: L('H₃O⁺ aus Kohlensäure', 'H₃O⁺ from carbonic acid'), lab: false },
  { id: 'wasser', name: L('Destilliertes Wasser', 'Distilled water'), pH: 7, corrosive: false, ion: L('H₃O⁺ und OH⁻ gleich wenig', 'equally few H₃O⁺ and OH⁻'), lab: true },
  { id: 'kochsalz', name: L('Kochsalzlösung', 'Salt solution'), pH: 7, corrosive: false, ion: L('Na⁺ und Cl⁻ (neutral)', 'Na⁺ and Cl⁻ (neutral)'), lab: true },
  { id: 'natron', name: L('Natronlösung (Speisenatron)', 'Baking soda solution'), pH: 8.5, corrosive: false, ion: L('OH⁻ aus Hydrogencarbonat', 'OH⁻ from hydrogen carbonate'), lab: false },
  { id: 'seife', name: L('Seifenlösung', 'Soap solution'), pH: 10, corrosive: false, ion: L('OH⁻', 'OH⁻'), lab: false },
  { id: 'ammoniak', name: L('Salmiakgeist-Reiniger', 'Ammonia cleaner'), pH: 11.5, corrosive: false, ion: L('OH⁻ aus Ammoniak', 'OH⁻ from ammonia'), lab: false },
  { id: 'kalkwasser', name: L('Kalkwasser', 'Limewater'), pH: 12.4, corrosive: true, ion: L('Ca²⁺ und OH⁻', 'Ca²⁺ and OH⁻'), lab: true },
  { id: 'natronlauge', name: L('Natronlauge (verdünnt)', 'Sodium hydroxide solution (dilute)'), pH: 13, corrosive: true, ion: L('Na⁺ und OH⁻', 'Na⁺ and OH⁻'), lab: true },
];

export const sampleById = (id: string): Sample => SAMPLES.find((s) => s.id === id) ?? SAMPLES[0]!;

export function kindOf(pH: number): Kind {
  return pH < 6.95 ? 'sauer' : pH > 7.05 ? 'alkalisch' : 'neutral';
}

export const KIND_NAME: Record<Kind, Loc> = {
  sauer: L('sauer', 'acidic'),
  neutral: L('neutral', 'neutral'),
  alkalisch: L('alkalisch', 'alkaline'),
};

/* ------------------------------------------------------------------ */
/* Indikatoren                                                         */
/* ------------------------------------------------------------------ */

/** Farbnamen wie in `sim-core/chem` (`IndicatorColor`) */
export type Hue = 'colorless' | 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'violet' | 'pink';

export interface Ind {
  id: string;
  name: Loc;
  /** Farbstufen [pH, Farbe]; dazwischen wird gemischt */
  stops: [number, Hue][];
  /** Umschlagbereich (für die Tabelle) */
  range: [number, number] | null;
}

const fromCore = (id: string) => INDICATORS.find((i) => i.id === id)!;

/** Zwei Farbstufen aus den Kerndaten (Umschlagbereich) */
function coreStops(id: string): [number, Hue][] {
  const c = fromCore(id);
  return [
    [c.range[0], c.acidColor],
    [c.range[1], c.baseColor],
  ];
}

export const INDS: Ind[] = [
  {
    id: 'universal',
    name: L('Universalindikator', 'Universal indicator'),
    stops: [
      [1, 'red'],
      [3.5, 'orange'],
      [5.5, 'yellow'],
      [7, 'green'],
      [9.5, 'blue'],
      [12, 'violet'],
    ],
    range: null,
  },
  {
    id: 'rotkohl',
    name: L('Rotkohlsaft', 'Red cabbage juice'),
    stops: [
      [1.5, 'red'],
      [4, 'pink'],
      [6.5, 'violet'],
      [8.5, 'blue'],
      [10.5, 'green'],
      [13, 'yellow'],
    ],
    range: null,
  },
  { id: 'lackmus', name: L('Lackmus', 'Litmus'), stops: coreStops('litmus'), range: fromCore('litmus').range },
  { id: 'btb', name: L('Bromthymolblau', 'Bromothymol blue'), stops: [[6, 'yellow'], [6.9, 'green'], [7.6, 'blue']], range: fromCore('bromothymol-blue').range },
  { id: 'phph', name: L('Phenolphthalein', 'Phenolphthalein'), stops: coreStops('phenolphthalein'), range: fromCore('phenolphthalein').range },
];

export const indById = (id: string): Ind => INDS.find((i) => i.id === id) ?? INDS[0]!;

/** Farbstufen links und rechts und Mischanteil t (0 … 1) für einen pH-Wert */
export function indMix(ind: Ind, pH: number): { a: Hue; b: Hue; t: number } {
  const s = ind.stops;
  if (pH <= s[0]![0]) return { a: s[0]![1], b: s[0]![1], t: 0 };
  for (let i = 1; i < s.length; i++) {
    const [p1, c1] = s[i]!;
    const [p0, c0] = s[i - 1]!;
    if (pH <= p1) {
      // Lackmus und Phenolphthalein: Umschlag nach Henderson-Hasselbalch
      if (s.length === 2) {
        const core = ind.id === 'lackmus' ? fromCore('litmus') : ind.id === 'phph' ? fromCore('phenolphthalein') : null;
        if (core) return { a: c0, b: c1, t: indicatorBaseFraction(core, pH) };
      }
      return { a: c0, b: c1, t: (pH - p0) / (p1 - p0) };
    }
  }
  const last = s[s.length - 1]![1];
  return { a: last, b: last, t: 0 };
}

/** Überwiegende Farbe (für Aufgaben und Beschriftung) */
export function mainHue(ind: Ind, pH: number): Hue {
  const m = indMix(ind, pH);
  // Lackmus im Umschlagbereich: Mischfarbe aus Rot und Blau
  if (ind.id === 'lackmus' && m.t > 0.15 && m.t < 0.85) return 'violet';
  return m.t < 0.5 ? m.a : m.b;
}

export const HUE_NAME: Record<Hue, Loc> = {
  colorless: L('farblos', 'colourless'),
  red: L('rot', 'red'),
  orange: L('orange', 'orange'),
  yellow: L('gelb', 'yellow'),
  green: L('grün', 'green'),
  blue: L('blau', 'blue'),
  violet: L('violett', 'violet'),
  pink: L('pink', 'pink'),
};

/* ------------------------------------------------------------------ */
/* Teilchenbild                                                        */
/* ------------------------------------------------------------------ */

/**
 * Anzahl gezeichneter H₃O⁺- und OH⁻-Ionen (nicht maßstabsgetreu: in
 * Wirklichkeit ändert sich die Anzahl je pH-Stufe um den Faktor 10).
 */
export function ionCounts(pH: number): { h3o: number; oh: number } {
  const d = 7 - pH;
  if (Math.abs(d) < 0.05) return { h3o: 1, oh: 1 };
  const n = Math.round(1 + 2 * Math.abs(d));
  return d > 0 ? { h3o: n, oh: 0 } : { h3o: 0, oh: n };
}

/** Wievielmal so viele H₃O⁺-Ionen hat pH a gegenüber pH b? */
export const ratioH3O = (a: number, b: number): number => 10 ** (b - a);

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

export type TaskKind = 'classify' | 'universal' | 'phph' | 'litmus' | 'ionAcid' | 'ionBase' | 'danger' | 'phFromColor' | 'compare' | 'rotkohl' | 'tenfold' | 'dilute';
export const TASK_KINDS: TaskKind[] = ['classify', 'universal', 'phph', 'litmus', 'ionAcid', 'ionBase', 'danger', 'phFromColor', 'compare', 'rotkohl', 'tenfold', 'dilute'];

export interface AcidTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  unit?: string;
  solution: Loc;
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

/** Auswahlaufgabe aus Farbnamen; die Nachbarfarbe, die mit in der Mischung steckt, ist keine „falsche“ Antwort */
function hueChoice(r: () => number, ind: Ind, pH: number, pool: Hue[]): { choices: Loc[]; answer: number } {
  const right = mainHue(ind, pH);
  const m = indMix(ind, pH);
  const wrong = pool.filter((h) => h !== right && h !== m.a && h !== m.b).map((h) => HUE_NAME[h]);
  return shuffle(r, HUE_NAME[right], wrong);
}

const num = (l: 'de' | 'en', x: number) => (l === 'de' ? String(x).replace('.', ',') : String(x));

export function makeTask(n: number): AcidTask {
  const k = TASK_KINDS[(Math.max(1, Math.round(n)) - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 71);
  switch (k) {
    case 'classify': {
      const s = pick(r, SAMPLES.filter((x) => Math.abs(x.pH - 7) > 1 || x.pH === 7));
      const right = KIND_NAME[kindOf(s.pH)];
      const c = shuffle(r, right, Object.values(KIND_NAME).filter((x) => x !== right));
      return {
        kind: k,
        level: 1,
        text: L(`${s.name.de} hat etwa pH ${num('de', s.pH)}. Ist die Lösung sauer, neutral oder alkalisch?`, `${s.name.en} has a pH of about ${num('en', s.pH)}. Is the solution acidic, neutral or alkaline?`),
        choices: c.choices,
        answer: c.answer,
        tol: 0,
        solution: L(`pH < 7 sauer, pH = 7 neutral, pH > 7 alkalisch. ${s.name.de}: ${right.de}.`, `pH < 7 acidic, pH = 7 neutral, pH > 7 alkaline. ${s.name.en}: ${right.en}.`),
      };
    }
    case 'universal': {
      const s = pick(r, SAMPLES.filter((x) => ['salzsaeure', 'essig', 'wasser', 'seife', 'natronlauge'].includes(x.id)));
      const c = hueChoice(r, indById('universal'), s.pH, ['red', 'green', 'blue', 'violet', 'yellow']);
      return {
        kind: k,
        level: 1,
        text: L(`Welche Farbe zeigt Universalindikator in ${s.name.de} (pH ≈ ${num('de', s.pH)})?`, `What colour does universal indicator show in ${s.name.en.toLowerCase()} (pH ≈ ${num('en', s.pH)})?`),
        choices: c.choices,
        answer: c.answer,
        tol: 0,
        solution: L('Universalindikator: rot (stark sauer) – orange – gelb – grün (neutral) – blau – violett (stark alkalisch).', 'Universal indicator: red (strongly acidic) – orange – yellow – green (neutral) – blue – violet (strongly alkaline).'),
      };
    }
    case 'phph': {
      const right = sampleById(pick(r, ['seife', 'natronlauge', 'kalkwasser', 'ammoniak'])).name;
      const wrong = ['essig', 'wasser', 'zitrone', 'kochsalz'].map((id) => sampleById(id).name);
      const c = shuffle(r, right, wrong);
      return {
        kind: k,
        level: 1,
        text: L('In welcher Lösung färbt sich Phenolphthalein pink?', 'In which solution does phenolphthalein turn pink?'),
        choices: c.choices,
        answer: c.answer,
        tol: 0,
        solution: L('Phenolphthalein ist in sauren und neutralen Lösungen farblos und wird erst in alkalischen Lösungen (ab pH ≈ 8,2) pink.', 'Phenolphthalein is colourless in acidic and neutral solutions and only turns pink in alkaline solutions (from pH ≈ 8.2).'),
      };
    }
    case 'litmus': {
      const acid = r() < 0.5;
      const right = acid ? HUE_NAME.red : HUE_NAME.blue;
      const c = shuffle(r, right, [acid ? HUE_NAME.blue : HUE_NAME.red, HUE_NAME.green, HUE_NAME.colorless]);
      return {
        kind: k,
        level: 1,
        text: acid ? L('Welche Farbe hat Lackmus in einer sauren Lösung?', 'What colour is litmus in an acidic solution?') : L('Welche Farbe hat Lackmus in einer alkalischen Lösung?', 'What colour is litmus in an alkaline solution?'),
        choices: c.choices,
        answer: c.answer,
        tol: 0,
        solution: L('Lackmus: rot in sauren, blau in alkalischen Lösungen (dazwischen violett).', 'Litmus: red in acidic, blue in alkaline solutions (violet in between).'),
      };
    }
    case 'ionAcid': {
      const c = shuffle(r, L('Oxonium-Ionen H₃O⁺', 'oxonium ions H₃O⁺'), [L('Hydroxid-Ionen OH⁻', 'hydroxide ions OH⁻'), L('Chlorid-Ionen Cl⁻', 'chloride ions Cl⁻'), L('Natrium-Ionen Na⁺', 'sodium ions Na⁺')]);
      return {
        kind: k,
        level: 1,
        text: L('Welche Teilchen machen eine Lösung sauer?', 'Which particles make a solution acidic?'),
        choices: c.choices,
        answer: c.answer,
        tol: 0,
        solution: L('Saure Lösungen enthalten mehr Oxonium-Ionen H₃O⁺ als reines Wasser. Beispiel: HCl + H₂O → H₃O⁺ + Cl⁻.', 'Acidic solutions contain more oxonium ions H₃O⁺ than pure water. Example: HCl + H₂O → H₃O⁺ + Cl⁻.'),
      };
    }
    case 'ionBase': {
      const c = shuffle(r, L('Hydroxid-Ionen OH⁻', 'hydroxide ions OH⁻'), [L('Oxonium-Ionen H₃O⁺', 'oxonium ions H₃O⁺'), L('Natrium-Ionen Na⁺', 'sodium ions Na⁺'), L('Wassermoleküle H₂O', 'water molecules H₂O')]);
      return {
        kind: k,
        level: 1,
        text: L('Welche Teilchen machen eine Lösung alkalisch?', 'Which particles make a solution alkaline?'),
        choices: c.choices,
        answer: c.answer,
        tol: 0,
        solution: L('Alkalische Lösungen (Laugen) enthalten Hydroxid-Ionen OH⁻. Beispiel: NaOH → Na⁺ + OH⁻ in Wasser.', 'Alkaline solutions contain hydroxide ions OH⁻. Example: NaOH → Na⁺ + OH⁻ in water.'),
      };
    }
    case 'danger': {
      const right = sampleById(pick(r, ['salzsaeure', 'natronlauge'])).name;
      const c = shuffle(r, right, ['zitrone', 'seife', 'mineral'].map((id) => sampleById(id).name));
      return {
        kind: k,
        level: 1,
        text: L('Welche Flasche trägt das Gefahrenpiktogramm „ätzend“ (GHS05)?', 'Which bottle carries the hazard pictogram “corrosive” (GHS05)?'),
        choices: c.choices,
        answer: c.answer,
        tol: 0,
        solution: L('Stark saure und stark alkalische Lösungen sind ätzend: Schutzbrille und Handschuhe tragen!', 'Strongly acidic and strongly alkaline solutions are corrosive: wear goggles and gloves!'),
      };
    }
    case 'phFromColor': {
      const g = pick(r, [
        { h: 'green' as Hue, pH: 7, tol: 0.1 },
        { h: 'red' as Hue, pH: 1.5, tol: 0.5 },
        { h: 'violet' as Hue, pH: 12.5, tol: 0.12 },
        { h: 'yellow' as Hue, pH: 5.5, tol: 0.15 },
      ]);
      return {
        kind: k,
        level: 2,
        text: L(`Universalindikator färbt sich ${HUE_NAME[g.h].de}. Schätze den pH-Wert.`, `Universal indicator turns ${HUE_NAME[g.h].en}. Estimate the pH.`),
        answer: g.pH,
        tol: g.tol,
        solution: L(`${HUE_NAME[g.h].de} entspricht etwa pH ${num('de', g.pH)} (Farbskala des Universalindikators).`, `${HUE_NAME[g.h].en} matches about pH ${num('en', g.pH)} (universal indicator colour chart).`),
      };
    }
    case 'compare': {
      const a = sampleById(pick(r, ['zitrone', 'salzsaeure']));
      const b = sampleById(pick(r, ['mineral', 'essig']));
      const stronger = a.pH < b.pH ? a : b;
      const c = shuffle(r, stronger.name, [stronger === a ? b.name : a.name, L('Beide gleich sauer', 'both equally acidic'), L('Das kann man nicht sagen', 'you cannot tell')]);
      return {
        kind: k,
        level: 1,
        text: L(`Was ist saurer: ${a.name.de} (pH ${num('de', a.pH)}) oder ${b.name.de} (pH ${num('de', b.pH)})?`, `Which is more acidic: ${a.name.en.toLowerCase()} (pH ${num('en', a.pH)}) or ${b.name.en.toLowerCase()} (pH ${num('en', b.pH)})?`),
        choices: c.choices,
        answer: c.answer,
        tol: 0,
        solution: L('Je kleiner der pH-Wert, desto saurer die Lösung.', 'The lower the pH, the more acidic the solution.'),
      };
    }
    case 'rotkohl': {
      const s = sampleById(pick(r, ['essig', 'seife', 'natronlauge']));
      const c = hueChoice(r, indById('rotkohl'), s.pH, ['red', 'pink', 'blue', 'green', 'yellow', 'violet']);
      return {
        kind: k,
        level: 2,
        text: L(`Rotkohlsaft wird zu ${s.name.de} (pH ≈ ${num('de', s.pH)}) gegeben. Welche Farbe entsteht?`, `Red cabbage juice is added to ${s.name.en.toLowerCase()} (pH ≈ ${num('en', s.pH)}). What colour appears?`),
        choices: c.choices,
        answer: c.answer,
        tol: 0,
        solution: L('Rotkohlsaft: rot – pink – violett – blau – grün – gelb mit steigendem pH.', 'Red cabbage juice: red – pink – violet – blue – green – yellow as the pH rises.'),
      };
    }
    case 'tenfold': {
      const a = pick(r, [2, 3, 4]);
      const d = pick(r, [1, 2, 3]);
      return {
        kind: k,
        level: 2,
        text: L(`Eine Lösung hat pH ${a}, eine andere pH ${a + d}. Wievielmal so viele H₃O⁺-Ionen enthält die erste?`, `One solution has pH ${a}, another pH ${a + d}. How many times as many H₃O⁺ ions does the first contain?`),
        answer: ratioH3O(a, a + d),
        tol: 0.01,
        solution: L(`Jede pH-Stufe bedeutet zehnmal so viele H₃O⁺-Ionen: 10^${d} = ${ratioH3O(a, a + d)}.`, `Each pH step means ten times as many H₃O⁺ ions: 10^${d} = ${ratioH3O(a, a + d)}.`),
      };
    }
    case 'dilute': {
      const a = pick(r, [1, 2, 3]);
      return {
        kind: k,
        level: 2,
        text: L(`Salzsäure mit pH ${a} wird mit Wasser auf das Zehnfache verdünnt. Welchen pH-Wert hat sie danach?`, `Hydrochloric acid with pH ${a} is diluted tenfold with water. What is its pH afterwards?`),
        answer: a + 1,
        tol: 0.01,
        solution: L(`Zehnmal weniger H₃O⁺-Ionen pro Liter: Der pH-Wert steigt um 1 auf ${a + 1}.`, `Ten times fewer H₃O⁺ ions per litre: the pH rises by 1 to ${a + 1}.`),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const t = input.trim().replace(/\s/g, '').replace(',', '.').replace(/^ph=?/i, '');
  if (!t || !/^[-+]?\d*\.?\d+$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: AcidTask, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.choices) return Math.round(x) === task.answer;
  return Math.abs(x - task.answer) <= Math.max(task.tol * Math.abs(task.answer), 1e-9);
}
