/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Namen wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell.
 */
import { seededRandom } from '../../../sim-core';
import { chainOf, discreteLog, generators, modPow, order, power, squareMultiply, txt, type Txt } from './model';

export const TASK_COUNT = 12;

export interface DhTask {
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
}

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste ist die richtige. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}

const same = (s: string): Txt => txt(s, s);

/** Personenpaare für die Aufgaben. */
const PEOPLE = [
  ['Alice', 'Bob'],
  ['Mia', 'Can'],
  ['Lea', 'Noah'],
  ['Emil', 'Zoe'],
] as const;

/** Aufgabe Nummer n. */
export function makeTask(n: number): DhTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 137 + kind * 31 + 7);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level, options: null };
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const pick = <T>(list: readonly T[]): T => list[int(0, list.length - 1)]!;
  const [first, second] = PEOPLE[(round + kind) % PEOPLE.length]!;
  /** Prime mit Erzeuger. */
  const group = (primes: readonly number[]) => {
    const p = pick(primes);
    return { p, g: pick(generators(p)) };
  };

  switch (kind) {
    case 1: {
      const variants = [
        {
          q: txt(`${first} und ${second} tauschen einen Schlüssel nach Diffie-Hellman aus. Welche Werte darf Eve kennen, ohne dass der Schlüssel verloren ist?`, `${first} and ${second} exchange a key with Diffie-Hellman. Which values may Eve know without the key being lost?`),
          right: txt('p, g, A und B', 'p, g, A and B'),
          wrong: [txt('p, g, A, B und die Geheimzahl a', 'p, g, A, B and the secret number a'), txt('p, g und beide Geheimzahlen a und b', 'p, g and both secret numbers a and b'), txt('p, g, A, B und den Schlüssel K', 'p, g, A, B and the key K')],
          why: txt('p, g, A und B laufen offen über die Leitung. Wer a oder b kennt, kann K ausrechnen. Deshalb bleiben a und b geheim.', 'p, g, A and B travel openly over the line. Anyone who knows a or b can calculate K. That is why a and b stay secret.'),
        },
        {
          q: txt(`Welche Zahl behält ${first} unbedingt für sich?`, `Which number does ${first} have to keep to herself or himself?`),
          right: txt('die Geheimzahl a', 'the secret number a'),
          wrong: [txt('die Zahl A = gᵃ mod p', 'the number A = gᵃ mod p'), txt('die Primzahl p', 'the prime p'), txt('die Grundzahl g', 'the base g')],
          why: txt('A, p und g sind öffentlich. Nur a muss geheim bleiben, sonst kann jeder K = Bᵃ mod p berechnen.', 'A, p and g are public. Only a has to stay secret, otherwise anyone can calculate K = Bᵃ mod p.'),
        },
      ];
      const t = variants[round % variants.length]!;
      return { ...base, ...choice([t.right, ...t.wrong], rand), question: t.q, solution: t.why };
    }
    case 2: {
      const { p, g } = group([11, 13, 17, 19, 23]);
      const a = int(3, 6);
      const A = modPow(g, a, p);
      return {
        ...base,
        answer: A,
        question: txt(`p = ${p}, g = ${g}. ${first} wählt die Geheimzahl a = ${a}. Welche Zahl A = gᵃ mod p schickt ${first} los?`, `p = ${p}, g = ${g}. ${first} picks the secret number a = ${a}. Which number A = gᵃ mod p does ${first} send?`),
        solution: txt(`A = ${power(g, a, p)}. ${chainOf(g, a, p)}. Also A = ${A}.`, `A = ${power(g, a, p)}. ${chainOf(g, a, p)}. So A = ${A}.`),
      };
    }
    case 3: {
      const variants = [
        {
          q: txt('Beim Farbenbild mischt jede Seite die gemeinsame Farbe mit ihrer Geheimfarbe und schickt die Mischung. Was sieht Eve auf der Leitung?', 'In the paint picture each side mixes the common colour with its secret colour and sends the mixture. What does Eve see on the line?'),
          right: txt('die gemeinsame Farbe und beide Mischungen', 'the common colour and both mixtures'),
          wrong: [txt('beide Geheimfarben', 'both secret colours'), txt('die fertige gemeinsame Endfarbe', 'the finished shared final colour'), txt('gar nichts, die Leitung ist sicher', 'nothing at all, the line is safe')],
          why: txt('Gemeinsame Farbe und Mischungen gehen offen über die Leitung. Die Geheimfarben und die Endfarbe bleiben bei Alice und Bob.', 'The common colour and the mixtures go openly over the line. The secret colours and the final colour stay with Alice and Bob.'),
        },
        {
          q: txt('Welches Rezept hat die Endfarbe, die Alice und Bob erhalten (G = gemeinsam, A und B = Geheimfarben)?', 'Which recipe does the final colour of Alice and Bob have (G = common, A and B = secret colours)?'),
          right: txt('1 Teil G, 1 Teil A, 1 Teil B', '1 part G, 1 part A, 1 part B'),
          wrong: [txt('2 Teile G, 1 Teil A, 1 Teil B', '2 parts G, 1 part A, 1 part B'), txt('1 Teil A, 1 Teil B', '1 part A, 1 part B'), txt('3 Teile G', '3 parts G')],
          why: txt('Alice gießt A in Bobs Mischung (G, B), Bob gießt B in Alices Mischung (G, A): beide Male G, A und B. Schüttet Eve die Mischungen zusammen, hat sie zwei Teile G.', 'Alice pours A into Bob’s mixture (G, B), Bob pours B into Alice’s mixture (G, A): both times G, A and B. If Eve pours both mixtures together she gets two parts of G.'),
        },
      ];
      const t = variants[round % variants.length]!;
      return { ...base, ...choice([t.right, ...t.wrong], rand), question: t.q, solution: t.why };
    }
    case 4: {
      const { p, g } = group([11, 13, 17, 19, 23]);
      const a = int(2, 5);
      const b = int(2, p - 3);
      const B = modPow(g, b, p);
      const K = modPow(B, a, p);
      return {
        ...base,
        answer: K,
        question: txt(`p = ${p}. ${first} hat die Geheimzahl a = ${a} und bekommt von ${second} die Zahl B = ${B}. Wie heißt der Schlüssel K = Bᵃ mod p?`, `p = ${p}. ${first} has the secret number a = ${a} and receives B = ${B} from ${second}. What is the key K = Bᵃ mod p?`),
        solution: txt(`K = ${power(B, a, p)}. ${chainOf(B, a, p)}. Also K = ${K}.`, `K = ${power(B, a, p)}. ${chainOf(B, a, p)}. So K = ${K}.`),
      };
    }
    case 5: {
      const variants = [
        {
          q: txt(`Was schickt ${first} an ${second}?`, `What does ${first} send to ${second}?`),
          right: txt('die Zahl A = gᵃ mod p', 'the number A = gᵃ mod p'),
          wrong: [txt('die Geheimzahl a', 'the secret number a'), txt('den Schlüssel K', 'the key K'), txt('die Geheimzahl b', 'the secret number b')],
          why: txt('Über die Leitung geht nur A (und zurück B). Der Schlüssel K wird nirgends verschickt: Jede Seite berechnet ihn selbst.', 'Only A goes over the line (and B comes back). The key K is never sent: each side calculates it itself.'),
        },
        {
          q: txt(`${second} bekommt A von ${first}. Wie berechnet ${second} den Schlüssel K?`, `${second} receives A from ${first}. How does ${second} calculate the key K?`),
          right: txt('K = Aᵇ mod p', 'K = Aᵇ mod p'),
          wrong: [txt('K = A · B mod p', 'K = A · B mod p'), txt('K = Aᵃ mod p', 'K = Aᵃ mod p'), txt('K = gᵇ mod p', 'K = gᵇ mod p')],
          why: txt('Bob potenziert das Empfangene mit seiner eigenen Geheimzahl: Aᵇ = gᵃᵇ mod p. Alice rechnet Bᵃ = gᵇᵃ mod p, das ist dasselbe. A · B wäre gᵃ⁺ᵇ.', 'Bob raises what he receives to his own secret number: Aᵇ = gᵃᵇ mod p. Alice calculates Bᵃ = gᵇᵃ mod p, which is the same. A · B would be gᵃ⁺ᵇ.'),
        },
      ];
      const t = variants[round % variants.length]!;
      return { ...base, ...choice([t.right, ...t.wrong], rand), question: t.q, solution: t.why };
    }
    case 6: {
      const variants = [
        {
          q: txt('Alice und Bob haben den Schlüssel K vereinbart. Was passiert mit der eigentlichen Nachricht?', 'Alice and Bob have agreed on the key K. What happens to the actual message?'),
          right: txt('Sie wird mit einem symmetrischen Verfahren und K verschlüsselt.', 'It is encrypted with a symmetric method and K.'),
          wrong: [txt('Diffie-Hellman hat sie schon verschlüsselt.', 'Diffie-Hellman has already encrypted it.'), txt('Sie wird mit der öffentlichen Zahl A verschlüsselt.', 'It is encrypted with the public number A.'), txt('Sie bleibt offen, weil K geheim ist.', 'It stays open because K is secret.')],
          why: txt('Diffie-Hellman vereinbart nur einen Schlüssel. Verschlüsselt wird danach mit einem symmetrischen Verfahren.', 'Diffie-Hellman only agrees on a key. Encrypting happens afterwards with a symmetric method.'),
        },
        {
          q: txt('Eve liest die ganze Leitung mit. Was folgt daraus?', 'Eve reads the whole line. What follows?'),
          right: txt('Sie kennt p, g, A und B, den Schlüssel aber nicht ohne Weiteres.', 'She knows p, g, A and B, but not the key just like that.'),
          wrong: [txt('Sie kennt den Schlüssel, denn er ging über die Leitung.', 'She knows the key because it went over the line.'), txt('Sie bekommt den Schlüssel als A · B.', 'She gets the key as A · B.'), txt('Sie kann auch nichts von A und B sehen.', 'She cannot even see A and B.')],
          why: txt('Aus A und B allein folgt K nicht. Eve müsste a oder b herausfinden, und das ist bei großen Zahlen praktisch unmöglich.', 'K does not follow from A and B alone. Eve would have to find a or b, which is practically impossible for large numbers.'),
        },
      ];
      const t = variants[round % variants.length]!;
      return { ...base, ...choice([t.right, ...t.wrong], rand), question: t.q, solution: t.why };
    }
    case 7: {
      const p = pick([7, 11, 13, 17, 19, 23]);
      const g = int(2, p - 2);
      const o = order(g, p);
      return {
        ...base,
        answer: o,
        question: txt(`Wie viele verschiedene Zahlen liefert gˣ mod p für p = ${p} und g = ${g} (die Ordnung von g)?`, `How many different numbers does gˣ mod p give for p = ${p} and g = ${g} (the order of g)?`),
        solution: txt(
          `Potenzieren, bis 1 erscheint: ${powerList(g, p)}. Das sind ${o} Werte.`,
          `Raise to powers until 1 appears: ${powerList(g, p)}. That is ${o} values.`,
        ),
      };
    }
    case 8: {
      const p = pick([7, 11, 13, 17, 19, 23]);
      const gens = generators(p);
      const right = pick(gens);
      const others = shuffle(
        Array.from({ length: p - 2 }, (_, i) => i + 2).filter((x) => !gens.includes(x)),
        rand,
      );
      // Bei kleinen p gibt es wenige Nicht-Erzeuger: dann mit 1 auffüllen
      const wrong = [...others, 1].slice(0, 3);
      return {
        ...base,
        ...choice([same(String(right)), ...wrong.map((x) => same(String(x)))], rand),
        question: txt(`Welche dieser Zahlen ist ein Erzeuger modulo p = ${p}?`, `Which of these numbers is a generator modulo p = ${p}?`),
        solution: txt(
          `${right} hat die Ordnung ${p - 1}: ${powerList(right, p)}. Die anderen erreichen weniger Reste (${wrong.map((x) => `${x}: ${order(x, p)}`).join(', ')}).`,
          `${right} has order ${p - 1}: ${powerList(right, p)}. The others reach fewer remainders (${wrong.map((x) => `${x}: ${order(x, p)}`).join(', ')}).`,
        ),
      };
    }
    case 9: {
      const { p, g } = group([11, 13, 17, 19, 23, 29, 31]);
      const a = int(3, p - 3);
      const A = modPow(g, a, p);
      const x = discreteLog(g, A, p)!;
      return {
        ...base,
        answer: x,
        question: txt(`Eve sieht p = ${p}, g = ${g} und A = ${A}. Probiere durch: Für welches kleinste x ≥ 1 ist gˣ mod p = A?`, `Eve sees p = ${p}, g = ${g} and A = ${A}. Try out: for which smallest x ≥ 1 is gˣ mod p = A?`),
        solution: txt(`Der Reihe nach: ${powerList(g, p, x)}. Bei x = ${x} steht ${A}.`, `One after the other: ${powerList(g, p, x)}. At x = ${x} there is ${A}.`),
      };
    }
    case 10: {
      const { p, g } = group([11, 13, 17, 19, 23]);
      const a = int(2, 5);
      const c = int(2, p - 3);
      const M = modPow(g, c, p);
      const K = modPow(M, a, p);
      return {
        ...base,
        answer: K,
        question: txt(
          `Mallory fängt Bobs Zahl ab und schickt Alice ihre eigene Zahl M = ${M}. Alice hat a = ${a}, p = ${p}. Welchen Schlüssel berechnet Alice (den auch Mallory kennt)?`,
          `Mallory catches Bob’s number and sends Alice her own number M = ${M}. Alice has a = ${a}, p = ${p}. Which key does Alice calculate (which Mallory knows too)?`,
        ),
        solution: txt(`Alice merkt nichts und rechnet K = Mᵃ mod p = ${power(M, a, p)}. ${chainOf(M, a, p)}. Also K = ${K}.`, `Alice notices nothing and calculates K = Mᵃ mod p = ${power(M, a, p)}. ${chainOf(M, a, p)}. So K = ${K}.`),
      };
    }
    case 11: {
      const e = int(5, 120);
      const run = squareMultiply(2, e, 101);
      const total = run.squarings + run.multiplications;
      return {
        ...base,
        answer: total,
        question: txt(
          `Schnelles Potenzieren für den Exponenten ${e}: Schreibe ${e} binär. Nach dem ersten Bit wird für jedes weitere Bit quadriert und bei jeder 1 zusätzlich multipliziert. Wie viele Rechenschritte sind das?`,
          `Fast exponentiation for the exponent ${e}: write ${e} in binary. After the first bit, square for every further bit and multiply in addition for every 1. How many operations is that?`,
        ),
        solution: txt(
          `${e} = ${run.bits}₂. ${run.squarings} Quadrierungen und ${run.multiplications} Multiplikationen: ${total} Rechenschritte statt ${e - 1} einzelner Multiplikationen.`,
          `${e} = ${run.bits}₂. ${run.squarings} squarings and ${run.multiplications} multiplications: ${total} operations instead of ${e - 1} single multiplications.`,
        ),
      };
    }
    default: {
      const variants = [
        {
          q: txt('Mallory sitzt in der Leitung und tauscht Zahlen aus. Was hilft Alice und Bob, das zu merken?', 'Mallory sits on the line and swaps numbers. What helps Alice and Bob to notice it?'),
          right: txt('Die Zahlen unterschreiben oder über einen sicheren Kanal vergleichen.', 'Sign the numbers or compare them over a trustworthy channel.'),
          wrong: [txt('Eine viel größere Primzahl p wählen.', 'Choose a much larger prime p.'), txt('Die Zahlen zweimal nacheinander schicken.', 'Send the numbers twice in a row.'), txt('g geheim halten.', 'Keep g secret.')],
          why: txt('Mallory rechnet ganz normal mit, eine größere Primzahl ändert daran nichts. Nötig ist ein Nachweis der Echtheit: Signatur, Zertifikat oder Vergleich am Telefon.', 'Mallory simply takes part in the calculation, a larger prime changes nothing. What is needed is proof of authenticity: a signature, a certificate or comparing by phone.'),
        },
        {
          q: txt('Warum schützt Diffie-Hellman allein nicht gegen einen Mann in der Mitte?', 'Why does Diffie-Hellman alone not protect against a man in the middle?'),
          right: txt('Niemand prüft, von wem die empfangene Zahl kommt.', 'Nobody checks who the received number comes from.'),
          wrong: [txt('Die Primzahl p ist immer zu klein.', 'The prime p is always too small.'), txt('Die Geheimzahlen werden mitgeschickt.', 'The secret numbers are sent along.'), txt('Der Schlüssel K geht über die Leitung.', 'The key K goes over the line.')],
          why: txt('Beide Seiten sehen nur eine Zahl und wissen nicht, ob sie von der richtigen Person stammt. Deshalb gehört eine Signatur dazu.', 'Both sides only see a number and do not know whether it comes from the right person. That is why a signature is needed.'),
        },
      ];
      const t = variants[round % variants.length]!;
      return { ...base, ...choice([t.right, ...t.wrong], rand), question: t.q, solution: t.why };
    }
  }
}

/** „3, 9, 4, …“ der Potenzen bis zur ersten 1 oder bis `upTo`. */
function powerList(g: number, p: number, upTo?: number): string {
  const out: number[] = [];
  let v = 1;
  const limit = upTo ?? order(g, p);
  for (let i = 0; i < limit; i++) {
    v = (v * g) % p;
    out.push(v);
  }
  return out.join(', ');
}

/** Antwort prüfen: Auswahl als Nummer 1 … n, sonst eine ganze Zahl. */
export function checkTask(task: DhTask, input: string): 'ok' | 'wrong' | 'invalid' {
  const s = input.trim();
  if (!/^\d{1,6}$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) {
    if (x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return x === task.answer ? 'ok' : 'wrong';
}
