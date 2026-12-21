/**
 * Syntaxbaum der Lehrsprache (Python-nahe Teilmenge, docs/agenten/QUALITAET-INFORMATIK.md 2.2).
 *
 * Jeder Knoten trägt die Zeile, in der er beginnt (1-basiert). Blöcke,
 * Struktogramm und Programmablaufplan sind Ansichten dieses Baums.
 */

export type BinOp = '+' | '-' | '*' | '/' | '//' | '%' | '**';
export type CmpOp = '==' | '!=' | '<' | '<=' | '>' | '>=' | 'in' | 'not in';
export type AugOp = '+=' | '-=' | '*=' | '//=' | '%=' | '/=';

export type Expr =
  | { k: 'num'; v: number; float: boolean; line: number }
  | { k: 'str'; v: string; line: number }
  | { k: 'bool'; v: boolean; line: number }
  | { k: 'none'; line: number }
  | { k: 'name'; id: string; line: number }
  | { k: 'list'; items: Expr[]; line: number }
  | { k: 'bin'; op: BinOp; a: Expr; b: Expr; line: number }
  | { k: 'unary'; op: '-' | '+' | 'not'; a: Expr; line: number }
  | { k: 'logic'; op: 'and' | 'or'; a: Expr; b: Expr; line: number }
  /** Vergleichskette wie in Python: `a < b <= c` heißt `a < b and b <= c`. */
  | { k: 'cmp'; ops: CmpOp[]; items: Expr[]; line: number }
  | { k: 'call'; fn: Expr; args: Expr[]; line: number }
  | { k: 'attr'; obj: Expr; name: string; line: number }
  | { k: 'index'; obj: Expr; index: Expr; line: number };

/** Ziel einer Zuweisung: Name oder Listenelement. */
export type Target = Extract<Expr, { k: 'name' }> | Extract<Expr, { k: 'index' }>;

export interface IfBranch {
  cond: Expr;
  body: Stmt[];
  line: number;
}

export type Stmt =
  | { k: 'expr'; e: Expr; line: number }
  /** `x = 1` oder `a, b = b, a` (gleich viele Ziele und Werte). */
  | { k: 'assign'; targets: Target[]; values: Expr[]; line: number }
  | { k: 'aug'; target: Target; op: AugOp; value: Expr; line: number }
  /** `if`, beliebig viele `elif` (weitere Zweige), optional `else`. */
  | { k: 'if'; branches: IfBranch[]; orelse: Stmt[] | null; elseLine: number; line: number }
  | { k: 'while'; cond: Expr; body: Stmt[]; line: number }
  | { k: 'for'; var: string; iter: Expr; body: Stmt[]; line: number }
  | { k: 'def'; name: string; params: string[]; body: Stmt[]; line: number }
  | { k: 'return'; value: Expr | null; line: number }
  | { k: 'break'; line: number }
  | { k: 'continue'; line: number }
  | { k: 'pass'; line: number };

export interface Program {
  body: Stmt[];
  /** Zahl der Zeilen im Quelltext. */
  lines: number;
}

/** Alle Anweisungen des Baums in Lesereihenfolge (Tiefensuche). */
export function* walkStmts(body: readonly Stmt[]): Generator<Stmt> {
  for (const s of body) {
    yield s;
    if (s.k === 'if') {
      for (const b of s.branches) yield* walkStmts(b.body);
      if (s.orelse) yield* walkStmts(s.orelse);
    } else if (s.k === 'while' || s.k === 'for' || s.k === 'def') {
      yield* walkStmts(s.body);
    }
  }
}

/** Zahl der Anweisungen (= Blöcke in der Block-Ansicht). */
export function countStmts(body: readonly Stmt[]): number {
  let n = 0;
  for (const _ of walkStmts(body)) n++;
  return n;
}
