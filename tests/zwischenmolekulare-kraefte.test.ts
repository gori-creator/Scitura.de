import { describe, expect, it } from 'vitest';
import {
  ALL,
  arrangeField,
  atomAt,
  checkTask,
  COMPARE_IDS,
  COMPARES,
  electronsOf,
  EVAP_IDS,
  EVAP_N,
  evapRate,
  evapStart,
  evapStep,
  fieldGap,
  MIN_GAP,
  pairGap,
  forcesOf,
  hbondPairs,
  hbondsOf,
  isBoiling,
  layoutExtent,
  levelOf,
  mainForce,
  makeTask,
  massOf,
  neighboursOf,
  parseAnswer,
  pretty,
  rankAmongSame,
  ROOM,
  sameElectrons,
  scatterRange,
  SERIES,
  SERIES_IDS,
  stateAt,
  STRENGTH,
  SUBSTANCE_IDS,
  SUBSTANCES,
  TASK_KINDS,
  type EvapState,
  type Substance,
  type SubstanceId,
} from '../src/simulations/chemie/zwischenmolekulare-kraefte/model';
import { ballR, logFrac } from '../src/simulations/chemie/zwischenmolekulare-kraefte/draw';
import sim from '../src/simulations/chemie/zwischenmolekulare-kraefte/index';

const S = (id: SubstanceId): Substance => SUBSTANCES[id];

describe('Stoffdaten (Prüfwerte aus dem Steckbrief)', () => {
  it('Siedetemperaturen in °C (gerundet)', () => {
    const expected: Partial<Record<SubstanceId, number>> = {
      h2o: 100,
      h2s: -60,
      h2se: -41,
      h2te: -2,
      nh3: -33,
      ph3: -88,
      hf: 20,
      hcl: -85,
      hbr: -67,
      hi: -35,
      ch4: -162,
      sih4: -112,
      c3h8: -42,
      c4h10: -1,
      c5h12: 36,
      c7h16: 98,
      c10h22: 174,
      ipentan: 28,
      neopentan: 10,
      f2: -188,
      cl2: -34,
      br2: 59,
      i2: 184,
      he: -269,
      ar: -186,
      xe: -108,
      ethanol: 78,
      dme: -24,
      aceton: 56,
      propanol: 97,
    };
    for (const [id, bp] of Object.entries(expected)) expect(S(id as SubstanceId).bp, id).toBe(bp);
  });

  it('jeder Stoff ist vollständig und schmilzt unter seiner Siedetemperatur', () => {
    expect(SUBSTANCE_IDS.length).toBe(new Set(SUBSTANCE_IDS).size);
    for (const id of SUBSTANCE_IDS) {
      const s = S(id);
      expect(s.id).toBe(id);
      expect(s.name.de.length).toBeGreaterThan(1);
      expect(s.name.en.length).toBeGreaterThan(1);
      expect(s.mp, id).toBeLessThan(s.bp);
      expect(s.layout.atoms.length).toBeGreaterThan(0);
      for (const [a, b] of s.layout.bonds) {
        expect(a).toBeLessThan(s.layout.atoms.length);
        expect(b).toBeLessThan(s.layout.atoms.length);
      }
    }
  });

  it('molare Masse und Elektronenzahl', () => {
    expect(massOf(S('h2o'))).toBeCloseTo(18.02, 1);
    expect(massOf(S('c3h8'))).toBeCloseTo(44.1, 1);
    expect(massOf(S('ethanol'))).toBeCloseTo(46.07, 1);
    expect(electronsOf(S('h2o'))).toBe(10);
    expect(electronsOf(S('ch4'))).toBe(10);
    expect(electronsOf(S('ne'))).toBe(10);
    expect(electronsOf(S('c4h10'))).toBe(34);
    expect(electronsOf(S('i2'))).toBe(106);
  });

  it('Formeln werden mit tiefgestellten Ziffern gezeigt', () => {
    expect(pretty('H_2O')).toBe('H₂O');
    expect(pretty('C_10H_22')).toBe('C₁₀H₂₂');
  });
});

describe('Kräfte', () => {
  it('Van-der-Waals-Kräfte wirken immer', () => {
    for (const id of SUBSTANCE_IDS) expect(forcesOf(S(id))).toContain('vdw');
  });

  it('Wasserstoffbrücken nur bei H an N, O oder F', () => {
    const hb = SUBSTANCE_IDS.filter((id) => forcesOf(S(id)).includes('hbond'));
    expect(hb.sort()).toEqual(['ethanol', 'h2o', 'hf', 'nh3', 'propanol'].sort());
    for (const id of hb) expect(S(id).layout.donors.length, id).toBeGreaterThan(0);
  });

  it('Dipol-Dipol-Kräfte bei polaren Molekülen, nicht bei unpolaren', () => {
    for (const id of ['hcl', 'h2s', 'aceton', 'dme'] as const) expect(forcesOf(S(id))).toContain('dipole');
    for (const id of ['ch4', 'c7h16', 'i2', 'ar', 'neopentan'] as const) expect(forcesOf(S(id))).not.toContain('dipole');
  });

  it('stärkste Kraft', () => {
    expect(mainForce(S('h2o'))).toBe('hbond');
    expect(mainForce(S('aceton'))).toBe('dipole');
    expect(mainForce(S('c7h16'))).toBe('vdw');
  });

  it('Bindungen im Molekül sind viel stärker als Kräfte zwischen Molekülen', () => {
    expect(STRENGTH.covalent[0]).toBeGreaterThan(STRENGTH.hbond[1]);
    expect(STRENGTH.covalent[0]).toBeGreaterThan(STRENGTH.vdw[1]);
    expect(STRENGTH.hbond[0]).toBeGreaterThan(STRENGTH.dipole[0]);
  });

  it('Zustand bei Raumtemperatur', () => {
    expect(ROOM).toBe(20);
    expect(stateAt(S('h2o'), ROOM)).toBe('l');
    expect(stateAt(S('c4h10'), ROOM)).toBe('g');
    expect(stateAt(S('i2'), ROOM)).toBe('s');
    expect(stateAt(S('br2'), ROOM)).toBe('l');
    expect(stateAt(S('neopentan'), ROOM)).toBe('g');
  });
});

describe('Reihen', () => {
  it('Alkane, Halogene und Edelgase steigen mit der Größe', () => {
    for (const id of ['alkane', 'halogen', 'edelgas'] as const) {
      const bps = SERIES[id].lines[0]!.items.map((i) => S(i).bp);
      for (let k = 1; k < bps.length; k++) expect(bps[k], `${id} ${k}`).toBeGreaterThan(bps[k - 1]!);
    }
  });

  it('Verzweigung senkt die Siedetemperatur', () => {
    const [n, i, neo] = SERIES.isomere.lines[0]!.items.map((id) => S(id));
    expect(massOf(n!)).toBeCloseTo(massOf(neo!), 6);
    expect(n!.bp).toBeGreaterThan(i!.bp);
    expect(i!.bp).toBeGreaterThan(neo!.bp);
  });

  it('Hydride: ab Periode 3 steigend, NH₃, H₂O und HF fallen aus der Reihe, CH₄ nicht', () => {
    for (const line of SERIES.hydride.lines) {
      const bps = line.items.map((id) => S(id).bp);
      for (let k = 2; k < bps.length; k++) expect(bps[k]).toBeGreaterThan(bps[k - 1]!);
    }
    const [g4, g5, g6, g7] = SERIES.hydride.lines.map((l) => l.items.map((id) => S(id).bp));
    expect(g4![0]).toBeLessThan(g4![1]!);
    expect(g5![0]).toBeGreaterThan(g5![1]!);
    expect(g6![0]).toBeGreaterThan(g6![1]!);
    expect(g7![0]).toBeGreaterThan(g7![1]!);
    // Wasser hat die höchste Siedetemperatur aller Hydride
    expect(Math.max(...SERIES.hydride.lines.flatMap((l) => l.items.map((id) => S(id).bp)))).toBe(100);
  });

  it('jede Reihe ist vollständig beschriftet', () => {
    for (const id of SERIES_IDS) {
      const ser = SERIES[id];
      for (const l of ser.lines) expect(l.items.length, id).toBe(ser.x.length);
      if (ser.xNames) expect(ser.xNames.length).toBe(ser.x.length);
      expect(ser.lesson.de.length).toBeGreaterThan(20);
    }
  });

  it('Vergleiche: gleiche Masse, verschiedene Kräfte', () => {
    for (const id of COMPARE_IDS) expect(COMPARES[id].items.length, id).toBeGreaterThanOrEqual(2);
    const [pr, dme, eth] = COMPARES.m46.items.map((i) => S(i));
    expect(Math.abs(massOf(pr!) - massOf(eth!))).toBeLessThan(3);
    expect(pr!.bp).toBeLessThan(dme!.bp);
    expect(dme!.bp).toBeLessThan(eth!.bp);
  });
});

describe('Alle Stoffe nach Elektronenzahl', () => {
  it('zehn Elektronen: H₂O oben, Ne unten', () => {
    const same = sameElectrons(S('h2o')).map((s) => s.id);
    expect(same).toEqual(expect.arrayContaining(['h2o', 'hf', 'nh3', 'ch4', 'ne']));
    expect(same[0]).toBe('h2o');
    expect(same[same.length - 1]).toBe('ne');
    expect(rankAmongSame(S('h2o'))).toEqual({ rank: 1, of: same.length });
    expect(rankAmongSame(S('ne')).rank).toBe(same.length);
  });

  it('Achsenbereich umfasst alle Punkte', () => {
    const r = scatterRange();
    for (const id of SUBSTANCE_IDS) {
      expect(electronsOf(S(id))).toBeLessThanOrEqual(r.e[1]);
      expect(S(id).bp).toBeGreaterThanOrEqual(r.t[0]);
      expect(S(id).bp).toBeLessThanOrEqual(r.t[1]);
    }
    expect(ALL).toBe('alle');
  });
});

describe('Anordnung der Moleküle', () => {
  it('neun Moleküle, keine Überlappung der Atome', () => {
    for (const id of SUBSTANCE_IDS) {
      const s = S(id);
      const f = arrangeField(s, 3, 3);
      expect(f.length).toBe(9);
      expect(fieldGap(s.layout, f), id).toBeGreaterThanOrEqual(MIN_GAP);
      // Gegenprobe von Hand für ein Paar
      const p = atomAt(s.layout, 0, f[0]!);
      const q = atomAt(s.layout, 0, f[1]!);
      expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThanOrEqual(pairGap(s.layout, f[0]!, f[1]!));
    }
  });

  it('Wasser: viele Wasserstoffbrücken, jede kurz, jedes H höchstens einmal', () => {
    const s = S('h2o');
    const f = arrangeField(s);
    const pairs = hbondPairs(s, f);
    expect(pairs.length).toBeGreaterThanOrEqual(6);
    const used = new Set(pairs.map((p) => `${p.i}:${p.h}`));
    expect(used.size).toBe(pairs.length);
    for (const p of pairs) {
      const a = atomAt(s.layout, p.h, f[p.i]!);
      const b = atomAt(s.layout, p.acc, f[p.j]!);
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThanOrEqual(2.3);
      expect(p.i).not.toBe(p.j);
    }
    for (let i = 0; i < f.length; i++) expect(hbondsOf(s, f, i).length).toBeLessThanOrEqual(4);
  });

  it('keine Wasserstoffbrücken ohne passende Atome', () => {
    for (const id of ['ch4', 'hcl', 'aceton', 'dme', 'h2s'] as const) expect(hbondPairs(S(id), arrangeField(S(id)))).toEqual([]);
  });

  it('Nachbarn im Feld', () => {
    const f = arrangeField(S('ar'));
    expect(neighboursOf(f, 4, 100).length).toBe(8);
    expect(neighboursOf(f, 4, 0.01)).toEqual([]);
    expect(neighboursOf(f, 99, 5)).toEqual([]);
  });

  it('Ausdehnung und Kugelgröße', () => {
    const e = layoutExtent(S('c7h16').layout);
    expect(e.w).toBeGreaterThan(e.h);
    expect(ballR('O', 40, 66)).toBeGreaterThan(0);
    expect(logFrac(0.3)).toBeCloseTo(0, 6);
    expect(logFrac(1000)).toBeCloseTo(1, 6);
    expect(logFrac(10)).toBeGreaterThan(logFrac(1));
  });
});

describe('Verdunsten und Sieden', () => {
  const run = (id: SubstanceId, heater: number, seconds: number, from = ROOM): EvapState => {
    const st = evapStart(from, S(id), 3);
    for (let k = 0; k < seconds * 20; k++) evapStep(st, S(id), heater, 0.05);
    return st;
  };

  it('Ethanol siedet bei 85 °C, Wasser nicht', () => {
    const e = run('ethanol', 85, 8);
    const w = run('h2o', 85, 8);
    expect(e.t).toBeCloseTo(78, 0);
    expect(isBoiling(S('ethanol'), e, 85)).toBe(true);
    expect(w.t).toBeCloseTo(85, 0);
    expect(isBoiling(S('h2o'), w, 85)).toBe(false);
    expect(e.liquid).toBeLessThan(w.liquid);
  });

  it('beim Sieden steigt die Temperatur nicht über die Siedetemperatur', () => {
    const st = evapStart(ROOM, S('h2o'), 1);
    let max = -Infinity;
    for (let k = 0; k < 400; k++) {
      evapStep(st, S('h2o'), 140, 0.05);
      if (st.liquid > 0) max = Math.max(max, st.t);
    }
    expect(max).toBeLessThanOrEqual(100.001);
    expect(isBoiling(S('h2o'), st, 140) || st.liquid === 0).toBe(true);
  });

  it('Teilchen bleiben erhalten, Füllhöhe sinkt', () => {
    const st = run('aceton', 90, 10);
    expect(st.liquid + st.gas.length + st.escaped).toBe(EVAP_N);
    expect(levelOf(st)).toBeLessThan(levelOf({ liquid: EVAP_N }));
    expect(levelOf({ liquid: 0 })).toBe(0);
  });

  it('niedrige Siedetemperatur: schnelleres Verdunsten', () => {
    for (const t of [20, 50]) {
      expect(evapRate(S('aceton'), t, EVAP_N)).toBeGreaterThan(evapRate(S('ethanol'), t, EVAP_N));
      expect(evapRate(S('ethanol'), t, EVAP_N)).toBeGreaterThan(evapRate(S('h2o'), t, EVAP_N));
    }
    expect(evapRate(S('h2o'), 50, 0)).toBe(0);
    expect(evapRate(S('h2o'), 80, EVAP_N)).toBeGreaterThan(evapRate(S('h2o'), 30, EVAP_N));
  });

  it('alle Stoffe zum Verdampfen sieden zwischen 0 und 150 °C', () => {
    for (const id of EVAP_IDS) {
      expect(S(id).bp).toBeGreaterThan(0);
      expect(S(id).bp).toBeLessThan(150);
    }
  });
});

describe('Aufgaben', () => {
  it('zwölf Aufgabenarten auf zwei Niveaus, mit Vermutungsaufgabe', () => {
    expect(TASK_KINDS.length).toBe(12);
    const tasks = TASK_KINDS.map((_, i) => makeTask(i + 1));
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(12);
    expect(tasks.filter((t) => t.level === 1).length).toBeGreaterThanOrEqual(3);
    expect(tasks.filter((t) => t.level === 2).length).toBeGreaterThanOrEqual(3);
    expect(tasks.some((t) => t.predict)).toBe(true);
  });

  it('jede Aufgabe ist lösbar, falsche Antworten werden erkannt', () => {
    for (let n = 1; n <= 72; n++) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer)), `${n} ${t.kind}`).toBe(true);
      expect(checkTask(t, String(t.answer + 7))).toBe(false);
      expect(t.text.de.length).toBeGreaterThan(10);
      expect(t.text.en.length).toBeGreaterThan(10);
      expect(t.solution.de.length).toBeGreaterThan(10);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      }
      for (const id of t.show ?? []) expect(SUBSTANCE_IDS).toContain(id);
    }
  });

  it('Aufgabentext nennt Argon nicht „Moleküle“ (Argon besteht aus Atomen)', () => {
    const texts = Array.from({ length: 400 }, (_, i) => makeTask(i + 1).text.de).filter((x) => x.includes('von Argon'));
    expect(texts.length).toBeGreaterThan(0);
    for (const x of texts) expect(x).toContain('zwischen den Teilchen');
  });

  it('Eingaben lesen', () => {
    expect(parseAnswer('3')).toBe(3);
    expect(parseAnswer(' 2,5 ')).toBe(2.5);
    expect(parseAnswer('−4')).toBe(-4);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('abc')).toBeNull();
    expect(checkTask(makeTask(1), 'x')).toBeNull();
  });

  it('gleiche Nummer, gleiche Aufgabe', () => {
    expect(makeTask(5)).toEqual(makeTask(5));
  });
});

describe('Simulation', () => {
  it('mindestens drei Ansichten, Schlüssel ohne _', () => {
    const mode = sim.params.find((p) => p.key === 'mode') as unknown as { options: readonly unknown[] };
    expect(mode.options.length).toBeGreaterThanOrEqual(3);
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
  });

  it('Beispiele nutzen nur gültige Schlüssel und Werte', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(6);
    const params = new Map(sim.params.map((p) => [p.key, p as unknown as { type: string; options?: { value: unknown }[]; min?: number; max?: number; step?: number }]));
    for (const pr of sim.presets!) {
      for (const [k, v] of Object.entries(pr.values as Record<string, unknown>)) {
        const p = (params as Map<string, (typeof params extends Map<string, infer V> ? V : never)>).get(k);
        expect(p, `${pr.id}: ${k}`).toBeDefined();
        if (p!.type === 'choice')
          expect(
            p!.options!.map((o) => o.value),
            `${pr.id}: ${k}`,
          ).toContain(v);
        if (p!.type === 'number') {
          expect(v as number).toBeGreaterThanOrEqual(p!.min!);
          expect(v as number).toBeLessThanOrEqual(p!.max!);
          expect(((v as number) - p!.min!) % p!.step!).toBe(0);
        }
        if (p!.type === 'boolean') expect(typeof v).toBe('boolean');
      }
    }
  });
});

describe('Aufgabe Aggregatzustand', () => {
  it('fragt nie nach einem Stoff, der nahe der Raumtemperatur schmilzt oder siedet', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      if (t.kind !== 'stateroom') continue;
      const s = SUBSTANCES[t.show![0]!];
      expect(Math.abs(s.bp - ROOM)).toBeGreaterThan(5);
      expect(Math.abs(s.mp - ROOM)).toBeGreaterThan(5);
    }
  });
});
