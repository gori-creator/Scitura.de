import { describe, expect, it } from 'vitest';
import {
  analyse,
  angleDeg,
  angleShrink,
  anglePair,
  arrangementOf,
  atoms3,
  axeText,
  bondLength,
  checkTask,
  cross,
  domainDirections,
  dot,
  fmtDeg,
  IDEAL_ANGLE,
  isPlanar,
  lewisElectrons,
  ligandAngle,
  makeTask,
  maxLone,
  norm,
  parseAnswer,
  plain,
  pretty,
  repBondAngle,
  repEnergy,
  repMinAngle,
  repRelax,
  repStart,
  repStep,
  rng,
  rotate,
  ROW_IDS,
  ROWS,
  scalePos,
  SCALE_MAX,
  SCALE_MIN,
  shapeOf,
  SHAPE_NAMES,
  ARRANGEMENT_NAMES,
  SPECIES,
  SPECIES_IDS,
  stepText,
  sub,
  TASK_KINDS,
  TETRA,
  unit,
  valenceElectrons,
  type Shape,
  type SpeciesId,
  type Vec,
} from '../src/simulations/chemie/molekuelgeometrie/model';
import { bondStyle, lewisSlots, polyEdges, project, spaceRadius } from '../src/simulations/chemie/molekuelgeometrie/draw';
import sim from '../src/simulations/chemie/molekuelgeometrie/index';

/** Prüfwerte aus dem Steckbrief: [bindend, frei, Grundanordnung, Gestalt, Winkel] */
const EXPECTED: Partial<Record<SpeciesId, [number, number, string, Shape, number]>> = {
  ch4: [4, 0, 'tetra', 'tetra', 109.47],
  nh3: [3, 1, 'tetra', 'pyramidal', 107],
  h2o: [2, 2, 'tetra', 'bent', 104.5],
  co2: [2, 0, 'linear', 'linear', 180],
  bf3: [3, 0, 'trigonal', 'trigonal', 120],
  so2: [2, 1, 'trigonal', 'bent', 119],
  h2s: [2, 2, 'tetra', 'bent', 92],
};


describe('Vektoren und Drehung', () => {
  it('Tetraederwinkel ist arccos(−1/3) ≈ 109,47°', () => {
    expect(TETRA).toBeCloseTo(109.4712, 3);
  });

  it('angleDeg liefert 90° und 180°', () => {
    expect(angleDeg([1, 0, 0], [0, 1, 0])).toBeCloseTo(90, 9);
    expect(angleDeg([1, 0, 0], [-1, 0, 0])).toBeCloseTo(180, 6);
  });

  it('unit normiert, cross steht senkrecht', () => {
    const a: Vec = [3, 4, 12];
    expect(norm(unit(a))).toBeCloseTo(1, 12);
    const c = cross([1, 2, 3], [4, 5, 6]);
    expect(dot(c, [1, 2, 3])).toBeCloseTo(0, 12);
    expect(dot(c, [4, 5, 6])).toBeCloseTo(0, 12);
  });

  it('rotate erhält Längen und Winkel', () => {
    const a: Vec = [0.3, -0.8, 0.5];
    const b: Vec = [-0.6, 0.1, 0.7];
    for (const [yaw, pitch] of [
      [0.4, 0.22],
      [2, -1],
      [-3, 0.7],
    ] as const) {
      const ra = rotate(a, yaw, pitch);
      const rb = rotate(b, yaw, pitch);
      expect(norm(ra)).toBeCloseTo(norm(a), 12);
      expect(angleDeg(ra, rb)).toBeCloseTo(angleDeg(a, b), 9);
    }
  });

  it('rotate ohne Drehung ändert nichts', () => {
    const a: Vec = [0.2, 0.3, -0.9];
    const r = rotate(a, 0, 0);
    for (let i = 0; i < 3; i++) expect(r[i]).toBeCloseTo(a[i]!, 12);
  });
});

describe('EPA-Einteilung (Prüfwerte Steckbrief)', () => {
  for (const [id, [x, e, arr, shape, ang]] of Object.entries(EXPECTED) as [SpeciesId, [number, number, string, Shape, number]][]) {
    it(`${id}: ${x} + ${e} Bereiche, ${arr}, ${shape}, ${ang}°`, () => {
      const a = analyse(SPECIES[id]);
      expect(a.x).toBe(x);
      expect(a.e).toBe(e);
      expect(a.domains).toBe(x + e);
      expect(a.arrangement).toBe(arr);
      expect(a.shape).toBe(shape);
      expect(SPECIES[id].angle!).toBeCloseTo(ang, 1);
    });
  }

  it('Mehrfachbindungen zählen als ein Bereich, aber als mehrere Paare am Zentralatom', () => {
    const co2 = analyse(SPECIES.co2);
    expect(co2.domains).toBe(2);
    expect(co2.pairs).toBe(4);
    expect(co2.electrons).toBe(8);
    const hcn = analyse(SPECIES.hcn);
    expect(hcn.domains).toBe(2);
    expect(hcn.shape).toBe('linear');
    const ch2o = analyse(SPECIES.ch2o);
    expect(ch2o.arrangement).toBe('trigonal');
    expect(ch2o.shape).toBe('trigonal');
  });

  it('NH₄⁺ ist tetraedrisch wie CH₄, HF ist zweiatomig', () => {
    expect(analyse(SPECIES.nh4).shape).toBe('tetra');
    expect(SPECIES.nh4.charge).toBe(1);
    expect(analyse(SPECIES.hf).shape).toBe('diatomic');
    expect(SPECIES.hf.angle).toBeNull();
  });

  it('arrangementOf deckt 2 bis 6 Bereiche ab', () => {
    expect([2, 3, 4, 5, 6].map(arrangementOf)).toEqual(['linear', 'trigonal', 'tetra', 'tbp', 'okta']);
  });

  it('shapeOf für alle Fälle bis 6 Bereiche', () => {
    expect(shapeOf(2, 1)).toBe('bent');
    expect(shapeOf(2, 2)).toBe('bent');
    expect(shapeOf(5, 0)).toBe('tbp');
    expect(shapeOf(4, 1)).toBe('seesaw');
    expect(shapeOf(3, 2)).toBe('tshape');
    expect(shapeOf(2, 3)).toBe('linear');
    expect(shapeOf(6, 0)).toBe('okta');
    expect(shapeOf(5, 1)).toBe('squarepyr');
    expect(shapeOf(4, 2)).toBe('squareplanar');
  });

  it('axeText schreibt AXₙEₘ ohne Index 1', () => {
    expect(axeText(4, 0)).toBe('AX₄');
    expect(axeText(3, 1)).toBe('AX₃E');
    expect(axeText(2, 2)).toBe('AX₂E₂');
  });

  it('alle Namen sind zweisprachig', () => {
    for (const n of [...Object.values(SHAPE_NAMES), ...Object.values(ARRANGEMENT_NAMES)]) {
      expect(n.de.length).toBeGreaterThan(2);
      expect(n.en.length).toBeGreaterThan(2);
    }
  });
});

describe('Elektronen und Formeln', () => {
  it('Valenzstrichformel und Valenzelektronen stimmen für alle Teilchen überein', () => {
    for (const id of SPECIES_IDS) expect(lewisElectrons(SPECIES[id]), id).toBe(valenceElectrons(SPECIES[id]));
  });

  it('Valenzelektronen bekannter Teilchen', () => {
    expect(valenceElectrons(SPECIES.ch4)).toBe(8);
    expect(valenceElectrons(SPECIES.h2o)).toBe(8);
    expect(valenceElectrons(SPECIES.co2)).toBe(16);
    expect(valenceElectrons(SPECIES.so2)).toBe(18);
    expect(valenceElectrons(SPECIES.nh4)).toBe(8);
  });

  it('pretty setzt tiefgestellte Ziffern und Ladung', () => {
    expect(pretty('H_2O')).toBe('H₂O');
    expect(pretty('NH_4^+')).toBe('NH₄⁺');
    expect(plain('NH_4^+')).toBe('NH4+');
  });

  it('jedes Teilchen hat einen zweisprachigen Namen', () => {
    for (const id of SPECIES_IDS) {
      expect(SPECIES[id].id).toBe(id);
      expect(SPECIES[id].name.de.length).toBeGreaterThan(2);
      expect(SPECIES[id].name.en.length).toBeGreaterThan(2);
    }
  });
});

describe('3D-Geometrie', () => {
  it('Richtungen sind Einheitsvektoren, Anzahl = Bereiche', () => {
    for (const id of SPECIES_IDS) {
      const s = SPECIES[id];
      const d = domainDirections(s);
      expect(d.length, id).toBe(analyse(s).domains);
      for (const x of d) expect(norm(x.dir)).toBeCloseTo(1, 9);
      expect(d.filter((x) => x.ligand === -1).length).toBe(s.lp);
    }
  });

  it('Winkel im Modell = gemessener Winkel', () => {
    for (const id of SPECIES_IDS) {
      const s = SPECIES[id];
      const a = ligandAngle(s);
      if (s.angle === null) expect(a).toBeNull();
      else expect(a!, id).toBeCloseTo(s.angle, 3);
    }
  });

  it('freie Paare liegen nicht näher an Bindungen als nötig (NH₃, H₂O)', () => {
    for (const id of ['nh3', 'h2o'] as const) {
      const d = domainDirections(SPECIES[id]);
      const lone = d.filter((x) => x.ligand === -1);
      const bonds = d.filter((x) => x.ligand >= 0);
      for (const l of lone) for (const b of bonds) expect(angleDeg(l.dir, b.dir)).toBeGreaterThan(100);
    }
  });

  it('Atome: Zentralatom im Ursprung, Abstände = Bindungslängen', () => {
    for (const id of SPECIES_IDS) {
      const s = SPECIES[id];
      const at = atoms3(s);
      expect(at.length).toBe(s.ligands.length + 1);
      expect(norm(at[0]!.pos)).toBeCloseTo(0, 12);
      s.ligands.forEach((l, i) => expect(norm(at[i + 1]!.pos)).toBeCloseTo(bondLength(s.center, l), 9));
    }
  });

  it('Doppelbindungen sind kürzer als Einfachbindungen', () => {
    expect(bondLength('C', { el: 'O', order: 2, lp: 2 })).toBeLessThan(bondLength('C', { el: 'O', order: 1, lp: 3 }));
    expect(bondLength('C', { el: 'N', order: 3, lp: 1 })).toBeLessThan(bondLength('C', { el: 'N', order: 2, lp: 2 }));
  });

  it('eben: CO₂, BF₃, H₂O, CH₂O; nicht eben: CH₄, NH₃', () => {
    for (const id of ['co2', 'bf3', 'h2o', 'ch2o', 'so2', 'hcn'] as const) expect(isPlanar(SPECIES[id]), id).toBe(true);
    for (const id of ['ch4', 'nh3', 'ccl4', 'nh4'] as const) expect(isPlanar(SPECIES[id]), id).toBe(false);
  });

  it('anglePair nennt zwei Liganden mit dem Winkel', () => {
    const p = anglePair(SPECIES.h2o)!;
    const at = atoms3(SPECIES.h2o);
    expect(angleDeg(at[p[0] + 1]!.pos, at[p[1] + 1]!.pos)).toBeCloseTo(104.5, 3);
    expect(anglePair(SPECIES.hf)).toBeNull();
  });

  it('Tetraeder hat 6 Polyederkanten, Dreieck 3, linear keine', () => {
    const pos = (id: SpeciesId) => atoms3(SPECIES[id]).slice(1).map((a) => a.pos);
    expect(polyEdges(pos('ch4')).length).toBe(6);
    expect(polyEdges(pos('bf3')).length).toBe(3);
    expect(polyEdges(pos('nh3')).length).toBe(3);
    expect(polyEdges(pos('co2')).length).toBe(0);
  });

  it('Projektion: Mitte bleibt Mitte, vorn erscheint größer', () => {
    const o = { cx: 100, cy: 80, u: 50, yaw: 0, pitch: 0 };
    const c = project([0, 0, 0], o);
    expect(c.x).toBeCloseTo(100, 9);
    expect(c.y).toBeCloseTo(80, 9);
    const front = project([1, 0, 1], o);
    const back = project([1, 0, -1], o);
    expect(Math.abs(front.x - 100)).toBeGreaterThan(Math.abs(back.x - 100));
  });

  it('Kalotten sind größer als Kugel-Stab-Kugeln, H am kleinsten', () => {
    expect(spaceRadius('H')).toBeLessThan(spaceRadius('O'));
    expect(spaceRadius('S')).toBeGreaterThan(spaceRadius('O'));
  });
});

describe('Keilstrichformel', () => {
  it('bondStyle: vorn Keil, hinten gestrichelt, sonst Strich', () => {
    expect(bondStyle(0.5)).toBe('wedge');
    expect(bondStyle(-0.5)).toBe('hash');
    expect(bondStyle(0)).toBe('plane');
    expect(bondStyle(0.28)).toBe('plane');
    expect(bondStyle(-0.29)).toBe('hash');
  });

  it('CH₄ in Grundlage: mindestens ein Keil und ein Strich nach hinten', () => {
    const at = atoms3(SPECIES.ch4).slice(1);
    const styles = at.map((a) => bondStyle(unit(rotate(a.pos, 0.4, 0.22))[2]));
    expect(styles).toContain('wedge');
    expect(styles).toContain('hash');
  });

  it('Plätze für freie Paare in der Valenzstrichformel', () => {
    expect(lewisSlots(0)).toEqual([180]);
    expect(lewisSlots(2)).toEqual([180, 0]);
    expect(lewisSlots(3).length).toBe(3);
    expect(lewisSlots(4).length).toBe(4);
  });
});

describe('Abstoßung', () => {
  const relaxed = (n: number, e: number, seed = 1) => repRelax(repStart(n, e, seed), 6000);

  it('ohne freie Paare: 180°, 120°, 109,5°, 90°', () => {
    expect(repBondAngle(relaxed(2, 0))!).toBeCloseTo(180, 0);
    expect(repBondAngle(relaxed(3, 0))!).toBeCloseTo(120, 0);
    expect(Math.abs(repBondAngle(relaxed(4, 0))! - TETRA)).toBeLessThan(0.5);
    expect(Math.abs(repBondAngle(relaxed(5, 0))! - 90)).toBeLessThan(1);
    expect(Math.abs(repBondAngle(relaxed(6, 0))! - 90)).toBeLessThan(1);
  });

  it('freie Paare stauchen: 4/1 ≈ 107°, 4/2 ≈ 104,5°, 3/1 < 120°', () => {
    expect(Math.abs(repBondAngle(relaxed(4, 1))! - 107)).toBeLessThan(1.5);
    expect(Math.abs(repBondAngle(relaxed(4, 2))! - 104.5)).toBeLessThan(1.5);
    expect(repBondAngle(relaxed(3, 1))!).toBeLessThan(119);
    expect(repBondAngle(relaxed(3, 1))!).toBeGreaterThan(110);
  });

  it('Ergebnis hängt nicht vom Startwert ab', () => {
    for (const seed of [1, 2, 3, 7]) expect(Math.abs(repBondAngle(relaxed(4, 0, seed))! - TETRA)).toBeLessThan(0.5);
  });

  it('Energie fällt beim Rechnen (nicht steigend über viele Schritte)', () => {
    const st = repStart(4, 1, 5);
    const e0 = repEnergy(st);
    for (let k = 0; k < 300; k++) repStep(st);
    expect(repEnergy(st)).toBeLessThan(e0);
    expect(st.steps).toBe(300);
  });

  it('Punkte bleiben auf der Kugel', () => {
    const st = relaxed(5, 0);
    for (const p of st.p) expect(norm(p)).toBeCloseTo(1, 9);
  });

  it('Startlage liegt eng zusammen, Endlage weit auseinander', () => {
    const st = repStart(4, 0, 3);
    const before = repMinAngle(st);
    repRelax(st);
    expect(repMinAngle(st)).toBeGreaterThan(before);
  });

  it('maxLone begrenzt freie Paare', () => {
    expect(maxLone(2)).toBe(1);
    expect(maxLone(4)).toBe(3);
    expect(maxLone(5)).toBe(0);
    expect(repStart(5, 2).lone.filter(Boolean).length).toBe(0);
    expect(repStart(4, 9).lone.filter(Boolean).length).toBe(3);
  });

  it('nur ein bindender Bereich: kein Bindungswinkel', () => {
    expect(repBondAngle(relaxed(4, 3))).toBeNull();
  });

  it('rng ist reproduzierbar und liegt in [0, 1)', () => {
    const a = rng(42);
    const b = rng(42);
    for (let i = 0; i < 50; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  it('Abstand zwischen zwei Punkten ist nie null', () => {
    const st = relaxed(6, 0);
    for (let i = 0; i < st.p.length; i++) for (let j = i + 1; j < st.p.length; j++) expect(norm(sub(st.p[i]!, st.p[j]!))).toBeGreaterThan(0.5);
  });
});

describe('Vergleich und Winkelskala', () => {
  it('Reihen haben 2–3 gültige Teilchen und zweisprachige Texte', () => {
    for (const id of ROW_IDS) {
      const r = ROWS[id];
      expect(r.items.length).toBeGreaterThanOrEqual(2);
      expect(r.items.length).toBeLessThanOrEqual(3);
      for (const s of r.items) expect(SPECIES_IDS).toContain(s);
      expect(r.lesson.de.length).toBeGreaterThan(20);
      expect(r.lesson.en.length).toBeGreaterThan(20);
    }
  });

  it('CH₄ > NH₃ > H₂O', () => {
    const [a, b, c] = ROWS.cnh.items.map((id) => SPECIES[id].angle!);
    expect(a).toBeGreaterThan(b!);
    expect(b).toBeGreaterThan(c!);
  });

  it('angleShrink: CH₄ 0, NH₃ ≈ 2,5, H₂O ≈ 5, H₂S ≈ 17,5', () => {
    expect(angleShrink(SPECIES.ch4)).toBe(0);
    expect(angleShrink(SPECIES.nh3)).toBeCloseTo(2.5, 1);
    expect(angleShrink(SPECIES.h2o)).toBeCloseTo(5, 1);
    expect(angleShrink(SPECIES.h2s)).toBeCloseTo(17.5, 1);
    expect(angleShrink(SPECIES.hf)).toBeNull();
    expect(angleShrink(SPECIES.co2)).toBe(0);
  });

  it('scalePos begrenzt auf 0 … 1', () => {
    expect(scalePos(SCALE_MIN)).toBe(0);
    expect(scalePos(SCALE_MAX)).toBe(1);
    expect(scalePos(0)).toBe(0);
    expect(scalePos(300)).toBe(1);
    expect(scalePos(135)).toBeCloseTo(0.5, 9);
  });

  it('Idealwinkel aller Grundanordnungen', () => {
    expect(IDEAL_ANGLE.linear).toBe(180);
    expect(IDEAL_ANGLE.trigonal).toBe(120);
    expect(IDEAL_ANGLE.tetra).toBeCloseTo(109.47, 2);
  });
});

describe('Schritte', () => {
  it('stepText liefert zweisprachige Schritte für jedes Teilchen', () => {
    for (const id of SPECIES_IDS) {
      for (let st = 0; st <= 5; st++) {
        const t = stepText(SPECIES[id], st);
        expect(t.length).toBeGreaterThan(0);
        for (const l of t) {
          expect(l.de.length).toBeGreaterThan(0);
          expect(l.en.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('fmtDeg: Dezimalkomma im Deutschen', () => {
    expect(fmtDeg(104.5, 'de')).toBe('104,5°');
    expect(fmtDeg(104.5, 'en')).toBe('104.5°');
    expect(fmtDeg(TETRA, 'de')).toBe('109,5°');
    expect(fmtDeg(120, 'de')).toBe('120°');
  });
});

describe('Aufgaben', () => {
  it('12 Aufgabenarten auf zwei Stufen, mit Vorhersage', () => {
    expect(TASK_KINDS.length).toBe(12);
    const tasks = TASK_KINDS.map((_, i) => makeTask(i + 1));
    expect(tasks.filter((t) => t.level === 1).length).toBe(6);
    expect(tasks.filter((t) => t.level === 2).length).toBe(6);
    expect(tasks.some((t) => t.predict)).toBe(true);
  });

  it('jede Aufgabe ist mit ihrer Antwort lösbar und zweisprachig', () => {
    for (let n = 1; n <= 60; n++) {
      const t = makeTask(n);
      expect(t.text.de.length).toBeGreaterThan(10);
      expect(t.text.en.length).toBeGreaterThan(10);
      expect(t.solution.de.length).toBeGreaterThan(5);
      expect(t.solution.en.length).toBeGreaterThan(5);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String(t.answer + 1))).toBe(false);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        const de = t.choices.map((c) => c.de);
        expect(new Set(de).size).toBe(de.length);
      }
      if (t.show) expect(SPECIES_IDS).toContain(t.show);
    }
  });

  it('Aufgaben sind reproduzierbar', () => {
    for (let n = 1; n <= 24; n++) expect(makeTask(n)).toEqual(makeTask(n));
  });

  it('parseAnswer versteht Komma, Grad und typografisches Minus', () => {
    expect(parseAnswer('104,5')).toBe(104.5);
    expect(parseAnswer('120°')).toBe(120);
    expect(parseAnswer('−3')).toBe(-3);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('abc')).toBeNull();
    expect(checkTask(makeTask(1), 'x')).toBeNull();
  });
});

describe('Simulation', () => {
  it('mindestens 6 Beispiele mit gültigen Schlüsseln', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(6);
    const keys = new Set(sim.params.map((p) => p.key));
    for (const pr of sim.presets!) for (const k of Object.keys(pr.values)) expect(keys.has(k as never), `${pr.id}: ${k}`).toBe(true);
  });

  it('Beispiele nennen nur vorhandene Teilchen und Reihen', () => {
    for (const pr of sim.presets!) {
      const v = pr.values as Record<string, unknown>;
      if ('mol' in v) expect(SPECIES_IDS).toContain(v.mol);
      if ('reihe' in v) expect(ROW_IDS).toContain(v.reihe);
      if ('ne' in v && 'nb' in v) expect(v.ne as number).toBeLessThanOrEqual(maxLone(v.nb as number));
    }
  });

  it('mindestens drei Ansichten', () => {
    const mode = sim.params.find((p) => p.key === 'mode') as unknown as { options: readonly unknown[] };
    expect(mode.options.length).toBeGreaterThanOrEqual(3);
  });

  it('Parameter-Schlüssel beginnen nicht mit _', () => {
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
  });
});

describe('Oktett-Ausnahmen in Schritt 1', () => {
  it('SO₂ wird als Ausnahme mit 10 Elektronen am S genannt, CO₂ nicht', () => {
    const text = (id: 'so2' | 'co2') => stepText(SPECIES[id], 1).map((t) => t.de).join(' ');
    expect(analyse(SPECIES.so2).electrons).toBe(10);
    expect(text('so2')).toContain('Ausnahme: S hat in dieser Schreibweise 10 Elektronen');
    expect(text('co2')).not.toContain('Ausnahme');
  });
});
