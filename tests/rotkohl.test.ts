import { describe, expect, it } from 'vitest';
import {
  ACID_MMOL_PER_ML,
  acidRatio,
  cabbageHue,
  CABBAGE_STOPS,
  detCase,
  detScore,
  detText,
  dilutedPH,
  dropsAt,
  dropStrength,
  DROPS_FULL,
  extractAt,
  firstMlFor,
  fizzing,
  gasMl,
  hueMix,
  isKind,
  isSample,
  kindOf,
  mixPH,
  natronMmol,
  NATRON_PER_ML,
  NEUTRAL_HIGH,
  NEUTRAL_LOW,
  parseDet,
  parseRow,
  parseTested,
  PH_EQUIV,
  ROW,
  ROW_START,
  rowCorrect,
  rowSolved,
  rowText,
  RUN_T,
  SAFT,
  SAFT_RIGHT,
  SAFT_STEPS,
  SAMPLE,
  SAMPLES,
  sampleKind,
  stripHue,
  stripNumber,
  swapRow,
  testedText,
  VINEGAR_MAX,
  vinegarToUseUp,
  waterFor,
} from '../src/simulations/chemie/rotkohl/model';
import { checkTask, GAS_PER_ML, makeTask, MODEL_GAS_PER_ML, MODEL_NATRON_PER_ML, NATRON_PER_ML_TASK, TASK_COUNT } from '../src/simulations/chemie/rotkohl/tasks';
import { MIX_DONE } from '../src/simulations/chemie/rotkohl/scene-mischen';

/** Prüfwerte aus docs/chemie/steckbriefe/rotkohl.md (von Hand gerechnet) */
describe('Prüfwerte', () => {
  it('1: Zitronensaft (2,4) macht Rotkohlsaft rot: sauer', () => {
    expect(SAMPLE.zitrone.pH).toBe(2.4);
    const m = hueMix(CABBAGE_STOPS, 2.4);
    expect(m.a).toBe('red');
    expect(m.b).toBe('pink');
    expect(m.t).toBeCloseTo(0.2, 6);
    expect(cabbageHue(2.4)).toBe('red');
    expect(sampleKind('zitrone')).toBe('sauer');
  });

  it('2: Seifenlösung (10) macht Rotkohlsaft grün: alkalisch', () => {
    const m = hueMix(CABBAGE_STOPS, 10);
    expect(m.a).toBe('blue');
    expect(m.b).toBe('green');
    expect(m.t).toBeCloseTo(0.75, 6);
    expect(cabbageHue(10)).toBe('green');
    expect(sampleKind('seife')).toBe('alkalisch');
  });

  it('3: Essig verdünnt 1 : 10 hat 3,3, 1 : 100 hat 3,8 – immer noch sauer', () => {
    expect(dilutedPH('essig', 1)).toBeCloseTo(3.3, 6);
    expect(dilutedPH('essig', 2)).toBeCloseTo(3.8, 6);
    expect(kindOf(dilutedPH('essig', 2))).toBe('sauer');
    expect(cabbageHue(3.8)).toBe('pink');
  });

  it('4: Hälfte des Essigs (14,3 mL): Zahl 6,85, violett', () => {
    expect(natronMmol()).toBeCloseTo(23.81, 2);
    expect(ACID_MMOL_PER_ML).toBeCloseTo(0.833, 3);
    expect(acidRatio(14.3)).toBeCloseTo(0.5, 2);
    // 11,9 mmol Natron in 114,3 mL = 104 mmol/L; gesättigt 33 mmol/L CO₂
    expect(mixPH(14.3)).toBeCloseTo(6.35 + Math.log10(104.2 / 33), 2);
    expect(mixPH(14.3)).toBeCloseTo(6.85, 2);
    expect(cabbageHue(mixPH(14.3))).toBe('violet');
  });

  it('5: 28,6 mL Essig brauchen das Natron auf; mit 57,1 mL Zahl 4,76, pink', () => {
    expect(vinegarToUseUp()).toBeCloseTo(28.6, 1);
    expect(fizzing(28)).toBe(true);
    expect(fizzing(28.7)).toBe(false);
    expect(mixPH(vinegarToUseUp())).toBeCloseTo(PH_EQUIV, 6);
    expect(acidRatio(57.19)).toBeCloseTo(2, 2);
    expect(mixPH(57.19)).toBeCloseTo(4.76, 2);
    expect(cabbageHue(mixPH(57.19))).toBe('pink');
  });

  it('6: 10 mL Saft auf 1 : 10 brauchen 90 mL Wasser', () => {
    expect(waterFor(10)).toBe(90);
    expect(waterFor(10, 2)).toBe(990);
  });
});

describe('Farben', () => {
  it('Rotkohlsaft geht von rot über violett nach gelb', () => {
    expect(cabbageHue(1)).toBe('red');
    expect(cabbageHue(4)).toBe('pink');
    expect(cabbageHue(7)).toBe('violet');
    expect(cabbageHue(8.5)).toBe('blue');
    expect(cabbageHue(10.5)).toBe('green');
    expect(cabbageHue(14)).toBe('yellow');
  });

  it('violett genau im neutralen Bereich', () => {
    for (let p = NEUTRAL_LOW; p <= NEUTRAL_HIGH; p += 0.25) expect(cabbageHue(p)).toBe('violet');
  });

  it('Teststreifen: rot sauer, grün neutral, blau alkalisch', () => {
    expect(stripHue(1)).toBe('red');
    expect(stripHue(7)).toBe('green');
    expect(stripHue(9.5)).toBe('blue');
    expect(stripNumber(2.4)).toBe(2);
    expect(stripNumber(8.3)).toBe(8);
    expect(stripNumber(-3)).toBe(0);
    expect(stripNumber(20)).toBe(14);
  });

  it('Mischanteil bleibt zwischen 0 und 1', () => {
    for (let p = -1; p <= 15; p += 0.1) {
      const m = hueMix(CABBAGE_STOPS, p);
      expect(m.t).toBeGreaterThanOrEqual(0);
      expect(m.t).toBeLessThanOrEqual(1);
    }
  });

  it('Kräftigkeit wächst mit den Tropfen', () => {
    expect(dropStrength(0)).toBe(0);
    expect(dropStrength(DROPS_FULL)).toBe(1);
    expect(dropStrength(DROPS_FULL * 2)).toBe(1);
    expect(dropsAt(0)).toBe(0);
    expect(dropsAt(RUN_T)).toBe(DROPS_FULL);
    let last = 0;
    for (let t = 0; t <= RUN_T; t += 0.1) {
      const d = dropsAt(t);
      expect(d).toBeGreaterThanOrEqual(last);
      last = d;
    }
  });
});

describe('Haushaltsstoffe', () => {
  it('zehn Stoffe, drei Gruppen', () => {
    expect(SAMPLES).toHaveLength(10);
    const k = SAMPLES.map(sampleKind);
    expect(k.filter((x) => x === 'sauer')).toHaveLength(3);
    expect(k.filter((x) => x === 'neutral')).toHaveLength(3);
    expect(k.filter((x) => x === 'alkalisch')).toHaveLength(4);
  });

  it('nach der Zahl geordnet', () => {
    const p = SAMPLES.map((id) => SAMPLE[id].pH);
    expect(p).toEqual([...p].sort((a, b) => a - b));
  });

  it('Kalkwasser nur durch die Lehrkraft, Reiniger mit Warnung', () => {
    expect(SAMPLE.kalk.teacher).toBe(true);
    expect(SAMPLE.kalk.hazard).not.toBeNull();
    expect(SAMPLE.reiniger.hazard).not.toBeNull();
    expect(SAMPLES.filter((id) => SAMPLE[id].teacher)).toEqual(['kalk']);
  });

  it('Bilder aus Runde 18 für die Haushaltsstoffe', () => {
    expect(SAMPLE.zitrone.image).toBe('zitronensaft');
    expect(SAMPLE.essig.image).toBe('essig');
    expect(SAMPLE.natron.image).toBe('natron');
    expect(SAMPLE.seife.image).toBe('fluessigseife');
    expect(SAMPLE.reiniger.image).toBe('salmiakreiniger');
  });

  it('Texte zweisprachig, ohne Formeln', () => {
    for (const id of SAMPLES) {
      const s = SAMPLE[id];
      for (const t of [s.name, s.short, s.where, s.explain]) {
        expect(t.de.length).toBeGreaterThan(1);
        expect(t.en.length).toBeGreaterThan(1);
        expect(t.de).not.toMatch(/H₃O|OH⁻|pH/);
      }
    }
  });

  it('Prüfen von Namen', () => {
    expect(isSample('essig')).toBe(true);
    expect(isSample('salzsaeure')).toBe(false);
    expect(isKind('neutral')).toBe(true);
    expect(isKind('offen')).toBe(false);
  });
});

describe('Verdünnen', () => {
  it('sauer bleibt sauer, alkalisch bleibt alkalisch', () => {
    for (const id of SAMPLES) {
      for (const d of [0, 1, 2, 5]) expect(kindOf(dilutedPH(id, d)), `${id} ${d}`).toBe(sampleKind(id));
    }
  });

  it('die Zahl rückt zur Mitte, nie darüber hinaus', () => {
    for (const id of SAMPLES) {
      const p0 = SAMPLE[id].pH;
      const p2 = dilutedPH(id, 2);
      expect(Math.abs(p2 - 7)).toBeLessThanOrEqual(Math.abs(p0 - 7) + 1e-9);
    }
  });

  it('Natronlösung bleibt bei 8,3, Kalkwasser rückt um 1 je Stufe', () => {
    expect(dilutedPH('natron', 2)).toBe(8.3);
    expect(dilutedPH('kalk', 1)).toBeCloseTo(11.4, 6);
    expect(dilutedPH('seife', 1)).toBeCloseTo(9.5, 6);
  });
});

describe('Essig in Natronlösung', () => {
  it('Zahl fällt beim Zutropfen nie', () => {
    let last = Infinity;
    for (let ml = 0; ml <= VINEGAR_MAX; ml += 0.25) {
      const p = mixPH(ml);
      expect(p).toBeLessThanOrEqual(last + 1e-9);
      last = p;
    }
  });

  it('erst blau, dann violett, am Ende pink', () => {
    expect(cabbageHue(mixPH(0))).toBe('blue');
    expect(cabbageHue(mixPH(10))).toBe('violet');
    expect(cabbageHue(mixPH(MIX_DONE))).toBe('pink');
    expect(firstMlFor('neutral')).toBeLessThan(5);
    expect(firstMlFor('alkalisch')).toBe(0);
  });

  it('Gas nur, solange Natron da ist (24 L/mol)', () => {
    expect(gasMl(0)).toBe(0);
    expect(gasMl(10)).toBeCloseTo(10 * ACID_MMOL_PER_ML * 24, 6);
    expect(gasMl(60)).toBeCloseTo(natronMmol() * 24, 6);
    expect(gasMl(60)).toBeCloseTo(gasMl(40), 6);
  });

  it('1 mL Essig verbraucht etwa 0,07 g Natron und gibt etwa 20 mL Gas', () => {
    expect(NATRON_PER_ML).toBeCloseTo(0.07, 3);
    expect(MODEL_NATRON_PER_ML).toBeCloseTo(NATRON_PER_ML_TASK, 3);
    expect(MODEL_GAS_PER_ML).toBeCloseTo(GAS_PER_ML, 0);
  });

  it('nie saurer als Essig selbst', () => {
    expect(mixPH(1000)).toBeGreaterThanOrEqual(2.8);
  });
});

describe('Saft herstellen', () => {
  it('fünf Schritte mit Sicherheit bei Messer und heißem Wasser', () => {
    expect(SAFT).toHaveLength(SAFT_STEPS);
    expect(SAFT[1]!.safety).not.toBeNull();
    expect(SAFT[2]!.safety).not.toBeNull();
    expect(SAFT[2]!.safety!.de).toMatch(/Lehrkraft/);
  });

  it('Farbstoff geht beim Ziehen ins Wasser', () => {
    expect(extractAt(2, 1)).toBe(0);
    expect(extractAt(3, 0)).toBe(0);
    expect(extractAt(3, 0.5)).toBe(0.5);
    expect(extractAt(4, 0)).toBe(1);
  });

  it('der Saft in Leitungswasser ist violett', () => {
    expect(SAFT_RIGHT).toBe('violett');
    expect(cabbageHue(SAMPLE.leitung.pH)).toBe('violet');
  });
});

describe('Ordnen', () => {
  it('Ausgangsreihe ist gemischt und gültig', () => {
    const a = parseRow(ROW_START);
    expect(a.slice().sort()).toEqual([0, 1, 2, 3, 4, 5]);
    expect(rowSolved(a)).toBe(false);
  });

  it('ungültige Texte geben die Ausgangsreihe', () => {
    expect(rowText(parseRow('000000'))).toBe(ROW_START);
    expect(rowText(parseRow('12345'))).toBe(ROW_START);
    expect(rowText(parseRow(undefined))).toBe(ROW_START);
  });

  it('richtige Reihe ist nach der Zahl sortiert', () => {
    expect(rowSolved([0, 1, 2, 3, 4, 5])).toBe(true);
    const p = ROW.map((id) => SAMPLE[id].pH);
    expect(p).toEqual([...p].sort((a, b) => a - b));
  });

  it('Tauschen bringt Gläser an den richtigen Platz', () => {
    let a = parseRow(ROW_START);
    // einfache Auswahl-Sortierung nur mit Tauschen
    for (let i = 0; i < a.length; i++) {
      const j = a.indexOf(i);
      if (j !== i) a = swapRow(a, i, j);
    }
    expect(rowSolved(a)).toBe(true);
    expect(rowCorrect(a).every(Boolean)).toBe(true);
  });

  it('sechs deutlich verschiedene Farben', () => {
    expect(new Set(ROW.map((id) => cabbageHue(SAMPLE[id].pH))).size).toBe(6);
  });
});

describe('Detektiv', () => {
  it('je Fall eine saure, eine neutrale, eine alkalische Flüssigkeit', () => {
    for (let n = 1; n <= 99; n++) {
      const c = detCase(n);
      expect(c).toHaveLength(3);
      expect(new Set(c.map(sampleKind))).toEqual(new Set(['sauer', 'neutral', 'alkalisch']));
      // keine Flüssigkeit mit eigener Farbe (alle sehen gleich aus)
      for (const id of c) expect(SAMPLE[id].tint).toBe('colorless');
    }
  });

  it('Fälle sind reproduzierbar und verschieden', () => {
    expect(detCase(7)).toEqual(detCase(7));
    const all = new Set(Array.from({ length: 20 }, (_, i) => detCase(i + 1).join(',')));
    expect(all.size).toBeGreaterThan(5);
  });

  it('Antworten lesen, schreiben und zählen', () => {
    expect(parseDet('snx')).toEqual(['sauer', 'neutral', null]);
    expect(detText(['alkalisch', null, 'sauer'])).toBe('aos');
    expect(parseTested('1')).toEqual([true, false, false]);
    expect(testedText([false, true, true])).toBe('011');
    const c = detCase(1);
    const right = c.map(sampleKind);
    expect(detScore(1, right)).toEqual({ given: 3, right: 3 });
    expect(detScore(1, [null, null, null])).toEqual({ given: 0, right: 0 });
  });
});

describe('Aufgaben', () => {
  it('zwölf Arten, sechs grundlegend, sechs erhöht', () => {
    const tasks = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    expect(tasks.filter((t) => t.level === 'basic')).toHaveLength(6);
    expect(tasks.filter((t) => t.level === 'advanced')).toHaveLength(6);
  });

  it('jede Aufgabe ist mit ihrer Lösung lösbar', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      const ans = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, ans), `Aufgabe ${n}`).toBe('ok');
      expect(t.question.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(5);
    }
  });

  it('falsche und ungültige Antworten', () => {
    const t = makeTask(1);
    expect(checkTask(t, '')).toBe('invalid');
    expect(checkTask(t, 'abc')).toBe('invalid');
    expect(checkTask(t, '9')).toBe('invalid');
    expect(checkTask(t, String(((t.answer + 1) % 4) + 1))).toBe('wrong');
  });

  it('Zahlaufgaben mit Einheit und Komma', () => {
    const t = makeTask(11);
    expect(t.unit).toBe('mL');
    expect(checkTask(t, `${t.answer} mL`)).toBe('ok');
    const t9 = makeTask(9);
    expect(checkTask(t9, String(t9.answer.toFixed(1)).replace('.', ','))).toBe('ok');
  });

  it('Farbaufgabe passt zur Farbskala', () => {
    for (let n = 10; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe(10);
      expect(t.options).not.toBeNull();
    }
  });
});
