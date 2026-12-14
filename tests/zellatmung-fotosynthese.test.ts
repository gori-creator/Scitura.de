import { describe, expect, it } from 'vitest';
import { checkBalance, molarMass, parseEquation } from '../src/sim-core/chem';
import {
  ANIMAL_EXCHANGE,
  atomCount,
  balanced,
  bubbleRate,
  bubblesInWindow,
  cloudWord,
  CO2_EXHALED,
  CO2_ROOM,
  energySplit,
  gasVolume,
  GLUCOSE_DH,
  GLUCOSE_MOLAR_MASS,
  KJ_PER_GRAM,
  LIGHT_USE,
  limeCloud,
  MOVE_MAX,
  particleCount,
  plantExchange,
  REACTION,
  relativeLight,
  splintResult,
  SPLINT_MIN_ML,
  TUBE_ML,
  type ReactionId,
} from '../src/simulations/chemie/zellatmung-fotosynthese/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/zellatmung-fotosynthese/tasks';

const ids: ReactionId[] = ['foto', 'atmung'];

describe('Zellatmung und Fotosynthese: Gleichungen und Teilchen', () => {
  it('beide Gleichungen sind ausgeglichen (Atome und Ladung)', () => {
    for (const id of ids) {
      expect(balanced(id), id).toBe(true);
      expect(checkBalance(parseEquation(REACTION[id].equation)).balanced).toBe(true);
    }
  });

  it('Teilchen zählen: 6 CO₂ + 6 H₂O → 1 Traubenzucker + 6 O₂', () => {
    const f = REACTION.foto;
    expect(f.left.map((t) => `${t.n} ${t.s}`)).toEqual(['6 co2', '6 h2o']);
    expect(f.right.map((t) => `${t.n} ${t.s}`)).toEqual(['1 glc', '6 o2']);
    expect(particleCount(f.left)).toBe(12);
    expect(particleCount(f.right)).toBe(7);
  });

  it('Atome bleiben erhalten: C 6, H 12, O 18 auf beiden Seiten', () => {
    for (const id of ids) {
      const r = REACTION[id];
      for (const [el, n] of [['C', 6], ['H', 12], ['O', 18]] as const) {
        expect(atomCount(r.left, el)).toBe(n);
        expect(atomCount(r.right, el)).toBe(n);
      }
    }
  });

  it('Zellatmung ist die Umkehrung der Fotosynthese', () => {
    expect(REACTION.atmung.left).toEqual(REACTION.foto.right);
    expect(REACTION.atmung.right).toEqual(REACTION.foto.left);
  });
});

describe('Zellatmung und Fotosynthese: Gasaustausch', () => {
  it('Pflanze bei Licht gibt O₂ ab und nimmt CO₂ auf, im Dunkeln umgekehrt', () => {
    expect(plantExchange(true)).toEqual({ o2: 'out', co2: 'in' });
    expect(plantExchange(false)).toEqual({ o2: 'in', co2: 'out' });
  });

  it('Tier nimmt immer O₂ auf und gibt CO₂ ab (auch die Pflanze im Dunkeln wie das Tier)', () => {
    expect(ANIMAL_EXCHANGE).toEqual({ o2: 'in', co2: 'out' });
    expect(plantExchange(false)).toEqual(ANIMAL_EXCHANGE);
  });
});

describe('Zellatmung und Fotosynthese: Bläschenmodell', () => {
  it('Abstandsgesetz: doppelter Abstand, ein Viertel Licht', () => {
    expect(relativeLight(100, 20)).toBeCloseTo(1, 12);
    expect(relativeLight(100, 40)).toBeCloseTo(0.25, 12);
    expect(relativeLight(50, 20)).toBeCloseTo(0.5, 12);
  });

  it('von Hand gerechnete Werte: 40, 20, 53,3 und 0 Bläschen pro Minute', () => {
    expect(bubbleRate(100, 20)).toBeCloseTo(40, 9); // I = 1: 60 · 1/1,5
    expect(bubbleRate(100, 40)).toBeCloseTo(20, 9); // I = 0,25: 60 · 0,25/0,75
    expect(bubbleRate(100, 10)).toBeCloseTo(53.3333, 3); // I = 4: 60 · 4/4,5
    expect(bubbleRate(0, 20)).toBe(0);
    expect(bubbleRate(100, 20, true)).toBe(0);
  });

  it('mehr Licht gibt mehr Bläschen, aber mit Sättigung unter dem Höchstwert', () => {
    let last = -1;
    for (let d = 80; d >= 10; d -= 5) {
      const r = bubbleRate(100, d);
      expect(r).toBeGreaterThan(last);
      expect(r).toBeLessThan(60);
      last = r;
    }
    // Von 20 auf 10 cm vervierfacht sich das Licht, die Rate steigt aber nur um ein Drittel
    expect(bubbleRate(100, 10) / bubbleRate(100, 20)).toBeLessThan(1.4);
  });

  it('Gasmenge: 40 Bläschen pro Minute in 10 min sind 2 mL, höchstens das Reagenzglas', () => {
    expect(gasVolume(40, 10)).toBeCloseTo(2, 9);
    expect(gasVolume(0, 10)).toBe(0);
    expect(gasVolume(60, 20)).toBe(TUBE_ML);
    expect(gasVolume(60, 1000)).toBe(TUBE_ML);
  });

  it('Glimmspanprobe: bei Gas flammt der Span auf, ohne Licht oder Pflanze nicht', () => {
    expect(splintResult(gasVolume(bubbleRate(100, 20), 10))).toBe('flare');
    expect(splintResult(gasVolume(bubbleRate(0, 20), 10))).toBe('none');
    expect(splintResult(gasVolume(bubbleRate(100, 20, true), 10))).toBe('none');
    expect(splintResult(SPLINT_MIN_ML - 0.01)).toBe('nothing');
    expect(splintResult(SPLINT_MIN_ML)).toBe('flare');
  });

  it('Zählfenster: nach 30 s die Hälfte, nach 60 s alle Bläschen der Minute', () => {
    expect(bubblesInWindow(40, 30)).toBe(20);
    expect(bubblesInWindow(40, 60)).toBe(40);
    expect(bubblesInWindow(40, 0)).toBe(0);
    expect(bubblesInWindow(0, 30)).toBe(0);
  });
});

describe('Zellatmung und Fotosynthese: Energie', () => {
  it('molare Masse und Verbrennungsenthalpie von Traubenzucker', () => {
    expect(GLUCOSE_MOLAR_MASS).toBeCloseTo(180.156, 2);
    expect(molarMass('C6H12O6')).toBeCloseTo(180.156, 2);
    // 6 · (−393,5) + 6 · (−285,8) − (−1273,3) = −2802,5 (Atkins: −2803)
    expect(GLUCOSE_DH).toBeCloseTo(-2802.5, 6);
    expect(Math.abs(GLUCOSE_DH + 2803)).toBeLessThan(1);
  });

  it('Brennwert: etwa 15,6 kJ je g', () => {
    expect(KJ_PER_GRAM).toBeCloseTo(15.556, 2);
  });

  it('10 g Traubenzucker: 155,6 kJ, davon 25 % Bewegung = 38,9 kJ, Rest Wärme', () => {
    const e = energySplit(10, 25);
    expect(e.chem).toBeCloseTo(155.56, 1);
    expect(e.move).toBeCloseTo(38.89, 1);
    expect(e.heat).toBeCloseTo(116.67, 1);
    expect(e.move + e.heat).toBeCloseTo(e.chem, 9);
  });

  it('in Ruhe wird alles zu Wärme; der Bewegungsanteil ist auf 25 % begrenzt', () => {
    const rest = energySplit(10, 0);
    expect(rest.move).toBe(0);
    expect(rest.heat).toBeCloseTo(rest.chem, 9);
    expect(energySplit(10, 80).move).toBeCloseTo(energySplit(10, MOVE_MAX).move, 9);
  });

  it('Energieerhaltung beim Blatt: Licht = gespeichert + Wärme/ungenutzt', () => {
    const e = energySplit(10, 25);
    expect(e.chem / e.light).toBeCloseTo(LIGHT_USE, 12);
    expect(e.chem + e.leafLoss).toBeCloseTo(e.light, 9);
  });
});

describe('Zellatmung und Fotosynthese: Kalkwasser', () => {
  it('klar zu Beginn, Ausatemluft trübt viel schneller als Zimmerluft', () => {
    expect(limeCloud(0, CO2_EXHALED)).toBe(0);
    expect(limeCloud(20, CO2_EXHALED)).toBeGreaterThan(0.85);
    expect(limeCloud(60, CO2_ROOM)).toBeLessThan(0.1);
    expect(limeCloud(20, CO2_EXHALED)).toBeGreaterThan(10 * limeCloud(20, CO2_ROOM));
  });

  it('die Trübung wächst mit der Zeit und bleibt unter 1', () => {
    let last = -1;
    for (let t = 0; t <= 60; t += 5) {
      const c = limeCloud(t, CO2_EXHALED);
      expect(c).toBeGreaterThanOrEqual(last);
      expect(c).toBeLessThanOrEqual(1);
      last = c;
    }
  });

  it('Worte: klar, leicht trüb, trüb, milchig', () => {
    expect(cloudWord(0)).toBe('klar');
    expect(cloudWord(0.1)).toBe('leicht');
    expect(cloudWord(0.5)).toBe('truebe');
    expect(cloudWord(0.95)).toBe('milchig');
  });

  it('Ausatemluft hat 100-mal so viel CO₂ wie Zimmerluft (wie in „Luft“)', () => {
    expect(CO2_EXHALED / CO2_ROOM).toBeCloseTo(100, 9);
  });
});

describe('Zellatmung und Fotosynthese: Aufgaben', () => {
  it('jede Aufgabe ist lösbar und die falsche Antwort wird abgelehnt', () => {
    for (let n = 1; n <= 3 * TASK_COUNT; n++) {
      const t = makeTask(n);
      const right = t.options ? String(t.answer + 1) : String(t.answer);
      expect(checkTask(t, right), `Aufgabe ${n}`).toBe('ok');
      if (t.options) expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      else expect(checkTask(t, String(t.answer + 50))).toBe('wrong');
    }
  });

  it('6 Grundaufgaben, 4 erhöhte; zwei Sprachen vollständig', () => {
    const levels = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1).level);
    expect(levels.filter((l) => l === 'basic')).toHaveLength(6);
    expect(levels.filter((l) => l === 'advanced')).toHaveLength(4);
    for (let n = 1; n <= TASK_COUNT; n++) {
      const t = makeTask(n);
      expect(t.question.de.length).toBeGreaterThan(5);
      expect(t.question.en.length).toBeGreaterThan(5);
      expect(t.solution.de.length).toBeGreaterThan(5);
      expect(t.solution.en.length).toBeGreaterThan(5);
    }
  });

  it('Rechenaufgaben stimmen mit dem Modell überein', () => {
    const t8 = makeTask(8);
    expect(t8.options).toBeNull();
    expect(t8.answer).toBeGreaterThan(0);
    expect(t8.answer).toBeLessThan(60);
    const t9 = makeTask(9);
    expect(t9.answer).toBeGreaterThan(0);
    const t10 = makeTask(10);
    expect([75, 100, 125]).toContain(Math.round(t10.answer));
    const t7 = makeTask(7);
    expect(t7.answer % 6).toBe(0);
  });

  it('Auswahlaufgaben haben vier Antworten, die richtige liegt dazwischen', () => {
    for (let n = 1; n <= 6; n++) {
      const t = makeTask(n);
      expect(t.options).toHaveLength(4);
      expect(t.answer).toBeGreaterThanOrEqual(0);
      expect(t.answer).toBeLessThan(4);
    }
  });

  it('Aufgaben sind reproduzierbar', () => {
    expect(makeTask(17)).toEqual(makeTask(17));
  });
});
