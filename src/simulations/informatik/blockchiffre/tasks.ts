/**
 * Übungsaufgaben: 12 Arten, 1 bis 6 auf dem Grundniveau, 7 bis 12 auf erhöhtem
 * Niveau. Die Werte wechseln mit der Aufgabennummer (reproduzierbar); alle
 * Lösungen werden aus den gezeigten Werten berechnet.
 */
import { joinThousands, seededRandom } from '../../../sim-core';
import { bits16, bits4, encrypt, hex1, hex4, popcount, roundKey, SBOX, SBOX_INV, targetOf } from './model';
import type { ImageKey } from './tiles';

export const TASK_COUNT = 12;

export interface Txt {
  de: string;
  en: string;
}
const txt = (de: string, en: string): Txt => ({ de, en });

export type Format = 'choice' | 'hex4' | 'hex1' | 'bits4' | 'int';
export type Figure = { kind: 'grid'; value: number } | { kind: 'sbox' } | { kind: 'table'; head: Txt[]; rows: string[][] } | null;

export interface Task {
  n: number;
  kind: number;
  level: 'basic' | 'advanced';
  question: Txt;
  figure: Figure;
  format: Format;
  /** Antworten zum Antippen; `null` bei eingetippten Antworten. */
  options: Txt[] | null;
  /** Bei Auswahl der Index, sonst der richtige Wert. */
  answer: number;
  solution: Txt;
  photo: ImageKey;
}

type Rand = () => number;
const int = (rand: Rand, lo: number, hi: number): number => lo + Math.floor(rand() * (hi - lo + 1));
function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
/** Mischt Antworten; die erste ist die richtige. */
function choice(items: readonly Txt[], rand: Rand): { options: Txt[]; answer: number; format: 'choice' } {
  const options = shuffle(items, rand);
  return { options, answer: options.indexOf(items[0]!), format: 'choice' };
}

interface Fact {
  q: Txt;
  /** Die erste Antwort ist die richtige. */
  items: readonly [Txt, Txt, Txt];
  why: Txt;
}

export const FACTS: readonly Fact[] = [
  {
    q: txt('Welcher Schritt einer Runde benutzt den Schlüssel?', 'Which step of a round uses the key?'),
    items: [txt('das XOR mit dem Rundenschlüssel', 'the XOR with the round key'), txt('das Ersetzen', 'the substitution'), txt('das Vertauschen', 'the permutation')],
    why: txt('Ersetzungstabelle und Vertauschung sind für alle gleich und dürfen bekannt sein.', 'Substitution table and permutation are the same for everyone and may be known.'),
  },
  {
    q: txt('In welcher Reihenfolge läuft eine Runde beim Verschlüsseln?', 'In which order does a round run when encrypting?'),
    items: [txt('XOR, Ersetzen, Vertauschen', 'XOR, substitute, permute'), txt('Vertauschen, XOR, Ersetzen', 'permute, XOR, substitute'), txt('Ersetzen, Vertauschen, XOR', 'substitute, permute, XOR')],
    why: txt('Am Ende folgt noch ein Schluss-XOR.', 'A final XOR follows at the end.'),
  },
  {
    q: txt('Wie entschlüsselt man?', 'How do you decrypt?'),
    items: [txt('alle Schritte rückwärts in umgekehrter Reihenfolge', 'all steps backwards in reverse order'), txt('noch einmal genauso verschlüsseln', 'encrypt once more in the same way'), txt('nur alle Rundenschlüssel noch einmal XOR nehmen', 'only XOR all round keys once more')],
    why: txt('Was zuletzt geschah, wird zuerst aufgehoben. Die Tabelle liest man dabei rückwärts.', 'What happened last is undone first. The table is read backwards.'),
  },
  {
    q: txt('Was besagt das Prinzip von Kerckhoffs?', 'What does Kerckhoffs’ principle say?'),
    items: [txt('Die Sicherheit darf nur vom geheimen Schlüssel abhängen.', 'Security may depend only on the secret key.'), txt('Das Verfahren muss geheim bleiben.', 'The method must stay secret.'), txt('Jede Nachricht braucht ein neues Verfahren.', 'Every message needs a new method.')],
    why: txt('Ein öffentliches Verfahren können viele Fachleute prüfen.', 'Many experts can examine a public method.'),
  },
  {
    q: txt('Wozu dient das Ersetzen?', 'What is substitution for?'),
    items: [txt('Verwirrung: Die Beziehung zum Schlüssel wird verwickelt.', 'Confusion: the relation to the key becomes tangled.'), txt('Die Nachricht wird kürzer.', 'The message gets shorter.'), txt('Der Schlüssel wird länger.', 'The key gets longer.')],
    why: txt('Ohne Ersetzen wäre die ganze Verschlüsselung linear und vorhersagbar.', 'Without substitution the whole encryption would be linear and predictable.'),
  },
  {
    q: txt('Wozu dient das Vertauschen?', 'What is the permutation for?'),
    items: [txt('Streuung: Die Änderung erreicht viele Gruppen.', 'Diffusion: a change reaches many groups.'), txt('Es ersetzt den Schlüssel.', 'It replaces the key.'), txt('Es entfernt alle Einsen.', 'It removes all ones.')],
    why: txt('Ohne Vertauschen bliebe jede 4-Bit-Gruppe für sich.', 'Without permutation each group of 4 bits would stay on its own.'),
  },
  {
    q: txt('Ein Bild wird mit ECB verschlüsselt. Was passiert mit zwei gleichen Blöcken?', 'A picture is encrypted with ECB. What happens to two equal blocks?'),
    items: [txt('Sie werden zu zwei gleichen Geheimblöcken.', 'They become two equal secret blocks.'), txt('Sie werden immer verschieden.', 'They always become different.'), txt('Der zweite wird nicht verschlüsselt.', 'The second one is not encrypted.')],
    why: txt('Gleicher Block und gleicher Schlüssel ergeben das gleiche Ergebnis. So bleibt das Muster sichtbar.', 'Same block and same key give the same result. So the pattern stays visible.'),
  },
  {
    q: txt('Schützt Verschlüsseln allein davor, dass jemand die Nachricht verändert?', 'Does encryption alone protect a message against changes?'),
    items: [txt('Nein, dazu braucht es eine zusätzliche Prüfung der Echtheit.', 'No, an additional authenticity check is needed.'), txt('Ja, jede Änderung gibt automatisch eine Fehlermeldung.', 'Yes, every change gives an error message automatically.'), txt('Ja, wenn der Schlüssel lang genug ist.', 'Yes, if the key is long enough.')],
    why: txt('Beim Entschlüsseln kommt einfach ein anderer Text heraus. Prüfmarken oder Signaturen zeigen die Änderung.', 'Decryption simply yields another text. Tags or signatures show the change.'),
  },
];

type Body = Omit<Task, 'n' | 'kind' | 'level'>;
const none = { figure: null, options: null } as const;
const typed = (format: Exclude<Format, 'choice'>, answer: number) => ({ ...none, format, answer });

const KINDS: readonly ((rand: Rand, round: number) => Body)[] = [
  // 1: XOR einer Gruppe
  (rand) => {
    const x = int(rand, 1, 14);
    const k = int(rand, 1, 15);
    return {
      ...typed('bits4', x ^ k),
      question: txt(`Die Gruppe ${bits4(x)} wird mit den Schlüsselbits ${bits4(k)} verknüpft (XOR). Was entsteht?`, `The group ${bits4(x)} is combined with the key bits ${bits4(k)} (XOR). What is the result?`),
      solution: txt(`Gleiche Bits geben 0, verschiedene 1: ${bits4(x)} ⊕ ${bits4(k)} = ${bits4(x ^ k)}.`, `Equal bits give 0, different bits 1: ${bits4(x)} ⊕ ${bits4(k)} = ${bits4(x ^ k)}.`),
      photo: 'schluessel',
    };
  },
  // 2: Ersetzen
  (rand) => {
    const x = int(rand, 0, 15);
    return {
      ...typed('hex1', SBOX[x]!),
      figure: { kind: 'sbox' },
      question: txt(`Die Gruppe ${bits4(x)} ist die Hex-Ziffer ${hex1(x)}. Wodurch wird sie laut Tabelle ersetzt?`, `The group ${bits4(x)} is the hex digit ${hex1(x)}. What does the table replace it with?`),
      solution: txt(`In der oberen Zeile ${hex1(x)} suchen, darunter steht ${hex1(SBOX[x]!)}.`, `Find ${hex1(x)} in the top row; below it is ${hex1(SBOX[x]!)}.`),
      photo: 'stempel',
    };
  },
  // 3: Vertauschen
  (rand) => {
    const value = int(rand, 0, 0xffff);
    let row = 0;
    let col = 0;
    while (row === col) {
      row = int(rand, 0, 3);
      col = int(rand, 0, 3);
    }
    const place = (z: number, s: number) => txt(`Zeile ${z + 1}, Spalte ${s + 1}`, `row ${z + 1}, column ${s + 1}`);
    const to = targetOf(4 * row + col);
    const right = place(Math.floor(to / 4), to % 4);
    const wrong = [place(row, col), place(col, 3 - row), place(3 - row, col), place(3 - col, 3 - row)].filter((p) => p.de !== right.de);
    return {
      ...none,
      ...choice([right, ...wrong.filter((p, i) => wrong.findIndex((q) => q.de === p.de) === i).slice(0, 3)], rand),
      figure: { kind: 'grid', value },
      question: txt(`Beim Vertauschen werden Zeilen zu Spalten. Wohin wandert das Bit in Zeile ${row + 1}, Spalte ${col + 1}?`, `The permutation turns rows into columns. Where does the bit in row ${row + 1}, column ${col + 1} go?`),
      solution: txt(`Zeile und Spalte werden getauscht: ${right.de}.`, `Row and column are swapped: ${right.en}.`),
      photo: 'karten',
    };
  },
  // 4: verschiedene Bits zählen
  (rand) => {
    const a = int(rand, 0, 0xffff);
    let mask = 0;
    const count = int(rand, 2, 11);
    for (const i of shuffle(Array.from({ length: 16 }, (_, i) => i), rand).slice(0, count)) mask |= 1 << i;
    const b = a ^ mask;
    return {
      ...typed('int', popcount(mask)),
      figure: { kind: 'table', head: [txt('Block', 'block'), txt('Bits', 'bits')], rows: [['A', bits16(a)], ['B', bits16(b)]] },
      question: txt('An wie vielen der 16 Stellen unterscheiden sich die Blöcke A und B?', 'In how many of the 16 places do the blocks A and B differ?'),
      solution: txt(`A ⊕ B = ${bits16(mask)}. Die Zahl der Einsen ist ${popcount(mask)}.`, `A ⊕ B = ${bits16(mask)}. The number of ones is ${popcount(mask)}.`),
      photo: 'lupe',
    };
  },
  // 5: Zahl der Schlüssel
  (_rand, round) => {
    const n = 3 + (round % 10);
    return {
      ...typed('int', 2 ** n),
      question: txt(`Wie viele verschiedene Schlüssel mit ${n} Bit gibt es?`, `How many different keys of ${n} bits are there?`),
      solution: txt(`Jedes Bit hat 2 Möglichkeiten: 2 hoch ${n} = ${2 ** n}.`, `Each bit has 2 possibilities: 2 to the power of ${n} = ${2 ** n}.`),
      photo: 'zahlenschloss',
    };
  },
  // 6: Begriffe
  (rand, round) => {
    const fact = FACTS[round % FACTS.length]!;
    return { ...none, ...choice(fact.items, rand), question: fact.q, solution: fact.why, photo: (['chip', 'brief', 'siegel', 'puzzle'] as const)[round % 4]! };
  },
  // 7: XOR und Ersetzen
  (rand) => {
    const x = int(rand, 0, 15);
    const k = int(rand, 1, 15);
    return {
      ...typed('hex1', SBOX[x ^ k]!),
      figure: { kind: 'sbox' },
      question: txt(`Gruppe ${bits4(x)}, Schlüsselbits ${bits4(k)}: Welche Hex-Ziffer entsteht nach XOR und Ersetzen?`, `Group ${bits4(x)}, key bits ${bits4(k)}: which hex digit results after XOR and substitution?`),
      solution: txt(`${bits4(x)} ⊕ ${bits4(k)} = ${bits4(x ^ k)} = ${hex1(x ^ k)}, die Tabelle macht daraus ${hex1(SBOX[x ^ k]!)}.`, `${bits4(x)} ⊕ ${bits4(k)} = ${bits4(x ^ k)} = ${hex1(x ^ k)}, and the table turns that into ${hex1(SBOX[x ^ k]!)}.`),
      photo: 'bausteine',
    };
  },
  // 8: rückwärts
  (rand) => {
    const x = int(rand, 0, 15);
    const k = int(rand, 1, 15);
    const y = SBOX[x ^ k]!;
    return {
      ...typed('hex1', x),
      figure: { kind: 'sbox' },
      question: txt(`Nach XOR mit der Schlüssel-Ziffer ${hex1(k)} und Ersetzen kam ${hex1(y)} heraus. Welche Hex-Ziffer stand vorher da?`, `After XOR with the key digit ${hex1(k)} and substitution the result was ${hex1(y)}. Which hex digit was there before?`),
      solution: txt(`Tabelle rückwärts: ${hex1(y)} gehört zu ${hex1(SBOX_INV[y]!)}. Dann ${hex1(SBOX_INV[y]!)} ⊕ ${hex1(k)} = ${hex1(x)}.`, `Table backwards: ${hex1(y)} belongs to ${hex1(SBOX_INV[y]!)}. Then ${hex1(SBOX_INV[y]!)} ⊕ ${hex1(k)} = ${hex1(x)}.`),
      photo: 'kiste',
    };
  },
  // 9: Rundenschlüssel
  (rand, round) => {
    const key = int(rand, 0x1000, 0xffff);
    const i = 2 + (round % 3);
    const k = roundKey(key, i);
    const shift = 5 * (i - 1);
    return {
      ...typed('hex4', k),
      figure: { kind: 'table', head: [txt('Wert', 'value'), txt('Bits', 'bits')], rows: [['K', bits16(key)], [`i − 1 = ${i - 1}`, bits16(i - 1)]] },
      question: txt(`Schlüsselplan: K${i} entsteht, indem K = ${hex4(key)} um ${shift} Stellen nach links gedreht und dann mit ${i - 1} XOR verknüpft wird. Wie lautet K${i}?`, `Key schedule: K${i} is made by rotating K = ${hex4(key)} left by ${shift} places and then XOR-ing it with ${i - 1}. What is K${i}?`),
      solution: txt(`Gedreht: ${bits16(k ^ (i - 1))}. Mit ${i - 1} XOR: ${bits16(k)} = ${hex4(k)}.`, `Rotated: ${bits16(k ^ (i - 1))}. XOR with ${i - 1}: ${bits16(k)} = ${hex4(k)}.`),
      photo: 'schluessel',
    };
  },
  // 10: Verkettung
  (rand) => {
    const p = int(rand, 0, 0xffff);
    const prev = int(rand, 0x0100, 0xffff);
    return {
      ...typed('hex4', p ^ prev),
      figure: { kind: 'table', head: [txt('Wert', 'value'), txt('Hex', 'hex'), txt('Bits', 'bits')], rows: [['P₂', hex4(p), bits16(p)], ['C₁', hex4(prev), bits16(prev)]] },
      question: txt('CBC: Welcher Wert wird verschlüsselt, um den zweiten Geheimblock zu erhalten?', 'CBC: which value is encrypted to get the second secret block?'),
      solution: txt(`Der Klarblock wird zuerst mit dem vorigen Geheimblock verknüpft: ${hex4(p)} ⊕ ${hex4(prev)} = ${hex4(p ^ prev)}.`, `The plain block is first combined with the previous secret block: ${hex4(p)} ⊕ ${hex4(prev)} = ${hex4(p ^ prev)}.`),
      photo: 'siegel',
    };
  },
  // 11: längerer Schlüssel
  (rand, round) => {
    const a = 8 * int(rand, 3, 12);
    const d = 2 + (round % 9);
    return {
      ...typed('int', 2 ** d),
      question: txt(`Ein Schlüssel wird von ${a} auf ${a + d} Bit verlängert. Wie viel mal so viele Schlüssel gibt es dann?`, `A key is extended from ${a} to ${a + d} bits. How many times as many keys are there then?`),
      solution: txt(`Jedes Bit verdoppelt: 2 hoch ${d} = ${2 ** d}.`, `Each bit doubles: 2 to the power of ${d} = ${2 ** d}.`),
      photo: 'tresor',
    };
  },
  // 12: Linearität ohne Ersetzen
  (rand) => {
    const key = int(rand, 0, 0xffff);
    const [a, b, c] = [int(rand, 0, 0xffff), int(rand, 0, 0xffff), int(rand, 0, 0xffff)];
    const [ea, eb, ec] = [a, b, c].map((x) => encrypt(x, key, 3, 'nosub')) as [number, number, number];
    const d = a ^ b ^ c;
    return {
      ...typed('hex4', ea ^ eb ^ ec),
      figure: { kind: 'table', head: [txt('Klartext', 'plaintext'), txt('Geheimblock', 'secret block')], rows: [[`a = ${hex4(a)}`, hex4(ea)], [`b = ${hex4(b)}`, hex4(eb)], [`c = ${hex4(c)}`, hex4(ec)], [`d = a⊕b⊕c = ${hex4(d)}`, '?']] },
      question: txt('Bei diesem Lernmodell wurde das Ersetzen weggelassen. Welcher Geheimblock gehört zu d?', 'In this learning model the substitution has been left out. Which secret block belongs to d?'),
      solution: txt(`Ohne Ersetzen gilt E(d) = E(a) ⊕ E(b) ⊕ E(c) = ${hex4(ea ^ eb ^ ec)}. Deshalb braucht man das Ersetzen.`, `Without substitution E(d) = E(a) ⊕ E(b) ⊕ E(c) = ${hex4(ea ^ eb ^ ec)}. That is why substitution is needed.`),
      photo: 'uhr',
    };
  },
];

export function makeTask(n: number): Task {
  const nr = Math.max(1, Math.min(999, Math.round(n) || 1));
  const kind = (nr - 1) % TASK_COUNT;
  const rand = seededRandom(7919 * nr + 76);
  return { n: nr, kind: kind + 1, level: kind < 6 ? 'basic' : 'advanced', ...KINDS[kind]!(rand, Math.floor((nr - 1) / TASK_COUNT)) };
}

export type Verdict = 'ok' | 'wrong' | 'invalid';

/** Muster mit Gruppe 1 = Ziffern (ohne die Vorsätze 0x bzw. 0b) und Zahlenbasis. */
const PATTERN: Record<Exclude<Format, 'choice'>, [RegExp, number]> = {
  hex4: [/^(?:0X)?([0-9A-F]{4})$/, 16],
  hex1: [/^(?:0X)?([0-9A-F])$/, 16],
  bits4: [/^(?:0B)?([01]{4})$/, 2],
  int: [/^(\d{1,3}(?:[.,]?\d{3})*)$/, 10],
};

export function checkTask(task: Task, input: string): Verdict {
  input = joinThousands(input, task.answer);
  const s = input.replace(/\s/g, '').toUpperCase();
  if (task.format === 'choice') {
    const i = /^\d$/.test(s) ? Number(s) - 1 : -1;
    if (i < 0 || i >= task.options!.length) return 'invalid';
    return i === task.answer ? 'ok' : 'wrong';
  }
  const [pattern, base] = PATTERN[task.format];
  const digits = pattern.exec(s)?.[1];
  if (digits === undefined) return 'invalid';
  return parseInt(digits.replace(/[.,]/g, ''), base) === task.answer ? 'ok' : 'wrong';
}

/** Die richtige Antwort so, wie man sie eintragen würde. */
export function answerText(task: Task): string {
  if (task.format === 'choice') return String(task.answer + 1);
  if (task.format === 'hex4') return hex4(task.answer);
  if (task.format === 'hex1') return hex1(task.answer);
  if (task.format === 'bits4') return bits4(task.answer);
  return String(task.answer);
}
