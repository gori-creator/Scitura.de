/**
 * Rechenlogik „Sichere Passwörter“: Möglichkeiten (exakt mit BigInt), Dauer
 * des Ausprobierens, Wörterbuchangriff in fester Reihenfolge, Passwortsätze,
 * Wiederverwenden und Zwei-Faktor-Anmeldung. Alle Listen und Dienste sind
 * erfunden (Lernmodell); es wird nie ein Passwort von Lernenden verarbeitet.
 */
import { seededRandom } from '../../../sim-core';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });
type Lang = 'de' | 'en';

/* ------------------------------------------------------------------ */
/* Zeichenvorräte und Möglichkeiten                                    */
/* ------------------------------------------------------------------ */

export const DIGITS = '0123456789';
export const LOWER = 'abcdefghijklmnopqrstuvwxyz';
export const UPPER = LOWER.toUpperCase();
/** 32 druckbare Sonderzeichen (ASCII ohne Leerzeichen). */
export const SPECIAL = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
/** Reihenfolge beim Ausprobieren: klein, groß, Ziffern, Sonderzeichen. */
export const ALL_CHARS = LOWER + UPPER + DIGITS + SPECIAL;

export const SET_IDS = ['z', 'k', 'kg', 'kgz', 'alle'] as const;
export type SetId = (typeof SET_IDS)[number];

export const CHARSETS: Record<SetId, { chars: string; name: Txt; short: Txt }> = {
  z: { chars: DIGITS, name: txt('Ziffern', 'Digits'), short: txt('0–9', '0–9') },
  k: { chars: LOWER, name: txt('Kleinbuchstaben', 'Lower-case letters'), short: txt('a–z', 'a–z') },
  kg: { chars: LOWER + UPPER, name: txt('dazu Großbuchstaben', 'plus capital letters'), short: txt('a–z, A–Z', 'a–z, A–Z') },
  kgz: { chars: LOWER + UPPER + DIGITS, name: txt('dazu Ziffern', 'plus digits'), short: txt('a–z, A–Z, 0–9', 'a–z, A–Z, 0–9') },
  alle: { chars: ALL_CHARS, name: txt('dazu Sonderzeichen', 'plus special characters'), short: txt('alle 94 Zeichen', 'all 94 characters') },
};

export const readSet = (s: unknown, fallback: SetId = 'z'): SetId => ((SET_IDS as readonly string[]).includes(String(s)) ? (s as SetId) : fallback);
export const sizeOf = (id: SetId): number => CHARSETS[id].chars.length;

export const MAX_LENGTH = 20;
/** Länge aus Link oder Regler, auf 1 … MAX_LENGTH begrenzt. */
export const readLength = (n: unknown, fallback = 4): number => {
  const k = Number(n);
  return Number.isFinite(k) && k >= 1 ? Math.min(MAX_LENGTH, Math.floor(k)) : fallback;
};

/** Zeichenvorrat hoch Länge, exakt. */
export const possibilities = (size: number, length: number): bigint => BigInt(size) ** BigInt(length);

/**
 * Platz eines Passworts beim Ausprobieren: zuerst alle kürzeren Zeichenfolgen,
 * dann die gleich langen in der Reihenfolge der Zeichen (1-basiert).
 */
export function bruteRank(word: string, chars: string = ALL_CHARS): bigint {
  const k = BigInt(chars.length);
  let shorter = 0n;
  let power = 1n;
  for (let l = 1; l < word.length; l++) {
    power *= k;
    shorter += power;
  }
  let index = 0n;
  for (const c of word) {
    const i = chars.indexOf(c);
    if (i < 0) throw new Error(`Zeichen fehlt im Vorrat: ${c}`);
    index = index * k + BigInt(i);
  }
  return shorter + index + 1n;
}

/* ------------------------------------------------------------------ */
/* Große Zahlen lesbar                                                 */
/* ------------------------------------------------------------------ */

const DE_NAMES = ['Million', 'Milliarde', 'Billion', 'Billiarde', 'Trillion', 'Trilliarde', 'Quadrillion', 'Quadrilliarde', 'Quintillion', 'Quintilliarde', 'Sextillion', 'Sextilliarde', 'Septillion', 'Septilliarde', 'Oktillion'];
const DE_PLURAL = (s: string): string => (s.endsWith('ion') ? `${s}en` : s.replace(/e$/, 'en'));
const EN_NAMES = ['million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion', 'undecillion', 'duodecillion', 'tredecillion', 'quattuordecillion', 'quindecillion'];

/** Ziffern in Dreiergruppen (Trennzeichen je Sprache). */
export function groupDigits(n: bigint, lang: Lang): string {
  return String(n).replace(/\B(?=(\d{3})+$)/g, lang === 'de' ? '\u202f' : ',');
}

/** Auf `digits` geltende Ziffern kaufmännisch runden (exakt). */
export function roundSig(n: bigint, digits = 2): bigint {
  const len = String(n).length;
  if (len <= digits) return n;
  const f = 10n ** BigInt(len - digits);
  return ((n + f / 2n) / f) * f;
}

/** Zahl in Worten („6,1 Billiarden“); unter einer Million exakt. */
export function bigWords(n: bigint, lang: Lang): string {
  if (n < 1_000_000n) return groupDigits(n, lang);
  const r = roundSig(n);
  const len = String(r).length;
  const group = Math.floor((len - 1) / 3);
  const index = group - 2;
  const digits = String(r);
  const lead = len - group * 3;
  let mantissa = digits.slice(0, lead);
  if (lead === 1 && digits[1] !== '0') mantissa += (lang === 'de' ? ',' : '.') + digits[1];
  const names = lang === 'de' ? DE_NAMES : EN_NAMES;
  if (index >= names.length) return scientific(n, lang);
  let name = names[index]!;
  if (lang === 'de' && mantissa !== '1') name = DE_PLURAL(name);
  return `${mantissa} ${name}`;
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export const superscript = (n: number | string): string => String(n).replace(/\d/g, (d) => SUP[Number(d)]!);

/** Wissenschaftliche Schreibweise „≈ 6,1 · 10¹⁵“. */
export function scientific(n: bigint, lang: Lang): string {
  const r = String(roundSig(n));
  const exp = r.length - 1;
  const m = r[0]! + (r.length > 1 && r[1] !== '0' ? (lang === 'de' ? ',' : '.') + r[1] : '');
  return `≈ ${m} · 10${superscript(exp)}`;
}

/** Exakt, solange es sich noch lesen lässt, sonst wissenschaftlich. */
export const exactOrScientific = (n: bigint, lang: Lang, maxDigits = 16): string => (String(n).length <= maxDigits ? groupDigits(n, lang) : scientific(n, lang));

/** Potenz als Text: „94⁸“. */
export const powerText = (base: number, exp: number): string => `${base}${superscript(exp)}`;

/** Verhältnis zweier Anzahlen als Zahl (groß genug: ganzzahlig, sonst 2 Stellen). */
export function ratio(a: bigint, b: bigint): number {
  if (b === 0n) return 0;
  return Number((a * 1000n) / b) / 1000;
}

/** Faktor in Worten, z. B. „15-mal“ / „rund 6,1 Billiarden-mal“. */
export function factorText(big: bigint, small: bigint, lang: Lang): string {
  if (big >= small * 1000n) return bigWords(big / small, lang);
  const q = ratio(big, small);
  const v = q >= 10 ? Math.round(q) : Math.round(q * 10) / 10;
  return String(v).replace('.', lang === 'de' ? ',' : '.');
}

/* ------------------------------------------------------------------ */
/* Dauer                                                               */
/* ------------------------------------------------------------------ */

export const RATE_IDS = ['sperre', 'seite', 'langsam', 'schnell', 'eigen'] as const;
export type RateId = (typeof RATE_IDS)[number];

export interface Rate {
  id: RateId;
  /** Versuche je `seconds` Sekunden. */
  tries: bigint;
  seconds: bigint;
  name: Txt;
  note: Txt;
}

export const RATES: Record<Exclude<RateId, 'eigen'>, Rate> = {
  sperre: { id: 'sperre', tries: 10n, seconds: 3600n, name: txt('Anmeldeseite mit Sperre: 10 pro Stunde', 'Login page with lock-out: 10 per hour'), note: txt('Anmeldeseite, die nach wenigen Fehlern bremst', 'login page that slows down after a few mistakes') },
  seite: { id: 'seite', tries: 10n, seconds: 1n, name: txt('Anmeldeseite ohne Bremse: 10 pro Sekunde', 'Login page without brake: 10 per second'), note: txt('Anmeldeseite ohne Schutz', 'login page without protection') },
  langsam: { id: 'langsam', tries: 10_000n, seconds: 1n, name: txt('Gestohlene Datenbank, langsamer Hash: 10 000 pro Sekunde', 'Stolen database, slow hash: 10,000 per second'), note: txt('Datenbank mit absichtlich langsamem Hashverfahren', 'database with a deliberately slow hash method') },
  schnell: { id: 'schnell', tries: 10_000_000_000n, seconds: 1n, name: txt('Gestohlene Datenbank, schneller Hash: 10 Milliarden pro Sekunde', 'Stolen database, fast hash: 10 billion per second'), note: txt('Datenbank mit schnellem Hashverfahren, Spezialrechner', 'database with a fast hash method, special hardware') },
};

export const MAX_RX = 13;

export function rateOf(id: unknown, rx: unknown = 6): Rate {
  if (id === 'eigen') {
    const k = Number(rx);
    const e = Number.isFinite(k) ? Math.max(0, Math.min(MAX_RX, Math.floor(k))) : 6;
    const tries = 10n ** BigInt(e);
    return { id: 'eigen', tries, seconds: 1n, name: txt(`Eigene Annahme: 10${superscript(e)} pro Sekunde`, `Own assumption: 10${superscript(e)} per second`), note: txt('selbst gewählte Annahme', 'your own assumption') };
  }
  return RATES[(RATE_IDS as readonly string[]).includes(String(id)) ? (id as 'sperre') : 'schnell'];
}

/** Im Mittel nötige Versuche: die Hälfte aller Möglichkeiten (aufgerundet). */
export const meanTries = (n: bigint): bigint => (n + 1n) / 2n;

export const YEAR = 365.25 * 86400;
export const UNIVERSE_YEARS = 13.8e9;

export type Unit = 'lt1' | 's' | 'min' | 'h' | 'd' | 'a';
const UNIT_SECONDS: Record<Exclude<Unit, 'lt1'>, number> = { s: 1, min: 60, h: 3600, d: 86400, a: YEAR };
const ORDER: Exclude<Unit, 'lt1'>[] = ['s', 'min', 'h', 'd', 'a'];

/** Sekunden für `tries` Versuche bei der angenommenen Rechenleistung. */
export const secondsFor = (tries: bigint, rate: Rate): number => Number(tries * rate.seconds) / Number(rate.tries);

/** Kaufmännisch auf 2 geltende Ziffern. */
export function round2(x: number): number {
  if (x === 0) return 0;
  const f = 10 ** (Math.floor(Math.log10(Math.abs(x))) - 1);
  return Number((Math.round(x / f) * f).toPrecision(2));
}

export interface Duration {
  unit: Unit;
  value: number;
}

/** Passende Einheit; rundet die Zahl auf eine ganze Einheit hoch, wird die nächste genommen. */
export function duration(seconds: number): Duration {
  if (seconds < 1) return { unit: 'lt1', value: 0 };
  let i = ORDER.length - 1;
  while (i > 0 && seconds < UNIT_SECONDS[ORDER[i]!]) i--;
  let value = round2(seconds / UNIT_SECONDS[ORDER[i]!]);
  const next = ORDER[i + 1];
  if (next && value * UNIT_SECONDS[ORDER[i]!] >= UNIT_SECONDS[next]) {
    i++;
    value = round2(seconds / UNIT_SECONDS[next]);
  }
  return { unit: ORDER[i]!, value };
}

const UNIT_WORDS: Record<Exclude<Unit, 'lt1'>, { de: [string, string]; en: [string, string] }> = {
  s: { de: ['Sekunde', 'Sekunden'], en: ['second', 'seconds'] },
  min: { de: ['Minute', 'Minuten'], en: ['minute', 'minutes'] },
  h: { de: ['Stunde', 'Stunden'], en: ['hour', 'hours'] },
  d: { de: ['Tag', 'Tage'], en: ['day', 'days'] },
  a: { de: ['Jahr', 'Jahre'], en: ['year', 'years'] },
};

export function durationText(seconds: number, lang: Lang): string {
  const d = duration(seconds);
  if (d.unit === 'lt1') return lang === 'de' ? 'weniger als 1 Sekunde' : 'less than 1 second';
  const [one, many] = UNIT_WORDS[d.unit][lang];
  let num: string;
  if (d.value >= 1e6) num = bigWords(BigInt(Math.round(d.value)), lang);
  else if (d.value >= 1000) num = groupDigits(BigInt(Math.round(d.value)), lang);
  else num = String(d.value).replace('.', lang === 'de' ? ',' : '.');
  return `${num} ${d.value === 1 ? one : many}`;
}

/** Vielfaches des Weltalls-Alters oder `null`, wenn die Dauer kürzer ist. */
export function universeAges(seconds: number): number | null {
  const q = seconds / YEAR / UNIVERSE_YEARS;
  return q >= 1 ? round2(q) : null;
}

/** Marken des logarithmischen Zeitstrahls (Sekunden). */
export const MARKS: { s: number; name: Txt }[] = [
  { s: 1, name: txt('1 Sekunde', '1 second') },
  { s: 60, name: txt('1 Minute', '1 minute') },
  { s: 3600, name: txt('1 Stunde', '1 hour') },
  { s: 86400, name: txt('1 Tag', '1 day') },
  { s: YEAR, name: txt('1 Jahr', '1 year') },
  { s: 80 * YEAR, name: txt('ein Menschenleben', 'a human lifetime') },
  { s: 1e4 * YEAR, name: txt('seit der Eiszeit', 'since the ice age') },
  { s: UNIVERSE_YEARS * YEAR, name: txt('Alter des Weltalls', 'age of the universe') },
];
/** Der Zeitstrahl reicht von 1 Sekunde bis 10²⁰ Sekunden. */
export const AXIS_MAX = 20;
/** Lage auf dem Zeitstrahl von 0 (1 s) bis 1; außerhalb wird an den Rand gesetzt. */
export const axisPos = (seconds: number): number => Math.max(0, Math.min(1, Math.log10(Math.max(seconds, 1)) / AXIS_MAX));

/* ------------------------------------------------------------------ */
/* Wörterbuchangriff                                                   */
/* ------------------------------------------------------------------ */

/** Erfundene Liste häufiger Passwörter in Angriffsreihenfolge. */
export const COMMON = [
  '123456', '123456789', 'passwort', 'qwertz', '12345678', '111111', 'hallo', 'passwort1', 'schatz', '000000',
  'hallo123', 'abc123', '123123', 'geheim', '654321', '1q2w3e', 'iloveyou', 'sommer', 'qwertz123', 'fussball',
  'letmein', 'sonnenschein', 'prinzessin', 'computer', 'willkommen', 'master', 'asdfgh', 'test', '1234', 'katze',
];
/** Wörter, die der Angreifer mit Anhängen und Ersetzungen probiert. */
export const WORDS = [
  'passwort', 'sommer', 'winter', 'schatz', 'fussball', 'sonne', 'hallo', 'drache', 'tiger', 'hund',
  'katze', 'blume', 'stern', 'mond', 'computer', 'schule', 'ferien', 'pizza', 'garten', 'apfel',
  'banane', 'pferd', 'engel', 'musik', 'wald', 'meer', 'schnee', 'maus', 'ball', 'berg',
];
export const YEARS: string[] = Array.from({ length: 61 }, (_, i) => String(1970 + i));
/** Anhänge in fester Reihenfolge: nichts, Ziffern, Folgen, „!“, Jahre, Jahre mit „!“. */
export const SUFFIXES: string[] = ['', '1', '2', '3', '4', '5', '6', '7', '8', '9', '12', '123', '1234', '!', '1!', '123!', ...YEARS, ...YEARS.map((y) => `${y}!`)];
/** Ersetzungen „Leetspeak“. */
export const SUBS: [string, string][] = [['a', '@'], ['o', '0'], ['e', '3'], ['i', '1'], ['s', '$']];

export const capitalize = (w: string): string => w.charAt(0).toUpperCase() + w.slice(1);

export type Stage = 'liste' | 'anhang' | 'ersetzt' | 'alles';
export const STAGES: Stage[] = ['liste', 'anhang', 'ersetzt', 'alles'];

/** Stufe 2: Wort (klein, dann groß geschrieben) mit Anhang. */
export function* suffixCandidates(): Generator<string> {
  for (const w of WORDS) for (const form of [w, capitalize(w)]) for (const s of SUFFIXES) yield form + s;
}

/** Stufe 3: dieselben Wörter mit allen Kombinationen der passenden Ersetzungen. */
export function* replacedCandidates(): Generator<string> {
  for (const w of WORDS) {
    const subs = SUBS.filter(([from]) => w.includes(from));
    for (let mask = 1; mask < 1 << subs.length; mask++) {
      for (const form of [w, capitalize(w)]) {
        let out = form;
        subs.forEach(([from, to], i) => {
          if (mask & (1 << i)) out = out.split(from).join(to).split(from.toUpperCase()).join(to);
        });
        for (const s of SUFFIXES) yield out + s;
      }
    }
  }
}

function count(gen: Iterable<string>): number {
  let n = 0;
  for (const _ of gen) n++;
  return n;
}

export const STAGE_SIZE: Record<Exclude<Stage, 'alles'>, number> = {
  liste: COMMON.length,
  anhang: count(suffixCandidates()),
  ersetzt: count(replacedCandidates()),
};

export interface Hit {
  stage: Stage;
  /** Nummer des Versuchs insgesamt (1-basiert). */
  attempt: bigint;
  /** Versuche, die in den Stufen davor verbraucht wurden. */
  before: bigint;
}

function positionIn(gen: Iterable<string>, word: string): number {
  let n = 0;
  for (const c of gen) {
    n++;
    if (c === word) return n;
  }
  return 0;
}

/** Bei welchem Versuch fällt das (feste) Beispiel? */
export function dictionaryAttack(word: string): Hit {
  let before = 0n;
  const stages: [Exclude<Stage, 'alles'>, () => Iterable<string>][] = [
    ['liste', () => COMMON],
    ['anhang', suffixCandidates],
    ['ersetzt', replacedCandidates],
  ];
  for (const [stage, gen] of stages) {
    const at = positionIn(gen(), word);
    if (at) return { stage, attempt: before + BigInt(at), before };
    before += BigInt(STAGE_SIZE[stage]);
  }
  return { stage: 'alles', attempt: before + bruteRank(word), before };
}

/** Feste Beispielpasswörter (öffentlich, niemals selbst benutzen). */
export const EXAMPLES = [
  { id: 'e1', word: '123456', note: txt('steht auf jeder Liste häufiger Passwörter', 'is on every list of common passwords') },
  { id: 'e2', word: 'passwort', note: txt('das Wort „Passwort“ selbst', 'the German word for password') },
  { id: 'e3', word: 'Sommer2025', note: txt('Wort plus Jahreszahl', 'word plus year') },
  { id: 'e4', word: 'Sommer2026', note: txt('„neu“ nach dem Wechsel: nur die Zahl erhöht', '“new” after a change: only the number raised') },
  { id: 'e5', word: 'P@ssw0rt', note: txt('mit Sonderzeichen und Ziffer: a → @, o → 0', 'with a symbol and a digit: a → @, o → 0') },
  { id: 'e6', word: 'F3ri3n!', note: txt('Wort mit ersetzten Buchstaben und „!“', 'word with replaced letters and “!”') },
  { id: 'e7', word: 'kx7q', note: txt('zufällig, aber nur 4 Zeichen', 'random, but only 4 characters') },
  { id: 'e8', word: 'r8#Lq2vW', note: txt('zufällig, 8 Zeichen aus allen 94', 'random, 8 characters from all 94') },
] as const;
export type ExampleId = (typeof EXAMPLES)[number]['id'];
export const readExample = (id: unknown): (typeof EXAMPLES)[number] => EXAMPLES.find((e) => e.id === id) ?? EXAMPLES[4];

/** Ein paar Kandidaten einer Stufe zum Zeigen: die ersten drei, bei Treffer auch die Umgebung. */
export function samples(stage: Exclude<Stage, 'alles'>, word?: string): { first: string[]; around: string[] } {
  const list = stage === 'liste' ? COMMON : [...(stage === 'anhang' ? suffixCandidates() : replacedCandidates())];
  const at = word === undefined ? -1 : list.indexOf(word);
  return { first: list.slice(0, 3), around: at < 0 ? [] : list.slice(Math.max(0, at - 1), at + 1) };
}

/* ------------------------------------------------------------------ */
/* Passwortsätze, Merksätze, Passwortmanager                           */
/* ------------------------------------------------------------------ */

/** Kleine Wortliste für zwei Würfel: 6 · 6 = 36 Wörter. */
export const DICE_WORDS: Record<Lang, string[]> = {
  de: ['Anker', 'Birne', 'Dach', 'Eimer', 'Feder', 'Glas', 'Hafen', 'Insel', 'Jacke', 'Kanne', 'Leiter', 'Mantel', 'Nebel', 'Ofen', 'Pinsel', 'Quelle', 'Rasen', 'Segel', 'Tasse', 'Ufer', 'Vase', 'Wolke', 'Zaun', 'Brille', 'Kerze', 'Turm', 'Nadel', 'Gabel', 'Pilz', 'Brücke', 'Lampe', 'Karte', 'Stein', 'Kissen', 'Fahne', 'Uhu'],
  en: ['anchor', 'pear', 'roof', 'bucket', 'feather', 'glass', 'harbour', 'island', 'jacket', 'jug', 'ladder', 'coat', 'fog', 'oven', 'brush', 'spring', 'lawn', 'sail', 'cup', 'shore', 'vase', 'cloud', 'fence', 'hat', 'candle', 'drum', 'needle', 'spoon', 'fork', 'bridge', 'lamp', 'map', 'shell', 'pillow', 'flag', 'owl'],
};

export const LIST_SIZES = ['36', '2000', '7776'] as const;
export type ListSize = (typeof LIST_SIZES)[number];
export const readList = (s: unknown): number => Number((LIST_SIZES as readonly string[]).includes(String(s)) ? s : '7776');

export const MAX_WORDS = 10;
export const readWords = (n: unknown): number => {
  const k = Number(n);
  return Number.isFinite(k) && k >= 1 ? Math.min(MAX_WORDS, Math.floor(k)) : 5;
};

export interface Throw {
  a: number;
  b: number;
  /** 0 … 35 */
  index: number;
}
/** Würfelwürfe Nummer `seed` (wiederholbar). */
export function throwDice(seed: number, words: number): Throw[] {
  const rand = seededRandom(Math.max(1, Math.floor(seed) || 1) * 7919 + 13);
  rand();
  return Array.from({ length: words }, () => {
    const a = 1 + Math.floor(rand() * 6);
    const b = 1 + Math.floor(rand() * 6);
    return { a, b, index: (a - 1) * 6 + (b - 1) };
  });
}

/** Listenlänge hoch Anzahl der Wörter. */
export const phraseCount = (listSize: number, words: number): bigint => BigInt(listSize) ** BigInt(words);

/** Wie viele zufällige Zeichen aus 94 gäben gleich viele Möglichkeiten? */
export const charsEquivalent = (n: bigint): number => Math.round((log10Big(n) / Math.log10(94)) * 10) / 10;
export function log10Big(n: bigint): number {
  const s = String(n);
  return s.length - 1 + Math.log10(Number(s.slice(0, 15)) / 10 ** (Math.min(s.length, 15) - 1));
}

export const SENTENCES: Record<Lang, string[]> = {
  de: ['Mein Hund Bello frisst jeden Morgen 2 Würste!', 'Um 7 Uhr klingelt mein blauer Wecker leise?', 'Oma Ida backt am Sonntag 3 riesige Kuchen.'],
  en: ['My dog Rex eats 2 sausages every single morning!', 'At 7 my blue alarm clock rings very softly?', 'Grandma Ida bakes 3 giant cakes every Sunday.'],
};
export const readSentence = (n: unknown): number => {
  const k = Math.floor(Number(n));
  return k >= 1 && k <= SENTENCES.de.length ? k - 1 : 0;
};

export interface Part {
  word: string;
  /** Teil, der ins Passwort kommt. */
  take: string;
}
/** Anfangsbuchstaben, ganze Zahlen und das Satzzeichen am Ende. */
export function acronym(sentence: string): { parts: Part[]; password: string } {
  const words = sentence.split(' ');
  const parts = words.map((word, i) => {
    let take = /^\d+[.!?]?$/.test(word) ? word.replace(/[.!?]$/, '') : word.charAt(0);
    if (i === words.length - 1 && /[.!?]$/.test(word)) take += word.slice(-1);
    return { word, take };
  });
  return { parts, password: parts.map((p) => p.take).join('') };
}

/** Passwörter des Passwortmanagers: zufällig, je Dienst verschieden (Vorführung). */
export function vaultPassword(seed: number, index: number, length = 16): string {
  const rand = seededRandom(seed * 31 + index * 1009 + 5);
  rand();
  return Array.from({ length }, () => ALL_CHARS[Math.floor(rand() * ALL_CHARS.length)]!).join('');
}

/* ------------------------------------------------------------------ */
/* Konten: Wiederverwenden                                             */
/* ------------------------------------------------------------------ */

export const SERVICES = [
  { id: 'post', name: txt('E-Mail-Postfach', 'E-mail account'), important: true },
  { id: 'lern', name: txt('Lernplattform', 'Learning platform'), important: true },
  { id: 'laden', name: txt('Onlineshop', 'Online shop'), important: false },
  { id: 'spiele', name: txt('Spieleforum', 'Gaming forum'), important: false },
  { id: 'chat', name: txt('Chat', 'Chat'), important: false },
  { id: 'fotos', name: txt('Fotoalbum', 'Photo album'), important: false },
] as const;
export type ServiceId = (typeof SERVICES)[number]['id'];
export const readService = (s: unknown): ServiceId => SERVICES.find((x) => x.id === s)?.id ?? 'spiele';

export const STRATEGIES = ['gleich', 'zwei', 'muster', 'eigen'] as const;
export type Strategy = (typeof STRATEGIES)[number];
export const readStrategy = (s: unknown): Strategy => ((STRATEGIES as readonly string[]).includes(String(s)) ? (s as Strategy) : 'gleich');

/** Kürzel des Passworts je Konto (gleiches Kürzel = gleiches Passwort). */
export function passwordLabel(strategy: Strategy, index: number): string {
  if (strategy === 'gleich') return 'A';
  if (strategy === 'zwei') return SERVICES[index]!.important ? 'B' : 'A';
  if (strategy === 'muster') return `A-${index + 1}`;
  return String.fromCharCode('A'.charCodeAt(0) + index);
}

/**
 * leck: der gestohlene Dienst selbst · gleich: dasselbe Passwort ·
 * muster: aus dem gestohlenen erratbar · reset: über das E-Mail-Postfach ·
 * zf: vom zweiten Faktor geschützt · sicher: nicht betroffen.
 */
export type Fate = 'leck' | 'gleich' | 'muster' | 'reset' | 'zf' | 'sicher';
export interface Account {
  id: ServiceId;
  label: string;
  /** Zweiter Faktor eingeschaltet. */
  second: boolean;
  fate: Fate;
}

export function breach(strategy: Strategy, leaked: ServiceId, secondFactor: boolean): Account[] {
  const li = SERVICES.findIndex((s) => s.id === leaked);
  const base = SERVICES.map((s, i) => ({
    id: s.id,
    label: passwordLabel(strategy, i),
    second: secondFactor && s.important,
    /** Passwort dem Angreifer bekannt (direkt oder erratbar). */
    known: i === li || passwordLabel(strategy, i) === passwordLabel(strategy, li) || strategy === 'muster',
  }));
  const post = base.find((a) => a.id === 'post')!;
  // Ins Postfach kommt, wer das Passwort kennt und keinen zweiten Faktor braucht.
  const mailOpen = post.known && !post.second;
  return base.map((a, i): Account => {
    const { known, ...rest } = a;
    let fate: Fate;
    if (i === li) fate = 'leck';
    else if (a.second && (known || mailOpen)) fate = 'zf';
    else if (known) fate = strategy === 'muster' ? 'muster' : 'gleich';
    else if (mailOpen) fate = 'reset';
    else fate = 'sicher';
    return { ...rest, fate };
  });
}

export const isAffected = (f: Fate): boolean => f === 'leck' || f === 'gleich' || f === 'muster' || f === 'reset';
export const affectedCount = (list: Account[]): number => list.filter((a) => isAffected(a.fate)).length;

/* ------------------------------------------------------------------ */
/* Zwei-Faktor-Anmeldung                                               */
/* ------------------------------------------------------------------ */

export const SECOND = ['keiner', 'code', 'push'] as const;
export type Second = (typeof SECOND)[number];
export const readSecond = (s: unknown): Second => ((SECOND as readonly string[]).includes(String(s)) ? (s as Second) : 'code');

export const SCENARIOS = ['ich', 'pw', 'geraet', 'beides', 'phishing'] as const;
export type Scenario = (typeof SCENARIOS)[number];
export const readScenario = (s: unknown): Scenario => ((SCENARIOS as readonly string[]).includes(String(s)) ? (s as Scenario) : 'pw');

export type Factor = 'wissen' | 'besitz' | 'merkmal';
/** Welche Faktoren verlangt die Anmeldung? */
export const factorsOf = (f: Second): Factor[] => (f === 'keiner' ? ['wissen'] : f === 'code' ? ['wissen', 'besitz'] : ['wissen', 'besitz', 'merkmal']);

export type Outcome = 'du' | 'angreifer' | 'abgewehrt';
export interface Login {
  outcome: Outcome;
  /** Woran es scheitert bzw. warum es gelingt. */
  reason: 'selbst' | 'nurPw' | 'keinPw' | 'keinCode' | 'keinFinger' | 'codeAuchWeg' | 'weitergereicht';
}

export function login(second: Second, scenario: Scenario): Login {
  if (scenario === 'ich') return { outcome: 'du', reason: 'selbst' };
  if (scenario === 'geraet') return { outcome: 'abgewehrt', reason: 'keinPw' };
  // Ab hier kennt der Angreifer das Passwort.
  if (second === 'keiner') return { outcome: 'angreifer', reason: 'nurPw' };
  if (scenario === 'phishing') return { outcome: 'angreifer', reason: 'weitergereicht' };
  if (scenario === 'beides') return second === 'code' ? { outcome: 'angreifer', reason: 'codeAuchWeg' } : { outcome: 'abgewehrt', reason: 'keinFinger' };
  return { outcome: 'abgewehrt', reason: second === 'code' ? 'keinCode' : 'keinFinger' };
}
