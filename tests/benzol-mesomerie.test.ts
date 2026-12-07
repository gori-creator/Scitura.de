import { describe, expect, it } from 'vitest';
import {
  addBromine,
  applyArrows,
  aromaCase,
  aromaVerdict,
  AROMA,
  AROMA_IDS,
  averageBondOrders,
  averageCharges,
  bondBetween,
  BOND_LENGTHS,
  canonical,
  checkStructure,
  checkTask,
  conjugationEnergy,
  D6,
  delocalizationEnergy,
  delocalizedAtoms,
  delocalizedOrder,
  electronsAround,
  equationBalanced,
  equilibriumOrgFraction,
  EXP_EQUATIONS,
  expectedHydrogenation,
  fillLevels,
  frostLevels,
  hueckelN,
  hydrogenation,
  hydrogenationBalanced,
  HYDROGENATIONS,
  HYD_IDS,
  indicatorRed,
  isomerCount,
  isomerName,
  isomers,
  KEKULE,
  kekuleGroup,
  locants,
  makeTask,
  maskOf,
  newBench,
  observation,
  orthoBond,
  phaseStrength,
  piEnergy,
  piFromContributions,
  popcount,
  positionsOf,
  resonanceEnergy,
  sameIsomer,
  sameStructure,
  shakeTube,
  SPECIES,
  SPECIES_IDS,
  species,
  stabilization,
  stepBench,
  structureElectrons,
  structureMolecule,
  structureValid,
  TASK_COUNT,
  TUBE_KINDS,
  unpaired,
  valenceElectronTotal,
  V_AQ,
  V_ORG,
  K_PART,
} from '../src/simulations/chemie/benzol-mesomerie/model';
import { STRINGS } from '../src/simulations/chemie/benzol-mesomerie/strings';
import { lonePairs, totalCharge } from '../src/sim-core/chem';

describe('Benzolring: Symmetrie und Isomere', () => {
  it('D6 hat 12 verschiedene Operationen, alle sind Permutationen', () => {
    expect(D6).toHaveLength(12);
    const sigs = new Set(D6.map((p) => p.join(',')));
    expect(sigs.size).toBe(12);
    for (const p of D6) expect([...p].sort().join(',')).toBe('0,1,2,3,4,5');
  });

  it('Operationen erhalten die Nachbarschaft (Bindungen bleiben Bindungen)', () => {
    for (const p of D6) for (let i = 0; i < 6; i++) expect(bondBetween(p[i]!, p[(i + 1) % 6]!)).toBeGreaterThanOrEqual(0);
  });

  it('Eine starre Kekulé-Formel hat nur 6 Symmetrieoperationen (D3)', () => {
    expect(kekuleGroup(0)).toHaveLength(6);
    expect(kekuleGroup(1)).toHaveLength(6);
  });

  it('Isomerenzahl: 1 Brombenzol, 3 Dibrom-, 3 Tribrombenzole (von Hand: o/m/p; 1,2,3/1,2,4/1,3,5)', () => {
    expect(isomerCount(1)).toBe(1);
    expect(isomerCount(2)).toBe(3);
    expect(isomerCount(3)).toBe(3);
    expect(isomerCount(4)).toBe(3);
    expect(isomerCount(5)).toBe(1);
    expect(isomerCount(6)).toBe(1);
  });

  it('Starre Kekulé-Formel: 4 Dibrombenzole (zwei 1,2-Isomere) – Burnside von Hand: (15 + 3 · 3) / 6 = 4', () => {
    expect(isomerCount(2, true)).toBe(4);
    expect(isomerCount(1, true)).toBe(1);
    expect(isomerCount(3, true)).toBe(4);
    const ortho = isomers(2, kekuleGroup(0)).filter((m) => locants(m).join(',') === '1,2');
    expect(ortho).toHaveLength(2);
    const kinds = ortho.map((m) => orthoBond(m, 0)).sort();
    expect(kinds).toEqual(['double', 'single']);
  });

  it('Namen und Stellungsnummern', () => {
    expect(isomerName(maskOf([0, 1])).de).toBe('1,2-Dibrombenzol (ortho)');
    expect(isomerName(maskOf([2, 4])).de).toBe('1,3-Dibrombenzol (meta)');
    expect(isomerName(maskOf([1, 4])).en).toBe('1,4-dibromobenzene (para)');
    expect(isomerName(maskOf([0, 2, 3])).de).toBe('1,2,4-Tribrombenzol');
    expect(isomerName(maskOf([1, 3, 5])).de).toBe('1,3,5-Tribrombenzol');
    expect(isomerName(0).de).toBe('Benzol');
    expect(isomerName(maskOf([3])).de).toBe('Brombenzol');
    expect(locants(maskOf([5, 0, 1]))).toEqual([1, 2, 3]);
  });

  it('Gleiche Isomere über Drehen und Wenden', () => {
    expect(sameIsomer(maskOf([0, 1]), maskOf([3, 4]))).toBe(true);
    expect(sameIsomer(maskOf([0, 2]), maskOf([1, 5]))).toBe(true);
    expect(sameIsomer(maskOf([0, 1]), maskOf([0, 3]))).toBe(false);
    expect(canonical(maskOf([4, 5]), D6)).toBe(maskOf([0, 1]));
  });

  it('Masken-Hilfen', () => {
    expect(positionsOf(maskOf([5, 0, 2]))).toEqual([0, 2, 5]);
    expect(popcount(0b101011)).toBe(4);
    expect(orthoBond(maskOf([0, 3]), 0)).toBeNull();
    expect(orthoBond(maskOf([0, 1]), 0)).toBe('double');
    expect(orthoBond(maskOf([0, 1]), 1)).toBe('single');
  });

  it('Kekulé-Formeln: je drei Doppelbindungen, abwechselnd, zusammen alle sechs Bindungen', () => {
    expect(KEKULE[0]!.length + KEKULE[1]!.length).toBe(6);
    expect(new Set([...KEKULE[0]!, ...KEKULE[1]!]).size).toBe(6);
  });

  it('Bindungslänge im Benzol liegt zwischen Einfach- und Doppelbindung', () => {
    const [ethan, benzol, ethen] = BOND_LENGTHS;
    expect(benzol.pm).toBeLessThan(ethan.pm);
    expect(benzol.pm).toBeGreaterThan(ethen.pm);
  });
});

describe('Grenzformeln', () => {
  it('Alle Grenzformeln aller Teilchen sind gültig (σ-Gerüst, Elektronen, Ladung, Oktett)', () => {
    for (const id of SPECIES_IDS) {
      const sp = SPECIES[id];
      for (const s of sp.structures) {
        const c = checkStructure(sp, s);
        expect(c, `${id}`).toEqual({ atoms: true, electrons: true, charge: true, octet: true });
      }
    }
  });

  it('Die falschen Vorschläge verletzen jeweils mindestens eine Regel', () => {
    for (const id of SPECIES_IDS) {
      const sp = SPECIES[id];
      expect(structureValid(sp, sp.proposal.structure), id).toBe(false);
    }
  });

  it('Gezielte Regelverstöße der Vorschläge', () => {
    expect(checkStructure(SPECIES.benzol, SPECIES.benzol.proposal.structure).atoms).toBe(false);
    expect(checkStructure(SPECIES.carbonat, SPECIES.carbonat.proposal.structure).octet).toBe(false);
    expect(checkStructure(SPECIES.nitrat, SPECIES.nitrat.proposal.structure).octet).toBe(false);
    expect(checkStructure(SPECIES.acetat, SPECIES.acetat.proposal.structure).atoms).toBe(false);
    expect(checkStructure(SPECIES.ozon, SPECIES.ozon.proposal.structure).atoms).toBe(false);
    expect(checkStructure(SPECIES.allyl, SPECIES.allyl.proposal.structure).electrons).toBe(false);
    expect(structureValid(SPECIES.phenolat, SPECIES.phenolat.proposal.structure)).toBe(false);
  });

  it('Die Pfeile führen jede Grenzformel genau in die nächste über (Elektronenbilanz)', () => {
    for (const id of SPECIES_IDS) {
      const sp = SPECIES[id];
      expect(sp.arrows.length, id).toBe(sp.structures.length - 1);
      sp.arrows.forEach((arrows, k) => {
        const next = applyArrows(sp.structures[k]!, arrows);
        expect(sameStructure(next, sp.structures[k + 1]!), `${id} ${k}`).toBe(true);
      });
    }
  });

  it('Valenzelektronen von Hand: Benzol 30, Carbonat 24, Nitrat 24, Acetat 24, Ozon 18, Allyl 16, Phenolat 36', () => {
    expect(valenceElectronTotal(SPECIES.benzol)).toBe(30);
    expect(valenceElectronTotal(SPECIES.carbonat)).toBe(24);
    expect(valenceElectronTotal(SPECIES.nitrat)).toBe(24);
    expect(valenceElectronTotal(SPECIES.acetat)).toBe(24);
    expect(valenceElectronTotal(SPECIES.ozon)).toBe(18);
    expect(valenceElectronTotal(SPECIES.allyl)).toBe(16);
    expect(valenceElectronTotal(SPECIES.phenolat)).toBe(36);
  });

  it('Carbonat: 4 Bindungen + 8 freie Paare = 24 Elektronen in jeder Grenzformel', () => {
    for (const s of SPECIES.carbonat.structures) expect(structureElectrons(SPECIES.carbonat, s)).toBe(24);
  });

  it('Oktett: jedes C, N, O hat in jeder gültigen Grenzformel höchstens 8 Elektronen, Benzol-C genau 8', () => {
    for (const s of SPECIES.benzol.structures) for (let i = 0; i < 6; i++) expect(electronsAround(SPECIES.benzol, s, i)).toBe(8);
    const allyl = SPECIES.allyl.structures[0]!;
    expect(electronsAround(SPECIES.allyl, allyl, 2)).toBe(6);
  });

  it('Mittlere Bindungsordnungen: Benzol 1,5; Carbonat 4/3; Nitrat 4/3; Acetat 1,5; Ozon 1,5; Allyl 1,5', () => {
    expect(delocalizedOrder(SPECIES.benzol)).toBeCloseTo(1.5, 9);
    expect(delocalizedOrder(SPECIES.carbonat)).toBeCloseTo(4 / 3, 9);
    expect(delocalizedOrder(SPECIES.nitrat)).toBeCloseTo(4 / 3, 9);
    expect(delocalizedOrder(SPECIES.acetat)).toBeCloseTo(1.5, 9);
    expect(delocalizedOrder(SPECIES.ozon)).toBeCloseTo(1.5, 9);
    expect(delocalizedOrder(SPECIES.allyl)).toBeCloseTo(1.5, 9);
    for (const b of averageBondOrders(SPECIES.benzol)) expect(b.order).toBeCloseTo(1.5, 9);
  });

  it('Mittlere Ladungen: Carbonat je O −2/3, Nitrat N +1 und je O −2/3, Acetat je O −1/2, Allyl außen +1/2, Phenolat meta 0', () => {
    const c = averageCharges(SPECIES.carbonat);
    expect(c[0]).toBeCloseTo(0, 9);
    for (const i of [1, 2, 3]) expect(c[i]).toBeCloseTo(-2 / 3, 9);
    const n = averageCharges(SPECIES.nitrat);
    expect(n[0]).toBeCloseTo(1, 9);
    for (const i of [1, 2, 3]) expect(n[i]).toBeCloseTo(-2 / 3, 9);
    const a = averageCharges(SPECIES.acetat);
    expect(a[1]).toBeCloseTo(-0.5, 9);
    expect(a[2]).toBeCloseTo(-0.5, 9);
    const al = averageCharges(SPECIES.allyl);
    expect(al).toEqual([0.5, 0, 0.5]);
    const ph = averageCharges(SPECIES.phenolat);
    expect(ph[2]).toBe(0);
    expect(ph[4]).toBe(0);
    expect(ph[1]).toBeCloseTo(-0.25, 9);
    expect(ph[3]).toBeCloseTo(-0.25, 9);
    expect(ph[6]).toBeCloseTo(-0.25, 9);
  });

  it('Mittlere Ladungen summieren sich zur Ladung des Teilchens', () => {
    for (const id of SPECIES_IDS) {
      const sp = SPECIES[id];
      expect(averageCharges(sp).reduce((a, b) => a + b, 0)).toBeCloseTo(sp.charge, 9);
    }
  });

  it('Gemessene Bindungslängen liegen zwischen Einfach- und Doppelbindung', () => {
    for (const id of SPECIES_IDS) {
      const m = SPECIES[id].measured;
      if (!m) continue;
      expect(m.pm).toBeLessThan(m.single);
      expect(m.pm).toBeGreaterThan(m.double);
    }
  });

  it('Delokalisierte Atome: Benzol alle sechs C, Allyl alle drei, Acetat ohne Methyl-C', () => {
    expect(delocalizedAtoms(SPECIES.benzol)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(delocalizedAtoms(SPECIES.allyl)).toEqual([0, 1, 2]);
    expect(delocalizedAtoms(SPECIES.acetat)).toEqual([0, 1, 2]);
  });

  it('Gezeichnete Moleküle: Ladung und H-Zahl stimmen mit der Formel überein', () => {
    for (const id of SPECIES_IDS) {
      const sp = SPECIES[id];
      for (const s of sp.structures) {
        const mol = structureMolecule(sp, s);
        expect(totalCharge(mol), id).toBe(sp.charge);
        const hs = mol.atoms.filter((a) => a.el === 'H').length;
        expect(hs, id).toBe(sp.atoms.reduce((n, a) => n + a.h, 0));
        // Kern zählt dieselben freien Elektronenpaare
        const lp = lonePairs(mol).reduce((a, b) => a + b, 0);
        const bonds = mol.bonds.reduce((a, b) => a + b.order, 0);
        expect(2 * lp + 2 * bonds, id).toBe(valenceElectronTotal(sp));
      }
    }
  });

  it('Gleiche Lage der Atome in allen Grenzformeln (nur Elektronen verschieben sich)', () => {
    for (const id of SPECIES_IDS) {
      const sp = SPECIES[id];
      const ref = structureMolecule(sp, sp.structures[0]!);
      for (const s of sp.structures) {
        const mol = structureMolecule(sp, s);
        expect(mol.atoms.length).toBe(ref.atoms.length);
        mol.atoms.forEach((a, i) => {
          expect(a.x).toBeCloseTo(ref.atoms[i]!.x, 9);
          expect(a.y).toBeCloseTo(ref.atoms[i]!.y, 9);
        });
      }
    }
  });

  it('species() fällt auf Benzol zurück', () => {
    expect(species('xyz').id).toBe('benzol');
    expect(species('ozon').id).toBe('ozon');
  });
});

describe('Energie: Hydrierenthalpien', () => {
  it('Mesomerieenergie von Hand: 3 · 120 − 208 = 152 kJ/mol', () => {
    expect(expectedHydrogenation(3)).toBe(-360);
    expect(resonanceEnergy()).toBe(152);
  });

  it('Konjugationsenergie: 240 − 232 = 8 kJ/mol', () => {
    expect(conjugationEnergy()).toBe(8);
    expect(stabilization('dien14')).toBe(0);
    expect(stabilization('cyclohexen')).toBe(0);
    expect(stabilization('trien')).toBe(0);
  });

  it('Reihenfolge der Stabilität: Benzol liegt tiefer als das gedachte Cyclohexatrien', () => {
    expect(HYDROGENATIONS.benzol.dH).toBeGreaterThan(HYDROGENATIONS.trien.dH);
    expect(HYDROGENATIONS.benzol.dH).toBeGreaterThan(HYDROGENATIONS.dien14.dH);
    expect(HYDROGENATIONS.trien.hypothetical).toBe(true);
  });

  it('Alle Hydriergleichungen sind ausgeglichen', () => {
    for (const id of HYD_IDS) expect(hydrogenationBalanced(id), id).toBe(true);
    expect(hydrogenation('nix').id).toBe('benzol');
  });
});

describe('Hückel-Regel und Frost-Kreis', () => {
  it('4n + 2', () => {
    expect(hueckelN(2)).toBe(0);
    expect(hueckelN(6)).toBe(1);
    expect(hueckelN(10)).toBe(2);
    expect(hueckelN(4)).toBeNull();
    expect(hueckelN(8)).toBeNull();
  });

  it('Urteile: Benzol, Cp⁻, Tropylium, Pyridin, Furan, Naphthalin aromatisch; Cyclobutadien antiaromatisch; COT und Cp nicht', () => {
    const v = Object.fromEntries(AROMA_IDS.map((id) => [id, aromaVerdict(AROMA[id])]));
    expect(v).toEqual({
      benzol: 'aromatic',
      cyclobutadien: 'antiaromatic',
      cot: 'nonaromatic',
      'cp-anion': 'aromatic',
      cp: 'nonaromatic',
      tropylium: 'aromatic',
      pyridin: 'aromatic',
      furan: 'aromatic',
      naphthalin: 'aromatic',
    });
  });

  it('π-Elektronen = Summe der Beiträge; Ringgröße = Zahl der Atome', () => {
    for (const id of AROMA_IDS) {
      const c = AROMA[id];
      expect(piFromContributions(c), id).toBe(c.piElectrons);
      expect(c.atoms.length, id).toBe(c.ring);
      expect(c.contributions.length, id).toBe(c.ring);
    }
    expect(aromaCase('?').id).toBe('benzol');
  });

  it('Frost-Kreis Benzol von Hand: 2, 1, 1, −1, −1, −2; π-Energie 6α + 8β; Delokalisierung 2β', () => {
    const lv = frostLevels(6);
    [2, 1, 1, -1, -1, -2].forEach((x, i) => expect(lv[i]).toBeCloseTo(x, 9));
    const occ = fillLevels(lv, 6);
    expect(occ).toEqual([2, 2, 2, 0, 0, 0]);
    expect(piEnergy(lv, occ)).toBeCloseTo(8, 9);
    expect(delocalizationEnergy(6, 6)).toBeCloseTo(2, 9);
  });

  it('Cyclobutadien: zwei ungepaarte Elektronen in nichtbindenden Orbitalen (Hund)', () => {
    const lv = frostLevels(4);
    [2, 0, 0, -2].forEach((x, i) => expect(lv[i]).toBeCloseTo(x, 9));
    const occ = fillLevels(lv, 4);
    expect(occ).toEqual([2, 1, 1, 0]);
    expect(unpaired(occ)).toBe(2);
    expect(delocalizationEnergy(4, 4)).toBeCloseTo(0, 9);
  });

  it('Cp⁻ (5 Atome, 6 Elektronen) und Tropylium (7 Atome, 6 Elektronen) sind abgeschlossen', () => {
    for (const n of [5, 7]) {
      const lv = frostLevels(n);
      const occ = fillLevels(lv, 6);
      expect(unpaired(occ)).toBe(0);
      expect(occ.filter((o) => o === 2)).toHaveLength(3);
      expect(lv[1]! > 0 && lv[2]! > 0).toBe(true);
    }
  });

  it('Summe der Frost-Energien ist null (Spur der Hückel-Matrix)', () => {
    for (const n of [3, 4, 5, 6, 7, 8]) expect(frostLevels(n).reduce((a, b) => a + b, 0)).toBeCloseTo(0, 9);
  });

  it('Besetzung verbraucht genau die Elektronenzahl', () => {
    for (const n of [4, 5, 6, 7, 8]) for (let e = 0; e <= 2 * n; e++) expect(fillLevels(frostLevels(n), e).reduce((a, b) => a + b, 0)).toBe(e);
  });
});

describe('Versuch: Bromwasser', () => {
  const run = (kind: (typeof TUBE_KINDS)[number], shake: boolean, seconds: number, warm = false) => {
    const b = newBench(warm);
    const i = TUBE_KINDS.indexOf(kind);
    addBromine(b, i);
    if (shake) shakeTube(b, i);
    stepBench(b, seconds);
    return b.tubes[i]!;
  };

  it('Verteilungsgleichgewicht: 25 · 1 / (25 · 1 + 2) ≈ 0,926 in der organischen Phase', () => {
    expect(equilibriumOrgFraction()).toBeCloseTo((K_PART * V_ORG) / (K_PART * V_ORG + V_AQ), 9);
    expect(equilibriumOrgFraction()).toBeCloseTo(0.926, 3);
  });

  it('Hexan und Benzol: Brom wandert beim Schütteln nach oben, wird aber nicht verbraucht', () => {
    for (const k of ['hexan', 'benzol'] as const) {
      const t = run(k, true, 6);
      expect(t.org + t.aq).toBeCloseTo(1, 9);
      expect(t.org).toBeGreaterThan(0.9);
      expect(t.reacted).toBe(0);
      expect(observation(t)).toBe('topOrange');
    }
  });

  it('Cyclohexen entfärbt beim Schütteln (Addition)', () => {
    const t = run('cyclohexen', true, 6);
    expect(t.org + t.aq).toBeLessThan(0.04);
    expect(t.reacted).toBeGreaterThan(0.96);
    expect(observation(t)).toBe('decolorized');
    expect(t.hbr).toBe(0);
  });

  it('Ohne Schütteln geht es viel langsamer', () => {
    const shaken = run('cyclohexen', true, 3);
    const still = run('cyclohexen', false, 3);
    expect(still.reacted).toBeLessThan(shaken.reacted / 5);
    expect(observation(still)).toBe('waterOrange');
  });

  it('Bilanz: zugegebenes Brom = gelöst + umgesetzt', () => {
    for (const k of TUBE_KINDS) {
      const t = run(k, true, 10, true);
      expect(t.aq + t.org + t.reacted).toBeCloseTo(1, 9);
    }
  });

  it('Benzol mit FeBr₃: Substitution mit HBr, warm schneller als kalt', () => {
    const warm = run('kat', false, 30, true);
    const cold = run('kat', false, 30, false);
    expect(warm.hbr).toBeGreaterThan(0.9);
    expect(warm.hbr).toBeCloseTo(warm.reacted, 9);
    expect(cold.reacted).toBeLessThan(warm.reacted);
    expect(indicatorRed(warm)).toBe(1);
    expect(indicatorRed(run('benzol', true, 30, true))).toBe(0);
    expect(observation(warm)).toBe('katGas');
  });

  it('Farbstärke der Phasen bleibt zwischen 0 und 1', () => {
    for (const k of TUBE_KINDS) {
      for (const sec of [0, 0.5, 2, 10]) {
        const s = phaseStrength(run(k, true, sec));
        expect(s.aq).toBeGreaterThanOrEqual(0);
        expect(s.aq).toBeLessThanOrEqual(1);
        expect(s.org).toBeGreaterThanOrEqual(0);
        expect(s.org).toBeLessThanOrEqual(1);
      }
    }
  });

  it('Ohne Zugabe passiert nichts; doppelte Zugabe zählt nicht', () => {
    const b = newBench();
    stepBench(b, 5);
    expect(b.tubes.every((t) => observation(t) === 'empty')).toBe(true);
    addBromine(b, 0);
    addBromine(b, 0);
    expect(b.tubes[0]!.aq).toBe(1);
  });

  it('Gleichungen des Versuchs sind ausgeglichen (C₆H₆ + Br₂ → C₆H₅Br + HBr: C 6/6, H 6/6, Br 2/2)', () => {
    for (const k of TUBE_KINDS) {
      const eq = EXP_EQUATIONS[k];
      if (eq) expect(equationBalanced(eq), k).toBe(true);
    }
  });
});

describe('Aufgaben', () => {
  it('14 Arten, 6 Grundniveau und 8 erhöht', () => {
    const tasks = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    expect(tasks.filter((t) => t.level === 'basic')).toHaveLength(6);
    expect(tasks.filter((t) => t.level === 'advanced')).toHaveLength(8);
  });

  it('Jede Aufgabe ist mit ihrer eigenen Lösung richtig', () => {
    for (let n = 1; n <= TASK_COUNT * 4; n++) {
      const t = makeTask(n);
      const raw = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, raw), `Aufgabe ${n}`).toBe('ok');
      expect(t.question.de.length).toBeGreaterThan(10);
      expect(t.question.en.length).toBeGreaterThan(10);
      expect(t.solution.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
      if (t.options) {
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
      }
    }
  });

  it('Rechenwerte: Mesomerieenergie 152, Konjugation 8, Isomere 3', () => {
    expect(makeTask(7).answer).toBe(152);
    expect(makeTask(14).answer).toBe(8);
    expect(makeTask(13).answer).toBe(3);
    expect(makeTask(27).answer).toBe(2);
  });

  it('Falsche und ungültige Eingaben', () => {
    const t = makeTask(7);
    expect(checkTask(t, '100')).toBe('wrong');
    expect(checkTask(t, 'abc')).toBe('invalid');
    expect(checkTask(t, '')).toBe('invalid');
    expect(checkTask(t, '152 kJ/mol')).toBe('ok');
    const c = makeTask(1);
    expect(checkTask(c, '9')).toBe('invalid');
  });
});

describe('Texte', () => {
  it('DE und EN haben dieselben Schlüssel, keine leeren Texte', () => {
    const de = Object.keys(STRINGS.de).sort();
    const en = Object.keys(STRINGS.en).sort();
    expect(en).toEqual(de);
    for (const k of de) {
      expect((STRINGS.de as Record<string, string>)[k]!.length, k).toBeGreaterThan(0);
      expect((STRINGS.en as Record<string, string>)[k]!.length, k).toBeGreaterThan(0);
    }
  });

  it('Platzhalter stimmen in beiden Sprachen überein', () => {
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
    for (const k of Object.keys(STRINGS.de)) expect(ph((STRINGS.en as Record<string, string>)[k]!), k).toBe(ph((STRINGS.de as Record<string, string>)[k]!));
  });
});
