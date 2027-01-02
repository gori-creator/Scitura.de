import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import {
  CAP, count, course, DAYS, divide, doubling, effective, EXAMPLES, HARMFUL, N0, N_MAX, phase, rate, rounds, share, SIZE, START_S, startResistant, threshold, virusLoad,
} from '../src/simulations/biologie/bakterien-viren/model';
import { EXAMPLE } from '../src/simulations/biologie/bakterien-viren/names';
import { KINDS, makeTask } from '../src/simulations/biologie/bakterien-viren/tasks';

describe('bakterien-viren: Prüfwerte', () => {
  it('Größen: Bakterium 20-mal so lang wie das Virus, Zelle 10-mal so breit wie das Bakterium', () => {
    expect(SIZE.bakterium / SIZE.virus).toBeCloseTo(20, 9);
    expect(SIZE.zelle / SIZE.bakterium).toBeCloseTo(10, 9);
  });
  it('20-Minuten-Teilung in 8 Stunden: 2^24', () => {
    expect(divide(8 * 60, 20)).toBe(16_777_216);
    expect(doubling(37)).toBeCloseTo(20, 9);
  });
  it('Schwelle 1 − 1/R₀', () => {
    expect(threshold(15) * 100).toBeCloseTo(93.33, 1);
    expect(threshold(2)).toBeCloseTo(0.5, 9);
    expect(effective(15, 100 * threshold(15))).toBeCloseTo(1, 9);
    expect(threshold(1)).toBe(0);
  });
});

describe('bakterien-viren: Wachstum', () => {
  it('vier Phasen bei 37 °C, Kälte und große Hitze stoppen die Teilung', () => {
    expect(phase(0.5, 37)).toBe('anlauf');
    expect(phase(5, 37)).toBe('teilung');
    expect(phase(12, 37)).toBe('stillstand');
    expect(phase(20, 37)).toBe('absterben');
    expect(phase(5, 4)).toBe('ruhe');
    expect(rate(46)).toBe(0);
    expect(doubling(4)).toBeNull();
    expect(count(24, 4)).toBe(N0);
  });
  it('Zahl ist stetig, bleibt zwischen 0 und der Grenze und verdoppelt sich je 20 Minuten', () => {
    for (let t = 0; t <= 24; t += 0.25) {
      expect(count(t, 37)).toBeGreaterThan(0);
      expect(count(t, 37)).toBeLessThanOrEqual(N_MAX * (1 + 1e-9));
    }
    expect(count(3 + 1 / 3, 37) / count(3, 37)).toBeCloseTo(2, 6);
    expect(count(5, 37)).toBe(409_600);
  });
});

describe('bakterien-viren: Antibiotikum', () => {
  it('Start: wenige resistente unter vielen empfindlichen', () => {
    for (let seed = 1; seed <= 99; seed++) {
      const r = startResistant(seed);
      expect(r).toBeGreaterThanOrEqual(2);
      expect(r).toBeLessThanOrEqual(8);
      expect(course(seed, 10)[0]).toEqual({ s: START_S, r });
    }
  });
  it('bei voller Einnahme verschwinden die empfindlichen, der Anteil der resistenten steigt', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const c = course(seed, DAYS);
      expect(c[DAYS]!.s).toBe(0);
      expect(share(c[DAYS]!)).toBe(1);
      expect(share(c[0]!)).toBeLessThan(0.05);
      for (const d of c) expect(Math.round(d.s) + Math.round(d.r)).toBeLessThanOrEqual(CAP);
    }
  });
  it('früh abgesetzt wachsen auch die empfindlichen wieder', () => {
    const c = course(1, 1);
    expect(c[DAYS]!.s).toBeGreaterThan(c[1]!.s);
    expect(share(c[DAYS]!)).toBeGreaterThan(share(c[0]!));
  });
  it('die Viren hängen nicht vom Antibiotikum ab', () => {
    expect(virusLoad(4)).toBe(200);
    expect(virusLoad(10)).toBeLessThan(20);
  });
});

describe('bakterien-viren: Ausbreitung und Nutzen', () => {
  it('Runden sind Potenzen von R', () => {
    expect(rounds(4, 50, 3)).toEqual([1, 2, 4, 8]);
    expect(rounds(2, 100, 2)).toEqual([1, 0, 0]);
  });
  it('acht Beispiele, zwei davon können schaden', () => {
    expect(EXAMPLES).toHaveLength(8);
    expect(HARMFUL).toHaveLength(2);
    for (const e of EXAMPLES) expect(EXAMPLE[e].text.en.length).toBeGreaterThan(20);
  });
});

describe('bakterien-viren: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        expect(t.kind).toBe(KINDS[level][(n - 1) % 7]);
        expect(nums(t.question.en)).toEqual(nums(t.question.de));
        const d = t.data as Record<string, number>;
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
          expect(checkAnswer(t, String(t.answer))).toBe(true);
          expect(checkAnswer(t, String((t.answer % 4) + 1))).toBe(false);
        } else {
          expect(nums(t.solution.en)).toEqual(nums(t.solution.de));
          expect(checkAnswer(t, String(Math.round(t.answer * 100) / 100).replace('.', ','))).toBe(true);
          expect(checkAnswer(t, String(t.answer * 1.5 + 1))).toBe(false);
        }
        if (t.kind === 'teilung') expect(t.answer).toBe(2 ** d.n!);
        if (t.kind === 'nebeneinander') expect(t.answer * d.len!).toBe(d.cell!);
        if (t.kind === 'generationen') {
          expect(t.answer).toBe(d.start! * 2 ** d.n!);
          // die Zeit im Text ergibt genau n Verdopplungen
          const [, x, unit] = /nach ([\d,]+) (Stunden|Minuten)/.exec(t.question.de)!;
          expect((Number(x!.replace(',', '.')) * (unit === 'Stunden' ? 60 : 1)) / d.g!).toBeCloseTo(d.n!, 9);
          if (t.answer >= 1000) for (const sep of ['.', ',', ' ']) expect(checkAnswer(t, String(t.answer).replace(/(\d{3})$/, `${sep}$1`))).toBe(true);
        }
        if (t.kind === 'verhaeltnis') expect(t.answer).toBeCloseTo(d.b! / d.vir!, 9);
        if (t.kind === 'schwelle') expect(t.answer).toBeCloseTo(100 * threshold(d.r0!), 9);
        if (t.kind === 'reffektiv') expect(t.answer).toBeCloseTo(effective(d.r0!, d.p!), 9);
      }
  });
});
