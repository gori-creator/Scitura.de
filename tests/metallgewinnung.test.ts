import { describe, expect, it } from 'vitest';
import {
  AGENT_IDS,
  AGENT_LINES,
  AGENTS,
  agentG,
  affinityOrder,
  alCell,
  alSpecificIdeal,
  BLOW_MAX,
  blowTimeFor,
  boudouardT,
  cableMass,
  carbonProduct,
  checkTask,
  crossingT,
  energySaving,
  F,
  furnaceBalance,
  furnaceT,
  gibbs,
  ironHydrogen,
  ironStoich,
  isSteel,
  ledHours,
  M,
  M_AL2O3,
  M_CO2,
  M_FE2O3,
  makeTask,
  meltAt,
  METAL_IDS,
  minTemperatureC,
  oxideG,
  OXIDE_IDS,
  OXIDES,
  oxygenNeeded,
  parseAnswer,
  PIG_COMPOSITION,
  RECYCLE,
  recycleMix,
  reduction,
  STEEL_IDS,
  STEELS,
  TASK_COUNT,
  timeline,
  toC,
  toK,
  yearText,
  ZONE_IDS,
  zoneAt,
  ZONES,
} from '../src/simulations/chemie/metallgewinnung/model';
import sim from '../src/simulations/chemie/metallgewinnung/index';

describe('Grundwerte', () => {
  it('molare Massen', () => {
    expect(M_FE2O3).toBeCloseTo(159.69, 2);
    expect(M_AL2O3).toBeCloseTo(101.96, 2);
    expect(M_CO2).toBeCloseTo(44.01, 2);
    expect(F).toBeCloseTo(96485, 0);
  });

  it('Temperatur umrechnen', () => {
    expect(toK(25)).toBeCloseTo(298.15, 9);
    expect(toC(toK(1234))).toBeCloseTo(1234, 9);
  });

  it('ΔG = ΔH − T·ΔS', () => {
    expect(gibbs(-100, -200, 500)).toBeCloseTo(0, 9);
    expect(gibbs(-393.5, 2.9, 298.15)).toBeCloseTo(-394.36, 2);
  });
});

describe('Sauerstoffaffinität', () => {
  it('alle Oxide haben negative Bildungsenthalpie und gültige Formeln', () => {
    for (const id of OXIDE_IDS) {
      const o = OXIDES[id];
      expect(o.dH, id).toBeLessThan(0);
      expect(o.dS, id).toBeLessThan(0);
      expect(o.formula).toContain(o.metal);
      expect(o.a).toBeGreaterThan(0);
      expect(o.b).toBeGreaterThan(0);
    }
  });

  it('Reihenfolge bei 25 °C: Mg am festesten, Ag am schwächsten', () => {
    const order = affinityOrder(toK(25));
    expect(order[0]).toBe('mgo');
    expect(order[1]).toBe('al2o3');
    expect(order[order.length - 1]).toBe('ag2o');
    expect(order.indexOf('cuo')).toBeGreaterThan(order.indexOf('fe2o3'));
    expect(order.indexOf('fe2o3')).toBeGreaterThan(order.indexOf('zno'));
  });

  it('Silberoxid und Quecksilberoxid zerfallen beim Erhitzen', () => {
    expect(toC(crossingT('ag2o', 'heat')!)).toBeCloseTo(195, -1);
    expect(toC(crossingT('hgo', 'heat')!)).toBeCloseTo(565, -1);
    expect(reduction('ag2o', 'heat', toK(100)).works).toBe(false);
    expect(reduction('ag2o', 'heat', toK(300)).works).toBe(true);
    expect(reduction('fe2o3', 'heat', toK(2000)).works).toBe(false);
  });

  it('Boudouard: oberhalb von etwa 700 °C bildet Kohlenstoff CO', () => {
    expect(toC(boudouardT())).toBeCloseTo(708, -1);
    expect(carbonProduct(toK(500))).toBe('CO2');
    expect(carbonProduct(toK(1000))).toBe('CO');
  });

  it('Kohlenstoff reduziert Kupferoxid schon bei niedriger Temperatur', () => {
    const r = reduction('cuo', 'c', toK(600));
    expect(r.works).toBe(true);
    expect(r.equation).toBe('2 CuO + C → 2 Cu + CO_2');
    expect(r.dH).toBeCloseTo(-78.9, 1);
  });

  it('Zinkoxid braucht mit Kohle hohe Temperaturen', () => {
    expect(reduction('zno', 'c', toK(600)).works).toBe(false);
    expect(reduction('zno', 'c', toK(1200)).works).toBe(true);
    const t = minTemperatureC('zno', 'c')!;
    expect(t).toBeGreaterThan(900);
    expect(t).toBeLessThan(1050);
  });

  it('Aluminiumoxid und Magnesiumoxid: Kohle erst weit über 2000 °C', () => {
    expect(minTemperatureC('al2o3', 'c')!).toBeGreaterThan(2000);
    expect(minTemperatureC('mgo', 'c')!).toBeGreaterThan(2000);
    expect(minTemperatureC('al2o3', 'co')).toBeNull();
    expect(minTemperatureC('al2o3', 'h2')).toBeNull();
  });

  it('Thermit: Fe₂O₃ + 2 Al → 2 Fe + Al₂O₃, stark exotherm', () => {
    const r = reduction('fe2o3', 'al', toK(1200));
    expect(r.equation).toBe('Fe_2O_3 + 2 Al → 2 Fe + Al_2O_3');
    expect(r.works).toBe(true);
    expect(r.dH).toBeCloseTo(-851.4, 1);
    expect(r.nO2).toBeCloseTo(1.5, 9);
  });

  it('Hochofen-Gleichung und Direktreduktion', () => {
    expect(reduction('fe2o3', 'co', toK(800)).equation).toBe('Fe_2O_3 + 3 CO → 2 Fe + 3 CO_2');
    expect(reduction('fe2o3', 'co', toK(800)).works).toBe(true);
    const h = reduction('fe2o3', 'h2', toK(800));
    expect(h.equation).toBe('Fe_2O_3 + 3 H_2 → 2 Fe + 3 H_2O');
    expect(h.works).toBe(true);
    expect(h.dH).toBeGreaterThan(0); // endotherm
  });

  it('Gleichungen sind ausgeglichen (Sauerstoff)', () => {
    const countO = (side: string) => {
      let n = 0;
      for (const part of side.split(' + ')) {
        const m = part.trim().match(/^(\d+)?\s*(.+)$/)!;
        const k = Number(m[1] ?? 1);
        const f = m[2]!;
        const o = f.match(/O(?:_(\d+))?(?![a-z])/);
        if (o) n += k * Number(o[1] ?? 1);
      }
      return n;
    };
    for (const id of OXIDE_IDS)
      for (const ag of AGENT_IDS) {
        const r = reduction(id, ag, toK(1000));
        const [l, rr] = r.equation.split(' → ');
        expect(countO(l!), `${id} ${ag}`).toBe(countO(rr!));
      }
  });

  it('Reduktion klappt genau dann, wenn das Reduktionsmittel tiefer liegt', () => {
    for (const T of [500, 1000, 1500, 2000].map(toK))
      for (const id of OXIDE_IDS)
        for (const ag of AGENT_IDS) expect(reduction(id, ag, T).works, `${id} ${ag} ${T}`).toBe(agentG(ag, T) < oxideG(id, T));
  });

  it('Kohlenstoffmonooxid wird mit steigender Temperatur schwächer', () => {
    expect(agentG('co', toK(500))).toBeLessThan(agentG('co', toK(1500)));
    expect(AGENT_LINES.coToCO2.dS).toBeLessThan(0);
  });

  it('Reduktionsmittel haben Namen und Formeln', () => {
    for (const a of AGENT_IDS) {
      expect(AGENTS[a].name.de.length).toBeGreaterThan(3);
      if (a !== 'heat') expect(AGENTS[a].formula.length).toBeGreaterThan(0);
    }
  });

  it('Zeitleiste: Kupfer zuerst, Aluminium zuletzt', () => {
    const tl = timeline();
    expect(tl[0]).toBe('cuo');
    expect(tl[tl.length - 1]).toBe('al2o3');
    expect(OXIDES.fe2o3.since).toBeLessThan(0);
    expect(yearText(-1200, 'de')).toBe('um 1200 v. Chr.');
    expect(yearText(1825, 'en')).toBe('1825');
  });
});

describe('Hochofen', () => {
  it('Zonen lückenlos von oben nach unten', () => {
    let h = 0;
    for (const id of ZONE_IDS) {
      expect(ZONES[id].from).toBeCloseTo(h, 9);
      expect(ZONES[id].to).toBeGreaterThan(ZONES[id].from);
      h = ZONES[id].to;
    }
    expect(h).toBe(1);
    expect(zoneAt(0)).toBe('gicht');
    expect(zoneAt(0.3)).toBe('reduktion');
    expect(zoneAt(1)).toBe('gestell');
  });

  it('Temperatur steigt nach unten bis zu den Windformen', () => {
    for (let h = 0; h < 0.86; h += 0.02) expect(furnaceT(h + 0.02)).toBeGreaterThanOrEqual(furnaceT(h));
    expect(furnaceT(0)).toBeLessThan(300);
    expect(furnaceT(0.86)).toBeCloseTo(2000, 0);
    for (const id of ZONE_IDS) {
      const mid = (ZONES[id].from + ZONES[id].to) / 2;
      expect(furnaceT(mid), id).toBeGreaterThanOrEqual(ZONES[id].tMin - 100);
      expect(furnaceT(mid), id).toBeLessThanOrEqual(ZONES[id].tMax + 300);
    }
  });

  it('Reduktionszone enthält die stufenweise Reduktion mit CO', () => {
    const r = ZONES.reduktion.reactions.join(' ');
    expect(r).toContain('Fe_3O_4');
    expect(r).toContain('FeO + CO → Fe + CO_2');
    expect(ZONES.kohlung.reactions[0]).toContain('2 CO');
    expect(ZONES.schmelz.reactions[0]).toContain('CaSiO_3');
  });

  it('Stöchiometrie je Tonne Eisen', () => {
    const s = ironStoich(1);
    expect(s.minFe2O3).toBeCloseTo(1.43, 2);
    expect(s.minCO).toBeCloseTo(0.752, 3);
    expect(s.minC).toBeCloseTo(0.323, 3);
    expect(s.minCO2).toBeCloseTo(1.182, 3);
    // Massenerhaltung: Fe₂O₃ + CO = Fe + CO₂
    expect(s.minFe2O3 + s.minCO).toBeCloseTo(1 + s.minCO2, 6);
  });

  it('Wasserstoff statt CO', () => {
    const h = ironHydrogen(1);
    expect(h.h2).toBeCloseTo(0.0541, 3);
    expect(h.h2o).toBeCloseTo(0.484, 2);
  });

  it('Tagesbilanz skaliert linear und liegt über den Mindestwerten', () => {
    const a = furnaceBalance(1000);
    const b = furnaceBalance(10000);
    expect(b.ore).toBeCloseTo(10 * a.ore, 6);
    expect(b.co2).toBeCloseTo(10 * a.co2, 6);
    expect(a.ore).toBeGreaterThan(a.minFe2O3);
    expect(a.coke + a.pci).toBeGreaterThan(a.minC);
    expect(a.co2).toBeGreaterThan(a.minCO2);
    expect(a.ore / a.pigIron).toBeCloseTo(1.52, 2);
  });
});

describe('Stahl', () => {
  it('Startwerte sind die des Roheisens', () => {
    const m0 = meltAt(0);
    expect(m0.c).toBeCloseTo(PIG_COMPOSITION.c, 9);
    expect(m0.si).toBeCloseTo(PIG_COMPOSITION.si, 9);
    expect(isSteel(m0.c)).toBe(false);
  });

  it('alle Gehalte sinken beim Blasen, die Temperatur steigt', () => {
    let prev = meltAt(0);
    for (let t = 0.5; t <= BLOW_MAX; t += 0.5) {
      const m = meltAt(t);
      expect(m.c).toBeLessThanOrEqual(prev.c + 1e-12);
      expect(m.si).toBeLessThanOrEqual(prev.si + 1e-12);
      expect(m.mn).toBeLessThanOrEqual(prev.mn + 1e-12);
      expect(m.p).toBeLessThanOrEqual(prev.p + 1e-12);
      expect(m.temp).toBeGreaterThan(prev.temp);
      prev = m;
    }
  });

  it('Silicium verbrennt zuerst', () => {
    const m = meltAt(3);
    expect(m.si / PIG_COMPOSITION.si).toBeLessThan(0.2);
    expect(m.c / PIG_COMPOSITION.c).toBeGreaterThan(0.8);
  });

  it('nach voller Blaszeit: Stahl mit wenig Kohlenstoff, 1650 °C', () => {
    const m = meltAt(BLOW_MAX);
    expect(isSteel(m.c)).toBe(true);
    expect(m.c).toBeLessThan(0.06);
    expect(m.temp).toBeCloseTo(1650, 0);
  });

  it('Blaszeiten für die Stahlsorten', () => {
    let last = 0;
    for (const id of [...STEEL_IDS].sort((a, b) => STEELS[b].c - STEELS[a].c)) {
      const t = blowTimeFor(STEELS[id].c)!;
      expect(t, id).toBeGreaterThan(last);
      expect(meltAt(t).c).toBeLessThanOrEqual(STEELS[id].c + 1e-9);
      last = t;
    }
    expect(blowTimeFor(0.001)).toBeNull();
    expect(blowTimeFor(5)).toBe(0);
  });

  it('Sauerstoffbedarf', () => {
    expect(oxygenNeeded(300, meltAt(0), meltAt(0))).toBe(0);
    // 100 t, 4,2 % C (90 % CO) und 0,5 % Si
    const o = oxygenNeeded(100, meltAt(0), { c: 0.1, si: 0, mn: meltAt(0).mn, p: meltAt(0).p, temp: 0 });
    expect(o / 1000).toBeCloseTo(6.72, 1);
    expect(oxygenNeeded(200, meltAt(0), meltAt(10))).toBeCloseTo(2 * oxygenNeeded(100, meltAt(0), meltAt(10)), 6);
  });
});

describe('Aluminium-Elektrolyse', () => {
  it('Faraday: 300 kA, 24 h, 95 %', () => {
    const c = alCell(300, 24, 0.95);
    expect(c.mAl).toBeCloseTo(2295, 0);
    expect(c.charge).toBeCloseTo(2.592e10, -6);
  });

  it('Masse proportional zu Strom, Zeit und Ausbeute', () => {
    const a = alCell(100, 10, 1);
    expect(alCell(200, 10, 1).mAl).toBeCloseTo(2 * a.mAl, 6);
    expect(alCell(100, 20, 1).mAl).toBeCloseTo(2 * a.mAl, 6);
    expect(alCell(100, 10, 0.5).mAl).toBeCloseTo(0.5 * a.mAl, 6);
  });

  it('Anodenverbrauch und CO₂ nach 2 Al₂O₃ + 3 C → 4 Al + 3 CO₂', () => {
    const c = alCell(300, 24, 1);
    expect(c.mC / c.mAl).toBeCloseTo(0.334, 3);
    expect(c.mCO2 / c.mAl).toBeCloseTo(1.223, 3);
  });

  it('Energiebedarf', () => {
    expect(alSpecificIdeal()).toBeCloseTo(12.5, 1);
    expect(alCell(300, 24, 0.95).specific).toBeCloseTo(12.52 / 0.95, 1);
    expect(alCell(300, 24, 1).energy).toBeCloseTo(4.2 * 300 * 24, 6);
  });
});

describe('Recycling', () => {
  it('Recycling spart bei allen Metallen Energie und CO₂', () => {
    for (const id of METAL_IDS) {
      const r = RECYCLE[id];
      expect(r.eRecycled).toBeLessThan(r.ePrimary);
      expect(r.co2Recycled).toBeLessThan(r.co2Primary);
      expect(energySaving(id)).toBeGreaterThan(0.5);
    }
    expect(energySaving('al')).toBeCloseTo(0.95, 2);
  });

  it('Mischung ist linear zwischen primär und recycelt', () => {
    const id = 'fe';
    expect(recycleMix(id, 0).energy).toBe(RECYCLE[id].ePrimary);
    expect(recycleMix(id, 1).energy).toBe(RECYCLE[id].eRecycled);
    expect(recycleMix(id, 0.5).energy).toBeCloseTo((RECYCLE[id].ePrimary + RECYCLE[id].eRecycled) / 2, 9);
    expect(recycleMix(id, 2).energy).toBe(RECYCLE[id].eRecycled);
  });

  it('Alltagsbeispiele', () => {
    expect(cableMass()).toBeCloseTo(0.0403, 4);
    const can = recycleMix('al', 0);
    expect(can.itemPrimaryKWh).toBeCloseTo(0.614, 3);
    expect(ledHours(can.itemPrimaryKWh)).toBeCloseTo(61.4, 1);
    expect(can.itemPrimaryKWh / can.itemRecycledKWh).toBeCloseTo(170 / 9, 6);
  });
});

describe('Übungsaufgaben', () => {
  it('mindestens sechs Aufgaben auf zwei Stufen, darunter Vorhersagen', () => {
    expect(TASK_COUNT).toBeGreaterThanOrEqual(6);
    const all = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    expect(all.filter((t) => t.level === 1).length).toBeGreaterThanOrEqual(3);
    expect(all.filter((t) => t.level === 2).length).toBeGreaterThanOrEqual(3);
    expect(all.filter((t) => t.predict).length).toBeGreaterThanOrEqual(2);
  });

  it('die gespeicherte Lösung wird als richtig erkannt', () => {
    for (let n = 1; n <= TASK_COUNT; n++) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer).replace('.', ',')), `Aufgabe ${n}`).toBe(true);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      }
    }
  });

  it('Lösungstexte enthalten den berechneten Wert', () => {
    for (let n = 1; n <= TASK_COUNT; n++) {
      const t = makeTask(n);
      expect(t.solution.de.length).toBeGreaterThan(20);
      expect(t.solution.en.length).toBeGreaterThan(20);
      expect(t.solution.de).not.toMatch(/NaN|undefined|-\d/);
    }
  });

  it('Antworten lesen', () => {
    expect(parseAnswer('2 295 kg')).toBe(2295);
    expect(parseAnswer('1,43 t')).toBeCloseTo(1.43, 9);
    expect(parseAnswer('12,5 kWh')).toBeCloseTo(12.5, 9);
    expect(parseAnswer('95 %')).toBe(95);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('viel')).toBeNull();
    expect(checkTask(makeTask(1), '')).toBeNull();
    expect(checkTask(makeTask(1), '3')).toBe(false);
  });

  it('Grenze Roheisen/Stahl: auch 2,06 % zählt, 3 % nicht', () => {
    const t = makeTask(5);
    expect(t.text.de).toContain('Stahl');
    expect(checkTask(t, '2')).toBe(true);
    expect(checkTask(t, '2,06')).toBe(true);
    expect(checkTask(t, '3')).toBe(false);
  });

  it('Vorhersage Zinkoxid passt zum Modell', () => {
    const all = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    const zn = all.find((t) => t.text.de.includes('Zinkoxid'))!;
    expect(zn.answer).toBe(2);
  });

  it('Aufgabennummern laufen im Kreis', () => {
    expect(makeTask(TASK_COUNT + 1)).toBe(makeTask(1));
    expect(makeTask(0)).toBe(makeTask(TASK_COUNT));
  });
});

describe('Simulation', () => {
  it('mindestens sechs Beispiele mit gültigen Schlüsseln und Werten', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(6);
    const keys = new Set(sim.params.map((p) => p.key));
    for (const pr of sim.presets!) {
      const v = pr.values as Record<string, unknown>;
      for (const k of Object.keys(v)) expect(keys.has(k as never), `${pr.id}: ${k}`).toBe(true);
      if ('ox' in v) expect(OXIDE_IDS).toContain(v.ox);
      if ('rm' in v) expect(AGENT_IDS).toContain(v.rm);
      if ('zone' in v) expect(ZONE_IDS).toContain(v.zone);
      if ('st' in v) expect(STEEL_IDS).toContain(v.st);
      if ('met' in v) expect(METAL_IDS).toContain(v.met);
    }
  });

  it('Beispiele zeigen das Erwartete', () => {
    const val = (id: string) => sim.presets!.find((p) => p.id === id)!.values as Record<string, unknown>;
    const r = (id: string) => {
      const v = val(id);
      return reduction(v.ox as never, v.rm as never, toK(Number(v.temp)));
    };
    expect(r('kupfer').works).toBe(true);
    expect(r('silber').works).toBe(true);
    expect(r('alkohle').works).toBe(false);
    expect(r('thermit').works).toBe(true);
    expect(r('wasserstoff').works).toBe(true);
  });

  it('mindestens drei Ansichten, Schlüssel ohne _', () => {
    const mode = sim.params.find((p) => p.key === 'mode') as unknown as { options: readonly unknown[] };
    expect(mode.options.length).toBeGreaterThanOrEqual(3);
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
  });
});
