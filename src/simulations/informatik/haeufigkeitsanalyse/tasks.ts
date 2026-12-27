/**
 * Übungsaufgaben: 12 Arten, 1 bis 6 auf dem Grundniveau, 7 bis 12 auf erhöhtem
 * Niveau. Wörter und Zahlen wechseln mit der Aufgabennummer (reproduzierbar);
 * jede Lösung wird aus der Rechenlogik berechnet.
 */
import { seededRandom } from '../../../sim-core';
import { ALPHABET, caesar, count, letterIndex, shiftLetter } from '../../../sim-core/info';
import { chiSquare, codeShares, letterList, pairList, ranking, txt, type Lang, type Txt } from './model';

export const TASK_COUNT = 12;

export interface FreqTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Kurzer Text bzw. kleine Tabelle unter der Frage (Festbreite). */
  show?: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  mono?: boolean;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

const both = (f: (l: Lang) => string): Txt => txt(f('de'), f('en'));
const plain = (s: string): Txt => txt(s, s);

const COUNT_TEXTS: Record<Lang, readonly string[]> = {
  de: ['DER BAUER BAUT EIN HAUS AUS HOLZ', 'ANNA BADET IM KALTEN SEE', 'DIE NEUE SCHULE LIEGT AM WALD', 'ROLF ROLLT DAS FASS ZUM HOF', 'MAMA KOCHT SUPPE MIT NUDELN', 'PAPA HOLT DIE LEITER AUS DEM KELLER', 'IM SOMMER SINGEN VIELE VOEGEL', 'TINA MALT EIN BUNTES BILD'],
  en: ['THE FARMER BUILDS A HOUSE OF WOOD', 'ANNA IS SWIMMING IN THE COLD LAKE', 'THE NEW SCHOOL IS BY THE FOREST', 'ROLF ROLLS THE BARREL TO THE YARD', 'MUM IS COOKING SOUP WITH NOODLES', 'DAD FETCHES THE LADDER FROM THE CELLAR', 'MANY BIRDS SING IN THE SUMMER', 'TINA PAINTS A COLOURFUL PICTURE'],
};

/** Sätze, in denen ein Buchstabe klar vorn liegt. */
const TOP_TEXTS: Record<Lang, readonly string[]> = {
  de: ['DIE EULE SIEHT IN DER NACHT', 'ANNAS BANANE AM STRAND', 'OTTOS ROTES BOOT ROLLT', 'IM MAI MIMT TIM DEN CLOWN', 'DIE SCHWESTER SPIELT LEISE', 'LOLAS LUSTIGE LAMPE LEUCHTET'],
  en: ['THE BEES SEE THE TREES', 'A BANANA AT A BAZAAR', 'TOM BOOKS TOO MANY ROOMS', 'MIMI AND HIS LITTLE BIKE', 'SUSAN SELLS SIX SPOONS', 'LOLA LIKES LEMON LOLLIES'],
};

/** Wörter zum Entschlüsseln. */
const WORDS: Record<Lang, readonly string[]> = {
  de: ['SEE', 'TEE', 'BEET', 'REGEN', 'LESEN', 'NEBEL', 'BESEN', 'LEHM'],
  en: ['SEA', 'TEA', 'BEET', 'SEVEN', 'LEVER', 'NEEDLE', 'BEEF', 'THEME'],
};

/** Paar-Texte: ein Paar kommt am häufigsten vor. */
const PAIR_TEXTS: Record<Lang, readonly string[]> = {
  de: ['ENTEN ESSEN BEERENSEMMELN', 'ICH SUCHE DEN BUCHFINKEN NACH DER SCHULE', 'DER BERG MERKT DER WERKER', 'DIE BIENE FLIEGT IN DIE TIEFE WIESE', 'UNSER HUND RENNT RUND UM DEN BRUNNEN'],
  en: ['THE OTHER THING THEY THOUGHT', 'HE HELPS HIM TO THE HEDGE', 'IN THE SPRING THE RING SINGS', 'ANNA AND ANDY PLAN AN ANSWER', 'EAT THE PEAR AND THE PEA'],
};

/** Drei-Buchstaben-Wörter mit einem bekannten Buchstaben an fester Stelle. */
const SHORT: Record<Lang, readonly { word: string; wrong: [string, string, string] }[]> = {
  de: [
    { word: 'DIE', wrong: ['DER', 'UND', 'DAS'] },
    { word: 'UND', wrong: ['DIE', 'DER', 'ICH'] },
    { word: 'DER', wrong: ['DIE', 'DAS', 'UND'] },
    { word: 'ICH', wrong: ['UND', 'DIE', 'MIT'] },
    { word: 'MIT', wrong: ['VON', 'DAS', 'UND'] },
    { word: 'VON', wrong: ['MIT', 'DIE', 'BEI'] },
  ],
  en: [
    { word: 'THE', wrong: ['AND', 'FOR', 'ARE'] },
    { word: 'AND', wrong: ['THE', 'FOR', 'BUT'] },
    { word: 'FOR', wrong: ['THE', 'AND', 'ARE'] },
    { word: 'YOU', wrong: ['THE', 'AND', 'NOT'] },
    { word: 'WAS', wrong: ['THE', 'FOR', 'NOT'] },
    { word: 'NOT', wrong: ['THE', 'AND', 'ARE'] },
  ],
};

const LANG_FACTS: { q: Txt; right: Txt; wrong: [Txt, Txt, Txt]; why: Txt }[] = [
  {
    q: txt('Welcher Buchstabe ist in langen deutschen Texten der häufigste?', 'Which letter is the most frequent one in long English texts?'),
    right: plain('E'),
    wrong: [plain('N'), plain('S'), plain('A')],
    why: txt('E hat im Deutschen ungefähr 17 %, N ungefähr 10 %. Das sind Richtwerte.', 'E has about 12.7% in English, T about 9%. These are approximate values.'),
  },
  {
    q: txt('Welcher Buchstabe folgt im Deutschen meist auf Platz 2?', 'Which letter usually comes second in English?'),
    right: txt('N', 'T'),
    wrong: [txt('A', 'A'), txt('R', 'N'), txt('X', 'Q')],
    why: txt('Nach E (etwa 17 %) kommt N mit etwa 10 %.', 'After E (about 12.7%) comes T with about 9%.'),
  },
  {
    q: txt('Welcher Buchstabe ist im Deutschen sehr selten?', 'Which letter is very rare in English?'),
    right: txt('Q', 'Z'),
    wrong: [txt('N', 'T'), txt('R', 'A'), txt('I', 'O')],
    why: txt('Q, X und Y liegen weit unter 1 %.', 'Z, Q and X are far below 1%.'),
  },
  {
    q: txt('Welche Buchstabenfolge ist im Deutschen besonders häufig?', 'Which pair of letters is especially common in English?'),
    right: txt('EN', 'TH'),
    wrong: [txt('QY', 'QZ'), txt('XO', 'XJ'), txt('JV', 'VK')],
    why: txt('EN, ER und CH gehören zu den häufigsten Paaren.', 'TH, HE and IN are among the most common pairs.'),
  },
];

const JUDGE: { q: Txt; right: Txt; wrong: [Txt, Txt]; why: Txt }[] = [
  {
    q: txt('Ein Geheimtext hat nur 12 Buchstaben. Was gilt?', 'A ciphertext has only 12 letters. What is true?'),
    right: txt('Die Häufigkeit sagt hier wenig aus.', 'The frequencies say little here.'),
    wrong: [txt('Der häufigste Buchstabe ist sicher das E.', 'The most frequent letter is certainly E.'), txt('Man muss gar nichts mehr prüfen.', 'Nothing has to be checked any more.')],
    why: txt('Bei so wenigen Buchstaben entscheidet der Zufall. Vermutungen müssen mit Wörtern geprüft werden.', 'With so few letters chance decides. Guesses have to be checked against words.'),
  },
  {
    q: txt('Ein Geheimtext aus beliebiger Substitution hat 26! mögliche Schlüssel. Was gilt?', 'A ciphertext of any substitution has 26! possible keys. What is true?'),
    right: txt('Mit Häufigkeiten knackt man ihn oft trotzdem.', 'Frequencies often break it anyway.'),
    wrong: [txt('Er ist deshalb sicher.', 'It is therefore secure.'), txt('Nur alle 26! Versuche helfen.', 'Only all 26! attempts help.')],
    why: txt('Die Verteilung bleibt sichtbar. Man muss nicht alle Schlüssel durchprobieren.', 'The distribution stays visible. There is no need to try all keys.'),
  },
  {
    q: txt('Ein Text mit Homophonen (mehrere Zahlen für E) wird abgefangen. Was gilt?', 'A text with homophones (several numbers for E) is intercepted. What is true?'),
    right: txt('Die einzelnen Zeichen sind gleichmäßiger verteilt, Paare verraten aber noch etwas.', 'The single symbols are spread more evenly, but pairs still give something away.'),
    wrong: [txt('Jetzt ist der Text unknackbar.', 'Now the text cannot be broken.'), txt('Homophone verändern nichts an der Verteilung.', 'Homophones change nothing about the distribution.')],
    why: txt('Homophone erschweren die Zählung, schützen aber nicht vollständig. Besser sind Verfahren wie Vigenère mit langem Schlüssel oder moderne Verfahren.', 'Homophones make counting harder but do not protect completely. Better are methods such as Vigenère with a long key or modern methods.'),
  },
  {
    q: txt('Du wertest einen englischen Geheimtext mit der deutschen Tabelle aus. Was gilt?', 'You analyse a German ciphertext with the English table. What is true?'),
    right: txt('Die Vermutungen werden schlechter.', 'The guesses get worse.'),
    wrong: [txt('Das ist egal: Alle Sprachen haben dieselben Häufigkeiten.', 'That does not matter: all languages have the same frequencies.'), txt('Die Analyse wird genauer.', 'The analysis gets more precise.')],
    why: txt('Jede Sprache hat ihre eigene Verteilung.', 'Every language has its own distribution.'),
  },
];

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

/** Zahlen mit dem Dezimalzeichen der Sprache. */
const num = (x: number, l: Lang): string => {
  const s = String(Math.round(x * 100) / 100);
  return l === 'de' ? s.replace('.', ',') : s;
};

export function makeTask(n: number): FreqTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 61 + kind * 109 + 5);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level, options: null };
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const pick = <T>(list: readonly T[], shift = 0): T => list[(round + shift) % list.length]!;

  switch (kind) {
    case 1: {
      // Zählen: Der gesuchte Buchstabe kommt in beiden Sätzen gleich oft vor
      let item = { de: '', en: '', n: 0 };
      for (let shift = 0; !item.n; shift++) {
        const de = letterList(COUNT_TEXTS.de[(round + shift) % 8]!);
        const en = letterList(COUNT_TEXTS.en[(round + shift) % 8]!);
        const pairs = de.flatMap((x) => en.filter((y) => y.n === x.n && x.n >= 2).map((y) => ({ de: x.item, en: y.item, n: x.n, shift })));
        if (pairs.length) item = pairs[int(0, pairs.length - 1)]!;
      }
      const at = (item as { shift?: number }).shift ?? 0;
      return {
        ...base,
        answer: item.n,
        show: txt(COUNT_TEXTS.de[(round + at) % 8]!, COUNT_TEXTS.en[(round + at) % 8]!),
        question: txt(`Wie oft kommt der Buchstabe ${item.de} in diesem Satz vor?`, `How often does the letter ${item.en} appear in this sentence?`),
        solution: txt(`Jedes ${item.de} abstreichen: ${item.n}.`, `Cross off every ${item.en}: ${item.n}.`),
      };
    }
    case 2: {
      // Häufigster Buchstabe
      const t = { de: pick(TOP_TEXTS.de), en: pick(TOP_TEXTS.en) };
      const top = (l: Lang) => letterList(t[l]);
      const opts = [0, 1, 2, 3].map((i) => both((l) => top(l)[i]?.item ?? ALPHABET[i]!));
      return {
        ...base,
        ...choice(opts, rand),
        mono: true,
        show: txt(t.de, t.en),
        question: txt('Welcher Buchstabe kommt in diesem Satz am häufigsten vor?', 'Which letter appears most often in this sentence?'),
        solution: both((l) => {
          const [a, b] = top(l);
          return l === 'de' ? `${a!.item} kommt ${a!.n}-mal vor, ${b!.item} nur ${b!.n}-mal.` : `${a!.item} appears ${count(a!.n, 'time', 'times')}, ${b!.item} only ${count(b!.n, 'time', 'times')}.`;
        }),
      };
    }
    case 3: {
      // Prozent
      const total = [20, 25, 40, 50, 100, 200][int(0, 5)]!;
      const pct = [4, 8, 10, 12, 16, 20][int(0, 5)]!;
      const exact = (total * pct) / 100;
      const k = Number.isInteger(exact) ? exact : Math.max(1, Math.round(exact));
      const answer = Math.round((k * 1000) / total) / 10;
      const letter = ['E', 'N', 'A', 'T', 'S'][int(0, 4)]!;
      return {
        ...base,
        answer,
        question: txt(`Ein Text hat ${total} Buchstaben, ${letter} kommt ${k}-mal vor. Wie viel Prozent sind das?`, `A text has ${total} letters, ${letter} appears ${count(k, 'time', 'times')}. What percentage is that?`),
        solution: txt(`${k} : ${total} · 100 = ${num(answer, 'de')} %.`, `${k} ÷ ${total} × 100 = ${num(answer, 'en')}%.`),
      };
    }
    case 4: {
      const f = pick(LANG_FACTS);
      return { ...base, ...choice([f.right, ...f.wrong], rand), mono: true, question: f.q, solution: f.why };
    }
    case 5: {
      // Schlüssel aus der Annahme E
      const k = int(2, 22);
      const c = shiftLetter('E', k);
      return {
        ...base,
        answer: k,
        question: txt(
          `Im Geheimtext ist ${c} mit Abstand der häufigste Buchstabe. Du vermutest: ${c} steht für E (Caesar). Wie groß ist der Schlüssel (1 bis 25)?`,
          `In the ciphertext ${c} is by far the most frequent letter. You guess that ${c} stands for E (Caesar). What is the key (1 to 25)?`,
        ),
        solution: txt(`Nummern (A = 0): ${c} = ${letterIndex(c)}, E = 4. ${letterIndex(c)} − 4 = ${k}.`, `Numbers (A = 0): ${c} = ${letterIndex(c)}, E = 4. ${letterIndex(c)} − 4 = ${k}.`),
      };
    }
    case 6: {
      // Wort mit dem Schlüssel entschlüsseln
      const w = { de: pick(WORDS.de), en: pick(WORDS.en) };
      const k = int(3, 9);
      const opts = [0, 1, -1, 2].map((x) => both((l) => caesar(w[l], x)));
      return {
        ...base,
        ...choice(opts, rand),
        mono: true,
        question: both((l) =>
          l === 'de'
            ? `Der häufigste Geheimbuchstabe ist ${shiftLetter('E', k)}, du vermutest E. Entschlüssele ${caesar(w.de, k)}.`
            : `The most frequent cipher letter is ${shiftLetter('E', k)}, you guess E. Decrypt ${caesar(w.en, k)}.`,
        ),
        solution: both((l) => (l === 'de' ? `Schlüssel ${k}: jeden Buchstaben ${k} zurück. Es entsteht ${w.de}.` : `Key ${k}: move every letter ${k} back. The result is ${w.en}.`)),
      };
    }
    case 7: {
      // Häufigstes Paar
      const t = { de: pick(PAIR_TEXTS.de), en: pick(PAIR_TEXTS.en) };
      const list = (l: Lang) => pairList(t[l]);
      const opts = [0, 1, 2, 3].map((i) => both((l) => list(l)[i]!.item));
      return {
        ...base,
        ...choice(opts, rand),
        mono: true,
        show: txt(t.de, t.en),
        question: txt('Welches Buchstabenpaar (innerhalb der Wörter) kommt hier am häufigsten vor?', 'Which pair of letters (inside words) appears most often here?'),
        solution: both((l) => {
          const [a, b] = list(l);
          return l === 'de' ? `${a!.item}: ${a!.n}-mal, ${b!.item}: ${b!.n}-mal.` : `${a!.item}: ${count(a!.n, 'time', 'times')}, ${b!.item}: ${count(b!.n, 'time', 'times')}.`;
        }),
      };
    }
    case 8: {
      // Kurzes Wort mit bekanntem Buchstaben
      const i = (round + int(0, 1)) % SHORT.de.length;
      const d = SHORT.de[i]!;
      const e = SHORT.en[i]!;
      const key = int(3, 22);
      // Stelle so wählen, dass mindestens drei Antworten übrig bleiben
      const first = int(0, 2);
      const optsAt = (p: number) => [txt(d.word, e.word), ...d.wrong.map((w, k) => txt(w, e.wrong[k]!))].filter((o, k) => k === 0 || (o.de[p] !== d.word[p] && o.en[p] !== e.word[p]));
      const at = [first, (first + 1) % 3, (first + 2) % 3].find((p) => optsAt(p).length >= 3) ?? first;
      return {
        ...base,
        ...choice(optsAt(at), rand),
        mono: true,
        question: both((l) => {
          const w = l === 'de' ? d.word : e.word;
          const c = caesar(w, key);
          return l === 'de'
            ? `Im Geheimtext steht oft ${c}. Du weißt schon: ${c[at]} bedeutet ${w[at]}. Welches Wort kann ${c} sein?`
            : `The ciphertext often contains ${c}. You already know that ${c[at]} means ${w[at]}. Which word can ${c} be?`;
        }),
        solution: both((l) => {
          const w = l === 'de' ? d.word : e.word;
          return l === 'de' ? `Nur ${w} hat an Stelle ${at + 1} ein ${w[at]}.` : `Only ${w} has ${w[at]} in place ${at + 1}.`;
        }),
      };
    }
    case 9: {
      // Chi-Quadrat rechnen
      const terms: [number, number][] = [
        [4, 2],
        [4, 4],
        [9, 3],
        [5, 5],
        [2, 4],
        [9, 6],
        [3, 3],
        [16, 4],
      ];
      const a = terms[int(0, 7)]!;
      const b = terms[(int(0, 6) + 1 + terms.indexOf(a)) % 8]!;
      const exp = [a[0], b[0]];
      const counted = [a[0] + a[1], Math.max(0, b[0] + (int(0, 1) ? b[1] : -Math.min(b[1], b[0])))];
      // Bei nach unten begrenzter Abweichung gilt die tatsächliche Differenz
      const answer = chiSquare(counted, exp);
      const whole = Number.isInteger(answer) ? answer : Math.round(answer * 100) / 100;
      return {
        ...base,
        answer: whole,
        question: txt(
          `Nur zwei Buchstaben. Erwartet: X ${exp[0]}-mal, Y ${exp[1]}-mal. Gezählt: X ${counted[0]}-mal, Y ${counted[1]}-mal. Berechne den Abstand: Summe über (gezählt − erwartet)² : erwartet.`,
          `Only two letters. Expected: X ${exp[0]} times, Y ${exp[1]} times. Counted: X ${counted[0]} times, Y ${counted[1]} times. Compute the distance: sum of (counted − expected)² ÷ expected.`,
        ),
        solution: both((l) => `(${counted[0]} − ${exp[0]})² ${l === 'de' ? ':' : '÷'} ${exp[0]} + (${counted[1]} − ${exp[1]})² ${l === 'de' ? ':' : '÷'} ${exp[1]} = ${num((counted[0]! - exp[0]!) ** 2 / exp[0]!, l)} + ${num((counted[1]! - exp[1]!) ** 2 / exp[1]!, l)} = ${num(whole, l)}.`),
      };
    }
    case 10: {
      // Kleinsten Abstand wählen
      const keys = shuffle(Array.from({ length: 25 }, (_, i) => i + 1), rand).slice(0, 4);
      const best = 12 + int(0, 20);
      const values = [best, ...[1, 2, 3].map((i) => best + 25 * i + int(0, 20))];
      const rows = shuffle(keys.map((k, i) => ({ k, d: values[i]! })), rand);
      const table = rows.map((r) => `k=${r.k}: ${r.d}`).join('   ');
      const opts = rows.map((r) => plain(`k = ${r.k}`));
      return {
        ...base,
        options: opts,
        answer: rows.findIndex((r) => r.d === best),
        mono: true,
        show: plain(table),
        question: txt('Vier Verschiebungen wurden geprüft, die Zahl ist der Abstand zur deutschen Verteilung. Welcher Schlüssel ist am wahrscheinlichsten?', 'Four shifts have been tested, the number is the distance to the English distribution. Which key is the most likely one?'),
        solution: txt(`Je kleiner der Abstand, desto ähnlicher. Der kleinste Wert ist ${best}.`, `The smaller the distance, the more similar. The smallest value is ${best}.`),
      };
    }
    case 11: {
      // Homophone verteilen
      const l = ranking('de')[int(0, 5)]!;
      const i = letterIndex(l);
      const de = codeShares('de')[i]!;
      const en = codeShares('en')[i]!;
      const pct = (x: number) => Math.round(x);
      return {
        ...base,
        answer: de,
        question: txt(
          `${l} kommt in deutschen Texten in etwa ${pct(de)} von 100 Buchstaben vor. Du verteilst die Zahlen 00 bis 99 auf alle Buchstaben so, wie sie vorkommen. Wie viele Zahlen bekommt ${l}?`,
          `${l} appears in German texts about ${pct(de)} times in 100 letters. You share the numbers 00 to 99 among all letters according to how often they appear. How many numbers does ${l} get?`,
        ),
        solution: txt(
          `${l} bekommt ${de} Zahlen, weil es ${de} von 100 Buchstaben ausmacht. Dann kommt jede Zahl ungefähr gleich oft vor. (Im Englischen wären es ${en}.)`,
          `${l} gets ${de} numbers because it makes up ${de} of 100 letters. Then each number appears about equally often. (In English it would be ${en}.)`,
        ),
      };
    }
    default: {
      const j = pick(JUDGE);
      return { ...base, ...choice([j.right, ...j.wrong], rand), question: j.q, solution: j.why };
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer 1 … n, sonst eine Zahl (Komma oder Punkt). */
export function checkTask(task: FreqTask, input: string): 'ok' | 'wrong' | 'invalid' {
  const s = input.trim().replace(/\s*%$/, '').replace(',', '.');
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) {
    if (!Number.isInteger(x) || x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(x - task.answer) < 0.005 ? 'ok' : 'wrong';
}

