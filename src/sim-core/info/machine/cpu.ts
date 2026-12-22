/**
 * Rechenablauf des Von-Neumann-Rechners. Jeder Befehlszyklus besteht aus
 * Teilschritten (Holen, Dekodieren, Ausführen); jeder Teilschritt nennt, was
 * von wo nach wo wandert und über welchen Teil des Busses.
 */
import { CELLS, decode, isJump, toNumber, toWord, type Decoded } from './isa';

export type StopReason = 'halt' | 'opcode' | 'address' | 'end' | 'input';

export interface MachineState {
  /** Befehlszähler. */
  pc: number;
  /** Befehlsregister (Bitmuster). */
  ir: number;
  /** Akkumulator (Zahl mit Vorzeichen). */
  acc: number;
  memory: readonly number[];
  input: readonly number[];
  /** Zahl der schon gelesenen Eingaben. */
  read: number;
  output: readonly number[];
  /** Letzte Rechnung lief über. */
  overflow: boolean;
  stop: StopReason | null;
}

export type Phase = 'fetch' | 'decode' | 'execute';
export type Part = 'pc' | 'ir' | 'control' | 'acc' | 'alu' | 'memory' | 'io';
export type Way = 'address' | 'data' | 'inner';
export type MicroKind = 'address' | 'instruction' | 'count' | 'decode' | 'operandAddress' | 'read' | 'write' | 'immediate' | 'calc' | 'jump' | 'noJump' | 'input' | 'output' | 'halt' | 'fault';

export interface MicroStep {
  phase: Phase;
  kind: MicroKind;
  from: Part;
  to: Part;
  way: Way;
  /** Was unterwegs ist: Adresse, Bitmuster oder Zahl. */
  value: number;
  /** Beteiligte Zelle. */
  cell: number | null;
  before: MachineState;
  after: MachineState;
}
export interface Cycle {
  /** Adresse des Befehls. */
  at: number;
  instruction: Decoded;
  steps: MicroStep[];
  before: MachineState;
  after: MachineState;
}

export function startState(memory: readonly number[], input: readonly number[] = []): MachineState {
  return { pc: 0, ir: 0, acc: 0, memory: [...memory], input: [...input], read: 0, output: [], overflow: false, stop: null };
}

/** Ein ganzer Befehlszyklus. Läuft nicht, wenn der Rechner schon steht. */
export function runCycle(start: MachineState): Cycle {
  if (start.stop) throw new Error('Der Rechner steht');
  const steps: MicroStep[] = [];
  let s = start;
  const step = (phase: Phase, kind: MicroKind, from: Part, to: Part, way: Way, value: number, cell: number | null, change: Partial<MachineState> = {}) => {
    const after = { ...s, ...change };
    steps.push({ phase, kind, from, to, way, value, cell, before: s, after });
    s = after;
  };
  const at = start.pc;
  const done = (instruction: Decoded): Cycle => ({ at, instruction, steps, before: start, after: s });
  // Hinter der letzten Zelle gibt es nichts mehr zu holen
  if (at >= CELLS) {
    step('fetch', 'fault', 'pc', 'memory', 'address', at, null, { stop: 'end' });
    return done({ def: null, operand: 0 });
  }
  const word = start.memory[at]!;
  step('fetch', 'address', 'pc', 'memory', 'address', at, at);
  step('fetch', 'instruction', 'memory', 'ir', 'data', word, at, { ir: word });
  step('fetch', 'count', 'pc', 'pc', 'inner', at + 1, null, { pc: at + 1 });
  const ins = decode(word);
  const { def, operand } = ins;
  step('decode', def ? 'decode' : 'fault', 'ir', 'control', 'inner', word, null, def ? {} : { stop: 'opcode' });
  if (!def) return done(ins);
  if (def.operand === 'address' && operand >= CELLS) {
    step('execute', 'fault', 'ir', 'memory', 'address', operand, null, { stop: 'address' });
    return done(ins);
  }
  if (isJump(def.op)) {
    const go = def.op === 'JMP' || (def.op === 'JZ' ? s.acc === 0 : s.acc < 0);
    if (go) step('execute', 'jump', 'ir', 'pc', 'inner', operand, operand, { pc: operand });
    else step('execute', 'noJump', 'acc', 'control', 'inner', s.acc, null);
    return done(ins);
  }
  switch (def.op) {
    case 'HALT':
      step('execute', 'halt', 'control', 'control', 'inner', 0, null, { stop: 'halt' });
      break;
    case 'IN':
      if (s.read >= s.input.length) step('execute', 'fault', 'io', 'acc', 'data', 0, null, { stop: 'input' });
      else {
        const x = toNumber(toWord(s.input[s.read]!));
        step('execute', 'input', 'io', 'acc', 'data', x, null, { acc: x, read: s.read + 1 });
      }
      break;
    case 'OUT':
      step('execute', 'output', 'acc', 'io', 'data', s.acc, null, { output: [...s.output, s.acc] });
      break;
    case 'STORE': {
      step('execute', 'operandAddress', 'ir', 'memory', 'address', operand, operand);
      const memory = [...s.memory];
      memory[operand] = toWord(s.acc);
      step('execute', 'write', 'acc', 'memory', 'data', s.acc, operand, { memory });
      break;
    }
    default: {
      // LOAD, ADD, SUB: Der Wert kommt aus dem Speicher oder steht im Befehl
      let x = operand;
      const target: Part = def.op === 'LOAD' ? 'acc' : 'alu';
      if (def.operand === 'address') {
        x = toNumber(s.memory[operand]!);
        step('execute', 'operandAddress', 'ir', 'memory', 'address', operand, operand);
        step('execute', 'read', 'memory', target, 'data', x, operand, def.op === 'LOAD' ? { acc: x } : {});
      } else step('execute', 'immediate', 'ir', target, 'inner', x, null, def.op === 'LOAD' ? { acc: x } : {});
      if (def.op !== 'LOAD') {
        const exact = def.op === 'ADD' ? s.acc + x : s.acc - x;
        const acc = toNumber(toWord(exact));
        step('execute', 'calc', 'alu', 'acc', 'inner', acc, null, { acc, overflow: acc !== exact });
      }
    }
  }
  return done(ins);
}

/** Führt Befehle aus, bis der Rechner hält oder `limit` erreicht ist (Endlosschleife). */
export function runMachine(start: MachineState, limit = 500): { cycles: Cycle[]; end: MachineState } {
  const cycles: Cycle[] = [];
  let s = start;
  while (!s.stop && cycles.length < limit) {
    const c = runCycle(s);
    cycles.push(c);
    s = c.after;
  }
  return { cycles, end: s };
}

/** Zugriffe auf den Speicher in einem Zyklus: Befehl holen und Daten lesen oder schreiben. */
export function busUse(c: Cycle): { fetch: number; data: number } {
  return { fetch: c.steps.some((s) => s.kind === 'instruction') ? 1 : 0, data: c.steps.filter((s) => s.kind === 'read' || s.kind === 'write').length };
}
