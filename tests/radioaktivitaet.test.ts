import { describe, expect, it } from 'vitest';
import {
  balance,
  BACKGROUND_PER_MIN,
  c14Age,
  C14_HALF_LIFE,
  CASES,
  caseById,
  caseEquations,
  CHART,
  CHART_N_MAX,
  CHART_Z_MAX,
  chartNuclide,
  countRate,
  DAY,
  daughter,
  daughterChoices,
  decayEquation,
  DICE_HALF_LIFE,
  diceExpected,
  elementName,
  hlSeconds,
  HOUR,
  isotopes,
  measuredHalfLife,
  MINUTE,
  MODE_SHIFT,
  nuclideName,
  remaining,
  rollDice,
  SAMPLES,
  SOURCE_PER_MIN,
  stabilityHint,
  stoppedBy,
  symbolOf,
  timeForFraction,
  TRACERS,
  TRANSMISSION,
  YEAR,
  type DecayCase,
} from '../src/simulations/chemie/radioaktivitaet/model';

const decays = CASES.filter((c): c is DecayCase => c.kind === 'decay');

describe('Nuklidkarte (Ausschnitt)', () => {
  it('liegt im Ausschnitt und hat keine doppelten Kästchen', () => {
    const keys = new Set<string>();
    for (const c of CHART) {
      expect(c.z).toBeGreaterThanOrEqual(1);
      expect(c.z).toBeLessThanOrEqual(CHART_Z_MAX);
      expect(c.n).toBeGreaterThanOrEqual(0);
      expect(c.n).toBeLessThanOrEqual(CHART_N_MAX);
      keys.add(`${c.z}/${c.n}`);
      if (c.mode === 'stable') expect(c.hl).toBeUndefined();
      else expect(c.hl!.value).toBeGreaterThan(0);
    }
    expect(keys.size).toBe(CHART.length);
  });

  it('kennt die stabilen Isotope von H bis O (Lehrbuch)', () => {
    const stable = (z: number) => isotopes(z).filter((i) => i.mode === 'stable').map((i) => i.z + i.n);
    expect(stable(1)).toEqual([1, 2]);
    expect(stable(2)).toEqual([3, 4]);
    expect(stable(3)).toEqual([6, 7]);
    expect(stable(4)).toEqual([9]);
    expect(stable(5)).toEqual([10, 11]);
    expect(stable(6)).toEqual([12, 13]);
    expect(stable(7)).toEqual([14, 15]);
    expect(stable(8)).toEqual([16, 17, 18]);
  });

  it('Kohlenstoff-14: 6 Protonen, 8 Neutronen, β⁻, 5730 a', () => {
    const c = chartNuclide(6, 8)!;
    expect(c.mode).toBe('betaMinus');
    expect(c.hl).toEqual({ value: 5730, unit: 'a' });
    expect(nuclideName(6, 14).de).toBe('Kohlenstoff-14');
    expect(nuclideName(6, 14).en).toBe('carbon-14');
  });

  it('Tritium und Deuterium haben ihre Zweitnamen', () => {
    expect(nuclideName(1, 3, true).de).toBe('Wasserstoff-3 (Tritium)');
    expect(nuclideName(1, 2, true).en).toBe('hydrogen-2 (deuterium)');
    expect(nuclideName(1, 3).de).toBe('Wasserstoff-3');
  });

  it('Neutronenüberschuss → β⁻, Neutronenmangel → β⁺ (Regel aus der Karte)', () => {
    for (const c of CHART) {
      const hint = stabilityHint(c.z, c.n);
      if (c.mode === 'betaMinus') expect(hint).toBe('tooManyNeutrons');
      if (c.mode === 'betaPlus') expect(hint).toBe('tooFewNeutrons');
    }
    expect(stabilityHint(6, 6)).toBe('stable');
    expect(stabilityHint(6, 3)).toBe('tooFewNeutrons');
  });

  it('Symbole und Namen kommen aus dem Chemie-Kern', () => {
    expect(symbolOf(6)).toBe('C');
    expect(symbolOf(92)).toBe('U');
    expect(symbolOf(0)).toBe('n');
    expect(elementName(86).de).toBe('Radon');
  });
});

describe('Kerngleichungen', () => {
  it('Verschiebungen je Zerfallsart', () => {
    expect(MODE_SHIFT.alpha).toEqual({ dz: -2, dn: -2 });
    expect(MODE_SHIFT.betaMinus).toEqual({ dz: 1, dn: -1 });
    expect(MODE_SHIFT.betaPlus).toEqual({ dz: -1, dn: 1 });
    expect(daughter(88, 226, 'alpha')).toEqual({ z: 86, a: 222 });
    expect(daughter(6, 14, 'betaMinus')).toEqual({ z: 7, a: 14 });
    expect(daughter(9, 18, 'betaPlus')).toEqual({ z: 8, a: 18 });
  });

  it('Prüfwert 1: Radium-226 → Radon-222 + α', () => {
    const eq = decayEquation(88, 226, 'alpha', false);
    const b = balance(eq);
    expect(b).toEqual({ aLeft: 226, aRight: 226, zLeft: 88, zRight: 88, ok: true });
    expect(eq!.right[0]).toMatchObject({ z: 86, a: 222 });
    expect(symbolOf(eq.right[0]!.z)).toBe('Rn');
  });

  it('Prüfwert 2: Kohlenstoff-14 → Stickstoff-14 + Elektron (+ Antineutrino)', () => {
    const eq = decayEquation(6, 14, 'betaMinus', true);
    expect(eq.right.map((p) => p.kind)).toEqual(['nucleus', 'electron', 'antineutrino']);
    expect(balance(eq).ok).toBe(true);
    expect(decayEquation(6, 14, 'betaMinus', false).right).toHaveLength(2);
  });

  it('Prüfwert 3: Kernspaltung U-235 mit 3 Neutronen ist ausgeglichen', () => {
    const c = caseById('spaltung');
    const b = balance(caseEquations(c, false)[0]!);
    expect(b).toEqual({ aLeft: 236, aRight: 236, zLeft: 92, zRight: 92, ok: true });
  });

  it('jede angezeigte Gleichung ist ausgeglichen (mit und ohne Neutrino)', () => {
    for (const c of CASES) {
      for (const nu of [false, true]) {
        for (const eq of caseEquations(c, nu)) expect(balance(eq).ok, c.id).toBe(true);
      }
    }
  });

  it('auch alle Zerfälle der Nuklidkarte sind ausgeglichen und landen im Ausschnitt oder bei Z ≥ 1', () => {
    for (const c of CHART) {
      if (c.mode === 'stable') continue;
      expect(balance(decayEquation(c.z, c.z + c.n, c.mode, true)).ok).toBe(true);
      expect(daughter(c.z, c.z + c.n, c.mode).z).toBeGreaterThanOrEqual(1);
    }
  });

  it('β⁻ mit nachfolgendem γ: zwei Schritte über den angeregten Kern', () => {
    const eqs = caseEquations(caseById('co60'), false);
    expect(eqs).toHaveLength(2);
    expect(eqs[0]!.right[0]).toMatchObject({ z: 28, a: 60, excited: 'star' });
    expect(eqs[1]!.right.map((p) => p.kind)).toEqual(['nucleus', 'gamma']);
  });

  it('Technetium-99m gibt nur γ ab, Kern bleibt Technetium-99', () => {
    const [eq] = caseEquations(caseById('tc99m'), true);
    expect(eq!.left[0]).toMatchObject({ z: 43, a: 99, excited: 'meta' });
    expect(eq!.right[0]).toMatchObject({ z: 43, a: 99 });
    expect(eq!.right[0]!.excited).toBeUndefined();
  });

  it('Tochterkerne der Beispiele (Lehrbuch)', () => {
    const d = (id: string) => {
      const c = caseById(id) as DecayCase;
      const x = daughter(c.z, c.a, c.mode);
      return `${symbolOf(x.z)}-${x.a}`;
    };
    expect(d('u238')).toBe('Th-234');
    expect(d('rn222')).toBe('Po-218');
    expect(d('am241')).toBe('Np-237');
    expect(d('h3')).toBe('He-3');
    expect(d('k40')).toBe('Ca-40');
    expect(d('sr90')).toBe('Y-90');
    expect(d('i131')).toBe('Xe-131');
    expect(d('f18')).toBe('O-18');
  });

  it('Auswahl „Welches Element entsteht?“ enthält die richtige Antwort und vier verschiedene', () => {
    for (const c of decays) {
      const ch = daughterChoices(c);
      expect(ch).toContain(daughter(c.z, c.a, c.mode).z);
      expect(new Set(ch).size).toBe(ch.length);
      expect(ch.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('Auswahl ist gemischt: die richtige Antwort steht nicht immer an derselben Stelle', () => {
    const pos = new Set(decays.map((c) => daughterChoices(c).indexOf(daughter(c.z, c.a, c.mode).z)));
    expect(pos.size).toBeGreaterThan(1);
    // nicht nach Ordnungszahl sortiert
    const sorted = decays.every((c) => daughterChoices(c).every((z, i, a) => i === 0 || a[i - 1]! < z));
    expect(sorted).toBe(false);
    // reproduzierbar
    for (const c of decays) expect(daughterChoices(c)).toEqual(daughterChoices(c));
  });

  it('Anteile der Strahlung je Fall ergeben 1', () => {
    for (const c of decays) expect(c.emits.reduce((s, e) => s + e.share, 0)).toBeCloseTo(1, 10);
  });
});

describe('Abschirmung', () => {
  it('Papier hält α, Aluminium β, Blei schwächt γ stark', () => {
    expect(stoppedBy('alpha')).toBe('paper');
    expect(stoppedBy('beta')).toBe('aluminium');
    expect(stoppedBy('gamma')).toBe('lead');
    expect(TRANSMISSION.paper.alpha).toBe(0);
    expect(TRANSMISSION.aluminium.beta).toBe(0);
    expect(TRANSMISSION.lead.gamma).toBeGreaterThan(0);
    expect(TRANSMISSION.lead.gamma).toBeLessThan(0.2);
  });

  it('Zählrate: reiner α-Strahler hinter Papier nur noch Nullrate', () => {
    const ra = caseById('ra226') as DecayCase;
    expect(countRate(ra, 'none')).toBe(BACKGROUND_PER_MIN + SOURCE_PER_MIN);
    expect(countRate(ra, 'paper')).toBe(BACKGROUND_PER_MIN);
    expect(countRate(null, 'none')).toBe(BACKGROUND_PER_MIN);
  });

  it('Zählrate nimmt mit dickerer Abschirmung nie zu', () => {
    const order = ['none', 'paper', 'aluminium', 'lead'] as const;
    for (const c of decays) {
      for (let i = 1; i < order.length; i++) expect(countRate(c, order[i]!)).toBeLessThanOrEqual(countRate(c, order[i - 1]!));
    }
  });

  it('Cobalt-60 hinter Blei: nur der durchgelassene γ-Anteil', () => {
    const co = caseById('co60') as DecayCase;
    expect(countRate(co, 'lead')).toBe(Math.round(BACKGROUND_PER_MIN + SOURCE_PER_MIN * 0.5 * 0.1));
  });
});

describe('Halbwertszeit', () => {
  it('Prüfwert 4: Würfelmodell ln 2 / ln(6/5) = 3,80 Würfe, nach 4 Würfen 48,2 %', () => {
    expect(DICE_HALF_LIFE).toBeCloseTo(3.802, 3);
    expect(diceExpected(100, 4)).toBeCloseTo(48.23, 2);
  });

  it('Würfelreihe ist reproduzierbar und nimmt nie zu', () => {
    const a = rollDice(100, 20, 7);
    const b = rollDice(100, 20, 7);
    expect(a).toEqual(b);
    for (let k = 1; k < a.counts.length; k++) expect(a.counts[k]!).toBeLessThanOrEqual(a.counts[k - 1]!);
    expect(a.removedAt.filter((r) => r > 0).length).toBe(100 - a.counts[20]!);
  });

  it('viele Würfel: gemessene Halbwertszeit nahe 3,8', () => {
    const run = rollDice(4000, 12, 3);
    const t = measuredHalfLife(run.counts)!;
    expect(t).toBeGreaterThan(3.5);
    expect(t).toBeLessThan(4.1);
    // Mittelwert der übrigen Anteile folgt (5/6)^k
    expect(run.counts[6]! / 4000).toBeCloseTo(Math.pow(5 / 6, 6), 1);
  });

  it('ein einzelner Würfel: Zeitpunkt streut (Zufall, nicht vorhersagbar)', () => {
    const run = rollDice(200, 30, 11);
    const times = new Set(run.removedAt.filter((r) => r > 0));
    expect(times.size).toBeGreaterThan(8);
  });

  it('Prüfwert 5: C-14 mit 25 % → 11 460 a, mit 10 % → 19 035 a', () => {
    expect(c14Age(0.25)).toBeCloseTo(11460, 6);
    expect(c14Age(0.1)).toBeCloseTo(19035, 0);
    expect(c14Age(1)).toBe(0);
    expect(C14_HALF_LIFE).toBe(5730);
  });

  it('Aufgabe: 12,5 % → 3 Halbwertszeiten = 17 190 a', () => {
    expect(c14Age(0.125)).toBeCloseTo(17190, 6);
  });

  it('Prüfwert 6: Technetium-99m nach 24 h ≈ 6,3 %', () => {
    expect(remaining(24, 6.01)).toBeCloseTo(0.0630, 3);
  });

  it('Prüfwert 7: Iod-131 nach 24 d ≈ 12,6 %; ein Achtel nach 3 Halbwertszeiten', () => {
    expect(remaining(24, 8.02)).toBeCloseTo(0.1257, 3);
    expect(timeForFraction(1 / 8, 8)).toBeCloseTo(24, 10);
  });

  it('Halbwertszeiten in Sekunden umrechnen', () => {
    expect(hlSeconds({ value: 6.01, unit: 'h' })).toBeCloseTo(6.01 * HOUR, 6);
    expect(hlSeconds({ value: 110, unit: 'min' })).toBe(110 * MINUTE);
    expect(hlSeconds({ value: 8.02, unit: 'd' })).toBeCloseTo(8.02 * DAY, 6);
    expect(hlSeconds({ value: 1, unit: 'a' })).toBe(YEAR);
  });

  it('Proben und Tracer: Werte im sinnvollen Bereich, Tracer passen zu den Fällen', () => {
    for (const s of SAMPLES) {
      expect(s.percent).toBeGreaterThan(0);
      expect(s.percent).toBeLessThanOrEqual(100);
      expect(c14Age(s.percent / 100)).toBeLessThan(50000);
    }
    for (const t of TRACERS) {
      const c = caseById(t.caseId) as DecayCase;
      expect(c.hl).toEqual(t.hl);
      expect(t.axisMax / t.hl.value).toBeGreaterThanOrEqual(4);
    }
  });

  it('Halbwertszeiten der Fälle stimmen mit der Nuklidkarte überein (C-14, H-3)', () => {
    expect((caseById('c14') as DecayCase).hl.value).toBe(chartNuclide(6, 8)!.hl!.value);
    expect((caseById('h3') as DecayCase).hl.value).toBeCloseTo(chartNuclide(1, 2)!.hl!.value, 0);
  });
});

describe('Nachträge der Fachprüfung', () => {
  it('Li-11, Be-14, B-14, B-15 stehen in der Karte', () => {
    expect(chartNuclide(3, 8)?.mode).toBe('betaMinus');
    expect(chartNuclide(4, 10)?.mode).toBe('betaMinus');
    expect(chartNuclide(5, 9)?.mode).toBe('betaMinus');
    expect(chartNuclide(5, 10)?.mode).toBe('betaMinus');
  });

  it('Be-8 (α) bekommt keinen β⁺-Hinweis', () => {
    expect(stabilityHint(4, 4)).toBe('special');
  });

  it('stabile Kerne der Karte = nicht radioaktive natürliche Isotope im Chemie-Kern (Z 1–8)', async () => {
    const { ISOTOPES } = await import('../src/sim-core/chem');
    for (let z = 1; z <= 8; z++) {
      const chart = isotopes(z).filter((i) => i.mode === 'stable').map((i) => i.z + i.n);
      const nat = (ISOTOPES[z] ?? []).filter((i) => !i.radioactive).map((i) => i.a);
      expect(chart, `Z=${z}`).toEqual(nat);
    }
  });
});
