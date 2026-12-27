/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Inhalte wechseln mit der Aufgabennummer (reproduzierbar).
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { basin, growthSystem, run, type Growth } from './model';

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
const pick = <T>(items: readonly T[], rand: Rand): T => items[Math.floor(rand() * items.length)]!;

/* ---------------- Grundniveau ---------------- */
/** Bestand nach einigen Minuten. */
function kindLedger(rand: Rand): Draft {
  const start = between(rand, 3, 9) * 10;
  const zu = between(rand, 2, 12);
  let ab = between(rand, 1, 10);
  if (ab === zu) ab++;
  // Das Becken darf unterwegs nicht leer werden
  const n = Math.min(between(rand, 3, 6), ab > zu ? Math.floor(start / (ab - zu)) : 9);
  const end = basin(start, zu, 'fest', ab, n).at(-1)!.after;
  const d = zu - ab;
  const sign = d < 0 ? '−' : '+';
  return {
    question: txt(
      `In einem Becken sind ${start} l. Zufluss ${zu} l/min, Abfluss ${ab} l/min. Wie viele Liter sind es nach ${n} Minuten?`,
      `A tank holds ${start} l. Inflow ${zu} l/min, outflow ${ab} l/min. How many litres are there after ${n} minutes?`,
    ),
    answer: end,
    solution: txt(
      `Je Minute ${zu} − ${ab} = ${d < 0 ? '−' : ''}${Math.abs(d)} l. ${start} ${sign} ${n} · ${Math.abs(d)} = ${end} l.`,
      `Per minute ${zu} − ${ab} = ${d < 0 ? '−' : ''}${Math.abs(d)} l. ${start} ${sign} ${n} · ${Math.abs(d)} = ${end} l.`,
    ),
  };
}
const STOCKS: readonly Fact[] = [
  {
    q: txt('Du sparst Geld. Was ist der Bestand?', 'You save money. What is the stock?'),
    o: [
      txt('das Geld im Sparschwein', 'the money in the piggy bank'),
      txt('das Taschengeld je Woche', 'the pocket money per week'),
      txt('die Ausgaben je Woche', 'the spending per week'),
      txt('der Preis eines Eises', 'the price of an ice cream'),
    ],
    s: txt('Ein Bestand ist eine Menge zu einem Zeitpunkt. Taschengeld und Ausgaben je Woche sind Flüsse.', 'A stock is an amount at one point in time. Pocket money and spending per week are flows.'),
  },
  {
    q: txt('Was ist ein Fluss im Sinn der Systemdynamik?', 'What is a flow in system dynamics?'),
    o: [
      txt('eine Änderung je Zeiteinheit', 'a change per unit of time'),
      txt('eine Menge zu einem Zeitpunkt', 'an amount at one point in time'),
      txt('die Obergrenze eines Bestands', 'the upper limit of a stock'),
      txt('immer etwas mit Wasser', 'always something with water'),
    ],
    s: txt('Zum Beispiel Liter je Minute oder Geburten je Jahr.', 'For example litres per minute or births per year.'),
  },
  {
    q: txt('Zufluss und Abfluss einer Wanne sind gleich groß. Was passiert mit dem Wasserstand?', 'Inflow and outflow of a tub are equal. What happens to the water level?'),
    o: [txt('Er bleibt gleich.', 'It stays the same.'), txt('Er sinkt auf null.', 'It drops to zero.'), txt('Er steigt langsam.', 'It rises slowly.'), txt('Das Wasser steht still.', 'The water stands still.')],
    s: txt('Es fließt Wasser hindurch, aber genauso viel kommt nach. Das heißt Fließgleichgewicht.', 'Water flows through, but just as much comes in. This is called a steady state.'),
  },
  {
    q: txt('Der Zufluss eines Sees wird kleiner, ist aber noch größer als der Abfluss. Was macht der Wasserstand?', 'The inflow of a lake gets smaller but is still larger than the outflow. What does the water level do?'),
    o: [txt('Er steigt weiter, nur langsamer.', 'It keeps rising, only more slowly.'), txt('Er sinkt.', 'It falls.'), txt('Er bleibt gleich.', 'It stays the same.'), txt('Er steigt schneller.', 'It rises faster.')],
    s: txt('Es zählt der Unterschied: Zufluss minus Abfluss ist noch größer als null.', 'What counts is the difference: inflow minus outflow is still greater than zero.'),
  },
];
/** Steigt, sinkt oder bleibt gleich? */
function kindNet(rand: Rand, round: number): Draft {
  const zu = between(rand, 5, 30);
  const want = round % 3;
  const ab = want === 0 ? zu - between(rand, 1, 4) : want === 1 ? zu + between(rand, 1, 9) : zu;
  const list = [txt('Der Bestand steigt.', 'The stock rises.'), txt('Der Bestand sinkt.', 'The stock falls.'), txt('Der Bestand bleibt gleich.', 'The stock stays the same.')];
  const d = zu - ab;
  return {
    question: txt('Ein Stausee hat diesen Zufluss und diesen Abfluss. Was passiert mit dem Bestand?', 'A reservoir has this inflow and this outflow. What happens to the stock?'),
    figure: [txt(`Zufluss  ${zu} m³/s`, `Inflow   ${zu} m³/s`), txt(`Abfluss  ${ab} m³/s`, `Outflow  ${ab} m³/s`)],
    options: list,
    answer: want,
    solution: txt(`${zu} − ${ab} = ${d < 0 ? '−' : ''}${Math.abs(d)} m³ je Sekunde.`, `${zu} − ${ab} = ${d < 0 ? '−' : ''}${Math.abs(d)} m³ per second.`),
  };
}
/** Anzahl der Rechenschritte. */
function kindSteps(rand: Rand): Draft {
  const dt = pick([2, 4, 5, 10], rand);
  const n = between(rand, 3, 12);
  const t = dt * n;
  return {
    question: txt(
      `Eine Simulation soll ${t} Minuten berechnen. Der Zeitschritt ist ${dt} Minuten. Wie viele Schritte rechnet sie?`,
      `A simulation is to cover ${t} minutes. The time step is ${dt} minutes. How many steps does it calculate?`,
    ),
    answer: n,
    solution: txt(`${t} : ${dt} = ${n} Schritte. Ein kleinerer Zeitschritt braucht mehr Schritte.`, `${t} ÷ ${dt} = ${n} steps. A smaller time step needs more steps.`),
  };
}
/** Ein Schritt mit anteiligem Zufluss. */
function kindPercent(rand: Rand): Draft {
  const p = pick([5, 10, 20, 25, 50], rand);
  const b = between(rand, 2, 9) * 100;
  const f = (b * p) / 100;
  return {
    question: txt(`${b} Kaninchen, der Zuwachs ist jedes Jahr ${p} % vom Bestand. Wie viele sind es nach einem Jahr?`, `${b} rabbits, the increase is ${p} % of the stock every year. How many are there after one year?`),
    answer: b + f,
    solution: txt(`Zuwachs: ${p} % von ${b} = ${f}. ${b} + ${f} = ${b + f}.`, `Increase: ${p} % of ${b} = ${f}. ${b} + ${f} = ${b + f}.`),
  };
}
const LOOPS: readonly Fact[] = [
  {
    q: txt('Ein Thermostat schaltet die Heizung ab, wenn es warm genug ist. Welche Rückkopplung ist das?', 'A thermostat switches the heating off when it is warm enough. Which feedback is this?'),
    o: [txt('ausgleichend (−)', 'balancing (−)'), txt('verstärkend (+)', 'reinforcing (+)'), txt('gar keine', 'none at all'), txt('eine verbotene', 'a forbidden one')],
    s: txt('Je wärmer, desto weniger Heizen: Das bremst und führt zum Zielwert.', 'The warmer, the less heating: this slows down and leads to the target value.'),
  },
  {
    q: txt('Wer ein Gerücht kennt, erzählt es weiter. Welche Rückkopplung wirkt am Anfang?', 'Those who know a rumour pass it on. Which feedback acts at the beginning?'),
    o: [txt('verstärkend (+)', 'reinforcing (+)'), txt('ausgleichend (−)', 'balancing (−)'), txt('gar keine', 'none at all'), txt('erst später eine', 'only one later on')],
    s: txt('Je mehr es wissen, desto mehr erzählen es weiter. Erst wenn es fast alle wissen, wird es langsamer.', 'The more people know, the more pass it on. Only when almost everyone knows does it slow down.'),
  },
  {
    q: txt('Ein Schneeball rollt und wird größer. Je größer er ist, desto mehr Schnee bleibt hängen. Was ist das?', 'A snowball rolls and grows. The bigger it is, the more snow sticks to it. What is this?'),
    o: [txt('eine verstärkende Rückkopplung', 'a reinforcing feedback'), txt('eine ausgleichende Rückkopplung', 'a balancing feedback'), txt('ein fester Zufluss', 'a fixed inflow'), txt('ein Gleichgewicht', 'a balance')],
    s: txt('Der Bestand (Schnee am Ball) vergrößert seinen eigenen Zufluss.', 'The stock (snow on the ball) increases its own inflow.'),
  },
  {
    q: txt('Was bedeutet „positive Rückkopplung“?', 'What does “positive feedback” mean?'),
    o: [
      txt('Eine Änderung verstärkt sich selbst.', 'A change reinforces itself.'),
      txt('Das Ergebnis ist gut.', 'The result is good.'),
      txt('Der Bestand ist größer als null.', 'The stock is greater than zero.'),
      txt('Der Bestand steigt immer.', 'The stock always rises.'),
    ],
    s: txt('„Positiv“ bewertet nichts. Auch ein Verlust kann sich selbst verstärken.', '“Positive” does not judge anything. A loss can reinforce itself too.'),
  },
];

/* ---------------- Erhöhtes Niveau ---------------- */
/** Gleichgewicht bei anteiligem Abfluss. */
function kindBalance(rand: Rand): Draft {
  const p = pick([5, 10, 20, 25], rand);
  const zu = between(rand, 2, 12);
  const b = (zu * 100) / p;
  return {
    question: txt(
      `Zufluss ${zu} l/min. Je Minute fließen ${p} % vom Bestand ab. Bei wie vielen Litern bleibt der Bestand gleich?`,
      `Inflow ${zu} l/min. Every minute ${p} % of the stock flows out. At how many litres does the stock stay the same?`,
    ),
    answer: b,
    solution: txt(`Abfluss = Zufluss: ${p} % von ${b} l sind ${zu} l.`, `Outflow = inflow: ${p} % of ${b} l is ${zu} l.`),
  };
}
/** Zwei Euler-Schritte von Hand. */
function kindEuler(rand: Rand): Draft {
  const [k, dt] = pick(
    [
      [10, 5],
      [5, 10],
      [25, 2],
      [10, 2],
    ] as const,
    rand,
  );
  // Beide Schritte sollen glatt aufgehen
  const gap = k * dt === 50 ? pick([40, 60, 80], rand) : 50;
  const a = gap - (gap * k * dt) / 100;
  const b = a - (a * k * dt) / 100;
  return {
    question: txt(
      `Tee: ${20 + gap} °C, Raum: 20 °C. Je Minute sinkt der Tee um ${k} % vom Abstand zum Raum. Rechne zwei Euler-Schritte mit Δt = ${dt} min. Welche Temperatur ergibt sich?`,
      `Tea: ${20 + gap} °C, room: 20 °C. Every minute the tea drops by ${k} % of the gap to the room. Do two Euler steps with Δt = ${dt} min. Which temperature results?`,
    ),
    answer: 20 + b,
    solution: txt(
      `Je Schritt sinkt der Abstand um ${k} % · ${dt} = ${k * dt} %: ${gap} → ${a} → ${b}. Mit den 20 °C des Raums: ${20 + b} °C.`,
      `Each step the gap drops by ${k} % · ${dt} = ${k * dt} %: ${gap} → ${a} → ${b}. Plus 20 °C: ${20 + b} °C.`,
    ),
  };
}
const TIMES: readonly Fact[] = [
  {
    q: txt('Warum liefert ein großer Zeitschritt beim Euler-Verfahren Fehler?', 'Why does a large time step in the Euler method cause errors?'),
    o: [
      txt('Der Fluss vom Anfang gilt für den ganzen Schritt.', 'The flow from the beginning is used for the whole step.'),
      txt('Der Computer kann große Zahlen nicht rechnen.', 'The computer cannot handle large numbers.'),
      txt('Es wird zu oft gerundet.', 'It rounds too often.'),
      txt('Die Uhr des Computers geht falsch.', 'The clock of the computer is wrong.'),
    ],
    s: txt('In Wirklichkeit ändert sich der Fluss schon während des Schritts.', 'In reality the flow already changes during the step.'),
  },
  {
    q: txt('Du halbierst den Zeitschritt. Was passiert meistens?', 'You halve the time step. What usually happens?'),
    o: [
      txt('Der Fehler wird kleiner, die Rechnung dauert länger.', 'The error gets smaller, the calculation takes longer.'),
      txt('Der Fehler wird größer.', 'The error gets larger.'),
      txt('Es ändert sich nur das Diagramm.', 'Only the chart changes.'),
      txt('Die Rechnung geht schneller.', 'The calculation gets faster.'),
    ],
    s: txt('Doppelt so viele Schritte, beim Euler-Verfahren ungefähr der halbe Fehler.', 'Twice as many steps, with the Euler method roughly half the error.'),
  },
  {
    q: txt('Eine Simulation zeigt: Tee kühlt unter die Raumtemperatur ab. Was ist die wahrscheinlichste Ursache?', 'A simulation shows tea cooling below room temperature. What is the most likely cause?'),
    o: [
      txt('Der Zeitschritt ist zu groß.', 'The time step is too large.'),
      txt('So kühlt Tee wirklich ab.', 'That is how tea really cools.'),
      txt('Der Zeitschritt ist zu klein.', 'The time step is too small.'),
      txt('Die Tasse ist zu groß.', 'The cup is too large.'),
    ],
    s: txt('In einem Schritt wird mehr abgezogen, als an Abstand da ist.', 'One step takes away more than the gap that is there.'),
  },
];
const TYPES: readonly { id: Growth; name: Txt; why: Txt }[] = [
  { id: 'linear', name: txt('linear', 'linear'), why: txt('Der Zuwachs ist immer gleich.', 'The increase is always the same.') },
  { id: 'expo', name: txt('exponentiell', 'exponential'), why: txt('Der Zuwachs wächst im gleichen Verhältnis wie der Bestand.', 'The increase grows in proportion to the stock.') },
  { id: 'beschr', name: txt('beschränkt', 'limited'), why: txt('Der Zuwachs wird von Anfang an kleiner.', 'The increase gets smaller from the start.') },
  { id: 'logi', name: txt('logistisch', 'logistic'), why: txt('Der Zuwachs wird erst größer, dann kleiner.', 'The increase first gets larger, then smaller.') },
];
/** Wachstumsart an einer Wertetabelle erkennen. */
function kindType(rand: Rand, round: number): Draft {
  const t = TYPES[round % TYPES.length]!;
  const start = t.id === 'logi' ? 100 : between(rand, 5, 12) * 20;
  const r = t.id === 'linear' ? between(rand, 3, 9) * 10 : 50;
  const list = run(growthSystem(t.id, start, r, 1000), 1, 8).map(Math.round);
  const at = [0, 2, 4, 6, 8];
  const cell = (x: number) => String(x).padStart(5);
  return {
    question: txt('Welche Art von Wachstum zeigt diese Tabelle?', 'Which kind of growth does this table show?'),
    figure: [txt(`Jahr ${at.map(cell).join('')}`, `Year ${at.map(cell).join('')}`), txt(`Wert ${at.map((i) => cell(list[i]!)).join('')}`, `Value${at.map((i) => cell(list[i]!)).join('')}`)],
    ...choice(
      [t, ...TYPES.filter((x) => x !== t)].map((x) => x.name),
      rand,
    ),
    solution: txt(`${t.why.de} Das ist ${t.name.de}es Wachstum.`, `${t.why.en} That is ${t.name.en} growth.`),
  };
}
/** Zuwachs beim logistischen Wachstum. */
function kindLogistic(rand: Rand): Draft {
  const k = 1000;
  const b = pick([100, 200, 300, 400, 500, 600, 700, 800, 900], rand);
  const p = pick([10, 20, 50], rand);
  const f = Math.round((p / 100) * b * (1 - b / k));
  const free = 100 - (b * 100) / k;
  return {
    question: txt(
      `Teich mit Platz für ${k} Fische, darin sind ${b}. Zuwachs je Monat: ${p} % vom Bestand mal freier Anteil. Wie viele Fische kommen im nächsten Monat dazu?`,
      `A pond has room for ${k} fish and holds ${b}. Increase per month: ${p} % of the stock times the free share. How many fish are added in the next month?`,
    ),
    answer: f,
    solution: txt(`${p} % von ${b} = ${(p * b) / 100}. Frei sind ${free} %. ${(p * b) / 100} · ${free} % = ${f}.`, `${p} % of ${b} = ${(p * b) / 100}. Free: ${free} %. ${(p * b) / 100} · ${free} % = ${f}.`),
  };
}
const MODELS: readonly Fact[] = [
  {
    q: txt('Ein Modell sagt: Die Seerosen bedecken bald die ganze Erde. Was ist falsch?', 'A model says: the water lilies will soon cover the whole Earth. What is wrong?'),
    o: [
      txt('Im Modell fehlt eine Grenze.', 'The model lacks a limit.'),
      txt('Der Computer hat sich verrechnet.', 'The computer miscalculated.'),
      txt('Seerosen wachsen gar nicht.', 'Water lilies do not grow at all.'),
      txt('Der Zeitschritt ist zu klein.', 'The time step is too small.'),
    ],
    s: txt('Der Teich ist begrenzt. Exponentielles Wachstum gilt nur, solange viel Platz ist.', 'The pond is limited. Exponential growth only holds while there is plenty of room.'),
  },
  {
    q: txt('Beim logistischen Wachstum: Wann ist der Zuwachs am größten?', 'In logistic growth: when is the increase largest?'),
    o: [txt('etwa bei der halben Grenze', 'at about half the limit'), txt('ganz am Anfang', 'at the very beginning'), txt('kurz vor der Grenze', 'just before the limit'), txt('Er ist immer gleich.', 'It is always the same.')],
    s: txt('Dort sind viele da, die sich vermehren, und es ist noch viel Platz.', 'There are many that multiply, and there is still a lot of room.'),
  },
  {
    q: txt('Dein Modell passt genau zu den Messwerten. Was folgt daraus?', 'Your model fits the data exactly. What follows from that?'),
    o: [
      txt('Es ist brauchbar, aber nicht bewiesen.', 'It is useful, but not proven.'),
      txt('Es stimmt für alle Zeiten.', 'It is true for all time.'),
      txt('Weitere Messungen sind unnötig.', 'Further measurements are unnecessary.'),
      txt('Die Messwerte sind falsch.', 'The data are wrong.'),
    ],
    s: txt('Auch andere Modelle können passen. Außerhalb der gemessenen Zeit kann es versagen.', 'Other models may fit too. Outside the measured time it can fail.'),
  },
  {
    q: txt('Du verdoppelst im logistischen Modell nur die Rate. Was ändert sich?', 'In the logistic model you double only the rate. What changes?'),
    o: [txt('Die Grenze wird früher erreicht.', 'The limit is reached earlier.'), txt('Die Grenze verdoppelt sich.', 'The limit doubles.'), txt('Der Startwert verdoppelt sich.', 'The start value doubles.'), txt('Nichts.', 'Nothing.')],
    s: txt('Die Rate bestimmt das Tempo, die Grenze bestimmt das Ziel.', 'The rate sets the pace, the limit sets the goal.'),
  },
];

const MAKERS: readonly Maker[] = [kindLedger, fact(STOCKS), kindNet, kindSteps, kindPercent, fact(LOOPS), kindBalance, kindEuler, fact(TIMES), kindType, kindLogistic, fact(MODELS)];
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
