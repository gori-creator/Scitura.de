import { describe, expect, it } from 'vitest';
import {
  ACTION_IDS,
  applyAction,
  AVAILABILITY,
  availability,
  bestPh,
  ANIONS,
  CATIONS,
  equilibrate,
  harvest,
  inTarget,
  IONS,
  limeNeed,
  LIMING_EQUATION,
  limingBalanced,
  maxSurplus,
  nitrateSteps,
  nitrateMgL,
  NITRATE_LIMIT,
  NO3_PER_N,
  nutrientFactor,
  occupied,
  particles,
  phAfterLime,
  SITES,
  SOIL_IDS,
  SOILS,
  startState,
  Y_MAX,
  type ExchangeState,
} from '../src/simulations/chemie/boden/model';

const run = (actions: Parameters<typeof applyAction>[1][]): ExchangeState => actions.reduce(applyAction, startState());

describe('Boden: angezeigte Nitrat-Rechnung', () => {
  it('Beispiel Überdüngung: 86,5 · 442,7 : 200 ≈ 191', () => {
    const h = harvest({ N: 250, P: 0, K: 0 }, 'gut');
    const st = nitrateSteps(h.surplus, 200);
    expect(st).toEqual({ surplus: 86.5, factor: 442.7, result: 191 });
    expect(Math.round(nitrateMgL(h.surplus, 200))).toBe(st.result);
  });

  it('gezeigte Zahlen rechnen nach und weichen höchstens um 1 mg/L vom genauen Wert ab', () => {
    for (let n = 0; n <= 300; n += 10) for (const mm of [100, 150, 200, 250, 300, 400]) {
      const h = harvest({ N: n, P: 40, K: 80 }, 'gut');
      const st = nitrateSteps(h.surplus, mm);
      expect(st.result).toBe(Math.round((st.surplus * st.factor) / mm));
      expect(Math.abs(st.result - nitrateMgL(h.surplus, mm))).toBeLessThanOrEqual(1);
    }
  });
});

describe('Boden-pH und Kalken', () => {
  it('Prüfwert 1: Kalkungsgleichung ist ausgeglichen', () => {
    expect(limingBalanced()).toBe(true);
  });

  it('Prüfwert 2: Sandboden von 5,0 auf 5,6 braucht 1,5 t CaCO₃/ha', () => {
    expect(SOILS.sand.limePerPh * 0.6).toBeCloseTo(1.5, 10);
    expect(phAfterLime(SOILS.sand, 1.5)).toBeCloseTo(5.6, 10);
    expect(limeNeed(SOILS.sand)).toBeCloseTo(1.0, 10);
  });

  it('Aufgabe 1: Tonboden puffert am stärksten', () => {
    const most = SOIL_IDS.reduce((a, b) => (SOILS[b].limePerPh > SOILS[a].limePerPh ? b : a));
    expect(most).toBe('ton');
  });

  it('Startwerte, Zielbereiche und Kalkung', () => {
    expect(inTarget(SOILS.sand, SOILS.sand.ph)).toBe('low');
    expect(inTarget(SOILS.ton, SOILS.ton.ph)).toBe('ok');
    expect(limeNeed(SOILS.ton)).toBe(0);
    expect(phAfterLime(SOILS.wald, 100)).toBe(8.0);
    for (const id of SOIL_IDS) {
      const s = SOILS[id];
      expect(s.target[0]).toBeLessThan(s.target[1]);
      expect(inTarget(s, phAfterLime(s, limeNeed(s)))).not.toBe('low');
    }
  });

  it('Aufgabe 3: die meisten Nährstoffe sind bei pH 6–7 gut verfügbar', () => {
    const p = bestPh('p');
    expect(p).toBeGreaterThanOrEqual(6);
    expect(p).toBeLessThanOrEqual(7);
    expect(availability('n', 6.5)).toBeGreaterThan(0.8);
    expect(availability('k', 6.5)).toBeGreaterThan(0.8);
    expect(availability('p', 4.5)).toBeLessThan(0.3);
    expect(availability('p', 8.5)).toBeLessThan(0.3);
  });

  it('Aufgabe 6 / Fehlvorstellung 5: Schwermetalle und Aluminium beweglicher, wenn der pH sinkt', () => {
    for (const id of ['al', 'cd'] as const) {
      for (let ph = 4; ph < 9; ph += 0.25) expect(availability(id, ph + 0.25)).toBeLessThanOrEqual(availability(id, ph));
    }
    expect(availability('al', 4.2)).toBeGreaterThan(0.9);
    expect(availability('al', 6.5)).toBeLessThan(0.01);
    expect(availability('cd', 4.5)).toBeGreaterThan(0.9);
    expect(availability('cd', 7)).toBeLessThan(0.1);
  });

  it('Kurven liegen zwischen 0 und 1; Ca/Mg steigen, Fe/Mn fallen', () => {
    for (const a of AVAILABILITY) {
      for (let ph = 4; ph <= 9; ph += 0.1) {
        const v = availability(a.id, ph);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
    expect(availability('camg', 8)).toBeGreaterThan(availability('camg', 5));
    expect(availability('femn', 8)).toBeLessThan(availability('femn', 5));
  });
});

describe('Ionenaustausch am Tonteilchen', () => {
  it('Start: 24 Plätze voll, vor allem Calcium', () => {
    const s = equilibrate(startState());
    expect(occupied(s)).toBeCloseTo(SITES, 6);
    expect(s.bound.Ca).toBeGreaterThan(10);
  });

  it('Bindungsstärke in der Reihenfolge der Lehrbücher', () => {
    const order = ['Al', 'H', 'Ca', 'Mg', 'K', 'Na'] as const;
    for (let i = 1; i < order.length; i++) expect(IONS[order[i - 1]!].affinity).toBeGreaterThan(IONS[order[i]!].affinity);
    expect(IONS.K.affinity).toBe(IONS.NH4.affinity);
    expect(IONS.NO3.affinity).toBe(0);
  });

  it('Aufgabe 11: ein Calcium-Ion belegt zwei Plätze; Teilchenzahl aus Ladungen', () => {
    expect(IONS.Ca.charge).toBe(2);
    expect(particles('Ca', 14)).toBe(7);
    expect(particles('Al', 3)).toBe(1);
  });

  it('Fehlvorstellung 4: Nitrat wird nie gebunden und mit dem Regen ausgewaschen', () => {
    const s = run(['ammoniumNitrate', 'rain', 'rain']);
    expect(s.bound.NO3).toBe(0);
    expect(s.leached.NO3).toBeCloseTo(4 * 0.75, 6);
    // Ammonium wird zum größten Teil am Tonteilchen gehalten
    expect(s.leached.NH4 / 4).toBeLessThan(0.5 * (s.leached.NO3 / 4));
    expect(s.bound.NH4).toBeGreaterThan(1.5);
  });

  it('saurer Regen verdrängt Calcium und wäscht es aus', () => {
    const before = equilibrate(startState());
    const s = run(['acidRain', 'acidRain', 'acidRain']);
    expect(s.bound.H).toBeGreaterThan(before.bound.H + 3);
    expect(s.bound.Ca).toBeLessThan(before.bound.Ca);
    expect(s.leached.Ca).toBeGreaterThan(0.5);
  });

  it('saurer Regen: Begleit-Anionen sind 2 Nitrat und 2 Sulfat (kein Chlorid), ladungsgleich zu H₃O⁺', () => {
    const before = startState();
    const after = applyAction(before, 'acidRain');
    // vor dem Auswaschen: 6 Ladungen H₃O⁺ kommen mit 6 Ladungen Anionen
    expect(after.solution.Cl + after.leached.Cl).toBeCloseTo(before.solution.Cl, 6);
    // 2 NO₃⁻ = 2 Ladungen, 2 SO₄²⁻ = 4 Ladungen: zusammen 6 Ladungen wie die 6 H₃O⁺
    expect(after.solution.NO3 + after.leached.NO3).toBeCloseTo(before.solution.NO3 + 2, 6);
    expect(after.solution.SO4 + after.leached.SO4).toBeCloseTo(before.solution.SO4 + 4, 6);
    expect(IONS.SO4.charge).toBe(-2);
    expect(particles('SO4', after.solution.SO4 + after.leached.SO4)).toBe(2);
    const anions = ANIONS.reduce((n, i) => n + (after.solution[i] + after.leached[i] - before.solution[i]), 0);
    expect(anions).toBeCloseTo(6, 6);
  });

  it('Kalkungsgleichung trägt Aggregatzustände', () => {
    expect(LIMING_EQUATION).toBe('CaCO3(s) + 2 H3O+(aq) -> Ca^2+(aq) + CO2(g) + 3 H2O(l)');
  });

  it('Kalken: Oxonium-Ionen werden ausgetauscht und neutralisiert, Calcium nimmt zu', () => {
    const sauer = run(['acidRain', 'acidRain', 'acidRain']);
    const gekalkt = applyAction(sauer, 'lime');
    expect(gekalkt.bound.H).toBeLessThan(sauer.bound.H);
    expect(gekalkt.bound.Ca).toBeGreaterThan(sauer.bound.Ca);
    expect(gekalkt.solution.H).toBeLessThan(sauer.solution.H);
    // zweite Kalkportion: Oxonium-Ionen fast ganz verdrängt
    expect(applyAction(gekalkt, 'lime').bound.H).toBeLessThan(0.5);
  });

  it('Pflanzenwurzel: weniger Kalium, mehr Oxonium am Tonteilchen', () => {
    const before = equilibrate(startState());
    const s = run(['root']);
    expect(s.bound.K + s.solution.K).toBeCloseTo(before.bound.K + before.solution.K - 3, 6);
    expect(s.bound.H).toBeGreaterThan(before.bound.H);
  });

  it('jede Aktion: Plätze nie überbelegt, keine negativen Mengen, Kationen erhalten', () => {
    let s = startState();
    for (let round = 0; round < 3; round++) {
      for (const a of ACTION_IDS) {
        s = applyAction(s, a);
        expect(occupied(s)).toBeLessThanOrEqual(SITES + 1e-6);
        for (const i of CATIONS) {
          expect(s.bound[i]).toBeGreaterThanOrEqual(-1e-9);
          expect(s.solution[i]).toBeGreaterThanOrEqual(-1e-9);
        }
      }
    }
  });

  it('Kaliumdünger: Kalium wird gebunden, Chlorid bleibt in der Lösung', () => {
    const before = equilibrate(startState());
    const s = run(['potash']);
    expect(s.bound.K).toBeGreaterThan(before.bound.K);
    expect(s.solution.Cl).toBeCloseTo(before.solution.Cl + 6, 6);
  });
});

describe('Düngung und Nitrat', () => {
  it('Prüfwert 3: 40 kg N/ha Überschuss bei 200 mm → 88,6 mg/L', () => {
    expect(nitrateMgL(40, 200)).toBeCloseTo(88.5, 0);
    expect(nitrateMgL(10, 0)).toBe(0);
  });

  it('Prüfwert 4: M(NO₃⁻)/M(N) = 4,43', () => {
    expect(NO3_PER_N).toBeCloseTo(4.427, 2);
  });

  it('Aufgabe 10: bei 250 mm höchstens 28 kg N/ha Überschuss', () => {
    expect(maxSurplus(250)).toBeCloseTo(28.2, 1);
    expect(nitrateMgL(maxSurplus(250), 250)).toBeCloseTo(NITRATE_LIMIT, 10);
  });

  it('Prüfwert 5: bedarfsgerecht 160 kg N → 9,20 t/ha, Überschuss 8 kg', () => {
    const h = harvest({ N: 160, P: 0, K: 0 });
    expect(h.limiting).toBe('N');
    expect(h.yield).toBeCloseTo(9.2, 1);
    expect(h.uptake).toBeCloseTo(211.7, 0);
    expect(h.surplus).toBeCloseTo(8.3, 0);
  });

  it('Prüfwert 6: Überdüngung 250 kg N → 9,72 t/ha, Überschuss 86 kg, Nitrat über dem Grenzwert', () => {
    const h = harvest({ N: 250, P: 0, K: 0 });
    expect(h.limiting).toBe('N');
    expect(h.yield).toBeCloseTo(9.72, 2);
    expect(h.surplus).toBeCloseTo(86.5, 0);
    expect(nitrateMgL(h.surplus, 200)).toBeGreaterThan(NITRATE_LIMIT);
  });

  it('Fehlvorstellung 1: mehr Dünger, kleiner Mehrertrag, großer Überschuss', () => {
    const a = harvest({ N: 160, P: 0, K: 0 });
    const b = harvest({ N: 250, P: 0, K: 0 });
    expect(b.yield - a.yield).toBeLessThan(0.6);
    expect(b.surplus - a.surplus).toBeGreaterThan(70);
  });

  it('Fehlvorstellung 2: auf ausgelaugtem Boden begrenzt Kalium, mehr Stickstoff hilft nicht', () => {
    const a = harvest({ N: 160, P: 60, K: 0 }, 'arm');
    const b = harvest({ N: 250, P: 60, K: 0 }, 'arm');
    expect(a.limiting).toBe('K');
    expect(b.yield).toBeCloseTo(a.yield, 10);
    expect(b.surplus).toBeGreaterThan(a.surplus);
    expect(harvest({ N: 160, P: 60, K: 200 }, 'arm').yield).toBeGreaterThan(a.yield + 1);
  });

  it('Ertrag nie über dem Höchstertrag, Faktoren steigen mit dem Dünger', () => {
    for (const n of [0, 100, 400]) expect(harvest({ N: n, P: 100, K: 300 }).yield).toBeLessThan(Y_MAX);
    expect(nutrientFactor('P', 50)).toBeGreaterThan(nutrientFactor('P', 0));
  });
});
