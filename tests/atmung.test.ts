import { describe, expect, it } from 'vitest';
import { AIR_IN, AIR_OUT, ALVEOLI, BASE, breathAt, CYCLE, DEAD, GASES, load, oxygenUptake, PARTIAL, perDay, REST, reserves, spiroAt, spiroDuration, STATIONS, toggle, TOTAL, turbidity, VITAL, VOL, type ArtId } from '../src/simulations/biologie/atmung/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/atmung/tasks';

describe('Atmung: Prüfwerte aus dem Steckbrief', () => {
  it('Ein- und Ausatemluft', () => {
    expect(AIR_IN).toEqual({ n2: 78, o2: 21, co2: 0.04, edel: 1 });
    expect(AIR_OUT).toEqual({ n2: 78, o2: 17, co2: 4, edel: 1 });
    expect(GASES.reduce((s, g) => s + AIR_OUT[g], 0)).toBe(100);
    expect(Math.abs(GASES.reduce((s, g) => s + AIR_IN[g], 0) - 100)).toBeLessThan(0.1);
  });
  it('Ruhe und Belastung', () => {
    expect(load(0)).toMatchObject({ rate: 14, vt: 0.5, minute: 7 });
    expect(load(100)).toMatchObject({ rate: 40, vt: 2.5, minute: 100 });
    expect(perDay(7)).toBe(10080);
    expect(oxygenUptake(7)).toBeCloseTo(0.28, 10);
    expect(DEAD).toBe(0.15);
    expect(load(0).alveolar).toBeCloseTo(4.9, 10);
    expect(CYCLE).toBeCloseTo(60 / 14, 10);
    for (let b = 1; b <= 100; b++) expect(load(b).minute).toBeGreaterThanOrEqual(load(b - 1).minute);
  });
  it('Lungenvolumina', () => {
    expect(VOL).toEqual({ rv: 1.2, erv: 1.1, vt: 0.5, irv: 3.0 });
    expect(VITAL).toBeCloseTo(4.6, 10);
    expect(TOTAL).toBeCloseTo(5.8, 10);
    expect(BASE).toBeCloseTo(2.3, 10);
    const r = reserves(0);
    expect([r.erv, r.vt, r.irv].map((x) => Math.round(x * 10) / 10)).toEqual([1.1, 0.5, 3]);
    for (let b = 0; b <= 100; b += 5) {
      const x = reserves(b);
      expect(x.erv + x.vt + x.irv).toBeCloseTo(VITAL, 10);
      expect(x.erv).toBeGreaterThan(0);
      expect(x.irv).toBeGreaterThan(0);
    }
  });
  it('Lungenbläschen und Partialdrücke', () => {
    expect(ALVEOLI).toMatchObject({ min: 300, max: 500, diameterMm: 0.2, area: 100, court: 81 });
    expect(PARTIAL.alveole).toEqual({ o2: 100, co2: 40 });
    expect(PARTIAL.zu).toEqual({ o2: 40, co2: 46 });
    expect(PARTIAL.ab).toEqual({ o2: 100, co2: 40 });
  });
});

describe('Atembewegung', () => {
  const arts: ArtId[] = ['bauch', 'brust', 'beide'];
  it('Druck: beim Einatmen höchstens 1 mmHg unter außen, beim Ausatmen darüber', () => {
    for (const art of arts) {
      const all = Array.from({ length: 1000 }, (_, i) => breathAt(i / 1000, art));
      expect(Math.min(...all.map((b) => b.pressure))).toBeCloseTo(-1, 3);
      expect(Math.max(...all.map((b) => b.pressure))).toBeGreaterThan(0.5);
      expect(Math.max(...all.map((b) => b.vol))).toBeCloseTo(REST.vt, 3);
      // Druck unter außen genau dann, wenn das Volumen wächst
      for (let i = 1; i < 999; i++) {
        const d = all[i + 1]!.vol - all[i]!.vol;
        if (Math.abs(all[i]!.pressure) > 0.05) expect(Math.sign(d)).toBe(-Math.sign(all[i]!.pressure));
      }
    }
  });
  it('Muskeln: Bauch bewegt nur das Zwerchfell, Brust nur die Rippen', () => {
    expect(breathAt(0.45, 'bauch')).toMatchObject({ ribs: 0, diaphragm: 1 });
    expect(breathAt(0.45, 'brust')).toMatchObject({ ribs: 1, diaphragm: 0 });
  });
  it('ohne Muskeln bleibt die Lunge still', () => {
    for (let i = 0; i < 20; i++) expect(breathAt(i / 20, 'keine')).toMatchObject({ vol: 0, pressure: 0, diaphragm: 0, ribs: 0, phase: 'still' });
  });
  it('Antippen schaltet einen Muskel um', () => {
    expect(toggle('bauch', 'diaphragm')).toBe('keine');
    expect(toggle('bauch', 'ribs')).toBe('beide');
    expect(toggle('beide', 'diaphragm')).toBe('brust');
    expect(toggle('keine', 'ribs')).toBe('brust');
  });
});

describe('Spirometerkurve und Kalkwasser', () => {
  it('Kurve bleibt zwischen Restvolumen und Gesamtvolumen und erreicht beides', () => {
    for (const b of [0, 50, 100]) {
      const all = Array.from({ length: 4000 }, (_, i) => spiroAt((i / 3999) * spiroDuration(b), b).v);
      expect(Math.min(...all)).toBeCloseTo(VOL.rv, 2);
      expect(Math.max(...all)).toBeCloseTo(TOTAL, 2);
    }
  });
  it('die Beispiele „ganz tief ein“ und „ganz tief aus“ treffen die Spitzen', () => {
    expect(spiroAt(0.53 * spiroDuration(0), 0).v).toBeGreaterThan(5.75);
    expect(spiroAt(0.64 * spiroDuration(0), 0).v).toBeLessThan(1.25);
  });
  it('nur die Ausatemluft trübt das Kalkwasser deutlich', () => {
    expect(turbidity(0, true)).toBe(0);
    expect(turbidity(8, true)).toBeGreaterThan(0.8);
    expect(turbidity(10, false)).toBeLessThan(0.05);
    expect(STATIONS).toHaveLength(6);
  });
});

describe('Atmung: Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  const all = levels.flatMap((level) => Array.from({ length: 420 }, (_, i) => makeTask(i + 1, level)));
  it('mindestens zwölf Arten auf zwei Niveaus', () => {
    expect(KINDS.grund.length + KINDS.erhoeht.length).toBeGreaterThanOrEqual(12);
  });
  it('jede Aufgabe ist lösbar, eindeutig und zweisprachig', () => {
    for (const t of all) {
      expect(KINDS[t.level]).toContain(t.kind);
      expect(t.question.de + t.solution.de).not.toMatch(/undefined|NaN|\{|\||\d\.\d/);
      expect(t.question.en + t.solution.en).not.toMatch(/undefined|NaN|\{|\||\d,\d/);
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
        for (let i = 1; i <= t.choices.length; i++) expect(checkTask(t, String(i))).toBe(i === t.answer);
      } else {
        expect(checkTask(t, t.answer.toFixed(2).replace('.', ','))).toBe(true);
        expect(checkTask(t, String(t.answer * 1.5 + 6))).toBe(false);
      }
      expect(checkTask(t, 'abc')).toBeNull();
    }
  });
  it('die richtige Antwort ist nicht meistens die längste', () => {
    for (const lang of ['de', 'en'] as const) {
      const texts = all.filter((t) => t.choices && t.kind !== 'kurve');
      const longest = texts.filter((t) => t.choices!.every((c, i) => i === t.answer - 1 || c[lang].length < t.choices![t.answer - 1]![lang].length));
      expect(longest.length / texts.length).toBeLessThan(0.4);
    }
  });
  it('Zahlen stimmen mit den Ausgangswerten', () => {
    for (const t of all) {
      const d = t.data as Record<string, number>;
      if (t.kind === 'amv') expect(t.answer).toBeCloseTo(d.f! * d.v!, 9);
      if (t.kind === 'tag') expect(t.answer).toBe(d.m! * 1440);
      if (t.kind === 'o2') expect(t.answer).toBeCloseTo(d.m! * 0.04, 9);
      if (t.kind === 'blaeschenluft') expect(t.answer).toBeCloseTo(d.f! * (d.v! - 0.15), 9);
      if (t.kind === 'faktor') expect(t.answer).toBeCloseTo((d.f! * d.v!) / 7, 9);
      if (t.kind === 'volumen') expect(t.answer).toBeCloseTo([d.irv! + d.erv! + 0.5, d.irv! + d.erv! + 0.5 + d.rv!, d.irv!][d.what!]!, 9);
    }
  });
  it('„Weg ordnen“: die Ziffern ergeben den echten Weg', () => {
    for (const t of all.filter((x) => x.kind === 'ordnen')) {
      const items = String(t.data.items).split(',');
      [...String(t.answer)].forEach((c, k) => expect(items[Number(c) - 1]).toBe(STATIONS[Number(t.data.start) + k]));
    }
  });
  it('alle Varianten kommen vor', () => {
    const seen = (kind: string, key: string) => new Set(all.filter((t) => t.kind === kind).map((t) => t.data[key])).size;
    expect(seen('station', 'i')).toBe(6);
    expect(seen('glocke', 'part')).toBe(4);
    expect(seen('kurve', 'want')).toBe(4);
    expect(seen('muskel', 'item')).toBe(3);
    expect(seen('gas', 'item')).toBe(3);
    expect(seen('diffusion', 'item')).toBe(3);
    expect(seen('volumen', 'what')).toBe(3);
    expect(seen('aussage', 'right')).toBe(5);
  });
  it('Tausendertrennung ist erlaubt', () => {
    const t = all.find((x) => x.kind === 'tag')!;
    for (const raw of [String(t.answer).replace(/(\d{3})$/, ' $1'), String(t.answer).replace(/(\d{3})$/, '.$1'), `${t.answer} L`]) expect(checkTask(t, raw)).toBe(true);
  });
});
