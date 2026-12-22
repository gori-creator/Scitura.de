/**
 * Übersetzer: Assemblertext → Speicherinhalt. Eine Zeile ergibt höchstens eine
 * Zelle: `[marke:] BEFEHL [operand] [; bemerkung]`, dazu `DAT zahl`. Ohne
 * Zeilenumbruch trennt `/` die Zeilen (für einzeilige Eingabefelder und Links).
 */
import { CELLS, encode, findOp, MAX_NUMBER, MAX_VALUE, MIN_NUMBER, OP_NAMES, toWord, type OperandKind, type OpName } from './isa';

export type AsmErrorCode = 'empty' | 'op' | 'missing' | 'extra' | 'number' | 'range' | 'label' | 'duplicate' | 'value' | 'name' | 'full';
export interface AsmError {
  code: AsmErrorCode;
  /** Zeile ab 0. */
  line: number;
  found: string;
}

export interface AsmLine {
  line: number;
  /** Zelle, in der die Zeile landet; `null` bei leeren Zeilen und Marken ohne Befehl. */
  address: number | null;
  label: string | null;
  op: OpName | 'DAT' | null;
  /** Operand, wie er im Text steht („#5“, „summe“, „14“). */
  operand: string;
  comment: string;
}
export interface Program {
  lines: AsmLine[];
  /** Alle Speicherzellen als Bitmuster. */
  memory: number[];
  /** Zahl der belegten Zellen. */
  size: number;
  /** Marken (klein geschrieben) → Adresse. */
  labels: Record<string, number>;
}

export const splitSource = (source: string): string[] => source.split(source.includes('\n') ? '\n' : '/').map((s) => s.trim());
const isOp = (s: string): s is OpName => (OP_NAMES as readonly string[]).includes(s);
const NAME = /^\p{L}[\p{L}\d_]*$/u;

/** Eine Zeile in Marke, Befehl, Operand und Bemerkung zerlegen; prüft nur die Form. */
export function parseLine(source: string, line: number): AsmLine | AsmError {
  const semi = source.indexOf(';');
  const comment = semi < 0 ? '' : source.slice(semi + 1).trim();
  let rest = (semi < 0 ? source : source.slice(0, semi)).trim();
  let label: string | null = null;
  const colon = rest.indexOf(':');
  if (colon >= 0) {
    label = rest.slice(0, colon).trim();
    rest = rest.slice(colon + 1).trim();
    if (!NAME.test(label) || isOp(label.toUpperCase()) || label.toUpperCase() === 'DAT') return { code: 'name', line, found: label };
  }
  if (!rest) return { line, address: null, label, op: null, operand: '', comment };
  // „LOAD # 5“ und „LOAD #5“ sind dasselbe
  const words = rest.replace(/#\s+/g, '#').split(/\s+/);
  const op = words[0]!.toUpperCase();
  if (!isOp(op) && op !== 'DAT') return { code: 'op', line, found: words[0]! };
  const operand = words[1] ?? '';
  if (words.length > 2) return { code: 'extra', line, found: words[2]! };
  const bare = op === 'IN' || op === 'OUT' || op === 'HALT';
  if (bare && operand) return { code: 'extra', line, found: operand };
  if (!bare && op !== 'DAT' && !operand) return { code: 'missing', line, found: op };
  return { line, address: null, label, op, operand, comment };
}

/** Ganze Zahl; das lange Minuszeichen gilt auch. */
function integer(s: string): number | null {
  const t = s.replace(/^−/, '-');
  return /^-?\d{1,6}$/.test(t) ? Number(t) : null;
}

export function assemble(source: string): Program | { error: AsmError } {
  const lines: AsmLine[] = [];
  // Ohne Prototyp: Sonst gälte eine Marke „constructor“ schon als vergeben
  const labels: Record<string, number> = Object.create(null) as Record<string, number>;
  let size = 0;
  for (const [i, s] of splitSource(source).entries()) {
    const l = parseLine(s, i);
    if ('code' in l) return { error: l };
    if (l.label !== null) {
      const key = l.label.toLowerCase();
      if (key in labels) return { error: { code: 'duplicate', line: i, found: l.label } };
      labels[key] = size;
    }
    if (l.op) {
      if (size >= CELLS) return { error: { code: 'full', line: i, found: l.op } };
      l.address = size++;
    }
    lines.push(l);
  }
  if (size === 0) return { error: { code: 'empty', line: 0, found: '' } };

  const memory = new Array<number>(CELLS).fill(0);
  for (const l of lines) {
    if (!l.op || l.address === null) continue;
    const fail = (code: AsmErrorCode, found = l.operand): { error: AsmError } => ({ error: { code, line: l.line, found } });
    if (l.op === 'DAT') {
      const n = l.operand === '' ? 0 : integer(l.operand);
      if (n === null) return fail('number');
      if (n < MIN_NUMBER || n > MAX_NUMBER) return fail('range');
      memory[l.address] = toWord(n);
      continue;
    }
    const value = l.operand.startsWith('#');
    const kind: OperandKind = l.operand === '' ? 'none' : value ? 'value' : 'address';
    const def = findOp(l.op, kind);
    // „STORE #5“ oder „JMP #5“: Eine Zahl ist kein Ziel
    if (!def) return fail('value');
    let n = 0;
    if (kind !== 'none') {
      const raw = value ? l.operand.slice(1) : l.operand;
      const num = integer(raw);
      if (num !== null) n = num;
      else if (value || !NAME.test(raw)) return fail('number');
      else if (raw.toLowerCase() in labels) n = labels[raw.toLowerCase()]!;
      else return fail('label');
      if (n < 0 || n > (value ? MAX_VALUE : CELLS - 1)) return fail('range');
    }
    memory[l.address] = encode(def, n);
  }
  return { lines, memory, size, labels };
}

/** Zeile wieder als Text („schleife: SUB #1“). */
export const lineText = (l: Pick<AsmLine, 'label' | 'op' | 'operand'>): string => [l.label === null ? '' : `${l.label}:`, l.op ?? '', l.operand].filter(Boolean).join(' ');
