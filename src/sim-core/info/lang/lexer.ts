/**
 * Lexer der Lehrsprache: zerlegt den Quelltext in Wörter, Zahlen, Texte und
 * Zeichen. Einrückung wird wie in Python zu INDENT/DEDENT; innerhalb von
 * Klammern zählen Zeilenumbrüche nicht. Tabulator zählt als 4 Leerzeichen.
 */
import { LangError } from './errors';

export type TokKind = 'name' | 'kw' | 'num' | 'str' | 'op' | 'newline' | 'indent' | 'dedent' | 'eof';

export interface Token {
  kind: TokKind;
  /** Text des Tokens (bei `str` der Inhalt ohne Anführungszeichen). */
  value: string;
  line: number;
  col: number;
  /** Nur bei `num`: mit Dezimalpunkt geschrieben. */
  float?: boolean;
}

/** Schlüsselwörter der Lehrsprache. */
export const KEYWORDS_LANG = new Set([
  'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'and', 'or', 'not',
  'True', 'False', 'None', 'break', 'continue', 'pass',
]);

/** Python-Wörter, die es in der Lehrsprache nicht gibt (verständliche Meldung statt „unbekannt“). */
export const UNSUPPORTED_WORDS = new Set([
  'class', 'import', 'from', 'lambda', 'global', 'nonlocal', 'try', 'except', 'finally', 'with',
  'yield', 'del', 'assert', 'raise', 'is', 'async', 'await', 'as',
]);

const OPERATORS = [
  '//=', '**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=',
  '(', ')', '[', ']', ':', ',', '.', '+', '-', '*', '/', '%', '<', '>', '=',
];

const CLOSING: Record<string, string> = { ')': '(', ']': '[' };

/** Höchstlänge eines Programms in Zeichen (Schutzgrenze). */
export const MAX_SOURCE = 20000;

export function tokenize(source: string): Token[] {
  if (source.length > MAX_SOURCE) throw new LangError('tooLong', 'syntax', 0, { max: MAX_SOURCE });
  const tokens: Token[] = [];
  const indents = [0];
  const brackets: { ch: string; line: number }[] = [];
  const lines = source.replace(/\r\n?/g, '\n').split('\n');

  for (let li = 0; li < lines.length; li++) {
    const lineNo = li + 1;
    const raw = lines[li]!.replace(/\t/g, '    ');
    let i = 0;
    if (brackets.length === 0) {
      // Einrückung am Zeilenanfang
      while (i < raw.length && raw[i] === ' ') i++;
      const rest = raw.slice(i);
      if (rest === '' || rest.startsWith('#')) continue; // leere Zeile oder nur Kommentar
      const width = i;
      const top = indents[indents.length - 1]!;
      if (width > top) {
        indents.push(width);
        tokens.push({ kind: 'indent', value: '', line: lineNo, col: 1 });
      } else if (width < top) {
        while (indents.length > 1 && width < indents[indents.length - 1]!) {
          indents.pop();
          tokens.push({ kind: 'dedent', value: '', line: lineNo, col: 1 });
        }
        if (width !== indents[indents.length - 1]) throw new LangError('badIndent', 'syntax', lineNo);
      }
    }

    while (i < raw.length) {
      const ch = raw[i]!;
      const col = i + 1;
      if (ch === ' ') {
        i++;
        continue;
      }
      if (ch === '#') break;
      // Zahl: 12, 3.5 (kein Exponent, keine Unterstriche)
      if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(raw[i + 1] ?? ''))) {
        let j = i;
        while (j < raw.length && /[0-9]/.test(raw[j]!)) j++;
        let float = false;
        if (raw[j] === '.' && /[0-9]/.test(raw[j + 1] ?? '')) {
          float = true;
          j++;
          while (j < raw.length && /[0-9]/.test(raw[j]!)) j++;
        } else if (raw[j] === '.' && !/[A-Za-z_]/.test(raw[j + 1] ?? '')) {
          // „3.“ wie in Python: Kommazahl 3.0
          float = true;
          j++;
        }
        if (/[A-Za-z_]/.test(raw[j] ?? '')) throw new LangError('unexpected', 'syntax', lineNo, { tok: raw.slice(i, j + 1) });
        tokens.push({ kind: 'num', value: raw.slice(i, j), line: lineNo, col, float });
        i = j;
        continue;
      }
      // Name oder Schlüsselwort (Buchstaben inkl. Umlaute, Ziffern, _)
      if (/[A-Za-z_\u00C0-\u024F]/.test(ch)) {
        let j = i + 1;
        while (j < raw.length && /[A-Za-z0-9_\u00C0-\u024F]/.test(raw[j]!)) j++;
        const word = raw.slice(i, j);
        tokens.push({ kind: KEYWORDS_LANG.has(word) ? 'kw' : 'name', value: word, line: lineNo, col });
        i = j;
        continue;
      }
      // Text in '…' oder "…"
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        let text = '';
        let closed = false;
        while (j < raw.length) {
          const c = raw[j]!;
          if (c === '\\' && j + 1 < raw.length) {
            const n = raw[j + 1]!;
            text += n === 'n' ? '\n' : n === 't' ? '\t' : n;
            j += 2;
            continue;
          }
          if (c === ch) {
            closed = true;
            j++;
            break;
          }
          text += c;
          j++;
        }
        if (!closed) throw new LangError('unterminatedString', 'syntax', lineNo);
        tokens.push({ kind: 'str', value: text, line: lineNo, col });
        i = j;
        continue;
      }
      const op = OPERATORS.find((o) => raw.startsWith(o, i));
      if (!op) throw new LangError('badChar', 'syntax', lineNo, { ch });
      if (op === '(' || op === '[') brackets.push({ ch: op, line: lineNo });
      if (op === ')' || op === ']') {
        const open = brackets.pop();
        if (!open || open.ch !== CLOSING[op]) throw new LangError('unexpectedClose', 'syntax', lineNo, { ch: op });
      }
      tokens.push({ kind: 'op', value: op, line: lineNo, col });
      i += op.length;
    }
    if (brackets.length === 0) {
      const last = tokens[tokens.length - 1];
      if (last && last.kind !== 'newline' && last.kind !== 'indent' && last.kind !== 'dedent') {
        tokens.push({ kind: 'newline', value: '', line: lineNo, col: raw.length + 1 });
      }
    }
  }
  const end = lines.length;
  if (brackets.length) {
    const open = brackets[brackets.length - 1]!;
    throw new LangError('unclosed', 'syntax', open.line, { open: open.ch });
  }
  const last = tokens[tokens.length - 1];
  if (last && last.kind !== 'newline' && last.kind !== 'dedent') tokens.push({ kind: 'newline', value: '', line: end, col: 1 });
  while (indents.length > 1) {
    indents.pop();
    tokens.push({ kind: 'dedent', value: '', line: end, col: 1 });
  }
  tokens.push({ kind: 'eof', value: '', line: end, col: 1 });
  return tokens;
}
