/**
 * Rechenlogik der Simulation „Hybride Verschlüsselung und HTTPS“ (ohne
 * Zeichnen). Alles ist ein Lernmodell mit kleinen Zahlen und NICHT sicher.
 *
 * - Hybrides Prinzip: RSA mit kleinen Primzahlen verpackt einen zufälligen
 *   Sitzungsschlüssel, ein Schlüsselstrom verschlüsselt die Nachricht per XOR.
 * - Zeitmodell mit sichtbaren Annahmen (Größenordnungen, keine Messwerte).
 * - Zertifikatsprüfung, Sichtbarkeit bei http/https, Transport oder Ende-zu-Ende.
 */
import { seededRandom } from '../../../sim-core';
import { applyKey, smallKeyPair, type SmallKeyPair } from '../../../sim-core/info';

export type Txt = { de: string; en: string };
export const txt = (de: string, en: string): Txt => ({ de, en });

/* ------------------------------------------------------------------ */
/* Schlüsselpaare                                                     */
/* ------------------------------------------------------------------ */

export const PAIR_IDS = ['a', 'b', 'c', 'd'] as const;
export type PairId = (typeof PAIR_IDS)[number];

/** Vorgegebene Primzahlen: alle mit n > 255, damit jeder Sitzungsschlüssel passt. */
export const PAIR_INPUT: Record<PairId, { p: number; q: number; e: number }> = {
  a: { p: 17, q: 19, e: 5 },
  b: { p: 19, q: 23, e: 5 },
  c: { p: 23, q: 29, e: 3 },
  d: { p: 29, q: 31, e: 11 },
};

export const pairId = (s: unknown): PairId => (PAIR_IDS as readonly string[]).includes(String(s)) ? (String(s) as PairId) : 'a';

export function keyPair(id: PairId): SmallKeyPair {
  const { p, q, e } = PAIR_INPUT[id];
  const k = smallKeyPair(p, q, e);
  if (!k) throw new Error(`Schlüsselpaar ${id} ungültig`);
  return k;
}

/* ------------------------------------------------------------------ */
/* Sitzungsschlüssel und Schlüsselstrom                               */
/* ------------------------------------------------------------------ */

export const KEY_MIN = 2;
export const KEY_MAX = 255;

export const STREAM_A = 77;
export const STREAM_C = 41;

/** Ein Byte des Schlüsselstroms aus dem vorigen (volle Periode 256). */
export const nextByte = (s: number): number => (s * STREAM_A + STREAM_C) % 256;

export function keystream(key: number, length: number): number[] {
  const out: number[] = [];
  let s = ((key % 256) + 256) % 256;
  for (let i = 0; i < length; i++) {
    s = nextByte(s);
    out.push(s);
  }
  return out;
}

export function xorBytes(data: readonly number[], key: number): number[] {
  const ks = keystream(key, data.length);
  return data.map((b, i) => (b ^ ks[i]!) & 0xff);
}

/** Verpacken mit dem öffentlichen Schlüssel (n, e). */
export const wrapKey = (k: number, pair: SmallKeyPair): number => applyKey(k, pair.e, pair.n);
/** Auspacken mit dem privaten Schlüssel (n, d). */
export const unwrapKey = (c: number, pair: SmallKeyPair, d: number = pair.d): number => applyKey(c, d, pair.n);

/**
 * Bei kleinen RSA-Zahlen bleiben einige Werte beim Verpacken unverändert
 * (K hoch e = K). Solche Sitzungsschlüssel sähen unverschlüsselt aus.
 */
export const isFixed = (k: number): boolean => PAIR_IDS.some((id) => wrapKey(k, keyPair(id)) === k);

/** Zufälliger Sitzungsschlüssel zur Sitzungsnummer (reproduzierbar), nie ein unveränderter Wert. */
export function sessionKey(seed: number): number {
  const n = Number.isFinite(seed) ? Math.max(1, Math.min(9999, Math.round(seed))) : 1;
  const rand = seededRandom(n * 911 + 17);
  rand();
  rand();
  let k = KEY_MIN;
  do k = KEY_MIN + Math.floor(rand() * (KEY_MAX - KEY_MIN + 1));
  while (isFixed(k));
  return k;
}

/* ------------------------------------------------------------------ */
/* Nachricht                                                          */
/* ------------------------------------------------------------------ */

export const MAX_TEXT = 16;
export const DEFAULT_TEXT = 'Hallo Bob';

const REPLACE: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', Ä: 'Ae', Ö: 'Oe', Ü: 'Ue', ß: 'ss' };

/** Nachricht auf druckbares ASCII (höchstens 16 Zeichen) bringen; leer → Vorgabe. */
export function cleanText(input: unknown): string {
  const s = String(input ?? '')
    .replace(/[äöüÄÖÜß]/g, (c) => REPLACE[c]!)
    .replace(/[^ -~]/g, '')
    .slice(0, MAX_TEXT);
  return s.trim() ? s : DEFAULT_TEXT;
}

export const toBytes = (s: string): number[] => Array.from(s, (c) => c.charCodeAt(0) & 0xff);
export const fromBytes = (b: readonly number[]): string => b.map((x) => (x >= 32 && x < 127 ? String.fromCharCode(x) : '·')).join('');
export const hex = (n: number): string => n.toString(16).toUpperCase().padStart(2, '0');

export interface Hybrid {
  pair: SmallKeyPair;
  text: string;
  plain: number[];
  /** Sitzungsschlüssel, den Alice wählt. */
  k: number;
  /** Verpackter Sitzungsschlüssel. */
  wrapped: number;
  stream: number[];
  cipher: number[];
  /** Was Bob auspackt und liest. */
  kBob: number;
  plainBob: number[];
  /** Eve rät einen anderen Schlüssel (sie kennt d nicht). */
  kEve: number;
  plainEve: number[];
}

export function hybrid(pairName: PairId, seed: number, message: unknown): Hybrid {
  const pair = keyPair(pairName);
  const text = cleanText(message);
  const plain = toBytes(text);
  const k = sessionKey(seed);
  const wrapped = wrapKey(k, pair);
  const cipher = xorBytes(plain, k);
  const kBob = unwrapKey(wrapped, pair);
  const kEve = k === KEY_MAX ? KEY_MIN : k + 1;
  return { pair, text, plain, k, wrapped, stream: keystream(k, plain.length), cipher, kBob, plainBob: xorBytes(cipher, kBob), kEve, plainEve: xorBytes(cipher, kEve) };
}

export const HYBRID_STEPS = 7;

/* ------------------------------------------------------------------ */
/* Zeitmodell                                                         */
/* ------------------------------------------------------------------ */

/** Annahmen: symmetrisch 100 MB/s, Verpacken eines Schlüssels 1 ms. */
export const SYM_RATE = 100_000_000;
export const WRAP_SECONDS = 0.001;
export const FACTORS = [100, 1000, 10000] as const;
export type Factor = (typeof FACTORS)[number];
export const factorOf = (s: unknown): Factor => (FACTORS.find((f) => String(f) === String(s)) ?? 1000);

/** Nachrichtengrößen in Byte (1 kB = 1000 B). */
export const SIZES = [100, 1_000, 10_000, 100_000, 1_000_000, 10_000_000, 100_000_000, 1_000_000_000] as const;
export const sizeIndex = (i: unknown): number => Math.max(1, Math.min(SIZES.length, Math.round(Number(i)) || 4));
export const sizeAt = (i: unknown): number => SIZES[sizeIndex(i) - 1]!;

export function sizeLabel(bytes: number): string {
  if (bytes >= 1e9) return `${bytes / 1e9} GB`;
  if (bytes >= 1e6) return `${bytes / 1e6} MB`;
  if (bytes >= 1e3) return `${bytes / 1e3} kB`;
  return `${bytes} B`;
}

export interface Times {
  /** Nur asymmetrisch (Sekunden). */
  asym: number;
  /** Nur symmetrisch: schnell, aber der Schlüssel muss irgendwie zu Bob. */
  sym: number;
  hybrid: number;
}

export function times(bytes: number, factor: number, symRate = SYM_RATE, wrap = WRAP_SECONDS): Times {
  const sym = bytes / symRate;
  return { asym: (bytes * factor) / symRate, sym, hybrid: wrap + sym };
}

/** Größe, ab der hybrid schneller ist als nur asymmetrisch. */
export const crossover = (factor: number, symRate = SYM_RATE, wrap = WRAP_SECONDS): number => (wrap * symRate) / (factor - 1);

/** Zeit für Menschen: „0,4 ms“, „2 ms“, „1,5 s“, „17 min“, „2,8 h“. */
export function durationParts(seconds: number): { value: number; unit: 'µs' | 'ms' | 's' | 'min' | 'h' | 'd' } {
  if (seconds < 1e-3) return { value: seconds * 1e6, unit: 'µs' };
  if (seconds < 1) return { value: seconds * 1e3, unit: 'ms' };
  if (seconds < 120) return { value: seconds, unit: 's' };
  if (seconds < 7200) return { value: seconds / 60, unit: 'min' };
  if (seconds < 172800) return { value: seconds / 3600, unit: 'h' };
  return { value: seconds / 86400, unit: 'd' };
}

/** Rundung auf höchstens drei geltende Ziffern. */
export const round3 = (x: number): number => (x === 0 ? 0 : Number(x.toPrecision(3)));

export const symmetricKeys = (n: number): number => (n * (n - 1)) / 2;
export const asymmetricKeys = (n: number): number => 2 * n;

/* ------------------------------------------------------------------ */
/* Zertifikat                                                         */
/* ------------------------------------------------------------------ */

export type CertReason = 'name' | 'expired' | 'issuer';
export interface CertInput {
  name: boolean;
  valid: boolean;
  issuer: boolean;
}

/** Gründe für eine Warnung; leer = Zertifikat wird angenommen. */
export function certReasons(c: CertInput): CertReason[] {
  const out: CertReason[] = [];
  if (!c.name) out.push('name');
  if (!c.valid) out.push('expired');
  if (!c.issuer) out.push('issuer');
  return out;
}

export interface CertResult {
  ok: boolean;
  reasons: CertReason[];
  /** Adresse, die aufgerufen wird, und Name im Zertifikat. */
  asked: string;
  certName: string;
}

/** Erfundene Adressen (Endung .example). */
export const SHOP = 'shop.example';
export const FAKE = 'shop-gutschein.example';

/**
 * Eine Betrugsseite kann ein gültiges Zertifikat für IHREN Namen haben: Das
 * Zertifikat prüft nur den Namen, nicht die Absichten.
 */
export function checkCert(c: CertInput, fraud = false): CertResult {
  const asked = fraud ? FAKE : SHOP;
  const certName = c.name ? asked : 'alt-server.example';
  const reasons = certReasons(c);
  return { ok: reasons.length === 0, reasons, asked, certName };
}

/* ------------------------------------------------------------------ */
/* Verbindungsablauf                                                  */
/* ------------------------------------------------------------------ */

export const FLOW_STEPS = 6;
export type Exchange = 'dh' | 'rsa';

/* ------------------------------------------------------------------ */
/* Wer sieht was?                                                     */
/* ------------------------------------------------------------------ */

export const PROTOCOLS = ['http', 'https'] as const;
export type Protocol = (typeof PROTOCOLS)[number];
export const OBSERVERS = ['wlan', 'isp', 'server'] as const;
export type Observer = (typeof OBSERVERS)[number];
export const ITEMS = ['address', 'host', 'path', 'content', 'time', 'amount'] as const;
export type Item = (typeof ITEMS)[number];
export type Visible = 'yes' | 'no' | 'mostly';

/** Was eine Stelle bei http bzw. https erkennen kann. */
export function visibility(protocol: Protocol, observer: Observer, item: Item): Visible {
  if (protocol === 'http' || observer === 'server') return 'yes';
  if (item === 'path' || item === 'content') return 'no';
  // Der Name des Servers steht meist bei der Namensauflösung oder beim Verbindungsaufbau offen
  if (item === 'host') return 'mostly';
  return 'yes';
}

/* ------------------------------------------------------------------ */
/* Transport oder Ende-zu-Ende                                        */
/* ------------------------------------------------------------------ */

export const E2E_MODES = ['none', 'transport', 'e2e'] as const;
export type E2eMode = (typeof E2E_MODES)[number];
export const PLACES = ['alice', 'leg1', 'server', 'leg2', 'bob'] as const;
export type Place = (typeof PLACES)[number];
export const E2E_STEPS = PLACES.length;

/** Liegt der Inhalt an diesem Ort lesbar vor (für jemanden an dieser Stelle)? */
export function readableAt(mode: E2eMode, place: Place): boolean {
  if (place === 'alice' || place === 'bob') return true;
  if (mode === 'none') return true;
  if (mode === 'transport') return place === 'server';
  return false;
}

/** Wer sieht Absender, Empfänger, Zeit und Größe? Der Server immer. */
export const metadataAt = (mode: E2eMode, place: Place): boolean => place === 'server' || place === 'alice' || place === 'bob' || mode === 'none';

export const MYTHS = 6;
