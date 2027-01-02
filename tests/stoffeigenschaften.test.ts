import { describe, expect, it } from 'vitest';
import {
  candidates,
  checkTask,
  heatingCurve,
  heatResult,
  makeTask,
  measureDensity,
  minimalTests,
  SUBSTANCES,
  TASK_KINDS,
  TESTS,
  LAB_MAX_T,
  substanceById,
} from '../src/simulations/chemie/stoffeigenschaften/model';
import { elementProperties } from '../src/sim-core/chem';

describe('Stoffdaten', () => {
  it('Elemente stimmen mit dem Chemie-Kern überein', () => {
    const z: Record<string, number> = { eisen: 26, kupfer: 29, aluminium: 13, gold: 79, schwefel: 16 };
    for (const [id, nr] of Object.entries(z)) {
      const e = elementProperties(nr)!;
      const s = substanceById(id);
      expect(Math.abs(s.mp - e.meltingPoint!), id).toBeLessThanOrEqual(2);
      expect(Math.abs(s.density - e.density!) / e.density!, id).toBeLessThan(0.02);
    }
  });
  it('Dichtemessung liegt höchstens 3 % neben dem Tabellenwert', () => {
    for (const s of SUBSTANCES) {
      const d = measureDensity(s);
      expect(d.v1 - d.v0).toBe(d.V);
      expect(Math.abs(d.rho - s.density) / s.density, s.id).toBeLessThan(0.03);
    }
  });
});

describe('Untersuchungen', () => {
  it('mit allen Tests ist jeder Stoff eindeutig', () => {
    for (const s of SUBSTANCES) expect(candidates(s, TESTS).map((x) => x.id), s.id).toEqual([s.id]);
  });
  it('ohne Test passen alle', () => {
    expect(candidates(SUBSTANCES[0]!, [])).toHaveLength(SUBSTANCES.length);
  });
  it('Magnet allein findet Eisen', () => {
    expect(candidates(substanceById('eisen'), ['magnet']).map((x) => x.id)).toEqual(['eisen']);
  });
  it('Zucker und Salz: erst Leitfähigkeit der Lösung trennt sie', () => {
    const salt = substanceById('kochsalz');
    expect(candidates(salt, ['loesen']).map((x) => x.id)).toContain('zucker');
    expect(candidates(salt, ['loesen', 'leiten']).map((x) => x.id)).toEqual(['kochsalz']);
  });
  it('kürzeste Testfolge bestimmt eindeutig', () => {
    for (const s of SUBSTANCES) {
      const m = minimalTests(s);
      expect(candidates(s, m), s.id).toHaveLength(1);
      expect(m.length).toBeLessThanOrEqual(3);
    }
  });
  it('Heizkurve: Haltepunkt bei der Schmelztemperatur, Gemisch ohne Haltepunkt', () => {
    const sulfur = substanceById('schwefel');
    const t1 = (115 - 20) / 4;
    expect(heatingCurve(sulfur, t1 + 5)).toBe(115);
    expect(heatingCurve(sulfur, 0)).toBe(20);
    const wax = substanceById('wachs');
    expect(heatResult(wax).kind).toBe('range');
    const a = heatingCurve(wax, (50 - 20) / 4 + 4);
    const b = heatingCurve(wax, (50 - 20) / 4 + 8);
    expect(b).toBeGreaterThan(a);
    expect(heatResult(substanceById('eisen'))).toEqual({ kind: 'over', T: LAB_MAX_T });
    expect(heatResult(substanceById('ethanol'))).toEqual({ kind: 'bp', T: 78 });
    expect(heatResult(substanceById('zucker')).kind).toBe('decomp');
  });
});

describe('Aufgaben', () => {
  it('alle Arten, je 6 pro Niveau', () => {
    const tasks = TASK_KINDS.map((_, i) => makeTask(i + 1));
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(12);
    expect(tasks.filter((t) => t.level === 1)).toHaveLength(6);
  });
  it('Antworten werden erkannt', () => {
    for (let n = 1; n <= 72; n++) {
      const t = makeTask(n);
      const a = Math.round(t.answer * 100) / 100;
      expect(checkTask(t, String(a).replace('.', ',')), `${n} ${t.kind}`).toBe(true);
      expect(checkTask(t, String(t.answer + t.tol + 2))).toBe(false);
      if (t.choices) {
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
      }
    }
  });
});

describe('Aufgabe Dichte: Rundung', () => {
  it('auf eine Nachkommastelle gerundete Dichten gelten', () => {
    let count = 0;
    for (let n = 1; n <= 600; n++) {
      const t = makeTask(n);
      if (t.kind !== 'rho') continue;
      count++;
      expect(checkTask(t, t.answer.toFixed(1).replace('.', ',')), `${n}`).toBe(true);
    }
    expect(count).toBeGreaterThan(0);
  });
});
