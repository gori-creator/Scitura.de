/**
 * Inhalte und Rechnungen der Simulation „Caesar-Verschlüsselung“, die nicht zum
 * Krypto-Kern gehören: Beispieltexte, Geheimtexte zum Knacken, Schlüsselräume.
 */
import { seededRandom, type Formatter } from '../../../sim-core';
import { ALPHABET, caesar, factorial, groupLetters, isAlphabet, mod, prepareText, randomAlphabet, type Replacement } from '../../../sim-core/info';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

export type Lang = 'de' | 'en';

/** Längster Text (nach dem Ausschreiben der Umlaute). */
export const MAX_TEXT = 60;

/** Steht im leeren Textfeld als Platzhalter und wird dann auch benutzt. */
export const SAMPLE = txt('Treffen wir uns am Bach?', 'Shall we meet at the river?');

/** Beispiel für einen eigenen Geheimtext in „Knacken“ (Schlüssel 7). */
export const SAMPLE_CIPHER = txt(caesar('DIE KATZE SITZT AUF DEM DACH', 7), caesar('THE CAT IS SITTING ON THE ROOF', 7));

export interface Message {
  /** Zeichen, die verschlüsselt werden (höchstens MAX_TEXT). */
  text: string;
  replaced: Replacement[];
  /** Ziffern, die lesbar stehen bleiben würden. */
  digits: boolean;
  cut: boolean;
}

/** Eingabe vorbereiten; `groups`: ohne Leer- und Satzzeichen in Fünfergruppen. */
export function message(input: string, groups: boolean, lang: Lang, sample: Txt = SAMPLE): Message {
  const raw = input.trim() ? input : sample[lang];
  const { text, replaced } = prepareText(raw);
  const full = groups ? groupLetters(text) : text;
  return { text: full.slice(0, MAX_TEXT).trimEnd(), replaced, digits: /\d/.test(full), cut: full.length > MAX_TEXT };
}

/** Schlüssel 0 bis 25 aus einer beliebigen Zahl. */
export const keyOf = (k: unknown): number => mod(Math.round(Number(k) || 0));

/** Buchstabe unter dem A: So wurde der Schlüssel früher oft notiert. */
export const keyLetter = (k: number): string => ALPHABET[mod(k)]!;

/* ------------------------------------------------------------------ */
/* Geheimtexte zum Knacken                                             */
/* ------------------------------------------------------------------ */

/** Selbst geschriebene Klartexte, höchstens 40 Zeichen, je Sprache gleich viele. */
export const RIDDLE_TEXTS: Record<Lang, readonly string[]> = {
  de: [
    'DER SCHATZ LIEGT UNTER DER ALTEN EICHE',
    'MORGEN FAELLT DIE ERSTE STUNDE AUS',
    'DIE KATZE SCHLAEFT AUF DEM WARMEN DACH',
    'BRING BITTE DREI AEPFEL UND BROT MIT',
    'DAS TREFFEN BEGINNT ERST NACH DEM REGEN',
    'IM KELLER STEHT EINE KISTE MIT BUECHERN',
    'DER ZUG FAEHRT HEUTE VON GLEIS ZWEI',
    'WIR SEHEN UNS NACH DER SCHULE AM SEE',
    'DER GEHEIME GANG BEGINNT IM TURM',
    'HEUTE ABEND GIBT ES SUPPE MIT NUDELN',
    'DIE LEITER STEHT HINTER DEM GARTENHAUS',
    'NIMM DEN KLEINEN WEG NEBEN DEM FLUSS',
    'DIE KUCHENDOSE IST LEIDER SCHON LEER',
    'UNSERE MANNSCHAFT HAT DAS SPIEL GEWONNEN',
    'DAS FAHRRAD STEHT HINTER DER TURNHALLE',
    'IN DER NACHT WAREN VIELE STERNE ZU SEHEN',
  ],
  en: [
    'THE TREASURE IS UNDER THE OLD OAK TREE',
    'THE FIRST LESSON IS CANCELLED TOMORROW',
    'THE CAT IS SLEEPING ON THE WARM ROOF',
    'PLEASE BRING THREE APPLES AND SOME BREAD',
    'THE MEETING WILL START AFTER THE RAIN',
    'THERE IS A BOX OF BOOKS IN THE CELLAR',
    'THE TRAIN LEAVES FROM PLATFORM TWO TODAY',
    'WE WILL MEET AT THE LAKE AFTER SCHOOL',
    'THE SECRET TUNNEL STARTS IN THE TOWER',
    'THERE IS NOODLE SOUP FOR DINNER TONIGHT',
    'THE LADDER IS BEHIND THE GARDEN SHED',
    'TAKE THE NARROW PATH NEXT TO THE RIVER',
    'THE CAKE TIN IS ALREADY EMPTY I FEAR',
    'OUR TEAM HAS WON THE GAME THIS EVENING',
    'THE BICYCLE IS BEHIND THE SPORTS HALL',
    'WE COULD SEE A LOT OF STARS LAST NIGHT',
  ],
};

export const RIDDLES = 99;

export interface Riddle {
  plain: string;
  key: number;
  cipher: string;
}

/** Rätsel Nr. n: fester Text, fester Schlüssel zwischen 1 und 25. */
export function riddle(n: number, lang: Lang): Riddle {
  const nn = Math.max(1, Math.round(n || 1));
  const list = RIDDLE_TEXTS[lang];
  const rand = seededRandom(nn * 71 + 13);
  rand();
  const key = 1 + Math.floor(rand() * 25);
  const plain = list[(nn - 1) % list.length]!;
  return { plain, key, cipher: caesar(plain, key) };
}

/* ------------------------------------------------------------------ */
/* Beliebige Substitution                                              */
/* ------------------------------------------------------------------ */

/** Geheimtextalphabet aus dem Link; Ungültiges ergibt das Alphabet mit Schlüssel 3. */
export function cipherAlphabet(s: string): string {
  const up = s.toUpperCase();
  return isAlphabet(up) ? up : caesar(ALPHABET, 3);
}

/** Nr. n in der Folge der Zufallsalphabete (reproduzierbar, nie ein verschobenes Alphabet). */
export function mixedAlphabet(n: number): string {
  const rand = seededRandom(n * 37 + 5);
  rand();
  return randomAlphabet(rand);
}

/** Wie viele Buchstaben werden auf sich selbst abgebildet? */
export const fixedLetters = (alphabet: string): number => [...ALPHABET].filter((c, i) => alphabet[i] === c).length;

/* ------------------------------------------------------------------ */
/* Schlüsselraum und Zeit                                              */
/* ------------------------------------------------------------------ */

export interface KeySpace {
  id: 'caesar' | 'schloss' | 'passwort' | 'tausch' | 'bit128';
  name: Txt;
  /** Rechnung als Text. */
  how: string;
  keys: bigint;
}

export const KEY_SPACES: readonly KeySpace[] = [
  { id: 'caesar', name: txt('Caesar', 'Caesar'), how: '26 − 1', keys: 25n },
  { id: 'schloss', name: txt('Zahlenschloss mit 4 Rädern', 'Lock with 4 number wheels'), how: '10⁴', keys: 10n ** 4n },
  { id: 'passwort', name: txt('8 kleine Buchstaben', '8 lower-case letters'), how: '26⁸', keys: 26n ** 8n },
  { id: 'tausch', name: txt('Beliebige Substitution', 'Any substitution'), how: '26!', keys: factorial(26) },
  { id: 'bit128', name: txt('Moderner Schlüssel, 128 Bit', 'Modern key, 128 bits'), how: '2¹²⁸', keys: 2n ** 128n },
];

/** Zehnerlogarithmus einer großen ganzen Zahl. */
export function log10Big(n: bigint): number {
  const s = n.toString();
  const head = Number(s.slice(0, 15));
  return Math.log10(head) + (s.length - Math.min(15, s.length));
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Hochgestellte ganze Zahl. */
export const superscript = (n: number): string => (n < 0 ? '⁻' : '') + [...String(Math.abs(n))].map((c) => SUP[Number(c)]).join('');

/** Zahl aus ihrem Zehnerlogarithmus: bis 10⁶ ausgeschrieben, sonst 4,0 · 10²⁶. */
export function bigText(log: number, fmt: (x: number, digits: number) => string): string {
  if (log < 6) {
    const x = 10 ** log;
    return fmt(x >= 10 ? Math.round(x) : x, x >= 10 || Math.abs(x - Math.round(x)) < 1e-9 ? 0 : 1);
  }
  let e = Math.floor(log + 1e-9);
  let m = Math.round(10 ** (log - e) * 10) / 10;
  if (m >= 10) {
    m = 1;
    e++;
  }
  return m === 1 ? `10${superscript(e)}` : `${fmt(m, 1)} · 10${superscript(e)}`;
}

const YEAR = 365.25 * 86400;

/** Dauer in Worten; `log` ist der Zehnerlogarithmus der Sekunden. */
export function durationText(log: number, lang: Lang, fmt: (x: number, digits: number) => string): string {
  const s = 10 ** log;
  if (log < 0) return lang === 'de' ? 'weniger als 1 Sekunde' : 'less than 1 second';
  const de = lang === 'de';
  const say = (x: number, one: string, many: string) => {
    const v = x < 10 ? Math.round(x * 10) / 10 : Math.round(x);
    return `${fmt(v, Number.isInteger(v) ? 0 : 1)} ${v === 1 ? one : many}`;
  };
  if (s < 60) return say(s, de ? 'Sekunde' : 'second', de ? 'Sekunden' : 'seconds');
  if (s < 3600) return say(s / 60, de ? 'Minute' : 'minute', de ? 'Minuten' : 'minutes');
  if (s < 86400) return say(s / 3600, de ? 'Stunde' : 'hour', de ? 'Stunden' : 'hours');
  if (s < YEAR) return say(s / 86400, de ? 'Tag' : 'day', de ? 'Tage' : 'days');
  return `${bigText(log - Math.log10(YEAR), fmt)} ${de ? 'Jahre' : 'years'}`;
}

export const digitsFmt =
  (fmt: Formatter) =>
  (x: number, digits: number): string =>
    fmt.num(x, digits);

/* ------------------------------------------------------------------ */
/* Was weiß Eve? (Prinzip von Kerckhoffs)                              */
/* ------------------------------------------------------------------ */

export type Knows = 'nichts' | 'verfahren' | 'schluessel';
export type CipherId = 'caesar' | 'tausch' | 'modern';

export interface Outcome {
  /** Kann Eve mitlesen? */
  safe: 'no' | 'weak' | 'yes';
  text: Txt;
}

/** Folgen je Verfahren und Wissen; Grundlage der Tabelle in „Wie sicher?“. */
export const KERCKHOFFS: Record<CipherId, Record<Knows, Outcome>> = {
  caesar: {
    nichts: {
      safe: 'weak',
      text: txt('Eve muss das Verfahren erraten. Caesar ist aber überall bekannt und einer der ersten Versuche.', 'Eve has to guess the method. But Caesar is known everywhere and one of the first things to try.'),
    },
    verfahren: { safe: 'no', text: txt('Eve probiert 25 Schlüssel durch. Das geht sogar von Hand.', 'Eve tries 25 keys. That is possible even by hand.') },
    schluessel: { safe: 'no', text: txt('Eve entschlüsselt sofort wie der echte Empfänger.', 'Eve decrypts at once, just like the real receiver.') },
  },
  tausch: {
    nichts: {
      safe: 'weak',
      text: txt('Eve muss das Verfahren erraten. Häufige Buchstaben verraten aber schnell, dass nur getauscht wurde.', 'Eve has to guess the method. But frequent letters soon reveal that letters were just replaced.'),
    },
    verfahren: {
      safe: 'weak',
      text: txt('Alle Schlüssel durchprobieren dauert zu lange. Bei längeren Texten hilft Eve aber die Häufigkeit der Buchstaben.', 'Trying all keys takes too long. But with longer texts the letter frequencies help Eve.'),
    },
    schluessel: { safe: 'no', text: txt('Mit der Tauschtabelle liest Eve jede Nachricht mit.', 'With the substitution table Eve reads every message.') },
  },
  modern: {
    nichts: { safe: 'yes', text: txt('Eve kann die Nachricht nicht lesen.', 'Eve cannot read the message.') },
    verfahren: {
      safe: 'yes',
      text: txt('Das Verfahren ist öffentlich und von vielen geprüft. Ohne den Schlüssel hilft das Eve nicht.', 'The method is public and has been checked by many people. Without the key that does not help Eve.'),
    },
    schluessel: { safe: 'no', text: txt('Ist der Schlüssel bekannt, schützt auch das beste Verfahren nicht mehr.', 'Once the key is known, even the best method no longer protects.') },
  },
};
