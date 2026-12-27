/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Automaten und Wörter wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell.
 */
import { seededRandom } from '../../../sim-core';
import { accepts, countWords, difference, minimalStates, run, setTarget, shortestAccepted, stateName, toggleAccept, words, type Dfa } from '../../../sim-core/info';
import { EVERYDAY, LANGUAGES, languageById, randomDfa, txt, wordText, type Everyday, type LangId, type Txt } from './model';

export const TASK_COUNT = 12;

export interface DfaTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  mono?: boolean;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  /** Diagramm neben der Aufgabe. */
  show: Dfa | null;
  /** Namen und Ereignisse beim Alltagsautomaten. */
  everyday?: Everyday;
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste ist die richtige. Doppelte fallen weg. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const seen = new Set<string>();
  const unique = items.filter((t) => !seen.has(t.de) && seen.add(t.de)).slice(0, 4);
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

const same = (s: string): Txt => txt(s, s);

/** Weg als Text: q0 –a→ q1 –b→ q0. */
export function pathText(d: Dfa, w: string, name: (q: number | null) => string = (q) => (q === null ? '✗' : stateName(q))): string {
  const p = run(d, w).path;
  return [...w].reduce((s, c, i) => `${s} –${c}→ ${name(p[i + 1]!)}`, name(p[0]!));
}

/** Warum das nicht geht: Sprachen, für die kein endlicher Automat reicht. */
const NOT_REGULAR: { rule: Txt; why: Txt }[] = [
  {
    rule: txt('erst einige a, dann genauso viele b', 'first some a, then equally many b'),
    why: txt('Der Automat müsste die a beliebig weit zählen. Mit endlich vielen Zuständen geht das nicht.', 'The automaton would have to count the a without limit. That is impossible with finitely many states.'),
  },
  {
    rule: txt('vorwärts und rückwärts gelesen gleich', 'the same read forwards and backwards'),
    why: txt(
      'Der Automat müsste sich die ganze erste Hälfte merken. Sie kann beliebig lang sein, die Zahl der Zustände aber nicht.',
      'The automaton would have to remember the whole first half. It can be arbitrarily long, but the number of states cannot.',
    ),
  },
  {
    rule: txt('gleich viele a wie b', 'as many a as b'),
    why: txt('Der Unterschied zwischen a und b kann beliebig groß werden. Dafür reichen endlich viele Zustände nicht.', 'The difference between a and b can grow without limit. Finitely many states are not enough for that.'),
  },
];

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Automaten von vorn). */
export function makeTask(n: number): DfaTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 59 + kind * 101 + 7);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level, options: null, show: null as Dfa | null };
  const word = (len: number, abc = 'ab') => Array.from({ length: len }, () => abc[Math.floor(rand() * abc.length)]).join('');

  switch (kind) {
    case 1: {
      const e = EVERYDAY[round % EVERYDAY.length]!;
      const abc = e.dfa.alphabet;
      let w = '';
      for (let t = 0; t < 40; t++) {
        w = word(e.id === 'licht' ? 4 + (Math.floor(round / EVERYDAY.length) % 2) : 3, abc.join(''));
        if (new Set(run(e.dfa, w).path).size >= 3 || (e.states.length === 2 && new Set(w).size === 2)) break;
      }
      const end = run(e.dfa, w).path[w.length]!;
      const others = shuffle(
        e.states.map((_, i) => i).filter((i) => i !== end),
        rand,
      );
      const say = (lang: 'de' | 'en') => [...w].map((c) => e.events[abc.indexOf(c)]![lang]).join(', ');
      const way = (lang: 'de' | 'en') =>
        run(e.dfa, w)
          .path.map((q) => e.states[q!]![lang])
          .join(' → ');
      return {
        ...base,
        ...choice(
          [end, ...others].map((i) => e.states[i]!),
          rand,
        ),
        show: e.dfa,
        everyday: e,
        question: txt(
          `${e.title.de}: Start bei „${e.states[0]!.de}“. Dann geschieht: ${say('de')}. In welchem Zustand ist der Automat danach?`,
          `${e.title.en}: starting at “${e.states[0]!.en}”. Then this happens: ${say('en')}. In which state is the automaton afterwards?`,
        ),
        solution: txt(`Pfeil für Pfeil: ${way('de')}.`, `Arrow by arrow: ${way('en')}.`),
      };
    }
    case 2: {
      const d = randomDfa(3, rand);
      const w = word(4);
      const end = run(d, w).path[4]!;
      return {
        ...base,
        ...choice(
          [end, ...[0, 1, 2].filter((i) => i !== end)].map((i) => same(stateName(i))),
          rand,
        ),
        mono: true,
        show: d,
        question: txt(`Der Automat liest das Wort ${w}. In welchem Zustand endet er?`, `The automaton reads the word ${w}. In which state does it end?`),
        solution: same(`${pathText(d, w)}`),
      };
    }
    case 3: {
      const d = randomDfa(3, rand);
      const q = Math.floor(rand() * 3);
      const s = Math.floor(rand() * 2);
      const to = d.delta[q]![s]!;
      const c = 'ab'[s]!;
      return {
        ...base,
        ...choice(
          [to, ...[0, 1, 2].filter((i) => i !== to)].map((i) => same(stateName(i))),
          rand,
        ),
        mono: true,
        show: d,
        question: txt(`Was steht in der Übergangstabelle in Zeile ${stateName(q)} und Spalte ${c}?`, `What is in the transition table in row ${stateName(q)}, column ${c}?`),
        solution: txt(`Der Pfeil mit ${c}, der bei ${stateName(q)} beginnt, endet bei ${stateName(to)}.`, `The arrow with ${c} that starts at ${stateName(q)} ends at ${stateName(to)}.`),
      };
    }
    case 4: {
      const wantYes = round % 2 === 0;
      let d = randomDfa(3, rand);
      let yes: string[] = [];
      let no: string[] = [];
      for (let t = 0; t < 60; t++) {
        const all = shuffle(
          words(d.alphabet, 4).filter((x) => x.length >= 2),
          rand,
        );
        yes = all.filter((x) => accepts(d, x));
        no = all.filter((x) => !accepts(d, x));
        if (yes.length >= 3 && no.length >= 3) break;
        d = randomDfa(3, rand);
      }
      const [good, bad] = wantYes ? [yes, no] : [no, yes];
      const w = good[0]!;
      return {
        ...base,
        ...choice([w, ...bad.slice(0, 3)].map(same), rand),
        mono: true,
        show: d,
        question: wantYes ? txt('Welches Wort akzeptiert dieser Automat?', 'Which word does this automaton accept?') : txt('Welches Wort akzeptiert dieser Automat nicht?', 'Which word does this automaton not accept?'),
        solution: txt(`${pathText(d, w)}. Das ist ${wantYes ? 'ein' : 'kein'} Endzustand.`, `${pathText(d, w)}. That is ${wantYes ? 'an' : 'not an'} accepting state.`),
      };
    }
    case 5: {
      const k = 2 + (round % 3);
      const q = 3 + (Math.floor(round / 2) % 4);
      return {
        ...base,
        question: txt(`Ein vollständiger Automat hat ${q} Zustände und ${k} Eingabezeichen. Wie viele Übergänge hat er?`, `A complete automaton has ${q} states and ${k} input symbols. How many transitions does it have?`),
        answer: q * k,
        solution: txt(
          `Aus jedem Zustand geht für jedes Zeichen genau ein Übergang: ${q} · ${k} = ${q * k}. Stehen zwei Zeichen an einem Pfeil, sind das zwei Übergänge.`,
          `Every state has exactly one transition per symbol: ${q} · ${k} = ${q * k}. Two symbols on one arrow are two transitions.`,
        ),
      };
    }
    case 6: {
      const pool: LangId[] = ['gerade', 'enda', 'ab', 'mita', 'endab', 'wechsel'];
      const l = languageById(pool[round % pool.length]!)!;
      const others = shuffle(
        LANGUAGES.filter((x) => x.id !== l.id && x.dfa.alphabet.join('') === 'ab' && x.id !== 'geru'),
        rand,
      );
      return {
        ...base,
        ...choice(
          [l, ...others].map((x) => x.rule),
          rand,
        ),
        show: l.dfa,
        question: txt('Welche Wörter akzeptiert dieser Automat?', 'Which words does this automaton accept?'),
        solution: txt(`Das merken sich die Zustände: ${l.memory.map((m, i) => `${stateName(i)} = ${m.de}`).join('; ')}.`, `This is what the states remember: ${l.memory.map((m, i) => `${stateName(i)} = ${m.en}`).join('; ')}.`),
      };
    }
    case 7: {
      let d = randomDfa(4, rand);
      for (let t = 0; t < 200 && (shortestAccepted(d) ?? '').length < 2; t++) d = randomDfa(4, rand);
      const w = shortestAccepted(d) ?? '';
      return {
        ...base,
        show: d,
        question: txt('Wie viele Zeichen hat das kürzeste Wort, das dieser Automat akzeptiert?', 'How many symbols does the shortest word accepted by this automaton have?'),
        answer: w.length,
        solution: txt(
          `Kürzester Weg vom Start zu einem Endzustand: ${pathText(d, w)}. Das Wort ${wordText(w)} hat ${w.length} Zeichen.`,
          `Shortest way from the start to an accepting state: ${pathText(d, w)}. The word ${wordText(w)} has ${w.length} symbols.`,
        ),
      };
    }
    case 8: {
      let d = randomDfa(3, rand);
      const ok = (x: Dfa) => countWords(x, 3) >= 2 && countWords(x, 3) <= 6;
      for (let t = 0; t < 200 && !ok(d); t++) d = randomDfa(3, rand);
      const list = words(d.alphabet, 3).filter((w) => w.length === 3 && accepts(d, w));
      return {
        ...base,
        show: d,
        question: txt('Wie viele Wörter mit genau 3 Zeichen akzeptiert dieser Automat?', 'How many words with exactly 3 symbols does this automaton accept?'),
        answer: list.length,
        solution: txt(`Von den 8 Wörtern mit 3 Zeichen sind es ${list.length}: ${list.join(', ')}.`, `Of the 8 words with 3 symbols it is ${list.length}: ${list.join(', ')}.`),
      };
    }
    case 9: {
      const pool: LangId[] = ['endab', 'geru', 'drei', 'enda', 'bin3', 'ab'];
      const l = languageById(pool[round % pool.length]!)!;
      const k = minimalStates(l.dfa, true);
      return {
        ...base,
        question: txt(`Wie viele Zustände braucht ein vollständiger Automat mindestens für diese Sprache? ${l.rule.de}`, `How many states does a complete automaton need at least for this language? ${l.rule.en}`),
        answer: k,
        solution: txt(`${k} Zustände. Der Automat muss unterscheiden: ${l.memory.map((m) => m.de).join('; ')}.`, `${k} states. The automaton has to distinguish: ${l.memory.map((m) => m.en).join('; ')}.`),
      };
    }
    case 10: {
      // Ein Fehler in der Musterlösung: verbogener Pfeil oder falscher Endzustand
      const pool: LangId[] = ['ab', 'endab', 'drei', 'gerade', 'geru', 'enda'];
      const l = languageById(pool[round % pool.length]!)!;
      let bad = l.dfa;
      let w: string | null = null;
      for (let t = 0; t < 300; t++) {
        const q = Math.floor(rand() * l.dfa.states.length);
        bad = rand() < 0.75 ? setTarget(l.dfa, q, Math.floor(rand() * 2), Math.floor(rand() * l.dfa.states.length)) : toggleAccept(l.dfa, q);
        w = difference(bad, l.dfa);
        const okWords = words(l.dfa.alphabet, 4).filter((x) => x && accepts(bad, x) === l.has(x));
        if (w && w.length >= 1 && w.length <= 4 && okWords.length >= 6) break;
      }
      const good = w ?? 'a';
      const fine = shuffle(
        words(l.dfa.alphabet, 4).filter((x) => x && Math.abs(x.length - good.length) <= 1 && accepts(bad, x) === l.has(x)),
        rand,
      );
      const should = l.has(good);
      return {
        ...base,
        ...choice([good, ...fine.slice(0, 3)].map(same), rand),
        mono: true,
        show: bad,
        question: txt(`Gesucht war: ${l.rule.de} Dieser Automat hat einen Fehler. Welches Wort zeigt ihn?`, `Wanted: ${l.rule.en} This automaton has a mistake. Which word reveals it?`),
        solution: txt(
          `${good} gehört ${should ? '' : 'nicht '}zur Sprache, der Automat ${should ? 'lehnt es aber ab' : 'akzeptiert es aber'}: ${pathText(bad, good)}. Die anderen Wörter behandelt er richtig.`,
          `${good} ${should ? 'belongs' : 'does not belong'} to the language, but the automaton ${should ? 'rejects' : 'accepts'} it: ${pathText(bad, good)}. It treats the other words correctly.`,
        ),
      };
    }
    case 11: {
      const x = NOT_REGULAR[round % NOT_REGULAR.length]!;
      const others = shuffle(
        LANGUAGES.filter((l) => l.dfa.alphabet.join('') === 'ab'),
        rand,
      );
      return {
        ...base,
        ...choice([x.rule, ...others.map((l) => l.title)], rand),
        question: txt('Wörter aus a und b: Für welche Eigenschaft gibt es keinen endlichen Automaten?', 'Words made of a and b: for which property is there no finite automaton?'),
        solution: x.why,
      };
    }
    default: {
      // Fehlender Pfeil: Für welche Wörter wird das zum Fehlerzustand?
      const l = languageById((['anfab', 'max2', 'wechsel'] as const)[round % 3]!)!;
      const stuck = shuffle(
        words(l.dfa.alphabet, 5).filter((w) => w.length >= 3 && run(l.dfa, w).stuck >= 0),
        rand,
      );
      const fine = shuffle(
        words(l.dfa.alphabet, 5).filter((w) => w.length >= 3 && run(l.dfa, w).stuck < 0),
        rand,
      );
      const w = stuck[0]!;
      const at = run(l.dfa, w).stuck;
      return {
        ...base,
        ...choice([w, ...fine.slice(0, 3)].map(same), rand),
        mono: true,
        show: l.dfa,
        question: txt('Hier ist nicht jeder Pfeil gezeichnet. Bei welchem Wort landet der Automat im Fehlerzustand?', 'Not every arrow is drawn here. For which word does the automaton end up in the error state?'),
        solution: txt(
          `${pathText(l.dfa, w)}. Beim Zeichen Nr. ${at + 1} fehlt der Pfeil. Ab da ist das Wort abgelehnt, egal was noch kommt.`,
          `${pathText(l.dfa, w)}. The arrow for symbol no. ${at + 1} is missing. From then on the word is rejected, whatever follows.`,
        ),
      };
    }
  }
}

/** Antwort prüfen: Nummer einer Antwort oder eine Zahl. */
export function checkTask(task: DfaTask, answer: string): 'ok' | 'wrong' | 'invalid' {
  const s = answer.trim();
  if (!/^\d{1,4}$/.test(s)) return 'invalid';
  const v = Number(s);
  if (task.options) {
    if (v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return v === task.answer ? 'ok' : 'wrong';
}
