/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom } from '../../../sim-core';
import { distanceFactor, EXAM, FLIGHT_ROUND_TRIP, halfValueLayer, NATURAL, round2, thicknessFor, W_R, W_T, type GammaMaterial, type GammaSource, type Radiation } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const MAX_TASK = 999;

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

export interface TaskPhoto {
  key: ImageKey;
  caption: Txt;
}

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antwortmöglichkeiten; ohne sie wird eine Zahl erwartet. */
  options?: Txt[];
  /** Nummer der richtigen Antwort (ab 0) bzw. die Zahl. */
  answer: number;
  unit?: string;
  solution: Txt;
  photos: TaskPhoto[];
}

type Body = Omit<Task, 'n' | 'kind' | 'level'>;
type Rand = () => number;

const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;
const both = (f: (l: 'de' | 'en') => string): Txt => ({ de: f('de'), en: f('en') });
const nf = (x: number, digits: number, l: 'de' | 'en') => formatNumber(x, l, { decimals: digits });
const photo = (key: ImageKey, de: string, en: string): TaskPhoto => ({ key, caption: txt(de, en) });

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

interface Concept {
  q: Txt;
  right: Txt;
  wrong: [Txt, Txt, Txt];
  why: Txt;
}

function conceptBody(list: readonly Concept[], rand: Rand, round: number, photos: TaskPhoto[]): Body {
  const c = list[round % list.length]!;
  return { question: c.q, ...choice(c.right, c.wrong, rand), solution: c.why, photos };
}

/* ---------------- Grundniveau ---------------- */

function distanceTask(rand: Rand): Body {
  const base = pick([240, 360, 480, 720, 1200] as const, rand);
  const factor = pick([2, 3, 4] as const, rand);
  const r1 = pick([5, 10, 15] as const, rand);
  const result = base * distanceFactor(factor * r1, r1);
  return {
    question: both((l) =>
      l === 'de'
        ? `In ${r1} cm Abstand zählt man von einer punktförmigen Gammaquelle ${base} Impulse je Sekunde (Nullrate schon abgezogen). Wie viele sind es in ${factor * r1} cm Abstand?`
        : `At ${r1} cm from a point-like gamma source you count ${base} counts per second (background already subtracted). How many at ${factor * r1} cm?`,
    ),
    answer: round2(result),
    unit: '1/s',
    solution: both((l) =>
      l === 'de'
        ? `Der Abstand ist ${factor}-mal so groß, die Zählrate sinkt auf 1/${factor}² = 1/${factor * factor}: ${base} : ${factor * factor} = ${nf(result, 2, l)} je Sekunde.`
        : `The distance is ${factor} times larger, so the rate drops to 1/${factor}² = 1/${factor * factor}: ${base} : ${factor * factor} = ${nf(result, 2, l)} per second.`,
    ),
    photos: [photo('zaehlrohr', 'Zählrohr', 'counter'), photo('lineal', 'Abstand messen', 'measure distance'), photo('behaelter', 'Quelle', 'source')],
  };
}

const RAY_CASES: { q: Txt; right: Txt; why: Txt }[] = [
  {
    q: txt('Ein Blatt Papier senkt die Zählrate eines Präparats fast auf die Nullrate. Welche Strahlung sendet es aus?', 'A sheet of paper lowers a sample’s count rate almost to background. Which radiation does it emit?'),
    right: txt('Alphastrahlung', 'alpha radiation'),
    why: txt('Nur Alphateilchen bleiben schon im Papier hängen.', 'Only alpha particles are already stopped by paper.'),
  },
  {
    q: txt('Papier ändert die Zählrate kaum, 5 mm Aluminium senken sie fast auf die Nullrate. Welche Strahlung ist das?', 'Paper hardly changes the count rate, 5 mm of aluminium lower it almost to background. Which radiation is it?'),
    right: txt('Betastrahlung', 'beta radiation'),
    why: txt('Beta geht durch Papier, wird aber von wenigen Millimetern Aluminium gestoppt.', 'Beta passes paper but is stopped by a few millimetres of aluminium.'),
  },
  {
    q: txt('Selbst hinter 1 cm Blei zählt man noch deutlich mehr als die Nullrate. Welche Strahlung ist das?', 'Even behind 1 cm of lead you count clearly more than background. Which radiation is it?'),
    right: txt('Gammastrahlung', 'gamma radiation'),
    why: txt('Gammastrahlung wird nur schrittweise geschwächt (Halbwertsdicke).', 'Gamma radiation is only weakened step by step (half-value layer).'),
  },
];

function rayTask(rand: Rand, round: number): Body {
  const c = RAY_CASES[round % RAY_CASES.length]!;
  const all = [txt('Alphastrahlung', 'alpha radiation'), txt('Betastrahlung', 'beta radiation'), txt('Gammastrahlung', 'gamma radiation'), txt('keine Strahlung', 'no radiation')];
  return {
    question: c.q,
    ...choice(c.right, all.filter((a) => a.de !== c.right.de), rand),
    solution: c.why,
    photos: [photo('papier', 'Papier', 'paper'), photo('aluplatte', 'Aluminium', 'aluminium'), photo('bleiblock', 'Blei', 'lead')],
  };
}

function halfTask(rand: Rand, round: number): Body {
  const n = 2 + ((round + Math.floor(rand() * 2)) % 4);
  const percent = 100 * 0.5 ** n;
  return {
    question: both((l) =>
      l === 'de'
        ? `Wie viel Prozent der Gammastrahlung kommen noch durch eine Wand, die ${n} Halbwertsdicken dick ist?`
        : `What percentage of gamma radiation still gets through a wall that is ${n} half-value layers thick?`,
    ),
    answer: percent,
    unit: '%',
    solution: both((l) => (l === 'de' ? `Jede Halbwertsdicke halbiert: (1/2)^${n} = ${nf(percent, 4, l)} %.` : `Every half-value layer halves: (1/2)^${n} = ${nf(percent, 4, l)} %.`)),
    photos: [photo('beton', 'Beton', 'concrete'), photo('bleiblock', 'Blei', 'lead'), photo('zaehlgeraet', 'messen', 'measure')],
  };
}

const RULE_CONCEPTS: Concept[] = [
  {
    q: txt('Bei welcher Gefahr helfen Abstand und Abschirmung nicht mehr?', 'For which danger do distance and shielding no longer help?'),
    right: txt('wenn radioaktiver Stoff eingeatmet oder verschluckt wurde', 'when radioactive material has been inhaled or swallowed'),
    wrong: [txt('bei Gammastrahlung', 'with gamma radiation'), txt('wenn man nur kurz im Raum ist', 'when one is in the room briefly'), txt('bei großem Abstand', 'at a large distance')],
    why: txt('Dann liegt die Quelle im Körper. Deshalb: in der Nähe von Präparaten nicht essen und nicht trinken.', 'The source is then inside the body. So: no eating or drinking near sources.'),
  },
  {
    q: txt('Warum hält man die Aufenthaltsdauer bei einer Quelle kurz?', 'Why should you spend only a short time near a source?'),
    right: txt('Die Dosis wächst mit der Zeit.', 'The dose grows with time.'),
    wrong: [txt('Die Quelle wird mit der Zeit stärker.', 'The source gets stronger over time.'), txt('Die Strahlung bleibt sonst an der Kleidung.', 'The radiation would stick to clothing.'), txt('Die Abschirmung nutzt sich ab.', 'The shielding wears out.')],
    why: txt('Dosis = Dosisleistung · Zeit.', 'Dose = dose rate · time.'),
  },
  {
    q: txt('Welche Regel bedeutet „Aktivität klein halten“?', 'What does the rule “keep the activity low” mean?'),
    right: txt('nur so viel radioaktiven Stoff verwenden wie nötig', 'use only as much radioactive material as needed'),
    wrong: [txt('die Quelle möglichst warm lagern', 'store the source as warm as possible'), txt('die Halbwertszeit verlängern', 'extend the half-life'), txt('die Quelle häufiger messen', 'measure the source more often')],
    why: txt('Weniger Kerne zerfallen je Sekunde, also weniger Strahlung.', 'Fewer nuclei decay per second, so there is less radiation.'),
  },
];

const ruleTask = (rand: Rand, round: number): Body => conceptBody(RULE_CONCEPTS, rand, round, [photo('handschuhe', 'Handschuhe', 'gloves'), photo('behaelter', 'Bleibehälter', 'lead container'), photo('stoppuhr', 'Zeit', 'time')]);

const RADIOACTIVE: Concept[] = [
  {
    q: txt('Ein Apfel wird im Labor mit Gammastrahlung bestrahlt. Die Quelle wird entfernt. Was gilt?', 'An apple is irradiated with gamma radiation in a lab. The source is removed. What is true?'),
    right: txt('Er ist nicht radioaktiv geworden: Ein Zählrohr zeigt nur die Nullrate.', 'It has not become radioactive: a counter shows only background.'),
    wrong: [txt('Er strahlt jetzt selbst noch tagelang.', 'It now radiates by itself for days.'), txt('Er ist so lange giftig, bis man ihn wäscht.', 'It is poisonous until you wash it.'), txt('Er sendet jetzt Alphastrahlung aus.', 'It now emits alpha radiation.')],
    why: txt('Bestrahlung mit Gamma macht Dinge nicht radioaktiv. Verunreinigung mit radioaktivem Stoff wäre etwas anderes.', 'Gamma irradiation does not make things radioactive. Contamination with radioactive material would be different.'),
  },
  {
    q: txt('Radioaktiver Staub liegt auf einer Jacke. Wie nennt man das, und was hilft?', 'Radioactive dust lies on a jacket. What is this called and what helps?'),
    right: txt('Verunreinigung (Kontamination): Jacke ausziehen und reinigen lassen.', 'Contamination: take off the jacket and have it cleaned.'),
    wrong: [txt('Bestrahlung: nichts tun, sie ist vorbei.', 'Irradiation: do nothing, it is over.'), txt('Verunreinigung: die Jacke einfach wärmen.', 'Contamination: just warm the jacket.'), txt('Bestrahlung: die Jacke strahlt jetzt selbst für immer.', 'Irradiation: the jacket now radiates forever.')],
    why: txt('Solange der radioaktive Stoff da ist, strahlt er. Entfernt man ihn, hört es auf.', 'As long as the radioactive material is there, it radiates. Remove it and it stops.'),
  },
];

const radioactiveTask = (rand: Rand, round: number): Body => conceptBody(RADIOACTIVE, rand, round, [photo('apfel', 'Apfel', 'apple'), photo('zaehlrohr', 'Zählrohr', 'counter'), photo('wasser', 'abwaschen', 'wash')]);

function timeTask(rand: Rand): Body {
  const rate = pick([2, 5, 8, 12, 20] as const, rand);
  const hours = pick([0.5, 1.5, 3, 4, 8] as const, rand);
  const dose = rate * hours;
  return {
    question: both((l) =>
      l === 'de'
        ? `An einem Ort beträgt die Dosisleistung ${rate} µSv/h. Welche Dosis in µSv sammelt sich in ${nf(hours, 1, l)} h an?`
        : `At one place the dose rate is ${rate} µSv/h. Which dose in µSv builds up in ${nf(hours, 1, l)} h?`,
    ),
    answer: dose,
    unit: 'µSv',
    solution: both((l) => (l === 'de' ? `Dosis = Dosisleistung · Zeit = ${rate} µSv/h · ${nf(hours, 1, l)} h = ${nf(dose, 1, l)} µSv.` : `Dose = dose rate · time = ${rate} µSv/h · ${nf(hours, 1, l)} h = ${nf(dose, 1, l)} µSv.`)),
    photos: [photo('stoppuhr', 'Zeit', 'time'), photo('dosimeter', 'Dosimeter', 'dosimeter'), photo('uhr', 'Uhr', 'clock')],
  };
}

/* ---------------- erhöhtes Niveau ---------------- */

function backgroundTask(rand: Rand): Body {
  const bg = pick([20, 24, 30, 36] as const, rand);
  const net = pick([160, 320, 480, 640] as const, rand);
  const factor = pick([2, 4] as const, rand);
  const gross = net + bg;
  const result = net / factor ** 2 + bg;
  return {
    question: both((l) =>
      l === 'de'
        ? `In 10 cm Abstand zählt man ${gross} Impulse in einer Minute, die Nullrate ist ${bg} Impulse in einer Minute. Wie viele Impulse erwartet man in ${10 * factor} cm Abstand in einer Minute (mit Nullrate)?`
        : `At 10 cm you count ${gross} counts in one minute; the background is ${bg} counts per minute. How many counts in one minute do you expect at ${10 * factor} cm (including background)?`,
    ),
    answer: round2(result),
    solution: both((l) =>
      l === 'de'
        ? `Netto: ${gross} − ${bg} = ${net}. In ${factor}-fachem Abstand ${net} : ${factor * factor} = ${nf(net / factor ** 2, 2, l)}; dazu die Nullrate: ${nf(result, 2, l)}.`
        : `Net: ${gross} − ${bg} = ${net}. At ${factor} times the distance ${net} : ${factor * factor} = ${nf(net / factor ** 2, 2, l)}; plus background: ${nf(result, 2, l)}.`,
    ),
    photos: [photo('zaehlgeraet', 'Zählgerät', 'counter'), photo('lineal', 'Abstand', 'distance'), photo('stoppuhr', 'eine Minute', 'one minute')],
  };
}

const MATERIAL_NAMES: Record<GammaMaterial, Txt> = { lead: txt('Blei', 'lead'), concrete: txt('Beton', 'concrete'), water: txt('Wasser', 'water'), aluminium: txt('Aluminium', 'aluminium') };
const THICKNESS_CASES: readonly [GammaMaterial, GammaSource][] = [
  ['lead', 'cs137'],
  ['lead', 'co60'],
  ['concrete', 'cs137'],
  ['water', 'co60'],
  ['concrete', 'co60'],
];

function thicknessTask(rand: Rand, round: number): Body {
  const [mat, src] = THICKNESS_CASES[(round + Math.floor(rand() * 2)) % THICKNESS_CASES.length]!;
  const hvlCm = Math.round(halfValueLayer(mat, src)) / 10;
  const percent = pick([1, 5, 10] as const, rand);
  const need = thicknessFor(hvlCm, percent / 100);
  const answer = Math.round(need * 10) / 10;
  return {
    question: both((l) =>
      l === 'de'
        ? `Die Halbwertsdicke von ${MATERIAL_NAMES[mat].de} für eine Gammastrahlung ist ${nf(hvlCm, 1, l)} cm. Wie dick muss die Wand sein, damit nur noch ${percent} % durchkommen? (in cm, eine Nachkommastelle)`
        : `The half-value layer of ${MATERIAL_NAMES[mat].en} for a gamma radiation is ${nf(hvlCm, 1, l)} cm. How thick must a wall be so that only ${percent} % get through? (in cm, one decimal)`,
    ),
    answer,
    unit: 'cm',
    solution: both((l) =>
      l === 'de'
        ? `d = d½ · ln(100/${percent}) / ln 2 = ${nf(hvlCm, 1, l)} cm · ${nf(Math.log(100 / percent) / Math.LN2, 2, l)} = ${nf(answer, 1, l)} cm.`
        : `d = d½ · ln(100/${percent}) / ln 2 = ${nf(hvlCm, 1, l)} cm · ${nf(Math.log(100 / percent) / Math.LN2, 2, l)} = ${nf(answer, 1, l)} cm.`,
    ),
    photos: [photo('beton', 'Beton', 'concrete'), photo('bleiblock', 'Blei', 'lead'), photo('wasser', 'Wasser', 'water')],
  };
}

const RAD_NAMES: Record<Radiation, Txt> = { gamma: txt('Gamma', 'gamma'), beta: txt('Beta', 'beta'), proton: txt('Protonen', 'proton'), alpha: txt('Alpha', 'alpha') };

function equivalentTask(rand: Rand, round: number): Body {
  const second = (['alpha', 'proton', 'alpha', 'beta'] as const)[round % 4]!;
  const g = pick([1, 2, 4, 5] as const, rand);
  const a = pick([0.5, 1, 2, 3] as const, rand);
  const h = g * W_R.gamma + a * W_R[second];
  return {
    question: both((l) =>
      l === 'de'
        ? `Ein Gewebe erhält ${g} mGy Gammastrahlung und ${nf(a, 1, l)} mGy ${RAD_NAMES[second].de}strahlung. Wie groß ist die Äquivalentdosis in mSv? (w_R: Gamma 1, ${RAD_NAMES[second].de} ${W_R[second]})`
        : `A tissue receives ${g} mGy of gamma radiation and ${nf(a, 1, l)} mGy of ${RAD_NAMES[second].en} radiation. What is the equivalent dose in mSv? (w_R: gamma 1, ${RAD_NAMES[second].en} ${W_R[second]})`,
    ),
    answer: round2(h),
    unit: 'mSv',
    solution: both((l) => (l === 'de' ? `H = 1·${g} mSv + ${W_R[second]}·${nf(a, 1, l)} mSv = ${nf(h, 2, l)} mSv.` : `H = 1·${g} mSv + ${W_R[second]}·${nf(a, 1, l)} mSv = ${nf(h, 2, l)} mSv.`)),
    photos: [photo('roentgen', 'Röntgengerät', 'X-ray machine'), photo('radonmesser', 'Radonmessung', 'radon meter'), photo('dosimeter', 'Dosimeter', 'dosimeter')],
  };
}

const ORGAN_PAIRS = [
  ['lung', txt('Lunge', 'lungs'), 'thyroid', txt('Schilddrüse', 'thyroid')],
  ['stomach', txt('Magen', 'stomach'), 'skin', txt('Haut', 'skin')],
  ['colon', txt('Dickdarm', 'colon'), 'liver', txt('Leber', 'liver')],
  ['gonads', txt('Keimdrüsen', 'gonads'), 'brain', txt('Gehirn', 'brain')],
] as const;

function effectiveTask(rand: Rand, round: number): Body {
  const [o1, n1, o2, n2] = ORGAN_PAIRS[(round + Math.floor(rand() * 2)) % ORGAN_PAIRS.length]!;
  const h1 = pick([2, 5, 10, 20] as const, rand);
  const h2 = pick([5, 10, 25, 50] as const, rand);
  const e = W_T[o1] * h1 + W_T[o2] * h2;
  return {
    question: both((l) =>
      l === 'de'
        ? `Organdosen: ${n1.de} ${h1} mSv, ${n2.de} ${h2} mSv, alle anderen Gewebe null. Wie groß ist die effektive Dosis in mSv? (w_T: ${n1.de} ${nf(W_T[o1], 2, l)}, ${n2.de} ${nf(W_T[o2], 2, l)})`
        : `The ${n1.en} receives ${h1} mSv organ dose, the ${n2.en} ${h2} mSv, everything else nothing. What is the effective dose in mSv? (w_T: ${n1.en} ${nf(W_T[o1], 2, l)}, ${n2.en} ${nf(W_T[o2], 2, l)})`,
    ),
    answer: round2(e),
    unit: 'mSv',
    solution: both((l) => (l === 'de' ? `E = ${nf(W_T[o1], 2, l)}·${h1} + ${nf(W_T[o2], 2, l)}·${h2} = ${nf(e, 2, l)} mSv.` : `E = ${nf(W_T[o1], 2, l)}·${h1} + ${nf(W_T[o2], 2, l)}·${h2} = ${nf(e, 2, l)} mSv.`)),
    photos: [photo('ct', 'CT-Gerät', 'CT scanner'), photo('dosimeter', 'Dosimeter', 'dosimeter'), photo('zeichen', 'Warnzeichen', 'warning sign')],
  };
}

function balanceTask(rand: Rand): Body {
  const flights = pick([1, 2, 3, 5] as const, rand);
  const chest = pick([0, 1, 2] as const, rand);
  const ct = pick(['ctHead', 'ctChest'] as const, rand);
  const natural = NATURAL.radon + NATURAL.cosmic + NATURAL.ground + NATURAL.food;
  const sum = round2(natural + flights * FLIGHT_ROUND_TRIP + chest * EXAM.chest + EXAM[ct]);
  const name = ct === 'ctHead' ? txt('eine CT des Kopfes', 'one head CT') : txt('eine CT des Brustkorbs', 'one chest CT');
  return {
    question: both((l) =>
      l === 'de'
        ? `Natürliche Dosis ${nf(natural, 1, l)} mSv, ${flights}-mal hin und zurück nach New York (je ${nf(FLIGHT_ROUND_TRIP, 1, l)} mSv), ${chest} Röntgenaufnahmen des Brustkorbs (je ${nf(EXAM.chest, 2, l)} mSv) und ${name.de} (${EXAM[ct]} mSv). Wie groß ist die Jahresdosis in mSv?`
        : `Natural dose ${nf(natural, 1, l)} mSv, ${flights} round trips to New York (${nf(FLIGHT_ROUND_TRIP, 1, l)} mSv each), ${chest} chest X-rays (${nf(EXAM.chest, 2, l)} mSv each) and ${name.en} (${EXAM[ct]} mSv). What is the annual dose in mSv?`,
    ),
    answer: sum,
    unit: 'mSv',
    solution: both((l) =>
      l === 'de'
        ? `${nf(natural, 1, l)} + ${flights}·${nf(FLIGHT_ROUND_TRIP, 1, l)} + ${chest}·${nf(EXAM.chest, 2, l)} + ${EXAM[ct]} = ${nf(sum, 2, l)} mSv.`
        : `${nf(natural, 1, l)} + ${flights}·${nf(FLIGHT_ROUND_TRIP, 1, l)} + ${chest}·${nf(EXAM.chest, 2, l)} + ${EXAM[ct]} = ${nf(sum, 2, l)} mSv.`,
    ),
    photos: [photo('flugzeug', 'Flug', 'flight'), photo('ct', 'CT-Gerät', 'CT scanner'), photo('haus', 'Radon im Haus', 'radon at home')],
  };
}

const EFFECT_CONCEPTS: Concept[] = [
  {
    q: txt('Was gilt für stochastische Strahlenschäden wie Krebs?', 'What is true for stochastic radiation damage such as cancer?'),
    right: txt('Mit der Dosis wächst die Wahrscheinlichkeit, nicht die Schwere.', 'With the dose the probability grows, not the severity.'),
    wrong: [txt('Sie treten erst über einer festen Schwelle sicher auf.', 'They occur for certain only above a fixed threshold.'), txt('Mit der Dosis wird die Krankheit schwerer.', 'The disease gets worse with the dose.'), txt('Sie zeigen sich immer innerhalb weniger Stunden.', 'They always show within a few hours.')],
    why: txt('Ob jemand erkrankt, ist Zufall; die Dosis ändert die Wahrscheinlichkeit (Schutzannahme: ohne Schwelle).', 'Whether someone falls ill is chance; the dose changes the probability (protection assumption: no threshold).'),
  },
  {
    q: txt('Jemand erhält etwas mehr als den Grenzwert von 1 mSv im Jahr. Was folgt?', 'Someone receives slightly more than the limit of 1 mSv per year. What follows?'),
    right: txt('Er wird davon nicht sofort krank; der Grenzwert soll das Risiko klein halten.', 'They do not become ill at once; the limit is meant to keep the risk small.'),
    wrong: [txt('Er bekommt sofort die Strahlenkrankheit.', 'They immediately get radiation sickness.'), txt('Unter 1 mSv war es völlig risikolos, darüber ist es tödlich.', 'Below 1 mSv there was no risk at all, above it is fatal.'), txt('Grenzwerte gelten nur für Alphastrahlung.', 'Limits apply only to alpha radiation.')],
    why: txt('Schwellenschäden beginnen erst bei etwa 500 mSv kurzzeitiger Dosis; Grenzwerte liegen weit darunter.', 'Threshold damage starts only around 500 mSv short-term dose; limits lie far below.'),
  },
  {
    q: txt('Zwei Menschen erhalten je 3 mSv: einer durch Radon, einer durch Röntgen. Wer hat das größere Risiko?', 'Two people each receive 3 mSv: one from radon, one from X-rays. Who is at greater risk?'),
    right: txt('Nach dem Schutzmodell beide gleich.', 'Both the same according to the protection model.'),
    wrong: [txt('Der mit Röntgen, weil künstlich gefährlicher ist.', 'The one with X-rays because artificial is more dangerous.'), txt('Der mit Radon, weil natürlich nicht zählt.', 'The one with radon because natural does not count.'), txt('Keiner, weil beide unter dem Grenzwert liegen.', 'Neither, because both are below the limit.')],
    why: txt('Die effektive Dosis berücksichtigt die Strahlungsart schon. Die Herkunft ändert nichts.', 'The effective dose already accounts for the type of radiation. The origin makes no difference.'),
  },
  {
    q: txt('Wozu dient das lineare Modell ohne Schwelle?', 'What is the linear no-threshold model used for?'),
    right: txt('Als vorsichtige Annahme für den Strahlenschutz.', 'As a cautious assumption for radiation protection.'),
    wrong: [txt('Als sichere Vorhersage, wer krank wird.', 'As a certain prediction of who will fall ill.'), txt('Um die Halbwertszeit zu berechnen.', 'To calculate half-lives.'), txt('Um Alphastrahlung abzuschirmen.', 'To shield alpha radiation.')],
    why: txt('Bei kleinen Dosen ist der Verlauf nicht nachweisbar; die Annahme dient dem Vorsorgeprinzip.', 'At small doses the course cannot be verified; the assumption serves precaution.'),
  },
];

const effectTask = (rand: Rand, round: number): Body => conceptBody(EFFECT_CONCEPTS, rand, round, [photo('zeichen', 'Warnzeichen', 'warning sign'), photo('dosimeter', 'Dosimeter', 'dosimeter'), photo('krankenwagen', 'Rettungswagen', 'ambulance')]);

const BUILDERS: ((rand: Rand, round: number) => Body)[] = [distanceTask, rayTask, halfTask, ruleTask, radioactiveTask, timeTask, backgroundTask, thicknessTask, equivalentTask, effectiveTask, balanceTask, effectTask];

export function makeTask(n: number): Task {
  const nr = Number.isFinite(n) ? Math.max(1, Math.min(MAX_TASK, Math.floor(n))) : 1;
  const kind = (nr - 1) % TASK_COUNT;
  const round = Math.floor((nr - 1) / TASK_COUNT);
  const rand = seededRandom(nr * 7907 + 211);
  rand();
  return { n: nr, kind, level: kind < 6 ? 'basic' : 'advanced', ...BUILDERS[kind]!(rand, round) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

export function checkTask(task: Task, answer: string): Verdict {
  const s = String(answer).trim();
  if (task.options) {
    const i = /^\d$/.test(s) ? Number(s) - 1 : -1;
    if (i < 0 || i >= task.options.length) return 'invalid';
    return i === task.answer ? 'ok' : 'wrong';
  }
  const t = s
    .replace(/\s/g, '')
    .replace(/(mSv|µSv|cm|%|1\/s)$/i, '')
    .replace(',', '.')
    .replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  const tolerance = Math.max(0.005, Math.abs(task.answer) * 0.005);
  return Math.abs(Number(t) - task.answer) <= tolerance + 1e-9 ? 'ok' : 'wrong';
}
