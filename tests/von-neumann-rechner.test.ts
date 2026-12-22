/** Simulation „Von-Neumann-Rechner und Assembler“: Programme, Bearbeiten, Meldungen, Flaschenhals, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { assemble, CELLS, disassemble, splitAsm } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/von-neumann-rechner';
import {
  busCount,
  dataCells,
  EDIT_OPS,
  insertLine,
  markOf,
  MAX_CYCLES,
  MAX_SOURCE,
  mustRun,
  parseInputs,
  race,
  readCell,
  removeLine,
  runProgram,
  sampleOf,
  SAMPLES,
  setLineOp,
  stateAfter,
  stepOperand,
  toggleHash,
} from '../src/simulations/informatik/von-neumann-rechner/model';
import { PRESETS } from '../src/simulations/informatik/von-neumann-rechner/presets';
import { buildMessage, cycleMessage } from '../src/simulations/informatik/von-neumann-rechner/scene-machine';
import { cellRole, memoryMessage } from '../src/simulations/informatik/von-neumann-rechner/scene-memory';
import { PARTS } from '../src/simulations/informatik/von-neumann-rechner/scene-parts';
import { didText, errorText, programMessage } from '../src/simulations/informatik/von-neumann-rechner/scene-program';
import { judgeText } from '../src/simulations/informatik/von-neumann-rechner/scene-quiz';
import { raceMessage } from '../src/simulations/informatik/von-neumann-rechner/scene-race';
import { STRINGS } from '../src/simulations/informatik/von-neumann-rechner/strings';
import { checkTask, judgeProgram, makeTask, TASK_COUNT, taskFacts } from '../src/simulations/informatik/von-neumann-rechner/tasks';

type Lang = 'de' | 'en';
const LANGS: readonly Lang[] = ['de', 'en'];
/** Textzugriff wie in der Simulation; unbekannte Schlüssel und offene Platzhalter fallen auf. */
const view = (lang: Lang) => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    if (s === undefined) throw new Error(`Text „${key}“ fehlt (${lang})`);
    return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
  },
});
const clean = (s: string) => {
  expect(s).not.toMatch(/\{\w+\}|undefined|NaN/);
  expect(s.length).toBeGreaterThan(2);
};
const outputOf = (source: string, input: number[] = []) => [...mustRun(source, input).end.output];

describe('Beispielprogramme', () => {
  it('liefern die Prüfwerte in beiden Sprachen', () => {
    const want: Record<string, number[]> = { p1: [40], p2: [5, 4, 3, 2, 1], p3: [23], p4: [15], p5: [42], p6: [1282], p7: [3, 8, 5], p8: [-2048] };
    for (const s of SAMPLES)
      for (const l of LANGS) {
        const r = mustRun(s.source[l], s.input);
        expect(r.end.output, s.id).toEqual(want[s.id]);
        expect(r.end.stop, s.id).toBe('halt');
        expect(s.source[l].length).toBeLessThanOrEqual(MAX_SOURCE);
      }
  });
  it('die englischen Programme sind bis auf die Marken gleich', () => {
    for (const s of SAMPLES) {
      expect(mustRun(s.source.en, s.input).start.memory).toEqual(mustRun(s.source.de, s.input).start.memory);
      expect(s.source.en).not.toMatch(/schleife|ende|summe|zahl|liste|produkt|gross|lies/i);
    }
  });
  it('p3 findet immer die größere Zahl', () => {
    const { source } = sampleOf('p3');
    for (const [a, b] of [
      [1, 2],
      [2, 1],
      [5, 5],
      [-3, -8],
      [0, -1],
    ] as const)
      expect(outputOf(source.de, [a, b])).toEqual([Math.max(a, b)]);
  });
  it('p6 führt eine Zahl als Befehl aus, p7 ändert den eigenen Code', () => {
    const p6 = mustRun(sampleOf('p6').source.de);
    expect(p6.cycles.map((c) => c.at)).toContain(3);
    expect(cellRole(p6, 3)).toBe('data');
    const p7 = mustRun(sampleOf('p7').source.de);
    expect(disassemble(p7.start.memory[0]!)).toBe('LOAD 8');
    expect(disassemble(p7.end.memory[0]!)).toBe('LOAD 11');
    expect(cellRole(p7, 0)).toBe('code');
  });
  it('erkennt Endlosschleifen und behält Fehler', () => {
    const r = mustRun('a: JMP a');
    expect([r.endless, r.cycles.length]).toEqual([true, MAX_CYCLES]);
    expect('error' in runProgram('LOD 1', [])).toBe(true);
    expect(() => mustRun('LOD 1')).toThrow();
    expect(sampleOf('gibt es nicht').id).toBe('p1');
  });
  it('liest Eingaben nachsichtig', () => {
    expect(parseInputs('23, 17')).toEqual([23, 17]);
    expect(parseInputs('−4;5 x 6')).toEqual([-4, 5, 6]);
    expect(parseInputs('12345, -9999')).toEqual([2047, -2048]);
    expect(parseInputs('')).toEqual([]);
  });
  it('nennt Datenzellen und Marken', () => {
    const r = mustRun(sampleOf('p1').source.de);
    expect(dataCells(r)).toEqual([5, 6, 7]);
    expect([markOf(r, 5), markOf(r, 0)]).toEqual(['a', '']);
    expect(dataCells(mustRun('LOAD #1 / STORE 20 / HALT'))).toEqual([20]);
    expect(stateAfter(r, 0)).toBe(r.start);
    expect(stateAfter(r, 99)).toBe(r.end);
  });
});

describe('Zeilen bearbeiten', () => {
  const src = 'LOAD a / ADD #1 / OUT / HALT / a: DAT 5';
  it('tauscht Befehle und behält passende Operanden', () => {
    expect(setLineOp(src, 0, 'STORE')).toBe('STORE a / ADD #1 / OUT / HALT / a: DAT 5');
    expect(setLineOp(src, 1, 'SUB')).toContain('/ SUB #1 /');
    expect(setLineOp(src, 1, 'STORE')).toContain('/ STORE 0 /');
    expect(setLineOp(src, 1, 'IN')).toContain('/ IN /');
    expect(setLineOp(src, 2, 'LOAD')).toContain('/ LOAD #1 /');
    expect(setLineOp('DAT 1281', 0, 'LOAD')).toBe('LOAD 31');
    expect(setLineOp('DAT -5', 0, 'ADD')).toBe('ADD 0');
    expect(setLineOp(src, 4, 'HALT')).toMatch(/a: HALT$/);
  });
  it('schaltet # um und zählt Operanden weiter', () => {
    expect(toggleHash(src, 1)).toContain('/ ADD 1 /');
    expect(toggleHash('LOAD #200', 0)).toBe('LOAD 31');
    expect(toggleHash(src, 2)).toBe(src);
    expect(stepOperand(src, 1, 1)).toContain('ADD #2');
    expect(stepOperand('ADD #0', 0, -1)).toBe('ADD #0');
    expect(stepOperand('LOAD 31', 0, 1)).toBe('LOAD 31');
    expect(stepOperand('DAT -2048', 0, -1)).toBe('DAT -2048');
    expect(stepOperand('a: JMP a / b: OUT', 0, 1)).toBe('a: JMP b / b: OUT');
    expect(stepOperand('a: JMP a / b: OUT', 0, -1)).toBe('a: JMP b / b: OUT');
  });
  it('fügt Zeilen ein und löscht sie, die Marke bleibt erhalten', () => {
    expect(insertLine('LOAD #1 / HALT', 0)).toBe('LOAD #1 / OUT / HALT');
    expect(removeLine('a: OUT / HALT / JMP a', 0)).toBe('a: HALT / JMP a');
    expect(removeLine('OUT', 0)).toBe('OUT');
    const full = Array.from({ length: CELLS }, () => 'OUT').join(' / ');
    expect(insertLine(full, 3)).toBe(full);
  });
  it('jede Taste auf jeder Zeile jedes Beispiels ergibt ein übersetzbares Programm', () => {
    for (const s of SAMPLES)
      splitAsm(s.source.de).forEach((_, i) => {
        const all = [...EDIT_OPS.map((o) => setLineOp(s.source.de, i, o)), toggleHash(s.source.de, i), stepOperand(s.source.de, i, 1), stepOperand(s.source.de, i, -1), insertLine(s.source.de, i)];
        for (const t of all) expect('error' in assemble(t), `${s.id} Zeile ${i + 1}: ${t}`).toBe(false);
      });
  });
});

describe('Speicherzellen und Flaschenhals', () => {
  it('liest eine Zelle auf vier Arten (Prüfwert LOAD 14)', () => {
    expect(readCell(270)).toMatchObject({ number: 270, hex: '10E', bits: '0001 0000 1110', instruction: 'LOAD 14', code: 1, operand: 14 });
    expect(readCell(4095)).toMatchObject({ number: -1, instruction: null });
  });
  it('zählt Buszugriffe', () => {
    expect(busCount(mustRun('LOAD 5 / ADD #1 / STORE 5 / HALT').cycles)).toEqual({ fetch: 4, data: 2 });
  });
  it('Harvard hilft nur, wenn der Speicher bremst', () => {
    const { cycles } = mustRun(sampleOf('p4').source.de);
    const slow = race(cycles, 4, 1);
    expect([slow.neumann.total, slow.harvard.total]).toEqual([282, 204]);
    const fast = race(cycles, 1, 2);
    expect([fast.neumann.total, fast.harvard.total]).toEqual([120, 120]);
    expect(fast.saved).toBe(0);
  });
  it('doppelt so schnelles Rechnen macht das Programm nicht doppelt so schnell', () => {
    for (const s of SAMPLES) {
      const { cycles } = mustRun(s.source.de, s.input);
      for (const m of [1, 3, 6]) expect(race(cycles, m, 1).neumann.total * 2).toBeGreaterThan(race(cycles, m, 2).neumann.total);
    }
  });
});

describe('Meldungen', () => {
  it('haben in beiden Sprachen dieselben Schlüssel und Platzhalter', () => {
    const [de, en] = [STRINGS.de as Record<string, string>, STRINGS.en as Record<string, string>];
    expect(Object.keys(en)).toEqual(Object.keys(de));
    const marks = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort();
    for (const k of Object.keys(de)) expect(marks(en[k]!), k).toEqual(marks(de[k]!));
  });
  it('lösen bei jedem Schritt jedes Beispiels alle Platzhalter auf', () => {
    for (const lang of LANGS) {
      const v = view(lang);
      const own = ['DAT -1', 'DAT 300', 'IN / HALT', 'a: JMP a', 'LOAD #1 / SUB #2 / JN 4 / OUT / JZ 0 / SUB 0 / HALT', Array.from({ length: 32 }, () => 'OUT').join(' / ')];
      for (const [source, input] of [...SAMPLES.map((s) => [s.source[lang], s.input] as const), ...own.map((s) => [s, []] as const)]) {
        const run = mustRun(source, input);
        run.micro.forEach((_, i) => clean(cycleMessage(v, run, { step: i + 1, t: 1, form: 'befehl', hidden: false }).text));
        run.cycles.forEach((c, i) => {
          clean(didText(v, run, c));
          clean(programMessage(v, { source, run, done: i, edit: false, line: 0, hidden: false }).text);
        });
        clean(programMessage(v, { source, run, done: run.cycles.length, edit: false, line: 0, hidden: false }).text);
        for (let cell = 0; cell < CELLS; cell++) for (const after of [false, true]) clean(memoryMessage(v, run, { cell, after, form: 'befehl', hidden: false }).text);
        for (const memory of [1, 3, 6]) for (const work of [1, 6]) clean(raceMessage(v, run, { memory, work, hidden: false }).text);
      }
    }
  });
  it('sagen, was rechnet und was springt', () => {
    const v = view('de');
    const run = mustRun('LOAD #7 / SUB #7 / JZ 4 / OUT / HALT');
    expect(didText(v, run, run.cycles[1]!)).toBe('SUB #7: 7 − 7 = 0.');
    expect(didText(v, run, run.cycles[2]!)).toContain('Sprung zu Zelle 4');
    const p8 = mustRun(sampleOf('p8').source.de);
    expect(didText(v, p8, p8.cycles[1]!)).toContain('Überlauf');
    const p1 = mustRun(sampleOf('p1').source.de);
    // Der Akkumulator addiert den Wert aus der Zelle, nicht die Adresse
    expect(cycleMessage(v, p1, { step: 13, t: 1, form: 'befehl', hidden: false }).text).toContain('23 + 17 = 40');
  });
  it('erklären jedes Teil und jeden Fehler', () => {
    for (const lang of LANGS) {
      const v = view(lang);
      for (const part of PARTS) {
        clean(buildMessage(v, { part, form: 'befehl', hidden: false }).text);
        clean(v.tr(`t_${part}`));
        clean(v.tr(`p_${part}`));
      }
      for (const s of ['', 'LOD', 'LOAD', 'OUT 5', 'LOAD #x', 'LOAD 99', 'JMP weg', 'a: OUT / a: OUT', 'STORE #5', 'load: OUT', Array.from({ length: 33 }, () => 'OUT').join(' / ')]) {
        const p = assemble(s);
        if (!('error' in p)) throw new Error(s);
        clean(errorText(v, p.error));
      }
    }
  });
  it('verraten in verdeckten Aufgaben nichts', () => {
    const v = view('de');
    const run = mustRun(sampleOf('p4').source.de);
    const all = [
      buildMessage(v, { part: 'ak', form: 'befehl', hidden: true }),
      cycleMessage(v, run, { step: 9, t: 1, form: 'befehl', hidden: true }),
      programMessage(v, { source: '', run, done: 42, edit: false, line: 0, hidden: true }),
      memoryMessage(v, run, { cell: 11, after: false, form: 'befehl', hidden: true }),
      raceMessage(v, run, { memory: 4, work: 1, hidden: true }),
    ];
    for (const m of all) expect(m.text).toBe(STRINGS.de.guess);
  });
});

describe('Aufgaben', () => {
  const numbers = Array.from({ length: 240 }, (_, i) => i + 1);
  it('wechseln durch zwölf Arten auf zwei Niveaus', () => {
    const kinds = new Set(numbers.map((n) => makeTask(n).kind));
    expect(kinds.size).toBe(TASK_COUNT);
    for (const n of numbers) expect(makeTask(n).level).toBe(makeTask(n).kind <= 6 ? 'basic' : 'advanced');
    expect(makeTask(17)).toEqual(makeTask(17));
  });
  it('haben eine richtige und erreichbare Lösung', () => {
    for (const n of numbers) {
      const t = makeTask(n);
      for (const l of LANGS) {
        clean(t.question[l]);
        clean(t.solution[l]);
      }
      if (t.program) {
        for (const l of LANGS) expect(checkTask(t, t.program.model[l]), `Nr. ${n}`).toBe('ok');
        expect(t.program.tests.length).toBeGreaterThanOrEqual(3);
      } else if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
        t.options.forEach((_, i) => expect(checkTask(t, String(i + 1))).toBe(i === t.answer ? 'ok' : 'wrong'));
        expect(checkTask(t, '9')).toBe('invalid');
      } else {
        expect(Number.isInteger(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer).replace('-', '−'))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
        expect(checkTask(t, 'abc')).toBe('invalid');
      }
      if (t.code) for (const l of LANGS) expect(mustRun(t.code[l]).end.stop).toBe('halt');
    }
  });
  it('nennen im Lösungsweg die berechnete Zahl', () => {
    for (const n of numbers) {
      const t = makeTask(n);
      if ([2, 3, 6, 7, 10].includes(t.kind)) expect(t.solution.de.replace(/−/g, '-'), `Nr. ${n}: ${t.solution.de}`).toMatch(new RegExp(`(^|\\D)${t.answer}(\\D|$)`));
    }
  });
  it('zeigen bei Merkfragen immer die erste Antwort als richtige', () => {
    for (const f of Object.values(taskFacts).flat()) expect(new Set(f.items.map((i) => i.de)).size).toBe(3);
    const t = makeTask(1);
    expect(t.options![t.answer]!.de).toBe('das Rechenwerk');
  });
  it('beurteilen eigene Programme nach ihrem Verhalten, nicht nach dem Text', () => {
    const t = makeTask(5);
    const k = Number(/addiere (\d+)/.exec(t.question.de)![1]);
    expect(checkTask(t, `IN / ADD k / OUT / HALT / k: DAT ${k}`)).toBe('ok');
    expect(checkTask(t, `LOAD #${k} / STORE 9 / IN / ADD 9 / OUT / HALT`)).toBe('ok');
    expect(checkTask(t, '')).toBe('invalid');
    expect(judgeProgram(t.program!, 'IN / ADD')).toMatchObject({ why: 'error', error: { code: 'missing', line: 1 } });
    expect(judgeProgram(t.program!, 'IN / OUT / HALT')).toMatchObject({ why: 'output', input: [4], got: [4], want: [4 + k] });
    expect(judgeProgram(t.program!, `IN / ADD #${k} / OUT`)).toBeNull();
    expect(judgeProgram(t.program!, 'a: JMP a')).toMatchObject({ why: 'endless' });
    expect(judgeProgram(t.program!, 'IN / IN / HALT')).toMatchObject({ why: 'stop', reason: 'input' });
    for (const lang of LANGS)
      for (const s of ['IN / ADD', 'IN / OUT / HALT', 'a: JMP a', 'IN / IN', 'DAT -1', 'HALT', 'IN / STORE 31 / JMP 31']) {
        const j = judgeProgram(t.program!, s);
        if (j) clean(judgeText(view(lang), j));
      }
    // Nur für den ersten Prüffall passend: fällt beim zweiten auf
    expect(judgeProgram(t.program!, `LOAD #${4 + k} / OUT / HALT`)).toMatchObject({ why: 'output', input: [0] });
  });
});

describe('Beispiele der Simulation', () => {
  it('benutzen nur bekannte Regler und gültige Werte', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    const params = new Map<string, (typeof sim.params)[number]>(sim.params.map((p) => [p.key, p]));
    for (const p of PRESETS) {
      for (const [k, x] of Object.entries(p.values)) {
        const d = params.get(k);
        expect(d, `${p.id}: ${k}`).toBeDefined();
        if (d?.type === 'choice') expect(d.options.map((o) => o.value)).toContain(x);
        if (d?.type === 'text') expect(String(x).length).toBeLessThanOrEqual(d.maxLength ?? 999);
      }
    }
  });
  it('zeigen, was ihre Beschriftung verspricht', () => {
    const at = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, string>;
    const micro = (id: string) => mustRun(sampleOf(at(id).bs!).source.de).micro[Number(at(id).st) - 1]!.step.kind;
    expect(micro('cycle-store')).toBe('write');
    expect(micro('cycle-jump')).toBe('jump');
    expect('error' in assemble(at('program-error').pr!)).toBe(true);
    expect(mustRun(at('program-endless').pr!).endless).toBe(true);
  });
});
