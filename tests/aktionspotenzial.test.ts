import { describe, expect, it } from 'vitest';
import { at, fires, frequency, goldman, HH, naGate, needed, nernst, pair, peak, phaseAt, phases, REST, secondFires, share, single, speed, spikes, train, travel } from '../src/simulations/biologie/aktionspotenzial/model';
import { checkTask, KINDS, makeTask, phaseTime, type Level } from '../src/simulations/biologie/aktionspotenzial/tasks';

const base = { kA: REST.kA, naA: REST.naA, pna: REST.pna };

describe('Ruhepotenzial', () => {
  it('Prüfwerte nach Nernst und Goldman', () => {
    expect(nernst(5, 140)).toBeCloseTo(-89.1, 1);
    expect(nernst(145, 12)).toBeCloseTo(66.6, 1);
    expect(goldman(base)).toBeCloseTo(-67.3, 1);
  });
  it('mehr K⁺ außen oder mehr Durchlässigkeit für Na⁺ macht die Spannung weniger negativ', () => {
    expect(goldman({ ...base, kA: 40 })).toBeGreaterThan(goldman(base) + 20);
    expect(goldman({ ...base, pna: 1 })).toBeGreaterThan(goldman(base) + 40);
    expect(goldman({ ...base, pna: 0 })).toBeLessThan(goldman(base));
  });
});

describe('Aktionspotenzial (Hodgkin und Huxley)', () => {
  it('ohne Reiz bleibt die Spannung in Ruhe', () => {
    for (const x of single(0)) expect(Math.abs(x.V - HH.rest)).toBeLessThan(0.6);
  });
  it('alles oder nichts: 15 reicht nicht, 16 reicht', () => {
    expect(fires(single(14))).toBe(false);
    expect(peak(single(14))).toBeCloseTo(-57.5, 0);
    expect(fires(single(15))).toBe(false);
    expect(fires(single(16))).toBe(true);
    expect(peak(single(60)) - peak(single(30))).toBeLessThan(4);
  });
  it('Nachpotenzial liegt unter dem Ruhepotenzial', () => {
    expect(Math.min(...single(30).map((x) => x.V))).toBeCloseTo(-76, 0);
  });
  it('Kanäle: erst Na⁺ offen, dann inaktiviert, dann wieder bereit', () => {
    const s = single(30);
    expect(naGate(at(s, 0.5))).toBe('zu');
    expect(naGate(at(s, phaseTime('auf')))).toBe('offen');
    expect(naGate(at(s, phases(s)!.nach))).toBe('inaktiv');
    expect(naGate(at(s, 8))).toBe('zu');
  });
  it('Phasen folgen aufeinander', () => {
    const p = phases(single(30))!;
    expect(p.reiz < p.auf && p.auf < p.ab && p.ab < p.nach).toBe(true);
    expect(phaseAt(single(30), 0.5)).toBe('ruhe');
    expect(phaseAt(single(30), 8.8)).toBe('ruhe');
    expect(phases(single(10))).toBeNull();
  });
  it('nur ein winziger Teil der Ionen strömt durch die Membran', () => {
    const e = single(30).at(-1)!;
    expect(share(e.na, REST.naI)).toBeLessThan(0.005);
    expect(share(e.k, REST.kI)).toBeLessThan(0.0005);
    expect(e.na).toBeGreaterThan(1);
  });
});

describe('Refraktärzeit und Reizstärke', () => {
  it('nach 2 ms wirkt auch 120 nicht, nach 3 ms 60, nach 5 ms 30', () => {
    expect(secondFires(1.5, 120)).toBe(false);
    expect(secondFires(2, 120)).toBe(false);
    expect(secondFires(3, 30)).toBe(false);
    expect(secondFires(3, 60)).toBe(true);
    expect(secondFires(4, 30)).toBe(false);
    expect(secondFires(5, 30)).toBe(true);
  });
  it('Grenzlinie passt zum Versuch', () => {
    for (const g of [3, 4, 5, 8]) {
      const n = needed(g)!;
      expect(secondFires(g, n + 1)).toBe(true);
      expect(secondFires(g, n - 2)).toBe(false);
    }
    expect(needed(3)!).toBeGreaterThan(needed(5)!);
  });
  it('das erste Aktionspotenzial entsteht immer', () => {
    expect(fires(pair(1, 0))).toBe(true);
  });
  it('stärkerer Dauerreiz: häufiger, nicht höher', () => {
    expect(frequency(5)).toBe(0);
    const f = [8, 10, 15, 20, 30, 40, 50].map(frequency);
    for (let i = 1; i < f.length; i++) expect(f[i]!).toBeGreaterThan(f[i - 1]!);
    expect(f[1]!).toBeCloseTo(163, -1);
    expect(peak(train(50), 20)).toBeLessThanOrEqual(peak(train(10), 20));
  });
});

describe('Erregungsleitung', () => {
  it('Prüfwerte', () => {
    expect(speed(20, true)).toBe(120);
    expect(speed(1, false)).toBe(1);
    expect(travel(1, 1)).toBe(1000);
    expect(travel(1, 120)).toBeCloseTo(8.3, 1);
    for (let d = 1; d <= 20; d++) expect(speed(d, true)).toBeGreaterThan(speed(d, false));
  });
});

describe('Aufgaben', () => {
  it.each(['grund', 'erhoeht'] as Level[])('%s: Antworten stimmen und sind eindeutig', (level) => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n, level);
      expect(t.kind).toBe(KINDS[level][(n - 1) % 6]);
      expect(checkTask(t, 'x')).toBeNull();
      if (t.choices) {
        for (const l of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[l])).size).toBe(t.choices.length);
        t.choices.forEach((_, i) => expect(checkTask(t, String(i + 1))).toBe(i + 1 === t.answer));
      } else {
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
        expect(checkTask(t, String(t.answer + 4 * t.tol + 1))).toBe(false);
      }
      const d = t.data;
      if (t.kind === 'zeit') expect(t.answer).toBeCloseTo((1000 * Number(d.m)) / Number(d.v), 6);
      if (t.kind === 'nernst') expect(Math.abs(t.answer - 61.5 * Math.log10(Number(d.o) / Number(d.i)))).toBeLessThan(0.2);
      if (t.kind === 'takt') expect(t.answer).toBe(spikes(train(Number(d.I))).filter((x) => x < 50).length * 20);
      if (t.kind === 'refrak') expect(t.answer).toBe(secondFires(Number(d.ab), Number(d.r2)) ? 1 : 2);
      if (t.kind === 'kalium') expect(t.choices![t.answer - 1]!.de.includes('weniger')).toBe(goldman({ ...base, kA: Number(d.k) }) > goldman(base));
      if (t.kind === 'phase') expect(phaseAt(single(30), t.figure!.type === 'kurve' ? t.figure!.t : 0)).toBe(d.p);
    }
  });
});
