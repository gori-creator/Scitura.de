/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { BOND, boundCount, energyEV, EV, HC_EV_NM, ME, MP, probability, radius, sigDigits, toSig, H } from './model';
import { sub } from './common';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface Txt {
  de: string;
  en: string;
}

export type Figure = { type: 'psi'; n: number; marks?: [number, number] } | { type: 'ladder'; from: number; to: number } | { type: 'finite' };

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antwortmöglichkeiten; ohne sie wird eine Zahl erwartet. */
  options?: Txt[];
  /** Nummer der richtigen Antwort (ab 0) bzw. die Zahl. */
  answer: number;
  /** Zulässige Abweichung bei Zahlen. */
  tol: number;
  unit: string;
  solution: Txt;
  photos: ImageKey[];
  figure?: Figure;
}

type Body = Omit<Task, 'n' | 'kind' | 'level' | 'unit' | 'tol'> & { unit?: string; tol?: number };
type Rand = () => number;

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: 'de' | 'en') => string): Txt => ({ de: f('de'), en: f('en') });
const nf = (x: number, l: 'de' | 'en', digits = 3): string => formatNumber(x, l, { decimals: digits });
/** Zahl mit drei gültigen Ziffern. */
const sig = (x: number, l: 'de' | 'en'): string => formatNumber(toSig(x), l, { decimals: sigDigits(toSig(x)) });

/** Konstante im Aufgabentext mit vier gültigen Ziffern. */
const konst = (x: number, l: 'de' | 'en'): string => formatNumber(toSig(x, 4), l, { decimals: sigDigits(toSig(x, 4), 4) });

/** h²/(8 m) in eV·nm² (Elektron) bzw. h²/(2 m) für die de-Broglie-Aufgabe. */
export const K8 = (H * H) / (8 * ME) / EV / 1e-18;
export const K2 = 4 * K8;
export const K8P = (H * H) / (8 * MP) / EV / 1e-18;
/** 2R/π = K_R · L/nm · √(V₀/eV). */
export const KR = (2 * radius(1e-9, EV)) / Math.PI;

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function choice(correct: Txt, wrong: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle([correct, ...wrong.slice(0, 3)], rand);
  return { options, answer: options.indexOf(correct) };
}

/** Zahlenantwort: drei gültige Ziffern, 1,5 % Spielraum. */
const numeric = (value: number): { answer: number; tol: number } => ({ answer: toSig(value), tol: toSig(value) * 0.015 });

function energyTask(rand: Rand): Body {
  const L = pick([0.4, 0.5, 0.8, 1, 1.5, 2], rand);
  const n = pick([1, 2, 3, 4], rand);
  const proton = rand() < 0.2;
  const k = proton ? K8P * 1000 : K8;
  const unit = proton ? 'meV' : 'eV';
  const value = (k * n * n) / (L * L);
  const who = (l: 'de' | 'en') => (proton ? (l === 'de' ? 'Proton' : 'proton') : l === 'de' ? 'Elektron' : 'electron');
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein ${who(l)} sitzt in einem unendlich tiefen Topf der Breite L = ${nf(L, l)} nm. Für dieses Teilchen ist h²/(8m) = ${konst(k, l)} ${unit}·nm². Wie groß ist die Energie im Zustand n = ${n} (in ${unit})?`
        : `A${proton ? '' : 'n'} ${who(l)} sits in an infinitely deep well of width L = ${nf(L, l)} nm. For this particle h²/(8m) = ${konst(k, l)} ${unit}·nm². What is the energy in state n = ${n} (in ${unit})?`,
    ),
    ...numeric(value),
    unit,
    solution: both((l) => `E${sub(n)} = n² · h²/(8mL²) = ${n * n} · ${konst(k, l)} / ${nf(L, l)}² ${unit} ≈ ${sig(value, l)} ${unit}.`),
    photos: ['neon', 'chip', 'wafer'],
    figure: { type: 'ladder', from: n, to: n },
  };
}

function knotTask(rand: Rand, round: number): Body {
  const n = 2 + ((round + Math.floor(rand() * 2)) % 5);
  return {
    question: both((l) =>
      l === 'de'
        ? 'Das Bild zeigt eine Wellenfunktion ψ im unendlich tiefen Topf. Wie viele Knoten hat sie im Inneren (ohne die Wände)?'
        : 'The picture shows a wave function ψ in the infinitely deep well. How many nodes does it have inside (not counting the walls)?',
    ),
    answer: n - 1,
    tol: 0,
    solution: both((l) => (l === 'de' ? `Es ist n = ${n} (${n} halbe Wellen), also n − 1 = ${n - 1} Knoten.` : `It is n = ${n} (${n} half waves), so n − 1 = ${n - 1} ${n === 2 ? 'node' : 'nodes'}.`)),
    photos: ['seil', 'monochord', 'gitarre'],
    figure: { type: 'psi', n },
  };
}

function waveTask(rand: Rand): Body {
  const L = pick([0.6, 0.9, 1.2, 1.5, 2.4], rand);
  const n = pick([1, 2, 3, 4, 5], rand);
  const value = (2 * L) / n;
  return {
    question: both((l) =>
      l === 'de'
        ? `Der Topf ist L = ${nf(L, l)} nm breit. Welche de-Broglie-Wellenlänge gehört zum Zustand n = ${n} (in nm)?`
        : `The well is L = ${nf(L, l)} nm wide. Which de Broglie wavelength belongs to state n = ${n} (in nm)?`,
    ),
    ...numeric(value),
    unit: 'nm',
    solution: both((l) =>
      l === 'de' ? `n halbe Wellen passen in den Topf: n · λ/2 = L, also λ = 2L/n = ${sig(value, l)} nm.` : `n half waves fit into the well: n · λ/2 = L, so λ = 2L/n = ${sig(value, l)} nm.`,
    ),
    photos: ['gabel', 'erreger', 'gitarre'],
  };
}

const FACTORS: readonly [Txt, number][] = [
  [{ de: 'auf ein Viertel', en: 'to one quarter' }, 2],
  [{ de: 'auf das Vierfache', en: 'to four times' }, 0.5],
  [{ de: 'auf ein Neuntel', en: 'to one ninth' }, 3],
];

function scaleTask(rand: Rand, round: number): Body {
  const [right, factor] = FACTORS[(round + Math.floor(rand() * 2)) % FACTORS.length]!;
  const change: Txt = factor === 2 ? { de: 'verdoppelt', en: 'doubled' } : factor === 3 ? { de: 'verdreifacht', en: 'tripled' } : { de: 'halbiert', en: 'halved' };
  const wrong: Txt[] = [
    factor === 0.5 ? { de: 'auf das Doppelte', en: 'to twice as much' } : { de: 'auf die Hälfte', en: 'to one half' },
    { de: 'gar nicht', en: 'not at all' },
    factor === 0.5 ? { de: 'auf ein Viertel', en: 'to one quarter' } : { de: 'auf das Vierfache', en: 'to four times' },
  ];
  return {
    question: both((l) => (l === 'de' ? `Die Breite des Topfs wird ${change.de}. Wie ändern sich alle Energieniveaus?` : `The width of the well is ${change.en}. How do all energy levels change?`)),
    ...choice(right, wrong, rand),
    solution: both((l) => (l === 'de' ? `E ∼ 1/L²: Wird L ${change.de}, ändern sich alle Energien ${right.de}.` : `E ∼ 1/L²: when L is ${change.en}, all energies change ${right.en}.`)),
    photos: ['punkte', 'schachtel', 'lupe'],
  };
}

const GROUND: readonly { q: Txt; right: Txt; wrong: Txt[]; why: Txt }[] = [
  {
    q: { de: 'Was gilt für das Teilchen im Grundzustand n = 1?', en: 'What holds for the particle in the ground state n = 1?' },
    right: { de: 'Es hat die Energie h²/(8mL²), also mehr als null', en: 'It has the energy h²/(8mL²), more than zero' },
    wrong: [
      { de: 'Es ruht: seine Energie ist null', en: 'It is at rest: its energy is zero' },
      { de: 'Es läuft auf einer Sinuslinie hin und her', en: 'It moves back and forth along a sine line' },
      { de: 'Es ist immer genau in der Mitte', en: 'It is always exactly in the middle' },
    ],
    why: { de: 'n = 0 gäbe ψ = 0 überall, also gar kein Teilchen. Die kleinste erlaubte Energie ist die Nullpunktsenergie E₁ > 0.', en: 'n = 0 would give ψ = 0 everywhere, so no particle at all. The smallest allowed energy is the zero-point energy E₁ > 0.' },
  },
  {
    q: { de: 'Was beschreibt |ψ(x)|²?', en: 'What does |ψ(x)|² describe?' },
    right: { de: 'Die Wahrscheinlichkeitsdichte: Fläche = Wahrscheinlichkeit', en: 'The probability density: area = probability' },
    wrong: [
      { de: 'Die Höhe, auf der das Elektron fliegt', en: 'The height at which the electron flies' },
      { de: 'Die Wahrscheinlichkeit an genau einem Punkt', en: 'The probability at exactly one point' },
      { de: 'Die Energie des Elektrons am Ort x', en: 'The energy of the electron at position x' },
    ],
    why: { de: 'Erst die Fläche unter |ψ|² über einem Bereich ist eine Wahrscheinlichkeit; ein einzelner Punkt hat die Fläche null.', en: 'Only the area under |ψ|² over a region is a probability; a single point has zero area.' },
  },
  {
    q: { de: 'Ist das Teilchen in der Mitte des Topfs immer am wahrscheinlichsten?', en: 'Is the particle always most likely in the middle of the well?' },
    right: { de: 'Nein: für gerade n liegt dort ein Knoten', en: 'No: for even n there is a node there' },
    wrong: [
      { de: 'Ja, für jedes n', en: 'Yes, for every n' },
      { de: 'Ja, weil die Wände es zur Mitte drücken', en: 'Yes, because the walls push it to the middle' },
      { de: 'Nein, es ist immer an den Wänden', en: 'No, it is always at the walls' },
    ],
    why: { de: 'Für n = 2, 4, 6 ist ψ in der Mitte null.', en: 'For n = 2, 4, 6 ψ is zero in the middle.' },
  },
];

function groundTask(rand: Rand, round: number): Body {
  const c = GROUND[(round + Math.floor(rand() * 2)) % GROUND.length]!;
  return { question: c.q, ...choice(c.right, c.wrong, rand), solution: c.why, photos: ['schachtel', 'monitor', 'lupe'] };
}

function colorTask(rand: Rand, round: number): Body {
  const dots = (round + Math.floor(rand() * 2)) % 2 === 0;
  if (dots)
    return {
      question: { de: 'Zwei Quantenpunkte bestehen aus demselben Material. Welcher leuchtet bläulicher?', en: 'Two quantum dots are made of the same material. Which one glows bluer?' },
      ...choice(
        { de: 'Der kleinere: größere Energieabstände', en: 'The smaller one: larger energy gaps' },
        [
          { de: 'Der größere: mehr Atome, mehr Energie', en: 'The larger one: more atoms, more energy' },
          { de: 'Beide gleich: das Material bestimmt alles', en: 'Both the same: the material decides everything' },
          { de: 'Der wärmere, die Größe ist egal', en: 'The warmer one, size does not matter' },
        ],
        rand,
      ),
      solution: { de: 'Im kleineren Kasten sind die Abstände größer (E ∼ 1/L²), das Photon hat mehr Energie und eine kürzere Wellenlänge.', en: 'In the smaller box the gaps are larger (E ∼ 1/L²), so the photon has more energy and a shorter wavelength.' },
      photos: ['punkte', 'uvlampe', 'creme'],
    };
  return {
    question: { de: 'Zwei Farbstoffketten: Die eine ist länger. Was absorbiert sie im Kuhn-Modell?', en: 'Two dye chains, one is longer. What does it absorb in the Kuhn model?' },
    ...choice(
      { de: 'Licht längerer Wellenlänge (kleineres ΔE)', en: 'Light of longer wavelength (smaller ΔE)' },
      [
        { de: 'Licht kürzerer Wellenlänge', en: 'Light of shorter wavelength' },
        { de: 'Dasselbe, nur stärker', en: 'The same, only more strongly' },
        { de: 'Gar kein Licht mehr', en: 'No light at all any more' },
      ],
      rand,
    ),
    solution: { de: 'ΔE = (N+1)h²/(8mL²) mit L = N · 139 pm: Die Länge steht im Quadrat im Nenner, ΔE sinkt, λ wächst.', en: 'ΔE = (N+1)h²/(8mL²) with L = N · 139 pm: the length is squared in the denominator, ΔE drops, λ grows.' },
    photos: ['methylen', 'permanganat', 'karotten'],
  };
}

function momentumTask(rand: Rand): Body {
  const lambda = pick([0.5, 0.8, 1, 1.2, 2], rand);
  const value = K2 / (lambda * lambda);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Elektron hat die de-Broglie-Wellenlänge λ = ${nf(lambda, l)} nm. Mit p = h/λ und E = p²/(2m) gilt E = ${konst(K2, l)} eV·nm²/λ². Wie groß ist E (in eV)?`
        : `An electron has the de Broglie wavelength λ = ${nf(lambda, l)} nm. With p = h/λ and E = p²/(2m) we get E = ${konst(K2, l)} eV·nm²/λ². What is E (in eV)?`,
    ),
    ...numeric(value),
    unit: 'eV',
    solution: both((l) => `E = ${konst(K2, l)} / ${nf(lambda, l)}² eV ≈ ${sig(value, l)} eV.`),
    photos: ['roehre', 'oszi', 'erreger'],
  };
}

function transitionTask(rand: Rand): Body {
  const L = pick([0.6, 0.8, 1, 1.2], rand);
  const hi = pick([2, 3, 4], rand);
  const lo = 1 + Math.floor(rand() * (hi - 1));
  const dE = (K8 * (hi * hi - lo * lo)) / (L * L);
  const value = HC_EV_NM / dE;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Elektron springt im Topf der Breite L = ${nf(L, l)} nm von n = ${hi} auf n = ${lo}. Mit Eₙ = ${konst(K8, l)} eV·nm² · n²/L² und λ = ${konst(HC_EV_NM, l)} eV·nm/ΔE: Welche Wellenlänge hat das Photon (in nm)?`
        : `In a well of width L = ${nf(L, l)} nm an electron jumps from n = ${hi} to n = ${lo}. With Eₙ = ${konst(K8, l)} eV·nm² · n²/L² and λ = ${konst(HC_EV_NM, l)} eV·nm/ΔE: what is the wavelength of the photon (in nm)?`,
    ),
    ...numeric(value),
    unit: 'nm',
    solution: both((l) => `ΔE = ${konst(K8, l)} · (${hi * hi} − ${lo * lo}) / ${nf(L, l)}² eV ≈ ${sig(dE, l)} eV; λ = hc/ΔE ≈ ${sig(value, l)} nm.`),
    photos: ['prisma', 'brenner', 'spektro'],
    figure: { type: 'ladder', from: hi, to: lo },
  };
}

const REGIONS: readonly [number, number][] = [
  [0, 0.25],
  [0.25, 0.75],
  [0.4, 0.6],
  [0, 0.2],
  [0.1, 0.4],
  [0.3, 0.7],
];

function probabilityTask(rand: Rand, round: number): Body {
  const n = 1 + ((round + Math.floor(rand() * 3)) % 4);
  let [a, b] = REGIONS[Math.floor(rand() * REGIONS.length)]!;
  if (n === 2 && a === 0.25) [a, b] = [0.4, 0.6];
  const value = Math.round(probability(n, a, b) * 1000) / 10;
  return {
    question: both((l) =>
      l === 'de'
        ? `Zustand n = ${n}. Mit welcher Wahrscheinlichkeit (in Prozent) findet man das Teilchen zwischen ${nf(a, l)} L und ${nf(b, l)} L? P = (b − a) − [sin(2πnb) − sin(2πna)]/(2πn), mit a und b als Bruchteil von L.`
        : `State n = ${n}. With which probability (in percent) is the particle found between ${nf(a, l)} L and ${nf(b, l)} L? P = (b − a) − [sin(2πnb) − sin(2πna)]/(2πn), with a and b as fractions of L.`,
    ),
    answer: value,
    tol: 0.3,
    unit: '%',
    solution: both((l) =>
      l === 'de'
        ? `P = ${nf(b - a, l)} − [sin(${nf(2 * n * b, l)}π) − sin(${nf(2 * n * a, l)}π)]/(${2 * n}π) ≈ ${nf(value, l, 1)} %. Klassisch wären es ${nf((b - a) * 100, l, 1)} %.`
        : `P = ${nf(b - a, l)} − [sin(${nf(2 * n * b, l)}π) − sin(${nf(2 * n * a, l)}π)]/(${2 * n}π) ≈ ${nf(value, l, 1)} %. Classically it would be ${nf((b - a) * 100, l, 1)} %.`,
    ),
    photos: ['lupe', 'schachtel', 'tunnel'],
    figure: { type: 'psi', n, marks: [a, b] },
  };
}

function dyeTask(rand: Rand): Body {
  const N = pick([6, 8, 10, 12, 14], rand);
  const L = (N * BOND) / 1e-9;
  const dE = (K8 * (N + 1)) / (L * L);
  const value = HC_EV_NM / dE;
  return {
    question: both((l) =>
      l === 'de'
        ? `Farbstoff mit N = ${N} π-Elektronen in einer Kette der Länge L = ${nf(L, l)} nm. Berechne die Wellenlänge des Übergangs vom höchsten besetzten zum niedrigsten freien Niveau (in nm). ΔE = (N+1) · ${konst(K8, l)} eV·nm²/L², λ = ${konst(HC_EV_NM, l)} eV·nm/ΔE.`
        : `Dye with N = ${N} π electrons in a chain of length L = ${nf(L, l)} nm. Calculate the wavelength of the transition from the highest occupied to the lowest free level (in nm). ΔE = (N+1) · ${konst(K8, l)} eV·nm²/L², λ = ${konst(HC_EV_NM, l)} eV·nm/ΔE.`,
    ),
    ...numeric(value),
    unit: 'nm',
    solution: both((l) =>
      l === 'de'
        ? `ΔE = ${N + 1} · ${konst(K8, l)} / ${nf(L, l)}² eV ≈ ${sig(dE, l)} eV, λ ≈ ${sig(value, l)} nm (grobes Modell).`
        : `ΔE = ${N + 1} · ${konst(K8, l)} / ${nf(L, l)}² eV ≈ ${sig(dE, l)} eV, λ ≈ ${sig(value, l)} nm (rough model).`,
    ),
    photos: ['methylen', 'jeans', 'marker'],
  };
}

function widthTask(rand: Rand): Body {
  const L = pick([0.25, 0.5, 0.75, 1, 1.25, 1.5, 2], rand);
  const E1 = toSig(energyEV(1, L * 1e-9));
  const value = Math.sqrt(K8 / E1);
  return {
    question: both((l) =>
      l === 'de'
        ? `Für ein Elektron im unendlich tiefen Topf misst man die Grundzustandsenergie E₁ = ${sig(E1, l)} eV. Wie breit ist der Topf (in nm)? Es ist h²/(8m) = ${konst(K8, l)} eV·nm².`
        : `For an electron in an infinitely deep well the ground state energy is E₁ = ${sig(E1, l)} eV. How wide is the well (in nm)? h²/(8m) = ${konst(K8, l)} eV·nm².`,
    ),
    ...numeric(value),
    unit: 'nm',
    solution: both((l) => `L = √(h²/(8mE₁)) = √(${konst(K8, l)} / ${sig(E1, l)}) nm ≈ ${sig(value, l)} nm.`),
    photos: ['wafer', 'tunnel', 'chip'],
  };
}

function finiteTask(rand: Rand, round: number): Body {
  if (round % 2 === 1)
    return {
      question: { de: 'Was ist im endlich tiefen Topf anders als im unendlich tiefen?', en: 'What differs in the finitely deep well compared with the infinitely deep one?' },
      ...choice(
        { de: 'ψ reicht in die Wand, die Niveaus liegen tiefer', en: 'ψ reaches into the wall, the levels lie lower' },
        [
          { de: 'Die Niveaus liegen höher, weil die Wand drückt', en: 'The levels lie higher because the wall presses' },
          { de: 'Es gibt unendlich viele gebundene Zustände', en: 'There are infinitely many bound states' },
          { de: 'Das Teilchen springt ständig über die Wand', en: 'The particle constantly jumps over the wall' },
        ],
        rand,
      ),
      solution: { de: 'Außen fällt ψ exponentiell ab: Die Welle hat mehr Platz, die Wellenlänge ist größer und die Energie kleiner. Es gibt nur endlich viele gebundene Zustände.', en: 'Outside, ψ decays exponentially: the wave has more room, its wavelength is larger and the energy smaller. There are only finitely many bound states.' },
      photos: ['schale', 'chip', 'tunnel'],
      figure: { type: 'finite' },
    };
  const L = pick([0.5, 0.8, 1, 1.5], rand);
  const V0 = pick([2, 4, 6, 10, 15], rand);
  const z = KR * L * Math.sqrt(V0);
  const count = boundCount((z * Math.PI) / 2);
  return {
    question: both((l) =>
      l === 'de'
        ? `Elektron im Topf mit Breite L = ${nf(L, l)} nm und Tiefe V₀ = ${nf(V0, l)} eV. Mit Z = ${konst(KR, l)} · (L/nm) · √(V₀/eV) gibt es ⌊Z⌋ + 1 gebundene Zustände. Wie viele sind es?`
        : `Electron in a well of width L = ${nf(L, l)} nm and depth V₀ = ${nf(V0, l)} eV. With Z = ${konst(KR, l)} · (L/nm) · √(V₀/eV) there are ⌊Z⌋ + 1 bound states. How many are there?`,
    ),
    answer: count,
    tol: 0,
    solution: both((l) => `Z = ${konst(KR, l)} · ${nf(L, l)} · √${nf(V0, l)} ≈ ${konst(z, l)}; ⌊Z⌋ + 1 = ${count}.`),
    photos: ['schale', 'chip', 'wafer'],
    figure: { type: 'finite' },
  };
}

const MAKERS: ((rand: Rand, round: number) => Body)[] = [energyTask, knotTask, waveTask, scaleTask, groundTask, colorTask, momentumTask, transitionTask, probabilityTask, dyeTask, widthTask, finiteTask];

export const taskNumber = (n: unknown): number => {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.max(1, Math.min(999, v)) : 1;
};

export function makeTask(input: unknown): Task {
  const n = taskNumber(input);
  const kind = (n - 1) % TASK_COUNT;
  const round = Math.floor((n - 1) / TASK_COUNT);
  const rand = seededRandom(n * 7919);
  rand();
  const body = MAKERS[kind]!(rand, round);
  return { unit: '', tol: 0, ...body, n, kind, level: kind < 6 ? 'basic' : 'advanced' };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Zahl mit Komma oder Punkt; alles andere ist ungültig. */
export function parseNumber(s: string): number | null {
  const t = s.trim().replace(',', '.').replace('−', '-');
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

export function checkTask(task: Task, input: string): Verdict {
  input = joinThousands(input, task.answer);
  if (task.options) {
    const i = parseNumber(input);
    if (i === null || !Number.isInteger(i) || i < 1 || i > task.options.length) return 'invalid';
    return i - 1 === task.answer ? 'ok' : 'wrong';
  }
  const x = parseNumber(input);
  if (x === null) return 'invalid';
  return Math.abs(x - task.answer) <= task.tol + 1e-9 ? 'ok' : 'wrong';
}
