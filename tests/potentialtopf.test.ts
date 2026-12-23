/**
 * Potentialtopf: Rechenwege gegen unabhängige Werte (Lehrbuchzahlen, numerische Integration,
 * zweites Lösungsverfahren für den endlichen Topf), Grenzfälle, Aufgaben und kaputte Links.
 */
import { describe, expect, it } from 'vitest';
import * as M from '../src/simulations/physik/potentialtopf/model';
import { checkTask, K2, K8, K8P, KR, makeTask, parseNumber, TASK_COUNT, taskNumber } from '../src/simulations/physik/potentialtopf/tasks';
import { PRESETS } from '../src/simulations/physik/potentialtopf/presets';
import { STRINGS } from '../src/simulations/physik/potentialtopf/strings';
import { IMAGES } from '../src/simulations/physik/potentialtopf/tiles';

const NM = 1e-9;

/** Simpson-Regel als vom Modell unabhängige Integration. */
function integrate(f: (x: number) => number, a: number, b: number, n = 2000): number {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

describe('unendlich tiefer Topf', () => {
  it('trifft bekannte Zahlenwerte', () => {
    // h²/(8 m_e) = 0,376 eV·nm², h c = 1239,8 eV·nm
    expect(M.energyEV(1, NM)).toBeCloseTo(0.37603, 4);
    expect(M.energyEV(3, NM)).toBeCloseTo(3.3843, 3);
    expect(M.HC_EV_NM).toBeCloseTo(1239.84, 1);
    // Proton in 10 fm: einige MeV
    expect(M.energyEV(1, 10e-15, M.MP) / 1e6).toBeCloseTo(2.048, 2);
    expect(K8).toBeCloseTo(0.376, 3);
    expect(K2).toBeCloseTo(1.504, 3);
    expect(K8P * 1836.15267).toBeCloseTo(K8, 5);
    expect(KR).toBeCloseTo(1.631, 3);
  });

  it('wächst mit n² und fällt mit L² und der Masse', () => {
    for (let n = 1; n <= 6; n++) {
      expect(M.energy(n, NM) / M.energy(1, NM)).toBeCloseTo(n * n, 9);
      expect(M.energy(n, 2 * NM) / M.energy(n, NM)).toBeCloseTo(0.25, 9);
      expect(M.energy(n, NM, 2 * M.ME) / M.energy(n, NM)).toBeCloseTo(0.5, 9);
    }
  });

  it('passt zur de-Broglie-Rechnung über die stehende Welle', () => {
    for (let k = 1; k <= 6; k++) {
      const lambda = M.wavelengthOf(k, NM);
      expect((k * lambda) / 2).toBeCloseTo(NM, 18);
      expect(M.kinetic(M.momentum(lambda)) / M.energy(k, NM)).toBeCloseTo(1, 9);
    }
    expect(M.fits(3)).toBe(true);
    expect(M.fits(2.5)).toBe(false);
    expect(M.fits(0)).toBe(false);
  });

  it('hat normierte, zueinander orthogonale Wellenfunktionen mit n − 1 Knoten', () => {
    const L = 1;
    for (let m = 1; m <= 6; m++)
      for (let n = 1; n <= 6; n++) expect(integrate((x) => M.psi(m, x, L) * M.psi(n, x, L), 0, L)).toBeCloseTo(m === n ? 1 : 0, 6);
    for (let n = 1; n <= 6; n++) {
      expect(M.nodes(n)).toHaveLength(n - 1);
      for (const u of M.nodes(n)) expect(M.psi(n, u * L, L)).toBeCloseTo(0, 9);
    }
    expect(M.psi(1, -0.1, 1)).toBe(0);
    expect(M.psi(1, 1.1, 1)).toBe(0);
  });
});

describe('Aufenthaltswahrscheinlichkeit und Messung', () => {
  it('stimmt mit der numerischen Fläche unter |ψ|² überein', () => {
    for (let n = 1; n <= 6; n++)
      for (const [a, b] of [[0, 0.25], [0.4, 0.6], [0.1, 0.4], [0.9, 0.2]] as const)
        expect(M.probability(n, a, b)).toBeCloseTo(integrate((x) => M.psi(n, x, 1) ** 2, Math.min(a, b), Math.max(a, b)), 8);
  });

  it('zeigt, dass die Mitte nicht immer bevorzugt ist', () => {
    expect(M.probability(1, 0.4, 0.6)).toBeCloseTo(0.387, 3);
    expect(M.probability(2, 0.4, 0.6)).toBeLessThan(M.classicalProbability(0.4, 0.6) / 3);
    expect(M.probability(5, 0, 1)).toBeCloseTo(1, 12);
    // hohe Quantenzahlen nähern sich dem klassischen Wert
    expect(M.probability(200, 0.4, 0.6)).toBeCloseTo(0.2, 3);
  });

  it('erzeugt reproduzierbare Messorte, die |ψ|² folgen', () => {
    for (const n of [1, 2, 3]) {
      const s = M.sample(n, 10000, 4);
      expect(s).toEqual(M.sample(n, 10000, 4));
      expect(M.sample(n, 100, 4)).toEqual(s.slice(0, 100));
      expect(M.inRegion(s, 0.4, 0.6) / s.length).toBeCloseTo(M.probability(n, 0.4, 0.6), 1);
      const h = M.histogram(s, 10);
      expect(h.reduce((x, y) => x + y, 0)).toBe(10000);
      h.forEach((count, i) => expect(Math.abs(count / 10000 - M.probability(n, i / 10, (i + 1) / 10))).toBeLessThan(0.012));
    }
    expect(M.sample(2, 5, 1)).not.toEqual(M.sample(2, 5, 2));
  });
});

describe('Übergänge', () => {
  it('gehen mit den gerundeten Tabellenwerten auf', () => {
    for (const mass of [M.ME, M.MP])
      for (let L = 0.2; L <= 3.001; L += 0.05)
        for (let a = 1; a <= 6; a++)
          for (let b = 1; b <= 6; b++) {
            const t = M.transition(a, b, L * NM, mass);
            if (a === b) {
              expect(t).toBeNull();
              continue;
            }
            const f = 10 ** t!.scale.decimals;
            expect(Math.round(Math.abs(t!.eFrom - t!.eTo) * f)).toBe(Math.round(t!.delta * f));
            const exact = M.photonLambdaNm(Math.abs(M.energyEV(a, L * NM, mass) - M.energyEV(b, L * NM, mass)));
            expect(Math.abs(t!.lambdaNm / exact - 1)).toBeLessThan(0.006);
            expect(t!.emission).toBe(a > b);
          }
  });

  it('ordnet Wellenlängen den Bereichen zu und färbt nur Sichtbares', () => {
    expect(M.regionOf(500)).toBe('vis');
    expect(M.regionOf(200)).toBe('uv');
    expect(M.regionOf(1100)).toBe('ir');
    expect(M.regionOf(7e6)).toBe('micro');
    expect(M.regionOf(1)).toBe('xray');
    expect(M.regionOf(1e-5)).toBe('gamma');
    expect(M.wavelengthToRgb(379)).toBeNull();
    expect(M.wavelengthToRgb(781)).toBeNull();
    expect(M.colorName(470)).toBe('blue');
    expect(M.colorName(700)).toBe('red');
    expect(M.seenColor(450)).toBe('yellow');
    expect(M.seenColor(1340)).toBe('none');
    expect(M.photonLambdaNm(0)).toBe(Number.POSITIVE_INFINITY);
  });

  it('hat die Auswahlregel aus dem numerisch berechneten Dipolintegral', () => {
    for (let m = 1; m <= 6; m++)
      for (let n = 1; n <= 6; n++) {
        const num = integrate((x) => M.psi(m, x, 1) * x * M.psi(n, x, 1), 0, 1);
        expect(M.dipole(m, n)).toBeCloseTo(num, 7);
        if (m !== n) expect(M.allowed(m, n)).toBe(Math.abs(num) > 1e-6);
      }
  });

  it('wählt passende Längeneinheiten', () => {
    expect(M.lengthParts(464)).toMatchObject({ value: 464, unit: 'nm' });
    expect(M.lengthParts(6.81e6)).toMatchObject({ value: 6.81, unit: 'mm' });
    expect(M.lengthParts(6.92e-7)).toMatchObject({ value: 0.692, unit: 'fm' });
  });
});

describe('Farbstoffe', () => {
  it('füllt je zwei Elektronen und folgt ΔE = (N + 1) h²/(8 m L²)', () => {
    for (const n of M.CYANINE_SIZES) {
      const d = M.dye(n);
      expect(d.homo).toBe(n / 2);
      expect(d.lumo).toBe(n / 2 + 1);
      expect(d.delta * d.scale.div).toBeCloseTo(M.dyeGap(n) / M.EV, 2);
      expect(d.length).toBeCloseTo(n * 139e-12, 15);
    }
  });

  it('ist bei Cyaninen grob brauchbar und versagt bei β-Carotin', () => {
    expect(M.dye(8).lambdaNm).toBeCloseTo(453, -1);
    for (const n of [8, 10, 12, 14]) expect(Math.abs(M.dye(n).lambdaNm / M.CYANINE_MEASURED[n]! - 1)).toBeLessThan(0.2);
    expect(M.dye(M.CAROTENE.electrons).lambdaNm).toBeGreaterThan(2 * M.CAROTENE.measuredNm);
  });

  it('lässt kleinere Quantenpunkte bei kürzerer Wellenlänge leuchten', () => {
    for (let i = 1; i < M.DOTS.length; i++) expect(M.DOTS[i]!.lambdaNm).toBeGreaterThan(M.DOTS[i - 1]!.lambdaNm);
  });
});

/**
 * Zweites Verfahren für den endlichen Topf: diskretisierte Schrödinger-Gleichung als
 * Tridiagonalmatrix, Eigenwerte durch Abzählen der Vorzeichenwechsel (Sturm-Folge).
 * Einheiten: x in Topfbreiten, Energie in ħ²/(2 m L²).
 */
function gridEigen(n: number, R: number): number {
  const v0 = 4 * R * R;
  const h = 1 / 200;
  const half = 4;
  const N = Math.round((2 * half) / h) - 1;
  const off2 = 1 / h ** 4;
  const pot = (i: number): number => {
    const x = Math.abs(-half + i * h);
    return x < 0.5 - 1e-9 ? 0 : x > 0.5 + 1e-9 ? v0 : v0 / 2;
  };
  const below = (e: number): number => {
    let count = 0;
    let q = 1;
    for (let i = 1; i <= N; i++) {
      q = 2 / (h * h) + pot(i) - e - (i > 1 ? off2 / q : 0);
      if (q === 0) q = 1e-12;
      if (q < 0) count++;
    }
    return count;
  };
  let lo = 0;
  let hi = v0;
  for (let k = 0; k < 50; k++) {
    const mid = (lo + hi) / 2;
    if (below(mid) >= n) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

describe('endlich tiefer Topf', () => {
  it('stimmt mit dem Gitterverfahren überein', () => {
    for (const [L, v] of [[1, 6], [0.5, 4], [1.5, 3]] as const) {
      const states = M.finiteStates(L * NM, v * M.EV);
      const R = M.radius(L * NM, v * M.EV);
      for (const s of states.slice(0, states.length - 1)) {
        const fromGrid = (gridEigen(s.n, R) * M.HBAR ** 2) / (2 * M.ME * (L * NM) ** 2);
        expect(Math.abs(s.E / fromGrid - 1)).toBeLessThan(0.01);
      }
    }
  });

  it('erfüllt ξ² + η² = R² und die Anschlussbedingungen', () => {
    for (const v of [1, 6, 20]) {
      const L = NM;
      for (const s of M.finiteStates(L, v * M.EV)) {
        expect(s.xi ** 2 + s.eta ** 2).toBeCloseTo(M.radius(L, v * M.EV) ** 2, 6);
        const slope = s.parity === 'even' ? s.xi * Math.tan(s.xi) : -s.xi / Math.tan(s.xi);
        expect(slope / s.eta).toBeCloseTo(1, 5);
        const d = L * 1e-6;
        expect(M.finitePsi(s, L / 2 - d, L) * Math.sqrt(L)).toBeCloseTo(M.finitePsi(s, L / 2 + d, L) * Math.sqrt(L), 3);
      }
    }
  });

  it('ist samt Außenbereich normiert', () => {
    const L = 1;
    for (const s of M.finiteStates(NM, 6 * M.EV)) {
      const scaledState = { ...s, k: s.k * NM, kappa: s.kappa * NM, A: s.A * Math.sqrt(NM) };
      const reach = L / 2 + 20 / scaledState.kappa;
      expect(integrate((x) => M.finitePsi(scaledState, x, L) ** 2, -reach, reach, 20000)).toBeCloseTo(1, 4);
      expect(2 * integrate((x) => M.finitePsi(scaledState, x, L) ** 2, L / 2, reach, 20000)).toBeCloseTo(s.outside, 4);
    }
  });

  it('zählt die Zustände und liegt unter dem unendlich tiefen Topf', () => {
    expect(M.finiteStates(NM, 6 * M.EV)).toHaveLength(4);
    expect(M.finiteStates(0.4 * NM, 1 * M.EV)).toHaveLength(1);
    for (let v = 1; v <= 20; v += 0.5) {
      const states = M.finiteStates(NM, v * M.EV);
      expect(states).toHaveLength(Math.floor(KR * Math.sqrt(v)) + 1);
      for (const s of states) {
        expect(s.E).toBeGreaterThan(0);
        expect(s.E).toBeLessThan(v * M.EV);
        expect(s.E).toBeLessThan(M.energy(s.n, NM));
      }
      for (let i = 1; i < states.length; i++) expect(states[i]!.outside).toBeGreaterThan(states[i - 1]!.outside);
    }
  });

  it('geht für V₀ → ∞ in den unendlich tiefen Topf über', () => {
    for (let n = 1; n <= 3; n++) {
      const s = M.finiteStates(NM, 1e5 * M.EV)[n - 1]!;
      expect(Math.abs(s.E / M.energy(n, NM) - 1)).toBeLessThan(0.01);
      expect(s.outside).toBeLessThan(0.001);
    }
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));

  it('hat 12 Arten auf zwei Niveaus und ist reproduzierbar', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(all.map((t) => t.kind)).size).toBe(12);
    expect(all.filter((t) => t.level === 'basic').length).toBeGreaterThan(400);
    expect(all.filter((t) => t.level === 'advanced').length).toBeGreaterThan(400);
    expect(makeTask(37)).toEqual(makeTask(37));
  });

  it('nimmt die eigene Lösung an und lehnt Falsches ab', () => {
    for (const t of all) {
      const right = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `Aufgabe ${t.n}`).toBe('ok');
      expect(checkTask(t, t.options ? String(((t.answer + 1) % t.options.length) + 1) : String(t.answer * 2 + 7))).toBe('wrong');
      expect(checkTask(t, '')).toBe('invalid');
      for (const lang of ['de', 'en'] as const) {
        expect(t.question[lang]).not.toMatch(/NaN|undefined|Infinity/);
        expect(t.solution[lang]).not.toMatch(/NaN|undefined|Infinity/);
        if (t.options) expect(new Set(t.options.map((o) => o[lang])).size).toBe(t.options.length);
      }
      expect(t.photos.length).toBeGreaterThan(0);
    }
  });

  it('führt mit den im Text gezeigten Zahlen zur angenommenen Lösung', () => {
    const num = (s: string) => Number(s.replace(/\u202f|\s/g, '').replace(',', '.'));
    for (const t of all) {
      const q = t.question.de;
      const get = (re: RegExp) => num(q.match(re)![1]!);
      let value: number | null = null;
      if (t.kind === 0) value = (Number(q.match(/n = (\d)/)![1]) ** 2 * get(/h²\/\(8m\) = ([\d,]+)/)) / get(/L = ([\d,]+)/) ** 2;
      if (t.kind === 6) value = get(/E = ([\d,]+) eV·nm²/) / get(/λ = ([\d,]+) nm/) ** 2;
      if (t.kind === 7) {
        const [, hi, lo] = q.match(/von n = (\d) auf n = (\d)/)!;
        const dE = (get(/Eₙ = ([\d,]+) eV/) * (Number(hi) ** 2 - Number(lo) ** 2)) / get(/L = ([\d,]+) nm/) ** 2;
        value = get(/λ = ([\d.,]+) eV·nm\/ΔE/) / dE;
      }
      if (t.kind === 11 && !t.options) value = Math.floor(get(/Z = ([\d,]+) ·/) * get(/L = ([\d,]+) nm/) * Math.sqrt(get(/V₀ = ([\d,]+) eV/))) + 1;
      if (value !== null) expect(checkTask(t, value.toFixed(t.kind === 11 ? 0 : 4)), `Aufgabe ${t.n}: ${q}`).toBe('ok');
    }
  });

  it('fängt kaputte Nummern und Antworten ab', () => {
    for (const bad of [Number.NaN, -5, 0, 1e9, 'abc', undefined]) {
      expect(taskNumber(bad)).toBeGreaterThanOrEqual(1);
      expect(taskNumber(bad)).toBeLessThanOrEqual(999);
      expect(() => makeTask(bad)).not.toThrow();
    }
    expect(parseNumber('1,5')).toBe(1.5);
    expect(parseNumber('−2')).toBe(-2);
    expect(parseNumber('1e3')).toBeNull();
    expect(parseNumber('12 eV')).toBeNull();
  });
});

describe('Links, Beispiele und Texte', () => {
  it('begrenzt Werte aus Links', () => {
    expect(M.quantum('abc')).toBe(1);
    expect(M.quantum(99)).toBe(6);
    expect(M.quantum(-3)).toBe(1);
    expect(M.particleOf('x')).toBe('e');
    expect(M.countOf('7')).toBe(0);
    expect(M.countOf('100')).toBe(100);
    expect(M.cyanineSize('abc')).toBe(8);
    expect(M.cyanineSize(100)).toBe(14);
    expect(M.cdf(2, -4)).toBe(0);
    expect(M.cdf(2, 7)).toBeCloseTo(1, 12);
  });

  it('hat mindestens 12 Beispiele mit eindeutigen Kennungen', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const p of PRESETS) expect(p.values.mode).toBeTruthy();
  });

  it('hat Texte zweisprachig und zu jedem Bild eine Unterschrift', () => {
    for (const lang of ['de', 'en'] as const) {
      const table = STRINGS[lang] as Record<string, string>;
      expect(Object.keys(table).sort()).toEqual(Object.keys(STRINGS.de).sort());
      for (const key of Object.keys(IMAGES)) expect(table[`c_${key}`], `${lang} c_${key}`).toBeTruthy();
    }
  });
});
