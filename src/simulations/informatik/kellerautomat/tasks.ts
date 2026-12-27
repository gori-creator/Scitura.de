/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Wörter wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell.
 */
import { seededRandom } from '../../../sim-core';
import { EXAMPLES, type Example, type Txt } from './machines';
import { accepts, actionOf, allWords, bracketLegend, eps, findRule, maxHeight, run, ruleText, stateName, sym, type Pda, type Rule } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;
export const TASK_MAX = 999;

export interface PdaTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  /** Automat, dessen Regeln neben der Aufgabe stehen. */
  machine: Pda | null;
  /** Keller und Wort als Bild zur Aufgabe. */
  scene: { stack: string; word: string; pos: number; state: number } | null;
  picture: ImageKey;
}

const t = (de: string, en: string): Txt => ({ de, en });
const same = (s: string): Txt => t(s, s);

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
  const unique = items.filter((x) => !seen.has(x.de) && seen.add(x.de)).slice(0, 4);
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

const word = (w: string) => eps(w);

/** Zufälliges Wort, das der Automat liest, ohne gleich stecken zu bleiben (mindestens 3 Zeichen gelesen). */
function readable(e: Example, rand: () => number, min = 3): string {
  const good = allWords(e.machine.inputs, e.machine.inputs.length > 3 ? 4 : 6).filter((w) => w.length >= min && run(e.machine, w).status !== 'stuck');
  return good[Math.floor(rand() * good.length)]!;
}

/** Zufälliges angenommenes Wort mit Mindestlänge. */
function acceptedWord(e: Example, rand: () => number, min = 2): string {
  const good = allWords(e.machine.inputs, e.machine.inputs.length > 3 ? 6 : 8).filter((w) => w.length >= min && accepts(e.machine, w));
  return good[Math.floor(rand() * good.length)]!;
}

/** Abgelehnte Wörter nahe an angenommenen (ein Zeichen geändert). */
function nearMisses(e: Example, w: string, rand: () => number): string[] {
  const out = new Set<string>();
  for (let i = 0; i < w.length; i++) for (const c of e.machine.inputs) out.add(w.slice(0, i) + c + w.slice(i + 1));
  for (const c of e.machine.inputs) out.add(w + c);
  out.add(w.slice(0, -1));
  return shuffle([...out].filter((x) => !e.reference(x)), rand);
}

/** Lage nach dem Lesen von `k` Zeichen (ε-Übergänge davor und danach mitgezählt). */
function afterReading(e: Example, w: string, k: number) {
  const steps = run(e.machine, w).steps;
  return [...steps].reverse().find((c) => c.pos <= k)!;
}

const ACTIONS: Record<'push' | 'pop' | 'keep' | 'replace' | 'none', Txt> = {
  push: t('ein Zeichen ablegen', 'put a symbol on the stack'),
  pop: t('das oberste Zeichen wegnehmen', 'take the top symbol away'),
  keep: t('den Keller nicht ändern', 'leave the stack unchanged'),
  replace: t('das oberste Zeichen ersetzen', 'replace the top symbol'),
  none: t('nichts, es gibt keine Regel', 'nothing, there is no rule'),
};

export function makeTask(n: number): PdaTask {
  const task = buildTask(n);
  // Klammersprachen: einmal sagen, wofür die Kellerzeichen stehen
  if (task.machine && task.machine.inputs.includes('(')) {
    const { de, en } = task.question;
    task.question = t(`${de} (${bracketLegend(task.machine.inputs, 'de')}.)`, `${en} (${bracketLegend(task.machine.inputs, 'en')}.)`);
  }
  return task;
}

function buildTask(n: number): PdaTask {
  const nn = Math.max(1, Math.min(TASK_MAX, Math.round(Number.isFinite(n) ? n : 1)));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 71 + kind * 113 + 5);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const e = EXAMPLES[(round + kind) % EXAMPLES.length]!;
  const m = e.machine;
  const base = { n: nn, kind, level, options: null as Txt[] | null, machine: m as Pda | null, scene: null as PdaTask['scene'], picture: 'teller' as ImageKey };
  const lang = e.title;

  switch (kind) {
    case 1: {
      // Nächste Kelleraktion (auch „keine Regel“)
      const all = allWords(m.inputs, m.inputs.length > 3 ? 4 : 6).filter((w) => w.length >= 2);
      const w = all[Math.floor(rand() * all.length)]!;
      const steps = run(m, w).steps;
      // Nur Lagen, in denen wirklich das nächste Zeichen dran ist (kein ε-Übergang)
      const stops = steps.filter((c) => c.pos < w.length && findRule(m, c.q, w[c.pos]!, c.stack[0]!)?.a !== '');
      const c = stops[Math.floor(rand() * stops.length)]!;
      const rule = findRule(m, c.q, w[c.pos]!, c.stack[0]!);
      const right = rule ? actionOf(rule) : 'none';
      return {
        ...base,
        ...choice([ACTIONS[right], ...shuffle((['push', 'pop', 'keep', 'none'] as const).filter((k) => k !== right), rand).map((k) => ACTIONS[k])], rand),
        scene: { stack: c.stack, word: w, pos: c.pos, state: c.q },
        picture: 'untersetzer',
        question: t(`${lang.de}: Zustand ${stateName(c.q)}, Keller wie abgebildet. Als Nächstes wird ${sym(w[c.pos]!)} gelesen. Was tut der Automat?`, `${lang.en}: state ${stateName(c.q)}, stack as shown. Next, ${sym(w[c.pos]!, 'en')} is read. What does the machine do?`),
        solution: rule ? t(`Es gilt ${ruleText(rule)}.`, `The rule ${ruleText(rule, 'en')} applies.`) : t(`Zu (${stateName(c.q)}, ${sym(w[c.pos]!)}, ${c.stack[0]}) gibt es keine Regel.`, `There is no rule for (${stateName(c.q)}, ${sym(w[c.pos]!, 'en')}, ${c.stack[0]}).`),
      };
    }
    case 2: {
      const w = readable(e, rand);
      const k = 2 + Math.floor(rand() * Math.max(1, w.length - 2));
      const c = afterReading(e, w, k);
      const s = c.stack;
      const top = [...new Set(m.rules.flatMap((r) => [...r.push]))].filter((x) => x !== '#');
      const others = [s.slice(1), `${s[0]}${s}`, [...s.slice(0, -1)].reverse().join('') + '#', ...top.map((x) => x + s), '#', `${top[0]}${top[0]}${s}`].filter((x) => x.endsWith('#') && x !== s);
      return {
        ...base,
        ...choice([s, ...shuffle(others, rand)].map((x) => same(x)), rand),
        picture: 'faecher',
        question: t(`${lang.de}, Wort ${w}: Was steht im Keller, nachdem ${k} Zeichen gelesen sind? Das oberste Zeichen steht links.`, `${lang.en}, word ${w}: what is on the stack after ${k} symbols have been read? The top symbol is on the left.`),
        solution: t(`Nach ${w.slice(0, k)} steht ${s} im Keller.`, `After ${w.slice(0, k)} the stack holds ${s}.`),
      };
    }
    case 3: {
      const w = acceptedWord(e, rand);
      const wrong = nearMisses(e, w, rand).slice(0, 3);
      return {
        ...base,
        ...choice([w, ...wrong].map((x) => same(word(x))), rand),
        picture: 'karten',
        question: t(`${lang.de}: Welches Wort nimmt der Automat an?`, `${lang.en}: which word does the machine accept?`),
        solution: t(`${w} wird angenommen. ${e.language.de}`, `${w} is accepted. ${e.language.en}`),
      };
    }
    case 4: {
      const w = acceptedWord(e, rand, 4);
      const h = maxHeight(run(m, w));
      return {
        ...base,
        answer: h,
        picture: 'regal',
        question: t(`${lang.de}, Wort ${w}: Wie viele Zeichen liegen höchstens gleichzeitig im Keller (ohne #)?`, `${lang.en}, word ${w}: what is the largest number of symbols on the stack at once (without #)?`),
        solution: t(`Am höchsten ist der Keller mit ${h} Zeichen über dem #.`, `The stack is highest with ${h} ${h === 1 ? 'symbol' : 'symbols'} above the #.`),
      };
    }
    case 5: {
      // Konfiguration: Zustand und Keller direkt nach dem k-ten Zeichen
      const w = readable(e, rand);
      const k = 1 + Math.floor(rand() * w.length);
      const c = run(m, w).steps.find((x) => x.pos === k)!;
      const show = (q: number, s: string) => `(${stateName(q)}, ${s})`;
      const states = [...Array(m.states).keys()];
      const others = [...states.map((q) => show(q, c.stack)), show(c.q, c.stack.slice(1) || `${c.stack[0]}#`), show(c.q, `${c.stack[0]}${c.stack}`), show(0, '#'), show(c.q, `${m.rules[0]!.push[0]}${c.stack}`)].filter((x) => x !== show(c.q, c.stack));
      return {
        ...base,
        ...choice([show(c.q, c.stack), ...shuffle(others, rand)].map(same), rand),
        picture: 'treppe',
        question: t(`${lang.de}, Wort ${w}: In welcher Lage (Zustand, Keller) ist der Automat direkt nach ${k} gelesenen Zeichen, noch vor einem ε-Übergang?`, `${lang.en}, word ${w}: in which situation (state, stack) is the machine right after reading ${k} ${k === 1 ? 'symbol' : 'symbols'}, before any ε move?`),
        solution: t(`Direkt nach ${w.slice(0, k)} ist der Automat in ${stateName(c.q)} mit Keller ${c.stack}.`, `Right after ${w.slice(0, k)} the machine is in ${stateName(c.q)} with stack ${c.stack}.`),
      };
    }
    case 6: {
      const rules = m.rules.filter((r) => r.a !== '');
      const rule = rules[Math.floor(rand() * rules.length)]!;
      const others = shuffle(m.rules.filter((r) => r !== rule), rand);
      return {
        ...base,
        ...choice([rule, ...others].map((r: Rule) => t(ruleText(r), ruleText(r, 'en'))), rand),
        picture: 'schubfach',
        question: t(`${lang.de}: Zustand ${stateName(rule.q)}, oben im Keller ${rule.X}, nächstes Zeichen ${sym(rule.a)}. Welche Regel gilt?`, `${lang.en}: state ${stateName(rule.q)}, ${rule.X} on top of the stack, next symbol ${sym(rule.a, 'en')}. Which rule applies?`),
        solution: t(ruleText(rule), ruleText(rule, 'en')),
      };
    }
    case 7: {
      const w = acceptedWord(e, rand, 3);
      const bad = nearMisses(e, w, rand)[0]!;
      const good = shuffle(allWords(m.inputs, m.inputs.length > 3 ? 6 : 8).filter((x) => x.length >= 2 && accepts(m, x)), rand).slice(0, 3);
      return {
        ...base,
        ...choice([bad, ...good].map((x) => same(word(x))), rand),
        picture: 'kreuz',
        question: t(`${lang.de}: Welches Wort nimmt der Automat NICHT an?`, `${lang.en}: which word does the machine NOT accept?`),
        solution: t(`${word(bad)} wird abgelehnt. ${e.language.de}`, `${word(bad)} is rejected. ${e.language.en}`),
      };
    }
    case 8: {
      const others = shuffle(EXAMPLES.filter((x) => x !== e), rand);
      return {
        ...base,
        ...choice([e, ...others].map((x) => x.set), rand),
        picture: 'buch',
        question: t('Welche Sprache erkennt der Automat mit diesen Regeln?', 'Which language does the machine with these rules recognise?'),
        solution: t(`${lang.de}: ${e.language.de}`, `${lang.en}: ${e.language.en}`),
      };
    }
    case 9: {
      const w = acceptedWord(e, rand, 3);
      const steps = run(m, w).steps.length - 1;
      return {
        ...base,
        answer: steps,
        picture: 'spiess',
        question: t(`${lang.de}: Wie viele Übergänge (auch ε-Übergänge) macht der Automat für das Wort ${w}?`, `${lang.en}: how many transitions (including ε moves) does the machine make for the word ${w}?`),
        solution: t(
          `${steps}: ${w.length} gelesene Zeichen und ${steps - w.length} ${steps - w.length === 1 ? 'ε-Übergang' : 'ε-Übergänge'}.`,
          `${steps}: ${w.length} symbols read and ${steps - w.length} ε ${steps - w.length === 1 ? 'move' : 'moves'}.`,
        ),
      };
    }
    case 10: {
      // Eine Regel kaputt: Welches Wort deckt den Fehler auf?
      for (let attempt = 0; ; attempt++) {
        const i = Math.floor(rand() * m.rules.length);
        const rule = m.rules[i]!;
        const push = rule.push === '' ? rule.X : rule.push === rule.X ? '' : rule.X;
        const broken: Pda = { ...m, rules: m.rules.map((r, k) => (k === i ? { ...rule, push } : r)) };
        const words = allWords(m.inputs, m.inputs.length > 3 ? 4 : 6);
        const wrong = words.filter((w) => accepts(broken, w) !== e.reference(w));
        const right = words.filter((w) => w.length >= 1 && accepts(broken, w) === e.reference(w));
        if (!wrong.length && attempt < 30) continue;
        const bad = wrong[Math.floor(rand() * Math.min(3, wrong.length))]!;
        return {
          ...base,
          ...choice([bad, ...shuffle(right, rand)].map((x) => same(word(x))), rand),
          machine: broken,
          picture: 'lupe',
          question: t(`Gewollt war: ${e.language.de} Eine Regel ist aber falsch. Welches Wort deckt den Fehler auf?`, `Intended: ${e.language.en} But one rule is wrong. Which word reveals the mistake?`),
          solution: t(`Bei ${word(bad)} antwortet der Automat falsch. Richtig wäre ${ruleText(rule)}.`, `The machine answers wrongly on ${word(bad)}. The correct rule is ${ruleText(rule, 'en')}.`),
        };
      }
    }
    case 11: {
      const k = 2 + ((round + Math.floor(rand() * 5)) % 6);
      const first = round % 2 === 0;
      return {
        ...base,
        machine: null,
        answer: first ? k + 1 : 2 * k + 2,
        picture: 'kartei',
        question: first
          ? t(`Ein DEA hat ${k} Zustände. Er liest die Wörter ε, a, aa, … Wie viele dieser Wörter muss man mindestens einsetzen, damit sicher zwei im selben Zustand enden?`, `A DFA has ${k} states. It reads the words ε, a, aa, … How many of these words are needed at least so that two surely end in the same state?`)
          : t(`Wie viele Zustände braucht ein vollständiger DEA mindestens, um genau die Wörter aⁿbⁿ mit n ≤ ${k} zu erkennen?`, `How many states does a complete DFA need at least to recognise exactly the words aⁿbⁿ with n ≤ ${k}?`),
        solution: first
          ? t(`${k + 1}: Bei ${k} Zuständen erzwingen ${k + 1} Wörter eine Wiederholung (Schubfachprinzip).`, `${k + 1}: with ${k} states, ${k + 1} words force a repetition (pigeonhole principle).`)
          : t(`${2 * k + 2}: ${k + 1} Zustände zum Zählen der a, ${k} für die b rückwärts und ein Fehlerzustand.`, `${2 * k + 2}: ${k + 1} states to count the a, ${k} for the b backwards and one error state.`),
      };
    }
    default: {
      const facts: { q: Txt; a: Txt[]; why: Txt }[] = [
        {
          q: t('Welche Sprache kann KEIN Kellerautomat erkennen?', 'Which language can NO pushdown automaton recognise?'),
          a: [t('aⁿbⁿcⁿ', 'aⁿbⁿcⁿ'), t('aⁿbⁿ', 'aⁿbⁿ'), t('korrekte Klammerausdrücke', 'correct bracket expressions'), t('w c wᴿ', 'w c wᴿ')],
          why: t('Nach dem Vergleich von a und b ist der Keller leer und die Anzahl vergessen.', 'After comparing a and b the stack is empty and the count forgotten.'),
        },
        {
          q: t('Was unterscheidet den Kellerautomaten vom endlichen Automaten?', 'What distinguishes a pushdown automaton from a finite automaton?'),
          a: [t('ein unbegrenzter Keller als Gedächtnis', 'an unbounded stack as memory'), t('viel mehr Zustände', 'many more states'), t('er darf das Band beschreiben', 'it may write on the tape'), t('er liest die Eingabe mehrmals', 'it reads the input several times')],
          why: t('Der Keller kann beliebig groß werden, die Zustandsmenge bleibt endlich.', 'The stack can grow without limit, the set of states stays finite.'),
        },
        {
          q: t('Was kann ein Kellerautomat vom Keller lesen?', 'What can a pushdown automaton read from its stack?'),
          a: [t('nur das oberste Zeichen', 'only the top symbol'), t('jedes beliebige Zeichen', 'any symbol'), t('nur das unterste Zeichen', 'only the bottom symbol'), t('die Zahl aller Zeichen', 'the number of all symbols')],
          why: t('Der Keller ist ein Stapel: Zuletzt hineingelegt, zuerst wieder heraus.', 'The stack is last in, first out.'),
        },
        {
          q: t('Welches Palindrom-Problem schafft ein deterministischer Kellerautomat nicht?', 'Which palindrome problem is out of reach for a deterministic pushdown automaton?'),
          a: [t('Palindrome ohne Mittelzeichen', 'palindromes without a middle symbol'), t('w c wᴿ', 'w c wᴿ'), t('aⁿbⁿ', 'aⁿbⁿ'), t('Klammerausdrücke', 'bracket expressions')],
          why: t('Ohne Mittelzeichen weiß er nicht, wo die zweite Hälfte beginnt.', 'Without a middle symbol it does not know where the second half begins.'),
        },
        {
          q: t('Welche Sprachen erkennen nichtdeterministische Kellerautomaten?', 'Which languages do nondeterministic pushdown automata recognise?'),
          a: [t('genau die kontextfreien', 'exactly the context-free ones'), t('genau die regulären', 'exactly the regular ones'), t('genau die kontextsensitiven', 'exactly the context-sensitive ones'), t('alle berechenbaren', 'all computable ones')],
          why: t('Nichtdeterministische Kellerautomaten und kontextfreie Grammatiken sind gleich stark.', 'Nondeterministic pushdown automata and context-free grammars are equally powerful.'),
        },
      ];
      const f = facts[(round + Math.floor(rand() * facts.length)) % facts.length]!;
      return { ...base, machine: null, ...choice(f.a, rand), picture: 'reifen', question: f.q, solution: f.why };
    }
  }
}

export function checkTask(task: PdaTask, input: string): 'ok' | 'wrong' | 'invalid' {
  const s = input.trim();
  if (!/^\d{1,5}$/.test(s)) return 'invalid';
  const n = Number(s);
  if (task.options) {
    if (n < 1 || n > task.options.length) return 'invalid';
    return n - 1 === task.answer ? 'ok' : 'wrong';
  }
  return n === task.answer ? 'ok' : 'wrong';
}

