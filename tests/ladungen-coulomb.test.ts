import { describe, expect, it } from 'vitest';
import {
  BREAKDOWN,
  checkTask,
  coulomb,
  E_CHARGE,
  electricToGravity,
  electroscopeAngle,
  fieldAt,
  fieldLine,
  gravity,
  groundField,
  inducedCharge,
  K,
  M_E,
  M_P,
  makeTask,
  parseAnswer,
  polarization,
  rubCharge,
  scrapLiftRatio,
  strike,
  A0_PM,
  atomElectric,
  atomGravity,
  axisField,
  EMPTY_LEDGER,
  FIELD_D,
  fieldSeeds,
  groundLedger,
  inductionSites,
  KINDS,
  ledgerSum,
  LINES_PER_UC,
  MAX_ROD,
  neutralPoint,
  PER_RUB,
  R_PROTON,
  rubLedger,
  scopeParts,
  SITES,
  sphereNet,
  stormDistance,
  touchLedger,
  TRIBO,
  VARIANTS,
  variantForce,
} from '../src/simulations/physik/ladungen-coulomb/model';
import { DRAWINGS } from '../src/simulations/physik/ladungen-coulomb/drawings';
import { PRESETS } from '../src/simulations/physik/ladungen-coulomb/presets';
import { QUIZ_PHOTOS } from '../src/simulations/physik/ladungen-coulomb/scene-quiz';
import { STRINGS } from '../src/simulations/physik/ladungen-coulomb/strings';
import { IMAGES } from '../src/simulations/physik/ladungen-coulomb/tiles';

describe('Ladungen und Coulomb', () => {
  it('Coulombkraft: doppelter Abstand, ein Viertel der Kraft', () => {
    expect(coulomb(1e-6, 1e-6, 0.1)).toBeCloseTo(0.8988, 3);
    expect(coulomb(1e-6, 1e-6, 0.2) / coulomb(1e-6, 1e-6, 0.1)).toBeCloseTo(0.25, 12);
    expect(coulomb(1e-6, -1e-6, 0.1)).toBeLessThan(0);
  });

  it('Wasserstoffatom: Kraft zwischen Kern und Elektron', () => {
    expect(Math.abs(coulomb(E_CHARGE, -E_CHARGE, 5.29e-11))).toBeCloseTo(8.24e-8, 9);
    expect(K).toBeCloseTo(8.99e9, -7);
  });

  it('Reiben: Glas gegen Seide – Glas positiv; Gummi gegen Wolle – Gummi negativ', () => {
    expect(rubCharge('glass', 'silk', 10).a).toBeGreaterThan(0);
    expect(rubCharge('rubber', 'wool', 10).a).toBeLessThan(0);
    const r = rubCharge('pvc', 'hair', 5);
    expect(r.a + r.b).toBe(0);
  });

  it('Elektroskop schlägt bei beiden Vorzeichen gleich aus', () => {
    expect(electroscopeAngle(4, 16)).toBe(electroscopeAngle(-4, 16));
    expect(electroscopeAngle(100, 16)).toBeCloseTo(Math.PI / 3, 12);
  });
});

describe('Influenz', () => {
  it('getrennte Ladung fällt mit 1/d² und hat das Vorzeichen des Stabs', () => {
    expect(inducedCharge(1, 0.05)).toBeCloseTo(0.8, 12);
    expect(inducedCharge(1, 0.1)).toBeCloseTo(0.2, 12);
    expect(inducedCharge(-1, 0.1)).toBeCloseTo(-0.2, 12);
    expect(inducedCharge(1, 0.01)).toBeCloseTo(0.8, 12);
  });
});

describe('Feld und Feldlinien', () => {
  it('Feld zeigt von der positiven Ladung weg, zur negativen hin', () => {
    const [ex] = fieldAt(1, 0, [{ x: 0, y: 0, q: 1 }]);
    expect(ex).toBeGreaterThan(0);
    const [ex2] = fieldAt(1, 0, [{ x: 0, y: 0, q: -1 }]);
    expect(ex2).toBeLessThan(0);
    // Mitte eines symmetrischen Paars gleicher Ladungen: kein Feld
    const [mx, my] = fieldAt(0, 0, [
      { x: -1, y: 0, q: 1 },
      { x: 1, y: 0, q: 1 },
    ]);
    expect(Math.hypot(mx, my)).toBeCloseTo(0, 12);
  });

  it('eine Feldlinie vom Plus endet am Minus', () => {
    const ch = [
      { x: 0, y: 0, q: 1 },
      { x: 100, y: 0, q: -1 },
    ];
    const pts = fieldLine(10, 1, ch, 1, 1, 2000, { x0: -500, y0: -500, x1: 500, y1: 500 }, 5);
    const [x, y] = pts[pts.length - 1]!;
    expect(Math.hypot(x - 100, y)).toBeLessThan(6);
  });
});

describe('Atom', () => {
  it('elektrische Kraft etwa 2,3 · 10³⁹-mal so groß wie die Gravitation', () => {
    expect(electricToGravity()).toBeGreaterThan(2.2e39);
    expect(electricToGravity()).toBeLessThan(2.35e39);
    // Gravitation im Wasserstoffatom (53 pm) ≈ 3,6 · 10⁻⁴⁷ N
    expect(gravity(M_E, M_P, 53e-12)).toBeCloseTo(3.6e-47, 48);
  });
});

describe('Übung Ladungen', () => {
  it('liest Zahlen und prüft alle Aufgaben', () => {
    expect(parseAnswer('0,45 N')).toBe(0.45);
    expect(parseAnswer('2 µC')).toBe(2);
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n);
      expect(Number.isFinite(t.answer)).toBe(true);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      expect(checkTask(t, String(t.answer * 1.3 + 1))).toBe(false);
      expect(t.text.de).not.toMatch(/\d\.\d/);
      expect(t.text.en).not.toMatch(/\d,\d/);
    }
  });
});

describe('Luftballon und Gewitter', () => {
  it('Schnipsel springen erst nah genug', () => {
    expect(scrapLiftRatio(10, 2)).toBeCloseTo(1, 9);
    expect(scrapLiftRatio(15, 2)).toBeGreaterThan(1);
    expect(scrapLiftRatio(15, 6)).toBeLessThan(1);
    expect(polarization(30, 1)).toBe(1);
    expect(polarization(0, 3)).toBe(0);
  });
  it('Blitzableiter fängt den Blitz, ohne ihn bleibt es bei mittlerem Gewitter ruhig', () => {
    expect(strike(20, 2000, true).target).toBe('stab');
    expect(strike(20, 2000, false).target).toBeNull();
    expect(strike(40, 1500, false).target).toBe('baum');
    expect(groundField(20, 2000)).toBeCloseTo((2 * K * 20) / 4e6, 3);
    expect(BREAKDOWN).toBe(3e6);
  });
  it('neue Übungsarten haben eine gültige Antwort', () => {
    for (let n = 1; n <= 100; n++) {
      const t = makeTask(n);
      if (t.kind === 'balloon' || t.kind === 'storm') expect(checkTask(t, String(t.answer))).toBe(true);
    }
  });
});

/* ------------------------------------------------------------------ */
/* Ausbau: Ladungsbuchhaltung, Influenz, Vergleich, Feld, Aufgaben     */
/* ------------------------------------------------------------------ */

/** Coulomb-Konstante unabhängig aus ε₀ (CODATA 2018) nachgerechnet. */
const K_REF = 1 / (4 * Math.PI * 8.8541878128e-12);
/** Elementarladung (seit 2019 festgelegt). */
const E_REF = 1.602176634e-19;

describe('Konstanten', () => {
  it('k stimmt mit 1/(4 π ε₀) überein', () => {
    expect(K / K_REF).toBeCloseTo(1, 8);
    expect(E_CHARGE).toBe(E_REF);
  });
});

describe('Ladungsbuchhaltung', () => {
  it('Reiben, Berühren und Erden erzeugen und vernichten keine Ladung', () => {
    let l = EMPTY_LEDGER;
    const materials = TRIBO;
    for (let i = 0; i < 200; i++) {
      const rod = materials[i % materials.length]!;
      const cloth = materials[(i * 3 + 1) % materials.length]!;
      l = rubLedger(l, rod, cloth);
      if (i % 4 === 0) l = touchLedger(l);
      if (i % 11 === 0) l = groundLedger(l);
      expect(ledgerSum(l)).toBe(0);
      expect(Math.abs(l.rod)).toBeLessThanOrEqual(MAX_ROD);
    }
  });

  it('Kunststoff an Wolle: Stab negativ, Tuch gleich viel positiv', () => {
    const l = rubLedger(EMPTY_LEDGER, 'pvc', 'wool');
    expect(l.rod).toBe(-PER_RUB);
    expect(l.cloth).toBe(PER_RUB);
    const g = rubLedger(EMPTY_LEDGER, 'glass', 'silk');
    expect(g.rod).toBe(PER_RUB);
    expect(g.cloth).toBe(-PER_RUB);
  });

  it('gleiche Stoffe laden sich nicht auf, die Ladung des Stabs ist begrenzt', () => {
    expect(rubLedger(EMPTY_LEDGER, 'wool', 'wool')).toEqual(EMPTY_LEDGER);
    let l = EMPTY_LEDGER;
    for (let i = 0; i < 30; i++) l = rubLedger(l, 'pvc', 'hair');
    expect(l.rod).toBe(-MAX_ROD);
    expect(l.cloth).toBe(MAX_ROD);
  });

  it('beim Berühren geht etwa die Hälfte des Stabs aufs Elektroskop', () => {
    const l = touchLedger({ rod: -9, cloth: 9, scope: 0, earth: 0 });
    expect(l).toEqual({ rod: -5, cloth: 9, scope: -4, earth: 0 });
  });

  it('Erden bringt alles zur Erde', () => {
    expect(groundLedger({ rod: -5, cloth: 9, scope: -4, earth: 0 })).toEqual({ rod: 0, cloth: 0, scope: 0, earth: 0 });
    expect(groundLedger({ rod: 6, cloth: -12, scope: 3, earth: 3 }).earth).toBe(0);
    expect(groundLedger({ rod: 6, cloth: 0, scope: 0, earth: -6 }).earth).toBe(0);
  });

  it('Elektroskop: Kugel und Blättchen tragen zusammen die Gesamtladung', () => {
    for (let q = -18; q <= 18; q++)
      for (let rod = -18; rod <= 18; rod += 3) {
        const p = scopeParts(q, rod);
        expect(p.knob + p.leaves).toBe(q);
      }
  });

  it('Stab in der Nähe: gleichnamig spreizt, ungleichnamig klappt zusammen', () => {
    const base = Math.abs(scopeParts(-8, 0).leaves);
    expect(Math.abs(scopeParts(-8, -6).leaves)).toBeGreaterThan(base);
    expect(Math.abs(scopeParts(-8, 6).leaves)).toBeLessThan(base);
    // ungeladen: Blättchen bekommen das Vorzeichen des Stabs, die Kugel das andere
    expect(scopeParts(0, -6)).toEqual({ leaves: -3, knob: 3 });
  });
});

describe('Influenz als Teilchenbild', () => {
  it('die Rümpfe bleiben, ohne Erden bleibt die Kugel neutral', () => {
    for (const sign of [1, -1] as const)
      for (let n = 0; n <= 5; n++)
        for (const state of [0, 3] as const) {
          const sites = inductionSites(sign, n, state);
          expect(sites).toHaveLength(SITES);
          expect(sphereNet(sites)).toBe(0);
        }
  });

  it('nach dem Erden ist die Kugel entgegengesetzt zum Stab geladen', () => {
    for (const sign of [1, -1] as const)
      for (let n = 1; n <= 5; n++)
        for (const state of [1, 2] as const) expect(sphereNet(inductionSites(sign, n, state))).toBe(-sign * n);
  });

  it('die Ladung sitzt auf der richtigen Seite', () => {
    const half = (s: number[], from: number) => 5 - s.slice(from, from + 5).reduce((a, b) => a + b, 0);
    // negativer Stab (links): nah positiv, fern negativ
    const neg = inductionSites(-1, 3, 0);
    expect(half(neg, 0)).toBe(3);
    expect(half(neg, 5)).toBe(-3);
    // positiver Stab: nah negativ, fern positiv
    const pos = inductionSites(1, 3, 0);
    expect(half(pos, 0)).toBe(-3);
    expect(half(pos, 5)).toBe(3);
    // geerdet: die ferne Seite ist neutral, die nahe bleibt
    expect(half(inductionSites(-1, 3, 1), 5)).toBe(0);
    expect(half(inductionSites(1, 3, 1), 0)).toBe(-3);
  });
});

describe('Vergleich mit dem Coulomb’schen Gesetz', () => {
  it('doppelte Ladung doppelte, doppelter Abstand ein Viertel der Kraft', () => {
    for (const [q1, q2, r] of [
      [2, -1, 20],
      [5, 4, 7],
      [0.5, -3, 50],
    ] as const) {
      const [now, q, far, both] = VARIANTS.map((v) => variantForce(q1, q2, r, v));
      expect(q! / now!).toBeCloseTo(2, 12);
      expect(far! / now!).toBeCloseTo(0.25, 12);
      expect(both! / now!).toBeCloseTo(4, 12);
      // unabhängig nachgerechnet
      expect(now!).toBeCloseTo((K_REF * Math.abs(q1 * q2) * 1e-12) / (r / 100) ** 2, 6);
    }
  });

  it('Aktions- und Reaktionsprinzip: beide Körper erfahren denselben Betrag', () => {
    expect(coulomb(5e-6, -5e-7, 0.2)).toBe(coulomb(-5e-7, 5e-6, 0.2));
  });
});

describe('Feld auf der Verbindungslinie', () => {
  it('Nullstelle bei gleichen Vorzeichen zwischen den Ladungen', () => {
    for (const [q1, q2] of [
      [2, 2],
      [4, 1],
      [-1, -4],
    ] as const) {
      const x = neutralPoint(q1, q2)!;
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(FIELD_D);
      expect(axisField(q1, q2, x)).toBeLessThan(1e-3);
    }
    expect(neutralPoint(2, 2)).toBeCloseTo(10, 12);
    expect(neutralPoint(4, 1)).toBeCloseTo((20 * 2) / 3, 12);
  });

  it('bei ungleichen Vorzeichen außerhalb, auf der Seite der kleineren Ladung', () => {
    expect(neutralPoint(4, -1)).toBeCloseTo(40, 12);
    expect(neutralPoint(-1, 4)).toBeCloseTo(-20, 12);
    expect(neutralPoint(2, -2)).toBeNull();
    expect(neutralPoint(0, 3)).toBeNull();
    // an der Stelle außerhalb ist die Summe der Felder null (mit Vorzeichen der Richtung)
    const x = neutralPoint(4, -1)!;
    const E = (q: number, at: number) => (K_REF * q * 1e-6 * Math.sign(x / 100 - at)) / (x / 100 - at) ** 2;
    expect(E(4, 0) + E(-1, FIELD_D / 100)).toBeCloseTo(0, 3);
  });

  it('die Zahl der Feldlinien ist proportional zur Ladung', () => {
    expect(fieldSeeds(2, -2)).toHaveLength(2 * LINES_PER_UC);
    expect(fieldSeeds(4, -1)).toHaveLength(4 * LINES_PER_UC);
    expect(fieldSeeds(1, -4)).toHaveLength(4 * LINES_PER_UC);
    expect(fieldSeeds(1, -4).every((s) => s.c === 1 && s.dir === -1)).toBe(true);
    expect(fieldSeeds(2, 3)).toHaveLength(5 * LINES_PER_UC);
    expect(fieldSeeds(-2, 0).every((s) => s.dir === -1)).toBe(true);
    expect(fieldSeeds(0, 0)).toHaveLength(0);
    for (let q = 0.5; q <= 5; q += 0.5) expect(fieldSeeds(q, 0)).toHaveLength(q * LINES_PER_UC);
  });
});

describe('Atom und Gewitter', () => {
  it('Kräfte im Wasserstoffatom, unabhängig gerechnet', () => {
    const r = 52.9e-12;
    expect(atomElectric(52.9) / ((K_REF * E_REF ** 2) / r ** 2)).toBeCloseTo(1, 8);
    expect(atomGravity(52.9) / ((6.6743e-11 * 9.1093837e-31 * 1.67262192e-27) / r ** 2)).toBeCloseTo(1, 3);
    expect(A0_PM).toBeCloseTo(52.9, 6);
  });

  it('Verhältnis Atom zu Kern: der Größenvergleich im Text passt', () => {
    // Kern mit 2 mm Durchmesser: Abstand des Elektrons im selben Maßstab
    const distance = (52.9e-12 / R_PROTON) * 1e-3;
    expect(distance).toBeGreaterThan(60);
    expect(distance).toBeLessThan(70);
  });

  it('Donner: etwa drei Sekunden je Kilometer', () => {
    expect(stormDistance(3)).toBeCloseTo(1.029, 9);
    expect(stormDistance(6)).toBeCloseTo(2.058, 9);
  });

  it('Feld am Boden und an den Spitzen (Modellwerte)', () => {
    expect(groundField(20, 2000) / 1000).toBeCloseTo((2 * K_REF * 20) / 2000 ** 2 / 1000, 3);
    expect(strike(20, 2000, true).field / 1000).toBeCloseTo(7190, -1);
  });
});

describe('Aufgaben', () => {
  const tasks = Array.from({ length: 480 }, (_, i) => makeTask(i + 1));

  it('zwölf Arten auf zwei Niveaus, reproduzierbar', () => {
    expect(KINDS).toHaveLength(12);
    expect(new Set(KINDS).size).toBe(12);
    for (let i = 0; i < 12; i++) expect(tasks[i]!.kind).toBe(KINDS[i]);
    expect(tasks.filter((t) => t.level === 'basic')).toHaveLength(240);
    expect(makeTask(17)).toEqual(makeTask(17));
  });

  it('Auswahlaufgaben: verschiedene Antworten, die richtige ist wählbar', () => {
    for (const t of tasks) {
      if (!t.choices) continue;
      expect(t.answer).toBeGreaterThanOrEqual(1);
      expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String((t.answer % t.choices.length) + 1))).toBe(false);
    }
  });

  it('die richtige Antwort steht nicht immer an derselben Stelle', () => {
    for (const kind of ['sign', 'rub', 'storm', 'balloon', 'skop', 'induct'] as const)
      expect(new Set(tasks.filter((t) => t.kind === kind).map((t) => t.answer)).size).toBeGreaterThan(1);
  });

  it('Rechenaufgaben: Ergebnisse unabhängig nachgerechnet', () => {
    for (const t of tasks) {
      const s = t.sketch;
      if (t.kind === 'F') expect(t.answer).toBeCloseTo((K_REF * s.q1! * s.q2! * 1e-12) / (s.r! / 100) ** 2, 4);
      if (t.kind === 'Fr') expect((K_REF * (s.q1! * 1e-6) ** 2) / (t.answer / 100) ** 2 / s.F!).toBeCloseTo(1, 6);
      if (t.kind === 'r2') expect(t.answer).toBeCloseTo(s.F! / s.factor! ** 2, 10);
      if (t.kind === 'thunder') expect(t.answer).toBeCloseTo((343 * s.seconds!) / 1000, 10);
      if (t.kind === 'count') expect(t.text.de).toMatch(/Elektronen/);
    }
    const count = tasks.filter((t) => t.kind === 'count');
    for (const t of count) expect([1, 2, 5].flatMap((n) => [10, 11, 12].map((e) => n * 10 ** e * E_REF * 1e9)).some((q) => Math.abs(q - t.answer) < 1e-9)).toBe(true);
  });

  it('Text, Lösung und Antworten in beiden Sprachen', () => {
    for (const t of tasks) {
      expect(t.text.de.length).toBeGreaterThan(20);
      expect(t.text.en.length).toBeGreaterThan(20);
      expect(t.solution.de.length).toBeGreaterThan(10);
      expect(t.solution.de).not.toMatch(/\d\.\d/);
      expect(t.solution.en).not.toMatch(/\d,\d/);
    }
  });

  it('die Skizze verrät bei Vorzeichenfragen nur, was im Text steht', () => {
    for (const t of tasks) {
      if (t.kind === 'rub') expect(Object.keys(t.sketch).sort()).toEqual(['cloth', 'rod']);
      if (t.kind === 'induct') expect(Object.keys(t.sketch)).toEqual(['sign']);
      if (t.kind === 'skop' || t.kind === 'storm' || t.kind === 'balloon') expect(t.sketch).toEqual({});
    }
  });

  it('keine Fotos, die die Lösung verraten', () => {
    expect(QUIZ_PHOTOS.storm).not.toContain('auto');
    expect(QUIZ_PHOTOS.storm).not.toContain('kirchturm');
    for (const kind of KINDS) expect(QUIZ_PHOTOS[kind].length).toBeGreaterThan(0);
  });
});

describe('Texte der Ansichten', () => {
  it('Deutsch und Englisch haben dieselben Schlüssel, ohne Zeichen ^', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const s of [...Object.values(STRINGS.de), ...Object.values(STRINGS.en)]) expect(s).not.toContain('^');
  });

  it('jedes Foto hat eine Unterschrift und eine Ersatzgrafik', () => {
    for (const key of Object.keys(IMAGES)) {
      expect(STRINGS.de).toHaveProperty(`ph_${key}`);
      expect(DRAWINGS).toHaveProperty(key);
    }
  });

  it('alle bisherigen Ansichten und Beispiele bleiben', () => {
    const modes = new Set(PRESETS.map((p) => p.values.mode));
    for (const m of ['reiben', 'skop', 'influenz', 'coulomb', 'feld', 'atom', 'ballon', 'gewitter', 'ueben']) expect(modes).toContain(m);
    for (const id of ['pvc', 'glass', 'skop', 'attract', 'repel', 'double', 'amber', 'ind', 'ballonNah', 'ballonFern', 'mitStab', 'ohneStab', 'starkes', 'indfar', 'dipole', 'same', 'uneq', 'atom', 'quiz'])
      expect(PRESETS.map((p) => p.id)).toContain(id);
  });
});
