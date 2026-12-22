/**
 * Befehlssatz des Modellrechners: 12-Bit-Zellen, vorn 4 Bit Befehlscode,
 * dahinter 8 Bit Operand. Als Hexadezimalzahl ist die erste Ziffer der Befehl.
 * Eine leere Zelle (0) bedeutet HALT.
 */

export type OpName = 'HALT' | 'LOAD' | 'STORE' | 'ADD' | 'SUB' | 'JMP' | 'JZ' | 'JN' | 'IN' | 'OUT';
/** Was hinter dem Befehl steht: nichts, eine Zellennummer oder eine Zahl mit `#`. */
export type OperandKind = 'none' | 'address' | 'value';

export interface OpDef {
  /** Befehlscode 0 … 12 (vordere 4 Bit). */
  code: number;
  op: OpName;
  operand: OperandKind;
}

export const OP_DEFS: readonly OpDef[] = (
  [
    ['HALT', 'none'],
    ['LOAD', 'address'],
    ['LOAD', 'value'],
    ['STORE', 'address'],
    ['ADD', 'address'],
    ['ADD', 'value'],
    ['SUB', 'address'],
    ['SUB', 'value'],
    ['JMP', 'address'],
    ['JZ', 'address'],
    ['JN', 'address'],
    ['IN', 'none'],
    ['OUT', 'none'],
  ] as const
).map(([op, operand], code) => ({ code, op, operand }));

export const OP_NAMES: readonly OpName[] = ['LOAD', 'STORE', 'ADD', 'SUB', 'JMP', 'JZ', 'JN', 'IN', 'OUT', 'HALT'];
/** Zahl der Speicherzellen (Adressen 0 … 31). */
export const CELLS = 32;
export const WORD_BITS = 12;
export const WORD_SIZE = 1 << WORD_BITS;
/** Größte Zahl, die mit `#` im Befehl selbst Platz hat. */
export const MAX_VALUE = 255;
export const MIN_NUMBER = -WORD_SIZE / 2;
export const MAX_NUMBER = WORD_SIZE / 2 - 1;

export const isJump = (op: OpName): boolean => op === 'JMP' || op === 'JZ' || op === 'JN';

/** Bitmuster einer Zahl (Zweierkomplement, 0 … 4095); zu große Zahlen zählen im Kreis weiter. */
export const toWord = (n: number): number => ((n % WORD_SIZE) + WORD_SIZE) % WORD_SIZE;
/** Zahl mit Vorzeichen zu einem Bitmuster. */
export const toNumber = (word: number): number => (word > MAX_NUMBER ? word - WORD_SIZE : word);
export const wordHex = (word: number): string => word.toString(16).toUpperCase().padStart(3, '0');
/** Bits in Vierergruppen: „0001 0000 1110“. */
export const wordBits = (word: number): string =>
  word
    .toString(2)
    .padStart(WORD_BITS, '0')
    .replace(/(\d{4})(?=\d)/g, '$1 ');

export function findOp(op: OpName, operand: OperandKind): OpDef | null {
  return OP_DEFS.find((d) => d.op === op && d.operand === operand) ?? null;
}
export const encode = (def: OpDef, operand = 0): number => def.code * 256 + operand;

export interface Decoded {
  /** `null`, wenn es den Befehlscode nicht gibt. */
  def: OpDef | null;
  operand: number;
}
export const decode = (word: number): Decoded => ({ def: OP_DEFS[word >> 8] ?? null, operand: word & 255 });

/** Zelle als Befehl gelesen („LOAD 14“) oder `null`, wenn es keiner ist. */
export function disassemble(word: number): string | null {
  const { def, operand } = decode(word);
  if (!def) return null;
  return def.operand === 'none' ? def.op : `${def.op} ${def.operand === 'value' ? '#' : ''}${operand}`;
}
