/**
 * Kleine Blockchiffre als LERNMODELL: Block und Schlüssel haben je 16 Bit.
 * Sie ist kein Nachbau eines echten Standards und nicht zum Schützen von Daten
 * geeignet.
 *
 * Verschlüsseln, Runde i = 1 … r:  XOR mit dem Rundenschlüssel K_i,
 * Ersetzen jeder 4-Bit-Gruppe (Tabelle SBOX), Vertauschen der 16 Bit.
 * Danach ein letztes XOR mit K_(r+1) („Schluss-XOR“). Entschlüsseln läuft
 * dieselben Schritte rückwärts.
 *
 * Zahlen: Das höchstwertige Bit ist Bit 1 (links oben), Gruppe 1 sind die vier
 * höchstwertigen Bits.
 */

export const BLOCK_BITS = 16;
export const MAX_ROUNDS = 6;
export const MASK = 0xffff;

/** Ersetzungstabelle (eigene): umkehrbar, nicht affin, ein geändertes Eingangsbit ändert mindestens zwei Ausgangsbits. */
export const SBOX: readonly number[] = [0x2, 0x9, 0xe, 0x4, 0xf, 0x0, 0x3, 0xa, 0x5, 0xc, 0x8, 0x7, 0x6, 0xb, 0xd, 0x1];
export const SBOX_INV: readonly number[] = SBOX.map((_, y) => SBOX.indexOf(y));

/** Aufbau: ganz, ohne Ersetzen oder ohne Vertauschen (nur zum Vergleichen). */
export type Variant = 'full' | 'nosub' | 'noperm';
export const VARIANTS: readonly Variant[] = ['full', 'nosub', 'noperm'];

export const rotl16 = (x: number, n: number): number => {
  const s = ((n % 16) + 16) % 16;
  return ((x << s) | (x >>> (16 - s))) & MASK;
};

/**
 * Schlüsselplan: K_i = Schlüssel um 5·(i − 1) Stellen nach links gedreht,
 * danach XOR mit i − 1. K_1 ist der Schlüssel selbst.
 */
export const roundKey = (key: number, i: number): number => rotl16(key, 5 * (i - 1)) ^ (i - 1);

/** Gruppe `g` (0 = links) eines Blocks, ein Wert von 0 bis 15. */
export const nibble = (x: number, g: number): number => (x >>> (12 - 4 * g)) & 15;

const map4 = (x: number, table: readonly number[]): number => (table[nibble(x, 0)]! << 12) | (table[nibble(x, 1)]! << 8) | (table[nibble(x, 2)]! << 4) | table[nibble(x, 3)]!;
export const substitute = (x: number): number => map4(x, SBOX);
export const unsubstitute = (x: number): number => map4(x, SBOX_INV);

/** Bit an Stelle `i` (0 = links). */
export const bitAt = (x: number, i: number): number => (x >>> (15 - i)) & 1;

/**
 * Vertauschen: Im 4×4-Feld (Zeile = Gruppe) werden Zeilen zu Spalten. So gibt
 * jede Gruppe jeder Gruppe genau ein Bit. Zweimal angewendet ändert sich nichts.
 */
export const targetOf = (i: number): number => 4 * (i % 4) + Math.floor(i / 4);
export function permute(x: number): number {
  let out = 0;
  for (let i = 0; i < BLOCK_BITS; i++) out |= bitAt(x, i) << (15 - targetOf(i));
  return out;
}

export type Op = 'start' | 'key' | 'sub' | 'perm' | 'final';
export interface Step {
  op: Op;
  /** Runde 1 … r; beim Start 0, beim Schluss-XOR r + 1. */
  round: number;
  before: number;
  after: number;
  /** Rundenschlüssel bei den XOR-Schritten. */
  key: number | null;
}

/** Alle Zwischenstände beim Verschlüsseln. Ausgelassene Schritte (Varianten) fehlen. */
export function encryptSteps(block: number, key: number, rounds: number, variant: Variant = 'full'): Step[] {
  let x = block & MASK;
  const steps: Step[] = [{ op: 'start', round: 0, before: x, after: x, key: null }];
  const push = (op: Op, round: number, next: number, k: number | null = null) => {
    steps.push({ op, round, before: x, after: next, key: k });
    x = next;
  };
  for (let i = 1; i <= rounds; i++) {
    const k = roundKey(key, i);
    push('key', i, x ^ k, k);
    if (variant !== 'nosub') push('sub', i, substitute(x));
    if (variant !== 'noperm') push('perm', i, permute(x));
  }
  const k = roundKey(key, rounds + 1);
  push('final', rounds + 1, x ^ k, k);
  return steps;
}

/** Alle Zwischenstände beim Entschlüsseln: dieselben Schritte rückwärts. */
export function decryptSteps(block: number, key: number, rounds: number): Step[] {
  let x = block & MASK;
  const steps: Step[] = [{ op: 'start', round: rounds + 1, before: x, after: x, key: null }];
  const push = (op: Op, round: number, next: number, k: number | null = null) => {
    steps.push({ op, round, before: x, after: next, key: k });
    x = next;
  };
  const last = roundKey(key, rounds + 1);
  push('final', rounds + 1, x ^ last, last);
  for (let i = rounds; i >= 1; i--) {
    push('perm', i, permute(x));
    push('sub', i, unsubstitute(x));
    const k = roundKey(key, i);
    push('key', i, x ^ k, k);
  }
  return steps;
}

export function encrypt(block: number, key: number, rounds: number, variant: Variant = 'full'): number {
  let x = block & MASK;
  for (let i = 1; i <= rounds; i++) {
    x ^= roundKey(key, i);
    if (variant !== 'nosub') x = substitute(x);
    if (variant !== 'noperm') x = permute(x);
  }
  return x ^ roundKey(key, rounds + 1);
}

export function decrypt(block: number, key: number, rounds: number): number {
  let x = (block & MASK) ^ roundKey(key, rounds + 1);
  for (let i = rounds; i >= 1; i--) x = unsubstitute(permute(x)) ^ roundKey(key, i);
  return x;
}

/* ---------------- Darstellung und Eingabe ---------------- */

export const hex4 = (x: number): string => (x & MASK).toString(16).toUpperCase().padStart(4, '0');
export const hex1 = (x: number): string => (x & 15).toString(16).toUpperCase();
export const bits4 = (x: number): string => (x & 15).toString(2).padStart(4, '0');
export const bits16 = (x: number): string => [0, 1, 2, 3].map((g) => bits4(nibble(x, g))).join(' ');
export function popcount(x: number): number {
  let n = 0;
  for (let v = x >>> 0; v; v >>>= 1) n += v & 1;
  return n;
}
/** Die zwei Zeichen eines Blocks, wenn beide druckbar sind. */
export function chars(x: number): string | null {
  const c = [x >>> 8, x & 255];
  return c.every((v) => v >= 32 && v <= 126) ? String.fromCharCode(...c) : null;
}
/**
 * Liest einen Block: vier Hex-Ziffern (auch mit Leerzeichen) oder zwei
 * druckbare ASCII-Zeichen. Alles andere ist ungültig (`null`).
 */
export function parseWord(s: string): number | null {
  const compact = s.replace(/\s/g, '');
  if (/^[0-9a-fA-F]{4}$/.test(compact)) return parseInt(compact, 16);
  if (/^[ -~]{2}$/.test(s)) return (s.charCodeAt(0) << 8) | s.charCodeAt(1);
  return null;
}

/* ---------------- Lawineneffekt ---------------- */

export type Where = 'text' | 'key';

/** Stände nach jeder Runde: [Eingabe, nach Runde 1, …, nach Runde r, nach dem Schluss-XOR]. */
export function roundStates(block: number, key: number, rounds: number, variant: Variant = 'full'): number[] {
  const steps = encryptSteps(block, key, rounds, variant);
  const out = [steps[0]!.after];
  for (let i = 1; i <= rounds; i++) out.push(steps.filter((s) => s.round === i).pop()!.after);
  out.push(steps[steps.length - 1]!.after);
  return out;
}

export interface Avalanche {
  a: number[];
  b: number[];
  /** Bitmaske der Unterschiede je Stand. */
  diff: number[];
  counts: number[];
}

/** Zwei Läufe, die sich in genau einem Bit (1 … 16) des Klartextes oder Schlüssels unterscheiden. */
export function avalanche(block: number, key: number, rounds: number, bit: number, where: Where, variant: Variant = 'full'): Avalanche {
  const flip = 1 << (16 - bit);
  const a = roundStates(block, key, rounds, variant);
  const b = roundStates(where === 'text' ? block ^ flip : block, where === 'key' ? key ^ flip : key, rounds, variant);
  const diff = a.map((x, i) => x ^ b[i]!);
  return { a, b, diff, counts: diff.map(popcount) };
}

export const SAMPLES = 256;
/** Feste, über den ganzen Bereich verteilte Paare aus Klartext und Schlüssel. */
export const sample = (n: number): [number, number] => [(n * 40503 + 977) & MASK, (n * 28411 + 12345) & MASK];

const meanCache = new Map<string, number>();
/** Mittlere Zahl geänderter Ausgangsbits über 256 Paare und alle 16 gekippten Bits. */
export function meanChange(rounds: number, where: Where, variant: Variant = 'full'): number {
  const id = `${rounds}-${where}-${variant}`;
  let m = meanCache.get(id);
  if (m === undefined) {
    let sum = 0;
    for (let n = 0; n < SAMPLES; n++) {
      const [x, k] = sample(n);
      const y = encrypt(x, k, rounds, variant);
      for (let b = 0; b < 16; b++) sum += popcount(y ^ (where === 'text' ? encrypt(x ^ (1 << b), k, rounds, variant) : encrypt(x, k ^ (1 << b), rounds, variant)));
    }
    meanCache.set(id, (m = sum / (SAMPLES * 16)));
  }
  return m;
}

/* ---------------- Linearität ---------------- */

export interface Linearity {
  inputs: [number, number, number, number];
  outputs: [number, number, number, number];
  /** E(a) XOR E(b) XOR E(c). */
  predicted: number;
  holds: boolean;
}

/** Prüft die Beziehung E(a) ⊕ E(b) ⊕ E(c) = E(a ⊕ b ⊕ c). */
export function linearity(a: number, b: number, c: number, key: number, rounds: number, variant: Variant): Linearity {
  const d = a ^ b ^ c;
  const [ea, eb, ec, ed] = [a, b, c, d].map((x) => encrypt(x, key, rounds, variant)) as [number, number, number, number];
  const predicted = ea ^ eb ^ ec;
  return { inputs: [a, b, c, d], outputs: [ea, eb, ec, ed], predicted, holds: predicted === ed };
}

/* ---------------- Betriebsarten ---------------- */

export type BlockMode = 'ecb' | 'cbc' | 'ctr';

export function encryptBlocks(blocks: readonly number[], key: number, rounds: number, mode: BlockMode, iv = 0): number[] {
  let prev = iv & MASK;
  return blocks.map((p, i) => {
    if (mode === 'ecb') return encrypt(p, key, rounds);
    if (mode === 'ctr') return p ^ encrypt((iv + i) & MASK, key, rounds);
    return (prev = encrypt(p ^ prev, key, rounds));
  });
}

export function decryptBlocks(cipher: readonly number[], key: number, rounds: number, mode: BlockMode, iv = 0): number[] {
  return cipher.map((c, i) => {
    if (mode === 'ecb') return decrypt(c, key, rounds);
    if (mode === 'ctr') return c ^ encrypt((iv + i) & MASK, key, rounds);
    return decrypt(c, key, rounds) ^ (i ? cipher[i - 1]! : iv & MASK);
  });
}

/* ---------------- Pixelbilder ---------------- */

/** Schwarz-Weiß-Bild: 48 × 32 Punkte, ein Block ist eine Kachel aus 4 × 4 Punkten. */
export const PIC_W = 48;
export const PIC_H = 32;
export const COLS = PIC_W / 4;
export const ROWS = PIC_H / 4;
export const PIC_BLOCKS = COLS * ROWS;
export type PictureId = 'schloss' | 'haus' | 'streifen';
export const PICTURES: readonly PictureId[] = ['schloss', 'haus', 'streifen'];

const inBox = (x: number, y: number, x0: number, y0: number, x1: number, y1: number) => x >= x0 && x < x1 && y >= y0 && y < y1;

/** 1 = dunkler Punkt. */
export function pixel(id: PictureId, x: number, y: number): number {
  if (id === 'schloss') {
    const bow = inBox(x, y, 16, 4, 32, 16) && !inBox(x, y, 20, 8, 28, 16);
    const body = inBox(x, y, 12, 16, 36, 28) && !inBox(x, y, 22, 19, 26, 25);
    return bow || body ? 1 : 0;
  }
  if (id === 'haus') {
    const roof = y >= 4 && y < 14 && Math.abs(x - 23.5) <= (y - 3) * 1.6;
    const walls = inBox(x, y, 10, 14, 38, 28) && !inBox(x, y, 14, 17, 21, 23) && !inBox(x, y, 27, 19, 34, 28);
    return roof || walls || y >= 28 ? 1 : 0;
  }
  return Math.floor(y / 4) % 3 === 0 || inBox(x, y, 20, 0, 28, 32) ? 1 : 0;
}

/** Bild als 96 Blöcke, zeilenweise; im Block steht der linke obere Punkt im höchsten Bit. */
export function pictureBlocks(id: PictureId): number[] {
  return Array.from({ length: PIC_BLOCKS }, (_, n) => {
    let v = 0;
    for (let i = 0; i < 16; i++) v = (v << 1) | pixel(id, 4 * (n % COLS) + (i % 4), 4 * Math.floor(n / COLS) + Math.floor(i / 4));
    return v;
  });
}

export interface ModeResult {
  plain: number[];
  cipher: number[];
  /** Das (eventuell veränderte) Geheimbild, entschlüsselt. */
  received: number[];
  decrypted: number[];
  /** Zahl der verschiedenen Blöcke. */
  distinctPlain: number;
  distinctCipher: number;
  /** Nummern der Blöcke, die nach dem Entschlüsseln falsch sind. */
  damaged: number[];
  wrongBits: number;
}

/** Welches Bit eines Geheimblocks beim „Verändern“ gekippt wird (1 … 16). */
export const TAMPER_BIT = 6;

/** Verschlüsselt ein Bild; `tamper` = Nummer (1 … 96) des veränderten Geheimblocks, 0 = keiner. */
export function modeResult(id: PictureId, key: number, rounds: number, mode: BlockMode, iv: number, tamper = 0): ModeResult {
  const plain = pictureBlocks(id);
  const cipher = encryptBlocks(plain, key, rounds, mode, iv);
  const received = cipher.map((c, i) => (i === tamper - 1 ? c ^ (1 << (16 - TAMPER_BIT)) : c));
  const decrypted = decryptBlocks(received, key, rounds, mode, iv);
  const damaged = decrypted.flatMap((p, i) => (p === plain[i] ? [] : [i]));
  const wrongBits = decrypted.reduce((s, p, i) => s + popcount(p ^ plain[i]!), 0);
  return { plain, cipher, received, decrypted, distinctPlain: new Set(plain).size, distinctCipher: new Set(cipher).size, damaged, wrongBits };
}

/* ---------------- Schlüssellänge ---------------- */

export const KEY_LENGTHS: readonly number[] = [16, 32, 56, 64, 128, 256];
export const YEAR = 31_557_600;

export const keyCount = (bits: number): bigint => 1n << BigInt(bits);
/** Ganzzahl in Dreiergruppen. */
export const group3 = (n: bigint, sep: string): string => n.toString().replace(/\B(?=(\d{3})+$)/g, sep);

export type Unit = 'instant' | 'ms' | 's' | 'min' | 'h' | 'd' | 'y' | 'yexp';
export interface Duration {
  unit: Unit;
  value: number;
  /** Zehnerexponent bei `yexp` (value · 10^exp Jahre). */
  exp: number;
}

/** Zeit für die Hälfte aller Schlüssel (im Mittel) bei 10^speed Versuchen je Sekunde. */
export const meanSeconds = (bits: number, speed: number): number => 2 ** (bits - 1) / 10 ** speed;

export function duration(seconds: number): Duration {
  const of = (unit: Unit, value: number): Duration => ({ unit, value, exp: 0 });
  if (seconds < 0.001) return of('instant', seconds);
  if (seconds < 1) return of('ms', seconds * 1000);
  if (seconds < 120) return of('s', seconds);
  if (seconds < 7200) return of('min', seconds / 60);
  if (seconds < 172_800) return of('h', seconds / 3600);
  if (seconds < 2 * YEAR) return of('d', seconds / 86_400);
  const years = seconds / YEAR;
  if (years < 1e6) return of('y', years);
  let exp = Math.floor(Math.log10(years));
  let value = Math.round((years / 10 ** exp) * 10) / 10;
  if (value >= 10) {
    value /= 10;
    exp++;
  }
  return { unit: 'yexp', value, exp };
}
