/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Wörter und Schlüssel wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell.
 */
import { seededRandom } from '../../../sim-core';
import { ALPHABET, shiftLetter } from '../../../sim-core/info';
import { encrypt, decrypt, gcdAll, imagesOf, period, shiftsOf, squareColumn, steps, sumText, txt, type Txt } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface VigTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  mono?: boolean;
  /** Bei Auswahl der Index der richtigen Antwort (0-basiert), sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
  /** Bild zur Aufgabe. */
  image: ImageKey;
}

const WORDS: Record<'de' | 'en', readonly string[]> = {
  de: ['HUND', 'BAUM', 'BERG', 'MOND', 'WALD', 'BOOT', 'LAMPE', 'STERN', 'BLATT', 'FISCH', 'WOLKE', 'INSEL'],
  en: ['BIRD', 'TREE', 'HILL', 'MOON', 'WOOD', 'BOAT', 'LAMP', 'STAR', 'LEAF', 'FISH', 'CLOUD', 'ROOF'],
};
const KEYS: Record<'de' | 'en', readonly string[]> = {
  de: ['ROT', 'BLAU', 'AFFE', 'LUCHS', 'ZUG', 'HAUS', 'EIS', 'MAUS', 'KUH', 'ROSE'],
  en: ['RED', 'BLUE', 'CAT', 'FOX', 'CAR', 'SUN', 'ICE', 'OWL', 'BEE', 'ROSE'],
};
/** Schlüssel zum Untersuchen der Periode: [Schlüssel, wirksame Länge]. */
const PERIODS: readonly (readonly [string, number])[] = [
  ['ABABAB', 2],
  ['CODECODE', 4],
  ['AAAA', 1],
  ['ZEBRA', 5],
  ['LALA', 2],
  ['ABCABC', 3],
  ['GARTEN', 6],
  ['KOKOKO', 2],
  ['TIGERTIGER', 5],
  ['MUTTER', 6],
];
const SENTENCES: Record<'de' | 'en', readonly string[]> = {
  de: ['WIR SEHEN UNS', 'DAS IST GUT', 'BIS ZUM ABEND', 'KOMM MIT MIR', 'ES WIRD WARM', 'DER ZUG KOMMT'],
  en: ['SEE YOU SOON', 'THAT IS GOOD', 'COME WITH ME', 'IT IS WARM', 'THE BUS IS LATE', 'MEET ME HERE'],
};
/** Feste Geheimtexte, in denen die Folge `seq` genau zweimal vorkommt. */
export const SNIPPETS: readonly { text: string; seq: string }[] = [
  { text: 'XQKPLMWEZRTBXQKHJ', seq: 'XQK' },
  { text: 'PLRZWMKTNBHGVCPLR', seq: 'PLR' },
  { text: 'DFGABQWERTUZABQKJ', seq: 'ABQ' },
  { text: 'KMNVHTRQLPOIUZKMN', seq: 'KMN' },
  { text: 'QWJSDXCVBNMLKJSDY', seq: 'JSD' },
  { text: 'ZZAEHPOQRSTUEHPMN', seq: 'EHP' },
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
export function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  // In jeder Sprache für sich eindeutig, sonst stehen zwei gleiche Antworten da.
  const de = new Set<string>();
  const en = new Set<string>();
  const unique = items
    .filter((t) => {
      if (de.has(t.de) || en.has(t.en)) return false;
      de.add(t.de);
      en.add(t.en);
      return true;
    })
    .slice(0, 4);
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

const both = (f: (lang: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));
const same = (s: string): Txt => txt(s, s);
const glue = (t: string): string => t.replace(/ ([+−=·→]) /g, '\u00a0$1\u00a0');
const lengthGaps = (n: number) => (n === 1 ? txt('1 Buchstabe', '1 letter') : txt(`${n} Buchstaben`, `${n} letters`));

export function makeTask(n: number): VigTask {
  const t = build(n);
  return { ...t, solution: both((l) => glue(t.solution[l])) };
}

function build(n: number): VigTask {
  const nn = Math.max(1, Math.min(999, Math.round(Number.isFinite(n) ? n : 1)));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 61 + kind * 101 + 7);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const letter = () => ALPHABET[int(0, 25)]!;
  const word = (off = 0) => both((l) => WORDS[l][(round + off) % WORDS[l].length]!);
  const key = (off = 0) => both((l) => KEYS[l][(round + off) % KEYS[l].length]!);
  const base = { n: nn, kind, level, options: null };

  switch (kind) {
    case 1: {
      const p = letter();
      const k = ALPHABET[int(1, 25)]!;
      const s = ALPHABET.indexOf(k);
      const right = shiftLetter(p, s);
      return {
        ...base,
        image: 'scheibe',
        ...choice([right, shiftLetter(p, -s), shiftLetter(p, s + 1), shiftLetter(p, s - 1), k, shiftLetter(right, 2), shiftLetter(right, 3), shiftLetter(right, 5)].map(same), rand),
        mono: true,
        question: txt(`Klartextbuchstabe ${p}, Schlüsselbuchstabe ${k}. Welcher Geheimbuchstabe entsteht?`, `Plaintext letter ${p}, key letter ${k}. Which cipher letter results?`),
        solution: txt(`${k} steht für die Verschiebung ${s} (A = 0). ${sumText(p, s, 'ver')}. Der Buchstabe ist ${right}.`, `${k} means a shift of ${s} (A = 0). ${sumText(p, s, 'ver')}. The letter is ${right}.`),
      };
    }
    case 2: {
      const w = word();
      const k = key(3);
      const right = both((l) => encrypt(w[l], k[l]));
      return {
        ...base,
        image: 'steine',
        ...choice(
          [right, both((l) => decrypt(w[l], k[l])), both((l) => [...w[l]].map((c) => shiftLetter(c, ALPHABET.indexOf(k[l][0]!))).join('')), both((l) => encrypt(w[l], [...k[l]].reverse().join(''))), both((l) => encrypt(w[l], k[l].slice(1)))],
          rand,
        ),
        mono: true,
        question: both((l) => (l === 'de' ? `Verschlüssele ${w.de} mit dem Schlüsselwort ${k.de}.` : `Encrypt ${w.en} with the keyword ${k.en}.`)),
        solution: both((l) => `${steps(w[l], k[l]).map((s) => `${s.from} + ${s.key} → ${s.to}`).join(', ')}.`),
      };
    }
    case 3: {
      const w = word(5);
      const k = key(1);
      const c = both((l) => encrypt(w[l], k[l]));
      return {
        ...base,
        image: 'zettel',
        ...choice([w, both((l) => encrypt(c[l], k[l])), both((l) => decrypt(c[l], [...k[l]].reverse().join(''))), both((l) => [...c[l]].map((x) => shiftLetter(x, -ALPHABET.indexOf(k[l][0]!))).join('')), both((l) => decrypt(c[l], k[l].slice(1)))], rand),
        mono: true,
        question: both((l) => (l === 'de' ? `Entschlüssele ${c.de}. Das Schlüsselwort ist ${k.de}.` : `Decrypt ${c.en}. The keyword is ${k.en}.`)),
        solution: both((l) => `${steps(c[l], k[l], 'ent').map((s) => `${s.from} − ${s.key} → ${s.to}`).join(', ')}.`),
      };
    }
    case 4: {
      const p = letter();
      let s = int(1, 25);
      const c = shiftLetter(p, s);
      s = squareColumn(ALPHABET.indexOf(p), ALPHABET.indexOf(c));
      return {
        ...base,
        image: 'schloss',
        ...choice([ALPHABET[s]!, shiftLetter('A', -s), c, shiftLetter('A', s + 1), p, shiftLetter('A', s + 2), shiftLetter('A', s + 3), shiftLetter('A', s + 5)].map(same), rand),
        mono: true,
        question: txt(`Aus dem Klartextbuchstaben ${p} wird ${c}. Welcher Schlüsselbuchstabe wurde benutzt?`, `The plaintext letter ${p} becomes ${c}. Which key letter was used?`),
        solution: txt(`Von ${p} bis ${c} sind es ${s} Schritte (mit Umlauf). Der Buchstabe Nr. ${s} ist ${ALPHABET[s]}.`, `From ${p} to ${c} it is ${s} steps (wrapping). Letter no. ${s} is ${ALPHABET[s]}.`),
      };
    }
    case 5: {
      const sent = both((l) => SENTENCES[l][round % SENTENCES[l].length]!);
      const k = key(2);
      const letters = (s: string) => s.replace(/ /g, '');
      const at = 4 + (round % 4);
      const right = both((l) => k[l][(at - 1) % k[l].length]!);
      const spaced = both((l) => k[l][positionWithSpaces(sent[l], at) % k[l].length]!);
      const pool = [right, spaced, both((l) => k[l][at % k[l].length]!), both((l) => k[l][(at + k[l].length - 2) % k[l].length]!), both((l) => k[l][0]!)];
      // Kurze Schlüssel haben zu wenige Buchstaben: mit Nachbarn auffüllen.
      for (let i = 1; i < 6; i++) pool.push(both((l) => shiftLetter(right[l], i)));
      const c = choice(pool, rand);
      return {
        ...base,
        image: 'notiz',
        ...c,
        mono: true,
        question: both((l) =>
          l === 'de'
            ? `Schlüsselwort ${k.de}, Text „${sent.de}“. Welcher Schlüsselbuchstabe steht über dem ${at}. Buchstaben (Leerzeichen zählen nicht)?`
            : `Keyword ${k.en}, text “${sent.en}”. Which key letter stands above letter number ${at} (spaces do not count)?`,
        ),
        solution: both((l) => {
          const t = letters(sent[l]);
          const row = [...t.slice(0, at)].map((x, i) => `${x}/${k[l][i % k[l].length]}`).join(' ');
          return l === 'de' ? `Buchstaben mit Schlüssel: ${row}. Über dem ${at}. steht ${right[l]}.` : `Letters with key: ${row}. Above number ${at} stands ${right[l]}.`;
        }),
      };
    }
    case 6: {
      const [k, len] = PERIODS[round % PERIODS.length]!;
      return {
        ...base,
        image: 'perlen',
        answer: len,
        question: txt(
          `Wie viele Caesar-Alphabete wirken beim Schlüsselwort ${k} wirklich nacheinander, bevor es von vorn losgeht (wirksame Schlüssellänge)?`,
          `How many Caesar alphabets really follow one another with the keyword ${k} (effective key length)?`,
        ),
        solution: txt(
          len === k.length ? `${k} lässt sich nicht aus einem kürzeren Stück zusammensetzen. Die wirksame Länge ist ${len}.` : `${k} ist ${period(k)} immer wieder. Die wirksame Länge ist ${len}${len === 1 ? ': Das ist nur noch Caesar.' : '.'}`,
          len === k.length ? `${k} cannot be built from a shorter piece. The effective length is ${len}.` : `${k} is ${period(k)} over and over. The effective length is ${len}${len === 1 ? ': that is just Caesar.' : '.'}`,
        ),
      };
    }
    case 7: {
      const s = SNIPPETS[round % SNIPPETS.length]!;
      const a = s.text.indexOf(s.seq);
      const b = s.text.lastIndexOf(s.seq);
      return {
        ...base,
        image: 'lineal',
        answer: b - a,
        question: txt(
          `Im Geheimtext ${s.text.match(/.{1,5}/g)!.join(' ')} steht ${s.seq} zweimal. Wie groß ist der Abstand (in Buchstaben, von Anfang zu Anfang)?`,
          `The ciphertext ${s.text.match(/.{1,5}/g)!.join(' ')} contains ${s.seq} twice. How big is the distance (in letters, from start to start)?`,
        ),
        solution: txt(`Stellen (ab 1): ${a + 1} und ${b + 1}. ${b + 1} − ${a + 1} = ${b - a}.`, `Positions (from 1): ${a + 1} and ${b + 1}. ${b + 1} − ${a + 1} = ${b - a}.`),
      };
    }
    case 8: {
      const L = [3, 5, 7, 4][round % 4]!;
      const factors = shuffle([3, 4, 5, 7, 8, 9, 11], rand).slice(0, 3);
      // Abstände mit genau dem ggT L
      let d = factors.map((f) => f * L);
      if (gcdAll(d) !== L) d = [2 * L, 3 * L, 5 * L];
      return {
        ...base,
        image: 'massband',
        answer: L,
        question: txt(
          `In einem Geheimtext wiederholen sich Folgen mit den Abständen ${d.join(', ')}. Welche Schlüssellänge ist die größte, die alle Abstände teilt?`,
          `In a ciphertext sequences repeat at distances ${d.join(', ')}. What is the largest key length that divides all distances?`,
        ),
        solution: txt(`Der größte gemeinsame Teiler von ${d.join(', ')} ist ${L}. Die größte Zahl ${Math.max(...d)} ist es nicht.`, `The greatest common divisor of ${d.join(', ')} is ${L}. The largest number ${Math.max(...d)} is not it.`),
      };
    }
    case 9: {
      const L = int(3, 7);
      const pos = int(20, 120);
      const col = ((pos - 1) % L) + 1;
      return {
        ...base,
        image: 'puzzle',
        answer: col,
        question: txt(
          `Der Schlüssel hat ${L} Buchstaben. Du teilst den Text in ${L} Spalten. In welcher Spalte (1 bis ${L}) liegt der ${pos}. Buchstabe?`,
          `The key has ${L} letters. You split the text into ${L} columns. In which column (1 to ${L}) is letter number ${pos}?`,
        ),
        solution: txt(`(${pos} − 1) mod ${L} = ${(pos - 1) % L}. Dazu 1: Spalte ${col}.`, `(${pos} − 1) mod ${L} = ${(pos - 1) % L}. Add 1: column ${col}.`),
      };
    }
    case 10: {
      const s = int(1, 25);
      const top = shiftLetter('E', s);
      const k = ALPHABET[s]!;
      return {
        ...base,
        image: 'lupe',
        ...choice([k, top, shiftLetter('A', -s), shiftLetter('A', s + 4), 'E', shiftLetter('A', s + 1), shiftLetter('A', s + 2), shiftLetter('A', s + 7)].map(same), rand),
        mono: true,
        question: txt(
          `In einer Spalte ist ${top} mit Abstand am häufigsten. Angenommen, es steht für E. Welcher Schlüsselbuchstabe gehört zur Spalte?`,
          `In one column ${top} is by far the most frequent letter. Assume it stands for E. Which key letter belongs to the column?`,
        ),
        solution: txt(`E ist Nr. 4, ${top} ist Nr. ${ALPHABET.indexOf(top)}. ${sumText(top, 4, 'ent')}. Verschiebung ${s}, also ${k}.`, `E is no. 4, ${top} is no. ${ALPHABET.indexOf(top)}. ${sumText(top, 4, 'ent')}. Shift ${s}, so ${k}.`),
      };
    }
    case 11: {
      const names = ['EIS', 'ADA', 'ROSE', 'ALGA', 'EGAL', 'BOOT', 'OMA', 'LAMA'];
      const k = names[round % names.length]!;
      const img = [...new Set(shiftsOf(k).map((s) => shiftLetter('E', s)))];
      const count = imagesOf('E'.repeat(k.length), k, 'E').length;
      return {
        ...base,
        image: 'bund',
        answer: count,
        question: txt(
          `Wie viele verschiedene Geheimbuchstaben kann der Klartextbuchstabe E beim Schlüsselwort ${k} werden?`,
          `How many different cipher letters can the plaintext letter E become with the keyword ${k}?`,
        ),
        solution: txt(`Jeder Schlüsselbuchstabe verschiebt E: ${[...k].map((c) => `${c} → ${shiftLetter('E', ALPHABET.indexOf(c))}`).join(', ')}. Verschieden sind ${img.join(', ')}: ${count} Stück.`, `Each key letter shifts E: ${[...k].map((c) => `${c} → ${shiftLetter('E', ALPHABET.indexOf(c))}`).join(', ')}. The different ones are ${img.join(', ')}: ${count}.`),
      };
    }
    default: {
      const L = 2 + (round % 5);
      const right = 26 ** L;
      const fmt = (x: number) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
      return {
        ...base,
        image: 'uhr',
        ...choice([right, 26 * L, 25 ** L, 26 ** (L + 1)].map((x) => same(fmt(x))), rand),
        mono: true,
        question: txt(`Wie viele verschiedene Schlüsselwörter mit ${lengthGaps(L).de} gibt es (A bis Z, Wiederholungen erlaubt)?`, `How many different keywords with ${lengthGaps(L).en} are there (A to Z, repeats allowed)?`),
        solution: txt(`Jede Stelle hat 26 Möglichkeiten: ${Array(L).fill(26).join(' · ')} = ${fmt(right)}.`, `Each place has 26 choices: ${Array(L).fill(26).join(' · ')} = ${fmt(right)}.`),
      };
    }
  }
}

/** Stelle (ab 0, mit Leerzeichen) des n-ten Buchstabens; Antwort mit falsch mitgezählten Leerzeichen. */
export function positionWithSpaces(sentence: string, n: number): number {
  let seen = 0;
  for (let i = 0; i < sentence.length; i++) {
    if (sentence[i] !== ' ') seen++;
    if (seen === n) return i;
  }
  return 0;
}

/** Antwort prüfen: Auswahl als Nummer 1 … n, sonst eine ganze Zahl. */
export function checkTask(task: VigTask, input: string): 'ok' | 'wrong' | 'invalid' {
  const s = input.trim();
  if (!/^\d{1,6}$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) {
    if (x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return x === task.answer ? 'ok' : 'wrong';
}
