/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Maschinen und Wörter wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus der Rechenlogik.
 */
import { seededRandom } from '../../../sim-core';
import { compareSteps, PAIRS } from './judge';
import { EXAMPLES, exampleById, increment, type ExampleId } from './machines';
import { allWords, BLANK, buildMachine, readAt, ruleFor, ruleText, runMachine, show, showTape, simulate, stateName, txt, type Config, type Machine, type Txt } from './model';

export const TASK_COUNT = 12;

export interface TmTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  /** Tabelle zur Aufgabe. */
  machine: Machine | null;
  /** Band zur Aufgabe. */
  config: Config | null;
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste ist die richtige. Doppelte fallen weg, höchstens vier. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const seen = new Set<string>();
  const unique = items.filter((t) => !seen.has(t.de) && seen.add(t.de)).slice(0, 4);
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

const same = (s: string): Txt => txt(s, s);

/** Kleine Maschine mit zwei Zuständen und Halt H, die auf leerem Band nach 3 bis 8 Schritten hält. */
export function smallBeaver(rand: () => number): Machine {
  for (let t = 0; t < 2000; t++) {
    const rules = [0, 1]
      .flatMap((q) =>
        [BLANK, '1'].map((s) => `${q} ${s} ${rand() < 0.8 ? '1' : BLANK} ${rand() < 0.5 ? 'L' : 'R'} ${Math.floor(rand() * 3)}`),
      )
      .join(';');
    const m = buildMachine(3, '1', [2], rules, ['A', 'B', 'H']);
    const r = simulate(m, '', 40);
    if (r.halted && r.count >= 3 && r.count <= 8 && r.last.tape.includes('1')) return m;
  }
  return buildMachine(3, '1', [2], `0 _ 1 R 1; 0 1 1 L 1; 1 _ 1 L 0; 1 1 1 R 2`, ['A', 'B', 'H']);
}

const LIMIT_ANSWERS: readonly Txt[] = [
  txt('Nur, dass sie bis dahin nicht gehalten hat.', 'Only that it has not halted up to then.'),
  txt('Sie hält niemals.', 'It never halts.'),
  txt('Sie hält kurz danach.', 'It halts shortly after.'),
  txt('Sie ist falsch programmiert.', 'It is programmed wrongly.'),
];

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Werten von vorn). */
export function makeTask(n: number): TmTask {
  const nn = Math.max(1, Math.min(9999, Math.round(Number.isFinite(n) ? n : 1)));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 71 + kind * 131 + 3);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level, options: null, machine: null as Machine | null, config: null as Config | null };
  const word = (abc: readonly string[], len: number) => Array.from({ length: len }, () => abc[Math.floor(rand() * abc.length)]).join('');
  const pick = <T>(list: readonly T[]) => list[round % list.length]!;

  switch (kind) {
    case 1: {
      // Welche Regel gilt jetzt?
      const e = exampleById(pick<ExampleId>(['inc', 'add', 'anbn', 'even', 'pal']));
      const steps = runMachine(e.machine, e.word, 500).steps;
      const at = 1 + Math.floor(rand() * (steps.length - 2));
      const c = steps[at]!.state;
      const read = readAt(c, c.head);
      const rule = ruleFor(e.machine, c.q, read)!;
      const others = shuffle(
        e.machine.rules.flat().filter((r) => r !== null).map((r) => ruleText(e.machine, r!)),
        rand,
      );
      return {
        ...base,
        machine: e.machine,
        config: c,
        // Reicht die Tabelle nicht für vier Antworten, kommen verdrehte Fassungen der richtigen dazu
        ...choice(
          [
            ruleText(e.machine, rule),
            ...others,
            ruleText(e.machine, { ...rule, move: rule.move === 'L' ? 'R' : 'L' }),
            ruleText(e.machine, { ...rule, next: (rule.next + 1) % e.machine.rules.length }),
            ruleText(e.machine, { ...rule, move: rule.move === 'N' ? 'R' : 'N' }),
          ].map(same),
          rand,
        ),
        question: txt('Welche Regel wird als Nächstes angewendet? (Schreiben, Richtung, Folgezustand)', 'Which rule is applied next? (write, direction, next state)'),
        solution: txt(
          `Zustand ${stateName(e.machine, c.q)}, gelesen ${show(read)}: In dieser Zeile und Spalte steht ${ruleText(e.machine, rule)}.`,
          `State ${stateName(e.machine, c.q)}, reading ${show(read)}: that row and column hold ${ruleText(e.machine, rule)}.`,
        ),
      };
    }
    case 2: {
      // Band nach zwei Schritten
      const e = exampleById(pick<ExampleId>(['flip', 'anbn', 'add', 'pal']));
      const w = e.id === 'flip' ? word(e.input, 4) : e.word;
      const steps = runMachine(e.machine, w, 500).steps;
      const k = (e.id === 'add' ? 4 : e.id === 'anbn' ? 5 : 2) + (Math.floor(round / 4) % 3);
      const after = steps[Math.min(k, steps.length - 1)]!.state;
      const right = showTape(after.tape);
      const wrong = [steps[0]!.state.tape, steps[k - 1]!.state.tape, steps[steps.length - 1]!.state.tape, `${after.tape}${e.input[0]}`, after.tape.slice(1)].map(showTape);
      return {
        ...base,
        machine: e.machine,
        config: steps[0]!.state,
        ...choice([right, ...wrong].map(same), rand),
        question: txt(`Die Maschine startet so. Was steht nach ${k} Schritten auf dem Band?`, `The machine starts like this. What is on the tape after ${k} steps?`),
        solution: txt(`Nach ${k} Regeln steht dort ${right}, der Kopf auf Position ${after.head}.`, `After ${k} rules the tape holds ${right}, with the head at position ${after.head}.`),
      };
    }
    case 3: {
      const w = `1${word(['0', '1'], 1 + (round % 3))}${round % 2 ? '1' : '11'}`;
      const right = increment(w);
      const e = exampleById('inc');
      return {
        ...base,
        machine: e.machine,
        ...choice([right, w + '1', increment(right), right.slice(0, -1) + '0', '1' + w, `${right}0`].map(same), rand),
        question: txt(`Auf dem Band steht ${w}. Was steht dort, wenn die Maschine gehalten hat?`, `The tape holds ${w}. What does it hold when the machine has halted?`),
        solution: txt(`Die Maschine zählt 1 dazu: ${w}₂ + 1 = ${right}₂.`, `The machine adds 1: ${w}₂ + 1 = ${right}₂.`),
      };
    }
    case 4: {
      const e = exampleById(pick<ExampleId>(['anbn', 'pal', 'abc']));
      const all = shuffle(
        allWords(e.input, e.id === 'abc' ? 6 : 5).filter((w) => w.length >= (e.id === 'abc' ? 3 : 2)),
        rand,
      );
      const fixed = e.id === 'abc' ? 'aabbcc' : e.id === 'anbn' ? 'aabb' : 'abaaba';
      const good = round % 2 ? (all.find((w) => e.reference(w)!.accept) ?? fixed) : fixed;
      const bad = all.filter((w) => !e.reference(w)!.accept && w.length >= good.length - 1);
      return {
        ...base,
        machine: e.machine,
        ...choice([good, ...bad].map(same), rand),
        question: txt('Welches dieser Wörter akzeptiert die Maschine?', 'Which of these words does the machine accept?'),
        solution: txt(`${good}: ${e.task.de}`, `${good}: ${e.task.en}`),
      };
    }
    case 5: {
      const e = exampleById(pick<ExampleId>(['flip', 'inc', 'add']));
      const w = e.id === 'add' ? `${'1'.repeat(1 + (round % 2))}+11` : `1${word(e.input, 2)}1`;
      const count = simulate(e.machine, w, 500).count;
      return {
        ...base,
        machine: e.machine,
        answer: count,
        question: txt(`Wie viele Schritte macht diese Maschine mit dem Wort ${w}, bis sie hält?`, `How many steps does this machine take on the word ${w} until it halts?`),
        solution: txt(`${count} angewandte Regeln. Auch Schritte, die nichts überschreiben, zählen.`, `${count} applied rules. Steps that overwrite nothing count as well.`),
      };
    }
    case 6: {
      const states = 2 + (round % 4);
      const syms = 1 + (Math.floor(round / 2) % 3);
      const total = states * (syms + 1);
      return {
        ...base,
        answer: total,
        question: txt(
          `Eine Maschine hat ${states} Zustände. Auf dem Band ${syms === 1 ? 'steht neben dem Leerzeichen 1 weiteres' : `stehen neben dem Leerzeichen ${syms} weitere`} Zeichen. Wie viele Felder hat die Regeltabelle?`,
          `A machine has ${states} states. Besides the blank, the tape uses ${syms} further symbol${syms === 1 ? '' : 's'}. How many cells does its rule table have?`,
        ),
        solution: txt(
          `${states} Zeilen und ${syms + 1} Spalten (das Leerzeichen zählt mit): ${states} · ${syms + 1} = ${total}. Leere Felder bedeuten Halt.`,
          `${states} rows and ${syms + 1} columns (the blank counts): ${states} · ${syms + 1} = ${total}. Empty cells mean halt.`,
        ),
      };
    }
    case 7: {
      const e = exampleById(pick<ExampleId>(['double', 'pal', 'add', 'abc', 'inc', 'copy']));
      const others = shuffle(
        EXAMPLES.filter((x) => x.id !== e.id && x.id !== 'pendel'),
        rand,
      );
      return {
        ...base,
        machine: e.machine,
        ...choice([e, ...others].map((x) => x.title), rand),
        question: txt('Welche Aufgabe löst diese Tabelle?', 'Which task does this table solve?'),
        solution: txt(
          `${e.title.de}. Ideen der Zustände: ${e.roles.map((r, i) => `q${i} ${r.de}`).slice(0, 3).join('; ')}.`,
          `${e.title.en}. What the states do: ${e.roles.map((r, i) => `q${i} ${r.en}`).slice(0, 3).join('; ')}.`,
        ),
      };
    }
    case 8: {
      // Ein Fehler in der Maschine: Welches Wort zeigt ihn?
      const faults: [ExampleId, string, Txt][] = [
        ['inc', `0 0 0 R 0; 0 1 1 R 0; 0 _ _ L 1; 1 1 1 L 1; 1 0 1 N 2; 1 _ 1 N 2`, txt('Beim Übertrag muss aus der 1 eine 0 werden.', 'On a carry the 1 has to become a 0.')],
        ['even', `0 1 1 R 1; 1 1 1 R 1`, txt('Aus q1 muss die nächste 1 zurück nach q0 führen.', 'From q1 the next 1 has to lead back to q0.')],
        ['add', `0 1 1 R 0; 0 + _ R 1; 1 1 1 R 1; 1 _ _ L 2; 2 1 _ N 3`, txt('Das Pluszeichen muss zu einer 1 werden, sonst bleibt eine Lücke.', 'The plus sign has to become a 1, otherwise a gap remains.')],
      ];
      const [id, rules, why] = pick(faults);
      const e = exampleById(id);
      const bad = buildMachine(e.machine.rules.length, e.machine.symbols.join(''), e.machine.ends, rules);
      const wrong = (w: string) => {
        const want = e.reference(w);
        const r = simulate(bad, w, 200);
        if (!want) return false;
        if (e.kind === 'compute') return want.accept && r.last.tape !== want.tape;
        return r.accepted !== want.accept;
      };
      const words = shuffle(
        allWords(e.input, id === 'add' ? 4 : id === 'even' ? 6 : 3).filter((w) => w.length >= 1 && (id !== 'add' || e.reference(w)!.accept)),
        rand,
      );
      const good = words.find(wrong)!;
      const fine = words.filter((w) => !wrong(w));
      return {
        ...base,
        machine: bad,
        ...choice([good, ...fine].map(same), rand),
        question: txt(`Gesucht war: ${e.task.de} Diese Maschine hat einen Fehler. Bei welchem Wort kommt etwas Falsches heraus?`, `Wanted: ${e.task.en} This machine has a mistake. For which word is the outcome wrong?`),
        solution: txt(`Wort ${good}: ${why.de}`, `Word ${good}: ${why.en}`),
      };
    }
    case 9: {
      const m = smallBeaver(rand);
      const r = simulate(m, '', 40);
      const ones = [...r.last.tape].filter((c) => c === '1').length;
      return {
        ...base,
        machine: m,
        config: runMachine(m, '', 40).steps[0]!.state,
        answer: ones,
        question: txt('Die Maschine startet in A auf leerem Band. Wie viele Einsen stehen auf dem Band, wenn sie in H hält?', 'The machine starts in A on a blank tape. How many ones are on the tape when it halts in H?'),
        solution: txt(`Nach ${r.count} Schritten hält sie in H. Band: ${showTape(r.last.tape)}, also ${ones} ${ones === 1 ? 'Eins' : 'Einsen'}.`, `It halts in H after ${r.count} steps. Tape: ${showTape(r.last.tape)}, so ${ones} ${ones === 1 ? 'one' : 'ones'}.`),
      };
    }
    case 10: {
      const e = exampleById('double');
      const k = 2 + (round % 2);
      const count = simulate(e.machine, '1'.repeat(k), 500).count;
      const next = simulate(e.machine, '1'.repeat(k * 2), 500).count;
      return {
        ...base,
        machine: e.machine,
        answer: count,
        question: txt(`Wie viele Schritte braucht „Einsen verdoppeln“ für ${k} Einsen?`, `How many steps does “double the ones” need for ${k} ones?`),
        solution: txt(
          `${count} Schritte. Für ${k * 2} Einsen sind es ${next}: Die doppelte Eingabe braucht deutlich mehr als doppelt so viele Schritte.`,
          `${count} steps. For ${k * 2} ones it takes ${next}: twice the input needs far more than twice the steps.`,
        ),
      };
    }
    case 11: {
      const limit = [100, 1000, 5000][round % 3]!;
      return {
        ...base,
        ...choice([...LIMIT_ANSWERS], rand),
        question: txt(
          `Eine Simulation meldet: „angehalten nach ${limit} Schritten“. Was weißt du jetzt über die Maschine?`,
          `A simulation reports: “stopped after ${limit} steps”. What do you now know about the machine?`,
        ),
        solution: txt(
          'Die Grenze kommt von der Simulation. Der Biber mit 4 Zuständen läuft zum Beispiel über die Grenze 50 hinaus und hält bei 107 Schritten.',
          'The limit belongs to the simulation. The 4-state beaver, for example, runs past a limit of 50 and halts at 107 steps.',
        ),
      };
    }
    default: {
      // Zustände und Schrittzahl
      const p = PAIRS[round % PAIRS.length]!;
      const len = 4 + (Math.floor(round / 2) % 4);
      const row = compareSteps(p, len)[len]!;
      const options = [
        txt('B braucht weniger Schritte', 'B needs fewer steps'),
        txt('beide brauchen gleich viele Schritte', 'both need the same number of steps'),
        txt('B braucht mehr Schritte, weil sie mehr Zustände hat', 'B needs more steps because it has more states'),
      ];
      const right = row.b < row.a ? 0 : row.b === row.a ? 1 : 2;
      return {
        ...base,
        options,
        answer: right,
        question: txt(
          `${p.title.de}: A („${p.a.name.de}“) hat ${p.a.machine.rules.length} Zustände, B („${p.b.name.de}“) hat ${p.b.machine.rules.length}. Was gilt für ${len} Einsen?`,
          `${p.title.en}: A (“${p.a.name.en}”) has ${p.a.machine.rules.length} states, B (“${p.b.name.en}”) has ${p.b.machine.rules.length}. What holds for ${len} ones?`,
        ),
        solution: txt(`A: ${row.a} Schritte, B: ${row.b} Schritte. ${p.note.de}`, `A: ${row.a} steps, B: ${row.b} steps. ${p.note.en}`),
      };
    }
  }
}

/** Antwort prüfen: Nummer einer Antwort oder eine Zahl. */
export function checkTask(task: TmTask, answer: string): 'ok' | 'wrong' | 'invalid' {
  const s = String(answer).trim();
  if (!/^\d{1,5}$/.test(s)) return 'invalid';
  const v = Number(s);
  if (task.options) {
    if (v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return v === task.answer ? 'ok' : 'wrong';
}
