import { describe, expect, it } from 'vitest';
import {
  countStmts,
  customError,
  decodeSource,
  encodeSource,
  ERROR_CODES,
  errorMessage,
  formatFloat,
  hasMessage,
  Interpreter,
  LangError,
  parseExpression,
  parseProgram,
  printExpr,
  printProgram,
  PyList,
  repr,
  roundHalfEven,
  runSource,
  similarName,
  tokenize,
  type Builtin,
  type TraceEvent,
} from '../src/sim-core/info';

/** Ausgabe eines Programms (Fehler → Code des Fehlers). */
function out(src: string): string[] {
  const r = runSource(src);
  if (r.error) throw new Error(`${r.error.code} in Zeile ${r.error.line}: ${errorMessage(r.error, 'de')}`);
  return r.output;
}

function errorOf(src: string): LangError {
  const r = runSource(src);
  if (!r.error) throw new Error('kein Fehler');
  return r.error;
}

describe('Grenzen gegen Programme, die die Seite lahmlegen', () => {
  it('hält Listen an, die sich selbst enthalten', () => {
    expect(errorOf('a = []\na.append(a)\nprint(a)').code).toBe('nestLimit');
    expect(errorOf('a = [0]\na[0] = a').code).toBe('nestLimit');
    expect(errorOf('a = [[]]\nb = a[0]\nb.insert(0, a)').code).toBe('nestLimit');
  });
  it('hält Listen an, die sich in jedem Schritt verdoppeln', () => {
    expect(errorOf('a = [0]\nfor i in range(40):\n    a = [a, a]').code).toBe('nestLimit');
    expect(errorOf('a = [0]\nfor i in range(40):\n    a = [a] * 2').code).toBe('nestLimit');
  });
  it('schreibt nachträglich gewachsene Listen verkürzt und vergleicht sie nicht', () => {
    const grow = 'x = [0]\na = [x] * 900\nfor i in range(900):\n    x.append(i)\n';
    expect(out(`${grow}print(a)`)).toEqual(['[...]']);
    expect(errorOf(`${grow}b = a == a[0:900]`).code).toBeTruthy();
    expect(errorOf(`${grow}print(a == [x])`).code).toBe('nestLimit');
  });
  it('erlaubt übliche verschachtelte Listen', () => {
    expect(out('g = []\nfor i in range(30):\n    g.append([i] * 30)\nprint(len(g), g[29][0])')).toEqual(['30 29']);
    expect(out('print([[1, 2], [3, [4]]])')).toEqual(['[[1, 2], [3, [4]]]']);
  });
  it('meldet zu tiefe Klammern und Vorzeichen als Schreibfehler', () => {
    const code = (s: string) => {
      try {
        parseProgram(s);
        return '';
      } catch (e) {
        return (e as LangError).code;
      }
    };
    expect(code(`x = ${'('.repeat(1700)}1${')'.repeat(1700)}`)).toBe('tooDeep');
    expect(code(`x = ${'['.repeat(1700)}1${']'.repeat(1700)}`)).toBe('tooDeep');
    expect(code(`x = ${'-'.repeat(3000)}1`)).toBe('tooDeep');
    expect(code(`x = ${'not '.repeat(900)}1`)).toBe('tooDeep');
    expect(code(`x = ${'2**'.repeat(1200)}1`)).toBe('tooDeep');
    expect(code(`x = ${'('.repeat(25)}1${')'.repeat(25)}`)).toBe('');
    expect(out(`print(${'1+'.repeat(1900)}1)`)).toEqual(['1901']);
  });
  it('nennt bei zu viel Ausgabe die Ausgabe, nicht eine Liste', () => {
    const e = errorOf('while True:\n    print(1)');
    expect(e.code).toBe('outputLimit');
    expect(errorMessage(e, 'de')).toContain('500 Ausgabezeilen');
  });
  it('sagt, wenn ein Wert nicht in der Liste vorkommt', () => {
    expect(errorMessage(errorOf('print([1, 2].index(5))'), 'de')).toContain('5 in der Liste gesucht');
  });
});

describe('Lexer', () => {
  it('erzeugt INDENT und DEDENT', () => {
    const kinds = tokenize('if x:\n    y = 1\nz = 2').map((t) => t.kind);
    expect(kinds).toEqual(['kw', 'name', 'op', 'newline', 'indent', 'name', 'op', 'num', 'newline', 'dedent', 'name', 'op', 'num', 'newline', 'eof']);
  });

  it('überspringt Kommentare und Leerzeilen', () => {
    const toks = tokenize('# Kommentar\n\nx = 1  # hinten\n');
    expect(toks.filter((t) => t.kind === 'name').map((t) => t.value)).toEqual(['x']);
  });

  it('verbindet Zeilen innerhalb von Klammern', () => {
    const r = runSource('x = [1,\n  2,\n  3]\nprint(x)');
    expect(r.output).toEqual(['[1, 2, 3]']);
  });

  it('Tabulator zählt als 4 Leerzeichen', () => {
    expect(out('for i in range(2):\n\tprint(i)')).toEqual(['0', '1']);
  });

  it('meldet falsche Einrückung, unbekannte Zeichen und offene Texte', () => {
    expect(errorOf('if True:\n    x = 1\n  y = 2').code).toBe('badIndent');
    expect(errorOf('x = 1 $ 2').code).toBe('badChar');
    expect(errorOf("x = 'abc").code).toBe('unterminatedString');
    expect(errorOf('x = (1 + 2').code).toBe('unclosed');
    expect(errorOf('x = 1 + 2)').code).toBe('unexpectedClose');
  });

  it('Kommazahlen und Texte mit Escape', () => {
    const t = tokenize("x = 3.25 + 'a\\nb'");
    expect(t[2]).toMatchObject({ kind: 'num', value: '3.25', float: true });
    expect(t[4]).toMatchObject({ kind: 'str', value: 'a\nb' });
  });
});

describe('Parser: Fehler mit verständlicher Meldung', () => {
  const cases: [string, string, number][] = [
    ['if x == 1\n    move()', 'missingColon', 1],
    ['x = 1\nif x = 1:\n    print(x)', 'assignInCondition', 2],
    ['while True:\nprint(1)', 'expectedIndent', 1],
    ['x = 1\n    y = 2', 'unexpectedIndent', 2],
    ['else:\n    pass', 'elseWithoutIf', 1],
    ['break', 'breakOutside', 1],
    ['return 3', 'returnOutside', 1],
    ['if True:\n    def f():\n        pass', 'defNotTop', 2],
    ['for 3 in range(4):\n    pass', 'forSyntax', 1],
    ['import math', 'unsupported', 1],
    ['print(1, sep="")', 'keywordArg', 1],
    ['3 = x', 'badTarget', 1],
    ['a, b = 1, 2, 3', 'unpackCount', 1],
    ['x = ', 'expectedExpr', 1],
    ['def f(a, a):\n    pass', 'duplicateParam', 1],
    ['x = f[1:2]', 'unsupported', 1],
    ['def if():\n    pass', 'reservedName', 1],
  ];
  it.each(cases)('%j → %s', (src, code, line) => {
    const e = errorOf(src);
    expect(e.code).toBe(code);
    expect(e.kind).toBe('syntax');
    expect(e.line).toBe(line);
  });

  it('jede Meldung nennt die Zeile und hat Deutsch und Englisch', () => {
    const e = errorOf('x = 1\nif x == 1\n    print(x)');
    expect(errorMessage(e, 'de')).toBe('In Zeile 2 fehlt der Doppelpunkt am Ende der Zeile mit `if`.');
    expect(errorMessage(e, 'en')).toBe('In line 2 the colon at the end of the line with `if` is missing.');
  });

  it('jeder Fehlercode hat einen Satz ohne offene Platzhalter', () => {
    for (const code of ERROR_CODES) {
      const e = new LangError(code, 'runtime', 3, { kw: 'if', name: 'x', a: '@int', b: '@str', op: '+', ch: '$', open: '(', tok: 'x', what: 'x', i: 5, n: 3, last: 2, max: 10, left: 2, right: 3, want: '@count:2', got: 1, hint: 'y', left2: 0 });
      for (const lang of ['de', 'en'] as const) {
        const text = errorMessage(e, lang);
        expect(text, `${code}/${lang}`).not.toMatch(/\{\w+\}/);
        expect(text.length).toBeGreaterThan(10);
      }
      expect(hasMessage(code)).toBe(true);
    }
  });
});

describe('Ausführung', () => {
  it('Zuweisung, Rechnen, Ausgabe', () => {
    expect(out('x = 7\ny = 2\nprint(x + y, x - y, x * y, x / y, x // y, x % y, x ** y)')).toEqual(['9 5 14 3.5 3 1 49']);
  });

  it('Ganzzahlrechnung wie Python bei negativen Zahlen', () => {
    expect(out('print(-7 // 2, -7 % 2, 7 // -2, 7 % -2)')).toEqual(['-4 1 -4 -1']);
  });

  it('Kommazahlen wie Python', () => {
    expect(out('print(4 / 2, 0.1 + 0.2, 1 / 3, 2 ** -1, 3.0)')).toEqual(['2.0 0.30000000000000004 0.3333333333333333 0.5 3.0']);
    expect(formatFloat(1e16)).toBe('1e+16');
    expect(formatFloat(0.00001)).toBe('1e-05');
    expect(formatFloat(-0)).toBe('-0.0');
  });

  it('Vergleichsketten und Logik mit Kurzschluss', () => {
    expect(out('x = 5\nprint(1 < x <= 5, 1 < x < 5, x == 5 and x != 4, not x > 3)')).toEqual(['True False True False']);
    // rechte Seite wird bei `and` nicht ausgewertet, wenn links falsch ist
    expect(out('x = 0\nprint(x != 0 and 10 // x > 1)')).toEqual(['False']);
    expect(out('print(0 or 3, 2 and 0, None or "a")')).toEqual(['3 0 a']);
  });

  it('if, elif, else', () => {
    const src = 'for x in [1, 5, 10]:\n    if x < 3:\n        print("klein")\n    elif x < 8:\n        print("mittel")\n    else:\n        print("groß")';
    expect(out(src)).toEqual(['klein', 'mittel', 'groß']);
  });

  it('while mit break und continue', () => {
    const src = 'i = 0\nwhile True:\n    i = i + 1\n    if i % 2 == 0:\n        continue\n    if i > 7:\n        break\n    print(i)';
    expect(out(src)).toEqual(['1', '3', '5', '7']);
  });

  it('for mit range in allen Formen', () => {
    expect(out('for i in range(3):\n    print(i)')).toEqual(['0', '1', '2']);
    expect(out('for i in range(2, 5):\n    print(i)')).toEqual(['2', '3', '4']);
    expect(out('for i in range(10, 0, -3):\n    print(i)')).toEqual(['10', '7', '4', '1']);
    expect(out('for i in range(0):\n    print(i)\nprint("ende")')).toEqual(['ende']);
  });

  it('Listen: Index ab 0, negative Indizes, append, pop, insert, len (Ausgabe erst nach allen Angaben, wie Python)', () => {
    const src = 'f = [3, 1, 2]\nf.append(9)\nprint(f[0], f[-1], len(f))\nf.insert(1, 7)\nprint(f)\nx = f.pop()\nprint(x, f, f.pop(0), f)';
    expect(out(src)).toEqual(['3 9 4', '[3, 7, 1, 2, 9]', '9 [7, 1, 2] 3 [7, 1, 2]']);
  });

  it('Tausch als f[i], f[j] = f[j], f[i]', () => {
    expect(out('f = [1, 2, 3]\nf[0], f[2] = f[2], f[0]\nprint(f)')).toEqual(['[3, 2, 1]']);
    expect(out('a = 1\nb = 2\na, b = b, a\nprint(a, b)')).toEqual(['2 1']);
  });

  it('Listen sind Verweise wie in Python', () => {
    expect(out('a = [1]\nb = a\nb.append(2)\nprint(a)')).toEqual(['[1, 2]']);
  });

  it('Zuweisung ist keine Formel: b behält den alten Wert', () => {
    expect(out('a = 1\nb = a\na = 5\nprint(b)')).toEqual(['1']);
  });

  it('Texte: Verketten, Index, Länge, upper, in', () => {
    expect(out('s = "Haus"\nprint(s + "tür", s[0], len(s), s.upper(), "au" in s, "x" not in s)')).toEqual(['Haustür H 4 HAUS True True']);
    expect(out('print("ab" * 3)')).toEqual(['ababab']);
    expect(out("print(['a', 1])")).toEqual(["['a', 1]"]);
  });

  it('eigene Befehle mit Rückgabe und Rekursion', () => {
    const src = 'def fak(n):\n    if n < 2:\n        return 1\n    return n * fak(n - 1)\n\nprint(fak(5))';
    expect(out(src)).toEqual(['120']);
  });

  it('naive Fibonacci-Rekursion fib(5): 15 Aufrufe (Prüfwert QUALITAET-INFORMATIK 2.3)', () => {
    let calls = 0;
    const p = parseProgram('def fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(5))');
    const r = new Interpreter(p, { onEvent: (e) => (e.k === 'call' ? calls++ : 0) }).run();
    expect(r.output).toEqual(['5']);
    expect(calls).toBe(15);
  });

  it('lokale Variablen im Befehl, globale lesbar', () => {
    expect(out('x = 10\ndef f(a):\n    y = a + x\n    return y\nprint(f(1))\nprint(x)')).toEqual(['11', '10']);
    expect(errorOf('x = 10\ndef f():\n    x = x + 1\nf()').code).toBe('unboundLocal');
  });

  it('eingebaute Befehle', () => {
    expect(out('print(abs(-3), min(4, 2, 8), max([1, 9, 3]), sum(range(5)), int("12") + 1, str(5) + "!", int(3.9), float(2))')).toEqual(['3 2 9 10 13 5! 3 2.0']);
    expect(out('print(round(2.5), round(3.5), round(2.675, 2), list(range(3)), bool(0))')).toEqual(['2 4 2.68 [0, 1, 2] False']);
    expect(roundHalfEven(-2.5)).toBe(-2);
  });
});

describe('Fehler beim Ausführen', () => {
  const cases: [string, string, number][] = [
    ['print(y)', 'unknownName', 1],
    ['x = 1\nprint(x / 0)', 'divZero', 2],
    ['f = [1, 2]\nprint(f[2])', 'indexRange', 2],
    ['f = []\nprint(f[0])', 'indexEmpty', 2],
    ['print("a" + 1)', 'typeOp', 1],
    ['print(1 < "a")', 'cannotCompare', 1],
    ['x = 5\nx()', 'notCallable', 2],
    ['def f(a):\n    pass\nf()', 'argCount', 3],
    ['print(len(3))', 'notIndexable', 1],
    ['for x in 5:\n    pass', 'notIterable', 1],
    ['def f():\n    pass\nf', 'callNeedsParens', 3],
    ['print = 3', 'redefineBuiltin', 1],
    ['f = [1]\nf.sort()', 'noMethod', 2],
    ['f = []\nf.pop()', 'popEmpty', 2],
    ['print(int("abc"))', 'badConvert', 1],
    ['for i in range(1, 5, 0):\n    pass', 'rangeStep', 1],
    ['print(max([]))', 'emptyArgs', 1],
    ['f = [1]\nprint(f["a"])', 'indexType', 2],
  ];
  it.each(cases)('%j → %s', (src, code, line) => {
    const e = errorOf(src);
    expect(e.code).toBe(code);
    expect(e.line).toBe(line);
  });

  it('Meintest du …? bei Tippfehlern', () => {
    const e = errorOf('zahl = 3\nprint(zahll)');
    expect(errorMessage(e, 'de')).toBe('In Zeile 2 kenne ich den Namen „zahll“ nicht. Wurde ihm vorher ein Wert zugewiesen oder ist er falsch geschrieben? Meintest du „zahl“?');
    expect(similarName('pirnt', ['print', 'len'])).toBe('print');
    expect(similarName('abcdef', ['print'])).toBeNull();
  });

  it('Hinweis str(…) bei Text + Zahl', () => {
    expect(errorMessage(errorOf('print("a" + 1)'), 'de')).toBe('In Zeile 1 lassen sich ein Text und eine ganze Zahl nicht durch „+“ verknüpfen. Tipp: `str(…)` macht aus einer Zahl einen Text.');
  });
});

describe('Grenzen', () => {
  it('Schrittgrenze: „angehalten nach N Schritten“, nie „hält nicht“', () => {
    const r = runSource('while True:\n    x = 1', { maxSteps: 2000 });
    expect(r.error?.code).toBe('stepLimit');
    expect(r.error?.kind).toBe('limit');
    expect(r.steps).toBe(2000);
    expect(errorMessage(r.error!, 'de')).toMatch(/^Angehalten nach 2000 Schritten/);
    expect(errorMessage(r.error!, 'de')).not.toMatch(/hält nicht/);
  });

  it('Aufruftiefe', () => {
    const r = runSource('def f(n):\n    return f(n + 1)\nf(0)', { maxDepth: 20 });
    expect(r.error?.code).toBe('recursionLimit');
  });

  it('Listen- und Textlänge', () => {
    expect(runSource('f = []\nwhile True:\n    f.append(1)', { maxList: 50 }).error?.code).toBe('listTooLong');
    expect(runSource('s = "a"\nwhile True:\n    s = s + s', { maxStr: 100 }).error?.code).toBe('strTooLong');
  });

  it('Zahlen über 2⁵³', () => {
    expect(runSource('x = 2\nwhile True:\n    x = x * x').error?.code).toBe('numberTooBig');
  });
});

describe('Ereignisse für den Schritt-Player', () => {
  function events(src: string, builtins: Builtin[] = []): TraceEvent[] {
    const list: TraceEvent[] = [];
    new Interpreter(parseProgram(src), { builtins, onEvent: (e) => list.push(e) }).run();
    return list;
  }

  it('if prüft einmal, while so lange die Bedingung gilt', () => {
    const ev = events('n = 3\nwhile n > 0:\n    n = n - 1\nif n == 0:\n    pass');
    const conds = ev.filter((e) => e.k === 'cond');
    expect(conds.map((e) => (e.k === 'cond' ? `${e.kw}:${e.value}` : ''))).toEqual(['while:true', 'while:true', 'while:true', 'while:false', 'if:true']);
  });

  it('Zuweisung mit altem und neuem Wert', () => {
    const ev = events('count = 2\ncount = count + 1');
    const assigns = ev.filter((e) => e.k === 'assign');
    expect(assigns).toMatchObject([
      { name: 'count', old: undefined, value: 2 },
      { name: 'count', old: 2, value: 3 },
    ]);
  });

  it('def legt nur fest, erst der Aufruf führt aus', () => {
    const ev = events('def f():\n    print(1)\nprint(0)\nf()');
    expect(ev.map((e) => e.k).filter((k) => k !== 'stmt' && k !== 'builtin')).toEqual(['def', 'print', 'call', 'print', 'return']);
  });

  it('for meldet jeden Durchlauf mit Zählwert', () => {
    const ev = events('for i in range(3):\n    pass');
    expect(ev.filter((e) => e.k === 'for').map((e) => (e.k === 'for' ? `${e.value}/${e.total}` : ''))).toEqual(['0/3', '1/3', '2/3']);
    expect(ev[ev.length - 1]).toMatchObject({ k: 'loop-exit', iterations: 3 });
  });

  it('eigene eingebaute Befehle mit eigener Fehlermeldung', () => {
    let pos = 0;
    const move: Builtin = {
      kind: 'builtin',
      name: 'move',
      min: 0,
      max: 0,
      fn: () => {
        if (pos >= 2) throw customError('Vor dem Roboter ist eine Wand.', 'There is a wall in front of the robot.');
        pos++;
        return null;
      },
    };
    const r = runSource('move()\nmove()\nmove()', { builtins: [move] });
    expect(pos).toBe(2);
    expect(r.error?.line).toBe(3);
    expect(errorMessage(r.error!, 'de')).toBe('Zeile 3: Vor dem Roboter ist eine Wand.');
    expect(runSource('def move():\n    pass', { builtins: [move] }).error?.code).toBe('redefineBuiltin');
  });
});

describe('Textausgabe (Syntaxbaum → Text)', () => {
  const programs = [
    'x = 1\nif x > 0 and not x == 3:\n    print(x)\nelif x < -2:\n    pass\nelse:\n    x = (x + 1) * 2',
    'def go(n):\n    for i in range(n):\n        move()\n\nwhile front_is_clear():\n    go(2)',
    'f = [1, 2, 3]\nf[0], f[1] = f[1], f[0]\nx = -f[0] ** 2 - (3 - 1)\nx += 1\nprint(f, "a\'b")',
    'x = 2 ** 3 ** 2\ny = (2 ** 3) ** 2\nz = 10 - (4 - 1)\nw = a or b and c\nv = (a or b) and c',
  ];
  it.each(programs.map((p) => [p]))('Text → Baum → Text bleibt gleich: %j', (src) => {
    expect(printProgram(parseProgram(src).body)).toBe(src);
  });

  it('setzt nur nötige Klammern', () => {
    expect(printExpr(parseExpression('(1 + 2) * 3'))).toBe('(1 + 2) * 3');
    expect(printExpr(parseExpression('1 + (2 * 3)'))).toBe('1 + 2 * 3');
    expect(printExpr(parseExpression('a - (b - c)'))).toBe('a - (b - c)');
    expect(printExpr(parseExpression('-(x)'))).toBe('-x');
    expect(printExpr(parseExpression('not (a and b)'))).toBe('not (a and b)');
  });

  it('leerer Körper wird zu pass, Blöcke zählen', () => {
    const p = parseProgram('for i in range(4):\n    move()\n    turn_left()\n    move()\n    turn_right()');
    expect(countStmts(p.body)).toBe(5);
    expect(printProgram([{ k: 'while', cond: { k: 'bool', v: true, line: 1 }, body: [], line: 1 }])).toBe('while True:\n    pass');
  });

  it('parseExpression lehnt Reste ab', () => {
    expect(() => parseExpression('1 2')).toThrow(LangError);
    expect(printExpr(parseExpression('front_is_clear()'))).toBe('front_is_clear()');
  });
});

describe('Link-Kodierung', () => {
  const sources = [
    'for i in range(4):\n    move()\n    if on_coin():\n        pick()\nprint("a|b", \'\\\\\')',
    'x = 1\n\ndef f():\n    return 2',
    '',
    'print(">")',
  ];
  it.each(sources.map((s) => [s]))('kodieren und zurück: %j', (src) => {
    const enc = encodeSource(src);
    expect(enc).not.toMatch(/[\n\r\t]/);
    expect(decodeSource(enc)).toBe(src);
  });

  it('ist kompakt', () => {
    expect(encodeSource('for i in range(4):\n    move()\n    turn_left()')).toBe('for i in range(4):|>move()|>turn_left()');
  });
});

describe('Werte', () => {
  it('repr wie Python', () => {
    expect(repr(new PyList([1, 'a', true, null]))).toBe("[1, 'a', True, None]");
    expect(repr("it's")).toBe('"it\'s"');
  });
});
