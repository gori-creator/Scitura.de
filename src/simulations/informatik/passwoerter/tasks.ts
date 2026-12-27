/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die anderen
 * auf erhöhtem Niveau. Zahlen und Beispiele wechseln mit der Aufgabennummer
 * (reproduzierbar); jede Lösung kommt aus dem Modell.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { affectedCount, bigWords, breach, CHARSETS, EXAMPLES, dictionaryAttack, groupDigits, login, meanTries, possibilities, powerText, SERVICES, sizeOf, superscript, txt, type ServiceId, type SetId, type Strategy, type Txt } from './model';

export const TASK_COUNT = 12;

export interface PwTask {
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

const both = (f: (lang: 'de' | 'en') => string): Txt => txt(f('de'), f('en'));

const attemptCache = new Map<string, bigint>();
/** Versuchsnummer eines festen Beispiels im Wörterbuchangriff. */
function attemptOf(word: string): bigint {
  let a = attemptCache.get(word);
  if (a === undefined) attemptCache.set(word, (a = dictionaryAttack(word).attempt));
  return a;
}

/** Aufgabe Nummer n. */
export function makeTask(n: number): PwTask {
  const nn = Math.max(1, Math.round(Number.isFinite(n) ? n : 1));
  const kind = ((nn - 1) % TASK_COUNT) + 1;
  const round = Math.floor((nn - 1) / TASK_COUNT);
  const rand = seededRandom(nn * 137 + kind * 31 + 7);
  rand();
  const level: 'basic' | 'advanced' = kind <= 6 ? 'basic' : 'advanced';
  const base = { n: nn, kind, level, options: null };
  const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
  const num = (v: bigint | number, lang: 'de' | 'en') => groupDigits(BigInt(v), lang);
  const setName = (s: SetId, lang: 'de' | 'en') => (s === 'alle' ? CHARSETS[s].short[lang] : `${CHARSETS[s].short[lang]} (${sizeOf(s)})`);

  switch (kind) {
    case 1: {
      const wheels = 3 + (round % 4);
      const total = possibilities(10, wheels);
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Ein Zahlenschloss hat ${wheels} Räder mit den Ziffern 0 bis 9. Wie viele Einstellungen gibt es?` : `A combination lock has ${wheels} wheels with the digits 0 to 9. How many settings are there?`)),
        answer: Number(total),
        solution: both((l) => (l === 'de' ? `Je Rad 10 Möglichkeiten, ${wheels} Räder: 10${superscript(wheels)} = ${num(total, l)}.` : `10 choices per wheel, ${wheels} wheels: 10${superscript(wheels)} = ${num(total, l)}.`)),
      };
    }
    case 2: {
      const z = sizeOf(pick(['k', 'kg', 'kgz', 'alle'] as const));
      const len = int(6, 12);
      const good = `${z}${superscript(len)}`;
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Ein zufälliges Passwort hat ${len} Zeichen aus einem Vorrat von ${z} Zeichen. Wie berechnet man die Zahl der Möglichkeiten?` : `A random password has ${len} characters from a set of ${z} characters. How do you calculate the number of possibilities?`)),
        ...choice([txt(good, good), txt(`${len}${superscript(z)}`, `${len}${superscript(z)}`), txt(`${z} · ${len}`, `${z} · ${len}`), txt(`${z} + ${len}`, `${z} + ${len}`)], rand),
        solution: both((l) => (l === 'de' ? `An jeder der ${len} Stellen gibt es ${z} Möglichkeiten. Also ${z} · ${z} · … mit ${len} Faktoren, kurz ${good}.` : `Each of the ${len} places has ${z} choices. So ${z} · ${z} · … with ${len} factors, in short ${good}.`)),
      };
    }
    case 3: {
      const picked = shuffle(EXAMPLES, rand).slice(0, 3);
      const ranked = [...picked].sort((a, b) => (attemptOf(a.word) < attemptOf(b.word) ? -1 : 1));
      const first = ranked[0]!;
      return {
        ...base,
        question: txt('Ein Wörterbuchangriff probiert: Liste häufiger Passwörter, Wort plus Zahl, ersetzte Buchstaben, dann alles. Welches Passwort fällt zuerst?', 'A dictionary attack tries: list of common passwords, word plus number, replaced letters, then everything. Which password falls first?'),
        ...choice(ranked.map((e) => txt(e.word, e.word)), rand),
        solution: both((l) => ranked.map((e) => `${e.word}: ${l === 'de' ? 'Versuch' : 'attempt'} ${num(attemptOf(e.word), l)}`).join(l === 'de' ? '; ' : '; ') + (l === 'de' ? `. Am frühesten fällt ${first.word}.` : `. ${first.word} falls first.`)),
      };
    }
    case 4: {
      // Stärkstes Passwort: zufällige Zeichenfolgen verschiedener Art
      const pool: [SetId, number][] = [['z', 8], ['z', 12], ['k', 8], ['k', 12], ['k', 16], ['kg', 9], ['alle', 8], ['alle', 6], ['kgz', 10]];
      let four: [SetId, number][] = [];
      for (;;) {
        four = shuffle(pool, rand).slice(0, 3);
        const sizes = four.map(([s, len]) => possibilities(sizeOf(s), len));
        const top = sizes.reduce((a, b) => (b > a ? b : a));
        if (sizes.filter((x) => x === top).length === 1) break;
      }
      const sorted = [...four].sort((a, b) => (possibilities(sizeOf(a[0]), a[1]) > possibilities(sizeOf(b[0]), b[1]) ? -1 : 1));
      const label = ([s, len]: [SetId, number]) => both((l) => (l === 'de' ? `${len} Zeichen, ${setName(s, l)}` : `${len} characters, ${setName(s, l)}`));
      return {
        ...base,
        question: txt('Alle drei Passwörter sind zufällig gebildet. Welches hat die meisten Möglichkeiten?', 'All three passwords are random. Which one has the most possibilities?'),
        ...choice(sorted.map(label), rand),
        solution: both((l) => {
          const list = sorted.map(([s, len]) => `${powerText(sizeOf(s), len)} ${possibilities(sizeOf(s), len) < 1_000_000n ? '=' : '≈'} ${bigWords(possibilities(sizeOf(s), len), l)}`).join('; ');
          const [best, ...rest] = sorted;
          // „Länge zählt“ nur, wenn wirklich die Länge gegen mehr Zeichenarten gewinnt
          const lengthWins = rest.some(([s, len]) => sizeOf(s) > sizeOf(best![0]) && len < best![1]);
          const why = lengthWins ? (l === 'de' ? 'Hier gewinnt die Länge gegen mehr Zeichenarten.' : 'Here length beats more kinds of characters.') : l === 'de' ? 'Es zählt der Zeichenvorrat hoch Länge.' : 'What counts is the set to the power of the length.';
          return `${list}. ${why}`;
        }),
      };
    }
    case 5: {
      const strategy: Strategy = pick(['gleich', 'zwei', 'eigen'] as const);
      const leaked: ServiceId = pick(['spiele', 'laden', 'chat', 'fotos', 'lern'] as const);
      const second = rand() < 0.4;
      const list = breach(strategy, leaked, second);
      const k = affectedCount(list);
      const name = (id: ServiceId, l: 'de' | 'en') => SERVICES.find((s) => s.id === id)!.name[l];
      const rule: Record<'gleich' | 'zwei' | 'eigen', Txt> = {
        gleich: txt('Überall steht dasselbe Passwort.', 'The same password everywhere.'),
        zwei: txt('Postfach und Lernplattform haben Passwort B, die anderen vier Passwort A.', 'E-mail and learning platform use password B, the other four password A.'),
        eigen: txt('Jedes Konto hat ein eigenes, zufälliges Passwort.', 'Every account has its own random password.'),
      };
      const zf = second ? txt(' Postfach und Lernplattform verlangen zusätzlich einen zweiten Faktor.', ' E-mail and learning platform also ask for a second factor.') : txt(' Einen zweiten Faktor gibt es nicht.', ' There is no second factor.');
      return {
        ...base,
        question: both((l) => (l === 'de' ? `6 Konten. ${rule[strategy as 'gleich'].de}${zf.de} Beim Dienst „${name(leaked, l)}“ werden die Passwörter gestohlen. Neue Passwörter lassen sich per E-Mail anfordern. Wie viele Konten sind betroffen (der gestohlene Dienst mitgezählt)?` : `6 accounts. ${rule[strategy as 'gleich'].en}${zf.en} The passwords of “${name(leaked, l)}” are stolen. New passwords can be requested by e-mail. How many accounts are affected (counting the stolen one)?`)),
        answer: k,
        solution: both((l) => `${list.filter((a) => ['leck', 'gleich', 'muster', 'reset'].includes(a.fate)).map((a) => name(a.id, l)).join(', ')}: ${k} ${l === 'de' ? (k === 1 ? 'Konto' : 'Konten') : k === 1 ? 'account' : 'accounts'}.`),
      };
    }
    case 6: {
      const good = pick([
        txt('Passwort und Code aus einer App auf dem eigenen Smartphone', 'password and a code from an app on your own smartphone'),
        txt('Chipkarte und PIN', 'chip card and PIN'),
        txt('Smartphone mit Fingerabdruck entsperren und bestätigen', 'unlock a smartphone by fingerprint and confirm'),
      ]);
      const wrong = shuffle(
        [
          txt('Passwort und Antwort auf eine geheime Frage', 'password and the answer to a secret question'),
          txt('zwei verschiedene Passwörter nacheinander', 'two different passwords one after the other'),
          txt('Passwort zweimal eingeben', 'type the password twice'),
          txt('Passwort und Geburtsdatum', 'password and date of birth'),
        ],
        rand,
      ).slice(0, 2);
      return {
        ...base,
        question: txt('Welche Anmeldung benutzt zwei verschiedene Arten von Faktoren?', 'Which login uses two different kinds of factors?'),
        ...choice([good, ...wrong], rand),
        solution: both((l) => (l === 'de' ? `Richtig: „${good.de}“. Zwei Faktoren heißt zwei Arten aus Wissen, Besitz und biometrischem Merkmal. Zwei Passwörter sind zweimal Wissen.` : `Correct: “${good.en}”. Two factors means two kinds out of knowledge, possession and biometrics. Two passwords are twice knowledge.`)),
      };
    }
    case 7: {
      const set = pick(['z', 'k', 'kg', 'kgz', 'alle'] as const);
      const z = sizeOf(set);
      const len = int(5, 9);
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Zeichenvorrat: ${setName(set, l)}. Ein zufälliges Passwort wird von ${len} auf ${len + 1} Zeichen verlängert. Wievielmal so viele Möglichkeiten gibt es dann?` : `Character set: ${setName(set, l)}. A random password grows from ${len} to ${len + 1} characters. How many times as many possibilities are there?`)),
        answer: z,
        solution: both((l) => (l === 'de' ? `${powerText(z, len + 1)} : ${powerText(z, len)} = ${z}. Jedes weitere Zeichen vervielfacht mit ${z}.` : `${powerText(z, len + 1)} : ${powerText(z, len)} = ${z}. Every extra character multiplies by ${z}.`)),
      };
    }
    case 8: {
      const len = int(4, 8);
      const e = int(1, Math.min(3, len - 1));
      const total = possibilities(10, len);
      const rate = 10n ** BigInt(e);
      const sec = meanTries(total) / rate;
      return {
        ...base,
        question: both((l) => (l === 'de' ? `PIN mit ${len} Ziffern. Annahme: ${num(rate, l)} Versuche pro Sekunde. Wie viele Sekunden dauert das Ausprobieren im Mittel?` : `A PIN with ${len} digits. Assumption: ${num(rate, l)} tries per second. How many seconds does trying out take on average?`)),
        answer: Number(sec),
        solution: both((l) => (l === 'de' ? `10${superscript(len)} = ${num(total, l)} Möglichkeiten, im Mittel die Hälfte: ${num(meanTries(total), l)}. Geteilt durch ${num(rate, l)}: ${num(sec, l)}\u00a0s.` : `10${superscript(len)} = ${num(total, l)} possibilities, on average half of them: ${num(meanTries(total), l)}. Divided by ${num(rate, l)}: ${num(sec, l)}\u00a0s.`)),
      };
    }
    case 9: {
      const size = pick([10, 20, 50, 100] as const);
      const words = size === 100 ? int(2, 3) : int(3, 4);
      const total = possibilities(size, words);
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Eine Würfelliste hat ${size} Wörter. Ein Passwortsatz besteht aus ${words} zufällig gezogenen Wörtern (Wiederholung erlaubt, Reihenfolge zählt). Wie viele Passwortsätze gibt es?` : `A word list has ${size} words. A passphrase is made of ${words} randomly drawn words (repeats allowed, order matters). How many passphrases are there?`)),
        answer: Number(total),
        solution: both((l) => (l === 'de' ? `Listenlänge hoch Anzahl der Wörter: ${powerText(size, words)} = ${num(total, l)}. Nicht ${words}${superscript(size)}.` : `List length to the power of the number of words: ${powerText(size, words)} = ${num(total, l)}. Not ${words}${superscript(size)}.`)),
      };
    }
    case 10: {
      const z = pick([10, 26, 52, 62] as const);
      const len = int(4, 8);
      const good = powerText(z, len);
      const times = (s: string): Txt => txt(`${s}-mal so viele`, `${s} times as many`);
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Ein Passwort aus ${z} möglichen Zeichen wird von ${len} auf ${2 * len} Zeichen verlängert. Wievielmal so viele Möglichkeiten gibt es?` : `A password from ${z} possible characters grows from ${len} to ${2 * len} characters. How many times as many possibilities are there?`)),
        ...choice([times(good), times('2'), times(String(z)), times(String(2 * z))], rand),
        solution: both((l) => (l === 'de' ? `${powerText(z, 2 * len)} : ${good} = ${good} = ${num(possibilities(z, len), l)}. Doppelt so lang ist nicht doppelt so sicher, sondern viel mehr.` : `${powerText(z, 2 * len)} : ${good} = ${good} = ${num(possibilities(z, len), l)}. Twice as long is not twice as safe, it is far more.`)),
      };
    }
    case 11: {
      const second = pick(['code', 'push'] as const);
      const wanted = round % 2 === 0 ? 'angreifer' : 'abgewehrt';
      const names: Record<'pw' | 'geraet' | 'beides' | 'phishing', Txt> = {
        pw: txt('Jemand kennt nur das Passwort.', 'Someone knows only the password.'),
        geraet: txt('Jemand hat nur das Smartphone, aber nicht das Passwort.', 'Someone has only the smartphone, not the password.'),
        beides: txt('Jemand kennt das Passwort und hat das entsperrte Smartphone, aber nicht den Finger.', 'Someone knows the password and has the unlocked smartphone, but not the finger.'),
        phishing: txt('Phishing in Echtzeit: Eine gefälschte Seite reicht die Eingaben sofort weiter.', 'Real-time phishing: a fake page passes your input on at once.'),
      };
      const ids = ['pw', 'geraet', 'beides', 'phishing'] as const;
      const good = ids.filter((i) => login(second, i).outcome === wanted);
      const bad = ids.filter((i) => login(second, i).outcome !== wanted);
      const g = pick(good);
      const others = shuffle(bad, rand).slice(0, 2);
      const way: Txt = second === 'code' ? txt('Passwort plus Code aus einer App', 'password plus a code from an app') : txt('Passwort plus Bestätigen in der App mit Fingerabdruck', 'password plus confirming in the app by fingerprint');
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Anmeldung mit ${way.de}. ${wanted === 'angreifer' ? 'Welcher Angriff gelingt trotzdem?' : 'Welcher Angriff wird abgewehrt?'}` : `Login with ${way.en}. ${wanted === 'angreifer' ? 'Which attack still succeeds?' : 'Which attack is stopped?'}`)),
        ...choice([names[g], ...others.map((i) => names[i])], rand),
        solution: both((l) =>
          wanted === 'angreifer'
            ? l === 'de'
              ? `${names[g].de} Der zweite Faktor hilft gegen gestohlene Passwörter, aber nicht gegen alles.`
              : `${names[g].en} The second factor helps against stolen passwords, but not against everything.`
            : l === 'de'
              ? `${names[g].de} Dafür fehlt dem Angreifer ein Faktor.`
              : `${names[g].en} The attacker lacks one factor for that.`,
        ),
      };
    }
    default: {
      const who = pick([
        txt('beim Spieleforum', 'at the gaming forum'),
        txt('beim Onlineshop', 'at the online shop'),
        txt('beim Chat', 'at the chat service'),
      ]);
      const good = txt('Sofort dieses und alle gleichen Passwörter durch neue, eigene ersetzen und den zweiten Faktor einschalten.', 'At once replace this and all identical passwords with new, separate ones and switch on the second factor.');
      const wrong = shuffle(
        [
          txt('Nichts tun, für dieses Konto interessiert sich niemand.', 'Do nothing, nobody cares about this account.'),
          txt('Alle 30 Tage alle Passwörter ändern und dabei die Zahl hochzählen.', 'Change all passwords every 30 days, raising the number each time.'),
          txt('Nur ein Sonderzeichen an das alte Passwort anhängen.', 'Just add a symbol to the old password.'),
          txt('Erst abwarten, bis jemand etwas Falsches postet.', 'Wait until someone posts something false.'),
        ],
        rand,
      ).slice(0, 3);
      return {
        ...base,
        question: both((l) => (l === 'de' ? `Du erfährst: ${who.de} wurden Passwörter gestohlen. Was ist richtig?` : `You learn that passwords were stolen ${who.en}. What is right?`)),
        ...choice([good, ...wrong], rand),
        solution: txt('Bei Verdacht sofort handeln. Regelmäßiges Ändern ohne Anlass führt oft nur zu schwächeren Passwörtern.', 'Act at once when there is a suspicion. Changing regularly without reason often only leads to weaker passwords.'),
      };
    }
  }
}

/** Antwort prüfen: Nummer der Auswahl (ab 1) oder die gesuchte Zahl. */
export function checkTask(task: PwTask, answer: string): 'ok' | 'wrong' | 'invalid' {
  const a = joinThousands(answer, task.answer).replace(/\s/g, '');
  if (!/^\d{1,12}$/.test(a)) return 'invalid';
  const k = Number(a);
  if (task.options) {
    if (k < 1 || k > task.options.length) return 'invalid';
    return k - 1 === task.answer ? 'ok' : 'wrong';
  }
  return k === task.answer ? 'ok' : 'wrong';
}
