/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom, sigDecimals } from '../../../sim-core';
import { sup } from './common';
import { G, logistic } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface Txt {
  de: string;
  en: string;
}

export type Figure = { type: 'pendel'; a1: number; a2: number } | { type: 'growth'; t1: number; t2: number; d1: number; d2: number };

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
const nf = (x: number, l: 'de' | 'en', digits = 6): string => formatNumber(x, l, { decimals: digits });

/** Runden auf drei gültige Ziffern. */
export function toSig(x: number, digits = 3): number {
  return x === 0 ? 0 : Number(x.toPrecision(digits));
}
/** Zahl mit drei gültigen Ziffern. */
const sig = (x: number, l: 'de' | 'en'): string => {
  const v = toSig(x);
  return formatNumber(v, l, { decimals: Math.max(0, sigDecimals(v, 3)), fixed: true });
};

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
const numeric = (value: number): { answer: number; tol: number } => ({ answer: toSig(value), tol: Math.abs(toSig(value)) * 0.015 });

interface Concept {
  q: Txt;
  right: Txt;
  wrong: Txt[];
  why: Txt;
}
const t = (de: string, en: string): Txt => ({ de, en });

function concept(list: readonly Concept[], photos: ImageKey[]): (rand: Rand, round: number) => Body {
  return (rand, round) => {
    const c = list[(round + Math.floor(rand() * list.length)) % list.length]!;
    return { question: c.q, ...choice(c.right, c.wrong, rand), solution: c.why, photos };
  };
}

/* ---------------- Grundniveau ---------------- */

function doublingTask(rand: Rand): Body {
  const d0 = pick([0.001, 0.002, 0.005, 0.01, 0.02], rand);
  const T = pick([0.5, 0.8, 1, 1.5, 2], rand);
  const n = pick([5, 6, 7, 8, 9, 10], rand);
  const time = Math.round(n * T * 10) / 10;
  const value = d0 * 2 ** n;
  return {
    question: both((l) =>
      l === 'de'
        ? `Zwei Doppelpendel unterscheiden sich am Start um δ = ${nf(d0, l)}°. Solange der Unterschied klein ist, verdoppelt er sich alle ${nf(T, l)} s. Wie groß ist er nach ${nf(time, l)} s (in Grad)?`
        : `Two double pendulums differ at the start by δ = ${nf(d0, l)}°. While the difference stays small, it doubles every ${nf(T, l)} s. How large is it after ${nf(time, l)} s (in degrees)?`,
    ),
    ...numeric(value),
    unit: '°',
    solution: both((l) => `${nf(time, l)} s / ${nf(T, l)} s = ${n}; Δ = ${nf(d0, l)}° · 2${sup(n)} = ${nf(d0, l)}° · ${2 ** n} ≈ ${sig(value, l)}°.`),
    photos: ['stoppuhr', 'muenze', 'wuerfel'],
  };
}

const CHAOS: readonly Concept[] = [
  {
    q: t('Was heißt „deterministisches Chaos“?', 'What does “deterministic chaos” mean?'),
    right: t('Feste Regeln, aber winzige Unterschiede wachsen sehr schnell', 'Fixed rules, but tiny differences grow very fast'),
    wrong: [t('Die Bewegung ist vom Zufall abhängig', 'The motion depends on chance'), t('Es gibt keine Bewegungsgleichungen', 'There are no equations of motion'), t('Nach kurzer Zeit steht alles still', 'After a short time everything stands still')],
    why: t('Deterministisch: Gleicher Start ergibt gleiche Bahn. Chaotisch: Ähnliche Starts laufen exponentiell auseinander.', 'Deterministic: the same start gives the same path. Chaotic: similar starts separate exponentially.'),
  },
  {
    q: t('Zwei Rechnungen mit exakt gleichen Startwerten und gleichem Verfahren. Was passiert?', 'Two calculations with exactly the same start values and the same method. What happens?'),
    right: t('Sie liefern für immer dieselbe Bahn', 'They give the same path forever'),
    wrong: [t('Sie laufen auseinander, weil es Zufall gibt', 'They separate because there is chance'), t('Sie laufen auseinander, weil Energie verloren geht', 'They separate because energy gets lost'), t('Das Ergebnis ist jedes Mal verschieden', 'The result differs every time')],
    why: t('Chaos ist kein Zufall: Die Rechnung ist eindeutig.', 'Chaos is not chance: the calculation is unique.'),
  },
  {
    q: t('Ist ein Doppelpendel immer chaotisch?', 'Is a double pendulum always chaotic?'),
    right: t('Nein: Bei kleinen Ausschlägen schwingt es regelmäßig', 'No: for small swings it oscillates regularly'),
    wrong: [t('Ja, jeder Start führt zu Chaos', 'Yes, every start leads to chaos'), t('Nein, erst durch Reibung wird es chaotisch', 'No, friction makes it chaotic'), t('Nur wenn beide Massen verschieden sind', 'Only if the two masses differ')],
    why: t('Für kleine Winkel sind die Gleichungen linear: zwei Eigenschwingungen, deren Überlagerung regelmäßig bleibt.', 'For small angles the equations are linear: two normal modes whose superposition stays regular.'),
  },
];

function energyTask(rand: Rand): Body {
  const m = pick([0.5, 1, 2], rand);
  const L = pick([0.5, 1], rand);
  const a1 = pick([0, 60, 90, 120, 180], rand);
  const a2 = pick([60, 90, 120, 180], rand);
  const cos = (d: number) => Math.round(Math.cos((d * Math.PI) / 180) * 100) / 100;
  const value = 2 * m * G * L * (1 - cos(a1)) + m * G * L * (1 - cos(a2));
  return {
    question: both((l) =>
      l === 'de'
        ? `Zwei gleiche Massen m = ${nf(m, l)} kg, zwei Stangen l = ${nf(L, l)} m, g = 9,81 m/s². Start in Ruhe mit θ₁ = ${a1}° und θ₂ = ${a2}°. Wie groß ist die Lageenergie über der Ruhelage (in J)? E = 2mgl(1 − cos θ₁) + mgl(1 − cos θ₂).`
        : `Two equal masses m = ${nf(m, l)} kg, two rods l = ${nf(L, l)} m, g = 9.81 m/s². Released from rest with θ₁ = ${a1}° and θ₂ = ${a2}°. What is the potential energy above the rest position (in J)? E = 2mgl(1 − cos θ₁) + mgl(1 − cos θ₂).`,
    ),
    ...numeric(value),
    unit: 'J',
    solution: both((l) => `E = 2 · ${nf(m, l)} · 9${l === 'de' ? ',' : '.'}81 · ${nf(L, l)} · (1 − (${nf(cos(a1), l)})) + ${nf(m, l)} · 9${l === 'de' ? ',' : '.'}81 · ${nf(L, l)} · (1 − (${nf(cos(a2), l)})) J ≈ ${sig(value, l)} J.`),
    photos: ['gewicht', 'waage', 'kugel'],
    figure: { type: 'pendel', a1, a2 },
  };
}

function flipTask(rand: Rand): Body {
  const m1 = pick([0.5, 1, 2], rand);
  const m2 = pick([0.5, 1, 1.5], rand);
  const l1 = pick([0.5, 1, 1.5], rand);
  const l2 = pick([0.5, 1], rand);
  const upper = rand() < 0.4;
  const value = upper ? 2 * (m1 + m2) * G * l1 : 2 * m2 * G * l2;
  return {
    question: both((l) =>
      l === 'de'
        ? `m₁ = ${nf(m1, l)} kg, m₂ = ${nf(m2, l)} kg, l₁ = ${nf(l1, l)} m, l₂ = ${nf(l2, l)} m, g = 9,81 m/s². Wie viel Energie über der Ruhelage braucht es mindestens, damit die ${upper ? 'obere' : 'untere'} Stange einmal über die Senkrechte nach oben schwingen kann (in J)? ${upper ? 'Beide Massen steigen um 2 l₁.' : 'Nur m₂ steigt um 2 l₂.'}`
        : `m₁ = ${nf(m1, l)} kg, m₂ = ${nf(m2, l)} kg, l₁ = ${nf(l1, l)} m, l₂ = ${nf(l2, l)} m, g = 9.81 m/s². How much energy above the rest position is needed at least so that the ${upper ? 'upper' : 'lower'} rod can swing over the top once (in J)? ${upper ? 'Both masses rise by 2 l₁.' : 'Only m₂ rises by 2 l₂.'}`,
    ),
    ...numeric(value),
    unit: 'J',
    solution: both((l) => (upper ? `E = 2(m₁ + m₂)·g·l₁ = 2 · ${nf(m1 + m2, l)} · 9${l === 'de' ? ',' : '.'}81 · ${nf(l1, l)} J ≈ ${sig(value, l)} J.` : `E = 2·m₂·g·l₂ = 2 · ${nf(m2, l)} · 9${l === 'de' ? ',' : '.'}81 · ${nf(l2, l)} J ≈ ${sig(value, l)} J.`)),
    photos: ['schaukel', 'gewicht', 'rad'],
    figure: { type: 'pendel', a1: upper ? 180 : 0, a2: upper ? 0 : 180 },
  };
}

const FRICTION: readonly Concept[] = [
  {
    q: t('Ein Doppelpendel schwingt wild. Jetzt kommt Reibung dazu. Was geschieht auf lange Sicht?', 'A double pendulum swings wildly. Now friction is added. What happens in the long run?'),
    right: t('Die Energie sinkt, die Bewegung wird klein und regelmäßig', 'The energy drops, the motion becomes small and regular'),
    wrong: [t('Die Bewegung bleibt für immer chaotisch', 'The motion stays chaotic forever'), t('Die Reibung erhöht die Energie', 'Friction raises the energy'), t('Es schwingt für immer gleich weiter', 'It keeps swinging the same way forever')],
    why: t('Ohne genug Energie gibt es keinen Überschlag mehr, und kleine Ausschläge sind regelmäßig.', 'Without enough energy there are no flips any more, and small swings are regular.'),
  },
  {
    q: t('Was gilt ohne Reibung für die Energie eines chaotischen Doppelpendels?', 'Without friction, what holds for the energy of a chaotic double pendulum?'),
    right: t('E_kin + E_pot bleibt trotz Chaos gleich', 'E_kin + E_pot stays the same despite chaos'),
    wrong: [t('Chaos verletzt die Energieerhaltung', 'Chaos violates energy conservation'), t('Die Energie schwankt zufällig', 'The energy fluctuates randomly'), t('Die Energie wächst exponentiell', 'The energy grows exponentially')],
    why: t('Chaos betrifft die Vorhersagbarkeit der Bahn, nicht die Erhaltungssätze.', 'Chaos concerns how predictable the path is, not the conservation laws.'),
  },
  {
    q: t('Wozu prüft man in einer Simulation ohne Reibung die Gesamtenergie?', 'Why does a frictionless simulation check the total energy?'),
    right: t('Als Kontrolle, ob das Rechenverfahren genau genug ist', 'To check that the numerical method is accurate enough'),
    wrong: [t('Um den Zufall zu erzeugen', 'To create randomness'), t('Weil die Energie sonst negativ wird', 'Because otherwise energy becomes negative'), t('Um die Massen zu bestimmen', 'To determine the masses')],
    why: t('Ändert sich die Gesamtenergie, ist das ein Rechenfehler. Ein kleiner Fehler beweist aber nicht, dass die Bahn exakt ist.', 'If the total energy changes, that is a numerical error. A small error does not prove that the path is exact, though.'),
  },
];

function logisticTask(rand: Rand): Body {
  const r = pick([2.8, 3, 3.2, 3.5, 3.6, 3.8, 4], rand);
  const x0 = pick([0.1, 0.2, 0.3, 0.4, 0.6], rand);
  const x1 = logistic(r, x0);
  const x2 = logistic(r, x1);
  return {
    question: both((l) =>
      l === 'de'
        ? `Logistische Abbildung xₙ₊₁ = r·xₙ·(1 − xₙ) mit r = ${nf(r, l)} und x₀ = ${nf(x0, l)}. Wie groß ist x₂? (Zwischenwerte nicht runden.)`
        : `Logistic map xₙ₊₁ = r·xₙ·(1 − xₙ) with r = ${nf(r, l)} and x₀ = ${nf(x0, l)}. What is x₂? (Do not round intermediate values.)`,
    ),
    ...numeric(x2),
    solution: both((l) => `x₁ = ${nf(r, l)} · ${nf(x0, l)} · ${nf(1 - x0, l)} = ${nf(x1, l)}; x₂ = ${nf(r, l)} · x₁ · (1 − x₁) ≈ ${sig(x2, l)}.`),
    photos: ['kaninchen', 'abakus', 'laptop'],
  };
}

/* ---------------- Erhöhtes Niveau ---------------- */

function frequencyTask(rand: Rand): Body {
  const L = pick([0.25, 0.4, 0.5, 0.8, 1, 1.5, 2], rand);
  const fast = rand() < 0.5;
  const factor = fast ? 2 + Math.SQRT2 : 2 - Math.SQRT2;
  const value = Math.sqrt((G / L) * factor) / (2 * Math.PI);
  const sign = fast ? '+' : '−';
  return {
    question: both((l) =>
      l === 'de'
        ? `Gleiche Massen und zwei Stangen mit L = ${nf(L, l)} m, kleine Ausschläge, g = 9,81 m/s². Für die ${fast ? 'gegensinnige' : 'gleichsinnige'} Eigenschwingung gilt ω² = (g/L)·(2 ${sign} √2). Welche Frequenz f hat sie (in Hz)?`
        : `Equal masses and two rods of length L = ${nf(L, l)} m, small swings, g = 9.81 m/s². For the ${fast ? 'opposite' : 'in-phase'} normal mode ω² = (g/L)·(2 ${sign} √2). What is its frequency f (in Hz)?`,
    ),
    ...numeric(value),
    unit: 'Hz',
    solution: both((l) => `ω = √((9${l === 'de' ? ',' : '.'}81 / ${nf(L, l)}) · ${sig(factor, l)}) s⁻¹ ≈ ${sig(2 * Math.PI * value, l)} s⁻¹; f = ω/(2π) ≈ ${sig(value, l)} Hz.`),
    photos: ['metronom', 'wanduhr', 'standuhr'],
    figure: { type: 'pendel', a1: 25, a2: fast ? -35 : 35 },
  };
}

function ratioTask(rand: Rand): Body {
  const a = pick([2, 3, 4, 5, 6, 8, 10], rand);
  const fast = rand() < 0.5;
  const value = (fast ? -1 : 1) * Math.SQRT2 * a;
  return {
    question: both((l) =>
      l === 'de'
        ? `Gleiche Massen und Längen, ${fast ? 'gegensinnige' : 'gleichsinnige'} Eigenschwingung mit kleinen Winkeln. Das obere Pendel ist um θ₁ = ${a}° ausgelenkt. Welchen Winkel θ₂ hat das untere in diesem Moment (in Grad, Richtung mit Vorzeichen)? Es gilt θ₂ = ${fast ? '−' : ''}√2 · θ₁.`
        : `Equal masses and lengths, ${fast ? 'opposite' : 'in-phase'} normal mode with small angles. The upper pendulum is displaced by θ₁ = ${a}°. Which angle θ₂ does the lower one have at this moment (in degrees, with sign)? θ₂ = ${fast ? '−' : ''}√2 · θ₁ holds.`,
    ),
    ...numeric(value),
    unit: '°',
    solution: both((l) => `θ₂ = ${fast ? '−' : ''}√2 · ${a}° ≈ ${sig(value, l)}°.`),
    photos: ['leuchte', 'schaukel', 'winkel'],
    figure: { type: 'pendel', a1: 22, a2: fast ? -31 : 31 },
  };
}

function lambdaTask(rand: Rand): Body {
  const t1 = pick([2, 3, 4, 5], rand);
  const gap = pick([4, 5, 6, 8], rand);
  const d1 = pick([0.001, 0.002, 0.01], rand);
  const factor = pick([50, 100, 500, 1000, 2000], rand);
  const d2 = toSig(d1 * factor, 4);
  const value = Math.log(factor) / gap;
  return {
    question: both((l) =>
      l === 'de'
        ? `Der Unterschied zweier Pendel wächst exponentiell: bei t = ${t1} s ist er ${nf(d1, l)}°, bei t = ${t1 + gap} s schon ${nf(d2, l)}°. Wie groß ist der Lyapunov-Exponent λ = ln(Δ₂/Δ₁)/(t₂ − t₁) (in 1/s)?`
        : `The difference between two pendulums grows exponentially: at t = ${t1} s it is ${nf(d1, l)}°, at t = ${t1 + gap} s already ${nf(d2, l)}°. What is the Lyapunov exponent λ = ln(Δ₂/Δ₁)/(t₂ − t₁) (in 1/s)?`,
    ),
    ...numeric(value),
    unit: '1/s',
    solution: both((l) => `λ = ln(${nf(d2, l)}/${nf(d1, l)}) / ${gap} s = ln(${factor}) / ${gap} 1/s ≈ ${sig(value, l)} 1/s.`),
    photos: ['rauch', 'wirbel', 'stoppuhr'],
    figure: { type: 'growth', t1, t2: t1 + gap, d1, d2 },
  };
}

function horizonTask(rand: Rand): Body {
  const lambda = pick([0.5, 0.8, 1, 1.2, 1.5, 2], rand);
  const d = pick([0.001, 0.01, 0.1], rand);
  const tol = pick([5, 10, 20, 30], rand);
  const value = Math.log(tol / d) / lambda;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein chaotisches System hat λ = ${nf(lambda, l)} 1/s. Der Start ist auf δ = ${nf(d, l)}° genau bekannt, die Vorhersage gilt als brauchbar, solange der Fehler unter ${tol}° bleibt. Nach welcher Zeit t = ln(Toleranz/δ)/λ ist das vorbei (in s)?`
        : `A chaotic system has λ = ${nf(lambda, l)} 1/s. The start is known to δ = ${nf(d, l)}°, the forecast counts as useful while the error stays below ${tol}°. After which time t = ln(tolerance/δ)/λ is that over (in s)?`,
    ),
    ...numeric(value),
    unit: 's',
    solution: both((l) => `t = ln(${tol}/${nf(d, l)}) / ${nf(lambda, l)} s = ln(${nf(tol / d, l)}) / ${nf(lambda, l)} s ≈ ${sig(value, l)} s.`),
    photos: ['ballon', 'station', 'himmel'],
  };
}

function gainTask(rand: Rand): Body {
  const lambda = pick([0.5, 0.8, 1, 1.2, 1.5, 2], rand);
  const factor = pick([10, 100, 1000], rand);
  const value = Math.log(factor) / lambda;
  return {
    question: both((l) =>
      l === 'de'
        ? `λ = ${nf(lambda, l)} 1/s. Die Startwerte werden ${nf(factor, l)}-mal genauer gemessen. Um wie viele Sekunden verlängert sich die Vorhersagezeit (Δt = ln(Faktor)/λ)?`
        : `λ = ${nf(lambda, l)} 1/s. The start values are measured ${nf(factor, l)} times more precisely. By how many seconds does the forecast time grow (Δt = ln(factor)/λ)?`,
    ),
    ...numeric(value),
    unit: 's',
    solution: both((l) =>
      l === 'de'
        ? `Δt = ln(${factor}) / ${nf(lambda, l)} s ≈ ${sig(value, l)} s. Jedes Zehnfache bringt nur dieselbe feste Spanne.`
        : `Δt = ln(${factor}) / ${nf(lambda, l)} s ≈ ${sig(value, l)} s. Every factor of ten adds the same fixed span.`,
    ),
    photos: ['winkel', 'waage', 'lager'],
  };
}

const LIMITS: readonly Concept[] = [
  {
    q: t('Ein Computer rechnet tausendmal genauer. Was bringt das für die Vorhersage eines chaotischen Systems?', 'A computer calculates a thousand times more precisely. What does that do for forecasting a chaotic system?'),
    right: t('Nur eine feste, begrenzte Zeit mehr', 'Only a fixed, limited amount of extra time'),
    wrong: [t('Tausendmal längere Vorhersagen', 'Forecasts a thousand times longer'), t('Beliebig lange Vorhersagen', 'Forecasts of any length'), t('Gar nichts, weil es Zufall ist', 'Nothing at all, because it is chance')],
    why: t('Δt = ln 1000/λ: nur ein Zuwachs in Sekunden, kein Faktor.', 'Δt = ln 1000/λ: an increase in seconds, not a factor.'),
  },
  {
    q: t('Warum werden Wettervorhersagen für zwei Wochen im Voraus so unsicher?', 'Why do weather forecasts two weeks ahead become so uncertain?'),
    right: t('Kleine Messfehler wachsen in der Atmosphäre sehr schnell an', 'Small measurement errors grow very fast in the atmosphere'),
    wrong: [t('Die Naturgesetze gelten dann nicht mehr', 'The laws of nature stop applying then'), t('Das Wetter ist reiner Zufall', 'The weather is pure chance'), t('Die Computer werden nach einer Woche ungenau', 'Computers become imprecise after a week')],
    why: t('Die Atmosphäre ist chaotisch (in grober Vereinfachung). Die übliche Grenze von etwa zwei Wochen ist eine Größenordnung, kein exakter Wert.', 'The atmosphere is chaotic (in a rough simplification). The usual limit of about two weeks is an order of magnitude, not an exact value.'),
  },
  {
    q: t('Was zeigt die Simulation nach sehr langer Zeit in einem chaotischen Lauf?', 'What does the simulation show after a very long time in a chaotic run?'),
    right: t('Eine mögliche Bahn, nicht sicher die wahre', 'One possible path, not necessarily the true one'),
    wrong: [t('Die exakt richtige Bahn', 'The exactly correct path'), t('Eine Bahn ohne Energieerhaltung', 'A path without energy conservation'), t('Gar nichts mehr', 'Nothing at all')],
    why: t('Rundungs- und Rechenfehler wachsen ebenfalls exponentiell.', 'Rounding and method errors grow exponentially as well.'),
  },
];

const MAKERS: ((rand: Rand, round: number) => Body)[] = [
  doublingTask,
  concept(CHAOS, ['billard', 'wuerfel', 'muenze']),
  energyTask,
  flipTask,
  concept(FRICTION, ['fahrrad', 'lager', 'sanduhr']),
  logisticTask,
  frequencyTask,
  ratioTask,
  lambdaTask,
  horizonTask,
  gainTask,
  concept(LIMITS, ['server', 'regen', 'ballon']),
];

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
  if (task.options) {
    const i = parseNumber(input);
    if (i === null || !Number.isInteger(i) || i < 1 || i > task.options.length) return 'invalid';
    return i - 1 === task.answer ? 'ok' : 'wrong';
  }
  const x = parseNumber(input);
  if (x === null) return 'invalid';
  return Math.abs(x - task.answer) <= task.tol + 1e-9 ? 'ok' : 'wrong';
}
