/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Inhalte wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { DEVICES, MIX_NOW } from './data';
import { averageYear, sumYear, type Entry, type ItemId } from './model';

export const TASK_COUNT = 12;
export const BASIC = 6;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Angaben in fester Schriftbreite. */
  figure: readonly (string | Txt)[] | null;
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}
type Rand = () => number;
type Draft = Pick<Task, 'question' | 'answer' | 'solution'> & Partial<Task>;
type Maker = (rand: Rand, round: number) => Draft;
function shuffle<T>(items: readonly T[], rand: Rand): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
interface Fact {
  q: Txt;
  o: readonly Txt[];
  s: Txt;
}
const fact =
  (list: readonly Fact[]): Maker =>
  (rand, round) => {
    const f = list[round % list.length]!;
    return { question: f.q, ...choice(f.o, rand), solution: f.s };
  };
const between = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(list: readonly T[], rand: Rand): T => list[between(rand, 0, list.length - 1)]!;
const cent = (x: number, digits = 1): Txt => {
  const s = (Math.round(x * 10 ** digits) / 10 ** digits).toFixed(digits).replace(/\.?0+$/, '');
  return txt(s.replace('.', ','), s);
};

/* ---------------- Grundniveau ---------------- */
const IDEAS: readonly Fact[] = [
  {
    q: txt('Du schaust ein Video im Internet. Wo wird dafür Strom gebraucht?', 'You watch a video on the internet. Where is electricity needed for it?'),
    o: [
      txt('im Gerät, im Router, im Datennetz und im Rechenzentrum', 'in the device, the router, the data network and the data centre'),
      txt('nur in deinem Gerät', 'only in your device'),
      txt('nur im Rechenzentrum', 'only in the data centre'),
      txt('nirgends, Daten sind nicht aus Material', 'nowhere, data is not made of material'),
    ],
    s: txt('Jede Station auf dem Weg der Daten braucht Strom.', 'Every station on the path of the data needs electricity.'),
  },
  {
    q: txt('Was gehört zur Herstellung eines Smartphones, nicht zur Nutzung?', 'What belongs to producing a smartphone, not to using it?'),
    o: [
      txt('Metalle gewinnen und Chips fertigen', 'mining metals and making chips'),
      txt('den Akku laden', 'charging the battery'),
      txt('ein Video ansehen', 'watching a video'),
      txt('Fotos in die Cloud laden', 'uploading photos to the cloud'),
    ],
    s: txt('Rohstoffe und Fertigung verursachen Emissionen, bevor du das Gerät zum ersten Mal einschaltest.', 'Raw materials and manufacturing cause emissions before you switch the device on for the first time.'),
  },
  {
    q: txt('Was bedeutet Standby bei einer Spielekonsole?', 'What does standby mean for a games console?'),
    o: [
      txt('Sie wartet und braucht dabei weiter Strom.', 'It waits and still needs electricity.'),
      txt('Sie ist vom Stromnetz getrennt.', 'It is disconnected from the mains.'),
      txt('Sie braucht so viel Strom wie beim Spielen.', 'It needs as much electricity as when playing.'),
      txt('Sie erzeugt Strom.', 'It generates electricity.'),
    ],
    s: txt('Im Standby ist die Leistung kleiner, aber nicht null. Erst eine schaltbare Steckdose trennt das Gerät ganz.', 'In standby the power is lower but not zero. Only a switchable socket disconnects the device completely.'),
  },
];
/** Strom aus Leistung und Zeit in Wh. */
function kindEnergy(rand: Rand, round: number): Draft {
  if (round % 2 === 0) {
    const [p, h] = [10 * between(rand, 2, 15), between(rand, 2, 6)];
    return {
      question: txt(
        `Ein Gerät hat eine Leistung von ${p} W und läuft ${h} Stunden. Wie viele Wattstunden (Wh) Strom braucht es?`,
        `A device has a power of ${p} W and runs for ${h} hours. How many watt-hours (Wh) of electricity does it need?`,
      ),
      answer: p * h,
      solution: txt(`${p} W · ${h} h = ${p * h} Wh`, `${p} W · ${h} h = ${p * h} Wh`),
    };
  }
  const [p, d] = [100 * between(rand, 1, 4), 10 * between(rand, 2, 6)];
  return {
    question: txt(
      `Ein Gerät mit ${p} W läuft insgesamt ${d} Stunden. Wie viele Kilowattstunden (kWh) sind das? 1000 Wh sind 1 kWh.`,
      `A device with ${p} W runs for ${d} hours in total. How many kilowatt-hours (kWh) is that? 1000 Wh are 1 kWh.`,
    ),
    answer: (p * d) / 1000,
    solution: txt(`${p} · ${d} : 1000 = ${(p * d) / 1000} kWh`, `${p} · ${d} ÷ 1000 = ${(p * d) / 1000} kWh`),
  };
}
/** Emissionen aus kWh und Strommix. */
function kindMix(rand: Rand, round: number): Draft {
  const [kwh, mix] = [between(rand, 2, 9), 50 * between(rand, 6, 14)];
  if (round % 2 === 0)
    return {
      question: txt(
        `Ein Gerät braucht ${kwh} kWh Strom. Der Strommix verursacht ${mix} g CO₂ je kWh. Wie viel Gramm CO₂ sind das?`,
        `A device needs ${kwh} kWh of electricity. The electricity mix causes ${mix} g of CO₂ per kWh. How many grams of CO₂ is that?`,
      ),
      answer: kwh * mix,
      solution: txt(`${kwh} · ${mix} g = ${kwh * mix} g`, `${kwh} · ${mix} g = ${kwh * mix} g`),
    };
  const less = 50 * between(rand, 1, 4);
  return {
    question: txt(
      `Der Strommix sinkt von ${mix} g auf ${mix - less} g CO₂ je kWh. Du brauchst weiter ${kwh} kWh. Wie viel Gramm CO₂ entstehen weniger?`,
      `The electricity mix falls from ${mix} g to ${mix - less} g of CO₂ per kWh. You still need ${kwh} kWh. How many grams of CO₂ fewer are caused?`,
    ),
    answer: kwh * less,
    solution: txt(`${kwh} · (${mix} − ${mix - less}) g = ${kwh * less} g`, `${kwh} · (${mix} − ${mix - less}) g = ${kwh * less} g`),
  };
}
/** Herstellung auf die Jahre verteilen. */
function kindSpread(rand: Rand, round: number): Draft {
  const [a, b] = pick(
    [
      [2, 4],
      [3, 6],
      [2, 5],
      [4, 5],
    ] as const,
    rand,
  );
  const made = 20 * between(rand, 3, 15) * (a === 3 ? 3 : 1);
  if (round % 2 === 0)
    return {
      question: txt(
        `Die Herstellung eines Geräts verursacht ${made} kg CO₂. Es wird ${a} Jahre genutzt. Wie viele kg entfallen auf ein Jahr?`,
        `Producing a device causes ${made} kg of CO₂. It is used for ${a} years. How many kg fall to one year?`,
      ),
      answer: made / a,
      solution: txt(`${made} : ${a} = ${made / a} kg je Jahr`, `${made} ÷ ${a} = ${made / a} kg per year`),
    };
  return {
    question: txt(
      `Die Herstellung eines Geräts verursacht ${made} kg CO₂. Du nutzt es ${b} statt ${a} Jahre. Um wie viele kg sinkt der Anteil je Jahr?`,
      `Producing a device causes ${made} kg of CO₂. You use it for ${b} instead of ${a} years. By how many kg does the share per year fall?`,
    ),
    answer: made / a - made / b,
    solution: txt(`${made} : ${a} − ${made} : ${b} = ${made / a} − ${made / b} = ${made / a - made / b} kg`, `${made} ÷ ${a} − ${made} ÷ ${b} = ${made / a} − ${made / b} = ${made / a - made / b} kg`),
  };
}
/** Datenmenge eines Streams. */
function kindData(rand: Rand, round: number): Draft {
  const [rate, h] = [between(rand, 2, 7), between(rand, 2, 9)];
  if (round % 2 === 0)
    return {
      question: txt(`Ein Stream überträgt ${rate} GB je Stunde. Wie viele GB sind es nach ${h} Stunden?`, `A stream transfers ${rate} GB per hour. How many GB are there after ${h} hours?`),
      answer: rate * h,
      solution: txt(`${rate} · ${h} = ${rate * h} GB`, `${rate} · ${h} = ${rate * h} GB`),
    };
  const low = between(rand, 1, rate - 1);
  return {
    question: txt(
      `In Ultra-HD überträgt ein Stream ${rate} GB je Stunde, in kleinerer Auflösung ${low} GB. Wie viele GB sparst du in ${h} Stunden?`,
      `In Ultra HD a stream transfers ${rate} GB per hour, at a lower resolution ${low} GB. How many GB do you save in ${h} hours?`,
    ),
    answer: (rate - low) * h,
    solution: txt(`(${rate} − ${low}) · ${h} = ${(rate - low) * h} GB`, `(${rate} − ${low}) · ${h} = ${(rate - low) * h} GB`),
  };
}
const HABITS: readonly Fact[] = [
  {
    q: txt('Welches Gerät braucht in einer Stunde am meisten Strom?', 'Which device needs the most electricity in one hour?'),
    o: [txt('ein großer Fernseher', 'a large television'), txt('ein Laptop', 'a laptop'), txt('ein Tablet', 'a tablet'), txt('ein Smartphone', 'a smartphone')],
    s: txt(
      `In den Daten der Studie: Fernseher ${DEVICES.tv.power} W, Laptop ${DEVICES.lt.power} W, Tablet ${DEVICES.tb.power} W, Smartphone ${cent(DEVICES.hy.power).de} W.`,
      `In the data of the study: television ${DEVICES.tv.power} W, laptop ${DEVICES.lt.power} W, tablet ${DEVICES.tb.power} W, smartphone ${cent(DEVICES.hy.power).en} W.`,
    ),
  },
  {
    q: txt('Beim Smartphone überwiegt die Herstellung. Was senkt die Emissionen je Jahr am stärksten?', 'For a smartphone, production dominates. What lowers the emissions per year the most?'),
    o: [
      txt('das Gerät doppelt so lange nutzen', 'using the device twice as long'),
      txt('das Ladegerät öfter wechseln', 'changing the charger more often'),
      txt('jedes Jahr das neueste Modell kaufen', 'buying the latest model every year'),
      txt('den Bildschirm etwas dunkler stellen', 'dimming the screen a little'),
    ],
    s: txt('Doppelt so viele Jahre halbieren den Anteil der Herstellung je Jahr.', 'Twice as many years halve the share of production per year.'),
  },
  {
    q: txt('Der Router hat nur 13 W. Warum fällt er im Jahr trotzdem auf?', 'The router has only 13 W. Why does it still stand out over a year?'),
    o: [
      txt('Er läuft Tag und Nacht.', 'It runs day and night.'),
      txt('Er speichert alle Videos.', 'It stores all videos.'),
      txt('Er wird jedes Jahr neu gekauft.', 'It is bought anew every year.'),
      txt('Er braucht beim Streamen 1000 W.', 'It needs 1000 W when streaming.'),
    ],
    s: txt('13 W · 24 h · 365 Tage sind rund 114 kWh im Jahr.', '13 W · 24 h · 365 days are about 114 kWh a year.'),
  },
  {
    q: txt('Unterwegs willst du ein Video sehen. Was braucht im Netz am wenigsten Strom?', 'You want to watch a video while travelling. What needs the least electricity in the network?'),
    o: [
      txt('es vorher zu Hause über Glasfaser laden', 'downloading it at home over fibre beforehand'),
      txt('es unterwegs über 3G ansehen', 'watching it on the move over 3G'),
      txt('es unterwegs über 4G ansehen', 'watching it on the move over 4G'),
      txt('es unterwegs zweimal über 4G laden', 'downloading it twice over 4G on the move'),
    ],
    s: txt('Beide Quellen nennen für das Festnetz kleinere Werte als für 3G und 4G.', 'Both sources give smaller values for the fixed network than for 3G and 4G.'),
  },
];

/* ---------------- Erhöhtes Niveau ---------------- */
/** Jahresverbrauch: 365 Tage. */
function kindYearly(rand: Rand, round: number): Draft {
  const [p, h] = [100 * between(rand, 1, 3), 2 * between(rand, 1, 3)];
  const kwh = (p * h * 365) / 1000;
  if (round % 2 === 0)
    return {
      question: txt(`Ein Gerät mit ${p} W läuft jeden Tag ${h} Stunden. Wie viele kWh braucht es in 365 Tagen?`, `A device with ${p} W runs ${h} hours every day. How many kWh does it need in 365 days?`),
      answer: kwh,
      solution: txt(`${p} · ${h} · 365 : 1000 = ${kwh} kWh`, `${p} · ${h} · 365 ÷ 1000 = ${kwh} kWh`),
    };
  const mix = 200 + 100 * between(rand, 0, 5);
  const kg = Math.round((kwh * mix) / 1000);
  return {
    question: txt(
      `Ein Gerät mit ${p} W läuft jeden Tag ${h} Stunden. Der Strommix liegt bei ${mix} g CO₂ je kWh. Wie viele kg CO₂ sind das in 365 Tagen? Runde auf ganze kg.`,
      `A device with ${p} W runs ${h} hours every day. The electricity mix is ${mix} g of CO₂ per kWh. How many kg of CO₂ is that in 365 days? Round to whole kg.`,
    ),
    answer: kg,
    solution: txt(`${kwh} kWh · ${cent(mix / 1000).de} kg ≈ ${kg} kg`, `${kwh} kWh · ${cent(mix / 1000).en} kg ≈ ${kg} kg`),
  };
}
/** Geräte und Emissionen über viele Jahre. */
function kindLonger(rand: Rand, round: number): Draft {
  const span = 12;
  const [a, b] = pick(
    [
      [2, 3],
      [2, 4],
      [3, 4],
      [3, 6],
      [4, 6],
      [2, 6],
    ] as const,
    rand,
  );
  const made = 10 * between(rand, 5, 35);
  const [na, nb] = [span / a, span / b];
  if (round % 2 === 0)
    return {
      question: txt(
        `Ein Gerät verursacht bei der Herstellung ${made} kg CO₂. Jemand kauft alle ${b} statt alle ${a} Jahre ein neues. Wie viele kg spart das in ${span} Jahren?`,
        `Producing a device causes ${made} kg of CO₂. Someone buys a new one every ${b} instead of every ${a} years. How many kg does this save in ${span} years?`,
      ),
      answer: (na - nb) * made,
      solution: txt(`${na} statt ${nb} Geräte: (${na} − ${nb}) · ${made} = ${(na - nb) * made} kg`, `${na} instead of ${nb} devices: (${na} − ${nb}) · ${made} = ${(na - nb) * made} kg`),
    };
  const use = 5 * between(rand, 1, 12);
  return {
    question: txt(
      `Herstellung ${made} kg CO₂, Strom ${use} kg im Jahr, neu alle ${a} Jahre. Wie viele kg sind es nach ${span} Jahren, direkt vor dem nächsten Kauf?`,
      `Production ${made} kg of CO₂, electricity ${use} kg a year, new every ${a} years. How many kg are there after ${span} years, right before the next purchase?`,
    ),
    answer: na * made + span * use,
    solution: txt(`${na} · ${made} + ${span} · ${use} = ${na * made + span * use} kg`, `${na} · ${made} + ${span} · ${use} = ${na * made + span * use} kg`),
  };
}
/** Wann lohnt sich ein sparsameres neues Gerät? */
function kindEven(rand: Rand, round: number): Draft {
  const [save, t] = [5 * between(rand, 2, 8), between(rand, 3, 14)];
  if (round % 2 === 0)
    return {
      question: txt(
        `Ein neues Gerät spart gegenüber dem alten ${save} kg CO₂ im Jahr. Seine Herstellung verursacht ${save * t} kg. Nach wie vielen Jahren ist das ausgeglichen?`,
        `Compared with the old one, a new device saves ${save} kg of CO₂ a year. Producing it causes ${save * t} kg. After how many years is this balanced?`,
      ),
      answer: t,
      solution: txt(`${save * t} : ${save} = ${t} Jahre. Vorher ist das alte Gerät besser für das Klima.`, `${save * t} ÷ ${save} = ${t} years. Before that the old device is better for the climate.`),
    };
  const late = between(rand, 1, t - 1);
  return {
    question: txt(
      `Ein neues Gerät spart ${save} kg CO₂ im Jahr, seine Herstellung verursacht ${save * t} kg. Es geht nach ${late} ${late === 1 ? 'Jahr' : 'Jahren'} kaputt. Wie viele kg fehlen bis zum Ausgleich?`,
      `A new device saves ${save} kg of CO₂ a year, producing it causes ${save * t} kg. It breaks after ${late} ${late === 1 ? 'year' : 'years'}. How many kg are missing to break even?`,
    ),
    answer: save * (t - late),
    solution: txt(`${save * t} − ${late} · ${save} = ${save * (t - late)} kg`, `${save * t} − ${late} · ${save} = ${save * (t - late)} kg`),
  };
}
const SOURCES: readonly Fact[] = [
  {
    q: txt('Zwei Studien nennen für eine Stunde Streaming sehr verschiedene Werte. Was ist der beste erste Schritt?', 'Two studies give very different values for one hour of streaming. What is the best first step?'),
    o: [
      txt('nachsehen, was mitgezählt wurde und wie gerechnet wurde', 'checking what was counted and how it was calculated'),
      txt('den kleineren Wert nehmen', 'taking the smaller value'),
      txt('immer den Mittelwert bilden', 'always taking the mean'),
      txt('beide Studien für falsch halten', 'considering both studies wrong'),
    ],
    s: txt(
      'Oft zählt eine Studie nur das Netz, die andere auch Gerät oder Rechenzentrum. Auch das Jahr und der Strommix spielen eine Rolle.',
      'Often one study counts only the network and the other also the device or the data centre. The year and the electricity mix matter too.',
    ),
  },
  {
    q: txt('Eine Studie rechnet das Datennetz mit einem festen Wert je Gigabyte. Was folgt daraus?', 'A study calculates the data network with a fixed value per gigabyte. What follows?'),
    o: [
      txt('Doppelte Datenmenge ergibt fast doppelte Emissionen im Netz.', 'Twice the data gives almost twice the emissions in the network.'),
      txt('Die Auflösung spielt keine Rolle.', 'The resolution does not matter.'),
      txt('Das Netz braucht nachts keinen Strom.', 'The network needs no electricity at night.'),
      txt('Das Ergebnis ist genau gemessen.', 'The result has been measured exactly.'),
    ],
    s: txt(
      'Das ist eine Annahme des Modells. In Wirklichkeit laufen Netze auch bei wenig Verkehr mit fast gleicher Leistung.',
      'This is an assumption of the model. In reality networks run at almost the same power even with little traffic.',
    ),
  },
  {
    q: txt('Eine Studie von 2020 rechnet mit 468 g CO₂ je kWh. Du willst Werte für 2025. Was tust du?', 'A study from 2020 uses 468 g of CO₂ per kWh. You want values for 2025. What do you do?'),
    o: [
      txt('nur den Strom der Nutzung mit dem neuen Strommix rechnen', 'recalculate only the electricity of use with the new mix'),
      txt('alle Zahlen halbieren', 'halve all numbers'),
      txt('auch die Herstellung mit dem deutschen Strommix umrechnen', 'also convert production with the German mix'),
      txt('nichts, Strom bleibt immer gleich', 'nothing, electricity always stays the same'),
    ],
    s: txt(
      'Der deutsche Strommix betrifft den Strom, der hier gebraucht wird. Hergestellt werden die Geräte meist in anderen Ländern.',
      'The German mix concerns the electricity used here. The devices are mostly produced in other countries.',
    ),
  },
];
/** Standby über ein Jahr. */
function kindStandby(rand: Rand, round: number): Draft {
  const w = between(rand, 2, 15);
  // 8 Stunden je Tag im Einsatz, 16 Stunden im Standby
  const wh = w * 16;
  if (round % 2 === 0)
    return {
      question: txt(
        `Ein Gerät steht jeden Tag 16 Stunden im Standby und braucht dabei ${w} W. Wie viele kWh sind das in 365 Tagen? Runde auf ganze kWh.`,
        `A device is in standby for 16 hours every day and needs ${w} W. How many kWh is that in 365 days? Round to whole kWh.`,
      ),
      answer: Math.round((wh * 365) / 1000),
      solution: txt(`${w} · 16 · 365 : 1000 ≈ ${Math.round((wh * 365) / 1000)} kWh`, `${w} · 16 · 365 ÷ 1000 ≈ ${Math.round((wh * 365) / 1000)} kWh`),
    };
  const p = 10 * between(rand, 5, 15);
  return {
    question: txt(
      `Eine Konsole läuft 1 Stunde mit ${p} W und steht 23 Stunden im Standby mit ${w} W. Wie viele Wh sind das am Tag?`,
      `A console runs for 1 hour at ${p} W and is in standby for 23 hours at ${w} W. How many Wh is that per day?`,
    ),
    answer: p + 23 * w,
    solution: txt(`${p} + 23 · ${w} = ${p + 23 * w} Wh, davon ${23 * w} Wh im Standby`, `${p} + 23 · ${w} = ${p + 23 * w} Wh, of which ${23 * w} Wh in standby`),
  };
}
/** Was spart am meisten? Die Antwort rechnet das Modell der Simulation. */
export interface Saving {
  name: Txt;
  kg: number;
}
export function savings(): Saving[] {
  const y = averageYear();
  const now = sumYear(y, MIX_NOW).total;
  const less = (id: ItemId, patch: Partial<Entry>) => now - sumYear({ ...y, [id]: { ...y[id], ...patch } }, MIX_NOW).total;
  return [
    { name: txt('den Fernseher 12 statt 6 Jahre nutzen', 'using the television for 12 instead of 6 years'), kg: less('tv', { years: 12 }) },
    { name: txt('das Smartphone 5 statt 2,5 Jahre nutzen', 'using the smartphone for 5 instead of 2.5 years'), kg: less('hy', { years: 5 }) },
    { name: txt('10 GB in der Cloud löschen', 'deleting 10 GB in the cloud'), kg: less('cl', { n: 0 }) },
    { name: txt('das mobile Internet von 5 auf 2 GB im Monat senken', 'cutting mobile internet from 5 to 2 GB a month'), kg: less('mo', { n: 2 }) },
    { name: txt('jeden Tag 1 Stunde weniger fernsehen', 'watching 1 hour less television every day'), kg: less('tv', { hours: 2.5 }) },
    { name: txt('auf den PC mit Monitor verzichten', 'doing without the PC with monitor'), kg: less('dt', { n: 0 }) },
  ];
}
const SETS = [
  [0, 1, 2, 3],
  [1, 2, 3, 4],
  [5, 2, 3, 4],
] as const;
function kindBest(rand: Rand, round: number): Draft {
  const list = SETS[round % SETS.length]!.map((i) => savings()[i]!).sort((a, b) => b.kg - a.kg);
  const say = (l: 'de' | 'en') => list.map((x) => `${x.name[l]}: ${cent(x.kg)[l]} kg`).join('; ');
  return {
    question: txt('Was spart bei durchschnittlicher Ausstattung am meisten CO₂ im Jahr?', 'With average equipment, what saves the most CO₂ a year?'),
    ...choice(
      list.map((x) => x.name),
      rand,
    ),
    solution: txt(`${say('de')}.`, `${say('en')}.`),
  };
}

const MAKERS: readonly Maker[] = [fact(IDEAS), kindEnergy, kindMix, kindSpread, kindData, fact(HABITS), kindYearly, kindLonger, kindEven, fact(SOURCES), kindStandby, kindBest];
/** Aufgabe Nr. n (ab 1): Arten 1–6 Grundniveau, 7–12 erhöhtes Niveau, dann von vorn. */
export function makeTask(n: number): Task {
  const k = Math.max(1, Math.floor(n));
  const kind = ((k - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(k * 7919 + 13);
  return { n: k, kind, level: kind <= BASIC ? 'basic' : 'advanced', figure: null, options: null, ...MAKERS[kind - 1]!(rand, Math.floor((k - 1) / TASK_COUNT)) };
}

/* ---------------- Prüfen ---------------- */
export type Verdict = 'ok' | 'wrong' | 'invalid';
export function checkTask(task: Task, answer: string): Verdict {
  answer = joinThousands(answer, task.answer);
  const raw = answer.trim();
  if (!/^\d+$/.test(raw)) return 'invalid';
  const n = Number(raw);
  if (task.options) return n < 1 || n > task.options.length ? 'invalid' : n - 1 === task.answer ? 'ok' : 'wrong';
  return n === task.answer ? 'ok' : 'wrong';
}
