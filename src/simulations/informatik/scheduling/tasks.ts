/**
 * Übungsaufgaben: 12 Arten, 1 bis 6 auf dem Grundniveau, 7 bis 12 auf erhöhtem
 * Niveau. Die Prozesse wechseln mit der Aufgabennummer (reproduzierbar); alle
 * Lösungen werden mit `simulate` berechnet.
 */
import { seededRandom } from '../../../sim-core';
import { NAMES, txt, type Txt } from './data';
import { metrics, simulate, stateAt, type Options, type Proc, type Run } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export type Verdict = 'ok' | 'wrong' | 'invalid';

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Tabelle der Prozesse; fehlt bei reinen Zahlenfragen. */
  procs: Proc[] | null;
  /** Spalte Priorität zeigen. */
  prio: boolean;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  /** Zeitstrahl zur Lösung. */
  run: Run | null;
  photo: ImageKey;
}

type Rand = () => number;
type Body = Omit<Task, 'n' | 'kind' | 'level'>;
const int = (rand: Rand, lo: number, hi: number): number => lo + Math.floor(rand() * (hi - lo + 1));
const both = (f: (l: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));
/** Zahl mit höchstens zwei Nachkommastellen, deutsch mit Komma. */
export const num = (x: number): Txt => {
  const s = String(Math.round(x * 100) / 100).replace('-', '−');
  return txt(s.replace('.', ','), s);
};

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

/** Prozesse mit wachsender Ankunft (A zuerst). `gap = 0`: alle gleichzeitig. */
function makeProcs(rand: Rand, count: number, gap: number): Proc[] {
  let at = 0;
  return Array.from({ length: count }, (_, i) => {
    if (i) at += gap ? int(rand, 0, gap) : 0;
    return { name: NAMES[i]!, arrival: at, burst: int(rand, 1, 8), prio: int(rand, 1, 5) };
  });
}

/** Wiederholt ziehen, bis die Bedingung erfüllt ist. */
function until<T>(rand: Rand, draw: () => T, ok: (x: T) => boolean): T {
  for (let i = 0; i < 500; i++) {
    const x = draw();
    if (ok(x)) return x;
  }
  return draw();
}

/** Reihenfolge, in der die Prozesse zum ersten Mal rechnen. */
export const startOrder = (run: Run): string => run.procs.map((p, i) => [run.first[i]!, p.name] as const).sort((a, b) => a[0] - b[0]).map((e) => e[1]).join(', ');
/** Zeitstrahl als Text: „A 0–3, B 3–7“. */
export const timeline = (run: Run): Txt =>
  both((l) =>
    run.segments
      .map((s) => `${s.kind === 'run' ? run.procs[s.p]!.name : s.kind === 'switch' ? (l === 'de' ? 'Umschalten' : 'switch') : l === 'de' ? 'Leerlauf' : 'idle'} ${s.from}–${s.to}`)
      .join(', '),
  );
const waitList = (run: Run): Txt => both((l) => `${metrics(run).waiting.map((w, i) => `${run.procs[i]!.name}: ${num(w)[l]}`).join('; ')}.`);

const ALG_TXT: Record<string, Txt> = {
  fcfs: txt('First Come First Served', 'First Come First Served'),
  sjf: txt('Shortest Job First', 'Shortest Job First'),
  rr: txt('Round Robin mit Zeitscheibe 1', 'Round Robin with time slice 1'),
};
const TIE = txt('Bei Gleichstand zählt zuerst die frühere Ankunft, dann der Name.', 'With a tie the earlier arrival counts first, then the name.');
const SAME = txt('Bei gleicher Ankunft gilt A vor B vor C vor D.', 'With equal arrival, A comes before B before C before D.');
const RR_RULE = txt('Bei gleicher Ankunft zählt der Name. Am Ende einer Zeitscheibe kommt ein neu Angekommener vor dem Unterbrochenen in die Warteschlange.', 'With equal arrival the name decides. At the end of a time slice a newly arrived process enters the queue before the interrupted one.');
const join = (...parts: Txt[]): Txt => both((l) => parts.map((p) => p[l]).join(' '));
/** „Zeitstrahl: A 0–3, B 3–7.“ */
const shown = (run: Run): Txt => both((l) => `${l === 'de' ? 'Zeitstrahl' : 'Timeline'}: ${timeline(run)[l]}.`);
const base = { procs: null, prio: false, options: null, run: null } as const;

/** Endzeit oder Wartezeit eines Prozesses unter einer Strategie. */
function single(rand: Rand, opts: Options, name: Txt, tie: Txt, what: 'end' | 'wait', photo: ImageKey): Body {
  const run = until(
    rand,
    () => simulate(makeProcs(rand, 4, 3), opts),
    (r) => r.procs.some((_, i) => (opts.alg === 'srtf' ? r.ready[i]!.length > 1 : i > 0 && metrics(r).waiting[i]! > 0)),
  );
  const list = run.procs.map((_, i) => i).filter((i) => (opts.alg === 'srtf' ? run.ready[i]!.length > 1 : i > 0 && metrics(run).waiting[i]! > 0));
  const p = list[int(rand, 0, list.length - 1)] ?? 1;
  const m = metrics(run);
  const who = run.procs[p]!;
  const value = what === 'end' ? run.finish[p]! : m.waiting[p]!;
  const ask =
    what === 'end'
      ? txt(`Zu welcher Zeit ist ${who.name} fertig?`, `At what time does ${who.name} finish?`)
      : txt(`Wie lange wartet ${who.name} insgesamt?`, `How long does ${who.name} wait in total?`);
  const how =
    what === 'end'
      ? txt(`${who.name} ist bei ${value} fertig.`, `${who.name} finishes at ${value}.`)
      : txt(`Wartezeit = Ende − Ankunft − Rechenzeit = ${run.finish[p]} − ${who.arrival} − ${who.burst} = ${value}.`, `Waiting = finish − arrival − CPU time = ${run.finish[p]} − ${who.arrival} − ${who.burst} = ${value}.`);
  return {
    ...base,
    procs: [...run.procs],
    question: join(name, ask, tie),
    answer: value,
    solution: join(shown(run), how),
    run,
    photo,
  };
}

/** Reihenfolge der ersten Starts als Auswahl. */
function order(rand: Rand, opts: Options, name: Txt, prio: boolean, photo: ImageKey): Body {
  const run = until(
    rand,
    () => {
      const list = makeProcs(rand, 4, prio ? 1 : 2);
      return simulate(prio ? shuffle([1, 2, 3, 4], rand).map((n, i) => ({ ...list[i]!, prio: n })) : list, opts);
    },
    (r) => startOrder(r) !== startOrder(simulate(r.procs, { alg: 'fcfs' })),
  );
  const right = startOrder(run);
  const wrong = new Set<string>([startOrder(simulate(run.procs, { alg: 'fcfs' }))]);
  while (wrong.size < 3) wrong.add(shuffle(run.procs.map((p) => p.name), rand).join(', '));
  wrong.delete(right);
  const items = [right, ...[...wrong].slice(0, 2)].map((s) => txt(s, s));
  return {
    ...base,
    procs: [...run.procs],
    prio,
    question: join(name, txt('In welcher Reihenfolge beginnen die Prozesse zu rechnen?', 'In which order do the processes start to run?'), TIE),
    ...choice(items, rand),
    solution: join(txt(`Richtig: ${right}.`, `Correct: ${right}.`), shown(run)),
    run,
    photo,
  };
}

function meanWait(rand: Rand, opts: Options, name: Txt, extra: Txt, photo: ImageKey): Body {
  const run = until(
    rand,
    () => simulate(makeProcs(rand, 4, 2), opts),
    (r) => r.procs.some((_, i) => r.ready[i]!.length > 1),
  );
  const m = metrics(run);
  return {
    ...base,
    procs: [...run.procs],
    question: join(name, txt('Wie groß ist die mittlere Wartezeit?', 'What is the mean waiting time?'), extra),
    answer: m.meanWaiting,
    solution: join(shown(run), txt('Wartezeiten:', 'Waiting times:'), waitList(run), txt(`Mittel: ${num(m.meanWaiting).de}.`, `Mean: ${num(m.meanWaiting).en}.`)),
    run,
    photo,
  };
}

const STATE_TXT: Record<string, Txt> = {
  neu: txt('noch nicht angekommen', 'not arrived yet'),
  bereit: txt('bereit', 'ready'),
  rechnend: txt('rechnend', 'running'),
  fertig: txt('fertig', 'finished'),
};

const BUILD: ((rand: Rand) => Body)[] = [
  (r) => single(r, { alg: 'fcfs' }, txt('Ein Kern arbeitet nach First Come First Served.', 'One core works First Come First Served.'), SAME, 'end', 'kasse'),
  (r) => single(r, { alg: 'fcfs' }, txt('Ein Kern arbeitet nach First Come First Served.', 'One core works First Come First Served.'), SAME, 'wait', 'nummer'),
  (r) => order(r, { alg: 'sjf' }, txt('Der Kern nutzt Shortest Job First (nicht unterbrechend).', 'The core uses Shortest Job First (non-preemptive).'), false, 'einkaufswagen'),
  (rand) => {
    const arrival = int(rand, 1, 9);
    const burst = int(rand, 2, 8);
    const end = arrival + burst + int(rand, 1, 9);
    return {
      ...base,
      question: txt(
        `Ein Prozess kommt zur Zeit ${arrival} an, braucht ${burst} Zeiteinheiten Rechenzeit und ist zur Zeit ${end} fertig. Wie groß ist seine Durchlaufzeit?`,
        `A process arrives at time ${arrival}, needs ${burst} units of CPU time and finishes at time ${end}. What is its turnaround time?`,
      ),
      answer: end - arrival,
      solution: txt(`Durchlaufzeit = Ende − Ankunft = ${end} − ${arrival} = ${end - arrival}. (Wartezeit wäre ${end - arrival - burst}.)`, `Turnaround = finish − arrival = ${end} − ${arrival} = ${end - arrival}. (Waiting time would be ${end - arrival - burst}.)`),
      photo: 'stoppuhr',
    };
  },
  (rand) => {
    const wanted = ['neu', 'bereit', 'rechnend', 'fertig'][int(rand, 0, 3)]!;
    const found = until(
      rand,
      () => {
        const run = simulate(makeProcs(rand, 4, 3), { alg: 'fcfs' });
        return { run, p: int(rand, 0, 3), t: int(rand, 1, run.end - 1) };
      },
      (x) => stateAt(x.run, x.p, x.t) === wanted,
    );
    const { run, p, t } = found;
    const state = stateAt(run, p, t);
    const items = [state, ...['neu', 'bereit', 'rechnend', 'fertig'].filter((s) => s !== state)].map((s) => STATE_TXT[s]!);
    const name = run.procs[p]!.name;
    return {
      ...base,
      procs: [...run.procs],
      question: txt(`First Come First Served. In welchem Zustand ist ${name} in der Zeiteinheit von ${t} bis ${t + 1}? ${SAME.de}`, `First Come First Served. In which state is ${name} during the time unit from ${t} to ${t + 1}? ${SAME.en}`),
      ...choice(items, rand),
      solution: join(shown(run), txt(`${name} ist dann ${STATE_TXT[state]!.de}.`, `${name} is then ${STATE_TXT[state]!.en}.`)),
      run,
      photo: 'wartezimmer',
    };
  },
  (rand) => {
    const run = simulate(
      until(
        rand,
        () => makeProcs(rand, 3, 0),
        (l) => l.every((p) => p.burst >= 2) && l.some((p) => p.burst > 2),
      ),
      { alg: 'rr', q: 2 },
    );
    const t = int(rand, 2, run.end - 1);
    const p = run.segments.find((s) => s.from <= t && t < s.to)!.p;
    const items = [p, ...[0, 1, 2].filter((i) => i !== p)].map((i) => txt(NAMES[i]!, NAMES[i]!));
    return {
      ...base,
      procs: [...run.procs],
      question: txt(`Alle kommen bei 0 an (A vor B vor C). Round Robin mit Zeitscheibe 2: Wer rechnet von ${t} bis ${t + 1}?`, `All arrive at 0 (A before B before C). Round Robin with time slice 2: who runs from ${t} to ${t + 1}?`),
      ...choice(items, rand),
      solution: shown(run),
      run,
      photo: 'schaukel',
    };
  },
  (r) => {
    const q = int(r, 2, 3);
    return meanWait(r, { alg: 'rr', q }, txt(`Round Robin mit Zeitscheibe ${q}.`, `Round Robin with time slice ${q}.`), RR_RULE, 'eieruhr');
  },
  (r) => single(r, { alg: 'srtf' }, txt('Shortest Remaining Time First: Ein neuer Prozess unterbricht, wenn seine Restzeit echt kleiner ist.', 'Shortest Remaining Time First: a new process interrupts if its remaining time is strictly smaller.'), TIE, 'end', 'herd'),
  (r) => meanWait(r, { alg: 'srtf' }, txt('Shortest Remaining Time First (unterbrechend).', 'Shortest Remaining Time First (preemptive).'), TIE, 'sanduhr'),
  (r) => order(r, { alg: 'prio' }, txt('Prioritäten, nicht unterbrechend; 1 ist die höchste.', 'Priority scheduling, non-preemptive; 1 is the highest.'), true, 'krankenwagen'),
  (rand) => {
    const q = int(rand, 2, 4);
    const run = simulate(
      until(
        rand,
        () => makeProcs(rand, 3, 2),
        // Ohne Leerlauf: Nach einer Pause ist strittig, ob das Umschalten etwas kostet
        (l) => l.some((p) => p.burst > 4) && !simulate(l, { alg: 'rr', q, cost: 1 }).segments.some((s) => s.kind === 'idle'),
      ),
      { alg: 'rr', q, cost: 1 },
    );
    return {
      ...base,
      procs: [...run.procs],
      question: join(txt(`Round Robin mit Zeitscheibe ${q}. Jeder Wechsel zu einem anderen Prozess kostet 1 Zeiteinheit. Wann ist alles fertig?`, `Round Robin with time slice ${q}. Every change to another process costs 1 time unit. When is everything finished?`), RR_RULE),
      answer: run.end,
      solution: join(shown(run), txt(`Ende bei ${run.end}; ${run.switches} Umschaltungen.`, `End at ${run.end}; ${run.switches} switches.`)),
      run,
      photo: 'laptop',
    };
  },
  (rand) => {
    const algs: [string, Options][] = [
      ['fcfs', { alg: 'fcfs' }],
      ['sjf', { alg: 'sjf' }],
      ['rr', { alg: 'rr', q: 1 }],
    ];
    const values = (list: Proc[]) => algs.map(([, o]) => metrics(simulate(list, o)).meanResponse);
    const list = until(
      rand,
      () => makeProcs(rand, 4, 2),
      (l) => {
        const v = values(l);
        const s = [...v].sort((a, b) => a - b);
        return s[1]! - s[0]! >= 0.5;
      },
    );
    const v = values(list);
    const best = v.indexOf(Math.min(...v));
    const items = [best, ...[0, 1, 2].filter((i) => i !== best)].map((i) => ALG_TXT[algs[i]![0]]!);
    return {
      ...base,
      procs: list,
      question: join(txt('Welche Strategie hat für diese Prozesse die kleinste mittlere Antwortzeit?', 'Which strategy has the smallest mean response time for these processes?'), RR_RULE),
      ...choice(items, rand),
      solution: both((l) => `${l === 'de' ? 'Mittlere Antwortzeiten' : 'Mean response times'}: ${algs.map(([k], i) => `${ALG_TXT[k]![l]}: ${num(v[i]!)[l]}`).join('; ')}.`),
      run: simulate(list, algs[best]![1]),
      photo: 'drucker',
    };
  },
];

export function makeTask(n: number): Task {
  const nr = Math.max(1, Math.min(999, Math.floor(n) || 1));
  const kind = ((nr - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(nr * 7919 + 31);
  return { n: nr, kind, level: kind <= 6 ? 'basic' : 'advanced', ...BUILD[kind - 1]!(rand) };
}

export function checkTask(task: Task, answer: string): Verdict {
  const s = answer.trim().replace(',', '.').replace('−', '-');
  if (!/^-?\d{1,4}(\.\d{1,3})?$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) {
    if (!Number.isInteger(x) || x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(x - task.answer) < 0.006 ? 'ok' : 'wrong';
}
