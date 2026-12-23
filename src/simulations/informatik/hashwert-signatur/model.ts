/**
 * Rechenlogik zu „Hashwerte und digitale Signatur“ (ohne Zeichnen).
 *
 * Alles ist ein **Lernmodell und nicht sicher**: Die Hashfunktion ist kurz
 * (8 bis 32 Bit), die RSA-Zahlen sind winzig und ohne Auffüllen.
 */

export type Txt = { de: string; en: string };
export const txt = (de: string, en: string): Txt => ({ de, en });

/* ------------------------------------------------------------------ */
/* Lern-Hashfunktion                                                   */
/* ------------------------------------------------------------------ */

export const HASH_BITS = [8, 16, 32] as const;
/** Bitbreiten der Kollisionssuche. */
export const SEARCH_BITS = [8, 12, 16, 20, 24] as const;
/** Bis zu dieser Breite wird zu einem festen Text gesucht (2^k Versuche). */
export const MAX_TARGET_BITS = 20;
const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

export const utf8 = (s: string): number[] => [...new TextEncoder().encode(s)];

/** Ein Mischschritt (FNV-1a): Byte einmischen, dann mit einer großen Zahl malnehmen. */
export const mixByte = (state: number, byte: number): number => Math.imul(state ^ byte, FNV_PRIME) >>> 0;

/** Abschluss-Umrühren (fmix32 aus MurmurHash3): jedes Bit beeinflusst viele andere. */
export function stir(h: number): number {
  let x = h >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}

export function fnv1a(bytes: readonly number[]): number {
  let h = FNV_OFFSET;
  for (const b of bytes) h = mixByte(h, b);
  return h >>> 0;
}

/** Hashwert mit `bits` Bit (die oberen Bit des umgerührten Zustands). */
export function toyHash(text: string, bits: number): number {
  const h = stir(fnv1a(utf8(text)));
  return bits >= 32 ? h : h >>> (32 - bits);
}

export interface HashStep {
  /** Zeichen (bei mehreren Bytes das Zeichen und die Byte-Nummer). */
  label: string;
  byte: number;
  state: number;
}

/** Zwischenstände Byte für Byte; `start` ist der Anfangswert. */
export function hashTrace(text: string): { start: number; steps: HashStep[]; before: number; after: number } {
  let h = FNV_OFFSET;
  const steps: HashStep[] = [];
  for (const ch of text) {
    const bytes = utf8(ch);
    bytes.forEach((byte, i) => {
      h = mixByte(h, byte);
      steps.push({ label: bytes.length > 1 ? `${ch} (${i + 1})` : ch, byte, state: h });
    });
  }
  return { start: FNV_OFFSET, steps, before: h, after: stir(h) };
}

/** Hexziffern mit führenden Nullen, groß. */
export const hex = (value: number, bits: number): string => (value >>> 0).toString(16).toUpperCase().padStart(Math.ceil(bits / 4), '0');

/** Bitfolge als Text in Vierergruppen. */
export function bitText(value: number, bits: number): string {
  const s = (value >>> 0).toString(2).padStart(bits, '0');
  return s.replace(/.{4}/g, '$& ').trim();
}

/** Stellen (0 = links), an denen sich zwei Werte unterscheiden. */
export function flipped(a: number, b: number, bits: number): number[] {
  const x = (a ^ b) >>> 0;
  const out: number[] = [];
  for (let i = 0; i < bits; i++) if ((x >>> (bits - 1 - i)) & 1) out.push(i);
  return out;
}

export const flipCount = (a: number, b: number, bits: number): number => flipped(a, b, bits).length;

/** Ändert genau ein Zeichen (an Stelle `pos`, Umlauf) in ein anderes. */
export function changeOneChar(text: string, pos: number): string {
  const chars = [...text];
  if (!chars.length) return 'a';
  const i = ((pos % chars.length) + chars.length) % chars.length;
  const c = chars[i]!;
  const code = c.codePointAt(0)!;
  let next: string;
  if (/^[0-9]$/.test(c)) next = String((Number(c) + 1) % 10);
  else if (/^[a-yA-Y]$/.test(c)) next = String.fromCodePoint(code + 1);
  else if (c === 'z') next = 'a';
  else if (c === 'Z') next = 'A';
  else next = c === '?' ? '!' : '?';
  chars[i] = next;
  return chars.join('');
}

/* ------------------------------------------------------------------ */
/* Kollisionen                                                         */
/* ------------------------------------------------------------------ */

export type SearchKind = 'paar' | 'ziel';

/** Der i-te Probetext zu einem Startwert (i ab 1). */
export const sample = (seed: number, i: number): string => `Zettel ${seed}-${i}`;
/** Fester Text, zu dem in der Art „ziel“ ein zweiter gesucht wird. */
export const targetText = (seed: number): string => `Brief ${seed}`;

export interface Search {
  kind: SearchKind;
  bits: number;
  seed: number;
  /** Anzahl berechneter Probetexte bis zum Treffer. */
  tries: number;
  /** Die beiden Texte mit gleichem Hashwert (erster zuerst). */
  a: string;
  b: string;
  hash: number;
}

const cache = new Map<string, Search>();

/** Sucht so lange, bis zwei Texte denselben Hashwert haben. */
export function search(kind: SearchKind, bits: number, seed: number): Search {
  const key = `${kind}:${bits}:${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;
  let out: Search | null = null;
  if (kind === 'paar') {
    const seen = new Map<number, number>();
    for (let i = 1; !out; i++) {
      const s = sample(seed, i);
      const h = toyHash(s, bits);
      const first = seen.get(h);
      if (first !== undefined) out = { kind, bits, seed, tries: i, a: sample(seed, first), b: s, hash: h };
      else seen.set(h, i);
    }
  } else {
    const a = targetText(seed);
    const h = toyHash(a, bits);
    for (let i = 1; !out; i++) if (toyHash(sample(seed, i), bits) === h) out = { kind, bits, seed, tries: i, a, b: sample(seed, i), hash: h };
  }
  cache.set(key, out!);
  return out!;
}

/** Erwartete Zahl der Versuche (Geburtstagsproblem bzw. „zu diesem Wert“). */
export const expectedTries = (kind: SearchKind, bits: number): number => (kind === 'paar' ? Math.sqrt((Math.PI / 2) * 2 ** bits) : 2 ** bits);

/** Zurückrechnen-Versuch: Probetexte, bis der Hashwert passt (16 Bit). */
export function reverse(secret: string, bits = 16): { hash: number; tries: number; found: string } {
  const h = toyHash(secret, bits);
  const key = `rev:${bits}:${h}:${secret}`;
  const hit = cache.get(key);
  if (hit) return { hash: h, tries: hit.tries, found: hit.b };
  let i = 1;
  while (toyHash(sample(0, i), bits) !== h || sample(0, i) === secret) i++;
  cache.set(key, { kind: 'ziel', bits, seed: 0, tries: i, a: secret, b: sample(0, i), hash: h });
  return { hash: h, tries: i, found: sample(0, i) };
}

/* ------------------------------------------------------------------ */
/* Integrität                                                          */
/* ------------------------------------------------------------------ */

export type Fault = 'keiner' | 'zufall' | 'faelscher';
export type Channel = 'mit' | 'getrennt';

export const FILE_TEXT = txt('Überweise 20 Euro an Tim.', 'Transfer 20 euros to Tim.');
const BROKEN_TEXT = txt('Überweise 28 Euro an Tim.', 'Transfer 28 euros to Tim.');
const FORGED_TEXT = txt('Überweise 90 Euro an Mal.', 'Transfer 90 euros to Mal.');

export interface Transfer {
  sent: string;
  got: string;
  /** Hashwert, den Alice veröffentlicht. */
  published: number;
  /** Hashwert, den Bob zum Vergleich bekommt (evtl. ausgetauscht). */
  reference: number;
  /** Bobs eigener Hashwert der angekommenen Datei. */
  computed: number;
  equal: boolean;
  /** Ist die angekommene Datei wirklich unverändert? */
  unchanged: boolean;
}

export function transfer(fault: Fault, channel: Channel, lang: 'de' | 'en'): Transfer {
  const sent = FILE_TEXT[lang];
  const got = fault === 'keiner' ? sent : (fault === 'zufall' ? BROKEN_TEXT : FORGED_TEXT)[lang];
  const published = toyHash(sent, 16);
  const reference = fault === 'faelscher' && channel === 'mit' ? toyHash(got, 16) : published;
  const computed = toyHash(got, 16);
  return { sent, got, published, reference, computed, equal: reference === computed, unchanged: sent === got };
}

/* ------------------------------------------------------------------ */
/* Kleines RSA (nur für Signaturen und Zertifikate)                    */
/* ------------------------------------------------------------------ */

export interface KeyPair {
  p: number;
  q: number;
  n: number;
  e: number;
  d: number;
}

export const E = 17;

export function powMod(base: number, exp: number, mod: number): number {
  let r = 1;
  let b = base % mod;
  for (let e = exp; e > 0; e = Math.floor(e / 2)) {
    if (e % 2) r = (r * b) % mod;
    b = (b * b) % mod;
  }
  return r;
}

/** Inverse von a modulo m (erweiterter euklidischer Algorithmus). */
export function inverse(a: number, m: number): number {
  let [r0, r1, s0, s1] = [m, a % m, 0, 1];
  while (r1) {
    const k = Math.floor(r0 / r1);
    [r0, r1, s0, s1] = [r1, r0 - k * r1, s1, s0 - k * s1];
  }
  if (r0 !== 1) throw new Error(`kein Inverses: ${a} mod ${m}`);
  return ((s0 % m) + m) % m;
}

export function keyPair(p: number, q: number): KeyPair {
  return { p, q, n: p * q, e: E, d: inverse(E, (p - 1) * (q - 1)) };
}

/* Alle n sind größer als 2^16, also passt jeder 16-Bit-Hashwert hinein. */
export const KEYS = {
  alice: keyPair(257, 263),
  mallory: keyPair(269, 271),
  root: keyPair(293, 311),
  mid: keyPair(313, 317),
  site: keyPair(331, 337),
  evil: keyPair(347, 349),
};

export const sign = (hash: number, key: KeyPair): number => powMod(hash, key.d, key.n);
export const openSignature = (signature: number, key: { n: number; e: number }): number => powMod(signature, key.e, key.n);

/* ------------------------------------------------------------------ */
/* Digitale Signatur                                                   */
/* ------------------------------------------------------------------ */

export type SigCase = 'keiner' | 'text' | 'sig' | 'schluessel' | 'kopiert' | 'faelscher' | 'oeffentlich' | 'kollision';
export const SIG_CASES: SigCase[] = ['keiner', 'text', 'sig', 'schluessel', 'kopiert', 'faelscher', 'oeffentlich', 'kollision'];

export const MESSAGES: Txt[] = [
  txt('Ich leihe dir 5 Euro.', 'I lend you 5 euros.'),
  txt('Treffen um 3 Uhr am Tor.', 'Meet at 3 at the gate.'),
  txt('Die Klassenfahrt fällt aus.', 'The class trip is cancelled.'),
  txt('Bring dein Buch mit.', 'Bring your book.'),
];

/**
 * Zweiter Text mit demselben 16-Bit-Hashwert wie die Nachricht (von Menschen
 * nicht zu finden, für Rechner eine Sache von Millisekunden). Die Nummer am
 * Ende wurde gesucht; `collisionText` prüft sie beim Test.
 */
const FAKE_BASE: Txt = txt('Ich leihe dir 500 Euro. Nr.', 'I lend you 500 euros. No.');
const fakeCache = new Map<string, string>();
export function collisionText(message: string, lang: 'de' | 'en'): string {
  const key = `${lang}:${message}`;
  let t = fakeCache.get(key);
  if (!t) {
    const h = toyHash(message, 16);
    let i = 1;
    while (toyHash(`${FAKE_BASE[lang]} ${i}`, 16) !== h) i++;
    t = `${FAKE_BASE[lang]} ${i}`;
    fakeCache.set(key, t);
  }
  return t;
}

export interface SigRun {
  kind: SigCase;
  message: string;
  /** Hashwert beim Unterschreiben. */
  hash: number;
  /** Schlüssel, mit dem tatsächlich unterschrieben wird (bei „oeffentlich“ öffentlich). */
  signer: 'alice' | 'mallory';
  signature: number;
  /** Angekommene Nachricht und Signatur. */
  got: string;
  gotSignature: number;
  /** Öffentlicher Schlüssel, mit dem Bob prüft. */
  checkKey: 'alice' | 'mallory';
  computed: number;
  opened: number;
  valid: boolean;
  /** Ist die Nachricht so, wie Alice sie unterschrieben hat? */
  unchanged: boolean;
}

export function signRun(kind: SigCase, nr: number, lang: 'de' | 'en'): SigRun {
  const i = Math.max(1, Math.min(MESSAGES.length, Math.round(nr) || 1)) - 1;
  const message = MESSAGES[i]![lang];
  const signer = kind === 'faelscher' ? 'mallory' : 'alice';
  const hash = toyHash(message, 16);
  let signature = sign(hash, KEYS[signer]);
  if (kind === 'oeffentlich') signature = openSignature(hash, KEYS.alice);
  let got = message;
  let gotSignature = signature;
  if (kind === 'text') got = changeOneChar(message, [...message].findIndex((c) => /\d/.test(c)) >= 0 ? [...message].findIndex((c) => /\d/.test(c)) : 0);
  if (kind === 'sig') gotSignature = (signature + 1) % KEYS.alice.n;
  if (kind === 'kopiert') {
    got = message;
    gotSignature = sign(toyHash(MESSAGES[(i + 1) % MESSAGES.length]![lang], 16), KEYS.alice);
  }
  if (kind === 'kollision') got = collisionText(message, lang);
  const checkKey = kind === 'schluessel' ? 'mallory' : 'alice';
  const computed = toyHash(got, 16);
  const opened = openSignature(gotSignature, KEYS[checkKey]);
  return { kind, message, hash, signer, signature, got, gotSignature, checkKey, computed, opened, valid: opened === computed, unchanged: got === message };
}

/* ------------------------------------------------------------------ */
/* Zertifikate                                                         */
/* ------------------------------------------------------------------ */

export type CertFault = 'ok' | 'abgelaufen' | 'name' | 'wurzel' | 'fehlt' | 'geaendert' | 'phishing';
export const CERT_FAULTS: CertFault[] = ['ok', 'abgelaufen', 'name', 'wurzel', 'fehlt', 'geaendert', 'phishing'];

/** Fester Vergleichstag, damit sich nichts mit dem echten Kalender ändert. */
export const TODAY = '2027-03-01';

export interface Cert {
  subject: string;
  issuer: string;
  from: string;
  to: string;
  key: { n: number; e: number };
  signature: number;
}

/** Text, der unterschrieben wird: alles außer der Signatur selbst. */
export const certBody = (c: Omit<Cert, 'signature'>): string => `${c.subject}|${c.issuer}|${c.from}|${c.to}|${c.key.n}|${c.key.e}`;

function issue(subject: string, issuer: string, key: KeyPair, signer: KeyPair, from: string, to: string): Cert {
  const base = { subject, issuer, from, to, key: { n: key.n, e: key.e } };
  return { ...base, signature: sign(toyHash(certBody(base), 16), signer) };
}

export const ROOT_NAME = 'Wurzelstelle A';
export const MID_NAME = 'Zwischenstelle B';
export const EVIL_NAME = 'Wurzelstelle X';
export const GOOD_HOST = 'www.schule.example';
export const LOOK_HOST = 'www.schu1e.example';

const ROOT = issue(ROOT_NAME, ROOT_NAME, KEYS.root, KEYS.root, '2020-01-01', '2040-12-31');
const MID = issue(MID_NAME, ROOT_NAME, KEYS.mid, KEYS.root, '2024-01-01', '2030-12-31');
const SITE = issue(GOOD_HOST, MID_NAME, KEYS.site, KEYS.mid, '2026-06-01', '2027-06-01');
const OLD_SITE = issue(GOOD_HOST, MID_NAME, KEYS.site, KEYS.mid, '2026-02-01', '2027-01-31');
const LOOK_SITE = issue(LOOK_HOST, MID_NAME, KEYS.mallory, KEYS.mid, '2027-02-01', '2027-05-01');
const EVIL_ROOT = issue(EVIL_NAME, EVIL_NAME, KEYS.evil, KEYS.evil, '2020-01-01', '2040-12-31');
const EVIL_MID = issue(MID_NAME, EVIL_NAME, KEYS.mid, KEYS.evil, '2024-01-01', '2030-12-31');

/** Wurzelzertifikate, denen der Browser schon vertraut (Name und Schlüssel). */
export const TRUSTED: { name: string; n: number; e: number }[] = [{ name: ROOT_NAME, n: ROOT.key.n, e: ROOT.key.e }];

export interface Visit {
  /** Adresse, die aufgerufen wird. */
  host: string;
  /** Mitgeschickte Zertifikate: Webseite, Zwischenstelle (kann fehlen), Wurzel. */
  chain: Cert[];
}

export function visit(fault: CertFault): Visit {
  switch (fault) {
    case 'abgelaufen':
      return { host: GOOD_HOST, chain: [OLD_SITE, MID, ROOT] };
    case 'name':
      return { host: 'www.bank.example', chain: [SITE, MID, ROOT] };
    case 'wurzel':
      return { host: GOOD_HOST, chain: [SITE, EVIL_MID, EVIL_ROOT] };
    case 'fehlt':
      return { host: GOOD_HOST, chain: [SITE, ROOT] };
    case 'geaendert':
      return { host: GOOD_HOST, chain: [{ ...SITE, key: { n: KEYS.mallory.n, e: KEYS.mallory.e } }, MID, ROOT] };
    case 'phishing':
      return { host: LOOK_HOST, chain: [LOOK_SITE, MID, ROOT] };
    default:
      return { host: GOOD_HOST, chain: [SITE, MID, ROOT] };
  }
}

export type Check = 'name' | 'datum' | 'aussteller' | 'signatur' | 'wurzel';

export interface LinkResult {
  cert: Cert;
  /** Geprüfte Punkte: `true` bestanden, `false` nicht, `null` nicht prüfbar. */
  checks: { check: Check; ok: boolean | null }[];
  ok: boolean;
}

export interface CertResult {
  links: LinkResult[];
  /** Erster Fehler von unten nach oben, sonst `null`. */
  cause: Check | null;
  /** Alle fehlgeschlagenen Prüfungen (in diesem Modell höchstens eine). */
  failed: Check[];
}

export function checkChain(v: Visit, today = TODAY): CertResult {
  const links = v.chain.map((cert, i) => {
    const checks: LinkResult['checks'] = [];
    if (i === 0) checks.push({ check: 'name', ok: cert.subject === v.host });
    checks.push({ check: 'datum', ok: cert.from <= today && today <= cert.to });
    const isRoot = cert.subject === cert.issuer;
    const parent = isRoot ? cert : v.chain[i + 1];
    const found = !!parent && parent.subject === cert.issuer;
    if (!isRoot) checks.push({ check: 'aussteller', ok: found });
    checks.push({ check: 'signatur', ok: found ? openSignature(cert.signature, parent!.key) === toyHash(certBody(cert), 16) : null });
    if (isRoot) checks.push({ check: 'wurzel', ok: TRUSTED.some((t) => t.name === cert.subject && t.n === cert.key.n && t.e === cert.key.e) });
    return { cert, checks, ok: checks.every((c) => c.ok === true) };
  });
  const failed = links.flatMap((l) => l.checks.filter((c) => c.ok === false).map((c) => c.check));
  return { links, cause: failed[0] ?? null, failed };
}

/* ------------------------------------------------------------------ */
/* Passwörter                                                          */
/* ------------------------------------------------------------------ */

export type Store = 'klar' | 'hash' | 'salt';

export interface Account {
  name: string;
  password: string;
  salt: string;
}

export const ACCOUNTS: Account[] = [
  { name: 'Mia', password: 'sonne123', salt: 'k7q2' },
  { name: 'Can', password: 'qwertz', salt: '9fme' },
  { name: 'Lea', password: 'sonne123', salt: 'b4xa' },
  { name: 'Emil', password: 'Tisch!Wolke9', salt: 'r0tu' },
];

/** Wortliste eines Angreifers: häufige Passwörter. */
export const WORDLIST = ['123456', 'passwort', 'qwertz', 'hallo123', 'sonne123', 'schatz', 'fussball', 'abc123'];

/** Gespeicherter Wert einer Zeile. Salt steht offen daneben. */
export function stored(a: Account, mode: Store): { salt: string; value: string } {
  if (mode === 'klar') return { salt: '', value: a.password };
  if (mode === 'hash') return { salt: '', value: hex(toyHash(a.password, 16), 16) };
  return { salt: a.salt, value: hex(toyHash(a.salt + a.password, 16), 16) };
}

/** Passt die Eingabe zum Gespeicherten (so prüft der Server die Anmeldung)? */
export function login(a: Account, typed: string, mode: Store): boolean {
  if (mode === 'klar') return typed === a.password;
  const s = stored(a, mode);
  return hex(toyHash(s.salt + typed, 16), 16) === s.value;
}

/** Was findet ein Angreifer, der die Liste gestohlen hat, mit der Wortliste und wie viele Hashwerte rechnet er? */
export function attack(mode: Store): { found: (string | null)[]; hashes: number } {
  if (mode === 'klar') return { found: ACCOUNTS.map((a) => a.password), hashes: 0 };
  const hits = ACCOUNTS.map((a) => {
    const s = stored(a, mode);
    return WORDLIST.find((w) => hex(toyHash(s.salt + w, 16), 16) === s.value) ?? null;
  });
  return { found: hits, hashes: mode === 'hash' ? WORDLIST.length : WORDLIST.length * ACCOUNTS.length };
}
