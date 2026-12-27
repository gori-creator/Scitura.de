/**
 * Tests der Simulation „Programmieren Schritt für Schritt“: Ausführung mit
 * Aufzeichnung, Tracetabelle, Aufruf nach dem Programm, Testfälle der
 * Übungen, Fehlermeldungen und Grenzen, Aufgaben. Prüfwerte aus dem
 * Steckbrief (docs/informatik/steckbriefe/pseudocode-werkstatt.md).
 */
import { describe, expect, it } from 'vitest';
import { decodeSource, encodeSource } from '../src/sim-core/info';
import {
  columnName,
  definesFunction,
  errorText,
  firstFailing,
  MAX_RECORDED,
  MAX_STEPS,
  MAX_TRACE_ROWS,
  RESULT_VAR,
  readProgram,
  runCase,
  runProgram,
  runTests,
  short,
  testVerdict,
  trimSource,
  withCall,
} from '../src/simulations/informatik/pseudocode-werkstatt/model';
import { categoryOf, fieldOptions, paletteFor, PALETTE, variableNames } from '../src/simulations/informatik/pseudocode-werkstatt/palette';
import { EXAMPLE_IDS, EXAMPLES, exampleById, EXERCISE_IDS, EXERCISES, exerciseById } from '../src/simulations/informatik/pseudocode-werkstatt/programs';
import { windowStart } from '../src/simulations/informatik/pseudocode-werkstatt/scene-code';
import { STRINGS } from '../src/simulations/informatik/pseudocode-werkstatt/strings';
import { checkTask, makeTask, parseAnswer, TASK_COUNT } from '../src/simulations/informatik/pseudocode-werkstatt/tasks';
import { IMAGES } from '../src/simulations/informatik/pseudocode-werkstatt/tiles';

const out = (code: string, call = '') => runProgram(code, call).output;

describe('Ausführung und Prüfwerte', () => {
  it('Summe mit while: Ausgabe 15, Tracetabelle s = 0, 1, 3, 6, 10, 15', () => {
    const r = runProgram(exampleById('summe').code);
    expect(r.output).toEqual(['15']);
    expect(r.error).toBeNull();
    const s = r.trace.rows.filter((x) => x.cells.s !== undefined).map((x) => x.cells.s);
    expect(s).toEqual(['0', '1', '3', '6', '10', '15']);
    // Bedingung 6-mal geprüft (5-mal True, 1-mal False)
    const conds = r.trace.rows.filter((x) => x.cond);
    expect(conds).toHaveLength(6);
    expect(conds[5]!.cond.endsWith('False')).toBe(true);
    expect(r.counts.conditions).toBe(6);
  });

  it('for mit range(1, 5): i = 1 … 4, s = 1, 3, 6, 10', () => {
    const r = runProgram('s = 0\nfor i in range(1, 5):\n    s = s + i\nprint(s)');
    expect(r.output).toEqual(['10']);
    expect(r.trace.rows.filter((x) => x.cells.i !== undefined).map((x) => x.cells.i)).toEqual(['1', '2', '3', '4']);
    expect(r.trace.rows.filter((x) => x.cells.s !== undefined).map((x) => x.cells.s)).toEqual(['0', '1', '3', '6', '10']);
  });

  it('Ganzzahldivision, Rest und Runden wie in Python', () => {
    expect(out('print(17 // 5, 17 % 5, -7 // 2, round(2.5), 7 / 2)')).toEqual(['3 2 -4 2 3.5']);
  });

  it('Beispiel Variablen: b behält den Wert, Tausch mit Hilfsvariable', () => {
    expect(out(exampleById('variablen').code)).toEqual(['10 4', '4 10']);
  });

  it('Quadratzahlen, Notenstufen, Maximum, Vokale', () => {
    expect(out(exampleById('quadrate').code)).toEqual(['1 1', '2 4', '3 9', '4 16', '5 25']);
    expect(out(exampleById('noten').code)).toEqual(['Note 3']);
    expect(out(exampleById('maximum').code)).toEqual(['Maximum: 9']);
    expect(out(exampleById('vokale').code)).toEqual(['4 Vokale', 'I k']);
  });

  it('Funktionen: area und total_area, größte Tiefe 3', () => {
    const r = runProgram(exampleById('funktion').code);
    expect(r.output).toEqual(['12', '22']);
    expect(r.counts.maxDepth).toBe(3);
    expect(r.counts.calls).toBe(4);
  });

  it('Rekursion: factorial(4) = 24 mit 4 Aufrufen und Tiefe 5 (mit Hauptprogramm)', () => {
    const r = runProgram(exampleById('rekursion').code);
    expect(r.output).toEqual(['24']);
    expect(r.counts.calls).toBe(4);
    expect(r.counts.maxDepth).toBe(5);
    const deepest = Math.max(...r.steps.map((s) => s.state.stack.length));
    expect(deepest).toBe(5);
    // Rückgabewerte in der Tracetabelle: 1, 2, 6, 24
    expect(r.trace.rows.filter((x) => x.cells['→ factorial'] !== undefined).map((x) => x.cells['→ factorial'])).toEqual(['1', '2', '6', '24']);
  });

  it('factorial(5) = 120, factorial(0) = 1', () => {
    const code = exampleById('rekursion').code.replace('print(factorial(4))', 'print(factorial(5), factorial(0))');
    expect(out(code)).toEqual(['120 1']);
  });

  it('Euclidean algorithm: gcd(48, 18) = 6 über 48, 18 → 18, 12 → 12, 6 → 6, 0', () => {
    const r = runProgram(exampleById('ggt').code);
    expect(r.output).toEqual(['6']);
    const b = r.trace.rows.filter((x) => x.cells['b (gcd)'] !== undefined).map((x) => x.cells['b (gcd)']);
    expect(b).toEqual(['18', '12', '6', '0']);
  });

  it('Primzahlen bis 30: 10 Stück', () => {
    expect(out(exampleById('primzahlen').code)).toEqual(['[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]', '10 Primzahlen']);
  });

  it('jedes Beispiel ist fehlerfrei lesbar und hat Titel, Idee und Bild', () => {
    for (const e of EXAMPLES) {
      expect(readProgram(e.code).error, e.id).toBeNull();
      expect(e.title.de && e.title.en && e.idea.de && e.idea.en, e.id).toBeTruthy();
      expect(Object.keys(IMAGES), e.id).toContain(e.image);
    }
    expect(new Set(EXAMPLE_IDS).size).toBe(EXAMPLES.length);
    expect(EXAMPLES.length).toBeGreaterThanOrEqual(12);
  });

  it('nur fehler und endlos enden mit Fehler', () => {
    for (const e of EXAMPLES) {
      const r = runProgram(e.code, e.call);
      expect(r.error !== null, e.id).toBe(e.id === 'fehler' || e.id === 'endlos');
    }
  });
});

describe('Fehler und Grenzen', () => {
  it('Index außerhalb nennt Zeile 4 und den gültigen Bereich', () => {
    const r = runProgram(exampleById('fehler').code);
    expect(r.error!.line).toBe(4);
    expect(r.errorText!.de).toContain('Zeile 4');
    expect(r.errorText!.de).toContain('0 bis 2');
    expect(r.errorText!.en.length).toBeGreaterThan(20);
    expect(r.steps[r.steps.length - 1]!.state.kind).toBe('error');
  });

  it('Endlosschleife: angehalten nach 10000 Schritten, Aufzeichnung gekürzt', () => {
    const r = runProgram(exampleById('endlos').code);
    expect(r.error!.kind).toBe('limit');
    expect(r.errorText!.de).toContain(`Angehalten nach ${MAX_STEPS} Schritten`);
    expect(r.steps.length).toBeLessThanOrEqual(MAX_RECORDED);
    expect(r.truncated).toBe(true);
    expect(r.trace.rows.length).toBe(MAX_TRACE_ROWS);
    expect(r.trace.truncated).toBe(true);
    expect(r.steps[r.steps.length - 1]!.state.kind).toBe('error');
  });

  it('Schreibfehler: kein Lauf, Meldung mit Zeile', () => {
    const r = runProgram('x = 1\nif x > 0\n    print(x)');
    expect(r.syntax).not.toBeNull();
    expect(r.syntax!.line).toBe(2);
    expect(r.steps).toHaveLength(0);
    expect(r.errorText!.de).toMatch(/Zeile 2/);
  });

  it('falsch geschriebener Name: Vorschlag des ähnlichen Namens', () => {
    const r = runProgram('total = 3\nprint(totl)');
    expect(r.errorText!.de).toContain('„total“');
  });

  it('Text + Zahl: Hinweis auf str(…)', () => {
    expect(runProgram('x = 5\nprint("x = " + x)').errorText!.de).toContain('str(');
  });

  it('Rekursion ohne Abbruch: Aufruftiefe', () => {
    const r = runProgram('def f(n):\n    return f(n - 1)\nprint(f(3))');
    expect(r.error!.kind).toBe('limit');
    expect(r.errorText!.de).toContain('Aufruftiefe');
  });

  it('eigene Schrittgrenze wird eingehalten', () => {
    const r = runProgram('while True:\n    pass', '', 50);
    expect(r.counts.steps).toBe(50);
    expect(r.errorText!.de).toContain('Angehalten nach 50 Schritten');
  });
});

describe('Aufruf nach dem Programm', () => {
  it('withCall hängt eine Zeile an und merkt sich ihre Nummer', () => {
    expect(withCall('a = 1\n\n', 'f(2)')).toEqual({ source: `a = 1\n${RESULT_VAR} = f(2)`, callLine: 2 });
    expect(withCall('a = 1', '  ')).toEqual({ source: 'a = 1', callLine: 0 });
    expect(withCall('', 'len([1])')).toEqual({ source: `${RESULT_VAR} = len([1])`, callLine: 1 });
  });

  it('max_value([3, 7, 2]) ergibt 7; die Anzeige zeigt den Aufruf ohne Hilfsvariable', () => {
    const e = exampleById('aufruf');
    const r = runProgram(e.code, e.call);
    expect(r.result).toBe('7');
    expect(r.lines[r.callLine - 1]).toBe('max_value([3, 7, 2])');
    expect(r.steps.some((s) => s.state.vars.some((v) => v.name === RESULT_VAR))).toBe(false);
    const last = r.steps[r.steps.length - 1]!;
    expect(last.state.kind).toBe('end');
    expect(last.text.de).toContain('ergibt 7');
  });

  it('Fehler im Aufruf heißt „im Aufruf nach dem Programm“', () => {
    const r = runProgram('def f(n):\n    return n', 'g(1)');
    expect(r.error!.line).toBe(r.callLine);
    expect(r.errorText!.de).toContain('Aufruf');
    expect(r.errorText!.de).not.toContain(RESULT_VAR);
    expect(errorText(r.error!, 0).de).toContain('Zeile 3');
  });

  it('Rückkehr aus dem Aufruf: Satz nennt den Aufruf nach dem Programm', () => {
    const r = runProgram('def f(n):\n    return n * 2', 'f(4)');
    const ret = r.steps.find((s) => s.state.kind === 'return')!;
    expect(ret.text.de).toContain('gibt 8 zurück');
    expect(ret.text.de).toContain('Aufruf nach dem Programm');
    expect(r.result).toBe('8');
  });
});

describe('Schritte, Variablen und Aufrufstapel', () => {
  it('erster Schritt: noch keine Variable; Zuweisung zeigt alt → neu', () => {
    const r = runProgram('x = 3\nx = x + 1');
    expect(r.steps[0]!.state.kind).toBe('start');
    expect(r.steps[0]!.state.vars).toEqual([]);
    const s2 = r.steps[2]!;
    expect(s2.text.de).toContain('x war 3, bekommt jetzt den Wert 4');
    expect(s2.text.de).toContain('keine Gleichung');
    const x = s2.state.vars.find((v) => v.name === 'x')!;
    expect(x).toMatchObject({ value: '4', old: '3', changed: true, created: false });
  });

  it('b = a + 1 ändert sich nicht, wenn a sich ändert', () => {
    const r = runProgram('a = 3\nb = a + 1\na = 10');
    const last = r.steps[r.steps.length - 1]!.state.vars;
    expect(last.find((v) => v.name === 'b')!.value).toBe('4');
    expect(last.find((v) => v.name === 'a')!.value).toBe('10');
  });

  it('lokale Variablen tragen den Funktionsnamen und verschwinden nach der Rückkehr', () => {
    const r = runProgram('def f(n):\n    m = n + 1\n    return m\nk = f(2)');
    const inside = r.steps.find((s) => s.state.vars.some((v) => v.name === 'm'))!;
    expect(inside.state.vars.find((v) => v.name === 'm')!.scope).toBe('f');
    expect(inside.state.stack.map((f) => f.name)).toEqual([null, 'f']);
    expect(inside.state.stack[1]!.args).toContain('n = 2');
    const end = r.steps[r.steps.length - 1]!;
    expect(end.state.vars.map((v) => v.name)).toEqual(['k']);
    expect(r.trace.columns).toContain(columnName('m', 'f'));
  });

  it('def legt fest, führt nicht aus', () => {
    const r = runProgram('def f():\n    print(1)\nprint(2)');
    expect(r.steps[1]!.state.kind).toBe('def');
    expect(r.steps[1]!.text.de).toContain('noch nicht ausgeführt');
    expect(r.output).toEqual(['2']);
  });

  it('Listenänderung (append, Element setzen) erscheint in der Tracetabelle', () => {
    const r = runProgram('a = [1, 2]\na.append(3)\na[0] = 9');
    const cells = r.trace.rows.map((x) => x.cells.a);
    expect(cells).toEqual(['[1, 2]', '[1, 2, 3]', '[9, 2, 3]']);
    expect(r.steps.some((s) => s.text.de.includes('Index 0 war 1, ist jetzt 9'))).toBe(true);
  });

  it('break und else werden als Schritte genannt', () => {
    const r = runProgram('for i in range(5):\n    if i == 2:\n        break\nif i > 5:\n    pass\nelse:\n    print(i)');
    expect(r.steps.some((s) => s.state.kind === 'break')).toBe(true);
    expect(r.steps.some((s) => s.state.kind === 'else')).toBe(true);
    expect(r.output).toEqual(['2']);
  });

  it('Zeilen der Tracetabelle verweisen auf Schritte in Reihenfolge', () => {
    const r = runProgram(exampleById('primzahlen').code);
    for (let i = 1; i < r.trace.rows.length; i++) expect(r.trace.rows[i]!.step).toBeGreaterThanOrEqual(r.trace.rows[i - 1]!.step);
    for (const s of r.steps) expect(s.state.rows).toBeLessThanOrEqual(r.trace.rows.length);
  });

  it('Zähler je Schritt wachsen nur', () => {
    const r = runProgram(exampleById('ggt').code);
    for (let i = 1; i < r.steps.length; i++) {
      for (const k of ['assignments', 'conditions', 'calls']) expect(r.steps[i]!.counters[k]!).toBeGreaterThanOrEqual(r.steps[i - 1]!.counters[k] ?? 0);
    }
    expect(r.steps[r.steps.length - 1]!.counters.calls).toBe(1);
  });
});

describe('Übungen mit Testfällen', () => {
  it('Musterlösung besteht alle Fälle, Startprogramm nicht alle', () => {
    for (const ex of EXERCISES) {
      const sol = runTests(ex.solution, ex);
      expect(sol.passed, `${ex.id} Lösung`).toBe(ex.tests.length);
      expect(sol.missing).toBe(false);
      const start = runTests(ex.starter, ex);
      expect(start.syntax, `${ex.id} Start`).toBeNull();
      expect(start.passed, `${ex.id} Start`).toBeLessThan(ex.tests.length);
      expect(definesFunction(readProgram(ex.starter).program!, ex.fn)).toBe(true);
    }
  });

  it('mindestens 10 Übungen auf zwei Niveaus, eindeutige Kennungen', () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(10);
    expect(EXERCISES.filter((e) => e.level === 'basic').length).toBeGreaterThanOrEqual(5);
    expect(EXERCISES.filter((e) => e.level === 'advanced').length).toBeGreaterThanOrEqual(5);
    expect(new Set(EXERCISE_IDS).size).toBe(EXERCISES.length);
    for (const ex of EXERCISES) expect(ex.tests.length, ex.id).toBeGreaterThanOrEqual(3);
  });

  it('print statt return: erhalten None, Ausgabe steht trotzdem da', () => {
    const run = runTests(exerciseById('double').starter, exerciseById('double'));
    expect(run.results[0]).toMatchObject({ status: 'fail', got: 'None', output: ['6'] });
  });

  it('max_value mit best = 0 scheitert nur am negativen Fall', () => {
    const ex = exerciseById('max_value');
    const run = runTests(ex.starter, ex);
    expect(run.results.map((r) => r.status)).toEqual(['pass', 'fail', 'pass']);
    expect(run.results[1]!.got).toBe('0');
    expect(firstFailing(run)).toBe(1);
  });

  it('sum_to mit range(1, n) besteht nur n = 0', () => {
    const ex = exerciseById('sum_to');
    expect(runTests(ex.starter, ex).results.map((r) => r.got)).toEqual(['6', '0', '0', '45']);
  });

  it('factorial ohne Abbruch: Fehler statt falschem Wert', () => {
    const ex = exerciseById('factorial');
    const run = runTests(ex.starter, ex);
    expect(run.results.every((r) => r.status === 'error')).toBe(true);
    expect(run.results[0]!.message!.de).toContain('Aufruftiefe');
  });

  it('Texte und Kommazahlen werden in Python-Schreibweise verglichen', () => {
    expect(runCase('def r(t):\n    return t', { call: 'r("ab")', expect: "'ab'" }).status).toBe('pass');
    expect(runCase('def h(x):\n    return x / 2', { call: 'h(3)', expect: '1.5' }).status).toBe('pass');
    expect(runCase('def h(x):\n    return x / 2', { call: 'h(4)', expect: '2' }).status).toBe('fail');
  });

  it('fehlende Funktion und Schreibfehler', () => {
    const ex = exerciseById('double');
    const missing = runTests('def twice(n):\n    return 2 * n', ex);
    expect(missing.missing).toBe(true);
    expect(testVerdict(missing, ex.fn).de).toContain('fehlt die Funktion double');
    const bad = runTests('def double(n)\n    return n', ex);
    expect(bad.syntax).not.toBeNull();
    expect(testVerdict(bad, ex.fn).de).toContain('Zeile 1');
  });

  it('alle bestanden: Satz sagt, dass Tests nichts beweisen', () => {
    const ex = exerciseById('is_even');
    expect(testVerdict(runTests(ex.solution, ex), ex.fn).de).toContain('beweisen aber nicht');
  });
});

describe('Aufgaben', () => {
  it('12 Arten, 1–6 Grundniveau, 7–12 erhöht', () => {
    expect(TASK_COUNT).toBe(12);
    for (let n = 1; n <= 12; n++) expect(makeTask(n).level).toBe(n <= 6 ? 'basic' : 'advanced');
    expect(makeTask(13).kind).toBe(1);
  });

  it('jede Aufgabe ist lösbar und die richtige Antwort wird erkannt (viele Nummern)', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      const right = t.options ? String(t.answer + 1) : String(t.answer);
      expect(checkTask(t, right), `Aufgabe ${n}`).toBe('ok');
      expect(t.question.de && t.question.en && t.solution.de && t.solution.en).toBeTruthy();
      if (t.options) {
        expect(t.options.length, `Aufgabe ${n}`).toBe(4);
        expect(new Set(t.options.map((o) => o.de)).size, `Aufgabe ${n} doppelte Antwort`).toBe(4);
        const wrong = String(((t.answer + 1) % 4) + 1);
        expect(checkTask(t, wrong)).toBe('wrong');
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
    }
  });

  it('Antworten aus echten Läufen: Tausch, range, Fehlerzeile, Aufrufe', () => {
    const t2 = makeTask(2);
    expect(t2.answer).toBe(Number(/y = (\d+)/.exec(t2.code)![1]));
    const t3 = makeTask(3);
    const [, a, b] = /range\((\d+), (\d+)\)/.exec(t3.code)!;
    expect(t3.answer).toBe(Number(b) - Number(a));
    for (const n of [10, 22, 34]) expect([4, 5]).toContain(makeTask(n).answer);
    const t12 = makeTask(12);
    expect(t12.answer).toBe(runProgram(t12.code).counts.calls);
  });

  it('Eingaben: Komma, Minuszeichen, ungültige Eingaben', () => {
    expect(parseAnswer('3,5')).toBe(3.5);
    expect(parseAnswer('−4')).toBe(-4);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('abc')).toBeNull();
    const t = makeTask(1);
    expect(checkTask(t, '7')).toBe('invalid');
    expect(checkTask(t, 'x')).toBe('invalid');
  });
});

describe('Palette, Anzeige-Hilfen und Texte', () => {
  it('Palette: jeder Block ist gültiger Code; eigene Funktionen kommen dazu', () => {
    for (const item of PALETTE) expect(readProgram(item.code).error, item.id).toBeNull();
    const body = readProgram('def f(a, b):\n    return a').program!.body;
    const items = paletteFor(body);
    expect(items.some((i) => i.code === 'print(f(1, 1))')).toBe(true);
  });

  it('Kategorien und Vorschläge', () => {
    const p = readProgram('numbers = [1]\nfor x in numbers:\n    numbers.append(x)\ndef g(n):\n    return n').program!;
    expect(categoryOf(p.body[0]!)).toBe('list');
    expect(categoryOf(p.body[1]!)).toBe('list');
    expect(categoryOf(p.body[2]!)).toBe('func');
    expect(variableNames(p.body)).toEqual(expect.arrayContaining(['numbers', 'x', 'n']));
    expect(fieldOptions(p.body, 'iter').map((o) => o.code)).toContain('numbers');
    expect(fieldOptions([], 'cond').length).toBeGreaterThan(0);
  });

  it('Ausschnitt des Codes folgt der aktiven Zeile', () => {
    expect(windowStart(10, 20, 5)).toBe(0);
    expect(windowStart(40, 10, 1)).toBe(0);
    expect(windowStart(40, 10, 20)).toBe(14);
    expect(windowStart(40, 10, 40)).toBe(30);
  });

  it('Hilfen: short, trimSource, Link-Kodierung', () => {
    expect(short('abcdef', 4)).toBe('abc…');
    expect(trimSource('a = 1\r\n\n  ')).toBe('a = 1');
    const code = exampleById('funktion').code;
    expect(decodeSource(encodeSource(code))).toBe(code);
  });

  it('englische Texte haben dieselben Schlüssel und Platzhalter', () => {
    const de = STRINGS.de as Record<string, string>;
    const en = STRINGS.en as Record<string, string>;
    expect(Object.keys(en).sort()).toEqual(Object.keys(de).sort());
    for (const k of Object.keys(de)) {
      const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
      expect(ph(en[k]!), k).toEqual(ph(de[k]!));
    }
  });

  it('neun Bildschlüssel mit WebP-Dateien', () => {
    expect(Object.keys(IMAGES)).toHaveLength(9);
    for (const f of Object.values(IMAGES)) expect(f).toMatch(/^[a-z]+\.webp$/);
  });
});
