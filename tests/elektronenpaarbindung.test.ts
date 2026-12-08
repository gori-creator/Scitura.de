import { describe, expect, it } from "vitest";
import {
  bondingPairs,
  checkTask,
  formulaState,
  FORMULA_IDS,
  isValid,
  lonePairs,
  molecule,
  MOLECULES,
  phaseAt,
  SERIES,
  shellCount,
  substance,
  TASK_KINDS,
  taskFor,
  valenceSum,
  valency,
} from "../src/simulations/chemie/elektronenpaarbindung/model";

describe("Elektronenpaarbindung", () => {
  it("alle Moleküle erfüllen Elektronenzahl und Edelgasregel", () => {
    for (const m of MOLECULES) expect(isValid(m), m.id).toBe(true);
  });

  it("Prüfwerte aus dem Steckbrief", () => {
    const h2o = molecule("h2o");
    expect(valenceSum(h2o)).toBe(8);
    expect(bondingPairs(h2o)).toBe(2);
    expect(lonePairs(h2o)).toBe(2);
    expect(valenceSum(molecule("co2"))).toBe(16);
    expect(valenceSum(molecule("n2"))).toBe(10);
    expect(valenceSum(molecule("c2h4"))).toBe(12);
    expect(valenceSum(molecule("c2h2"))).toBe(10);
    expect(shellCount(molecule("hcl"), 0)).toBe(2);
    expect(shellCount(molecule("hcl"), 1)).toBe(8);
    expect(valency("O")).toBe(2);
    expect(valency("C")).toBe(4);
    expect(valency("H")).toBe(1);
  });

  it("Schritte: Elektronen bleiben erhalten, Schritt 4 ist die fertige Formel", () => {
    for (const id of FORMULA_IDS) {
      const m = molecule(id);
      for (let st = 1; st <= 5; st++) {
        const s = formulaState(m, st);
        const used =
          2 * s.bonds.reduce((a, b) => a + b[2], 0) +
          2 * s.lp.reduce((a, b) => a + b, 0);
        expect(used + s.left, `${id} Schritt ${st}`).toBe(valenceSum(m));
      }
      expect(formulaState(m, 4).lp).toEqual(m.atoms.map((x) => x.lp));
    }
    // CO₂ nach Schritt 3: C hat nur 4 Elektronen
    const co2 = molecule("co2");
    const s3 = formulaState(co2, 3);
    expect(shellCount(co2, 0, s3.bonds, s3.lp)).toBe(4);
    expect(s3.left).toBe(0);
  });

  it("Bindungen: mehr Paare – kürzer und stärker, aber nicht doppelt so stark", () => {
    const c = SERIES.kohlenstoff;
    expect(c[0]!.length).toBeGreaterThan(c[1]!.length);
    expect(c[1]!.length).toBeGreaterThan(c[2]!.length);
    expect(c[1]!.enthalpy).toBeLessThan(2 * c[0]!.enthalpy);
    const hal = SERIES.halogene;
    for (let i = 1; i < hal.length; i++)
      expect(hal[i]!.length).toBeGreaterThan(hal[i - 1]!.length);
  });

  it("Aggregatzustand", () => {
    expect(phaseAt(substance("h2o"), 20)).toBe("fluessig");
    expect(phaseAt(substance("h2o"), 120)).toBe("gas");
    expect(phaseAt(substance("n2"), -200)).toBe("fluessig");
    expect(phaseAt(substance("cl2"), 25)).toBe("gas");
  });

  it("Aufgaben: alle Arten lösbar und reproduzierbar", () => {
    for (let n = 1; n <= 120; n++) {
      const t = taskFor(n);
      expect(TASK_KINDS).toContain(t.kind);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(taskFor(n)).toEqual(t);
      if (t.choices) expect(t.answer).toBeGreaterThanOrEqual(1);
    }
    expect(checkTask(taskFor(1), "x")).toBeNull();
  });
});
