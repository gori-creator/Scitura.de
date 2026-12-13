import { describe, expect, it } from 'vitest';
import {
  AIR,
  AIR_DENSITY,
  AIR_SIMPLE,
  airMass,
  breath,
  BUBBLE_UPTAKE,
  burnTime,
  CANDLE_CO2,
  CANDLE_LIMIT,
  CANDLE_RATE,
  candleAir,
  candleAt,
  co2Absorbed,
  EXHALED,
  GAS,
  GASES,
  gasPassed,
  glow,
  isGas,
  isRoom,
  JAR_L,
  jarLime,
  LIME_CAPACITY,
  LIME_END,
  LIME_T,
  LIME_VISIBLE,
  limeAt,
  limeLevel,
  limeMethod,
  milkiness,
  MYSTERY,
  mysteryGas,
  particleCounts,
  particlesPerCo2,
  PARTS,
  partVolume,
  ROOM,
  ROOMS,
  signature,
  splint,
  SPLINT_FLARE,
  SPLINT_GLOW,
  SPLINT_OUT,
  timeToCloudy,
  type Mix,
} from '../src/simulations/chemie/luft/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/luft/tasks';

const sum = (m: Mix) => PARTS.reduce((s, p) => s + m[p], 0);

describe('luft: Zusammensetzung', () => {
  it('trockene Luft ergibt 100 %', () => {
    expect(sum(AIR)).toBeCloseTo(100, 6);
    expect(sum(AIR_SIMPLE)).toBeCloseTo(100.04, 6);
    expect(sum(EXHALED)).toBeCloseTo(100, 6);
  });

  it('Stickstoff ist der größte Teil, etwa vier Fünftel', () => {
    expect(AIR.n2).toBeGreaterThan(AIR.o2 * 3.5);
    expect(AIR.n2 / 100).toBeCloseTo(0.8, 1);
    expect(AIR.o2 / 100).toBeCloseTo(0.2, 1);
  });

  it('Kohlenstoffdioxid: rund 420 ppm', () => {
    expect(AIR.co2 * 10000).toBeCloseTo(400, -2);
    expect(particlesPerCo2()).toBe(2500);
  });

  it('Prüfwert 1: Sauerstoff und Stickstoff in 5 L Luft', () => {
    expect(partVolume('o2', 5)).toBeCloseTo(1.0475, 4);
    expect(partVolume('n2', 5)).toBeCloseTo(3.904, 3);
    expect(partVolume('o2', 5, true)).toBeCloseTo(1.05, 6);
  });

  it('100 Teilchen: 78 / 21 / 1 / 0', () => {
    const c = particleCounts(100);
    expect(c).toEqual({ n2: 78, o2: 21, ar: 1, co2: 0 });
  });

  it('2500 Teilchen: genau ein Kohlenstoffdioxid', () => {
    const c = particleCounts(2500);
    expect(c.co2).toBe(1);
    expect(c.n2 + c.o2 + c.ar + c.co2).toBe(2500);
    expect(c.n2).toBe(1952);
  });

  it('Prüfwert 3: 500 Teilchen enthalten 390 Stickstoff (einfache Werte)', () => {
    expect(particleCounts(500, AIR_SIMPLE).n2).toBe(390);
  });

  it('Teilchenzahlen summieren sich immer', () => {
    for (const n of [1, 7, 20, 99, 100, 333, 1000]) for (const g of GASES) {
      const c = particleCounts(n, GAS[g].mix);
      expect(c.n2 + c.o2 + c.ar + c.co2).toBe(n);
    }
  });

  it('Prüfwert 6: Masse der Luft im Klassenzimmer', () => {
    expect(ROOM.klasse.litres).toBe(8 * 6 * 3 * 1000);
    expect(airMass(ROOM.klasse.litres) / 1000).toBeCloseTo(172.8, 6);
    expect(AIR_DENSITY).toBe(1.2);
    expect(airMass(1)).toBeCloseTo(1.2, 9);
  });

  it('Räume sind nach Größe geordnet', () => {
    for (let i = 1; i < ROOMS.length; i++) expect(ROOM[ROOMS[i]!].litres).toBeGreaterThan(ROOM[ROOMS[i - 1]!].litres);
    expect(isRoom('glas')).toBe(true);
    expect(isRoom('turnhalle')).toBe(false);
  });
});

describe('luft: Kerze unter dem Glas', () => {
  it('Prüfwert 2: Brenndauer 1 L und 2 L', () => {
    expect(burnTime(1)).toBeCloseTo(14.85, 2);
    expect(burnTime(2)).toBeCloseTo(29.7, 2);
    expect(burnTime(0.5)).toBeCloseTo(7.425, 3);
  });

  it('Brenndauer wächst proportional zum Volumen', () => {
    for (const v of [0.25, 1, 3, 5]) expect(burnTime(2 * v) / burnTime(v)).toBeCloseTo(2, 9);
    expect(burnTime(0)).toBe(0);
  });

  it('Sauerstoff sinkt bis 16 % und bleibt dort', () => {
    const end = burnTime(1);
    expect(candleAt(1, 0).o2).toBeCloseTo(AIR.o2, 9);
    expect(candleAt(1, end / 2).o2).toBeCloseTo((AIR.o2 + CANDLE_LIMIT) / 2, 6);
    expect(candleAt(1, end).o2).toBeCloseTo(CANDLE_LIMIT, 6);
    expect(candleAt(1, end * 3).o2).toBeCloseTo(CANDLE_LIMIT, 6);
    expect(candleAt(1, end * 0.99).burning).toBe(true);
    expect(candleAt(1, end).burning).toBe(false);
    expect(candleAt(1, end).flame).toBe(0);
  });

  it('Verbrauch: 0,2 L Sauerstoff pro Minute', () => {
    expect(candleAt(5, 30).usedL).toBeCloseTo((CANDLE_RATE * 30) / 60, 9);
  });

  it('Prüfwert 7: Kerzenluft enthält etwa 3,5 % Kohlenstoffdioxid', () => {
    const m = candleAir();
    expect(m.o2).toBe(CANDLE_LIMIT);
    expect(m.co2).toBeCloseTo(0.04 + 4.95 * CANDLE_CO2, 6);
    expect(m.co2).toBeCloseTo(3.505, 3);
    expect(candleAt(2, burnTime(2)).co2).toBeCloseTo(m.co2, 6);
  });

  it('Flamme wird zum Ende hin kleiner, aber nicht null, solange sie brennt', () => {
    const end = burnTime(1);
    const f0 = candleAt(1, 0).flame;
    const f1 = candleAt(1, end * 0.97).flame;
    expect(f0).toBe(1);
    expect(f1).toBeLessThan(f0);
    expect(f1).toBeGreaterThanOrEqual(0.25);
  });
});

describe('luft: Glimmspanprobe', () => {
  it('Grenzen des Modells', () => {
    expect(splint(100)).toBe('auf');
    expect(splint(SPLINT_FLARE)).toBe('auf');
    expect(splint(SPLINT_FLARE - 0.1)).toBe('glimmt');
    expect(splint(SPLINT_GLOW)).toBe('glimmt');
    expect(splint(SPLINT_GLOW - 0.1)).toBe('schwach');
    expect(splint(SPLINT_OUT)).toBe('schwach');
    expect(splint(SPLINT_OUT - 0.1)).toBe('aus');
    expect(splint(0)).toBe('aus');
  });

  it('Ergebnisse für die Gase', () => {
    expect(splint(GAS.sauerstoff.mix.o2)).toBe('auf');
    expect(splint(GAS.luft.mix.o2)).toBe('glimmt');
    expect(splint(GAS.ausatem.mix.o2)).toBe('schwach');
    expect(splint(GAS.kerzenluft.mix.o2)).toBe('schwach');
    expect(splint(GAS.stickstoff.mix.o2)).toBe('aus');
    expect(splint(GAS.co2.mix.o2)).toBe('aus');
  });

  it('Glut wird mit mehr Sauerstoff heller', () => {
    expect(glow(10)).toBe(0);
    expect(glow(21)).toBeGreaterThan(glow(16));
    expect(glow(100)).toBe(1);
  });
});

describe('luft: Kalkwasser', () => {
  it('Methoden: Pusten, Pumpen, Schütteln', () => {
    expect(limeMethod('ausatem')).toBe('atem');
    expect(limeMethod('luft')).toBe('pumpe');
    expect(limeMethod('co2')).toBe('zylinder');
    expect(limeMethod('kerzenluft')).toBe('zylinder');
  });

  it('Gasmenge: Durchfluss und Zylinder', () => {
    expect(gasPassed('ausatem', 10)).toBeCloseTo(2.5, 9);
    expect(gasPassed('luft', 60)).toBeCloseTo(30, 9);
    expect(gasPassed('co2', 100)).toBeCloseTo(JAR_L, 9);
  });

  it('Prüfwert: Zimmerluft 60 s pumpen löst 3 mL Kohlenstoffdioxid', () => {
    expect(co2Absorbed('luft', 60)).toBeCloseTo(30 * 1000 * 0.0004 * BUBBLE_UPTAKE, 9);
    expect(co2Absorbed('luft', 60)).toBeCloseTo(3, 9);
    expect(limeLevel(limeAt('luft', 60))).toBe(1);
  });

  it('Ausatemluft trübt schnell, Zimmerluft erst nach fast einer Minute', () => {
    const ta = timeToCloudy('ausatem')!;
    const tl = timeToCloudy('luft')!;
    expect(ta).toBeGreaterThan(0.5);
    expect(ta).toBeLessThan(2);
    expect(tl).toBeGreaterThan(45);
    expect(tl).toBeLessThan(LIME_END.pumpe);
    expect(timeToCloudy('sauerstoff')).toBeNull();
    expect(timeToCloudy('stickstoff')).toBeNull();
  });

  it('Trübung wächst mit der Menge und ist begrenzt', () => {
    expect(milkiness(0)).toBe(0);
    expect(milkiness(10)).toBeLessThan(milkiness(20));
    expect(milkiness(LIME_CAPACITY)).toBeCloseTo(1 - Math.exp(-3), 9);
    expect(milkiness(LIME_CAPACITY * 4)).toBeCloseTo(milkiness(LIME_CAPACITY), 9);
  });

  it('vertieft: sehr viel Kohlenstoffdioxid macht wieder klar', () => {
    expect(milkiness(LIME_CAPACITY * 2, true)).toBeCloseTo(0, 9);
    expect(milkiness(LIME_CAPACITY * 1.5, true)).toBeLessThan(milkiness(LIME_CAPACITY, true));
    // nur beim Pusten
    expect(limeLevel(limeAt('ausatem', LIME_T, true))).toBe(0);
    expect(limeLevel(limeAt('ausatem', LIME_T, false))).toBe(3);
    expect(limeAt('co2', 5, true)).toBeCloseTo(limeAt('co2', 5, false), 9);
  });

  it('Ergebnis nach der Ablesezeit', () => {
    expect(limeLevel(limeAt('ausatem', LIME_END.atem))).toBe(3);
    expect(limeLevel(limeAt('co2', LIME_END.zylinder))).toBe(3);
    expect(limeLevel(limeAt('sauerstoff', LIME_END.zylinder))).toBe(0);
    expect(limeLevel(limeAt('stickstoff', LIME_END.zylinder))).toBe(0);
    expect(limeLevel(limeAt('kerzenluft', LIME_END.zylinder))).toBeGreaterThan(0);
    expect(LIME_VISIBLE).toBeGreaterThan(0);
  });

  it('Zylinder (Detektiv)', () => {
    expect(jarLime('luft')).toBe(0);
    expect(jarLime('ausatem')).toBeGreaterThan(0);
    expect(jarLime('co2')).toBe(3);
  });
});

describe('luft: Atmen', () => {
  it('Prüfwerte 4 und 5', () => {
    const b = breath(15, 0.5);
    expect(b.airPerMin).toBeCloseTo(7.5, 9);
    expect(b.o2PerBreathML).toBeCloseTo(25, 9);
    expect(b.o2PerMin).toBeCloseTo(0.375, 9);
    expect(b.co2PerMin).toBeCloseTo(0.3, 9);
  });

  it('Ausatemluft enthält noch viel Sauerstoff', () => {
    expect(EXHALED.o2).toBeGreaterThan(EXHALED.co2 * 3);
    expect(EXHALED.co2 / AIR.co2).toBeCloseTo(100, 6);
  });
});

describe('luft: Gas-Detektiv', () => {
  it('alle unbekannten Gase lassen sich mit beiden Proben unterscheiden', () => {
    const sigs = MYSTERY.map(signature);
    expect(new Set(sigs).size).toBe(MYSTERY.length);
  });

  it('Stickstoff und Kohlenstoffdioxid unterscheidet erst das Kalkwasser', () => {
    expect(signature('stickstoff').split('|')[0]).toBe(signature('co2').split('|')[0]);
    expect(signature('stickstoff')).not.toBe(signature('co2'));
  });

  it('Nummern liefern bekannte Gase, Nachbarn verschieden', () => {
    for (let n = 1; n <= 60; n++) {
      expect(MYSTERY).toContain(mysteryGas(n));
      expect(mysteryGas(n)).not.toBe(mysteryGas(n + 1));
    }
    const seen = new Set(Array.from({ length: 10 }, (_, i) => mysteryGas(i + 1)));
    expect(seen.size).toBe(MYSTERY.length);
  });

  it('Gase und Prüfung', () => {
    expect(isGas('luft')).toBe(true);
    expect(isGas('helium')).toBe(false);
    for (const g of GASES) {
      // Kerzenluft: der Rest bis 100 % ist Wasserdampf aus der Flamme
      expect(sum(GAS[g].mix)).toBeGreaterThan(g === 'kerzenluft' ? 98 : 99.9);
      expect(sum(GAS[g].mix)).toBeLessThan(100.1);
    }
  });
});

describe('luft: Aufgaben', () => {
  it('zwölf Arten, sechs grundlegend und sechs erhöht', () => {
    expect(TASK_COUNT).toBe(12);
    for (let n = 1; n <= 12; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(n);
      expect(t.level).toBe(n <= 6 ? 'basic' : 'advanced');
    }
  });

  it('jede Aufgabe ist mit ihrer Lösung richtig', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      const ans = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, ans)).toBe('ok');
      expect(t.question.de.length).toBeGreaterThan(10);
      expect(t.question.en.length).toBeGreaterThan(10);
      expect(t.solution.de).not.toMatch(/NaN|undefined/);
      expect(t.solution.en).not.toMatch(/NaN|undefined/);
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
      }
    }
  });

  it('Auswahl: falsche Nummer ist falsch, Unsinn ungültig', () => {
    const t = makeTask(1);
    const wrong = ((t.answer + 1) % t.options!.length) + 1;
    expect(checkTask(t, String(wrong))).toBe('wrong');
    expect(checkTask(t, '9')).toBe('invalid');
    expect(checkTask(t, 'abc')).toBe('invalid');
    expect(checkTask(t, '')).toBe('invalid');
  });

  it('Rechenaufgaben mit Einheit und Komma', () => {
    const t7 = makeTask(7);
    expect(checkTask(t7, `${String(t7.answer).replace('.', ',')} L`)).toBe('ok');
    const t8 = makeTask(8);
    expect(checkTask(t8, `${(t8.answer + 5).toFixed(1)}`)).toBe('wrong');
    const t12 = makeTask(12);
    expect(checkTask(t12, `${Math.round(t12.answer)} kg`)).toBe('ok');
  });

  it('Aufgabe 8 nutzt dieselbe Brenndauer wie die Ansicht', () => {
    for (let n = 8; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.unit).toBe('s');
      expect([0.5, 1, 1.5, 2, 3].some((v) => Math.abs(burnTime(v) - t.answer) < 1e-9)).toBe(true);
    }
  });

  it('Aufgabe 12: Masse der Luft passt zu 1,2 g/L', () => {
    for (let n = 12; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.unit).toBe('kg');
      expect(t.answer).toBeGreaterThan(100);
      expect(t.answer).toBeLessThan(400);
    }
  });
});
