/** Lauflängen: Folgen packen und entpacken, Bits zählen, Farbstufen verringern. */
export interface Run {
  /** So oft kommt der Wert hintereinander vor. */
  n: number;
  /** Farbe bzw. Stufe. */
  v: number;
}
export type Pixels = readonly number[];

/** Fasst gleiche Nachbarn zusammen; ein Lauf ist höchstens `max` lang, danach beginnt ein neuer. */
export function encode(data: Pixels, max = Infinity): Run[] {
  const out: Run[] = [];
  for (const v of data) {
    const last = out.at(-1);
    if (last && last.v === v && last.n < max) last.n++;
    else out.push({ n: 1, v });
  }
  return out;
}
export const decode = (runs: readonly Run[]): number[] => runs.flatMap((r) => Array<number>(r.n).fill(r.v));

/** Packt jede Zeile für sich: Am Zeilenende beginnt ein neuer Lauf. */
export function encodeRows(data: Pixels, w: number, max = Infinity): Run[] {
  const out: Run[] = [];
  for (let i = 0; i < data.length; i += w) out.push(...encode(data.slice(i, i + w), max));
  return out;
}
/** Liest ein Bild mit `w` Spalten Spalte für Spalte statt Zeile für Zeile. */
export function byColumns(data: Pixels, w: number): number[] {
  const h = data.length / w;
  return Array.from({ length: data.length }, (_, i) => data[(i % h) * w + Math.floor(i / h)]!);
}

/* ---------------- Bits zählen ---------------- */
/** Mit `k` Bits für die Länge sind Läufe von 1 bis 2^k möglich (gespeichert wird Länge − 1). */
export const longest = (k: number): number => 2 ** k;
/** Bits je Pixel für `n` Farben, mindestens 1. */
export const depth = (n: number): number => Math.max(1, Math.ceil(Math.log2(n)));
export const plainBits = (pixels: number, c: number): number => pixels * c;
export const packedBits = (runs: number, k: number, c: number): number => runs * (k + c);
/** So viel Prozent bleiben nach dem Packen übrig; über 100 ist das Bild gewachsen. */
export const percent = (packed: number, plain: number): number => (100 * packed) / plain;

/* ---------------- Text ---------------- */
/** Nur Großbuchstaben: Ziffern im Text wären nicht von den Anzahlen zu unterscheiden. */
export const readText = (raw: string, max: number): string =>
  [...raw.toUpperCase()]
    .filter((c) => c >= 'A' && c <= 'Z')
    .slice(0, max)
    .join('');
/** Läufe eines Textes; `v` ist die Nummer des Buchstabens (A = 0). */
export const textRuns = (s: string): Run[] => encode([...s].map((c) => c.charCodeAt(0) - 65));
export const letterOf = (v: number): string => String.fromCharCode(65 + v);
/** Schreibt einen Lauf; mit `skipOne` fällt die Anzahl 1 weg. */
export const writeRun = (r: Run, skipOne: boolean): string => `${skipOne && r.n === 1 ? '' : r.n}${letterOf(r.v)}`;
export const packText = (s: string, skipOne: boolean): string =>
  textRuns(s)
    .map((r) => writeRun(r, skipOne))
    .join('');
export type Unpacked = { ok: true; runs: Run[]; text: string } | { ok: false; why: 'empty' | 'end' | 'zero' | 'long' };
/** Entpackt „4A3B“; ein Buchstabe ohne Anzahl steht für sich allein. */
export function unpackText(raw: string, max: number): Unpacked {
  const runs: Run[] = [];
  let digits = '';
  for (const c of raw.toUpperCase()) {
    if (c >= '0' && c <= '9') digits += c;
    else if (c >= 'A' && c <= 'Z') {
      const n = digits ? Number(digits) : 1;
      if (!n) return { ok: false, why: 'zero' };
      runs.push({ n, v: c.charCodeAt(0) - 65 });
      digits = '';
    }
  }
  if (digits) return { ok: false, why: 'end' };
  if (!runs.length) return { ok: false, why: 'empty' };
  if (runs.reduce((s, r) => s + r.n, 0) > max) return { ok: false, why: 'long' };
  return { ok: true, runs, text: runs.map((r) => letterOf(r.v).repeat(r.n)).join('') };
}

/* ---------------- Verlustbehaftet: weniger Farbstufen ---------------- */
export const LEVELS = 16;
/** Nummer der neuen Stufe, wenn von 16 Stufen nur `n` übrig bleiben. */
export const reduce = (x: number, n: number): number => Math.floor(x / (LEVELS / n));
/** Helligkeit, mit der die neue Stufe gezeigt wird: die Mitte der zusammengefassten Stufen. */
export const shown = (group: number, n: number): number => {
  const size = LEVELS / n;
  return group * size + (size - 1) / 2;
};
/** Größte Abweichung vom Original in Stufen. */
export const worst = (data: Pixels, n: number): number => data.reduce((m, x) => Math.max(m, Math.abs(x - shown(reduce(x, n), n))), 0);
