import { describe, expect, it } from 'vitest';
import { elementBySymbol } from '../src/sim-core/chem';
import {
  alignment,
  bondDipoles,
  bondInfo,
  bondLen,
  centerGap,
  chainStart,
  chargeCenters,
  checkTask,
  deltaEN,
  dipoleSize,
  dipoleSum,
  elementName,
  en,
  EN_ELEMENTS,
  enFrac,
  extent,
  hasPolarBond,
  ionicCharacter,
  isDipole,
  isMetal,
  jetDeflection,
  jetOffset,
  KIND_NAMES,
  kindByRule,
  LIMIT_IONIC,
  LIMIT_POLAR,
  LIQUID_IDS,
  LIQUIDS,
  makeTask,
  moleculeCenter,
  MOLECULE_IDS,
  MOLECULES,
  norm,
  num,
  pairPosition,
  parseAnswer,
  partialCharges,
  pretty,
  rng,
  rotate,
  scaleFrac,
  sub,
  TABLE,
  tablePos,
  TASK_KINDS,
  trendRow,
  type Vec,
} from '../src/simulations/chemie/polaritaet/model';
import { atomRadius, project } from '../src/simulations/chemie/polaritaet/draw';
import sim from '../src/simulations/chemie/polaritaet/index';

describe('Elektronegativität', () => {
  it('Werte nach Pauling aus der Kern-Tabelle (Lehrbuchwerte)', () => {
    const book: Record<string, number> = { H: 2.2, C: 2.55, N: 3.04, O: 3.44, F: 3.98, Na: 0.93, Cl: 3.16, Br: 2.96, I: 2.66, K: 0.82, Mg: 1.31, S: 2.58 };
    for (const [s, v] of Object.entries(book)) expect(en(s), s).toBeCloseTo(v, 2);
  });

  it('die Simulation liest denselben Wert wie der Kern (keine eigene Tabelle)', () => {
    for (const s of EN_ELEMENTS) expect(en(s)).toBe(elementBySymbol(s)!.electronegativity);
  });

  it('Fluor ist am elektronegativsten, Caesium am wenigsten (in der Tabelle)', () => {
    const vals = EN_ELEMENTS.map((s) => [s, en(s)!] as const).sort((a, b) => a[1] - b[1]);
    expect(vals[vals.length - 1]![0]).toBe('F');
    expect(vals[0]![0]).toBe('Cs');
  });

  it('Trend: in Periode 2 steigend, in Gruppe VII fallend', () => {
    const p2 = trendRow('period', 1).map((x) => x.en);
    for (let i = 1; i < p2.length; i++) expect(p2[i]!).toBeGreaterThan(p2[i - 1]!);
    const g7 = trendRow('group', 6).map((x) => x.en);
    for (let i = 1; i < g7.length - 1; i++) expect(g7[i]!).toBeLessThan(g7[i - 1]!);
  });

  it('Tabelle: 6 Perioden, 8 Spalten, Edelgase ohne Wert fehlen in EN_ELEMENTS', () => {
    expect(TABLE.length).toBe(6);
    for (const row of TABLE) expect(row.length).toBe(8);
    expect(EN_ELEMENTS).not.toContain('He');
    expect(EN_ELEMENTS).not.toContain('Ne');
    expect(EN_ELEMENTS).toContain('Cl');
    expect(tablePos('Cl')).toEqual({ row: 2, col: 6 });
    expect(tablePos('Fe')).toBeNull();
  });

  it('enFrac liegt zwischen 0 und 1, null ohne Wert', () => {
    expect(enFrac('F')).toBeCloseTo(1, 9);
    expect(enFrac('Cs')).toBeCloseTo(0, 9);
    expect(enFrac('He')).toBeNull();
    for (const s of EN_ELEMENTS) {
      expect(enFrac(s)!).toBeGreaterThanOrEqual(0);
      expect(enFrac(s)!).toBeLessThanOrEqual(1);
    }
  });

  it('Elementnamen zweisprachig', () => {
    expect(elementName('Cl')).toEqual({ de: 'Chlor', en: 'Chlorine' });
    for (const s of EN_ELEMENTS) expect(elementName(s).de.length).toBeGreaterThan(1);
  });

  it('Metalle erkennen', () => {
    expect(isMetal('Na')).toBe(true);
    expect(isMetal('Mg')).toBe(true);
    expect(isMetal('Al')).toBe(true);
    expect(isMetal('H')).toBe(false);
    expect(isMetal('Cl')).toBe(false);
    expect(isMetal('Si')).toBe(false);
  });
});

describe('ΔEN und Bindungsart (Prüfwerte Steckbrief)', () => {
  const cases: [string, string, number, string][] = [
    ['H', 'H', 0, 'unpolar'],
    ['C', 'H', 0.35, 'unpolar'],
    ['H', 'Cl', 0.96, 'polar'],
    ['O', 'H', 1.24, 'polar'],
    ['H', 'F', 1.78, 'polar'],
    ['Na', 'Cl', 2.23, 'ionic'],
  ];
  for (const [a, b, d, kind] of cases)
    it(`${a}–${b}: ΔEN ${d}, ${kind}`, () => {
      expect(deltaEN(a, b)).toBe(d);
      expect(deltaEN(b, a)).toBe(d);
      expect(bondInfo(a, b).kind).toBe(kind);
    });

  it('Faustregel-Grenzen 0,4 und 1,7', () => {
    expect(LIMIT_POLAR).toBe(0.4);
    expect(LIMIT_IONIC).toBe(1.7);
    expect(kindByRule(0.39)).toBe('unpolar');
    expect(kindByRule(0.4)).toBe('polar');
    expect(kindByRule(1.7)).toBe('polar');
    expect(kindByRule(1.71)).toBe('ionic');
  });

  it('H–F: Faustregel ionisch, gezeigt als polare Bindung mit Hinweis', () => {
    const i = bondInfo('H', 'F');
    expect(i.rule).toBe('ionic');
    expect(i.kind).toBe('polar');
    expect(i.note?.de).toContain('Nichtmetalle');
  });

  it('negativeres Atom und Elektronenpaar-Lage', () => {
    const i = bondInfo('H', 'Cl');
    expect(i.negative).toBe(1);
    expect(pairPosition(i)).toBeGreaterThan(0.5);
    const j = bondInfo('Cl', 'H');
    expect(j.negative).toBe(0);
    expect(pairPosition(j)).toBeLessThan(0.5);
    expect(pairPosition(bondInfo('H', 'H'))).toBe(0.5);
    expect(bondInfo('H', 'H').negative).toBe(-1);
  });

  it('Ionenbindung: Paar ganz beim Anion', () => {
    expect(pairPosition(bondInfo('Na', 'Cl'))).toBe(1);
    expect(pairPosition(bondInfo('Cl', 'Na'))).toBe(0);
  });

  it('größere Differenz → Paar weiter verschoben', () => {
    const a = pairPosition(bondInfo('H', 'I'));
    const b = pairPosition(bondInfo('H', 'Cl'));
    const c = pairPosition(bondInfo('H', 'F'));
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(c);
    expect(c).toBeLessThan(1);
  });

  it('Ionencharakter nach Pauling: HCl ≈ 21 %, HF ≈ 55 %, NaCl ≈ 71 %', () => {
    expect(ionicCharacter(0)).toBe(0);
    expect(ionicCharacter(0.96)).toBeCloseTo(0.206, 3);
    expect(ionicCharacter(1.78)).toBeCloseTo(0.547, 3);
    expect(ionicCharacter(2.23)).toBeCloseTo(0.712, 3);
  });

  it('ΔEN-Skala', () => {
    expect(scaleFrac(0)).toBe(0);
    expect(scaleFrac(3.3)).toBe(1);
    expect(scaleFrac(9)).toBe(1);
    expect(scaleFrac(-1)).toBe(0);
  });

  it('Namen der Bindungsarten zweisprachig', () => {
    for (const k of ['unpolar', 'polar', 'ionic'] as const) {
      expect(KIND_NAMES[k].de.length).toBeGreaterThan(5);
      expect(KIND_NAMES[k].en.length).toBeGreaterThan(5);
    }
  });
});

describe('Moleküle und Dipole', () => {
  it('Summe ≠ 0 genau dann, wenn das gemessene Dipolmoment > 0 ist', () => {
    for (const id of MOLECULE_IDS) {
      const m = MOLECULES[id];
      expect(isDipole(m), id).toBe(m.dipole > 0);
    }
  });

  it('CO₂, CH₄, CCl₄, BF₃: Summe null', () => {
    for (const id of ['co2', 'ch4', 'ccl4', 'bf3'] as const) expect(dipoleSize(MOLECULES[id]), id).toBeLessThan(1e-3);
  });

  it('polare Bindungen, aber kein Dipolmolekül: CO₂, CCl₄, BF₃', () => {
    for (const id of ['co2', 'ccl4', 'bf3'] as const) {
      expect(hasPolarBond(MOLECULES[id])).toBe(true);
      expect(isDipole(MOLECULES[id])).toBe(false);
    }
    expect(hasPolarBond(MOLECULES.ch4)).toBe(false);
  });

  it('zweiatomige Moleküle: Summe = ΔEN', () => {
    for (const id of ['hf', 'hcl', 'hbr', 'hi'] as const) {
      const m = MOLECULES[id];
      expect(dipoleSize(m)).toBeCloseTo(deltaEN(m.atoms[0]!.el, m.atoms[1]!.el), 3);
    }
  });

  it('Reihe HF > HCl > HBr > HI – im Modell und gemessen', () => {
    const ids = ['hf', 'hcl', 'hbr', 'hi'] as const;
    for (let i = 1; i < ids.length; i++) {
      expect(dipoleSize(MOLECULES[ids[i]!])).toBeLessThan(dipoleSize(MOLECULES[ids[i - 1]!]));
      expect(MOLECULES[ids[i]!].dipole).toBeLessThan(MOLECULES[ids[i - 1]!].dipole);
    }
  });

  it('Wasser: Summe zeigt zum O-Atom (nach oben)', () => {
    const s = dipoleSum(MOLECULES.h2o);
    expect(s[1]).toBeGreaterThan(0);
    expect(Math.abs(s[0])).toBeLessThan(1e-9);
  });

  it('Bindungsdipole zeigen zum elektronegativeren Atom', () => {
    for (const id of MOLECULE_IDS) {
      const m = MOLECULES[id];
      for (const d of bondDipoles(m)) expect(en(m.atoms[d.to]!.el)!, id).toBeGreaterThan(en(m.atoms[d.from]!.el)!);
    }
  });

  it('Partialladungen summieren sich zu null', () => {
    for (const id of MOLECULE_IDS) {
      const q = partialCharges(MOLECULES[id]);
      expect(Math.abs(q.reduce((a, b) => a + b, 0)), id).toBeLessThan(1e-12);
    }
    const q = partialCharges(MOLECULES.h2o);
    expect(q[0]!).toBeLessThan(0);
    expect(q[1]!).toBeGreaterThan(0);
  });

  it('Ladungsschwerpunkte: fallen zusammen bei CO₂, CCl₄, BF₃; getrennt bei H₂O', () => {
    for (const id of ['co2', 'ccl4', 'bf3'] as const) expect(centerGap(MOLECULES[id]), id).toBeLessThan(1e-3);
    expect(centerGap(MOLECULES.h2o)).toBeGreaterThan(0.1);
    expect(chargeCenters(MOLECULES.h2)).toBeNull();
  });

  it('Pfeile aneinandergehängt: letzter Endpunkt = Mitte + Summe', () => {
    for (const id of MOLECULE_IDS) {
      const m = MOLECULES[id];
      const n = bondDipoles(m).length;
      const end = chainStart(m, n);
      const c = moleculeCenter(m);
      const s = dipoleSum(m);
      for (let k = 0; k < 3; k++) expect(end[k]).toBeCloseTo(c[k]! + s[k]!, 9);
    }
  });

  it('Bindungslängen: Doppelbindung kürzer, H–I länger als H–F', () => {
    expect(bondLen('C', 'O', 2)).toBeLessThan(bondLen('C', 'O', 1));
    expect(bondLen('H', 'I')).toBeGreaterThan(bondLen('H', 'F'));
  });

  it('Tetraeder: alle vier Liganden gleich weit vom Zentralatom', () => {
    const m = MOLECULES.ccl4;
    const r = m.atoms.slice(1).map((a) => norm(a.pos));
    for (const x of r) expect(x).toBeCloseTo(r[0]!, 9);
    const d = norm(sub(m.atoms[1]!.pos, m.atoms[2]!.pos));
    const d2 = norm(sub(m.atoms[3]!.pos, m.atoms[4]!.pos));
    expect(d).toBeCloseTo(d2, 9);
  });

  it('Moleküldaten zweisprachig, Formeln hübsch', () => {
    for (const id of MOLECULE_IDS) {
      const m = MOLECULES[id];
      expect(m.id).toBe(id);
      expect(m.name.en.length).toBeGreaterThan(2);
      expect(m.shape.de.length).toBeGreaterThan(2);
      expect(extent(m)).toBeGreaterThan(0.6);
    }
    expect(pretty('CH_2Cl_2')).toBe('CH₂Cl₂');
  });
});

describe('Zeichnen', () => {
  it('Projektion: Ursprung in der Mitte, Drehung erhält Längen', () => {
    const o = { cx: 50, cy: 60, u: 40, yaw: 0.3, pitch: 0.2 };
    const c = project([0, 0, 0], o);
    expect(c.x).toBeCloseTo(50, 9);
    expect(c.y).toBeCloseTo(60, 9);
    const v: Vec = [0.3, 0.4, -0.5];
    expect(norm(rotate(v, 1.1, -0.4))).toBeCloseTo(norm(v), 12);
  });

  it('größere Atome bekommen größere Kugeln', () => {
    expect(atomRadius(139, 60)).toBeGreaterThan(atomRadius(31, 60));
    expect(atomRadius(31, 10)).toBeGreaterThanOrEqual(9);
  });
});

describe('Strahlversuch', () => {
  it('polare Flüssigkeiten werden abgelenkt, unpolare kaum', () => {
    for (const id of LIQUID_IDS) {
      const l = LIQUIDS[id];
      const d = jetDeflection(l, 'minus', 3);
      if (l.dipole > 0) expect(d, id).toBeGreaterThan(15);
      else expect(d, id).toBeLessThan(3);
    }
  });

  it('Ablenkung gleich bei positivem und negativem Stab, null ohne Ladung', () => {
    for (const id of LIQUID_IDS) {
      expect(jetDeflection(LIQUIDS[id], 'plus', 3)).toBe(jetDeflection(LIQUIDS[id], 'minus', 3));
      expect(jetDeflection(LIQUIDS[id], 'aus', 3)).toBe(0);
    }
  });

  it('näher am Stab → stärker abgelenkt, begrenzt', () => {
    const w = LIQUIDS.wasser;
    expect(jetDeflection(w, 'minus', 2)).toBeGreaterThan(jetDeflection(w, 'minus', 4));
    expect(jetDeflection(w, 'minus', 1)).toBeLessThanOrEqual(70);
  });

  it('Strahlverlauf: oben senkrecht, unten ausgelenkt', () => {
    expect(jetOffset(0, 100, 40)).toBeLessThan(2);
    expect(jetOffset(200, 100, 40)).toBeGreaterThan(38);
    expect(jetOffset(150, 100, 0)).toBe(0);
  });

  it('Ausrichtung in der Lupe: nur bei Dipolmolekülen und Ladung', () => {
    expect(alignment(LIQUIDS.heptan, 'minus', 3)).toBe(0);
    expect(alignment(LIQUIDS.wasser, 'aus', 3)).toBe(0);
    expect(alignment(LIQUIDS.wasser, 'plus', 3)).toBeGreaterThan(0.5);
    expect(alignment(LIQUIDS.wasser, 'plus', 2)).toBeLessThanOrEqual(0.92);
  });

  it('Flüssigkeiten zweisprachig mit Erklärung', () => {
    for (const id of LIQUID_IDS) {
      expect(LIQUIDS[id].note.de.length).toBeGreaterThan(10);
      expect(LIQUIDS[id].note.en.length).toBeGreaterThan(10);
    }
  });
});

describe('Aufgaben', () => {
  it('12 Aufgabenarten auf zwei Stufen, mit Vorhersagen', () => {
    expect(TASK_KINDS.length).toBe(12);
    const tasks = TASK_KINDS.map((_, i) => makeTask(i + 1));
    expect(tasks.filter((t) => t.level === 1).length).toBe(6);
    expect(tasks.filter((t) => t.level === 2).length).toBe(6);
    expect(tasks.filter((t) => t.predict).length).toBeGreaterThanOrEqual(2);
  });

  it('jede Aufgabe ist mit ihrer Antwort lösbar und zweisprachig', () => {
    for (let n = 1; n <= 72; n++) {
      const t = makeTask(n);
      expect(t.text.de.length).toBeGreaterThan(10);
      expect(t.text.en.length).toBeGreaterThan(10);
      expect(t.solution.de.length).toBeGreaterThan(1);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String(t.answer + 1))).toBe(false);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        const de = t.choices.map((c) => c.de);
        expect(new Set(de).size).toBe(de.length);
      }
      if (t.show) expect(MOLECULE_IDS).toContain(t.show);
    }
  });

  it('ΔEN-Aufgabe: Antwort mit Komma, zwei Stellen genau', () => {
    const t = makeTask(1);
    expect(t.kind).toBe('deltaen');
    expect(checkTask(t, num(t.answer, 'de'))).toBe(true);
    expect(checkTask(t, String(t.answer + 0.02))).toBe(false);
  });

  it('Lösungstext der ΔEN-Aufgabe nennt das Ergebnis mit Dezimalkomma', () => {
    const t = makeTask(1);
    expect(t.solution.de).toContain(num(t.answer, 'de'));
    expect(t.solution.en).toContain(num(t.answer, 'en'));
  });

  it('Aufgaben sind reproduzierbar', () => {
    for (let n = 1; n <= 24; n++) expect(makeTask(n)).toEqual(makeTask(n));
  });

  it('parseAnswer: Komma und typografisches Minus', () => {
    expect(parseAnswer('0,96')).toBe(0.96);
    expect(parseAnswer('−1')).toBe(-1);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('x')).toBeNull();
  });

  it('rng reproduzierbar in [0, 1)', () => {
    const a = rng(5);
    const b = rng(5);
    for (let i = 0; i < 30; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});

describe('Simulation', () => {
  it('mindestens 6 Beispiele mit gültigen Schlüsseln und Werten', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(6);
    const keys = new Set(sim.params.map((p) => p.key));
    for (const pr of sim.presets!) {
      for (const k of Object.keys(pr.values)) expect(keys.has(k as never), `${pr.id}: ${k}`).toBe(true);
      const v = pr.values as Record<string, unknown>;
      if ('a' in v) expect(EN_ELEMENTS).toContain(v.a);
      if ('b' in v) expect(EN_ELEMENTS).toContain(v.b);
      if ('mol' in v) expect(MOLECULE_IDS).toContain(v.mol);
      if ('fl' in v) expect(LIQUID_IDS).toContain(v.fl);
    }
  });

  it('mindestens drei Ansichten, Schlüssel ohne _', () => {
    const mode = sim.params.find((p) => p.key === 'mode') as unknown as { options: readonly unknown[] };
    expect(mode.options.length).toBeGreaterThanOrEqual(3);
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
  });
});

describe('Hinweise zur Bindung', () => {
  it('zwei Metalle: immer der Hinweis auf die Metallbindung', () => {
    for (const [a, b] of [['Na', 'Mg'], ['Na', 'Na'], ['Na', 'Al']] as const) expect(bondInfo(a, b).note?.de).toContain('Metallbindung');
  });
  it('B–F: Bor ist kein Nichtmetall, der Hinweis behauptet das nicht', () => {
    expect(bondInfo('B', 'F').note?.de).toContain('keines der beiden ist ein Metall');
  });
});
