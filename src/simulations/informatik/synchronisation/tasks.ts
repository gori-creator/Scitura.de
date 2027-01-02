/**
 * Übungsaufgaben: 12 Arten, 1 bis 6 auf dem Grundniveau, 7 bis 12 auf erhöhtem
 * Niveau. Die Werte wechseln mit der Aufgabennummer (reproduzierbar); alle
 * Lösungen werden aus dem Modell berechnet.
 */
import { seededRandom } from '../../../sim-core';
import { count } from '../../../sim-core/info';
import {
  ACCOUNT_CASES,
  amdahlTime,
  binomial,
  brokenBy,
  canStillDeadlock,
  correctResult,
  deadlockMachine,
  isDeadlock,
  lockMachine,
  lossOf,
  raceMachine,
  runSchedule,
  simulateBuffer,
  simulatePark,
  step,
  type Case,
  type Condition,
  type Remedy,
} from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });
const both = (f: (l: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));
/** Zahl mit Dezimalkomma (deutsch) und echtem Minuszeichen. */
export const num = (x: number): Txt => {
  const s = String(Math.round(x * 100) / 100).replace('-', '−');
  return txt(s.replace('.', ','), s);
};
export const letters = (schedule: string): string => schedule.toUpperCase().split('').join(' ');

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Programmzeilen oder Angaben, die in Festbreitenschrift stehen. */
  code: Txt[];
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  photo: ImageKey;
}

type Rand = () => number;
const int = (rand: Rand, lo: number, hi: number): number => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T>(list: readonly T[], rand: Rand): T => list[Math.floor(rand() * list.length)]!;

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}
type Body = Omit<Task, 'n' | 'kind' | 'level'>;

/** Zufällige Verzahnung von je drei Schritten; `onlyBad` erlaubt nur falsche Ergebnisse. */
function randomSchedule(rand: Rand, na = 3, nb = 3): string {
  return shuffle([...'a'.repeat(na), ...'b'.repeat(nb)], rand).join('');
}

function accountCase(rand: Rand): Case {
  const base = pick(ACCOUNT_CASES, rand);
  const start = pick([50, 100, 200, 500], rand);
  return { ...base, start };
}
const program = (l: 'de' | 'en', name: string, n: number): string => {
  const [old, account] = l === 'de' ? ['alt', 'konto'] : ['old', 'balance'];
  return `${name}: ${old} = ${account}; ${old} = ${old} ${n < 0 ? '−' : '+'} ${num(Math.abs(n))[l]}; ${account} = ${old}`;
};
const accountCode = (c: Case): Txt[] => [
  both((l) => `${l === 'de' ? 'konto' : 'balance'} = ${num(c.start)[l]}`),
  both((l) => program(l, 'A', c.a)),
  both((l) => program(l, 'B', c.b)),
];

interface Fact {
  q: Txt;
  /** Die erste Antwort ist die richtige. */
  items: readonly [Txt, Txt, Txt];
  why: Txt;
}

const FACTS: readonly Fact[] = [
  {
    q: txt('Was ist ein kritischer Abschnitt?', 'What is a critical section?'),
    items: [
      txt('Ein Programmteil, der gemeinsame Daten ändert und von nur einem Thread zugleich ausgeführt werden darf.', 'A part of a program that changes shared data and may be run by only one thread at a time.'),
      txt('Ein Programmteil, der besonders lange rechnet.', 'A part of a program that computes for a very long time.'),
      txt('Ein Programmteil, der oft abstürzt.', 'A part of a program that often crashes.'),
    ],
    why: txt('Entscheidend ist der gemeinsame Zugriff, nicht die Dauer.', 'What matters is the shared access, not the duration.'),
  },
  {
    q: txt('Was garantiert gegenseitiger Ausschluss?', 'What does mutual exclusion guarantee?'),
    items: [
      txt('Höchstens ein Thread ist gleichzeitig im kritischen Abschnitt.', 'At most one thread is in the critical section at a time.'),
      txt('Alle Threads laufen gleich schnell.', 'All threads run at the same speed.'),
      txt('Die Threads starten immer in derselben Reihenfolge.', 'The threads always start in the same order.'),
    ],
    why: txt('Die Reihenfolge der Threads bleibt offen; nur das Gleichzeitige ist ausgeschlossen.', 'The order of the threads stays open; only being inside at the same time is ruled out.'),
  },
  {
    q: txt('Zwei Threads wechseln sich auf einem einzigen Rechenkern ab. Was trifft zu?', 'Two threads take turns on a single core. Which is true?'),
    items: [
      txt('Sie laufen nebenläufig, aber nicht parallel.', 'They run concurrently but not in parallel.'),
      txt('Sie laufen parallel.', 'They run in parallel.'),
      txt('Sie können nie dieselben Daten stören.', 'They can never disturb the same data.'),
    ],
    why: txt('Auch beim Abwechseln kann der Wechsel mitten in einer Änderung kommen.', 'Even when taking turns, a switch can happen in the middle of a change.'),
  },
  {
    q: txt('Was ist ein Monitor?', 'What is a monitor?'),
    items: [
      txt('Ein Objekt, in dessen Methoden immer nur ein Thread zugleich ist.', 'An object whose methods only one thread can be in at a time.'),
      txt('Ein Programm, das Threads auf dem Bildschirm anzeigt.', 'A program that shows threads on the screen.'),
      txt('Ein Zähler für die Zahl der Threads.', 'A counter for the number of threads.'),
    ],
    why: txt('Der Monitor bringt die Sperre mit: Die Daten liegen innen, Zugriff nur über seine Methoden.', 'The monitor brings the lock with it: the data are inside, access only through its methods.'),
  },
  {
    q: txt('Ein Semaphor hat den Wert 0. Was passiert bei P?', 'A semaphore has the value 0. What happens on P?'),
    items: [txt('Der Thread wartet, bis ein anderer V ausführt.', 'The thread waits until another one performs V.'), txt('Der Wert wird −1 und der Thread läuft weiter.', 'The value becomes −1 and the thread goes on.'), txt('Das Programm bricht ab.', 'The program stops.')],
    why: txt('In dieser Simulation wird der Wert nie negativ; Wartende stehen in einer Schlange.', 'In this simulation the value never becomes negative; waiting threads stand in a queue.'),
  },
];

const PROGRAM_PAIRS: readonly { remedy: Remedy; prefix: string }[] = [
  { remedy: 'keine', prefix: 'ab' },
  { remedy: 'keine', prefix: 'a' },
  { remedy: 'ordnung', prefix: 'ab' },
  { remedy: 'keine', prefix: 'aaab' },
  { remedy: 'alles', prefix: 'a' },
  { remedy: 'keine', prefix: 'aab' },
  { remedy: 'ordnung', prefix: 'a' },
  { remedy: 'keine', prefix: 'ba' },
  { remedy: 'alles', prefix: '' },
];

export const programLines = (remedy: Remedy): Txt[] => {
  const line = (name: string, first: string, second: string) => both((l) => `${name}: lock(${first}); lock(${second}); ${l === 'de' ? 'arbeiten' : 'work'}; unlock(${second}); unlock(${first})`);
  if (remedy === 'alles') return [both((l) => `A: lock(D, S); ${l === 'de' ? 'arbeiten' : 'work'}; unlock(S); unlock(D)`), both((l) => `B: lock(D, S); ${l === 'de' ? 'arbeiten' : 'work'}; unlock(S); unlock(D)`)];
  return [line('A', 'D', 'S'), remedy === 'ordnung' ? line('B', 'D', 'S') : line('B', 'S', 'D')];
};

const CONDITION_TEXT: Record<Condition, Txt> = {
  ausschluss: txt('Gegenseitiger Ausschluss', 'Mutual exclusion'),
  halten: txt('Halten und Warten', 'Hold and wait'),
  entzug: txt('Kein Entzug', 'No preemption'),
  kreis: txt('Kreisförmiges Warten', 'Circular wait'),
};
export const conditionText = (c: Condition): Txt => CONDITION_TEXT[c];

function body(kind: number, rand: Rand, round: number): Body {
  switch (kind) {
    case 0: {
      const c = accountCase(rand);
      const s = randomSchedule(rand);
      const shared = runSchedule(raceMachine(c), s).state.shared;
      return {
        question: both((l) => (l === 'de' ? `Die Schritte laufen in dieser Reihenfolge ab: ${letters(s)}. Welchen Wert hat konto am Ende?` : `The steps run in this order: ${letters(s)}. What value does balance have at the end?`)),
        code: accountCode(c),
        options: null,
        answer: shared,
        solution: both((l) =>
          l === 'de'
            ? `Am Ende ist konto = ${num(shared).de}. Richtig wäre ${num(correctResult(c)).de}; jeder Thread schreibt das, was er selbst zuvor gelesen und verändert hat.`
            : `At the end balance = ${num(shared).en}. Correct would be ${num(correctResult(c)).en}; each thread writes what it read and changed itself.`,
        ),
        photo: 'sparschwein',
      };
    }
    case 1: {
      const c = accountCase(rand);
      // Die drei Fälle sollen abwechselnd vorkommen
      const target = (['keine', 'a', 'b'] as const)[round % 3]!;
      let s = randomSchedule(rand);
      for (let i = 0; i < 200 && lossOf(c, s) !== target; i++) s = randomSchedule(rand);
      const shared = runSchedule(raceMachine(c), s).state.shared;
      const lost = lossOf(c, s);
      const options = [txt('Keine Buchung geht verloren.', 'No booking is lost.'), txt('Die Buchung von A geht verloren.', 'A’s booking is lost.'), txt('Die Buchung von B geht verloren.', 'B’s booking is lost.')];
      return {
        question: both((l) => (l === 'de' ? `Reihenfolge der Schritte: ${letters(s)}. Was passiert mit den Buchungen?` : `Order of the steps: ${letters(s)}. What happens to the bookings?`)),
        code: accountCode(c),
        options,
        answer: ['keine', 'a', 'b'].indexOf(lost),
        solution: both((l) =>
          l === 'de'
            ? lost === 'keine'
              ? `Ein Thread ist ganz fertig, bevor der andere liest: konto = ${num(shared).de}.`
              : `Beide lesen, bevor einer schreibt. Wer zuletzt schreibt, gewinnt: konto = ${num(shared).de}, die andere Buchung fehlt.`
            : lost === 'keine'
              ? `One thread is completely done before the other reads: balance = ${num(shared).en}.`
              : `Both read before either writes. The last writer wins: balance = ${num(shared).en}, the other booking is missing.`,
        ),
        photo: 'kontoauszug',
      };
    }
    case 2: {
      const c = ACCOUNT_CASES[0]!;
      const m = lockMachine(c, 'ganz');
      const prefixes = ['aa', 'ab', 'abba', 'aaaaaa', 'abab', 'aaab'];
      const prefix = prefixes[round % prefixes.length]!;
      const state = runSchedule(m, prefix).state;
      const can = [step(m, state, 0) !== null, step(m, state, 1) !== null];
      const options = [txt('nur A', 'only A'), txt('nur B', 'only B'), txt('A und B', 'A and B')];
      const answer = can[0] && can[1] ? 2 : can[0] ? 0 : 1;
      const shown = txt(letters(prefix), letters(prefix));
      return {
        question: both((l) =>
          l === 'de'
            ? `Jeder Thread führt aus: holen, lock(S), lesen, rechnen, schreiben, unlock(S). Bisherige Versuche: ${shown.de}. Wer kann jetzt einen Schritt machen?`
            : `Each thread runs: fetch, lock(S), read, calculate, write, unlock(S). Attempts so far: ${shown.en}. Who can take a step now?`,
        ),
        code: [both(() => `A: … lock(S) … unlock(S)`), both(() => `B: … lock(S) … unlock(S)`)],
        options,
        answer,
        solution: both((l) =>
          l === 'de'
            ? `Wer lock(S) ausführen will, während der andere die Sperre hält, muss warten. Ein fertiger Thread macht keine Schritte mehr. Jetzt: ${options[answer]!.de}.`
            : `A thread that wants lock(S) while the other holds it has to wait. A finished thread takes no more steps. Now: ${options[answer]!.en}.`,
        ),
        photo: 'tuer',
      };
    }
    case 3: {
      const places = int(rand, 2, 5);
      let events = '';
      let inside = 0;
      const length = int(rand, places + 1, places + 5);
      for (let i = 0; i < length; i++) {
        const come = inside === 0 || rand() < 0.65;
        events += come ? 'k' : 'f';
        inside = simulatePark(places, events).inside.length;
      }
      const park = simulatePark(places, events);
      return {
        question: both((l) =>
          l === 'de'
            ? `Parkhaus mit ${places} Plätzen, Semaphor frei = ${places}. Ereignisse (K = Auto kommt, F = ein Auto fährt weg): ${letters(events)}. Welchen Wert hat frei danach?`
            : `Car park with ${places} spaces, semaphore free = ${places}. Events (K = a car arrives, F = a car leaves): ${letters(events)}. What value does free have afterwards?`,
        ),
        code: [txt('K:  P(frei)', 'K:  P(free)'), txt('F:  V(frei)', 'F:  V(free)')],
        options: null,
        answer: park.value,
        solution: both((l) =>
          l === 'de'
            ? `frei = ${park.value}, im Parkhaus ${count(park.inside.length, 'Auto', 'Autos')}, an der Schranke ${park.queue.length}. Ein wartendes Auto übernimmt den frei werdenden Platz sofort.`
            : `free = ${park.value}, ${count(park.inside.length, 'car', 'cars')} inside, ${park.queue.length} at the barrier. A waiting car takes the space that becomes free straight away.`,
        ),
        photo: 'parkhaus',
      };
    }
    case 4: {
      const size = int(rand, 2, 4);
      let events = '';
      const length = int(rand, 4, 8);
      for (let i = 0; i < length; i++) events += rand() < 0.6 ? 'p' : 'c';
      const buffer = simulateBuffer(size, events);
      const shown = txt(events.toUpperCase().split('').map((c) => (c === 'P' ? 'E' : 'V')).join(' '), events.toUpperCase().split('').join(' '));
      return {
        question: both((l) =>
          l === 'de'
            ? `Puffer mit ${size} Plätzen. E = der Erzeuger will ablegen, V = der Verbraucher will holen. Ein wartender Thread tut nichts, bis der andere ihn weckt. Ablauf: ${shown.de}. Wie viele Pakete liegen danach im Puffer?`
            : `Buffer with ${size} places. P = the producer wants to put, C = the consumer wants to take. A waiting thread does nothing until the other wakes it. Sequence: ${shown.en}. How many packets are in the buffer afterwards?`,
        ),
        code: [txt('E: P(frei); ablegen; V(belegt)', 'P: P(free); put; V(used)'), txt('V: P(belegt); holen; V(frei)', 'C: P(used); take; V(free)')],
        options: null,
        answer: buffer.items.length,
        solution: both((l) =>
          l === 'de'
            ? `Im Puffer ${buffer.items.length === 1 ? 'liegt' : 'liegen'} ${buffer.items.length} ${buffer.items.length === 1 ? 'Paket' : 'Pakete'}; frei = ${buffer.free}, belegt = ${buffer.used}. Der Puffer wird nie über- oder unterfüllt.`
            : `${buffer.items.length} ${buffer.items.length === 1 ? 'packet is' : 'packets are'} in the buffer; free = ${buffer.free}, used = ${buffer.used}. The buffer never over- or underflows.`,
        ),
        photo: 'foerderband',
      };
    }
    case 5: {
      const fact = FACTS[round % FACTS.length]!;
      return { question: fact.q, code: [], ...choice(fact.items, rand), solution: fact.why, photo: 'schluessel' };
    }
    case 6: {
      const sizes: readonly [number, number][] = [
        [2, 2],
        [3, 2],
        [3, 3],
        [4, 3],
        [4, 4],
        [5, 2],
        [4, 2],
      ];
      const [a, b] = sizes[round % sizes.length]!;
      const n = binomial(a + b, a);
      return {
        question: both((l) =>
          l === 'de'
            ? `Thread A hat ${a} Schritte, Thread B hat ${b} Schritte. Die Reihenfolge jedes Threads bleibt, sonst ist alles erlaubt. Wie viele Verzahnungen gibt es?`
            : `Thread A has ${a} steps, thread B has ${b} steps. Each thread keeps its own order, otherwise anything is allowed. How many interleavings are there?`,
        ),
        code: [both(() => `A: ${'a'.repeat(a).split('').join(' ').toUpperCase()}    B: ${'b'.repeat(b).split('').join(' ').toUpperCase()}`)],
        options: null,
        answer: n,
        solution: both((l) =>
          l === 'de'
            ? `Man wählt, welche ${a} der ${a + b} Plätze A bekommt: ${a + b} über ${a} = ${n}.`
            : `Choose which ${a} of the ${a + b} places A gets: ${a + b} choose ${a} = ${n}.`,
        ),
        photo: 'zaehler',
      };
    }
    case 7: {
      const places = int(rand, 2, 3);
      const arrive = int(rand, places + 2, places + 5);
      const leave = int(rand, 1, 2);
      const events = 'k'.repeat(arrive) + 'f'.repeat(leave);
      const park = simulatePark(places, events);
      return {
        question: both((l) =>
          l === 'de'
            ? `Parkhaus mit ${places} Plätzen (Semaphor, FIFO). Zuerst kommen ${arrive} Autos nacheinander, dann ${leave === 1 ? 'fährt 1 Auto' : `fahren ${leave} Autos`} weg. Wie viele Autos warten danach an der Schranke?`
            : `Car park with ${places} spaces (semaphore, FIFO). First ${arrive} cars arrive one after another, then ${leave === 1 ? '1 car leaves' : `${leave} cars leave`}. How many cars wait at the barrier afterwards?`,
        ),
        code: [txt('K:  P(frei)', 'K:  P(free)'), txt('F:  V(frei)', 'F:  V(free)')],
        options: null,
        answer: park.queue.length,
        solution: both((l) =>
          l === 'de'
            ? `${arrive} − ${places} = ${arrive - places} Autos müssen zuerst warten. Jede Ausfahrt lässt genau eines nachrücken: ${arrive - places} − ${leave} = ${park.queue.length}.`
            : `${arrive} − ${places} = ${arrive - places} cars have to wait first. Each exit lets exactly one move up: ${arrive - places} − ${leave} = ${park.queue.length}.`,
        ),
        photo: 'schranke',
      };
    }
    case 8: {
      const item = PROGRAM_PAIRS[round % PROGRAM_PAIRS.length]!;
      const m = deadlockMachine(item.remedy);
      const state = runSchedule(m, item.prefix).state;
      const dead = isDeadlock(m, state);
      const possible = canStillDeadlock(m, state);
      const answer = dead ? 0 : possible ? 1 : 2;
      const options = [txt('Sie ist schon eingetreten.', 'It has already happened.'), txt('Sie kann noch eintreten, muss aber nicht.', 'It can still happen but does not have to.'), txt('Sie kann nicht mehr eintreten.', 'It can no longer happen.')];
      return {
        question: both((l) =>
          l === 'de'
            ? `Ausgeführt wurde bisher: ${item.prefix ? letters(item.prefix) : 'nichts'}. Wie steht es mit einer Verklemmung?`
            : `Executed so far: ${item.prefix ? letters(item.prefix) : 'nothing'}. What about a deadlock?`,
        ),
        code: programLines(item.remedy),
        options,
        answer,
        solution: both((l) =>
          answer === 2 && item.remedy === 'keine'
            ? l === 'de'
              ? 'Thread A hält schon beide Sperren. Er wird fertig und gibt beide frei, danach läuft B allein durch.'
              : 'Thread A already holds both locks. It finishes and releases both, then B runs through on its own.'
            : l === 'de'
            ? [
                'Jeder Thread hält eine Sperre und wartet auf die des anderen: ein Kreis, kein Thread kann weiter.',
                'Es gibt Fortsetzungen, in denen beide je eine Sperre halten und auf die andere warten; andere laufen durch.',
                'Bei gleicher Reihenfolge oder wenn beide Sperren auf einmal genommen werden, entsteht in keinem Ablauf ein Kreis.',
              ][answer]!
            : [
                'Each thread holds one lock and waits for the other’s: a cycle, neither thread can continue.',
                'There are continuations where each holds one lock and waits for the other; others run through.',
                'With the same order, or when both locks are taken at once, no run ever forms a cycle.',
              ][answer]!,
        ),
        photo: 'bruecke',
      };
    }
    case 9: {
      const remedies: readonly Remedy[] = ['ordnung', 'alles'];
      const which = remedies[(round + int(rand, 0, 1)) % 2]!;
      const special = int(rand, 0, 2);
      let question: Txt;
      let broken: Condition;
      if (special === 0) {
        broken = 'entzug';
        question = txt(
          'Das Betriebssystem nimmt einem wartenden Thread seine erste Sperre weg und gibt sie dem anderen. Welche der vier Bedingungen wird aufgehoben?',
          'The operating system takes the first lock away from a waiting thread and gives it to the other one. Which of the four conditions is removed?',
        );
      } else if (special === 1) {
        broken = 'ausschluss';
        question = txt(
          'Statt den Drucker zu sperren, legen alle Threads ihre Aufträge in eine Warteschlange, die ein einziger Dienst abarbeitet. Welche Bedingung fällt für den Drucker weg?',
          'Instead of locking the printer, all threads put their jobs into a queue that a single service works through. Which condition disappears for the printer?',
        );
      } else {
        broken = brokenBy(which)!;
        question =
          which === 'ordnung'
            ? txt('Alle Threads nehmen die Sperren immer in derselben Reihenfolge (erst D, dann S). Welche Bedingung wird aufgehoben?', 'All threads always take the locks in the same order (D first, then S). Which condition is removed?')
            : txt('Ein Thread nimmt alle benötigten Sperren auf einmal oder gar keine. Welche Bedingung wird aufgehoben?', 'A thread takes all locks it needs at once or none. Which condition is removed?');
      }
      const order: readonly Condition[] = ['ausschluss', 'halten', 'entzug', 'kreis'];
      const options = order.map((c) => CONDITION_TEXT[c]);
      return {
        question,
        code: [],
        options,
        answer: order.indexOf(broken),
        solution: both((l) =>
          l === 'de'
            ? `Aufgehoben wird „${CONDITION_TEXT[broken].de}“. Ohne eine der vier Bedingungen kann es keine Verklemmung geben.`
            : `“${CONDITION_TEXT[broken].en}” is removed. Without one of the four conditions there can be no deadlock.`,
        ),
        photo: 'gabeln',
      };
    }
    case 10: {
      const n = int(rand, 3, 9);
      const askMax = rand() < 0.5;
      const answer = askMax ? Math.floor(n / 2) : n - 1;
      return {
        question: askMax
          ? both((l) => (l === 'de' ? `${n} Philosophen sitzen um einen runden Tisch, zwischen zwei Tellern liegt je eine Gabel. Zum Essen braucht man beide. Wie viele können höchstens gleichzeitig essen?` : `${n} philosophers sit at a round table with one fork between each two plates. Eating needs both. How many can eat at the same time at most?`))
          : both((l) =>
              l === 'de'
                ? `${n} Philosophen, ${n} Gabeln. Eine Abhilfe: Es dürfen höchstens k Philosophen gleichzeitig am Tisch Gabeln nehmen. Wie groß darf k höchstens sein, damit keine Verklemmung entstehen kann?`
                : `${n} philosophers, ${n} forks. A remedy: at most k philosophers may take forks at the same time. How large may k be at most so that no deadlock can occur?`,
            ),
        code: [],
        options: null,
        answer,
        solution: askMax
          ? both((l) => (l === 'de' ? `Jeder Essende belegt 2 der ${n} Gabeln: ${n} : 2, abgerundet ${answer}.` : `Each eater occupies 2 of the ${n} forks: ${n} ÷ 2, rounded down ${answer}.`))
          : both((l) =>
              l === 'de'
                ? `Mit k = ${answer} bleibt immer mindestens eine Gabel übrig, die einem Sitzenden als zweite dient. Erst wenn alle ${n} je eine Gabel halten, ist der Kreis möglich.`
                : `With k = ${answer} at least one fork is always left for someone to use as the second one. Only when all ${n} hold one fork can the cycle form.`,
            ),
        photo: 'teller',
      };
    }
    default: {
      const cores = pick([2, 4, 5], rand);
      const serial = pick([10, 20, 30, 40], rand);
      const total = serial + cores * int(rand, 4, 20);
      const answer = amdahlTime(total, serial, cores);
      return {
        question: both((l) =>
          l === 'de'
            ? `Ein Programm braucht allein ${total} s. ${serial} s davon liegen in einem kritischen Abschnitt und laufen nur nacheinander. Der Rest verteilt sich gleichmäßig auf ${cores} Kerne. Wie viele Sekunden braucht es mindestens?`
            : `A program needs ${total} s on its own. ${serial} s of it are in a critical section and only run one after another. The rest is spread evenly over ${cores} cores. How many seconds does it need at least?`,
        ),
        code: [],
        options: null,
        answer,
        solution: both((l) =>
          l === 'de'
            ? `${serial} + (${total} − ${serial}) : ${cores} = ${serial} + ${(total - serial) / cores} = ${answer} s. Verwaltung kostet in Wirklichkeit noch mehr.`
            : `${serial} + (${total} − ${serial}) ÷ ${cores} = ${serial} + ${(total - serial) / cores} = ${answer} s. Real overhead costs even more.`,
        ),
        photo: 'uhr',
      };
    }
  }
}

export function makeTask(n: number): Task {
  const safe = Math.max(1, Math.min(999, Math.floor(Number(n)) || 1));
  const kind = (safe - 1) % TASK_COUNT;
  const round = Math.floor((safe - 1) / TASK_COUNT);
  const rand = seededRandom(safe * 7919 + 17);
  return { n: safe, kind, level: kind < 6 ? 'basic' : 'advanced', ...body(kind, rand, round) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Antwort prüfen: Nummer der Auswahl (1 bis …) oder eine ganze Zahl. */
export function checkTask(task: Task, answer: string): Verdict {
  const raw = String(answer).trim().replace('−', '-');
  if (!/^-?\d{1,6}$/.test(raw)) return 'invalid';
  const x = Number(raw);
  if (task.options) {
    if (x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return x === task.answer ? 'ok' : 'wrong';
}
