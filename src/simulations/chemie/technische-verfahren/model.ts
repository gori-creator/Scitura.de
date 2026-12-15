import { equationText, formulaText, molarMass, parseEquation, reactionEnergetics } from '../../../sim-core/chem';

/**
 * Rechenlogik „Technische Verfahren“ (ohne Zeichnen):
 * Ausbeute, Energiebilanz eines Ofens und Wärmetauscher im Gleich- und Gegenstrom.
 * Bewusst einfach: keine Gleichgewichte, nur Massenverhältnisse und ein lineares Wärmemodell.
 */

export interface Loc {
  de: string;
  en: string;
}
const L = (de: string, en: string): Loc => ({ de, en });

/* ====================================================================== */
/* 1 · Ausbeute                                                           */
/* ====================================================================== */

export type ReactionId = 'kalk' | 'eisen' | 'kupfer';
export const REACTIONS: ReactionId[] = ['kalk', 'eisen', 'kupfer'];

export interface ReactionInfo {
  id: ReactionId;
  name: Loc;
  /** Gleichung (ASCII, wird mit dem Formel-Werkzeug gelesen) */
  equation: string;
  /** Einsatzstoff, dessen Masse vorgegeben ist */
  reactant: { formula: string; name: Loc; nu: number };
  /** Gewünschtes Produkt */
  product: { formula: string; name: Loc; nu: number };
  /** Technisches Beispiel */
  where: Loc;
  /** Typische Verlustursachen bei diesem Beispiel */
  reasons: { unreacted: Loc; side: Loc; lost: Loc };
  /** Kurzfassung für schmale Bildschirme */
  brief: { unreacted: Loc; side: Loc; lost: Loc };
}

export const REACTION_INFO: Record<ReactionId, ReactionInfo> = {
  kalk: {
    id: 'kalk',
    name: L('Kalkbrennen', 'Burning lime'),
    equation: 'CaCO3(s) -> CaO(s) + CO2(g)',
    reactant: { formula: 'CaCO3', name: L('Calciumcarbonat (Kalkstein)', 'calcium carbonate (limestone)'), nu: 1 },
    product: { formula: 'CaO', name: L('Calciumoxid (Branntkalk)', 'calcium oxide (quicklime)'), nu: 1 },
    where: L('Kalkofen', 'lime kiln'),
    reasons: {
      unreacted: L('Große Steine sind innen noch nicht heiß genug: Kern bleibt Kalkstein.', 'Large stones are not hot enough inside: the core stays limestone.'),
      side: L('Verunreinigungen im Stein (z. B. Ton) verbinden sich mit Calciumoxid zu Silicaten.', 'Impurities in the stone (e.g. clay) combine with calcium oxide to form silicates.'),
      lost: L('Staub und Bruch gehen beim Sieben und Fördern verloren.', 'Dust and breakage are lost during screening and conveying.'),
    },
    brief: {
      unreacted: L('Der Kern großer Steine bleibt Kalkstein.', 'The core of large stones stays limestone.'),
      side: L('Verunreinigungen bilden Silicate.', 'Impurities form silicates.'),
      lost: L('Staub und Bruch gehen verloren.', 'Dust and breakage are lost.'),
    },
  },
  eisen: {
    id: 'eisen',
    name: L('Eisen aus Eisenoxid', 'Iron from iron oxide'),
    equation: 'Fe2O3(s) + 3 CO(g) -> 2 Fe(s) + 3 CO2(g)',
    reactant: { formula: 'Fe2O3', name: L('Eisen(III)-oxid', 'iron(III) oxide'), nu: 1 },
    product: { formula: 'Fe', name: L('Eisen', 'iron'), nu: 2 },
    where: L('Hochofen', 'blast furnace'),
    reasons: {
      unreacted: L('Das Reduktionsgas erreicht nicht jedes Erzstück vollständig: Reste von Eisenoxid bleiben.', 'The reducing gas does not fully reach every piece of ore: some iron oxide remains.'),
      side: L('Ein Teil des Eisens löst Kohlenstoff oder bildet Schlackebestandteile.', 'Part of the iron dissolves carbon or ends up in the slag.'),
      lost: L('Eisentröpfchen bleiben in der Schlacke hängen oder gehen als Staub mit dem Gichtgas weg.', 'Iron droplets stay in the slag or leave as dust with the top gas.'),
    },
    brief: {
      unreacted: L('Erzstücke werden nicht ganz reduziert.', 'Ore pieces are not fully reduced.'),
      side: L('Eisen löst Kohlenstoff oder geht in die Schlacke.', 'Iron dissolves carbon or goes into slag.'),
      lost: L('Eisentröpfchen bleiben in der Schlacke.', 'Iron droplets stay in the slag.'),
    },
  },
  kupfer: {
    id: 'kupfer',
    name: L('Kupfer aus Kupferoxid', 'Copper from copper oxide'),
    equation: '2 CuO(s) + C(s) -> 2 Cu(s) + CO2(g)',
    reactant: { formula: 'CuO', name: L('Kupfer(II)-oxid', 'copper(II) oxide'), nu: 2 },
    product: { formula: 'Cu', name: L('Kupfer', 'copper'), nu: 2 },
    where: L('Schulversuch / Schmelzofen', 'school experiment / smelter'),
    reasons: {
      unreacted: L('Die Pulver sind nicht überall gut gemischt: Kupferoxid bleibt übrig.', 'The powders are not mixed well everywhere: copper oxide is left over.'),
      side: L('Heißes Kupfer verbindet sich beim Abkühlen an der Luft wieder mit Sauerstoff.', 'Hot copper recombines with oxygen from the air while cooling.'),
      lost: L('Kupferkörnchen bleiben im Tiegel oder an der Kohle haften.', 'Copper grains stay in the crucible or stick to the carbon.'),
    },
    brief: {
      unreacted: L('Pulver nicht gut gemischt.', 'Powders not mixed well.'),
      side: L('Heißes Kupfer oxidiert an der Luft wieder.', 'Hot copper oxidises again in air.'),
      lost: L('Körnchen bleiben im Tiegel.', 'Grains stay in the crucible.'),
    },
  },
};

export const isReaction = (v: string): v is ReactionId => (REACTIONS as string[]).includes(v);

/** Ausgeglichene Gleichung mit Zuständen in schöner Schreibweise */
export const equationOf = (id: ReactionId): string => equationText(parseEquation(REACTION_INFO[id].equation), { state: true });

/** Formel mit Tiefstellung: CaCO3 → CaCO₃ */
export const pretty = (formula: string): string => formulaText(formula);

/** Molare Masse in g/mol (Schreibweise ohne Zustand) */
export const massOf = (formula: string): number => molarMass(formula);

export interface YieldInput {
  reaction: ReactionId;
  /** eingesetzte Masse des Einsatzstoffs in kg */
  mIn: number;
  /** Anteil des Einsatzstoffs, der reagiert (0–1) */
  conversion: number;
  /** Anteil des Umgesetzten, der in Nebenprodukte geht (0–1) */
  side: number;
  /** Anteil des gebildeten Produkts, der beim Abtrennen verloren geht (0–1) */
  loss: number;
}

export interface YieldResult {
  mIn: number;
  nIn: number; // kmol (kg / (g/mol))
  nTheo: number; // kmol Produkt
  mTheo: number; // kg
  mOut: number; // kg
  /** Ausbeute 0–1 */
  yield: number;
  /** Aufteilung der theoretischen Masse (Summe = mTheo) */
  parts: { product: number; unreacted: number; side: number; lost: number };
  /** 20 Teilchenportionen */
  dots: { product: number; unreacted: number; side: number; lost: number };
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Theoretisch mögliche Masse des Produkts aus der Masse des Einsatzstoffs (kg → kg). */
export function theoreticalMass(id: ReactionId, mReactant: number): number {
  const r = REACTION_INFO[id];
  const n = mReactant / massOf(r.reactant.formula);
  return ((n * r.product.nu) / r.reactant.nu) * massOf(r.product.formula);
}

/** Aufteilung in ganze Portionen (größter Rest), Summe = total. */
export function splitPortions(shares: number[], total: number): number[] {
  const sum = shares.reduce((a, b) => a + b, 0) || 1;
  const exact = shares.map((s) => (s / sum) * total);
  const out = exact.map(Math.floor);
  let rest = total - out.reduce((a, b) => a + b, 0);
  const order = exact.map((e, i) => ({ i, f: e - Math.floor(e) })).sort((a, b) => b.f - a.f || a.i - b.i);
  for (let k = 0; rest > 0; k++, rest--) out[order[k % order.length]!.i]! += 1;
  return out;
}

export function yieldCalc(inp: YieldInput): YieldResult {
  const r = REACTION_INFO[inp.reaction];
  const u = clamp01(inp.conversion);
  const s = clamp01(inp.side);
  const v = clamp01(inp.loss);
  const mTheo = theoreticalMass(inp.reaction, inp.mIn);
  const nIn = inp.mIn / massOf(r.reactant.formula);
  const nTheo = (nIn * r.product.nu) / r.reactant.nu;
  const product = mTheo * u * (1 - s) * (1 - v);
  const unreacted = mTheo * (1 - u);
  const side = mTheo * u * s;
  const lost = mTheo * u * (1 - s) * v;
  const [dp, du, ds, dl] = splitPortions([product, unreacted, side, lost], 20) as [number, number, number, number];
  return {
    mIn: inp.mIn,
    nIn,
    nTheo,
    mTheo,
    mOut: product,
    yield: mTheo > 0 ? product / mTheo : 0,
    parts: { product, unreacted, side, lost },
    dots: { product: dp, unreacted: du, side: ds, lost: dl },
  };
}

/** Größter Verlustgrund (für die Anzeige) oder null bei 100 %. */
export function mainLoss(res: YieldResult): 'unreacted' | 'side' | 'lost' | null {
  const { unreacted, side, lost } = res.parts;
  const m = Math.max(unreacted, side, lost);
  if (m < 1e-9) return null;
  return m === unreacted ? 'unreacted' : m === side ? 'side' : 'lost';
}

/* ====================================================================== */
/* 2 · Energiebilanz (Kalkofen)                                           */
/* ====================================================================== */

/** Nutzenergie = Reaktionswärme des Kalkbrennens je kg Branntkalk in MJ/kg (Δ_rH° aus der CRC-Tabelle im Kern). */
export function usefulEnergy(): number {
  const eq = parseEquation(REACTION_INFO.kalk.equation);
  return reactionEnergetics(eq).dH / massOf('CaO'); // kJ/mol ÷ g/mol = MJ/kg
}

/** Richtwert: Wärme im heißen Abgas und im heißen Kalk ohne Rückgewinnung in MJ je kg Branntkalk (vereinfacht). */
export const EXHAUST_HEAT = 2.4;
/** Richtwert: Heizwert von Steinkohle in MJ/kg. */
export const COAL_HEATING_VALUE = 29;

export interface EnergyResult {
  /** zugeführte Energie in MJ je kg Branntkalk */
  input: number;
  useful: number;
  wall: number;
  /** Abgaswärme, die den Ofen verlässt (nach Rückgewinnung) */
  exhaust: number;
  /** Wärme, die zurückgewonnen und wieder genutzt wird */
  recovered: number;
  /** Wirkungsgrad Nutzenergie / zugeführte Energie (0–1) */
  efficiency: number;
  /** Kohle in kg je Tonne Branntkalk */
  coalPerTon: number;
  /** zugeführte Energie ohne Rückgewinnung (gleiche Dämmung) */
  inputWithoutRecovery: number;
  /** Ersparnis durch Rückgewinnung (0–1) */
  saving: number;
}

/**
 * w: Anteil der zugeführten Energie, der durch die Ofenwand verloren geht (0–0,5),
 * r: Anteil der Abgaswärme, der zurückgewonnen wird (0–1).
 * Energieerhaltung: input = useful + wall + exhaust.
 */
export function energyCalc(w: number, r: number): EnergyResult {
  const wall = Math.max(0, Math.min(0.5, w));
  const rec = clamp01(r);
  const useful = usefulEnergy();
  const input = (useful + EXHAUST_HEAT * (1 - rec)) / (1 - wall);
  const input0 = (useful + EXHAUST_HEAT) / (1 - wall);
  return {
    input,
    useful,
    wall: wall * input,
    exhaust: EXHAUST_HEAT * (1 - rec),
    recovered: EXHAUST_HEAT * rec,
    efficiency: useful / input,
    coalPerTon: (input * 1000) / COAL_HEATING_VALUE,
    inputWithoutRecovery: input0,
    saving: 1 - input / input0,
  };
}

/* ====================================================================== */
/* 3 · Gegenstrom                                                         */
/* ====================================================================== */

export type FlowMode = 'gegen' | 'gleich';

export interface ExchangerInput {
  mode: FlowMode;
  /** Länge (dimensionslos, Wärmeübertragungseinheiten des heißen Stroms), > 0 */
  k: number;
  /** Verhältnis der Wärmekapazitätsströme heiß/kalt (= Durchfluss heiß/kalt bei gleichem Stoff) */
  r: number;
  /** Eintrittstemperaturen in °C */
  thIn: number;
  tcIn: number;
}

export interface ExchangerResult {
  /** Temperatur des heißen Stroms bei x ∈ [0, 1] (heißer Strom fließt immer von x = 0 nach x = 1) */
  th: (x: number) => number;
  /** Temperatur des kalten Stroms bei x */
  tc: (x: number) => number;
  thOut: number;
  tcOut: number;
  /** Anteil der maximal möglichen Wärmeübertragung (0–1) */
  effectiveness: number;
  /** übertragene Wärme relativ zum heißen Strom: Ch·ΔT_heiß in K (Temperaturabfall des heißen Stroms) */
  drop: number;
}

/**
 * Einfaches Modell: konstante Wärmekapazitätsströme, der Wärmestrom je Länge ist proportional zum
 * Temperaturunterschied der beiden Ströme. Beide Gleichungen sind linear und werden exakt gelöst.
 * Gleichstrom: beide Ströme fließen von x = 0 nach x = 1; Gegenstrom: der kalte fließt von x = 1 nach x = 0.
 */
export function exchanger(inp: ExchangerInput): ExchangerResult {
  const k = Math.max(1e-6, inp.k);
  const r = Math.max(1e-6, inp.r);
  const dT = inp.thIn - inp.tcIn;
  let th: (x: number) => number;
  let tc: (x: number) => number;
  if (inp.mode === 'gleich') {
    const a = k * (1 + r);
    th = (x) => inp.thIn - (dT * (1 - Math.exp(-a * x))) / (1 + r);
    tc = (x) => inp.tcIn + r * (inp.thIn - th(x));
  } else {
    const b = k * (1 - r);
    const g = (x: number): number => (Math.abs(b) < 1e-9 ? x : (1 - Math.exp(-b * x)) / b);
    const theta0 = dT / (k * g(1) + Math.exp(-b));
    th = (x) => inp.thIn - theta0 * k * g(x);
    tc = (x) => th(x) - theta0 * Math.exp(-b * x);
  }
  const thOut = th(1);
  const tcOut = inp.mode === 'gleich' ? tc(1) : tc(0);
  const drop = inp.thIn - thOut;
  const qMaxPerCh = dT * Math.min(1, 1 / r);
  return { th, tc, thOut, tcOut, effectiveness: qMaxPerCh > 0 ? Math.max(0, Math.min(1, drop / qMaxPerCh)) : 0, drop };
}

/** Grenzwert der Wirksamkeit bei gleichen Wärmekapazitätsströmen (r = 1) */
export const effectivenessEqual = (mode: FlowMode, k: number): number => (mode === 'gegen' ? k / (1 + k) : (1 - Math.exp(-2 * k)) / 2);

export type ExampleId = 'tauscher' | 'kalkofen' | 'hochofen';
export const EXAMPLES: ExampleId[] = ['tauscher', 'kalkofen', 'hochofen'];
export const isExample = (v: string): v is ExampleId => (EXAMPLES as string[]).includes(v);

export interface ExampleInfo {
  name: Loc;
  hot: Loc;
  cold: Loc;
  /** Einheit der Temperaturen */
  note: Loc;
}

export const EXAMPLE_INFO: Record<ExampleId, ExampleInfo> = {
  tauscher: {
    name: L('Wärmetauscher (Heizung, Industrie)', 'Heat exchanger (heating, industry)'),
    hot: L('heißes Wasser', 'hot water'),
    cold: L('kaltes Wasser', 'cold water'),
    note: L('Zwei Rohre, Wärme geht durch die Rohrwand, die Stoffe mischen sich nicht.', 'Two pipes, heat passes through the pipe wall, the fluids do not mix.'),
  },
  kalkofen: {
    name: L('Kalkschachtofen', 'Lime shaft kiln'),
    hot: L('heißes Abgas (steigt auf)', 'hot exhaust gas (rises)'),
    cold: L('kalter Kalkstein (sinkt ab)', 'cold limestone (sinks)'),
    note: L('Der Stein wandert von oben nach unten, das Gas von unten nach oben: Das Gas gibt seine Wärme an den Stein ab.', 'The stone moves from top to bottom, the gas from bottom to top: the gas passes its heat to the stone.'),
  },
  hochofen: {
    name: L('Hochofen', 'Blast furnace'),
    hot: L('heißes Gas (steigt auf)', 'hot gas (rises)'),
    cold: L('Erz und Koks (sinken ab)', 'ore and coke (sink)'),
    note: L('Erz und Koks sinken, der heiße Gasstrom steigt: oben ist das Gas schon fast abgekühlt, das Erz wird vorgewärmt.', 'Ore and coke sink while the hot gas rises: at the top the gas has nearly cooled and the ore is preheated.'),
  },
};

/* ====================================================================== */
/* Aufgaben                                                               */
/* ====================================================================== */

export type TaskKind =
  | 'yieldPct'
  | 'reason'
  | 'energySum'
  | 'recover'
  | 'which'
  | 'example'
  | 'theoKalk'
  | 'theoEisen'
  | 'outFromYield'
  | 'etaRecovery'
  | 'chain'
  | 'exchEps';
export const TASK_KINDS: TaskKind[] = ['yieldPct', 'energySum', 'which', 'reason', 'recover', 'example', 'theoKalk', 'chain', 'etaRecovery', 'theoEisen', 'exchEps', 'outFromYield'];

export interface Task {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  /** Auswahlantworten (leer bei Zahlenaufgaben) */
  choices: Loc[];
  answer: number;
  tol: number;
  solution: Loc;
}

/** Zahl mit Dezimalkomma bzw. -punkt (und echtem Minus) */
const fnum = (v: number, dec: number, lang: 'de' | 'en'): string => {
  const x = (Math.round(v * 10 ** dec) / 10 ** dec).toFixed(dec).replace('-', '−');
  return lang === 'de' ? x.replace('.', ',') : x;
};

/** Text mit Platzhaltern {0}, {1} … für Zahlen [Wert, Nachkommastellen] in beiden Sprachen */
function bl(de: string, en: string, ...vals: Array<[number, number]>): Loc {
  const fill = (t: string, lang: 'de' | 'en') => t.replace(/\{(\d)\}/g, (_m, i: string) => fnum(vals[Number(i)]![0], vals[Number(i)]![1], lang));
  return { de: fill(de, 'de'), en: fill(en, 'en') };
}

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

/** Zufall aus einer Liste (feste Saat, reproduzierbar) */
const pick = <T>(r: () => number, list: T[]): T => list[Math.floor(r() * list.length) % list.length]!;

export function makeTask(kind: TaskKind, r: () => number): Task {
  const num = (level: 1 | 2, text: Loc, answer: number, tol: number, solution: Loc): Task => ({ kind, level, text, choices: [], answer, tol, solution });
  const mk = (level: 1 | 2, text: Loc, right: Loc, wrong: Loc[], solution: Loc): Task => ({ kind, level, text, ...shuffled(r, right, wrong), tol: 0, solution });
  switch (kind) {
    case 'yieldPct': {
      const theo = pick(r, [40, 50, 80, 100, 200]);
      const pct = pick(r, [60, 70, 75, 80, 90]);
      const got = (theo * pct) / 100;
      return num(
        1,
        bl('Theoretisch möglich sind {0} g Produkt, erhalten werden {1} g. Wie groß ist die Ausbeute in Prozent?', 'In theory {0} g of product are possible, {1} g are obtained. What is the yield in percent?', [theo, 0], [got, 0]),
        pct,
        0.5,
        bl('Ausbeute = erhaltene Masse ÷ theoretische Masse = {0} g ÷ {1} g = {2} = {3} %.', 'Yield = mass obtained ÷ theoretical mass = {0} g ÷ {1} g = {2} = {3} %.', [got, 0], [theo, 0], [pct / 100, 2], [pct, 0]),
      );
    }
    case 'energySum': {
      const useful = pick(r, [30, 40, 50, 55]);
      const wall = pick(r, [10, 15, 20]);
      const ex = 100 - useful - wall;
      return num(
        1,
        bl('Ein Ofen bekommt 100 MJ Wärme. {0} MJ werden genutzt, {1} MJ gehen durch die Wand verloren. Wie viel MJ verlassen den Ofen mit dem heißen Abgas?', 'A furnace receives 100 MJ of heat. {0} MJ are used and {1} MJ are lost through the wall. How many MJ leave the furnace with the hot exhaust gas?', [useful, 0], [wall, 0]),
        ex,
        0.5,
        bl('Energie bleibt erhalten: zugeführt = Nutzenergie + Wandverlust + Abgaswärme. 100 − {0} − {1} = {2} MJ.', 'Energy is conserved: supplied = useful + wall loss + exhaust heat. 100 − {0} − {1} = {2} MJ.', [useful, 0], [wall, 0], [ex, 0]),
      );
    }
    case 'which':
      return mk(
        1,
        L('Heißes Wasser (90 °C) soll kaltes Wasser (20 °C) erwärmen. Mit welcher Strömung wird das kalte Wasser am Ende wärmer?', 'Hot water (90 °C) is to heat cold water (20 °C). With which flow does the cold water end up warmer?'),
        L('Gegenstrom: bis nahe an 90 °C.', 'Countercurrent: close to 90 °C.'),
        [L('Gleichstrom: bis nahe an 90 °C.', 'Cocurrent: close to 90 °C.'), L('Beide gleich.', 'Both the same.')],
        L('Im Gegenstrom bleibt über die ganze Länge ein Temperaturunterschied. Im Gleichstrom gleichen sich die Temperaturen an: Das kalte Wasser erreicht höchstens die Mischtemperatur (hier 55 °C).', 'In countercurrent a temperature difference is kept along the whole length. In cocurrent the temperatures approach each other: the cold water reaches at most the mixing temperature (55 °C here).'),
      );
    case 'reason':
      return mk(
        1,
        L('Nach dem Kalkbrennen findet man im Branntkalk noch Kalkstein-Reste. Welcher Grund passt?', 'After burning lime, leftover limestone is found in the quicklime. Which reason fits?'),
        L('Der Einsatzstoff hat nicht vollständig reagiert (Umsatz unter 100 %).', 'The starting material did not react completely (conversion below 100 %).'),
        [L('Beim Abtrennen ging Produkt verloren.', 'Product was lost during separation.'), L('Es hat eine Nebenreaktion stattgefunden.', 'A side reaction took place.')],
        L('Übrig gebliebener Kalkstein ist Einsatzstoff, der nicht umgesetzt wurde: unvollständiger Umsatz.', 'Leftover limestone is starting material that was not converted: incomplete conversion.'),
      );
    case 'recover':
      return mk(
        1,
        L('Warum spart man Brennstoff, wenn man die Abwärme eines Ofens zurückgewinnt?', 'Why does recovering the waste heat of a furnace save fuel?'),
        L('Die zurückgewonnene Wärme heizt den Einsatzstoff vor, es muss weniger zugeführt werden.', 'The recovered heat preheats the feed, so less has to be supplied.'),
        [L('Die Reaktion braucht dann weniger Energie.', 'The reaction then needs less energy.'), L('Die Wärme verschwindet nicht mehr.', 'The heat no longer vanishes.')],
        L('Die Reaktionswärme bleibt gleich. Aber heiße Abgase können Einsatzstoff oder Luft vorwärmen; dann sinkt die zugeführte Energie. Wärme „verschwindet“ nie, sie verlässt den Ofen nur ungenutzt.', 'The reaction heat stays the same. But hot exhaust can preheat feed or air; then the energy supplied falls. Heat never “vanishes”, it just leaves the furnace unused.'),
      );
    case 'example':
      return mk(
        1,
        L('Wo wird im Hochofen das Gegenstromprinzip genutzt?', 'Where does the blast furnace use the countercurrent principle?'),
        L('Erz und Koks sinken nach unten, das heiße Gas steigt nach oben.', 'Ore and coke sink down while the hot gas rises.'),
        [L('Erz und Gas strömen beide nach oben.', 'Ore and gas both flow upward.'), L('Das Gas wird oben eingeblasen und strömt nach unten.', 'The gas is blown in at the top and flows down.')],
        L('Das Gas steigt auf, das Gut sinkt ab: entgegengesetzte Richtungen. So wird das Erz vorgewärmt und das Gas kühlt ab, bevor es oben austritt.', 'The gas rises while the burden sinks: opposite directions. The ore is preheated and the gas cools down before it leaves at the top.'),
      );
    case 'theoKalk': {
      const m = pick(r, [100, 200, 500]);
      const th = theoreticalMass('kalk', m);
      return num(
        2,
        bl('Aus {0} kg Kalkstein (CaCO₃) soll Branntkalk (CaO) entstehen. Wie viel kg CaO sind theoretisch möglich? (M(CaCO₃) = 100,09 g/mol, M(CaO) = 56,08 g/mol)', 'Quicklime (CaO) is to be made from {0} kg of limestone (CaCO₃). How many kg of CaO are theoretically possible? (M(CaCO₃) = 100.09 g/mol, M(CaO) = 56.08 g/mol)', [m, 0]),
        Math.round(th * 10) / 10,
        0.6,
        bl('CaCO₃ → CaO + CO₂: 1 mol gibt 1 mol. n = {0} kmol; m(CaO) = n · M = {1} kg.', 'CaCO₃ → CaO + CO₂: 1 mol gives 1 mol. n = {0} kmol; m(CaO) = n · M = {1} kg.', [m / massOf('CaCO3'), 2], [th, 1]),
      );
    }
    case 'theoEisen': {
      const m = pick(r, [160, 320, 800]);
      const th = theoreticalMass('eisen', m);
      return num(
        2,
        bl('Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂. Aus {0} kg Eisen(III)-oxid: Wie viel kg Eisen sind theoretisch möglich? (M(Fe₂O₃) = 159,69 g/mol, M(Fe) = 55,85 g/mol)', 'Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂. From {0} kg of iron(III) oxide: how many kg of iron are theoretically possible? (M(Fe₂O₃) = 159.69 g/mol, M(Fe) = 55.85 g/mol)', [m, 0]),
        Math.round(th * 10) / 10,
        0.8,
        bl('1 mol Fe₂O₃ gibt 2 mol Fe. n(Fe₂O₃) = {0} kmol, n(Fe) = {1} kmol, m(Fe) = {2} kg.', '1 mol Fe₂O₃ gives 2 mol Fe. n(Fe₂O₃) = {0} kmol, n(Fe) = {1} kmol, m(Fe) = {2} kg.', [m / massOf('Fe2O3'), 2], [(2 * m) / massOf('Fe2O3'), 2], [th, 1]),
      );
    }
    case 'outFromYield': {
      const theo = pick(r, [400, 560, 700]);
      const pct = pick(r, [80, 85, 90]);
      const out = (theo * pct) / 100;
      return num(
        2,
        bl('Theoretisch möglich sind {0} kg Produkt, die Ausbeute beträgt {1} %. Wie viel kg Produkt werden erhalten?', 'In theory {0} kg of product are possible, the yield is {1} %. How many kg of product are obtained?', [theo, 0], [pct, 0]),
        out,
        0.6,
        bl('m(erhalten) = Ausbeute · m(theoretisch) = {0} · {1} kg = {2} kg.', 'm(obtained) = yield · m(theoretical) = {0} · {1} kg = {2} kg.', [pct / 100, 2], [theo, 0], [out, 1]),
      );
    }
    case 'chain': {
      const u = pick(r, [90, 95]);
      const s = pick(r, [5, 10]);
      const v = pick(r, [2, 5]);
      const y = (u / 100) * (1 - s / 100) * (1 - v / 100) * 100;
      return num(
        2,
        bl('Von 100 Teilen Einsatzstoff reagieren {0} %. Davon gehen {1} % in Nebenprodukte, vom Rest gehen beim Abtrennen {2} % verloren. Wie groß ist die Ausbeute in Prozent (auf 0,1 genau)?', 'Of 100 parts of starting material {0} % react. Of these {1} % go into by-products, and of the rest {2} % are lost during separation. What is the yield in percent (to 0.1)?', [u, 0], [s, 0], [v, 0]),
        Math.round(y * 10) / 10,
        0.2,
        bl('Die Faktoren werden multipliziert: {0} · {1} · {2} = {3}, also {4} %.', 'The factors are multiplied: {0} · {1} · {2} = {3}, so {4} %.', [u / 100, 2], [1 - s / 100, 2], [1 - v / 100, 2], [y / 100, 3], [y, 1]),
      );
    }
    case 'etaRecovery': {
      const rr = pick(r, [0, 50, 70]);
      const e = energyCalc(0.15, rr / 100);
      return num(
        2,
        bl('Ofenmodell: Wandverlust 15 % der zugeführten Energie, {0} % der Abgaswärme werden zurückgewonnen. Wie groß ist der Wirkungsgrad (Nutzenergie ÷ zugeführte Energie) in Prozent? Tipp: Stelle den Ofen ein.', 'Furnace model: wall loss 15 % of the energy supplied, {0} % of the exhaust heat is recovered. What is the efficiency (useful energy ÷ energy supplied) in percent? Tip: set up the furnace.', [rr, 0]),
        Math.round(e.efficiency * 100),
        1,
        bl('Zugeführt wird (3,2 + 2,4 · {0}) ÷ 0,85 = {1} MJ/kg. Wirkungsgrad = 3,2 ÷ {1} ≈ {2} %.', 'Supplied is (3.2 + 2.4 · {0}) ÷ 0.85 = {1} MJ/kg. Efficiency = 3.2 ÷ {1} ≈ {2} %.', [1 - rr / 100, 2], [e.input, 2], [e.efficiency * 100, 0]),
      );
    }
    case 'exchEps': {
      const k = pick(r, [1, 4, 9]);
      const eps = effectivenessEqual('gegen', k) * 100;
      return num(
        2,
        bl('Gegenstrom, gleiche Wärmekapazitätsströme, Länge k = {0}. Wie viel Prozent der maximal möglichen Wärme werden übertragen? Tipp: Wirksamkeit im Gegenstrom ablesen.', 'Countercurrent, equal heat capacity rates, length k = {0}. What percentage of the maximum possible heat is transferred? Tip: read the effectiveness for countercurrent.', [k, 0]),
        Math.round(eps),
        1,
        bl('Bei gleichen Strömen gilt im Gegenstrom Wirksamkeit = k ÷ (1 + k) = {0} ÷ {1} = {2} %.', 'With equal flows, countercurrent effectiveness = k ÷ (1 + k) = {0} ÷ {1} = {2} %.', [k, 0], [1 + k, 0], [eps, 0]),
      );
    }
  }
}

export function taskFor(qn: number): Task {
  const n = Math.max(1, Math.round(qn));
  let seed = (n * 7919 + 131) % 2147483647;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return makeTask(TASK_KINDS[(n - 1) % TASK_KINDS.length]!, r);
}

/** true/false oder null bei ungültiger Eingabe */
export function checkTask(t: Task, raw: string): boolean | null {
  const v = Number(raw.trim().replace(',', '.'));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}
