/**
 * Entropie: Prüfwerte aus dem Steckbrief (docs/chemie/steckbriefe/entropie.md),
 * Zählen von Mikrozuständen, Gas- und Einstein-Modell, S(T) von Wasser,
 * Standardentropien, Reaktionen, zweiter Hauptsatz und Aufgaben.
 */
import { describe, expect, it } from 'vitest';
import { BOLTZMANN, checkBalance, GAS_CONSTANT, thermoData } from '../src/sim-core/chem';
import {
  binomial,
  BOX_W,
  boltzmannEntropy,
  checkTask,
  countLeft,
  distribution,
  einsteinCurve,
  einsteinTemperature,
  exchange,
  expansionEntropy,
  GROUP_IDS,
  GROUPS,
  groupEntropies,
  heatingEntropy,
  initEinstein,
  initGas,
  lnBinomial,
  lnFactorial,
  lnMultiplicity,
  limitTemperature,
  makeTask,
  mostProbableQA,
  parseAnswer,
  predictedSign,
  probAllLeft,
  probLeft,
  probNearHalf,
  probQA,
  quantaIn,
  REACTION_IDS,
  REACTIONS,
  reactionData,
  rng,
  speciesLabel,
  spontaneity,
  stepGas,
  TABLE_REACTION_IDS,
  TASK_KINDS,
  totalEntropy,
  TROUTON,
  vapourEntropy,
  WATER,
  WATER_FUSION_ENTROPY,
  WATER_VAPOUR_ENTROPY,
  waterCurve,
  waterEntropy,
} from '../src/simulations/chemie/entropie/model';

describe('Zählen', () => {
  it('Fakultäten und Binomialkoeffizienten', () => {
    expect(lnFactorial(0)).toBe(0);
    expect(Math.exp(lnFactorial(5))).toBeCloseTo(120, 9);
    expect(binomial(4, 2)).toBe(6);
    expect(binomial(10, 5)).toBe(252);
    expect(binomial(20, 10)).toBe(184756);
    expect(binomial(60, 30)).toBeCloseTo(1.1826458156486e17, -4);
    expect(binomial(5, 7)).toBe(0);
    expect(Math.exp(lnBinomial(20, 15))).toBeCloseTo(15504, 6);
    expect(lnBinomial(3, 4)).toBe(-Infinity);
    expect(() => lnFactorial(-1)).toThrow();
  });

  it('Boltzmann: S = k · ln W (Prüfwert N = 4, n = 2)', () => {
    expect(boltzmannEntropy(Math.log(6))).toBeCloseTo(2.474e-23, 25);
    expect(boltzmannEntropy(0)).toBe(0);
    expect(boltzmannEntropy(1)).toBe(BOLTZMANN);
  });
});

describe('Teilchen in zwei Kammern', () => {
  it('Wahrscheinlichkeiten summieren sich zu 1 und sind symmetrisch', () => {
    for (const N of [2, 7, 20, 60]) {
      const d = distribution(N);
      expect(d.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
      for (let n = 0; n <= N; n++) expect(d[n]).toBeCloseTo(d[N - n]!, 12);
    }
  });

  it('alle links: ½ᴺ (Prüfwert N = 20)', () => {
    expect(probAllLeft(20)).toBeCloseTo(9.537e-7, 9);
    expect(probLeft(20, 20)).toBeCloseTo(probAllLeft(20), 15);
    expect(probLeft(4, 2)).toBeCloseTo(6 / 16, 12);
  });

  it('mit mehr Teilchen wird die Gleichverteilung sicherer', () => {
    const a = probNearHalf(10, 0.1);
    const b = probNearHalf(60, 0.1);
    expect(b).toBeGreaterThan(a);
    expect(probNearHalf(4, 0.5)).toBeCloseTo(1, 12);
  });

  it('Volumenverdopplung: ΔS = R · ln 2 = 5,76 J/(mol·K)', () => {
    expect(expansionEntropy(1, 2)).toBeCloseTo(5.763, 3);
    expect(expansionEntropy(2, 1)).toBe(0);
    expect(expansionEntropy(1, 10)).toBeCloseTo(GAS_CONSTANT * Math.LN10, 10);
  });

  it('Gas startet links und bleibt bei geschlossener Trennwand links', () => {
    const ps = initGas(30, 3);
    expect(countLeft(ps)).toBe(30);
    const r = rng(1);
    for (let i = 0; i < 2000; i++) stepGas(ps, 0.03, false, r);
    expect(countLeft(ps)).toBe(30);
    for (const p of ps) {
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(BOX_W / 2);
    }
  });

  it('bei offener Trennwand verteilt sich das Gas (Zeitmittel nahe N/2)', () => {
    const ps = initGas(40, 5);
    const r = rng(2);
    let sum = 0;
    let k = 0;
    for (let i = 0; i < 6000; i++) {
      stepGas(ps, 0.03, true, r);
      if (i > 1500 && i % 10 === 0) {
        sum += countLeft(ps);
        k++;
      }
    }
    expect(sum / k).toBeGreaterThan(15);
    expect(sum / k).toBeLessThan(25);
  });

  it('Teilchen behalten ihren Geschwindigkeitsbetrag und verlassen den Kasten nicht', () => {
    const ps = initGas(10, 9);
    const speeds = ps.map((p) => Math.hypot(p.vx, p.vy));
    const r = rng(4);
    for (let i = 0; i < 3000; i++) stepGas(ps, 0.05, true, r);
    ps.forEach((p, i) => {
      expect(Math.hypot(p.vx, p.vy)).toBeCloseTo(speeds[i]!, 9);
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(BOX_W);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(1);
    });
  });
});

describe('Einstein-Festkörper', () => {
  it('Ω(N, q) = (q + N − 1)! / (q! (N − 1)!)', () => {
    expect(Math.exp(lnMultiplicity(3, 3))).toBeCloseTo(10, 9);
    expect(Math.exp(lnMultiplicity(1, 5))).toBeCloseTo(1, 9);
    expect(lnMultiplicity(4, 0)).toBe(0);
    expect(lnMultiplicity(0, 0)).toBe(0);
    expect(lnMultiplicity(0, 1)).toBe(-Infinity);
  });

  it('Summe über alle Aufteilungen = Ω(N_A + N_B, q)', () => {
    let sum = 0;
    for (let qA = 0; qA <= 12; qA++) sum += probQA(5, 7, 12, qA);
    expect(sum).toBeCloseTo(1, 10);
  });

  it('größtes W bei gleicher Energie je Oszillator', () => {
    // Maximum bei q(A)/N(A) ≈ q(B)/N(B); ganzzahlig höchstens 1 daneben
    expect(Math.abs(mostProbableQA(20, 40, 60) - 20)).toBeLessThanOrEqual(1);
    expect(mostProbableQA(30, 30, 40)).toBe(20);
    expect(Math.abs(mostProbableQA(10, 30, 40) - 10)).toBeLessThanOrEqual(1);
    const c = einsteinCurve(20, 40, 60);
    expect(c).toHaveLength(61);
    const best = c.reduce((a, b) => (b.lnW > a.lnW ? b : a));
    expect(best.qA).toBe(mostProbableQA(20, 40, 60));
  });

  it('ln W gesamt ist die Summe von A und B', () => {
    for (const pt of einsteinCurve(6, 9, 15)) expect(pt.lnW).toBeCloseTo(pt.lnWA + pt.lnWB, 12);
  });

  it('Start: alle Quanten in A; der Austausch erhält die Gesamtzahl', () => {
    const osc = initEinstein(20, 40, 60);
    expect(quantaIn(osc, 0, 20)).toBe(60);
    expect(quantaIn(osc, 20, 60)).toBe(0);
    const r = rng(11);
    for (let i = 0; i < 20000; i++) exchange(osc, r);
    expect(quantaIn(osc, 0, 60)).toBe(60);
    expect(osc.every((k) => k >= 0)).toBe(true);
  });

  it('Wärme fließt von A nach B, bis q(A) um das Maximum schwankt', () => {
    const osc = initEinstein(20, 40, 60);
    const r = rng(12);
    let sum = 0;
    let k = 0;
    for (let i = 0; i < 200000; i++) {
      exchange(osc, r);
      if (i > 50000 && i % 50 === 0) {
        sum += quantaIn(osc, 0, 20);
        k++;
      }
    }
    expect(sum / k).toBeGreaterThan(16);
    expect(sum / k).toBeLessThan(24);
  });

  it('Temperatur: steigt mit der Energie je Oszillator', () => {
    expect(einsteinTemperature(20, 0)).toBe(0);
    expect(einsteinTemperature(20, 60)).toBeGreaterThan(einsteinTemperature(20, 20));
    expect(einsteinTemperature(10, 10)).toBeCloseTo(einsteinTemperature(40, 40), 12);
  });
});

describe('Wasser: S(T)', () => {
  it('Prüfwerte aus dem Steckbrief', () => {
    expect(waterEntropy(0).S).toBeCloseTo(WATER.residual, 9);
    expect(waterEntropy(273.15).S).toBeCloseTo(41.5, 6);
    expect(waterEntropy(298.15).S).toBeCloseTo(70.1, 1);
    expect(Math.abs(waterEntropy(298.15).S - thermoData('H2O(l)')!.S)).toBeLessThan(0.5);
    expect(waterEntropy(373.15).S).toBeCloseTo(87.0, 1);
    expect(waterEntropy(373.16).S).toBeCloseTo(195.9, 1);
  });

  it('Phasen und Übergangsentropien', () => {
    expect(waterEntropy(100).phase).toBe('s');
    expect(waterEntropy(300).phase).toBe('l');
    expect(waterEntropy(450).phase).toBe('g');
    expect(WATER_FUSION_ENTROPY).toBeCloseTo(22.0, 1);
    expect(WATER_VAPOUR_ENTROPY).toBeCloseTo(108.9, 1);
  });

  it('S steigt mit T überall (monoton) und springt an beiden Übergängen', () => {
    const pts = waterCurve(500, 200);
    for (let i = 1; i < pts.length; i++) {
      expect(pts[i]!.T).toBeGreaterThanOrEqual(pts[i - 1]!.T);
      expect(pts[i]!.S).toBeGreaterThanOrEqual(pts[i - 1]!.S - 1e-9);
    }
    const jumps = pts.filter((p, i) => i > 0 && p.T === pts[i - 1]!.T);
    expect(jumps).toHaveLength(2);
  });

  it('Erwärmen mit konstanter Wärmekapazität', () => {
    expect(heatingEntropy(1, 75.3, 298, 298)).toBe(0);
    expect(heatingEntropy(2, 75.3, 290, 360)).toBeCloseTo(32.56, 2);
  });

  it('Trouton: unpolare Flüssigkeiten 73–91, Wasserstoffbrücken darüber (Prüfwert Benzol)', () => {
    const benzol = TROUTON.find((l) => l.id === 'c6h6')!;
    expect(vapourEntropy(benzol)).toBeCloseTo(87.0, 1);
    for (const l of TROUTON) {
      const s = vapourEntropy(l);
      if (l.hbond) expect(s).toBeGreaterThan(100);
      else expect(s).toBeLessThan(92);
    }
  });
});

describe('Standardentropien', () => {
  it('jede Gruppe hat Tabellenwerte und hübsche Formeln', () => {
    for (const id of GROUP_IDS) {
      const items = groupEntropies(id);
      expect(items.length).toBe(GROUPS[id].species.length);
      for (const it of items) {
        expect(Number.isFinite(it.S)).toBe(true);
        expect(it.label).not.toMatch(/[0-9]\(/);
      }
    }
    expect(speciesLabel('H2O(l)')).toBe('H₂O(l)');
    expect(speciesLabel('Ca^2+(aq)')).toBe('Ca²⁺(aq)');
  });

  it('Tendenzen: Gas > Flüssigkeit > Feststoff, größere Moleküle mehr', () => {
    const S = (sp: string) => thermoData(sp)!.S;
    expect(S('H2O(g)')).toBeGreaterThan(S('H2O(l)'));
    expect(S('C3H8(g)')).toBeGreaterThan(S('C2H6(g)'));
    expect(S('C2H6(g)')).toBeGreaterThan(S('CH4(g)'));
    expect(S('CuSO4·5H2O(s)')).toBeGreaterThan(S('CuSO4(s)'));
    expect(2 * S('NO2(g)')).toBeGreaterThan(S('N2O4(g)'));
  });

  it('nur Ionen in Wasser können negativ sein, Elemente sind positiv', () => {
    for (const id of GROUP_IDS)
      for (const it of groupEntropies(id)) {
        if (it.species.endsWith('(aq)')) continue;
        expect(it.S).toBeGreaterThan(0);
      }
    expect(thermoData('Mg^2+(aq)')!.S).toBeLessThan(0);
  });
});

describe('Reaktionen', () => {
  it('alle Gleichungen sind ausgeglichen (Atome und Ladung)', () => {
    for (const id of REACTION_IDS) {
      const d = reactionData(id);
      expect(checkBalance(d.eq).balanced).toBe(true);
    }
  });

  it('Prüfwerte aus dem Steckbrief', () => {
    expect(reactionData('nh3').dS).toBeCloseTo(-198.1, 1);
    expect(reactionData('nh3').dH).toBeCloseTo(-91.8, 1);
    expect(reactionData('caco3').dS).toBeCloseTo(160.2, 1);
    expect(reactionData('caco3').dH).toBeCloseTo(179.2, 1);
    expect(reactionData('nh4no3').dS).toBeCloseTo(108.7, 1);
    expect(reactionData('vap').dS).toBeCloseTo(118.8, 1);
    expect(limitTemperature(179.2, 160.2)).toBeCloseTo(1118.6, 0);
    expect(limitTemperature(44.0, 118.8)).toBeCloseTo(370.4, 0);
  });

  it('Gasbilanz sagt das Vorzeichen richtig voraus, wo sich Gasteilchen ändern', () => {
    for (const id of TABLE_REACTION_IDS) {
      const d = reactionData(id);
      const s = predictedSign(d);
      if (s !== 0) expect(Math.sign(d.dS)).toBe(s);
    }
    expect(reactionData('cuso4').gasChange).toBe(5);
    expect(reactionData('nh3').gasChange).toBe(-2);
    expect(reactionData('glucose').gasChange).toBe(0);
  });

  it('Säulen: Summe der Produkte − Summe der Edukte = ΔrS°', () => {
    for (const id of TABLE_REACTION_IDS) {
      const d = reactionData(id);
      const sum = (ts: typeof d.reactants) => ts.reduce((s, t) => s + t.coef * t.S, 0);
      expect(sum(d.products) - sum(d.reactants)).toBeCloseTo(d.dS, 9);
      // alle Säulenabschnitte positiv (die Ansicht zeichnet Stapel)
      for (const t of [...d.reactants, ...d.products]) expect(t.S).toBeGreaterThan(0);
    }
  });

  it('Gefrieren: eigene Werte, nicht in der Ansicht „Reaktionsentropie“', () => {
    expect(REACTIONS.freeze.custom).toBeDefined();
    expect(TABLE_REACTION_IDS).not.toContain('freeze');
    expect(reactionData('freeze').dS).toBe(-22.0);
  });
});

describe('Zweiter Hauptsatz', () => {
  it('Prüfwerte: Ammoniumnitrat bei 298,15 K und Gefrieren bei 263,15 K', () => {
    const a = totalEntropy(25.7, 108.7, 298.15);
    expect(a.surr).toBeCloseTo(-86.2, 1);
    expect(a.total).toBeCloseTo(22.5, 1);
    const f = totalEntropy(-6.01, -22.0, 263.15);
    expect(f.surr).toBeCloseTo(22.84, 2);
    expect(f.total).toBeCloseTo(0.84, 2);
    expect(totalEntropy(-6.01, -22.0, 283.15).total).toBeLessThan(0);
  });

  it('ΔS(gesamt) = 0 genau bei der Grenztemperatur, ΔG = −T · ΔS(gesamt)', () => {
    for (const id of ['caco3', 'nh3', 'n2o4', 'so3'] as const) {
      const d = reactionData(id);
      const Tc = limitTemperature(d.dH, d.dS)!;
      expect(totalEntropy(d.dH, d.dS, Tc).total).toBeCloseTo(0, 9);
      const T = 500;
      const dG = d.dH - (T * d.dS) / 1000;
      expect((-T * totalEntropy(d.dH, d.dS, T).total) / 1000).toBeCloseTo(dG, 9);
    }
  });

  it('vier Fälle der Freiwilligkeit', () => {
    expect(spontaneity(-100, 50)).toBe('always');
    expect(spontaneity(100, -50)).toBe('never');
    expect(spontaneity(-100, -50)).toBe('below');
    expect(spontaneity(100, 50)).toBe('above');
    expect(limitTemperature(-100, 50)).toBeNull();
    expect(limitTemperature(100, -50)).toBeNull();
    expect(limitTemperature(0, 0)).toBeNull();
  });
});

describe('Aufgaben', () => {
  it('zwölf Arten, ungerade Nummern Grundniveau, gerade erhöhtes Niveau', () => {
    expect(TASK_KINDS).toHaveLength(12);
    const seen = new Set<string>();
    for (let n = 1; n <= 24; n++) {
      const t = makeTask(n);
      seen.add(t.kind);
      expect(t.level).toBe(n % 2 === 1 ? 1 : 2);
      expect(TASK_KINDS.indexOf(t.kind) < 6).toBe(n % 2 === 1);
    }
    expect(seen.size).toBe(12);
  });

  it('jede Aufgabe ist lösbar: die eigene Antwort wird als richtig erkannt, Texte zweisprachig', () => {
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n);
      expect(Number.isFinite(t.answer)).toBe(true);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      expect(t.text.de.length).toBeGreaterThan(20);
      expect(t.text.en.length).toBeGreaterThan(20);
      expect(t.solution.de).not.toMatch(/−−|NaN|undefined/);
      expect(t.solution.en).not.toMatch(/−−|NaN|undefined/);
      if (t.choices) expect(t.answer).toBeGreaterThanOrEqual(1);
      if (t.choices) expect(t.answer).toBeLessThanOrEqual(t.choices.length);
    }
  });

  it('falsche Antworten werden abgelehnt', () => {
    for (let n = 1; n <= 60; n++) {
      const t = makeTask(n);
      const wrong = t.choices ? (t.answer === 1 ? 2 : 1) : t.answer * 1.1 + 1;
      expect(checkTask(t, String(wrong))).toBe(false);
    }
  });

  it('Verdampfungsentropie: Methan (73) liegt unter dem Trouton-Wert, nicht „nahe“', () => {
    const t = Array.from({ length: 999 }, (_, i) => makeTask(i + 1)).find((x) => x.kind === 'vap' && x.text.de.startsWith('Methan'))!;
    expect(t.answer).toBeCloseTo(73.3, 1);
    expect(t.solution.de).toContain('Unter dem Wert');
    expect(t.solution.en).toContain('Below the value');
  });

  it('gleiche Nummer → gleiche Aufgabe', () => {
    expect(makeTask(17)).toEqual(makeTask(17));
  });

  it('Rechenweg stimmt: ΔS(gesamt)-Aufgaben passen zum zweiten Hauptsatz', () => {
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n);
      if (t.kind !== 'spont' || !t.reaction) continue;
      const d = reactionData(t.reaction);
      const T = Number(/T = (\d+) K/.exec(t.text.de)![1]);
      expect(t.answer).toBeCloseTo(totalEntropy(d.dH, d.dS, T).total, 1);
      expect(t.solution.de).toContain(t.answer > 0 ? 'freiwillig' : 'nicht freiwillig');
    }
  });

  it('Eingaben lesen', () => {
    expect(parseAnswer('3,5')).toBe(3.5);
    expect(parseAnswer('−198,1')).toBe(-198.1);
    expect(parseAnswer(' 2 ')).toBe(2);
    expect(parseAnswer('3.125')).toBe(3.125);
    expect(parseAnswer('abc')).toBeNull();
    expect(parseAnswer('')).toBeNull();
    expect(checkTask(makeTask(1), 'x')).toBeNull();
  });
});
