/**
 * Tests der nukleophilen Substitution: Bilanz aller Teilschritte,
 * Energieprofile, Kinetik (Prüfwerte von Hand, Vergleich geschlossene Lösung
 * gegen Kern-Integrator), Modell der Einflüsse, R/S aus Koordinaten,
 * Walden-Umkehr, Silbernitrat-Probe und Übungsaufgaben.
 */
import { describe, expect, it } from 'vitest';
import { checkBalance, parseEquation, validProfile } from '../src/sim-core/chem';
import {
  AG_SERIES,
  AG_TAU,
  agTau,
  checkTask,
  cipDescriptor,
  cloudOrder,
  configuration,
  factorModel,
  factorReasons,
  frontProductGroups,
  haloalkaneFormula,
  haloalkaneName,
  initialRate,
  intermediateCount,
  K_SN1,
  K_SN2,
  kineticCurves,
  kineticWindow,
  LEAVING_GROUPS,
  makeTask,
  mechanismProfile,
  mechanismSteps,
  netRotation,
  NUCLEOPHILES,
  orders,
  pathOf,
  precipitate,
  precipitationEquation,
  profileIndexForStep,
  rateFactor,
  REACTIONS,
  rotationSign,
  rxAt,
  rxHalfLife,
  sideCharge,
  sn1ProductGroups,
  sn2Geometry,
  sn2ProductGroups,
  startGroups,
  STEP_COUNT,
  stepBalanced,
  substitutionEquation,
  substitutionProduct,
  SUBSTRATES,
  TASK_COUNT,
  timeToCloud,
  umbrella,
  VISIBLE,
  WARM_FACTOR,
  type Vec3,
} from '../src/simulations/chemie/nukleophile-substitution/model';

describe('Nukleophile Substitution: Mechanismus und Bilanz', () => {
  it('jede Reaktion hat vier Schritte, der letzte ist die Summe', () => {
    for (const r of REACTIONS) {
      const steps = mechanismSteps(r);
      expect(steps).toHaveLength(STEP_COUNT);
      expect(steps[3]!.kind).toBe('sum');
    }
  });

  it('alle Teilgleichungen sind in Atomen und Ladung ausgeglichen', () => {
    for (const r of REACTIONS) {
      for (const st of mechanismSteps(r)) {
        expect(stepBalanced(st), `${r}: ${st.equation}`).toBe(true);
        if (st.equation) expect(sideCharge(st.equation, 'left')).toBe(sideCharge(st.equation, 'right'));
      }
    }
  });

  it('SN2: Annäherung und Übergangszustand haben keine eigene Teilgleichung', () => {
    for (const r of ['sn2', 'sn2b'] as const) {
      const steps = mechanismSteps(r);
      expect(steps[0]!.equation).toBeNull();
      expect(steps[1]!.equation).toBeNull();
      expect(steps[1]!.kind).toBe('ts');
      expect(steps[1]!.slow).toBe(true);
    }
  });

  it('SN1: die Summe der Teilschritte ergibt die Summengleichung', () => {
    const steps = mechanismSteps('sn1');
    // Teilchen zählen: links minus rechts über alle drei Teilschritte
    const count = new Map<string, number>();
    for (const st of steps.slice(0, 3)) {
      const eq = parseEquation(st.equation!);
      for (const t of eq.reactants) count.set(t.formula.source, (count.get(t.formula.source) ?? 0) + t.coefficient);
      for (const t of eq.products) count.set(t.formula.source, (count.get(t.formula.source) ?? 0) - t.coefficient);
    }
    const net = [...count.entries()].filter(([, n]) => n !== 0);
    const sum = parseEquation(steps[3]!.equation!);
    const expected = new Map<string, number>();
    for (const t of sum.reactants) expected.set(t.formula.source, t.coefficient);
    for (const t of sum.products) expected.set(t.formula.source, -t.coefficient);
    expect(new Map(net)).toEqual(expected);
  });

  it('SN1: der erste Schritt ist der langsamste, das Carbokation entsteht dort', () => {
    const steps = mechanismSteps('sn1');
    expect(steps[0]!.slow).toBe(true);
    expect(steps[0]!.equation).toContain('C4H9+');
    expect(steps.filter((s) => s.slow)).toHaveLength(1);
  });

  it('Summengleichungen stimmen mit Kern-Prüfung überein', () => {
    expect(checkBalance(parseEquation('CH3Br + OH- -> CH3OH + Br-')).balanced).toBe(true);
    expect(checkBalance(parseEquation('C4H9Br + 2H2O -> C4H9OH + H3O+ + Br-')).balanced).toBe(true);
    expect(checkBalance(parseEquation('C4H9Br + H2O -> C4H9OH + H3O+ + Br-')).balanced).toBe(false);
  });

  it('Weg je Reaktion', () => {
    expect(pathOf('sn2')).toBe('SN2');
    expect(pathOf('sn2b')).toBe('SN2');
    expect(pathOf('sn1')).toBe('SN1');
  });
});

describe('Nukleophile Substitution: Energieprofile', () => {
  it('Profile sind gültig (Maxima über den Nachbarn)', () => {
    for (const r of REACTIONS) expect(validProfile(mechanismProfile(r))).toBe(true);
  });

  it('SN2 hat keine Zwischenstufe, SN1 zwei (Carbokation, Oxonium-Ion)', () => {
    expect(intermediateCount('sn2')).toBe(0);
    expect(intermediateCount('sn2b')).toBe(0);
    expect(intermediateCount('sn1')).toBe(2);
  });

  it('SN1: das erste Maximum ist das höchste (geschwindigkeitsbestimmend)', () => {
    const p = mechanismProfile('sn1');
    const ts = p.filter((s) => s.kind === 'ts').map((s) => s.energy);
    expect(ts[0]).toBe(Math.max(...ts));
  });

  it('Produkte liegen tiefer als Edukte', () => {
    for (const r of REACTIONS) {
      const p = mechanismProfile(r);
      expect(p[p.length - 1]!.energy).toBeLessThan(p[0]!.energy);
    }
  });

  it('Markierung im Profil passt zum Schritt und liegt im Profil', () => {
    for (const r of REACTIONS) {
      const n = mechanismProfile(r).length;
      for (let s = 0; s < STEP_COUNT; s++) {
        const i = profileIndexForStep(r, s);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(i).toBeLessThan(n);
      }
    }
    expect(mechanismProfile('sn2')[profileIndexForStep('sn2', 1)]!.kind).toBe('ts');
    expect(mechanismProfile('sn1')[profileIndexForStep('sn1', 0)]!.kind).toBe('state');
  });
});

describe('Nukleophile Substitution: Kinetik (Prüfwerte von Hand)', () => {
  it('Prüfwert 1: v₀ = 0,05 · 0,10 · 0,20 = 1,0 · 10⁻³ mol/(L·s)', () => {
    expect(initialRate('SN2', 0.1, 0.2)).toBeCloseTo(1.0e-3, 12);
  });

  it('Prüfwert 2: SN1 t½ = ln 2 / 0,02 = 34,7 s', () => {
    expect(rxHalfLife('SN1', 0.1, 0.2)).toBeCloseTo(34.657, 2);
    // unabhängig von den Konzentrationen
    expect(rxHalfLife('SN1', 0.05, 0.02)).toBeCloseTo(34.657, 2);
  });

  it('Prüfwert 3: SN1 c(RX) nach 50 s = 0,10 · e⁻¹ = 0,0368 mol/L', () => {
    expect(rxAt('SN1', 0.1, 0.2, 50)).toBeCloseTo(0.036788, 5);
  });

  it('Prüfwert 4: SN2 mit gleichen Startkonzentrationen 0,10 mol/L: t½ = 200 s', () => {
    expect(rxHalfLife('SN2', 0.1, 0.1)).toBeCloseTo(200, 6);
    expect(rxAt('SN2', 0.1, 0.1, 200)).toBeCloseTo(0.05, 9);
  });

  it('Prüfwert 5: Verdopplung – SN2 beide × 4, SN1 nur OH⁻ × 1', () => {
    expect(rateFactor('SN2', 2, 2)).toBe(4);
    expect(rateFactor('SN1', 1, 2)).toBe(1);
    expect(rateFactor('SN1', 2, 1)).toBe(2);
    expect(rateFactor('SN2', 1, 2)).toBe(2);
    expect(initialRate('SN1', 0.1, 0.4)).toBe(initialRate('SN1', 0.1, 0.1));
  });

  it('Ordnungen', () => {
    expect(orders('SN2')).toEqual({ rx: 1, nu: 1, total: 2 });
    expect(orders('SN1')).toEqual({ rx: 1, nu: 0, total: 1 });
  });

  it('SN2 mit ungleichen Konzentrationen: Halbwertszeit passt zur geschlossenen Lösung', () => {
    const t = rxHalfLife('SN2', 0.1, 0.2);
    expect(rxAt('SN2', 0.1, 0.2, t)).toBeCloseTo(0.05, 9);
    // von Hand: ln(0,2 / 0,3) / (0,1 · 0,05) = 81,09 s
    expect(t).toBeCloseTo(81.093, 2);
  });

  it('SN2 mit zu wenig Nucleophil: keine Halbwertszeit', () => {
    expect(rxHalfLife('SN2', 0.2, 0.08)).toBe(Infinity);
  });

  it('Kern-Integrator stimmt mit der geschlossenen Lösung überein (SN2 und SN1)', () => {
    for (const [path, cR, cN] of [
      ['SN2', 0.1, 0.2],
      ['SN2', 0.1, 0.1],
      ['SN1', 0.1, 0.2],
      ['SN1', 0.2, 0.05],
    ] as const) {
      const tEnd = kineticWindow(path, cR, cN);
      const pts = kineticCurves(path, cR, cN, tEnd);
      for (const p of [pts[30]!, pts[60]!, pts[120]!]) {
        expect(p.c[0]!, `${path} t=${p.t}`).toBeCloseTo(rxAt(path, cR, cN, p.t), 4);
      }
    }
  });

  it('Stoffbilanz im Verlauf: c(RX) + c(ROH) = c₀(RX); c(X⁻) = c(ROH)', () => {
    const pts = kineticCurves('SN2', 0.12, 0.3, 300);
    for (const p of pts) {
      expect(p.c[0]! + p.c[2]!).toBeCloseTo(0.12, 9);
      expect(p.c[3]!).toBeCloseTo(p.c[2]!, 12);
      expect(p.c[1]! + p.c[2]!).toBeCloseTo(0.3, 9);
    }
  });

  it('SN1: c(OH⁻) sinkt bis null, die Geschwindigkeit bleibt erster Ordnung', () => {
    const pts = kineticCurves('SN1', 0.2, 0.05, 300);
    const last = pts[pts.length - 1]!;
    expect(last.c[1]).toBe(0);
    expect(last.c[0]!).toBeCloseTo(rxAt('SN1', 0.2, 0.05, 300), 4);
  });

  it('Zeitfenster zeigt den größten Teil des Umsatzes', () => {
    for (const [path, cR, cN] of [
      ['SN2', 0.1, 0.2],
      ['SN1', 0.1, 0.2],
      ['SN2', 0.02, 0.02],
    ] as const) {
      const t = kineticWindow(path, cR, cN);
      expect(rxAt(path, cR, cN, t) / cR).toBeLessThan(0.25);
    }
  });

  it('Modellkonstanten', () => {
    expect(K_SN2).toBe(0.05);
    expect(K_SN1).toBe(0.02);
  });
});

describe('Nukleophile Substitution: Einflüsse (Modell)', () => {
  it('Methyl und primär laufen nach SN2, tertiär nach SN1', () => {
    expect(factorModel('me', 'Br', 'OH', 'protic').path).toBe('SN2');
    expect(factorModel('prim', 'Br', 'OH', 'protic').path).toBe('SN2');
    expect(factorModel('tert', 'Br', 'OH', 'protic').path).toBe('SN1');
    expect(factorModel('tert', 'Br', 'H2O', 'protic').path).toBe('SN1');
  });

  it('Sekundär: Nucleophil und Lösemittel entscheiden', () => {
    expect(factorModel('sek', 'Br', 'OH', 'protic').path).toBe('SN2');
    expect(factorModel('sek', 'Br', 'H2O', 'protic').path).toBe('SN1');
    expect(factorModel('sek', 'Br', 'OH', 'aprotic').shareSN2).toBeGreaterThan(factorModel('sek', 'Br', 'OH', 'protic').shareSN2);
  });

  it('SN2 wird mit mehr Alkylgruppen langsamer, SN1 schneller', () => {
    const lg2 = SUBSTRATES.map((s) => factorModel(s, 'Br', 'OH', 'protic').lg2);
    const lg1 = SUBSTRATES.map((s) => factorModel(s, 'Br', 'OH', 'protic').lg1);
    for (let i = 1; i < 4; i++) {
      expect(lg2[i]!).toBeLessThan(lg2[i - 1]!);
      expect(lg1[i]!).toBeGreaterThan(lg1[i - 1]!);
    }
    // Methyl : primär : sekundär ≈ 30 : 1 : 0,025 (Größenordnung)
    expect(10 ** (lg2[0]! - lg2[1]!)).toBeCloseTo(31.6, 0);
    expect(10 ** (lg2[2]! - lg2[1]!)).toBeCloseTo(0.025, 2);
  });

  it('Abgangsgruppe: I schneller als Br schneller als Cl (beide Wege)', () => {
    for (const s of SUBSTRATES) {
      const [cl, br, i] = LEAVING_GROUPS.map((x) => factorModel(s, x, 'OH', 'protic'));
      expect(br!.lgTotal).toBeGreaterThan(cl!.lgTotal);
      expect(i!.lgTotal).toBeGreaterThan(br!.lgTotal);
    }
  });

  it('Nucleophil wirkt nur auf SN2', () => {
    const base = factorModel('tert', 'Br', 'OH', 'protic');
    for (const nu of NUCLEOPHILES) {
      const r = factorModel('tert', 'Br', nu, 'protic');
      expect(r.lg1).toBe(base.lg1);
    }
    expect(factorModel('prim', 'Br', 'CN', 'protic').lg2).toBeGreaterThan(factorModel('prim', 'Br', 'OH', 'protic').lg2);
    expect(factorModel('prim', 'Br', 'H2O', 'protic').lg2).toBeLessThan(factorModel('prim', 'Br', 'OH', 'protic').lg2);
  });

  it('Anteile liegen zwischen 0 und 1, Begründungen gibt es zu jedem Einfluss', () => {
    for (const s of SUBSTRATES) {
      for (const x of LEAVING_GROUPS) {
        for (const nu of NUCLEOPHILES) {
          for (const lm of ['protic', 'aprotic'] as const) {
            const r = factorModel(s, x, nu, lm);
            expect(r.shareSN2).toBeGreaterThanOrEqual(0);
            expect(r.shareSN2).toBeLessThanOrEqual(1);
            expect(factorReasons(s, x, nu, lm)).toHaveLength(4);
            expect(checkBalance(parseEquation(substitutionEquation(s, x, nu))).balanced, substitutionEquation(s, x, nu)).toBe(true);
          }
        }
      }
    }
  });

  it('Namen und Formeln', () => {
    expect(haloalkaneName('tert', 'Br').de).toBe('2-Brom-2-methylpropan');
    expect(haloalkaneName('me', 'I').en).toBe('iodomethane');
    expect(haloalkaneFormula('sek', 'Cl')).toBe('C3H7Cl');
    expect(substitutionProduct('prim', 'OH').de).toBe('Ethanol');
    expect(substitutionProduct('me', 'CN').de).toBe('Ethannitril');
  });
});

describe('Nukleophile Substitution: Stereochemie', () => {
  const tetra: [Vec3, Vec3, Vec3, Vec3] = [
    { x: 0, y: 1, z: 0.35 },
    { x: 0.866, y: -0.5, z: 0.35 },
    { x: -0.866, y: -0.5, z: 0.35 },
    { x: 0, y: 0, z: -1 },
  ];

  it('Prüfwert 6a: 1 → 2 → 3 im Uhrzeigersinn, 4 nach hinten ⇒ R', () => {
    expect(cipDescriptor({ x: 0, y: 0, z: 0 }, tetra)).toBe('R');
  });

  it('Tausch zweier Gruppen kehrt die Konfiguration um', () => {
    expect(cipDescriptor({ x: 0, y: 0, z: 0 }, [tetra[1], tetra[0], tetra[2], tetra[3]])).toBe('S');
  });

  it('Spiegelung kehrt die Konfiguration um, Drehung nicht', () => {
    const mirror = tetra.map((p) => ({ x: -p.x, y: p.y, z: p.z })) as [Vec3, Vec3, Vec3, Vec3];
    expect(cipDescriptor({ x: 0, y: 0, z: 0 }, mirror)).toBe('S');
    const a = 1.1;
    const rot = tetra.map((p) => ({ x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a), z: p.z })) as [Vec3, Vec3, Vec3, Vec3];
    expect(cipDescriptor({ x: 0, y: 0, z: 0 }, rot)).toBe('R');
  });

  it('Prüfwert 6: (R)-2-Brombutan + OH⁻ (SN2) → (S)-Butan-2-ol', () => {
    expect(configuration(startGroups())).toBe('R');
    expect(configuration(sn2ProductGroups())).toBe('S');
  });

  it('Angriff von vorn hätte die Konfiguration behalten (Retention)', () => {
    expect(configuration(frontProductGroups())).toBe('R');
  });

  it('Schirm: Edukt −1/3, Übergangszustand eben, Produkt +1/3', () => {
    const x = (t: number) => sn2Geometry(t).groups.find((g) => g.group === 'Et')!.p.x;
    expect(x(0)).toBeCloseTo(-1 / 3, 9);
    expect(x(0.5)).toBeCloseTo(0, 9);
    expect(x(1)).toBeCloseTo(1 / 3, 9);
  });

  it('Gruppenlagen sind Einheitsvektoren mit Tetraederwinkel zur x-Achse', () => {
    for (const phi of [0, 90, 210, 330]) {
      const p = umbrella(-1 / 3, phi);
      expect(Math.hypot(p.x, p.y, p.z)).toBeCloseTo(1, 12);
      expect((Math.acos(-p.x) * 180) / Math.PI).toBeCloseTo(70.53, 1);
    }
  });

  it('SN1: zwei Produkte mit entgegengesetzter Konfiguration (Racemat)', () => {
    const { left, right } = sn1ProductGroups();
    expect(configuration(left)).not.toBe(configuration(right));
    expect(netRotation(0.5)).toBe(0);
  });

  it('Drehsinn: Enantiomere drehen entgegengesetzt', () => {
    expect(rotationSign('R')).toBe(-rotationSign('S'));
    expect(netRotation(1)).toBe(1);
    expect(netRotation(0)).toBe(-1);
  });
});

describe('Nukleophile Substitution: Silbernitrat-Probe', () => {
  it('Prüfwert 7: Reihenfolge tertiär-Br vor 1-Iod vor 1-Brom vor 1-Chlor', () => {
    expect(cloudOrder('abgang', false)).toEqual(['tbubr', 'ibutan', 'brbutan', 'clbutan']);
    expect(cloudOrder('substrat', false)).toEqual(['tbubr', 'brbutan2', 'brbutan']);
  });

  it('Wasserbad beschleunigt um den Faktor 6, die Reihenfolge bleibt', () => {
    for (const s of AG_SERIES.abgang) {
      expect(agTau(s, false) / agTau(s, true)).toBeCloseTo(WARM_FACTOR, 12);
      expect(timeToCloud(s, false) / timeToCloud(s, true)).toBeCloseTo(WARM_FACTOR, 12);
    }
    expect(cloudOrder('abgang', true)).toEqual(cloudOrder('abgang', false));
  });

  it('Sichtbare Trübung: 5 % der möglichen Fällung', () => {
    for (const s of AG_SERIES.abgang) {
      expect(precipitate(s, false, timeToCloud(s, false))).toBeCloseTo(VISIBLE, 12);
    }
    // von Hand: τ = 1200 s · (−ln 0,95) = 61,6 s
    expect(timeToCloud('brbutan', false)).toBeCloseTo(61.55, 1);
  });

  it('Fällung wächst monoton bis 1', () => {
    let last = 0;
    for (let t = 0; t <= 20000; t += 500) {
      const f = precipitate('ibutan', false, t);
      expect(f).toBeGreaterThanOrEqual(last);
      last = f;
    }
    expect(precipitate('tbubr', false, 1e6)).toBeCloseTo(1, 12);
    expect(precipitate('tbubr', false, 0)).toBe(0);
  });

  it('Fällungsgleichungen ausgeglichen, τ positiv', () => {
    for (const x of LEAVING_GROUPS) expect(checkBalance(parseEquation(precipitationEquation(x))).balanced).toBe(true);
    for (const t of Object.values(AG_TAU)) expect(t).toBeGreaterThan(0);
  });
});

describe('Nukleophile Substitution: Übungsaufgaben', () => {
  it('14 Arten, 1–6 Grundniveau, 7–14 erhöht', () => {
    expect(TASK_COUNT).toBe(14);
    for (let n = 1; n <= 28; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(((n - 1) % 14) + 1);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(t.solution.de.length).toBeGreaterThan(20);
      expect(t.solution.en.length).toBeGreaterThan(20);
      if (t.options) {
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
      }
    }
  });

  it('gleiche Nummer, gleiche Aufgabe', () => {
    expect(makeTask(7)).toEqual(makeTask(7));
    expect(makeTask(21)).toEqual(makeTask(21));
  });

  it('richtige Auswahl wird erkannt, falsche nicht', () => {
    for (let n = 1; n <= 14; n++) {
      const t = makeTask(n);
      if (!t.options) continue;
      expect(checkTask(t, String(t.answer + 1))).toBe('ok');
      expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
    }
  });

  it('Zahlenaufgaben: Prüfwerte und Komma-Eingabe', () => {
    const t7 = makeTask(7);
    expect(t7.answer).toBeCloseTo(initialRate('SN2', Number(t7.question.en.match(/c\(RX\) = ([\d.]+)/)![1]), Number(t7.question.en.match(/c\(OH⁻\) = ([\d.]+)/)![1])) * 1000, 9);
    expect(checkTask(t7, String(t7.answer).replace('.', ','))).toBe('ok');
    expect(makeTask(8).answer).toBe(1);
    const t9 = makeTask(9);
    expect([4, 6, 9]).toContain(t9.answer);
    const t12 = makeTask(12);
    expect(t12.answer).toBeGreaterThan(10);
    expect(checkTask(t12, `${t12.answer.toFixed(1)} s`)).toBe('ok');
    const t14 = makeTask(14);
    expect(t14.answer).toBeLessThan(0.2);
    expect(checkTask(t14, '1000')).toBe('wrong');
  });

  it('Aufgabe 12: t½ = ln 2 / k', () => {
    for (let n = 12; n < 12 + 14 * 4; n += 14) {
      const t = makeTask(n);
      const k = Number(t.question.en.match(/k = ([\d.]+)/)![1]);
      expect(t.answer).toBeCloseTo(Math.LN2 / k, 9);
    }
  });

  it('ungültige Eingaben', () => {
    const t = makeTask(1);
    expect(checkTask(t, '')).toBe('invalid');
    expect(checkTask(t, 'abc')).toBe('invalid');
    expect(checkTask(t, '9')).toBe('invalid');
  });
});
