/**
 * Tests der Simulation „Aussagenlogik und Wahrheitstafeln“
 * (src/simulations/informatik/aussagenlogik): Parser und Auswertung gegen eine
 * unabhängige Referenz, Bedingungen wie in Python, Umformungsschritte erhalten
 * die Tafel, kleinste KV-Lösungen gegen vollständige Suche, alle Aufgaben,
 * Beispiele, Links und Texte.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize, seededRandom } from '../src/sim-core';
import { fill, minimize, primeTerms, termRows } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/aussagenlogik';
import { formatCond, parseCond, runCond, truthy, type Value } from '../src/simulations/informatik/aussagenlogik/cond';
import { checkBlocks, decodeBlocks, decodeSelection, decodeTableBits, encodeBlocks, encodeSelection, judgeSelection, nodeOfTerms, termOfRows, type Term } from '../src/simulations/informatik/aussagenlogik/kv';
import { assignment, checkFill, columns, countOps, cycle, decodeFill, encodeFill, evaluate, format, MAX_EXPR, parse, tableOf, variables, type Bit, type Node } from '../src/simulations/informatik/aussagenlogik/model';
import { PRESETS } from '../src/simulations/informatik/aussagenlogik/presets';
import { COMPARISONS, derive, flatten, MAX_SIMPLIFY, RULE_IDS, simplifyStep } from '../src/simulations/informatik/aussagenlogik/rules';
import { apply, COND_SCENES, condById, decodeValues, envOf, OP_IDS, SCENES } from '../src/simulations/informatik/aussagenlogik/scenarios';
import { codeLines, condData, resultSentence, stepText } from '../src/simulations/informatik/aussagenlogik/scene-cond';
import { kvMessage, type KvView } from '../src/simulations/informatik/aussagenlogik/scene-kv';
import { columnHead, linkNote, rival, type LinkView } from '../src/simulations/informatik/aussagenlogik/scene-link';
import { exprTable, isError, legend } from '../src/simulations/informatik/aussagenlogik/scene-table';
import { derivationSentence, sidesOf, stepsData, verdictText } from '../src/simulations/informatik/aussagenlogik/scene-transform';
import { STRINGS } from '../src/simulations/informatik/aussagenlogik/strings';
import { checkTask, IMPLICATIONS, makeTask, TASK_COUNT } from '../src/simulations/informatik/aussagenlogik/tasks';
import { IMAGES } from '../src/simulations/informatik/aussagenlogik/tiles';

const view = (lang: 'de' | 'en') => ({
  lang,
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key]!, vars),
});
const de = view('de');

/* ------------------------ Unabhängige Referenz ------------------------ */

type Ref = { op: 'v'; i: number } | { op: 'n'; a: Ref } | { op: '&' | '|' | '^' | '>'; a: Ref; b: Ref };

const refValue = (r: Ref, row: boolean[]): boolean => {
  if (r.op === 'v') return row[r.i]!;
  if (r.op === 'n') return !refValue(r.a, row);
  const a = refValue(r.a, row);
  const b = refValue(r.b, row);
  return r.op === '&' ? a && b : r.op === '|' ? a || b : r.op === '^' ? a !== b : !a || b;
};

/** Vollständig geklammert, abwechselnd in Zeichen und Wörtern geschrieben. */
function refText(r: Ref, words: boolean): string {
  if (r.op === 'v') return 'ABCD'[r.i]!;
  if (r.op === 'n') return `${words ? 'not ' : '¬'}${refText(r.a, words)}`;
  const sign = words ? { '&': 'and', '|': 'or', '^': 'xor', '>': '->' }[r.op] : { '&': '∧', '|': '∨', '^': '⊕', '>': '→' }[r.op];
  return `(${refText(r.a, words)} ${sign} ${refText(r.b, words)})`;
}

function randomRef(rand: () => number, depth: number): Ref {
  if (depth === 0 || rand() < 0.3) return { op: 'v', i: Math.floor(rand() * 4) };
  if (rand() < 0.25) return { op: 'n', a: randomRef(rand, depth - 1) };
  const op = (['&', '|', '^', '>'] as const)[Math.floor(rand() * 4)]!;
  return { op, a: randomRef(rand, depth - 1), b: randomRef(rand, depth - 1) };
}

const usedVars = (r: Ref, set = new Set<number>()): number[] => {
  if (r.op === 'v') set.add(r.i);
  else {
    usedVars(r.a, set);
    if (r.op !== 'n') usedVars(r.b, set);
  }
  return [...set].sort();
};

const refTable = (r: Ref): number[] => {
  const used = usedVars(r);
  return Array.from({ length: 1 << used.length }, (_, k) => {
    const row = [false, false, false, false];
    used.forEach((v, i) => (row[v] = ((k >> (used.length - 1 - i)) & 1) === 1));
    return refValue(r, row) ? 1 : 0;
  });
};

/** Zufällige Ausdrücke, die kurz genug sind und gelesen werden können. */
function randomNodes(count: number, seed: number): { ref: Ref; node: Node }[] {
  const rand = seededRandom(seed);
  const out: { ref: Ref; node: Node }[] = [];
  for (let i = 0; out.length < count && i < count * 20; i++) {
    const ref = randomRef(rand, 3);
    const p = parse(refText(ref, i % 2 === 0));
    if (p.ok) out.push({ ref, node: p.node });
    else expect(['long', 'many'], refText(ref, i % 2 === 0)).toContain(p.error.code);
  }
  return out;
}

describe('Parser und Wahrheitstafel', () => {
  const cases = randomNodes(1500, 4711);

  it('stimmt für viele zufällige Ausdrücke mit der Referenz überein', () => {
    expect(cases.length).toBe(1500);
    for (const { ref, node } of cases) expect(tableOf(node).join(''), format(node)).toBe(refTable(ref).join(''));
  });

  it('liest die eigene Ausgabe wieder mit gleicher Bedeutung', () => {
    for (const { node } of cases)
      for (const notation of ['sym', 'code'] as const) {
        const s = format(node, notation);
        if (s.length > MAX_EXPR || (notation === 'code' && s.includes('→'))) continue;
        const p = parse(s);
        expect(p.ok, s).toBe(true);
        if (p.ok) expect(tableOf(p.node), s).toEqual(tableOf(node));
      }
  });

  it('hält die Rangfolge nicht vor und vor oder vor wenn-dann ein', () => {
    const table = (s: string) => {
      const p = parse(s);
      if (!p.ok) throw new Error(s);
      return tableOf(p.node).join('');
    };
    expect(table('A or B and C')).toBe(table('A or (B and C)'));
    expect(table('not A and B')).toBe(table('(not A) and B'));
    expect(table('A -> B -> C')).toBe(table('A -> (B -> C)'));
    expect(table('A → B')).toBe('1101');
    expect(table('A und B oder nicht C')).toBe(table('(A ∧ B) ∨ ¬C'));
  });

  it('rechnet den Prüfwert A ∧ (B ∨ ¬C) nach', () => {
    const p = parse('A and (B or not C)');
    if (!p.ok) throw new Error();
    expect(tableOf(p.node).join('')).toBe('00001011');
    const cols = columns(p.node);
    expect(cols.map((c) => c.short)).toEqual(['¬C', 'B ∨ Z1', 'A ∧ Z2']);
    expect(cols.map((c) => c.text)).toEqual(['¬C', 'B ∨ ¬C', 'A ∧ (B ∨ ¬C)']);
  });

  it('meldet Fehler mit Art und Stelle', () => {
    const code = (s: string) => {
      const p = parse(s);
      return p.ok ? 'ok' : p.error.code;
    };
    expect(code('')).toBe('empty');
    expect(code('   ')).toBe('empty');
    expect(code('A'.repeat(MAX_EXPR + 1))).toBe('long');
    expect(code('A ? B')).toBe('char');
    expect(code('A nd B')).toBe('word');
    expect(code('E or A')).toBe('word');
    expect(code('constructor')).toBe('word');
    expect(code('A B')).toBe('expect');
    expect(code('(A or B')).toBe('paren');
    expect(code('A)')).toBe('paren');
    expect(code('A and')).toBe('end');
    expect(code('not not not not not not not not not not A')).toBe('many');
    for (const c of ['empty', 'long', 'char', 'word', 'expect', 'paren', 'end', 'many']) expect(STRINGS.de).toHaveProperty(`pe_${c}`);
  });

  it('zählt Verknüpfungen und Variablen', () => {
    const p = parse('D or (A and D)');
    if (!p.ok) throw new Error();
    expect(countOps(p.node)).toBe(2);
    expect(variables(p.node)).toEqual(['A', 'D']);
    expect(evaluate(p.node, assignment(['A', 'D'], 1))).toBe(1);
  });
});

describe('Selbst ausfüllen', () => {
  it('speichert Felder und zählt richtig, falsch und offen', () => {
    const t = exprTable('A and B', true);
    if (isError(t)) throw new Error();
    const cells = decodeFill('01-1xx', 4, 1);
    expect(cells.map((r) => r[0])).toEqual([0, 1, null, 1]);
    expect(encodeFill(cells)).toBe('01-1');
    expect(checkFill(cells, t.shown)).toEqual({ right: 2, wrong: 1, open: 1, total: 4 });
    expect([cycle(null), cycle(1), cycle(0)]).toEqual([1, 0, null]);
    expect(legend(t)).toEqual(['X = A ∧ B']);
  });

  it('hat bei vier Variablen und neun Verknüpfungen höchstens 160 Zeichen', () => {
    const t = exprTable('not(A and B or C and not D or not A and not B)', true);
    if (isError(t)) throw new Error();
    expect(t.shown.length).toBeLessThanOrEqual(9);
    expect((1 << t.vars.length) * t.shown.length).toBeLessThanOrEqual(160);
  });
});

/* ------------------------------ Bedingungen --------------------------- */

type CRef = { t: 'x' } | { t: 'y' } | { t: 'n'; v: number } | { t: 'cmp'; op: string; a: CRef; b: CRef } | { t: 'not'; a: CRef } | { t: 'and' | 'or'; a: CRef; b: CRef };

/** Referenz mit Pythons Regeln (Wert eines Operanden, Kurzschluss). */
function cref(n: CRef, env: { x: number; y: number }, count: { c: number }): number | boolean {
  if (n.t === 'x' || n.t === 'y') return env[n.t];
  if (n.t === 'n') return n.v;
  if (n.t === 'cmp') {
    count.c++;
    const a = Number(cref(n.a, env, count));
    const b = Number(cref(n.b, env, count));
    return ({ '<': a < b, '>': a > b, '==': a === b, '!=': a !== b, '<=': a <= b, '>=': a >= b } as Record<string, boolean>)[n.op]!;
  }
  if (n.t === 'not') return !cref(n.a, env, count);
  const a = cref(n.a, env, count);
  if (n.t === 'and') return a ? cref(n.b, env, count) : a;
  return a ? a : cref(n.b, env, count);
}

const ctext = (n: CRef): string => (n.t === 'x' || n.t === 'y' ? n.t : n.t === 'n' ? String(n.v) : n.t === 'cmp' ? `${ctext(n.a)} ${n.op} ${ctext(n.b)}` : n.t === 'not' ? `not (${ctext(n.a)})` : `(${ctext(n.a)}) ${n.t} (${ctext(n.b)})`);

function randomCond(rand: () => number, depth: number): CRef {
  const leaf = (): CRef => (rand() < 0.3 ? { t: 'n', v: Math.floor(rand() * 4) } : rand() < 0.5 ? { t: 'x' } : { t: 'y' });
  if (depth === 0 || rand() < 0.3) return rand() < 0.7 ? { t: 'cmp', op: ['<', '>', '==', '!=', '<=', '>='][Math.floor(rand() * 6)]!, a: leaf(), b: leaf() } : leaf();
  if (rand() < 0.2) return { t: 'not', a: randomCond(rand, depth - 1) };
  return { t: rand() < 0.5 ? 'and' : 'or', a: randomCond(rand, depth - 1), b: randomCond(rand, depth - 1) };
}

describe('Bedingungen im Programm', () => {
  it('wertet viele zufällige Bedingungen wie Python aus, mit Kurzschluss', () => {
    const rand = seededRandom(99);
    let checked = 0;
    for (let i = 0; i < 1500; i++) {
      const ref = randomCond(rand, 2);
      const source = ctext(ref);
      const p = parseCond(source, ['x', 'y']);
      if (!p.ok) {
        expect(['long', 'many'], source).toContain(p.error.code);
        continue;
      }
      const env = { x: Math.floor(rand() * 5), y: Math.floor(rand() * 5) };
      const count = { c: 0 };
      const expected = cref(ref, env, count);
      const run = runCond(p.node, env);
      expect(run.result, source).toBe(expected);
      expect(run.comparisons, source).toBe(count.c);
      // Die Anzeige in voller Klammerung bedeutet dasselbe
      const again = parseCond(formatCond(p.node, true), ['x', 'y']);
      if (again.ok) expect(runCond(again.node, env).result, formatCond(p.node, true)).toBe(expected);
      checked++;
    }
    expect(checked).toBeGreaterThan(1000);
  });

  const run = (source: string, env: Record<string, Value>) => {
    const p = parseCond(source, Object.keys(env));
    if (!p.ok) throw new Error(`${source}: ${p.error.code}`);
    return { node: p.node, run: runCond(p.node, env) };
  };

  it('widerlegt x > 3 or 5: für jedes x wahr', () => {
    for (let x = 0; x <= 10; x++) expect(truthy(run('x > 3 or 5', { x }).run.result!)).toBe(true);
    expect(run('x > 3 or 5', { x: 2 }).run.result).toBe(5);
    expect(run('x > 3 or x == 5', { x: 2 }).run.result).toBe(false);
  });

  it('bindet not vor and vor or', () => {
    expect(formatCond(run('a or b and not c', { a: true, b: true, c: true }).node, true)).toBe('a or (b and (not c))');
    expect(formatCond(run('(a or b) and c', { a: true, b: true, c: true }).node)).toBe('(a or b) and c');
    expect(formatCond(run('not x == 1', { x: 1 }).node, true)).toBe('not x == 1');
    expect(formatCond(run('(x + 1) * 2 > x - (1 - 2)', { x: 1 }).node)).toBe('(x + 1) * 2 > x - (1 - 2)');
  });

  it('teilt beim Kurzschluss nicht durch 0 und meldet den Fehler sonst', () => {
    const safe = run('n != 0 and total // n > 4', { n: 0, total: 20 }).run;
    expect(safe.result).toBe(false);
    expect(safe.comparisons).toBe(1);
    expect(safe.steps.map((s) => s.kind)).toEqual(['cmp', 'skip', 'and']);
    const unsafe = run('total // n > 4 and n != 0', { n: 0, total: 20 }).run;
    expect(unsafe.result).toBeNull();
    expect(unsafe.steps.at(-1)!.kind).toBe('error');
    expect(run('-7 // 2 == -4 and -7 % 2 == 1', {}).run.result).toBe(true);
  });

  it('erklärt falsche Eingaben', () => {
    const code = (s: string) => {
      const p = parseCond(s, ['x']);
      return p.ok ? 'ok' : p.error.code;
    };
    expect(code('x = 3')).toBe('assign');
    expect(code('1 < x < 3')).toBe('chain');
    expect(code('y > 1')).toBe('name');
    expect(code('constructor')).toBe('name');
    expect(code('x >')).toBe('end');
    expect(code('(x > 1')).toBe('paren');
    expect(code('x > 1)')).toBe('paren');
    expect(code('x ! 1')).toBe('char');
    expect(code('x 1')).toBe('expect');
    expect(code('')).toBe('empty');
    expect(code('1234567 > x')).toBe('long');
    expect(code(`${'x + '.repeat(12)}x > 1`)).toBe('many');
    for (const c of ['empty', 'long', 'char', 'name', 'assign', 'chain', 'expect', 'paren', 'end', 'many']) expect(STRINGS.en).toHaveProperty(`ce_${c}`);
  });

  it('hat in jeder Szene ein lesbares Programm, auch mit Grenzwerten', () => {
    for (const scene of COND_SCENES) {
      for (const pickValue of ['min', 'max', 'start'] as const) {
        const values = scene.vars.map((v) => v[pickValue]);
        const d = condData({ scene, source: '', values });
        expect('run' in d, scene.id).toBe(true);
        if (!('run' in d)) continue;
        expect(resultSentence(de, { scene, source: '', values, k: 40, hidden: false }, d.run)).not.toContain('{');
        for (const step of d.run.steps) expect(stepText(de, step)).not.toContain('{');
      }
      const lines = codeLines(scene.cond, scene, 24);
      expect(lines.lines.every((l) => l.length <= 30), scene.id).toBe(true);
      expect(lines.lines[lines.thenAt]).toContain(scene.then);
    }
  });

  it('begrenzt kaputte Werte aus Links', () => {
    const scene = condById('bahn');
    expect(decodeValues('-5,9999', scene)).toEqual([4, 200]);
    expect(decodeValues('abc,', scene)).toEqual([13, 135]);
    expect(decodeValues('', condById('nix'))).toEqual([13, 135]);
    expect(envOf(condById('heizung'), [20, 1])).toEqual({ temp: 20, window_open: true });
  });
});

/* -------------------------------- Umformen ----------------------------- */

describe('Umformen', () => {
  const inputs = randomNodes(1200, 815);

  it('erhält bei jedem Schritt die Wahrheitstafel und endet', () => {
    for (const { node } of inputs) {
      const vars = variables(node);
      const list = derive(node);
      // Keine Regel passt mehr, bevor die Obergrenze erreicht ist
      expect(list.length).toBeLessThanOrEqual(MAX_SIMPLIFY);
      expect(simplifyStep(list.at(-1)!.node), format(node)).toBeNull();
      const want = tableOf(node, vars).join('');
      for (const step of list) expect(tableOf(step.node, vars).join(''), `${format(node)} → ${step.text} (${step.law})`).toBe(want);
    }
  });

  it('vereinfacht die Lehrbuchfälle', () => {
    const last = (s: string) => {
      const list = stepsData(s);
      if (!Array.isArray(list)) throw new Error(s);
      return list.at(-1)!.text;
    };
    expect(last('not not A')).toBe('A');
    expect(last('A and A')).toBe('A');
    expect(last('A or not A')).toBe('1');
    expect(last('A and not A')).toBe('0');
    expect(last('A or (A and B)')).toBe('A');
    expect(last('A or (not A and B)')).toBe('A ∨ B');
    expect(last('(A and B) or (A and not B)')).toBe('A');
    expect(last('not (A and B)')).toBe('¬A ∨ ¬B');
    expect(last('not (not A or B) or (A and B)')).toBe('A');
    expect(flatten({ k: 'and', args: [{ k: 'var', name: 'A' }] })).toEqual({ k: 'var', name: 'A' });
  });

  it('stellt die Gesetze richtig gegenüber; nur die Fehler weichen ab', () => {
    const unequal: Record<string, number> = { wrong: 2, converse: 2, orXor: 1 };
    for (const id of RULE_IDS) {
      const sides = COMPARISONS[id];
      const v = verdictText(de, sides);
      expect(v.equal, id).toBe(!(id in unequal));
      if (!v.equal) expect(v.text).toContain(`${unequal[id]} von 4`);
      for (const lang of ['de', 'en'] as const) {
        expect(STRINGS[lang]).toHaveProperty(`rl_${id}`);
        expect(STRINGS[lang]).toHaveProperty(`why_${id}`);
      }
    }
  });

  it('vergleicht eigene Ausdrücke und meldet Eingabefehler', () => {
    const ok = sidesOf({ kind: 'vergleich', rule: 'dmAnd', left: 'A or (A and B)', right: 'A', hidden: false });
    expect('code' in ok).toBe(false);
    if (!('code' in ok)) expect(verdictText(de, ok).equal).toBe(true);
    expect(sidesOf({ kind: 'vergleich', rule: 'dmAnd', left: 'A', right: '', hidden: false })).toMatchObject({ code: 'empty' });
    const list = stepsData('not not A');
    if (Array.isArray(list)) expect(derivationSentence(de, list, 1)).toBe('Doppelte Verneinung: A');
  });
});

/* -------------------------------- KV ----------------------------------- */

/** Vollständige Suche ohne den Kern: alle Würfel, daraus alle Primblöcke, dann kleinste Überdeckung. */
function bruteMinimum(table: readonly Bit[], n: number): { terms: number; letters: number; primes: number } {
  const cubes: { mask: number; letters: number }[] = [];
  for (let code = 0; code < 3 ** n; code++) {
    const lits = Array.from({ length: n }, (_, i) => Math.floor(code / 3 ** i) % 3);
    let mask = 0;
    for (let row = 0; row < 1 << n; row++) if (lits.every((l, i) => l === 2 || ((row >> (n - 1 - i)) & 1) === l)) mask |= 1 << row;
    cubes.push({ mask, letters: lits.filter((l) => l !== 2).length });
  }
  const ones = table.reduce<number>((m, v, i) => (v ? m | (1 << i) : m), 0);
  const inside = cubes.filter((c) => (c.mask & ~ones) === 0);
  const primes = inside.filter((c) => !inside.some((d) => d !== c && (d.mask & c.mask) === c.mask));
  // Dynamische Programmierung über die noch offenen Einsen; Kosten: Blöcke vor Buchstaben
  const memo = new Map<number, number>([[0, 0]]);
  const best = (open: number): number => {
    const known = memo.get(open);
    if (known !== undefined) return known;
    const low = open & -open;
    let min = Infinity;
    for (const p of primes) if (p.mask & low) min = Math.min(min, 1000 + p.letters + best(open & ~p.mask));
    memo.set(open, min);
    return min;
  };
  const cost = best(ones);
  return { terms: Math.floor(cost / 1000), letters: cost % 1000, primes: primes.length };
}

const bitsOf = (f: number, n: number): Bit[] => Array.from({ length: 1 << n }, (_, i) => ((f >> i) & 1) as Bit);

function checkFunction(table: Bit[], n: number): void {
  const terms = minimize(table);
  const node = nodeOfTerms(terms);
  const vars = ['A', 'B', 'C', 'D'].slice(0, n);
  expect(tableOf(node, vars).join(''), table.join('')).toBe(table.join(''));
  const brute = bruteMinimum(table, n);
  expect({ terms: terms.length, letters: terms.reduce((s, t) => s + t.filter((v) => v !== null).length, 0) }, table.join('')).toEqual({ terms: brute.terms, letters: brute.letters });
  expect(primeTerms(table).length, table.join('')).toBe(brute.primes);
  const check = checkBlocks(terms, table);
  expect(check.correct && check.minimal && !check.small.length, table.join('')).toBe(true);
  // Jeder Block lässt sich durch Auswählen seiner Felder bilden
  for (const t of terms) expect(judgeSelection(termRows(t), table, n)).toEqual({ verdict: 'ok', term: t });
}

describe('Normalform und KV-Diagramm', () => {
  it('findet für alle 16 Funktionen mit 2 Variablen die kleinste Lösung', () => {
    for (let f = 0; f < 16; f++) checkFunction(bitsOf(f, 2), 2);
  });
  it('findet für alle 256 Funktionen mit 3 Variablen die kleinste Lösung', () => {
    for (let f = 0; f < 256; f++) checkFunction(bitsOf(f, 3), 3);
  });
  it('findet für Stichproben mit 4 Variablen die kleinste Lösung', () => {
    const rand = seededRandom(5);
    for (let i = 0; i < 600; i++) checkFunction(bitsOf(Math.floor(rand() * 65536), 4), 4);
    for (const f of [0, 65535, 0b1010000010100000]) checkFunction(bitsOf(f, 4), 4);
  });

  it('rechnet den Prüfwert „vier Ecken“ nach: ¬B ∧ ¬D', () => {
    const table = decodeTableBits('1010000010100000', 4);
    expect(minimize(table)).toEqual([[null, 0, null, 0]]);
    expect(termOfRows([0, 2, 8, 10], 4)).toEqual([null, 0, null, 0]);
    expect(termOfRows([0, 1, 2], 4)).toBeNull();
    expect(judgeSelection([0, 1], table, 4).verdict).toBe('zero');
    expect(judgeSelection([], table, 4).verdict).toBe('empty');
  });

  it('beurteilt eigene Blöcke', () => {
    const table = decodeTableBits('0111', 2);
    const view: KvView = { n: 2, table, selected: [false, false, false, false], blocks: [], solution: false, hidden: false };
    const msg = (blocks: Term[]) => kvMessage(de, { ...view, blocks }).text;
    expect(msg([])).toBe(STRINGS.de.kvStart);
    expect(msg([[1, null]])).toContain('1 Eins ohne');
    expect(msg([[null, null]])).toContain('1 Null');
    expect(msg([[1, null], [0, 1]])).toBe(STRINGS.de.kvSmall);
    expect(msg([[1, null], [null, 1]])).toBe(STRINGS.de.kvMinimal);
    expect(kvMessage(de, { ...view, hidden: true }).text).toBe(STRINGS.de.hidResult);
  });

  it('liest kaputte Links ohne Absturz', () => {
    expect(decodeTableBits('12', 3)).toEqual(Array(8).fill(0));
    expect(decodeBlocks('1-,xx,111,,1-,-1', 2)).toEqual([[1, null], [null, 1]]);
    expect(encodeBlocks(decodeBlocks('1-0,0--', 3))).toBe('1-0,0--');
    expect(encodeSelection(decodeSelection('', 3))).toBe('');
    expect(encodeSelection(decodeSelection('0110junk', 2))).toBe('0110');
    expect(decodeBlocks(Array.from({ length: 30 }, (_, i) => (i % 16).toString(2).padStart(4, '0')).join(','), 4)).toHaveLength(8);
  });
});

/* ----------------------------- Verknüpfungen --------------------------- */

describe('Verknüpfungen', () => {
  it('rechnet alle Verknüpfungen richtig', () => {
    const col = (op: (typeof OP_IDS)[number]) => [0, 1, 2, 3].map((r) => apply(op, (r >> 1) as Bit, (r & 1) as Bit)).join('');
    expect(OP_IDS.map(col)).toEqual(['0001', '0111', '0110', '1100', '1101']);
  });

  it('benennt die typischen Irrtümer', () => {
    const base: LinkView = { scene: SCENES[0]!, op: 'oder', a: 1, b: 1, symbols: false, hidden: false };
    expect(linkNote(de, base)).toContain('entweder-oder');
    expect(linkNote(de, { ...base, op: 'wenn', a: 0, b: 1 })).toContain('Umkehrung');
    expect(rival('wenn')).toEqual({ op: 'wenn', converse: true });
    expect(columnHead(de, 'wenn', false, true)).toBe('wenn B, A');
    expect(columnHead(de, 'und', true)).toBe('A ∧ B');
    for (const op of OP_IDS) expect(columnHead(de, op, false)).not.toMatch(/[∧∨¬→⊕]/);
  });
});

/* ------------------------------- Aufgaben ------------------------------ */

describe('Aufgaben', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));

  it('hat 12 Arten auf zwei Niveaus und ist reproduzierbar', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    expect(all.filter((t) => t.level === 'basic').every((t) => t.kind <= 6)).toBe(true);
    expect(makeTask(37)).toEqual(makeTask(37));
    expect(makeTask(-4).n).toBe(1);
    expect(makeTask(5000).n).toBe(999);
  });

  it('nimmt für jede Nummer die Lösung an, ohne doppelte Antworten', () => {
    for (const t of all) {
      const solution = String(t.options ? t.answer + 1 : t.answer);
      expect(checkTask(t, solution), `Aufgabe ${t.n}`).toBe('ok');
      expect(checkTask(t, 'x')).toBe('invalid');
      expect(t.answer).toBeGreaterThanOrEqual(0);
      if (t.options) {
        expect(t.options.length, `Aufgabe ${t.n}`).toBeGreaterThanOrEqual(2);
        expect(t.options.length).toBeLessThanOrEqual(4);
        expect(t.answer).toBeLessThan(t.options.length);
        for (const lang of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[lang])).size, `Aufgabe ${t.n}`).toBe(t.options.length);
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, '9')).toBe('invalid');
      } else expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      for (const s of [t.question, t.solution])
        for (const lang of ['de', 'en'] as const) {
          expect(s[lang], `Aufgabe ${t.n}`).not.toMatch(/undefined|NaN|\{|\b1 (Zeilen|Blöcke|Vergleiche|rows|blocks|comparisons)\b/);
          expect(s[lang].length).toBeGreaterThan(5);
        }
      expect(IMAGES).toHaveProperty(t.image);
    }
  });

  it('passt mit Lösung und Lösungstext zur Aufgabe (nachgerechnet)', () => {
    for (const t of all) {
      if (t.kind === 2 || t.kind === 3) {
        const column = t.table!.rows.map((r) => r[2]!);
        const sol = t.solution.de;
        if (t.kind === 3) expect(sol).toContain(t.options![t.answer]!.de);
        else expect(sol).toContain(`X = ${t.options![t.answer]!.de}.`);
        expect(column.filter((c) => c === '?')).toHaveLength(t.kind === 2 ? 1 : 0);
      }
      if (t.kind === 6) {
        const p = parse(t.code![0]!);
        if (!p.ok) throw new Error(t.code![0]);
        expect(tableOf(p.node).filter(Boolean)).toHaveLength(t.answer);
      }
      if (t.kind === 7) {
        const want = parse(t.code![0]!);
        const got = t.options!.map((o) => {
          const p = parse(o.de);
          if (!p.ok || !want.ok) throw new Error(o.de);
          return tableOf(p.node, ['A', 'B']).join('') === tableOf(want.node, ['A', 'B']).join('');
        });
        expect(got.flatMap((x, i) => (x ? [i] : [])), `Aufgabe ${t.n}`).toEqual([t.answer]);
      }
      if (t.kind === 8) {
        const column = t.table!.rows.map((r) => r[3]!).join('');
        const got = t.options!.flatMap((o, i) => {
          const p = parse(o.de);
          if (!p.ok) throw new Error(o.de);
          return tableOf(p.node, ['A', 'B', 'C']).join('') === column ? [i] : [];
        });
        expect(got, `Aufgabe ${t.n}`).toEqual([t.answer]);
      }
      if (t.kind === 9) {
        const env = Object.fromEntries(t.code!.slice(0, 3).map((l) => [l.split(' = ')[0]!, Number(l.split(' = ')[1])]));
        const p = parseCond(t.code![3]!.replace(/^if |:$/g, ''), ['x', 'y', 'z']);
        if (!p.ok) throw new Error();
        expect(runCond(p.node, env).comparisons).toBe(t.answer);
      }
      if (t.kind === 10) {
        const names = ['a', 'b', 'c', 'd'];
        const source = t.code![0]!.replace(/^if |:$/g, '');
        const table = (s: string) => {
          const p = parseCond(s, names);
          if (!p.ok) throw new Error(s);
          return Array.from({ length: 16 }, (_, k) => truthy(runCond(p.node, Object.fromEntries(names.map((n, i) => [n, ((k >> i) & 1) === 1]))).result!)).join();
        };
        expect(t.options!.flatMap((o, i) => (table(o.de) === table(source) ? [i] : [])), `Aufgabe ${t.n}: ${source}`).toEqual([t.answer]);
      }
      if (t.kind === 11) {
        const rows = t.table!.rows.length * (t.table!.head.length - 1);
        expect([8, 16]).toContain(rows);
        expect(t.solution.de.match(/^\d+/)![0]).toBe(String(t.answer));
      }
    }
    // Zu jeder Satzfolge kommen beide Fragen vor
    expect(IMPLICATIONS.length).toBeGreaterThanOrEqual(5);
  });
});

/* --------------------------- Simulation, Links ------------------------- */

describe('Beispiele, Links und Texte', () => {
  const valid = (values: Record<string, unknown>) => {
    for (const [key, value] of Object.entries(values)) {
      const def = sim.params.find((p) => p.key === key);
      expect(def, key).toBeDefined();
      expect(sanitize(def!, value as never), `${key}=${String(value)}`).toEqual(value);
    }
  };

  it('lädt jeden Wert jedes Beispiels unverändert', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
    for (const preset of PRESETS) valid(preset.values);
    expect(sim.params.every((p) => !p.key.startsWith('_'))).toBe(true);
    expect(defaultValues(sim.params).mode).toBe('verkn');
  });

  it('nimmt in den Links des Lernmaterials nur gültige Werte', () => {
    for (const lang of ['de', 'en']) {
      const md = readFileSync(`src/content/simulations/${lang}/aussagenlogik.md`, 'utf8');
      const links = [...md.matchAll(/\]\(\?([^)]+)\)/g)].map((m) => new URLSearchParams(m[1]));
      expect(links.length, lang).toBeGreaterThanOrEqual(12);
      for (const q of links)
        for (const [key, raw] of q) {
          if (key === '_hide') continue;
          const def = sim.params.find((p) => p.key === key);
          expect(def, `${lang}: ${key}`).toBeDefined();
          const value = def!.type === 'number' ? Number(raw) : def!.type === 'boolean' ? raw === '1' : raw;
          if (def!.type === 'boolean') expect(['0', '1'], `${lang}: ${key}=${raw}`).toContain(raw);
          expect(sanitize(def!, value), `${lang}: ${key}=${raw}`).toEqual(value);
        }
    }
  });

  it('hat in beiden Sprachen dieselben Texte mit denselben Platzhaltern', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    const holes = (s: string) => [...new Set([...s.matchAll(/\{(\w+)/g)].map((m) => m[1]))].sort();
    for (const [key, value] of Object.entries(STRINGS.de)) expect(holes((STRINGS.en as Record<string, string>)[key]!), key).toEqual(holes(value));
  });
});
