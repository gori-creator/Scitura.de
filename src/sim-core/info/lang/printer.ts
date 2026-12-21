/**
 * Syntaxbaum → Quelltext in der Lehrsprache (einheitliche Schreibweise:
 * 4 Leerzeichen Einrückung, Leerzeichen um Rechenzeichen, nur nötige Klammern).
 *
 * Der Block-Editor erzeugt so den Text; Zeilennummern des gedruckten Texts
 * gehören eindeutig zu je einem Block.
 */
import type { Expr, Stmt } from './ast';
import { formatFloat, quote } from './values';

const PREC: Record<string, number> = {
  or: 1,
  and: 2,
  not: 3,
  cmp: 4,
  '+': 5,
  '-': 5,
  '*': 6,
  '/': 6,
  '//': 6,
  '%': 6,
  unary: 7,
  '**': 8,
  postfix: 9,
  atom: 10,
};

function prec(e: Expr): number {
  switch (e.k) {
    case 'logic':
      return PREC[e.op]!;
    case 'unary':
      return e.op === 'not' ? PREC.not! : PREC.unary!;
    case 'cmp':
      return PREC.cmp!;
    case 'bin':
      return PREC[e.op]!;
    case 'call':
    case 'attr':
    case 'index':
      return PREC.postfix!;
    case 'num':
      // negative Zahlen (nur aus Blöcken) wie ein Vorzeichen behandeln
      return e.v < 0 ? PREC.unary! : PREC.atom!;
    default:
      return PREC.atom!;
  }
}

function wrap(e: Expr, min: number): string {
  const s = printExpr(e);
  return prec(e) < min ? `(${s})` : s;
}

export function printExpr(e: Expr): string {
  switch (e.k) {
    case 'num':
      return e.float ? formatFloat(e.v) : String(e.v);
    case 'str':
      return quote(e.v);
    case 'bool':
      return e.v ? 'True' : 'False';
    case 'none':
      return 'None';
    case 'name':
      return e.id;
    case 'list':
      return `[${e.items.map(printExpr).join(', ')}]`;
    case 'unary':
      return e.op === 'not' ? `not ${wrap(e.a, PREC.not!)}` : `${e.op}${wrap(e.a, PREC.unary!)}`;
    case 'logic': {
      const p = PREC[e.op]!;
      return `${wrap(e.a, p)} ${e.op} ${wrap(e.b, p + 1)}`;
    }
    case 'bin': {
      const p = PREC[e.op]!;
      // ** bindet nach rechts, alle anderen nach links
      return e.op === '**' ? `${wrap(e.a, p + 1)} ** ${wrap(e.b, PREC.unary!)}` : `${wrap(e.a, p)} ${e.op} ${wrap(e.b, p + 1)}`;
    }
    case 'cmp': {
      let s = wrap(e.items[0]!, PREC.cmp! + 1);
      e.ops.forEach((op, i) => {
        s += ` ${op} ${wrap(e.items[i + 1]!, PREC.cmp! + 1)}`;
      });
      return s;
    }
    case 'call':
      return `${wrap(e.fn, PREC.postfix!)}(${e.args.map(printExpr).join(', ')})`;
    case 'attr':
      return `${wrap(e.obj, PREC.postfix!)}.${e.name}`;
    case 'index':
      return `${wrap(e.obj, PREC.postfix!)}[${printExpr(e.index)}]`;
  }
}

function printBlock(body: readonly Stmt[], indent: string, out: string[]): void {
  if (body.length === 0) {
    out.push(`${indent}pass`);
    return;
  }
  body.forEach((s, i) => {
    printStmt(s, indent, out);
    // Leerzeile nach einem eigenen Befehl, wenn danach noch etwas kommt
    if (s.k === 'def' && i < body.length - 1) out.push('');
  });
}

function printStmt(s: Stmt, indent: string, out: string[]): void {
  const inner = indent + '    ';
  switch (s.k) {
    case 'expr':
      out.push(indent + printExpr(s.e));
      return;
    case 'assign':
      out.push(`${indent}${s.targets.map(printExpr).join(', ')} = ${s.values.map(printExpr).join(', ')}`);
      return;
    case 'aug':
      out.push(`${indent}${printExpr(s.target)} ${s.op} ${printExpr(s.value)}`);
      return;
    case 'if':
      s.branches.forEach((b, i) => {
        out.push(`${indent}${i === 0 ? 'if' : 'elif'} ${printExpr(b.cond)}:`);
        printBlock(b.body, inner, out);
      });
      if (s.orelse) {
        out.push(`${indent}else:`);
        printBlock(s.orelse, inner, out);
      }
      return;
    case 'while':
      out.push(`${indent}while ${printExpr(s.cond)}:`);
      printBlock(s.body, inner, out);
      return;
    case 'for':
      out.push(`${indent}for ${s.var} in ${printExpr(s.iter)}:`);
      printBlock(s.body, inner, out);
      return;
    case 'def':
      out.push(`${indent}def ${s.name}(${s.params.join(', ')}):`);
      printBlock(s.body, inner, out);
      return;
    case 'return':
      out.push(s.value ? `${indent}return ${printExpr(s.value)}` : `${indent}return`);
      return;
    case 'break':
    case 'continue':
    case 'pass':
      out.push(indent + s.k);
      return;
  }
}

/** Ganzes Programm als Text (ohne abschließenden Zeilenumbruch). */
export function printProgram(body: readonly Stmt[]): string {
  if (body.length === 0) return '';
  const out: string[] = [];
  printBlock(body, '', out);
  return out.join('\n');
}
