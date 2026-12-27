/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import { CONCEPTS_ADVANCED, CONCEPTS_BASIC, type Concept, type Txt } from './concepts';
import { capacitiveReactance, compensate, deg, generatorPeak, inductiveReactance, line, peakOfSine, period, resonanceFrequency, series, transformer } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antwortmöglichkeiten; ohne sie wird eine Zahl erwartet. */
  options?: Txt[];
  /** Nummer der richtigen Antwort (ab 0) bzw. die Zahl in `unit`. */
  answer: number;
  unit?: string;
  solution: Txt;
  photo: ImageKey;
  extra: [ImageKey, ImageKey];
}

type Body = Omit<Task, 'n' | 'kind' | 'level'>;
type Rand = () => number;
type L = 'de' | 'en';

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: L) => string): Txt => ({ de: f('de'), en: f('en') });
const nf = (x: number, l: L) => formatNumber(x, l, { decimals: 4 });
/** Ergebnis mit drei gültigen Ziffern (so steht es im Lösungsweg). */
export const show = (x: number, l: L): string => {
  const d = x === 0 ? 0 : Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x))));
  return formatNumber(x, l, { decimals: d });
};

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function periodTask(rand: Rand, round: number): Body {
  const f = pick([50, 60, 16, 25, 40, 100, 200, 400, 500, 800], rand);
  const extra: [ImageKey, ImageKey] = ['zaehler', 'messstecker'];
  if (round % 2 === 0) {
    const t = period(f) * 1000;
    return {
      question: both((l) => (l === 'de' ? `Eine Wechselspannung hat die Frequenz f = ${nf(f, l)} Hz. Wie lang ist die Periodendauer T (in ms)?` : `An alternating voltage has the frequency f = ${nf(f, l)} Hz. How long is the period T (in ms)?`)),
      answer: t,
      unit: 'ms',
      solution: both((l) => `T = 1 / f = 1 / ${nf(f, l)} Hz = ${show(t, l)} ms.`),
      photo: 'oszi',
      extra: ['generator', 'zaehler'],
    };
  }
  const t = pick([20, 10, 5, 4, 40, 2.5, 8], rand);
  const fr = 1000 / t;
  return {
    question: both((l) => (l === 'de' ? `Auf einem Oszilloskop dauert eine Periode T = ${nf(t, l)} ms. Wie groß ist die Frequenz f (in Hz)?` : `On an oscilloscope one period lasts T = ${nf(t, l)} ms. What is the frequency f (in Hz)?`)),
    answer: fr,
    unit: 'Hz',
    solution: both((l) => `f = 1 / T = 1 / (${nf(t, l)} ms) = ${show(fr, l)} Hz.`),
    photo: 'oszi',
    extra,
  };
}

function rmsTask(rand: Rand, round: number): Body {
  const v = round % 3;
  if (v === 0) {
    const u = pick([230, 6, 12, 24, 110, 400], rand);
    const p = peakOfSine(u);
    return {
      question: both((l) => (l === 'de' ? `Eine sinusförmige Wechselspannung hat den Effektivwert ${nf(u, l)} V. Wie groß ist der Scheitelwert (in V)?` : `A sinusoidal alternating voltage has an rms value of ${nf(u, l)} V. What is its peak value (in V)?`)),
      answer: p,
      unit: 'V',
      solution: both((l) => `Û = √2 · U_eff = √2 · ${nf(u, l)} V = ${show(p, l)} V.`),
      photo: 'steckdose',
      extra: ['oszi', 'messstecker'],
    };
  }
  if (v === 1) {
    const p = pick([17, 34, 170, 325, 50, 100, 12], rand);
    const u = p / Math.SQRT2;
    return {
      question: both((l) => (l === 'de' ? `Eine Sinusspannung hat den Scheitelwert Û = ${nf(p, l)} V. Wie groß ist der Effektivwert (in V)?` : `A sine voltage has the peak value Û = ${nf(p, l)} V. What is its rms value (in V)?`)),
      answer: u,
      unit: 'V',
      solution: both((l) => `U_eff = Û / √2 = ${nf(p, l)} V / √2 = ${show(u, l)} V.`),
      photo: 'oszi',
      extra: ['gluehlampe', 'messstecker'],
    };
  }
  const u = pick([6, 10, 12, 24, 60], rand);
  const r = pick([10, 20, 40, 50, 100], rand);
  const p = (u * u) / r;
  return {
    question: both((l) => (l === 'de' ? `An einem Widerstand R = ${nf(r, l)} Ω liegt eine Wechselspannung mit dem Effektivwert ${nf(u, l)} V. Wie groß ist die mittlere Leistung (in W)?` : `A resistor R = ${nf(r, l)} Ω is connected to an alternating voltage with rms value ${nf(u, l)} V. What is the mean power (in W)?`)),
    answer: p,
    unit: 'W',
    solution: both((l) => `P = U_{eff}² / R = (${nf(u, l)} V)² / ${nf(r, l)} Ω = ${show(p, l)} W.`),
    photo: 'widerstand',
    extra: ['heizluefter', 'wasserkocher'],
  };
}

function conceptTask(list: readonly Concept[], rand: Rand, round: number): Body {
  const c = list[round % list.length]!;
  const options = shuffle([c.right, ...c.wrong], rand);
  return { question: c.q, options, answer: options.indexOf(c.right), solution: c.why, photo: c.photo, extra: c.extra };
}

function generatorTask(rand: Rand): Body {
  const n = pick([50, 100, 200, 400, 500], rand);
  const b = pick([50, 100, 200, 400], rand);
  const a = pick([20, 50, 100, 200], rand);
  const f = pick([10, 25, 50], rand);
  const p = generatorPeak(n, b / 1000, a / 10000, f);
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Spule mit ${nf(n, l)} Windungen und der Fläche A = ${nf(a, l)} cm² dreht sich mit f = ${nf(f, l)} Hz in einem Feld B = ${nf(b, l)} mT. Wie groß ist der Scheitelwert der Spannung (in V)?`
        : `A coil with ${nf(n, l)} turns and area A = ${nf(a, l)} cm² rotates at f = ${nf(f, l)} Hz in a field B = ${nf(b, l)} mT. What is the peak voltage (in V)?`,
    ),
    answer: p,
    unit: 'V',
    solution: both((l) => `Û = N · B · A · 2πf = ${nf(n, l)} · ${nf(b / 1000, l)} T · ${nf(a / 10000, l)} m² · 2π · ${nf(f, l)} Hz = ${show(p, l)} V.`),
    photo: 'generator',
    extra: ['dynamo', 'windrad'],
  };
}

function trafoTask(rand: Rand, round: number): Body {
  const u1 = pick([230, 400, 120], rand);
  const n1 = pick([500, 1000, 1150, 2000], rand);
  const n2 = pick([25, 50, 100, 250], rand);
  const u2 = transformer(n1, n2, u1, null).u2;
  if (round % 2 === 0)
    return {
      question: both((l) => (l === 'de' ? `Ein idealer Transformator hat N₁ = ${nf(n1, l)} und N₂ = ${nf(n2, l)} Windungen. An der Primärspule liegen ${nf(u1, l)} V. Wie groß ist U₂ (in V)?` : `An ideal transformer has N₁ = ${nf(n1, l)} and N₂ = ${nf(n2, l)} turns. The primary voltage is ${nf(u1, l)} V. What is U₂ (in V)?`)),
      answer: u2,
      unit: 'V',
      solution: both((l) => `U₂ = U₁ · N₂ / N₁ = ${nf(u1, l)} V · ${nf(n2, l)} / ${nf(n1, l)} = ${show(u2, l)} V.`),
      photo: 'trafo',
      extra: ['ladegeraet', 'umspannwerk'],
    };
  return {
    question: both((l) => (l === 'de' ? `Ein idealer Transformator soll aus ${nf(u1, l)} V die Spannung ${show(u2, l)} V machen. Die Primärspule hat N₁ = ${nf(n1, l)} Windungen. Wie viele Windungen braucht die Sekundärspule?` : `An ideal transformer shall turn ${nf(u1, l)} V into ${show(u2, l)} V. The primary coil has N₁ = ${nf(n1, l)} turns. How many turns does the secondary coil need?`)),
    answer: n2,
    unit: '',
    solution: both((l) => `N₂ = N₁ · U₂ / U₁ = ${nf(n1, l)} · ${show(u2, l)} / ${nf(u1, l)} ≈ ${nf(n2, l)}.`),
    photo: 'trafo',
    extra: ['spule', 'ortsnetz'],
  };
}

function reactanceTask(rand: Rand, round: number): Body {
  const f = pick([50, 100, 200, 400, 1000], rand);
  if (round % 2 === 0) {
    const c = pick([1, 2, 5, 10, 20, 47, 100], rand);
    const x = capacitiveReactance(c / 1e6, f);
    return {
      question: both((l) => (l === 'de' ? `Ein Kondensator mit C = ${nf(c, l)} µF liegt an f = ${nf(f, l)} Hz. Wie groß ist sein Blindwiderstand (in Ω)?` : `A capacitor with C = ${nf(c, l)} µF is connected to f = ${nf(f, l)} Hz. What is its reactance (in Ω)?`)),
      answer: x,
      unit: 'Ω',
      solution: both((l) => `X_C = 1 / (2π · ${nf(f, l)} Hz · ${nf(c, l)} µF) = ${show(x, l)} Ω.`),
      photo: 'kondensator',
      extra: ['anlaufkondensator', 'weiche'],
    };
  }
  const h = pick([0.01, 0.05, 0.1, 0.3, 0.5, 1], rand);
  const x = inductiveReactance(h, f);
  return {
    question: both((l) => (l === 'de' ? `Eine ideale Spule mit L = ${nf(h, l)} H liegt an f = ${nf(f, l)} Hz. Wie groß ist ihr Blindwiderstand (in Ω)?` : `An ideal coil with L = ${nf(h, l)} H is connected to f = ${nf(f, l)} Hz. What is its reactance (in Ω)?`)),
    answer: x,
    unit: 'Ω',
    solution: both((l) => `X_L = 2π · ${nf(f, l)} Hz · ${nf(h, l)} H = ${show(x, l)} Ω.`),
    photo: 'spule',
    extra: ['weiche', 'motor'],
  };
}

function impedanceTask(rand: Rand, round: number): Body {
  const r = pick([30, 50, 100, 200], rand);
  const h = pick([0.1, 0.3, 0.5], rand);
  const c = pick([5, 10, 20, 50], rand);
  if (round % 2 === 1) {
    const f0 = resonanceFrequency(h, c / 1e6);
    return {
      question: both((l) => (l === 'de' ? `Ein Reihenschwingkreis hat L = ${nf(h, l)} H, C = ${nf(c, l)} µF und R = ${nf(r, l)} Ω. Wie groß ist die Resonanzfrequenz (in Hz)?` : `A series resonant circuit has L = ${nf(h, l)} H, C = ${nf(c, l)} µF and R = ${nf(r, l)} Ω. What is the resonance frequency (in Hz)?`)),
      answer: f0,
      unit: 'Hz',
      solution: both((l) => `f₀ = 1 / (2π · √(${nf(h, l)} H · ${nf(c, l)} µF)) = ${show(f0, l)} Hz.`),
      photo: 'radio',
      extra: ['weiche', 'kondensator'],
    };
  }
  const f = pick([50, 100, 150], rand);
  const s = series(1, f, r, h, c / 1e6);
  return {
    question: both((l) => (l === 'de' ? `R = ${nf(r, l)} Ω, L = ${nf(h, l)} H und C = ${nf(c, l)} µF liegen in Reihe an f = ${nf(f, l)} Hz. Wie groß ist der Scheinwiderstand Z (in Ω)?` : `R = ${nf(r, l)} Ω, L = ${nf(h, l)} H and C = ${nf(c, l)} µF are in series at f = ${nf(f, l)} Hz. What is the impedance Z (in Ω)?`)),
    answer: s.z,
    unit: 'Ω',
    solution: both((l) => `X_L = ${show(s.xl, l)} Ω, X_C = ${show(s.xc, l)} Ω, Z = √(R² + (X_L − X_C)²) = ${show(s.z, l)} Ω.`),
    photo: 'weiche',
    extra: ['spule', 'kondensator'],
  };
}

function phaseTask(rand: Rand, round: number): Body {
  const r = pick([50, 100, 150, 200], rand);
  const h = pick([0.2, 0.3, 0.5, 1], rand);
  const c = pick([10, 20, 30], rand);
  const f = pick([50, 100], rand);
  const coil = round % 2 === 0;
  const x = coil ? inductiveReactance(h, f) : capacitiveReactance(c / 1e6, f);
  const phi = deg(Math.atan(x / r));
  return {
    question: both((l) =>
      l === 'de'
        ? `${coil ? `Eine Spule (L = ${nf(h, l)} H)` : `Ein Kondensator (C = ${nf(c, l)} µF)`} liegt in Reihe mit R = ${nf(r, l)} Ω an f = ${nf(f, l)} Hz. Wie groß ist der Betrag der Phasenverschiebung φ (in Grad)?`
        : `${coil ? `A coil (L = ${nf(h, l)} H)` : `A capacitor (C = ${nf(c, l)} µF)`} is in series with R = ${nf(r, l)} Ω at f = ${nf(f, l)} Hz. What is the magnitude of the phase shift φ (in degrees)?`,
    ),
    answer: phi,
    unit: '°',
    solution: both((l) =>
      `${coil ? 'X_L' : 'X_C'} = ${show(x, l)} Ω, tan φ = ${show(x, l)} / ${nf(r, l)}, φ = ${show(phi, l)}°. ${
        l === 'de' ? (coil ? 'Der Strom eilt nach.' : 'Der Strom eilt vor.') : coil ? 'The current lags.' : 'The current leads.'
      }`,
    ),
    photo: coil ? 'spule' : 'kondensator',
    extra: ['oszi', 'widerstand'],
  };
}

function voltageTask(rand: Rand): Body {
  const ur = pick([3, 6, 8, 12, 24], rand);
  const ul = pick([4, 9, 16, 20, 30], rand);
  const uc = pick([1, 5, 10, 12], rand);
  const u = Math.hypot(ur, ul - uc);
  return {
    question: both((l) =>
      l === 'de'
        ? `In einer Reihenschaltung aus R, L und C misst man U_R = ${nf(ur, l)} V, U_L = ${nf(ul, l)} V und U_C = ${nf(uc, l)} V. Wie groß ist die angelegte Spannung U (in V)?`
        : `In a series circuit of R, L and C one measures U_R = ${nf(ur, l)} V, U_L = ${nf(ul, l)} V and U_C = ${nf(uc, l)} V. What is the applied voltage U (in V)?`,
    ),
    answer: u,
    unit: 'V',
    solution: both((l) => `U = √(U_{R}² + (U_L − U_C)²) = √(${nf(ur, l)}² + (${nf(ul, l)} − ${nf(uc, l)})²) V = ${show(u, l)} V. ${l === 'de' ? 'Die Zahlen einfach zu addieren wäre falsch.' : 'Simply adding the numbers would be wrong.'}`),
    photo: 'weiche',
    extra: ['widerstand', 'oszi'],
  };
}

function powerTask(rand: Rand, round: number): Body {
  const p = pick([500, 800, 1000, 1500, 2000], rand);
  const cos = pick([0.6, 0.7, 0.8, 0.85], rand);
  const w = compensate(230, 50, p, cos, 0);
  const v = round % 3;
  const head = (l: L) =>
    l === 'de' ? `Ein Motor an 230 V, 50 Hz nimmt die Wirkleistung ${nf(p, l)} W auf, cos φ = ${nf(cos, l)}.` : `A motor at 230 V, 50 Hz takes the real power ${nf(p, l)} W, cos φ = ${nf(cos, l)}.`;
  if (v === 0)
    return {
      question: both((l) => `${head(l)} ${l === 'de' ? 'Wie groß ist die Scheinleistung S (in VA)?' : 'What is the apparent power S (in VA)?'}`),
      answer: w.s0,
      unit: 'VA',
      solution: both((l) => `S = P / cos φ = ${nf(p, l)} W / ${nf(cos, l)} = ${show(w.s0, l)} VA.`),
      photo: 'motor',
      extra: ['waschmaschine', 'zaehler'],
    };
  if (v === 1)
    return {
      question: both((l) => `${head(l)} ${l === 'de' ? 'Wie groß ist die Stromstärke in der Zuleitung (in A)?' : 'What is the current in the supply line (in A)?'}`),
      answer: w.current0,
      unit: 'A',
      solution: both((l) => `I = P / (U · cos φ) = ${nf(p, l)} W / (230 V · ${nf(cos, l)}) = ${show(w.current0, l)} A.`),
      photo: 'kuehlschrank',
      extra: ['motor', 'zaehler'],
    };
  return {
    question: both((l) => `${head(l)} ${l === 'de' ? 'Welche Kapazität (in µF) braucht ein parallel geschalteter Kondensator, der die Blindleistung ganz ausgleicht?' : 'Which capacitance (in µF) must a parallel capacitor have to cancel the reactive power completely?'}`),
    answer: w.cFull * 1e6,
    unit: 'µF',
    solution: both((l) => `Q = P · tan φ = ${show(w.q0, l)} var, C = Q / (2πf · U²) = ${show(w.cFull * 1e6, l)} µF.`),
    photo: 'anlaufkondensator',
    extra: ['waschmaschine', 'motor'],
  };
}

function lineTask(rand: Rand): Body {
  const p = pick([1, 2, 5, 10, 20, 50], rand);
  const u = pick([20, 110, 220, 380], rand);
  const r = pick([2, 4, 5, 10], rand);
  const w = line(p * 1e6, u * 1000, r);
  return {
    question: both((l) =>
      l === 'de'
        ? `${nf(p, l)} MW werden mit ${nf(u, l)} kV über eine Leitung mit dem Gesamtwiderstand ${nf(r, l)} Ω übertragen (Modell: I = P/U). Wie groß ist die Verlustleistung (in kW)?`
        : `${nf(p, l)} MW are transmitted at ${nf(u, l)} kV through a line with total resistance ${nf(r, l)} Ω (model: I = P/U). What is the power loss (in kW)?`,
    ),
    answer: w.loss / 1000,
    unit: 'kW',
    solution: both((l) => `I = P / U = ${show(w.current, l)} A; P_V = I² · R = (${show(w.current, l)} A)² · ${nf(r, l)} Ω = ${show(w.loss / 1000, l)} kW.`),
    photo: 'mast',
    extra: ['umspannwerk', 'kraftwerk'],
  };
}

const BUILDERS: ((rand: Rand, round: number) => Body)[] = [
  periodTask,
  rmsTask,
  (rand, round) => conceptTask(CONCEPTS_BASIC, rand, round),
  generatorTask,
  trafoTask,
  reactanceTask,
  impedanceTask,
  phaseTask,
  voltageTask,
  (rand, round) => conceptTask(CONCEPTS_ADVANCED, rand, round),
  powerTask,
  lineTask,
];

export function makeTask(n: number): Task {
  const nr = Number.isFinite(n) ? Math.max(1, Math.min(999, Math.floor(n))) : 1;
  const kind = (nr - 1) % TASK_COUNT;
  const round = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7919 + 17);
  rand();
  return { n: nr, kind, level: kind < 6 ? 'basic' : 'advanced', ...BUILDERS[kind]!(rand, round) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

export function checkTask(task: Task, answer: string): Verdict {
  answer = joinThousands(answer, task.answer);
  const s = String(answer).trim();
  if (task.options) {
    const i = /^\d$/.test(s) ? Number(s) - 1 : -1;
    if (i < 0 || i >= task.options.length) return 'invalid';
    return i === task.answer ? 'ok' : 'wrong';
  }
  let t = s.replace(/[\s\u00A0\u202F]/g, '');
  if (task.unit && t.endsWith(task.unit)) t = t.slice(0, -task.unit.length);
  t = t.replace(',', '.').replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  return Math.abs(Number(t) - task.answer) <= Math.abs(task.answer) * 0.01 ? 'ok' : 'wrong';
}
