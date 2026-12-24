/**
 * Aufgaben der Ansicht „Üben“: 12 Arten, sechs im Grundniveau, sechs erhöht.
 * Nr. 1 bis 12 sind die Arten der Reihe nach, Nr. 13 beginnt wieder bei Art 1
 * mit anderen Zahlen. Jede Lösung wird aus denselben Werten berechnet, die in
 * der Aufgabe und ihrer Skizze stehen.
 */
import { seededRandom } from '../../../sim-core';
import { egyptSigns, egyptCounts, EGYPT_VALUES, fromRoman, toBase, toDigits, toRoman, babylonDigits, toSeconds } from './model';
import { L, sub, type Txt } from './common';
import { big } from './num';
import type { ImageKey } from './tiles';

export const MAX_TASK = 999;
export const TYPES = 12;

export type Sketch =
  | { kind: 'bundle'; n: number }
  | { kind: 'digits'; code: string; base: number }
  | { kind: 'egypt'; n: number }
  | { kind: 'egyptKey' }
  | { kind: 'roman'; s: string }
  | { kind: 'gable'; s: string }
  | { kind: 'babylon'; n: number }
  | { kind: 'powers'; base: number }
  | { kind: 'time'; h: number; m: number; s: number }
  | { kind: 'compare'; n: number; code: string };

export interface Task {
  type: number;
  level: 'basic' | 'advanced';
  question: Txt;
  solution: Txt;
  /** Zahl oder Ziffernfolge; bei Auswahlaufgaben Nummer der richtigen Antwort (ab 1) */
  answer: number | string;
  options?: Txt[];
  /** Antwort ist eine Ziffernfolge zu dieser Basis */
  digits?: number;
  sketch: Sketch;
  tiles: [ImageKey, ImageKey];
}

type Rnd = () => number;
const int = (r: Rnd, a: number, b: number): number => a + Math.floor(r() * (b - a + 1));
const pick = <T>(r: Rnd, list: readonly T[]): T => list[Math.floor(r() * list.length)]!;
const same = (s: string): Txt => L(s, s);

function shuffle<T>(r: Rnd, list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [list[i], list[j]] = [list[j]!, list[i]!];
  }
  return list;
}

/** Ziffern einzeln lesbar gemacht („1-0-1“). */
const spelled = (code: string): string => code.split('').join('-');

function termsOf(n: number, base: number): string {
  const d = toDigits(n, base);
  return d.map((x, i) => `${x} · ${big(base ** (d.length - 1 - i))}`).join(' + ');
}

/** Falsche römische Schreibweisen, wie sie typischerweise entstehen. */
function romanDistractors(n: number): string[] {
  const good = toRoman(n)!;
  // nur addiert, ohne Subtraktionsregel
  const additive = good.replace('CM', 'DCCCC').replace('CD', 'CCCC').replace('XC', 'LXXXX').replace('XL', 'XXXX').replace('IX', 'VIIII').replace('IV', 'IIII');
  // Reihenfolge eines Paars vertauscht bzw. Nachbarzahlen
  const near = [n + 2, n - 2, n + 10, n - 10, n + 9, n - 9, n + 1, n - 1].map((x) => toRoman(x)).filter((x): x is string => x !== null);
  return [additive, ...near].filter((x) => x !== good);
}

function make(type: number, r: Rnd): Task {
  switch (type) {
    case 0: {
      const base = pick(r, [5, 8, 10, 12]);
      const n = int(r, 2 * base + 1, 5 * base + 7);
      const rest = r() < 0.5;
      const full = Math.floor(n / base);
      return {
        type,
        level: 'basic',
        question: rest
          ? L(`Du hast ${n} Murmeln und legst immer ${base} in eine Schachtel. Wie viele Murmeln bleiben übrig?`, `You have ${n} marbles and always put ${base} into a box. How many marbles are left over?`)
          : L(`Du hast ${n} Murmeln und legst immer ${base} in eine Schachtel. Wie viele Schachteln werden voll?`, `You have ${n} marbles and always put ${base} into a box. How many boxes get full?`),
        answer: rest ? n % base : full,
        solution: L(`${n} : ${base} = ${full} Rest ${n % base}. Also ${full} volle Schachteln, ${n % base} Murmeln bleiben übrig.`, `${n} : ${base} = ${full} remainder ${n % base}. So ${full} full boxes, ${n % base} marbles left over.`),
        sketch: { kind: 'bundle', n },
        tiles: ['paeckchen', 'holzkiste'],
      };
    }
    case 1: {
      const base = pick(r, [2, 2, 3, 5]);
      const n = int(r, base === 2 ? 5 : base * base, base === 2 ? 31 : base ** 3 - 1);
      const code = toBase(n, base);
      return {
        type,
        level: 'basic',
        question: L(`Welche Zahl ist ${code}${sub(base)}? Schreibe sie im Zehnersystem.`, `Which number is ${code}${sub(base)}? Write it in base ten.`),
        answer: n,
        solution: L(`Lies Ziffer für Ziffer (${spelled(code)}): ${termsOf(n, base)} = ${n}.`, `Read digit by digit (${spelled(code)}): ${termsOf(n, base)} = ${n}.`),
        sketch: { kind: 'digits', code, base },
        tiles: ['zaehlwerk', 'schubladen'],
      };
    }
    case 2: {
      const n = int(r, 1, 9) * 1000 + pick(r, [0, int(r, 1, 9) * 100]) + pick(r, [0, int(r, 1, 9) * 10]) + int(r, 0, 9);
      const c = egyptCounts(n);
      const list = [3, 2, 1, 0].filter((i) => c[i]).map((i) => `${c[i]} · ${big(EGYPT_VALUES[i]!)}`);
      return {
        type,
        level: 'basic',
        question: L(`Wie viele Zahlzeichen braucht man, um ${big(n)} ägyptisch zu schreiben?`, `How many signs do you need to write ${big(n)} in Egyptian numerals?`),
        answer: egyptSigns(n),
        solution: L(`${list.join(', ')}: zusammen ${egyptSigns(n)} Zeichen. Eine 0 braucht gar kein Zeichen.`, `${list.join(', ')}: ${egyptSigns(n)} signs altogether. A 0 needs no sign at all.`),
        sketch: { kind: 'egyptKey' },
        tiles: ['pyramiden', 'papyrus'],
      };
    }
    case 3: {
      const n = int(r, 4, 399);
      const s = toRoman(n)!;
      return {
        type,
        level: 'basic',
        question: L(`Welche Zahl bedeutet die römische Schreibweise ${s}?`, `Which number does the Roman numeral ${s} stand for?`),
        answer: n,
        solution: L(`${s} = ${n}. Kleinere Zeichen vor größeren werden abgezogen, sonst wird addiert.`, `${s} = ${n}. A smaller sign before a larger one is subtracted, otherwise you add.`),
        sketch: { kind: 'roman', s },
        tiles: ['meilenstein', 'wachstafel'],
      };
    }
    case 4: {
      // immer eine Zahl mit 4 oder 9, damit die Subtraktionsregel zählt
      const n = int(r, 1, 28) * 10 + pick(r, [4, 9]);
      const good = toRoman(n)!;
      const wrong = [...new Set(romanDistractors(n))].slice(0, 3);
      const opts = shuffle(r, [good, ...wrong]);
      return {
        type,
        level: 'basic',
        question: L(`Wie schreibt man ${n} nach der heute üblichen Regel römisch?`, `How is ${n} written in Roman numerals by today’s usual rule?`),
        answer: opts.indexOf(good) + 1,
        options: opts.map(same),
        solution: L(`${n} = ${good}. Höchstens drei gleiche Zeichen stehen hintereinander, die 4 schreibt man IV und die 9 IX.`, `${n} = ${good}. At most three equal signs in a row; 4 is written IV and 9 IX.`),
        sketch: { kind: 'roman', s: String(n) },
        tiles: ['wachstafel', 'steintafel'],
      };
    }
    case 5: {
      const n = int(r, 1, 3) * 1000 * (r() < 0.6 ? 1 : 0) + int(r, 1, 6) * 100 + int(r, 0, 6) * 10 + int(r, 1, 6);
      const c = egyptCounts(n);
      const list = [3, 2, 1, 0].filter((i) => c[i]).map((i) => big(c[i]! * EGYPT_VALUES[i]!));
      return {
        type,
        level: 'basic',
        question: L('Welche Zahl ist hier ägyptisch geschrieben?', 'Which number is written here in Egyptian signs?'),
        answer: n,
        solution: L(`${list.join(' + ')} = ${big(n)}.`, `${list.join(' + ')} = ${big(n)}.`),
        sketch: { kind: 'egypt', n },
        tiles: ['papyrus', 'pyramiden'],
      };
    }
    case 6: {
      const base = pick(r, [2, 3, 5, 8, 12, 16]);
      const n = int(r, base + 3, base === 2 ? 60 : base === 16 ? 254 : 4 * base * base);
      const code = toBase(n, base);
      return {
        type,
        level: 'advanced',
        question: L(`Schreibe die Zahl ${n} zur Basis ${base}.`, `Write the number ${n} in base ${base}.`),
        answer: code,
        digits: base,
        solution: L(`${n} = ${termsOf(n, base)}, also ${code}${sub(base)}.`, `${n} = ${termsOf(n, base)}, so ${code}${sub(base)}.`),
        sketch: { kind: 'powers', base },
        tiles: ['notizblock', 'rechenbrett'],
      };
    }
    case 7: {
      const n = int(r, 1, 30) * 60 + int(r, 1, 59);
      const [a, b] = babylonDigits(n).map((d) => d.value) as [number, number];
      return {
        type,
        level: 'advanced',
        question: L('Welche Zahl ist hier babylonisch geschrieben? Die linke Gruppe ist die Sechzigerstelle, die rechte die Einerstelle.', 'Which number is written here in Babylonian signs? The left group is the sixties place, the right one the units place.'),
        answer: n,
        solution: L(`Links ${a}, rechts ${b}: ${a} · 60 + ${b} = ${big(n)}.`, `Left ${a}, right ${b}: ${a} · 60 + ${b} = ${big(n)}.`),
        sketch: { kind: 'babylon', n },
        tiles: ['tontafel', 'knochenfund'],
      };
    }
    case 8: {
      const n = int(r, 1100, 2025);
      const s = toRoman(n)!;
      return {
        type,
        level: 'advanced',
        question: L(`Über einer Tür steht ${s}. Welche Jahreszahl ist das?`, `Above a door it says ${s}. Which year is that?`),
        answer: fromRoman(s)!,
        solution: L(`Blockweise lesen: ${s} = ${n}.`, `Read block by block: ${s} = ${n}.`),
        sketch: { kind: 'gable', s },
        tiles: ['triumphbogen', 'steintafel'],
      };
    }
    case 9: {
      const base = int(r, 5, 9);
      const x = int(r, 1, 4);
      const y = int(r, 0, 4);
      const n = x * base + y;
      const code = `${x}${y}`;
      return {
        type,
        level: 'advanced',
        question: L(`In einem unbekannten Stellenwertsystem schreibt man die Zahl ${n} als ${code}. Welche Basis hat das System?`, `In an unknown place value system the number ${n} is written ${code}. What is its base?`),
        answer: base,
        solution: L(`${code} zur Basis b bedeutet ${x} · b + ${y}. Aus ${x} · b + ${y} = ${n} folgt b = ${base}.`, `${code} in base b means ${x} · b + ${y}. From ${x} · b + ${y} = ${n} we get b = ${base}.`),
        sketch: { kind: 'compare', n, code },
        tiles: ['bausteine', 'perlen'],
      };
    }
    case 10: {
      const h = int(r, 1, 3);
      const m = int(r, 2, 59);
      const s = int(r, 1, 59);
      const t = toSeconds(h, m, s);
      return {
        type,
        level: 'advanced',
        question: L(`Ein Lauf dauert ${h} h ${m} min ${s} s. Wie viele Sekunden sind das?`, `A run takes ${h} h ${m} min ${s} s. How many seconds is that?`),
        answer: t,
        solution: L(`Wie zur Basis 60: ${h} · 3600 + ${m} · 60 + ${s} = ${big(t)}.`, `Just like base 60: ${h} · 3600 + ${m} · 60 + ${s} = ${big(t)}.`),
        sketch: { kind: 'time', h, m, s },
        tiles: ['sanduhr', 'sonnenuhr'],
      };
    }
    default: {
      const base = pick(r, [2, 3, 4, 5, 6, 8]);
      const valid = new Set<string>();
      while (valid.size < 3) valid.add(toBase(int(r, base + 1, base ** 3 - 1), base));
      // genau eine Ziffer ist zu groß, nämlich die Basis selbst
      const digits = toBase(int(r, base + 1, base ** 3 - 1), base).split('');
      digits[int(r, 0, digits.length - 1)] = String(base);
      const bad = digits.join('');
      const opts = shuffle(r, [...valid, bad]);
      return {
        type,
        level: 'advanced',
        question: L(`Welche Schreibweise kann es im System zur Basis ${base} nicht geben?`, `Which of these cannot be written in base ${base}?`),
        answer: opts.indexOf(bad) + 1,
        options: opts.map(same),
        solution: L(`${bad}: Die Ziffer ${base} gibt es zur Basis ${base} nicht, erlaubt sind nur 0 bis ${base - 1}.`, `${bad}: there is no digit ${base} in base ${base}, only 0 to ${base - 1} are allowed.`),
        sketch: { kind: 'powers', base },
        tiles: ['flaschenkasten', 'eierpalette'],
      };
    }
  }
}

export function makeTask(nr: number): Task {
  const k = Math.min(MAX_TASK, Math.max(1, Math.floor(Number.isFinite(nr) ? nr : 1)));
  const r = seededRandom(k * 7919 + 17);
  // die ersten Werte eines Startwerts liegen dicht beieinander
  for (let i = 0; i < 4; i++) r();
  return make((k - 1) % TYPES, r);
}

export type Verdict = 'ok' | 'no' | 'invalid';

/** Eingabe prüfen: Zahl (Tausender dürfen abgesetzt sein) oder Ziffernfolge. */
export function checkTask(task: Task, input: string): Verdict {
  let s = input.trim();
  if (!s) return 'invalid';
  if (task.digits !== undefined) {
    s = s.replace(/\s/g, '').toUpperCase();
    if (!/^[0-9A-F]+$/.test(s)) return 'invalid';
    return s.replace(/^0+(?=.)/, '') === task.answer ? 'ok' : 'no';
  }
  if (/^\d{1,3}([ .,\u00a0\u202f]\d{3})+$/.test(s)) s = s.replace(/[ .,\u00a0\u202f]/g, '');
  if (!/^\d+$/.test(s)) return 'invalid';
  if (task.options && (Number(s) < 1 || Number(s) > task.options.length)) return 'invalid';
  return Number(s) === task.answer ? 'ok' : 'no';
}
