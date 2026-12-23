/**
 * Übungsaufgaben: 12 Arten, 1 bis 6 auf dem Grundniveau, 7 bis 12 auf erhöhtem
 * Niveau. Die Zahlen wechseln mit der Aufgabennummer (reproduzierbar); jede
 * Lösung wird aus der Rechenlogik berechnet.
 */
import { seededRandom } from '../../../sim-core';
import { applyKey, type SmallKeyPair } from '../../../sim-core/info';
import { allowedE, checkKey, euclidTable, factorize, fastPower, gcd, superscript, txt, type Txt } from './model';

export const TASK_COUNT = 12;

export interface RsaTask {
  n: number;
  /** Art der Aufgabe 1 … TASK_COUNT. */
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index der richtigen Antwort, sonst die gesuchte Zahl. */
  answer: number;
  solution: Txt;
}

/** Kleine Primzahlpaare für Aufgaben. */
const SMALL_PAIRS: readonly (readonly [number, number])[] = [
  [3, 11],
  [5, 7],
  [5, 11],
  [3, 17],
  [7, 11],
  [5, 13],
  [3, 23],
  [7, 13],
  [11, 13],
  [5, 17],
  [7, 17],
  [11, 17],
];

const both = (s: string): Txt => txt(s, s);
const primeList = [3, 5, 7, 11, 13, 17, 19, 23] as const;

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Mischt Antworten; die erste ist die richtige, Doppelte fallen weg. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const seen = new Set<string>();
  const unique = items.filter((t) => !seen.has(t.de) && seen.add(t.de)).slice(0, 4);
  const options = shuffle(unique, rand);
  return { options, answer: options.indexOf(unique[0]!) };
}

/** Rechenweg beim schnellen Potenzieren: 9² = 81; 81 · 9 = 729 → 14 … */
export function chain(base: number, exp: number, n: number): string {
  const run = fastPower(base, exp, n);
  if (!run.ops.length) return `${run.base}`;
  return run.ops.map((o) => `${o.kind === 'sq' ? `${o.before}²` : `${o.before} · ${o.factor}`} = ${o.product}${o.product === o.after ? '' : ` → ${o.after}`}`).join('; ');
}

const keyOf = (p: number, q: number, e: number): SmallKeyPair => checkKey(p, q, e).key!;

const pickKey = (int: (a: number, b: number) => number, maxE = 30): SmallKeyPair => {
  const [p, q] = SMALL_PAIRS[int(0, SMALL_PAIRS.length - 1)]!;
  const list = allowedE((p - 1) * (q - 1)).filter((e) => e >= 3 && e <= maxE);
  return keyOf(p, q, list[int(0, list.length - 1)]!);
};

/* Wer nimmt welchen Schlüssel? */
const BOB_PUB = txt('Bobs öffentlichen Schlüssel', 'Bob’s public key');
const BOB_PRIV = txt('Bobs privaten Schlüssel', 'Bob’s private key');
const ALICE_PUB = txt('Alices öffentlichen Schlüssel', 'Alice’s public key');
const ALICE_PRIV = txt('Alices privaten Schlüssel', 'Alice’s private key');

const WHO: { q: Txt; items: Txt[]; why: Txt }[] = [
  {
    q: txt('Alice will Bob eine geheime Zahl schicken. Womit verschlüsselt sie?', 'Alice wants to send Bob a secret number. What does she encrypt with?'),
    items: [BOB_PUB, BOB_PRIV, ALICE_PUB, ALICE_PRIV],
    why: txt('Nur Bob soll lesen können. Also nimmt Alice Bobs öffentlichen Schlüssel, den jeder kennen darf.', 'Only Bob should be able to read. So Alice takes Bob’s public key, which anyone may know.'),
  },
  {
    q: txt('Bob hat eine verschlüsselte Zahl von Alice bekommen. Womit entschlüsselt er sie?', 'Bob has received an encrypted number from Alice. What does he decrypt it with?'),
    items: [BOB_PRIV, BOB_PUB, ALICE_PRIV, ALICE_PUB],
    why: txt('Was mit Bobs öffentlichem Schlüssel verschlossen wurde, öffnet nur Bobs privater Schlüssel.', 'What was locked with Bob’s public key is only opened by Bob’s private key.'),
  },
  {
    q: txt('Alice will eine Nachricht unterschreiben. Womit rechnet sie s = mᵈ mod n?', 'Alice wants to sign a message. Which key does she use for s = mᵈ mod n?'),
    items: [ALICE_PRIV, ALICE_PUB, BOB_PRIV, BOB_PUB],
    why: txt('Unterschreiben darf nur Alice, also braucht es ihren privaten Schlüssel.', 'Only Alice may sign, so it takes her private key.'),
  },
  {
    q: txt('Bob will Alices Unterschrift prüfen. Womit rechnet er sᵉ mod n?', 'Bob wants to check Alice’s signature. Which key does he use for sᵉ mod n?'),
    items: [ALICE_PUB, ALICE_PRIV, BOB_PUB, BOB_PRIV],
    why: txt('Jeder soll prüfen können. Also nimmt Bob Alices öffentlichen Schlüssel.', 'Anyone should be able to check. So Bob takes Alice’s public key.'),
  },
];

const JUDGE: { q: Txt; items: Txt[]; why: Txt }[] = [
  {
    q: txt('Mia sagt: „Mit dem öffentlichen Schlüssel kann man auch entschlüsseln.“ Was stimmt?', 'Mia says: “You can also decrypt with the public key.” What is true?'),
    items: [
      txt('Nein. cᵉ mod n ergibt im Allgemeinen nicht m. Man braucht d.', 'No. In general cᵉ mod n does not give m. You need d.'),
      txt('Ja, e und d sind austauschbar.', 'Yes, e and d are interchangeable.'),
      txt('Ja, wenn man n kennt.', 'Yes, if you know n.'),
    ],
    why: txt('Sonst könnte jede Person mitlesen, denn e und n sind öffentlich.', 'Otherwise anyone could read, because e and n are public.'),
  },
  {
    q: txt('Muss Bob die Zahl n geheim halten?', 'Does Bob have to keep the number n secret?'),
    items: [
      txt('Nein. n gehört zum öffentlichen Schlüssel.', 'No. n is part of the public key.'),
      txt('Ja, sonst kann man sofort entschlüsseln.', 'Yes, otherwise one can decrypt at once.'),
      txt('Ja, aber nur beim Signieren.', 'Yes, but only when signing.'),
    ],
    why: txt('Ohne n kann niemand verschlüsseln. Geheim sind p, q, φ(n) und d.', 'Without n nobody can encrypt. Secret are p, q, φ(n) and d.'),
  },
  {
    q: txt('Worauf beruht die Sicherheit von RSA?', 'What does the security of RSA rest on?'),
    items: [
      txt('Multiplizieren ist schnell, ein großes n zu zerlegen sehr aufwendig.', 'Multiplying is fast, factorising a large n takes very much work.'),
      txt('Niemand kann große Zahlen multiplizieren.', 'Nobody can multiply large numbers.'),
      txt('Das Verfahren ist geheim.', 'The method is secret.'),
    ],
    why: txt('Das Verfahren ist offen bekannt. Geheim sind nur die Zahlen des privaten Schlüssels.', 'The method is publicly known. Only the numbers of the private key are secret.'),
  },
  {
    q: txt('Ein großes Video soll sicher übertragen werden. Wie macht man das üblicherweise?', 'A large video is to be sent securely. How is that usually done?'),
    items: [
      txt('Mit RSA nur einen Schlüssel übertragen, die Daten symmetrisch verschlüsseln.', 'Send only a key with RSA, encrypt the data symmetrically.'),
      txt('Jeden Buchstaben bzw. jedes Byte einzeln mit RSA.', 'Encrypt every letter or byte with RSA on its own.'),
      txt('Das ganze Video als eine Zahl m nehmen.', 'Take the whole video as one number m.'),
    ],
    why: txt('Das heißt hybride Verschlüsselung. RSA ist langsam und m muss kleiner als n sein.', 'This is called hybrid encryption. RSA is slow and m must be smaller than n.'),
  },
  {
    q: txt('Sind e und d Kehrwerte voneinander, also d = 1 : e?', 'Are e and d reciprocals, i.e. d = 1 ÷ e?'),
    items: [
      txt('Nein. Es gilt e · d ≡ 1 (mod φ(n)), und d ist eine ganze Zahl.', 'No. e · d ≡ 1 (mod φ(n)) holds, and d is an integer.'),
      txt('Ja, d ist der Bruch 1 : e.', 'Yes, d is the fraction 1 ÷ e.'),
      txt('Ja, aber auf ganze Zahlen gerundet.', 'Yes, but rounded to an integer.'),
    ],
    why: txt('Gesucht ist das Inverse beim Rechnen mit Resten.', 'We look for the inverse in calculating with remainders.'),
  },
];

/** Aufgabe Nummer n. */
export function makeTask(n: number): RsaTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 71 + kind * 131 + 17);
  rand();
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const level: RsaTask['level'] = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level, options: null as Txt[] | null };

  if (kind === 1 || kind === 2) {
    const [p, q] = SMALL_PAIRS[int(0, SMALL_PAIRS.length - 1)]!;
    if (kind === 1)
      return { ...base, question: txt(`Bob wählt die Primzahlen p = ${p} und q = ${q}. Berechne n.`, `Bob chooses the primes p = ${p} and q = ${q}. Work out n.`), answer: p * q, solution: both(`n = p · q = ${p} · ${q} = ${p * q}`) };
    const phi = (p - 1) * (q - 1);
    return {
      ...base,
      question: txt(`p = ${p} und q = ${q} sind Primzahlen. Berechne φ(n) für n = p · q.`, `p = ${p} and q = ${q} are primes. Work out φ(n) for n = p · q.`),
      answer: phi,
      solution: both(`φ(n) = (p − 1) · (q − 1) = ${p - 1} · ${q - 1} = ${phi}`),
    };
  }
  if (kind === 3) {
    const [p, q] = SMALL_PAIRS[int(0, SMALL_PAIRS.length - 1)]!;
    const phi = (p - 1) * (q - 1);
    const good = allowedE(phi).filter((e) => e >= 3 && e < 40);
    const bad = Array.from({ length: 38 }, (_, i) => i + 2).filter((e) => e < phi && gcd(e, phi) !== 1);
    const right = good[int(0, good.length - 1)]!;
    const wrong = shuffle(bad, rand).slice(0, 3);
    const c = choice([right, ...wrong].map((e) => both(`e = ${e}`)), rand);
    const why = wrong.map((e) => `ggT(${e}, ${phi}) = ${gcd(e, phi)}`).join('; ');
    const whyEn = wrong.map((e) => `gcd(${e}, ${phi}) = ${gcd(e, phi)}`).join('; ');
    return {
      ...base,
      ...c,
      question: txt(`n = ${p} · ${q}, φ(n) = ${phi}. Welches e darf Bob wählen?`, `n = ${p} · ${q}, φ(n) = ${phi}. Which e may Bob choose?`),
      solution: txt(`e muss teilerfremd zu ${phi} sein: ggT(${right}, ${phi}) = 1. Nicht erlaubt: ${why}.`, `e must be coprime to ${phi}: gcd(${right}, ${phi}) = 1. Not allowed: ${whyEn}.`),
    };
  }
  if (kind === 4) {
    const key = pickKey(int, 7);
    const m = int(2, Math.min(12, key.n - 1));
    const c = applyKey(m, key.e, key.n);
    return {
      ...base,
      question: txt(`Öffentlicher Schlüssel: n = ${key.n}, e = ${key.e}. Verschlüssle m = ${m}. Wie groß ist c = mᵉ mod n?`, `Public key: n = ${key.n}, e = ${key.e}. Encrypt m = ${m}. What is c = mᵉ mod n?`),
      answer: c,
      solution: both(`${chain(m, key.e, key.n)}. c = ${c}`),
    };
  }
  if (kind === 5) {
    const w = WHO[(round + int(0, 3)) % WHO.length]!;
    return { ...base, ...choice(w.items, rand), question: w.q, solution: w.why };
  }
  if (kind === 6) {
    const a = shuffle(primeList, rand);
    const [p, q] = [a[0]!, a[1]!];
    const comp = [9, 15, 21, 25, 27, 33][int(0, 5)]!;
    const comp2 = [4, 6, 8, 10, 12, 14][int(0, 5)]!;
    const pairs: [number, number][] = [
      [p, q],
      [comp, q],
      [a[2]!, a[2]!],
      [a[3]!, comp2],
    ];
    const c = choice(pairs.map(([x, y]) => txt(`p = ${x}, q = ${y}`, `p = ${x}, q = ${y}`)), rand);
    return {
      ...base,
      ...c,
      question: txt('Welches Paar eignet sich für RSA?', 'Which pair is suitable for RSA?'),
      solution: txt(
        `p und q müssen verschiedene Primzahlen sein. ${comp} und ${comp2} sind keine Primzahlen, und ${a[2]} zweimal ist nicht verschieden.`,
        `p and q must be different primes. ${comp} and ${comp2} are not primes, and ${a[2]} twice is not different.`,
      ),
    };
  }
  if (kind === 7) {
    const key = pickKey(int, 40);
    const run = euclidTable(key.e, key.phi);
    const chainText = run.rows.slice(2, -1).map((z) => `${z.r} = ${z.t < 0 ? `−${-z.t}` : z.t} · ${key.e} (mod ${key.phi})`);
    return {
      ...base,
      question: txt(`φ(n) = ${key.phi} und e = ${key.e}. Bestimme d mit e · d ≡ 1 (mod φ(n)), 0 < d < φ(n).`, `φ(n) = ${key.phi} and e = ${key.e}. Find d with e · d ≡ 1 (mod φ(n)), 0 < d < φ(n).`),
      answer: key.d,
      solution: txt(
        `Erweiterter euklidischer Algorithmus: ${chainText.join('; ') || `e · ${key.d} ≡ 1`}. d = ${key.d}, denn ${key.e} · ${key.d} = ${key.e * key.d} ≡ 1 (mod ${key.phi}).`,
        `Extended Euclidean algorithm: ${chainText.join('; ') || `e · ${key.d} ≡ 1`}. d = ${key.d}, since ${key.e} · ${key.d} = ${key.e * key.d} ≡ 1 (mod ${key.phi}).`,
      ),
    };
  }
  if (kind === 8) {
    const key = pickKey(int, 40);
    const m = int(2, key.n - 2);
    const c = applyKey(m, key.e, key.n);
    return {
      ...base,
      question: txt(`Privater Schlüssel: n = ${key.n}, d = ${key.d}. Empfangen wurde c = ${c}. Wie lautet m = cᵈ mod n?`, `Private key: n = ${key.n}, d = ${key.d}. Received c = ${c}. What is m = cᵈ mod n?`),
      answer: m,
      solution: both(`${chain(c, key.d, key.n)}. m = ${m}`),
    };
  }
  if (kind === 9) {
    const x = int(9, 200);
    const run = fastPower(2, x, 1000);
    return {
      ...base,
      question: txt(
        `Du berechnest a${superscript(x)} mod n mit „quadrieren und multiplizieren“. Wie viele Multiplikationen sind es (Quadrieren zählt mit)?`,
        `You work out a${superscript(x)} mod n by “square and multiply”. How many multiplications are that (squaring counts)?`,
      ),
      answer: run.ops.length,
      solution: txt(
        `${x} = ${run.bits}₂ hat ${run.bits.length} Stellen: ${run.squares} Quadrate und ${run.multiplications} Multiplikationen (für jede weitere 1), zusammen ${run.ops.length} statt ${x - 1}.`,
        `${x} = ${run.bits}₂ has ${run.bits.length} digits: ${run.squares} squares and ${run.multiplications} multiplications (one for each further 1), ${run.ops.length} in total instead of ${x - 1}.`,
      ),
    };
  }
  if (kind === 10) {
    const primes = [23, 29, 31, 37, 41, 43, 47, 53, 59, 61];
    const a = shuffle(primes, rand);
    const [p, q] = [Math.min(a[0]!, a[1]!), Math.max(a[0]!, a[1]!)];
    const f = factorize(p * q);
    return {
      ...base,
      question: txt(`Eve kennt n = ${p * q}. Zerlege n. Wie heißt der kleinere Primfaktor?`, `Eve knows n = ${p * q}. Factorise n. What is the smaller prime factor?`),
      answer: p,
      solution: txt(`Probiere 2, 3, 5, 7, …: Nach ${f.tries} Versuchen passt ${p}, denn ${p} · ${q} = ${p * q}.`, `Try 2, 3, 5, 7, …: after ${f.tries} tries ${p} fits, since ${p} · ${q} = ${p * q}.`),
    };
  }
  if (kind === 11) {
    const key = pickKey(int, 40);
    const m = int(2, key.n - 2);
    const s = applyKey(m, key.d, key.n);
    const wrong: [number, number][] = [
      [m, (s + 1) % key.n],
      [(m + 1) % key.n, s],
      [m, (s + 2) % key.n],
    ];
    const c = choice([[m, s] as [number, number], ...wrong].map(([a, b]) => both(`m = ${a}, s = ${b}`)), rand);
    return {
      ...base,
      ...c,
      question: txt(`Alices öffentlicher Schlüssel: n = ${key.n}, e = ${key.e}. Welche Unterschrift ist echt?`, `Alice’s public key: n = ${key.n}, e = ${key.e}. Which signature is genuine?`),
      solution: txt(`Prüfe sᵉ mod n: ${s}${superscript(key.e)} mod ${key.n} = ${m}. Nur bei diesem Paar stimmt das Ergebnis mit m überein.`, `Check sᵉ mod n: ${s}${superscript(key.e)} mod ${key.n} = ${m}. Only for this pair does the result equal m.`),
    };
  }
  const j = JUDGE[(round + int(0, 4)) % JUDGE.length]!;
  return { ...base, ...choice(j.items, rand), question: j.q, solution: j.why };
}

/** Antwort prüfen: Nummer der Auswahl (ab 1) oder die Zahl. */
export function checkTask(task: RsaTask, raw: string): 'ok' | 'wrong' | 'invalid' {
  const s = String(raw).replace(/\s/g, '');
  if (!/^\d{1,7}$/.test(s)) return 'invalid';
  const v = Number(s);
  if (task.options) {
    if (v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return v === task.answer ? 'ok' : 'wrong';
}
