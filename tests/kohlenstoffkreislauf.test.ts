import { describe, expect, it } from 'vitest';
import {
  airborne,
  carbonateRel,
  checkTask,
  emission,
  FLUXES,
  oceanPH,
  run,
  SCENARIOS,
  TASK_KINDS,
  taskFor,
} from '../src/simulations/chemie/kohlenstoffkreislauf/model';

const at = (s: (typeof SCENARIOS)[number], y: number) => run(s)[y - 1850]!;

describe('Kohlenstoffkreislauf: Modell', () => {
  it('trifft die Messreihe ungefähr (Mauna Loa, Erwärmung)', () => {
    expect(at('weiter', 1960).ppm).toBeGreaterThan(310);
    expect(at('weiter', 1960).ppm).toBeLessThan(330);
    expect(at('weiter', 2020).ppm).toBeGreaterThan(400);
    expect(at('weiter', 2020).ppm).toBeLessThan(420);
    expect(at('weiter', 2020).dT).toBeGreaterThan(0.9);
    expect(at('weiter', 2020).dT).toBeLessThan(1.3);
  });

  it('Antwortfunktion: Puls klingt ab, Rest bleibt', () => {
    expect(airborne(0)).toBeCloseTo(1, 2);
    expect(airborne(100)).toBeLessThan(0.5);
    expect(airborne(1000)).toBeGreaterThan(0.2);
  });

  it('Szenarien sind geordnet', () => {
    const v = SCENARIOS.map((s) => at(s, 2100));
    for (let i = 1; i < v.length; i++) {
      expect(v[i]!.ppm).toBeLessThan(v[i - 1]!.ppm);
      expect(v[i]!.dT).toBeLessThanOrEqual(v[i - 1]!.dT);
    }
    expect(emission('null', 2050)).toBeCloseTo(0, 6);
  });

  it('netto null: CO₂ sinkt, Erwärmung bleibt etwa stehen', () => {
    expect(at('null', 2100).ppm).toBeLessThan(at('null', 2050).ppm);
    expect(Math.abs(at('null', 2100).dT - at('null', 2050).dT)).toBeLessThan(0.1);
  });

  it('Versauerung', () => {
    expect(oceanPH(280)).toBeCloseTo(8.18, 6);
    expect(oceanPH(560)).toBeCloseTo(7.9, 6);
    expect(carbonateRel(420)).toBeLessThan(1);
    expect(carbonateRel(280)).toBe(1);
  });

  it('natürliche Flüsse fast ausgeglichen', () => {
    const net = (id: string) => FLUXES.filter((f) => !f.human).reduce((s, f) => s + (f.to === id ? f.gt : 0) - (f.from === id ? f.gt : 0), 0);
    expect(Math.abs(net('atm'))).toBeLessThanOrEqual(3);
  });

  it('natürliche Flüsse: jeder Speicher mit Zu- und Abfluss ist fast ausgeglichen (auch das Oberflächenwasser)', () => {
    const net = (id: string) => FLUXES.filter((f) => !f.human).reduce((s, f) => s + (f.to === id ? f.gt : 0) - (f.from === id ? f.gt : 0), 0);
    for (const id of ['atm', 'pflanzen', 'boden', 'ozean', 'tiefsee']) expect(Math.abs(net(id))).toBeLessThanOrEqual(3);
    // Rückfluss Tiefsee → Oberflächenwasser ist vorhanden
    expect(FLUXES.some((f) => f.from === 'tiefsee' && f.to === 'ozean' && !f.human)).toBe(true);
    // Summe über alle Speicher: Kohlenstoff geht nicht verloren
    expect(['atm', 'pflanzen', 'boden', 'ozean', 'tiefsee', 'fossil'].reduce((s, id) => s + net(id), 0)).toBeCloseTo(0, 9);
  });
});

describe('Kohlenstoffkreislauf: Aufgaben', () => {
  it('alle Aufgabenarten kommen vor und sind lösbar', () => {
    const kinds = new Set<string>();
    for (let n = 1; n <= 48; n++) {
      const t = taskFor(n);
      kinds.add(t.kind);
      if (t.choices) expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      expect(checkTask(t, String(t.answer + 50 + 3 * t.tol))).toBe(false);
    }
    expect(kinds.size).toBe(TASK_KINDS.length);
    expect(checkTask(taskFor(1), '')).toBeNull();
  });
});
