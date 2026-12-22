/**
 * Ansicht „Referenzen“: kurze Programme Zeile für Zeile. Variablen speichern
 * Zahlen oder Verweise auf Objekte; ein kleiner Interpreter zeigt beides.
 */
import { txt, type Txt } from '../../../sim-core/info';

export interface Script {
  key: string;
  name: Txt;
  lines: readonly string[];
  idea: Txt;
}
export const SCRIPTS: readonly Script[] = [
  {
    key: 'kopie',
    name: txt('Zwei Namen, ein Objekt', 'Two names, one object'),
    lines: ['a = Lampe("rot")', 'b = a', 'b.setze_farbe("blau")', 'print(a.farbe)'],
    idea: txt('b = a kopiert den Verweis, nicht das Objekt.', 'b = a copies the reference, not the object.'),
  },
  {
    key: 'wert',
    name: txt('Zum Vergleich: Zahlen', 'For comparison: numbers'),
    lines: ['x = 5', 'y = x', 'y = y + 1', 'print(x)'],
    idea: txt('Bei Zahlen bekommt y einen eigenen Wert. x bleibt gleich.', 'With numbers, y gets its own value. x stays the same.'),
  },
  {
    key: 'zwei',
    name: txt('Gleiche Werte, zwei Objekte', 'Equal values, two objects'),
    lines: ['a = Kreis(20)', 'b = Kreis(20)', 'print(a is b)', 'b.skaliere(2)', 'print(a.radius)'],
    idea: txt('is prüft, ob beide Namen auf dasselbe Objekt zeigen.', 'is tests whether both names point to the same object.'),
  },
  {
    key: 'verloren',
    name: txt('Objekt ohne Verweis', 'Object without a reference'),
    lines: ['a = Lampe("rot")', 'b = Lampe("grün")', 'a = b', 'print(a.farbe)'],
    idea: txt('Auf die rote Lampe zeigt nichts mehr. Python räumt solche Objekte automatisch weg.', 'Nothing points to the red lamp any more. Python removes such objects automatically.'),
  },
  {
    key: 'tausch',
    name: txt('Verweise tauschen', 'Swapping references'),
    lines: ['a = Lampe("rot")', 'b = Lampe("blau")', 'h = a', 'a = b', 'b = h', 'print(a.farbe)'],
    idea: txt('Die Lampen bleiben, wie sie sind. Nur die Verweise ändern sich.', 'The lamps stay as they are. Only the references change.'),
  },
  {
    key: 'freund',
    name: txt('Ein Objekt kennt ein anderes', 'One object knows another'),
    lines: ['p = Person("Ada")', 'q = Person("Ben")', 'p.freund = q', 'q.setze_name("Bo")', 'print(p.freund.name)'],
    idea: txt('Auch ein Attribut kann ein Verweis sein. So entstehen Beziehungen.', 'An attribute can be a reference, too. This is how relationships arise.'),
  },
  {
    key: 'none',
    name: txt('Kein Objekt: None', 'No object: None'),
    lines: ['p = Person("Ada")', 'print(p.freund)', 'print(p.freund.name)'],
    idea: txt('None heißt: kein Verweis. Wer dort ein Attribut lesen will, bekommt einen Fehler.', 'None means: no reference. Reading an attribute there causes an error.'),
  },
  {
    key: 'kette',
    name: txt('Kette aus Objekten', 'Chain of objects'),
    lines: ['p = Person("Ada")', 'q = Person("Ben")', 'q.freund = Person("Cem")', 'p.freund = q', 'q = None', 'print(p.freund.freund.name)'],
    idea: txt('Ben und Cem bleiben erreichbar, solange ein Weg von p zu ihnen führt.', 'Ben and Cem stay reachable as long as a path leads from p to them.'),
  },
];
export const scriptOf = (key: string): Script => SCRIPTS.find((s) => s.key === key) ?? SCRIPTS[0]!;

/** Zahl, Text, Verweis auf ein Objekt oder `null` (None). */
export type Cell = number | string | { ref: number } | null;
export interface Obj {
  cls: string;
  attrs: Record<string, Cell>;
}
export type StepKind = 'new' | 'copy' | 'num' | 'none' | 'call' | 'attr' | 'print' | 'fault';
export interface Snapshot {
  line: number;
  kind: StepKind;
  vars: Record<string, Cell>;
  objs: Obj[];
  /** Ziel der Zuweisung oder Name vor dem Punkt. */
  target: string;
  /** Betroffenes Objekt. */
  obj: number;
  output: string[];
}
const CLASSES: Record<string, (args: Cell[]) => Record<string, Cell>> = {
  Lampe: ([farbe]) => ({ farbe: farbe! }),
  Kreis: ([radius]) => ({ radius: radius! }),
  Person: ([name]) => ({ name: name!, freund: null }),
};
const isRef = (c: Cell | undefined): c is { ref: number } => typeof c === 'object' && c !== null;
export const show = (c: Cell): string => (c === null ? 'None' : typeof c === 'string' ? `"${c}"` : isRef(c) ? '→' : String(c));

/** Führt das Programm aus und hält nach jeder Zeile alles fest. */
export function runScript(lines: readonly string[]): Snapshot[] {
  const vars: Record<string, Cell> = {};
  const objs: Obj[] = [];
  const output: string[] = [];
  const out: Snapshot[] = [];
  /** Wert eines Pfads wie `p.freund.name`; `undefined` bei None vor dem Punkt. */
  const read = (path: string): Cell | undefined => {
    const [first, ...rest] = path.split('.');
    let c: Cell | undefined = vars[first!];
    for (const a of rest) {
      if (!isRef(c)) return undefined;
      c = objs[c.ref]!.attrs[a];
    }
    return c;
  };
  const evaluate = (s: string): Cell | undefined => {
    if (/^\d+$/.test(s)) return Number(s);
    if (/^".*"$/.test(s)) return s.slice(1, -1);
    if (s === 'None') return null;
    const make = /^(\p{Lu}\p{L}*)\((.*)\)$/u.exec(s);
    if (make) {
      objs.push({ cls: make[1]!, attrs: CLASSES[make[1]!]!([evaluate(make[2]!)!]) });
      return { ref: objs.length - 1 };
    }
    const sum = /^(\w+) \+ (\d+)$/.exec(s);
    if (sum) return Number(read(sum[1]!)) + Number(sum[2]);
    return read(s);
  };
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i]!;
    let kind: StepKind = 'fault';
    let target = '';
    let obj = -1;
    const print = /^print\((.*)\)$/.exec(s);
    const assign = /^([\w.]+) = (.*)$/.exec(s);
    const call = /^([\w.]+)\.(\p{L}[\p{L}_]*)\((.*)\)$/u.exec(s);
    if (print) {
      target = print[1]!;
      const same = /^(\w+) is (\w+)$/.exec(target);
      let value: string | undefined;
      if (same) {
        const [x, y] = [vars[same[1]!], vars[same[2]!]];
        value = isRef(x) && isRef(y) && x.ref === y.ref ? 'True' : 'False';
      } else {
        const c = read(target);
        value = c === undefined ? undefined : typeof c === 'string' ? c : show(c);
      }
      if (value !== undefined) {
        kind = 'print';
        output.push(value);
      }
    } else if (assign) {
      target = assign[1]!;
      const c = evaluate(assign[2]!);
      const dot = target.lastIndexOf('.');
      if (c !== undefined) {
        if (dot < 0) vars[target] = c;
        else {
          const owner = read(target.slice(0, dot)) as { ref: number };
          objs[owner.ref]!.attrs[target.slice(dot + 1)] = c;
        }
        obj = isRef(c) ? c.ref : -1;
        kind = dot > 0 ? 'attr' : /^\p{Lu}\p{L}*\(/u.test(assign[2]!) ? 'new' : c === null ? 'none' : isRef(c) ? 'copy' : 'num';
      }
    } else if (call) {
      target = call[1]!;
      const c = read(target);
      if (isRef(c)) {
        obj = c.ref;
        const o = objs[obj]!;
        const arg = evaluate(call[3]!)!;
        if (call[2] === 'skaliere') o.attrs.radius = Number(o.attrs.radius) * Number(arg);
        else o.attrs[call[2]!.replace('setze_', '')] = arg;
        kind = 'call';
      }
    }
    out.push({ line: i + 1, kind, target, obj, vars: { ...vars }, objs: objs.map((o) => ({ cls: o.cls, attrs: { ...o.attrs } })), output: [...output] });
    if (kind === 'fault') break;
  }
  return out;
}
/** Nummern der Objekte, zu denen noch ein Weg von einer Variablen führt. */
export function reachable(s: Pick<Snapshot, 'vars' | 'objs'>): Set<number> {
  const seen = new Set<number>();
  const visit = (c: Cell): void => {
    if (!isRef(c) || seen.has(c.ref)) return;
    seen.add(c.ref);
    Object.values(s.objs[c.ref]!.attrs).forEach(visit);
  };
  Object.values(s.vars).forEach(visit);
  return seen;
}
/** Namen aller Variablen, die direkt auf dieses Objekt zeigen. */
export const namesOf = (s: Snapshot, id: number): string[] => Object.keys(s.vars).filter((n) => isRef(s.vars[n]) && (s.vars[n] as { ref: number }).ref === id);
