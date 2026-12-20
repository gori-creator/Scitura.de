import { describe, expect, it } from 'vitest';
import { motion } from '../src/sim-core';
import { OX_TIMELINE, type OxKind } from '../src/simulations/chemie/oxidation-alkohole/model';
import { oxTrack } from '../src/simulations/chemie/oxidation-alkohole/track';

describe('Bewegungssystem', () => {
  it('Kurven laufen von 0 nach 1 und sind begrenzt', () => {
    for (const c of [motion.move, motion.enter, motion.pop]) {
      expect(c(0)).toBeCloseTo(0, 6);
      expect(c(1)).toBeCloseTo(1, 6);
      expect(c(-1)).toBeCloseTo(0, 6);
      expect(c(2)).toBeCloseTo(1, 6);
    }
    // move ist in der Mitte symmetrisch, enter startet schnell, pop schwingt nur wenig über
    expect(motion.move(0.5)).toBeCloseTo(0.5, 6);
    expect(motion.enter(0.2)).toBeGreaterThan(0.4);
    const max = Math.max(...Array.from({ length: 101 }, (_, i) => motion.pop(i / 100)));
    expect(max).toBeGreaterThan(1.0);
    expect(max).toBeLessThan(1.08);
  });

  it('Aufploppen: 0,9 → 1,06 → 1', () => {
    expect(motion.popScale(0)).toBeCloseTo(0.9, 6);
    expect(motion.popScale(0.55)).toBeCloseTo(1.06, 6);
    expect(motion.popScale(1)).toBeCloseTo(1, 6);
  });

  it('Flug teilt sich in Pfad, Gleiten und Ankunft ohne Lücke', () => {
    const s = motion.flightSegments('x', [2, 7]);
    expect(s.map((x) => x.key)).toEqual(['x.draw', 'x.glide', 'x.settle']);
    expect(s[0]!.from).toBeCloseTo(2, 9);
    expect(s[0]!.to).toBeCloseTo(s[1]!.from, 9);
    expect(s[1]!.to).toBeCloseTo(s[2]!.from, 9);
    expect(s[2]!.to).toBeCloseTo(7, 9);
  });

  it('Zeitleiste hängt nur von der Zeit ab (auch rückwärts springen)', () => {
    const tr = motion.createTrack([{ key: 'a', from: 1, to: 3, curve: 'move' }]);
    expect(tr.at(0, 'a')).toBe(0);
    expect(tr.at(2, 'a')).toBeCloseTo(0.5, 3);
    expect(tr.at(10, 'a')).toBe(1);
    expect(tr.at(2, 'a')).toBeCloseTo(0.5, 3);
    expect(tr.at(0.2, 'a')).toBe(0);
    expect(tr.at(1, 'unbekannt')).toBe(1);
  });

  it('Oxidationsspur folgt den Zeitfenstern von OX_TIMELINE', () => {
    for (const kind of ['dehydro', 'insertO', 'none'] as OxKind[]) {
      const tr = oxTrack(kind);
      const { win, total } = OX_TIMELINE[kind];
      expect(tr.at(0, 'in')).toBe(0);
      expect(tr.at(total, 'out')).toBe(1);
      for (const key of ['fly1', 'fly2', 'hop1', 'hop2'] as const) {
        const w = win[key];
        if (!w) continue;
        expect(tr.at(w[0] - 0.01, `${key}.draw`)).toBe(0);
        expect(tr.at(w[1], `${key}.settle`)).toBeCloseTo(1, 6);
        // Reihenfolge innerhalb eines Flugs: erst Pfad, dann Gleiten, dann Ankunft
        const mid = w[0] + (w[1] - w[0]) * 0.5;
        expect(tr.at(mid, `${key}.draw`)).toBeCloseTo(1, 6);
        expect(tr.at(mid, `${key}.glide`)).toBeGreaterThan(0);
        expect(tr.at(mid, `${key}.settle`)).toBe(0);
      }
    }
  });
});
