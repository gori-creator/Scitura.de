/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Wörter wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung wird mit der Rechenlogik aus `model.ts`
 * bestimmt.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { bitText, bytesOf, charOf, hex, txt, xorBytes, type Lang, type Txt } from './model';

export const TASK_COUNT = 12;

export interface OtpTask {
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
}

const both = (f: (lang: Lang) => string): Txt => txt(f('de'), f('en'));
const same = (s: string): Txt => txt(s, s);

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

/** Falsche Antworten auffüllen, falls Ablenker zusammenfallen (bitweise Varianten). */
function distinct(right: number, wrong: number[], mask = 255): number[] {
  const out = [right];
  for (const w of [...wrong, right ^ 1, right ^ 2, right ^ 4, right ^ 8]) {
    const v = w & mask;
    if (!out.includes(v)) out.push(v);
    if (out.length === 4) break;
  }
  return out;
}

const nibble = (n: number) => n.toString(2).padStart(4, '0');

const CONDITIONS: { right: Txt; wrong: [Txt, Txt, Txt]; why: Txt }[] = [
  {
    right: txt('Gewürfelter Schlüssel, so lang wie die Nachricht, einmal benutzt und dann vernichtet.', 'A key made with dice, as long as the message, used once and then destroyed.'),
    wrong: [
      txt('Ein kurzes Kennwort, das sich wiederholt.', 'A short password that is repeated.'),
      txt('Ein langer Schlüssel aus einem Roman.', 'A long key taken from a novel.'),
      txt('Ein gewürfelter Schlüssel, der für jede Woche neu verwendet wird.', 'A key made with dice that is used again every week.'),
    ],
    why: txt(
      'Ein Romantext ist nicht zufällig, ein Kennwort wiederholt sich, und ein zweimal benutzter Schlüssel verrät c₁ ⊕ c₂ = p₁ ⊕ p₂.',
      'A novel is not random, a password repeats, and a key used twice reveals c₁ ⊕ c₂ = p₁ ⊕ p₂.',
    ),
  },
  {
    right: txt('Der Schlüssel ist zufällig, lang genug, nur einmal benutzt und geheim.', 'The key is random, long enough, used only once and secret.'),
    wrong: [
      txt('Das Verfahren XOR ist geheim.', 'The method XOR is secret.'),
      txt('Der Schlüssel ist 8 Bit lang, die Nachricht 200 Zeichen.', 'The key is 8 bits long, the message 200 characters.'),
      txt('Der Schlüssel wird mit der Nachricht im selben Brief verschickt.', 'The key is sent in the same letter as the message.'),
    ],
    why: txt(
      'XOR ist öffentlich bekannt. Geschützt wird nur durch den Schlüssel, und der muss so lang wie die Nachricht und geheim sein.',
      'XOR is public knowledge. Only the key protects, and it has to be as long as the message and secret.',
    ),
  },
  {
    right: txt('Zwei Würfel-Blöcke: Beide haben je ein Exemplar, jedes Blatt wird nach Gebrauch zerrissen.', 'Two pads made with dice: each person has one copy, every sheet is torn up after use.'),
    wrong: [
      txt('Ein Schlüssel für alle Nachrichten eines Jahres.', 'One key for all messages of a year.'),
      txt('Ein Schlüssel aus dem Geburtsdatum.', 'A key made from the date of birth.'),
      txt('Ein Schlüssel, den der Empfänger aus der Nachricht errät.', 'A key that the receiver guesses from the message.'),
    ],
    why: txt(
      'Die Blätter eines Notizblocks sind genau dafür gemacht: jedes Blatt einmal, dann weg. Daher der Name „Pad“.',
      'The sheets of a notepad are made for exactly this: every sheet once, then gone. Hence the name “pad”.',
    ),
  },
];

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'K', 'M', 'N', 'O', 'R', 'S', 'T', 'U', 'W'];
/** Nachricht und gewünschte Nachricht je Sprache (zwei Zeichen). */
const PAIRS: readonly Record<Lang, readonly [string, string]>[] = [
  { de: ['JA', 'NE'], en: ['GO', 'NO'] },
  { de: ['DU', 'ER'], en: ['WE', 'HE'] },
  { de: ['AB', 'OK'], en: ['UP', 'OK'] },
];

/** Vermutetes Wort und das Wort im anderen Text. */
const WORDS: readonly Record<Lang, readonly [string, string]>[] = [
  { de: ['AM', 'DU'], en: ['AM', 'IN'] },
  { de: ['ER', 'IN'], en: ['HE', 'AT'] },
  { de: ['ES', 'AN'], en: ['IT', 'ON'] },
  { de: ['UM', 'JA'], en: ['UP', 'NO'] },
];

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn). */
export function makeTask(n: number): OtpTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 67 + kind * 103 + 11);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level, options: null };
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const letter = () => LETTERS[int(0, LETTERS.length - 1)]!;

  switch (kind) {
    case 1: {
      const a = int(1, 14);
      const b = int(1, 15);
      const right = a ^ b;
      return {
        ...base,
        ...choice(
          distinct(right, [a | b, a & b, a + b], 15).map((v) => same(nibble(v))),
          rand,
        ),
        mono: true,
        question: txt(`Berechne ${nibble(a)} ⊕ ${nibble(b)}.`, `Calculate ${nibble(a)} ⊕ ${nibble(b)}.`),
        solution: txt(
          `Stelle für Stelle: gleich ergibt 0, verschieden ergibt 1. Es gibt keinen Übertrag. Ergebnis ${nibble(right)}.`,
          `Bit by bit: equal gives 0, different gives 1. There is no carry. Result ${nibble(right)}.`,
        ),
      };
    }
    case 2: {
      const p = bytesOf(letter())[0]!;
      const k = int(16, 239);
      const right = p ^ k;
      return {
        ...base,
        ...choice(
          distinct(right, [p | k, (p + k) & 255, p & k]).map((v) => same(bitText(v))),
          rand,
        ),
        mono: true,
        question: txt(`Verschlüssele das Zeichen ${charOf(p)} (${bitText(p)}) mit dem Schlüssel ${bitText(k)}.`, `Encrypt the character ${charOf(p)} (${bitText(p)}) with the key ${bitText(k)}.`),
        solution: txt(`Klartext ⊕ Schlüssel = ${bitText(right)}.`, `plaintext ⊕ key = ${bitText(right)}.`),
      };
    }
    case 3: {
      const p = bytesOf(letter())[0]!;
      const k = int(16, 239);
      const c = p ^ k;
      const others = LETTERS.filter((l) => l !== charOf(p));
      const wrong = shuffle(others, rand).slice(0, 3);
      return {
        ...base,
        ...choice([charOf(p), ...wrong].map(same), rand),
        mono: true,
        question: txt(`Geheimtext ${bitText(c)}, Schlüssel ${bitText(k)}. Welches Zeichen war der Klartext?`, `Ciphertext ${bitText(c)}, key ${bitText(k)}. Which character was the plaintext?`),
        solution: txt(
          `Noch einmal XOR mit demselben Schlüssel: ${bitText(c)} ⊕ ${bitText(k)} = ${bitText(p)} = ${p} = ${charOf(p)}.`,
          `XOR once more with the same key: ${bitText(c)} ⊕ ${bitText(k)} = ${bitText(p)} = ${p} = ${charOf(p)}.`,
        ),
      };
    }
    case 4: {
      const variants: { name: Txt; table: string }[] = [
        { name: txt('XOR', 'XOR'), table: '0 1 1 0' },
        { name: txt('ODER', 'OR'), table: '0 1 1 1' },
        { name: txt('UND', 'AND'), table: '0 0 0 1' },
        { name: txt('Gleichheit', 'equality'), table: '1 0 0 1' },
      ];
      const want = variants[round % 4]!;
      return {
        ...base,
        ...choice([want, ...variants.filter((v) => v !== want)].map((v) => same(v.table)), rand),
        mono: true,
        question: both((l) =>
          l === 'de'
            ? `Die Eingaben sind (0,0), (0,1), (1,0), (1,1). Welche Ausgaben gehören zu ${want.name.de}?`
            : `The inputs are (0,0), (0,1), (1,0), (1,1). Which outputs belong to ${want.name.en}?`,
        ),
        solution: both((l) => `${want.name[l]}: ${want.table}. ${l === 'de' ? 'XOR ist 1 genau dann, wenn die Bits verschieden sind.' : 'XOR is 1 exactly when the bits differ.'}`),
      };
    }
    case 5: {
      const p = bytesOf(letter())[0]!;
      const k = int(16, 239);
      const right = p ^ k;
      return {
        ...base,
        answer: right,
        question: txt(
          `Berechne ${charOf(p)} (${bitText(p)}) ⊕ ${bitText(k)}. Gib das Ergebnis als Dezimalzahl an.`,
          `Calculate ${charOf(p)} (${bitText(p)}) ⊕ ${bitText(k)}. Give the result as a decimal number.`,
        ),
        solution: txt(`Ergebnis ${bitText(right)}, als Dezimalzahl ${right}.`, `Result ${bitText(right)}, as a decimal number ${right}.`),
      };
    }
    case 6: {
      const c = CONDITIONS[round % CONDITIONS.length]!;
      return {
        ...base,
        ...choice([c.right, ...c.wrong], rand),
        question: txt('Welches Beispiel ist ein One-Time-Pad?', 'Which example is a one-time pad?'),
        solution: c.why,
      };
    }
    case 7: {
      const pair = PAIRS[round % PAIRS.length]!;
      const k = [int(16, 239), int(16, 239)];
      const h = (b: number[]) => b.map(hex).join(' ');
      const side = (l: Lang) => {
        const plain = bytesOf(pair[l][0]);
        const want = bytesOf(pair[l][1]);
        const c = xorBytes(plain, k);
        const good = xorBytes(want, c);
        return { c: h(c), want: h(want), good: h(good), list: [good, k, xorBytes(want, plain), c].map(h) };
      };
      const [de, en] = [side('de'), side('en')];
      return {
        ...base,
        ...choice(de.list.map((s, i) => txt(s, en.list[i]!)), rand),
        mono: true,
        question: txt(
          `Der Geheimtext ist ${de.c} (hexadezimal). Welcher Schlüssel macht daraus „${pair.de[1]}“?`,
          `The ciphertext is ${en.c} (hexadecimal). Which key turns it into “${pair.en[1]}”?`,
        ),
        solution: txt(
          `Schlüssel = Geheimtext ⊕ gewünschter Klartext = ${de.c} ⊕ ${de.want} = ${de.good}. So passt jede Nachricht zu einem Schlüssel.`,
          `key = ciphertext ⊕ wanted plaintext = ${en.c} ⊕ ${en.want} = ${en.good}. This way every message fits some key.`,
        ),
      };
    }
    case 8: {
      const from = int(1, 4);
      const flipValue = [8, 4, 2, 1][int(0, 3)]!;
      const p = 0x30 + from;
      const right = p ^ flipValue;
      return {
        ...base,
        ...choice(
          distinct(right, [p, p ^ 1, p ^ 8, p ^ 4]).map((v) => same(charOf(v))),
          rand,
        ),
        mono: true,
        question: txt(
          `Die Ziffer ${from} (${bitText(p)}) wurde verschlüsselt. Jemand kippt im Geheimtext das Bit mit dem Wert ${flipValue}. Welches Zeichen erhält der Empfänger?`,
          `The digit ${from} (${bitText(p)}) was encrypted. Someone flips the bit with value ${flipValue} in the ciphertext. Which character does the receiver get?`,
        ),
        solution: txt(
          `Ein gekipptes Bit im Geheimtext kippt dasselbe Bit im Klartext: ${bitText(p)} wird ${bitText(right)}, also „${charOf(right)}“. Den Schlüssel braucht man dafür nicht.`,
          `A flipped bit in the ciphertext flips the same bit in the plaintext: ${bitText(p)} becomes ${bitText(right)}, that is “${charOf(right)}”. No key is needed for this.`,
        ),
      };
    }
    case 9: {
      const p1 = bytesOf(letter())[0]!;
      let p2 = bytesOf(letter())[0]!;
      if (p2 === p1) p2 = p1 === 65 ? 66 : 65;
      const k = int(16, 239);
      const c1 = p1 ^ k;
      const c2 = p2 ^ k;
      const right = p1 ^ p2;
      return {
        ...base,
        ...choice(
          distinct(right, [k, c1 ^ k, c1 | c2]).map((v) => same(bitText(v))),
          rand,
        ),
        mono: true,
        question: txt(
          `Zwei Zeichen wurden mit demselben Schlüssel verschlüsselt: c₁ = ${bitText(c1)}, c₂ = ${bitText(c2)}. Berechne c₁ ⊕ c₂.`,
          `Two characters were encrypted with the same key: c₁ = ${bitText(c1)}, c₂ = ${bitText(c2)}. Calculate c₁ ⊕ c₂.`,
        ),
        solution: txt(
          `c₁ ⊕ c₂ = ${bitText(right)}. Das ist auch p₁ ⊕ p₂ (${charOf(p1)} ⊕ ${charOf(p2)}): Der Schlüssel fällt heraus.`,
          `c₁ ⊕ c₂ = ${bitText(right)}. This also equals p₁ ⊕ p₂ (${charOf(p1)} ⊕ ${charOf(p2)}): the key drops out.`,
        ),
      };
    }
    case 10: {
      const pair = WORDS[round % WORDS.length]!;
      const [crib, other] = [0, 1].map((i) => txt(pair.de[i]!, pair.en[i]!)) as [Txt, Txt];
      const h = both((l) => xorBytes(bytesOf(crib[l]), bytesOf(other[l])).map(hex).join(' '));
      const wrong = [...WORDS.filter((w) => w !== pair).map((w) => txt(w.de[1], w.en[1])), crib];
      return {
        ...base,
        ...choice([other, ...wrong], rand),
        mono: true,
        question: txt(
          `An einer Stelle ist c₁ ⊕ c₂ = ${h.de} (hexadezimal). Du vermutest, dass Text 1 dort „${crib.de}“ lautet. Was steht dann in Text 2?`,
          `At one place c₁ ⊕ c₂ = ${h.en} (hexadecimal). You guess that text 1 says “${crib.en}” there. What does text 2 say?`,
        ),
        solution: txt(
          `(c₁ ⊕ c₂) ⊕ „${crib.de}“ = „${other.de}“, denn c₁ ⊕ c₂ = p₁ ⊕ p₂.`,
          `(c₁ ⊕ c₂) ⊕ “${crib.en}” = “${other.en}”, because c₁ ⊕ c₂ = p₁ ⊕ p₂.`,
        ),
      };
    }
    case 11: {
      const chars = int(3, 40);
      return {
        ...base,
        answer: 8 * chars,
        question: txt(
          `Eine Nachricht hat ${chars} Zeichen zu je 8 Bit. Es gibt 2 hoch x mögliche Schlüssel. Wie groß ist x?`,
          `A message has ${chars} characters of 8 bits each. There are 2 to the power x possible keys. What is x?`,
        ),
        solution: txt(
          `Die Nachricht hat ${chars} · 8 = ${8 * chars} Bit, also gibt es 2 hoch ${8 * chars} Schlüssel und genauso viele mögliche Klartexte.`,
          `The message has ${chars} · 8 = ${8 * chars} bits, so there are 2 to the power ${8 * chars} keys and equally many possible plaintexts.`,
        ),
      };
    }
    default: {
      const perDay = int(2, 9);
      const size = int(2, 9) * 100;
      const days = [7, 30, 10][round % 3]!;
      const total = perDay * size * days;
      return {
        ...base,
        answer: total,
        question: txt(
          `Jeden Tag gehen ${perDay} Nachrichten mit je ${size} Zeichen (1 Zeichen = 1 Byte) hin. Wie viele Bytes Schlüssel braucht ihr für ${days} Tage?`,
          `Every day ${perDay} messages of ${size} characters each (1 character = 1 byte) are sent. How many bytes of key do you need for ${days} days?`,
        ),
        solution: txt(
          `${perDay} · ${size} · ${days} = ${total} Byte. Beim One-Time-Pad ist der Schlüssel so lang wie alle Nachrichten zusammen.`,
          `${perDay} · ${size} · ${days} = ${total} bytes. With the one-time pad the key is as long as all messages together.`,
        ),
      };
    }
  }
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Prüft eine Eingabe: bei Auswahl die Nummer 1 … 4, sonst die Zahl (auch „1 440“). */
export function checkTask(task: OtpTask, input: string): Verdict {
  const s = joinThousands(String(input), task.answer).replace(/[\s.\u202f\u00a0]/g, '');
  if (!/^\d{1,9}$/.test(s)) return 'invalid';
  const v = Number(s);
  if (task.options) {
    if (v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return v === task.answer ? 'ok' : 'wrong';
}
