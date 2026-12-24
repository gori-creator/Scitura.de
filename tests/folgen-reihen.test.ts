import { describe, expect, it } from 'vitest';
import * as M from '../src/simulations/mathematik/folgen-reihen/model';
import { BASIC, checkTask, indexAnswer, makeTask, MAX_TASK, parseNumber, TASK_COUNT, ADVANCED_FACTS, BASIC_FACTS, DECIMAL_TASKS } from '../src/simulations/mathematik/folgen-reihen/tasks';
import { PRESETS } from '../src/simulations/mathematik/folgen-reihen/presets';
import { centre, nIndex, type LimitState } from '../src/simulations/mathematik/folgen-reihen/scene-limit';
import { overtake } from '../src/simulations/mathematik/folgen-reihen/scene-compare';
import { savingsEnd, loanFormulaCent } from '../src/simulations/mathematik/folgen-reihen/scene-money';
import { sumOf } from '../src/simulations/mathematik/folgen-reihen/scene-sums';
import { partial } from '../src/simulations/mathematik/folgen-reihen/scene-infinite';
import { plain } from '../src/simulations/mathematik/folgen-reihen/math';
import { IMAGES, CAPTIONS } from '../src/simulations/mathematik/folgen-reihen/tiles';
import { DRAWINGS } from '../src/simulations/mathematik/folgen-reihen/drawings';

describe('Zahlen und Brüche', () => {
  it('kürzt Brüche und liest die Auswahlwerte für q', () => {
    expect(M.ratio(6, 8)).toEqual({ num: 3, den: 4 });
    expect(M.ratio(3, -9)).toEqual({ num: -1, den: 3 });
    expect(M.qRatio('1/3')).toEqual({ num: 1, den: 3 });
    expect(M.qRatio('-2/3')).toEqual({ num: -2, den: 3 });
    expect(M.qRatio('0.75')).toEqual({ num: 3, den: 4 });
    expect(M.qValue('1/3')).toBeCloseTo(1 / 3, 15);
    for (const id of M.Q_IDS) expect(Number.isFinite(M.qValue(id))).toBe(true);
  });
});

describe('Muster', () => {
  it('erste Glieder wie im Lehrbuch', () => {
    expect(M.patternTerms('dreieck', 6)).toEqual([1, 3, 6, 10, 15, 21]);
    expect(M.patternTerms('quadrat', 5)).toEqual([1, 4, 9, 16, 25]);
    expect(M.patternTerms('rechteck', 4)).toEqual([2, 6, 12, 20]);
    expect(M.patternTerms('hoelzer', 4)).toEqual([4, 7, 10, 13]);
    expect(M.patternTerms('tische', 4)).toEqual([4, 6, 8, 10]);
    expect(M.patternTerms('doppel', 5)).toEqual([1, 2, 4, 8, 16]);
    expect(M.patternTerms('fibonacci', 10)).toEqual([1, 1, 2, 3, 5, 8, 13, 21, 34, 55]);
  });
  it('rekursiv und explizit stimmen überein', () => {
    for (const id of M.PATTERN_IDS) {
      const rec = M.recursiveTerms(id, 10);
      if (rec) expect(rec).toEqual(M.patternTerms(id, 10));
    }
    expect(M.recursiveTerms('kreis', 5)).toBeNull();
  });
  it('Kreisgebiete brechen das Verdoppeln: 1, 2, 4, 8, 16, 31', () => {
    expect(M.patternTerms('kreis', 7)).toEqual([1, 2, 4, 8, 16, 31, 57]);
    expect(M.binomial(6, 4)).toBe(15);
    expect(M.binomial(3, 4)).toBe(0);
  });
  it('die sechs Punkte liegen in allgemeiner Lage (keine drei Sehnen durch einen Punkt)', () => {
    const pts = M.CIRCLE_ANGLES.map((a) => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)] as const);
    const cuts: [number, number][] = [];
    const n = pts.length;
    for (let a = 0; a < n; a++)
      for (let b = a + 1; b < n; b++)
        for (let c = b + 1; c < n; c++)
          for (let d = c + 1; d < n; d++) {
            // Sehnen a–c und b–d schneiden sich im Inneren
            const [p1, p2, p3, p4] = [pts[a]!, pts[c]!, pts[b]!, pts[d]!];
            const den = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
            const t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / den;
            cuts.push([p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]);
          }
    expect(cuts).toHaveLength(15);
    for (let i = 0; i < cuts.length; i++)
      for (let j = i + 1; j < cuts.length; j++) expect(Math.hypot(cuts[i]![0] - cuts[j]![0], cuts[i]![1] - cuts[j]![1])).toBeGreaterThan(0.03);
  });
});

describe('Arithmetisch, geometrisch, Summen', () => {
  it('Glieder und Summen mit von Hand gerechneten Werten', () => {
    expect(M.arithTerm(2, 3, 5)).toBe(14);
    expect(M.geomTerm(3, 2, 4)).toBe(24);
    expect(M.arithSum(1, 1, 100)).toBe(5050);
    expect(M.arithSum(1, 1, 30)).toBe(465);
    expect(M.geomSum(1, 2, 10)).toBe(1023);
    expect(M.geomSum(3, 1, 7)).toBe(21);
    expect(M.oddSum(6)).toBe(36);
  });
  it('die Formel entspricht dem Aufaddieren', () => {
    for (const a of [-3, 1, 4])
      for (const q of [-2, -0.5, 0.5, 1, 3]) {
        let s = 0;
        for (let k = 1; k <= 9; k++) s += M.geomTerm(a, q, k);
        expect(M.geomSum(a, q, 9)).toBeCloseTo(s, 8);
      }
    for (const d of [-2, 0, 0.5, 3]) {
      let s = 0;
      for (let k = 1; k <= 17; k++) s += M.arithTerm(2.5, d, k);
      expect(M.arithSum(2.5, d, 17)).toBeCloseTo(s, 8);
    }
  });
  it('unendliche geometrische Reihe: nur für |q| < 1', () => {
    expect(M.geomLimit(1, 0.5)).toBe(2);
    expect(M.geomLimit(3, 1 / 3)).toBeCloseTo(4.5, 12);
    expect(M.geomLimit(1, 1)).toBeNull();
    expect(M.geomLimit(1, -1)).toBeNull();
    expect(M.geomLimit(1, 2)).toBeNull();
    expect(M.geomLimit(0, 2)).toBe(0);
  });
  it('Summen der Ansicht', () => {
    expect(sumOf({ kind: 'arith', n: 10, a: 1, d: 1, q: '2' })).toBe(55);
    expect(sumOf({ kind: 'geom', n: 5, a: 1, d: 0, q: '3' })).toBe(121);
    expect(sumOf({ kind: 'ungerade', n: 6, a: 1, d: 0, q: '2' })).toBe(36);
  });
});

describe('Grenzwert und ε-Streifen', () => {
  it('1/n < 0,05 erst ab n = 21, nicht ab 20', () => {
    expect(M.indexN('inv', '0.5', 0, 0.05)).toBe(21);
    expect(M.inside('inv', 20, '0.5', 0, 0.05)).toBe(false);
    expect(M.inside('inv', 21, '0.5', 0, 0.05)).toBe(true);
  });
  it('Grenzfälle ohne Rundungsfehler', () => {
    // |9/10 − 1| = 1/10 ist nicht kleiner als 1/10
    expect(M.inside('ratio', 9, '0.5', 1, 0.1)).toBe(false);
    expect(M.indexN('ratio', '0.5', 1, 0.1)).toBe(10);
    // |1/3 − 0| ist nicht < 0,333 … aber < 0,5
    expect(M.indexN('inv', '0.5', 0, 0.001)).toBe(1001);
    expect(M.indexN('inv', '0.5', 0, 0.5)).toBe(3);
    expect(M.indexN('altinv', '0.5', 0, 0.01)).toBe(101);
  });
  it('geometrische Folge: N durch Vergleich mit Potenzen', () => {
    // 0,5^n < 0,01 ab n = 7, 0,9^n < 0,001 ab n = 66
    expect(M.indexN('geom', '0.5', 0, 0.01)).toBe(7);
    expect(M.indexN('geom', '-0.5', 0, 0.01)).toBe(7);
    expect(M.indexN('geom', '0.9', 0, 0.001)).toBe(66);
    expect(M.indexN('geom', '1/3', 0, 0.001)).toBe(7);
    expect(M.indexN('geom', '1', 1, 0.001)).toBe(1);
  });
  it('die Folge gegen e', () => {
    const N = M.indexN('euler', '0.5', Math.E, 0.1)!;
    expect(N).toBeGreaterThan(1);
    expect(Math.abs(M.seqTerm('euler', N, 0.5) - Math.E)).toBeLessThan(0.1);
    expect(Math.abs(M.seqTerm('euler', N - 1, 0.5) - Math.E)).toBeGreaterThanOrEqual(0.1);
    expect(M.indexN('euler', '0.5', Math.E, 0.001)).toBeGreaterThan(1300);
  });
  it('N ist wirklich die kleinste passende Zahl (alle Folgen, alle ε)', () => {
    for (const seq of M.SEQ_IDS)
      for (const q of ['-0.5', '0.75', '2/3'])
        for (const eps of M.EPS_IDS.map(Number)) {
          const lim = M.seqLimit(seq, q);
          const N = lim === null ? null : M.indexN(seq, q, lim, eps);
          if (lim === null) continue;
          expect(N).not.toBeNull();
          for (let n = N!; n < N! + 60; n++) expect(M.inside(seq, n, q, lim, eps)).toBe(true);
          if (N! > 1) expect(M.inside(seq, N! - 1, q, lim, eps)).toBe(false);
        }
  });
  it('keine N bei Divergenz; zwei Häufungspunkte', () => {
    for (const seq of ['alt', 'zwei', 'lin'] as const) {
      expect(M.seqLimit(seq, '0.5')).toBeNull();
      for (const g of [-1, 0, 1, 2]) expect(M.indexN(seq, '0.5', g, 0.2)).toBeNull();
    }
    expect(M.seqLimit('geom', '-1')).toBeNull();
    expect(M.seqLimit('geom', '2')).toBeNull();
    // Unendlich viele nahe 1, aber auch unendlich viele außerhalb
    const count = M.countInside('zwei', '0.5', 1, 0.2, 200);
    expect(count).toBeGreaterThan(90);
    expect(count).toBeLessThan(110);
  });
  it('eigener Wert: falscher Grenzwert hat kein N, nahe Werte nur bei großem ε', () => {
    expect(M.indexN('inv', '0.5', 0.5, 0.1)).toBeNull();
    expect(M.indexN('inv', '0.5', 0.05, 0.1)).not.toBeNull();
    // |1/n − 0,05| < 0,05 gilt für n > 10, weil die Glieder von oben gegen 0 gehen
    expect(M.indexN('inv', '0.5', 0.05, 0.05)).toBe(11);
    expect(M.indexN('inv', '0.5', -0.05, 0.05)).toBeNull();
    // |a_n − 0,5| < 0,5 gilt für 0 < a_n < 1, also ab n = 2
    expect(M.indexN('inv', '0.5', 0.5, 0.5)).toBe(2);
    expect(M.indexN('konst', '0.5', 2, 0.001)).toBe(1);
  });
  it('die Ansicht wählt den Grenzwert als Mitte', () => {
    const s: LimitState = { seq: 'inv', q: '0.5', eps: 0.05, own: null };
    expect(centre(s)).toBe(0);
    expect(nIndex(s)).toBe(21);
    expect(centre({ ...s, seq: 'alt' })).toBe(1);
  });
  it('Fensterbreite zeigt N', () => {
    for (const N of [null, 1, 21, 101, 1001]) expect(M.windowFor(N)).toBeGreaterThanOrEqual(N ?? 30);
  });
});

describe('Unendliche Reihen', () => {
  it('harmonische Reihe wächst, aber langsam', () => {
    expect(M.harmonic(4)).toBeCloseTo(25 / 12, 12);
    expect(M.harmonic(1000)).toBeCloseTo(7.48547086, 7);
    expect(M.seriesValue('harm', 0, 0)).toBeNull();
    expect(M.harmonicExceeds(2)).toBe(4);
    expect(M.harmonicExceeds(10)).toBe(12367);
  });
  it('jeder Block hat mindestens 1/2 und H(2^m) ≥ 1 + m/2', () => {
    for (let m = 1; m <= 14; m++) {
      expect(M.harmonicBlock(m).sum).toBeGreaterThanOrEqual(0.5);
      expect(M.harmonic(2 ** m)).toBeGreaterThanOrEqual(1 + m / 2);
    }
    let s = M.harmonicBlock(0).sum;
    for (let m = 1; m <= 8; m++) s += M.harmonicBlock(m).sum;
    expect(s).toBeCloseTo(M.harmonic(256), 12);
  });
  it('Kehrquadrate und Teleskopsumme', () => {
    expect(M.seriesValue('quad', 0, 0)).toBeCloseTo(1.644934066848, 10);
    expect(M.quadSum(10)).toBeCloseTo(1.549767731166, 10);
    expect(M.teleSum(9)).toBeCloseTo(0.9, 14);
    let s = 0;
    for (let k = 1; k <= 9; k++) s += M.seriesTerm('tele', k, 0, 0);
    expect(s).toBeCloseTo(0.9, 12);
    expect(partial({ kind: 'geom', a: 1, q: '0.5', n: 10 })).toBeCloseTo(2 - 1 / 512, 12);
  });
});

describe('Sparplan und Kredit', () => {
  it('Sparplan: 1000 € am Jahresende, 3 %, 3 Jahre = 3090,90 €', () => {
    expect(savingsEnd({ rate: 1000, percent: 3, years: 3, begin: false })).toBe(3090.9);
    expect(M.savingsFormula(1000, 3, 3, false)).toBeCloseTo(3090.9, 8);
    expect(M.savingsFormula(1000, 3, 3, true)).toBeCloseTo(3183.627, 3);
  });
  it('jede Zeile geht auf, auch mit Cent-Rundung', () => {
    for (const rate of [100, 1200, 3000])
      for (const p of [0, 0.5, 3, 7.5])
        for (const begin of [false, true]) {
          let before = 0;
          for (const row of M.savingsLedger(rate, p, 40, begin)) {
            expect(row.start).toBe(before);
            expect(M.cent(row.start + row.interest + row.pay)).toBe(row.end);
            before = row.end;
          }
          expect(Math.abs(before - M.savingsFormula(rate, p, 40, begin))).toBeLessThan(1);
        }
  });
  it('Kredit: Raten, die nur die Zinsen decken, tilgen nie', () => {
    expect(M.loanYears(20000, 5, 1000)).toBeNull();
    expect(M.loanYears(20000, 5, 1001)).not.toBeNull();
    expect(M.loanYears(10000, 0, 1000)).toBe(10);
    expect(M.loanLedger(10000, 5, 1500, 1)[0]).toMatchObject({ interest: 500, pay: 1500, end: 9000 });
  });
  it('Restschuld nach Formel und Konto stimmen bis auf wenige Cent', () => {
    for (const sum of [1000, 10000, 50000])
      for (const p of [1, 4, 8]) {
        const rate = Math.ceil((sum * p) / 100) + 500;
        const rows = M.loanLedger(sum, p, rate, 5);
        if (rows.length === 5) expect(Math.abs(rows[4]!.end - loanFormulaCent({ sum, percent: p, rate, years: 5 }))).toBeLessThan(0.05);
        const all = M.loanLedger(sum, p, rate, 2000);
        expect(all[all.length - 1]!.end).toBe(0);
        for (const r of all) expect(M.cent(r.start + r.interest - r.pay)).toBe(r.end);
      }
  });
});

describe('Springender Ball', () => {
  it('2 m, q = 0,5: 6 m Weg', () => {
    expect(M.bouncePathTotal(2, 0.5)).toBe(6);
    expect(M.bouncePath(2, 0.5, 1)).toBe(2);
    expect(M.bouncePath(2, 0.5, 2)).toBe(4);
    expect(M.bouncePath(2, 0.5, 40)).toBeCloseTo(6, 9);
    expect(M.bounceHeight(2, 0.5, 3)).toBe(0.25);
  });
  it('endliche Zeit: 2 m, q = 0,25 ergibt das Dreifache der ersten Fallzeit', () => {
    expect(M.fallTime(2)).toBeCloseTo(Math.sqrt(4 / 9.81), 12);
    expect(M.bounceTimeTotal(2, 0.25)).toBeCloseTo(3 * M.fallTime(2), 12);
    expect(M.bounceTime(2, 0.25, 1)).toBeCloseTo(M.fallTime(2), 12);
    expect(M.bounceTime(2, 0.25, 60)).toBeCloseTo(M.bounceTimeTotal(2, 0.25), 9);
  });
});

describe('Periodische Dezimalzahlen', () => {
  it('Brüche zu den Auswahlwerten', () => {
    const f = (id: M.DecId) => M.decimalFraction(M.DECIMALS[id]);
    expect(f('9')).toEqual({ num: 1, den: 1 });
    expect(f('3')).toEqual({ num: 1, den: 3 });
    expect(f('27')).toEqual({ num: 3, den: 11 });
    expect(f('142857')).toEqual({ num: 1, den: 7 });
    expect(f('16')).toEqual({ num: 1, den: 6 });
  });
  it('Teilsumme plus Rest ergibt den Grenzwert', () => {
    for (const id of M.DEC_IDS) {
      const d = M.DECIMALS[id];
      for (let n = 1; n <= 3; n++) {
        const s = Number(`0.${M.decimalDigits(d, n)}`);
        const gap = M.decimalGap(d, n);
        expect(s + (M.value(gap.factor) * 10 ** -gap.places)).toBeCloseTo(M.value(M.decimalFraction(d)), 12);
      }
    }
  });
});

describe('Koch-Schneeflocke', () => {
  it('Seiten, Umfang, Fläche', () => {
    expect(M.kochSides(2)).toBe(48);
    expect(M.kochPerimeter(1, 1)).toBeCloseTo(4, 12);
    expect(M.kochArea(0)).toBeCloseTo(1, 12);
    expect(M.kochArea(1)).toBeCloseTo(4 / 3, 12);
    expect(M.kochArea(2)).toBeCloseTo(40 / 27, 12);
    expect(M.kochArea(20)).toBeCloseTo(M.KOCH_LIMIT, 6);
  });
  it('die gezeichneten Ecken haben genau diese Fläche', () => {
    const a0 = M.polygonArea(M.kochPoints(0));
    for (let n = 0; n <= 5; n++) {
      expect(M.kochPoints(n)).toHaveLength(M.kochSides(n));
      expect(M.polygonArea(M.kochPoints(n)) / a0).toBeCloseTo(M.kochArea(n), 9);
    }
  });
});

describe('Vergleich', () => {
  it('Überholzeitpunkt von 1·2^(n−1) gegen 1 + 5(n − 1)', () => {
    // a: 1, 6, 11, 16, 21, 26 ; g: 1, 2, 4, 8, 16, 32
    expect(overtake({ a: 1, d: 5, q: '2', n: 10 })).toBe(6);
  });
});

describe('Aufgaben', () => {
  it('jede Nummer 1–999 liefert eine lösbare Aufgabe, deren Lösung angenommen wird', () => {
    for (let n = 1; n <= MAX_TASK; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(((n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
      const given = t.options ? String(t.answer + 1) : String(t.answer);
      expect(checkTask(t, given), `Aufgabe ${n}`).toBe('ok');
      for (const txt of [t.question, t.solution, ...(t.figure ?? []), ...(t.options ?? [])]) {
        for (const lang of ['de', 'en'] as const) {
          expect(txt[lang], `Aufgabe ${n}`).not.toMatch(/undefined|NaN|Infinity/);
          expect(plain(txt[lang], lang), `Aufgabe ${n}`).not.toMatch(/[\\${}^]/);
        }
      }
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
      }
    }
  });
  it('gleiche Nummer, gleiche Aufgabe; Grenzen werden abgefangen', () => {
    expect(makeTask(17)).toEqual(makeTask(17));
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(5000).n).toBe(MAX_TASK);
    expect(makeTask(Number.NaN).n).toBe(1);
  });
  it('die Indexaufgabe ist mit den Gliedern nachgerechnet', () => {
    for (const type of [0, 1] as const)
      for (let c = 1; c <= 12; c++)
        for (const e of [100, 50, 20, 10, 5]) {
          const N = indexAnswer(type, c, e);
          // Abstand als Bruch: c/n bzw. c/(n + c) < e/1000
          const ok = (n: number) => (type === 0 ? c * 1000 < e * n : c * 1000 < e * (n + c));
          expect(ok(N)).toBe(true);
          if (N > 1) expect(ok(N - 1)).toBe(false);
        }
  });
  it('Rechenaufgaben gegen eine zweite Rechnung', () => {
    for (let n = 1; n <= 600; n++) {
      const t = makeTask(n);
      if (t.options) continue;
      const fig = t.figure![0]!.de;
      if (t.kind === 4) {
        const nums = fig.split('+').map((x) => x.trim());
        const last = Number(nums[nums.length - 1]);
        const a = Number(nums[0]);
        const d = Number(nums[1]) - a;
        let s = 0;
        for (let x = a; x <= last; x += d) s += x;
        expect(t.answer).toBe(s);
      }
      if (t.kind === 11) expect(t.answer).toBeGreaterThan(1500);
    }
  });
  it('Lösungstext nennt die Antwort', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      if (t.options || t.kind === 7) continue;
      const s = plain(t.solution.de, 'de').replace(/[.\s]/g, '').replace(/−/g, '-');
      if (t.kind === 10) expect(s).toContain('=');
      else expect(s, `Aufgabe ${n}: ${s}`).toContain(String(t.decimals ? Math.round(t.answer * 10 ** t.decimals) / 10 ** t.decimals : t.answer).replace('.', ',').split(',')[0]!);
    }
  });
  it('Faktenfragen: richtige Antwort zuerst, alle verschieden', () => {
    for (const f of [...BASIC_FACTS, ...ADVANCED_FACTS]) {
      expect(new Set(f.o.map((o) => o.de)).size).toBe(3);
      expect(f.s.de.length).toBeGreaterThan(20);
    }
    for (const d of DECIMAL_TASKS) expect(M.decimalFraction(d).den).toBeGreaterThan(1);
  });
  it('Summen stehen mit Rechenzeichen da, nicht als „+ −“', () => {
    for (let n = 1; n <= MAX_TASK; n++) {
      const t = makeTask(n);
      for (const f of t.figure ?? []) expect(f.de, `Aufgabe ${n}`).not.toContain('+ −');
    }
  });
  it('Eingaben lesen', () => {
    expect(parseNumber('3,5')).toBe(3.5);
    expect(parseNumber('−4')).toBe(-4);
    expect(parseNumber('2/3')).toBeCloseTo(2 / 3, 12);
    expect(parseNumber('3090,90 €')).toBe(3090.9);
    expect(parseNumber('12 m')).toBe(12);
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('1/0')).toBeNull();
    expect(parseNumber('')).toBeNull();
  });
});

describe('Beispiele und Bilder', () => {
  it('mindestens 12 Beispiele mit eindeutigen Namen', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
  it('jedes Foto hat Ersatzgrafik und Unterschrift', () => {
    for (const key of Object.keys(IMAGES) as (keyof typeof IMAGES)[]) {
      expect(DRAWINGS[key]).toBeTypeOf('function');
      expect(CAPTIONS[key].de.length).toBeGreaterThan(3);
      expect(CAPTIONS[key].en.length).toBeGreaterThan(3);
    }
  });
});
