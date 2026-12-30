import { describe, expect, it } from 'vitest';
import {
  beanShape,
  beanStage,
  changedConditions,
  CONTROL,
  endospermPloidy,
  FERT_STEPS,
  fertStep,
  FLOWER,
  fruitSize,
  fruitStage,
  germDay,
  germinated,
  germRate,
  HAZEL_POLLEN,
  LAYERS,
  MAX_DAY,
  PARTS,
  petalFall,
  SEEDS,
  TEMP,
  TRAVELS,
  tubeAt,
  WEEKS,
  zygotePloidy,
  type Conditions,
} from '../src/simulations/biologie/bluetenpflanzen/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/bluetenpflanzen/tasks';

const c = (o: Partial<Conditions> = {}): Conditions => ({ ...CONTROL, ...o });

describe('Blütenpflanzen: Prüfwerte aus dem Steckbrief', () => {
  it('Kirschblüte', () => {
    expect(FLOWER.sepals).toBe(5);
    expect(FLOWER.petals).toBe(5);
    expect(FLOWER.carpels).toBe(1);
    expect(FLOWER.stamens).toBeGreaterThanOrEqual(20);
    expect(FLOWER.stamens).toBeLessThanOrEqual(30);
    expect(PARTS).toContain('becher');
  });
  it('Kirsche: Haut, Fruchtfleisch, Stein, Samen; 2 bis 3 Monate', () => {
    expect(LAYERS).toEqual(['haut', 'fleisch', 'stein', 'samen']);
    expect(WEEKS).toBeGreaterThanOrEqual(8);
    expect(WEEKS).toBeLessThanOrEqual(13);
    expect(fruitStage(0)).toBe('bluete');
    expect(fruitStage(0.25)).toBe('abfallen');
    expect(fruitStage(1)).toBe('reif');
    expect(petalFall(0)).toBe(0);
    expect(petalFall(1)).toBe(1);
    for (let i = 1; i <= 100; i++) expect(fruitSize(i / 100)).toBeGreaterThanOrEqual(fruitSize((i - 1) / 100));
  });
  it('Hasel: rund 2 Millionen Pollenkörner je Kätzchen', () => {
    expect(HAZEL_POLLEN).toBe(2_000_000);
  });
  it('Kresse bei 20 °C: erste nach 1 bis 2 Tagen, 9 von 10 an Tag 4', () => {
    expect(SEEDS).toBe(10);
    expect(TEMP).toEqual({ warm: 20, cold: 5 });
    expect(germinated('kresse', c(), 0)).toBe(0);
    expect(germinated('kresse', c(), 1)).toBeGreaterThan(0);
    expect(germinated('kresse', c(), 4)).toBe(9);
    expect(germRate(germinated('kresse', c(), 4), SEEDS)).toBeCloseTo(0.9, 12);
  });
  it('5 °C ist deutlich langsamer; ohne Wasser oder Sauerstoff keimt nichts', () => {
    expect(germinated('kresse', c({ warm: false }), 4)).toBe(0);
    expect(germinated('kresse', c({ warm: false }), MAX_DAY)).toBeGreaterThan(0);
    for (let d = 0; d <= MAX_DAY; d++) {
      expect(germinated('kresse', c({ warm: false }), d)).toBeLessThanOrEqual(germinated('kresse', c(), d));
      for (const kind of ['kresse', 'bohne'] as const) {
        expect(germinated(kind, c({ wasser: false }), d)).toBe(0);
        expect(germinated(kind, c({ luft: false }), d)).toBe(0);
      }
    }
  });
  it('Licht ist für Kresse und Bohne nicht nötig', () => {
    for (const kind of ['kresse', 'bohne'] as const)
      for (let d = 0; d <= MAX_DAY; d++) expect(germinated(kind, c({ licht: false }), d)).toBe(germinated(kind, c(), d));
  });
  it('Bohne: Keimwurzel nach 3, Durchbruch nach 7, Laubblätter nach 10 bis 12 Tagen', () => {
    expect(germinated('bohne', c(), 2)).toBe(0);
    expect(germinated('bohne', c(), 3)).toBeGreaterThan(0);
    expect(beanShape(2.9).root).toBe(0);
    expect(beanShape(3).root).toBeGreaterThan(0);
    expect(beanShape(7).hook).toBe(1);
    expect(beanShape(7).lift).toBe(0);
    expect(beanShape(7.5).lift).toBeGreaterThan(0);
    expect(beanShape(9).leaves).toBe(0);
    expect(beanShape(10).leaves).toBeGreaterThan(0);
    expect(beanStage(10)).toBe('blaetter');
    expect(beanShape(14).leaves).toBeCloseTo(1, 6);
  });
  it('Keimling wächst ohne Sprünge', () => {
    for (let d = 0.05; d <= MAX_DAY; d += 0.05) {
      const a = beanShape(d - 0.05);
      const b = beanShape(d);
      for (const k of Object.keys(a) as (keyof typeof a)[]) if (k !== 'root' && k !== 'leaves') expect(Math.abs(a[k] - b[k]), `${k} ${d}`).toBeLessThan(0.08);
    }
  });
  it('genau eine geänderte Bedingung ist ein fairer Versuch', () => {
    expect(changedConditions(c())).toBe(0);
    expect(changedConditions(c({ licht: false }))).toBe(1);
    expect(changedConditions(c({ licht: false, warm: false }))).toBe(2);
    expect(germDay('kresse', c({ wasser: false }), 0)).toBeNull();
  });
  it('doppelte Befruchtung: Zygote 2n, Nährgewebe 3n', () => {
    expect(zygotePloidy()).toBe(2);
    expect(endospermPloidy()).toBe(3);
  });
  it('erst Bestäubung, dann Pollenschlauch, dann Befruchtung', () => {
    const seq = Array.from({ length: 101 }, (_, i) => FERT_STEPS.indexOf(fertStep(i / 100)));
    for (let i = 1; i < seq.length; i++) expect(seq[i]!).toBeGreaterThanOrEqual(seq[i - 1]!);
    expect(new Set(seq).size).toBe(FERT_STEPS.length);
    expect(tubeAt(0)).toBe(0);
    expect(tubeAt(1)).toBe(1);
  });
  it('Ausbreitungsarten', () => {
    expect(TRAVELS).toEqual({ loewenzahn: 'wind', ahorn: 'wind', klette: 'tier', kirsche: 'tier', kokos: 'wasser', spring: 'schleuder' });
  });
});

describe('Blütenpflanzen: Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  const all = levels.flatMap((level) => Array.from({ length: 300 }, (_, i) => makeTask(i + 1, level)));

  it('mindestens zwölf Arten auf zwei Niveaus', () => {
    expect(new Set([...KINDS.grund, ...KINDS.erhoeht]).size).toBeGreaterThanOrEqual(12);
  });
  it('die Lösung wird angenommen, Falsches nicht', () => {
    for (const t of all) {
      const right = String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `${t.level} ${t.n}`).toBe(true);
      expect(checkTask(t, String(t.answer + 1)), `${t.level} ${t.n}`).toBe(false);
      expect(checkTask(t, 'abc')).toBeNull();
    }
  });
  it('Antworten sind eindeutig und in beiden Sprachen da', () => {
    for (const t of all) {
      expect(t.question.de && t.question.en && t.solution.de && t.solution.en).toBeTruthy();
      expect(t.answer).toBeGreaterThan(0);
      if (!t.choices) continue;
      for (const lang of ['de', 'en'] as const) expect(new Set(t.choices.map((x) => x[lang])).size, `${t.level} ${t.n}`).toBe(t.choices.length);
    }
  });
  it('die richtige Antwort ist nicht an der Länge zu erkennen', () => {
    const choice = all.filter((t) => t.choices);
    for (const lang of ['de', 'en'] as const) {
      const longest = choice.filter((t) => {
        const l = t.choices!.map((x) => x[lang].length);
        return l[t.answer - 1] === Math.max(...l) && l.filter((x) => x === Math.max(...l)).length === 1;
      });
      expect(longest.length / choice.length, lang).toBeLessThan(0.45);
    }
  });
  it('Rechenaufgaben nachgerechnet', () => {
    for (const t of all) {
      if (t.kind === 'rate') {
        expect(Number.isInteger(t.data.n)).toBe(true);
        expect(Number.isInteger(t.answer)).toBe(true);
        expect(t.answer).toBeCloseTo((Number(t.data.n) / Number(t.data.all)) * 100, 10);
      }
      if (t.kind === 'ploidie') expect(t.answer).toBe(Number(t.data.c) * (t.data.endo ? 3 : 2));
      if (t.kind === 'pollen') expect(t.answer).toBe(Number(t.data.k) * 2);
    }
  });
  it('Ordnen: die Ziffern sind eine Vertauschung', () => {
    for (const t of all.filter((x) => x.kind === 'ordnen' || x.kind === 'folge')) expect(String(t.answer).split('').sort().join('')).toBe('1234');
  });
  it('Keimaufgabe passt zum Modell', () => {
    for (const t of all.filter((x) => x.kind === 'keim')) {
      const f = t.figure;
      if (f?.type !== 'schale') throw new Error('Bild fehlt');
      const early = germinated('kresse', f.cond, 4);
      const late = germinated('kresse', f.cond, MAX_DAY);
      const k = Number(t.data.k);
      if (k === 0) expect(early).toBe(9);
      else if (k === 1) expect(early === 0 && late > 0).toBe(true);
      else expect(late).toBe(0);
    }
  });
});
