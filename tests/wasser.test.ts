import { describe, expect, it } from 'vitest';
import {
  bondsPerMolecule,
  BOX,
  bottomTemp,
  checkTask,
  convect,
  densityAt,
  densityCurve,
  dissolvedIons,
  dropMass,
  dropRadius,
  dropsPerMl,
  extraMolecules,
  floats,
  freezeExpansion,
  frozenSolid,
  hbFraction,
  hPos,
  iceDensity,
  icePicture,
  LAKE_N,
  lakeAfter,
  lakeDensity,
  lakeStart,
  lakeStep,
  latticeNeighbours,
  liquidPicture,
  LIQUID_IDS,
  LIQUIDS,
  makeTask,
  maxDensityTemp,
  nextIon,
  OBJECT_IDS,
  OBJECTS,
  OH,
  OO,
  parseAnswer,
  phaseAt,
  PIC_COLS,
  PIC_ROWS,
  pictureAt,
  rng,
  shellTarget,
  solveAfter,
  solveStart,
  solveStep,
  SOLVENT_IDS,
  SOLVENTS,
  stable,
  supportOf,
  TASK_KINDS,
  volumeOf,
  waterDensity,
  weightOf,
} from '../src/simulations/chemie/wasser/model';
import { tempColor, waterAt } from '../src/simulations/chemie/wasser/draw';
import sim from '../src/simulations/chemie/wasser/index';

describe('Dichte (Prüfwerte aus dem Steckbrief)', () => {
  it('Stützwerte flüssiges Wasser auf fünf Stellen', () => {
    const table: [number, number][] = [
      [0, 0.99984],
      [4, 0.99997],
      [10, 0.9997],
      [20, 0.99821],
      [25, 0.99705],
      [30, 0.99565],
      [50, 0.98804],
      [80, 0.97179],
      [100, 0.95835],
    ];
    for (const [t, rho] of table) expect(waterDensity(t), `${t} °C`).toBeCloseTo(rho, 4);
  });

  it('Eis', () => {
    expect(iceDensity(0)).toBeCloseTo(0.9167, 4);
    expect(iceDensity(-10)).toBeCloseTo(0.9186, 4);
    expect(iceDensity(0)).toBeLessThan(waterDensity(0));
  });

  it('größte Dichte bei 4 °C', () => {
    const tm = maxDensityTemp();
    expect(tm).toBeGreaterThan(3.9);
    expect(tm).toBeLessThan(4.1);
    for (const t of [0, 2, 6, 10, 20]) expect(waterDensity(t)).toBeLessThan(waterDensity(tm));
  });

  it('Kurve stetig und oberhalb von 4 °C fallend', () => {
    const c = densityCurve(0, 100, 400);
    for (let i = 1; i < c.length; i++) {
      expect(Math.abs(c[i]!.rho - c[i - 1]!.rho)).toBeLessThan(0.0005);
      if (c[i]!.t > 4.1) expect(c[i]!.rho).toBeLessThan(c[i - 1]!.rho);
      if (c[i]!.t < 3.9) expect(c[i]!.rho).toBeGreaterThan(c[i - 1]!.rho);
    }
  });

  it('Volumen beim Gefrieren etwa +9 %', () => {
    expect(freezeExpansion()).toBeCloseTo(1.0907, 3);
    expect(volumeOf(1000, -1)).toBeGreaterThan(volumeOf(1000, 1));
    expect(volumeOf(1000, 4)).toBeCloseTo(1000.03, 1);
  });

  it('Zustand und Dichte je Temperatur', () => {
    expect(phaseAt(-5)).toBe('ice');
    expect(phaseAt(20)).toBe('water');
    expect(phaseAt(100)).toBe('steam');
    expect(densityAt(-5)).toBe(iceDensity(-5));
    expect(densityAt(20)).toBe(waterDensity(20));
    expect(densityAt(120)).toBe(waterDensity(100));
  });

  it('Anteil der Brücken: Eis 1, sinkt mit der Temperatur', () => {
    expect(hbFraction(-5)).toBe(1);
    expect(hbFraction(0)).toBeCloseTo(0.85, 6);
    expect(hbFraction(100)).toBeCloseTo(0.7, 6);
    expect(hbFraction(50)).toBeLessThan(hbFraction(10));
  });
});

describe('Teilchenbilder', () => {
  it('Eis: Sechseck-Gitter mit Eisregeln', () => {
    const p = icePicture(PIC_COLS, PIC_ROWS);
    expect(p.mols.length).toBe(PIC_COLS * PIC_ROWS);
    // jede Brücke: H liegt zwischen den beiden O, Abstand O···O = OO
    for (const b of p.bonds) {
      const d = p.mols[b.d]!;
      const a = p.mols[b.a]!;
      expect(Math.hypot(a.x - d.x, a.y - d.y)).toBeCloseTo(OO, 6);
      const h = hPos(d, b.h)!;
      expect(Math.hypot(h.x - d.x, h.y - d.y)).toBeCloseTo(OH, 6);
      expect(Math.hypot(a.x - h.x, a.y - h.y)).toBeCloseTo(OO - OH, 6);
    }
    // höchstens drei Brücken je Molekül in der Ebene, jedes H höchstens einmal
    const count = new Map<number, number>();
    const used = new Set<string>();
    for (const b of p.bonds) {
      count.set(b.d, (count.get(b.d) ?? 0) + 1);
      count.set(b.a, (count.get(b.a) ?? 0) + 1);
      const key = `${b.d}:${b.h}`;
      expect(used.has(key)).toBe(false);
      used.add(key);
    }
    for (const n of count.values()) expect(n).toBeLessThanOrEqual(3);
    // im Inneren genau drei
    expect([...count.values()].filter((n) => n === 3).length).toBeGreaterThan(10);
  });

  it('Moleküle der Sorte B: ein H aus der Ebene', () => {
    const p = icePicture(4, 4);
    const outOfPlane = p.mols.filter((m) => Number.isNaN(m.h2));
    expect(outOfPlane.length).toBe(8);
    expect(hPos(outOfPlane[0]!, 2)).toBeNull();
  });

  it('flüssiges Wasser: mehr Moleküle im selben Ausschnitt', () => {
    const ice = icePicture(PIC_COLS, PIC_ROWS);
    const liq = liquidPicture(4);
    expect(liq.w).toBeCloseTo(ice.w, 6);
    expect(liq.h).toBeCloseTo(ice.h, 6);
    expect(liq.mols.length).toBe(ice.mols.length + extraMolecules(4));
    expect(extraMolecules(4)).toBe(4);
    expect(extraMolecules(90)).toBeLessThan(extraMolecules(4));
    const ratio = liq.mols.length / ice.mols.length;
    expect(ratio).toBeGreaterThan(1.05);
    expect(ratio).toBeLessThan(1.15);
    for (const m of liq.mols) {
      expect(m.x).toBeGreaterThanOrEqual(0);
      expect(m.x).toBeLessThanOrEqual(liq.w);
    }
  });

  it('weniger Brücken im Wasser als im Eis, gleiches Bild bei gleicher Temperatur', () => {
    expect(bondsPerMolecule(pictureAt(20))).toBeLessThan(bondsPerMolecule(pictureAt(-5)));
    expect(liquidPicture(20)).toEqual(liquidPicture(20));
    expect(bondsPerMolecule({ mols: [], bonds: [], w: 1, h: 1 })).toBe(0);
  });

  it('Wassermolekül mit 104,5° Bindungswinkel', () => {
    const m = waterAt(0, 0, 0);
    expect(((m.h2 - m.h1) * 180) / Math.PI).toBeCloseTo(104.5, 6);
  });
});

describe('See', () => {
  it('Winter: Eis oben, 4 °C am Grund, stabil geschichtet', () => {
    const l = lakeAfter(-8, false);
    expect(l.ice).toBeGreaterThan(0.2);
    expect(l.ice).toBeLessThan(1.2);
    expect(l.iceBottom).toBe(0);
    expect(bottomTemp(l)!).toBeCloseTo(4, 0);
    expect(stable(l)).toBe(true);
    expect(frozenSolid(l)).toBe(false);
    // von oben nach unten wärmer (im flüssigen Teil)
    const first = Math.ceil((l.ice / 10) * LAKE_N);
    for (let i = first + 1; i < LAKE_N; i++) expect(l.t[i]!).toBeGreaterThanOrEqual(l.t[i - 1]! - 1e-9);
  });

  it('kurz vor dem Frost: oben kälter als 4 °C, unten 4 °C', () => {
    const l = lakeAfter(2, false);
    expect(l.ice).toBe(0);
    expect(l.t[0]!).toBeLessThan(3);
    expect(bottomTemp(l)!).toBeCloseTo(4, 0);
  });

  it('Sommer: warm oben, kühler unten', () => {
    const l = lakeAfter(22, false);
    expect(l.t[0]!).toBeGreaterThan(18);
    expect(l.t[LAKE_N - 1]!).toBeLessThan(l.t[0]!);
    expect(stable(l)).toBe(true);
  });

  it('gedachtes Wasser ohne Anomalie: Eis am Grund, kein Eis oben, kälter unten nie wärmer', () => {
    const l = lakeAfter(-8, true);
    expect(l.ice).toBe(0);
    expect(l.iceBottom).toBeGreaterThan(3);
    const l2 = lakeAfter(2, true);
    expect(bottomTemp(l2)!).toBeLessThan(3);
    expect(lakeDensity(0, true)).toBeGreaterThan(lakeDensity(4, true));
    expect(lakeDensity(0, false)).toBeLessThan(lakeDensity(4, false));
  });

  it('lange Kälte: gedachter See friert ganz zu, echter nicht', () => {
    expect(frozenSolid(lakeAfter(-15, true, 400))).toBe(true);
    expect(frozenSolid(lakeAfter(-15, false, 400))).toBe(false);
  });

  it('Umschichten mischt schweres Wasser über leichtem', () => {
    const l = lakeStart(false, 10);
    l.t[0] = 4;
    expect(convect(l)).toBeGreaterThan(0);
    expect(stable(l)).toBe(true);
    const l2 = lakeStart(false, 4);
    expect(convect(l2)).toBe(0);
  });

  it('Tauwetter schmilzt das Eis', () => {
    const l = lakeAfter(-8, false);
    const before = l.ice;
    for (let k = 0; k < 200; k++) lakeStep(l, 10, 0.25);
    expect(l.ice).toBeLessThan(before);
    expect(l.days).toBeGreaterThan(120);
  });
});

describe('Oberflächenspannung', () => {
  it('Werte und Reihenfolge', () => {
    expect(LIQUIDS.wasser.gamma).toBe(72.8);
    expect(LIQUIDS.ethanol.gamma).toBe(22.3);
    const g = LIQUID_IDS.map((id) => LIQUIDS[id].gamma);
    for (let i = 1; i < g.length; i++) expect(g[i]!).toBeLessThan(g[i - 1]!);
  });

  it('Büroklammer: trägt auf Wasser, sinkt mit Spülmittel', () => {
    const clip = OBJECTS.klammer;
    expect(weightOf(clip)).toBeCloseTo(4.905, 3);
    expect(supportOf(clip, LIQUIDS.wasser)).toBeCloseTo(7.28, 6);
    expect(floats(clip, LIQUIDS.wasser)).toBe(true);
    expect(floats(clip, LIQUIDS.spuelmittel)).toBe(false);
    expect(floats(clip, LIQUIDS.ethanol)).toBe(false);
    expect(floats(OBJECTS.nadel, LIQUIDS.wasser)).toBe(true);
    for (const id of LIQUID_IDS) expect(floats(OBJECTS.laeufer, LIQUIDS[id])).toBe(true);
    for (const id of OBJECT_IDS) expect(OBJECTS[id].m).toBeGreaterThan(0);
  });

  it('Tropfen: kleinere Oberflächenspannung, kleinere Tropfen', () => {
    expect(dropsPerMl(LIQUIDS.wasser)).toBeGreaterThan(18);
    expect(dropsPerMl(LIQUIDS.wasser)).toBeLessThan(30);
    expect(dropsPerMl(LIQUIDS.ethanol)).toBeGreaterThan(2 * dropsPerMl(LIQUIDS.wasser));
    expect(dropMass(LIQUIDS.wasser)).toBeGreaterThan(dropMass(LIQUIDS.hexan));
    expect(dropRadius(LIQUIDS.wasser)).toBeGreaterThan(dropRadius(LIQUIDS.ethanol));
  });
});

describe('Lösen', () => {
  it('Kristall 4 × 4, Ecken haben zwei Nachbarn', () => {
    const s = solveStart('wasser');
    expect(s.ions.length).toBe(16);
    expect(s.ions.filter((q) => q.kind === 'na').length).toBe(8);
    const counts = s.ions.map((_, i) => latticeNeighbours(s, i));
    expect(Math.min(...counts)).toBe(2);
    expect(Math.max(...counts)).toBe(4);
    // zuerst löst sich ein Ion mit wenigen Nachbarn
    expect(latticeNeighbours(s, nextIon(s, 'na'))).toBeLessThanOrEqual(3);
  });

  it('Wasser löst alles, Ethanol fast nichts, Hexan nichts', () => {
    const w = solveAfter('wasser', 14);
    const e = solveAfter('ethanol', 14);
    const h = solveAfter('hexan', 14);
    expect(dissolvedIons(w)).toBe(16);
    expect(dissolvedIons(e)).toBeLessThanOrEqual(2);
    expect(dissolvedIons(h)).toBe(0);
    expect(SOLVENTS.wasser.solubility).toBeGreaterThan(300);
    expect(SOLVENTS.hexan.solubility).toBe(0);
  });

  it('Ladung bleibt ausgeglichen: gleich viele Na⁺ und Cl⁻ gelöst', () => {
    const s = solveStart('wasser');
    for (let k = 0; k < 120; k++) {
      solveStep(s, 'wasser', 0.05);
      const na = s.ions.filter((q) => q.free && q.kind === 'na').length;
      const cl = s.ions.filter((q) => q.free && q.kind === 'cl').length;
      expect(na).toBe(cl);
    }
  });

  it('Hydrathülle: O zum Na⁺, H zum Cl⁻', () => {
    const s = solveAfter('wasser', 6);
    const bound = s.mols.filter((m) => m.ion >= 0);
    expect(bound.length).toBeGreaterThan(8);
    for (const m of bound) {
      const tg = shellTarget(s, m);
      const ion = s.ions[m.ion]!;
      const toIon = Math.atan2(ion.y - tg.y, ion.x - tg.x);
      const half = (104.5 * Math.PI) / 360;
      // Richtung der H-Atome (Winkelhalbierende): beim Na⁺ vom Ion weg, beim Cl⁻ ein H genau zum Ion
      const diff = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
      if (ion.kind === 'na') expect(diff(tg.a, toIon + Math.PI)).toBeLessThan(1e-6);
      else expect(Math.min(diff(tg.a - half, toIon), diff(tg.a + half, toIon))).toBeLessThan(1e-6);
    }
  });

  it('Eindampfen: Salz kommt zurück, Lösemittel verschwindet', () => {
    const s = solveAfter('wasser', 14);
    s.evaporating = true;
    for (let k = 0; k < 400; k++) solveStep(s, 'wasser', 0.05);
    expect(s.evap).toBe(0);
    expect(dissolvedIons(s)).toBe(0);
    for (const q of s.ions) {
      expect(q.x).toBeCloseTo(q.hx, 6);
      expect(q.y).toBeCloseTo(q.hy, 6);
    }
  });

  it('alles bleibt im Bild', () => {
    const s = solveAfter('wasser', 20);
    for (const q of s.ions) {
      expect(q.x).toBeGreaterThanOrEqual(0);
      expect(q.x).toBeLessThanOrEqual(BOX.w);
      expect(q.y).toBeGreaterThanOrEqual(0);
      expect(q.y).toBeLessThanOrEqual(BOX.h);
    }
    for (const id of SOLVENT_IDS) expect(solveStart(id).mols.length).toBeGreaterThan(5);
  });
});

describe('Aufgaben', () => {
  it('zwölf Arten auf zwei Niveaus, mit Vorhersagen', () => {
    expect(TASK_KINDS.length).toBe(12);
    const tasks = TASK_KINDS.map((_, i) => makeTask(i + 1));
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(12);
    expect(tasks.filter((t) => t.level === 1).length).toBe(6);
    expect(tasks.filter((t) => t.level === 2).length).toBe(6);
    expect(tasks.filter((t) => t.predict).length).toBeGreaterThanOrEqual(2);
  });

  it('jede Aufgabe ist lösbar, falsche Antworten werden erkannt', () => {
    for (let n = 1; n <= 96; n++) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer)), `${n} ${t.kind}`).toBe(true);
      expect(checkTask(t, String(t.answer + 50))).toBe(false);
      expect(t.text.en.length).toBeGreaterThan(10);
      expect(t.solution.de.length).toBeGreaterThan(10);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(checkTask(t, String(t.answer === 1 ? 2 : 1))).toBe(false);
      }
    }
  });

  it('Rechenaufgaben stimmen mit dem Modell', () => {
    for (let n = 7; n <= 96; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('volice');
      expect(t.answer / Math.round(t.answer / freezeExpansion())).toBeCloseTo(freezeExpansion(), 2);
    }
    for (let n = 8; n <= 96; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('massat');
      expect(t.answer).toBeLessThan(2000);
      expect(t.answer).toBeGreaterThan(1900);
    }
  });

  it('Eingaben lesen', () => {
    expect(parseAnswer('1,09')).toBe(1.09);
    expect(parseAnswer('−3')).toBe(-3);
    expect(parseAnswer('x')).toBeNull();
    expect(checkTask(makeTask(1), '')).toBeNull();
    expect(makeTask(9)).toEqual(makeTask(9));
    const r = rng(3);
    expect(r()).toBe(rng(3)());
  });
});

describe('Simulation', () => {
  it('mindestens drei Ansichten, Schlüssel ohne _', () => {
    const mode = sim.params.find((p) => p.key === 'mode') as unknown as { options: readonly unknown[] };
    expect(mode.options.length).toBeGreaterThanOrEqual(3);
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
  });

  it('Beispiele nutzen nur gültige Schlüssel und Werte', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(6);
    type P = { type: string; options?: { value: unknown }[]; min?: number; max?: number; step?: number };
    const params = new Map<string, P>(sim.params.map((p) => [p.key as string, p as unknown as P]));
    for (const pr of sim.presets!) {
      for (const [k, v] of Object.entries(pr.values as Record<string, unknown>)) {
        const p = params.get(k);
        expect(p, `${pr.id}: ${k}`).toBeDefined();
        if (p!.type === 'choice') expect(p!.options!.map((o) => o.value)).toContain(v);
        if (p!.type === 'number') {
          expect(v as number).toBeGreaterThanOrEqual(p!.min!);
          expect(v as number).toBeLessThanOrEqual(p!.max!);
          expect(((v as number) - p!.min!) % p!.step!).toBe(0);
        }
        if (p!.type === 'boolean') expect(typeof v).toBe('boolean');
      }
    }
  });

  it('Temperaturfarbe: 0 und 4 °C verschieden', () => {
    const theme = { series: ['#0000ff', '#ff0000', '#00ff00', '#ff8800', '#8800ff', '#00ffff'], bg: '#ffffff', text: '#000000', dark: false } as unknown as Parameters<typeof tempColor>[0];
    expect(tempColor(theme, 0)).not.toBe(tempColor(theme, 4));
    expect(tempColor(theme, 25)).not.toBe(tempColor(theme, 4));
  });
});
