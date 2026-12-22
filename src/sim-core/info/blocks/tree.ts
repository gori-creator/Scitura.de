/**
 * Block-Editor, reine Baum-Operationen (ohne Zeichnen, testbar).
 *
 * Ein Block ist eine Anweisung des Syntaxbaums. Seine Lage ist ein Pfad:
 * abwechselnd Index in einer Anweisungsliste und Name der inneren Liste.
 *
 * - `[2]` = dritte Anweisung ganz oben
 * - `[2, 'body', 0]` = erste Anweisung im Körper der Schleife `[2]`
 * - `[1, 'b0', 3]` = vierte Anweisung im `if`-Zweig, `'b1'` = erstes `elif`
 * - `[1, 'else', 0]` = erste Anweisung im `else`-Zweig
 *
 * Eine Einfügestelle ist der Pfad der Liste plus Index (`{ list, index }`).
 * Alle Operationen arbeiten auf Kopien; der alte Baum bleibt unverändert.
 */
import type { Expr, Stmt } from '../lang/ast';

export type Slot = 'body' | 'else' | `b${number}`;
export type ListPath = (number | Slot)[];
export type BlockPath = (number | Slot)[];

export interface InsertPos {
  list: ListPath;
  index: number;
}

export function pathKey(path: readonly (number | string)[]): string {
  return path.join('/');
}

export function samePath(a: readonly (number | string)[], b: readonly (number | string)[]): boolean {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

/** Tiefe Kopie einer Anweisungsliste. */
export function cloneBody(body: readonly Stmt[]): Stmt[] {
  return structuredClone(body as Stmt[]);
}

/** Innere Listen einer Anweisung in Lesereihenfolge. */
export function innerSlots(s: Stmt): Slot[] {
  if (s.k === 'if') return [...s.branches.map((_, i) => `b${i}` as Slot), ...(s.orelse ? (['else'] as Slot[]) : [])];
  if (s.k === 'while' || s.k === 'for' || s.k === 'def') return ['body'];
  return [];
}

export function slotList(s: Stmt, slot: Slot): Stmt[] | null {
  if (slot === 'body') return s.k === 'while' || s.k === 'for' || s.k === 'def' ? s.body : null;
  if (s.k !== 'if') return null;
  if (slot === 'else') return s.orelse;
  const i = Number(slot.slice(1));
  return s.branches[i]?.body ?? null;
}

/** Anweisungsliste an einem Pfad (oder `null`, wenn es sie nicht gibt). */
export function getList(body: Stmt[], list: ListPath): Stmt[] | null {
  let cur: Stmt[] = body;
  for (let i = 0; i < list.length; i += 2) {
    const s = cur[list[i] as number];
    const slot = list[i + 1] as Slot | undefined;
    if (!s || slot === undefined) return null;
    const next = slotList(s, slot);
    if (!next) return null;
    cur = next;
  }
  return cur;
}

export function getStmt(body: Stmt[], path: BlockPath): Stmt | null {
  if (path.length === 0) return null;
  const list = getList(body, path.slice(0, -1));
  return list?.[path[path.length - 1] as number] ?? null;
}

/** Ist ein Körper „leer“ (nur `pass`, wie ihn die Textausgabe für leere Blöcke schreibt)? */
export function isEmptyBody(list: readonly Stmt[]): boolean {
  return list.length === 0 || (list.length === 1 && list[0]!.k === 'pass');
}

/** Liste für die Anzeige: ein einzelnes `pass` gilt als leer. */
export function shownList(list: readonly Stmt[]): readonly Stmt[] {
  return isEmptyBody(list) ? [] : list;
}

/** Zählvariablen der umgebenden `for`-Schleifen. */
export function enclosingForVars(body: Stmt[], list: ListPath): string[] {
  const vars: string[] = [];
  let cur: Stmt[] = body;
  for (let i = 0; i < list.length; i += 2) {
    const s = cur[list[i] as number];
    if (!s) break;
    if (s.k === 'for') vars.push(s.var);
    const next = slotList(s, list[i + 1] as Slot);
    if (!next) break;
    cur = next;
  }
  return vars;
}

const LOOP_VARS = ['i', 'j', 'k', 'm', 'p', 'q'];

/** Kommt der Name irgendwo als Ausdruck vor? */
function usesName(stmts: readonly Stmt[], name: string): boolean {
  return JSON.stringify(stmts).includes(`"k":"name","id":"${name}"`);
}

/**
 * Block an der Einfügestelle einsetzen. Eine `for`-Schleife bekommt eine
 * Zählvariable, die keine umgebende Schleife schon benutzt (i, j, k …).
 * Gibt den neuen Baum und den Pfad des eingesetzten Blocks zurück.
 */
export function insertStmt(body: Stmt[], pos: InsertPos, stmt: Stmt): { body: Stmt[]; path: BlockPath } {
  const next = cloneBody(body);
  const list = getList(next, pos.list);
  if (!list) return { body: next, path: [] };
  const s = structuredClone(stmt);
  if (s.k === 'for' && !usesName(s.body, s.var)) {
    const taken = new Set(enclosingForVars(next, pos.list));
    if (taken.has(s.var)) s.var = LOOP_VARS.find((v) => !taken.has(v)) ?? s.var;
  }
  // leerer Körper aus `pass`: das `pass` ersetzen
  if (list.length === 1 && list[0]!.k === 'pass' && pos.index <= 1) list.splice(0, 1, s);
  else list.splice(Math.max(0, Math.min(pos.index, list.length)), 0, s);
  const index = list.indexOf(s);
  return { body: next, path: [...pos.list, index] };
}

/** Block entfernen. */
export function removeStmt(body: Stmt[], path: BlockPath): { body: Stmt[]; removed: Stmt | null } {
  const next = cloneBody(body);
  const list = getList(next, path.slice(0, -1));
  const i = path[path.length - 1] as number;
  if (!list || !list[i]) return { body: next, removed: null };
  const [removed] = list.splice(i, 1);
  return { body: next, removed: removed ?? null };
}

/** Liegt `inner` in `outer` (oder ist gleich)? */
export function isInside(inner: readonly (number | string)[], outer: readonly (number | string)[]): boolean {
  return inner.length >= outer.length && outer.every((x, i) => inner[i] === x);
}

/**
 * Block an eine Einfügestelle verschieben. Verschieben in sich selbst ist
 * nicht möglich (gibt `null` zurück).
 */
export function moveStmt(body: Stmt[], from: BlockPath, to: InsertPos): { body: Stmt[]; path: BlockPath } | null {
  if (isInside(to.list, from)) return null;
  const stmt = getStmt(body, from);
  if (!stmt) return null;
  const fromList = from.slice(0, -1);
  const fromIndex = from[from.length - 1] as number;
  // Indizes der Zielstelle anpassen, wenn das Entfernen davor liegt
  const target: InsertPos = { list: [...to.list], index: to.index };
  if (samePath(fromList, to.list) && fromIndex < to.index) target.index--;
  else if (to.list.length > fromList.length && samePath(to.list.slice(0, fromList.length), fromList)) {
    const k = to.list[fromList.length] as number;
    if (k > fromIndex) target.list[fromList.length] = k - 1;
  }
  const { body: without } = removeStmt(body, from);
  return insertStmt(without, target, stmt);
}

/** Nach oben/unten unter den Geschwistern. */
export function shiftStmt(body: Stmt[], path: BlockPath, dir: -1 | 1): { body: Stmt[]; path: BlockPath } | null {
  const list = getList(body, path.slice(0, -1));
  const i = path[path.length - 1] as number;
  if (!list) return null;
  const j = i + dir;
  if (j < 0 || j >= list.length) return null;
  return moveStmt(body, path, { list: path.slice(0, -1), index: dir > 0 ? j + 1 : j });
}

/** Aus dem umgebenden Block heraus: direkt hinter ihn. */
export function outdentStmt(body: Stmt[], path: BlockPath): { body: Stmt[]; path: BlockPath } | null {
  if (path.length < 3) return null;
  const parent = path.slice(0, -2);
  const parentIndex = parent[parent.length - 1] as number;
  return moveStmt(body, path, { list: parent.slice(0, -1), index: parentIndex + 1 });
}

/** In den Block davor hinein (ans Ende seines letzten inneren Körpers). */
export function indentStmt(body: Stmt[], path: BlockPath): { body: Stmt[]; path: BlockPath } | null {
  const i = path[path.length - 1] as number;
  if (i === 0) return null;
  const listPath = path.slice(0, -1);
  const list = getList(body, listPath);
  const prev = list?.[i - 1];
  if (!prev) return null;
  const slots = innerSlots(prev);
  if (!slots.length) return null;
  const slot = slots[slots.length - 1]!;
  const inner = slotList(prev, slot)!;
  return moveStmt(body, path, { list: [...listPath, i - 1, slot], index: isEmptyBody(inner) ? 0 : inner.length });
}

/** `else`-Zweig anfügen oder entfernen, `elif` anfügen. */
export function toggleElse(body: Stmt[], path: BlockPath): Stmt[] {
  const next = cloneBody(body);
  const s = getStmt(next, path);
  if (s?.k === 'if') {
    if (s.orelse) {
      s.orelse = null;
      s.elseLine = 0;
    } else {
      s.orelse = [];
      s.elseLine = s.line;
    }
  }
  return next;
}

export function addElif(body: Stmt[], path: BlockPath, cond: Expr): Stmt[] {
  const next = cloneBody(body);
  const s = getStmt(next, path);
  if (s?.k === 'if') s.branches.push({ cond, body: [], line: s.line });
  return next;
}

/** Zweig eines `if` entfernen (der erste Zweig bleibt immer). */
export function removeBranch(body: Stmt[], path: BlockPath, branch: number): Stmt[] {
  const next = cloneBody(body);
  const s = getStmt(next, path);
  if (s?.k === 'if' && branch > 0 && branch < s.branches.length) s.branches.splice(branch, 1);
  return next;
}

/* ------------------------------ Felder ---------------------------------- */

/**
 * Feld in einem Block, das man antippen und ändern kann (Zahl, Bedingung,
 * Wert, Name). `role` sagt der Simulation, welche Vorschläge passen.
 */
export type SlotRole = 'count' | 'cond' | 'value' | 'arg' | 'target' | 'iter' | 'sig';

export interface FieldRef {
  /** Schlüssel innerhalb des Blocks: `count`, `cond0`, `cond1`, `value`, `target`, `arg0`, `iter`, `sig`. */
  key: string;
  role: SlotRole;
}

/** Ist die Schleife eine einfache Wiederholung `for i in range(n)` (Block „repeat n“)? */
export function isRepeat(s: Stmt): boolean {
  return s.k === 'for' && s.iter.k === 'call' && s.iter.fn.k === 'name' && s.iter.fn.id === 'range' && s.iter.args.length === 1 && !usesName(s.body, s.var);
}

/** Ausdruck eines Feldes (bei `sig` `null`: der Kopf `name(a, b)` ist kein Ausdruck). */
export function getField(s: Stmt, key: string): Expr | null {
  switch (s.k) {
    case 'for':
      if (key === 'count' && s.iter.k === 'call') return s.iter.args[0] ?? null;
      if (key === 'iter') return s.iter;
      return null;
    case 'while':
      return key === 'cond0' ? s.cond : null;
    case 'if': {
      const m = /^cond(\d+)$/.exec(key);
      return m ? (s.branches[Number(m[1])]?.cond ?? null) : null;
    }
    case 'assign':
      if (key === 'target') return s.targets[0] ?? null;
      if (key === 'value') return s.values[0] ?? null;
      return null;
    case 'aug':
      if (key === 'target') return s.target;
      if (key === 'value') return s.value;
      return null;
    case 'expr': {
      const m = /^arg(\d+)$/.exec(key);
      if (m && s.e.k === 'call') return s.e.args[Number(m[1])] ?? null;
      if (key === 'value') return s.e;
      return null;
    }
    case 'return':
      return key === 'value' ? s.value : null;
    default:
      return null;
  }
}

/** Feld ersetzen. Gibt `null` zurück, wenn das Feld nicht passt (z. B. Ziel ist kein Name). */
export function setField(body: Stmt[], path: BlockPath, key: string, value: Expr): Stmt[] | null {
  const next = cloneBody(body);
  const s = getStmt(next, path);
  if (!s) return null;
  switch (s.k) {
    case 'for':
      if (key === 'count' && s.iter.k === 'call') s.iter.args[0] = value;
      else if (key === 'iter') s.iter = value;
      else return null;
      return next;
    case 'while':
      if (key !== 'cond0') return null;
      s.cond = value;
      return next;
    case 'if': {
      const m = /^cond(\d+)$/.exec(key);
      const b = m ? s.branches[Number(m[1])] : undefined;
      if (!b) return null;
      b.cond = value;
      return next;
    }
    case 'assign':
      if (key === 'target') {
        if (value.k !== 'name' && value.k !== 'index') return null;
        s.targets[0] = value;
      } else if (key === 'value') s.values[0] = value;
      else return null;
      return next;
    case 'aug':
      if (key === 'target') {
        if (value.k !== 'name' && value.k !== 'index') return null;
        s.target = value;
      } else if (key === 'value') s.value = value;
      else return null;
      return next;
    case 'expr': {
      const m = /^arg(\d+)$/.exec(key);
      if (m && s.e.k === 'call') {
        s.e.args[Number(m[1])] = value;
        return next;
      }
      if (key === 'value') {
        s.e = value;
        return next;
      }
      return null;
    }
    case 'return':
      if (key !== 'value') return null;
      s.value = value;
      return next;
    default:
      return null;
  }
}

/** Kopf eines eigenen Befehls ändern: `name(a, b)`. */
export function setSignature(body: Stmt[], path: BlockPath, text: string): Stmt[] | null {
  const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*\(\s*([A-Za-z_][A-Za-z0-9_]*(?:\s*,\s*[A-Za-z_][A-Za-z0-9_]*)*)?\s*\)\s*$/.exec(text);
  if (!m) return null;
  const params = m[2] ? m[2].split(',').map((p) => p.trim()) : [];
  if (new Set(params).size !== params.length) return null;
  const next = cloneBody(body);
  const s = getStmt(next, path);
  if (s?.k !== 'def') return null;
  s.name = m[1]!;
  s.params = params;
  return next;
}

/** Felder eines Blocks in Lesereihenfolge. */
export function fieldsOf(s: Stmt): FieldRef[] {
  switch (s.k) {
    case 'for':
      return isRepeat(s) ? [{ key: 'count', role: 'count' }] : [{ key: 'iter', role: 'iter' }];
    case 'while':
      return [{ key: 'cond0', role: 'cond' }];
    case 'if':
      return s.branches.map((_, i) => ({ key: `cond${i}`, role: 'cond' as const }));
    case 'assign':
      return s.targets.length === 1 ? [{ key: 'target', role: 'target' }, { key: 'value', role: 'value' }] : [];
    case 'aug':
      return [{ key: 'target', role: 'target' }, { key: 'value', role: 'value' }];
    case 'expr':
      if (s.e.k === 'call') return s.e.args.map((_, i) => ({ key: `arg${i}`, role: 'arg' as const }));
      return [{ key: 'value', role: 'value' }];
    case 'return':
      return s.value ? [{ key: 'value', role: 'value' }] : [];
    case 'def':
      return [{ key: 'sig', role: 'sig' }];
    default:
      return [];
  }
}
