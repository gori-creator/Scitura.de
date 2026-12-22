/** Informatik-Kern: Modellrechner (Befehlssatz, Übersetzer, Befehlszyklus, Zeitleiste). */
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import {
  asmLineText,
  assemble,
  busUse,
  CELLS,
  decodeWord,
  disassemble,
  encodeWord,
  findOp,
  isJump,
  MAX_NUMBER,
  MIN_NUMBER,
  OP_DEFS,
  OP_NAMES,
  parseAsmLine,
  runCycle,
  runMachine,
  splitAsm,
  startState,
  timeline,
  toNumber,
  toWord,
  wordBits,
  wordHex,
  WORD_SIZE,
  type AsmErrorCode,
  type MachineState,
} from '../src/sim-core/info';

const load = (source: string) => {
  const p = assemble(source);
  if ('error' in p) throw new Error(`${p.error.code} in Zeile ${p.error.line + 1}`);
  return p;
};
const run = (source: string, input: number[] = [], limit = 500) => runMachine(startState(load(source).memory, input), limit);

/**
 * Zweiter, unabhängig geschriebener Rechner: nur Endzustand, direkt auf den
 * Dezimalwerten der Wörter, ohne Teilschritte und ohne den Kern.
 */
function simple(memory: number[], input: number[], limit: number) {
  const m = [...memory];
  const out: number[] = [];
  let [pc, acc, at, n] = [0, 0, 0, 0];
  const signed = (w: number) => (w >= 2048 ? w - 4096 : w);
  const wrap = (x: number) => ((((x + 2048) % 4096) + 4096) % 4096) - 2048;
  while (n++ < limit) {
    if (pc > 31) return { stop: 'end', acc, pc, m, out };
    const w = m[pc++]!;
    const code = Math.floor(w / 256);
    const x = w - code * 256;
    if (code > 12) return { stop: 'opcode', acc, pc, m, out };
    if ([1, 3, 4, 6, 8, 9, 10].includes(code) && x > 31) return { stop: 'address', acc, pc, m, out };
    if (code === 0) return { stop: 'halt', acc, pc, m, out };
    if (code === 1) acc = signed(m[x]!);
    if (code === 2) acc = x;
    if (code === 3) m[x] = acc < 0 ? acc + 4096 : acc;
    if (code === 4) acc = wrap(acc + signed(m[x]!));
    if (code === 5) acc = wrap(acc + x);
    if (code === 6) acc = wrap(acc - signed(m[x]!));
    if (code === 7) acc = wrap(acc - x);
    if (code === 8 || (code === 9 && acc === 0) || (code === 10 && acc < 0)) pc = x;
    if (code === 11) {
      if (at >= input.length) return { stop: 'input', acc, pc, m, out };
      acc = input[at++]!;
    }
    if (code === 12) out.push(acc);
  }
  return { stop: null, acc, pc, m, out };
}

describe('Befehlssatz', () => {
  it('kennt zu jedem Code genau einen Befehl und findet ihn wieder', () => {
    OP_DEFS.forEach((d, i) => {
      expect(d.code).toBe(i);
      expect(findOp(d.op, d.operand)).toBe(d);
    });
    expect(new Set(OP_DEFS.map((d) => d.op))).toEqual(new Set(OP_NAMES));
    expect(findOp('STORE', 'value')).toBeNull();
    expect(OP_NAMES.filter(isJump)).toEqual(['JMP', 'JZ', 'JN']);
  });
  it('kodiert und dekodiert ohne Verlust', () => {
    for (const d of OP_DEFS)
      for (const x of [0, 1, 31, 200, 255]) {
        const w = encodeWord(d, x);
        expect(decodeWord(w)).toEqual({ def: d, operand: x });
      }
  });
  it('rechnet zwischen Bitmuster und Zahl um (Zweierkomplement)', () => {
    for (let w = 0; w < WORD_SIZE; w++) expect(toWord(toNumber(w))).toBe(w);
    expect([toNumber(2047), toNumber(2048), toNumber(4095)]).toEqual([2047, -2048, -1]);
    expect([MIN_NUMBER, MAX_NUMBER]).toEqual([-2048, 2047]);
  });
  it('LOAD 14 ist 10E, 0001 0000 1110 und 270 (Prüfwert)', () => {
    const w = load('LOAD 14').memory[0]!;
    expect([w, wordHex(w), wordBits(w), disassemble(w)]).toEqual([270, '10E', '0001 0000 1110', 'LOAD 14']);
  });
  it('liest unbekannte Codes nicht als Befehl', () => {
    for (const code of [13, 14, 15]) expect(disassemble(code * 256)).toBeNull();
    expect(disassemble(0)).toBe('HALT');
    expect(disassemble(0x505)).toBe('ADD #5');
  });
});

describe('Übersetzer', () => {
  it('trennt an Schrägstrichen oder Zeilen und nimmt Bemerkungen an', () => {
    expect(splitAsm('LOAD #1 / OUT')).toEqual(['LOAD #1', 'OUT']);
    expect(load('LOAD #1 ; a / b\nOUT').memory.slice(0, 2)).toEqual([0x201, 0xc00]);
    expect(load('load #1 / Out').memory.slice(0, 2)).toEqual([0x201, 0xc00]);
  });
  it('löst Marken auf, auch solche weiter hinten, ohne auf Groß- und Kleinschreibung zu achten', () => {
    const p = load('JMP Ende / a: DAT −5 / ende: LOAD A');
    expect(p.memory.slice(0, 3)).toEqual([0x802, 4091, 0x101]);
    expect({ ...p.labels }).toEqual({ a: 1, ende: 2 });
    expect(p.size).toBe(3);
  });
  it('nimmt auch Marken, die JavaScript selbst kennt', () => {
    expect(load('JMP constructor / constructor: HALT').memory[0]).toBe(0x801);
    const e = assemble('JMP toString / HALT');
    expect('error' in e && e.error.code).toBe('label');
  });
  it('nennt zu jedem Fehler Art, Zeile und Fundstelle', () => {
    const cases: [string, AsmErrorCode, number][] = [
      ['', 'empty', 0],
      ['LOAD #1 / LOD 5', 'op', 1],
      ['LOAD', 'missing', 0],
      ['OUT / OUT 5', 'extra', 1],
      ['LOAD 5 6', 'extra', 0],
      ['LOAD #x', 'number', 0],
      ['DAT x', 'number', 0],
      ['LOAD 32', 'range', 0],
      ['LOAD #256', 'range', 0],
      ['HALT / DAT 2048', 'range', 1],
      ['OUT / JMP weg', 'label', 1],
      ['a: OUT / A: OUT', 'duplicate', 1],
      ['OUT / STORE #5', 'value', 1],
      ['JMP #3', 'value', 0],
      ['load: OUT', 'name', 0],
      [Array.from({ length: 33 }, () => 'OUT').join(' / '), 'full', 32],
    ];
    for (const [s, code, line] of cases) {
      const p = assemble(s);
      expect('error' in p, s).toBe(true);
      if ('error' in p) expect([p.error.code, p.error.line], s).toEqual([code, line]);
    }
  });
  it('schreibt jeden Befehl so zurück, dass er wieder gleich übersetzt wird', () => {
    for (const d of OP_DEFS) {
      const w = encodeWord(d, d.operand === 'none' ? 0 : 7);
      expect(load(disassemble(w)!).memory[0]).toBe(w);
    }
    const l = parseAsmLine('  schleife :  SUB   #1 ', 0);
    if ('code' in l) throw new Error(l.code);
    expect(asmLineText(l)).toBe('schleife: SUB #1');
  });
});

describe('Befehlszyklus', () => {
  it('führt LOAD aus dem Speicher in sechs Teilschritten aus', () => {
    const c = runCycle(startState(load('LOAD 3 / HALT / HALT / DAT 9').memory));
    expect(c.steps.map((s) => `${s.phase}:${s.kind}`)).toEqual(['fetch:address', 'fetch:instruction', 'fetch:count', 'decode:decode', 'execute:operandAddress', 'execute:read']);
    expect(c.after).toMatchObject({ pc: 1, acc: 9, ir: 0x103 });
    // Laden ist Kopieren: Der Speicher bleibt gleich
    expect(c.after.memory).toEqual(c.before.memory);
  });
  it('greift bei LOAD #3 nicht auf Daten zu', () => {
    const c = runCycle(startState(load('LOAD #3').memory));
    expect(busUse(c)).toEqual({ fetch: 1, data: 0 });
    expect(c.after.acc).toBe(3);
  });
  it('springt nur, wenn die Bedingung stimmt', () => {
    const pc = (acc: number, op: string) => runCycle({ ...startState(load(`${op} 9`).memory), acc }).after.pc;
    expect([pc(0, 'JZ'), pc(1, 'JZ'), pc(-1, 'JZ')]).toEqual([9, 1, 1]);
    expect([pc(0, 'JN'), pc(1, 'JN'), pc(-1, 'JN')]).toEqual([1, 1, 9]);
    expect([pc(0, 'JMP'), pc(-7, 'JMP')]).toEqual([9, 9]);
  });
  it('läuft beim Überlauf im Kreis weiter und merkt es sich', () => {
    expect(run('LOAD a / ADD #1 / OUT / HALT / a: DAT 2047').end.output).toEqual([-2048]);
    expect(run('LOAD a / SUB #1 / OUT / HALT / a: DAT -2048').end.output).toEqual([2047]);
    expect(run('LOAD a / ADD #1 / HALT / a: DAT 2047').end.overflow).toBe(true);
    expect(run('LOAD a / ADD #0 / HALT / a: DAT 2047').end.overflow).toBe(false);
  });
  it('hält mit dem richtigen Grund an', () => {
    expect(run('HALT').end.stop).toBe('halt');
    expect(run('IN / HALT').end.stop).toBe('input');
    expect(run('DAT -1').end.stop).toBe('opcode');
    expect(run('DAT 300').end.stop).toBe('address');
    expect(run(Array.from({ length: 32 }, () => 'OUT').join(' / ')).end.stop).toBe('end');
    expect(run('a: JMP a', [], 20).end.stop).toBeNull();
    expect(() => runCycle(run('HALT').end)).toThrow();
  });
});

describe('Zufällige Speicherinhalte', () => {
  const rand = seededRandom(4711);
  const int = (n: number) => Math.floor(rand() * n);
  /** Speicher mit überwiegend sinnvollen Befehlen, damit die Läufe nicht sofort enden. */
  const memory = () =>
    Array.from({ length: CELLS }, () => {
      const kind = rand();
      if (kind < 0.12) return int(WORD_SIZE);
      const d = OP_DEFS[1 + int(OP_DEFS.length - 1)]!;
      return encodeWord(d, d.operand === 'none' ? 0 : d.operand === 'address' ? int(CELLS) : int(256));
    });
  const machines = Array.from({ length: 400 }, () => ({ m: memory(), input: Array.from({ length: 4 }, () => int(200) - 100) }));

  it('stimmen mit einem unabhängig geschriebenen Rechner überein', () => {
    const reasons = new Set<unknown>();
    for (const { m, input } of machines) {
      const { end } = runMachine(startState(m, input), 80);
      const want = simple(m, input, 80);
      expect([end.stop, end.acc, end.pc, end.output, end.memory]).toEqual([want.stop, want.acc, want.pc, want.out, want.m]);
      reasons.add(end.stop);
    }
    expect(reasons.size).toBeGreaterThanOrEqual(4);
  });
  it('ergeben lückenlose Teilschritte und lassen alte Zustände unverändert', () => {
    for (const { m, input } of machines.slice(0, 120)) {
      const start = startState(m, input);
      const copy = JSON.stringify(start);
      let last: MachineState = start;
      for (const c of runMachine(start, 80).cycles) {
        expect(c.before).toBe(last);
        for (const s of c.steps) {
          expect(s.before).toBe(last);
          last = s.after;
        }
        expect(c.after).toBe(last);
        const order = c.steps.map((s) => ['fetch', 'decode', 'execute'].indexOf(s.phase));
        expect(order).toEqual([...order].sort((a, b) => a - b));
      }
      expect(JSON.stringify(start)).toBe(copy);
    }
  });
  it('Zeitleiste: Kein Weg ist doppelt belegt, Harvard ist nie langsamer', () => {
    for (const { m, input } of machines.slice(0, 120)) {
      const { cycles } = runMachine(startState(m, input), 40);
      for (const [mem, work] of [
        [1, 1],
        [3, 1],
        [1, 4],
        [5, 2],
      ] as const) {
        const n = timeline(cycles, 'neumann', mem, work);
        const h = timeline(cycles, 'harvard', mem, work);
        expect(h.total).toBeLessThanOrEqual(n.total);
        for (const [t, ways] of [
          [n, [['fetch', 'data'], ['work']]],
          [h, [['fetch'], ['data'], ['work']]],
        ] as const) {
          expect(t.idle).toBe(t.total - cycles.length * work);
          expect(Math.max(...t.blocks.map((b) => b.to))).toBe(t.total);
          for (const way of ways) {
            const lane = t.blocks.filter((b) => (way as readonly string[]).includes(b.kind)).sort((a, b) => a.from - b.from);
            lane.slice(1).forEach((b, i) => expect(b.from).toBeGreaterThanOrEqual(lane[i]!.to));
          }
          // Reihenfolge je Befehl: holen, Daten, rechnen
          cycles.forEach((_, i) => {
            const own = t.blocks.filter((b) => b.index === i);
            own.slice(1).forEach((b, k) => expect(b.from).toBeGreaterThanOrEqual(own[k]!.to));
          });
        }
      }
    }
  });
});

describe('Zeitleiste', () => {
  it('ein einzelner Befehl dauert auf beiden Wegen gleich lang', () => {
    const { cycles } = run('LOAD 3', [], 1);
    for (const arch of ['neumann', 'harvard'] as const) expect(timeline(cycles, arch, 3, 2)).toMatchObject({ total: 8, idle: 6 });
  });
  it('von Hand gerechnet: zwei Datenbefehle, Speicher 2, Rechnen 1', () => {
    const { cycles } = run('LOAD 5 / ADD 6', [], 2);
    // Von-Neumann: holen 0–2, Daten 2–4, holen 4–6, Daten 6–8, rechnen 8–9
    expect(timeline(cycles, 'neumann', 2, 1).total).toBe(9);
    // Harvard: zweiter Befehl kommt schon 2–4, Daten 5–7, rechnen 7–8
    expect(timeline(cycles, 'harvard', 2, 1).total).toBe(8);
  });
  it('ist leer ohne Befehle', () => {
    expect(timeline([], 'neumann', 2, 1)).toEqual({ blocks: [], total: 0, idle: 0 });
  });
});
