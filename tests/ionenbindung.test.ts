import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { saltName } from '../src/sim-core/chem';
import {
  anionOption,
  ANIONS,
  cationOption,
  CATIONS,
  chargeSup,
  checkFormula,
  conducts,
  crossUnreduced,
  ionCharge,
  ionFormationEnergy,
  ionText,
  latticeIons,
  layerContacts,
  lewisDots,
  MISTAKE_TEXT,
  neighbours,
  numText,
  outerElectrons,
  project,
  quizTask,
  QUIZ_TEMPLATE_COUNT,
  rankCorrelation,
  SALT_CASES,
  SALT_POINTS,
  saltCase,
  saltEnergy,
  saltPoint,
  shellsOf,
  signed,
  subscript,
  SUBSTANCE_COLORS,
  transferCount,
  transferPlan,
  transferState,
} from '../src/simulations/chemie/ionenbindung/model';
import { atomSlots, drawFormationScene, leavingAngle, particleLabels } from '../src/simulations/chemie/ionenbindung/bildung';
import { drawFormulaScene, ionDrawRadius, particleGrid } from '../src/simulations/chemie/ionenbindung/formel';
import { drawLatticeScene, ionAt, placeIons, SPACING } from '../src/simulations/chemie/ionenbindung/gitter';
import { chartSalts, drawPropertyScene, ionPositions, propertyAt } from '../src/simulations/chemie/ionenbindung/eigenschaften';
import { answerAt, drawQuizScene } from '../src/simulations/chemie/ionenbindung/quiz';
import type { Theme } from '../src/simulations/chemie/ionenbindung/util';
import def from '../src/simulations/chemie/ionenbindung/index';

/* ------------------------------------------------------------------ */
/* Zeichenfläche zum Mitschreiben: sammelt alle Texte                  */
/* ------------------------------------------------------------------ */

if (!('Path2D' in globalThis))
  (globalThis as Record<string, unknown>).Path2D = class {
    moveTo() {}
    lineTo() {}
    arc() {}
    rect() {}
    closePath() {}
    bezierCurveTo() {}
    quadraticCurveTo() {}
    ellipse() {}
    roundRect() {}
    addPath() {}
  };

function recorder() {
  const texts: string[] = [];
  const handler: ProxyHandler<Record<string, unknown>> = {
    get(target, key) {
      if (key in target) return target[key as string];
      if (key === 'fillText' || key === 'strokeText') return (s: string) => texts.push(String(s));
      if (key === 'measureText') return (s: string) => ({ width: String(s).length * 6.5, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 });
      if (key === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      if (key === 'createLinearGradient' || key === 'createRadialGradient' || key === 'createPattern') return () => ({ addColorStop() {} });
      if (key === 'getLineDash') return () => [];
      return () => undefined;
    },
    set(target, key, value) {
      target[key as string] = value;
      return true;
    },
  };
  const g = new Proxy<Record<string, unknown>>({}, handler) as unknown as CanvasRenderingContext2D;
  return { g, texts, all: () => texts.join('\n').replace(/ /g, ' '), joined: () => texts.join('').replace(/[  ]/g, ' ') };
}

const theme = {
  bg: '#ffffff',
  text: '#111111',
  muted: '#666666',
  grid: '#dddddd',
  axis: '#333333',
  font: 'sans-serif',
  dark: false,
  series: ['#1f77b4', '#d62728', '#2ca02c', '#ff7f0e', '#9467bd', '#8c564b', '#e377c2'],
} as unknown as Theme;
const box = { x: 0, y: 0, w: 960, h: 600 };
const narrowBox = { x: 0, y: 0, w: 390, h: 780 };
const flat = (s: string) => s.replace(/\s/g, '');

/* ------------------------------------------------------------------ */
/* Bildung                                                             */
/* ------------------------------------------------------------------ */

describe('Bildung', () => {
  it('Ionenladungen aus der Hauptgruppe', () => {
    const q = (id: string) => [saltCase(id).qc, saltCase(id).qa];
    expect(q('NaCl')).toEqual([1, -1]);
    expect(q('MgO')).toEqual([2, -2]);
    expect(q('Al2O3')).toEqual([3, -2]);
    expect(q('K2S')).toEqual([1, -2]);
    expect(ionCharge(saltCase('CaF2').nonmetal)).toBe(-1);
  });

  it('zwölf Salze mit richtigen Formeln, alle neutral', () => {
    expect(SALT_CASES.map((s) => s.formula)).toEqual(['NaCl', 'LiF', 'KCl', 'NaF', 'MgO', 'CaO', 'MgCl2', 'CaCl2', 'CaF2', 'Na2O', 'K2S', 'Al2O3']);
    for (const s of SALT_CASES) {
      expect(s.nc * s.qc + s.na * s.qa, s.id).toBe(0);
      expect(saltName(s.metal.symbol, s.nonmetal.symbol), s.id).not.toBeNull();
    }
    expect(saltCase('gibt es nicht').id).toBe('NaCl');
  });

  it('Zahl der übertragenen Elektronen: CaF₂ 2, Al₂O₃ 6', () => {
    expect(transferCount(saltCase('NaCl'))).toBe(1);
    expect(transferCount(saltCase('CaF2'))).toBe(2);
    expect(transferCount(saltCase('Na2O'))).toBe(2);
    expect(transferCount(saltCase('Al2O3'))).toBe(6);
    for (const s of SALT_CASES) expect(transferPlan(s)).toHaveLength(transferCount(s));
  });

  it('Plan: Al₂O₃ füllt erst das erste O, dann das zweite …', () => {
    expect(transferPlan(saltCase('Al2O3'))).toEqual([
      { from: 0, to: 0 },
      { from: 0, to: 0 },
      { from: 0, to: 1 },
      { from: 1, to: 1 },
      { from: 1, to: 2 },
      { from: 1, to: 2 },
    ]);
  });

  it('nach allen Übergängen Edelgaskonfiguration bei allen Ionen', () => {
    for (const s of SALT_CASES) {
      const st = transferState(s, transferCount(s));
      expect(st.done, s.id).toBe(true);
      for (const e of [...st.metal, ...st.nonmetal]) expect([2, 8], `${s.id} ${e}`).toContain(outerElectrons(shellsOf(e)));
      expect(st.metalCharge.every((q) => q === s.qc)).toBe(true);
      expect(st.nonmetalCharge.every((q) => q === s.qa)).toBe(true);
      // Ladung bleibt in jedem Schritt erhalten
      for (let k = 0; k <= transferCount(s); k++) {
        const x = transferState(s, k);
        expect([...x.metalCharge, ...x.nonmetalCharge].reduce((a, b) => a + b, 0)).toBe(0);
      }
    }
    expect(transferState(saltCase('NaCl'), 0).done).toBe(false);
    expect(transferState(saltCase('NaCl'), 99).done).toBe(true);
  });

  it('Teilchen-Beschriftungen nach Schritten', () => {
    expect(particleLabels(saltCase('CaCl2'), 0)).toEqual(['Ca', 'Cl', 'Cl']);
    expect(particleLabels(saltCase('CaCl2'), 1)).toEqual(['Ca⁺', 'Cl⁻', 'Cl']);
    expect(particleLabels(saltCase('CaCl2'), 2)).toEqual(['Ca²⁺', 'Cl⁻', 'Cl⁻']);
  });

  it('Born-Haber: Gitterenthalpie NaCl ≈ −787, MgO ≈ −3789; Ionenbildung kostet Energie', () => {
    const na = saltEnergy(saltCase('NaCl'))!;
    expect(na.lattice).toBeCloseTo(-787.2, 0);
    expect(saltEnergy(saltCase('MgO'))!.lattice).toBeCloseTo(-3789.3, 0);
    expect(na.steps[na.steps.length - 1]!.level).toBeCloseTo(-411.2, 1);
    for (const id of ['NaCl', 'KCl', 'CaCl2', 'MgO', 'CaO']) {
      const c = saltEnergy(saltCase(id))!;
      expect(ionFormationEnergy(c), id).toBeGreaterThan(0);
      expect(c.lattice, id).toBeLessThan(-600);
    }
    expect(saltEnergy(saltCase('Al2O3'))).toBeNull();
    expect(saltEnergy(saltCase('LiF'))).toBeNull();
  });

  it('Schreibweise', () => {
    expect(chargeSup(1)).toBe('⁺');
    expect(chargeSup(-2)).toBe('²⁻');
    expect(chargeSup(0)).toBe('');
    expect(signed(-3)).toBe('−3');
    expect(subscript('Ca3(PO4)2')).toBe('Ca₃(PO₄)₂');
    expect(ionText('SO4', -2)).toBe('SO₄²⁻');
    expect(lewisDots(7)).toEqual([2, 2, 2, 1]);
    expect(shellsOf(17)).toEqual([2, 8, 7, 0]);
  });

  it('Szene: Atome nebeneinander, Energietreppe im Vertieft-Modus', () => {
    const slots = atomSlots(box, 2, 3);
    expect(slots.metal).toHaveLength(2);
    expect(slots.nonmetal).toHaveLength(3);
    expect(slots.metal[0]!.cx).toBeLessThan(slots.nonmetal[0]!.cx);
    const r = recorder();
    const hits = drawFormationScene(r.g, { box, theme, lang: 'de', narrow: false, salt: saltCase('Al2O3'), done: 6, moving: null, time: 0, hide: false, adv: false, photo: null });
    expect(hits.atoms).toHaveLength(5);
    expect(r.joined()).toContain('Elektronen übertragen: 6 von 6');
    const e = recorder();
    drawFormationScene(e.g, { box, theme, lang: 'en', narrow: true, salt: saltCase('NaCl'), done: 0, moving: 0.5, time: 0, hide: true, adv: true, photo: null });
    expect(e.joined()).toContain('Energy balance');
    expect(e.joined()).toContain('e⁻');
    expect(leavingAngle([2, 8, 1, 0])).not.toBeNull();
    expect(leavingAngle([0, 0, 0, 0])).toBeNull();
  });
});

/* ------------------------------------------------------------------ */
/* Formel                                                              */
/* ------------------------------------------------------------------ */

describe('Formel', () => {
  const f = (c: string, a: string) => checkFormula(cationOption(c), anionOption(a), 1, 1).formula;

  it('Verhältnisformeln einfacher und zusammengesetzter Ionen', () => {
    expect(f('Na', 'Cl')).toBe('NaCl');
    expect(f('Ca', 'Cl')).toBe('CaCl2');
    expect(f('Al', 'O')).toBe('Al2O3');
    expect(f('Mg', 'N')).toBe('Mg3N2');
    expect(f('Ca', 'PO4')).toBe('Ca3(PO4)2');
    expect(f('NH4', 'SO4')).toBe('(NH4)2SO4');
    expect(f('Al', 'SO4')).toBe('Al2(SO4)3');
    expect(f('Na', 'OH')).toBe('NaOH');
  });

  it('Prüfung: neutral, kürzbar, Ladung', () => {
    const ca = cationOption('Ca');
    const o = anionOption('O');
    expect(checkFormula(ca, o, 1, 1)).toMatchObject({ charge: 0, neutral: true, reducible: false });
    expect(checkFormula(ca, o, 2, 2)).toMatchObject({ charge: 0, neutral: true, reducible: true });
    expect(checkFormula(ca, anionOption('Cl'), 1, 1)).toMatchObject({ charge: 1, neutral: false });
    expect(checkFormula(ca, anionOption('Cl'), 1, 3).charge).toBe(-1);
    expect(checkFormula(ca, o, 1, 1).name).toEqual({ de: 'Calciumoxid', en: 'calcium oxide' });
    expect(crossUnreduced(ca, o)).toBe('Ca2O2');
  });

  it('Ionen-Listen: Kationen positiv, Anionen negativ, unbekannte → Standard', () => {
    for (const c of CATIONS) expect(c.charge, c.id).toBeGreaterThan(0);
    for (const a of ANIONS) expect(a.charge, a.id).toBeLessThan(0);
    expect(ANIONS.map((a) => a.id)).toEqual(['F', 'Cl', 'Br', 'O', 'S', 'N', 'OH', 'NO3', 'CO3', 'SO4', 'PO4']);
    expect(cationOption('xx').id).toBe('Na');
    expect(anionOption('xx').id).toBe('Cl');
    expect(cationOption('NH4').name.de).toBe('Ammonium-Ion');
    expect(anionOption('O').name.de).toBe('Oxid-Ion');
  });

  it('Teilchen im Feld und Kugelgrößen', () => {
    const pts = particleGrid({ x: 0, y: 0, w: 300, h: 200 }, 5, 20);
    expect(pts).toHaveLength(5);
    for (const p of pts) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(300);
    }
    expect(ionDrawRadius(anionOption('Cl'), 10)).toBeGreaterThan(ionDrawRadius(cationOption('Na'), 10));
  });

  it('Szene: Knöpfe und Rückmeldung', () => {
    const r = recorder();
    const hits = drawFormulaScene(r.g, { box, theme, lang: 'de', narrow: false, cation: cationOption('Ca'), anion: anionOption('PO4'), nc: 3, na: 2, arriving: null, time: 0, hide: false, adv: true });
    expect(hits.buttons.map((b) => b.id)).toEqual(['c-', 'c+', 'a-', 'a+']);
    expect(r.joined()).toContain('Ca₃(PO₄)₂');
    expect(r.joined()).toContain('Calciumphosphat');
    const w = recorder();
    drawFormulaScene(w.g, {
      box: narrowBox,
      theme,
      lang: 'en',
      narrow: true,
      cation: cationOption('Mg'),
      anion: anionOption('O'),
      nc: 2,
      na: 2,
      arriving: { side: 'a', f: 0.3 },
      time: 0,
      hide: false,
      adv: false,
    });
    expect(w.joined()).toContain('reduced');
  });
});

/* ------------------------------------------------------------------ */
/* Gitter                                                              */
/* ------------------------------------------------------------------ */

describe('Gitter', () => {
  it('Na⁺ und Cl⁻ wechseln sich ab; Koordinationszahl 6 im Inneren', () => {
    const ions = latticeIons(3);
    expect(ions).toHaveLength(27);
    expect(ions.filter((i) => i.q > 0)).toHaveLength(14);
    const centre = ions.findIndex((i) => i.i === 1 && i.j === 1 && i.k === 1);
    expect(centre).toBe(13);
    const nb = neighbours(ions, centre);
    expect(nb).toHaveLength(6);
    for (const k of nb) expect(ions[k]!.q).toBe(-ions[centre]!.q);
    // Ecke: drei Nachbarn
    expect(neighbours(ions, 0)).toHaveLength(3);
    expect(latticeIons(9)).toHaveLength(125);
    expect(latticeIons(1)).toHaveLength(8);
  });

  it('verschobene Schicht: nur abstoßende Kontakte', () => {
    expect(layerContacts(3, 0)).toEqual({ attract: 9, repel: 0 });
    const shifted = layerContacts(3, 1);
    expect(shifted.attract).toBe(0);
    expect(shifted.repel).toBe(6);
  });

  it('Ionenabstand 283 pm, Projektion erhält Abstände', () => {
    expect(SPACING).toBe(283);
    const a = project({ x: 1, y: 0, z: 0 }, 0.7, 0);
    expect(Math.hypot(a.x, a.y, a.depth)).toBeCloseTo(1, 9);
    const b = project({ x: 0, y: 0, z: 1 }, 0, 0.4);
    expect(b.y).toBeLessThan(0);
  });

  it('Szene: Tiefe sortiert, Antippen trifft das vorderste Ion', () => {
    const placed = placeIons({ size: 3, yaw: 0.5, pitch: 0.42, spheres: true, shift: 0, lift: 0 }, 300, 300, 100);
    for (let i = 1; i < placed.length; i++) expect(placed[i]!.depth).toBeGreaterThanOrEqual(placed[i - 1]!.depth);
    const r = recorder();
    const hits = drawLatticeScene(r.g, {
      box,
      theme,
      lang: 'de',
      narrow: false,
      size: 3,
      yaw: 0.5,
      pitch: 0.42,
      spheres: true,
      cell: true,
      selected: 13,
      shift: 0,
      lift: 0,
      time: 0,
      hide: false,
      adv: true,
      photo: null,
    });
    expect(hits.ions).toHaveLength(27);
    expect(r.joined()).toContain('6 Nachbarn');
    expect(r.joined()).toContain('= 4');
    const front = [...hits.ions].sort((x, y) => y.depth - x.depth)[0]!;
    expect(ionAt(hits, front.x, front.y)).toBe(front.index);
    expect(ionAt(hits, -100, -100)).toBeNull();
    const s = recorder();
    drawLatticeScene(s.g, {
      box: narrowBox,
      theme,
      lang: 'en',
      narrow: true,
      size: 4,
      yaw: 0,
      pitch: 0.42,
      spheres: false,
      cell: false,
      selected: -1,
      shift: 1,
      lift: 0.5,
      time: 0,
      hide: true,
      adv: false,
      photo: null,
    });
    expect(s.joined()).toContain('repulsion');
    expect(s.joined()).toContain('Coordination number: ?');
  });
});

/* ------------------------------------------------------------------ */
/* Eigenschaften                                                       */
/* ------------------------------------------------------------------ */

describe('Eigenschaften', () => {
  it('Leitfähigkeit nur mit beweglichen Ionen', () => {
    expect(conducts('fest')).toBe(false);
    expect(conducts('schmelze')).toBe(true);
    expect(conducts('loesung')).toBe(true);
  });

  it('Schmelztemperaturen und Ionenabstände', () => {
    const mp = (f: string) => saltPoint(f).meltingPoint;
    expect([mp('NaCl'), mp('KCl'), mp('NaF'), mp('MgO'), mp('CaO')]).toEqual([801, 771, 996, 2825, 2613]);
    expect(saltPoint('NaCl').distance).toBe(283);
    expect(saltPoint('MgO').distance).toBe(212);
    expect(saltPoint('MgO').chargeProduct).toBe(4);
    expect(saltPoint('??').formula).toBe('NaCl');
    expect(SALT_POINTS).toHaveLength(15);
  });

  it('höhere Ladung, kleinerer Abstand → höhere Schmelztemperatur (Rangkorrelation deutlich positiv)', () => {
    expect(rankCorrelation(SALT_POINTS)).toBeGreaterThan(0.6);
    expect(saltPoint('MgO').coulomb).toBeGreaterThan(saltPoint('NaCl').coulomb);
    expect(saltPoint('NaF').coulomb).toBeGreaterThan(saltPoint('NaCl').coulomb);
  });

  it('Diagramm: fünf Salze im Einstieg, alle vertieft, aufsteigend', () => {
    expect(chartSalts(false).map((s) => s.formula)).toEqual(['KCl', 'NaCl', 'NaF', 'CaO', 'MgO']);
    const all = chartSalts(true);
    expect(all).toHaveLength(15);
    for (let i = 1; i < all.length; i++) expect(all[i]!.meltingPoint).toBeGreaterThanOrEqual(all[i - 1]!.meltingPoint);
  });

  it('Ionen: im Feststoff ruhig, in der Schmelze unterwegs', () => {
    const b = { x: 0, y: 0, w: 200, h: 100 };
    const a = ionPositions('fest', b, 0);
    const c = ionPositions('fest', b, 1);
    for (let i = 0; i < a.length; i++) expect(Math.abs(a[i]!.x - c[i]!.x)).toBeLessThan(2);
    const m0 = ionPositions('schmelze', b, 0);
    const m1 = ionPositions('schmelze', b, 3);
    expect(m0.some((p, i) => Math.abs(p.x - m1[i]!.x) > 5)).toBe(true);
    expect(m0.filter((p) => p.q > 0)).toHaveLength(12);
  });

  it('Szene: Umschalter und Balken antippbar', () => {
    const r = recorder();
    const hits = drawPropertyScene(r.g, { box, theme, lang: 'de', narrow: false, phase: 'schmelze', salt: 'MgO', time: 1, hide: false, adv: true, photo: null, bench: null, bulb: null, dpr: 1 });
    expect(hits.phases).toHaveLength(3);
    expect(hits.bars).toHaveLength(15);
    expect(r.joined()).toContain('Lampe leuchtet');
    expect(r.joined()).toContain('2825 °C');
    const p = hits.phases[0]!.box;
    expect(propertyAt(hits, p.x + 2, p.y + 2)).toBe('phase:fest');
    const s = recorder();
    drawPropertyScene(s.g, { box: narrowBox, theme, lang: 'en', narrow: true, phase: 'fest', salt: 'NaCl', time: 0, hide: true, adv: false, photo: null, bench: null, bulb: null, dpr: 1 });
    expect(s.joined()).toContain('Lamp: ?');
  });
});

/* ------------------------------------------------------------------ */
/* Übung                                                               */
/* ------------------------------------------------------------------ */

describe('Übung', () => {
  it('jede Aufgabe hat genau eine richtige und vier verschiedene Antworten', () => {
    for (const level of ['basic', 'adv'] as const)
      for (let n = 1; n <= 80; n++) {
        const q = quizTask(n, level);
        expect(q.options, `${level} ${n}`).toHaveLength(4);
        expect(
          q.options.filter((o) => o.kind === 'right'),
          `${level} ${n}`,
        ).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.label.de)).size, `${level} ${n}: ${q.options.map((o) => o.label.de).join(' | ')}`).toBe(4);
        expect(new Set(q.options.map((o) => o.label.en)).size, `${level} ${n}: ${q.options.map((o) => o.label.en).join(' | ')}`).toBe(4);
        for (const o of q.options) expect(MISTAKE_TEXT[o.kind]).toBeDefined();
      }
  });

  it('gleiche Nummer, gleiche Aufgabe; Einstieg nur Grundaufgaben', () => {
    expect(quizTask(7, 'adv')).toEqual(quizTask(7, 'adv'));
    for (let n = 1; n <= 20; n++) expect(quizTask(n, 'basic').level).toBe('basic');
    expect(QUIZ_TEMPLATE_COUNT).toEqual({ basic: 5, all: 10 });
  });

  it('Zahlen ohne Nachkommastellen', () => {
    expect(numText(3789.3, 'de').replace(/\u202f/g, ' ')).toBe('3789');
    expect(numText(14848.7, 'de').replace(/\u202f/g, ' ')).toBe('14 849');
  });

  it('Szene: vier Knöpfe, Rückmeldung nach der Antwort', () => {
    const task = quizTask(1, 'basic');
    const r = recorder();
    const hits = drawQuizScene(r.g, { box, theme, lang: 'en', narrow: false, task, given: null, right: 0, total: 0, streak: 0, since: 0 });
    expect(hits.buttons).toHaveLength(4);
    const b = hits.buttons[2]!;
    expect(answerAt(hits, b.box.x + 5, b.box.y + 5)).toBe(2);
    const wrong = task.options.findIndex((o) => o.kind !== 'right');
    const w = recorder();
    drawQuizScene(w.g, { box, theme, lang: 'en', narrow: false, task, given: wrong, right: 0, total: 1, streak: 0, since: 0 });
    expect(w.all()).toContain('Not quite');
  });
});

/* ------------------------------------------------------------------ */
/* Definition und Lernmaterial                                         */
/* ------------------------------------------------------------------ */

describe('Definition und Lernmaterial', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));
  type Opt = { options: readonly { value: string }[] };
  const opts = (k: string) => (def.params.find((p) => p.key === k) as unknown as Opt).options.map((o) => o.value);
  const choiceKeys = ['mode', 'lvl', 's', 'cat', 'an', 'ph', 'sz'];
  const boolKeys = ['sph', 'cell', 'sh', 'num'];

  it('fünf Ansichten, mindestens zwölf Beispiele, nur bekannte Schlüssel', () => {
    expect(opts('mode')).toEqual(['bildung', 'formel', 'gitter', 'eigenschaften', 'uebung']);
    expect(def.presets!.length).toBeGreaterThanOrEqual(12);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
    for (const k of keys) expect(k.startsWith('_')).toBe(false);
  });

  it('Werte der Beispiele sind erlaubt', () => {
    for (const p of def.presets!) {
      const v = p.values as Record<string, unknown>;
      for (const k of choiceKeys) if (typeof v[k] === 'string') expect(opts(k), `${p.id}.${k}`).toContain(v[k]);
      for (const k of boolKeys) if (k in v) expect(typeof v[k], `${p.id}.${k}`).toBe('boolean');
    }
  });

  it('Bilder (Szenen und Salz-Fotos), alle .webp, und jedes wird benutzt', () => {
    const images = def.images ?? {};
    expect(Object.keys(images).sort()).toEqual(['aluminiumoxid', 'bench', 'branntkalk', 'bulb', 'crystal', 'fluorit', 'magnesiumchlorid', 'melt', 'reaction']);
    for (const f of Object.values(images)) expect(f).toMatch(/\.webp$/);
    const src = readFileSync('src/simulations/chemie/ionenbindung/index.ts', 'utf8');
    for (const k of ['crystal', 'melt', 'bench', 'bulb']) expect(src).toContain(`img('${k}')`);
    // Salz-Fotos der Bildung: Schlüssel stehen in der Zuordnung (bildung.ts), index.ts wählt sie je Salz
    const formation = readFileSync('src/simulations/chemie/ionenbindung/bildung.ts', 'utf8');
    for (const k of ['reaction', 'fluorit', 'magnesiumchlorid', 'aluminiumoxid', 'branntkalk']) expect(formation).toContain(`key: '${k}'`);
    expect(src).toContain('saltPhoto(salt().id)');
  });

  it('Stoff-Farben sind Hex-Werte', () => {
    for (const [k, c] of Object.entries(SUBSTANCE_COLORS)) expect(c, k).toMatch(/^#[0-9a-f]{6}$/i);
  });

  const read = (lang: string) => readFileSync(`src/content/simulations/${lang}/ionenbindung.md`, 'utf8');

  it('Links im Lernmaterial (DE und EN) benutzen nur bekannte Schlüssel und gültige Werte und sind gleich', () => {
    const links = (lang: string) => [...read(lang).matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);
    const de = links('de');
    expect(de.length).toBeGreaterThanOrEqual(20);
    expect(links('en')).toEqual(de);
    for (const q of de) {
      for (const part of q.split('&')) {
        const [k, val] = part.split('=') as [string, string];
        expect(keys.has(k), `${q}: ${k}`).toBe(true);
        if (choiceKeys.includes(k)) expect(opts(k), `${q}: ${k}`).toContain(val);
        if (boolKeys.includes(k)) expect(['0', '1'], `${q}: ${k}`).toContain(val);
      }
    }
  });

  it('zehn Aufgaben, die Hälfte auf erhöhtem Niveau', () => {
    const de = read('de');
    const en = read('en');
    expect(de.match(/^### Aufgabe \d+/gm)!.length).toBe(10);
    expect(en.match(/^### Task \d+/gm)!.length).toBe(10);
    expect(de.match(/\(Grundniveau\)/g)!.length).toBe(5);
    expect(de.match(/\(erhöhtes Niveau\)/g)!.length).toBe(5);
    expect(en.match(/\(basic level\)/g)!.length).toBe(5);
    expect(en.match(/\(higher level\)/g)!.length).toBe(5);
  });

  it('Lernmaterial nennt die Prüfwerte', () => {
    const de = read('de');
    for (const v of ['CaF₂', 'Al₂O₃', 'Ca₃(PO₄)₂', '283 pm', '801 °C', '2825 °C', '−787 kJ/mol', 'Koordinationszahl 6']) expect(de, v).toContain(v);
    const en = read('en');
    for (const v of ['CaF₂', 'Al₂O₃', 'Ca₃(PO₄)₂', '283 pm', '801 °C', '2825 °C', '−787 kJ/mol', 'coordination number 6']) expect(en, v).toContain(v);
  });
});

describe('Antworten zu zusammengesetzten Ionen', () => {
  it('keine leeren Klammern und kein Index 0', () => {
    for (let n = 1; n <= 300; n++) for (const o of quizTask(n, 'adv').options) expect(o.label.de).not.toMatch(/\(\)|₀/);
  });
});

describe('Energiebilanz mit gerundeten Zahlen', () => {
  it('„=“ steht nur, wenn die gezeigten Zahlen aufgehen', () => {
    const z = (s: string) => Number(s.replace('−', '-').replace('+', ''));
    let n = 0;
    for (let i = 1; i <= 300; i++) {
      const m = /= ([−+]?\d+) kJ\/mol − \(([−+]?\d+) kJ\/mol\) ([=≈]) ([−+]?\d+) kJ\/mol/.exec(quizTask(i, 'adv').solution.de);
      if (!m) continue;
      n++;
      const d = z(m[1]!) - z(m[2]!) - z(m[4]!);
      if (m[3] === '=') expect(d).toBe(0);
      else expect(Math.abs(d)).toBe(1);
    }
    expect(n).toBeGreaterThan(10);
  });
});
