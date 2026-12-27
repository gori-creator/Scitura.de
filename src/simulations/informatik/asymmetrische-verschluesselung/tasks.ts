/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Personen und Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell bzw. dem Krypto-Kern.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { applyKey, powerSteps, smallestFactor } from '../../../sim-core/info';
import { asymmetricKeys, PAIRS, symmetricKeys, txt, type PairId, type Txt } from './model';

export const TASK_COUNT = 12;

export interface KeyTask {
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

/** Personenpaare: schreibt an, bekommt. */
const PAIRS_OF_PEOPLE = [
  ['Alice', 'Bob'],
  ['Mia', 'Can'],
  ['Lea', 'Noah'],
  ['Emil', 'Zoe'],
  ['Bob', 'Alice'],
] as const;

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

/** Genitiv: Alice → Alice’ bzw. Alice’s, Bob → Bobs bzw. Bob’s. */
const own = (name: string): Txt => txt(/[sxzß]$|ce$/.test(name) ? `${name}’` : `${name}s`, `${name}’s`);

const pubOf = (p: string): Txt => txt(`${own(p).de} öffentlicher Schlüssel`, `${own(p).en} public key`);
const privOf = (p: string): Txt => txt(`${own(p).de} privater Schlüssel`, `${own(p).en} private key`);

/** Rechnungen und Pfeile nicht am Zeilenende trennen. */
const glue = (t: string): string => t.replace(/ ([+−=·→]) /g, '\u00a0$1\u00a0').replace(/ mod /g, '\u00a0mod\u00a0');

/** Multiplikationen einzeln: 1 · 4 = 4; 4 · 4 = 16; 16 · 4 = 64 → 31 */
export function chain(base: number, exp: number, n: number): string {
  return powerSteps(base, exp, n)
    .slice(1)
    .map((s) => (s.turns ? `${s.before} · ${base} = ${s.product} → ${s.after}` : `${s.before} · ${base} = ${s.product}`))
    .join('; ');
}

const TRUST: { q: Txt; right: Txt; wrong: [Txt, Txt]; why: Txt }[] = [
  {
    q: txt('Eve schickt Alice ihren eigenen öffentlichen Schlüssel und behauptet, er gehöre Bob. Was hilft Alice, das zu merken?', 'Eve sends Alice her own public key and claims that it is Bob’s. What helps Alice notice?'),
    right: txt('Ein Zertifikat prüfen, das den Schlüssel Bob zuordnet.', 'Check a certificate that links the key to Bob.'),
    wrong: [txt('Die Nachricht zweimal mit diesem Schlüssel verschlüsseln.', 'Encrypt the message twice with this key.'), txt('Bobs privaten Schlüssel anfordern.', 'Ask for Bob’s private key.')],
    why: txt(
      'Das Verfahren selbst sagt nicht, wem ein Schlüssel gehört. Dafür unterschreibt eine Stelle, der Alice vertraut: Das ist ein Zertifikat.',
      'The method itself does not say whose key it is. An authority that Alice trusts signs this: that is a certificate.',
    ),
  },
  {
    q: txt('Alice und Bob treffen sich. Wie prüfen sie, dass niemand ihre öffentlichen Schlüssel ausgetauscht hat?', 'Alice and Bob meet. How do they check that nobody has swapped their public keys?'),
    right: txt('Sie vergleichen kurze Prüfzahlen (Fingerabdrücke) der Schlüssel.', 'They compare short check numbers (fingerprints) of the keys.'),
    wrong: [txt('Sie tauschen ihre privaten Schlüssel aus.', 'They exchange their private keys.'), txt('Sie löschen ihre öffentlichen Schlüssel.', 'They delete their public keys.')],
    why: txt(
      'Stimmen die Fingerabdrücke überein, haben beide die echten Schlüssel. Private Schlüssel gibt man nie her, auch nicht an Vertraute.',
      'If the fingerprints match, both have the real keys. You never give away private keys, not even to people you trust.',
    ),
  },
  {
    q: txt(
      'Alice und Bob wollen lange Videos verschlüsselt senden. Asymmetrisch rechnen dauert dafür zu lange. Was machen echte Programme?',
      'Alice and Bob want to send long videos encrypted. Asymmetric calculation is too slow for that. What do real programs do?',
    ),
    right: txt('Asymmetrisch nur einen kurzen Schlüssel vereinbaren, dann symmetrisch weiter.', 'Agree on a short key asymmetrically, then go on symmetrically.'),
    wrong: [
      txt('Die Videos unverschlüsselt senden und nur signieren.', 'Send the videos unencrypted and only sign them.'),
      txt('Den privaten Schlüssel mitschicken, damit es schneller geht.', 'Send the private key along to make it faster.'),
    ],
    why: txt(
      'Das heißt hybride Verschlüsselung: Der Schlüsselaustausch ist gelöst, und die große Datenmenge läuft über das schnelle symmetrische Verfahren.',
      'This is called hybrid encryption: the key exchange is solved, and the large amount of data uses the fast symmetric method.',
    ),
  },
];

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Namen und Zahlen von vorn). */
export function makeTask(n: number): KeyTask {
  const t = build(n);
  return { ...t, solution: txt(glue(t.solution.de), glue(t.solution.en)) };
}

function build(n: number): KeyTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 71 + kind * 97 + 5);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level, options: null };
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const [a, b] = PAIRS_OF_PEOPLE[(round + kind) % PAIRS_OF_PEOPLE.length]!;
  const keys = (right: Txt) => choice([right, ...[pubOf(a), privOf(a), pubOf(b), privOf(b)].filter((t) => t.de !== right.de)], rand);

  switch (kind) {
    case 1:
      return {
        ...base,
        ...keys(pubOf(b)),
        question: txt(`${a} will ${b} eine geheime Nachricht schicken. Mit welchem Schlüssel muss ${a} verschlüsseln?`, `${a} wants to send ${b} a secret message. Which key does ${a} have to encrypt with?`),
        solution: txt(
          `Mit dem öffentlichen Schlüssel der Person, die lesen soll: ${pubOf(b).de}. Nur ${b} hat den privaten Schlüssel, der dazu passt.`,
          `With the public key of the person who should read it: ${pubOf(b).en}. Only ${b} has the matching private key.`,
        ),
      };
    case 2:
      return {
        ...base,
        ...keys(privOf(b)),
        question: txt(`${a} hat eine Nachricht mit dem Schlüssel „${pubOf(b).de}“ verschlüsselt. Welcher Schlüssel öffnet sie?`, `${a} has encrypted a message with “${pubOf(b).en}”. Which key opens it?`),
        solution: txt('Nur der private Schlüssel aus demselben Paar öffnet. Der öffentliche Schlüssel kann nur verschließen.', 'Only the private key of the same pair opens it. The public key can only lock.'),
      };
    case 3: {
      const box = round % 2 === 0;
      return {
        ...base,
        ...choice(
          [
            box ? txt(`nur ${b}`, `only ${b}`) : txt('alle, die wollen', 'anyone who wants to'),
            box ? txt(`${a} und ${b}`, `${a} and ${b}`) : txt(`nur ${b}`, `only ${b}`),
            txt(`nur ${a}`, `only ${a}`),
            box ? txt('alle, die wollen', 'anyone who wants to') : txt('niemand', 'nobody'),
          ],
          rand,
        ),
        question: box
          ? txt(
              `Eine Kiste ist mit einem offenen Schloss von ${b} verschlossen worden. ${a} hat sie zugedrückt. Wer kann sie jetzt öffnen?`,
              `A box was locked with one of ${own(b).en} open padlocks. ${a} snapped it shut. Who can open it now?`,
            )
          : txt(
              `${b} verschlüsselt einen Text mit dem eigenen privaten Schlüssel. Wer kann ihn mit dem öffentlichen Schlüssel von ${b} wieder lesbar machen?`,
              `${b} encrypts a text with their own private key. Who can make it readable again with ${own(b).en} public key?`,
            ),
        solution: box
          ? txt(`Nur ${b} hat den privaten Schlüssel. Auch ${a} kommt nicht mehr an die Nachricht in der Kiste.`, `Only ${b} has the private key. Not even ${a} can get at the message in the box any more.`)
          : txt(
              `Den öffentlichen Schlüssel hat jede Person. Geheim ist der Text also nicht. Aber alle wissen: Er kommt von ${b}. Das ist die Idee der Signatur.`,
              `Everyone has the public key. So the text is not secret. But everyone knows: it comes from ${b}. This is the idea of a signature.`,
            ),
      };
    }
    case 4: {
      const m = 4 + ((round * 4) % 9);
      return {
        ...base,
        answer: symmetricKeys(m),
        question: txt(
          `${m} Personen wollen einander geheim schreiben, symmetrisch. Jedes Paar braucht einen eigenen Schlüssel. Wie viele Schlüssel sind das?`,
          `${m} people want to write to each other secretly, symmetrically. Each pair needs its own key. How many keys is that?`,
        ),
        solution: txt(
          `Jede Person braucht ${m - 1} Schlüssel, dabei zählt jeder Schlüssel doppelt: ${m} · ${m - 1} : 2 = ${symmetricKeys(m)}.`,
          `Each person needs ${m - 1} keys, and every key is counted twice: ${m} · ${m - 1} ÷ 2 = ${symmetricKeys(m)}.`,
        ),
      };
    }
    case 5: {
      const m = 6 + ((round * 7) % 25);
      return {
        ...base,
        answer: asymmetricKeys(m),
        question: txt(
          `${m} Personen benutzen asymmetrische Verschlüsselung. Wie viele Schlüssel gibt es insgesamt (öffentliche und private zusammen)?`,
          `${m} people use asymmetric encryption. How many keys are there altogether (public and private together)?`,
        ),
        solution: txt(`Jede Person hat ein Schlüsselpaar: ${m} · 2 = ${asymmetricKeys(m)}.`, `Each person has one key pair: ${m} · 2 = ${asymmetricKeys(m)}.`),
      };
    }
    case 6: {
      const sign = round % 2 === 0;
      return {
        ...base,
        ...keys(sign ? privOf(a) : pubOf(a)),
        question: sign
          ? txt(`${a} will eine Nachricht an ${b} digital unterschreiben. Welcher Schlüssel wird dafür gebraucht?`, `${a} wants to sign a message to ${b} digitally. Which key is needed for that?`)
          : txt(`${b} bekommt eine Nachricht mit einer digitalen Signatur von ${a}. Mit welchem Schlüssel prüft ${b} sie?`, `${b} receives a message with a digital signature from ${a}. Which key does ${b} check it with?`),
        solution: sign
          ? txt(`Unterschreiben darf nur ${a} können. Also braucht es den Schlüssel, den sonst niemand hat: ${privOf(a).de}.`, `Only ${a} may be able to sign. So it takes the key that nobody else has: ${privOf(a).en}.`)
          : txt(`Prüfen dürfen alle. Dafür ist der öffentliche Schlüssel da, und zwar der von ${a}, denn ${a} hat unterschrieben.`, `Everyone may check. That is what the public key is for, namely ${own(a).en}, because ${a} signed.`),
      };
    }
    case 7: {
      const id = (['33', '55', '22', '85'] as PairId[])[round % 4]!;
      const k = PAIRS[id];
      const m = messageFor(id, int(0, 99), k.e);
      const c = applyKey(m, k.e, k.n);
      return {
        ...base,
        answer: c,
        question: txt(`Der öffentliche Schlüssel ist n = ${k.n}, e = ${k.e}. Verschlüssele die Zahl ${m}: Berechne ${m}³ mod ${k.n}.`, `The public key is n = ${k.n}, e = ${k.e}. Encrypt the number ${m}: calculate ${m}³ mod ${k.n}.`),
        solution: txt(`Nach jeder Multiplikation nur den Rest behalten: ${chain(m, k.e, k.n)}. Ergebnis: ${c}.`, `Keep only the remainder after each multiplication: ${chain(m, k.e, k.n)}. Result: ${c}.`),
      };
    }
    case 8: {
      const id = (['33', '22'] as PairId[])[round % 2]!;
      const k = PAIRS[id];
      const m = messageFor(id, int(0, 99), k.e);
      const c = applyKey(m, k.e, k.n);
      return {
        ...base,
        answer: m,
        question: txt(
          `Bob bekommt die Geheimzahl ${c}. Sein privater Schlüssel ist n = ${k.n}, d = ${k.d}. Entschlüssele: Berechne ${c}⁷ mod ${k.n}.`,
          `Bob receives the cipher number ${c}. His private key is n = ${k.n}, d = ${k.d}. Decrypt: calculate ${c}⁷ mod ${k.n}.`,
        ),
        solution: txt(`Schritt für Schritt mit Resten: ${chain(c, k.d, k.n)}. Die Nachricht war ${m}.`, `Step by step with remainders: ${chain(c, k.d, k.n)}. The message was ${m}.`),
      };
    }
    case 9: {
      const k = PAIRS['33'];
      const h = messageFor('33', int(0, 99), k.e);
      const s = applyKey(h, k.d, k.n);
      const good = rand() < 0.5;
      const got = good ? h : ((h + 4) % 33) + 1;
      return {
        ...base,
        ...choice(
          good
            ? [txt('Ja, die Signatur ist gültig.', 'Yes, the signature is valid.'), txt('Nein, die Signatur ist ungültig.', 'No, the signature is not valid.')]
            : [txt('Nein, die Signatur ist ungültig.', 'No, the signature is not valid.'), txt('Ja, die Signatur ist gültig.', 'Yes, the signature is valid.')],
          rand,
        ),
        question: txt(
          `Bob berechnet aus der Nachricht die Prüfzahl ${got}. Die Signatur ist ${s}. Alice’ öffentlicher Schlüssel ist n = 33, e = 3. Passt die Signatur zur Nachricht?`,
          `Bob calculates the check number ${got} from the message. The signature is ${s}. Alice’s public key is n = 33, e = 3. Does the signature match the message?`,
        ),
        solution: txt(
          `Signatur mit dem öffentlichen Schlüssel öffnen: ${chain(s, k.e, k.n)}. Ergebnis ${h}, Prüfzahl ${got}: ${good ? 'gleich, also gültig' : 'verschieden, also ungültig'}.`,
          `Open the signature with the public key: ${chain(s, k.e, k.n)}. Result ${h}, check number ${got}: ${good ? 'equal, so valid' : 'different, so not valid'}.`,
        ),
      };
    }
    case 10: {
      const t = TRUST[round % TRUST.length]!;
      return { ...base, ...choice([t.right, ...t.wrong], rand), question: t.q, solution: t.why };
    }
    case 11: {
      const list = [
        [5, 7],
        [7, 11],
        [7, 13],
        [11, 13],
        [13, 17],
        [11, 19],
        [17, 19],
      ] as const;
      const [p, q] = list[round % list.length]!;
      const n2 = p * q;
      return {
        ...base,
        answer: smallestFactor(n2).factor,
        question: txt(
          `Eve kennt n = ${n2} und weiß: n ist das Produkt zweier Primzahlen. Zerlege n. Wie heißt die kleinere Primzahl?`,
          `Eve knows n = ${n2} and knows: n is the product of two primes. Factorise n. What is the smaller prime?`,
        ),
        solution: txt(
          `Durch 2, 3, 5, 7 … teilen, bis es aufgeht: ${n2} = ${p} · ${q}. Damit könnte Eve den privaten Schlüssel berechnen. Echte n haben über 600 Stellen.`,
          `Divide by 2, 3, 5, 7 … until it works out: ${n2} = ${p} · ${q}. With this Eve could calculate the private key. Real n have more than 600 digits.`,
        ),
      };
    }
    default: {
      const m = 30 + ((round * 10) % 80);
      const [s, y] = [symmetricKeys(m), asymmetricKeys(m)];
      return {
        ...base,
        answer: s - y,
        question: txt(
          `In einer Gruppe mit ${m} Personen soll jedes Paar geheim schreiben können. Wie viele Schlüssel spart das asymmetrische Verfahren gegenüber dem symmetrischen?`,
          `In a group of ${m} people every pair should be able to write secretly. How many keys does the asymmetric method save compared with the symmetric one?`,
        ),
        solution: txt(
          `Symmetrisch: ${m} · ${m - 1} : 2 = ${s}. Asymmetrisch: ${m} · 2 = ${y}. Unterschied: ${s} − ${y} = ${s - y}.`,
          `Symmetric: ${m} · ${m - 1} ÷ 2 = ${s}. Asymmetric: ${m} · 2 = ${y}. Difference: ${s} − ${y} = ${s - y}.`,
        ),
      };
    }
  }
}

/** Nachrichtenzahl, die sich beim Verschlüsseln ändert und kopfrechenbar bleibt (2 … 9). */
export function messageFor(id: PairId, seed: number, exp: number): number {
  const { n } = PAIRS[id];
  const good = [2, 3, 4, 5, 6, 7, 8, 9].filter((m) => applyKey(m, exp, n) !== m && m ** exp >= n);
  return good[seed % good.length]!;
}

/** Antwort prüfen: Auswahl als Nummer 1 … n, sonst eine ganze Zahl. */
export function checkTask(task: KeyTask, input: string): 'ok' | 'wrong' | 'invalid' {
  input = joinThousands(input, task.answer);
  const s = input.trim();
  if (!/^\d{1,6}$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) {
    if (x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return x === task.answer ? 'ok' : 'wrong';
}
