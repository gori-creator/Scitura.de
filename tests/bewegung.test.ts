import { describe, expect, it } from 'vitest';
import {
  actinGap,
  actinOverlap,
  activeMuscle,
  areaFactor,
  AXES,
  bicepsPath,
  bicepsRatio,
  BICEPS_ARM,
  BONE_COUNT,
  BONE_IDS,
  DUTIES,
  forePoint,
  HAND,
  JOINT_IDS,
  KNEE_PARTS,
  loadArm,
  loadForce,
  MUSCLE_COUNT,
  muscleForce,
  SARCOMERE,
  sarcomereLength,
  thicknessFactor,
  tricepsPath,
  tricepsRatio,
} from '../src/simulations/biologie/bewegung/model';
import { ASK_BONES, checkTask, KINDS, LEVERS, makeTask, type Level } from '../src/simulations/biologie/bewegung/tasks';
import { STRINGS } from '../src/simulations/biologie/bewegung/strings';

describe('Muskeln und Gelenke: Prüfwerte aus dem Steckbrief', () => {
  it('Knochen und Muskeln', () => {
    expect(BONE_COUNT).toBe(206);
    expect(MUSCLE_COUNT).toBe(650);
  });
  it('Hebel am waagerechten Unterarm: Faktor 8', () => {
    expect(BICEPS_ARM).toBe(4);
    expect(HAND).toBe(32);
    expect(loadForce(2)).toBe(20);
    expect(muscleForce(2, 90)).toBeCloseTo(160, 10);
    expect(muscleForce(5, 90)).toBeCloseTo(400, 10);
    expect(muscleForce(0, 90)).toBe(0);
    expect(muscleForce(5, 0)).toBeCloseTo(0, 10);
    expect(loadArm(90)).toBeCloseTo(32, 10);
  });
  it('Volumen gleich: 25 % kürzer', () => {
    expect(areaFactor(0.75)).toBeCloseTo(1.33, 2);
    expect(thicknessFactor(0.75)).toBeCloseTo(1.155, 3);
  });
  it('Gelenkarten und Achsen', () => {
    expect(AXES).toEqual({ kugel: 3, scharnier: 1, sattel: 2, dreh: 1 });
    expect(JOINT_IDS).toHaveLength(4);
  });
  it('Sarkomer 2,2 bis 1,6 µm, Filamente gleich lang', () => {
    expect(sarcomereLength(0)).toBeCloseTo(2.2, 10);
    expect(sarcomereLength(100)).toBeCloseTo(1.6, 10);
    expect(SARCOMERE.myosin).toBe(1.6);
    expect(SARCOMERE.actin).toBe(1.0);
    expect(actinGap(2.2)).toBeCloseTo(0.2, 10);
    expect(actinGap(1.6)).toBeCloseTo(-0.4, 10);
    for (let k = 10; k <= 100; k += 10) expect(actinOverlap(sarcomereLength(k))).toBeGreaterThanOrEqual(actinOverlap(sarcomereLength(k - 10)));
  });
});

describe('Muskeln und Gelenke: Arm', () => {
  it('beim Beugen wird der Bizeps kürzer und der Trizeps länger', () => {
    for (let w = 5; w <= 140; w += 5) {
      expect(bicepsPath(w)).toBeLessThan(bicepsPath(w - 5));
      expect(tricepsPath(w)).toBeGreaterThan(tricepsPath(w - 5));
      expect(bicepsRatio(w)).toBeLessThanOrEqual(1);
      expect(tricepsRatio(w)).toBeLessThanOrEqual(1);
    }
    expect(bicepsRatio(140)).toBeGreaterThan(0.7);
    expect(bicepsRatio(140)).toBeLessThan(0.78);
  });
  it('Ansatz des Bizeps 4 cm vom Drehpunkt bei jedem Winkel', () => {
    for (let w = 0; w <= 140; w += 20) {
      const p = forePoint(w, BICEPS_ARM);
      expect(Math.hypot(p.x, p.y)).toBeCloseTo(4, 10);
    }
  });
  it('Gegenspieler: nie beide, ohne Muskel keiner', () => {
    expect(activeMuscle('beuger', 0, 90, 0)).toBe('bizeps');
    expect(activeMuscle('strecker', 0, 90, 0)).toBe('trizeps');
    expect(activeMuscle('keiner', -1, 90, 5)).toBeNull();
    expect(activeMuscle('wechsel', 1, 50, 0)).toBe('bizeps');
    expect(activeMuscle('wechsel', -1, 50, 0)).toBe('trizeps');
    expect(activeMuscle('wechsel', 0, 90, 2)).toBe('bizeps');
    expect(activeMuscle('wechsel', 0, 90, 0)).toBeNull();
  });
  it('Listen ohne Doppel, jeder Knochen und jedes Gelenkteil hat Texte', () => {
    expect(new Set(BONE_IDS).size).toBe(BONE_IDS.length);
    for (const b of BONE_IDS) {
      expect(STRINGS.de[`b_${b}`] && STRINGS.de[`bx_${b}`]).toBeTruthy();
      expect(DUTIES[b].length).toBeGreaterThan(0);
    }
    for (const k of KNEE_PARTS) expect(STRINGS.en[`kp_${k}`] && STRINGS.en[`kx_${k}`]).toBeTruthy();
  });
});

describe('Muskeln und Gelenke: Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  const all = levels.flatMap((level) => Array.from({ length: 360 }, (_, i) => makeTask(i + 1, level)));

  it('mindestens zwölf Arten auf zwei Niveaus', () => {
    expect(new Set([...KINDS.grund, ...KINDS.erhoeht]).size).toBeGreaterThanOrEqual(12);
  });
  it('die Lösung wird angenommen, Falsches nicht', () => {
    for (const t of all) {
      const right = t.choices ? String(t.answer) : t.answer.toFixed(Number.isInteger(t.answer) ? 0 : 2).replace('.', ',');
      expect(checkTask(t, right), `${t.level} ${t.n}`).toBe(true);
      expect(checkTask(t, String(t.answer + 1)), `${t.level} ${t.n}`).toBe(false);
      expect(checkTask(t, 'abc')).toBeNull();
    }
  });
  it('Antworten sind eindeutig und in beiden Sprachen da', () => {
    for (const t of all) {
      expect(t.question.de && t.question.en && t.solution.de && t.solution.en).toBeTruthy();
      if (!t.choices) continue;
      for (const lang of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[lang])).size, `${t.level} ${t.n}`).toBe(t.choices.length);
    }
  });
  it('die richtige Antwort ist nicht immer die längste', () => {
    const choice = all.filter((t) => t.choices);
    for (const lang of ['de', 'en'] as const) {
      const longest = choice.filter((t) => {
        const l = t.choices!.map((c) => c[lang].length);
        return l[t.answer - 1] === Math.max(...l) && l.filter((x) => x === Math.max(...l)).length === 1;
      });
      expect(longest.length / choice.length, lang).toBeLessThan(0.45);
    }
  });
  it('Rechenaufgaben nachgerechnet', () => {
    for (const [kg, a, b] of LEVERS) expect(Number.isInteger((kg * 10 * b) / a)).toBe(true);
    for (const t of all) {
      if (t.kind === 'hebel') expect(t.answer * Number(t.data.a)).toBeCloseTo(Number(t.data.kg) * 10 * Number(t.data.b), 8);
      if (t.kind === 'last') expect(t.answer * 10 * 32).toBeCloseTo(Number(t.data.force) * 4, 8);
      if (t.kind === 'weg') expect(t.answer).toBe(Number(t.data.d) * 8);
      if (t.kind === 'volumen') {
        const area = 1 / (1 - Number(t.data.p) / 100);
        expect(t.answer).toBeCloseTo(t.data.area ? area : Math.sqrt(area), 10);
      }
      if (t.kind === 'sarkomer') expect(t.answer).toBeCloseTo([27, 0.2, 0.4][Number(t.data.which)]!, 10);
    }
  });
  it('jeder Knochen kommt einmal dran, auch wenn man nur die Knochen-Aufgaben macht', () => {
    const asked = all.filter((t) => t.kind === 'knochen').map((t) => t.data.bone);
    expect(new Set(asked.slice(0, ASK_BONES.length)).size).toBe(ASK_BONES.length);
  });
  it('Ordnen: vom Muskel zur Myofibrille', () => {
    for (const t of all.filter((x) => x.kind === 'folge')) {
      const items = (t.figure as unknown as { items: { de: string }[] }).items;
      const names = String(t.answer)
        .split('')
        .map((d) => items[Number(d) - 1]!.de);
      expect(names).toEqual(['Muskel', 'Faserbündel', 'Faser', 'Myofibrille']);
    }
  });
});
