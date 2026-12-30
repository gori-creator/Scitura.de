import { describe, expect, it } from 'vitest';
import {
  diauxie,
  DOUBLING_GLC,
  DOUBLING_LAC,
  LAC_ORDER,
  lacState,
  MUTATIONS,
  N_END,
  N_MID,
  removal,
  TAU_E,
  TAU_M,
  timeCourse,
  T_GLC,
  T_LAC_END,
  T_LAC_START,
  T_MAX,
  trpState,
} from '../src/simulations/biologie/genregulation/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/genregulation/tasks';

describe('Genregulation: Lac-Operon (Steckbrief)', () => {
  it('Reihenfolge auf der DNA', () => {
    expect(LAC_ORDER).toEqual(['lacI', 'promotor', 'operator', 'lacZ', 'lacY', 'lacA']);
  });
  it('alle vier Kombinationen von Lactose und Glucose', () => {
    expect(lacState({ lac: false, glu: false })).toMatchObject({ mrna: 0.1, bound: true, camp: true, betaGal: false });
    expect(lacState({ lac: false, glu: true })).toMatchObject({ mrna: 0.1, bound: true, camp: false, betaGal: false });
    expect(lacState({ lac: true, glu: true })).toMatchObject({ mrna: 5, bound: false, camp: false, betaGal: true });
    expect(lacState({ lac: true, glu: false })).toMatchObject({ mrna: 100, bound: false, camp: true, betaGal: true });
  });
});

describe('Genregulation: Mutanten ohne Glucose', () => {
  const st = (mut: (typeof MUTATIONS)[number], lac: boolean) => lacState({ lac, glu: false, mut });
  it('ohne Mutation nur bei Lactose an', () => {
    expect(st('keine', false).betaGal).toBe(false);
    expect(st('keine', true).betaGal).toBe(true);
  });
  it('lacI⁻ und lacOᶜ immer an', () => {
    for (const m of ['i', 'o'] as const)
      for (const lac of [false, true]) expect(st(m, lac)).toMatchObject({ mrna: 100, bound: false, betaGal: true });
  });
  it('lacIˢ und lacP⁻ immer aus', () => {
    for (const m of ['is', 'p'] as const) for (const lac of [false, true]) expect(st(m, lac)).toMatchObject({ mrna: 0.1, betaGal: false, others: false });
    expect(st('is', true)).toMatchObject({ bound: true, inducer: false });
  });
  it('lacZ⁻: geregelt, aber keine wirksame β-Galactosidase', () => {
    for (const lac of [false, true]) {
      expect(st('z', lac).mrna).toBe(st('keine', lac).mrna);
      expect(st('z', lac).betaGal).toBe(false);
    }
    expect(st('z', true).others).toBe(true);
  });
});

describe('Genregulation: Trp-Operon', () => {
  it('Tryptophan macht den Repressor aktiv', () => {
    expect(trpState(false)).toEqual({ bound: false, mrna: 100 });
    expect(trpState(true)).toEqual({ bound: true, mrna: 1.5 });
  });
});

describe('Genregulation: Zeitverlauf', () => {
  const zu = 30;
  const weg = 150;
  it('Zeitkonstanten', () => {
    expect(TAU_M).toBe(3);
    expect(TAU_E).toBe(40);
  });
  it('vor der Zugabe Grundmenge', () => {
    for (const t of [0, 10, 30]) expect(timeCourse(t, zu, weg)).toMatchObject({ m: 0.1, e: 0.1 });
  });
  it('mRNA reagiert schnell, die Enzyme verzögert', () => {
    const a = timeCourse(zu + TAU_M, zu, weg);
    expect(a.m).toBeCloseTo(100 - 99.9 * Math.exp(-1), 6);
    expect(a.e).toBeLessThan(10);
    expect(timeCourse(zu + 30, zu, weg).m).toBeGreaterThan(99.9);
    expect(timeCourse(weg - 1, zu, weg).e).toBeGreaterThan(90);
    expect(timeCourse(weg + 15, zu, weg).m).toBeLessThan(1);
    expect(timeCourse(weg + 15, zu, weg).e).toBeGreaterThan(60);
    expect(timeCourse(T_MAX, zu, weg).e).toBeLessThan(5);
  });
  it('erfüllt dE/dt = (m − E)/τE und läuft ohne Sprünge', () => {
    for (const t of [40, 80, 149, 160, 220]) {
      const h = 1e-4;
      const d = (timeCourse(t + h, zu, weg).e - timeCourse(t - h, zu, weg).e) / (2 * h);
      const s = timeCourse(t, zu, weg);
      expect(d).toBeCloseTo((s.m - s.e) / TAU_E, 4);
    }
    expect(Math.abs(timeCourse(weg + 1e-6, zu, weg).e - timeCourse(weg - 1e-6, zu, weg).e)).toBeLessThan(1e-4);
  });
  it('Entnahme nie vor der Zugabe', () => {
    expect(removal(100, 40)).toBe(105);
    expect(removal(30, 150)).toBe(150);
  });
});

describe('Genregulation: Diauxie', () => {
  it('Verdopplungszeiten und Pause', () => {
    expect(DOUBLING_GLC).toBe(30);
    expect(DOUBLING_LAC).toBe(45);
    expect(T_LAC_START - T_GLC).toBe(30);
    expect(diauxie(30).n).toBeCloseTo(2, 9);
    expect(diauxie(T_LAC_START + 45).n).toBeCloseTo(2 * N_MID, 9);
    for (const t of [T_GLC, T_GLC + 15, T_LAC_START]) expect(diauxie(t).n).toBeCloseTo(N_MID, 9);
    expect(diauxie(T_MAX).n).toBeCloseTo(N_END, 9);
  });
  it('erst Glucose, dann Lactose', () => {
    for (let t = 0; t <= T_LAC_START; t += 5) expect(diauxie(t).lac).toBeCloseTo(100, 9);
    expect(diauxie(T_GLC).glc).toBeCloseTo(0, 9);
    expect(diauxie(T_LAC_END).lac).toBeCloseTo(0, 9);
    expect(diauxie(60).enzyme).toBeLessThan(1);
    expect(diauxie(T_LAC_START).enzyme).toBeCloseTo(100, 6);
  });
});

describe('Genregulation: Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  const all = levels.flatMap((level) => Array.from({ length: 300 }, (_, i) => makeTask(i + 1, level)));

  it('mindestens zwölf Arten auf zwei Niveaus', () => {
    expect(new Set([...KINDS.grund, ...KINDS.erhoeht]).size).toBeGreaterThanOrEqual(12);
  });
  it('die Lösung wird angenommen, Falsches nicht', () => {
    for (const t of all) {
      const right = String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `${t.level} ${t.n}`).toBe(true);
      expect(checkTask(t, String(t.answer + 1)), `${t.level} ${t.n}`).toBe(false);
      expect(checkTask(t, 'abc')).toBeNull();
    }
  });
  it('große Zahlen auch mit Tausendertrennung', () => {
    const t = all.find((x) => x.kind === 'verdopplung' && x.answer >= 1000)!;
    expect(checkTask(t, String(t.answer).replace(/\B(?=(\d{3})+$)/g, ' '))).toBe(true);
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
    const longest = choice.filter((t) => {
      const l = t.choices!.map((c) => c.de.length);
      return l[t.answer - 1] === Math.max(...l) && l.filter((x) => x === Math.max(...l)).length === 1;
    });
    expect(longest.length / choice.length).toBeLessThan(0.45);
  });
  it('das Beispiel beim Ordnen ist nie die Lösung', () => {
    for (const t of all.filter((x) => x.kind === 'ordnen' || x.kind === 'folge')) expect(t.answer, `${t.level} ${t.n}`).not.toBe(2143);
  });
  it('Ordnen: die Ziffern ergeben die Reihenfolge auf der DNA', () => {
    const order = ['Promotor', 'Operator', 'lacZ', 'lacY', 'lacA'];
    for (const t of all.filter((x) => x.kind === 'ordnen')) {
      const f = t.figure as unknown as { items: { de: string }[] };
      const names = String(t.answer).split('').map((d) => f.items[Number(d) - 1]!.de);
      expect(names).toEqual([...names].sort((a, b) => order.indexOf(a) - order.indexOf(b)));
    }
  });
  it('Rechenaufgaben nachgerechnet', () => {
    for (const t of all) {
      if (t.kind === 'verdopplung') expect(t.answer).toBe(Number(t.data.start) * 2 ** (Number(t.data.t) / Number(t.data.d)));
      if (t.kind === 'faktor') expect(t.answer).toBeCloseTo(Number(t.data.a) / Number(t.data.b), 6);
      if (t.kind === 'zustand') {
        const s = lacState({ lac: t.data.lac === 1, glu: t.data.glu === 1 });
        const text = t.choices![t.answer - 1]!.de;
        expect(text.startsWith(s.mrna === 100 ? 'viel' : s.mrna === 5 ? 'wenig' : 'fast keine')).toBe(true);
      }
    }
  });
});
