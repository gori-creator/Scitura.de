import { describe, expect, it } from 'vitest';
import {
  assign,
  BARRIER_OF,
  BARRIERS,
  beforeFertilisation,
  BEAK,
  CARD_ORDER,
  chromosomeCount,
  CHROMOSOMES,
  crowMix,
  distance,
  DRIFT_GENS,
  driftLine,
  driftLines,
  EXAMPLES,
  fertile,
  FINCHES,
  formula,
  gensFor,
  greyShare,
  hybridCount,
  hybridFertility,
  isRight,
  MULE,
  PAIR,
  PLANTS,
  rightCount,
  solvedAssign,
  spread,
  unpaired,
  WHEAT,
  ZONE_KM,
  zoneOf,
} from '../src/simulations/biologie/artbildung/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/artbildung/tasks';
import { STRINGS } from '../src/simulations/biologie/artbildung/strings';

describe('Artbildung: Chromosomen und Arten', () => {
  it('Pferd, Esel, Maultier', () => {
    expect(CHROMOSOMES).toEqual({ pferd: 64, esel: 62 });
    expect(MULE).toBe(63);
    expect(hybridCount(64, 62)).toBe(63);
  });
  it('Urteile zu den vier Paaren', () => {
    expect(PAIR['dogge-dackel']).toMatchObject({ offspring: 'ja', verdict: 'eine' });
    expect(PAIR['pferd-esel']).toMatchObject({ offspring: 'steril', verdict: 'zwei' });
    expect(PAIR['amsel-singdrossel']).toMatchObject({ offspring: 'nein', verdict: 'zwei' });
    expect(PAIR['raben-nebelkraehe']).toMatchObject({ offspring: 'ja', verdict: 'streit' });
  });
  it('Weizen: Zahlen und Fruchtbarkeit', () => {
    const count = (id: keyof typeof PLANTS) => chromosomeCount(PLANTS[id]);
    expect([count('einkorn'), count('wildgras'), count('ab'), count('emmer'), count('ziegengras'), count('abd'), count('weizen')]).toEqual([14, 14, 14, 28, 14, 21, 42]);
    expect(formula(PLANTS.emmer)).toBe('AABB');
    expect(formula(PLANTS.weizen)).toBe('AABBDD');
    expect(fertile(PLANTS.ab)).toBe(false);
    expect(fertile(PLANTS.abd)).toBe(false);
    expect(unpaired(PLANTS.abd)).toBe(21);
    for (const id of ['einkorn', 'wildgras', 'emmer', 'ziegengras', 'weizen'] as const) expect(fertile(PLANTS[id])).toBe(true);
    expect(WHEAT.map((w) => w.result)).toEqual(['ab', 'ab', 'emmer', 'abd', 'weizen']);
  });
});

describe('Artbildung: genetischer Abstand', () => {
  it('Formel und Grenzwerte', () => {
    expect(distance(0, false)).toBe(0);
    expect(distance(2000, false)).toBeCloseTo(100 * (1 - Math.exp(-1)), 10);
    expect(distance(2000, false)).toBeCloseTo(63.2, 1);
    expect(distance(5000, false)).toBeCloseTo(91.8, 1);
  });
  it('mit Genfluss bleibt D unter 5', () => {
    for (let g = 0; g <= 5000; g += 50) expect(distance(g, true)).toBeLessThan(5);
  });
  it('Schwellen 25 und 60', () => {
    expect(zoneOf(24.9)).toBe('mischen');
    expect(zoneOf(25)).toBe('hybride');
    expect(zoneOf(60)).toBe('hybride');
    expect(zoneOf(60.1)).toBe('getrennt');
    expect(gensFor(25)).toBeCloseTo(575, 0);
    expect(gensFor(60)).toBeCloseTo(1833, 0);
    expect(hybridFertility(10)).toBe(1);
    expect(hybridFertility(40)).toBeGreaterThan(0);
    expect(hybridFertility(40)).toBeLessThan(1);
    expect(hybridFertility(80)).toBe(0);
  });
});

describe('Artbildung: Isolation', () => {
  it('jedes Beispiel hat genau eine Schranke, fünf davon vor der Befruchtung', () => {
    expect(new Set(Object.values(BARRIER_OF)).size).toBe(6);
    expect(BARRIER_OF.frosch).toBe('zeit');
    expect(BARRIER_OF.saenger).toBe('verhalten');
    expect(BARRIER_OF.kaefer).toBe('mechanik');
    expect(BARRIER_OF.seeigel).toBe('gameten');
    expect(BARRIER_OF.maultier).toBe('danach');
    expect(BARRIER_OF.pieper).toBe('oeko');
    expect(BARRIERS.filter(beforeFertilisation)).toHaveLength(5);
  });
  it('Karten liegen nicht in der Reihenfolge der Fächer', () => {
    expect([...CARD_ORDER].sort()).toEqual([...EXAMPLES].sort());
    CARD_ORDER.forEach((ex, i) => expect(BARRIER_OF[ex]).not.toBe(BARRIERS[i]));
  });
  it('Zuordnen, Ersetzen und Lösung', () => {
    let s = '000000';
    s = assign(s, 'frosch', 'zeit');
    expect(isRight(s, 'frosch')).toBe(true);
    // das Fach nimmt nur eine Karte auf
    s = assign(s, 'pieper', 'zeit');
    expect(isRight(s, 'pieper')).toBe(false);
    expect(rightCount(s)).toBe(0);
    expect(rightCount(solvedAssign())).toBe(6);
    expect(rightCount('unsinn')).toBe(0);
  });
});

describe('Artbildung: Gendrift (Wright-Fisher)', () => {
  it('mittlere Abweichung nach einer Generation', () => {
    expect(spread(10)).toBeCloseTo(0.11, 2);
    expect(spread(500)).toBeCloseTo(0.016, 3);
  });
  it('fester Startwert ergibt stets dieselbe Linie', () => {
    const a = driftLine(10, 42);
    expect(a).toEqual(driftLine(10, 42));
    expect(a).toHaveLength(DRIFT_GENS + 1);
    expect(a[0]).toBe(0.5);
    for (const p of a) {
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThanOrEqual(1);
      expect(Math.abs(p * 20 - Math.round(p * 20))).toBeLessThan(1e-9);
    }
    expect(driftLines(50, 3)).toEqual(driftLines(50, 3));
    expect(driftLines(50, 3)).not.toEqual(driftLines(50, 4));
  });
  it('ein verschwundenes Allel kommt nicht zurück', () => {
    for (const line of driftLines(10, 5)) {
      const i = line.findIndex((p) => p === 0 || p === 1);
      if (i >= 0) expect(line.slice(i).every((p) => p === line[i])).toBe(true);
    }
  });
  it('Streuung in Generation 1 passt zur Formel', () => {
    for (const n of [10, 500]) {
      const first = Array.from({ length: 1500 }, (_, i) => driftLine(n, 1000 + i, 1)[1]!);
      const sd = Math.sqrt(first.reduce((s, p) => s + (p - 0.5) ** 2, 0) / first.length);
      expect(sd / spread(n)).toBeGreaterThan(0.9);
      expect(sd / spread(n)).toBeLessThan(1.1);
    }
  });
});

describe('Artbildung: Finken und Krähen', () => {
  it('Schnabelformen', () => {
    for (const f of FINCHES) expect(BEAK[f]).toBeDefined();
    expect(BEAK.gross.depth).toBeGreaterThan(BEAK.klein.depth);
    expect(BEAK.kaktus.length).toBeGreaterThan(BEAK.klein.length);
    expect(BEAK.saenger.depth).toBeLessThan(BEAK.klein.depth);
  });
  it('Mischzone etwa 80 km, S-Kurve', () => {
    expect(ZONE_KM).toBe(80);
    expect(greyShare(0)).toBeCloseTo(0.5, 10);
    expect(greyShare(-ZONE_KM / 2)).toBeCloseTo(0.1, 10);
    expect(greyShare(ZONE_KM / 2)).toBeCloseTo(0.9, 10);
    expect(greyShare(-200)).toBeLessThan(0.001);
    expect(greyShare(200)).toBeGreaterThan(0.999);
  });
  it('Krähen am Ort: Summe 12, Mischlinge nur in der Mitte', () => {
    for (let x = -200; x <= 200; x += 5) {
      const m = crowMix(x);
      expect(m.black + m.mixed + m.grey).toBe(12);
    }
    expect(crowMix(0)).toEqual({ black: 3, mixed: 6, grey: 3 });
    expect(crowMix(-200)).toEqual({ black: 12, mixed: 0, grey: 0 });
    expect(crowMix(200)).toEqual({ black: 0, mixed: 0, grey: 12 });
  });
});

describe('Artbildung: Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  const all = levels.flatMap((level) => Array.from({ length: 300 }, (_, i) => makeTask(i + 1, level)));

  it('mindestens zwölf Aufgabenarten auf zwei Niveaus', () => {
    expect(new Set([...KINDS.grund, ...KINDS.erhoeht]).size).toBeGreaterThanOrEqual(12);
  });
  it('Lösung wird angenommen, falsche Eingaben nicht', () => {
    for (const t of all) {
      const right = t.choices ? String(t.answer) : String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `${t.level} ${t.n}`).toBe(true);
      expect(checkTask(t, String(t.answer + 1)), `${t.level} ${t.n}`).toBe(false);
      expect(checkTask(t, 'abc')).toBeNull();
    }
  });
  it('Antworten sind verschieden', () => {
    for (const t of all) {
      if (!t.choices) continue;
      for (const lang of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[lang])).size, `${t.level} ${t.n}`).toBe(t.choices.length);
      expect(t.answer).toBeGreaterThanOrEqual(1);
      expect(t.answer).toBeLessThanOrEqual(t.choices.length);
    }
  });
  it('die Länge verrät die Antwort nicht', () => {
    const choice = all.filter((t) => t.choices && t.kind !== 'ordnen');
    for (const lang of ['de', 'en'] as const) {
      const longest = choice.filter((t) => {
        const l = t.choices!.map((c) => c[lang].length);
        return l[t.answer - 1] === Math.max(...l) && l.filter((x) => x === Math.max(...l)).length === 1;
      });
      expect(longest.length / choice.length, lang).toBeLessThan(0.45);
    }
  });
  it('Zahlenaufgaben stimmen mit dem Modell überein', () => {
    for (const t of all) {
      if (t.kind === 'abstand') expect(t.answer).toBe(Math.round(distance(Number(t.data.gen), false)));
      if (t.kind === 'mischling') expect(t.answer).toBe(hybridCount(Number(t.data.a), Number(t.data.b)));
      if (t.kind === 'chromosomen') expect([21, 42]).toContain(t.answer);
      if (t.kind === 'maultier') expect(t.answer).toBe(63);
      if (t.kind === 'drift') expect(t.answer).toBeCloseTo(spread(Number(t.data.N)), 3);
    }
  });
});

describe('Artbildung: Texte', () => {
  it('beide Sprachen haben dieselben Schlüssel', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
  });
  it('keine Gedankenstriche als Einschübe', () => {
    for (const lang of ['de', 'en'] as const) for (const text of Object.values(STRINGS[lang])) expect(text).not.toMatch(/ [–—] /);
  });
});
