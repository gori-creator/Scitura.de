import { describe, expect, it } from 'vitest';
import { checkAnswer } from '../src/sim-core/bio';
import { choices, day, denitrify, fed, nitrate, nitrify, nodules, PLACES, POTS, rotation, size, SOURCES, total, trip, WAYS, year } from '../src/simulations/biologie/stickstoffkreislauf/model';
import { WAY } from '../src/simulations/biologie/stickstoffkreislauf/names';
import { KINDS, makeTask } from '../src/simulations/biologie/stickstoffkreislauf/tasks';

describe('Stickstoffkreislauf', () => {
  it('Wege: überall geht es weiter, Kennungen eindeutig, Texte da', () => {
    expect(new Set(WAYS.map((w) => w.id)).size).toBe(WAYS.length);
    for (const p of PLACES) {
      expect(choices(p).length).toBeGreaterThan(0);
      expect(WAYS.some((w) => w.to === p)).toBe(true);
    }
    for (const w of WAYS) expect(WAY[w.id]!.why.de.length).toBeGreaterThan(20);
    expect(trip('acgm').map((w) => w.to)).toEqual(['ammonium', 'nitrat', 'wasser', 'reste']);
    expect(trip('axg').length).toBe(1);
    expect(trip('aceikc').length).toBe(6);
  });
  it('Bakterien: Stickstoff bleibt erhalten, Sauerstoff entscheidet', () => {
    let s = { nh: 60, no: 20, gas: 0 };
    for (let i = 0; i < 30; i++) s = day(s, 8);
    expect(s.nh + s.no + s.gas).toBeCloseTo(80, 9);
    expect(denitrify(20)).toBe(0);
    expect(nitrify(0)).toBe(0);
    expect(day({ nh: 60, no: 20, gas: 0 }, 20)).toEqual({ nh: 45, no: 35, gas: 0 });
    expect(day({ nh: 60, no: 20, gas: 0 }, 0)).toEqual({ nh: 60, no: 15, gas: 5 });
  });
  it('Topfversuch: genau drei Töpfe hungern', () => {
    expect(POTS.length).toBe(8);
    expect(POTS.map(fed)).toEqual([false, true, true, true, false, false, true, true]);
    expect(size(POTS[1]!, 8)).toBeGreaterThan(0.95);
    expect(size(POTS[5]!, 8)).toBeLessThan(0.4);
    expect(POTS.map(nodules)).toEqual([0, 1, 0, 0.25, 0, 0, 0, 0]);
  });
  it('Acker wie im Steckbrief, Bilanz geht auf', () => {
    const y = year('w', 180, false);
    expect(y.harvest).toBe(160);
    expect(y.leach).toBe(30);
    expect(nitrate(30, 250)).toBeCloseTo(53.2, 1);
    expect(nitrate(year('w', 180, true).leach, 250)).toBeCloseTo(17.7, 1);
    for (const c of ['w', 'm', 'k'] as const)
      for (const d of [0, 100, 250])
        for (const z of [true, false]) {
          const n = year(c, d, z);
          expect(n.fertiliser + n.fix + 10).toBeCloseTo(n.harvest + n.cover + n.leach, 9);
          expect(n.leach).toBeGreaterThanOrEqual(0);
        }
    expect(rotation('kx')).toEqual(['k', 'w', 'w', 'w']);
  });
  it('Welt: 203 aus der Natur, 210 vom Menschen', () => {
    expect(total('', false)).toBe(203);
    expect(total('', true)).toBe(210);
    expect(total('00000')).toBe(0);
    expect(SOURCES.length).toBe(5);
  });
  it('Aufgaben: lösbar, Antworten verschieden, Zahlen nachgerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as const) {
      const seen = new Set<string>();
      for (let n = 1; n <= 72; n++) {
        const t = makeTask(n, level);
        seen.add(t.kind);
        expect(checkAnswer(t, String(t.answer))).toBe(true);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
        }
        const d = t.data;
        if (t.kind === 'rest') expect(t.answer).toBe(Number(d.dose) - Number(d.crop));
        if (t.kind === 'bilanz') expect(t.answer).toBe(Number(d.dose) + 10 - 160 - (d.cover ? 20 : 0));
        if (t.kind === 'nitrat') expect(t.answer).toBe(Math.round((443 * Number(d.leach)) / Number(d.water)));
        if (t.kind === 'anteil') expect(t.answer).toBe(Math.round((100 * SOURCES[Number(d.i)]!.amount) / 413));
      }
      expect([...seen].sort()).toEqual([...KINDS[level]].sort());
    }
  });
});
