/** Rechnungen der neuen Ansichten und der Übungsaufgaben; Sollwerte von Hand gerechnet. */
import { describe, expect, it } from 'vitest';
import { foldNet, type NetFace3D } from '../src/sim-core';
import { bestRadius, canSurface, fillHeight, ground, netBase, netFaces, scaled, tankVolume, tube, type NetId } from '../src/simulations/mathematik/prisma-zylinder/model';
import { ADVANCED_KINDS, BASIC_KINDS, checkTask, makeTask } from '../src/simulations/mathematik/prisma-zylinder/tasks';

const dims = { a: 12, h: 8, c: 7, d: 2, s: 4 };

describe('Besondere Grundflächen', () => {
  it.each([
    ['trapez', 76, 19 + 2 * Math.hypot(2.5, 8)], // ½ · (12 + 7) · 8
    ['rdreieck', 48, 20 + Math.hypot(12, 8)],
    ['lform', 36, 40], // 12 · 2 + 2 · 6; Umfang wie beim Rechteck 12 × 8
    ['parallel', 96, 24 + 2 * Math.hypot(4, 8)],
  ] as const)('%s: G und u', (kind, area, u) => {
    const g = ground(kind, dims);
    expect(g.area).toBeCloseTo(area, 9);
    expect(g.perimeter).toBeCloseTo(u, 9);
    expect(g.parts.reduce((s, p) => s + p.area, 0)).toBeCloseTo(area, 9);
  });
  it('Trapez mit längerer unterer Seite bleibt richtig', () => {
    const g = ground('trapez', { ...dims, a: 6, c: 10 });
    expect(g.area).toBeCloseTo(64, 9);
    expect(g.parts.reduce((s, p) => s + p.area, 0)).toBeCloseTo(64, 9);
  });
});

describe('Rohr, Dose, Füllen, Verändern', () => {
  it('Stahl- und Betonrohr', () => {
    expect(tube(5, 4, 100, 'stahl').volume).toBeCloseTo(900 * Math.PI, 6);
    expect(tube(5, 4, 100, 'stahl').mass / 1000).toBeCloseTo(22.34, 2);
    expect(tube(30, 25, 200, 'beton').mass / 1000).toBeCloseTo(414.69, 2);
    expect(tube(5, 9, 100, 'stahl').ri).toBe(4.5);
  });
  it('330-ml-Dose: günstigster Radius 3,74 cm mit h = 2r', () => {
    const r = bestRadius(330);
    expect(r).toBeCloseTo(3.745, 3);
    expect(330 / (Math.PI * r * r)).toBeCloseTo(2 * r, 9);
    expect(canSurface(330, 3)).toBeCloseTo(276.55, 2);
    expect(canSurface(330, r)).toBeLessThan(canSurface(330, r - 0.1));
    expect(canSurface(330, r)).toBeLessThan(canSurface(330, r + 0.1));
  });
  it('Fassungsvermögen und Füllhöhe', () => {
    expect(tankVolume('aquarium')).toBe(112000);
    expect(tankVolume('rinne')).toBe(135000);
    expect(tankVolume('tonne') / 1000).toBeCloseTo(254.47, 2);
    expect(fillHeight('aquarium', 0.7)).toBeCloseTo(28, 9);
    expect(fillHeight('rinne', 0.25)).toBeCloseTo(15, 9); // ein Viertel → halbe Höhe
  });
  it('doppelter Radius: V · 4, M · 2, O · 8/3', () => {
    const s = scaled(2, 4, 2, 1);
    expect(s.fv).toBeCloseTo(4, 9);
    expect(s.fm).toBeCloseTo(2, 9);
    expect(s.fo).toBeCloseTo(8 / 3, 9);
  });
});

describe('Netz', () => {
  const d = { g: 4, hg: 3, c: 2, r: 1.5, n: 6 };
  it.each(['dreieck', 'rechteck', 'trapez', 'neck', 'kreis'] as NetId[])('%s: zugeklappt entsteht ein geschlossener Körper', (id) => {
    const base = netBase(id, d);
    const faces = foldNet(netFaces(base.pts, 4) as NetFace3D[], 1);
    const corners = new Set(faces.flat().map((p) => p.map((x) => (Math.round(x * 1e5) / 1e5 || 0).toFixed(4)).join()));
    expect(corners.size).toBe(2 * base.pts.length);
    expect(faces.length).toBe(base.pts.length + 2);
  });
  it('G und u', () => {
    expect(netBase('trapez', d).area).toBeCloseTo(9, 9);
    expect(netBase('kreis', d).perimeter).toBeCloseTo(3 * Math.PI, 9);
  });
});

describe('Üben', () => {
  it('klassische Aufgaben behalten ihre Zahlen', () => {
    const t = makeTask(1, '0');
    expect(t.question.de.replace(/\u00a0/g, ' ')).toContain('g = 3 cm und h_g = 4 cm');
    expect(t.answer).toBe(30);
  });
  it('mindestens 14 Arten in zwei Niveaus, Lösung besteht die Prüfung', () => {
    expect(new Set([...BASIC_KINDS, ...ADVANCED_KINDS]).size).toBeGreaterThanOrEqual(14);
    for (const level of ['0', '1', '2']) {
      for (let q = 1; q <= 200; q++) {
        const t = makeTask(q, level);
        expect(t.answer).toBeGreaterThan(0);
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
        expect(t.question.de).not.toMatch(/undefined|NaN|\{\d/);
        expect(t.solution.map((s) => s.de + s.en).join()).not.toMatch(/undefined|NaN|\{\d/);
        if (t.options) expect(checkTask(t, String((t.answer % t.options.length) + 1))).toBe(false);
        else expect(checkTask(t, String(t.answer * 1.2 + 1))).toBe(false);
      }
    }
  });
  it('Stimmt das? mischt wahre und falsche Aussagen', () => {
    for (const [level, kinds] of [['1', BASIC_KINDS], ['2', ADVANCED_KINDS]] as const) {
      const at = kinds.findIndex((k) => k.startsWith('truth')) + 1;
      const answers = new Set(Array.from({ length: 6 }, (_, i) => makeTask(at + i * kinds.length, level).answer));
      expect(answers).toEqual(new Set([1, 2]));
    }
  });
  it('Zelt: 2,4 · 0,9 + 2 · 1,5 · l', () => {
    for (let q = 4; q <= 200; q += ADVANCED_KINDS.length) {
      const t = makeTask(q, '2');
      expect(t.kind).toBe('tent');
      const s = t.sketch as Extract<typeof t.sketch, { kind: 'tent' }>;
      const [w, h, leg, l] = [s.w, s.h, s.s, s.l].map((x) => Number(x.en.split(/\s/)[0]));
      expect(Math.hypot(w! / 2, h!)).toBeCloseTo(leg!, 9);
      expect(t.answer).toBeCloseTo(w! * h! + 2 * leg! * l!, 9);
    }
  });
});
