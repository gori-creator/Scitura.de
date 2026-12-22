/**
 * Tests der Simulation „Turingmaschine“
 * (src/simulations/informatik/turingmaschine): die Ausführung selbst, jede
 * Beispielmaschine gegen ihre Referenzfunktion für alle Wörter bis Länge 8,
 * Busy Beaver, Link-Code, eigene Maschinen, Aufgaben, Beispiele und Texte.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize } from '../src/sim-core';
import sim from '../src/simulations/informatik/turingmaschine';
import {
  CHECK_LENGTH,
  compareSteps,
  goalById,
  GOALS,
  judge,
  PAIRS,
  scoreBeaver,
} from '../src/simulations/informatik/turingmaschine/judge';
import { BEAVERS, DOUBLE_FAST, EVEN_BIG, EXAMPLE_IDS, exampleById, EXAMPLES, increment, RECORDS } from '../src/simulations/informatik/turingmaschine/machines';
import {
  addState,
  allWords,
  BLANK,
  buildMachine,
  clampLimit,
  cleanWord,
  CODE_LENGTH,
  columns,
  decodeMachine,
  emptyMachine,
  encodeMachine,
  MAX_LIMIT,
  MAX_STATES,
  MAX_WORD,
  readAt,
  removeState,
  ruleFor,
  runMachine,
  setRule,
  showTape,
  simulate,
  toggleEnd,
  writeAt,
  type Machine,
} from '../src/simulations/informatik/turingmaschine/model';
import { beaverMessage, ownText } from '../src/simulations/informatik/turingmaschine/scene-beaver';
import { verdictText } from '../src/simulations/informatik/turingmaschine/scene-edit';
import { outcome, rulesOf } from '../src/simulations/informatik/turingmaschine/scene-learn';
import { inputAlphabet, SAMPLES } from '../src/simulations/informatik/turingmaschine/scene-run';
import { STRINGS } from '../src/simulations/informatik/turingmaschine/strings';
import { checkTask, makeTask, smallBeaver, TASK_COUNT } from '../src/simulations/informatik/turingmaschine/tasks';
import { IMAGES } from '../src/simulations/informatik/turingmaschine/tiles';
import { seededRandom } from '../src/sim-core';

const view = (lang: 'de' | 'en') => ({
  lang,
  tr: (key: string, vars: Record<string, string | number> = {}) =>
    (STRINGS[lang] as Record<string, string>)[key]!.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)),
});
const de = view('de');

/** Ergebnis auf dem Band nach dem Halt. */
const tapeOf = (m: Machine, w: string) => simulate(m, w, MAX_LIMIT).last.tape;

describe('Band und Ausführung', () => {
  it('schreibt überall und hält die Ränder ohne Leerzeichen', () => {
    expect(writeAt({ left: 0, tape: '' }, 3, '1')).toEqual({ left: 3, tape: '1' });
    expect(writeAt({ left: 0, tape: '' }, 3, BLANK)).toEqual({ left: 0, tape: '' });
    expect(writeAt({ left: 0, tape: '11' }, -2, 'a')).toEqual({ left: -2, tape: 'a_11' });
    expect(writeAt({ left: 0, tape: '11' }, 4, 'a')).toEqual({ left: 0, tape: '11__a' });
    expect(writeAt({ left: 0, tape: '101' }, 0, BLANK)).toEqual({ left: 1, tape: '01' });
    expect(writeAt({ left: 0, tape: '101' }, 2, BLANK)).toEqual({ left: 0, tape: '10' });
    expect(writeAt({ left: 0, tape: '1' }, 0, BLANK)).toEqual({ left: 0, tape: '' });
    expect(writeAt({ left: 0, tape: '1' }, 9, BLANK)).toEqual({ left: 0, tape: '1' });
    expect(readAt({ left: 5, tape: 'ab' }, 4)).toBe(BLANK);
    expect(readAt({ left: 5, tape: 'ab' }, 6)).toBe('b');
    expect(showTape('')).toBe('□');
    expect(showTape('1_1')).toBe('1□1');
  });
  it('ist nach links und nach rechts unbegrenzt', () => {
    const left = buildMachine(1, '1', [], `0 _ 1 L 0`);
    const r = simulate(left, '', 300);
    expect(r.halted).toBe(false);
    expect(r.count).toBe(300);
    expect(r.last.head).toBe(-300);
    expect(r.last.tape).toHaveLength(300);
    expect(r.last.min).toBe(-300);
    const right = buildMachine(1, '1', [], `0 _ 1 R 0`);
    expect(simulate(right, '', 40).last.max).toBe(40);
  });
  it('hält ohne passende Regel und akzeptiert nur im Endzustand', () => {
    const m = buildMachine(2, '1', [1], `0 1 1 R 1`);
    expect(simulate(m, '1', 10)).toMatchObject({ halted: true, accepted: true, count: 1 });
    expect(simulate(m, '', 10)).toMatchObject({ halted: true, accepted: false, count: 0 });
    expect(ruleFor(m, 0, 'x')).toBeNull();
    expect(ruleFor(m, 1, BLANK)).toBeNull();
    expect(ruleFor(m, 9, '1')).toBeNull();
  });
  it('lehnt falsche und doppelte Regeln ab', () => {
    expect(() => buildMachine(1, '1', [], `0 2 1 R 0`)).toThrow();
    expect(() => buildMachine(1, '1', [], `0 1 1 X 0`)).toThrow();
    expect(() => buildMachine(1, '1', [], `0 1 1 R 1`)).toThrow();
    expect(() => buildMachine(1, '1', [], `0 1 1 R 0; 0 1 _ L 0`)).toThrow();
  });
  it('begrenzt die Schrittgrenze', () => {
    expect(clampLimit(-5)).toBe(1);
    expect(clampLimit(1e12)).toBe(MAX_LIMIT);
    expect(clampLimit(Number.NaN)).toBe(MAX_LIMIT);
    expect(clampLimit(Number.POSITIVE_INFINITY)).toBe(MAX_LIMIT);
    expect(clampLimit(12.4)).toBe(12);
    const loop = buildMachine(1, '1', [], `0 _ _ R 0`);
    expect(simulate(loop, '', -1).count).toBe(1);
    expect(runMachine(loop, '', 1e9).steps).toHaveLength(MAX_LIMIT + 1);
  });
  it('liefert je Schritt eine Lage, einen Zähler und einen Satz', () => {
    const e = exampleById('inc');
    const { steps, result } = runMachine(e.machine, '1011', 500);
    expect(steps).toHaveLength(result.count + 1);
    expect(steps.map((s) => s.counters.steps)).toEqual(steps.map((_, i) => i));
    expect(steps[0]!.text.de).toContain('Start in q0');
    expect(steps[1]!.text.de).toBe('In q0 gelesen: 1. Zeichen bleibt, Kopf nach rechts, weiter in q0.');
    expect(steps.at(-1)!.text.de).toContain('akzeptiert');
    expect(steps.at(-1)!.text.en).toContain('accepts');
    expect(steps.at(-1)!.state.used).toMatchObject({ q: 1, read: '0' });
  });
  it('nennt an der Grenze nur die Schrittzahl, nie „hält nicht“', () => {
    const { steps } = runMachine(exampleById('pendel').machine, '0010', 30);
    const last = steps.at(-1)!;
    expect(last.text.de).toContain('angehalten nach 30 Schritten');
    expect(last.text.en).toContain('stopped after 30 steps');
    for (const t of [STRINGS.de, STRINGS.en]) for (const s of Object.values(t)) expect(s).not.toMatch(/hält nicht|hält nie|never halts|does not halt/i);
    for (const s of steps) expect(s.text.de + s.text.en).not.toMatch(/hält nicht|hält nie|never halts/i);
  });
  it('findet eine genaue Wiederholung der Lage', () => {
    const r = simulate(exampleById('pendel').machine, '1', 100);
    expect(r.repeat).not.toBeNull();
    const list = runMachine(exampleById('pendel').machine, '1', 100).steps.map((s) => s.state);
    const { at, of } = r.repeat!;
    for (const key of ['q', 'head', 'left', 'tape'] as const) expect(list[at]![key]).toBe(list[of]![key]);
    // Ein davonlaufender Kopf wiederholt seine Lage nie: die Probe findet nicht jede Endlosschleife
    expect(simulate(buildMachine(1, '1', [], `0 _ _ R 0`), '', 100).repeat).toBeNull();
    expect(simulate(exampleById('inc').machine, '1011', 100).repeat).toBeNull();
  });
});

describe('Beispielmaschinen gegen Referenzfunktionen (alle Wörter bis Länge 8)', () => {
  for (const e of EXAMPLES) {
    it(e.id, () => {
      let checked = 0;
      for (const w of allWords(e.input, 8)) {
        const want = e.reference(w);
        const r = simulate(e.machine, w, MAX_LIMIT);
        checked++;
        if (!want) {
          expect(r.halted, `${e.id} ${w}`).toBe(false);
          expect(r.repeat, `${e.id} ${w}`).not.toBeNull();
          continue;
        }
        expect(r.halted, `${e.id} ${w}`).toBe(true);
        expect(r.accepted, `${e.id} ${w}`).toBe(want.accept);
        if (want.tape !== undefined) expect(r.last.tape, `${e.id} ${w}`).toBe(want.tape);
      }
      const k = e.input.length;
      expect(checked).toBe(k === 1 ? 9 : (k ** 9 - 1) / (k - 1));
    });
  }
  it('die Referenzen selbst stimmen an festen Werten', () => {
    expect(increment('1011')).toBe('1100');
    expect(increment('111')).toBe('1000');
    expect(increment('')).toBe('1');
    expect(increment('001')).toBe('010');
    for (let n = 0; n < 200; n++) expect(Number.parseInt(increment(n.toString(2)), 2)).toBe(n + 1);
    expect(exampleById('abc').reference('aabbcc')!.accept).toBe(true);
    expect(exampleById('abc').reference('abcabc')!.accept).toBe(false);
    expect(exampleById('abc').reference('ab')!.accept).toBe(false);
    expect(exampleById('anbn').reference('aab')!.accept).toBe(false);
    expect(exampleById('pal').reference('abba')!.accept).toBe(true);
    expect(exampleById('pendel').reference('000')).toEqual({ accept: true });
    expect(exampleById('pendel').reference('010')).toBeNull();
  });
  it('haben je Zustand eine Beschreibung und passende Beispielwörter', () => {
    expect(EXAMPLES.map((e) => e.id)).toEqual([...EXAMPLE_IDS]);
    expect(exampleById('gibtesnicht').id).toBe('inc');
    for (const e of EXAMPLES) {
      expect(e.roles, e.id).toHaveLength(e.machine.rules.length);
      expect(e.machine.rules.length).toBeLessThanOrEqual(MAX_STATES);
      expect(cleanWord(e.word, e.input)).toBe(e.word);
      expect(SAMPLES[e.id]).toContain(e.word);
      for (const w of SAMPLES[e.id]) expect(cleanWord(w, e.input), `${e.id} ${w}`).toBe(w);
      // Jede Maschine passt in den Link und kann bearbeitet werden
      const code = encodeMachine(e.machine);
      expect(decodeMachine(code), e.id).toEqual({ symbols: e.machine.symbols, rules: e.machine.rules, ends: e.machine.ends });
      for (const r of e.roles) {
        expect(r.de.length).toBeGreaterThan(5);
        expect(r.en.length).toBeGreaterThan(3);
      }
    }
  });
  it('feste Schrittzahlen', () => {
    expect(simulate(exampleById('inc').machine, '1011', 500).count).toBe(8);
    expect(simulate(exampleById('even').machine, '1111', 500).count).toBe(4);
    expect(simulate(exampleById('flip').machine, '1001', 500).count).toBe(5);
    expect(simulate(exampleById('abc').machine, 'aabbcc', 500).count).toBe(23);
  });
});

describe('Zwei Maschinen für dieselbe Aufgabe', () => {
  it('verdoppeln beide richtig, die größere in weniger Schritten', () => {
    for (let n = 0; n <= 20; n++) expect(tapeOf(DOUBLE_FAST, '1'.repeat(n))).toBe('1'.repeat(2 * n));
    const rows = compareSteps(PAIRS[0]!);
    expect(DOUBLE_FAST.rules.length).toBeGreaterThan(exampleById('double').machine.rules.length);
    expect(rows).toHaveLength(11);
    for (const r of rows.slice(2)) expect(r.b).toBeLessThan(r.a);
    expect(rows[6]).toEqual({ n: 6, a: 99, b: 63 });
    expect(rows[10]).toEqual({ n: 10, a: 243, b: 143 });
  });
  it('gerade Anzahl: doppelt so viele Zustände, gleich viele Schritte', () => {
    for (let n = 0; n <= 12; n++) {
      const w = '1'.repeat(n);
      const a = simulate(exampleById('even').machine, w, 500);
      const b = simulate(EVEN_BIG, w, 500);
      expect(b.count).toBe(a.count);
      expect(b.accepted).toBe(a.accepted);
    }
    expect(EVEN_BIG.rules).toHaveLength(2 * exampleById('even').machine.rules.length);
  });
});

describe('Busy Beaver', () => {
  const run = (id: string) => simulate(BEAVERS.find((b) => b.id === id)!.machine, '', 1000);
  const ones = (id: string) => [...run(id).last.tape].filter((c) => c === '1').length;
  it('2 Zustände: 6 Schritte, 4 Einsen', () => {
    expect(run('2')).toMatchObject({ halted: true, count: 6 });
    expect(ones('2')).toBe(4);
  });
  it('3 Zustände: Σ = 6 und S = 21 von verschiedenen Maschinen', () => {
    expect(run('3s')).toMatchObject({ halted: true, count: 14 });
    expect(ones('3s')).toBe(6);
    expect(run('3t')).toMatchObject({ halted: true, count: 21 });
    expect(ones('3t')).toBe(5);
    expect(RECORDS[3]).toEqual({ steps: 21, ones: 6 });
  });
  it('4 Zustände: 107 Schritte, 13 Einsen, an der Grenze 50 noch nicht fertig', () => {
    expect(run('4')).toMatchObject({ halted: true, count: 107 });
    expect(ones('4')).toBe(13);
    const b = BEAVERS.find((x) => x.id === '4')!;
    expect(simulate(b.machine, '', 50)).toMatchObject({ halted: false, count: 50 });
    expect(simulate(b.machine, '', 106).halted).toBe(false);
    expect(simulate(b.machine, '', 107).halted).toBe(true);
  });
  it('Angaben und Meldungen passen zu den Läufen', () => {
    for (const b of BEAVERS) {
      expect(run(b.id).count, b.id).toBe(b.steps);
      expect(ones(b.id), b.id).toBe(b.ones);
      expect(b.machine.rules.length).toBe(b.n + 1);
      expect(scoreBeaver(b.machine, 1000)).toMatchObject({ kind: 'score', n: b.n, steps: b.steps, ones: b.ones });
    }
    const r = runMachine(BEAVERS[3]!.machine, '', 50);
    const msg = beaverMessage(de, { run: r, config: r.steps.at(-1)!.state, k: 50, hidden: false });
    expect(msg.text).toBe('angehalten nach 50 Schritten (eingestellte Grenze)');
    const full = runMachine(BEAVERS[3]!.machine, '', 500);
    expect(beaverMessage(de, { run: full, config: full.steps.at(-1)!.state, k: 107, hidden: false }).text).toContain('107 Schritten mit 13 Einsen');
    expect(beaverMessage(de, { run: full, config: full.steps.at(-1)!.state, k: 107, hidden: true }).text).not.toContain('13');
  });
  it('wertet eigene Biber nur in der richtigen Form', () => {
    expect(scoreBeaver(emptyMachine('01'), 100).kind).toBe('shape');
    expect(scoreBeaver(emptyMachine('1'), 100).kind).toBe('shape');
    const loop = buildMachine(2, '1', [1], `0 _ 1 R 0; 0 1 1 R 0`);
    expect(scoreBeaver(loop, 100)).toEqual({ kind: 'limit', limit: 100, n: 1 });
    const one = buildMachine(2, '1', [1], `0 _ 1 R 1; 0 1 1 R 1`);
    expect(scoreBeaver(one, 100)).toEqual({ kind: 'score', n: 1, steps: 1, ones: 1, record: null });
    expect(ownText(de, scoreBeaver(BEAVERS[0]!.machine, 100))).toHaveLength(2);
    expect(ownText(de, scoreBeaver(loop, 100))[0]).toContain('angehalten nach 100');
  });
});

describe('Code für geteilte Links', () => {
  it('geht hin und zurück, auch mit leeren Feldern', () => {
    const m = setRule(emptyMachine('01', 3), 1, 2, { write: BLANK, move: 'N', next: 2 });
    const code = encodeMachine(m);
    expect(code).toBe('3.01.2.-----0N2---');
    expect(decodeMachine(code)).toEqual({ symbols: ['0', '1'], rules: m.rules, ends: [2] });
  });
  it('bleibt bei der größten Maschine unter der Längengrenze', () => {
    const big = emptyMachine('01abcX', MAX_STATES);
    big.rules.forEach((row, q) => row.forEach((_, i) => ((big.rules[q] as unknown[])[i] = { write: 'c', move: 'L', next: 7 })));
    const code = encodeMachine({ ...big, ends: [0, 1, 2, 3, 4, 5, 6, 7] });
    expect(code.length).toBeLessThanOrEqual(CODE_LENGTH);
    expect(decodeMachine(code)).not.toBeNull();
  });
  it('lehnt kaputte Links ab', () => {
    const bad = [
      '', 'x', '....', '0.1..', '9.1..--', '-1.1..--', '1.1..', '1.1..---', '1.1..-', '1..-.--', '1.11..--', '1.1234567..--------', '1.z..--', '1.1..7R0-',
      '1.1.1.--', '1.1.00.--', '1.1.a.--', '1.1.-1.--', '1.1..2R0-', '1.1..0X0-', '1.1..0R1-', '1.1..0R-1-', '1.1..999999999-', '2.1..----.',
      '1.1..' + '-'.repeat(500), '99999999.1..--', '1.1..0R0',
    ];
    for (const code of bad) expect(decodeMachine(code), code).toBeNull();
    expect(decodeMachine(undefined as unknown as string)).toBeNull();
  });
  it('hält Zustände in den Grenzen und räumt Verweise auf', () => {
    let m = emptyMachine('1', 1);
    for (let i = 0; i < 20; i++) m = addState(m);
    expect(m.rules).toHaveLength(MAX_STATES);
    m = setRule(m, 0, 0, { write: '1', move: 'R', next: 7 });
    m = toggleEnd(m, 7);
    const less = removeState(m);
    expect(less.rules).toHaveLength(7);
    expect(less.rules[0]![0]).toBeNull();
    expect(less.ends.every((q) => q < 7)).toBe(true);
    let one = less;
    for (let i = 0; i < 20; i++) one = removeState(one);
    expect(one.rules).toHaveLength(1);
    expect(toggleEnd(toggleEnd(one, 0), 0).ends).toEqual(one.ends);
  });
  it('säubert Wörter', () => {
    expect(cleanWord('1x0<1>', ['0', '1'])).toBe('101');
    expect(cleanWord('1'.repeat(99), ['1'])).toHaveLength(MAX_WORD);
    expect(cleanWord('', ['1'])).toBe('');
    expect(inputAlphabet(emptyMachine('abXY'))).toEqual(['a', 'b']);
    expect(inputAlphabet(emptyMachine('XY'))).toEqual(['X', 'Y']);
    expect(columns(emptyMachine('01'))).toEqual([BLANK, '0', '1']);
  });
});

describe('Eigene Maschine', () => {
  it('jede Musterlösung besteht ihren Auftrag', () => {
    for (const g of GOALS) {
      if (!g.solution) continue;
      const v = judge(g.solution, g);
      expect(v.kind, g.id).toBe('ok');
      if (v.kind === 'ok') expect(v.words).toBe(allWords(g.input, CHECK_LENGTH).length);
      expect(decodeMachine(encodeMachine(g.solution)), g.id).not.toBeNull();
      expect(g.solution.symbols.join(''), g.id).toBe(g.symbols);
    }
    expect(goalById('gibtesnicht').id).toBe('flip');
  });
  it('leere, freie, falsche und endlose Maschinen', () => {
    expect(judge(emptyMachine('01'), goalById('flip')).kind).toBe('empty');
    expect(judge(emptyMachine('01'), goalById('frei')).kind).toBe('free');
    const same = buildMachine(2, '01', [1], `0 0 1 R 0; 0 1 1 R 0`);
    const v = judge(same, goalById('flip'));
    expect(v).toMatchObject({ kind: 'wrong', word: '1' });
    expect(verdictText(de, v, goalById('flip')).text).toBe('Bei 1: erwartet 0, deine Maschine liefert 1.');
    const run = buildMachine(2, '01', [1], `0 _ _ R 0`);
    const l = judge(run, goalById('flip'));
    expect(l.kind).toBe('limit');
    expect(verdictText(de, l, goalById('flip')).text).toContain('angehalten nach 500 Schritten');
    const accept = buildMachine(2, '1', [0], `0 1 1 R 0`);
    const w = judge(accept, goalById('even'));
    expect(w).toMatchObject({ kind: 'wrong', word: '1' });
    expect(verdictText(de, w, goalById('even')).text).toContain('nicht akzeptiert');
  });
  it('die vorbereitete Fehlersuche hat genau den beschriebenen Fehler', () => {
    const preset = sim.presets!.find((p) => p.id === 'find-bug')!;
    const m = decodeMachine(String(preset.values.tm))!;
    expect(judge(m, goalById('flip'))).toMatchObject({ kind: 'wrong', word: '1' });
  });
  it('Ergebnis und Regelzeilen als Text', () => {
    const r = simulate(exampleById('inc').machine, '1011', 100);
    expect(outcome(de, { kind: 'compute' }, r).text).toBe('Band: 1100');
    expect(outcome(de, { kind: 'decide' }, r).text).toBe('akzeptiert');
    expect(outcome(de, null, simulate(exampleById('pendel').machine, '1', 20)).text).toBe('Angehalten nach 20 Schritten');
    expect(rulesOf(de, exampleById('flip').machine, 0)).toEqual(['□ → □ N q1', '0 → 1 R q0', '1 → 0 R q0']);
    expect(rulesOf(de, exampleById('flip').machine, 1)).toEqual(['keine Regel (Halt)']);
  });
});

describe('Aufgaben', () => {
  const tasks = Array.from({ length: 10 * TASK_COUNT }, (_, i) => makeTask(i + 1));
  it('zwölf Arten, je sechs auf zwei Niveaus, reproduzierbar', () => {
    expect(TASK_COUNT).toBeGreaterThanOrEqual(10);
    for (const t of tasks) {
      expect(t.kind).toBe(((t.n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(makeTask(t.n)).toEqual(t);
    }
  });
  it('genau eine Antwort ist richtig', () => {
    for (const t of tasks) {
      for (const lang of ['de', 'en'] as const) {
        expect(t.question[lang].length, `${t.n}`).toBeGreaterThan(20);
        expect(t.solution[lang].length, `${t.n}`).toBeGreaterThan(5);
        expect(t.question[lang] + t.solution[lang]).not.toMatch(/undefined|NaN/);
      }
      if (t.options) {
        expect(t.options.length, `${t.n}`).toBeGreaterThanOrEqual(3);
        expect(new Set(t.options.map((o) => o.de)).size, `${t.n}`).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(t.options.filter((_, i) => checkTask(t, String(i + 1)) === 'ok')).toHaveLength(1);
      } else {
        expect(checkTask(t, String(t.answer)), `${t.n}`).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
    }
  });
  it('die Lösungen stimmen, unabhängig nachgerechnet', () => {
    for (const t of tasks) {
      const chosen = t.options?.[t.answer]!;
      if (t.kind === 1) {
        const c = t.config!;
        const r = ruleFor(t.machine!, c.q, readAt(c, c.head))!;
        expect(chosen.de).toBe(`${r.write === BLANK ? '□' : r.write} ${r.move} q${r.next}`);
      } else if (t.kind === 3) {
        const w = /steht (\d+)\./.exec(t.question.de)![1]!;
        expect(Number.parseInt(chosen.de, 2)).toBe(Number.parseInt(w, 2) + 1);
      } else if (t.kind === 4) {
        const e = EXAMPLES.find((x) => x.machine === t.machine)!;
        for (const [i, o] of t.options!.entries()) expect(e.reference(o.de)!.accept, `${t.n} ${o.de}`).toBe(i === t.answer);
      } else if (t.kind === 7) {
        expect(chosen).toBe(EXAMPLES.find((x) => x.machine === t.machine)!.title);
      } else if (t.kind === 8) {
        const e = EXAMPLES.find((x) => x.title.de === EXAMPLES.find((y) => t.question.de.includes(y.task.de))!.title.de)!;
        for (const [i, o] of t.options!.entries()) {
          const want = e.reference(o.de)!;
          const got = simulate(t.machine!, o.de, 500);
          const fails = e.kind === 'compute' ? got.last.tape !== want.tape : got.accepted !== want.accept;
          expect(fails, `${t.n} ${o.de}`).toBe(i === t.answer);
        }
      } else if (t.kind === 9) {
        const r = simulate(t.machine!, '', 100);
        expect(r.halted).toBe(true);
        expect([...r.last.tape].filter((c) => c === '1')).toHaveLength(t.answer);
      }
    }
  });
  it('Band nach k Schritten', () => {
    for (const t of tasks.filter((x) => x.kind === 2)) {
      const k = Number(/nach (\d+) Schritten/.exec(t.question.de)![1]);
      const w = t.config!.tape;
      const after = runMachine(t.machine!, w, 500).steps[k]!.state.tape;
      expect(t.options![t.answer]!.de).toBe(showTape(after));
    }
  });
  it('kleine Biber halten immer', () => {
    for (let s = 0; s < 200; s++) expect(simulate(smallBeaver(seededRandom(s + 1)), '', 40).halted).toBe(true);
  });
  it('unsinnige Eingaben', () => {
    for (const n of [Number.NaN, -3, 0, 1e15, 2.6]) expect(() => makeTask(n)).not.toThrow();
    expect(makeTask(-3).n).toBe(1);
    expect(makeTask(1e15).n).toBe(9999);
    const t = makeTask(1);
    for (const a of ['', 'x', '-1', '1.5', '999999999', '9']) expect(checkTask(t, a)).toBe('invalid');
  });
});

describe('Parameter, Beispiele und Texte', () => {
  const valid = (values: Record<string, unknown>) =>
    Object.fromEntries(sim.params.map((d) => [d.key, sanitize(d, d.key in values ? values[d.key] : d.default)]));
  it('jedes Beispiel setzt gültige Werte, die erhalten bleiben', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    for (const p of sim.presets!) {
      const merged = { ...defaultValues(sim.params), ...p.values };
      expect(valid(merged), p.id).toEqual(merged);
      const tm = String((merged as Record<string, unknown>).tm);
      if (tm) expect(decodeMachine(tm), p.id).not.toBeNull();
    }
  });
  it('fängt negative und viel zu große Werte aus Links ab', () => {
    const v = valid({ k: -50, lim: 1e12, cn: 999, sp: -1, qn: -7, w: '1'.repeat(400), tm: 'x'.repeat(4000) }) as Record<string, unknown>;
    expect(v.k).toBe(0);
    expect(v.lim).toBe(MAX_LIMIT);
    expect(v.cn).toBe(10);
    expect(v.sp).toBe(1);
    expect(v.qn).toBe(1);
    expect(String(v.w).length).toBeLessThanOrEqual(MAX_WORD);
    expect(String(v.tm).length).toBeLessThanOrEqual(CODE_LENGTH);
    expect(decodeMachine(String(v.tm))).toBeNull();
  });
  it('mindestens vier Ansichten', () => {
    const mode = sim.params.find((p) => p.key === 'mode')!;
    expect('options' in mode && mode.options.length).toBe(6);
  });
  it('Deutsch und Englisch haben dieselben Schlüssel und Platzhalter', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const [key, s] of Object.entries(STRINGS.de)) {
      const holes = (x: string) => [...x.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      expect(holes((STRINGS.en as Record<string, string>)[key]!), key).toEqual(holes(s));
    }
  });
  it('das Lernmaterial verweist nur auf gültige Maschinen', () => {
    for (const lang of ['de', 'en']) {
      const doc = readFileSync(`src/content/simulations/${lang}/turingmaschine.md`, 'utf8');
      const links = [...doc.matchAll(/\]\(\?([^)]*)\)/g)].map((m) => new URLSearchParams(m[1]));
      expect(links.length).toBeGreaterThan(10);
      for (const q of links) {
        const tm = q.get('tm');
        if (tm) expect(decodeMachine(tm), tm).not.toBeNull();
        const w = q.get('w');
        const m = q.get('m');
        if (w && m && m !== 'eigen') expect(cleanWord(w, exampleById(m).input), `${m} ${w}`).toBe(w);
      }
    }
  });
  it('jedes Bild steht in docs/BILDER.md und in der Wunschliste', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    const list = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const file of Object.values(IMAGES)) {
      expect(doc, file).toContain(`src/assets/sims/turingmaschine/${file}`);
      expect(list, file).toContain(`\`${file}\``);
    }
    expect(existsSync('docs/informatik/steckbriefe/turingmaschine.md')).toBe(true);
  });
});
