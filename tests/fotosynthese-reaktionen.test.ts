import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { absorb, action, ATP_PER_CO2, calvinBalance, CYCLE, lightBalance, markedIn, o2Mass, OXYGEN_FLOW, perGlucose, RF, uptake, waterPerGram } from '../src/simulations/biologie/fotosynthese-reaktionen/model';
import { KINDS, makeTask } from '../src/simulations/biologie/fotosynthese-reaktionen/tasks';

describe('fotosynthese-reaktionen: Lichtreaktionen', () => {
  it('je O₂: 2 H₂O, 4 Elektronen, 8 Lichtquanten, 2 NADPH, 12 H⁺', () => {
    expect(lightBalance(2)).toMatchObject({ o2: 1, water: 2, electrons: 4, photons: 8, nadph: 2, hWater: 4, hPump: 8 });
  });
  it('liefert allein zu wenig ATP für den Calvin-Zyklus (unter 3 ATP je 2 NADPH)', () => {
    const b = lightBalance(2);
    expect(b.atp).toBeGreaterThan(2);
    expect(b.atp / b.nadph).toBeLessThan(ATP_PER_CO2.c3 / 2);
  });
  it('bleibt ohne Licht und mit Hemmstoff stehen', () => {
    for (const b of [lightBalance(4, false), lightBalance(4, true, true)]) expect(Object.values(b).every((x) => x === 0)).toBe(true);
  });
});

describe('fotosynthese-reaktionen: Calvin-Zyklus', () => {
  it('3 Umdrehungen: 3 CO₂, 9 ATP, 6 NADPH, ein G3P', () => {
    expect(calvinBalance(3)).toMatchObject({ co2: 3, atp: 9, atpReduce: 6, atpRegen: 3, nadph: 6, g3p: 1, waiting: 0 });
  });
  it('je Glucose 6 CO₂, 18 ATP, 12 NADPH und 2 G3P', () => {
    expect(perGlucose()).toMatchObject({ co2: 6, atp: 18, nadph: 12, g3p: 2 });
  });
  it('die C-Atome gehen in jedem Abschnitt und nach jeder Zahl von Umdrehungen auf', () => {
    const c = (x: { count: number; c: number }) => x.count * x.c;
    expect(c(CYCLE.rubp) + c(CYCLE.co2)).toBe(c(CYCLE.pga));
    expect(c(CYCLE.pga)).toBe(c(CYCLE.g3p));
    expect(c(CYCLE.out) + c(CYCLE.back)).toBe(c(CYCLE.g3p));
    expect(c(CYCLE.back)).toBe(c(CYCLE.rubp));
    for (let n = 0; n <= 12; n++) {
      const b = calvinBalance(n);
      expect(b.co2).toBe(3 * b.g3p + b.waiting);
    }
    expect(calvinBalance(6, false)).toMatchObject({ co2: 0, atp: 0, nadph: 0, g3p: 0 });
  });
});

describe('fotosynthese-reaktionen: Sauerstoff, Farbstoffe, C4', () => {
  it('markierter Sauerstoff: aus Wasser ins Gas, aus CO₂ nicht', () => {
    expect(markedIn('wasser', 'o2')).toBe(12);
    expect(markedIn('co2', 'o2')).toBe(0);
    expect(markedIn('co2', 'zucker') + markedIn('co2', 'neuwasser')).toBe(12);
    expect(o2Mass('wasser')).toBe(36);
    expect(o2Mass('co2')).toBe(32);
    // 6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O
    expect(OXYGEN_FLOW.reduce((s, f) => s + f.atoms, 0)).toBe(6 * 2 + 12);
  });
  it('Grün wird am schwächsten absorbiert, wirkt aber ein wenig', () => {
    const total = (nm: number) => absorb('a', nm) + absorb('b', nm) + absorb('car', nm);
    expect(total(550)).toBeLessThan(0.1);
    for (const nm of [430, 453, 662]) expect(total(nm)).toBeGreaterThan(0.7);
    expect(action(550)).toBeGreaterThan(0);
    expect(action(550)).toBeLessThan(0.25);
    expect(action(440)).toBeGreaterThan(0.8);
    for (let nm = 400; nm <= 700; nm++) expect(action(nm)).toBeLessThanOrEqual(1);
  });
  it('Chromatografie von oben: Carotin, Chlorophyll a, Chlorophyll b', () => {
    expect(RF.carotin).toBeGreaterThan(RF.chla);
    expect(RF.chla).toBeGreaterThan(RF.chlb);
  });
  it('C3 hat das Optimum bei 25 °C, C4 bei 35 °C; Wasser in den Richtwertbereichen', () => {
    for (const [p, best] of [['c3', 25], ['c4', 35]] as const)
      for (let t = 10; t <= 45; t++) expect(uptake(p, t, 80)).toBeLessThanOrEqual(uptake(p, best, 80));
    expect(uptake('c3', 18, 80)).toBeGreaterThan(uptake('c4', 18, 80));
    expect(uptake('c4', 38, 30)).toBeGreaterThan(2 * uptake('c3', 38, 30));
    expect(uptake('c4', 30, 0)).toBe(0);
    for (let t = 10; t <= 45; t += 5)
      for (let o = 5; o <= 100; o += 5) {
        const w3 = waterPerGram('c3', t, o)!;
        const w4 = waterPerGram('c4', t, o)!;
        expect(w3).toBeGreaterThanOrEqual(450);
        expect(w3).toBeLessThanOrEqual(900);
        expect(w4).toBeGreaterThanOrEqual(250);
        expect(w4).toBeLessThanOrEqual(350);
      }
    expect(waterPerGram('c4', 30, 0)).toBeNull();
  });
});

describe('fotosynthese-reaktionen: Aufgaben', () => {
  it('haben mindestens 12 Arten auf zwei Niveaus', () => {
    expect(new Set([...KINDS.grund, ...KINDS.erhoeht]).size).toBeGreaterThanOrEqual(12);
  });
  it('sind eindeutig, lösbar und in beiden Sprachen gleich aufgebaut', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 140; n++) {
        const t = makeTask(n, level);
        expect(t).toEqual(makeTask(n, level));
        expect(t.kind).toBe(KINDS[level][(n - 1) % KINDS[level].length]);
        expect(checkAnswer(t, String(t.answer).replace('.', ','))).toBe(true);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
          expect(t.choices.length).toBeGreaterThanOrEqual(3);
          expect(checkAnswer(t, String((t.answer % t.choices.length) + 1))).toBe(false);
        } else {
          expect(checkAnswer(t, `${t.answer + t.tol + 1}`)).toBe(false);
          const nums = (s: string) => (s.match(/\d+/g) ?? []).sort();
          expect(nums(t.question.de)).toEqual(nums(t.question.en));
        }
      }
  });
  it('rechnen richtig', () => {
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n, 'erhoeht');
      const d = t.data as Record<string, number>;
      if (t.kind === 'atp') expect(t.answer).toBe(d.g! * (d.nadph ? 12 : 18));
      if (t.kind === 'umlauf') expect(t.answer).toBe(d.n! / 3);
      if (t.kind === 'wasser') expect(t.answer).toBe(2 * d.o!);
      if (t.kind === 'quanten') expect(t.answer).toBe(d.photons! / 4);
      if (t.kind === 'c4') expect(t.answer).toBe(2 * d.n!);
    }
  });
});
