import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { affected, after, analyse, carrier, children, childRisk, CHROMOSOMES, COMMON, conflict, counts, dots, FAMILIES, family, FINDINGS, frequencies, GOALS, genosOf, genoText, inherit, isRight, MODES, NAMES, onDigit, pairColors, PLATES, plausibility, possibleModes, PRIOR, SAMPLES, seen, share, total, withVerdict, type Mode, type Sex } from '../src/simulations/biologie/humangenetik/model';
import { relatives } from '../src/simulations/biologie/humangenetik/scene-stamm';
import { makeTask } from '../src/simulations/biologie/humangenetik/tasks';

const numbers = Array.from({ length: FAMILIES }, (_, i) => i + 1);

describe('humangenetik: Erbgänge', () => {
  it('zeigt Merkmal und Überträger nach Erbgang', () => {
    expect(affected('ad', 'f', 1)).toBe(true);
    expect(affected('ar', 'f', 1)).toBe(false);
    expect(carrier('ar', 'f', 1)).toBe(true);
    expect(affected('xr', 'm', 1)).toBe(true);
    expect(affected('xr', 'f', 1)).toBe(false);
    expect(carrier('xr', 'm', 1)).toBe(false);
    expect(genoText('xr', 'm', 1)).toBe('X_{a}Y');
    expect(genoText('ad', 'f', 2)).toBe('AA');
  });
  it('vererbt X-Chromosomen richtig: Söhne nur von der Mutter', () => {
    for (const m of ['xr', 'xd'] as Mode[])
      for (const mother of [0, 1, 2]) expect(inherit(m, mother, 0, 'm')).toEqual(inherit(m, mother, 1, 'm'));
    expect(share('xr', 1, 0, 'm', affected)).toBe(0.5);
    expect(share('xr', 1, 0, 'f', affected)).toBe(0);
    expect(share('xr', 1, 0, 'f', carrier)).toBe(0.5);
    expect(share('ar', 1, 1, 'f', affected)).toBe(0.25);
    expect(share('ad', 1, 0, 'm', affected)).toBe(0.5);
    for (const m of MODES) for (const sex of ['m', 'f'] as Sex[]) for (const a of genosOf(m, 'f')) for (const b of genosOf(m, 'm')) expect(inherit(m, a, b, sex).reduce((x, y) => x + y)).toBeCloseTo(1);
  });
  it('lost Kinder nahe am erwarteten Anteil', () => {
    const k = children('ar', 1, 1, 20000, 1);
    expect(k.filter((c) => affected('ar', c.sex, c.n)).length / k.length).toBeCloseTo(0.25, 1);
  });
});

describe('humangenetik: Familien', () => {
  it('sind unauffällig aufgebaut und verschieden', () => {
    expect(new Set(numbers.map((n) => family(n).map((p) => p.sex + Number(p.affected)).join())).size).toBe(FAMILIES);
    for (const n of numbers) {
      const by = new Map(family(n).map((p) => [p.id, p]));
      for (const p of by.values()) if (p.parents) expect(p.parents.map((i) => by.get(i)!.sex).sort()).toEqual(['f', 'm']);
      expect(possibleModes(family(n)).join()).toBe(GOALS[(n - 1) % GOALS.length]);
    }
  });
  it('Widerspruch in einer Kleinfamilie genau dann, wenn keine Belegung möglich ist', () => {
    for (const n of numbers) for (const m of MODES) expect(analyse(family(n), m).possible).toBe(conflict(family(n), m) === null);
  });
  it('wertet Entscheidungen aus', () => {
    const s = MODES.reduce((t, m, i) => withVerdict(t, i, conflict(family(1), m) ? 'n' : 'j'), '');
    expect(MODES.every((_, i) => isRight(family(1), s, i))).toBe(true);
    expect(withVerdict('j', 0, 'j')).toBe('');
    expect(Object.values(plausibility(family(4))).reduce((a, b) => a + b)).toBeCloseTo(1);
  });
  it('findet Verwandte; Familie 1 passt zum Lernmaterial', () => {
    expect(relatives(family(1), 6)).toEqual({ parents: [1, 2], partner: [7], siblings: [3, 4], children: [10, 11, 12] });
    const p8 = family(1).find((p) => p.id === 8)!;
    expect([p8.sex, p8.affected, p8.parents]).toEqual(['f', true, [4, 5]]);
    expect(possibleModes(family(1))).toEqual(['ar']);
    expect(possibleModes(family(4))).toEqual(['ad', 'xd']);
  });
});

describe('humangenetik: Chromosomen, Farben, Häufigkeit, Beratung', () => {
  it('zählt die Chromosomen', () => {
    expect(Object.fromEntries(FINDINGS.map((f) => [f, total(f)]))).toEqual({ frau: 46, mann: 46, trisomie21: 47, turner: 45, klinefelter: 47, triplex: 47 });
    expect([...SAMPLES].sort()).toEqual([...FINDINGS].sort());
    expect(counts('trisomie21')['21']).toBe(3);
    for (const n of NAMES) expect(CHROMOSOMES[n]![1]).toBeLessThan(CHROMOSOMES[n]![0] / 1.9);
  });
  it('Rot und Grün der Tafel sind ohne grüne Zapfen gleich, sonst verschieden', () => {
    for (const k of [0.72, 1, 1.3]) {
      const { red, green } = pairColors(k);
      const a = seen(red, 'deutan');
      const b = seen(green, 'deutan');
      for (let i = 0; i < 3; i++) expect(Math.abs(a[i]! - b[i]!)).toBeLessThanOrEqual(3);
      expect(red[0] - green[0]).toBeGreaterThan(60);
    }
    expect(seen([255, 255, 255], 'protan').every((c) => c >= 254)).toBe(true);
  });
  it('jede Tafel hat genug Punkte auf der Zahl', () => {
    PLATES.forEach((t, i) => {
      const on = dots(i + 1).filter((d) => onDigit(t, d.x, d.y)).length;
      expect(on).toBeGreaterThan(30);
    });
  });
  it('Hardy-Weinberg', () => {
    expect(frequencies(0.02, false, 'f')[2]).toBeCloseTo(1 / 2500);
    expect(frequencies(0.08, true, 'm')[1]).toBe(0.08);
    expect(frequencies(0.3, false, 'f').reduce((a, b) => a + b)).toBeCloseTo(1);
  });
  it('Beratung: Vorwissen, Test, Risiko des Kindes', () => {
    expect(after(PRIOR.geschwister, 'neg')).toBeCloseTo(1 / 6);
    expect(after(PRIOR.allgemein, 'pos')).toBe(1);
    expect(after(1, 'neg')).toBe(1);
    expect(childRisk(1 / 6, COMMON)).toBeCloseTo(1 / 600);
  });
});

describe('humangenetik: Aufgaben', () => {
  it.each(['grund', 'erhoeht'] as Level[])('%s: lösbar, eindeutig und wiederholbar', (level) => {
    for (let n = 1; n <= 160; n++) {
      const t = makeTask(n, level);
      expect(makeTask(n, level)).toEqual(t);
      expect(checkAnswer(t, String(t.answer))).toBe(true);
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
        expect(t.choices.length).toBeGreaterThanOrEqual(3);
      }
      const d = t.data;
      if (t.kind === 'paar' || t.kind === 'xkreuz') expect(t.answer).toBeCloseTo(100 * share(d.m as Mode, Number(d.mo), Number(d.fa), d.sex as Sex, affected));
      if (t.kind === 'hardy') expect(t.answer).toBeCloseTo(200 * Number(d.q) * (1 - Number(d.q)));
      if (t.kind === 'test') expect(t.answer).toBeCloseTo((10 * Number(d.prior)) / (Number(d.prior) * 0.1 + 1 - Number(d.prior)));
      if (t.kind === 'risiko') expect(t.answer).toBeCloseTo(25 * Number(d.a) * Number(d.b));
      if (t.kind === 'zeichen') expect(t.answer).toBe(family(Number(d.fam)).filter((p) => p.sex === d.sex && Number(p.affected) === d.on).length);
    }
  });
});
