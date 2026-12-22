/** Kern „Aufrufe“: Aufrufe eines Programms als Schritte, Stapel, Baum und Anordnung. */
import { describe, expect, it } from 'vitest';
import { countCalls, layoutTree, traceCalls, type Builtin, type CallTrace } from '../src/sim-core/info';

const FACT = (n: number) => `def f(n):\n    if n == 0:\n        return 1\n    return n * f(n - 1)\n\nprint(f(${n}))`;
const FIB = (n: number) => `def fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(${n}))`;

/** Regeln, die für jeden Ablauf gelten. */
function rules(t: CallTrace): void {
  expect(t.steps[0]!.k).toBe('start');
  expect(t.steps[0]!.stack).toEqual([]);
  let before: readonly number[] = [];
  for (const [i, s] of t.steps.entries()) {
    // Der Stapel ändert sich je Schritt um höchstens einen Aufruf am oberen Ende
    if (s.k === 'call') expect(s.stack).toEqual([...before, s.node]);
    else if (s.k === 'return') expect([...s.stack, s.node]).toEqual(before);
    else expect(s.stack).toEqual(before);
    if (s.k === 'call') expect(t.nodes[s.node]!.opened).toBe(i);
    if (s.k === 'return') expect(t.nodes[s.node]!.closed).toBe(i);
    before = s.stack;
  }
  expect(t.maxStack).toBe(Math.max(...t.steps.map((s) => s.stack.length)));
  for (const n of t.nodes) {
    for (const c of n.children) {
      expect(t.nodes[c]!.parent).toBe(n.id);
      expect(t.nodes[c]!.depth).toBe(n.depth + 1);
    }
  }
}

describe('traceCalls', () => {
  it('verfolgt Hinweg und Rückweg der Fakultät', () => {
    const t = traceCalls(FACT(3));
    rules(t);
    expect(t.outcome).toBe('ok');
    expect(t.output).toEqual(['6']);
    expect(t.nodes.map((n) => n.label)).toEqual(['f(3)', 'f(2)', 'f(1)', 'f(0)']);
    expect(t.nodes.map((n) => n.value)).toEqual([6, 2, 1, 1]);
    expect(t.maxStack).toBe(4);
    expect(t.steps.filter((s) => s.k === 'return').map((s) => s.node)).toEqual([3, 2, 1, 0]);
    expect(t.steps.at(-1)!.k).toBe('end');
    // Der Rückweg zeigt die Zeile, in der die Funktion endet
    expect(t.steps.filter((s) => s.k === 'return').map((s) => s.line)).toEqual([3, 4, 4, 4]);
  });
  it('baut den Baum der Fibonacci-Aufrufe', () => {
    for (let n = 0; n <= 7; n++) {
      const t = traceCalls(FIB(n));
      rules(t);
      const counts = countCalls(t.nodes);
      expect([...counts.values()].reduce((a, b) => a + b, 0)).toBe(t.nodes.length);
      expect(t.maxStack).toBe(Math.max(1, n));
    }
    expect(countCalls(traceCalls(FIB(5)).nodes).get('fib(2)')).toBe(3);
  });
  it('hält bei zu vielen offenen Aufrufen an', () => {
    const t = traceCalls('def f(n):\n    return f(n + 1)\n\nf(0)', { maxDepth: 12 });
    rules(t);
    expect(t.outcome).toBe('limit');
    expect(t.maxStack).toBe(12);
    expect(t.steps.at(-1)!.k).toBe('limit');
    expect(t.nodes.every((n) => n.value === undefined)).toBe(true);
  });
  it('meldet Bedingungen nur auf Wunsch und eigene Befehle mit Angaben', () => {
    expect(traceCalls(FACT(2), { conds: false }).steps.some((s) => s.k === 'cond')).toBe(false);
    expect(
      traceCalls(FACT(2))
        .steps.filter((s) => s.k === 'cond')
        .map((s) => s.yes),
    ).toEqual([false, false, true]);
    const beep: Builtin = { kind: 'builtin', name: 'beep', min: 1, max: 1, fn: () => null };
    const t = traceCalls('def f(n):\n    if n == 0:\n        return\n    f(n - 1)\n    beep(n)\n\nf(3)', { builtins: [beep], acts: ['beep'] });
    rules(t);
    expect(t.steps.filter((s) => s.act).map((s) => s.act!.args[0])).toEqual([1, 2, 3]);
  });
  it('kennt Funktionen, die sich gegenseitig aufrufen', () => {
    const t = traceCalls('def even(n):\n    if n == 0:\n        return True\n    return odd(n - 1)\ndef odd(n):\n    if n == 0:\n        return False\n    return even(n - 1)\n\nprint(even(5))');
    rules(t);
    expect(t.output).toEqual(['False']);
    expect(t.nodes.map((n) => n.name)).toEqual(['even', 'odd', 'even', 'odd', 'even', 'odd']);
  });
  it('kommt mit Fehlern im Programm zurecht', () => {
    const t = traceCalls('def f(n):\n    return 1 // n\n\nprint(f(0))');
    expect(t.outcome).toBe('error');
    expect(t.steps.at(-1)!.k).toBe('error');
  });
});

describe('layoutTree', () => {
  it('lässt Knoten derselben Ebene nie überlappen und setzt Eltern zwischen die Kinder', () => {
    for (const src of [FACT(6), ...[1, 2, 3, 4, 5, 6, 7].map(FIB)]) {
      const { nodes } = traceCalls(src);
      const l = layoutTree(nodes);
      expect(l.levels).toBe(Math.max(...nodes.map((n) => n.depth)) - Math.min(...nodes.map((n) => n.depth)) + 1);
      for (const a of nodes) {
        expect(l.x[a.id]).toBeGreaterThanOrEqual(0);
        expect(l.x[a.id]).toBeLessThanOrEqual(l.width - 1 + 1e-9);
        for (const b of nodes) if (a.id < b.id && l.level[a.id] === l.level[b.id]) expect(Math.abs(l.x[a.id]! - l.x[b.id]!)).toBeGreaterThanOrEqual(1 - 1e-9);
        if (a.children.length) {
          const xs = a.children.map((c) => l.x[c]!);
          expect(l.x[a.id]).toBeGreaterThanOrEqual(Math.min(...xs) - 1e-9);
          expect(l.x[a.id]).toBeLessThanOrEqual(Math.max(...xs) + 1e-9);
        }
      }
    }
  });
});
