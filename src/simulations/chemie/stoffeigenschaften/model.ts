/**
 * Stoffeigenschaften: Steckbriefe von 13 Stoffen, sechs Untersuchungen im Schullabor
 * (Dichte, Schmelz-/Siedetemperatur, elektrische Leitfähigkeit, Löslichkeit in Wasser,
 * Magnetismus, Brennprobe), Eingrenzen einer unbekannten Probe, Aufgaben.
 *
 * Quellen: CRC Handbook of Chemistry and Physics (Dichte bei 20 °C, Schmelz- und
 * Siedetemperatur bei Normaldruck), auf Schulbuchgenauigkeit gerundet. Paraffin
 * (Kerzenwachs) ist ein Gemisch und schmilzt in einem Bereich (etwa 50–60 °C), ebenso
 * Polyethylen (Kettenmoleküle verschiedener Länge, etwa 125–135 °C).
 * Zucker und Kalk (Calciumcarbonat) zersetzen sich beim Erhitzen.
 */

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/** Reproduzierbare Zufallszahlen (Mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Group = 'metall' | 'salz' | 'molekular' | 'sonstige';
export type Solubility = 'gut' | 'nicht' | 'mischbar';
export type Heat = 'schmilzt' | 'zersetzt' | 'bereich';

export interface Substance {
  id: string;
  name: Loc;
  /** fest oder flüssig bei 20 °C */
  liquid: boolean;
  /** Aussehen */
  look: Loc;
  /** Zeichenfarbe der Probe (Stofffarbe) */
  color: string;
  /** metallischer Glanz */
  shiny: boolean;
  /** Dichte in g/cm³ bei 20 °C */
  density: number;
  /** Schmelztemperatur in °C (bei Zersetzung: Beginn der Zersetzung) */
  mp: number;
  /** Ende des Schmelzbereichs (nur Gemische) */
  mpTo?: number;
  /** Siedetemperatur in °C (null: zersetzt sich vorher) */
  bp: number | null;
  heat: Heat;
  solubility: Solubility;
  /** leitet als Feststoff bzw. reine Flüssigkeit */
  conducts: boolean;
  /** Lösung in Wasser leitet (nur bei löslichen Stoffen) */
  solutionConducts: boolean;
  magnetic: boolean;
  burns: boolean;
  /** Beobachtung bei der Brennprobe */
  flame: Loc;
  /** verformbar (Metalle) oder spröde/weich */
  texture: Loc;
  group: Group;
}

const s = (o: Substance): Substance => o;

export const SUBSTANCES: readonly Substance[] = [
  s({ id: 'eisen', name: L('Eisen', 'Iron'), liquid: false, look: L('grau, metallisch glänzend', 'grey, metallic lustre'), color: '#8b8f94', shiny: true, density: 7.87, mp: 1538, bp: 2862, heat: 'schmilzt', solubility: 'nicht', conducts: true, solutionConducts: false, magnetic: true, burns: false, flame: L('glüht, brennt nicht (nur Eisenwolle verglüht)', 'glows, does not burn (only steel wool burns away)'), texture: L('verformbar', 'malleable'), group: 'metall' }),
  s({ id: 'kupfer', name: L('Kupfer', 'Copper'), liquid: false, look: L('rotbraun, metallisch glänzend', 'reddish brown, metallic lustre'), color: '#b8734a', shiny: true, density: 8.96, mp: 1085, bp: 2562, heat: 'schmilzt', solubility: 'nicht', conducts: true, solutionConducts: false, magnetic: false, burns: false, flame: L('glüht, wird schwarz (Oxid), brennt nicht', 'glows, turns black (oxide), does not burn'), texture: L('verformbar', 'malleable'), group: 'metall' }),
  s({ id: 'aluminium', name: L('Aluminium', 'Aluminium'), liquid: false, look: L('silbrig, metallisch glänzend', 'silvery, metallic lustre'), color: '#c3c7cc', shiny: true, density: 2.7, mp: 660, bp: 2519, heat: 'schmilzt', solubility: 'nicht', conducts: true, solutionConducts: false, magnetic: false, burns: false, flame: L('brennt nicht (nur als feines Pulver)', 'does not burn (only as fine powder)'), texture: L('verformbar', 'malleable'), group: 'metall' }),
  s({ id: 'gold', name: L('Gold', 'Gold'), liquid: false, look: L('gelb, metallisch glänzend', 'yellow, metallic lustre'), color: '#d4af37', shiny: true, density: 19.32, mp: 1064, bp: 2856, heat: 'schmilzt', solubility: 'nicht', conducts: true, solutionConducts: false, magnetic: false, burns: false, flame: L('bleibt unverändert', 'stays unchanged'), texture: L('sehr gut verformbar', 'very malleable'), group: 'metall' }),
  s({ id: 'kochsalz', name: L('Kochsalz', 'Table salt'), liquid: false, look: L('weiße Kristalle (Würfel)', 'white crystals (cubes)'), color: '#f3f3f1', shiny: false, density: 2.16, mp: 801, bp: 1465, heat: 'schmilzt', solubility: 'gut', conducts: false, solutionConducts: true, magnetic: false, burns: false, flame: L('knistert, färbt die Flamme gelb, brennt nicht', 'crackles, colours the flame yellow, does not burn'), texture: L('hart, spröde', 'hard, brittle'), group: 'salz' }),
  s({ id: 'zucker', name: L('Zucker', 'Sugar'), liquid: false, look: L('weiße Kristalle', 'white crystals'), color: '#f6f4ee', shiny: false, density: 1.59, mp: 186, bp: null, heat: 'zersetzt', solubility: 'gut', conducts: false, solutionConducts: false, magnetic: false, burns: true, flame: L('schmilzt, wird braun (Karamell), brennt dann', 'melts, turns brown (caramel), then burns'), texture: L('spröde', 'brittle'), group: 'molekular' }),
  s({ id: 'schwefel', name: L('Schwefel', 'Sulfur'), liquid: false, look: L('gelb, matt', 'yellow, dull'), color: '#e6cf33', shiny: false, density: 2.07, mp: 115, bp: 445, heat: 'schmilzt', solubility: 'nicht', conducts: false, solutionConducts: false, magnetic: false, burns: true, flame: L('brennt mit blauer Flamme, stechender Geruch', 'burns with a blue flame, pungent smell'), texture: L('spröde', 'brittle'), group: 'molekular' }),
  s({ id: 'graphit', name: L('Graphit (Kohlenstoff)', 'Graphite (carbon)'), liquid: false, look: L('schwarz, glänzend, färbt ab', 'black, shiny, leaves marks'), color: '#3b3c3f', shiny: true, density: 2.26, mp: 3600, bp: null, heat: 'schmilzt', solubility: 'nicht', conducts: true, solutionConducts: false, magnetic: false, burns: false, flame: L('glüht nur, brennt im Labor kaum', 'only glows, hardly burns in the lab'), texture: L('weich, schmiert', 'soft, greasy'), group: 'sonstige' }),
  s({ id: 'wachs', name: L('Kerzenwachs (Paraffin)', 'Candle wax (paraffin)'), liquid: false, look: L('weißlich, wachsartig', 'whitish, waxy'), color: '#eee6cf', shiny: false, density: 0.9, mp: 50, mpTo: 60, bp: null, heat: 'bereich', solubility: 'nicht', conducts: false, solutionConducts: false, magnetic: false, burns: true, flame: L('schmilzt, brennt mit gelber, rußender Flamme', 'melts, burns with a yellow, sooty flame'), texture: L('weich, knetbar', 'soft, mouldable'), group: 'sonstige' }),
  s({ id: 'kalk', name: L('Kalk (Calciumcarbonat)', 'Limestone (calcium carbonate)'), liquid: false, look: L('weiß, matt', 'white, dull'), color: '#ebeae4', shiny: false, density: 2.71, mp: 825, bp: null, heat: 'zersetzt', solubility: 'nicht', conducts: false, solutionConducts: false, magnetic: false, burns: false, flame: L('glüht hell, brennt nicht', 'glows brightly, does not burn'), texture: L('hart, spröde', 'hard, brittle'), group: 'salz' }),
  s({ id: 'polyethylen', name: L('Polyethylen (Kunststoff)', 'Polyethylene (plastic)'), liquid: false, look: L('weiß, durchscheinend, biegsam', 'white, translucent, flexible'), color: '#eef1f2', shiny: false, density: 0.95, mp: 125, mpTo: 135, bp: null, heat: 'bereich', solubility: 'nicht', conducts: false, solutionConducts: false, magnetic: false, burns: true, flame: L('schmilzt, tropft und brennt mit heller Flamme', 'melts, drips and burns with a bright flame'), texture: L('zäh, biegsam', 'tough, flexible'), group: 'sonstige' }),
  s({ id: 'wasser', name: L('Wasser', 'Water'), liquid: true, look: L('farblos, klar, flüssig', 'colourless, clear, liquid'), color: '#9cc9ee', shiny: false, density: 1.0, mp: 0, bp: 100, heat: 'schmilzt', solubility: 'mischbar', conducts: false, solutionConducts: false, magnetic: false, burns: false, flame: L('löscht die Flamme', 'puts the flame out'), texture: L('flüssig', 'liquid'), group: 'molekular' }),
  s({ id: 'ethanol', name: L('Ethanol (Alkohol)', 'Ethanol (alcohol)'), liquid: true, look: L('farblos, klar, flüssig, riecht', 'colourless, clear, liquid, smells'), color: '#d7ecf7', shiny: false, density: 0.79, mp: -114, bp: 78, heat: 'schmilzt', solubility: 'mischbar', conducts: false, solutionConducts: false, magnetic: false, burns: true, flame: L('brennt mit blassblauer Flamme', 'burns with a pale blue flame'), texture: L('flüssig', 'liquid'), group: 'molekular' }),
];

export function substanceById(id: string): Substance {
  return SUBSTANCES.find((x) => x.id === id) ?? SUBSTANCES[0]!;
}

export const GROUP_NAME: Record<Group, Loc> = {
  metall: L('Metall', 'metal'),
  salz: L('salzartig', 'salt-like'),
  molekular: L('molekular', 'molecular'),
  sonstige: L('andere', 'other'),
};

/* ------------------------------------------------------------------ */
/* Untersuchungen                                                      */
/* ------------------------------------------------------------------ */

export type TestId = 'dichte' | 'schmelzen' | 'leiten' | 'loesen' | 'magnet' | 'brennen';
export const TESTS: TestId[] = ['dichte', 'schmelzen', 'leiten', 'loesen', 'magnet', 'brennen'];

export const TEST_NAME: Record<TestId, Loc> = {
  dichte: L('Dichte', 'Density'),
  schmelzen: L('Schmelz-/Siedetemperatur', 'Melting/boiling point'),
  leiten: L('Elektrische Leitfähigkeit', 'Electrical conductivity'),
  loesen: L('Löslichkeit in Wasser', 'Solubility in water'),
  magnet: L('Magnetismus', 'Magnetism'),
  brennen: L('Brennprobe', 'Burning test'),
};

/** Höchste Temperatur, die man mit Heizblock und Thermometer im Schullabor messen kann */
export const LAB_MAX_T = 300;

/** Volumen der Probe in cm³ (je Stoff fest, damit die Messung reproduzierbar ist) */
export function sampleVolume(sub: Substance): number {
  const i = SUBSTANCES.indexOf(sub);
  return sub.liquid ? 20 : [8, 6, 12, 2, 10, 14, 9, 7, 16, 11, 13][i % 11]!;
}

export interface DensityMeasure {
  /** Masse in g (Waage, 0,1 g) */
  m: number;
  /** Wasserstand vorher und nachher im Messzylinder (ml) */
  v0: number;
  v1: number;
  /** Volumen in cm³ */
  V: number;
  rho: number;
}

/** Dichtemessung: Masse auf der Waage, Volumen durch Verdrängung (bei Flüssigkeiten direkt). */
export function measureDensity(sub: Substance): DensityMeasure {
  const V = sampleVolume(sub);
  const m = Math.round(sub.density * V * 10) / 10;
  const v0 = sub.liquid ? 0 : 30;
  return { m, v0, v1: v0 + V, V, rho: m / V };
}

export type HeatResult =
  | { kind: 'mp'; T: number }
  | { kind: 'range'; from: number; to: number }
  | { kind: 'decomp'; T: number }
  | { kind: 'bp'; T: number }
  | { kind: 'over'; T: number };

/** Ergebnis beim Erhitzen bis LAB_MAX_T (Flüssigkeiten: Siedetemperatur). */
export function heatResult(sub: Substance): HeatResult {
  if (sub.liquid) return sub.bp !== null && sub.bp <= LAB_MAX_T ? { kind: 'bp', T: sub.bp } : { kind: 'over', T: LAB_MAX_T };
  if (sub.heat === 'bereich') return { kind: 'range', from: sub.mp, to: sub.mpTo ?? sub.mp };
  if (sub.mp > LAB_MAX_T) return { kind: 'over', T: LAB_MAX_T };
  if (sub.heat === 'zersetzt') return { kind: 'decomp', T: sub.mp };
  return { kind: 'mp', T: sub.mp };
}

/** Temperaturverlauf beim gleichmäßigen Erhitzen (Heizkurve) zur Zeit t (s), Start 20 °C. */
export function heatingCurve(sub: Substance, t: number): number {
  const rate = 4; // °C/s
  const r = heatResult(sub);
  const plateau = 12; // s Haltezeit beim Schmelzen bzw. Sieden
  const start = 20;
  if (r.kind === 'mp' || r.kind === 'bp') {
    const t1 = (r.T - start) / rate;
    if (t <= t1) return start + rate * t;
    if (t <= t1 + plateau) return r.T;
    return Math.min(LAB_MAX_T, r.T + rate * (t - t1 - plateau));
  }
  if (r.kind === 'range') {
    // Gemisch: kein fester Haltepunkt, nur langsamerer Anstieg im Schmelzbereich
    const t1 = (r.from - start) / rate;
    const slow = rate / 4;
    const t2 = t1 + (r.to - r.from) / slow;
    if (t <= t1) return start + rate * t;
    if (t <= t2) return r.from + slow * (t - t1);
    return Math.min(LAB_MAX_T, r.to + rate * (t - t2));
  }
  return Math.min(LAB_MAX_T, start + rate * t);
}

/** Zeit (s), bis das Erhitzen fertig ist */
export function heatingDuration(sub: Substance): number {
  const r = heatResult(sub);
  if (r.kind === 'bp') return (r.T - 20) / 4 + 14;
  return (LAB_MAX_T - 20) / 4 + (r.kind === 'mp' ? 12 : r.kind === 'range' ? 40 : 0);
}

export interface Findings {
  dichte?: number;
  schmelzen?: HeatResult;
  leiten?: boolean;
  /** Lösung in Wasser leitet (nur wenn gelöst) */
  leitenLoesung?: boolean;
  loesen?: Solubility;
  /** schwimmt auf Wasser */
  schwimmt?: boolean;
  magnet?: boolean;
  brennen?: boolean;
}

/** Ergebnis einer Untersuchung als Befund. */
export function findingsOf(sub: Substance, tests: readonly TestId[]): Findings {
  const f: Findings = {};
  for (const t of tests) {
    if (t === 'dichte') f.dichte = measureDensity(sub).rho;
    else if (t === 'schmelzen') f.schmelzen = heatResult(sub);
    else if (t === 'leiten') {
      f.leiten = sub.conducts;
      if (sub.solubility === 'gut') f.leitenLoesung = sub.solutionConducts;
    } else if (t === 'loesen') {
      f.loesen = sub.solubility;
      f.schwimmt = sub.solubility === 'nicht' && sub.density < 1;
    } else if (t === 'magnet') f.magnet = sub.magnetic;
    else f.brennen = sub.burns;
  }
  return f;
}

/** Passt ein Stoff zu den Befunden? (Dichte auf ±5 %, Temperaturen auf ±3 °C) */
export function matches(sub: Substance, f: Findings): boolean {
  if (f.dichte !== undefined && Math.abs(sub.density - f.dichte) > 0.05 * sub.density) return false;
  if (f.schmelzen !== undefined) {
    const r = heatResult(sub);
    if (r.kind !== f.schmelzen.kind) return false;
    if (r.kind === 'range' && f.schmelzen.kind === 'range' && (Math.abs(r.from - f.schmelzen.from) > 3 || Math.abs(r.to - f.schmelzen.to) > 3)) return false;
    if (r.kind !== 'range' && f.schmelzen.kind !== 'range' && Math.abs(r.T - f.schmelzen.T) > 3) return false;
  }
  if (f.leiten !== undefined && sub.conducts !== f.leiten) return false;
  if (f.leitenLoesung !== undefined && (sub.solubility !== 'gut' || sub.solutionConducts !== f.leitenLoesung)) return false;
  if (f.loesen !== undefined && sub.solubility !== f.loesen) return false;
  if (f.schwimmt !== undefined && (sub.solubility === 'nicht' && sub.density < 1) !== f.schwimmt) return false;
  if (f.magnet !== undefined && sub.magnetic !== f.magnet) return false;
  if (f.brennen !== undefined && sub.burns !== f.brennen) return false;
  return true;
}

/** Stoffe, die nach den bisherigen Untersuchungen noch in Frage kommen. */
export function candidates(sub: Substance, tests: readonly TestId[]): Substance[] {
  const f = findingsOf(sub, tests);
  return SUBSTANCES.filter((x) => matches(x, f));
}

/** Kürzeste Liste von Untersuchungen, die den Stoff eindeutig bestimmt (Breitensuche). */
export function minimalTests(sub: Substance): TestId[] {
  for (let k = 1; k <= TESTS.length; k++) {
    const combos = combinations(TESTS, k);
    for (const c of combos) if (candidates(sub, c).length === 1) return c;
  }
  return [...TESTS];
}

function combinations<T>(xs: readonly T[], k: number): T[][] {
  if (k === 0) return [[]];
  const out: T[][] = [];
  xs.forEach((x, i) => {
    for (const rest of combinations(xs.slice(i + 1), k - 1)) out.push([x, ...rest]);
  });
  return out;
}

/** Zahl mit Dezimalkomma (de) bzw. -punkt (en), höchstens d Nachkommastellen; Minus als −. */
export function num(lang: 'de' | 'en', x: number, d = 2): string {
  const v = Math.round(x * 10 ** d) / 10 ** d;
  const s = String(Math.abs(v));
  return (v < 0 ? '−' : '') + (lang === 'de' ? s.replace('.', ',') : s);
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export type TaskKind =
  | 'rho'
  | 'byDensity'
  | 'magnet'
  | 'metal'
  | 'taste'
  | 'float'
  | 'identify'
  | 'mass'
  | 'volume'
  | 'mixture'
  | 'saltConducts'
  | 'graphite';
export const TASK_KINDS: TaskKind[] = ['rho', 'byDensity', 'magnet', 'metal', 'taste', 'float', 'identify', 'mass', 'volume', 'mixture', 'saltConducts', 'graphite'];

export interface PropTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  /** absolute Toleranz */
  tol: number;
  solution: Loc;
  choices?: Loc[];
  /** Stoff, der im Bild gezeigt wird */
  substance: string;
}

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

const SOLIDS = SUBSTANCES.filter((x) => !x.liquid);
const METALS = SUBSTANCES.filter((x) => x.group === 'metall');
const short = (x: Substance): Loc => L(x.name.de.replace(/ \(.*\)$/, ''), x.name.en.replace(/ \(.*\)$/, ''));

export function makeTask(n: number): PropTask {
  const kind = TASK_KINDS[(n - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 41);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  const de = (x: number, d = 2) => num('de', x, d);
  const en = (x: number, d = 2) => num('en', x, d);
  switch (kind) {
    case 'rho': {
      const sub = pick(SOLIDS);
      const d = measureDensity(sub);
      return {
        kind,
        level: 1,
        text: L(
          `Eine Probe hat die Masse ${de(d.m, 1)} g und das Volumen ${d.V} cm³. Berechne ihre Dichte in g/cm³.`,
          `A sample has a mass of ${en(d.m, 1)} g and a volume of ${d.V} cm³. Calculate its density in g/cm³.`,
        ),
        answer: d.rho,
        unit: 'g/cm³',
        tol: 0.03,
        solution: L(`ρ = m : V = ${de(d.m, 1)} g : ${d.V} cm³ ≈ ${de(d.rho)} g/cm³ – das passt zu ${short(sub).de}.`, `ρ = m ÷ V = ${en(d.m, 1)} g ÷ ${d.V} cm³ ≈ ${en(d.rho)} g/cm³ – that fits ${short(sub).en.toLowerCase()}.`),
        substance: sub.id,
      };
    }
    case 'byDensity': {
      const sub = pick(SOLIDS);
      const others = SOLIDS.filter((x) => Math.abs(x.density - sub.density) > 0.3);
      const wrong: Loc[] = [];
      while (wrong.length < 3) {
        const o = pick(others);
        if (!wrong.some((w) => w.de === short(o).de)) wrong.push(short(o));
      }
      const { choices, answer } = shuffled(r, short(sub), wrong);
      return {
        kind,
        level: 1,
        text: L(`Eine Probe hat die Dichte ${de(sub.density)} g/cm³. Welcher Stoff ist es?`, `A sample has a density of ${en(sub.density)} g/cm³. Which substance is it?`),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(`(${answer}) ${short(sub).de}. Die Dichte ist eine Stoffeigenschaft: Sie hängt nicht davon ab, wie groß die Probe ist.`, `(${answer}) ${short(sub).en}. Density is a property of the substance: it does not depend on how big the sample is.`),
        substance: sub.id,
      };
    }
    case 'magnet': {
      const right = L('Mit einem Magneten', 'With a magnet');
      const { choices, answer } = shuffled(r, right, [L('Am Glanz', 'By the lustre'), L('Mit der Leitfähigkeit', 'With conductivity'), L('Mit Wasser', 'With water')]);
      return {
        kind,
        level: 1,
        text: L('Wie unterscheidest du am schnellsten ein Stück Eisen von einem Stück Aluminium?', 'What is the quickest way to tell a piece of iron from a piece of aluminium?'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(`(${answer}) Eisen wird vom Magneten angezogen, Aluminium nicht. Beide glänzen und leiten den Strom.`, `(${answer}) Iron is attracted by a magnet, aluminium is not. Both are shiny and conduct electricity.`),
        substance: 'eisen',
      };
    }
    case 'metal': {
      const right = L('Sie leiten den elektrischen Strom und glänzen.', 'They conduct electricity and are shiny.');
      const { choices, answer } = shuffled(r, right, [
        L('Sie sind alle magnetisch.', 'They are all magnetic.'),
        L('Sie lösen sich in Wasser.', 'They dissolve in water.'),
        L('Sie brennen mit heller Flamme.', 'They burn with a bright flame.'),
      ]);
      return {
        kind,
        level: 1,
        text: L('Was haben alle Metalle gemeinsam?', 'What do all metals have in common?'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(`(${answer}) Alle Metalle leiten Strom und Wärme, glänzen und sind verformbar. Magnetisch sind nur wenige (Eisen, Nickel, Cobalt).`, `(${answer}) All metals conduct electricity and heat, are shiny and malleable. Only a few are magnetic (iron, nickel, cobalt).`),
        substance: pick(METALS).id,
      };
    }
    case 'taste': {
      const right = L('Nein, niemals: Im Labor wird nichts gekostet.', 'No, never: nothing is tasted in the lab.');
      const { choices, answer } = shuffled(r, right, [
        L('Ja, wenn der Stoff weiß ist.', 'Yes, if the substance is white.'),
        L('Ja, aber nur eine kleine Menge.', 'Yes, but only a small amount.'),
        L('Ja, wenn er wie Zucker aussieht.', 'Yes, if it looks like sugar.'),
      ]);
      return {
        kind,
        level: 1,
        text: L('Zwei weiße Pulver: Zucker oder Salz? Darf man im Labor eine Geschmacksprobe machen?', 'Two white powders: sugar or salt? May you taste them in the lab?'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}) Im Labor wird nie gekostet – auch Gift kann weiß sein. Unterscheiden kann man sie anders: Die Salzlösung leitet den Strom, Zucker wird beim Erhitzen braun.`,
          `(${answer}) Nothing is ever tasted in the lab – poison can be white too. You can tell them apart differently: the salt solution conducts electricity, sugar turns brown when heated.`,
        ),
        substance: 'kochsalz',
      };
    }
    case 'float': {
      const sub = pick(SUBSTANCES.filter((x) => !x.liquid && x.solubility === 'nicht'));
      const choices = [L('Sie schwimmt.', 'It floats.'), L('Sie sinkt.', 'It sinks.')];
      const answer = sub.density < 1 ? 1 : 2;
      return {
        kind,
        level: 1,
        text: L(`Eine Probe ${short(sub).de} (Dichte ${de(sub.density)} g/cm³) wird in Wasser (1 g/cm³) gelegt. Was passiert?`, `A sample of ${short(sub).en.toLowerCase()} (density ${en(sub.density)} g/cm³) is put into water (1 g/cm³). What happens?`),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution:
          answer === 1
            ? L(`(1) Die Dichte ist kleiner als die von Wasser – die Probe schwimmt.`, `(1) Its density is less than that of water – the sample floats.`)
            : L(`(2) Die Dichte ist größer als die von Wasser – die Probe sinkt.`, `(2) Its density is greater than that of water – the sample sinks.`),
        substance: sub.id,
      };
    }
    case 'identify': {
      const sub = pick(SOLIDS.filter((x) => x.id !== 'graphit'));
      const f = sub;
      const wrong: Loc[] = [];
      const others = SOLIDS.filter((x) => x.id !== sub.id);
      while (wrong.length < 3) {
        const o = pick(others);
        if (!wrong.some((w) => w.de === short(o).de)) wrong.push(short(o));
      }
      const { choices, answer } = shuffled(r, short(sub), wrong);
      const hr = heatResult(f);
      const heatDe = hr.kind === 'mp' ? `schmilzt bei ${hr.T} °C` : hr.kind === 'range' ? `schmilzt zwischen ${hr.from} und ${hr.to} °C` : hr.kind === 'decomp' ? `wird ab etwa ${hr.T} °C braun und zersetzt sich` : `schmilzt nicht bis ${LAB_MAX_T} °C`;
      const heatEn = hr.kind === 'mp' ? `melts at ${hr.T} °C` : hr.kind === 'range' ? `melts between ${hr.from} and ${hr.to} °C` : hr.kind === 'decomp' ? `turns brown and decomposes from about ${hr.T} °C` : `does not melt up to ${LAB_MAX_T} °C`;
      return {
        kind,
        level: 2,
        text: L(
          `Steckbrief: ${f.look.de}, Dichte ${de(f.density)} g/cm³, ${heatDe}, ${f.conducts ? 'leitet' : 'leitet nicht'}, ${f.solubility === 'gut' ? 'gut wasserlöslich' : 'nicht wasserlöslich'}. Welcher Stoff ist es?`,
          `Profile: ${f.look.en}, density ${en(f.density)} g/cm³, ${heatEn}, ${f.conducts ? 'conducts' : 'does not conduct'}, ${f.solubility === 'gut' ? 'very soluble in water' : 'insoluble in water'}. Which substance is it?`,
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(`(${answer}) ${short(sub).de}. Erst mehrere Eigenschaften zusammen bestimmen einen Stoff sicher.`, `(${answer}) ${short(sub).en}. Only several properties together identify a substance reliably.`),
        substance: sub.id,
      };
    }
    case 'mass': {
      const sub = pick(METALS);
      const V = pick([5, 10, 20, 25, 50]);
      const m = sub.density * V;
      return {
        kind,
        level: 2,
        text: L(`Wie schwer ist ein Würfel aus ${short(sub).de} mit ${V} cm³ Volumen? (Dichte ${de(sub.density)} g/cm³)`, `How heavy is a cube of ${short(sub).en.toLowerCase()} with a volume of ${V} cm³? (density ${en(sub.density)} g/cm³)`),
        answer: m,
        unit: 'g',
        tol: Math.max(0.5, m * 0.01),
        solution: L(`m = ρ · V = ${de(sub.density)} g/cm³ · ${V} cm³ ≈ ${de(m, 1)} g.`, `m = ρ · V = ${en(sub.density)} g/cm³ · ${V} cm³ ≈ ${en(m, 1)} g.`),
        substance: sub.id,
      };
    }
    case 'volume': {
      const v0 = pick([20, 30, 40, 50]);
      const V = pick([4, 6, 8, 12, 15]);
      const sub = pick(METALS);
      const m = Math.round(sub.density * V * 10) / 10;
      return {
        kind,
        level: 2,
        text: L(
          `Im Messzylinder stehen ${v0} ml Wasser. Nach dem Eintauchen eines Metallstücks (${de(m, 1)} g) steht das Wasser bei ${v0 + V} ml. Berechne die Dichte in g/cm³.`,
          `A measuring cylinder holds ${v0} ml of water. After a piece of metal (${en(m, 1)} g) is put in, the water is at ${v0 + V} ml. Calculate the density in g/cm³.`,
        ),
        answer: m / V,
        unit: 'g/cm³',
        tol: 0.05,
        solution: L(
          `V = ${v0 + V} ml − ${v0} ml = ${V} cm³ (1 ml = 1 cm³). ρ = ${de(m, 1)} g : ${V} cm³ ≈ ${de(m / V)} g/cm³ – ${short(sub).de}.`,
          `V = ${v0 + V} ml − ${v0} ml = ${V} cm³ (1 ml = 1 cm³). ρ = ${en(m, 1)} g ÷ ${V} cm³ ≈ ${en(m / V)} g/cm³ – ${short(sub).en.toLowerCase()}.`,
        ),
        substance: sub.id,
      };
    }
    case 'mixture': {
      const right = L('Kerzenwachs ist ein Gemisch und hat keine feste Schmelztemperatur.', 'Candle wax is a mixture and has no fixed melting point.');
      const { choices, answer } = shuffled(r, right, [
        L('Das Thermometer ist ungenau.', 'The thermometer is inaccurate.'),
        L('Kerzenwachs ist ein Metall.', 'Candle wax is a metal.'),
        L('Kerzenwachs zersetzt sich.', 'Candle wax decomposes.'),
      ]);
      return {
        kind,
        level: 2,
        text: L('Kerzenwachs wird zwischen 50 und 60 °C langsam weich und flüssig. Eis schmilzt genau bei 0 °C. Warum?', 'Candle wax slowly softens and melts between 50 and 60 °C. Ice melts at exactly 0 °C. Why?'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(`(${answer}) Reinstoffe haben eine feste Schmelztemperatur, Gemische einen Schmelzbereich.`, `(${answer}) Pure substances have a fixed melting point, mixtures a melting range.`),
        substance: 'wachs',
      };
    }
    case 'saltConducts': {
      const right = L('Nur die Lösung in Wasser leitet, der feste Kristall nicht.', 'Only the solution in water conducts, not the solid crystal.');
      const { choices, answer } = shuffled(r, right, [
        L('Fest und gelöst leitet Kochsalz.', 'Salt conducts both solid and dissolved.'),
        L('Kochsalz leitet nie.', 'Salt never conducts.'),
        L('Nur festes Kochsalz leitet.', 'Only solid salt conducts.'),
      ]);
      return {
        kind,
        level: 2,
        text: L('Leitet Kochsalz den elektrischen Strom?', 'Does table salt conduct electricity?'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(`(${answer}) Ein Salzkristall leitet nicht. In Wasser gelöst leitet Kochsalz gut – anders als Zucker. So kann man beide unterscheiden.`, `(${answer}) A salt crystal does not conduct. Dissolved in water, salt conducts well – unlike sugar. That is how you can tell them apart.`),
        substance: 'kochsalz',
      };
    }
    case 'graphite': {
      const right = L('Graphit (Kohlenstoff)', 'Graphite (carbon)');
      const { choices, answer } = shuffled(r, right, [L('Schwefel', 'Sulfur'), L('Kochsalz', 'Table salt'), L('Kerzenwachs', 'Candle wax')]);
      return {
        kind,
        level: 2,
        text: L('Welcher dieser Stoffe ist kein Metall, leitet aber trotzdem den elektrischen Strom?', 'Which of these substances is not a metal but still conducts electricity?'),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(`(${answer}) Graphit leitet – darum kann eine Bleistiftmine eine Lampe zum Leuchten bringen. Eine Eigenschaft allein reicht also nicht, um ein Metall zu erkennen.`, `(${answer}) Graphite conducts – that is why a pencil lead can make a lamp light up. So one property alone is not enough to recognise a metal.`),
        substance: 'graphit',
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  let s = input.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/g\/cm³$|g\/cm3$|g$|°C$/i, '');
  if (!s) return null;
  s = s.replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: PropTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  return Math.abs(x - task.answer) <= task.tol + 1e-9;
}
