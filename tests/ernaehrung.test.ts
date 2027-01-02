import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { activities, CAP, chosen, coarse, day, FOOD, FOODS, germs, kcalOf, kjOf, meal, METHODS, missing, NUTRIENT, NUTRIENTS, PACK, palOf, PERSONS, PERSON, PLATE_MAX, PRODUCTS, scale, SPOTS, START, turnover } from '../src/simulations/biologie/ernaehrung/model';
import { KINDS, makeTask } from '../src/simulations/biologie/ernaehrung/tasks';

describe('ernaehrung: Nährwerte', () => {
  it('Energie nur aus Fett, Kohlenhydraten, Eiweiß und Ballaststoffen (EU-Faktoren)', () => {
    expect(kjOf({ kh: 10, zucker: 10, fett: 2, eiweiss: 3, ballast: 1 })).toBe(303);
    expect(kcalOf({ kh: 10, zucker: 10, fett: 2, eiweiss: 3, ballast: 1 })).toBe(72);
    expect(kjOf(FOOD.wasser.per100)).toBe(0);
    expect(kjOf(PACK.cola.per100)).toBeCloseTo(180.2, 1);
  });
  it('Werte je 100 g sind plausibel', () => {
    for (const n of [...FOODS.map((f) => FOOD[f].per100), ...PRODUCTS.map((p) => PACK[p].per100)]) {
      expect(n.zucker).toBeLessThanOrEqual(n.kh);
      expect(n.kh + n.fett + n.eiweiss + n.ballast).toBeLessThanOrEqual(100);
    }
  });
  it('„leicht“ hat mindestens 30 % weniger Fett und trotzdem Energie', () => {
    expect(PACK.kaeseleicht.per100.fett).toBeLessThanOrEqual(0.7 * PACK.kaese.per100.fett);
    expect(kjOf(PACK.kaeseleicht.per100)).toBeGreaterThan(0);
  });
  it('Portionen werden anteilig gerechnet', () => {
    expect(scale(PACK.cola.per100, 250).zucker).toBeCloseTo(26.5, 6);
  });
  it('Teller: höchstens sechs Lebensmittel, Wasser zählt nicht, Gruppen fehlen nachvollziehbar', () => {
    const all = chosen(FOODS.join('.'));
    expect(all.filter((f) => f !== 'wasser')).toHaveLength(PLATE_MAX);
    expect(all).toContain('wasser');
    expect(chosen('tofu.tofu.quatsch')).toEqual(['tofu']);
    expect(missing(chosen('vollkornbrot.linsen.tomate'))).toEqual(['getraenk']);
    expect(meal([]).kh).toBe(0);
    for (const n of NUTRIENTS) for (const d of NUTRIENT[n].duties) expect(SPOTS[d.at]).toBeDefined();
    for (const n of ['vitamine', 'mineral', 'wasser'] as const) expect(NUTRIENT[n].energy).toBe(0);
  });
});

describe('ernaehrung: ein Tag', () => {
  it('Abschnitte decken 24 Stunden lückenlos ab', () => {
    const s = day(activities('gehen.rad.fussball'));
    expect(s[0]!.from).toBe(0);
    expect(s.at(-1)!.to).toBe(24);
    for (let i = 1; i < s.length; i++) expect(s[i]!.from).toBe(s[i - 1]!.to);
  });
  it('Grundumsatz ist immer der größte Anteil, Bewegung erhöht den Umsatz', () => {
    for (const p of PERSONS) {
      const a = turnover(p, []);
      const b = turnover(p, ['gehen', 'rad', 'fussball']);
      expect(b.total[0]).toBeGreaterThan(a.total[0]);
      expect(PERSON[p].basal[0] / b.total[0]).toBeGreaterThan(0.5);
      const normal = turnover(p, ['gehen', 'rad']);
      expect(normal.total[0]).toBeGreaterThanOrEqual(PERSON[p].ref[0] - 100);
      expect(normal.total[1]).toBeLessThanOrEqual(PERSON[p].ref[1]);
    }
    expect(palOf(day(['gehen', 'rad']))).toBeGreaterThan(1.4);
    expect(palOf(day(['gehen', 'rad']))).toBeLessThan(1.8);
  });
});

describe('ernaehrung: Keime', () => {
  it('verdoppeln sich bei 30 °C alle 30 Minuten, bei 7 °C alle 8 Stunden', () => {
    expect(germs('warm', 0.5 / 24) / START).toBeCloseTo(2, 3);
    expect(germs('kuehlen', 8 / 24) / START).toBeCloseTo(2, 3);
  });
  it('bleiben im Gefrierfach, getrocknet und eingelegt gleich und wachsen nie über die Grenze', () => {
    for (const m of ['gefrieren', 'trocknen', 'einlegen'] as const) expect(germs(m, 7)).toBe(START);
    for (const m of METHODS) for (let d = 0; d <= 7; d += 0.25) expect(germs(m, d)).toBeLessThanOrEqual(CAP);
    expect(germs('erhitzen', 3)).toBeLessThan(germs('kuehlen', 3));
    expect(germs('kuehlen', 3)).toBeLessThan(germs('warm', 3));
    expect(coarse(5120)).toBe(5100);
  });
});

describe('ernaehrung: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig, in beiden Sprachen gleich, unter 1000 und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 7]);
        expect(nums(t.question.en)).toEqual(nums(t.question.de));
        expect(nums(t.solution.en)).toEqual(nums(t.solution.de));
        const d = t.data as Record<string, number>;
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % t.choices.length) + 1))).toBe(false);
        } else {
          // ab 1000 würde die Tausenderschreibweise falsch gelesen
          expect(t.answer).toBeLessThan(1000);
          expect(checkAnswer(t, String(Math.round(t.answer * 100) / 100).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer * 1.5 + 3))).toBe(false);
        }
        if (t.kind === 'portion') expect(t.answer).toBeCloseTo((d.z! * d.m!) / 100, 9);
        if (t.kind === 'brennwert') expect(t.answer).toBe(17 * (d.kh! + d.e!) + 37 * d.fett!);
        if (t.kind === 'keime') expect(t.answer).toBe(d.a! * 2 ** d.n!);
        if (t.kind === 'anteil') expect(t.answer).toBeCloseTo((3700 * d.fett!) / (37 * d.fett! + 17 * (d.kh! + d.e!)), 9);
      }
  });
  it('bei „am meisten“ liegt die richtige Antwort klar vorn', () => {
    for (let r = 0; r < 4; r++) {
      const t = makeTask(3 + r * 7, 'grund');
      const { k, f } = t.data as { k: 'kh' | 'fett' | 'eiweiss' | 'ballast'; f: keyof typeof FOOD };
      for (const c of t.choices!) {
        const other = FOODS.find((x) => FOOD[x].name.de === c.de)!;
        if (other !== f) expect(FOOD[f].per100[k]).toBeGreaterThan(1.5 * FOOD[other].per100[k]);
      }
    }
  });
});
