/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom, joinThousands } from '../../../sim-core';
import type { Lang } from './common';
import { carnotEfficiency, cogeneration, entropyBalance, heatPump, idealCopHeating, ottoCycle, riverWarming, toKelvin } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface Txt {
  de: string;
  en: string;
}

export type Figure =
  | { type: 'flow'; qh: string; w: string; qc: string; top: string; bottom: string }
  | { type: 'engine'; r: number; s: number }
  | null;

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
  /** Einheit, die hinter die Antwort geschrieben werden darf. */
  unit: string;
  solution: Txt;
  photo: ImageKey;
  figure: Figure;
}

type Body = Omit<Task, 'n' | 'kind' | 'level'>;
type Rand = () => number;

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: Lang) => string): Txt => ({ de: f('de'), en: f('en') });
const nf = (x: number, l: Lang, digits = 0) => formatNumber(x, l, { decimals: digits });

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function choice(correct: Txt, wrong: readonly Txt[], rand: Rand): { options: Txt[]; answer: number; tol: number; unit: string } {
  const options = shuffle([correct, ...shuffle(wrong, rand).slice(0, 3)], rand);
  return { options, answer: options.indexOf(correct), tol: 0, unit: '' };
}

/** Zahl als Antwort: auf `digits` Stellen gerundet, mit Spielraum für Rundungen. */
function number(x: number, digits: number, unit: string): { answer: number; tol: number; unit: string } {
  const answer = Math.round(x * 10 ** digits) / 10 ** digits;
  return { answer, tol: Math.max(0.6 * 10 ** -digits, Math.abs(answer) * 0.004), unit };
}

function hint(l: Lang, digits: 0 | 1 | 2): string {
  const de = ['Runde auf ganze Zahlen.', 'Runde auf eine Nachkommastelle.', 'Runde auf zwei Nachkommastellen.'];
  const en = ['Round to whole numbers.', 'Round to one decimal place.', 'Round to two decimal places.'];
  return ` ${(l === 'de' ? de : en)[digits]}`;
}

/* ---------------- Grundniveau ---------------- */

function balanceTask(rand: Rand): Body {
  const u = pick(['J', 'kJ', 'MW'] as const, rand);
  const qh = (4 + Math.floor(rand() * 16)) * 100;
  const w = Math.round((qh * (0.2 + rand() * 0.3)) / 10) * 10;
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Wärmekraftmaschine nimmt ${nf(qh, l)} ${u} Wärme auf und gibt ${nf(w, l)} ${u} als Arbeit ab. Wie viel Abwärme (${u}) geht an die kalte Seite?`
        : `A heat engine takes in ${nf(qh, l)} ${u} of heat and delivers ${nf(w, l)} ${u} as work. How much waste heat (${u}) goes to the cold side?`,
    ),
    ...number(qh - w, 0, u),
    solution: both((l) => `Q_k = Q_h − W = ${nf(qh, l)} ${u} − ${nf(w, l)} ${u} = ${nf(qh - w, l)} ${u}.`),
    photo: 'turbine',
    figure: { type: 'flow', qh: `${qh} ${u}`, w: `${w} ${u}`, qc: '?', top: '', bottom: '' },
  };
}

function efficiencyTask(rand: Rand): Body {
  const qh = pick([400, 800, 1200, 1600, 2000, 2500], rand);
  const eta = pick([0.2, 0.25, 0.3, 0.35, 0.4, 0.45], rand);
  const w = Math.round(qh * eta);
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Kraftwerk gewinnt aus ${nf(qh, l)} MW Wärme ${nf(w, l)} MW elektrische Leistung. Wie groß ist der Wirkungsgrad in Prozent?${hint(l, 0)}`
        : `A power station gets ${nf(w, l)} MW of electrical power from ${nf(qh, l)} MW of heat. What is its efficiency in percent?${hint(l, 0)}`,
    ),
    ...number(eta * 100, 0, '%'),
    solution: both((l) => `η = W/Q_h = ${nf(w, l)} MW / ${nf(qh, l)} MW = ${nf(eta * 100, l)} %.`),
    photo: 'gaskraftwerk',
    figure: { type: 'flow', qh: `${qh} MW`, w: `${w} MW`, qc: `${qh - w} MW`, top: '', bottom: '' },
  };
}

export const STROKE_NAMES: Txt[] = [
  { de: '1. Takt: Ansaugen', en: 'stroke 1: intake' },
  { de: '2. Takt: Verdichten', en: 'stroke 2: compression' },
  { de: '3. Takt: Arbeiten', en: 'stroke 3: power' },
  { de: '4. Takt: Ausstoßen', en: 'stroke 4: exhaust' },
];
const STROKE_S = [0.55, 1.6, 3.4, 5.55] as const;

function strokeTask(rand: Rand): Body {
  const k = Math.floor(rand() * 4);
  const why: Txt[] = [
    { de: 'Das Einlassventil ist offen und der Kolben geht nach unten.', en: 'The intake valve is open and the piston moves down.' },
    { de: 'Beide Ventile sind zu und der Kolben geht nach oben: Das Gas wird heiß.', en: 'Both valves are closed and the piston moves up: the gas gets hot.' },
    { de: 'Beide Ventile sind zu, das Gas ist sehr heiß und drückt den Kolben nach unten.', en: 'Both valves are closed, the gas is very hot and pushes the piston down.' },
    { de: 'Das Auslassventil ist offen und der Kolben geht nach oben.', en: 'The exhaust valve is open and the piston moves up.' },
  ];
  return {
    question: {
      de: `Der Viertaktmotor im Bild: ${k === 1 || k === 3 ? 'Der Kolben bewegt sich nach oben.' : 'Der Kolben bewegt sich nach unten.'} Welcher Takt ist das?`,
      en: `The four-stroke engine in the picture: ${k === 1 || k === 3 ? 'the piston is moving up.' : 'the piston is moving down.'} Which stroke is this?`,
    },
    options: [...STROKE_NAMES],
    answer: k,
    tol: 0,
    unit: '',
    solution: why[k]!,
    photo: 'motorblock',
    figure: { type: 'engine', r: 10, s: STROKE_S[k]! },
  };
}

function copTask(rand: Rand): Body {
  const w = pick([2, 3, 4, 5], rand);
  const eps = pick([3, 3.5, 4, 4.5, 5], rand);
  const qh = w * eps;
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Wärmepumpe liefert ${nf(qh, l, qh % 1 ? 1 : 0)} kWh Heizwärme und braucht dafür ${nf(w, l)} kWh Strom. Wie groß ist die Leistungszahl ε?${hint(l, 1)}`
        : `A heat pump supplies ${nf(qh, l, qh % 1 ? 1 : 0)} kWh of heat and needs ${nf(w, l)} kWh of electricity. What is its coefficient of performance ε?${hint(l, 1)}`,
    ),
    ...number(eps, 1, ''),
    solution: both((l) => `ε = Q_h/W = ${nf(qh, l, qh % 1 ? 1 : 0)} kWh / ${nf(w, l)} kWh = ${nf(eps, l, 1)}.`),
    photo: 'aussengeraet',
    figure: null,
  };
}

function environmentTask(rand: Rand): Body {
  const w = pick([1000, 1500, 2000, 2500, 3000], rand);
  const eps = pick([3, 3.5, 4, 4.5], rand);
  const env = (eps - 1) * w;
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Wärmepumpe mit ε = ${nf(eps, l, 1)} braucht ${nf(w, l)} kWh Strom im Jahr. Wie viel Wärme (kWh) holt sie aus der Umgebung?`
        : `A heat pump with ε = ${nf(eps, l, 1)} uses ${nf(w, l)} kWh of electricity a year. How much heat (kWh) does it take from the surroundings?`,
    ),
    ...number(env, 0, 'kWh'),
    solution: both((l) => `Q_h = ε·W = ${nf(eps * w, l)} kWh; ${l === 'de' ? 'Umweltwärme' : 'ambient heat'} = Q_h − W = ${nf(env, l)} kWh.`),
    photo: 'heizkoerper',
    figure: null,
  };
}

interface Concept {
  q: Txt;
  right: Txt;
  wrong: Txt[];
  why: Txt;
  photo: ImageKey;
}

export const BASIC_CONCEPTS: Concept[] = [
  {
    q: { de: 'Du lässt die Tür des Kühlschranks den ganzen Nachmittag offen. Was passiert mit der Küche?', en: 'You leave the fridge door open all afternoon. What happens to the kitchen?' },
    right: { de: 'Sie wird etwas wärmer, weil der Motor Strom in Wärme umsetzt.', en: 'It gets a little warmer, because the motor turns electricity into heat.' },
    wrong: [
      { de: 'Sie wird kühler, weil die Kälte herausströmt.', en: 'It gets cooler, because the cold flows out.' },
      { de: 'Ihre Temperatur bleibt genau gleich.', en: 'Its temperature stays exactly the same.' },
      { de: 'Sie wird so kalt wie das Innere des Kühlschranks.', en: 'It gets as cold as the inside of the fridge.' },
    ],
    why: { de: 'Hinten gibt der Kühlschrank Q_h = Q_k + W an denselben Raum ab. Netto bleibt die Arbeit W als Wärme zurück.', en: 'At the back the fridge gives Q_h = Q_k + W to the same room. The net result is the work W as heat.' },
    photo: 'kuehlschrank',
  },
  {
    q: { de: 'Woher kommt die Wärme, die eine Wärmepumpe über den Strom hinaus liefert?', en: 'Where does the heat come from that a heat pump delivers beyond the electricity it uses?' },
    right: { de: 'Aus der Umgebung: Luft, Erdreich oder Grundwasser.', en: 'From the surroundings: air, ground or groundwater.' },
    wrong: [
      { de: 'Die Pumpe erzeugt sie aus dem Nichts.', en: 'The pump creates it out of nothing.' },
      { de: 'Sie steckt im Kältemittel und wird dort verbraucht.', en: 'It is stored in the refrigerant and used up.' },
      { de: 'Aus dem Strom selbst, er wird verstärkt.', en: 'From the electricity itself, which is amplified.' },
    ],
    why: { de: 'Die Pumpe befördert Wärme von kalt nach warm. Der Energieerhaltungssatz gilt: Q_h = Q_k + W.', en: 'The pump moves heat from cold to warm. Energy is conserved: Q_h = Q_k + W.' },
    photo: 'aussengeraet',
  },
  {
    q: { de: 'Warum läuft bei einem Kraftwerk so viel Wärme in den Kühlturm oder Fluss?', en: 'Why does a power station send so much heat into a cooling tower or river?' },
    right: { de: 'Jede Wärmekraftmaschine muss Wärme an eine kältere Stelle abgeben.', en: 'Every heat engine has to pass heat on to a colder place.' },
    wrong: [
      { de: 'Weil die Ingenieure sie nachlässig gebaut haben.', en: 'Because the engineers built it carelessly.' },
      { de: 'Weil die Turbine Wärme erzeugt, die niemand will.', en: 'Because the turbine creates heat that nobody wants.' },
      { de: 'Das ist nur bei alten Anlagen so und ließe sich ganz vermeiden.', en: 'It only happens in old plants and could be avoided completely.' },
    ],
    why: { de: 'Der Zweite Hauptsatz verlangt Q_k > 0, auch für die ideale Maschine: Q_k = Q_h·T_k/T_h.', en: 'The second law requires Q_k > 0, even for the ideal engine: Q_k = Q_h·T_c/T_h.' },
    photo: 'kuehlturm',
  },
  {
    q: { de: 'Was bedeutet „Kraft-Wärme-Kopplung“?', en: 'What does “combined heat and power” mean?' },
    right: { de: 'Die Abwärme der Stromerzeugung wird zum Heizen genutzt.', en: 'The waste heat of power generation is used for heating.' },
    wrong: [
      { de: 'Aus Abwärme wird wieder Strom ohne Verluste.', en: 'Waste heat becomes electricity again without losses.' },
      { de: 'Eine Heizung wird mit Strom betrieben.', en: 'A heater is powered by electricity.' },
      { de: 'Der Wirkungsgrad der Turbine steigt dadurch auf 100 %.', en: 'The turbine efficiency rises to 100%.' },
    ],
    why: { de: 'Strom und Heizwärme zusammen nutzen oft 80 % und mehr der Energie, der Strom-Anteil sinkt dabei etwas.', en: 'Power and heat together often use 80% or more of the energy; the share of electricity drops a little.' },
    photo: 'fernwaerme',
  },
];

export const ADVANCED_CONCEPTS: Concept[] = [
  {
    q: { de: 'Welcher Vorgang ist nach dem Zweiten Hauptsatz nicht möglich?', en: 'Which process is impossible according to the second law?' },
    right: { de: 'Wärme fließt von selbst vom Kalten zum Warmen.', en: 'Heat flows by itself from cold to warm.' },
    wrong: [
      { de: 'Wärme fließt von selbst vom Warmen zum Kalten.', en: 'Heat flows by itself from warm to cold.' },
      { de: 'Eine Wärmepumpe befördert Wärme mit Arbeit vom Kalten zum Warmen.', en: 'A heat pump uses work to move heat from cold to warm.' },
      { de: 'Eine umkehrbare Maschine gibt einen Teil der Wärme an die kalte Seite ab.', en: 'A reversible engine passes some heat to the cold side.' },
    ],
    why: { de: 'Von selbst würde die Entropie abnehmen (ΔS < 0). Mit Arbeit geht es, weil dann mehr Wärme oben ankommt.', en: 'By itself the entropy would decrease (ΔS < 0). With work it is possible because more heat arrives at the top.' },
    photo: 'thermoskanne',
  },
  {
    q: { de: 'Was gilt für eine umkehrbare (ideale) Carnot-Maschine?', en: 'What is true for a reversible (ideal) Carnot engine?' },
    right: { de: 'Die Entropie der beiden Reservoire zusammen bleibt gleich.', en: 'The total entropy of both reservoirs stays the same.' },
    wrong: [
      { de: 'Sie hat den Wirkungsgrad 100 %.', en: 'Its efficiency is 100%.' },
      { de: 'Sie braucht kein kaltes Reservoir.', en: 'It needs no cold reservoir.' },
      { de: 'Die Entropie der Reservoire nimmt ab.', en: 'The entropy of the reservoirs decreases.' },
    ],
    why: { de: 'Umkehrbar heißt ΔS = −Q_h/T_h + Q_k/T_k = 0, also Q_k/Q_h = T_k/T_h.', en: 'Reversible means ΔS = −Q_h/T_h + Q_c/T_c = 0, so Q_c/Q_h = T_c/T_h.' },
    photo: 'gaskolben',
  },
  {
    q: { de: 'Wozu dient der Regenerator im Stirlingmotor?', en: 'What is the regenerator in a Stirling engine for?' },
    right: { de: 'Er speichert Wärme des abkühlenden Gases und gibt sie beim Erwärmen zurück.', en: 'It stores heat from the cooling gas and returns it during heating.' },
    wrong: [
      { de: 'Er erzeugt zusätzliche Wärme.', en: 'It produces extra heat.' },
      { de: 'Er verdichtet das Gas.', en: 'It compresses the gas.' },
      { de: 'Er ersetzt das kalte Reservoir.', en: 'It replaces the cold reservoir.' },
    ],
    why: { de: 'Mit idealem Regenerator muss das heiße Reservoir nur die Wärme der Ausdehnung liefern, und η = η_C.', en: 'With an ideal regenerator the hot reservoir supplies only the expansion heat, and η = η_C.' },
    photo: 'stirlingmotor',
  },
  {
    q: { de: 'Warum setzt man in die Carnot-Formel Kelvin ein?', en: 'Why do you use kelvin in the Carnot formula?' },
    right: { de: 'Die Formel braucht das Verhältnis absoluter Temperaturen; Kelvin beginnt beim absoluten Nullpunkt.', en: 'The formula needs a ratio of absolute temperatures; kelvin starts at absolute zero.' },
    wrong: [
      { de: 'Weil Celsius nur bei Wasser gilt.', en: 'Because Celsius only applies to water.' },
      { de: 'Das ist egal, mit °C kommt dasselbe heraus.', en: 'It does not matter, °C gives the same result.' },
      { de: 'Weil Kelvin größere Zahlen liefert und dadurch genauer ist.', en: 'Because kelvin gives larger numbers and is therefore more accurate.' },
    ],
    why: { de: 'Bei 0 °C ist die Wärme nicht null. Mit °C käme zum Beispiel bei 540 °C und 30 °C η = 94 % heraus statt 63 %.', en: 'At 0 °C there is still heat. With °C you would get, e.g. for 540 °C and 30 °C, η = 94% instead of 63%.' },
    photo: 'thermometer',
  },
];

function conceptTask(list: readonly Concept[], rand: Rand, round: number): Body {
  const c = list[round % list.length]!;
  return { question: c.q, ...choice(c.right, c.wrong, rand), solution: c.why, photo: c.photo, figure: null };
}

/* ---------------- Erhöhtes Niveau ---------------- */

const CARNOT_PAIRS: readonly (readonly [number, number])[] = [
  [540, 30],
  [327, 27],
  [180, 100],
  [800, 40],
  [400, 20],
  [250, 15],
  [600, 90],
];

function carnotTask(rand: Rand): Body {
  const [h, c] = pick(CARNOT_PAIRS, rand);
  const e = carnotEfficiency(toKelvin(h), toKelvin(c)) * 100;
  return {
    question: both((l) =>
      l === 'de'
        ? `Eine Maschine arbeitet zwischen ${nf(h, l)} °C und ${nf(c, l)} °C. Wie groß ist der höchste mögliche Wirkungsgrad in Prozent?${hint(l, 1)}`
        : `An engine works between ${nf(h, l)} °C and ${nf(c, l)} °C. What is the highest possible efficiency in percent?${hint(l, 1)}`,
    ),
    ...number(e, 1, '%'),
    solution: both((l) => `η_C = 1 − T_k/T_h = 1 − ${nf(toKelvin(c), l)} K / ${nf(toKelvin(h), l)} K = ${nf(e, l, 1)} %.`),
    photo: 'kohlekraftwerk',
    figure: { type: 'flow', qh: '', w: '', qc: '', top: `${h} °C`, bottom: `${c} °C` },
  };
}

function ottoTask(rand: Rand): Body {
  const r = pick([6, 7, 8, 9, 10, 11, 12], rand);
  const e = ottoCycle(r, 1800).eta * 100;
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein idealer Ottomotor verdichtet auf das Verhältnis r = ${nf(r, l)} (Luft, κ = 1,4). Wie groß ist sein Wirkungsgrad η = 1 − 1 : r\u00a0hoch\u00a0(κ\u00a0−\u00a01) in Prozent?${hint(l, 1)}`
        : `An ideal Otto engine has the compression ratio r = ${nf(r, l)} (air, κ = 1.4). What is its efficiency η = 1 − 1 ÷ r to the power of (κ\u00a0−\u00a01) in percent?${hint(l, 1)}`,
    ),
    ...number(e, 1, '%'),
    solution: both((l) => `η = 1 − 1 ${l === 'de' ? ':' : '÷'} ${nf(r, l)} ${l === 'de' ? 'hoch' : 'to the power of'} (${nf(1.4, l, 1)} − 1) = ${nf(e, l, 1)} %. ${l === 'de' ? 'Wirkliche Motoren liegen deutlich darunter.' : 'Real engines are well below this.'}`),
    photo: 'zuendkerze',
    figure: null,
  };
}

function idealCopTask(rand: Rand): Body {
  const flow = pick([35, 45, 55], rand);
  const src = pick([-10, -5, 0, 2, 7, 10], rand);
  const g = pick([0.4, 0.45, 0.5], rand);
  const real = heatPump(src, flow, g, 8);
  return {
    question: both((l) =>
      l === 'de'
        ? `Wärmepumpe: Außenluft ${nf(src, l)} °C, Vorlauf ${nf(flow, l)} °C, Gütegrad ${nf(g * 100, l)} % (Anteil am Ideal). Wie groß ist die Leistungszahl ε?${hint(l, 2)}`
        : `Heat pump: outside air ${nf(src, l)} °C, flow temperature ${nf(flow, l)} °C, quality grade ${nf(g * 100, l)}% (share of the ideal). What is the coefficient of performance ε?${hint(l, 2)}`,
    ),
    ...number(real.cop, 2, ''),
    solution: both((l) => `ε_C = T_h/(T_h − T_k) = ${nf(toKelvin(flow), l, 2)} K / ${nf(flow - src, l)} K = ${nf(idealCopHeating(flow, src), l, 2)}; ε = ${nf(g, l, 2)} · ε_C = ${nf(real.cop, l, 2)}.`),
    photo: 'fussboden',
    figure: null,
  };
}

function entropyTask(rand: Rand): Body {
  const q = pick([500, 1000, 1500, 2000, 3000], rand);
  const [h, c] = pick([[227, -23], [127, 27], [80, 20], [327, 27], [100, 0], [60, 10]] as const, rand);
  const b = entropyBalance('leitung', q, h, c);
  return {
    question: both((l) =>
      l === 'de'
        ? `${nf(q, l)} J Wärme fließen direkt von ${nf(h, l)} °C nach ${nf(c, l)} °C. Wie groß ist die Entropieänderung insgesamt (J/K)?${hint(l, 2)}`
        : `${nf(q, l)} J of heat flow directly from ${nf(h, l)} °C to ${nf(c, l)} °C. What is the total change in entropy (J/K)?${hint(l, 2)}`,
    ),
    ...number(b.ds, 2, 'J/K'),
    solution: both((l) => `ΔS = Q/T_k − Q/T_h = ${nf(q, l)} J / ${nf(toKelvin(c), l, 2)} K − ${nf(q, l)} J / ${nf(toKelvin(h), l, 2)} K = ${nf(b.ds, l, 2)} J/K > 0.`),
    photo: 'kochtopf',
    figure: { type: 'flow', qh: `${q} J`, w: '', qc: `${q} J`, top: `${h} °C`, bottom: `${c} °C` },
  };
}

function useTask(rand: Rand, round: number): Body {
  if (round % 2 === 0) {
    const p = pick([800, 1200, 1500, 2000], rand);
    const flow = pick([100, 200, 300, 400], rand);
    const d = riverWarming(p, flow);
    return {
      question: both((l) =>
        l === 'de'
          ? `Ein Kraftwerk leitet ${nf(p, l)} MW Abwärme in einen Fluss mit ${nf(flow, l)} m³/s (c = 4,19 kJ/(kg·K), 1 m³ = 1000 kg). Um wie viel Kelvin erwärmt sich das Wasser?${hint(l, 2)}`
          : `A power station releases ${nf(p, l)} MW of waste heat into a river carrying ${nf(flow, l)} m³/s (c = 4.19 kJ/(kg·K), 1 m³ = 1000 kg). By how many kelvin does the water warm up?${hint(l, 2)}`,
      ),
      ...number(d, 2, 'K'),
      solution: both((l) => `ΔT = P/(ṁ·c) = ${nf(p * 1000, l)} kW / (${nf(flow * 1000, l)} kg/s · ${nf(4.19, l, 2)} kJ/(kg·K)) = ${nf(d, l, 2)} K.`),
      photo: 'flusswerk',
      figure: null,
    };
  }
  const qh = pick([200, 400, 600, 800], rand);
  const eta = pick([0.3, 0.35, 0.4], rand);
  const use = pick([0.6, 0.7, 0.8], rand);
  const co = cogeneration(qh, eta, use);
  return {
    question: both((l) =>
      l === 'de'
        ? `Heizkraftwerk: ${nf(qh, l)} MW Wärme, ${nf(eta * 100, l)} % werden Strom, vom Rest gehen ${nf(use * 100, l)} % ins Fernwärmenetz. Wie viel Prozent der Wärme werden insgesamt genutzt?${hint(l, 0)}`
        : `Combined plant: ${nf(qh, l)} MW of heat, ${nf(eta * 100, l)}% becomes electricity, ${nf(use * 100, l)}% of the rest goes into the district heating network. What percentage of the heat is used altogether?${hint(l, 0)}`,
    ),
    ...number(co.total * 100, 0, '%'),
    solution: both((l) => {
      const q = l === 'de' ? 'Nutzwärme' : 'useful heat';
      return `W = ${nf(co.power, l)} MW, ${q} = ${nf(use, l, 1)} · ${nf(qh - co.power, l)} MW = ${nf(co.heat, l)} MW; (W + ${q})/Q_h = ${nf(co.total * 100, l)} %.`;
    }),
    photo: 'fernwaerme',
    figure: { type: 'flow', qh: `${qh} MW`, w: `${Math.round(co.power)} MW`, qc: '?', top: '', bottom: '' },
  };
}

const MAKERS: ((rand: Rand, round: number) => Body)[] = [
  balanceTask,
  efficiencyTask,
  strokeTask,
  copTask,
  environmentTask,
  (rand, round) => conceptTask(BASIC_CONCEPTS, rand, round),
  carnotTask,
  ottoTask,
  idealCopTask,
  entropyTask,
  useTask,
  (rand, round) => conceptTask(ADVANCED_CONCEPTS, rand, round),
];

export function makeTask(n: number): Task {
  const num = Math.max(1, Math.min(999, Math.round(Number.isFinite(n) ? n : 1)));
  const kind = (num - 1) % TASK_COUNT;
  const round = Math.floor((num - 1) / TASK_COUNT);
  const rand = seededRandom(num * 7919 + 13);
  return { n: num, kind, level: kind < 6 ? 'basic' : 'advanced', ...MAKERS[kind]!(rand, round) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Eingabe prüfen: Komma oder Punkt, Einheit erlaubt; bei Auswahl die Nummer 1–4. */
export function parseAnswer(input: string, unit: string): number | null {
  let s = input.trim().replace(/−/g, '-').replace(/\s+/g, '');
  const u = unit.replace(/\s+/g, '');
  if (u && s.toLowerCase().endsWith(u.toLowerCase())) s = s.slice(0, s.length - u.length);
  if (!/^-?\d+([.,]\d+)?$/.test(s)) return null;
  return Number(s.replace(',', '.'));
}

export function checkTask(task: Task, input: string): Verdict {
  input = joinThousands(input, task.answer);
  const x = parseAnswer(input, task.unit);
  if (x === null) return 'invalid';
  if (task.options) return Number.isInteger(x) && x >= 1 && x <= task.options.length ? (x - 1 === task.answer ? 'ok' : 'wrong') : 'invalid';
  return Math.abs(x - task.answer) <= task.tol + 1e-9 ? 'ok' : 'wrong';
}
