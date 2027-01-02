import { describe, expect, it } from 'vitest';
import {
  circuitFromTerms,
  decodeCircuit,
  dnf,
  encodeCircuit,
  expression,
  fitsGrid,
  gateCount,
  gateTable,
  inputsOf,
  isGate,
  minimize,
  nodeSize,
  onlyNand,
  outputColumn,
  outputsOf,
  removeNode,
  rowInputs,
  setArity,
  termsText,
  type Circuit,
} from '../src/sim-core/info';
import {
  conducts,
  contactCount,
  formulaOf,
  gateCalc,
  gateInfo,
  GATES,
  goalById,
  GOALS,
  judge,
  knownGate,
  NAND_GOALS,
  NAND_PARTS,
  nandGoal,
  parseSwitches,
  parseTable,
  starter,
  tableCode,
} from '../src/simulations/informatik/logikgatter/model';
import { PRESETS } from '../src/simulations/informatik/logikgatter/presets';
import { STRINGS } from '../src/simulations/informatik/logikgatter/strings';
import { checkTask, makeTask, parseAnswer, TASK_COUNT, trace } from '../src/simulations/informatik/logikgatter/tasks';
import { IMAGES } from '../src/simulations/informatik/logikgatter/tiles';
import sim from '../src/simulations/informatik/logikgatter';

/** Kein Bauteil überdeckt ein anderes, alles liegt auf der Fläche. */
function tidy(c: Circuit): boolean {
  return (
    fitsGrid(c) &&
    c.nodes.every((a, i) =>
      c.nodes.every((b, j) => {
        if (i >= j) return true;
        const [s, t] = [nodeSize(a), nodeSize(b)];
        return a.x >= b.x + t.w || b.x >= a.x + s.w || a.y >= b.y + t.h || b.y >= a.y + s.h;
      }),
    )
  );
}

/** Kleinste Zahl von NAND-Gattern mit zwei Eingängen (vollständige Suche bis `max`). */
function leastNand(start: number[], target: number, mask: number, max: number): number | null {
  const search = (have: number[], left: number): boolean => {
    if (have.includes(target)) return true;
    if (!left) return false;
    for (let i = 0; i < have.length; i++)
      for (let j = i; j < have.length; j++) {
        const v = ~(have[i]! & have[j]!) & mask;
        if (!have.includes(v) && search([...have, v], left - 1)) return true;
      }
    return false;
  };
  for (let k = 0; k <= max; k++) if (search(start, k)) return k;
  return null;
}

describe('Grundgatter', () => {
  it('der Stromkreis aus Schaltern verhält sich wie das Gatter (alle Schalterstellungen)', () => {
    for (const g of GATES) {
      const n = g.b ? 2 : 1;
      const lamp = Array.from({ length: 1 << n }, (_, k) => (conducts(g.contacts, rowInputs(k, n)) ? 1 : 0));
      expect(lamp, g.type).toEqual(gateTable(g.type, n));
    }
  });
  it('alle sieben Gatter haben Regel, Beispiel, Formel und Bild in beiden Sprachen', () => {
    expect(GATES.map((g) => g.type)).toEqual(['and', 'or', 'not', 'xor', 'nand', 'nor', 'xnor']);
    for (const g of GATES) {
      for (const t of [g.name, g.rule, g.contactText, g.title, g.story, g.a, g.x]) expect(t.de && t.en).toBeTruthy();
      expect(IMAGES).toHaveProperty(g.image);
    }
  });
  it('der Ausdruck in der Lehrsprache liefert dieselbe Tafel', () => {
    for (const g of GATES) {
      const n = g.b ? 2 : 1;
      const rows = Array.from({ length: 1 << n }, (_, k) => {
        const [a, b] = rowInputs(k, n).map(Boolean);
        const value: Record<string, boolean> = {
          'x = a and b': a! && b!,
          'x = a or b': a! || b!,
          'x = not a': !a,
          'x = a != b': a !== b,
          'x = not (a and b)': !(a && b),
          'x = not (a or b)': !(a || b),
          'x = a == b': a === b,
        };
        expect(value).toHaveProperty([g.code]);
        return value[g.code] ? 1 : 0;
      });
      expect(rows).toEqual(gateTable(g.type, n));
    }
  });
  it('Reihe und parallel: Zahl der Kontakte', () => {
    expect(contactCount(gateInfo('and').contacts)).toBe(2);
    expect(contactCount(gateInfo('xor').contacts)).toBe(4);
    expect(contactCount(gateInfo('not').contacts)).toBe(1);
  });
  it('ODER und XOR unterscheiden sich nur, wenn beide Eingänge 1 sind', () => {
    const diff = gateTable('or').map((v, k) => v !== gateTable('xor')[k]);
    expect(diff).toEqual([false, false, false, true]);
  });
  it('Rechnung am Gatter', () => {
    expect(gateCalc('and', [1, 0], 0)).toBe('1 ∧ 0 = 0');
    expect(gateCalc('nand', [1, 1], 0)).toBe('¬(1 ∧ 1) = 0');
    expect(gateCalc('not', [0], 1)).toBe('¬0 = 1');
    expect(gateCalc('xor', [1, null], null)).toBe('1 ⊕ ? = ?');
  });
  it('unbekannte Kennungen fallen auf das erste Element zurück', () => {
    expect(gateInfo('quatsch').type).toBe('and');
    expect(goalById('quatsch').id).toBe('frei');
    expect(nandGoal('quatsch').id).toBe('not');
  });
});

describe('Aufträge', () => {
  it('jede Lösung erfüllt ihren Auftrag, passt auf die Fläche und benutzt nur erlaubte Bauteile', () => {
    for (const g of GOALS) {
      if (!g.table) continue;
      expect(g.solution, g.id).not.toBeNull();
      expect(judge(g.solution!, g.table, g.palette), g.id).toEqual({ kind: 'ok', gates: gateCount(g.solution!) });
      expect(tidy(g.solution!), g.id).toBe(true);
      expect(g.names).toHaveLength(Math.log2(g.table.length));
      expect(IMAGES).toHaveProperty(g.image);
      expect(decodeCircuit(encodeCircuit(g.solution!))).toEqual(g.solution);
    }
  });
  it('Tafeln stimmen mit der Beschreibung überein', () => {
    const rule: Record<string, (a: number, b: number, c: number) => boolean> = {
      lueften: (a, b) => a === 1 && b === 0,
      alarm: (a, b, c) => a === 1 && b + c > 0,
      xor: (a, b) => a + b === 1,
      demorgan: (a, b) => a * b === 0,
      mehrheit: (a, b, c) => a + b + c >= 2,
      auswahl: (a, b, c) => (a ? c : b) === 1,
      genau1: (a, b, c) => a + b + c === 1,
    };
    for (const g of GOALS) {
      if (!g.table) continue;
      const n = Math.log2(g.table.length);
      const want = g.table.map((_, k) => {
        const [a, b, c] = rowInputs(k, n);
        return rule[g.id]!(a!, b!, c ?? 0) ? 1 : 0;
      });
      expect(g.table, g.id).toEqual(want);
    }
  });
  it('Alarmanlage: A ∧ (B ∨ C), Einsen bei 101, 110, 111', () => {
    const g = goalById('alarm');
    expect(formulaOf(g.solution!)).toBe('X = A ∧ (B ∨ C)');
    expect(g.table!.flatMap((v, k) => (v ? [rowInputs(k, 3).join('')] : []))).toEqual(['101', '110', '111']);
  });
  it('De Morgan-Auftrag kommt ohne UND und NAND aus', () => {
    const g = goalById('demorgan');
    expect(g.palette).not.toContain('and');
    expect(g.palette).not.toContain('nand');
    expect(formulaOf(g.solution!)).toBe('X = ¬A ∨ ¬B');
  });
  it('Startfläche: richtige Zahl von Schaltern, eine offene Lampe', () => {
    for (const n of [1, 2, 3, 4]) {
      const c = starter(n);
      expect(inputsOf(c)).toHaveLength(n);
      expect(outputsOf(c)).toHaveLength(1);
      expect(tidy(c)).toBe(true);
      expect(decodeCircuit(encodeCircuit(c))).toEqual(c);
    }
  });
});

describe('Rückmeldung', () => {
  const g = goalById('alarm');
  it('frei, falsche Schalterzahl, keine Lampe, offen, falsch, richtig', () => {
    expect(judge(starter(2), null, g.palette).kind).toBe('free');
    expect(judge(starter(2), g.table, g.palette)).toEqual({ kind: 'inputs', want: 3, have: 2 });
    expect(judge(removeNode(starter(3), 3), g.table, g.palette).kind).toBe('lamp');
    expect(judge(starter(3), g.table, g.palette)).toEqual({ kind: 'open', pins: 1 });
    expect(judge(g.solution!, g.table, g.palette).kind).toBe('ok');
    // ODER mit offenem Eingang: bei B = C = 0 bleibt das Ergebnis offen
    expect(judge(setArity(g.solution!, 4, 3), g.table, g.palette).kind).toBe('open');
  });
  it('nennt die erste falsche Zeile', () => {
    const v = judge(goalById('mehrheit').solution!, g.table, g.palette);
    expect(v).toMatchObject({ kind: 'wrong', of: 8, rows: [3], example: [0, 1, 1] });
  });
  it('fremde Gatter werden zuerst gemeldet', () => {
    expect(judge(goalById('xor').solution!, [0, 1, 1, 0], NAND_PARTS)).toMatchObject({ kind: 'parts' });
  });
});

describe('Alles aus NAND', () => {
  it('jede Lösung besteht nur aus NAND, liefert die Tafel und passt auf die Fläche', () => {
    for (const n of NAND_GOALS) {
      expect(onlyNand(n.solution), n.id).toBe(true);
      expect(outputColumn(n.solution), n.id).toEqual(gateTable(n.id));
      expect(tidy(n.solution), n.id).toBe(true);
      expect(n.solution.nodes.every((x) => !isGate(x.type) || x.src.length === 2)).toBe(true);
    }
  });
  it('Zahl der Gatter: NICHT 1, UND 2, ODER 3, NOR 4, XOR 4, XNOR 5', () => {
    expect(Object.fromEntries(NAND_GOALS.map((n) => [n.id, gateCount(n.solution)]))).toEqual({ not: 1, and: 2, or: 3, nor: 4, xor: 4, xnor: 5 });
  });
  it('weniger geht nicht: vollständige Suche über alle Schaltungen', () => {
    const code = (t: readonly number[]) => t.reduce((a, v, k) => a | (v << k), 0);
    for (const n of NAND_GOALS) {
      const one = n.id === 'not';
      const start = one ? [0b10] : [0b1100, 0b1010];
      expect(leastNand(start, code(gateTable(n.id)), one ? 0b11 : 0b1111, 5), n.id).toBe(gateCount(n.solution));
    }
  });
});

describe('Tafel im Link', () => {
  it('liest auch unvollständige und fehlerhafte Spalten', () => {
    expect(parseTable('0110', 2)).toEqual([0, 1, 1, 0]);
    expect(parseTable('1', 2)).toEqual([1, 0, 0, 0]);
    expect(parseTable('1x1', 2)).toEqual([1, 0, 1, 0]);
    expect(parseTable('111111111', 1)).toEqual([1, 1]);
    expect(tableCode(parseTable('00010111', 3))).toBe('00010111');
    expect(parseSwitches('101')).toEqual([1, 0, 1, 0]);
  });
  it('erkennt bekannte Gatter', () => {
    for (const g of GATES) if (g.b) expect(knownGate(gateTable(g.type))).toBe(g.type);
    expect(knownGate([0, 0, 1, 0])).toBeNull();
  });
  it('Mehrheit: Normalform mit 4, vereinfacht mit 3 Termen; Schaltung mit 4 statt 8 Gattern', () => {
    const t = parseTable('00010111', 3);
    expect(termsText(dnf(t))).toBe('(¬A ∧ B ∧ C) ∨ (A ∧ ¬B ∧ C) ∨ (A ∧ B ∧ ¬C) ∨ (A ∧ B ∧ C)');
    expect(gateCount(circuitFromTerms(dnf(t), 3))).toBe(8);
    expect(gateCount(circuitFromTerms(minimize(t), 3))).toBe(4);
  });
  it('„Im Editor öffnen“: jede Tafel mit drei Eingängen passt vereinfacht auf die Fläche', () => {
    for (let k = 1; k < 255; k++) {
      const t = Array.from({ length: 8 }, (_, i) => ((k >> i) & 1) as 0 | 1);
      const c = circuitFromTerms(minimize(t), 3);
      expect(tidy(c), tableCode(t)).toBe(true);
      expect(outputColumn(decodeCircuit(encodeCircuit(c))!)).toEqual(t);
    }
  });
});

describe('Beispiele', () => {
  it('mindestens 8, alle Werte gehören zu Parametern und liegen im erlaubten Bereich', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(PRESETS.map((x) => x.id)).size).toBe(PRESETS.length);
    for (const pr of PRESETS)
      for (const [k, v] of Object.entries(pr.values)) {
        const def = sim.params.find((x) => x.key === k)!;
        expect(def, `${pr.id}.${k}`).toBeDefined();
        if (def.type === 'choice') expect(def.options.map((o) => o.value)).toContain(v);
        if (def.type === 'text') expect(String(v).length).toBeLessThanOrEqual(def.maxLength ?? 999);
      }
  });
  it('gezeigte Schaltungen sind fertige Lösungen', () => {
    for (const pr of PRESETS) {
      const v = pr.values as { mode: string; zl?: string; nz?: string; cb?: string; cn?: string };
      if (v.cb) expect(judge(decodeCircuit(v.cb)!, goalById(v.zl!).table, goalById(v.zl!).palette).kind, pr.id).toBe('ok');
      if (v.cn) expect(judge(decodeCircuit(v.cn)!, gateTable(nandGoal(v.nz!).id) as (0 | 1)[], NAND_PARTS).kind, pr.id).toBe('ok');
    }
  });
  it('Länge der größten Schaltung passt in den Link-Parameter', () => {
    const max = sim.params.find((x) => x.key === 'cb')!;
    const worst = 24 * (3 + 1 + 4);
    expect(max.type === 'text' && (max.maxLength ?? 0)).toBeGreaterThanOrEqual(worst);
  });
});

describe('Texte', () => {
  it('beide Sprachen haben dieselben Schlüssel und Platzhalter', () => {
    const { de, en } = STRINGS as unknown as Record<'de' | 'en', Record<string, string>>;
    expect(Object.keys(en)).toEqual(Object.keys(de));
    const marks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const k of Object.keys(de)) expect(marks(en[k]!), k).toEqual(marks(de[k]!));
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 600 }, (_, i) => makeTask(i + 1));
  it('12 Arten auf zwei Niveaus, reproduzierbar', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(all.map((t) => t.kind)).size).toBe(12);
    expect(new Set(all.map((t) => t.level))).toEqual(new Set(['basic', 'advanced']));
    expect(makeTask(37)).toEqual(makeTask(37));
  });
  it('Auswahlaufgaben: verschiedene Antworten, die richtige wird erkannt, alle anderen nicht', () => {
    for (const t of all) {
      if (!t.options) continue;
      expect(new Set(t.options.map((o) => o.de)).size, String(t.n)).toBe(t.options.length);
      if (t.kind !== 1 && t.kind !== 5) expect(t.options, String(t.n)).toHaveLength(4);
      t.options.forEach((_, i) => expect(checkTask(t, String(i + 1))).toBe(i === t.answer ? 'ok' : 'wrong'));
      expect(checkTask(t, String(t.options.length + 1))).toBe('invalid');
    }
  });
  it('Schaltungsaufgaben: Lösung aus unabhängiger Rechnung', () => {
    const f = {
      and: (a: number, b: number) => a & b,
      or: (a: number, b: number) => a | b,
      xor: (a: number, b: number) => a ^ b,
      nand: (a: number, b: number) => 1 - (a & b),
      nor: (a: number, b: number) => 1 - (a | b),
      xnor: (a: number, b: number) => 1 - (a ^ b),
    };
    const run = (c: Circuit, ins: readonly number[]): number => {
      const val = (i: number): number => {
        const n = c.nodes[i]!;
        if (n.type === 'in') return ins[inputsOf(c).indexOf(i)]!;
        const s = n.src.map((x) => val(x!));
        return n.type === 'out' ? s[0]! : n.type === 'not' ? 1 - s[0]! : f[n.type](s[0]!, s[1]!);
      };
      return val(outputsOf(c)[0]!);
    };
    for (const t of all) {
      if (t.material.type !== 'circuit') continue;
      const { circuit, inputs } = t.material;
      if (inputs) expect(t.answer).toBe(run(circuit, inputs));
      else expect(t.answer).toBe(Array.from({ length: 8 }, (_, k) => run(circuit, rowInputs(k, 3))).reduce((a, b) => a + b, 0));
    }
  });
  it('Zeilenzahl, Normalform und NAND: Zahlenaufgaben', () => {
    for (const t of all) {
      if (t.kind === 4) expect([4, 8, 16, 32, 64]).toContain(t.answer);
      if (t.kind === 8 && t.material.type === 'table') expect(t.answer).toBe(t.material.table.filter(Boolean).length);
      if (t.kind === 12) expect(t.answer).toBeGreaterThanOrEqual(1);
      if (!t.options) {
        expect(checkTask(t, ` ${t.answer} `)).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
        expect(checkTask(t, 'viele')).toBe('invalid');
      }
    }
  });
  it('vereinfachte Formel: richtige Antwort passt zur Tafel', () => {
    for (const t of all) {
      if (t.kind !== 11 || t.material.type !== 'table') continue;
      expect(t.options![t.answer]!.de).toBe(termsText(minimize(t.material.table)));
    }
  });
  it('jede Aufgabe hat Frage und Lösungsweg in beiden Sprachen', () => {
    for (const t of all) for (const x of [t.question, t.solution]) for (const s of [x.de, x.en]) expect(s.length > 10 && !/undefined|NaN|null/.test(s), `${t.n}: ${s}`).toBe(true);
  });
  it('Umformungen laufen ohne Strichpunkt vor dem Gleichheitszeichen weiter', () => {
    for (const t of all) for (const s of [t.solution.de, t.solution.en]) expect(s).not.toMatch(/; =/);
  });
  it('Antworten lesen, Rechenweg schreiben', () => {
    expect(parseAnswer(' 12 ')).toBe(12);
    expect(parseAnswer('1,5')).toBe(1.5);
    expect(parseAnswer('-1')).toBeNull();
    expect(trace(goalById('alarm').solution!, [1, 0, 1])).toBe('0 ∨ 1 = 1; 1 ∧ 1 = 1');
    expect(expression(goalById('auswahl').solution!, 3)).toBe('(A ∧ C) ∨ (¬A ∧ B)');
  });
});
