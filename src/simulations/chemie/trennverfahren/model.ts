/**
 * Rechenlogik „Trennverfahren“: Gemische, Trennschritte und Aufgaben.
 *
 * Ein Gemisch besteht aus Portionen (je ein Gefäß). Ein Trennschritt wirkt auf
 * die erste noch gemischte Portion, für die er passt, und teilt sie auf.
 * Ziel: jeder Stoff einzeln (verdampftes Lösemittel gilt als entfernt).
 */

const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

/* ------------------------------------------------------------------ */
/* Stoffe                                                              */
/* ------------------------------------------------------------------ */

export type CompId = 'kies' | 'sand' | 'salz' | 'eisen' | 'schwefel' | 'wasser' | 'oel' | 'ethanol';

export interface Comp {
  id: CompId;
  name: Loc;
  liquid: boolean;
  /** Korngröße fester Stoffe */
  coarse: boolean;
  /** löst sich in Wasser */
  soluble: boolean;
  /** mischt sich mit Wasser (Flüssigkeiten) */
  miscible: boolean;
  /** Dichte in g/cm³ */
  density: number;
  /** Siedetemperatur in °C (null: verdampft im Labor nicht) */
  bp: number | null;
  magnetic: boolean;
  /** Zeichenfarbe */
  color: string;
}

const c = (o: Comp): Comp => o;

export const COMPS: Record<CompId, Comp> = {
  kies: c({ id: 'kies', name: L('Kies', 'Gravel'), liquid: false, coarse: true, soluble: false, miscible: false, density: 2.6, bp: null, magnetic: false, color: '#9a8f82' }),
  sand: c({ id: 'sand', name: L('Sand', 'Sand'), liquid: false, coarse: false, soluble: false, miscible: false, density: 2.65, bp: null, magnetic: false, color: '#d8b878' }),
  salz: c({ id: 'salz', name: L('Kochsalz', 'Salt'), liquid: false, coarse: false, soluble: true, miscible: false, density: 2.16, bp: null, magnetic: false, color: '#f2f2ef' }),
  eisen: c({ id: 'eisen', name: L('Eisenpulver', 'Iron powder'), liquid: false, coarse: false, soluble: false, miscible: false, density: 7.87, bp: null, magnetic: true, color: '#55595f' }),
  schwefel: c({ id: 'schwefel', name: L('Schwefel', 'Sulfur'), liquid: false, coarse: false, soluble: false, miscible: false, density: 2.07, bp: null, magnetic: false, color: '#e6cf33' }),
  wasser: c({ id: 'wasser', name: L('Wasser', 'Water'), liquid: true, coarse: false, soluble: false, miscible: true, density: 1.0, bp: 100, magnetic: false, color: '#8cc2ee' }),
  oel: c({ id: 'oel', name: L('Speiseöl', 'Cooking oil'), liquid: true, coarse: false, soluble: false, miscible: false, density: 0.92, bp: null, magnetic: false, color: '#e8c240' }),
  ethanol: c({ id: 'ethanol', name: L('Ethanol', 'Ethanol'), liquid: true, coarse: false, soluble: false, miscible: true, density: 0.79, bp: 78, magnetic: false, color: '#cfe6f4' }),
};

export const comp = (id: CompId): Comp => COMPS[id];

/* ------------------------------------------------------------------ */
/* Portionen und Gemischarten                                          */
/* ------------------------------------------------------------------ */

/** Inhalt eines Gefäßes; Reihenfolge wie in COMP_ORDER */
export type Portion = readonly CompId[];

const COMP_ORDER: CompId[] = ['kies', 'sand', 'eisen', 'schwefel', 'salz', 'oel', 'ethanol', 'wasser'];
export const sortPortion = (p: readonly CompId[]): CompId[] => COMP_ORDER.filter((x) => p.includes(x));

export const hasWater = (p: Portion) => p.includes('wasser');
export const liquidsOf = (p: Portion) => p.filter((x) => comp(x).liquid);
/** gelöste Stoffe (löslich und Wasser vorhanden) */
export const dissolvedOf = (p: Portion) => (hasWater(p) ? p.filter((x) => comp(x).soluble) : []);
/** ungelöste Feststoffe */
export const undissolvedOf = (p: Portion) => p.filter((x) => !comp(x).liquid && !(comp(x).soluble && hasWater(p)));
/** nicht mischbare Flüssigkeiten nebeneinander (Öl und eine wässrige Phase) */
export const immiscible = (p: Portion) => {
  const l = liquidsOf(p);
  return l.some((x) => !comp(x).miscible) && l.some((x) => comp(x).miscible);
};
export const isPure = (p: Portion) => p.length === 1;

export type MixKind = 'rein' | 'gemenge' | 'suspension' | 'emulsion' | 'loesung' | 'mehrere';

/** Gemischart nach Aussehen (für Klasse 7/8) */
export function mixKind(p: Portion): MixKind {
  if (isPure(p)) return 'rein';
  const liq = liquidsOf(p);
  if (!liq.length) return 'gemenge';
  const und = undissolvedOf(p).length > 0;
  const emu = immiscible(p);
  if (und && emu) return 'mehrere';
  if (und) return 'suspension';
  if (emu) return 'emulsion';
  return 'loesung';
}

export const MIX_KIND_NAME: Record<MixKind, Loc> = {
  rein: L('Reinstoff', 'pure substance'),
  gemenge: L('Gemenge (fest in fest)', 'mixture of solids'),
  suspension: L('Suspension (fest in flüssig)', 'suspension (solid in liquid)'),
  emulsion: L('Emulsion (flüssig in flüssig)', 'emulsion (liquid in liquid)'),
  loesung: L('Lösung (klar)', 'solution (clear)'),
  mehrere: L('Suspension und Emulsion', 'suspension and emulsion'),
};

/* ------------------------------------------------------------------ */
/* Gemische                                                            */
/* ------------------------------------------------------------------ */

export type MixId = 'kiessand' | 'eisenschwefel' | 'sandwasser' | 'salzwasser' | 'oelwasser' | 'alkohol' | 'sandsalz' | 'meerwasser' | 'dreier';

export interface Mixture {
  id: MixId;
  name: Loc;
  start: CompId[];
}

export const MIXTURES: Mixture[] = [
  { id: 'kiessand', name: L('Kies und Sand', 'Gravel and sand'), start: ['kies', 'sand'] },
  { id: 'eisenschwefel', name: L('Eisen und Schwefel', 'Iron and sulfur'), start: ['eisen', 'schwefel'] },
  { id: 'sandwasser', name: L('Sand in Wasser', 'Sand in water'), start: ['sand', 'wasser'] },
  { id: 'salzwasser', name: L('Salzwasser', 'Salt water'), start: ['salz', 'wasser'] },
  { id: 'oelwasser', name: L('Öl und Wasser', 'Oil and water'), start: ['oel', 'wasser'] },
  { id: 'alkohol', name: L('Alkohol und Wasser', 'Alcohol and water'), start: ['ethanol', 'wasser'] },
  { id: 'sandsalz', name: L('Sand und Salz', 'Sand and salt'), start: ['sand', 'salz'] },
  { id: 'meerwasser', name: L('Schmutziges Meerwasser', 'Dirty sea water'), start: ['sand', 'salz', 'wasser'] },
  { id: 'dreier', name: L('Eisen, Sand und Salz', 'Iron, sand and salt'), start: ['eisen', 'sand', 'salz'] },
];

export const mixtureById = (id: string): Mixture => MIXTURES.find((m) => m.id === id) ?? MIXTURES[0]!;

/* ------------------------------------------------------------------ */
/* Trennschritte                                                       */
/* ------------------------------------------------------------------ */

export type MethodId = 'sieben' | 'magnet' | 'loesen' | 'dekantieren' | 'filtrieren' | 'scheiden' | 'eindampfen' | 'destillieren';
export const METHODS: MethodId[] = ['sieben', 'magnet', 'loesen', 'dekantieren', 'filtrieren', 'scheiden', 'eindampfen', 'destillieren'];

export const METHOD_NAME: Record<MethodId, Loc> = {
  sieben: L('Sieben', 'Sieving'),
  magnet: L('Magnettrennung', 'Magnetic separation'),
  loesen: L('In Wasser lösen', 'Dissolve in water'),
  dekantieren: L('Absetzen und Dekantieren', 'Settling and decanting'),
  filtrieren: L('Filtrieren', 'Filtering'),
  scheiden: L('Scheidetrichter', 'Separating funnel'),
  eindampfen: L('Eindampfen', 'Evaporating'),
  destillieren: L('Destillieren', 'Distilling'),
};

/** Stoffeigenschaft, die das Verfahren nutzt */
export const METHOD_PROPERTY: Record<MethodId, Loc> = {
  sieben: L('Korngröße', 'grain size'),
  magnet: L('Magnetismus', 'magnetism'),
  loesen: L('Löslichkeit', 'solubility'),
  dekantieren: L('Dichte', 'density'),
  filtrieren: L('Teilchengröße (Löslichkeit)', 'particle size (solubility)'),
  scheiden: L('Dichte, Mischbarkeit', 'density, miscibility'),
  eindampfen: L('Siedetemperatur', 'boiling point'),
  destillieren: L('Siedetemperatur', 'boiling point'),
};

export interface StepResult {
  ok: boolean;
  /** neue Portionen anstelle der behandelten */
  parts: CompId[][];
  /** verdampft, nicht aufgefangen */
  lost: CompId[];
  /** nur teilweise sauber (Rest Flüssigkeit, Wasser im Destillat) */
  rough: boolean;
  /** Bezeichnung der Teile (Rückstand, Filtrat, Destillat …), gleiche Reihenfolge wie parts */
  roles: Loc[];
  /** Erklärung */
  note: Loc;
}

const fail = (note: Loc): StepResult => ({ ok: false, parts: [], lost: [], rough: false, roles: [], note });
const names = (ids: readonly CompId[], lang: 'de' | 'en') => ids.map((x) => comp(x).name[lang]).join(lang === 'de' ? ' und ' : ' and ');

/** Wendet ein Verfahren auf eine Portion an. */
export function applyMethod(p: Portion, m: MethodId): StepResult {
  const liq = liquidsOf(p);
  const und = undissolvedOf(p);
  const dis = dissolvedOf(p);
  if (isPure(p)) return fail(L('Das ist schon ein Reinstoff.', 'That is already a pure substance.'));
  switch (m) {
    case 'sieben': {
      if (liq.length) return fail(L('Nasses Gemisch läuft durchs Sieb mit. Sieben geht nur mit trockenen Feststoffen.', 'A wet mixture runs through the sieve. Sieving only works with dry solids.'));
      const big = p.filter((x) => comp(x).coarse);
      const small = p.filter((x) => !comp(x).coarse);
      if (!big.length || !small.length) return fail(L('Alle Körner sind gleich fein – alles fällt durch das Sieb.', 'All grains are equally fine – everything falls through the sieve.'));
      return { ok: true, parts: [big, small], lost: [], rough: false, roles: [L('im Sieb', 'in the sieve'), L('durchgefallen', 'fell through')], note: L(`Die groben Körner (${names(big, 'de')}) bleiben im Sieb.`, `The coarse grains (${names(big, 'en')}) stay in the sieve.`) };
    }
    case 'magnet': {
      const mag = p.filter((x) => comp(x).magnetic);
      if (!mag.length) return fail(L('Nichts wird vom Magneten angezogen.', 'Nothing is attracted by the magnet.'));
      const rest = p.filter((x) => !comp(x).magnetic);
      return { ok: true, parts: [mag, rest], lost: [], rough: false, roles: [L('am Magneten', 'on the magnet'), L('Rest', 'rest')], note: L(`${names(mag, 'de')} wird angezogen, der Rest bleibt liegen.`, `${names(mag, 'en')} is attracted, the rest stays behind.`) };
    }
    case 'loesen': {
      if (hasWater(p)) return fail(L('Es ist schon Wasser dabei.', 'There is already water in it.'));
      const sol = p.filter((x) => comp(x).soluble);
      if (!sol.length) return fail(L('Keiner dieser Stoffe löst sich in Wasser – das hilft nicht.', 'None of these substances dissolves in water – that does not help.'));
      return { ok: true, parts: [sortPortion([...p, 'wasser'])], lost: [], rough: false, roles: [L('mit Wasser', 'with water')], note: L(`${names(sol, 'de')} löst sich, der Rest nicht. Jetzt kann man trennen.`, `${names(sol, 'en')} dissolves, the rest does not. Now you can separate.`) };
    }
    case 'dekantieren': {
      if (!liq.length) return fail(L('Dekantieren braucht eine Flüssigkeit zum Abgießen.', 'Decanting needs a liquid to pour off.'));
      if (und.length) {
        const top = sortPortion([...liq, ...dis]);
        return { ok: true, parts: [und, top], lost: [], rough: true, roles: [L('Bodensatz (noch feucht)', 'sediment (still wet)'), L('abgegossen (etwas trüb)', 'poured off (a little cloudy)')], note: L(`${names(und, 'de')} setzt sich ab, weil es schwerer ist. Die Flüssigkeit wird vorsichtig abgegossen – ganz sauber wird es nicht.`, `${names(und, 'en')} settles because it is denser. The liquid is poured off carefully – it does not get perfectly clean.`) };
      }
      if (immiscible(p)) {
        const light = liq.filter((x) => !comp(x).miscible);
        const heavy = sortPortion(p.filter((x) => !light.includes(x)));
        return { ok: true, parts: [light, heavy], lost: [], rough: true, roles: [L('abgegossen (oben)', 'poured off (top)'), L('unten', 'bottom')], note: L(`${names(light, 'de')} schwimmt oben und lässt sich abgießen – aber nicht ganz ohne Wasser. Besser: Scheidetrichter.`, `${names(light, 'en')} floats on top and can be poured off – but not without some water. Better: separating funnel.`) };
      }
      return fail(L('Es setzt sich nichts ab: Die Stoffe sind gelöst bzw. mischen sich.', 'Nothing settles: the substances are dissolved or mixed.'));
    }
    case 'filtrieren': {
      if (!liq.length) return fail(L('Filtrieren geht nur mit Flüssigkeit. Erst in Wasser lösen?', 'Filtering only works with a liquid. Dissolve in water first?'));
      if (!und.length) {
        if (immiscible(p)) return fail(L('Beide Flüssigkeiten laufen durch den Filter.', 'Both liquids run through the filter.'));
        return fail(L('Gelöste Stoffe laufen mit durch den Filter – die Teilchen sind viel kleiner als die Poren.', 'Dissolved substances pass through the filter – the particles are much smaller than the pores.'));
      }
      const filtrate = sortPortion([...liq, ...dis]);
      return { ok: true, parts: [und, filtrate], lost: [], rough: false, roles: [L('Rückstand', 'residue'), L('Filtrat', 'filtrate')], note: L(`${names(und, 'de')} bleibt im Filterpapier (Rückstand). Durch läuft ${names(filtrate, 'de')} (Filtrat).`, `${names(und, 'en')} stays in the filter paper (residue). Through runs ${names(filtrate, 'en')} (filtrate).`) };
    }
    case 'scheiden': {
      if (!immiscible(p)) return fail(L('Im Scheidetrichter trennt man zwei Flüssigkeiten, die sich nicht mischen.', 'A separating funnel separates two liquids that do not mix.'));
      if (und.length) return fail(L('Erst die Feststoffe abfiltrieren.', 'Filter off the solids first.'));
      const light = liq.filter((x) => !comp(x).miscible);
      const heavy = sortPortion(p.filter((x) => !light.includes(x)));
      return { ok: true, parts: [heavy, light], lost: [], rough: false, roles: [L('unten abgelassen', 'drained from the bottom'), L('oben geblieben', 'left on top')], note: L(`Die schwerere Schicht (${names(heavy, 'de')}) wird unten abgelassen, ${names(light, 'de')} bleibt oben.`, `The denser layer (${names(heavy, 'en')}) is drained from the bottom, ${names(light, 'en')} stays on top.`) };
    }
    case 'eindampfen': {
      const vol = liq.filter((x) => comp(x).bp !== null);
      if (!vol.length) return fail(L('Hier verdampft nichts.', 'Nothing evaporates here.'));
      const rest = p.filter((x) => !vol.includes(x));
      if (!rest.length) return { ok: true, parts: [], lost: vol, rough: false, roles: [], note: L(`${names(vol, 'de')} verdampft – zurück bleibt nichts. Zum Auffangen müsste man destillieren.`, `${names(vol, 'en')} evaporates – nothing is left. To collect it you would have to distil.`) };
      return { ok: true, parts: [rest], lost: vol, rough: false, roles: [L('bleibt in der Schale', 'stays in the dish')], note: L(`${names(vol, 'de')} verdampft und ist weg. In der Schale bleibt ${names(rest, 'de')}.`, `${names(vol, 'en')} evaporates and is gone. ${names(rest, 'en')} stays in the dish.`) };
    }
    case 'destillieren': {
      const vol = liq.filter((x) => comp(x).bp !== null);
      if (!vol.length) return fail(L('Hier siedet nichts bei Labortemperaturen.', 'Nothing boils at lab temperatures here.'));
      const low = vol.reduce((a, b) => (comp(a).bp! <= comp(b).bp! ? a : b));
      const rest = sortPortion(p.filter((x) => x !== low));
      if (!rest.length) return fail(L('Eine reine Flüssigkeit – Destillieren trennt hier nichts.', 'A pure liquid – distilling separates nothing here.'));
      const rough = rest.some((x) => comp(x).liquid && comp(x).bp !== null);
      return {
        ok: true,
        parts: [[low], rest],
        lost: [],
        rough,
        roles: [L(`Destillat (siedet bei ${comp(low).bp} °C)`, `distillate (boils at ${comp(low).bp} °C)`), L('Rückstand im Kolben', 'residue in the flask')],
        note: rough
          ? L(`${comp(low).name.de} siedet zuerst (${comp(low).bp} °C), kondensiert im Kühler und tropft in die Vorlage. Etwas Wasser verdampft mit. Wiederholtes Destillieren macht das Destillat reiner (bis etwa 96 % Ethanol).`, `${comp(low).name.en} boils first (${comp(low).bp} °C), condenses in the condenser and drips into the receiver. A little water evaporates too. Repeated distillation makes the distillate purer (up to about 96 % ethanol).`)
          : L(`${comp(low).name.de} siedet (${comp(low).bp} °C), kondensiert im Kühler und wird aufgefangen. Im Kolben bleibt ${names(rest, 'de')}.`, `${comp(low).name.en} boils (${comp(low).bp} °C), condenses in the condenser and is collected. ${names(rest, 'en')} stays in the flask.`),
      };
    }
  }
}

/* ------------------------------------------------------------------ */
/* Ablauf                                                              */
/* ------------------------------------------------------------------ */

export interface LabState {
  portions: CompId[][];
  lost: CompId[];
  steps: { method: MethodId; ok: boolean; index: number }[];
}

export const startState = (mix: Mixture): LabState => ({ portions: [sortPortion(mix.start)], lost: [], steps: [] });

/** Erste gemischte Portion, für die das Verfahren passt (sonst die erste gemischte) */
export function targetIndex(s: LabState, m: MethodId): number {
  const mixed = s.portions.map((p, i) => ({ p, i })).filter((x) => !isPure(x.p));
  if (!mixed.length) return -1;
  const fit = mixed.find((x) => applyMethod(x.p, m).ok);
  return (fit ?? mixed[0]!).i;
}

/** Führt einen Schritt aus; gibt den neuen Zustand und das Ergebnis zurück. */
export function step(s: LabState, m: MethodId): { state: LabState; result: StepResult; index: number } {
  const i = targetIndex(s, m);
  if (i < 0) return { state: s, result: fail(L('Alles ist schon getrennt.', 'Everything is already separated.')), index: -1 };
  const r = applyMethod(s.portions[i]!, m);
  if (!r.ok) return { state: { ...s, steps: [...s.steps, { method: m, ok: false, index: i }] }, result: r, index: i };
  const portions = [...s.portions.slice(0, i), ...r.parts.map(sortPortion), ...s.portions.slice(i + 1)];
  return { state: { portions, lost: [...s.lost, ...r.lost], steps: [...s.steps, { method: m, ok: true, index: i }] }, result: r, index: i };
}

export const solved = (s: LabState) => s.portions.every(isPure);

/** Wendet eine Folge von Schritten an */
export function runSteps(mix: Mixture, seq: readonly MethodId[]): LabState {
  let s = startState(mix);
  for (const m of seq) s = step(s, m).state;
  return s;
}

/** Kürzester Trennweg (Breitensuche), nur erfolgreiche Schritte */
export function shortestPlan(mix: Mixture, maxDepth = 6): MethodId[] | null {
  let layer: { s: LabState; seq: MethodId[] }[] = [{ s: startState(mix), seq: [] }];
  for (let d = 0; d <= maxDepth; d++) {
    for (const x of layer) if (solved(x.s)) return x.seq;
    const next: typeof layer = [];
    for (const x of layer)
      for (const m of METHODS) {
        const r = step(x.s, m);
        if (r.result.ok) next.push({ s: r.state, seq: [...x.seq, m] });
      }
    layer = next;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export function rng(seed: number): () => number {
  let s = (Math.floor(seed) * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export type TaskKind = 'which' | 'property' | 'kind' | 'filtrate' | 'magnet' | 'order' | 'bp' | 'evapMass' | 'seaSalt' | 'steps' | 'distilWhy' | 'oil';
export const TASK_KINDS: TaskKind[] = ['which', 'property', 'kind', 'filtrate', 'magnet', 'oil', 'order', 'bp', 'evapMass', 'seaSalt', 'steps', 'distilWhy'];

export interface SepTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  /** Auswahl: richtige Nummer (1-basiert) als answer */
  choices?: Loc[];
  answer: number;
  /** relative Toleranz für Zahlen */
  tol: number;
  unit?: string;
  solution: Loc;
}

function shuffleChoices(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong.slice(0, 3)];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;

export function makeTask(n: number): SepTask {
  const k = TASK_KINDS[(Math.max(1, Math.round(n)) - 1) % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 13);
  const mName = (m: MethodId) => METHOD_NAME[m];
  switch (k) {
    case 'which': {
      const cases: [MixId, MethodId][] = [
        ['kiessand', 'sieben'],
        ['eisenschwefel', 'magnet'],
        ['sandwasser', 'filtrieren'],
        ['oelwasser', 'scheiden'],
        ['alkohol', 'destillieren'],
      ];
      const [mix, right] = pick(r, cases);
      const wrong = METHODS.filter((m) => m !== right && m !== 'loesen' && !(mix === 'sandwasser' && m === 'dekantieren') && !(mix === 'oelwasser' && m === 'dekantieren'));
      const w3 = [...wrong].sort(() => r() - 0.5).slice(0, 3).map(mName);
      const { choices, answer } = shuffleChoices(r, mName(right), w3);
      const mx = mixtureById(mix);
      return {
        kind: k,
        level: 1,
        text: L(`Welches Verfahren trennt das Gemisch „${mx.name.de}“ am besten?`, `Which method separates the mixture “${mx.name.en}” best?`),
        choices,
        answer,
        tol: 0,
        solution: L(`${mName(right).de}: Es nutzt ${right === 'magnet' ? 'den' : 'die'} ${METHOD_PROPERTY[right].de}.`, `${mName(right).en}: it uses ${METHOD_PROPERTY[right].en}.`),
      };
    }
    case 'property': {
      const m = pick(r, ['sieben', 'magnet', 'scheiden', 'destillieren', 'filtrieren'] as MethodId[]);
      const pool: Loc[] = [L('Korngröße', 'grain size'), L('Magnetismus', 'magnetism'), L('Siedetemperatur', 'boiling point'), L('Dichte, Mischbarkeit', 'density, miscibility'), L('Teilchengröße (Löslichkeit)', 'particle size (solubility)'), L('Farbe', 'colour')];
      const right = METHOD_PROPERTY[m];
      const wrong = pool.filter((x) => x.de !== right.de).sort(() => r() - 0.5);
      const { choices, answer } = shuffleChoices(r, right, wrong);
      return {
        kind: k,
        level: 1,
        text: L(`Welche Stoffeigenschaft nutzt man beim Verfahren „${mName(m).de}“?`, `Which property is used in “${mName(m).en}”?`),
        choices,
        answer,
        tol: 0,
        solution: L(`${mName(m).de} nutzt ${m === 'magnet' ? 'den' : 'die'} ${right.de}.`, `${mName(m).en} uses ${right.en}.`),
      };
    }
    case 'kind': {
      const cases: [Loc, MixKind][] = [
        [L('Schlammwasser (Erde in Wasser)', 'muddy water (soil in water)'), 'suspension'],
        [L('Milch (Fetttröpfchen in Wasser)', 'milk (fat droplets in water)'), 'emulsion'],
        [L('Zuckerwasser', 'sugar water'), 'loesung'],
        [L('Müsli', 'muesli'), 'gemenge'],
        [L('Salatsoße aus Öl und Essig, geschüttelt', 'salad dressing of oil and vinegar, shaken'), 'emulsion'],
        [L('Granit (Gestein aus Quarz, Feldspat, Glimmer)', 'granite (rock of quartz, feldspar, mica)'), 'gemenge'],
      ];
      const [what, right] = pick(r, cases);
      const kinds: MixKind[] = ['gemenge', 'suspension', 'emulsion', 'loesung'];
      const { choices, answer } = shuffleChoices(r, MIX_KIND_NAME[right], kinds.filter((x) => x !== right).map((x) => MIX_KIND_NAME[x]));
      return {
        kind: k,
        level: 1,
        text: L(`Welche Gemischart ist ${what.de}?`, `What kind of mixture is ${what.en}?`),
        choices,
        answer,
        tol: 0,
        solution: L(`${what.de}: ${MIX_KIND_NAME[right].de}.`, `${what.en}: ${MIX_KIND_NAME[right].en}.`),
      };
    }
    case 'filtrate': {
      const { choices, answer } = shuffleChoices(r, L('Sand', 'sand'), [L('Salz', 'salt'), L('Wasser', 'water'), L('Salz und Sand', 'salt and sand')]);
      return {
        kind: k,
        level: 1,
        text: L('Schmutziges Meerwasser (Sand, Salz, Wasser) wird filtriert. Was bleibt im Filterpapier zurück?', 'Dirty sea water (sand, salt, water) is filtered. What stays in the filter paper?'),
        choices,
        answer,
        tol: 0,
        solution: L('Nur der Sand (Rückstand). Das Salz ist gelöst und läuft mit dem Wasser durch (Filtrat).', 'Only the sand (residue). The salt is dissolved and runs through with the water (filtrate).'),
      };
    }
    case 'magnet': {
      const { choices, answer } = shuffleChoices(r, L('Eisen', 'iron'), [L('Schwefel', 'sulfur'), L('Kupfer', 'copper'), L('Aluminium', 'aluminium')]);
      return {
        kind: k,
        level: 1,
        text: L('Mit einem Magneten kann man welchen dieser Stoffe aus einem Gemenge holen?', 'Which of these substances can you pull out of a mixture with a magnet?'),
        choices,
        answer,
        tol: 0,
        solution: L('Eisen (auch Nickel und Cobalt). Kupfer und Aluminium sind Metalle, aber nicht magnetisch.', 'Iron (also nickel and cobalt). Copper and aluminium are metals but not magnetic.'),
      };
    }
    case 'oil': {
      const { choices, answer } = shuffleChoices(r, L('Öl oben, Wasser unten', 'oil on top, water at the bottom'), [L('Wasser oben, Öl unten', 'water on top, oil at the bottom'), L('Sie mischen sich zu einer klaren Lösung', 'they mix into a clear solution'), L('Das Öl löst sich auf', 'the oil dissolves')]);
      return {
        kind: k,
        level: 1,
        text: L('Öl und Wasser werden geschüttelt und stehen dann eine Weile. Was beobachtest du?', 'Oil and water are shaken and then left to stand. What do you see?'),
        choices,
        answer,
        tol: 0,
        solution: L('Öl (0,92 g/cm³) hat eine kleinere Dichte als Wasser (1 g/cm³) und schwimmt oben. Im Scheidetrichter lässt man das Wasser unten ab.', 'Oil (0.92 g/cm³) is less dense than water (1 g/cm³) and floats on top. In a separating funnel the water is drained from the bottom.'),
      };
    }
    case 'order': {
      const right = L('lösen → filtrieren → eindampfen', 'dissolve → filter → evaporate');
      const { choices, answer } = shuffleChoices(r, right, [L('filtrieren → lösen → eindampfen', 'filter → dissolve → evaporate'), L('eindampfen → lösen → filtrieren', 'evaporate → dissolve → filter'), L('sieben → filtrieren → eindampfen', 'sieve → filter → evaporate')]);
      return {
        kind: k,
        level: 2,
        text: L('Wie gewinnst du aus einem Gemenge aus Sand und Salz das reine Salz zurück?', 'How do you get the pure salt back from a mixture of sand and salt?'),
        choices,
        answer,
        tol: 0,
        solution: L('Erst in Wasser lösen (nur Salz löst sich), dann filtrieren (Sand bleibt im Filter), dann das Filtrat eindampfen (Salz bleibt zurück).', 'First dissolve in water (only the salt dissolves), then filter (sand stays in the filter), then evaporate the filtrate (salt remains).'),
      };
    }
    case 'bp': {
      return {
        kind: k,
        level: 2,
        text: L('Ein Gemisch aus Ethanol und Wasser wird destilliert. Bei welcher Temperatur (in °C) zeigt das Thermometer am Kühler den ersten Haltepunkt?', 'A mixture of ethanol and water is distilled. At what temperature (in °C) does the thermometer at the condenser show the first plateau?'),
        answer: 78,
        tol: 0.03,
        unit: '°C',
        solution: L('Bei etwa 78 °C, der Siedetemperatur von Ethanol. Ethanol siedet zuerst; Wasser erst bei 100 °C.', 'At about 78 °C, the boiling point of ethanol. Ethanol boils first; water only at 100 °C.'),
      };
    }
    case 'evapMass': {
      const water = pick(r, [100, 150, 200, 250, 300]);
      const salt = pick(r, [5, 10, 15, 20, 25]);
      return {
        kind: k,
        level: 2,
        text: L(`In ${water} g Wasser sind ${salt} g Salz gelöst. Die Lösung wird eingedampft. Wie viel Gramm bleiben in der Schale?`, `${salt} g of salt are dissolved in ${water} g of water. The solution is evaporated. How many grams remain in the dish?`),
        answer: salt,
        tol: 0.02,
        unit: 'g',
        solution: L(`${salt} g – das Wasser verdampft, das Salz bleibt vollständig zurück. Die Masse des Salzes ändert sich beim Lösen nicht.`, `${salt} g – the water evaporates, all the salt stays behind. Dissolving does not change the mass of the salt.`),
      };
    }
    case 'seaSalt': {
      const kg = pick(r, [1, 2, 5, 10]);
      const salt = kg * 35;
      return {
        kind: k,
        level: 2,
        text: L(`Meerwasser enthält etwa 3,5 % Salz. Wie viel Gramm Salz gewinnt eine Saline aus ${kg} kg Meerwasser?`, `Sea water contains about 3.5 % salt. How many grams of salt does a saltworks get from ${kg} kg of sea water?`),
        answer: salt,
        tol: 0.02,
        unit: 'g',
        solution: L(`${kg} kg = ${kg * 1000} g; 3,5 % davon: ${kg * 1000} g · 0,035 = ${salt} g.`, `${kg} kg = ${kg * 1000} g; 3.5 % of it: ${kg * 1000} g · 0.035 = ${salt} g.`),
      };
    }
    case 'steps': {
      const plan = shortestPlan(mixtureById('dreier'))!;
      return {
        kind: k,
        level: 2,
        text: L('Ein Gemenge aus Eisenpulver, Sand und Salz soll vollständig getrennt werden. Wie viele Trennschritte brauchst du mindestens (Lösen zählt mit)?', 'A mixture of iron powder, sand and salt is to be separated completely. How many steps do you need at least (dissolving counts)?'),
        answer: plan.length,
        tol: 0,
        solution: L(
          `${plan.length}: ${plan.map((m) => METHOD_NAME[m].de).join(' → ')}.`,
          `${plan.length}: ${plan.map((m) => METHOD_NAME[m].en).join(' → ')}.`,
        ),
      };
    }
    case 'distilWhy': {
      const { choices, answer } = shuffleChoices(r, L('Damit der Dampf abkühlt und wieder flüssig wird', 'so that the vapour cools and becomes liquid again'), [L('Damit das Gemisch schneller siedet', 'so that the mixture boils faster'), L('Damit das Salz ausfällt', 'so that the salt precipitates'), L('Damit kein Wasser in den Kolben kommt', 'so that no water gets into the flask')]);
      return {
        kind: k,
        level: 2,
        text: L('Wozu fließt beim Destillieren kaltes Wasser durch den Kühler?', 'Why does cold water flow through the condenser during distillation?'),
        choices,
        answer,
        tol: 0,
        solution: L('Der heiße Dampf gibt im Kühler Wärme ab und kondensiert. Das flüssige Destillat tropft in die Vorlage. Das Kühlwasser fließt von unten nach oben (Gegenstrom).', 'The hot vapour gives off heat in the condenser and condenses. The liquid distillate drips into the receiver. The cooling water flows from bottom to top (counter-current).'),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const t = input.trim().replace(/\s/g, '').replace(',', '.').replace(/°C$|g$/i, '');
  if (!t || !/^[-+]?\d*\.?\d+$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: SepTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.choices) return Math.round(x) === task.answer;
  return Math.abs(x - task.answer) <= Math.max(task.tol * Math.abs(task.answer), 1e-9);
}
