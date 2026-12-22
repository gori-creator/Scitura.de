/**
 * Halb- und Volladdierer: Rechenlogik und Gatternetz vollständig gegen
 * a + b geprüft (4 Bit und 8 Bit, alle Paare, mit Eingangsübertrag),
 * Laufzeiten mit von Hand gerechneten Prüfwerten, Schaltbilder, Aufgaben,
 * Beispiele und kaputte Links.
 */
import { describe, expect, it } from 'vitest';
import { evaluate, inputsOf, outputsOf } from '../src/sim-core/info';
import {
  clampOperand,
  clampTime,
  depthOf,
  fullAdd,
  fullCircuit,
  gateCount,
  halfAdd,
  halfCircuit,
  inputsOfRow,
  longestPath,
  netlist,
  operands,
  orAdd,
  outputValue,
  ripple,
  rowOf,
  settleTime,
  signalAt,
  simulate,
  snapshot,
  stableAt,
  writtenColumns,
  carryName,
  sumName,
  type AdderSpec,
  type Bit,
  type FirstStage,
  type Width,
} from '../src/simulations/informatik/addierer/model';
import { PRESETS } from '../src/simulations/informatik/addierer/presets';
import { halfEquation } from '../src/simulations/informatik/addierer/scene-half';
import { fullEquation } from '../src/simulations/informatik/addierer/scene-full';
import { tileFor } from '../src/simulations/informatik/addierer/scene-quiz';
import { STRINGS } from '../src/simulations/informatik/addierer/strings';
import { checkTask, makeTask, parseAnswer, TASK_COUNT } from '../src/simulations/informatik/addierer/tasks';
import { IMAGES } from '../src/simulations/informatik/addierer/tiles';
import sim from '../src/simulations/informatik/addierer';

const BITS: Bit[] = [0, 1];
const SPECS: AdderSpec[] = ([4, 8] as Width[]).flatMap((n) => (['voll', 'halb'] as FirstStage[]).map((first) => ({ n, first })));
const name = (s: AdderSpec) => `${s.n} Bit, Stelle 0 ${s.first}`;

describe('Halbaddierer', () => {
  it('Tafel: Summe ist XOR, Übertrag ist UND, zusammen a + b', () => {
    for (const a of BITS)
      for (const b of BITS) {
        const r = halfAdd(a, b);
        expect(r.s).toBe(a !== b ? 1 : 0);
        expect(r.c).toBe(a && b ? 1 : 0);
        expect(outputValue(r)).toBe(a + b);
      }
  });
  it('1 + 1 ergibt 10₂ = 2, nicht 11₂', () => {
    expect(halfAdd(1, 1)).toEqual({ s: 0, c: 1 });
    expect(halfEquation(1, 1, false)).toBe('1 + 1 = 10₂ = 2');
  });
  it('ODER statt XOR rechnet nur bei 1 + 1 falsch', () => {
    for (const a of BITS)
      for (const b of BITS) expect(outputValue(orAdd(a, b)) === a + b).toBe(!(a && b));
    expect(outputValue(orAdd(1, 1))).toBe(3);
    expect(halfEquation(1, 1, true)).toBe('1 + 1 → 11₂ = 3');
    expect(halfEquation(0, 1, true)).toBe('0 + 1 = 01₂ = 1');
    expect(halfEquation(1, 1, false, true)).toBe('1 + 1 = ?');
  });
  it('Schaltbild liefert dieselben Werte wie das Modell (auch der ODER-Versuch)', () => {
    for (const useOr of [false, true]) {
      const c = halfCircuit(useOr);
      expect(inputsOf(c)).toHaveLength(2);
      const [s, u] = outputsOf(c);
      for (let k = 0; k < 4; k++) {
        const [a, b] = inputsOfRow(k, 2);
        const v = evaluate(c, [a!, b!]);
        const want = useOr ? orAdd(a!, b!) : halfAdd(a!, b!);
        expect([v[s!], v[u!]]).toEqual([want.s, want.c]);
      }
    }
  });
});

describe('Volladdierer', () => {
  it('alle acht Zeilen: Ausgänge ergeben a + b + Übertrag', () => {
    for (let k = 0; k < 8; k++) {
      const [a, b, c] = inputsOfRow(k, 3);
      const r = fullAdd(a!, b!, c!);
      expect(outputValue(r)).toBe(a! + b! + c!);
      expect(rowOf([a!, b!, c!])).toBe(k);
    }
  });
  it('die beiden Teilüberträge sind nie gleichzeitig 1 (ein ODER genügt)', () => {
    for (let k = 0; k < 8; k++) {
      const [a, b, c] = inputsOfRow(k, 3);
      const r = fullAdd(a!, b!, c!);
      expect(r.first.c & r.second.c).toBe(0);
      expect(r.c).toBe(r.first.c ^ r.second.c);
    }
  });
  it('1 + 1 + 1 = 11₂ = 3', () => {
    expect(fullAdd(1, 1, 1)).toMatchObject({ s: 1, c: 1 });
    expect(fullEquation(1, 1, 1)).toBe('1 + 1 + 1 = 11₂ = 3');
    expect(fullEquation(1, 0, 0)).toBe('1 + 0 + 0 = 01₂ = 1');
    expect(fullEquation(1, 1, 1, true)).toBe('1 + 1 + 1 = ?');
  });
  it('Schaltbild (zwei Halbaddierer und ODER) stimmt mit dem Modell überein', () => {
    const c = fullCircuit();
    expect(inputsOf(c)).toHaveLength(3);
    const [s, u] = outputsOf(c);
    for (let k = 0; k < 8; k++) {
      const [a, b, cin] = inputsOfRow(k, 3);
      const v = evaluate(c, [a!, b!, cin!]);
      const r = fullAdd(a!, b!, cin!);
      expect([v[s!], v[u!]]).toEqual([r.s, r.c]);
    }
  });
});

/** Alle Paare (und Übertrag) eines Addierwerks; liefert die erste Abweichung. */
function firstMismatch(spec: AdderSpec): string | null {
  const net = netlist(spec);
  const top = 1 << spec.n;
  const cins: Bit[] = spec.first === 'halb' ? [0] : [0, 1];
  for (const cin of cins)
    for (let x = 0; x < top; x++)
      for (let y = 0; y < top; y++) {
        const want = x + y + cin;
        const op = { x, y, cin };
        const r = ripple(spec, op);
        const value = r.sum + (r.carries[spec.n]! << spec.n);
        if (value !== want || r.total !== want || r.overflow !== want >= top) return `ripple ${x}+${y}+${cin}`;
        const tl = simulate(net, op);
        const end = snapshot(tl, tl.end);
        if (end.sum + (end.carries[spec.n]! << spec.n) !== want || !end.done) return `netz ${x}+${y}+${cin}`;
        for (let i = 0; i <= spec.n; i++) if (end.carries[i] !== r.carries[i]) return `Übertrag ${i} bei ${x}+${y}+${cin}`;
      }
  return null;
}

describe('Addierwerk: vollständig gegen a + b', () => {
  it.each(SPECS.map((s) => [name(s), s] as const))(
    '%s: alle Paare, Gatternetz und Rechnung gleich',
    (_n, spec) => {
      expect(firstMismatch(spec)).toBeNull();
    },
    120_000,
  );
  it('Gatternetz hat die erwartete Zahl an XOR, UND und ODER', () => {
    for (const s of SPECS) {
      const net = netlist(s);
      expect(net.gates).toHaveLength(gateCount(s));
      expect(net.gates.filter((g) => g.kind === 'or')).toHaveLength(s.first === 'halb' ? s.n - 1 : s.n);
    }
    expect(gateCount({ n: 4, first: 'voll' })).toBe(20);
    expect(gateCount({ n: 4, first: 'halb' })).toBe(17);
    expect(gateCount({ n: 8, first: 'voll' })).toBe(40);
    expect(gateCount({ n: 8, first: 'halb' })).toBe(37);
  });
  it('Prüfwerte von Hand', () => {
    const v4: AdderSpec = { n: 4, first: 'voll' };
    expect(ripple(v4, { x: 15, y: 1, cin: 0 })).toMatchObject({ sum: 0, overflow: true, total: 16 });
    expect(ripple(v4, { x: 5, y: 3, cin: 0 })).toMatchObject({ sum: 8, overflow: false, total: 8 });
    expect(ripple(v4, { x: 15, y: 15, cin: 1 })).toMatchObject({ sum: 15, overflow: true, total: 31 });
    const v8 = ripple({ n: 8, first: 'voll' }, { x: 200, y: 100, cin: 0 });
    expect(v8).toMatchObject({ sum: 44, overflow: true, total: 300 });
    expect(ripple(v4, { x: 15, y: 1, cin: 0 }).carries).toEqual([0, 1, 1, 1, 1]);
    expect(ripple(v4, { x: 0, y: 0, cin: 0 }).carries).toEqual([0, 0, 0, 0, 0]);
  });
  it('Stelle 0: Halbaddierer und Volladdierer mit Übertrag 0 liefern dasselbe', () => {
    for (let x = 0; x < 16; x++)
      for (let y = 0; y < 16; y++) {
        const a = ripple({ n: 4, first: 'voll' }, { x, y, cin: 0 });
        const b = ripple({ n: 4, first: 'halb' }, { x, y, cin: 0 });
        expect([b.sum, b.carries]).toEqual([a.sum, a.carries]);
      }
  });
});

describe('Laufzeit des Übertrags', () => {
  const v4: AdderSpec = { n: 4, first: 'voll' };
  const h4: AdderSpec = { n: 4, first: 'halb' };
  const times = (spec: AdderSpec, x: number, y: number, cin: Bit = 0) => {
    const tl = simulate(netlist(spec), { x, y, cin });
    return { tl, carries: [1, 2, 3, 4].map((i) => stableAt(tl, carryName(i))) };
  };

  it('1111 + 0001 mit Volladdierer: Überträge bei t = 2, 4, 6, 8', () => {
    const { tl, carries } = times(v4, 15, 1);
    expect(carries).toEqual([2, 4, 6, 8]);
    expect(settleTime(tl)).toBe(8);
    expect(tl.end).toBe(8);
  });
  it('1111 + 0001 mit Halbaddierer an Stelle 0: t = 1, 3, 5, 7', () => {
    const { tl, carries } = times(h4, 15, 1);
    expect(carries).toEqual([1, 3, 5, 7]);
    expect(settleTime(tl)).toBe(7);
  });
  it('Summenbits ändern sich unterwegs und zeigen Zwischenwerte', () => {
    const { tl } = times(v4, 15, 1);
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((t) => snapshot(tl, t).sum)).toEqual([0, 0, 14, 12, 12, 8, 8, 0]);
    expect(snapshot(tl, 2).done).toBe(false);
    expect(snapshot(tl, 8).done).toBe(true);
    expect(snapshot(tl, 4).settled).toEqual([true, true, false, false]);
  });
  it('längster Weg: 1111 + 0000 mit Eingangsübertrag braucht 2n + 1 Einheiten', () => {
    expect(settleTime(simulate(netlist(v4), { x: 15, y: 0, cin: 1 }))).toBe(9);
    expect(settleTime(simulate(netlist({ n: 8, first: 'voll' }), { x: 255, y: 0, cin: 1 }))).toBe(17);
  });
  it('die statische Tiefe folgt der Formel und wird von keiner Eingabe überschritten', () => {
    for (const s of SPECS) {
      expect(depthOf(s).max).toBe(longestPath(s.n, s.first));
      expect(depthOf(s).carry[s.n]).toBe(longestPath(s.n, s.first));
    }
    expect(longestPath(4, 'voll')).toBe(9);
    expect(longestPath(4, 'halb')).toBe(7);
    expect(longestPath(64, 'voll')).toBe(129);
    let most = 0;
    for (const cin of BITS)
      for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) most = Math.max(most, settleTime(simulate(netlist(v4), { x, y, cin })));
    expect(most).toBe(9);
  });
  it('ohne Überträge ist nach zwei Einheiten alles fertig', () => {
    const tl = simulate(netlist(v4), { x: 5, y: 2, cin: 0 });
    expect(settleTime(tl)).toBe(2);
  });
  it('0 + 0 ist schon bei t = 0 fertig', () => {
    const tl = simulate(netlist(v4), { x: 0, y: 0, cin: 0 });
    expect(tl.end).toBe(0);
    expect(settleTime(tl)).toBe(0);
    expect(snapshot(tl, 5).done).toBe(true);
  });
  it('Zeiten außerhalb werden auf den Ablauf begrenzt', () => {
    const tl = simulate(netlist(v4), { x: 15, y: 1, cin: 0 });
    expect(clampTime(tl, -3)).toBe(0);
    expect(clampTime(tl, 40)).toBe(8);
    expect(clampTime(tl, Number.NaN)).toBe(8);
    expect(signalAt(tl, sumName(1), -1)).toBe(0);
    expect(signalAt(tl, 'gibt-es-nicht', 3)).toBe(0);
  });
});

describe('schriftliche Addition', () => {
  it('Spalten mit Übertrag, höchste Stelle links, Überlaufspalte zuerst', () => {
    const spec: AdderSpec = { n: 4, first: 'voll' };
    const op = { x: 13, y: 6, cin: 0 as Bit };
    const r = ripple(spec, op);
    const cols = writtenColumns(spec, r.carries, op, r.sum);
    expect(cols.map((c) => c.i)).toEqual([4, 3, 2, 1, 0]);
    expect(cols.map((c) => c.digit).join('')).toBe('10011'); // 13 + 6 = 19
    expect(cols.map((c) => c.carry)).toEqual([1, 1, 0, 0, 0]);
    expect(cols[0]!.a).toBeNull();
  });
  it('jede Spalte: a + b + Übertrag = Ziffer + 2 · nächster Übertrag', () => {
    const spec: AdderSpec = { n: 8, first: 'voll' };
    const op = { x: 173, y: 109, cin: 1 as Bit };
    const r = ripple(spec, op);
    const cols = writtenColumns(spec, r.carries, op, r.sum).slice(1);
    for (const c of cols) expect(c.a! + c.b! + c.carry).toBe(c.digit + 2 * r.carries[c.i + 1]!);
  });
});

describe('kaputte Links', () => {
  it('Zahlen werden auf die Breite begrenzt', () => {
    expect(clampOperand(-5, 4)).toBe(0);
    expect(clampOperand(200, 4)).toBe(15);
    expect(clampOperand(1e9, 8)).toBe(255);
    expect(clampOperand(Number.NaN, 8)).toBe(0);
    expect(clampOperand('abc', 4)).toBe(0);
    expect(clampOperand(7.6, 4)).toBe(8);
  });
  it('mit Halbaddierer gibt es keinen Eingangsübertrag', () => {
    expect(operands({ n: 4, first: 'halb' }, 3, 4, true).cin).toBe(0);
    expect(operands({ n: 4, first: 'voll' }, 3, 4, true).cin).toBe(1);
  });
  it('Aufgabennummern außerhalb werden begrenzt', () => {
    expect(makeTask(-3).n).toBe(1);
    expect(makeTask(1e6).n).toBe(999);
    expect(makeTask(Number.NaN).n).toBe(1);
  });
});

describe('Aufgaben', () => {
  it('12 Arten, je sechs auf zwei Niveaus, reproduzierbar', () => {
    expect(TASK_COUNT).toBe(12);
    const levels = Array.from({ length: 12 }, (_, i) => makeTask(i + 1).level);
    expect(levels.filter((l) => l === 'basic')).toHaveLength(6);
    for (let n = 1; n <= 60; n++) expect(makeTask(n)).toEqual(makeTask(n));
  });
  it('jede Aufgabe ist lösbar, vollständig zweisprachig und hat ein Bild', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      for (const x of [t.question, t.solution]) expect(x.de && x.en).toBeTruthy();
      expect(IMAGES).toHaveProperty(tileFor(t).key);
      expect(STRINGS.de).toHaveProperty(tileFor(t).caption);
      if (t.options) {
        expect(t.options.length).toBeGreaterThan(1);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
      } else expect(Number.isInteger(t.answer) && t.answer >= 0).toBe(true);
      expect(checkTask(t, String(t.answer))).toBe('ok');
      expect(checkTask(t, String(t.answer + 1))).not.toBe('ok');
      expect(checkTask(t, 'x')).toBe('invalid');
    }
  });
  it('Antworten stimmen mit der Rechnung überein (nachgerechnet)', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      const m = t.material;
      if (t.kind === 0 && m.type === 'half') expect(t.options![t.answer]!.de).toBe(`Ü = ${(m.a + m.b) >> 1}, S = ${(m.a + m.b) & 1}`);
      if (t.kind === 3 && m.type === 'full') expect(t.options![t.answer]!.de).toBe(`Ü = ${(m.a + m.b + m.c) >> 1}, S = ${(m.a + m.b + m.c) & 1}`);
      if (t.kind === 4 && m.type === 'sum') expect(t.answer).toBe(m.x + m.y);
      if (t.kind === 5 && m.type === 'sum') expect(t.answer).toBe(m.x + m.y > (1 << m.n) - 1 ? 1 : 0);
      if (t.kind === 6 && m.type === 'chain') expect(t.answer).toBe(m.first === 'halb' ? 2 + 5 * (m.n - 1) : 5 * m.n);
      if (t.kind === 7 && m.type === 'chain') expect(t.answer).toBe(m.first === 'halb' ? 2 * m.n - 1 : 2 * m.n + 1);
      if (t.kind === 8 && m.type === 'sum') {
        let carry = 0;
        let count = 0;
        for (let i = 0; i < 4; i++) {
          carry = ((m.x >> i) & 1) + ((m.y >> i) & 1) + carry >= 2 ? 1 : 0;
          count += carry;
        }
        expect(t.answer).toBe(count);
      }
      if (t.kind === 9) expect([4, 6, 8]).toContain(t.answer);
    }
  });
  it('Eingaben werden geprüft', () => {
    expect(parseAnswer(' 17 ')).toBe(17);
    expect(parseAnswer('-1')).toBeNull();
    expect(parseAnswer('1,5')).toBeNull();
    expect(parseAnswer('')).toBeNull();
    const t = makeTask(1);
    expect(checkTask(t, '99')).toBe('invalid');
  });
});

describe('Simulation', () => {
  const keys = new Set(sim.params.map((p) => p.key));
  it('fünf Ansichten, mindestens sechs Beispiele', () => {
    const mode = sim.params.find((p) => p.key === 'mode')!;
    expect(mode.type === 'choice' && mode.options.map((o) => o.value)).toEqual(['halb', 'voll', 'werk', 'zeit', 'ueben']);
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
  });
  it('Beispiele nutzen nur vorhandene, gültige Werte', () => {
    for (const p of PRESETS) {
      const v = p.values as Record<string, unknown>;
      for (const [k, x] of Object.entries(v)) {
        expect(keys.has(k as never), `${p.id}: ${k}`).toBe(true);
        const def = sim.params.find((q) => q.key === k)!;
        if (def.type === 'choice') expect(def.options.map((o) => o.value)).toContain(x);
        if (def.type === 'number') {
          expect(x).toBeGreaterThanOrEqual(def.min);
          expect(x).toBeLessThanOrEqual(def.max);
        }
      }
      if (v.mode === 'werk' || v.mode === 'zeit') {
        const n = v.n === '8' ? 8 : 4;
        expect(clampOperand(v.x, n)).toBe(v.x);
        expect(clampOperand(v.y, n)).toBe(v.y);
      }
    }
  });
  it('Die Beispiele zeigen, was ihr Name sagt', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, number | boolean | string>;
    const run = (id: string) => {
      const v = get(id);
      const spec: AdderSpec = { n: v.n === '8' ? 8 : 4, first: v.h0 === 'halb' ? 'halb' : 'voll' };
      const op = operands(spec, v.x, v.y, v.c);
      return { r: ripple(spec, op), tl: simulate(netlist(spec), op) };
    };
    expect(run('fuenf').r.total).toBe(8);
    expect(run('kette').r.total).toBe(16);
    expect(run('voll31').r.total).toBe(31);
    expect(run('byte').r.overflow).toBe(true);
    expect(run('vorz').r.total).toBe(128);
    expect(settleTime(run('weg').tl)).toBe(9);
    expect(settleTime(run('lauf4').tl)).toBe(8);
    expect(settleTime(run('lauf8').tl)).toBe(16);
    expect(settleTime(run('halb0').tl)).toBe(7);
  });
  it('Bedienelemente und Werte: Schlüssel nie mit _, Texte deutsch und englisch', () => {
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const v of [...Object.values(STRINGS.de), ...Object.values(STRINGS.en)]) expect(v.length).toBeGreaterThan(0);
  });
  it('jedes Bild hat einen eigenen Dateinamen', () => {
    expect(new Set(Object.values(IMAGES)).size).toBe(Object.keys(IMAGES).length);
  });
});
