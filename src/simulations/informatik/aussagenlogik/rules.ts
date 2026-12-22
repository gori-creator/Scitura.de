/**
 * Umformen: Gesetze der Aussagenlogik als einzelne, benannte Schritte und die
 * Regeln, die nebeneinander verglichen werden. Jeder Schritt erhält die
 * Wahrheitstafel.
 */
import { AND, C, format, IMP, NOT, OR, V, XOR, type NaryKind, type Node } from './model';

export type Law = 'imp' | 'xor' | 'const' | 'dneg' | 'demorgan' | 'idem' | 'compl' | 'absorb' | 'absorbNot' | 'factor';

/** Verschachtelte gleiche Verknüpfungen zusammenziehen; einzelne Teile ohne Hülle. */
export function flatten(n: Node): Node {
  if (n.k === 'var' || n.k === 'const') return n;
  if (n.k === 'not') return NOT(flatten(n.a));
  if (n.k === 'imp') return IMP(flatten(n.a), flatten(n.b));
  const args = n.args.map(flatten).flatMap((a) => (a.k === n.k ? a.args : [a]));
  return args.length === 1 ? args[0]! : { k: n.k, args };
}

/** Schlüssel ohne Rücksicht auf die Reihenfolge der Teile. */
export function key(n: Node): string {
  if (n.k === 'var') return n.name;
  if (n.k === 'const') return String(n.v);
  if (n.k === 'not') return `!${key(n.a)}`;
  if (n.k === 'imp') return `(${key(n.a)}>${key(n.b)})`;
  return `${n.k}(${n.args.map(key).sort().join(',')})`;
}

const isLiteral = (n: Node): boolean => n.k === 'var' || n.k === 'const' || (n.k === 'not' && n.a.k === 'var');

const complement = (a: Node, b: Node): boolean => (a.k === 'not' && key(a.a) === key(b)) || (b.k === 'not' && key(b.a) === key(a));
const dual = (k: 'and' | 'or'): 'and' | 'or' => (k === 'and' ? 'or' : 'and');
/** Teile eines Terms bezüglich der inneren Verknüpfung. */
const parts = (n: Node, k: 'and' | 'or'): Node[] => (n.k === k ? n.args : [n]);
const make = (k: NaryKind, args: Node[]): Node => (args.length === 1 ? args[0]! : { k, args });

type Rule = (n: Node) => Node | null;

const RULES: [Law, Rule][] = [
  ['imp', (n) => (n.k === 'imp' ? OR(NOT(n.a), n.b) : null)],
  [
    'xor',
    (n) => {
      // Nur zwischen einfachen Teilen ersetzen: Verschachtelt würde der Ausdruck riesig
      if (n.k !== 'xor' || !isLiteral(n.args[0]!) || !isLiteral(n.args[1]!)) return null;
      const [a, b, ...rest] = n.args as [Node, Node, ...Node[]];
      const two = OR(AND(a, NOT(b)), AND(NOT(a), b));
      return rest.length ? XOR(two, ...rest) : two;
    },
  ],
  [
    'const',
    (n) => {
      if (n.k === 'not') return n.a.k === 'const' ? C(n.a.v ? 0 : 1) : null;
      if (n.k !== 'and' && n.k !== 'or') return null;
      const absorbing = n.k === 'and' ? 0 : 1;
      if (n.args.some((a) => a.k === 'const' && a.v === absorbing)) return C(absorbing);
      const rest = n.args.filter((a) => a.k !== 'const');
      if (rest.length === n.args.length) return null;
      return rest.length ? make(n.k, rest) : C(absorbing ? 0 : 1);
    },
  ],
  ['dneg', (n) => (n.k === 'not' && n.a.k === 'not' ? n.a.a : null)],
  ['demorgan', (n) => (n.k === 'not' && (n.a.k === 'and' || n.a.k === 'or') ? make(dual(n.a.k), n.a.args.map(NOT)) : null)],
  [
    'idem',
    (n) => {
      if (n.k !== 'and' && n.k !== 'or') return null;
      const seen = new Set<string>();
      const rest = n.args.filter((a) => !seen.has(key(a)) && !!seen.add(key(a)));
      return rest.length < n.args.length ? make(n.k, rest) : null;
    },
  ],
  [
    'compl',
    (n) => {
      if (n.k !== 'and' && n.k !== 'or') return null;
      return n.args.some((a, i) => n.args.some((b, j) => j > i && complement(a, b))) ? C(n.k === 'and' ? 0 : 1) : null;
    },
  ],
  [
    'absorb',
    (n) => {
      if (n.k !== 'and' && n.k !== 'or') return null;
      const inner = dual(n.k);
      const sets = n.args.map((a) => new Set(parts(a, inner).map(key)));
      // Ein Teil, der alle Faktoren eines anderen enthält, ist überflüssig
      const at = sets.findIndex((s, i) => sets.some((t, j) => i !== j && t.size < s.size && [...t].every((x) => s.has(x))));
      return at < 0 ? null : make(n.k, n.args.filter((_, i) => i !== at));
    },
  ],
  [
    'absorbNot',
    (n) => {
      if (n.k !== 'and' && n.k !== 'or') return null;
      const inner = dual(n.k);
      for (const lone of n.args) {
        if (lone.k === inner) continue;
        for (let i = 0; i < n.args.length; i++) {
          const term = n.args[i]!;
          if (term.k !== inner || !term.args.some((f) => complement(f, lone))) continue;
          const args = [...n.args];
          args[i] = make(inner, term.args.filter((f) => !complement(f, lone)));
          return make(n.k, args);
        }
      }
      return null;
    },
  ],
  [
    'factor',
    (n) => {
      if (n.k !== 'and' && n.k !== 'or') return null;
      const inner = dual(n.k);
      for (let i = 0; i < n.args.length; i++)
        for (let j = i + 1; j < n.args.length; j++) {
          const a = parts(n.args[i]!, inner);
          const b = parts(n.args[j]!, inner);
          if (a.length !== b.length || a.length < 2) continue;
          const onlyA = a.filter((x) => !b.some((y) => key(x) === key(y)));
          const onlyB = b.filter((x) => !a.some((y) => key(x) === key(y)));
          if (onlyA.length !== 1 || onlyB.length !== 1 || !complement(onlyA[0]!, onlyB[0]!)) continue;
          const common = a.filter((x) => x !== onlyA[0]);
          const joined = make(inner, [...common, make(n.k, [onlyA[0]!, onlyB[0]!])]);
          return make(n.k, n.args.flatMap((x, k) => (k === i ? [joined] : k === j ? [] : [x])));
        }
      return null;
    },
  ],
];

/** Erste passende Stelle (von außen nach innen, von links) mit einer Regel umformen. */
function rewrite(n: Node, rule: Rule): Node | null {
  const here = rule(n);
  if (here) return here;
  if (n.k === 'var' || n.k === 'const') return null;
  if (n.k === 'not') {
    const a = rewrite(n.a, rule);
    return a && NOT(a);
  }
  if (n.k === 'imp') {
    const a = rewrite(n.a, rule);
    if (a) return IMP(a, n.b);
    const b = rewrite(n.b, rule);
    return b && IMP(n.a, b);
  }
  for (let i = 0; i < n.args.length; i++) {
    const a = rewrite(n.args[i]!, rule);
    if (a) return { k: n.k, args: n.args.map((x, j) => (j === i ? a : x)) };
  }
  return null;
}

export function simplifyStep(n: Node): { law: Law; node: Node } | null {
  const flat = flatten(n);
  for (const [law, rule] of RULES) {
    const next = rewrite(flat, rule);
    if (next) return { law, node: flatten(next) };
  }
  return null;
}

/** Meiste Schritte; die Anzeige kennt die Schritte 0 bis 40. */
export const MAX_SIMPLIFY = 40;

export interface Derivation {
  law: Law | null;
  node: Node;
  text: string;
}

/** Ausgangsausdruck und alle Schritte bis keine Regel mehr passt. */
export function derive(n: Node): Derivation[] {
  let node = flatten(n);
  const out: Derivation[] = [{ law: null, node, text: format(node) }];
  while (out.length <= MAX_SIMPLIFY) {
    const s = simplifyStep(node);
    if (!s) break;
    node = s.node;
    out.push({ law: s.law, node, text: format(node) });
  }
  return out;
}

/* --------------------------- Regeln im Vergleich ---------------------- */

export type RuleId = 'dmAnd' | 'dmOr' | 'wrong' | 'dneg' | 'factor' | 'converse' | 'contra' | 'orXor';

const A = V('A');
const B = V('B');
const CC = V('C');

export const COMPARISONS: Record<RuleId, { left: Node; right: Node }> = {
  dmAnd: { left: NOT(AND(A, B)), right: OR(NOT(A), NOT(B)) },
  dmOr: { left: NOT(OR(A, B)), right: AND(NOT(A), NOT(B)) },
  wrong: { left: NOT(AND(A, B)), right: AND(NOT(A), NOT(B)) },
  dneg: { left: NOT(NOT(A)), right: A },
  factor: { left: OR(AND(A, B), AND(A, CC)), right: AND(A, OR(B, CC)) },
  converse: { left: IMP(A, B), right: IMP(B, A) },
  contra: { left: IMP(A, B), right: IMP(NOT(B), NOT(A)) },
  orXor: { left: OR(A, B), right: XOR(A, B) },
};

export const RULE_IDS = Object.keys(COMPARISONS) as RuleId[];
