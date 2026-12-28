import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import { contraction, DRUG, DRUGS, psp, receptorOpen, shuffled, STEPS, sum } from '../src/simulations/biologie/synapse/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/synapse/tasks';

describe('Verrechnung', () => {
  it('räumlich: 2 EPSP reichen nicht, 3 reichen, ein IPSP dazu hemmt', () => {
    expect(sum(2, 0, 0)).toMatchObject({ peak: -58, spike: null });
    expect(sum(3, 0, 0).peak).toBe(-52);
    expect(sum(3, 0, 0).spike).not.toBeNull();
    expect(sum(3, 1, 0)).toMatchObject({ peak: -57, spike: null });
  });
  it('zeitlich mit 2 ms Abstand: +6,0, +10,9, +14,9, +18,2 mV, erst der vierte Reiz wirkt', () => {
    [6, 10.9, 14.9, 18.2].forEach((x, k) => expect(sum(k + 1, 0, 2).peak + 70).toBeCloseTo(x, 1));
    expect(sum(3, 0, 2).spike).toBeNull();
    expect(sum(4, 0, 2).spike).toBe(11);
  });
  it('zeitlich mit 10 ms Abstand: nie ein Aktionspotenzial', () => {
    const s = sum(6, 0, 10);
    expect(s.spike).toBeNull();
    expect(s.peak + 70).toBeLessThan(9.5);
    expect(s.peak + 70).toBeGreaterThan(9.4);
  });
  it('nur hemmende Signale machen die Spannung negativer, ohne Signale bleibt sie', () => {
    expect(sum(0, 2, 0).peak).toBe(-80);
    expect(sum(0, 0, 0)).toMatchObject({ peak: -70, spike: null });
    expect(sum(0, 0, 0).V(20)).toBe(-70);
  });
  it('ein einzelnes Signal klingt ab', () => {
    expect(psp(-1, 6)).toBe(0);
    expect(psp(10, 6)).toBeCloseTo(6 / Math.E, 6);
    expect(sum(1, 0, 0).V(15)).toBeCloseTo(-70 + 6 / Math.E, 6);
  });
});

describe('Übertragung und Stoffe', () => {
  it('Rezeptoren öffnen erst beim Binden und schließen beim Abbau', () => {
    expect(receptorOpen(3.9)).toBe(0);
    expect(receptorOpen(5.5)).toBe(1);
    expect(receptorOpen(6.9)).toBe(0);
  });
  it('Folge am Muskel: schlaff bei Botulinumtoxin und Curare, Krampf bei E 605', () => {
    for (let p = 0; p < 7; p += 0.25) {
      expect(contraction(p, 'botox')).toBe(0);
      expect(contraction(p, 'curare')).toBe(0);
      expect(contraction(p, 'e605')).toBe(1);
      expect(receptorOpen(p, 'nikotin')).toBe(1);
    }
    expect(contraction(5.9)).toBe(1);
    expect(contraction(1)).toBe(0);
  });
  it('jeder Stoff greift an einem bekannten Schritt an', () => {
    for (const id of DRUGS) expect(DRUG[id].site === null).toBe(id === 'ohne');
    expect(DRUG.botox.site).toBe('vesikel');
    expect(DRUG.e605.site).toBe('abbau');
  });
});

describe('Reihenfolge legen', () => {
  it('mischt alle sieben Karten und liegt nie schon richtig', () => {
    for (let o = 1; o <= 99; o++) {
      const c = shuffled(seededRandom(o * 31));
      expect([...c].sort()).toEqual([...STEPS].sort());
      expect(c).not.toEqual(STEPS);
    }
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
        expect(checkTask(t, `${String(t.answer).replace('.', ',')} mV`)).toBe(true);
        expect(checkTask(t, String(t.answer + 1))).toBe(false);
        expect(t.answer).toBeCloseTo(sum(Number(t.data.e), Number(t.data.i), Number(t.data.dt)).peak, 6);
      }
      if (t.kind === 'feuer') expect(t.answer).toBe(sum(Number(t.data.e), Number(t.data.i), 0).spike !== null ? 1 : 2);
      if (t.kind === 'schritt') expect(Math.floor(t.figure!)).toBe(t.data.i);
    }
  });
});
