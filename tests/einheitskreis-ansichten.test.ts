import { describe, expect, it } from 'vitest';
import einheitskreis from '../src/simulations/mathematik/einheitskreis';
import { coterminal, degToSlope, nearestSpecial, normDeg, refAngle, slopeToDeg, snapRad } from '../src/simulations/mathematik/einheitskreis/model';
import { ADVANCED_CLAIMS, ADVANCED_TYPES, BASIC_CLAIMS, BASIC_TYPES, checkTask, makeTask, parseAnswer, typeOf } from '../src/simulations/mathematik/einheitskreis/tasks';

describe('einheitskreis: Umdrehungen, Bogen und Steigung', () => {
  it('führt Winkel auf [0°; 360°) zurück', () => {
    expect(coterminal(750)).toEqual({ base: 30, k: 2 });
    expect(coterminal(-330)).toEqual({ base: 30, k: -1 });
    expect(coterminal(360)).toEqual({ base: 0, k: 1 });
    expect(coterminal(-90)).toEqual({ base: 270, k: -1 });
    expect(normDeg(-360)).toBe(0);
  });
  it('rastet Bogenlängen nur nahe an Vielfachen von π/12 ein', () => {
    expect(snapRad(3.14)).toBe(Math.PI);
    expect(snapRad(1.57)).toBe(Math.PI / 2);
    expect(snapRad(6.28)).toBe(2 * Math.PI);
    expect(snapRad(1)).toBe(1);
    expect(snapRad(3)).toBe(3);
  });
  it('rechnet Steigung und Winkel um', () => {
    expect(slopeToDeg(100)).toBeCloseTo(45, 12);
    expect(slopeToDeg(12)).toBeCloseTo(6.8428, 3);
    expect(slopeToDeg(35)).toBeCloseTo(19.29, 2);
    expect(degToSlope(10)).toBeCloseTo(17.633, 3);
  });
  it('Bezugswinkel und nächster besonderer Winkel', () => {
    expect([150, 225, 300, 40].map(refAngle)).toEqual([30, 45, 60, 40]);
    expect(nearestSpecial(15)).toBe(0);
    expect(nearestSpecial(75)).toBe(60);
    expect(nearestSpecial(345)).toBe(330);
  });
});

describe('einheitskreis: Antworten lesen', () => {
  it('versteht π, Wurzeln, Brüche und Dezimalzahlen', () => {
    for (const s of ['√3/2', 'wurzel3/2', 'Wurzel 3 / 2', 'sqrt(3)/2', 'sin 60° = √3/2']) expect(parseAnswer(s), s).toBeCloseTo(0.8660254, 6);
    expect(parseAnswer('−√2/2')).toBeCloseTo(-0.7071068, 6);
    expect(parseAnswer('-1/√2')).toBeCloseTo(-0.7071068, 6);
    expect(parseAnswer('5π/6')).toBeCloseTo(2.617994, 6);
    expect(parseAnswer('5 pi / 6')).toBeCloseTo(2.617994, 6);
    expect(parseAnswer('0,87')).toBe(0.87);
    expect(parseAnswer('−4/5')).toBe(-0.8);
    expect(parseAnswer('150°')).toBe(150);
    expect(parseAnswer('35 %')).toBe(35);
    for (const s of ['', 'abc', '1/0', '2/3/4', '√']) expect(parseAnswer(s), s).toBeNull();
  });
});

describe('einheitskreis: Aufgaben', () => {
  const all = [1, 2].flatMap((level) => Array.from({ length: 200 }, (_, i) => makeTask(i + 1, level as 1 | 2)));

  it('hat mindestens 14 Arten in zwei Niveaus, Nummer und Art hängen fest zusammen', () => {
    expect(BASIC_TYPES.length + ADVANCED_TYPES.length).toBeGreaterThanOrEqual(14);
    expect(typeOf(1, 1)).toBe('quadrant');
    expect(typeOf(10, 1)).toBe('quadrant');
    expect(typeOf(3, 2)).toBe('pyth');
    expect(makeTask(5, 2)).toEqual(makeTask(5, 2));
  });

  it('akzeptiert die eigene Lösung und lehnt eine falsche ab', () => {
    for (const t of all) {
      expect(checkTask(t, String(t.answer)).ok, `${t.type}: ${t.question.de}`).toBe(true);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      } else expect(checkTask(t, String(t.answer + 3)).ok, t.question.de).toBe(false);
      for (const s of [t.question, t.solution, t.hint]) {
        expect(s.de.trim()).not.toBe('');
        expect(s.en.trim()).not.toBe('');
        expect(s.de + s.en).not.toMatch(/undefined|NaN|null/);
      }
    }
  });

  it('„Stimmt das?“ mischt wahre und falsche Aussagen', () => {
    for (const type of ['truth', 'truthAdv']) {
      const answers = new Set(all.filter((t) => t.type === type).map((t) => t.answer));
      expect([...answers].sort()).toEqual([1, 2]);
    }
    for (const list of [BASIC_CLAIMS, ADVANCED_CLAIMS]) {
      expect(list.some((c) => c.truth)).toBe(true);
      expect(list.some((c) => !c.truth)).toBe(true);
    }
  });

  it('Wahrheitswerte stimmen (von Hand geprüft, numerisch nachgerechnet)', () => {
    const r = (d: number) => (d * Math.PI) / 180;
    const truth = new Map([...BASIC_CLAIMS, ...ADVANCED_CLAIMS].map((c) => [c.de, c.truth]));
    expect(truth.get('sin 30° = sin 150°')).toBe(Math.abs(Math.sin(r(30)) - Math.sin(r(150))) < 1e-9);
    expect(truth.get('sin 60° = 1/2')).toBe(Math.abs(Math.sin(r(60)) - 0.5) < 1e-9);
    expect(truth.get('sin 390° = sin 30°')).toBe(true);
    expect(truth.get('cos 750° = cos 30°')).toBe(true);
    expect(truth.get('cos 225° = sin 225°')).toBe(true);
    expect(truth.get('tan 90° = 0')).toBe(false);
  });

  it('Werte von Hand', () => {
    for (const t of all) {
      if (t.sketch.kind === 'point' && t.type === 'pyth') {
        expect(t.sketch.x ** 2 + t.sketch.y ** 2).toBeCloseTo(1, 12);
        expect(Math.abs(t.answer)).toBeLessThan(1);
      }
      if (t.sketch.kind === 'mirror') {
        const f = t.sketch.fn === 'sin' ? Math.sin : Math.cos;
        expect(f((t.sketch.other * Math.PI) / 180)).toBeCloseTo(f((t.sketch.deg * Math.PI) / 180), 12);
        expect(t.answer).toBe(t.sketch.other);
        expect(t.answer).not.toBe(t.sketch.deg);
      }
      if (t.type === 'turns' && t.sketch.kind === 'ray') expect(normDeg(t.sketch.deg)).toBe(t.answer);
      if (t.type === 'slopeAngle' && t.sketch.kind === 'ramp') expect(t.answer).toBeCloseTo(slopeToDeg(t.sketch.percent), 10);
      if (t.type === 'arcRad' && t.sketch.kind === 'arc') expect(t.answer).toBeCloseTo((t.sketch.r * t.sketch.deg * Math.PI) / 180, 10);
      if (t.type === 'toRad' && t.sketch.kind === 'ray') expect(t.answer).toBeCloseTo((t.sketch.deg * Math.PI) / 180, 12);
    }
  });
});

describe('einheitskreis: Links', () => {
  const keys = einheitskreis.params.map((p) => p.key);
  it('behält die alten Schlüssel und Standardwerte', () => {
    for (const k of ['mode', 'angle', 'rel', 'fn', 'cv', 'q', 'unit', 'sin', 'cos', 'tan', 'snap', 'show', 'speed']) expect(keys).toContain(k);
    expect(einheitskreis.params.find((p) => p.key === 'mode')!.default).toBe('explore');
  });
  it('hat 12 bis 20 Beispiele', () => {
    expect(einheitskreis.presets!.length).toBeGreaterThanOrEqual(12);
    expect(einheitskreis.presets!.length).toBeLessThanOrEqual(20);
  });
});
