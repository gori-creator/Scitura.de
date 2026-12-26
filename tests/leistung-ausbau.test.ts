/**
 * Ergänzende Tests zum Ausbau: unabhängig gerechnete Lehrbuchwerte, Bilanzen, die mit den
 * gerundeten Zahlen aufgehen, und alle Übungsaufgaben 1–999.
 */
import { describe, expect, it } from 'vitest';
import {
  bikeForces,
  bikeSpeedRows,
  chain,
  chainEta,
  checkTask,
  CONCEPTS,
  DEVICES,
  EFFICIENCY,
  efficiencySplit,
  energyKWh,
  ETA_GRID,
  hydroBalance,
  hydroPower,
  KINDS,
  makeTask,
  minutesFor,
  numText,
  paceRows,
  power,
  referenceDevice,
  roundedSplit,
  work,
  type DeviceId,
  type EffId,
  type PowerTask,
} from '../src/simulations/physik/leistung/model';
import { PARAMS } from '../src/simulations/physik/leistung/params';
import { PRESETS } from '../src/simulations/physik/leistung/presets';
import { STRINGS } from '../src/simulations/physik/leistung/strings';
import { IMAGES } from '../src/simulations/physik/leistung/tiles';

const ALL: PowerTask[] = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));

describe('Lehrbuchwerte (unabhängig gerechnet)', () => {
  it('Hubarbeit und Leistung: 60 kg, 10 m, 20 s', () => {
    // 60 · 9,81 = 588,6 N; · 10 m = 5886 J; : 20 s = 294,3 W
    expect(work(60, 10)).toBeCloseTo(5886, 6);
    expect(power(60, 10, 20)).toBeCloseTo(294.3, 6);
  });
  it('1 kWh = 3,6 MJ, Kocher 3 min = Fernseher 1 h = 0,1 kWh', () => {
    expect(energyKWh(1000, 60)).toBeCloseTo(1, 12);
    expect(energyKWh(2000, 3)).toBeCloseTo(0.1, 12);
    expect(energyKWh(100, 60)).toBeCloseTo(0.1, 12);
    expect(minutesFor(1, 100)).toBeCloseTo(600, 9);
    expect(minutesFor(1, 2000)).toBeCloseTo(30, 9);
  });
  it('Wasserkraft: 20 m³/s aus 300 m bei 85 % sind rund 50 MW', () => {
    expect(hydroPower(20, 300)).toBeCloseTo(0.85 * 1000 * 9.81 * 20 * 300, 3);
    expect(hydroPower(20, 300) / 1e6).toBeCloseTo(50.03, 2);
    const b = hydroBalance(10, 20);
    expect(b.input).toBeCloseTo(1_962_000, 3);
    expect(b.output + b.loss).toBeCloseTo(b.input, 6);
  });
  it('Fahrrad: doppeltes Tempo gibt vierfache Luftkraft und achtfache Luftleistung', () => {
    const [half, now, twice] = bikeSpeedRows(85, 0, 20);
    expect(now!.air).toBeCloseTo(4 * half!.air, 9);
    expect(twice!.Pair).toBeCloseTo(8 * now!.Pair, 9);
    // F_Luft = ½ · 1,2 · 0,5 · (20/3,6)² ≈ 9,26 N
    expect(now!.air).toBeCloseTo(0.3 * (20 / 3.6) ** 2, 9);
    // Rollreibung 0,006 · 85 · 9,81 ≈ 5,0 N
    expect(bikeForces(85, 0, 1).roll).toBeCloseTo(5.0031, 4);
  });
  it('Wirkungsgradkette multipliziert: 0,40 · 0,95 · 0,40 = 0,152', () => {
    const stages = chain('led', 1000);
    expect(ETA_GRID).toBe(0.95);
    expect(chainEta(stages)).toBeCloseTo(0.152, 12);
    expect(stages[2]!.output).toBeCloseTo(152, 9);
    expect(chain('gluehlampe', 1000)[2]!.output).toBeCloseTo(19, 9);
    for (let i = 1; i < stages.length; i++) expect(stages[i]!.input).toBeCloseTo(stages[i - 1]!.output, 9);
  });
});

describe('Vergleiche und Bilanzen', () => {
  it('halbe und doppelte Zeit: Arbeit gleich, Leistung doppelt bzw. halb', () => {
    const [fast, now, slow] = paceRows(55, 6, 8);
    expect(fast!.W).toBe(now!.W);
    expect(slow!.W).toBe(now!.W);
    expect(fast!.P).toBeCloseTo(2 * now!.P, 9);
    expect(slow!.P).toBeCloseTo(now!.P / 2, 9);
  });
  it('das Vergleichsgerät im Diagramm ist nie das gewählte', () => {
    for (const id of Object.keys(DEVICES) as DeviceId[]) expect(referenceDevice(id)).not.toBe(id);
  });
  it('gerundete Aufteilung geht für alle Regler auf', () => {
    for (const id of Object.keys(EFFICIENCY) as EffId[])
      for (let pin = 10; pin <= 2000; pin += 10) {
        const s = roundedSplit(pin, efficiencySplit(id, pin).use, 1);
        expect(Math.round((s.use + s.loss) * 10)).toBe(Math.round(s.input * 10));
      }
  });
  it('Bilanz der Wasserkraft geht gerundet auf', () => {
    for (let q = 0.5; q <= 100; q += 2.5)
      for (let h = 2; h <= 300; h += 7) {
        const b = hydroBalance(q, h);
        const s = roundedSplit(b.input / 1e6, b.output / 1e6, 2);
        expect(Math.round((s.use + s.loss) * 100)).toBe(Math.round(s.input * 100));
      }
  });
});

describe('Übung 1–999', () => {
  it('jede Aufgabe nimmt ihre Lösung an, auch mit deutschem Komma', () => {
    for (const [i, t] of ALL.entries()) {
      const shown = t.choices ? String(t.answer) : String(Math.round(t.answer * 1000) / 1000).replace('.', ',');
      expect(checkTask(t, shown), `Aufgabe ${i + 1} (${t.kind})`).toBe(true);
      expect(Number.isFinite(t.answer) && t.answer > 0, `Aufgabe ${i + 1}`).toBe(true);
    }
  });
  it('Einheit in der Eingabe stört nicht', () => {
    for (const t of ALL.slice(0, 120)) if (!t.choices) expect(checkTask(t, `${t.answer}\u00a0${t.unit}`), t.kind).toBe(true);
  });
  it('zwölf Arten, abwechselnd zwei Niveaus', () => {
    expect(KINDS).toHaveLength(12);
    expect(new Set(KINDS).size).toBe(12);
    for (const [i, t] of ALL.entries()) {
      expect(t.kind).toBe(KINDS[i % 12]);
      expect(t.level).toBe(i % 2 === 0 ? 'basic' : 'advanced');
    }
  });
  it('Antwortmöglichkeiten sind verschieden und enthalten die richtige', () => {
    for (const t of ALL.filter((x) => x.choices)) {
      const texts = t.choices!.map((c) => c.de);
      expect(new Set(texts).size).toBe(texts.length);
      expect(t.answer).toBeGreaterThanOrEqual(1);
      expect(t.answer).toBeLessThanOrEqual(texts.length);
    }
  });
  it('alle Begriffsfragen kommen vor und die richtige Antwort wechselt den Platz', () => {
    const concept = ALL.filter((t) => t.kind === 'concept');
    expect(new Set(concept.map((t) => t.text.de)).size).toBe(CONCEPTS.length);
    expect(new Set(concept.map((t) => t.answer)).size).toBeGreaterThan(1);
  });
  it('Rechenaufgaben stimmen mit den Zahlen der Skizze überein (unabhängig nachgerechnet)', () => {
    for (const t of ALL) {
      const v = t.values;
      let want: number | null = null;
      if (t.kind === 'work') want = v[0]! * 9.81 * v[1]!;
      else if (t.kind === 'time') want = (v[0]! * 9.81 * v[1]!) / v[2]!;
      else if (t.kind === 'power') want = v[0]! / v[1]!;
      else if (t.kind === 'cost') want = (v[0]! / 1000) * v[1]! * v[2]! * 0.35;
      else if (t.kind === 'ps') want = (v[0]! * 1000) / 735.5;
      else if (t.kind === 'fv') want = v[0]! * (v[1]! / 3.6);
      else if (t.kind === 'area') want = (v[0]! / 1000) * v[1]!;
      else if (t.kind === 'eta') want = (v[0]! * v[1]!) / 100;
      else if (t.kind === 'chain') want = (v[0]! * v[1]!) / 100;
      else if (t.kind === 'hydro') want = (0.85 * 1000 * 9.81 * v[0]! * v[1]!) / 1000;
      else if (t.kind === 'compare') want = (v[0]! * 6) / v[1]! > (v[2]! * 6) / v[3]! ? 1 : 2;
      if (want !== null) expect(t.answer, `${t.kind} ${v}`).toBeCloseTo(want, 6);
    }
  });
  it('Texte: zweisprachig, ohne Zirkumflex, Unterstrich nur als Index, Dezimalzeichen passend', () => {
    for (const t of ALL) {
      for (const s of [t.text.de, t.solution.de]) expect(s).not.toMatch(/\^|\d\.\d/);
      for (const s of [t.text.en, t.solution.en]) expect(s).not.toMatch(/\^|\d,\d/);
      expect(t.text.en.length).toBeGreaterThan(10);
      expect(t.photos.length).toBeGreaterThan(0);
      for (const p of t.photos) expect(IMAGES[p]).toBeDefined();
    }
  });
  it('Zahlen werden mit Komma bzw. Punkt geschrieben', () => {
    expect(numText(1.5, 'de')).toBe('1,5');
    expect(numText(1.5, 'en')).toBe('1.5');
  });
  it('unsinnige Aufgabennummern aus kaputten Links werden abgefangen', () => {
    for (const n of [-5, 0, Number.NaN, 1.4]) expect(makeTask(n).kind).toBe(KINDS[0]);
  });
});

describe('Regler, Beispiele, Texte', () => {
  const params = new Map(PARAMS.map((p) => [p.key as string, p]));
  it('frühere Parameter und Werte bleiben gültig', () => {
    for (const key of ['mode', 'm', 'h', 't', 'lm', 'lh', 'lp', 'ma', 'ta', 'mb', 'tb', 'dv', 'dur', 'q', 'wh', 'bm', 'bs', 'bv', 'eff', 'pin', 'qn', 'qa']) expect(params.has(key), key).toBe(true);
    const mode = params.get('mode')!;
    const values = 'options' in mode ? mode.options.map((o) => o.value as string) : [];
    for (const m of ['treppe', 'heben', 'energie', 'wirkung', 'diagramm', 'wasser', 'fahrrad', 'ueben']) expect(values).toContain(m);
  });
  it('jedes Beispiel setzt nur gültige Werte', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) {
        const p = params.get(key)!;
        expect(p, `${preset.id}.${key}`).toBeDefined();
        if (p.type === 'choice') expect(p.options.map((o) => o.value as string)).toContain(value);
        if (p.type === 'number') {
          expect(value as number).toBeGreaterThanOrEqual(p.min);
          expect(value as number).toBeLessThanOrEqual(p.max);
          expect(Math.abs(((value as number) - p.min) / p.step! - Math.round(((value as number) - p.min) / p.step!))).toBeLessThan(1e-9);
        }
      }
  });
  it('Texte sind in beiden Sprachen vollständig, mit denselben Platzhaltern', () => {
    for (const [key, de] of Object.entries(STRINGS.de)) {
      const en = STRINGS.en[key as keyof typeof STRINGS.en];
      expect(en?.trim().length, key).toBeGreaterThan(0);
      expect((en.match(/\{\w+\}/g) ?? []).sort(), key).toEqual((de.match(/\{\w+\}/g) ?? []).sort());
    }
  });
  it('jedes Foto hat eine Bildunterschrift oder dient nur als Szene', () => {
    const scenery = new Set(['climber2', 'climber3', 'climber4', 'front', 'stone', 'stairwell', 'countryside', 'turbine', 'reservoir', 'construction']);
    for (const key of Object.keys(IMAGES)) if (!scenery.has(key)) expect(STRINGS.de, key).toHaveProperty(`ph_${key}`);
  });
  it('für jede Ansicht gibt es Hinweis und Beschreibung', () => {
    const mode = params.get('mode')!;
    if (mode.type !== 'choice') throw new Error('mode');
    for (const o of mode.options) {
      expect(STRINGS.de).toHaveProperty(`hint_${o.value}`);
      expect(STRINGS.de).toHaveProperty(`canvas_${o.value}`);
    }
  });
});
