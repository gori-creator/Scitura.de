/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Wörter und Schlüssel wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Krypto-Kern.
 */
import { seededRandom } from '../../../sim-core';
import { ALPHABET, caesar, factorial, keywordAlphabet, letterIndex, mod, shiftLetter, substitute } from '../../../sim-core/info';
import { sumText } from './scene-disc';
import { txt, type Txt } from './model';

export const TASK_COUNT = 12;

export interface CaesarTask {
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
  /** Chiffrierscheibe neben der Aufgabe (Stellung = Schlüssel). */
  disc?: number;
}

/** Kurze Wörter für Aufgaben (je Sprache gleich viele). */
const WORDS = {
  de: ['HUND', 'BAUM', 'ZUG', 'WALD', 'MOND', 'YACHT', 'FISCH', 'VOGEL', 'BERG', 'WOLKE', 'PIZZA', 'STERN'],
  en: ['BIRD', 'TREE', 'ZOO', 'WOOD', 'MOON', 'YACHT', 'FISH', 'HOUSE', 'HILL', 'CLOUD', 'PIZZA', 'STAR'],
};
/** Wörter mit doppelten Buchstaben: Das Muster bleibt im Geheimtext erhalten. */
const DOUBLES = { de: ['KAFFEE', 'WASSER', 'PUDDING', 'KAMMER', 'BANANE', 'TEPPICH'], en: ['COFFEE', 'LETTER', 'PUDDING', 'HAMMER', 'BANANA', 'BALLOON'] };
/** Längere Wörter zum Knacken: Bei kurzen könnte zufällig ein zweites Wort entstehen. */
const LONG = { de: ['WOLKE', 'STERN', 'VOGEL', 'FISCH', 'GARTEN', 'FENSTER'], en: ['CLOUD', 'HOUSE', 'YACHT', 'GARDEN', 'WINDOW', 'SCHOOL'] };
const KEYWORDS = { de: ['SCHULE', 'GARTEN', 'LAMPE', 'FENSTER', 'MUSIK', 'TIGER'], en: ['SCHOOL', 'GARDEN', 'LAMP', 'WINDOW', 'MUSIC', 'TIGER'] };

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
  const unique = items.filter((t) => !seen.has(`${t.de}|${t.en}`) && seen.add(`${t.de}|${t.en}`)).slice(0, 4);
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

const both = (f: (lang: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));

/** Buchstabenmuster, z. B. KAFFEE → 0-1-2-2-3-3. */
export function pattern(w: string): string {
  const seen: string[] = [];
  return [...w]
    .map((c) => {
      if (!seen.includes(c)) seen.push(c);
      return seen.indexOf(c);
    })
    .join('-');
}

/** Rechenweg eines Worts: H → K, U → X. */
const steps = (w: string, k: number): string => [...w].map((c) => `${c} → ${shiftLetter(c, k)}`).join(', ');

const KERCK: { right: Txt; wrong: [Txt, Txt]; why: Txt }[] = [
  {
    right: txt('Nur der Schlüssel muss geheim bleiben.', 'Only the key has to stay secret.'),
    wrong: [txt('Das Verfahren muss geheim bleiben.', 'The method has to stay secret.'), txt('Niemand darf den Geheimtext sehen.', 'Nobody may see the ciphertext.')],
    why: txt('Verfahren werden früher oder später bekannt, und Geheimtexte werden abgefangen. Ein Schlüssel lässt sich leicht wechseln.', 'Sooner or later methods become known, and ciphertexts are intercepted. A key is easy to change.'),
  },
  {
    right: txt('Ein öffentliches, geprüftes Verfahren mit geheimem Schlüssel.', 'A public, well-checked method with a secret key.'),
    wrong: [txt('Ein selbst erfundenes Verfahren, das niemand kennt.', 'A home-made method that nobody knows.'), txt('Caesar mit einem Schlüssel, den nur zwei Personen kennen.', 'Caesar with a key that only two people know.')],
    why: txt(
      'Viele Fachleute haben nach Fehlern gesucht. Bei einem eigenen Verfahren fehlt diese Prüfung, und Caesar hat zu wenige Schlüssel.',
      'Many experts have looked for mistakes. A home-made method lacks this check, and Caesar has too few keys.',
    ),
  },
  {
    right: txt('Den Schlüssel wechseln.', 'Change the key.'),
    wrong: [txt('Ein neues Verfahren erfinden.', 'Invent a new method.'), txt('Den Text zweimal mit demselben Schlüssel verschlüsseln.', 'Encrypt the text twice with the same key.')],
    why: txt('Die Sicherheit steckt im Schlüssel. Ist er bekannt, reicht ein neuer; das Verfahren kann bleiben.', 'The security lies in the key. If it is known, a new one is enough; the method can stay.'),
  },
];
const KERCK_Q: Txt[] = [
  txt('Was verlangt das Prinzip von Kerckhoffs?', 'What does Kerckhoffs’s principle demand?'),
  txt('Womit schützt du eine wichtige Nachricht am besten?', 'What protects an important message best?'),
  txt('Ein sicheres Verfahren ist im Einsatz. Eve hat den Schlüssel gefunden. Was hilft?', 'A secure method is in use. Eve has found the key. What helps?'),
];

/** Rechnungen und Pfeile nicht am Zeilenende trennen. */
const glue = (t: string): string => t.replace(/ ([+−=·→]) /g, '\u00a0$1\u00a0');

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Wörtern und Schlüsseln von vorn). */
export function makeTask(n: number): CaesarTask {
  const t = build(n);
  return { ...t, solution: both((l) => glue(t.solution[l])) };
}

function build(n: number): CaesarTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 67 + kind * 103 + 3);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level, options: null };
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const word = (shift = 0) => {
    const i = (round + shift) % WORDS.de.length;
    return { de: WORDS.de[i]!, en: WORDS.en[i]! };
  };

  switch (kind) {
    case 1: {
      // Buchstabe an der Scheibe ablesen
      const k = int(2, 12);
      const p = ALPHABET[int(0, 25)]!;
      const right = shiftLetter(p, k);
      return {
        ...base,
        ...choice(
          [right, shiftLetter(p, -k), shiftLetter(p, k + 1), shiftLetter(p, k - 1)].map((c) => txt(c, c)),
          rand,
        ),
        mono: true,
        disc: k,
        question: txt(`Die Scheibe steht auf Schlüssel ${k}. Außen steht der Klartext. Welcher Geheimbuchstabe gehört zu ${p}?`, `The disc is set to key ${k}. The plaintext is outside. Which cipher letter belongs to ${p}?`),
        solution: txt(`Außen ${p} suchen, innen ablesen: ${right}. Mit Nummern: ${sumText(p, k, 'ver')}.`, `Find ${p} outside and read inside: ${right}. With numbers: ${sumText(p, k, 'ver')}.`),
      };
    }
    case 2: {
      // Wort verschlüsseln
      const w = word();
      const k = int(1, 6);
      return {
        ...base,
        ...choice(
          [k, -k, k + 1, k + 2].map((x) => both((l) => caesar(w[l], x))),
          rand,
        ),
        mono: true,
        question: both((l) => (l === 'de' ? `Verschlüssele ${w.de} mit dem Schlüssel ${k}.` : `Encrypt ${w.en} with the key ${k}.`)),
        solution: both((l) => `${steps(w[l], k)}. ${l === 'de' ? 'Nach Z geht es mit A weiter.' : 'After Z it continues with A.'}`),
      };
    }
    case 3: {
      // Wort entschlüsseln
      const w = word(5);
      const k = int(2, 7);
      return {
        ...base,
        ...choice(
          [0, 2 * k, 1, -1].map((x) => both((l) => caesar(w[l], x))),
          rand,
        ),
        mono: true,
        question: both((l) => (l === 'de' ? `Entschlüssele ${caesar(w.de, k)}. Der Schlüssel ist ${k}.` : `Decrypt ${caesar(w.en, k)}. The key is ${k}.`)),
        solution: both((l) => (l === 'de' ? `Beim Entschlüsseln ${k} Stellen zurück: ${steps(caesar(w.de, k), -k)}.` : `To decrypt, go back ${k} places: ${steps(caesar(w.en, k), -k)}.`)),
      };
    }
    case 4: {
      // Schlüssel aus einem Paar
      const k = int(3, 22);
      const i = int(0, 25);
      const [p, c] = [ALPHABET[i]!, shiftLetter(ALPHABET[i]!, k)];
      const raw = letterIndex(c) - i;
      const way = raw >= 0 ? `${letterIndex(c)} − ${i} = ${raw}` : `${letterIndex(c)} − ${i} + 26 = ${k}`;
      return {
        ...base,
        answer: k,
        question: txt(`Bei einer Caesar-Verschlüsselung wird aus ${p} der Buchstabe ${c}. Welcher Schlüssel (1 bis 25) wurde benutzt?`, `With a Caesar cipher, ${p} becomes ${c}. Which key (1 to 25) was used?`),
        solution: txt(`Nummern vergleichen (A = 0): ${way}. Der Schlüssel ist ${k}.`, `Compare the numbers (A = 0): ${way}. The key is ${k}.`),
      };
    }
    case 5: {
      // Schlüssel an der Scheibe ablesen
      const k = int(4, 21);
      return {
        ...base,
        answer: k,
        disc: k,
        question: txt('Auf welchen Schlüssel ist diese Scheibe eingestellt? Außen steht der Klartext, innen der Geheimtext.', 'Which key is this disc set to? The plaintext is outside, the ciphertext inside.'),
        solution: txt(`Unter dem A steht ${ALPHABET[k]}. Das ist der Buchstabe Nr. ${k} (A = 0), also ist der Schlüssel ${k}.`, `Below A there is ${ALPHABET[k]}. That is letter no. ${k} (A = 0), so the key is ${k}.`),
      };
    }
    case 6: {
      // Muster bleibt erhalten
      const w = { de: DOUBLES.de[round % 6]!, en: DOUBLES.en[round % 6]! };
      const k = int(2, 20);
      const others = (l: 'de' | 'en') => DOUBLES[l].filter((x) => pattern(x) !== pattern(w[l]) && x.length >= w[l].length).map((x) => x.slice(0, w[l].length));
      const fill = (l: 'de' | 'en', i: number) => {
        const list = others(l).filter((x) => pattern(x) !== pattern(w[l]));
        return caesar(list[i % list.length] ?? 'ABCDEFG'.slice(0, w[l].length), k + 3 * i + 1);
      };
      return {
        ...base,
        ...choice([both((l) => caesar(w[l], k)), both((l) => fill(l, 0)), both((l) => fill(l, 1))], rand),
        mono: true,
        question: both((l) => (l === 'de' ? `${w.de} wurde mit Caesar verschlüsselt, der Schlüssel ist unbekannt. Welcher Geheimtext kann es sein?` : `${w.en} was encrypted with Caesar, the key is unknown. Which ciphertext can it be?`)),
        solution: both((l) =>
          l === 'de'
            ? `Gleiche Buchstaben bleiben gleich. Nur ${caesar(w.de, k)} hat an denselben Stellen gleiche Buchstaben wie ${w.de} (Schlüssel ${k}).`
            : `Equal letters stay equal. Only ${caesar(w.en, k)} has equal letters in the same places as ${w.en} (key ${k}).`,
        ),
      };
    }
    case 7: {
      // Kurzen Geheimtext knacken
      const w = { de: LONG.de[round % 6]!, en: LONG.en[round % 6]! };
      const k = int(2, 24);
      return {
        ...base,
        answer: k,
        question: both((l) => (l === 'de' ? `Knacke ${caesar(w.de, k)}. Der Klartext ist ein deutsches Wort. Welcher Schlüssel wurde benutzt?` : `Break ${caesar(w.en, k)}. The plaintext is an English word. Which key was used?`)),
        solution: both((l) => (l === 'de' ? `Die Schlüssel der Reihe nach probieren, bis ein Wort entsteht: Mit ${k} ist es ${w.de}.` : `Try the keys one after another until a word appears: with ${k} it is ${w.en}.`)),
      };
    }
    case 8: {
      // Zweimal verschlüsseln
      const a = int(5, 22);
      const b = 26 - a + int(1, 8);
      const k = mod(a + b);
      return {
        ...base,
        answer: k,
        question: txt(
          `Ein Text wird erst mit Schlüssel ${a}, dann noch einmal mit Schlüssel ${b} verschlüsselt. Welcher einzelne Schlüssel (0 bis 25) ergibt denselben Geheimtext?`,
          `A text is encrypted first with key ${a} and then again with key ${b}. Which single key (0 to 25) gives the same ciphertext?`,
        ),
        solution: txt(
          `Verschiebungen addieren sich: ${a} + ${b} = ${a + b}, ${a + b} − 26 = ${k}. Zweimal verschlüsseln ist nicht sicherer.`,
          `Shifts add up: ${a} + ${b} = ${a + b}, ${a + b} − 26 = ${k}. Encrypting twice is not more secure.`,
        ),
      };
    }
    case 9: {
      // Entschlüsseln durch Verschlüsseln
      const k = int(3, 23);
      return {
        ...base,
        answer: 26 - k,
        question: txt(
          `Ein Gerät kann nur verschlüsseln. Ein Geheimtext entstand mit Schlüssel ${k}. Mit welchem Schlüssel (1 bis 25) musst du ihn noch einmal verschlüsseln, damit der Klartext erscheint?`,
          `A device can only encrypt. A ciphertext was made with key ${k}. With which key (1 to 25) do you have to encrypt it again to get the plaintext?`,
        ),
        solution: txt(`Beide Schlüssel müssen zusammen 26 ergeben, dann ist man wieder am Anfang: 26 − ${k} = ${26 - k}.`, `Both keys must add up to 26, then you are back at the start: 26 − ${k} = ${26 - k}.`),
      };
    }
    case 10: {
      // Schlüsselwort-Alphabet
      const kw = { de: KEYWORDS.de[round % 6]!, en: KEYWORDS.en[round % 6]! };
      const w = word(2);
      return {
        ...base,
        ...choice([both((l) => substitute(w[l], keywordAlphabet(kw[l]))), both((l) => caesar(w[l], letterIndex(kw[l][0]!))), both((l) => substitute(w[l], keywordAlphabet(kw[l].slice(1))))], rand),
        mono: true,
        question: both((l) =>
          l === 'de'
            ? `Das Geheimtextalphabet beginnt mit dem Schlüsselwort ${kw.de} (doppelte Buchstaben nur einmal), danach folgen die übrigen Buchstaben von A bis Z. Verschlüssele ${w.de}.`
            : `The cipher alphabet starts with the keyword ${kw.en} (repeated letters only once), then the remaining letters follow from A to Z. Encrypt ${w.en}.`,
        ),
        solution: both((l) => {
          const a = keywordAlphabet(kw[l]);
          return `Alphabet: ${a}. ${[...w[l]].map((c) => `${c} → ${substitute(c, a)}`).join(', ')}.`;
        }),
      };
    }
    case 11: {
      // Schlüsselraum bei kleinem Alphabet
      const m = 3 + (round % 4);
      const f = Number(factorial(m));
      const product = Array.from({ length: m }, (_, i) => m - i).join(' · ');
      return {
        ...base,
        answer: f,
        question: txt(
          `Eine Geheimsprache hat nur ${m} Buchstaben. Jeder Buchstabe wird durch einen Buchstaben dieses Alphabets ersetzt, keiner doppelt. Wie viele verschiedene Tauschtabellen gibt es?`,
          `A secret language has only ${m} letters. Each letter is replaced by a letter of this alphabet, none twice. How many different substitution tables are there?`,
        ),
        solution: txt(
          `Für den ersten Buchstaben gibt es ${m} Möglichkeiten, für jeden weiteren eine weniger: ${product} = ${f}. Darin ist auch die Tabelle enthalten, die nichts ändert.`,
          `There are ${m} choices for the first letter and one fewer for each further letter: ${product} = ${f}. This includes the table that changes nothing.`,
        ),
      };
    }
    default: {
      const i = round % KERCK.length;
      const q = KERCK[i]!;
      return { ...base, ...choice([q.right, ...q.wrong], rand), question: KERCK_Q[i]!, solution: q.why };
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer 1 … n, sonst eine ganze Zahl. */
export function checkTask(task: CaesarTask, input: string): 'ok' | 'wrong' | 'invalid' {
  const s = input.trim();
  if (!/^\d{1,6}$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) {
    if (x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return x === task.answer ? 'ok' : 'wrong';
}
