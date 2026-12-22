/** Aufbau eines Algorithmus: aus dem Syntaxbaum der Lehrsprache entstehen die Teile, die beide Diagramme zeichnen. */
import { parseProgram, printExpr as plain, printProgram, type Expr, type Stmt } from '../../../sim-core/info';

/** Teil des Algorithmus. `id` ist die Zeile im Pseudocode, damit gehören alle Darstellungen zusammen. */
export type Part =
  { k: 'io'; id: number; text: string; input: boolean } | { k: 'act'; id: number; text: string } | { k: 'if'; id: number; cond: string; yes: Part[]; no: Part[] } | { k: 'loop'; id: number; head: string; count: boolean; body: Part[] };
export type Kind = 'input' | 'output' | 'act' | 'if' | 'while' | 'for';

export const kindOf = (p: Part): Kind => (p.k === 'io' ? (p.input ? 'input' : 'output') : p.k === 'loop' ? (p.count ? 'for' : 'while') : p.k);

/** Text wie im Pseudocode: Zeichenketten in doppelten Anführungszeichen. */
const printExpr = (e: Expr): string => plain(e).replace(/'/g, '"');
const isPrint = (e: Expr): boolean => e.k === 'call' && e.fn.k === 'name' && e.fn.id === 'print';

export function partsOf(body: readonly Stmt[]): Part[] {
  const out: Part[] = [];
  for (const s of body) {
    if (s.k === 'pass') continue;
    if (s.k === 'if') {
      // `elif` steckt als Verzweigung im Nein-Zweig
      let no = s.orelse ? partsOf(s.orelse) : [];
      for (let i = s.branches.length - 1; i >= 0; i--) {
        const b = s.branches[i]!;
        no = [{ k: 'if', id: b.line, cond: printExpr(b.cond), yes: partsOf(b.body), no }];
      }
      out.push(...no);
    } else if (s.k === 'while') out.push({ k: 'loop', id: s.line, head: `while ${printExpr(s.cond)}`, count: false, body: partsOf(s.body) });
    else if (s.k === 'for') out.push({ k: 'loop', id: s.line, head: `for ${s.var} in ${printExpr(s.iter)}`, count: true, body: partsOf(s.body) });
    else if (s.k === 'expr' && isPrint(s.e)) out.push({ k: 'io', id: s.line, text: printExpr(s.e), input: false });
    else out.push({ k: 'act', id: s.line, text: printProgram([s]).replace(/'/g, '"') });
  }
  return out;
}

/** Alle Teile in Lesereihenfolge. */
export function* walkParts(parts: readonly Part[]): Generator<Part> {
  for (const p of parts) {
    yield p;
    if (p.k === 'if') {
      yield* walkParts(p.yes);
      yield* walkParts(p.no);
    } else if (p.k === 'loop') yield* walkParts(p.body);
  }
}
/** Text eines Teils, wie er im Diagramm steht. */
export const labelOf = (p: Part): string => (p.k === 'if' ? p.cond : p.k === 'loop' ? p.head : p.text);

/** Quelltext mit Eingabezeile lesen: Zeile 1 ist der Kommentar `# Eingabe: …`. */
export function readParts(source: string): Part[] {
  const [first = '', ...rest] = source.split('\n');
  const parts = partsOf(parseProgram(['', ...rest].join('\n')).body);
  return [{ k: 'io', id: 1, text: first.replace(/^#\s*/, ''), input: true }, ...parts];
}
