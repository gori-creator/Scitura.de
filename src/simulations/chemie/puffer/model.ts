/**
 * Puffer: Rechenlogik.
 *
 * Ein Puffer aus der schwachen Säure HA und ihrer korrespondierenden Base A⁻
 * (als Salz) in V₀ = 100 mL. Zugetropft wird Salzsäure oder Natronlauge mit
 * 1 mol/L (n mmol entsprechen n mL). Der pH wird exakt aus der Ladungsbilanz
 * gerechnet (sim-core/chem), zum Vergleich mit der Henderson-Hasselbalch-Gleichung.
 */
import { acidById, bufferCapacity, pKw, solvePH, speciesFractions, type SolutionSpec } from '../../../sim-core/chem';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/** Reproduzierbarer Zufall (Mulberry32). */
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

/** Ausgangsvolumen in L. */
export const V0 = 0.1;
/** Konzentration der zugetropften Salzsäure bzw. Natronlauge in mol/L. */
export const C_ADD = 1;

// ---------------------------------------------------------------------------
// Puffersysteme
// ---------------------------------------------------------------------------

export type BufferId = 'acetate' | 'ammonium' | 'phosphate' | 'blood';

export interface BufferSystem {
  id: BufferId;
  name: Loc;
  /** Säure und Base des Puffers (Formeln mit Unicode) */
  acid: string;
  base: string;
  /** zugesetzte Salze/Stoffe (für Texte) */
  acidSource: Loc;
  baseSource: Loc;
  /** Alle pK_S-Stufen des Systems und Index der Pufferstufe */
  pKas: readonly number[];
  step: number;
  /** Ladung der am stärksten protonierten Form des Systems */
  charge0: number;
  /** Temperatur in °C */
  celsius: number;
  /** Molare Masse des Salzes der Base in g/mol (für Aufgaben) */
  baseSaltM: number;
  baseSalt: string;
  note: Loc;
}

const pk = (id: string) => acidById(id)!.pKa;

export const BUFFERS: Record<BufferId, BufferSystem> = {
  acetate: {
    id: 'acetate',
    name: L('Essigsäure/Acetat-Puffer', 'Acetic acid/acetate buffer'),
    acid: 'CH₃COOH',
    base: 'CH₃COO⁻',
    acidSource: L('Essigsäure', 'acetic acid'),
    baseSource: L('Natriumacetat', 'sodium acetate'),
    pKas: pk('acetic'),
    step: 0,
    charge0: 0,
    celsius: 25,
    baseSaltM: 82.03,
    baseSalt: 'CH₃COONa',
    note: L('Klassischer Laborpuffer im sauren Bereich (pH 3,8 bis 5,8).', 'Classic laboratory buffer in the acidic range (pH 3.8 to 5.8).'),
  },
  ammonium: {
    id: 'ammonium',
    name: L('Ammoniak/Ammonium-Puffer', 'Ammonia/ammonium buffer'),
    acid: 'NH₄⁺',
    base: 'NH₃',
    acidSource: L('Ammoniumchlorid', 'ammonium chloride'),
    baseSource: L('Ammoniak', 'ammonia'),
    pKas: pk('nh4'),
    step: 0,
    charge0: 1,
    celsius: 25,
    baseSaltM: 17.03,
    baseSalt: 'NH₃',
    note: L('Puffer im basischen Bereich (pH 8,3 bis 10,3), z. B. für Komplexometrie.', 'Buffer in the basic range (pH 8.3 to 10.3), e.g. for complexometry.'),
  },
  phosphate: {
    id: 'phosphate',
    name: L('Phosphatpuffer', 'Phosphate buffer'),
    acid: 'H₂PO₄⁻',
    base: 'HPO₄²⁻',
    acidSource: L('Natriumdihydrogenphosphat', 'sodium dihydrogen phosphate'),
    baseSource: L('Dinatriumhydrogenphosphat', 'disodium hydrogen phosphate'),
    pKas: pk('h3po4'),
    step: 1,
    charge0: 0,
    celsius: 25,
    baseSaltM: 141.96,
    baseSalt: 'Na₂HPO₄',
    note: L('Puffert um pH 7,2 – wichtig in Zellen und in der Biochemie.', 'Buffers around pH 7.2 – important in cells and biochemistry.'),
  },
  blood: {
    id: 'blood',
    name: L('Kohlensäure/Hydrogencarbonat im Blut', 'Carbonic acid/hydrogen carbonate in blood'),
    acid: 'H₂CO₃',
    base: 'HCO₃⁻',
    acidSource: L('gelöstes CO₂', 'dissolved CO₂'),
    baseSource: L('Natriumhydrogencarbonat', 'sodium hydrogen carbonate'),
    // Im Blut (37 °C, Ionenstärke) gilt der scheinbare Wert pK_S' = 6,1
    pKas: [6.1, pk('h2co3')[1]!],
    step: 0,
    charge0: 0,
    celsius: 37,
    baseSaltM: 84.01,
    baseSalt: 'NaHCO₃',
    note: L(
      'Im Blut gilt der scheinbare Wert pK_S’ = 6,1 (37 °C, gelöstes CO₂ eingerechnet). Bei c(HCO₃⁻) : c(CO₂) = 20 : 1 ist pH = 7,4. Die Lunge regelt den CO₂-Anteil nach – das kann ein Becherglas nicht.',
      'In blood the apparent value pK_a’ = 6.1 applies (37 °C, dissolved CO₂ included). At c(HCO₃⁻) : c(CO₂) = 20 : 1 the pH is 7.4. The lungs adjust the CO₂ – a beaker cannot do that.',
    ),
  },
};

export const BUFFER_IDS = Object.keys(BUFFERS) as BufferId[];

export function bufferById(id: string): BufferSystem {
  return BUFFERS[id as BufferId] ?? BUFFERS.acetate;
}

/** pK_S der Pufferstufe. */
export function pKaOf(b: BufferSystem): number {
  return b.pKas[b.step]!;
}

/** Ladung der Säureform HA. */
function zHA(b: BufferSystem): number {
  return b.charge0 - b.step;
}

// ---------------------------------------------------------------------------
// Zustand: Puffer mit Zugabe
// ---------------------------------------------------------------------------

export interface BufferState {
  buf: BufferId;
  /** c(HA) und c(A⁻) im Ausgangspuffer in mol/L */
  ca: number;
  cb: number;
  /** zugegebene Stoffmenge in mmol: positiv NaOH, negativ HCl */
  n: number;
}

/** Gesamtvolumen in L nach der Zugabe. */
export function volume(n: number): number {
  return V0 + Math.abs(n) / 1000 / C_ADD;
}

/** Lösung für die exakte Rechnung. */
export function bufferSpec(s: BufferState): SolutionSpec {
  const b = bufferById(s.buf);
  const V = volume(s.n);
  const z = zHA(b);
  // Gegenionen der eingesetzten Stoffe: Die Ausgangslösung ist ohne Protolyse elektrisch neutral
  const counter = -(z * s.ca + (z - 1) * s.cb) * V0;
  const spectator = (counter + s.n / 1000) / V;
  return {
    components: s.ca + s.cb > 0 ? [{ pKa: b.pKas, charge: b.charge0, c: ((s.ca + s.cb) * V0) / V }] : [],
    spectatorCharge: spectator,
    celsius: b.celsius,
  };
}

/** pH des Puffers (exakt). */
export function bufferPH(s: BufferState): number {
  return solvePH(bufferSpec(s));
}

/** pH von reinem Wasser (100 mL) nach derselben Zugabe – zum Vergleich. */
export function waterPH(n: number, celsius = 25): number {
  return solvePH({ components: [], spectatorCharge: n / 1000 / volume(n), celsius });
}

/** Stoffmengen von HA und A⁻ in mmol nach der Zugabe (vollständige Reaktion mit H₃O⁺ bzw. OH⁻). */
export function amounts(s: BufferState): { nHA: number; nA: number; excess: number } {
  const nHA0 = s.ca * V0 * 1000;
  const nA0 = s.cb * V0 * 1000;
  // NaOH (n > 0): HA + OH⁻ → A⁻ + H₂O; HCl (n < 0): A⁻ + H₃O⁺ → HA + H₂O
  if (s.n >= 0) {
    const used = Math.min(s.n, nHA0);
    return { nHA: nHA0 - used, nA: nA0 + used, excess: s.n - used };
  }
  const used = Math.min(-s.n, nA0);
  return { nHA: nHA0 + used, nA: nA0 - used, excess: -(-s.n - used) };
}

/** pH nach Henderson-Hasselbalch; null, wenn eine Pufferkomponente aufgebraucht ist. */
export function hhPH(s: BufferState): number | null {
  const { nHA, nA, excess } = amounts(s);
  // Rundungsreste (z. B. 0,1 · 100 − 10) zählen als verbraucht
  if (Math.abs(excess) > 1e-9 || nHA <= 1e-9 || nA <= 1e-9) return null;
  return pKaOf(bufferById(s.buf)) + Math.log10(nA / nHA);
}

/** Henderson-Hasselbalch direkt aus dem Verhältnis. */
export function hh(pKa: number, ratio: number): number {
  return pKa + Math.log10(ratio);
}

/** Verhältnis c(A⁻) : c(HA) für einen Ziel-pH. */
export function ratioFor(pKa: number, pH: number): number {
  return 10 ** (pH - pKa);
}

/** Pufferkapazität β in mmol/(L · pH) beim aktuellen Zustand. */
export function capacity(s: BufferState): number {
  return bufferCapacity(bufferSpec(s)) * 1000;
}

/** Wie viel HCl bzw. NaOH (mmol) der Puffer aufnehmen kann, bis eine Komponente verbraucht ist. */
export function limits(s: BufferState): { acid: number; base: number } {
  return { acid: s.cb * V0 * 1000, base: s.ca * V0 * 1000 };
}

/** Pufferbereich pK_S ± 1. */
export function bufferRange(pKa: number): [number, number] {
  return [pKa - 1, pKa + 1];
}

/** Anteile von HA und A⁻ an der Pufferstufe bei pH (Rest des Systems wird zusammengefasst). */
export function pairFractions(b: BufferSystem, pH: number): { ha: number; a: number } {
  const f = speciesFractions(b.pKas, pH);
  return { ha: f[b.step]!, a: f[b.step + 1]! };
}

/** pH-Kurve des Puffers und von Wasser über der Zugabe (mmol). */
export function curve(s: Omit<BufferState, 'n'>, nMax: number, steps = 200): { n: number; buffer: number; water: number }[] {
  const out: { n: number; buffer: number; water: number }[] = [];
  const celsius = bufferById(s.buf).celsius;
  for (let i = 0; i <= steps; i++) {
    const n = -nMax + (2 * nMax * i) / steps;
    out.push({ n, buffer: bufferPH({ ...s, n }), water: waterPH(n, celsius) });
  }
  return out;
}

/** Neutralpunkt reinen Wassers bei der Temperatur des Puffers. */
export function neutral(b: BufferSystem): number {
  return pKw(b.celsius) / 2;
}

// ---------------------------------------------------------------------------
// Universalindikator (Richtwerte)
// ---------------------------------------------------------------------------

export type UniColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'violet';

export const UNIVERSAL_STOPS: [pH: number, color: UniColor][] = [
  [1, 'red'],
  [3.5, 'orange'],
  [5.5, 'yellow'],
  [7, 'green'],
  [9.5, 'blue'],
  [12, 'violet'],
];

export function universalMix(pH: number): { a: UniColor; b: UniColor; t: number } {
  const s = UNIVERSAL_STOPS;
  if (pH <= s[0]![0]) return { a: s[0]![1], b: s[0]![1], t: 0 };
  for (let i = 1; i < s.length; i++) {
    const [p1, c1] = s[i]!;
    const [p0, c0] = s[i - 1]!;
    if (pH <= p1) return { a: c0, b: c1, t: (pH - p0) / (p1 - p0) };
  }
  const last = s[s.length - 1]![1];
  return { a: last, b: last, t: 0 };
}

// ---------------------------------------------------------------------------
// Zahlformat (Aufgabentexte)
// ---------------------------------------------------------------------------

function fmt(lang: 'de' | 'en', x: number, d = 2): string {
  const s = x.toFixed(d);
  return lang === 'de' ? s.replace('.', ',').replace('-', '−') : s.replace('-', '−');
}
export const de = (x: number, d = 2) => fmt('de', x, d);
export const en = (x: number, d = 2) => fmt('en', x, d);
const both = (x: number, d = 2) => ({ de: de(x, d), en: en(x, d) });

// ---------------------------------------------------------------------------
// Aufgaben
// ---------------------------------------------------------------------------

export type TaskKind = 'equal' | 'ratio' | 'afterAcid' | 'reacts' | 'choose' | 'ratioFor' | 'water' | 'limit' | 'dilute' | 'blood' | 'mass' | 'afterBase';
export const TASK_KINDS: TaskKind[] = ['equal', 'ratio', 'afterAcid', 'reacts', 'choose', 'ratioFor', 'water', 'limit', 'dilute', 'blood', 'mass', 'afterBase'];

export interface BufferTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  answer: number;
  unit: string;
  tol: number;
  absTol?: number;
  solution: Loc;
  choices?: Loc[];
}

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  const order = all.map((_, i) => i).sort(() => r() - 0.5);
  return { choices: order.map((i) => all[i]!), answer: order.indexOf(0) + 1 };
}
const same = (s: string): Loc => L(s, s);

export function makeTask(n: number): BufferTask {
  const kind = TASK_KINDS[(n - 1) % TASK_KINDS.length]!;
  const r = rng(n * 6151 + 313);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  const lab = pick<BufferId>(['acetate', 'ammonium', 'phosphate']);
  const b = BUFFERS[lab];
  const pKa = pKaOf(b);
  const P = both(pKa);
  // englischer Artikel: an acetic …, an ammonia …, a phosphate …
  const An = lab === 'phosphate' ? 'A' : 'An';
  switch (kind) {
    case 'equal': {
      const c = pick([0.05, 0.1, 0.2, 0.5]);
      return {
        kind,
        level: 1,
        text: L(
          `Ein ${b.name.de} enthält ${b.acid} und ${b.base} mit je c = ${de(c)} mol/L (pK_S = ${P.de}). Berechne den pH-Wert.`,
          `${An} ${b.name.en.toLowerCase()} contains ${b.acid} and ${b.base}, each at c = ${en(c)} mol/L (pK_a = ${P.en}). Calculate the pH.`,
        ),
        answer: pKa,
        unit: '',
        tol: 0,
        absTol: 0.02,
        solution: L(
          `Gleiche Konzentrationen: lg(1) = 0, also pH = pK_S = ${P.de}. Die Konzentration selbst spielt keine Rolle.`,
          `Equal concentrations: lg(1) = 0, so pH = pK_a = ${P.en}. The concentration itself does not matter.`,
        ),
      };
    }
    case 'ratio': {
      const [ca, cb] = pick([
        [0.1, 0.2],
        [0.2, 0.1],
        [0.1, 0.05],
        [0.05, 0.5],
        [0.3, 0.1],
      ] as const);
      const pH = hh(pKa, cb / ca);
      return {
        kind,
        level: 1,
        text: L(
          `Ein ${b.name.de} enthält c(${b.acid}) = ${de(ca)} mol/L und c(${b.base}) = ${de(cb)} mol/L (pK_S = ${P.de}). Berechne den pH-Wert.`,
          `${An} ${b.name.en.toLowerCase()} contains c(${b.acid}) = ${en(ca)} mol/L and c(${b.base}) = ${en(cb)} mol/L (pK_a = ${P.en}). Calculate the pH.`,
        ),
        answer: pH,
        unit: '',
        tol: 0,
        absTol: 0.03,
        solution: L(
          `pH = pK_S + lg(c(${b.base}) / c(${b.acid})) = ${P.de} + lg(${de(cb)} / ${de(ca)}) = ${de(pH)}.`,
          `pH = pK_a + lg(c(${b.base}) / c(${b.acid})) = ${P.en} + lg(${en(cb)} / ${en(ca)}) = ${en(pH)}.`,
        ),
      };
    }
    case 'afterAcid': {
      const nAdd = pick([1, 2, 3, 5]);
      const nHA = 10 + nAdd;
      const nA = 10 - nAdd;
      const pH = hh(pKa, nA / nHA);
      return {
        kind,
        level: 1,
        text: L(
          `100 mL ${b.name.de} enthalten je 10 mmol ${b.acid} und ${b.base} (pK_S = ${P.de}). Man gibt ${nAdd} mmol HCl zu. Berechne den pH-Wert.`,
          `100 mL of ${b.name.en.toLowerCase()} contain 10 mmol each of ${b.acid} and ${b.base} (pK_a = ${P.en}). ${nAdd} mmol of HCl are added. Calculate the pH.`,
        ),
        answer: pH,
        unit: '',
        tol: 0,
        absTol: 0.03,
        solution: L(
          `${b.base} + H₃O⁺ → ${b.acid} + H₂O. Danach: n(${b.acid}) = ${nHA} mmol, n(${b.base}) = ${nA} mmol. pH = ${P.de} + lg(${nA}/${nHA}) = ${de(pH)}.`,
          `${b.base} + H₃O⁺ → ${b.acid} + H₂O. Afterwards: n(${b.acid}) = ${nHA} mmol, n(${b.base}) = ${nA} mmol. pH = ${P.en} + lg(${nA}/${nHA}) = ${en(pH)}.`,
        ),
      };
    }
    case 'reacts': {
      const acidAdded = r() < 0.5;
      const right = acidAdded ? b.base : b.acid;
      const { choices, answer } = shuffled(r, same(right), [same(acidAdded ? b.acid : b.base), same('H₂O'), same(acidAdded ? 'Cl⁻' : 'Na⁺')]);
      return {
        kind,
        level: 1,
        text: L(
          `Zu einem ${b.name.de} gibt man etwas ${acidAdded ? 'Salzsäure' : 'Natronlauge'}. Welches Teilchen des Puffers fängt die ${acidAdded ? 'H₃O⁺-Ionen' : 'OH⁻-Ionen'} ab? Gib die Nummer an.`,
          `A little ${acidAdded ? 'hydrochloric acid' : 'sodium hydroxide solution'} is added to ${An.toLowerCase()} ${b.name.en.toLowerCase()}. Which particle of the buffer captures the ${acidAdded ? 'H₃O⁺ ions' : 'OH⁻ ions'}? Enter the number.`,
        ),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: acidAdded
          ? L(`(${answer}): Die Base ${b.base} nimmt die Protonen auf: ${b.base} + H₃O⁺ → ${b.acid} + H₂O.`, `(${answer}): the base ${b.base} takes up the protons: ${b.base} + H₃O⁺ → ${b.acid} + H₂O.`)
          : L(`(${answer}): Die Säure ${b.acid} gibt Protonen an OH⁻ ab: ${b.acid} + OH⁻ → ${b.base} + H₂O.`, `(${answer}): the acid ${b.acid} gives protons to OH⁻: ${b.acid} + OH⁻ → ${b.base} + H₂O.`),
      };
    }
    case 'choose': {
      const target = pick([4.5, 5, 7, 7.4, 9, 9.5]);
      const opts = (['acetate', 'phosphate', 'ammonium'] as const).map((id) => BUFFERS[id]);
      const best = opts.reduce((a, c) => (Math.abs(pKaOf(c) - target) < Math.abs(pKaOf(a) - target) ? c : a));
      const label = (x: BufferSystem): Loc => L(`${x.acid}/${x.base} (pK_S = ${de(pKaOf(x))})`, `${x.acid}/${x.base} (pK_a = ${en(pKaOf(x))})`);
      const { choices, answer } = shuffled(
        r,
        label(best),
        opts.filter((x) => x !== best).map(label),
      );
      return {
        kind,
        level: 1,
        text: L(`Du brauchst einen Puffer für pH ${de(target, 1)}. Welches Säure-Base-Paar eignet sich am besten? Gib die Nummer an.`, `You need a buffer for pH ${en(target, 1)}. Which acid–base pair is most suitable? Enter the number.`),
        answer,
        unit: '',
        tol: 0,
        choices,
        solution: L(
          `(${answer}): Ein Puffer wirkt am besten nahe pH = pK_S (Pufferbereich etwa pK_S ± 1). ${best.acid}/${best.base} hat pK_S = ${de(pKaOf(best))}.`,
          `(${answer}): a buffer works best near pH = pK_a (buffer range about pK_a ± 1). ${best.acid}/${best.base} has pK_a = ${en(pKaOf(best))}.`,
        ),
      };
    }
    case 'ratioFor': {
      const d = pick([-0.6, -0.3, 0.3, 0.5, 0.7]);
      const target = Math.round((pKa + d) * 10) / 10;
      const ratio = ratioFor(pKa, target);
      return {
        kind,
        level: 1,
        text: L(
          `Ein ${b.name.de} (pK_S = ${P.de}) soll pH ${de(target, 1)} haben. Berechne das Verhältnis c(${b.base}) : c(${b.acid}).`,
          `${An} ${b.name.en.toLowerCase()} (pK_a = ${P.en}) is to have pH ${en(target, 1)}. Calculate the ratio c(${b.base}) : c(${b.acid}).`,
        ),
        answer: ratio,
        unit: '',
        tol: 0.03,
        solution: L(
          `lg(c(${b.base})/c(${b.acid})) = pH − pK_S = ${de(target - pKa)}, Verhältnis = 10^${de(target - pKa)} = ${de(ratio)}.`,
          `lg(c(${b.base})/c(${b.acid})) = pH − pK_a = ${en(target - pKa)}, ratio = 10^${en(target - pKa)} = ${en(ratio)}.`,
        ),
      };
    }
    case 'water': {
      const nAdd = pick([1, 2, 5]);
      const pHw = waterPH(-nAdd);
      const pHb = bufferPH({ buf: 'acetate', ca: 0.1, cb: 0.1, n: -nAdd });
      const d = 7 - pHw;
      return {
        kind,
        level: 2,
        text: L(
          `Zu 100 mL reinem Wasser (pH 7) gibt man ${nAdd} mmol HCl (als ${nAdd} mL Salzsäure, c = 1 mol/L). Um wie viel sinkt der pH-Wert?`,
          `${nAdd} mmol of HCl (as ${nAdd} mL of hydrochloric acid, c = 1 mol/L) are added to 100 mL of pure water (pH 7). By how much does the pH fall?`,
        ),
        answer: d,
        unit: '',
        tol: 0,
        absTol: 0.05,
        solution: L(
          `c(H₃O⁺) = ${nAdd} mmol / ${100 + nAdd} mL = ${de(nAdd / (100 + nAdd), 4)} mol/L, pH = ${de(pHw)}. Der pH sinkt um ${de(d)}. Ein Acetatpuffer (je 0,1 mol/L) sinkt nur von 4,75 auf ${de(pHb)}.`,
          `c(H₃O⁺) = ${nAdd} mmol / ${100 + nAdd} mL = ${en(nAdd / (100 + nAdd), 4)} mol/L, pH = ${en(pHw)}. The pH falls by ${en(d)}. An acetate buffer (0.1 mol/L each) only falls from 4.75 to ${en(pHb)}.`,
        ),
      };
    }
    case 'limit': {
      const cb = pick([0.05, 0.1, 0.2, 0.3]);
      const vol = pick([50, 100, 200]);
      const nmax = cb * vol;
      return {
        kind,
        level: 2,
        text: L(
          `${vol} mL ${b.name.de} enthalten c(${b.base}) = ${de(cb)} mol/L. Wie viel mmol HCl kann der Puffer höchstens abfangen, bevor ${b.base} verbraucht ist?`,
          `${vol} mL of ${b.name.en.toLowerCase()} contain c(${b.base}) = ${en(cb)} mol/L. How many mmol of HCl can the buffer capture at most before ${b.base} is used up?`,
        ),
        answer: nmax,
        unit: 'mmol',
        tol: 0.02,
        solution: L(
          `Jedes H₃O⁺ verbraucht ein ${b.base}: n = c · V = ${de(cb)} mol/L · ${vol} mL = ${de(nmax, 1)} mmol. Schon vorher, wenn kaum noch ${b.base} übrig ist, puffert die Lösung schlecht.`,
          `Each H₃O⁺ uses up one ${b.base}: n = c · V = ${en(cb)} mol/L · ${vol} mL = ${en(nmax, 1)} mmol. Even before that, when little ${b.base} is left, the solution buffers poorly.`,
        ),
      };
    }
    case 'dilute': {
      const [ca, cb] = pick([
        [0.1, 0.2],
        [0.2, 0.1],
        [0.1, 0.3],
      ] as const);
      const pH = hh(pKa, cb / ca);
      const f = pick([2, 5, 10]);
      return {
        kind,
        level: 2,
        text: L(
          `Ein ${b.name.de} mit c(${b.acid}) = ${de(ca)} mol/L und c(${b.base}) = ${de(cb)} mol/L (pK_S = ${P.de}) wird auf das ${f}-Fache verdünnt. Welchen pH-Wert hat er danach (Henderson-Hasselbalch)?`,
          `${An} ${b.name.en.toLowerCase()} with c(${b.acid}) = ${en(ca)} mol/L and c(${b.base}) = ${en(cb)} mol/L (pK_a = ${P.en}) is diluted ${f}-fold. What is its pH afterwards (Henderson–Hasselbalch)?`,
        ),
        answer: pH,
        unit: '',
        tol: 0,
        absTol: 0.03,
        solution: L(
          `Beim Verdünnen ändert sich das Verhältnis nicht: pH = ${P.de} + lg(${de(cb)}/${de(ca)}) = ${de(pH)} – vorher wie nachher. Was sinkt, ist die Pufferkapazität.`,
          `Diluting does not change the ratio: pH = ${P.en} + lg(${en(cb)}/${en(ca)}) = ${en(pH)} – before and after. What falls is the buffer capacity.`,
        ),
      };
    }
    case 'blood': {
      const pH = pick([7.35, 7.4, 7.45]);
      const ratio = ratioFor(6.1, pH);
      return {
        kind,
        level: 2,
        text: L(
          `Im Blut gilt für das System CO₂/HCO₃⁻ pK_S’ = 6,1. Berechne das Verhältnis c(HCO₃⁻) : c(CO₂) bei pH ${de(pH)}.`,
          `In blood the CO₂/HCO₃⁻ system has pK_a’ = 6.1. Calculate the ratio c(HCO₃⁻) : c(CO₂) at pH ${en(pH)}.`,
        ),
        answer: ratio,
        unit: '',
        tol: 0.03,
        solution: L(
          `lg(c(HCO₃⁻)/c(CO₂)) = ${de(pH)} − 6,1 = ${de(pH - 6.1)}, Verhältnis = ${de(ratio, 1)} : 1. Weit weg vom idealen 1 : 1 – das Blut puffert Säuren besser als Basen, und die Lunge atmet überschüssiges CO₂ ab.`,
          `lg(c(HCO₃⁻)/c(CO₂)) = ${en(pH)} − 6.1 = ${en(pH - 6.1)}, ratio = ${en(ratio, 1)} : 1. Far from the ideal 1 : 1 – blood buffers acids better than bases, and the lungs breathe out excess CO₂.`,
        ),
      };
    }
    case 'mass': {
      const ac = BUFFERS.acetate;
      const target = pick([4.5, 4.75, 5, 5.2]);
      const ca = 0.1;
      const cb = ca * ratioFor(4.75, target);
      const vol = pick([0.1, 0.25, 0.5]);
      const m = cb * vol * ac.baseSaltM;
      return {
        kind,
        level: 2,
        text: L(
          `Du willst ${de(vol * 1000, 0)} mL Acetatpuffer mit pH ${de(target)} herstellen; c(CH₃COOH) = 0,10 mol/L, pK_S = 4,75. Wie viel Gramm Natriumacetat (M = 82,03 g/mol) brauchst du?`,
          `You want to make ${en(vol * 1000, 0)} mL of acetate buffer with pH ${en(target)}; c(CH₃COOH) = 0.10 mol/L, pK_a = 4.75. How many grams of sodium acetate (M = 82.03 g/mol) do you need?`,
        ),
        answer: m,
        unit: 'g',
        tol: 0.03,
        solution: L(
          `c(CH₃COO⁻) = 0,10 mol/L · 10^(${de(target)} − 4,75) = ${de(cb, 4)} mol/L; n = ${de(cb * vol, 4)} mol; m = n · M = ${de(m)} g.`,
          `c(CH₃COO⁻) = 0.10 mol/L · 10^(${en(target)} − 4.75) = ${en(cb, 4)} mol/L; n = ${en(cb * vol, 4)} mol; m = n · M = ${en(m)} g.`,
        ),
      };
    }
    case 'afterBase': {
      const nHA0 = pick([10, 20]);
      const nA0 = pick([10, 20]);
      const nAdd = pick([2, 4, 5]);
      const pH = hh(pKa, (nA0 + nAdd) / (nHA0 - nAdd));
      return {
        kind,
        level: 2,
        text: L(
          `Ein ${b.name.de} enthält ${nHA0} mmol ${b.acid} und ${nA0} mmol ${b.base} (pK_S = ${P.de}). Man gibt ${nAdd} mmol NaOH zu. Berechne den pH-Wert.`,
          `${An} ${b.name.en.toLowerCase()} contains ${nHA0} mmol of ${b.acid} and ${nA0} mmol of ${b.base} (pK_a = ${P.en}). ${nAdd} mmol of NaOH are added. Calculate the pH.`,
        ),
        answer: pH,
        unit: '',
        tol: 0,
        absTol: 0.03,
        solution: L(
          `${b.acid} + OH⁻ → ${b.base} + H₂O: n(${b.acid}) = ${nHA0 - nAdd} mmol, n(${b.base}) = ${nA0 + nAdd} mmol. pH = ${P.de} + lg(${nA0 + nAdd}/${nHA0 - nAdd}) = ${de(pH)}.`,
          `${b.acid} + OH⁻ → ${b.base} + H₂O: n(${b.acid}) = ${nHA0 - nAdd} mmol, n(${b.base}) = ${nA0 + nAdd} mmol. pH = ${P.en} + lg(${nA0 + nAdd}/${nHA0 - nAdd}) = ${en(pH)}.`,
        ),
      };
    }
  }
}

/** Zahl aus der Eingabe (Komma oder Punkt, „−“, auch 1,8e-5 oder 1,8·10^-5). */
export function parseAnswer(input: string): number | null {
  let s = input.trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/[·x×*]10\^?/i, 'e');
  if (/^10(\^-?|-)\d+$/.test(s)) s = s.replace(/^10\^?/, '1e');
  if (!s) return null;
  s = s.replace(',', '.');
  // „20:1“ als Verhältnis
  const m = s.match(/^(\d+\.?\d*):(\d+\.?\d*)$/);
  if (m) {
    const q = Number(m[1]) / Number(m[2]);
    return Number.isFinite(q) ? q : null;
  }
  if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return null;
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function checkTask(task: BufferTask, input: string): boolean | null {
  const x = parseAnswer(input);
  if (x === null) return null;
  if (task.absTol !== undefined) return Math.abs(x - task.answer) <= task.absTol + 1e-12;
  if (task.tol === 0) return Math.abs(x - task.answer) < 1e-9;
  return Math.abs(x - task.answer) <= Math.abs(task.answer) * task.tol + 1e-12;
}
