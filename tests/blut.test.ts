import { describe, expect, it } from 'vitest';
import { checkAnswer } from '../src/sim-core/bio';
import { abo, at, clumps, conflicts, donors, fits, groupName, GROUPS, layers, leak, redCells, renewal, SAMPLES, settled, share, slide, SLIDE, WHITES } from '../src/simulations/biologie/blut/model';
import { KINDS, makeTask } from '../src/simulations/biologie/blut/tasks';

const G = (n: string) => GROUPS.find((g) => groupName(g) === n)!;

describe('Blut', () => {
  it('Zentrifuge: Schichten ergeben zusammen das ganze Röhrchen', () => {
    for (const t of [0, 1, 4, 10])
      for (const hk of [30, 45, 55]) {
        const k = layers(t, hk);
        expect(k.plasma + k.buffy + k.red).toBeCloseTo(1, 12);
      }
    expect(settled(0)).toBe(0);
    expect(layers(10, 45).plasma).toBeCloseTo(0.55, 9);
    expect(settled(5)).toBeGreaterThan(settled(2));
  });
  it('Ausstrich: fünf verschiedene weiße Zellen, keine Überlappung, alles im Bild', () => {
    const s = slide();
    expect(s.filter((c) => c.kind === 'weiss').map((c) => c.type)).toEqual([0, 1, 2, 3, 4]);
    expect(s.slice(0, WHITES).every((c) => c.kind === 'weiss')).toBe(true);
    expect(s.filter((c) => c.kind === 'rot').length).toBeGreaterThan(600);
    expect(s.filter((c) => c.kind === 'platte').length).toBeGreaterThan(40);
    for (const c of s) expect(c.x >= c.r && c.x <= SLIDE.w - c.r && c.y >= c.r && c.y <= SLIDE.h - c.r).toBe(true);
    for (let i = 0; i < 200; i++) for (let j = 0; j < i; j++) expect(Math.hypot(s[i]!.x - s[j]!.x, s[i]!.y - s[j]!.y)).toBeGreaterThan(0.95 * (s[i]!.r + s[j]!.r));
  });
  it('Wunde bleibt ohne Plättchen oder Calcium stehen', () => {
    expect(at(4, true, true)).toBe(4);
    expect(at(4, true, false)).toBe(2);
    expect(at(4, false, true)).toBe(1);
    expect(at(1, true, false)).toBe(1);
    for (let i = 1; i < 5; i++) expect(leak(i)).toBeLessThan(leak(i - 1));
    expect(leak(4)).toBe(0);
  });
  it('Gruppen: acht verschiedene, Testkarte eindeutig', () => {
    expect(GROUPS.map(groupName)).toEqual(['0−', '0+', 'A−', 'A+', 'B−', 'B+', 'AB−', 'AB+']);
    expect(new Set(GROUPS.map((g) => [0, 1, 2].map((i) => clumps(g, i)).join())).size).toBe(8);
    expect([...SAMPLES].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });
  it('Verträglichkeit wie im Steckbrief', () => {
    for (const g of GROUPS) {
      expect(fits(g, g, 'zellen') && fits(g, g, 'plasma')).toBe(true);
      expect(fits(g, G('0−'), 'zellen')).toBe(true);
      expect(fits(G('AB+'), g, 'zellen')).toBe(true);
      expect(fits(g, G('AB+'), 'plasma')).toBe(true);
      expect(fits(G('0+'), g, 'plasma')).toBe(true);
    }
    expect(GROUPS.filter((g) => fits(G('B−'), g, 'zellen')).map(groupName)).toEqual(['0−', 'B−']);
    expect(conflicts(G('A−'), G('AB+'), 'zellen')).toEqual(['B', 'D']);
    expect(donors(G('B−'), 'zellen')).toBeCloseTo(7.8, 9);
    expect(GROUPS.reduce((s, g) => s + share(g), 0)).toBeCloseTo(100, 9);
    expect(abo(G('AB−'))).toBe('AB');
  });
  it('Nachschub: 25 Billionen Zellen, 2,4 Millionen je Sekunde', () => {
    expect(redCells(5, 5)).toBe(25);
    expect(renewal(25, 120)).toBeCloseTo(2.41, 2);
  });
  it('Aufgaben: lösbar, Antworten verschieden, Regeln nachgerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as const) {
      const seen = new Set<string>();
      for (let n = 1; n <= 90; n++) {
        const t = makeTask(n, level);
        seen.add(t.kind);
        expect(checkAnswer(t, String(t.answer))).toBe(true);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
        }
        const d = t.data;
        if (t.kind === 'zellen' || t.kind === 'spendeplasma') {
          const ok = t.choices!.filter((c) => fits(GROUPS[Number(d.e)]!, G(c.de), d.plasma ? 'plasma' : 'zellen'));
          expect(ok.length).toBe(1);
          expect(ok[0]!.de).toBe(groupName(GROUPS[Number(d.right)]!));
        }
        if (t.kind === 'plasma') expect(t.answer).toBeCloseTo((Number(d.v) * (100 - Number(d.h))) / 100, 9);
      }
      expect([...seen].sort()).toEqual([...KINDS[level]].sort());
    }
  });
});
