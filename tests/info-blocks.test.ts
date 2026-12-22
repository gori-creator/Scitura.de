import { describe, expect, it } from 'vitest';
import {
  addElif,
  fieldsOf,
  getField,
  getStmt,
  indentStmt,
  insertStmt,
  isRepeat,
  moveStmt,
  outdentStmt,
  parseExpression,
  parseProgram,
  printProgram,
  removeBranch,
  removeStmt,
  setField,
  setSignature,
  shiftStmt,
  toggleElse,
  type Stmt,
} from '../src/sim-core/info';

const P = (src: string): Stmt[] => parseProgram(src).body;
const S = (body: Stmt[]): string => printProgram(body);
const one = (src: string): Stmt => P(src)[0]!;

describe('Blöcke einsetzen', () => {
  it('oben, in der Mitte und am Ende', () => {
    const b = P('move()\nturn_left()');
    expect(S(insertStmt(b, { list: [], index: 0 }, one('pick()')).body)).toBe('pick()\nmove()\nturn_left()');
    expect(S(insertStmt(b, { list: [], index: 1 }, one('pick()')).body)).toBe('move()\npick()\nturn_left()');
    expect(S(insertStmt(b, { list: [], index: 2 }, one('pick()')).body)).toBe('move()\nturn_left()\npick()');
    // der alte Baum bleibt unverändert
    expect(S(b)).toBe('move()\nturn_left()');
  });

  it('in einen leeren Schleifenkörper (ersetzt pass)', () => {
    const b = P('for i in range(4):\n    pass');
    const r = insertStmt(b, { list: [0, 'body'], index: 0 }, one('move()'));
    expect(S(r.body)).toBe('for i in range(4):\n    move()');
    expect(r.path).toEqual([0, 'body', 0]);
  });

  it('in if- und else-Zweig', () => {
    const b = P('if on_coin():\n    pick()\nelse:\n    pass');
    expect(S(insertStmt(b, { list: [0, 'else'], index: 0 }, one('move()')).body)).toBe('if on_coin():\n    pick()\nelse:\n    move()');
    expect(S(insertStmt(b, { list: [0, 'b0'], index: 1 }, one('move()')).body)).toBe('if on_coin():\n    pick()\n    move()\nelse:\n    pass');
  });

  it('verschachtelte Wiederholung bekommt eine freie Zählvariable', () => {
    const b = P('for i in range(4):\n    pass');
    const r = insertStmt(b, { list: [0, 'body'], index: 0 }, one('for i in range(3):\n    pass'));
    expect(S(r.body)).toBe('for i in range(4):\n    for j in range(3):\n        pass');
  });
});

describe('Blöcke verschieben und löschen', () => {
  const src = 'move()\nfor i in range(2):\n    turn_left()\n    move()\npick()';

  it('nach oben/unten unter Geschwistern', () => {
    expect(S(shiftStmt(P(src), [2], -1)!.body)).toBe('move()\npick()\nfor i in range(2):\n    turn_left()\n    move()');
    expect(S(shiftStmt(P(src), [0], 1)!.body)).toBe('for i in range(2):\n    turn_left()\n    move()\nmove()\npick()');
    expect(shiftStmt(P(src), [0], -1)).toBeNull();
    expect(shiftStmt(P(src), [1, 'body', 1], 1)).toBeNull();
  });

  it('heraus und hinein', () => {
    const out = outdentStmt(P(src), [1, 'body', 1])!;
    expect(S(out.body)).toBe('move()\nfor i in range(2):\n    turn_left()\nmove()\npick()');
    expect(out.path).toEqual([2]);
    const inn = indentStmt(P(src), [2])!;
    expect(S(inn.body)).toBe('move()\nfor i in range(2):\n    turn_left()\n    move()\n    pick()');
    expect(indentStmt(P(src), [0])).toBeNull();
  });

  it('an eine beliebige Stelle, auch in einen anderen Block', () => {
    const r = moveStmt(P(src), [0], { list: [1, 'body'], index: 1 })!;
    expect(S(r.body)).toBe('for i in range(2):\n    turn_left()\n    move()\n    move()\npick()');
    // nach hinten in derselben Liste: Index wird angepasst
    expect(S(moveStmt(P(src), [0], { list: [], index: 2 })!.body)).toBe('for i in range(2):\n    turn_left()\n    move()\nmove()\npick()');
  });

  it('nicht in sich selbst', () => {
    expect(moveStmt(P(src), [1], { list: [1, 'body'], index: 0 })).toBeNull();
  });

  it('der letzte Block im Körper hinterlässt einen leeren Körper (pass im Text)', () => {
    const b = P('for i in range(2):\n    move()');
    expect(S(removeStmt(b, [0, 'body', 0]).body)).toBe('for i in range(2):\n    pass');
  });
});

describe('Verzweigungen', () => {
  it('else an- und abschalten, elif anfügen und entfernen', () => {
    let b = P('if front_is_clear():\n    move()');
    b = toggleElse(b, [0]);
    expect(S(b)).toBe('if front_is_clear():\n    move()\nelse:\n    pass');
    b = addElif(b, [0], parseExpression('on_coin()'));
    expect(S(b)).toBe('if front_is_clear():\n    move()\nelif on_coin():\n    pass\nelse:\n    pass');
    b = removeBranch(b, [0], 1);
    b = toggleElse(b, [0]);
    expect(S(b)).toBe('if front_is_clear():\n    move()');
  });
});

describe('Felder', () => {
  it('repeat-Block hat das Feld Anzahl', () => {
    const s = one('for i in range(4):\n    move()');
    expect(isRepeat(s)).toBe(true);
    expect(fieldsOf(s)).toEqual([{ key: 'count', role: 'count' }]);
    const b = setField([s], [0], 'count', parseExpression('7'))!;
    expect(S(b)).toBe('for i in range(7):\n    move()');
  });

  it('for mit benutzter Zählvariable ist kein repeat', () => {
    expect(isRepeat(one('for i in range(4):\n    print(i)'))).toBe(false);
    expect(isRepeat(one('for i in range(1, 4):\n    move()'))).toBe(false);
  });

  it('Bedingungen, Zuweisung, Angaben beim Aufruf', () => {
    const b = P('while front_is_clear():\n    move()\ncount = 0\ngo(3)');
    expect(S(setField(b, [0], 'cond0', parseExpression('not on_goal()'))!)).toContain('while not on_goal():');
    expect(S(setField(b, [1], 'value', parseExpression('count + 1'))!)).toContain('count = count + 1');
    expect(setField(b, [1], 'target', parseExpression('3'))).toBeNull();
    expect(S(setField(b, [2], 'arg0', parseExpression('5'))!)).toContain('go(5)');
    expect(getField(getStmt(b, [2])!, 'arg0')).toMatchObject({ k: 'num', v: 3 });
  });

  it('Kopf eines eigenen Befehls', () => {
    const b = P('def go():\n    move()');
    expect(S(setSignature(b, [0], 'step(n, m)')!)).toBe('def step(n, m):\n    move()');
    expect(setSignature(b, [0], 'step(n, n)')).toBeNull();
    expect(setSignature(b, [0], '3x()')).toBeNull();
  });
});
