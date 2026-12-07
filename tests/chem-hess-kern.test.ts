/**
 * Kern-Bausteine zum Satz von Hess: Gleichungen kombinieren, Bindungen zählen,
 * Abschätzung über Bindungsenthalpien, Born-Haber-Kreisprozess, Atomisierungs-
 * enthalpien und das Niveauschema. Prüfwerte: docs/chemie/steckbriefe/hess.md.
 */
import { describe, expect, it } from "vitest";
import {
  addBondCounts,
  arrowValueText,
  atomizationEnthalpy,
  balanceSides,
  bondCounts,
  bondEstimate,
  bondEnthalpySum,
  bondKey,
  bondDissociationEnthalpy,
  bornHaber,
  drawLevelDiagram,
  GAS_ATOMS,
  levelRange,
  levelScale,
  moleculeById,
  reactionEnergetics,
  parseEquation,
  sameBalance,
  scaleEquation,
  SECOND_ELECTRON_AFFINITY,
  SECOND_IONIZATION,
  solveFactors,
  sumEquations,
  THERMO,
  type ChemTheme,
  type HessEquation,
} from "../src/sim-core/chem";

function fakeContext(): CanvasRenderingContext2D {
  const grad = { addColorStop: () => undefined };
  const target: Record<string, unknown> = {
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    measureText: () => ({ width: 10 }),
  };
  return new Proxy(target, {
    get: (o, k: string) => (k in o ? o[k] : () => undefined),
    set: (o, k: string, v) => {
      o[k] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

const theme: ChemTheme = {
  dark: false,
  bg: "#ffffff",
  text: "#111111",
  muted: "#666666",
  axis: "#333333",
  grid: "#dddddd",
  font: "sans-serif",
  series: ["#2c5fd6", "#cc3f76", "#0f6544", "#b8600c"],
};

const dHf = (s: string) => {
  const x = THERMO.find((e) => e.species === s);
  if (!x) throw new Error(s);
  return x.dHf;
};
const dH = (eq: string) => reactionEnergetics(parseEquation(eq)).dH;

// Gleichungen als Bilanz (Produkte positiv)
const cComb: HessEquation = {
  species: { C: -1, O2: -1, CO2: 1 },
  dH: dHf("CO2(g)"),
};
const coComb: HessEquation = {
  species: { CO: -1, O2: -0.5, CO2: 1 },
  dH: dHf("CO2(g)") - dHf("CO(g)"),
};
const h2Comb: HessEquation = {
  species: { H2: -1, O2: -0.5, H2O: 1 },
  dH: dHf("H2O(l)"),
};
const ch4Comb: HessEquation = {
  species: { CH4: -1, O2: -2, CO2: 1, H2O: 2 },
  dH: dH("CH4(g) + 2 O2(g) -> CO2(g) + 2 H2O(l)"),
};

describe("Gleichungen vervielfachen und addieren", () => {
  it("Umkehren wechselt Seiten und Vorzeichen, Faktor ½ halbiert", () => {
    const r = scaleEquation(cComb, -1);
    expect(r.species).toEqual({ C: 1, O2: 1, CO2: -1 });
    expect(r.dH).toBeCloseTo(393.5, 9);
    expect(scaleEquation(coComb, 2).species).toEqual({
      CO: -2,
      O2: -1,
      CO2: 2,
    });
    expect(scaleEquation(cComb, 0).species).toEqual({});
  });

  it("Prüfwert: ΔfH°(CO) = −393,5 − (−283,0) = −110,5 kJ/mol", () => {
    const s = sumEquations([cComb, coComb], [1, -1]);
    expect(sameBalance(s.species, { C: -1, O2: -0.5, CO: 1 })).toBe(true);
    expect(s.dH).toBeCloseTo(-110.5, 9);
    expect(s.cancelled).toContain("CO2");
    expect(s.cancelled).toContain("O2");
  });

  it("Prüfwert: ΔfH°(CH₄) aus drei Verbrennungen = −74,6 kJ/mol", () => {
    const s = sumEquations([cComb, h2Comb, ch4Comb], [1, 2, -1]);
    expect(sameBalance(s.species, { C: -1, H2: -2, CH4: 1 })).toBe(true);
    expect(s.dH).toBeCloseTo(-74.6, 6);
    expect(s.cancelled.sort()).toEqual(["CO2", "H2O", "O2"]);
  });

  it("Faktoren werden gefunden, überflüssige Gleichungen bleiben 0", () => {
    expect(
      solveFactors([cComb, coComb, h2Comb], { C: -1, O2: -0.5, CO: 1 }),
    ).toEqual([1, -1, 0]);
    expect(
      solveFactors([cComb, h2Comb, ch4Comb], { C: -1, H2: -2, CH4: 1 }),
    ).toEqual([1, 2, -1]);
    expect(solveFactors([cComb], { CH4: 1 })).toBeNull();
  });

  it("Seiten, Vergleich mit Toleranz", () => {
    expect(balanceSides({ C: -1, O2: -0.5, CO: 1 })).toEqual({
      reactants: [
        ["C", 1],
        ["O2", 0.5],
      ],
      products: [["CO", 1]],
    });
    expect(sameBalance({ A: 1, B: 0 }, { A: 1 })).toBe(true);
    expect(sameBalance({ A: 1 }, { A: 2 })).toBe(false);
    // ½ + ½ − 1 ergibt genau null
    const s = sumEquations(
      [
        { species: { X: 1 }, dH: 1 },
        { species: { X: 1 }, dH: 1 },
        { species: { X: 1 }, dH: 1 },
      ],
      [0.5, 0.5, -1],
    );
    expect(s.species).toEqual({});
    expect(s.dH).toBe(0);
  });
});

describe("Bindungen zählen und abschätzen", () => {
  const counts = (id: string) => bondCounts(moleculeById(id)!);

  it("Schlüssel wie in der Tabelle, Reihenfolge egal", () => {
    expect(bondKey("H", "C", 1)).toBe("C-H");
    expect(bondKey("O", "C", 2)).toBe("C=O");
    expect(bondKey("N", "N", 3)).toBe("N#N");
    expect(bondKey("H", "O", 1)).toBe("O-H");
  });

  it("Moleküle des Kerns", () => {
    expect(counts("methane")).toEqual({ "C-H": 4 });
    expect(counts("ethene")).toEqual({ "C=C": 1, "C-H": 4 });
    expect(counts("ethane")).toEqual({ "C-C": 1, "C-H": 6 });
    expect(counts("carbon-dioxide")).toEqual({ "C=O": 2 });
    expect(counts("water")).toEqual({ "O-H": 2 });
    expect(counts("ammonia")).toEqual({ "N-H": 3 });
    expect(counts("nitrogen")).toEqual({ "N#N": 1 });
    expect(counts("oxygen")).toEqual({ "O=O": 1 });
    expect(counts("chloromethane")).toEqual({ "C-H": 3, "C-Cl": 1 });
  });

  it("Prüfwerte der Abschätzung", () => {
    const est = (r: [string, number][], p: [string, number][]) =>
      bondEstimate(
        addBondCounts(
          r.map(([id, c]) => ({ counts: counts(id), coefficient: c })),
        ),
        addBondCounts(
          p.map(([id, c]) => ({ counts: counts(id), coefficient: c })),
        ),
      ).dH;
    expect(
      est(
        [
          ["hydrogen", 1],
          ["chlorine", 1],
        ],
        [["hydrogen-chloride", 2]],
      ),
    ).toBe(-184);
    expect(
      est(
        [
          ["methane", 1],
          ["oxygen", 2],
        ],
        [
          ["carbon-dioxide", 1],
          ["water", 2],
        ],
      ),
    ).toBe(-696);
    expect(
      est(
        [
          ["ethene", 1],
          ["hydrogen", 1],
        ],
        [["ethane", 1]],
      ),
    ).toBe(-124);
    expect(
      est(
        [
          ["nitrogen", 1],
          ["hydrogen", 3],
        ],
        [["ammonia", 2]],
      ),
    ).toBe(-76);
    expect(
      est(
        [
          ["hydrogen", 2],
          ["oxygen", 1],
        ],
        [["water", 2]],
      ),
    ).toBe(-483);
  });

  it("Summen und fehlende Werte", () => {
    const r = bondEstimate({ "H-H": 1, "Cl-Cl": 1 }, { "H-Cl": 2 });
    expect(r.broken).toBe(678);
    expect(r.formed).toBe(862);
    expect(bondEnthalpySum({})).toBe(0);
    expect(() => bondEnthalpySum({ "Xe-Xe": 1 })).toThrow();
  });
});

describe("Atome in der Gasphase", () => {
  it("passt zu den Bindungsdissoziationsenthalpien", () => {
    expect(2 * atomizationEnthalpy("H")).toBeCloseTo(
      bondDissociationEnthalpy("H-H"),
      0,
    );
    expect(2 * atomizationEnthalpy("Cl")).toBeCloseTo(
      bondDissociationEnthalpy("Cl-Cl"),
      0,
    );
    expect(2 * atomizationEnthalpy("F")).toBeCloseTo(
      bondDissociationEnthalpy("F-F"),
      0,
    );
    expect(2 * atomizationEnthalpy("I") - dHf("I2(g)")).toBeCloseTo(
      bondDissociationEnthalpy("I-I"),
      0,
    );
  });

  it("eindeutig, positiv, unbekannte Elemente werfen", () => {
    expect(new Set(GAS_ATOMS.map((a) => a.symbol)).size).toBe(GAS_ATOMS.length);
    for (const a of GAS_ATOMS) expect(a.dHf).toBeGreaterThan(0);
    expect(() => atomizationEnthalpy("Xe")).toThrow();
    expect(SECOND_IONIZATION.Mg).toBeGreaterThan(1000);
    expect(SECOND_ELECTRON_AFFINITY.O).toBeGreaterThan(0);
  });
});

describe("Born-Haber-Kreisprozess", () => {
  it("Prüfwerte der Gitterenthalpien", () => {
    expect(
      bornHaber({
        metal: "Na",
        nonmetal: "Cl",
        cationCharge: 1,
        anionCharge: 1,
        anions: 1,
        dHf: dHf("NaCl(s)"),
      }).lattice,
    ).toBeCloseTo(-787.2, 6);
    expect(
      bornHaber({
        metal: "K",
        nonmetal: "Cl",
        cationCharge: 1,
        anionCharge: 1,
        anions: 1,
        dHf: dHf("KCl(s)"),
      }).lattice,
    ).toBeCloseTo(-717.0, 6);
    expect(
      bornHaber({
        metal: "Mg",
        nonmetal: "O",
        cationCharge: 2,
        anionCharge: 2,
        anions: 1,
        dHf: dHf("MgO(s)"),
      }).lattice,
    ).toBeCloseTo(-3789.3, 6);
    expect(
      bornHaber({
        metal: "Ca",
        nonmetal: "O",
        cationCharge: 2,
        anionCharge: 2,
        anions: 1,
        dHf: dHf("CaO(s)"),
      }).lattice,
    ).toBeCloseTo(-3400.1, 6);
    expect(
      bornHaber({
        metal: "Ca",
        nonmetal: "Cl",
        cationCharge: 2,
        anionCharge: 1,
        anions: 2,
        dHf: dHf("CaCl2(s)"),
      }).lattice,
    ).toBeCloseTo(-2253.8, 6);
  });

  it("Stufen in der richtigen Reihenfolge, Summe = ΔfH°", () => {
    const c = bornHaber({
      metal: "Mg",
      nonmetal: "O",
      cationCharge: 2,
      anionCharge: 2,
      anions: 1,
      dHf: dHf("MgO(s)"),
    });
    expect(c.steps.map((s) => s.id)).toEqual([
      "atomize-metal",
      "atomize-nonmetal",
      "ionize-1",
      "ionize-2",
      "affinity-1",
      "affinity-2",
      "lattice",
    ]);
    expect(c.steps[c.steps.length - 1]!.level).toBeCloseTo(dHf("MgO(s)"), 9);
    expect(c.steps.reduce((s, x) => s + x.dH, 0)).toBeCloseTo(dHf("MgO(s)"), 9);
    const nacl = bornHaber({
      metal: "Na",
      nonmetal: "Cl",
      cationCharge: 1,
      anionCharge: 1,
      anions: 1,
      dHf: dHf("NaCl(s)"),
    });
    expect(nacl.steps).toHaveLength(5);
    expect(nacl.steps[3]!.dH).toBeCloseTo(-348.6, 9);
    // Ionen aus den Atomen kosten mehr, als die Elektronenaufnahme bringt
    expect(nacl.steps[2]!.dH + nacl.steps[3]!.dH).toBeGreaterThan(0);
  });

  it("fehlende Daten werfen", () => {
    expect(() =>
      bornHaber({
        metal: "Na",
        nonmetal: "O",
        cationCharge: 2,
        anionCharge: 1,
        anions: 1,
        dHf: 0,
      }),
    ).toThrow();
    expect(() =>
      bornHaber({
        metal: "Mg",
        nonmetal: "Cl",
        cationCharge: 1,
        anionCharge: 2,
        anions: 1,
        dHf: 0,
      }),
    ).toThrow();
  });
});

describe("Niveauschema", () => {
  it("Bereich mit Rand und Nulllinie", () => {
    const [lo, hi] = levelRange([{ H: -393.5 }, { H: -110.5 }], true);
    expect(lo).toBeLessThan(-393.5);
    expect(hi).toBeGreaterThan(0);
    expect(levelRange([{ H: 5 }])).toEqual([4 - 0.16, 6 + 0.16]);
  });

  it("Pfeilwerte mit Vorzeichen, Dezimalkomma und echtem Minus", () => {
    expect(arrowValueText(-110.5, "de")).toBe("−110,5 kJ/mol");
    expect(arrowValueText(91.3, "en")).toBe("+91.3 kJ/mol");
    expect(arrowValueText(-787.2, "de", "kJ/mol", 0)).toBe("−787 kJ/mol");
  });

  it("Zeichnen: Maßstab nach oben, Trefferflächen für Pfeile und Niveaus", () => {
    const r = drawLevelDiagram(
      fakeContext(),
      { x: 0, y: 0, w: 600, h: 400 },
      {
        theme,
        lang: "de",
        zeroLabel: "Elemente",
        levels: [
          { id: "a", H: 0, label: "C + O_2", x0: 0, x1: 0.4, strong: true },
          { id: "b", H: -110.5, label: "CO + ½ O_2", x0: 0.5, x1: 0.9 },
          { id: "c", H: -393.5, label: "CO_2", x0: 0, x1: 0.9, strong: true },
        ],
        arrows: [
          { id: "direct", from: "a", to: "c", x: 0.2, highlight: true },
          { id: "step1", from: "a", to: "b", x: 0.6, progress: 0.5 },
          { id: "step2", from: "b", to: "c", x: 0.7, hideValue: true },
          { id: "broken", from: "a", to: "x", x: 0.8 },
        ],
      },
    );
    expect(r.Y(0)).toBeLessThan(r.Y(-393.5));
    expect(r.arrows.map((a) => a.id)).toEqual(["direct", "step1", "step2"]);
    expect(r.levels).toHaveLength(3);
    expect(r.X(0)).toBeLessThan(r.X(1));
    expect(r.arrows[0]!.y1 - r.arrows[0]!.y0).toBeCloseTo(
      r.Y(-393.5) - r.Y(0),
      9,
    );
  });

  it("levelScale: linear ohne nötige Dehnung, sonst Mindestabstand und gleiche Reihenfolge", () => {
    const plain = levelScale([0, -110.5, -393.5], 0, 400, 20);
    expect(plain.distorted).toBe(false);
    // linear: gleiche Differenzen, gleiche Pixelabstände
    expect(plain.Y(-100) - plain.Y(0)).toBeCloseTo(
      plain.Y(-200) - plain.Y(-100),
      9,
    );
    // Born-Haber MgO: kleine Stufen neben der großen Gitterenthalpie
    const values = [0, 147.1, 396.3, 1134, 2584.7, 2443.7, 3187.7, -601.6];
    const s = levelScale(values, 0, 400, 38);
    expect(s.distorted).toBe(true);
    const ys = [...values].sort((a, b) => a - b).map(s.Y);
    for (let i = 1; i < ys.length; i++)
      expect(ys[i - 1]! - ys[i]!).toBeGreaterThanOrEqual(38 - 1e-6);
    expect(Math.max(...ys)).toBeLessThanOrEqual(400 + 1e-6);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(-1e-6);
    // zwischen den Niveaus monoton
    expect(s.Y(1000)).toBeGreaterThan(s.Y(1100));
    // zu wenig Platz: gleichmäßig verteilt, trotzdem im Rahmen
    const tight = levelScale([0, 1, 2, 3, 4, 5], 0, 100, 40);
    const ty = [0, 1, 2, 3, 4, 5].map(tight.Y);
    expect(ty[0]! - ty[1]!).toBeCloseTo(ty[4]! - ty[5]!, 9);
    expect(Math.min(...ty)).toBeGreaterThan(0);
  });
});
