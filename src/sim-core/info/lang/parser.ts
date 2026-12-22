/**
 * Parser der Lehrsprache: Token → Syntaxbaum (rekursiver Abstieg).
 *
 * Rangfolge (schwach → stark): `or`, `and`, `not`, Vergleiche (auch `in`),
 * `+ -`, `* / // %`, Vorzeichen, `**`, Aufruf/Index/Attribut, Werte.
 * Fehler sind `LangError` mit Zeile und verständlichem Satz (errors.ts).
 */
import type { AugOp, BinOp, CmpOp, Expr, IfBranch, Program, Stmt, Target } from './ast';
import { LangError } from './errors';
import { tokenize, UNSUPPORTED_WORDS, type Token } from './lexer';

const AUG_OPS = new Set(['+=', '-=', '*=', '//=', '%=', '/=']);
const CMP_OPS = new Set(['==', '!=', '<', '<=', '>', '>=']);

function tokText(t: Token): string {
  switch (t.kind) {
    case 'newline':
    case 'eof':
      return '@eol';
    case 'indent':
    case 'dedent':
      return '@indent';
    case 'str':
      return `'${t.value}'`;
    default:
      return t.value;
  }
}

/** Höchste Verschachtelung in einem Ausdruck (Klammerebenen und Vorzeichen). */
const MAX_EXPR_NEST = 60;

class Parser {
  private pos = 0;
  /** Verschachtelung von Schleifen (für `break`/`continue`). */
  private loops = 0;
  /** Innerhalb eines `def` (für `return`). */
  private inDef = false;
  /** Tiefe der Blöcke (0 = ganz links). */
  private depth = 0;
  /** Verschachtelung von Klammern und Vorzeichen im Ausdruck. */
  private nesting = 0;

  constructor(private readonly toks: Token[]) {}

  private get tok(): Token {
    return this.toks[this.pos]!;
  }

  private peek(offset = 1): Token {
    return this.toks[Math.min(this.pos + offset, this.toks.length - 1)]!;
  }

  private next(): Token {
    const t = this.tok;
    if (this.pos < this.toks.length - 1) this.pos++;
    return t;
  }

  /** Art des aktuellen Tokens (als Methode, damit TypeScript nach `next()` nicht falsch einengt). */
  private at(kind: Token['kind']): boolean {
    return this.tok.kind === kind;
  }

  private isOp(value: string, t: Token = this.tok): boolean {
    return t.kind === 'op' && t.value === value;
  }

  private isKw(value: string, t: Token = this.tok): boolean {
    return t.kind === 'kw' && t.value === value;
  }

  private fail(t: Token = this.tok): never {
    if (t.kind === 'name' && UNSUPPORTED_WORDS.has(t.value)) throw new LangError('unsupported', 'syntax', t.line, { what: t.value });
    if (t.kind === 'indent') throw new LangError('unexpectedIndent', 'syntax', t.line);
    throw new LangError('unexpected', 'syntax', t.line, { tok: tokText(t) });
  }

  private expectOp(value: string): Token {
    if (!this.isOp(value)) this.fail();
    return this.next();
  }

  private expectName(): Token {
    if (this.tok.kind !== 'name') {
      if (this.tok.kind === 'kw') throw new LangError('reservedName', 'syntax', this.tok.line, { name: this.tok.value });
      this.fail();
    }
    if (UNSUPPORTED_WORDS.has(this.tok.value)) this.fail();
    return this.next();
  }

  private endOfStatement(): void {
    if (this.tok.kind === 'newline') {
      this.next();
      return;
    }
    if (this.tok.kind === 'eof' || this.tok.kind === 'dedent') return;
    this.fail();
  }

  /** Nach einem einzelnen Ausdruck darf nur noch das Ende kommen. */
  expectEnd(): void {
    while (this.tok.kind === 'newline' || this.tok.kind === 'dedent') this.next();
    if (this.tok.kind !== 'eof') this.fail();
  }

  program(): Program {
    const body: Stmt[] = [];
    while (this.tok.kind !== 'eof') {
      if (this.tok.kind === 'newline') {
        this.next();
        continue;
      }
      body.push(this.statement());
    }
    const lastLine = this.toks.length ? this.toks[this.toks.length - 1]!.line : 0;
    return { body, lines: lastLine };
  }

  private statement(): Stmt {
    const t = this.tok;
    if (t.kind === 'indent') throw new LangError('unexpectedIndent', 'syntax', t.line);
    if (t.kind === 'kw') {
      switch (t.value) {
        case 'if':
          return this.ifStmt();
        case 'while':
          return this.whileStmt();
        case 'for':
          return this.forStmt();
        case 'def':
          return this.defStmt();
        case 'elif':
        case 'else':
          throw new LangError('elseWithoutIf', 'syntax', t.line, { kw: t.value });
      }
    }
    if (t.kind === 'name' && UNSUPPORTED_WORDS.has(t.value)) this.fail();
    const s = this.simple();
    this.endOfStatement();
    return s;
  }

  /** Doppelpunkt am Ende einer Kopfzeile, mit gezielten Meldungen. */
  private colon(kw: string, line: number): void {
    if (this.isOp(':')) {
      this.next();
      return;
    }
    if (this.isOp('=') && (kw === 'if' || kw === 'elif' || kw === 'while')) throw new LangError('assignInCondition', 'syntax', this.tok.line);
    if (this.tok.kind === 'newline' || this.tok.kind === 'eof') throw new LangError('missingColon', 'syntax', line, { kw });
    this.fail();
  }

  /** Eingerückter Block nach einer Kopfzeile (oder eine einfache Anweisung in derselben Zeile). */
  private suite(kw: string, line: number): Stmt[] {
    if (this.tok.kind !== 'newline') {
      // `if x: move()` – eine einfache Anweisung in derselben Zeile
      if (this.tok.kind === 'eof') throw new LangError('expectedIndent', 'syntax', line, { kw });
      const s = this.simple();
      this.endOfStatement();
      return [s];
    }
    this.next();
    if (!this.at('indent')) throw new LangError('expectedIndent', 'syntax', line, { kw });
    this.next();
    this.depth++;
    const body: Stmt[] = [];
    while (!this.at('dedent') && !this.at('eof')) {
      if (this.at('newline')) {
        this.next();
        continue;
      }
      body.push(this.statement());
    }
    if (this.at('dedent')) this.next();
    this.depth--;
    return body;
  }

  private ifStmt(): Stmt {
    const line = this.next().line;
    const branches: IfBranch[] = [];
    const cond = this.expr();
    this.colon('if', line);
    branches.push({ cond, body: this.suite('if', line), line });
    let orelse: Stmt[] | null = null;
    let elseLine = 0;
    while (this.isKw('elif')) {
      const l = this.next().line;
      const c = this.expr();
      this.colon('elif', l);
      branches.push({ cond: c, body: this.suite('elif', l), line: l });
    }
    if (this.isKw('else')) {
      elseLine = this.next().line;
      this.colon('else', elseLine);
      orelse = this.suite('else', elseLine);
    }
    return { k: 'if', branches, orelse, elseLine, line };
  }

  private whileStmt(): Stmt {
    const line = this.next().line;
    const cond = this.expr();
    this.colon('while', line);
    this.loops++;
    const body = this.suite('while', line);
    this.loops--;
    return { k: 'while', cond, body, line };
  }

  private forStmt(): Stmt {
    const line = this.next().line;
    if (this.tok.kind !== 'name' || !this.isKw('in', this.peek())) {
      if (this.tok.kind === 'kw') throw new LangError('reservedName', 'syntax', line, { name: this.tok.value });
      throw new LangError('forSyntax', 'syntax', line);
    }
    const v = this.next().value;
    this.next(); // in
    const iter = this.expr();
    this.colon('for', line);
    this.loops++;
    const body = this.suite('for', line);
    this.loops--;
    return { k: 'for', var: v, iter, body, line };
  }

  private defStmt(): Stmt {
    const line = this.next().line;
    if (this.depth > 0 || this.inDef) throw new LangError('defNotTop', 'syntax', line);
    if (this.tok.kind === 'kw') throw new LangError('reservedName', 'syntax', line, { name: this.tok.value });
    if (this.tok.kind !== 'name' || !this.isOp('(', this.peek())) throw new LangError('defSyntax', 'syntax', line);
    const name = this.next().value;
    this.next(); // (
    const params: string[] = [];
    while (!this.isOp(')')) {
      if (this.at('kw')) throw new LangError('reservedName', 'syntax', line, { name: this.tok.value });
      if (!this.at('name')) throw new LangError('defSyntax', 'syntax', line);
      const p = this.next().value;
      if (params.includes(p)) throw new LangError('duplicateParam', 'syntax', line, { name: p });
      params.push(p);
      if (this.isOp(',')) this.next();
      else if (!this.isOp(')')) throw new LangError('defSyntax', 'syntax', line);
    }
    this.next(); // )
    this.colon('def', line);
    const savedLoops = this.loops;
    this.loops = 0;
    this.inDef = true;
    const body = this.suite('def', line);
    this.inDef = false;
    this.loops = savedLoops;
    return { k: 'def', name, params, body, line };
  }

  private simple(): Stmt {
    const t = this.tok;
    const line = t.line;
    if (t.kind === 'kw') {
      switch (t.value) {
        case 'pass':
          this.next();
          return { k: 'pass', line };
        case 'break':
        case 'continue':
          this.next();
          if (this.loops === 0) throw new LangError('breakOutside', 'syntax', line, { kw: t.value });
          return { k: t.value, line };
        case 'return': {
          this.next();
          if (!this.inDef) throw new LangError('returnOutside', 'syntax', line);
          if (this.tok.kind === 'newline' || this.tok.kind === 'eof' || this.tok.kind === 'dedent') return { k: 'return', value: null, line };
          return { k: 'return', value: this.expr(), line };
        }
      }
    }
    const first = this.expr();
    const left: Expr[] = [first];
    while (this.isOp(',')) {
      this.next();
      left.push(this.expr());
    }
    if (this.isOp('=')) {
      this.next();
      const targets = left.map((e) => this.target(e));
      const values: Expr[] = [this.expr()];
      while (this.isOp(',')) {
        this.next();
        values.push(this.expr());
      }
      if (this.isOp('=')) this.fail();
      if (values.length !== targets.length) throw new LangError('unpackCount', 'syntax', line, { left: targets.length, right: values.length });
      return { k: 'assign', targets, values, line };
    }
    if (this.tok.kind === 'op' && AUG_OPS.has(this.tok.value)) {
      if (left.length > 1) this.fail();
      const op = this.next().value as AugOp;
      const target = this.target(first);
      return { k: 'aug', target, op, value: this.expr(), line };
    }
    if (left.length > 1) throw new LangError('unexpected', 'syntax', line, { tok: ',' });
    return { k: 'expr', e: first, line };
  }

  private target(e: Expr): Target {
    if (e.k === 'name' || e.k === 'index') return e;
    throw new LangError('badTarget', 'syntax', e.line);
  }

  expr(): Expr {
    return this.orExpr();
  }

  private orExpr(): Expr {
    let a = this.andExpr();
    while (this.isKw('or')) {
      const line = this.next().line;
      a = { k: 'logic', op: 'or', a, b: this.andExpr(), line };
    }
    return a;
  }

  private andExpr(): Expr {
    let a = this.notExpr();
    while (this.isKw('and')) {
      const line = this.next().line;
      a = { k: 'logic', op: 'and', a, b: this.notExpr(), line };
    }
    return a;
  }

  /** Zu tiefe Verschachtelung würde den Aufrufstapel des Browsers sprengen (z. B. 2000 Klammern in einem Link). */
  private nested(read: () => Expr): Expr {
    if (this.nesting >= MAX_EXPR_NEST) throw new LangError('tooDeep', 'syntax', this.tok.line);
    this.nesting++;
    const e = read();
    this.nesting--;
    return e;
  }

  private notExpr(): Expr {
    if (this.isKw('not')) {
      const line = this.next().line;
      return { k: 'unary', op: 'not', a: this.nested(() => this.notExpr()), line };
    }
    return this.comparison();
  }

  private comparison(): Expr {
    const first = this.arith();
    const ops: CmpOp[] = [];
    const items: Expr[] = [first];
    for (;;) {
      let op: CmpOp | null = null;
      if (this.tok.kind === 'op' && CMP_OPS.has(this.tok.value)) {
        op = this.next().value as CmpOp;
      } else if (this.isKw('in')) {
        this.next();
        op = 'in';
      } else if (this.isKw('not') && this.isKw('in', this.peek())) {
        this.next();
        this.next();
        op = 'not in';
      }
      if (!op) break;
      ops.push(op);
      items.push(this.arith());
    }
    return ops.length ? { k: 'cmp', ops, items, line: first.line } : first;
  }

  private arith(): Expr {
    let a = this.term();
    while (this.isOp('+') || this.isOp('-')) {
      const t = this.next();
      a = { k: 'bin', op: t.value as BinOp, a, b: this.term(), line: t.line };
    }
    return a;
  }

  private term(): Expr {
    let a = this.unary();
    while (this.isOp('*') || this.isOp('/') || this.isOp('//') || this.isOp('%')) {
      const t = this.next();
      a = { k: 'bin', op: t.value as BinOp, a, b: this.unary(), line: t.line };
    }
    return a;
  }

  private unary(): Expr {
    if (this.isOp('-') || this.isOp('+')) {
      const t = this.next();
      return { k: 'unary', op: t.value as '-' | '+', a: this.nested(() => this.unary()), line: t.line };
    }
    return this.nested(() => this.power());
  }

  private power(): Expr {
    const base = this.postfix();
    if (this.isOp('**')) {
      const t = this.next();
      return { k: 'bin', op: '**', a: base, b: this.unary(), line: t.line };
    }
    return base;
  }

  private postfix(): Expr {
    let e = this.atom();
    for (;;) {
      if (this.isOp('(')) {
        const line = this.next().line;
        const args: Expr[] = [];
        while (!this.isOp(')')) {
          if (this.tok.kind === 'name' && this.isOp('=', this.peek())) throw new LangError('keywordArg', 'syntax', line, { name: this.tok.value });
          args.push(this.expr());
          if (this.isOp(',')) this.next();
          else if (!this.isOp(')')) this.fail();
        }
        this.next();
        e = { k: 'call', fn: e, args, line };
      } else if (this.isOp('[')) {
        const line = this.next().line;
        if (this.isOp(':')) throw new LangError('unsupported', 'syntax', line, { what: '[a:b]' });
        const index = this.expr();
        if (this.isOp(':')) throw new LangError('unsupported', 'syntax', line, { what: '[a:b]' });
        this.expectOp(']');
        e = { k: 'index', obj: e, index, line };
      } else if (this.isOp('.')) {
        const line = this.next().line;
        const name = this.expectName().value;
        e = { k: 'attr', obj: e, name, line };
      } else {
        return e;
      }
    }
  }

  private atom(): Expr {
    const t = this.tok;
    const line = t.line;
    switch (t.kind) {
      case 'num':
        this.next();
        return { k: 'num', v: Number(t.value), float: !!t.float, line };
      case 'str':
        this.next();
        return { k: 'str', v: t.value, line };
      case 'name':
        if (UNSUPPORTED_WORDS.has(t.value)) this.fail();
        this.next();
        return { k: 'name', id: t.value, line };
      case 'kw':
        if (t.value === 'True' || t.value === 'False') {
          this.next();
          return { k: 'bool', v: t.value === 'True', line };
        }
        if (t.value === 'None') {
          this.next();
          return { k: 'none', line };
        }
        break;
      case 'op':
        if (t.value === '(') {
          this.next();
          const e = this.expr();
          if (this.isOp(',')) throw new LangError('unsupported', 'syntax', line, { what: '(a, b)' });
          this.expectOp(')');
          return e;
        }
        if (t.value === '[') {
          this.next();
          const items: Expr[] = [];
          while (!this.isOp(']')) {
            items.push(this.expr());
            if (this.isOp(',')) this.next();
            else if (!this.isOp(']')) this.fail();
          }
          this.next();
          return { k: 'list', items, line };
        }
        break;
    }
    const prev = this.pos > 0 ? this.toks[this.pos - 1]! : t;
    if (t.kind === 'newline' || t.kind === 'eof' || t.kind === 'dedent' || t.kind === 'indent') {
      throw new LangError('expectedExpr', 'syntax', prev.line, { tok: tokText(prev) });
    }
    if (t.kind === 'kw') throw new LangError('expectedExpr', 'syntax', line, { tok: tokText(prev) });
    this.fail();
  }
}

/** Quelltext → Syntaxbaum. Wirft `LangError` (Art `syntax`). */
export function parseProgram(source: string): Program {
  return new Parser(tokenize(source)).program();
}

/** Einzelner Ausdruck (z. B. aus einem Feld im Block-Editor). */
export function parseExpression(source: string): Expr {
  const p = new Parser(tokenize(source));
  const e = p.expr();
  p.expectEnd();
  return e;
}
