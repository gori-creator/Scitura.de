/**
 * Übungsaufgaben: 12 Arten, die ersten sechs auf dem Grundniveau, die
 * anderen auf erhöhtem Niveau. Die Zahlen wechseln mit der Aufgabennummer
 * (reproduzierbar, `seededRandom`); jede Lösung kommt aus den Funktionen
 * des Modells.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { BIT_PATTERNS } from './patterns';
import { bitsForColors, colorCount, grayLevel, levelGray, levels, nearestColor, rgb, storage, superscript, toHex, type RGB } from './model';

export const TASK_COUNT = 12;

export interface Txt {
  de: string;
  en: string;
}

const T = (de: string, en: string): Txt => ({ de, en });

/** Material über der Frage. */
export type Material = { type: 'rows'; rows: string[] } | { type: 'color'; colors: RGB[]; labels: string[] } | { type: 'formula'; lines: string[] } | { type: 'gray'; bits: number };

export interface PixTask {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  material: Material;
  /** Antworten zum Antippen; `null` bei Zahlenantworten. */
  options: Txt[] | null;
  /** Antworten als kleine Bitbilder (statt Text). */
  gridOptions?: string[][];
  /** Antworten in Schreibmaschinenschrift. */
  monoOptions?: boolean;
  /** Bei Auswahl: Index der richtigen Antwort; sonst die gesuchte Zahl. */
  answer: number;
  unit?: Txt;
  solution: Txt;
}

function int(rand: () => number, lo: number, hi: number): number {
  return lo + Math.floor(rand() * (hi - lo + 1));
}

function pick<T>(rand: () => number, items: readonly T[]): T {
  return items[Math.floor(rand() * items.length)]!;
}

function shuffle<T>(items: readonly T[], rand: () => number): { items: T[]; answer: number } {
  const idx = items.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  return { items: idx.map((i) => items[i]!), answer: idx.indexOf(0) };
}

/** Deutsche Zahl mit Dezimalkomma (für Lösungstexte). */
function de(n: number): string {
  return String(Math.round(n * 1000) / 1000).replace('.', ',');
}
function en(n: number): string {
  return String(Math.round(n * 1000) / 1000);
}
/** Tausendertrennung (schmales Leerzeichen im Deutschen, Komma im Englischen). */
function thou(n: number, lang: 'de' | 'en'): string {
  const s = String(Math.round(n));
  const g = s.replace(/\B(?=(\d{3})+$)/g, lang === 'de' ? ' ' : ',');
  return g;
}

function randomRow(rand: () => number, w = 8): string {
  let s = '';
  for (let i = 0; i < w; i++) s += rand() < 0.45 ? '1' : '0';
  return s;
}

const flipH = (rows: string[]) => rows.map((r) => r.split('').reverse().join(''));
const flipV = (rows: string[]) => rows.slice().reverse();
const invert = (rows: string[]) => rows.map((r) => r.replace(/[01]/g, (c) => (c === '1' ? '0' : '1')));
const shift = (rows: string[]) => rows.map((r) => r.slice(-1) + r.slice(0, -1));

export function makeTask(n: number): PixTask {
  const kind = ((Math.max(1, Math.floor(n)) - 1) % TASK_COUNT) + 1;
  const rand = seededRandom(n * 7919 + 31);
  const level = kind <= 6 ? 'basic' : 'advanced';
  const base = { n, kind, level } as const;
  switch (kind) {
    case 1: {
      // Schwarze Pixel in Bitzeilen zählen
      const rows = [randomRow(rand), randomRow(rand), randomRow(rand)];
      const ones = rows
        .join('')
        .split('')
        .filter((c) => c === '1').length;
      return {
        ...base,
        question: T('Diese drei Bitzeilen beschreiben ein Bild (1 = schwarz). Wie viele schwarze Pixel hat es?', 'These three bit rows describe a picture (1 = black). How many black pixels does it have?'),
        material: { type: 'rows', rows },
        options: null,
        answer: ones,
        solution: T(
          `Einsen zählen: ${rows.map((r) => r.split('').filter((c) => c === '1').length).join(' + ')} = ${ones}. Jede 1 ist ein schwarzes Pixel, jede 0 ein weißes.`,
          `Count the ones: ${rows.map((r) => r.split('').filter((c) => c === '1').length).join(' + ')} = ${ones}. Every 1 is a black pixel, every 0 a white one.`,
        ),
      };
    }
    case 2: {
      // Welches Bild gehört zu den Bitzeilen?
      const pool = BIT_PATTERNS.filter((p) => p.id !== 'leer' && p.id !== 'schach' && p.rows.length === 8 && p.rows[0]!.length === 8);
      const p = pick(rand, pool);
      const rows = [...p.rows];
      const variants = [rows, flipV(rows), invert(rows), flipH(shift(rows))];
      // Gleiche Varianten (symmetrische Muster) durch eine Verschiebung ersetzen
      const uniq: string[][] = [];
      for (const v of variants) {
        let c = v;
        for (let k = 0; uniq.some((u) => u.join() === c.join()) && k < 8; k++) c = shift(c);
        uniq.push(c);
      }
      const s = shuffle(uniq, rand);
      return {
        ...base,
        question: T('Welches Bild beschreiben diese Bitzeilen (1 = schwarz, oberste Zeile zuerst)?', 'Which picture do these bit rows describe (1 = black, top row first)?'),
        material: { type: 'rows', rows },
        options: s.items.map((_, i) => T(`Bild ${i + 1}`, `Picture ${i + 1}`)),
        gridOptions: s.items,
        answer: s.answer,
        solution: T(
          `Erste Zeile ${rows[0]}: Die Einsen stehen an den Stellen ${[...rows[0]!].flatMap((c, i) => (c === '1' ? [i + 1] : [])).join(', ') || '(keine)'}. Zeile für Zeile vergleichen; umgekehrte, gespiegelte oder verschobene Bilder haben andere Bitfolgen.`,
          `First row ${rows[0]}: the ones are at positions ${[...rows[0]!].flatMap((c, i) => (c === '1' ? [i + 1] : [])).join(', ') || '(none)'}. Compare row by row; inverted, flipped or shifted pictures have different bit sequences.`,
        ),
      };
    }
    case 3: {
      // Zahl der Farben bei n Bit
      const bits = pick(rand, [1, 2, 3, 4, 5, 6, 8, 16]);
      const k = colorCount(bits);
      return {
        ...base,
        question: T(
          `Ein Bild speichert je Pixel ${bits} Bit. Wie viele verschiedene Farben (bzw. Graustufen) sind möglich?`,
          `A picture stores ${bits} bit${bits > 1 ? 's' : ''} per pixel. How many different colours (or grey levels) are possible?`,
        ),
        material: { type: 'formula', lines: [`${bits} Bit → ?`] },
        options: null,
        answer: k,
        solution: T(
          `Jedes Bit verdoppelt die Möglichkeiten: 2${superscript(bits)} = ${thou(k, 'de')}. Nicht ${bits}: Mit 8 Bit gibt es 256 Farben, nicht 8.`,
          `Every bit doubles the possibilities: 2${superscript(bits)} = ${thou(k, 'en')}. Not ${bits}: with 8 bits there are 256 colours, not 8.`,
        ),
      };
    }
    case 4: {
      // Kanalwert aus einem Hexcode
      const c = rgb(int(rand, 0, 255), int(rand, 0, 255), int(rand, 0, 255));
      const ch = pick(rand, ['r', 'g', 'b'] as const);
      const name = { r: T('Rot', 'red'), g: T('Grün', 'green'), b: T('Blau', 'blue') }[ch];
      const hex = toHex(c);
      const part = { r: hex.slice(1, 3), g: hex.slice(3, 5), b: hex.slice(5, 7) }[ch];
      const v = c[ch];
      const hi = parseInt(part[0]!, 16);
      const lo = parseInt(part[1]!, 16);
      return {
        ...base,
        question: T(`Die Farbe hat den Code ${hex}. Welchen Wert hat der Kanal ${name.de} (dezimal, 0–255)?`, `The colour has the code ${hex}. What is the value of the ${name.en} channel (decimal, 0–255)?`),
        material: { type: 'color', colors: [c], labels: [hex] },
        options: null,
        answer: v,
        solution: T(`#RR GG BB: ${name.de} ist „${part}“. ${part}₁₆ = ${hi} · 16 + ${lo} = ${v}.`, `#RR GG BB: ${name.en} is “${part}”. ${part}₁₆ = ${hi} · 16 + ${lo} = ${v}.`),
      };
    }
    case 5: {
      // Additive Mischung benennen
      const combos: [RGB, string][] = [
        [rgb(255, 255, 0), 'gelb'],
        [rgb(0, 255, 255), 'cyan'],
        [rgb(255, 0, 255), 'magenta'],
        [rgb(255, 255, 255), 'weiss'],
        [rgb(0, 0, 0), 'schwarz'],
      ];
      const [c, id] = pick(rand, combos);
      const all = ['gelb', 'cyan', 'magenta', 'weiss', 'schwarz', 'braun'];
      const wrong = all.filter((x) => x !== id);
      const opts = [id, ...wrong.slice(0, 5)].slice(0, 4);
      // „braun“ als typischer Ablenker immer dabei
      if (!opts.includes('braun')) opts[3] = 'braun';
      const s = shuffle(opts, rand);
      const nameOf = (x: string) => {
        const nc = x === 'braun' ? { de: 'Braun', en: 'brown' } : nearestColor(combos.find((k) => k[1] === x)![0]);
        return T(nc.de, nc.en);
      };
      const on = (['r', 'g', 'b'] as const).filter((k) => c[k] > 0);
      const names = { r: T('Rot', 'red'), g: T('Grün', 'green'), b: T('Blau', 'blue') };
      return {
        ...base,
        question: T(`Ein Bildschirmpixel leuchtet mit Rot ${c.r}, Grün ${c.g}, Blau ${c.b}. Welche Farbe sieht man?`, `A screen pixel shines with red ${c.r}, green ${c.g}, blue ${c.b}. Which colour do you see?`),
        material: { type: 'formula', lines: [`R ${c.r}   G ${c.g}   B ${c.b}`] },
        options: s.items.map(nameOf),
        answer: s.answer,
        solution: T(
          on.length === 0 ? 'Alle drei Kanäle aus: kein Licht, also Schwarz.' : `Licht mischt additiv: ${on.map((k) => names[k].de).join(' + ')} ergibt ${nameOf(id).de}. Braun entsteht beim Mischen von Malfarben, nicht von Licht.`,
          on.length === 0 ? 'All three channels off: no light, so black.' : `Light mixes additively: ${on.map((k) => names[k].en).join(' + ')} gives ${nameOf(id).en}. Brown comes from mixing paints, not light.`,
        ),
      };
    }
    case 6: {
      // Speicher eines Schwarz-Weiß-Bildes in Byte
      const w = pick(rand, [8, 16, 24, 32, 40, 64]);
      const h = pick(rand, [8, 10, 12, 16, 20, 32]);
      const s = storage(w, h, 1);
      return {
        ...base,
        question: T(
          `Ein Schwarz-Weiß-Bild hat ${w} × ${h} Pixel (1 Bit je Pixel). Wie viele Byte braucht es ohne Kompression?`,
          `A black-and-white picture has ${w} × ${h} pixels (1 bit per pixel). How many bytes does it need without compression?`,
        ),
        material: { type: 'formula', lines: [`${w} × ${h} × 1 Bit`] },
        options: null,
        answer: s.bytes,
        unit: T('Byte', 'bytes'),
        solution: T(
          `${w} · ${h} = ${s.pixels} Pixel, je 1 Bit: ${s.bits} Bit. 8 Bit = 1 Byte: ${s.bits} : 8 = ${s.bytes} Byte.`,
          `${w} · ${h} = ${s.pixels} pixels, 1 bit each: ${s.bits} bits. 8 bits = 1 byte: ${s.bits} / 8 = ${s.bytes} bytes.`,
        ),
      };
    }
    case 7: {
      // Speicher eines Farbbildes in kB
      const [w, h] = pick(rand, [
        [100, 100],
        [200, 100],
        [200, 150],
        [320, 240],
        [400, 300],
        [500, 400],
      ] as const);
      const s = storage(w, h, 24);
      const kb = s.bytes / 1000;
      return {
        ...base,
        question: T(
          `Ein Farbbild hat ${w} × ${h} Pixel mit 24 Bit je Pixel. Wie viele kB braucht es ohne Kompression (1 kB = 1000 Byte)?`,
          `A colour picture has ${w} × ${h} pixels with 24 bits per pixel. How many kB does it need without compression (1 kB = 1000 bytes)?`,
        ),
        material: { type: 'formula', lines: [`${w} × ${h} × 24 Bit`] },
        options: null,
        answer: kb,
        unit: T('kB', 'kB'),
        solution: T(`${thou(s.pixels, 'de')} Pixel · 3 Byte (24 Bit) = ${thou(s.bytes, 'de')} Byte = ${de(kb)} kB.`, `${thou(s.pixels, 'en')} pixels · 3 bytes (24 bits) = ${thou(s.bytes, 'en')} bytes = ${en(kb)} kB.`),
      };
    }
    case 8: {
      // Nötige Bit für k Farben
      const k = pick(rand, [3, 5, 6, 10, 12, 17, 30, 40, 100, 200, 300]);
      const b = bitsForColors(k);
      return {
        ...base,
        question: T(`Ein Bild soll ${k} verschiedene Farben haben können. Wie viele Bit je Pixel braucht man mindestens?`, `A picture should be able to have ${k} different colours. How many bits per pixel are needed at least?`),
        material: { type: 'formula', lines: [`2ⁿ ≥ ${k}`] },
        options: null,
        answer: b,
        unit: T('Bit', 'bits'),
        solution: T(
          `2${superscript(b - 1)} = ${2 ** (b - 1)} reicht nicht, 2${superscript(b)} = ${2 ** b} reicht. Also ${b} Bit (einige Möglichkeiten bleiben ungenutzt).`,
          `2${superscript(b - 1)} = ${2 ** (b - 1)} is not enough, 2${superscript(b)} = ${2 ** b} is. So ${b} bits (some possibilities stay unused).`,
        ),
      };
    }
    case 9: {
      // Grauwert ↔ Stufe
      const bits = pick(rand, [2, 3, 4]);
      const L = levels(bits);
      if (rand() < 0.5) {
        const v = int(rand, 1, 254);
        const k = grayLevel(v, bits);
        return {
          ...base,
          question: T(
            `Graustufen mit ${bits} Bit (${L} Stufen 0 bis ${L - 1}). In welche Stufe fällt der Grauwert ${v}? Regel: Stufe = ⌊Wert · ${L} / 256⌋.`,
            `Grey levels with ${bits} bits (${L} levels 0 to ${L - 1}). Which level does the grey value ${v} fall into? Rule: level = ⌊value · ${L} / 256⌋.`,
          ),
          material: { type: 'gray', bits },
          options: null,
          answer: k,
          solution: T(`${v} · ${L} / 256 = ${de((v * L) / 256)}, abgerundet ${k}. Jede Stufe umfasst ${256 / L} Grauwerte.`, `${v} · ${L} / 256 = ${en((v * L) / 256)}, rounded down ${k}. Each level covers ${256 / L} grey values.`),
        };
      }
      const k = int(rand, 1, L - 2);
      const g = levelGray(k, bits);
      return {
        ...base,
        question: T(
          `Graustufen mit ${bits} Bit: Stufe 0 ist Schwarz (0), Stufe ${L - 1} ist Weiß (255), dazwischen gleiche Abstände. Welcher Grauwert gehört zu Stufe ${k}? (gerundet)`,
          `Grey levels with ${bits} bits: level 0 is black (0), level ${L - 1} is white (255), equal steps in between. Which grey value belongs to level ${k}? (rounded)`,
        ),
        material: { type: 'gray', bits },
        options: null,
        answer: g,
        solution: T(
          `Abstand 255 / ${L - 1} = ${de(255 / (L - 1))}; ${k} · ${de(255 / (L - 1))} = ${de((k * 255) / (L - 1))} ≈ ${g}.`,
          `Step 255 / ${L - 1} = ${en(255 / (L - 1))}; ${k} · ${en(255 / (L - 1))} = ${en((k * 255) / (L - 1))} ≈ ${g}.`,
        ),
      };
    }
    case 10: {
      // Kanalwert dezimal → hexadezimal
      const v = int(rand, 17, 250);
      const hex = v.toString(16).toUpperCase().padStart(2, '0');
      const hi = Math.floor(v / 16);
      const lo = v % 16;
      const wrongs = new Set<string>();
      wrongs.add(`${hex[1]}${hex[0]}`);
      wrongs.add(String(v).padStart(2, '0').slice(-2));
      wrongs.add(((v + 16) % 256).toString(16).toUpperCase().padStart(2, '0'));
      wrongs.add(((v + 1) % 256).toString(16).toUpperCase().padStart(2, '0'));
      const list = [hex, ...[...wrongs].filter((w) => w !== hex)].slice(0, 4);
      const s = shuffle(list, rand);
      return {
        ...base,
        question: T(`Ein Farbkanal hat den Wert ${v}. Wie lautet er hexadezimal (zwei Ziffern)?`, `A colour channel has the value ${v}. What is it in hexadecimal (two digits)?`),
        material: { type: 'formula', lines: [`${v} = ? · 16 + ?`] },
        options: s.items.map((x) => T(x, x)),
        monoOptions: true,
        answer: s.answer,
        solution: T(`${v} : 16 = ${hi} Rest ${lo}. Ziffern ${hi} → ${hex[0]}, ${lo} → ${hex[1]}: ${hex}₁₆.`, `${v} / 16 = ${hi} remainder ${lo}. Digits ${hi} → ${hex[0]}, ${lo} → ${hex[1]}: ${hex}₁₆.`),
      };
    }
    case 11: {
      // Auflösung verdoppeln
      const w = pick(rand, [100, 200, 320, 400, 640]);
      const h = Math.round((w * 3) / 4);
      const kb = storage(w, h, 24).bytes / 1000;
      const kb2 = storage(2 * w, 2 * h, 24).bytes / 1000;
      return {
        ...base,
        question: T(
          `Ein Farbbild mit ${w} × ${h} Pixeln braucht ${de(kb)} kB. Breite und Höhe werden verdoppelt (${2 * w} × ${2 * h}), die Farbtiefe bleibt. Wie viele kB braucht das neue Bild?`,
          `A colour picture with ${w} × ${h} pixels needs ${en(kb)} kB. Width and height are doubled (${2 * w} × ${2 * h}), the colour depth stays. How many kB does the new picture need?`,
        ),
        material: { type: 'formula', lines: [`${w} × ${h} → ${2 * w} × ${2 * h}`] },
        options: null,
        answer: kb2,
        unit: T('kB', 'kB'),
        solution: T(
          `Doppelte Breite und doppelte Höhe: 2 · 2 = 4-mal so viele Pixel, also 4 · ${de(kb)} = ${de(kb2)} kB – nicht das Doppelte.`,
          `Double width and double height: 2 · 2 = 4 times as many pixels, so 4 · ${en(kb)} = ${en(kb2)} kB – not twice as much.`,
        ),
      };
    }
    default: {
      // Megapixel einer Kamera
      const [w, h] = pick(rand, [
        [3000, 2000],
        [4000, 3000],
        [6000, 4000],
        [5000, 4000],
        [8000, 6000],
        [2000, 1500],
      ] as const);
      const mp = (w * h) / 1e6;
      return {
        ...base,
        question: T(`Eine Kamera macht Fotos mit ${w} × ${h} Pixeln. Wie viele Megapixel (Millionen Pixel) sind das?`, `A camera takes photos with ${w} × ${h} pixels. How many megapixels (million pixels) is that?`),
        material: { type: 'formula', lines: [`${w} × ${h}`] },
        options: null,
        answer: mp,
        unit: T('MP', 'MP'),
        solution: T(
          `${thou(w, 'de')} · ${thou(h, 'de')} = ${thou(w * h, 'de')} Pixel = ${de(mp)} Millionen Pixel = ${de(mp)} MP.`,
          `${thou(w, 'en')} · ${thou(h, 'en')} = ${thou(w * h, 'en')} pixels = ${en(mp)} million pixels = ${en(mp)} MP.`,
        ),
      };
    }
  }
}

export function parseAnswer(input: string): number | null {
  const raw = input.trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
  if (raw === '' || !/^-?\d+(\.\d+)?$/.test(raw)) return null;
  return Number(raw);
}

export function checkTask(task: PixTask, input: string): 'ok' | 'wrong' | 'invalid' {
  input = joinThousands(input, task.answer);
  const v = parseAnswer(input);
  if (v === null) return 'invalid';
  if (task.options) {
    if (!Number.isInteger(v) || v < 1 || v > task.options.length) return 'invalid';
    return v - 1 === task.answer ? 'ok' : 'wrong';
  }
  return Math.abs(v - task.answer) < 1e-6 ? 'ok' : 'wrong';
}
