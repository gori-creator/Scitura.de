/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Namen wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell.
 */
import { formatNumber, groupThousands, joinThousands, seededRandom } from '../../../sim-core';
import { bitText, expectedTries, flipCount, hex, powMod, toyHash, txt, type Txt } from './model';

export const TASK_COUNT = 12;

export interface HashTask {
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

const PEOPLE = [
  ['Alice', 'Bob'],
  ['Mia', 'Cem'],
  ['Lea', 'Noah'],
  ['Emil', 'Zoe'],
  ['Bob', 'Alice'],
] as const;

/** Genitiv: Alice → Alice’ bzw. Alice’s, Bob → Bobs bzw. Bob’s. */
const own = (name: string): Txt => txt(/[sxzß]$|ce$/.test(name) ? `${name}’` : `${name}s`, `${name}’s`);

/** Mini-Hashfunktion zum Kopfrechnen: Buchstabennummern addieren, Rest beim Teilen durch 16. */
export const miniHash = (word: string): number => [...word.toUpperCase()].reduce((s, c) => s + (c.charCodeAt(0) - 64), 0) % 16;

/** Große Zahl mit Tausendertrennung für beide Sprachen. */
const big = (n: number): string => groupThousands(formatNumber(n, 'de'));

/** Wörter mit einem Wort gleicher Buchstaben (gleiche Summe); englische Paare in gleicher Reihenfolge. */
const ANAGRAMS: [string, string][] = [
  ['AMPEL', 'PALME'],
  ['REGAL', 'LAGER'],
  ['LEBEN', 'NEBEL'],
  ['TOR', 'ROT'],
  ['EIS', 'SIE'],
];
const ANAGRAMS_EN: [string, string][] = [
  ['EARTH', 'HEART'],
  ['LISTEN', 'SILENT'],
  ['NIGHT', 'THING'],
  ['STOP', 'POST'],
  ['TEA', 'EAT'],
];
const WORDS = ['HAUS', 'BUCH', 'BAUM', 'KATZE', 'MOND', 'FISCH', 'BLUME', 'STUHL', 'WOLKE', 'SONNE'];
/** Englische Wörter mit demselben Wert wie das deutsche Wort an gleicher Stelle. */
const WORDS_EN = ['HORSE', 'APPLE', 'SHEEP', 'SPOON', 'BREAD', 'BRIDGE', 'STORM', 'TREE', 'SUGAR', 'WATER'];
const letterSum = (w: string): number => [...w].reduce((s, c) => s + c.charCodeAt(0) - 64, 0);

function shuffle<T>(list: readonly T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

interface Choice {
  q: Txt;
  right: Txt;
  wrong: Txt[];
  why: Txt;
}

const ONE_WAY: Choice[] = [
  {
    q: txt('Du kennst nur den Hashwert eines langen Textes. Was kannst du damit tun?', 'You only know the hash value of a long text. What can you do with it?'),
    right: txt('Einen Kandidaten-Text hashen und vergleichen, ob der Wert passt.', 'Hash a candidate text and check whether the value matches.'),
    wrong: [txt('Den Text mit dem passenden Schlüssel zurückrechnen.', 'Turn it back into the text with the right key.'), txt('Den Text Zeichen für Zeichen aus den Bit ablesen.', 'Read the text off the bits character by character.')],
    why: txt('Ein Hashwert ist keine Verschlüsselung: Es gibt keinen Schlüssel und keinen Rückweg. Man kann nur probieren und vergleichen.', 'A hash value is not encryption: there is no key and no way back. You can only try and compare.'),
  },
  {
    q: txt('Ein Hashwert hat immer 16 Bit. Warum lässt sich daraus ein Buch mit 100 Seiten nicht wiederherstellen?', 'A hash value always has 16 bits. Why can a book of 100 pages not be restored from it?'),
    right: txt('In 16 Bit passt nur ein winziger Teil der Information. Sehr viele Texte haben denselben Wert.', '16 bits hold only a tiny part of the information. Very many texts share the same value.'),
    wrong: [txt('Weil der private Schlüssel fehlt.', 'Because the private key is missing.'), txt('Weil Bücher zu groß zum Hashen sind.', 'Because books are too large to be hashed.')],
    why: txt('Der Wert ist immer gleich lang, egal wie lang die Eingabe ist. Darum gehen beim Hashen Informationen verloren.', 'The value always has the same length, however long the input is. So information is lost when hashing.'),
  },
  {
    q: txt('Du änderst in einem langen Text nur einen Buchstaben. Was passiert mit dem Hashwert?', 'You change just one letter in a long text. What happens to the hash value?'),
    right: txt('Er ändert sich meist stark: etwa die Hälfte der Bit kippt.', 'It usually changes a lot: about half of the bits flip.'),
    wrong: [txt('Nur ein einzelnes Bit kippt.', 'Only a single bit flips.'), txt('Er bleibt gleich, weil der Text fast gleich ist.', 'It stays the same because the text is almost the same.')],
    why: txt('Gute Hashfunktionen mischen die Eingabe so, dass schon eine kleine Änderung einen ganz anderen Wert ergibt.', 'Good hash functions mix the input so that even a tiny change gives a completely different value.'),
  },
];

const SIGNING: Choice[] = [
  {
    q: txt('Alice unterschreibt eine Nachricht digital und schickt beides ab. Wer kann den Text lesen?', 'Alice signs a message digitally and sends both. Who can read the text?'),
    right: txt('Alle, die die Nachricht sehen. Signieren versteckt nichts.', 'Everyone who sees the message. Signing hides nothing.'),
    wrong: [txt('Nur Bob mit seinem privaten Schlüssel.', 'Only Bob with his private key.'), txt('Niemand, bis Alice das Passwort verrät.', 'Nobody until Alice gives away the password.')],
    why: txt('Signieren heißt nicht verschlüsseln. Die Nachricht steht lesbar da; die Signatur zeigt nur, von wem sie ist und ob sie unverändert ist.', 'Signing is not encrypting. The message is readable; the signature only shows who it is from and whether it is unchanged.'),
  },
  {
    q: txt('Der Browser zeigt bei einer Seite ein Schloss. Was bedeutet das sicher?', 'The browser shows a padlock for a page. What does that mean for sure?'),
    right: txt('Die Verbindung ist verschlüsselt und das Zertifikat passt zur Adresse.', 'The connection is encrypted and the certificate matches the address.'),
    wrong: [txt('Die Seite ist ehrlich und verkauft nichts Falsches.', 'The site is honest and sells nothing fake.'), txt('Die Seite speichert keine Daten.', 'The site stores no data.')],
    why: txt('Auch eine Betrugsseite kann ein gültiges Zertifikat für ihren eigenen, ähnlich klingenden Namen haben. Prüfe die Adresse genau.', 'A fraudulent site can also have a valid certificate for its own, similar-looking name. Check the address carefully.'),
  },
  {
    q: txt('Eve kennt nur den öffentlichen Schlüssel von Alice. Kann sie in Alices Namen unterschreiben?', 'Eve only knows Alice’s public key. Can she sign in Alice’s name?'),
    right: txt('Nein, dafür braucht man den privaten Schlüssel.', 'No, that needs the private key.'),
    wrong: [txt('Ja, mit dem öffentlichen Schlüssel kann man alles.', 'Yes, the public key can do everything.'), txt('Ja, wenn die Nachricht kurz ist.', 'Yes, if the message is short.')],
    why: txt('Unterschreiben geht nur mit dem privaten Schlüssel. Der öffentliche Schlüssel dient zum Prüfen.', 'Signing needs the private key. The public key is for checking.'),
  },
];

const CERT_CASES: Choice[] = [
  {
    q: txt('Ein Zertifikat für www.laden.example ist bis 31.01.2027 gültig. Heute ist der 01.03.2027. Die Kette ist sonst richtig. Woran scheitert die Prüfung?', 'A certificate for www.shop.example is valid until 2027-01-31. Today is 2027-03-01. Otherwise the chain is correct. Why does the check fail?'),
    right: txt('Das Zertifikat ist abgelaufen.', 'The certificate has expired.'),
    wrong: [txt('Der Name passt nicht zur Adresse.', 'The name does not match the address.'), txt('Die Wurzel ist unbekannt.', 'The root is unknown.'), txt('Ein Glied der Kette fehlt.', 'A link of the chain is missing.')],
    why: txt('Das Gültigkeitsende liegt vor dem heutigen Tag.', 'The end of validity is before today.'),
  },
  {
    q: txt('Du rufst www.konto.example auf. Der Server zeigt ein gültiges Zertifikat für www.spiel.example. Woran scheitert die Prüfung?', 'You open www.account.example. The server shows a valid certificate for www.game.example. Why does the check fail?'),
    right: txt('Der Name passt nicht zur Adresse.', 'The name does not match the address.'),
    wrong: [txt('Das Zertifikat ist abgelaufen.', 'The certificate has expired.'), txt('Die Wurzel ist unbekannt.', 'The root is unknown.'), txt('Ein Glied der Kette fehlt.', 'A link of the chain is missing.')],
    why: txt('Das Zertifikat gilt nur für den Namen, der darin steht.', 'The certificate is only valid for the name written in it.'),
  },
  {
    q: txt('Alle Signaturen stimmen, aber die oberste Stelle steht nicht in der Liste, der dein Browser vertraut. Woran scheitert die Prüfung?', 'All signatures are correct, but the top authority is not on the list your browser trusts. Why does the check fail?'),
    right: txt('Die Wurzel ist unbekannt.', 'The root is unknown.'),
    wrong: [txt('Das Zertifikat ist abgelaufen.', 'The certificate has expired.'), txt('Der Name passt nicht zur Adresse.', 'The name does not match the address.'), txt('Ein Glied der Kette fehlt.', 'A link of the chain is missing.')],
    why: txt('Jede Stelle kann sich selbst unterschreiben. Erst die Liste der vertrauten Wurzeln entscheidet.', 'Any authority can sign itself. Only the list of trusted roots decides.'),
  },
  {
    q: txt('Der Server schickt das Webseiten-Zertifikat und die Wurzel, aber nicht die Zwischenstelle dazwischen. Woran scheitert die Prüfung?', 'The server sends the website certificate and the root, but not the intermediate between them. Why does the check fail?'),
    right: txt('Ein Glied der Kette fehlt.', 'A link of the chain is missing.'),
    wrong: [txt('Das Zertifikat ist abgelaufen.', 'The certificate has expired.'), txt('Der Name passt nicht zur Adresse.', 'The name does not match the address.'), txt('Die Wurzel ist unbekannt.', 'The root is unknown.')],
    why: txt('Ohne die Zwischenstelle lässt sich die Signatur der Webseite nicht prüfen.', 'Without the intermediate the website’s signature cannot be checked.'),
  },
  {
    q: txt('Jemand tauscht im Webseiten-Zertifikat den öffentlichen Schlüssel aus. Namen und Daten bleiben. Was merkt die Prüfung?', 'Someone swaps the public key inside the website certificate. Names and dates stay. What does the check notice?'),
    right: txt('Die Signatur passt nicht mehr zum Inhalt.', 'The signature no longer matches the content.'),
    wrong: [txt('Das Zertifikat ist abgelaufen.', 'The certificate has expired.'), txt('Der Name passt nicht zur Adresse.', 'The name does not match the address.'), txt('Die Wurzel ist unbekannt.', 'The root is unknown.')],
    why: txt('Unterschrieben ist der gesamte Inhalt. Ändert sich der Schlüssel, ändert sich der Hashwert und die Signatur passt nicht.', 'The whole content is signed. If the key changes, the hash value changes and the signature no longer matches.'),
  },
];

/** Mischt Antworten; die erste ist die richtige. */
function choice(items: Txt[], rand: () => number): { options: Txt[]; answer: number } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!) };
}

/** Aufgabe Nummer n (nach 12 beginnt die Reihe mit neuen Zahlen von vorn). */
export function makeTask(n: number): HashTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 71 + kind * 97 + 5);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level, options: null };
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const [a, b] = PEOPLE[(round + kind) % PEOPLE.length]!;
  const pick = (c: Choice) => ({ ...base, ...choice([c.right, ...c.wrong], rand), question: c.q, solution: c.why });

  switch (kind) {
    case 1: {
      const bits = [16, 8, 32][round % 3]!;
      const len = [3, 80, 2000, 500000, 12][(round * 2 + 1) % 5]! + round;
      return {
        ...base,
        answer: bits,
        question: txt(`Eine Lern-Hashfunktion liefert Werte mit ${bits} Bit. Du hashst einen Text mit ${len} Zeichen. Wie viele Bit hat sein Hashwert?`, `A learning hash function gives values with ${bits} bits. You hash a text of ${len} characters. How many bits does its hash value have?`),
        solution: txt(`Immer ${bits} Bit. Die Länge des Hashwerts hängt nur von der Funktion ab, nicht von der Länge des Textes.`, `Always ${bits} bits. The length of the hash value depends only on the function, not on the length of the text.`),
      };
    }
    case 2: {
      const x = int(0, 255);
      let mask = 0;
      const k = int(2, 6);
      while (flipCount(0, mask, 8) < k) mask |= 1 << int(0, 7);
      const y = x ^ mask;
      return {
        ...base,
        answer: k,
        question: txt(`Zwei Texte unterscheiden sich in einem Zeichen. Ihre 8-Bit-Hashwerte sind ${bitText(x, 8)} und ${bitText(y, 8)}. Wie viele Bit sind gekippt?`, `Two texts differ in one character. Their 8-bit hash values are ${bitText(x, 8)} and ${bitText(y, 8)}. How many bits have flipped?`),
        solution: txt(`Stelle für Stelle vergleichen: ${k} Bit sind verschieden. Das ist ${k >= 4 ? 'mindestens' : 'weniger als'} die Hälfte; im Mittel kippt etwa die Hälfte.`, `Compare position by position: ${k} bits differ. That is ${k >= 4 ? 'at least' : 'less than'} half; on average about half of them flip.`),
      };
    }
    case 3:
      return pick(ONE_WAY[round % ONE_WAY.length]!);
    case 4: {
      const h = hex(toyHash(`Datei ${nn}`, 16), 16);
      const other = hex(toyHash(`Datei ${nn}!`, 16), 16);
      const same = round % 2 === 0;
      const got = same ? h : other;
      const right = same ? txt('Die Datei ist sehr wahrscheinlich unverändert.', 'The file is very likely unchanged.') : txt('Die Datei wurde verändert oder beschädigt.', 'The file was changed or damaged.');
      const wrong = same ? txt('Die Datei wurde verändert oder beschädigt.', 'The file was changed or damaged.') : txt('Die Datei ist sehr wahrscheinlich unverändert.', 'The file is very likely unchanged.');
      return {
        ...base,
        ...choice([right, wrong, txt('Die Datei ist jetzt verschlüsselt.', 'The file is now encrypted.')], rand),
        question: txt(`${a} lädt eine Datei. Auf einem vertrauenswürdigen Aushang steht der Hashwert ${h}. ${a} berechnet ${got}. Was folgt?`, `${a} downloads a file. A trustworthy notice shows the hash value ${h}. ${a} calculates ${got}. What follows?`),
        solution: same
          ? txt('Gleiche Werte: sehr wahrscheinlich unverändert. Sicher ist das nicht, weil zwei Dateien zufällig oder gezielt denselben Wert haben können.', 'Equal values: very likely unchanged. It is not certain, because two files can share a value by chance or on purpose.')
          : txt('Verschiedene Werte: Die Datei ist nicht dieselbe. Gleiche Dateien ergeben immer gleiche Hashwerte.', 'Different values: the file is not the same. Equal files always give equal hash values.'),
      };
    }
    case 5: {
      const sign = round % 2 === 0;
      const keyText = (p: string, priv: boolean): Txt => txt(`${own(p).de} ${priv ? 'privater' : 'öffentlicher'} Schlüssel`, `${own(p).en} ${priv ? 'private' : 'public'} key`);
      const right = keyText(a, sign);
      const all = [keyText(a, true), keyText(a, false), keyText(b, true), keyText(b, false)].filter((t) => t.de !== right.de);
      return {
        ...base,
        ...choice([right, ...all], rand),
        question: sign ? txt(`${a} will eine Nachricht an ${b} digital unterschreiben. Welcher Schlüssel wird dafür gebraucht?`, `${a} wants to sign a message to ${b} digitally. Which key is needed?`) : txt(`${b} bekommt eine Nachricht mit ${own(a).de} Signatur. Mit welchem Schlüssel prüft ${b} sie?`, `${b} receives a message with ${own(a).en} signature. Which key does ${b} check it with?`),
        solution: sign
          ? txt(`Unterschreiben darf nur ${a} können. Also braucht es den Schlüssel, den sonst niemand hat: ${right.de}.`, `Only ${a} may be able to sign. So it takes the key that nobody else has: ${right.en}.`)
          : txt(`Prüfen dürfen alle, mit dem öffentlichen Schlüssel der unterschreibenden Person: ${right.de}.`, `Everyone may check, with the public key of the person who signed: ${right.en}.`),
      };
    }
    case 6:
      return pick(SIGNING[round % SIGNING.length]!);
    case 7: {
      const k = int(5, 12);
      const more = round % 2 === 1;
      return {
        ...base,
        answer: 2 ** k + (more ? 1 : 0),
        question: more
          ? txt(`Ein Hashwert hat ${k} Bit. Ab wie vielen verschiedenen Texten haben ganz sicher mindestens zwei denselben Hashwert?`, `A hash value has ${k} bits. From how many different texts on do at least two certainly share a hash value?`)
          : txt(`Ein Hashwert hat ${k} Bit. Wie viele verschiedene Hashwerte gibt es?`, `A hash value has ${k} bits. How many different hash values are there?`),
        solution: more
          ? txt(`Es gibt 2^${k} = ${2 ** k} Werte. Beim nächsten Text muss sich einer wiederholen: ${2 ** k + 1}. Das ist das Schubfachprinzip.`, `There are 2^${k} = ${2 ** k} values. With one more text one must repeat: ${2 ** k + 1}. This is the pigeonhole principle.`)
          : txt(`Jedes Bit kann 0 oder 1 sein: 2^${k} = ${2 ** k} Werte.`, `Each bit can be 0 or 1: 2^${k} = ${2 ** k} values.`),
      };
    }
    case 8: {
      if (round % 2 === 0) {
        const at = (round / 2 + int(0, 3)) % WORDS.length;
        const [w, we] = [WORDS[at]!, WORDS_EN[at]!];
        const [sum, sumEn] = [letterSum(w), letterSum(we)];
        return {
          ...base,
          answer: miniHash(w),
          question: txt(`Mini-Hashfunktion: Buchstabennummern addieren (A = 1, …, Z = 26) und den Rest beim Teilen durch 16 nehmen. Welchen Wert hat ${w}?`, `Mini hash function: add the letter numbers (A = 1, …, Z = 26) and take the remainder when divided by 16. What value does ${we} have?`),
          solution: txt(`Summe ${sum}, und ${sum} mod 16 = ${miniHash(w)}. Diese Funktion ist sehr schwach: Schon vertauschte Buchstaben ergeben denselben Wert.`, `Sum ${sumEn}, and ${sumEn} mod 16 = ${miniHash(we)}. This function is very weak: swapped letters already give the same value.`),
        };
      }
      const pair = ((round - 1) / 2) % ANAGRAMS.length;
      const [w, ana] = ANAGRAMS[pair]!;
      const [we, anaEn] = ANAGRAMS_EN[pair]!;
      const others = WORDS.map((o, i) => txt(o, WORDS_EN[i]!)).filter((o) => miniHash(o.de) !== miniHash(w) && miniHash(o.en) !== miniHash(we)).slice(int(0, 3), int(0, 3) + 6).slice(0, 2);
      return {
        ...base,
        ...choice([txt(ana, anaEn), ...others], rand),
        question: txt(`Mini-Hashfunktion: Buchstabennummern addieren (A = 1) und den Rest beim Teilen durch 16 nehmen. Welches Wort hat denselben Wert wie ${w}?`, `Mini hash function: add the letter numbers (A = 1) and take the remainder when divided by 16. Which word has the same value as ${we}?`),
        solution: txt(`${ana} enthält dieselben Buchstaben wie ${w}, also ist die Summe gleich (Wert ${miniHash(w)}). Das ist eine Kollision.`, `${anaEn} has the same letters as ${we}, so the sum is equal (value ${miniHash(we)}). This is a collision.`),
      };
    }
    case 9: {
      const k = [16, 20, 24, 32][round % 4]!;
      const t = Math.round(expectedTries('paar', k));
      const all = 2 ** k;
      return {
        ...base,
        ...choice([txt(`etwa ${big(t)}`, `about ${big(t)}`), txt(`etwa ${big(all)}`, `about ${big(all)}`), txt(`etwa ${big(all / 2)}`, `about ${big(all / 2)}`), txt(`etwa ${k}`, `about ${k}`)], rand),
        question: txt(`Ein Hashwert hat ${k} Bit. Wie viele zufällige Texte muss man etwa hashen, bis zwei davon denselben Wert haben?`, `A hash value has ${k} bits. About how many random texts must be hashed until two of them share a value?`),
        solution: txt(`Etwa 1,25 · √(2^${k}) ≈ ${big(t)}, viel weniger als ${big(all)}: Jeder neue Text wird mit allen bisherigen verglichen (Geburtstagsproblem).`, `About 1.25 · √(2^${k}) ≈ ${big(t)}, far fewer than ${big(all)}: each new text is compared with all earlier ones (birthday problem).`),
      };
    }
    case 10:
      return pick(CERT_CASES[round % CERT_CASES.length]!);
    case 11: {
      const s = [5, 7, 8, 13, 16, 20, 23, 26][(round + int(0, 3)) % 8]!;
      const o = powMod(s, 3, 33);
      const good = round % 2 === 0;
      const h = good ? o : (o + 4) % 33;
      return {
        ...base,
        answer: o,
        question: txt(
          `Alices öffentlicher Schlüssel ist n = 33, e = 3. Bob berechnet aus der Nachricht den Hashwert ${h}; die Signatur ist ${s}. Berechne ${s}³ mod 33. Was liefert das Öffnen der Signatur?`,
          `Alice’s public key is n = 33, e = 3. From the message Bob calculates the hash value ${h}; the signature is ${s}. Calculate ${s}³ mod 33. What does opening the signature give?`,
        ),
        solution: txt(
          `${s}³ = ${s ** 3}, Rest beim Teilen durch 33 ist ${o}. ${good ? `Gleich dem Hashwert ${h}: Die Signatur ist gültig.` : `Ungleich dem Hashwert ${h}: Die Signatur ist ungültig, die Nachricht wurde verändert oder es ist ein falscher Schlüssel.`}`,
          `${s}³ = ${s ** 3}, remainder when divided by 33 is ${o}. ${good ? `Equal to the hash value ${h}: the signature is valid.` : `Not equal to the hash value ${h}: the signature is invalid; the message was changed or the key is wrong.`}`,
        ),
      };
    }
    default: {
      const words = [1000, 5000, 200, 10000][round % 4]!;
      const users = int(3, 40);
      const salted = round % 2 === 0;
      return {
        ...base,
        answer: salted ? words * users : words,
        question: txt(
          `Eine gestohlene Liste hat ${users} Konten, ${salted ? 'jedes mit eigenem Salt' : 'ohne Salt'}. Ein Angreifer probiert eine Wortliste mit ${words} Wörtern gegen alle Konten. Wie viele Hashwerte muss er höchstens berechnen?`,
          `A stolen list has ${users} accounts, ${salted ? 'each with its own salt' : 'without salt'}. An attacker tries a word list of ${words} words against all accounts. How many hash values must he calculate at most?`,
        ),
        solution: salted
          ? txt(`Für jedes Konto muss jedes Wort mit dessen Salt neu gehasht werden: ${words} · ${users} = ${words * users}.`, `For every account every word has to be hashed again with its salt: ${words} · ${users} = ${words * users}.`)
          : txt(`Ohne Salt genügt jedes Wort einmal: ${words} Hashwerte, verglichen mit allen ${users} Konten.`, `Without salt each word is needed once: ${words} hash values, compared with all ${users} accounts.`),
      };
    }
  }
}

/** Antwort prüfen: Auswahl als Nummer 1 … n, sonst eine ganze Zahl. */
export function checkTask(task: HashTask, input: string): 'ok' | 'wrong' | 'invalid' {
  input = joinThousands(input, task.answer);
  const s = input.trim();
  if (!/^\d{1,7}$/.test(s)) return 'invalid';
  const x = Number(s);
  if (task.options) {
    if (x < 1 || x > task.options.length) return 'invalid';
    return x - 1 === task.answer ? 'ok' : 'wrong';
  }
  return x === task.answer ? 'ok' : 'wrong';
}
