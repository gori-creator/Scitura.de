import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import def from '../src/simulations/physik/baendermodell/index';
import * as M from '../src/simulations/physik/baendermodell/model';
import { checkTask, makeTask, parseNumber, TASK_COUNT, taskNumber } from '../src/simulations/physik/baendermodell/tasks';
import { PRESETS } from '../src/simulations/physik/baendermodell/presets';
import { STRINGS } from '../src/simulations/physik/baendermodell/strings';
import { IMAGES } from '../src/simulations/physik/baendermodell/tiles';

/** Unabhängig nachgerechnet: h·c/e in eV·nm aus den SI-Konstanten. */
const HC_SI = ((6.62607015e-34 * 299792458) / 1.602176634e-19) * 1e9;
/** k in eV/K aus den SI-Konstanten. */
const K_SI = 1.380649e-23 / 1.602176634e-19;

describe('Konstanten', () => {
  it('stimmen mit den SI-Werten überein', () => {
    expect(M.HC).toBeCloseTo(HC_SI, 2);
    expect(M.K_B / K_SI).toBeCloseTo(1, 8);
  });
});

describe('Aufspaltung der Niveaus', () => {
  it('liefert für N Atome genau N Niveaus, symmetrisch um das Atomniveau', () => {
    for (let n = 1; n <= M.N_MAX; n++)
      for (const lv of M.LEVELS) {
        const e = M.splitLevels(lv, n, 1);
        expect(e).toHaveLength(n);
        expect(e.reduce((a, b) => a + b, 0) / n).toBeCloseTo(lv.E0, 9);
        for (let i = 1; i < n; i++) expect(e[i]!).toBeGreaterThan(e[i - 1]!);
      }
  });
  it('stimmt für zwei Atome mit E0 ∓ β überein', () => {
    const lv = M.LEVELS[0]!;
    const b = M.coupling(lv, 1);
    const [lo, hi] = M.splitLevels(lv, 2, 1);
    expect(lo).toBeCloseTo(lv.E0 - b, 9);
    expect(hi).toBeCloseTo(lv.E0 + b, 9);
  });
  it('bleibt endlich breit: Die Niveaus liegen innerhalb der Bandkanten', () => {
    const lv = M.LEVELS[1]!;
    const [lo, hi] = M.bandEdges(lv, 1);
    const e = M.splitLevels(lv, 40, 1);
    expect(e[0]!).toBeGreaterThan(lo);
    expect(e[39]!).toBeLessThan(hi);
    expect(hi - lo).toBeCloseTo(4 * M.coupling(lv, 1), 9);
  });
  it('koppelt enger zusammengerückt stärker; Lücke bzw. Überlappung', () => {
    expect(M.coupling(M.LEVELS[0]!, 0.8)).toBeGreaterThan(M.coupling(M.LEVELS[0]!, 1.5));
    expect(M.gapAt(1)).toBeCloseTo(1.2, 9);
    expect(M.gapAt(0.8)).toBeLessThan(0);
    expect(M.gapAt(1.5)).toBeGreaterThan(M.gapAt(1));
  });
  it('zählt 2N Zustände je Band und N·z Elektronen', () => {
    for (let n = 1; n <= 40; n++) {
      expect(M.statesPerBand(n)).toBe(2 * n);
      expect(M.electronsInBand(n, 2)).toBe(2 * n);
      expect(M.electronsInBand(n, 1)).toBe(n);
    }
  });
  it('setzt alle Elektronen (höchstens zwei je Niveau)', () => {
    for (const d of [0.8, 1, 1.5])
      for (const z of [1, 2] as const)
        for (const n of [1, 4, 17, 40]) {
          const o = M.occupation(n, z, d);
          const all = [...o.lower, ...o.upper];
          expect(all.every((x) => x >= 0 && x <= 2)).toBe(true);
          expect(all.reduce((a, b) => a + b, 0)).toBe(n * z);
        }
    expect(M.conductsAt(1, 1)).toBe(true);
    expect(M.conductsAt(2, 1.3)).toBe(false);
    expect(M.conductsAt(2, 0.8)).toBe(true);
  });
});

describe('Stoffe', () => {
  it('verwendet dieselben Lücken wie die Chemie-Simulation', () => {
    const chem = readFileSync('src/simulations/chemie/halbleiter-solarzelle/model.ts', 'utf8');
    for (const v of ['1.12', '0.66', '1.42', '3.26', '5.47']) expect(chem).toContain(v);
    expect(M.MATERIALS.si.gap).toBe(1.12);
    expect(M.MATERIALS.ge.gap).toBe(0.66);
    expect(M.MATERIALS.gaas.gap).toBe(1.42);
    expect(M.MATERIALS.sic.gap).toBe(3.26);
    expect(M.MATERIALS.diamant.gap).toBe(5.47);
    expect(M.MATERIALS.quarz.gap).toBe(9);
  });
  it('ordnet ein: Metall, Halbleiter, Isolator', () => {
    expect(M.MATERIALS.cu.metal).toBe('half');
    expect(M.MATERIALS.mg.metal).toBe('overlap');
    for (const id of ['ge', 'si', 'gaas', 'sic'] as const) expect(M.classify(M.MATERIALS[id].gap)).toBe('semiconductor');
    for (const id of ['diamant', 'quarz'] as const) expect(M.classify(M.MATERIALS[id].gap)).toBe('insulator');
    expect(M.materialId('unsinn')).toBe('si');
  });
});

describe('Fermi-Verteilung', () => {
  it('ist bei E_F genau 1/2 und bei 0 K eine Stufe', () => {
    for (const T of [1, 300, 1000]) expect(M.fermi(0, T)).toBe(0.5);
    expect(M.fermi(-0.1, 0)).toBe(1);
    expect(M.fermi(0.1, 0)).toBe(0);
    expect(M.fermi(0, 0)).toBe(0.5);
  });
  it('hat den Lehrbuchwert 0,126 bei +0,05 eV und 300 K', () => {
    expect(M.fermi(0.05, 300)).toBeCloseTo(1 / (Math.exp(0.05 / (K_SI * 300)) + 1), 10);
    expect(M.fermi(0.05, 300)).toBeCloseTo(0.126, 3);
  });
  it('ist punktsymmetrisch und überläuft nicht', () => {
    for (let e = -0.4; e <= 0.4; e += 0.05) expect(M.fermi(e, 300) + M.fermi(-e, 300)).toBeCloseTo(1, 12);
    expect(M.fermi(100, 1)).toBe(0);
    expect(M.fermi(-100, 1)).toBe(1);
  });
});

describe('Eigenleitung', () => {
  /** Literaturwerte bei 300 K, Größenordnung (Sze / Streetman, gerundet). */
  it('trifft die Größenordnungen der Lehrbücher', () => {
    expect(M.intrinsicDensity(M.MATERIALS.si, 300)).toBeGreaterThan(5e9);
    expect(M.intrinsicDensity(M.MATERIALS.si, 300)).toBeLessThan(1.6e10);
    expect(M.intrinsicDensity(M.MATERIALS.ge, 300)).toBeCloseTo(2.26e13, -11);
    expect(M.intrinsicDensity(M.MATERIALS.gaas, 300) / 2.1e6).toBeCloseTo(1, 1);
  });
  it('folgt exp(−E_g/(2kT)) mit T^1,5 (unabhängig nachgerechnet)', () => {
    const m = M.MATERIALS.si;
    const ratio = M.intrinsicDensity(m, 600) / M.intrinsicDensity(m, 300);
    const want = 2 ** 1.5 * Math.exp((m.gap / (2 * K_SI)) * (1 / 300 - 1 / 600));
    expect(ratio / want).toBeCloseTo(1, 6);
    expect(ratio).toBeGreaterThan(1.3e5);
    expect(ratio).toBeLessThan(1.5e5);
  });
  it('wächst mit T, ist bei 0 K null und bei Metallen nicht definiert', () => {
    for (const id of ['ge', 'si', 'gaas', 'sic', 'diamant'] as const) {
      let last = 0;
      for (let T = 100; T <= 1000; T += 50) {
        const n = M.intrinsicDensity(M.MATERIALS[id], T);
        expect(n).toBeGreaterThan(last);
        last = n;
      }
      expect(M.intrinsicDensity(M.MATERIALS[id], 0)).toBe(0);
    }
    expect(Number.isNaN(M.intrinsicDensity(M.MATERIALS.cu, 300))).toBe(true);
  });
  it('verschiebt das Fermi-Niveau nur wenig aus der Mitte', () => {
    expect(M.fermiShift(M.MATERIALS.si, 300) * 1000).toBeCloseTo(-12.8, 1);
    expect(M.fermiShift(M.MATERIALS.gaas, 300) * 1000).toBeCloseTo(34.9, 1);
    for (const id of ['ge', 'si', 'gaas'] as const) expect(Math.abs(M.fermiShift(M.MATERIALS[id], 300))).toBeLessThan(M.MATERIALS[id].gap / 4);
  });
  it('zeichnet 0 bis 14 Paare', () => {
    expect(M.drawnPairs(0)).toBe(0);
    for (const n of [1, 1e6, 1e10, 1e15, 1e22]) {
      expect(M.drawnPairs(n)).toBeGreaterThanOrEqual(0);
      expect(M.drawnPairs(n)).toBeLessThanOrEqual(14);
    }
  });
});

describe('Widerstand', () => {
  it('steigt beim Metall linear und fällt beim Halbleiter', () => {
    expect(M.metalRatio(300)).toBe(1);
    expect(M.metalRatio(400)).toBeCloseTo(1.39, 9);
    expect(M.semiRatio(1.12, 300)).toBeCloseTo(1, 12);
    expect(M.semiRatio(1.12, 350)).toBeCloseTo(0.0453, 4);
    for (let T = 210; T <= 600; T += 30) {
      expect(M.metalRatio(T)).toBeGreaterThan(M.metalRatio(T - 10));
      expect(M.semiRatio(0.66, T)).toBeLessThan(M.semiRatio(0.66, T - 10));
    }
  });
  it('hat die Pt100-Werte der Norm IEC 60751', () => {
    expect(M.pt100(0)).toBe(100);
    expect(M.pt100(100)).toBeCloseTo(138.51, 1);
    expect(M.pt100(200)).toBeCloseTo(175.86, 1);
  });
  it('hat einen NTC mit 10 kΩ bei 25 °C und B = 3950 K', () => {
    expect(M.ntc(25)).toBeCloseTo(10000, 6);
    expect(M.ntc(100)).toBeCloseTo(10000 * Math.exp(3950 * (1 / 373.15 - 1 / 298.15)), 6);
    expect(M.ntc(0)).toBeGreaterThan(30000);
    expect(M.NTC_GAP).toBeCloseTo(0.681, 3);
  });
  it('rechnet aus dem Widerstandsverhältnis die Lücke zurück', () => {
    for (const gap of [0.66, 1.12, 1.42]) {
      const r = Math.exp((gap / (2 * M.K_B)) * (1 / 300 - 1 / 350));
      expect(M.gapFromRatio(r, 300, 350)).toBeCloseTo(gap, 9);
    }
  });
});

describe('Licht', () => {
  it('rechnet die Grenzwellenlängen', () => {
    expect(M.cutoffNm(1.12)).toBeCloseTo(1107, 0);
    expect(M.cutoffNm(0.66)).toBeCloseTo(1878.5, 0);
    expect(M.cutoffNm(1.42)).toBeCloseTo(873.1, 0);
    expect(M.cutoffNm(5.47)).toBeCloseTo(226.7, 0);
  });
  it('absorbiert genau unterhalb der Grenze', () => {
    for (const gap of [0.66, 1.12, 2.42, 5.47]) {
      const l = M.cutoffNm(gap);
      expect(M.absorbs(gap, l - 1)).toBe(true);
      expect(M.absorbs(gap, l + 1)).toBe(false);
    }
  });
  it('nennt das Aussehen reiner Kristalle', () => {
    expect(M.appearance(1.12)).toBe('opaque');
    expect(M.appearance(5.47)).toBe('clear');
    expect(M.appearance(2.42)).toBe('yellow');
  });
  it('gibt jeder LED eine Farbe passend zur Lücke', () => {
    for (const l of M.LEDS) {
      const nm = M.cutoffNm(l.gap);
      if (l.id === 'ir') expect(nm).toBeGreaterThan(M.VIS_MAX);
      else if (l.id === 'uv') expect(nm).toBeLessThan(M.VIS_MIN);
      else {
        expect(nm).toBeGreaterThan(M.VIS_MIN);
        expect(nm).toBeLessThan(M.VIS_MAX);
      }
    }
    expect(M.lightStuff('si').direct).toBe(false);
  });
});

describe('Supraleitung', () => {
  it('kennt die Sprungtemperaturen als Literaturwerte', () => {
    expect(M.SUPERS.al.tc).toBeCloseTo(1.18, 2);
    expect(M.SUPERS.hg.tc).toBeCloseTo(4.15, 2);
    expect(M.SUPERS.pb.tc).toBeCloseTo(7.2, 1);
    expect(M.SUPERS.nb.tc).toBeCloseTo(9.25, 2);
    expect(M.SUPERS.ybco.tc).toBe(92);
    expect(M.SUPERS.cu.tc).toBe(0);
  });
  it('setzt den Widerstand unter T_c auf genau null', () => {
    for (const s of Object.values(M.SUPERS)) {
      if (!s.tc) continue;
      expect(M.resistanceRel(s, s.tc - 0.01)).toBe(0);
      expect(M.resistanceRel(s, s.tc + 1)).toBeGreaterThan(0);
    }
    expect(M.resistanceRel(M.SUPERS.cu, 0.5)).toBeGreaterThan(0);
  });
  it('wählt das Kühlmittel passend zur Sprungtemperatur', () => {
    expect(M.coolant(92)).toBe('n2');
    expect(M.coolant(7.2)).toBe('he');
    expect(M.coolant(1.18)).toBe('hepump');
    expect(M.coolant(0)).toBe('none');
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  it('erzeugt 999 gültige Aufgaben in zwölf Arten auf zwei Niveaus', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of all) {
      expect(t.level).toBe(t.kind < 6 ? 'basic' : 'advanced');
      for (const l of ['de', 'en'] as const) {
        expect(t.question[l].length).toBeGreaterThan(10);
        expect(t.solution[l].length).toBeGreaterThan(5);
        expect(t.question[l]).not.toMatch(/undefined|NaN|\^/);
        expect(t.solution[l]).not.toMatch(/undefined|NaN|\^/);
      }
      if (t.options) {
        expect(t.options).toHaveLength(4);
        expect(new Set(t.options.map((o) => o.de)).size).toBe(4);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(4);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(4);
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(t.answer).toBeGreaterThan(0);
      }
    }
  });
  it('nimmt die richtige Lösung an und eine falsche nicht', () => {
    for (const t of all) {
      const right = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `Aufgabe ${t.n}`).toBe('ok');
      const wrong = t.options ? String(((t.answer + 1) % 4) + 1) : String(t.answer * 2 + 1);
      expect(checkTask(t, wrong), `Aufgabe ${t.n}`).toBe('wrong');
      expect(checkTask(t, 'abc')).toBe('invalid');
    }
  });
  it('ist aus der Nummer reproduzierbar und fängt kaputte Nummern ab', () => {
    expect(makeTask(17)).toEqual(makeTask(17));
    expect(taskNumber(-5)).toBe(1);
    expect(taskNumber(5000)).toBe(999);
    expect(taskNumber('x')).toBe(1);
    expect(taskNumber(undefined)).toBe(1);
  });
  it('rechnet Zahlenlösungen unabhängig nach', () => {
    for (const t of all.filter((x) => x.kind === 3)) {
      const gap = Number(t.question.en.match(/gap of (\d+\.\d+) eV/)![1]);
      expect(t.answer / (HC_SI / gap)).toBeCloseTo(1, 2);
    }
    for (const t of all.filter((x) => x.kind === 11)) {
      const [, r0, temp] = t.question.en.match(/of (\d+) Ω at 300 K. How large is it at (\d+) K/)!;
      expect(t.answer / (Number(r0) * (1 + 0.0039 * (Number(temp) - 300)))).toBeCloseTo(1, 2);
    }
    for (const t of all.filter((x) => x.kind === 6)) {
      const [, temp, dE] = t.question.en.match(/At T = (\d+) K.*E − E_F = (−?\d+\.\d+) eV/)!;
      const want = 1 / (Math.exp(Number(dE!.replace('−', '-')) / (K_SI * Number(temp))) + 1);
      expect(Math.abs(t.answer - want)).toBeLessThan(0.001);
    }
  });
  it('liest Zahlen mit Komma, Punkt und Minus', () => {
    expect(parseNumber('1,5')).toBe(1.5);
    expect(parseNumber(' −2.25 ')).toBe(-2.25);
    expect(parseNumber('1e3')).toBeNull();
    expect(parseNumber('')).toBeNull();
  });
});

describe('Beispiele, Texte und Bilder', () => {
  type Param = { key: string; type: string; options: readonly { value: string }[]; min: number; max: number; visibleIf?: (v: never) => boolean };
  const params = new Map<string, Param>((def.params as unknown as Param[]).map((p) => [p.key, p]));
  it('hat mindestens 12 Beispiele, deren Werte alle ankommen', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const preset of PRESETS) {
      const values = preset.values as Record<string, string | number | boolean>;
      for (const [key, value] of Object.entries(values)) {
        const p = params.get(key)!;
        expect(p, `${preset.id}.${key}`).toBeDefined();
        if (p.type === 'choice') expect(p.options.map((o) => o.value), `${preset.id}.${key}`).toContain(value);
        if (p.type === 'number') {
          expect(value as number).toBeGreaterThanOrEqual(p.min);
          expect(value as number).toBeLessThanOrEqual(p.max);
        }
        if (p.visibleIf) expect(p.visibleIf({ ...values } as never), `${preset.id}.${key} unsichtbar`).toBe(true);
      }
    }
  });
  it('hat in beiden Sprachen dieselben Textschlüssel', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });
  it('hat für jedes Foto eine Bildunterschrift und höchstens 11 fehlende Dateien', () => {
    for (const key of Object.keys(IMAGES)) expect(Object.keys(STRINGS.de)).toContain(`c_${key}`);
    const missing = Object.values(IMAGES).filter((f) => !existsSync(`src/assets/sims/baendermodell/${f}`));
    expect(missing.length).toBeLessThanOrEqual(11);
    expect(Object.keys(IMAGES).length - missing.length).toBeGreaterThanOrEqual(10);
  });
  it('führt in den Aufgabenlinks des Lernmaterials _hide=1', () => {
    for (const lang of ['de', 'en']) {
      const md = readFileSync(`src/content/simulations/${lang}/baendermodell.md`, 'utf8');
      const links = md.match(/\[(Aufgabe laden|Load task)\]\(([^)]*)\)/g)!;
      expect(links).toHaveLength(7);
      for (const l of links) expect(l).toContain('_hide=1');
      for (const l of md.match(/\]\(\?[^)]*\)/g)!) {
        const q = new URLSearchParams(l.slice(3, -1));
        for (const [key, value] of q) {
          if (key.startsWith('_')) continue;
          const p = params.get(key)!;
          expect(p, `${lang} ${l}`).toBeDefined();
          if (p.type === 'choice') expect(p.options.map((o) => o.value), l).toContain(value);
          if (p.type === 'number') {
            expect(Number(value), l).toBeGreaterThanOrEqual(p.min);
            expect(Number(value), l).toBeLessThanOrEqual(p.max);
          }
        }
      }
    }
  });
});
