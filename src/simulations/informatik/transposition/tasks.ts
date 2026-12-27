/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Texte und Schlüssel wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus der Rechenlogik.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { caesar, count, factorial } from '../../../sim-core/info';
import { columnNumbers, columnOrder, columnar, counts, decrypt, encrypt, railFence, skytale, txt, type Arrangement, type Lang, type Txt } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface Picture {
  a: Record<Lang, Arrangement>;
  /** Klartext in der Tabelle. */
  plain: Record<Lang, string>;
  /** Schlüsselwort (Spalten). */
  word?: Record<Lang, string>;
}

export interface TransTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort (ab 0), sonst die gesuchte Zahl. */
  answer: number;
  /** Abweichende Zahl in der englischen Oberfläche (eigene Wörter). */
  answerEn?: number;
  solution: Txt;
  /** Tabelle, die mit dem Lösungsweg erscheint. */
  picture?: Picture;
  tile: ImageKey;
}

/** Wörter zum Verschlüsseln (je Sprache gleich viele). */
export const WORDS: Record<Lang, readonly string[]> = {
  de: ['HAUSBOOT', 'SCHULHOF', 'GARTENTOR', 'BAUMHAUS', 'FAHRRAD', 'ROSENBEET', 'MONDLICHT', 'SEGELBOOT', 'BLUMENTOPF', 'WINDMUEHLE', 'KERZENLICHT', 'WALDSEE'],
  en: ['HOUSEBOAT', 'SCHOOLBAG', 'GATEHOUSE', 'TREEHOUSE', 'BICYCLE', 'ROSEBUSH', 'MOONLIGHT', 'SAILBOAT', 'FLOWERPOT', 'WINDMILL', 'CANDLELIT', 'SNOWFLAKE'],
};
export const KEYWORDS: Record<Lang, readonly string[]> = {
  de: ['ZAUBER', 'ANNA', 'BIRNE', 'KATZE', 'LAMPE', 'BANANE', 'SEIL', 'OTTO'],
  en: ['PLANET', 'ANNA', 'APPLE', 'HORSE', 'LEMON', 'BANANA', 'ROPE', 'LEVEL'],
};
const SENTENCES: Record<Lang, readonly string[]> = {
  de: ['WIRKOMMENHEUTE', 'BRINGEKUCHENMIT', 'TREFFENAMTURM', 'ALLESISTBEREIT', 'DERSCHATZIMSEE', 'UMACHTAMBACH'],
  en: ['WECOMETONIGHT', 'BRINGSOMECAKE', 'MEETATTHETOWER', 'ALLISPREPARED', 'GOLDINTHELAKE', 'ATEIGHTBYTHEOAK'],
};
/** Länge und erste Dicke, bei denen genau ein zweiter Stab den Klartext zurückgibt. */
export const DOUBLE_CASES: readonly (readonly [number, number])[] = [
  [12, 3],
  [12, 4],
  [15, 3],
  [15, 5],
  [18, 3],
  [20, 4],
  [20, 5],
  [24, 4],
];

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

const both = (f: (lang: Lang) => string): Txt => txt(f('de'), f('en'));

/**
 * Mischt Antworten; die erste ist die richtige. Antworten, die in einer Sprache
 * einer früheren gleichen, fallen weg.
 */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const unique: Txt[] = [];
  for (const t of items) if (!unique.some((u) => u.de === t.de || u.en === t.en)) unique.push(t);
  const four = unique.slice(0, 4);
  const options = shuffle(four, rand);
  return { options, answer: options.indexOf(four[0]!) };
}

const rows = (a: Arrangement, plain: string): string => Array.from({ length: a.rows }, (_, r) => a.cells.map((c, i) => (c.row === r ? plain[i] : '')).join('')).join(' / ');
const columnsInOrder = (a: Arrangement, plain: string, order: readonly number[]): string => order.map((c) => a.cells.map((x, i) => (x.col === c ? plain[i] : '')).join('')).join(' + ');

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Werten von vorn). */
export function makeTask(n: number): TransTask {
  const nn = Math.max(1, Math.min(999, Math.round(Number.isFinite(n) ? n : 1)));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 71 + kind * 131 + 5);
  rand();
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const base = { n: nn, kind, level: (kind <= 6 ? 'basic' : 'advanced') as TransTask['level'], options: null };
  const pick = (list: Record<Lang, readonly string[]>, shift = 0): Record<Lang, string> => {
    const i = (round + shift) % list.de.length;
    return { de: list.de[i]!, en: list.en[i]! };
  };
  /** Falsche Antworten: dieselben Buchstaben in anderer Reihenfolge. */
  const scrambled = (l: Lang, s: string, k: number): string => {
    const r = seededRandom(nn * 13 + k * 977 + l.charCodeAt(0));
    return shuffle([...s], r).join('');
  };

  switch (kind) {
    case 1:
    case 2: {
      // Skytale: ver- bzw. entschlüsseln
      const w = pick(WORDS, kind === 2 ? 5 : 0);
      const u = int(2, 4);
      const a = (l: Lang) => skytale(w[l].length, u);
      const cipher = both((l) => encrypt(w[l], a(l)));
      const right = kind === 1 ? cipher : both((l) => w[l]);
      const wrongText = (l: Lang, k: number): string => {
        const s = kind === 1 ? w[l] : cipher[l];
        const other = skytale(s.length, k);
        return kind === 1 ? encrypt(s, other) : decrypt(s, other);
      };
      return {
        ...base,
        ...choice([right, both((l) => wrongText(l, u + 1)), both((l) => wrongText(l, u === 2 ? 5 : u - 1)), both((l) => scrambled(l, right[l], 1)), both((l) => scrambled(l, right[l], 2))], rand),
        tile: kind === 1 ? 'lederband' : 'riemen',
        picture: { a: { de: a('de'), en: a('en') }, plain: w },
        question: both((l) => {
          if (kind === 1) return l === 'de' ? `Verschlüssele ${w.de} mit der Skytale: ${u} Buchstaben je Umfang.` : `Encrypt ${w.en} with the scytale: ${u} letters around the stick.`;
          return l === 'de' ? `Auf einem Stab mit ${u} Buchstaben je Umfang entstand der Geheimtext ${cipher.de}. Wie lautet der Klartext?` : `A stick with ${u} letters around it produced the ciphertext ${cipher.en}. What is the plaintext?`;
        }),
        solution: both((l) => {
          const t = rows(a(l), w[l]);
          return l === 'de'
            ? `Längs des Stabs stehen die Zeilen ${t}${kind === 2 ? `, also der Klartext ${w.de}` : ''}. Das Band liest Windung für Windung, also spaltenweise: ${cipher.de}.`
            : `Along the stick the rows are ${t}${kind === 2 ? `, so the plaintext is ${w.en}` : ''}. The band reads turn by turn, that is column by column: ${cipher.en}.`;
        }),
      };
    }
    case 3: {
      const u = int(3, 6);
      const len = int(2, 5) * u + int(1, u - 1);
      const answer = Math.ceil(len / u);
      const word = 'A'.repeat(len);
      return {
        ...base,
        answer,
        tile: 'holz',
        picture: { a: { de: skytale(len, u), en: skytale(len, u) }, plain: { de: word, en: word } },
        question: txt(
          `Eine Nachricht hat ${len} Buchstaben. Auf dem Stab passen ${u} Buchstaben um den Umfang. Wie viele Buchstaben stehen in der längsten Zeile längs des Stabs?`,
          `A message has ${len} letters. ${u} letters fit around the stick. How many letters are in the longest row along the stick?`,
        ),
        solution: txt(
          `${len} : ${u} geht nicht auf, man braucht also ${answer} Windungen: ${len} : ${u} aufgerundet ist ${answer}. ${count(len % u, 'Zeile hat', 'Zeilen haben')} ${answer} Buchstaben, die übrigen einen weniger.`,
          `${len} ÷ ${u} leaves a remainder, so ${answer} turns are needed: ${len} ÷ ${u} rounded up is ${answer}. ${count(len % u, 'row has', 'rows have')} ${answer} letters, the others one fewer.`,
        ),
      };
    }
    case 4: {
      // Transposition oder Substitution?
      const w = pick(WORDS, 2);
      const anagram = both((l) => {
        for (let k = 3; ; k++) {
          const s = scrambled(l, w[l], k);
          if (s !== w[l]) return s;
        }
      });
      const shift = int(1, 5);
      const changed = both((l) => {
        const s = scrambled(l, w[l], 9);
        return (s[0] === 'Q' ? 'X' : 'Q') + s.slice(1);
      });
      const doubled = both((l) => {
        const s = scrambled(l, w[l], 11);
        return s.slice(0, -1) + (s[0] === s[s.length - 1] ? 'J' : s[0]!);
      });
      return {
        ...base,
        ...choice([anagram, both((l) => caesar(w[l], shift)), changed, doubled], rand),
        tile: 'karten',
        question: both((l) => (l === 'de' ? `Welcher Geheimtext kann durch eine Transposition aus ${w.de} entstanden sein?` : `Which ciphertext can be made from ${w.en} by a transposition?`)),
        solution: both((l) =>
          l === 'de'
            ? `Eine Transposition tauscht nur die Plätze. Deshalb muss jeder Buchstabe von ${w.de} genau so oft vorkommen wie vorher. Das gilt nur für ${anagram.de}.`
            : `A transposition only swaps places. So every letter of ${w.en} has to occur exactly as often as before. Only ${anagram.en} does that.`,
        ),
      };
    }
    case 5: {
      // Reihenfolge der Spalten
      const w = pick(KEYWORDS);
      const k = int(1, 4);
      // Die Wörter unterscheiden sich je Sprache, also auch die gesuchte Spalte
      const col = (l: Lang) => columnOrder(w[l])[k - 1]! + 1;
      return {
        ...base,
        answer: col('de'),
        answerEn: col('en'),
        tile: 'stuehle',
        question: both((l) =>
          l === 'de'
            ? `Das Schlüsselwort ist ${w.de}. Die wievielte Spalte von links wird als ${k}. gelesen? Bei gleichen Buchstaben kommt die linke zuerst.`
            : `The keyword is ${w.en}. Which column from the left is read as number ${k}? Equal letters are taken from left to right.`,
        ),
        solution: both((l) => {
          const nums = columnNumbers(w[l]);
          const list = [...w[l]].map((c, i) => `${c} ${nums[i]}`).join(', ');
          return l === 'de' ? `Alphabetisch nummerieren: ${list}. Die Nummer ${k} steht in Spalte ${col(l)}.` : `Number them alphabetically: ${list}. Number ${k} is in column ${col(l)}.`;
        }),
      };
    }
    case 6: {
      // Gartenzaun
      const w = pick(WORDS, 3);
      const rails = int(2, 3);
      const enc = (l: Lang, r: number) => encrypt(w[l], railFence(w[l].length, r));
      return {
        ...base,
        ...choice([both((l) => enc(l, rails)), both((l) => enc(l, rails === 2 ? 3 : 2)), both((l) => encrypt(w[l], skytale(w[l].length, rails))), both((l) => enc(l, 4)), both((l) => scrambled(l, w[l], 4))], rand),
        tile: 'zaun',
        picture: { a: { de: railFence(w.de.length, rails), en: railFence(w.en.length, rails) }, plain: w },
        question: both((l) => (l === 'de' ? `Verschlüssele ${w.de} mit dem Gartenzaun mit ${rails} Zeilen.` : `Encrypt ${w.en} with the rail fence with ${rails} rows.`)),
        solution: both((l) => {
          const t = rows(railFence(w[l].length, rails), w[l]);
          return l === 'de' ? `Im Zickzack entstehen die Zeilen ${t}. Nacheinander gelesen: ${enc(l, rails)}.` : `The zigzag gives the rows ${t}. Read one after another: ${enc(l, rails)}.`;
        }),
      };
    }
    case 7:
    case 8: {
      // Spalten ver- bzw. entschlüsseln
      const s = pick(SENTENCES, kind === 8 ? 3 : 0);
      const w = pick(KEYWORDS, kind === 8 ? 4 : 1);
      const a = (l: Lang) => columnar(s[l].length, columnOrder(w[l]));
      const cipher = both((l) => encrypt(s[l], a(l)));
      const right = kind === 7 ? cipher : both((l) => s[l]);
      const src = (l: Lang) => (kind === 7 ? s[l] : cipher[l]);
      const other = (l: Lang, order: number[]) => (kind === 7 ? encrypt : decrypt)(src(l), columnar(src(l).length, order));
      return {
        ...base,
        ...choice(
          [right, both((l) => other(l, columnOrder(w[l]).reverse())), both((l) => other(l, [...w[l]].map((_, i) => i))), both((l) => other(l, [...columnOrder(w[l]).slice(1), columnOrder(w[l])[0]!])), both((l) => scrambled(l, right[l], 5))],
          rand,
        ),
        tile: kind === 7 ? 'karo' : 'umschlag',
        picture: { a: { de: a('de'), en: a('en') }, plain: s, word: w },
        question: both((l) => {
          if (kind === 7) return l === 'de' ? `Schreibe ${s.de} unter das Schlüsselwort ${w.de} und verschlüssele spaltenweise.` : `Write ${s.en} under the keyword ${w.en} and encrypt column by column.`;
          return l === 'de' ? `Schlüsselwort ${w.de}, ohne Auffüllen. Entschlüssele ${cipher.de}.` : `Keyword ${w.en}, no padding. Decrypt ${cipher.en}.`;
        }),
        solution: both((l) => {
          const t = columnsInOrder(a(l), s[l], columnOrder(w[l]));
          return l === 'de'
            ? `Die Spalten in alphabetischer Reihenfolge: ${t}. ${kind === 7 ? `Zusammengesetzt ist das der Geheimtext ${cipher.de}.` : `Zeilenweise gelesen steht da ${s.de}.`}`
            : `The columns in alphabetical order: ${t}. ${kind === 7 ? `Joined together this is the ciphertext ${cipher.en}.` : `Read row by row it says ${s.en}.`}`;
        }),
      };
    }
    case 9: {
      const m = 3 + (round % 6);
      const f = Number(factorial(m));
      const product = Array.from({ length: m }, (_, i) => m - i).join('\u00a0·\u00a0');
      return {
        ...base,
        answer: f,
        tile: 'schloss',
        question: txt(
          `Ein Schlüsselwort hat ${m} verschiedene Buchstaben, also ${m} Spalten. Wie viele Lesereihenfolgen der Spalten gibt es?`,
          `A keyword has ${m} different letters, so there are ${m} columns. How many reading orders of the columns are there?`,
        ),
        solution: txt(
          `Für die erste Stelle gibt es ${m} Spalten, für jede weitere eine weniger: ${product} = ${f}. Darin ist auch die Reihenfolge von links nach rechts enthalten.`,
          `There are ${m} columns for the first place and one fewer for each further place: ${product} = ${f}. This includes the order from left to right.`,
        ),
      };
    }
    case 10: {
      // Stabdicke herausfinden
      const w = pick(SENTENCES, 1);
      const fits = (u: number) =>
        (['de', 'en'] as const).every((l) => {
          const c = encrypt(w[l], skytale(w[l].length, u));
          return [2, 3, 4, 5, 6, 7, 8, 9].filter((k) => decrypt(c, skytale(c.length, k)) === w[l]).length === 1;
        });
      let u = int(3, 6);
      for (let k = 0; k < 8 && !fits(u); k++) u = 2 + ((u - 1) % 7);
      const cipher = both((l) => encrypt(w[l], skytale(w[l].length, u)));
      return {
        ...base,
        answer: u,
        tile: 'lupe',
        picture: { a: { de: skytale(w.de.length, u), en: skytale(w.en.length, u) }, plain: w },
        question: both((l) => (l === 'de' ? `Knacke den Skytale-Geheimtext ${cipher.de}. Wie viele Buchstaben passten um den Stab (2 bis 9)?` : `Break the scytale ciphertext ${cipher.en}. How many letters fitted around the stick (2 to 9)?`)),
        solution: both((l) =>
          l === 'de' ? `Die Dicken der Reihe nach probieren: Nur mit ${u} entsteht ein lesbarer Text: ${w.de}.` : `Try the thicknesses one by one: only ${u} gives readable text: ${w.en}.`,
        ),
      };
    }
    case 11: {
      const cols = int(4, 7);
      const full = int(2, 4);
      const rest = int(1, cols - 1);
      const len = full * cols + rest;
      const k = int(1, cols);
      const answer = full + (k <= rest ? 1 : 0);
      const word = 'A'.repeat(len);
      return {
        ...base,
        answer,
        tile: 'karo',
        picture: { a: { de: columnar(len, Array.from({ length: cols }, (_, i) => i)), en: columnar(len, Array.from({ length: cols }, (_, i) => i)) }, plain: { de: word, en: word } },
        question: txt(
          `${len} Buchstaben stehen zeilenweise in ${cols} Spalten, ohne Auffüllen. Wie viele Buchstaben hat die Spalte Nr. ${k} von links?`,
          `${len} letters are written row by row into ${cols} columns, without padding. How many letters are in column no. ${k} from the left?`,
        ),
        solution: txt(
          `${len} = ${full} · ${cols} + ${rest}. Es gibt ${count(full, 'volle Zeile', 'volle Zeilen')}; die letzte Zeile füllt nur ${count(rest, 'Spalte', 'Spalten')} von links. Spalte ${k} hat ${count(answer, 'Buchstabe', 'Buchstaben')}.`,
          `${len} = ${full} · ${cols} + ${rest}. There ${full === 1 ? 'is' : 'are'} ${count(full, 'full row', 'full rows')}; the last row fills only ${count(rest, 'column', 'columns')} from the left. Column ${k} has ${count(answer, 'letter', 'letters')}.`,
        ),
      };
    }
    default: {
      const [len, u] = DOUBLE_CASES[round % DOUBLE_CASES.length]!;
      return {
        ...base,
        answer: len / u,
        tile: 'geschenk',
        question: txt(
          `Ein Text mit ${len} Buchstaben wird mit Stabdicke ${u} verschlüsselt. Der Geheimtext wird noch einmal verschlüsselt. Bei welcher zweiten Stabdicke (2 bis 9) steht wieder der Klartext da?`,
          `A text of ${len} letters is encrypted with stick thickness ${u}. The ciphertext is encrypted again. With which second thickness (2 to 9) does the plaintext appear again?`,
        ),
        solution: txt(
          `${u} · ${len / u} = ${len}: Die erste Skytale macht aus ${u} Zeilen ${len / u} Spalten, die zweite tauscht zurück. Zweimal verschlüsseln kann also gar nichts schützen.`,
          `${u} · ${len / u} = ${len}: the first scytale turns ${u} rows into ${len / u} columns, the second swaps them back. So encrypting twice may protect nothing at all.`,
        ),
      };
    }
  }
}

/** Gesuchte Zahl in dieser Sprache (nur bei Art 5 verschieden). */
export const numberAnswer = (task: TransTask, lang: Lang): number => task.answerEn !== undefined && lang === 'en' ? task.answerEn : task.answer;

/** Antwort prüfen: Auswahl als Nummer 1 … n, sonst eine ganze Zahl. */
export function checkTask(task: TransTask, input: string, lang: Lang): 'ok' | 'wrong' | 'invalid' {
  const s = joinThousands(input, task.answer).trim();
  if (!/^\d{1,6}$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) {
    if (x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return x === numberAnswer(task, lang) ? 'ok' : 'wrong';
}

/** Für Tests: gleiche Buchstabenzahlen. */
export const isAnagram = (a: string, b: string): boolean => counts(a).join() === counts(b).join();
