import { describe, expect, it } from 'vitest';
import {
  addNode,
  buildCircuit,
  circuitFromTerms,
  compareTable,
  connect,
  decodeCircuit,
  disconnect,
  dnf,
  emptyCircuit,
  encodeCircuit,
  evaluate,
  expression,
  fitsGrid,
  gateCount,
  gateTable,
  gateValue,
  junctions,
  kvBlocks,
  kvLayout,
  levelsOf,
  minimize,
  moveNode,
  nodeSize,
  onlyNand,
  openPins,
  outputColumn,
  primeTerms,
  removeNode,
  routeWires,
  rowInputs,
  setArity,
  termGateCount,
  termRows,
  termSize,
  termsTable,
  termsText,
  truthTable,
  type Circuit,
  type Signal,
  type Term,
} from '../src/sim-core/info';
import { seededRandom } from '../src/sim-core/anim';

/** XOR aus zwei NICHT, zwei UND, einem ODER. */
const XOR5 = buildCircuit([
  ['in', 0, 2],
  ['in', 0, 10],
  ['not', 5, 6, 1],
  ['not', 5, 9, 0],
  ['and', 10, 2, 0, 2],
  ['and', 10, 9, 3, 1],
  ['or', 16, 5, 4, 5],
  ['out', 22, 6, 6],
]);
const bits = (k: number, len: number): (0 | 1)[] => Array.from({ length: len }, (_, i) => ((k >> i) & 1) as 0 | 1);

describe('Gatterfunktion', () => {
  it('liefert die bekannten Wahrheitstafeln (Zeilen 00, 01, 10, 11)', () => {
    expect(gateTable('and')).toEqual([0, 0, 0, 1]);
    expect(gateTable('or')).toEqual([0, 1, 1, 1]);
    expect(gateTable('xor')).toEqual([0, 1, 1, 0]);
    expect(gateTable('nand')).toEqual([1, 1, 1, 0]);
    expect(gateTable('nor')).toEqual([1, 0, 0, 0]);
    expect(gateTable('xnor')).toEqual([1, 0, 0, 1]);
    expect(gateTable('not')).toEqual([1, 0]);
    expect(gateTable('and', 3)).toEqual([0, 0, 0, 0, 0, 0, 0, 1]);
  });
  it('offene Eingänge zählen nur, wenn sie etwas ändern könnten', () => {
    expect(gateValue('and', [0, null])).toBe(0);
    expect(gateValue('and', [1, null])).toBeNull();
    expect(gateValue('or', [1, null])).toBe(1);
    expect(gateValue('or', [0, null])).toBeNull();
    expect(gateValue('nand', [0, null])).toBe(1);
    expect(gateValue('nor', [1, null])).toBe(0);
    expect(gateValue('xor', [1, null])).toBeNull();
    expect(gateValue('not', [null])).toBeNull();
  });
  it('ein bestimmtes Ergebnis stimmt für jede Belegung des offenen Eingangs', () => {
    for (const t of ['and', 'or', 'nand', 'nor', 'xor', 'xnor'] as const)
      for (const a of [0, 1] as const) {
        const open = gateValue(t, [a, null]);
        const both = [gateValue(t, [a, 0]), gateValue(t, [a, 1])];
        expect(open).toBe(both[0] === both[1] ? both[0] : null);
      }
  });
});

describe('Schaltung auswerten', () => {
  it('XOR aus fünf Grundgattern', () => {
    expect(outputColumn(XOR5)).toEqual([0, 1, 1, 0]);
    expect(gateCount(XOR5)).toBe(5);
    expect(levelsOf(XOR5)).toEqual([0, 0, 1, 1, 2, 2, 3, 4]);
    expect(expression(XOR5, 7)).toBe('(A ∧ ¬B) ∨ (¬A ∧ B)');
  });
  it('Reihenfolge der Knoten in der Liste ist egal', () => {
    const c = buildCircuit([
      ['out', 22, 6, 1],
      ['and', 10, 5, 2, 3],
      ['in', 0, 2],
      ['in', 0, 8],
    ]);
    expect(outputColumn(c)).toEqual([0, 0, 0, 1]);
  });
  it('ohne Lampe keine Ergebnisspalte, ohne Schalter genau eine Zeile', () => {
    expect(outputColumn(emptyCircuit())).toBeNull();
    expect(truthTable(emptyCircuit())).toEqual({ n: 0, rows: [[]] });
    expect(outputColumn(buildCircuit([['out', 22, 6]]))).toEqual([null]);
  });
  it('offene Eingänge bleiben offen und stehen als ? in der Formel', () => {
    const c: Circuit = {
      nodes: [
        { type: 'in', x: 0, y: 0, src: [] },
        { type: 'and', x: 6, y: 0, src: [0, null] },
        { type: 'out', x: 20, y: 0, src: [1] },
      ],
    };
    expect(outputColumn(c)).toEqual([0, null]);
    expect(expression(c, 2)).toBe('A ∧ ?');
    expect(openPins(c)).toBe(1);
  });
});

describe('Schaltung ändern', () => {
  it('Rückkopplung wird abgelehnt', () => {
    const r = connect(XOR5, 6, 4, 0);
    expect(r.problem).toBe('loop');
    expect(r.circuit).toBe(XOR5);
    expect(connect(XOR5, 4, 4, 0).problem).toBe('loop');
    expect(connect(XOR5, 7, 4, 0).problem).toBe('invalid');
    expect(connect(XOR5, 0, 4, 9).problem).toBe('invalid');
  });
  it('Verbinden, Lösen, Entfernen rücken die Nummern nach und lassen das Original unverändert', () => {
    const before = JSON.stringify(XOR5);
    const c = removeNode(XOR5, 2);
    expect(c.nodes).toHaveLength(7);
    expect(c.nodes[3]!.src).toEqual([0, null]);
    expect(c.nodes[5]!.src).toEqual([3, 4]);
    expect(disconnect(XOR5, 6, 1).nodes[6]!.src).toEqual([4, null]);
    expect(JSON.stringify(XOR5)).toBe(before);
  });
  it('Obergrenzen für Schalter und Lampen, neue Bauteile überdecken nichts', () => {
    let c = emptyCircuit();
    for (let i = 0; i < 4; i++) c = addNode(c, 'in').circuit;
    expect(addNode(c, 'in').problem).toBe('inputs');
    for (let i = 0; i < 6; i++) c = addNode(c, 'and').circuit;
    for (let i = 0; i < c.nodes.length; i++)
      for (let j = i + 1; j < c.nodes.length; j++) {
        const [a, b] = [c.nodes[i]!, c.nodes[j]!];
        const [s, t] = [nodeSize(a), nodeSize(b)];
        expect(a.x < b.x + t.w && b.x < a.x + s.w && a.y < b.y + t.h && b.y < a.y + s.h).toBe(false);
      }
    expect(fitsGrid(c)).toBe(true);
  });
  it('Verschieben bleibt auf der Fläche und nicht auf anderen Bauteilen', () => {
    expect(moveNode(XOR5, 4, 99, 99)!.nodes[4]).toMatchObject({ x: 21, y: 13 });
    expect(moveNode(XOR5, 4, 16, 5)).toBeNull();
  });
  it('Zahl der Eingänge 2 bis 4', () => {
    const c = setArity(XOR5, 6, 4);
    expect(c.nodes[6]!.src).toEqual([4, 5, null, null]);
    expect(setArity(c, 6, 9).nodes[6]!.src).toHaveLength(4);
    expect(setArity(c, 6, 1).nodes[6]!.src).toEqual([4, 5]);
    expect(setArity(XOR5, 2, 3)).toBe(XOR5);
  });
});

describe('Link-Code', () => {
  it('hin und zurück', () => {
    expect(decodeCircuit(encodeCircuit(XOR5))).toEqual(XOR5);
    const open = setArity(disconnect(XOR5, 6, 0), 6, 3);
    expect(decodeCircuit(encodeCircuit(open))).toEqual(open);
    expect(decodeCircuit('')).toEqual({ nodes: [] });
    expect(encodeCircuit(XOR5).length).toBeLessThan(50);
  });
  it('kaputte Codes ergeben null, nie eine Ausnahme', () => {
    for (const s of ['z', 'i', 'i0', 'a00', 'a0050', 'a00200', 'n000', 'o009', 'iz0', 'i00i00i00i00i00', 'n001n000', 'o00-o60-n600', '<script>', 'a002--x', 'i00o551']) expect(decodeCircuit(s), s).toBeNull();
  });
  it('zufällige Zeichenketten stürzen nie ab; angenommene Codes sind kreisfrei', () => {
    const rand = seededRandom(7);
    const chars = 'ioarnxdqe0123456789-';
    for (let k = 0; k < 3000; k++) {
      const s = Array.from({ length: 3 + Math.floor(rand() * 16) }, () => chars[Math.floor(rand() * chars.length)]).join('');
      const c = decodeCircuit(s);
      if (c) expect(() => truthTable(c)).not.toThrow();
    }
  });
});

describe('Normalform und Vereinfachung', () => {
  const MAJ: (0 | 1)[] = [0, 0, 0, 1, 0, 1, 1, 1];
  it('Mehrheit aus drei: 4 Terme, vereinfacht 3 Terme mit je 2 Eingängen', () => {
    expect(dnf(MAJ)).toHaveLength(4);
    const m = minimize(MAJ);
    expect(m.map(termSize)).toEqual([2, 2, 2]);
    expect(termsText(m)).toBe('(A ∧ B) ∨ (A ∧ C) ∨ (B ∧ C)');
  });
  it('Randfälle: immer 0, immer 1, ein Eingang', () => {
    expect(minimize([0, 0, 0, 0])).toEqual([]);
    expect(termsText([])).toBe('0');
    expect(minimize([1, 1, 1, 1])).toEqual([[null, null]]);
    expect(termsText(minimize([1, 1, 1, 1]))).toBe('1');
    expect(minimize([1, 0])).toEqual([[0]]);
    expect(outputColumn(circuitFromTerms([], 2))).toEqual([null, null, null, null]);
  });
  it('vier Ecken im KV-Diagramm sind ein Block', () => {
    const t = Array.from({ length: 16 }, (_, k) => ([0, 2, 8, 10].includes(k) ? 1 : 0)) as (0 | 1)[];
    expect(minimize(t)).toEqual([[null, 0, null, 0]]);
    expect(kvBlocks([null, 0, null, 0])).toHaveLength(4);
  });
  it('alle 256 Tafeln mit 3 Eingängen: gleichwertig und mit kleinster Zahl von Termen', () => {
    for (let k = 0; k < 256; k++) {
      const table = bits(k, 8);
      const m = minimize(table);
      expect(termsTable(m, 3)).toEqual(table);
      expect(termsTable(dnf(table), 3)).toEqual(table);
      // Gegenprobe: keine kleinere Auswahl von Primtermen überdeckt alle Einsen
      const primes = primeTerms(table);
      const masks = primes.map((t) => termRows(t).reduce((a, r) => a | (1 << r), 0));
      let least = k === 0 ? 0 : 99;
      for (let s = 1; s < 1 << primes.length; s++) {
        let mask = 0;
        let count = 0;
        for (let i = 0; i < primes.length; i++)
          if (s & (1 << i)) {
            mask |= masks[i]!;
            count++;
          }
        if (mask === k) least = Math.min(least, count);
      }
      expect(m.length).toBe(least);
    }
  });
  it('400 zufällige Tafeln mit 4 Eingängen: die erzeugte Schaltung liefert die Tafel', () => {
    const rand = seededRandom(3);
    for (let k = 0; k < 400; k++) {
      const table = Array.from({ length: 16 }, () => (rand() < 0.5 ? 1 : 0)) as (0 | 1)[];
      const m = minimize(table);
      expect(termsTable(m, 4)).toEqual(table);
      if (!m.length || m.some((t) => termSize(t) === 0)) continue;
      const c = circuitFromTerms(m, 4);
      expect(outputColumn(c)).toEqual(table);
      // bis vier Terme zählt die Formel genau die Gatter der Schaltung
      if (m.length <= 4) expect(termGateCount(m, 4).total).toBe(gateCount(c));
    }
  });
});

describe('KV-Diagramm', () => {
  it('benachbarte Felder unterscheiden sich in genau einem Eingang, auch über den Rand', () => {
    for (const n of [2, 3, 4]) {
      const kv = kvLayout(n);
      expect(kv.rows * kv.cols).toBe(1 << n);
      const pop = (v: number) => v.toString(2).replace(/0/g, '').length;
      for (let r = 0; r < kv.rows; r++)
        for (let c = 0; c < kv.cols; c++) {
          expect(pop(kv.cell(r, c) ^ kv.cell(r, (c + 1) % kv.cols))).toBe(1);
          expect(pop(kv.cell(r, c) ^ kv.cell((r + 1) % kv.rows, c))).toBe(1);
        }
    }
  });
  it('Blöcke decken genau die Zeilen des Terms', () => {
    const all: Term[] = [];
    for (const a of [0, 1, null] as const) for (const b of [0, 1, null] as const) for (const c of [0, 1, null] as const) for (const d of [0, 1, null] as const) all.push([a, b, c, d]);
    for (const t of all) {
      const kv = kvLayout(4);
      const cells = kvBlocks(t).flatMap((b) => Array.from({ length: b.h * b.w }, (_, i) => kv.cell(b.r + Math.floor(i / b.w), b.c + (i % b.w))));
      expect(cells.sort((x, y) => x - y)).toEqual(termRows(t));
    }
  });
});

describe('Nur NAND und Vergleich', () => {
  it('erkennt fremde Gatter und falsche Zeilen', () => {
    expect(onlyNand(XOR5)).toBe(false);
    expect(compareTable(XOR5, [0, 1, 1, 0], outputColumn(XOR5))).toEqual([]);
    expect(compareTable(XOR5, [0, 1, 1, 1], outputColumn(XOR5))).toEqual([3]);
    expect(compareTable(XOR5, [0, 1], outputColumn(XOR5))).toBeNull();
  });
});

/** Stücke, die durch ein fremdes Bauteil laufen. */
function crossings(c: Circuit): number {
  let n = 0;
  for (const w of routeWires(c))
    for (let i = 1; i < w.points.length; i++) {
      const [a, b] = [w.points[i - 1]!, w.points[i]!];
      c.nodes.forEach((m, k) => {
        if (k === w.from || k === w.to) return;
        const s = nodeSize(m);
        if (Math.max(a.x, b.x) > m.x && Math.min(a.x, b.x) < m.x + s.w && Math.max(a.y, b.y) > m.y && Math.min(a.y, b.y) < m.y + s.h) n++;
      });
    }
  return n;
}

describe('Leitungen', () => {
  it('laufen in erzeugten Schaltungen durch kein fremdes Bauteil', () => {
    for (let k = 1; k < 255; k++) expect(crossings(circuitFromTerms(minimize(bits(k, 8)), 3)), String(k)).toBe(0);
    expect(crossings(XOR5)).toBe(0);
  });
  it('nur waagrechte und senkrechte Stücke, vom Ausgang zum richtigen Eingang', () => {
    const wires = routeWires(XOR5);
    expect(wires).toHaveLength(9);
    for (const w of wires) {
      for (let i = 1; i < w.points.length; i++) expect(w.points[i]!.x === w.points[i - 1]!.x || w.points[i]!.y === w.points[i - 1]!.y).toBe(true);
      expect(w.points[0]!.x).toBe(XOR5.nodes[w.from]!.x + nodeSize(XOR5.nodes[w.from]!).w);
      expect(w.points.at(-1)!.x).toBe(XOR5.nodes[w.to]!.x);
    }
    expect(junctions(wires).length).toBeGreaterThanOrEqual(2);
  });
  it('Werte: jede Zeile entspricht der direkten Auswertung', () => {
    for (let k = 0; k < 4; k++) {
      const v: Signal[] = evaluate(XOR5, rowInputs(k, 2));
      expect(v[7]).toBe(outputColumn(XOR5)![k]);
    }
  });
});
