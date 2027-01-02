/**
 * Chemisches Gleichgewicht: Prüfwerte aus dem Steckbrief (docs/chemie/steckbriefe/gleichgewicht.md),
 * Massenwirkungsgesetz, Kinetik von Hin- und Rückreaktion, Teilchenmodell, Stechheber-Modell
 * und Aufgaben.
 */
import { describe, expect, it } from 'vitest';
import {
  balanced,
  checkTask,
  countKinds,
  de,
  deltaNu,
  direction,
  en,
  equilibrium,
  initParticles,
  initSiphon,
  kcUnit,
  kineticRun,
  kineticSteps,
  makeTask,
  parseAnswer,
  particleEquilibrium,
  particleRates,
  quotient,
  REACTION_IDS,
  REACTIONS,
  reactionInfo,
  settleTime,
  siphonEquilibrium,
  siphonK,
  siphonRound,
  stepParticles,
  subscript,
  TASK_KINDS,
  tubeFraction,
  yieldFraction,
  BOX_H,
  BOX_W,
} from '../src/simulations/chemie/gleichgewicht/model';

const close = (a: number, b: number, rel = 1e-3) => Math.abs(a - b) <= Math.abs(b) * rel + 1e-9;

describe('Reaktionen', () => {
  it('alle Gleichungen sind ausgeglichen', () => {
    for (const id of REACTION_IDS) expect(balanced(id), id).toBe(true);
  });

  it('Edukte stehen vorne, Koeffizienten stimmen', () => {
    expect(reactionInfo('ester').species.map((s) => s.nu)).toEqual([-1, -1, 1, 1]);
    expect(reactionInfo('hi').species.map((s) => s.nu)).toEqual([-1, -1, 2]);
    expect(reactionInfo('no2').species.map((s) => s.nu)).toEqual([-1, 2]);
    expect(reactionInfo('model').species.map((s) => s.formula)).toEqual(['A', 'B', 'C', 'D']);
  });

  it('Formeln ohne Zustandsangabe, Anzeige mit Tiefstellung', () => {
    const sp = reactionInfo('no2').species;
    expect(sp[0]!.formula).toBe('N2O4');
    expect(sp[0]!.label).toBe('N₂O₄');
    expect(subscript('C2H5OH')).toBe('C₂H₅OH');
  });

  it('Gleichungstext mit Gleichgewichtspfeil', () => {
    for (const id of REACTION_IDS) expect(reactionInfo(id).text).toContain('⇌');
  });

  it('farbige Stoffe zeigen auf vorhandene Teilchen', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      if (r.colored >= 0) expect(r.colored).toBeLessThan(reactionInfo(id).species.length);
      expect(r.K).toBeGreaterThan(0);
      expect(r.kf).toBeGreaterThan(0);
      expect(r.note.de.length).toBeGreaterThan(20);
      expect(r.note.en.length).toBeGreaterThan(20);
    }
  });

  it('Kurznamen passen zur Zahl der Stoffe', () => {
    for (const id of REACTION_IDS) {
      const s = REACTIONS[id].short;
      if (s) expect(s.length).toBe(reactionInfo(id).species.length);
    }
  });
});

describe('Einheit von K_c', () => {
  it('Δν bestimmt die Einheit', () => {
    expect(deltaNu('ester')).toBe(0);
    expect(deltaNu('hi')).toBe(0);
    expect(deltaNu('no2')).toBe(1);
    expect(kcUnit('ester', 'de')).toBe('(ohne Einheit)');
    expect(kcUnit('hi', 'en')).toBe('(no unit)');
    expect(kcUnit('no2', 'de')).toBe('mol/L');
  });
});

describe('Massenwirkungsgesetz', () => {
  it('Q aus Konzentrationen', () => {
    expect(quotient('ester', [1, 1, 2, 2])).toBeCloseTo(4, 10);
    expect(quotient('hi', [0.5, 0.5, 1])).toBeCloseTo(4, 10);
    expect(quotient('no2', [0.1, 0.02])).toBeCloseTo(0.004, 10);
  });

  it('Q ohne Produkte ist 0, ohne Edukte unendlich', () => {
    expect(quotient('ester', [1, 1, 0, 0])).toBe(0);
    expect(quotient('ester', [0, 1, 1, 1])).toBe(Infinity);
    expect(Number.isNaN(quotient('ester', [0, 0, 0, 0]))).toBe(true);
  });

  it('Richtung aus dem Vergleich von Q und K', () => {
    expect(direction(0.5, 4)).toBe(1);
    expect(direction(8, 4)).toBe(-1);
    expect(direction(4, 4)).toBe(0);
    expect(direction(Infinity, 4)).toBe(-1);
    expect(direction(NaN, 4)).toBe(0);
  });

  it('Ester: aus 1 mol Säure und 1 mol Alkohol entstehen ⅔ mol Ester (K = 4)', () => {
    const r = equilibrium('ester', [1, 1, 0, 0]);
    expect(r.c[2]).toBeCloseTo(2 / 3, 4);
    expect(r.c[0]).toBeCloseTo(1 / 3, 4);
    expect(quotient('ester', r.c)).toBeCloseTo(4, 3);
  });

  it('Ester von rechts: dieselbe Lage', () => {
    const r = equilibrium('ester', [0, 0, 1, 1]);
    expect(r.c[2]).toBeCloseTo(2 / 3, 4);
    expect(r.c[0]).toBeCloseTo(1 / 3, 4);
  });

  it('Ester mit Alkohol-Überschuss: mehr Ester', () => {
    const a = equilibrium('ester', [1, 1, 0, 0]).c[2]!;
    const b = equilibrium('ester', [1, 3, 0, 0]).c[2]!;
    expect(b).toBeGreaterThan(a);
    // Lösung von x²/((1−x)(3−x)) = 4: x = 0,903
    expect(b).toBeCloseTo(0.9028, 3);
  });

  it('HI: aus je 1 mol/L H₂ und I₂ entstehen 1,57 mol/L HI', () => {
    const r = equilibrium('hi', [1, 1, 0]);
    expect(r.c[2]).toBeCloseTo(1.572, 2);
    expect(quotient('hi', r.c)).toBeCloseTo(54, 1);
    // Atombilanz: H und I bleiben erhalten
    expect(2 * r.c[0]! + r.c[2]!).toBeCloseTo(2, 8);
  });

  it('N₂O₄ ⇌ 2 NO₂ aus 0,05 mol/L N₂O₄', () => {
    const r = equilibrium('no2', [0.05, 0]);
    expect(r.c[1]).toBeCloseTo(0.0141, 3);
    expect(r.c[1]! ** 2 / r.c[0]!).toBeCloseTo(4.6e-3, 5);
    expect(2 * r.c[0]! + r.c[1]!).toBeCloseTo(0.1, 8);
  });

  it('NO₂ aus der Rückrichtung gibt dieselbe Lage', () => {
    const a = equilibrium('no2', [0.05, 0]).c;
    const b = equilibrium('no2', [0, 0.1]).c;
    expect(a[0]).toBeCloseTo(b[0]!, 6);
    expect(a[1]).toBeCloseTo(b[1]!, 6);
  });

  it('Verdünnen verschiebt N₂O₄ ⇌ 2 NO₂ zum Zerfall', () => {
    const frac = (c0: number) => equilibrium('no2', [c0, 0]).c[1]! / (2 * c0);
    expect(frac(0.01)).toBeGreaterThan(frac(0.1));
  });

  it('ohne mögliche Reaktion bleibt alles, wie es ist', () => {
    const r = equilibrium('ester', [1, 0, 0, 1]);
    expect(r.c).toEqual([1, 0, 0, 1]);
    expect(r.xi).toBe(0);
  });

  it('im Gleichgewicht gilt Q = K für viele Startwerte', () => {
    for (const id of REACTION_IDS) {
      const n = reactionInfo(id).species.length;
      for (let k = 1; k <= 5; k++) {
        const c0 = Array.from({ length: n }, (_, i) => ((k * (i + 2)) % 7) * 0.1 * REACTIONS[id].cmax + 0.01);
        const c = equilibrium(id, c0).c;
        expect(close(quotient(id, c), REACTIONS[id].K, 1e-3), `${id} ${c0}`).toBe(true);
        for (const v of c) expect(v).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('Ausbeute: Ester ⅔, ohne Edukt keine Angabe', () => {
    const c0 = [1, 1, 0, 0];
    expect(yieldFraction('ester', c0, equilibrium('ester', c0).c)).toBeCloseTo(2 / 3, 4);
    expect(yieldFraction('ester', [0, 0, 1, 1], [1, 1, 0, 0])).toBeNull();
    const h = [1, 1, 0];
    expect(yieldFraction('hi', h, equilibrium('hi', h).c)).toBeCloseTo(0.786, 2);
  });

  it('größeres K gibt mehr Produkt', () => {
    const c = (K: number) => equilibrium('model', [1, 1, 0, 0], K).c[2]!;
    expect(c(0.1)).toBeLessThan(c(1));
    expect(c(1)).toBeCloseTo(0.5, 4);
    expect(c(10)).toBeGreaterThan(c(1));
  });
});

describe('Kinetik von Hin- und Rückreaktion', () => {
  it('k(rück) = k(hin) / K', () => {
    const s = kineticSteps('ester');
    expect(s[0]!.k).toBe(REACTIONS.ester.kf);
    expect(s[1]!.k).toBeCloseTo(REACTIONS.ester.kf / REACTIONS.ester.K, 12);
    expect(kineticSteps('hi')[0]!.products).toEqual({ 2: 2 });
  });

  for (const id of REACTION_IDS) {
    it(`${id}: Verlauf endet im Gleichgewicht, v(hin) = v(rück)`, () => {
      const n = reactionInfo(id).species.length;
      const c0 = reactionInfo(id).species.map((s) => (s.nu < 0 ? REACTIONS[id].cmax / 2 : 0));
      expect(c0.length).toBe(n);
      const T = settleTime(id, c0);
      const run = kineticRun(id, c0, T * 2);
      const last = run[run.length - 1]!;
      const eq = equilibrium(id, c0).c;
      last.c.forEach((v, i) => expect(Math.abs(v - eq[i]!)).toBeLessThan(0.02 * REACTIONS[id].cmax));
      expect(Math.abs(last.vf - last.vr)).toBeLessThan(0.03 * run[0]!.vf);
      // Anfangs nur Hinreaktion
      expect(run[0]!.vr).toBe(0);
      expect(run[0]!.vf).toBeGreaterThan(0);
    });
  }

  it('Hinreaktion wird langsamer, Rückreaktion schneller', () => {
    const run = kineticRun('ester', [1, 1, 0, 0], 100);
    for (let i = 1; i < run.length; i++) {
      expect(run[i]!.vf).toBeLessThanOrEqual(run[i - 1]!.vf + 1e-12);
      expect(run[i]!.vr).toBeGreaterThanOrEqual(run[i - 1]!.vr - 1e-12);
    }
  });

  it('Katalysator beschleunigt, verschiebt die Lage aber nicht', () => {
    const c0 = [1, 1, 0, 0];
    const kf = REACTIONS.ester.kf;
    const slow = settleTime('ester', c0, 4, kf);
    const fast = settleTime('ester', c0, 4, kf * 4);
    expect(fast).toBeLessThan(slow / 2);
    const a = kineticRun('ester', c0, slow * 2, 4, kf).at(-1)!.c;
    const b = kineticRun('ester', c0, slow * 2, 4, kf * 4).at(-1)!.c;
    a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, 2));
  });

  it('Stoffbilanz bleibt im Verlauf erhalten (HI)', () => {
    for (const p of kineticRun('hi', [1, 0.5, 0], 20)) {
      expect(2 * p.c[0]! + p.c[2]!).toBeCloseTo(2, 5);
      expect(2 * p.c[1]! + p.c[2]!).toBeCloseTo(1, 5);
    }
  });

  it('settleTime ist endlich und positiv', () => {
    for (const id of REACTION_IDS) {
      const c0 = reactionInfo(id).species.map((s) => (s.nu > 0 ? REACTIONS[id].cmax / 2 : 0));
      const t = settleTime(id, c0);
      expect(Number.isFinite(t)).toBe(true);
      expect(t).toBeGreaterThan(0);
    }
  });
});

describe('Teilchenmodell', () => {
  it('Start mit den gewählten Anzahlen im Kasten', () => {
    const s = initParticles([10, 8, 2, 0], 3);
    expect(countKinds(s.particles)).toEqual([10, 8, 2, 0]);
    for (const p of s.particles) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(BOX_W);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(BOX_H);
    }
  });

  it('gleicher Startwert gibt gleichen Verlauf', () => {
    const a = initParticles([15, 15, 0, 0], 7);
    const b = initParticles([15, 15, 0, 0], 7);
    for (let k = 0; k < 200; k++) {
      stepParticles(a, 0.05, 0.5, 0.5);
      stepParticles(b, 0.05, 0.5, 0.5);
    }
    expect(countKinds(a.particles)).toEqual(countKinds(b.particles));
  });

  it('Teilchenzahl und Paare bleiben erhalten', () => {
    const s = initParticles([20, 20, 0, 0], 2);
    for (let k = 0; k < 2000; k++) {
      stepParticles(s, 0.05, 0.6, 0.3);
      const n = countKinds(s.particles);
      expect(n[0] + n[1] + n[2] + n[3]).toBe(40);
      expect(n[0] + n[2]).toBe(20);
      expect(n[1] + n[3]).toBe(20);
    }
    for (const p of s.particles) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(BOX_W);
    }
  });

  it('nähert sich der erwarteten Lage (Mittel über viele Schritte)', () => {
    const s = initParticles([30, 30, 0, 0], 5);
    let sum = 0;
    let cnt = 0;
    for (let k = 0; k < 12000; k++) {
      stepParticles(s, 0.05, 0.5, 0.5);
      if (k > 4000 && k % 10 === 0) {
        sum += countKinds(s.particles)[2];
        cnt++;
      }
    }
    const mean = sum / cnt;
    const exp = particleEquilibrium(30, 30, 0, 0, 0.5, 0.5)[2]!;
    expect(exp).toBeCloseTo(15, 6);
    expect(Math.abs(mean - exp)).toBeLessThan(4);
  });

  it('nur Hinreaktion möglich: am Ende fast alles C und D', () => {
    const s = initParticles([20, 20, 0, 0], 9);
    for (let k = 0; k < 6000; k++) stepParticles(s, 0.05, 1, 0);
    expect(countKinds(s.particles)[2]).toBeGreaterThan(17);
    expect(s.backward.length).toBe(0);
  });

  it('Raten im gleitenden Fenster', () => {
    const s = initParticles([20, 20, 0, 0], 4);
    expect(particleRates(s)).toEqual({ f: 0, r: 0 });
    for (let k = 0; k < 400; k++) stepParticles(s, 0.05, 0.8, 0.2);
    const r = particleRates(s);
    expect(r.f).toBeGreaterThanOrEqual(0);
    expect(r.r).toBeGreaterThanOrEqual(0);
    expect(r.f + r.r).toBeGreaterThan(0);
    expect(s.history.length).toBeGreaterThan(10);
  });

  it('erwartete Lage hängt nur von pf/pr ab', () => {
    const a = particleEquilibrium(20, 20, 0, 0, 0.8, 0.2)[2]!;
    const b = particleEquilibrium(20, 20, 0, 0, 0.4, 0.1)[2]!;
    expect(a).toBeCloseTo(b, 6);
    // K = 4 → ⅔
    expect(a).toBeCloseTo(40 / 3, 4);
  });
});

describe('Stechheber-Modell', () => {
  it('Rohranteil aus den Durchmessern', () => {
    expect(tubeFraction(12, 40)).toBeCloseTo(0.09, 10);
    expect(tubeFraction(8, 40)).toBeCloseTo(0.04, 10);
  });

  it('Gleichgewicht: beide Rohre tragen gleich viel', () => {
    const e = siphonEquilibrium(100, 0.09, 0.04);
    expect(e.vA).toBeCloseTo(30.77, 2);
    expect(e.vB).toBeCloseTo(69.23, 2);
    expect(0.09 * e.vA).toBeCloseTo(0.04 * e.vB, 10);
    expect(siphonK(0.09, 0.04)).toBeCloseTo(2.25, 10);
  });

  it('Runden erhalten das Wasser und laufen ins Gleichgewicht', () => {
    const s = initSiphon(100, 0);
    for (let k = 0; k < 120; k++) {
      siphonRound(s, 0.09, 0.04);
      expect(s.vA + s.vB).toBeCloseTo(100, 9);
    }
    const e = siphonEquilibrium(100, 0.09, 0.04);
    expect(s.vA).toBeCloseTo(e.vA, 3);
    const last = s.history.at(-1)!;
    expect(last.toA).toBeCloseTo(last.toB, 3);
  });

  it('erste Runde wie im Bild: 9 mL nach B', () => {
    const s = initSiphon(100, 0);
    siphonRound(s, 0.09, 0.04);
    expect(s.history[1]!.toB).toBeCloseTo(9, 10);
    expect(s.history[1]!.toA).toBe(0);
    expect(s.vA).toBeCloseTo(91, 10);
  });

  it('Lage unabhängig davon, welcher Zylinder anfangs voll ist', () => {
    const a = initSiphon(100, 0);
    const b = initSiphon(0, 100);
    const c = initSiphon(50, 50);
    for (let k = 0; k < 200; k++) for (const s of [a, b, c]) siphonRound(s, 0.09, 0.04);
    expect(a.vA).toBeCloseTo(b.vA, 4);
    expect(a.vA).toBeCloseTo(c.vA, 4);
  });

  it('gleiche Rohre: Hälfte in jedem Zylinder', () => {
    const e = siphonEquilibrium(80, 0.05, 0.05);
    expect(e.vA).toBeCloseTo(40, 10);
    expect(siphonK(0.05, 0.05)).toBe(1);
  });
});

describe('Zahlen und Eingaben', () => {
  it('Formatierung deutsch und englisch', () => {
    expect(de(0.6667, 3)).toBe('0,667');
    expect(en(0.6667, 3)).toBe('0.667');
    expect(de(-1.5, 1)).toBe('−1,5');
    expect(de(4.6e-3)).toContain('10⁻³');
  });

  it('Eingaben mit Komma, Minus und Zehnerpotenz', () => {
    expect(parseAnswer('0,667')).toBeCloseTo(0.667, 10);
    expect(parseAnswer(' 4 ')).toBe(4);
    expect(parseAnswer('−2,5')).toBe(-2.5);
    expect(parseAnswer('4,6·10^-3')).toBeCloseTo(4.6e-3, 12);
    expect(parseAnswer('4.6e-3')).toBeCloseTo(4.6e-3, 12);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('abc')).toBeNull();
  });
});

describe('Aufgaben', () => {
  it('zwölf Arten, beide Niveaus', () => {
    expect(TASK_KINDS.length).toBe(12);
    const levels = new Set(TASK_KINDS.map((_, i) => makeTask(i + 1).level));
    expect(levels).toEqual(new Set([1, 2]));
  });

  for (let n = 1; n <= 48; n++) {
    it(`Aufgabe ${n} ist lösbar und vollständig`, () => {
      const t = makeTask(n);
      expect(t.kind).toBe(TASK_KINDS[(n - 1) % TASK_KINDS.length]);
      expect(Number.isFinite(t.answer)).toBe(true);
      for (const s of [t.text.de, t.text.en, t.solution.de, t.solution.en]) {
        expect(s.length).toBeGreaterThan(10);
        expect(s).not.toContain('NaN');
        expect(s).not.toContain('undefined');
        expect(s).not.toContain('Infinity');
      }
      if (t.choices) {
        expect(t.tol).toBe(0);
        expect(t.choices.length).toBeGreaterThanOrEqual(2);
      }
      const input = String(t.answer).replace('.', ',');
      expect(checkTask(t, input)).toBe(true);
      expect(checkTask(t, String(t.answer * 3 + 7))).toBe(false);
      expect(checkTask(t, 'x')).toBeNull();
      if (t.show) {
        expect(REACTION_IDS).toContain(t.show.rx);
        expect(t.show.c0.length).toBe(reactionInfo(t.show.rx).species.length);
      }
    });
  }

  it('gleiche Nummer gibt gleiche Aufgabe', () => {
    expect(makeTask(5)).toEqual(makeTask(5));
  });

  it('Zahl in der Lösung gilt selbst als richtige Antwort (genug Stellen)', () => {
    for (let n = 1; n <= 300; n++) {
      const t = makeTask(n);
      if (!['qcalc', 'eqc'].includes(t.kind)) continue;
      const read = (s: string, de: boolean) =>
        (s.match(/\d[\d.,]*(?: · 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?/g) ?? []).map((z) => {
          const plain = z.replace(/[.,]$/, '').replace(/ · 10(.+)/, (_, e: string) => 'e' + [...e].map((c) => (c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))).join(''));
          return Number(de ? plain.replace(',', '.') : plain.replace(/,/g, ''));
        });
      expect(read(t.solution.de, true).some((x) => checkTask(t, String(x)) === true), t.solution.de).toBe(true);
      expect(read(t.solution.en, false).some((x) => checkTask(t, String(x)) === true), t.solution.en).toBe(true);
    }
  });
});
