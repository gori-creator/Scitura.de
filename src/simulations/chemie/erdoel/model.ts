/**
 * Rechenlogik „Erdöl und fraktionierte Destillation“: Fraktionen mit
 * C-Zahl und Siedebereich, Siedetemperaturen der n-Alkane (Interpolation),
 * Kolonne mit Temperaturverlauf, Teilchen, die bis zu ihrer Siedetemperatur
 * aufsteigen, Cracken mit Angebot/Bedarf, Aufgaben.
 *
 * Siedetemperaturen der n-Alkane nach CRC Handbook (gerundet). Anteile im
 * Rohöl und Bedarf sind gerundete Beispielwerte; sie hängen stark von der
 * Rohölsorte und vom Land ab.
 */

const L = (de: string, en: string) => ({ de, en });
export type Loc = { de: string; en: string };

export type FracId = 'gas' | 'benzin' | 'kerosin' | 'diesel' | 'rest';
export const FRAC_IDS: FracId[] = ['gas', 'benzin', 'kerosin', 'diesel', 'rest'];

export interface Fraction {
  id: FracId;
  name: Loc;
  /** C-Atome je Molekül (von–bis) */
  c: [number, number];
  /** Siedebereich in °C (von–bis); null = offen */
  bp: [number | null, number | null];
  uses: Loc;
  state: Loc;
  /** typisches Molekül (Kettenlänge) für die Zeichnung */
  typical: number;
  /** Anteil im Rohöl in % (Beispiel) */
  share: number;
  /** Bedarf in % (Beispiel) */
  demand: number;
}

export const FRACTIONS: Fraction[] = [
  {
    id: 'gas',
    name: L('Raffineriegas', 'Refinery gas'),
    c: [1, 4],
    bp: [null, 30],
    uses: L('Flüssiggas zum Heizen und Kochen, Rohstoff für Kunststoffe', 'liquefied gas for heating and cooking, raw material for plastics'),
    state: L('gasförmig', 'gaseous'),
    typical: 3,
    share: 3,
    demand: 5,
  },
  {
    id: 'benzin',
    name: L('Benzin', 'Petrol (gasoline)'),
    c: [5, 10],
    bp: [30, 180],
    uses: L('Kraftstoff für Ottomotoren, Naphtha als Rohstoff für Kunststoffe', 'fuel for petrol engines, naphtha as raw material for plastics'),
    state: L('flüssig, dünnflüssig', 'liquid, runny'),
    typical: 8,
    share: 22,
    demand: 30,
  },
  {
    id: 'kerosin',
    name: L('Kerosin', 'Kerosene'),
    c: [10, 16],
    bp: [180, 250],
    uses: L('Treibstoff für Flugzeuge, Petroleum für Lampen', 'jet fuel for aircraft, paraffin for lamps'),
    state: L('flüssig', 'liquid'),
    typical: 12,
    share: 12,
    demand: 10,
  },
  {
    id: 'diesel',
    name: L('Diesel und Heizöl', 'Diesel and heating oil'),
    c: [14, 20],
    bp: [250, 350],
    uses: L('Kraftstoff für Dieselmotoren, Heizöl für Heizungen', 'fuel for diesel engines, heating oil'),
    state: L('flüssig, etwas zähflüssiger', 'liquid, somewhat thicker'),
    typical: 16,
    share: 25,
    demand: 40,
  },
  {
    id: 'rest',
    name: L('Rückstand', 'Residue'),
    c: [20, 70],
    bp: [350, null],
    uses: L('Schweröl für Schiffe, Schmieröl, Paraffin für Kerzen, Bitumen für den Straßenbau', 'heavy fuel oil for ships, lubricating oil, paraffin wax for candles, bitumen for roads'),
    state: L('zähflüssig bis fest', 'viscous to solid'),
    typical: 24,
    share: 38,
    demand: 15,
  },
];

export const fracById = (id: string): Fraction => FRACTIONS.find((f) => f.id === id) ?? FRACTIONS[1]!;

/** Siedetemperaturen der n-Alkane in °C (Stützstellen) */
const BP_TABLE: [number, number][] = [
  [1, -161.5],
  [2, -88.6],
  [3, -42.1],
  [4, -0.5],
  [5, 36.1],
  [6, 68.7],
  [7, 98.4],
  [8, 125.7],
  [9, 150.8],
  [10, 174.1],
  [12, 216.3],
  [14, 253.6],
  [16, 286.9],
  [18, 316.3],
  [20, 343],
  [24, 391],
  [30, 450],
];

/** Siedetemperatur eines n-Alkans mit n C-Atomen (linear interpoliert, oberhalb C₃₀ grob fortgesetzt) */
export function alkaneBp(n: number): number {
  if (n <= 1) return BP_TABLE[0]![1];
  for (let i = 1; i < BP_TABLE.length; i++) {
    const [n1, b1] = BP_TABLE[i]!;
    if (n <= n1) {
      const [n0, b0] = BP_TABLE[i - 1]!;
      return b0 + ((b1 - b0) * (n - n0)) / (n1 - n0);
    }
  }
  return 450 + (n - 30) * 6;
}

/** Fraktion zu einer Siedetemperatur */
export function fractionOfBp(bp: number): FracId {
  if (bp < 30) return 'gas';
  if (bp < 180) return 'benzin';
  if (bp < 250) return 'kerosin';
  if (bp < 350) return 'diesel';
  return 'rest';
}

/* ------------------------------------------------------------------ */
/* Kolonne                                                             */
/* ------------------------------------------------------------------ */

/** Temperatur oben in der Kolonne in °C */
export const T_TOP = 25;

/**
 * Temperatur in der Kolonne bei relativer Höhe h (0 = Einlass unten, 1 = Kopf):
 * linear von der Ofentemperatur bis T_TOP.
 */
export function columnT(h: number, tFurnace: number): number {
  return tFurnace + (T_TOP - tFurnace) * Math.max(0, Math.min(1, h));
}

/** Höhe, in der die Temperatur gleich der Siedetemperatur ist (0…1); 0 = bleibt unten, 1 = oben hinaus */
export function condenseHeight(bp: number, tFurnace: number): number {
  if (bp >= tFurnace) return 0;
  if (bp <= T_TOP) return 1;
  return (tFurnace - bp) / (tFurnace - T_TOP);
}

/** Verteilung der Kettenlängen im Beispiel-Rohöl so, dass die Fraktionsanteile stimmen */
export function sampleChain(r: () => number): number {
  let x = r() * 100;
  for (const f of FRACTIONS) {
    if (x < f.share) {
      const [a, b] = f.c;
      // in der Fraktion gleichmäßig über die Siedetemperatur verteilt
      const lo = f.id === 'gas' ? 1 : a;
      const hi = f.id === 'rest' ? 40 : b;
      for (let k = 0; k < 20; k++) {
        const n = lo + Math.floor(r() * (hi - lo + 1));
        if (fractionOfBp(alkaneBp(n)) === f.id) return n;
      }
      return f.typical;
    }
    x -= f.share;
  }
  return 24;
}

/**
 * Fraktion, in der ein Molekül bei gegebener Ofentemperatur landet: was im Ofen
 * nicht verdampft, bleibt im Rückstand.
 */
export function landsIn(n: number, tFurnace: number): FracId {
  const bp = alkaneBp(n);
  if (bp >= tFurnace) return 'rest';
  return fractionOfBp(bp);
}

/** Anteile (in %) bei gegebener Ofentemperatur (exakt über die Verteilung je Fraktion) */
export function yieldAt(tFurnace: number): Record<FracId, number> {
  const out: Record<FracId, number> = { gas: 0, benzin: 0, kerosin: 0, diesel: 0, rest: 0 };
  for (const f of FRACTIONS) {
    if (f.id === 'rest') {
      out.rest += f.share;
      continue;
    }
    const lo = f.bp[0] ?? -200;
    const hi = f.bp[1]!;
    // Teil der Fraktion, der im Ofen verdampft (gleichmäßig über den Siedebereich angenommen)
    const v = tFurnace <= lo ? 0 : tFurnace >= hi ? 1 : (tFurnace - lo) / (hi - lo);
    out[f.id] += f.share * v;
    out.rest += f.share * (1 - v);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Cracken                                                             */
/* ------------------------------------------------------------------ */

/** Was aus gecracktem Rückstand entsteht (Anteile, Beispiel) */
export const CRACK_PRODUCTS: Record<FracId, number> = { gas: 0.2, benzin: 0.5, kerosin: 0, diesel: 0.3, rest: 0 };

/** Angebot nach Cracken von x Prozentpunkten Rückstand */
export function supplyAfterCracking(x: number): Record<FracId, number> {
  const out = {} as Record<FracId, number>;
  const cx = Math.max(0, Math.min(fracById('rest').share, x));
  for (const f of FRACTIONS) out[f.id] = f.share + cx * CRACK_PRODUCTS[f.id] - (f.id === 'rest' ? cx : 0);
  return out;
}

/** Spaltung CₙH₂ₙ₊₂ → CₖH₂ₖ₊₂ + Cₙ₋ₖH₂₍ₙ₋ₖ₎ (Alkan + Alken) */
export function crackEquation(n: number, k: number): { alkane: [number, number]; alkene: [number, number] } {
  const m = n - k;
  return { alkane: [k, 2 * k + 2], alkene: [m, 2 * m] };
}

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const subs = (n: number) => String(n).replace(/\d/g, (d) => SUB[Number(d)]!);
export const cf = (c: number, h: number) => `C${c > 1 ? subs(c) : ''}H${subs(h)}`;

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

export type TaskKind = 'fromC' | 'fromBp' | 'top' | 'tempTrend' | 'viscous' | 'crackH' | 'crackC' | 'whyCrack' | 'flammable' | 'principle' | 'hCount' | 'furnace';
export const TASK_KINDS: TaskKind[] = ['fromC', 'fromBp', 'top', 'tempTrend', 'viscous', 'crackH', 'crackC', 'whyCrack', 'flammable', 'principle', 'hCount', 'furnace'];

export interface OilTask {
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

const others = (r: () => number, f: Fraction) => {
  const rest = FRACTIONS.filter((x) => x.id !== f.id);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [rest[i], rest[j]] = [rest[j]!, rest[i]!];
  }
  return rest.slice(0, 3).map((x) => x.name);
};

export function makeTask(n: number): OilTask {
  const k = TASK_KINDS[(Math.max(1, Math.round(n)) - 1) % TASK_KINDS.length]!;
  const r = rng(n * 6151 + 97);
  switch (k) {
    case 'fromC': {
      const c = pick(r, [3, 7, 9, 12, 18, 30]);
      const f = fracById(fractionOfBp(alkaneBp(c)));
      return {
        kind: k,
        level: 1,
        text: L(`In welcher Fraktion findet man vor allem Alkane mit ${c} C-Atomen?`, `In which fraction are alkanes with ${c} carbon atoms mainly found?`),
        ...shuffle(r, f.name, others(r, f)),
        tol: 0,
        solution: L(`${f.name.de}: C${f.c[0]}–C${f.c[1]}${f.id === 'rest' ? ' und mehr' : ''}.`, `${f.name.en}: C${f.c[0]}–C${f.c[1]}${f.id === 'rest' ? ' and more' : ''}.`),
      };
    }
    case 'fromBp': {
      const t = pick(r, [60, 120, 210, 300, 400]);
      const f = fracById(fractionOfBp(t));
      return {
        kind: k,
        level: 1,
        text: L(`Ein Stoff aus dem Erdöl siedet bei ${t} °C. In welcher Fraktion landet er?`, `A substance from crude oil boils at ${t} °C. Which fraction does it end up in?`),
        ...shuffle(r, f.name, others(r, f)),
        tol: 0,
        solution: L(`Siedebereich ${f.bp[0] ?? '…'}–${f.bp[1] ?? '…'} °C: ${f.name.de}.`, `Boiling range ${f.bp[0] ?? '…'}–${f.bp[1] ?? '…'} °C: ${f.name.en}.`),
      };
    }
    case 'top': {
      const f = FRACTIONS[0]!;
      return {
        kind: k,
        level: 1,
        text: L('Welche Fraktion verlässt die Destillationskolonne ganz oben?', 'Which fraction leaves the distillation column at the very top?'),
        ...shuffle(r, f.name, [FRACTIONS[1]!.name, FRACTIONS[3]!.name, FRACTIONS[4]!.name]),
        tol: 0,
        solution: L('Das Raffineriegas: Seine Moleküle sind am kleinsten und sieden unter 30 °C. Sie kondensieren nirgends in der Kolonne.', 'Refinery gas: its molecules are the smallest and boil below 30 °C. They do not condense anywhere in the column.'),
      };
    }
    case 'tempTrend': {
      const right = L('Unten heiß, oben kühler', 'Hot at the bottom, cooler at the top');
      return {
        kind: k,
        level: 1,
        text: L('Wie ist die Temperatur in der Destillationskolonne verteilt?', 'How is the temperature distributed in the distillation column?'),
        ...shuffle(r, right, [L('Oben heiß, unten kühler', 'Hot at the top, cooler at the bottom'), L('Überall gleich', 'The same everywhere')]),
        tol: 0,
        solution: L('Unten strömt der heiße Dampf aus dem Ofen ein (etwa 400 °C), nach oben kühlt er ab (oben etwa 25 °C). Jeder Stoff kondensiert dort, wo die Temperatur unter seine Siedetemperatur fällt.', 'The hot vapour from the furnace enters at the bottom (about 400 °C) and cools on the way up (about 25 °C at the top). Each substance condenses where the temperature drops below its boiling point.'),
      };
    }
    case 'viscous': {
      const a = pick(r, [FRACTIONS[1]!, FRACTIONS[2]!]);
      const b = FRACTIONS[4]!;
      return {
        kind: k,
        level: 1,
        text: L(`Welche Fraktion ist zähflüssiger: ${a.name.de} oder ${b.name.de}?`, `Which fraction is more viscous: ${a.name.en} or ${b.name.en}?`),
        ...shuffle(r, b.name, [a.name, L('Beide gleich', 'Both the same')]),
        tol: 0,
        solution: L('Der Rückstand: Lange Moleküle verhaken sich und ziehen sich durch Van-der-Waals-Kräfte stärker an.', 'The residue: long molecules get tangled and attract each other more strongly through van der Waals forces.'),
      };
    }
    case 'crackH': {
      const nn = pick(r, [10, 12, 14, 16]);
      const kk = 8;
      const e = crackEquation(nn, kk);
      return {
        kind: k,
        level: 2,
        text: L(`Beim Cracken zerfällt ${cf(nn, 2 * nn + 2)} in Octan ${cf(8, 18)} und ein Alken mit ${e.alkene[0]} C-Atomen. Wie viele H-Atome hat das Alken?`, `In cracking, ${cf(nn, 2 * nn + 2)} splits into octane ${cf(8, 18)} and an alkene with ${e.alkene[0]} carbon atoms. How many hydrogen atoms does the alkene have?`),
        answer: e.alkene[1],
        tol: 0,
        solution: L(`H-Bilanz: ${2 * nn + 2} − 18 = ${e.alkene[1]}, also ${cf(e.alkene[0], e.alkene[1])} (passt zu CₙH₂ₙ).`, `Hydrogen balance: ${2 * nn + 2} − 18 = ${e.alkene[1]}, so ${cf(e.alkene[0], e.alkene[1])} (fits CₙH₂ₙ).`),
      };
    }
    case 'crackC': {
      const nn = pick(r, [12, 14, 16, 20]);
      const kk = pick(r, [6, 7, 9]);
      const e = crackEquation(nn, kk);
      return {
        kind: k,
        level: 2,
        text: L(`${cf(nn, 2 * nn + 2)} → ${cf(kk, 2 * kk + 2)} + ? Wie viele C-Atome hat das zweite Produkt?`, `${cf(nn, 2 * nn + 2)} → ${cf(kk, 2 * kk + 2)} + ? How many carbon atoms does the second product have?`),
        answer: e.alkene[0],
        tol: 0,
        solution: L(`${nn} − ${kk} = ${e.alkene[0]}: ${cf(e.alkene[0], e.alkene[1])}, ein Alken.`, `${nn} − ${kk} = ${e.alkene[0]}: ${cf(e.alkene[0], e.alkene[1])}, an alkene.`),
      };
    }
    case 'whyCrack': {
      const right = L('Es wird mehr Benzin und Diesel gebraucht, als im Rohöl steckt', 'More petrol and diesel are needed than crude oil contains');
      return {
        kind: k,
        level: 1,
        text: L('Warum werden lange Moleküle aus dem Rückstand gecrackt?', 'Why are long molecules from the residue cracked?'),
        ...shuffle(r, right, [L('Damit sie besser brennen', 'So they burn better'), L('Damit das Rohöl flüssiger wird', 'To make crude oil runnier'), L('Weil der Rückstand giftig ist', 'Because the residue is poisonous')]),
        tol: 0,
        solution: L('Im Rohöl ist viel Rückstand, aber wenig Benzin. Beim Cracken werden lange Ketten in kürzere gespalten; dabei entstehen auch Alkene als Rohstoff für Kunststoffe.', 'Crude oil contains a lot of residue but little petrol. Cracking splits long chains into shorter ones, also producing alkenes as a raw material for plastics.'),
      };
    }
    case 'flammable': {
      const right = FRACTIONS[1]!.name;
      return {
        kind: k,
        level: 1,
        text: L('Welche Fraktion lässt sich am leichtesten entzünden?', 'Which fraction ignites most easily?'),
        ...shuffle(r, right, [FRACTIONS[3]!.name, FRACTIONS[4]!.name]),
        tol: 0,
        solution: L('Benzin: Es verdunstet schon bei Raumtemperatur stark, die Dämpfe brennen leicht. Je länger die Moleküle, desto schwerer entzündlich.', 'Petrol: it evaporates strongly even at room temperature and the vapour burns easily. The longer the molecules, the harder they are to ignite.'),
      };
    }
    case 'principle': {
      const right = L('Unterschiedliche Siedetemperaturen', 'Different boiling points');
      return {
        kind: k,
        level: 1,
        text: L('Auf welcher Stoffeigenschaft beruht die fraktionierte Destillation?', 'Which property of substances is fractional distillation based on?'),
        ...shuffle(r, right, [L('Unterschiedliche Dichten', 'Different densities'), L('Unterschiedliche Löslichkeit in Wasser', 'Different solubility in water'), L('Unterschiedliche Farben', 'Different colours')]),
        tol: 0,
        solution: L('Die Alkane im Erdöl haben verschiedene Kettenlängen und deshalb verschiedene Siedetemperaturen. Stoffe mit ähnlicher Siedetemperatur werden als Fraktion zusammen aufgefangen.', 'The alkanes in crude oil have different chain lengths and so different boiling points. Substances with similar boiling points are collected together as a fraction.'),
      };
    }
    case 'hCount': {
      const c = pick(r, [16, 18, 20, 22]);
      return {
        kind: k,
        level: 1,
        text: L(`Im Dieselöl ist ein unverzweigtes Alkan mit ${c} C-Atomen. Wie viele H-Atome hat es?`, `Diesel contains an unbranched alkane with ${c} carbon atoms. How many hydrogen atoms does it have?`),
        answer: 2 * c + 2,
        tol: 0,
        solution: L(`CₙH₂ₙ₊₂: 2 · ${c} + 2 = ${2 * c + 2}.`, `CₙH₂ₙ₊₂: 2 · ${c} + 2 = ${2 * c + 2}.`),
      };
    }
    case 'furnace': {
      const right = FRACTIONS[4]!.name;
      return {
        kind: k,
        level: 2,
        text: L('Der Ofen heizt das Rohöl nur auf 300 °C statt 400 °C. Welche Fraktion wird dadurch größer?', 'The furnace heats the crude oil to only 300 °C instead of 400 °C. Which fraction gets larger?'),
        ...shuffle(r, right, [FRACTIONS[3]!.name, FRACTIONS[1]!.name, FRACTIONS[0]!.name]),
        tol: 0,
        solution: L('Der Rückstand: Alles, was über 300 °C siedet (ein Teil des Diesels), verdampft nicht und bleibt unten.', 'The residue: everything boiling above 300 °C (part of the diesel) does not evaporate and stays at the bottom.'),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const t = input.trim().replace(/\s/g, '').replace(',', '.');
  if (!t || !/^[-+]?\d*\.?\d+$/.test(t)) return null;
  return Number(t);
}

export function checkTask(task: OilTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.choices) return Math.round(x) === task.answer;
  return Math.abs(x - task.answer) <= Math.max(task.tol * Math.abs(task.answer), 1e-9);
}
