/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Inhalte wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { hysteresis } from './levels';
import { BATTERY } from './iot';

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
const times = (n: number): string => (n === 1 ? 'once' : `${n} times`);
const same = (s: string): Txt => txt(s, s);
const between = (rand: Rand, a: number, b: number): number => a + Math.floor(rand() * (b - a + 1));
const pick = <T>(list: readonly T[], rand: Rand): T => list[between(rand, 0, list.length - 1)]!;

/* ---------------- Grundniveau ---------------- */
const PARTS: readonly Fact[] = [
  {
    q: txt('Welches Bauteil ist ein Sensor?', 'Which part is a sensor?'),
    o: [txt('Temperaturfühler', 'temperature probe'), txt('Motor', 'motor'), txt('LED', 'LED'), txt('Lautsprecher', 'loudspeaker')],
    s: txt('Ein Sensor misst etwas und liefert eine Eingabe. Motor, LED und Lautsprecher tun etwas: Sie sind Aktoren.', 'A sensor measures something and gives an input. Motor, LED and loudspeaker do something: they are actuators.'),
  },
  {
    q: txt('Eine Lampe geht an, wenn sich jemand bewegt. Was ist hier die Ausgabe?', 'A lamp goes on when someone moves. What is the output here?'),
    o: [txt('das Licht der Lampe', 'the light of the lamp'), txt('die Bewegung', 'the movement'), txt('der Vergleich im Programm', 'the comparison in the program'), txt('der Bewegungsmelder', 'the motion detector')],
    s: txt('Eingabe ist die Bewegung, verarbeitet wird im Controller, Ausgabe ist das Licht.', 'The input is the movement, the controller processes it, the output is the light.'),
  },
  {
    q: txt('Warum steht in vielen Controller-Programmen „while True“?', 'Why do many controller programs contain “while True”?'),
    o: [
      txt('Das Gerät soll seine Eingänge immer wieder abfragen.', 'The device should keep asking its inputs.'),
      txt('Das Programm läuft dann nur ein einziges Mal.', 'Then the program runs only a single time.'),
      txt('Der Controller prüft damit, ob das Programm stimmt.', 'The controller uses it to check whether the program is right.'),
      txt('Damit wird der Speicher gelöscht.', 'It clears the memory.'),
    ],
    s: txt('Ohne Schleife prüft das Programm den Sensor einmal und ist dann zu Ende.', 'Without a loop the program checks the sensor once and then ends.'),
  },
];
export const countPresses = (loops: readonly boolean[], step: number): number => loops.filter(Boolean).length * step;
function kindCounter(rand: Rand): Draft {
  const start = between(rand, 0, 5);
  const step = between(rand, 1, 3);
  const loops = Array.from({ length: 6 }, () => rand() < 0.5);
  const n = loops.filter(Boolean).length;
  const end = start + countPresses(loops, step);
  const row = (l: 'de' | 'en') => loops.map((x) => (x ? (l === 'de' ? 'ja' : 'yes') : l === 'de' ? 'nein' : 'no')).join(' ');
  return {
    question: txt(
      'Das Programm läuft sechsmal durch die Schleife. Unten steht, ob Taster A dabei gedrückt war. Welchen Wert hat count am Ende?',
      'The program goes through the loop six times. Below you see whether button A was pressed. What is the value of count at the end?',
    ),
    figure: [`count = ${start}`, 'while True:', '    if button_a():', `        count = count + ${step}`, '    wait(1)', '', txt(row('de'), row('en'))],
    answer: end,
    solution: txt(`Taster A war ${n}-mal gedrückt: ${start} + ${n} · ${step} = ${end}.`, `Button A was pressed ${times(n)}: ${start} + ${n} · ${step} = ${end}.`),
  };
}
function kindThreshold(rand: Rand, round: number): Draft {
  const limit = between(rand, 20, 28);
  const temp = limit + [0, 1, -1, 3, -4][round % 5]!;
  const [hot, cold] = [pick([100, 80, 60], rand), pick([0, 10, 20], rand)];
  const on = temp > limit;
  return {
    question: txt(`Der Sensor misst ${temp} °C. Mit wie viel Prozent läuft der Motor?`, `The sensor measures ${temp} °C. At what percentage does the motor run?`),
    figure: [`if temperature() > ${limit}:`, `    motor(${hot})`, 'else:', `    motor(${cold})`],
    answer: on ? hot : cold,
    solution: on
      ? txt(`${temp} ist größer als ${limit}, also ${hot} %.`, `${temp} is greater than ${limit}, so ${hot}%.`)
      : temp === limit
        ? txt(`${temp} ist nicht größer als ${limit}, sondern gleich. Es gilt der else-Teil: ${cold} %.`, `${temp} is not greater than ${limit} but equal. The else part applies: ${cold}%.`)
        : txt(`${temp} ist nicht größer als ${limit}. Es gilt der else-Teil: ${cold} %.`, `${temp} is not greater than ${limit}. The else part applies: ${cold}%.`),
  };
}
function kindReadings(rand: Rand, round: number): Draft {
  const every = pick([5, 10, 15, 20, 30], rand);
  const hours = between(rand, 2, 6);
  const gaps = (hours * 60) / every;
  const n = gaps + 1;
  return round % 2 === 0
    ? {
        question: txt(
          `Ein Controller misst ${hours} Stunden lang alle ${every} Minuten, auch ganz am Anfang und ganz am Ende. Wie viele Messwerte stehen in der Liste?`,
          `A controller takes a reading every ${every} minutes for ${hours} hours, also at the very start and the very end. How many readings are in the list?`,
        ),
        answer: n,
        solution: txt(`${hours * 60} : ${every} = ${gaps} Abstände, dazu der Wert am Anfang: ${n}.`, `${hours * 60} ÷ ${every} = ${gaps} gaps, plus the reading at the start: ${n}.`),
      }
    : {
        question: txt(
          `In der Liste stehen ${n} Messwerte. Zwischen zwei Messungen lagen immer ${every} Minuten. Wie viele Minuten dauerte die Messreihe?`,
          `The list holds ${n} readings. There were always ${every} minutes between two readings. How many minutes did the series take?`,
        ),
        answer: gaps * every,
        solution: txt(`${n} Werte haben ${gaps} Abstände: ${gaps} · ${every} = ${gaps * every} Minuten.`, `${n} readings have ${gaps} gaps: ${gaps} · ${every} = ${gaps * every} minutes.`),
      };
}
const LOOPS: readonly Fact[] = [
  {
    q: txt('Welches Gerät regelt, statt nur zu steuern?', 'Which device uses a closed loop instead of just following a plan?'),
    o: [
      txt('Kühlschrank: Er kühlt, bis die gemessene Temperatur stimmt.', 'Fridge: it cools until the measured temperature is right.'),
      txt('Toaster mit Zeitschalter: Er toastet zwei Minuten.', 'Toaster with a timer: it toasts for two minutes.'),
      txt('Treppenlicht: Es bleibt nach dem Drücken drei Minuten an.', 'Stairway light: it stays on for three minutes after pressing.'),
      txt('Wecker: Er klingelt um sieben Uhr.', 'Alarm clock: it rings at seven.'),
    ],
    s: txt('Der Kühlschrank misst sein eigenes Ergebnis und gleicht es aus. Die anderen folgen nur der Zeit.', 'The fridge measures its own result and corrects it. The others only follow the time.'),
  },
  {
    q: txt('Was fehlt einer reinen Steuerung?', 'What does a pure open loop lack?'),
    o: [txt('die Rückmeldung, ob das Ergebnis stimmt', 'the feedback whether the result is right'), txt('ein Programm', 'a program'), txt('elektrischer Strom', 'electric current'), txt('ein Aktor', 'an actuator')],
    s: txt('Beim Regeln geht der Messwert zurück zum Vergleich. Darum gleicht eine Regelung Störungen aus.', 'In a closed loop the reading goes back to the comparison. That is why it corrects disturbances.'),
  },
  {
    q: txt('Ein Lüfter schaltet bei genau 25 °C ständig ein und aus. Was hilft?', 'A fan keeps switching on and off at exactly 25 °C. What helps?'),
    o: [
      txt('zwei Schwellen: an über 26 °C, aus unter 24 °C', 'two thresholds: on above 26 °C, off below 24 °C'),
      txt('ein zweiter Lüfter', 'a second fan'),
      txt('den Sensor noch öfter abfragen', 'asking the sensor even more often'),
      txt('den Lüfter umdrehen', 'turning the fan round'),
    ],
    s: txt('Zwischen den Schwellen bleibt alles, wie es ist. Kleine Schwankungen lösen dann nichts mehr aus.', 'Between the thresholds everything stays as it is. Small changes then no longer trigger anything.'),
  },
];
const cells = (x: number, y: number): string[] => Array.from({ length: 5 }, (_, j) => Array.from({ length: 5 }, (_, i) => (i === x && j === y ? '#' : '.')).join(' '));
function kindLed(rand: Rand): Draft {
  let x = between(rand, 0, 4);
  const y = between(rand, 0, 4);
  if (x === y) x = (x + 1) % 5;
  // Vertauscht, ab 1 gezählt, gespiegelt; gleiche Befehle nur einmal
  const wrong: [number, number][] = [
    [x, y],
    [y, x],
    [x + 1, y + 1],
    [4 - x, 4 - y],
    [(x + 2) % 5, y],
    [x, (y + 2) % 5],
  ];
  const list = [...new Set(wrong.map(([a, b]) => `led(${a}, ${b})`))].slice(0, 4).map(same);
  return {
    question: txt('x zählt nach rechts, y nach unten, beide beginnen bei 0. Welcher Befehl schaltet diese LED ein?', 'x counts to the right, y counts down, both start at 0. Which command switches on this LED?'),
    figure: cells(x, y),
    ...choice(list, rand),
    solution: txt(`Spalte ${x}, Zeile ${y}: led(${x}, ${y}). Das Zählen beginnt bei 0.`, `Column ${x}, row ${y}: led(${x}, ${y}). Counting starts at 0.`),
  };
}

/* ---------------- Erhöhtes Niveau ---------------- */
/** Zahl des Wandlers: Bereich in 2^bits gleiche Stufen geteilt. */
export const convert = (value: number, range: number, bits: number): number => Math.min(2 ** bits - 1, Math.floor((value * 2 ** bits) / range));
function kindConvert(rand: Rand, round: number): Draft {
  const bits = between(rand, 2, 5);
  const levels = 2 ** bits;
  if (round % 2 === 0) {
    const value = between(rand, 1, 7);
    const n = convert(value, 8, bits);
    return {
      question: txt(
        `Ein Wandler teilt den Bereich 0 bis 8 V in ${levels} gleich breite Stufen (${bits} Bit), die Zahlen beginnen bei 0. Welche Zahl gehört zu ${value} V?`,
        `A converter splits the range 0 to 8 V into ${levels} equal steps (${bits} bits), the numbers start at 0. Which number belongs to ${value} V?`,
      ),
      answer: n,
      solution: txt(`${value} : 8 · ${levels} = ${(value * levels) / 8}`.replace('.', ',') + `, abgerundet ${n}.`, `${value} ÷ 8 · ${levels} = ${(value * levels) / 8}, rounded down ${n}.`),
    };
  }
  return {
    question: txt(`Ein Wandler hat ${bits + 3} Bit. Welche Zahl ist die größte, die er liefern kann?`, `A converter has ${bits + 3} bits. What is the largest number it can give?`),
    answer: levels * 8 - 1,
    solution: txt(`2 hoch ${bits + 3} = ${levels * 8} Zahlen, von 0 bis ${levels * 8 - 1}.`, `2 to the power of ${bits + 3} = ${levels * 8} numbers, from 0 to ${levels * 8 - 1}.`),
  };
}
function kindDuty(rand: Rand, round: number): Draft {
  const period = pick([10, 20, 50], rand);
  const duty = 10 * between(rand, 1, 9);
  const on = (period * duty) / 100;
  if (round % 2 === 0)
    return {
      question: txt(
        `Ein Puls mit Pause dauert ${period} ms. Davon ist der Ausgang ${on} ms an. Wie viel Prozent der Zeit ist die LED an?`,
        `A pulse with its pause takes ${period} ms. The output is on for ${on} ms of that. What percentage of the time is the LED on?`,
      ),
      answer: duty,
      solution: txt(`${on} : ${period} = ${duty} %`, `${on} ÷ ${period} = ${duty}%`),
    };
  return {
    question: txt(
      `Die LED soll ${duty} % der Zeit an sein. Ein Puls mit Pause dauert ${period} ms. Wie viele Millisekunden ist der Ausgang je Puls an?`,
      `The LED should be on ${duty}% of the time. A pulse with its pause takes ${period} ms. For how many milliseconds per pulse is the output on?`,
    ),
    answer: on,
    solution: txt(`${duty} % von ${period} ms sind ${on} ms.`, `${duty}% of ${period} ms is ${on} ms.`),
  };
}
function kindHysteresis(rand: Rand): Draft {
  let temps: number[];
  let on: boolean[];
  // Der Motor soll in der Reihe mindestens einmal an- und einmal ausgehen
  do {
    temps = Array.from({ length: 7 }, () => between(rand, 22, 28));
    on = hysteresis(temps, 24, 26);
  } while (!on.includes(true) || !on.slice(on.indexOf(true)).includes(false));
  const n = on.filter(Boolean).length;
  const row = (l: 'de' | 'en') => on.map((x) => (x ? (l === 'de' ? 'an' : 'on') : l === 'de' ? 'aus' : 'off')).join(', ');
  return {
    question: txt(
      'Der Motor ist am Anfang aus. Er geht über 26 °C an und unter 24 °C aus. Bei wie vielen dieser Messwerte läuft er danach?',
      'The motor is off at first. It goes on above 26 °C and off below 24 °C. After how many of these readings is it running?',
    ),
    figure: [temps.join('  ')],
    answer: n,
    solution: txt(`${row('de')}. Zwischen 24 und 26 bleibt alles, wie es war. Er läuft ${n}-mal.`, `${row('en')}. Between 24 and 26 everything stays as it was. It runs ${times(n)}.`),
  };
}
function kindList(rand: Rand, round: number): Draft {
  const values = Array.from({ length: 6 }, () => between(rand, 15, 29));
  const limit = between(rand, 18, 25);
  const figure = [`t = [${values.join(', ')}]`, `n = ${round % 3 === 1 ? 't[0]' : '0'}`, 'for x in t:'];
  if (round % 3 === 0) {
    const n = values.filter((x) => x > limit).length;
    return {
      question: txt('Welchen Wert hat n am Ende?', 'What is the value of n at the end?'),
      figure: [...figure, `    if x > ${limit}:`, '        n = n + 1'],
      answer: n,
      solution: txt(`Gezählt werden die Werte über ${limit}. ${n === 1 ? 'Das ist einer' : `Das sind ${n}`}.`, `The values above ${limit} are counted. There ${n === 1 ? 'is 1' : `are ${n}`}.`),
    };
  }
  if (round % 3 === 1) {
    const n = Math.min(...values);
    return {
      question: txt('Welchen Wert hat n am Ende?', 'What is the value of n at the end?'),
      figure: [...figure, '    if x < n:', '        n = x'],
      answer: n,
      solution: txt(`Das Programm merkt sich immer den bisher kleinsten Wert: ${n}.`, `The program always remembers the smallest value so far: ${n}.`),
    };
  }
  const n = values.reduce((a, b) => a + b, 0);
  return {
    question: txt('Welchen Wert hat n am Ende?', 'What is the value of n at the end?'),
    figure: [...figure, '    n = n + x'],
    answer: n,
    solution: txt(`Alle Werte werden addiert: ${values.join(' + ')} = ${n}. Geteilt durch 6 wäre es der Mittelwert.`, `All values are added: ${values.join(' + ')} = ${n}. Divided by 6 it would be the mean.`),
  };
}
function kindBattery(rand: Rand, round: number): Draft {
  if (round % 2 === 0) {
    const use = pick([2, 4, 5, 8, 10, 20], rand);
    return {
      question: txt(
        `Die Batterie eines Sensors hat ${BATTERY} mAh. Das Gerät braucht ${use} mAh am Tag. Wie viele Tage hält sie?`,
        `The battery of a sensor has ${BATTERY} mAh. The device needs ${use} mAh a day. For how many days does it last?`,
      ),
      answer: BATTERY / use,
      solution: txt(`${BATTERY} : ${use} = ${BATTERY / use} Tage`, `${BATTERY} ÷ ${use} = ${BATTERY / use} days`),
    };
  }
  const every = pick([5, 10, 15, 30], rand);
  const bytes = pick([50, 100, 200], rand);
  const n = (24 * 60) / every;
  return {
    question: txt(
      `Ein Sensor sendet alle ${every} Minuten eine Nachricht mit ${bytes} Byte, Tag und Nacht. Wie viele Byte sind das an einem Tag?`,
      `A sensor sends a message of ${bytes} bytes every ${every} minutes, day and night. How many bytes is that in one day?`,
    ),
    answer: n * bytes,
    solution: txt(`1440 : ${every} = ${n} Nachrichten, ${n} · ${bytes} = ${n * bytes} Byte.`, `1440 ÷ ${every} = ${n} messages, ${n} · ${bytes} = ${n * bytes} bytes.`),
  };
}
const THINGS: readonly Fact[] = [
  {
    q: txt(
      'Eine Heizung wird über einen Server im Internet geschaltet. Das Internet fällt aus. Was wäre die sicherste Bauweise?',
      'A heating system is switched by a server on the internet. The internet fails. What would be the safest design?',
    ),
    o: [
      txt('Der Controller regelt vor Ort weiter und meldet sich später.', 'The controller keeps regulating on site and reports later.'),
      txt('Die Heizung bleibt so lange immer an.', 'The heating stays on all the time until then.'),
      txt('Der Sensor sendet einfach doppelt so oft.', 'The sensor simply sends twice as often.'),
      txt('Alle Messwerte werden gelöscht.', 'All readings are deleted.'),
    ],
    s: txt('Wichtige Entscheidungen gehören ins Gerät. Die Verbindung ist dann nur ein Zusatz.', 'Important decisions belong in the device. The connection is then only an extra.'),
  },
  {
    q: txt('Ein Stromzähler meldet jede Minute den Verbrauch. Warum ist das für den Datenschutz heikel?', 'An electricity meter reports the consumption every minute. Why is this sensitive for privacy?'),
    o: [
      txt('Man kann ablesen, wann jemand zu Hause ist und was er tut.', 'One can tell when someone is at home and what they are doing.'),
      txt('Zahlen sind immer geheim.', 'Numbers are always secret.'),
      txt('Der Zähler misst dadurch falsch.', 'It makes the meter measure wrongly.'),
      txt('Der Strom wird davon teurer.', 'It makes electricity more expensive.'),
    ],
    s: txt('Seltene oder zusammengefasste Werte genügen oft und verraten weniger.', 'Rare or summarised values are often enough and tell less.'),
  },
  {
    q: txt('Eine Kamera im Heimnetz hat noch das Passwort aus der Anleitung. Was ist das größte Problem?', 'A camera in the home network still has the password from the manual. What is the biggest problem?'),
    o: [
      txt('Fremde können sich anmelden und die Kamera benutzen.', 'Strangers can log in and use the camera.'),
      txt('Das Bild wird unscharf.', 'The picture becomes blurred.'),
      txt('Die Kamera braucht mehr Strom.', 'The camera needs more power.'),
      txt('Die Anleitung wird ungültig.', 'The manual becomes invalid.'),
    ],
    s: txt('Voreingestellte Passwörter sind bekannt. Ändere sie sofort und spiele Aktualisierungen ein.', 'Default passwords are known. Change them at once and install updates.'),
  },
];
const MAKERS: readonly Maker[] = [fact(PARTS), kindCounter, kindThreshold, kindReadings, fact(LOOPS), kindLed, kindConvert, kindDuty, kindHysteresis, kindList, kindBattery, fact(THINGS)];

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
