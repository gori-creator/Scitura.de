import { describe, expect, it } from 'vitest';
import {
  amplitudeFactor,
  angleForShare,
  glasses,
  GREY,
  IDEAL,
  lcdTwist,
  REAL,
  reflectedDegree,
  slitPass,
  stages,
  brewster,
  chain,
  cinemaEye,
  criticalAngle,
  fresnel,
  glareThroughSunglasses,
  lcdBrightness,
  malus,
  refractionAngle,
  SEGMENTS,
  SKY_PMAX,
  skyPolarization,
  skyThroughFilter,
  wavelengthRatio,
} from '../src/simulations/physik/polarisation/model';
import { checkTask, KINDS, makeTask, numText } from '../src/simulations/physik/polarisation/tasks';
import { PRESETS } from '../src/simulations/physik/polarisation/presets';
import { STRINGS } from '../src/simulations/physik/polarisation/strings';
import { IMAGES } from '../src/simulations/physik/polarisation/tiles';
import simulation from '../src/simulations/physik/polarisation';

describe('Polarisation', () => {
  it('Gesetz von Malus', () => {
    expect(malus(0)).toBeCloseTo(1, 12);
    expect(malus(60)).toBeCloseTo(0.25, 12);
    expect(malus(90)).toBeCloseTo(0, 12);
    expect(malus(180)).toBeCloseTo(1, 12);
  });

  it('ein Filter halbiert unpolarisiertes Licht', () => {
    expect(chain([30])).toBeCloseTo(0.5, 12);
  });

  it('gekreuzte Filter sperren, ein drittes dazwischen lässt wieder Licht durch', () => {
    expect(chain([0, 90])).toBeCloseTo(0, 12);
    expect(chain([0, 45, 90])).toBeCloseTo(0.125, 12);
  });
});

describe('Brechung im Wellenmodell', () => {
  it('Brechungsgesetz sin α / sin β = n', () => {
    const b = refractionAngle(30, 1.5)!;
    expect(Math.sin((30 * Math.PI) / 180) / Math.sin((b * Math.PI) / 180)).toBeCloseTo(1.5, 10);
    expect(refractionAngle(0, 1.33)).toBeCloseTo(0, 12);
  });

  it('Totalreflexion ab dem Grenzwinkel', () => {
    const g = criticalAngle(1 / 1.5)!;
    expect(g).toBeCloseTo(41.81, 2);
    expect(refractionAngle(g - 1, 1 / 1.5)).not.toBeNull();
    expect(refractionAngle(g + 1, 1 / 1.5)).toBeNull();
    expect(criticalAngle(1.5)).toBeNull();
  });

  it('im langsameren Stoff ist die Wellenlänge kürzer', () => {
    expect(wavelengthRatio(1.5)).toBeCloseTo(2 / 3, 12);
  });
});

describe('Reflexion und Brewster-Winkel', () => {
  it('bei senkrechtem Einfall sind s und p gleich', () => {
    const f = fresnel(0, 1.5);
    expect(f.rs).toBeCloseTo(0.04, 6);
    expect(f.rp).toBeCloseTo(0.04, 6);
  });
  it('beim Brewster-Winkel verschwindet der p-Anteil', () => {
    for (const n of [1.33, 1.5, 2.42]) {
      const b = brewster(n);
      expect(Math.tan((b * Math.PI) / 180)).toBeCloseTo(n, 9);
      expect(fresnel(b, n).rp).toBeLessThan(1e-12);
      expect(glareThroughSunglasses(b, n)).toBeLessThan(1e-9);
    }
    expect(brewster(1.33)).toBeCloseTo(53.1, 1);
  });
  it('streifender Einfall spiegelt fast alles', () => {
    const f = fresnel(89, 1.5);
    expect(f.rs).toBeGreaterThan(0.9);
    expect(f.rp).toBeGreaterThan(0.8);
  });
});

describe('LCD', () => {
  it('ohne Spannung hell, mit voller Spannung dunkel', () => {
    expect(lcdBrightness(0)).toBeCloseTo(0.5, 9);
    expect(lcdBrightness(1)).toBeCloseTo(0, 9);
    expect(lcdBrightness(0.5)).toBeCloseTo(0.25, 9);
  });
  it('jede Ziffer hat gültige Segmente', () => {
    for (let d = 0; d <= 9; d++) expect(SEGMENTS[d]).toMatch(/^[a-g]+$/);
    expect(SEGMENTS[8]).toHaveLength(7);
  });
});

describe('Übung', () => {
  it('ist reproduzierbar und wechselt die Aufgabenarten', () => {
    expect(makeTask(4)).toEqual(makeTask(4));
    expect(new Set(Array.from({ length: 16 }, (_, i) => makeTask(i + 1).kind)).size).toBe(12);
  });
  it('erkennt die hinterlegte Antwort', () => {
    for (let i = 1; i <= 120; i++) {
      const t = makeTask(i);
      const v = t.tol === 0 ? String(t.answer) : String(Math.round(t.answer * 10) / 10).replace('.', ',');
      expect(checkTask(t, v)).toBe(true);
      expect(checkTask(t, String(t.answer + 9))).toBe(false);
      if (t.choices) expect(t.answer).toBeLessThanOrEqual(t.choices.length);
    }
    expect(checkTask(makeTask(1), 'x')).toBeNull();
    expect(checkTask(makeTask(1), `${Math.round(makeTask(1).answer)} %`)).toBe(true);
  });
  it('Texte: deutsch mit Komma, englisch mit Punkt', () => {
    for (let i = 1; i <= 120; i++) {
      const t = makeTask(i);
      expect(t.text.en + t.solution.en).not.toMatch(/\d,\d/);
      expect(t.text.de + t.solution.de).not.toMatch(/\d\.\d/);
    }
  });
});

describe('Himmelslicht und 3D-Kino', () => {
  it('Himmel ist 90° neben der Sonne am stärksten polarisiert', () => {
    expect(skyPolarization(90)).toBeCloseTo(SKY_PMAX, 9);
    expect(skyPolarization(0)).toBeCloseTo(0, 9);
    expect(skyPolarization(180)).toBeCloseTo(0, 9);
    expect(skyPolarization(60)).toBeLessThan(skyPolarization(90));
  });
  it('Polfilter: dunkelste Stellung lässt (1 − P)/2 durch, unpolarisiert die Hälfte', () => {
    expect(skyThroughFilter(0.75, 90)).toBeCloseTo(0.125, 9);
    expect(skyThroughFilter(0.75, 0)).toBeCloseTo(0.875, 9);
    expect(skyThroughFilter(0, 37)).toBeCloseTo(0.5, 9);
  });
  it('3D-Kino: Geisterbild wächst mit der Kopfneigung', () => {
    expect(cinemaEye(0).ghost).toBeCloseTo(0, 9);
    expect(cinemaEye(30).ghost).toBeCloseTo(0.25, 9);
    expect(cinemaEye(-30).ghost).toBeCloseTo(0.25, 9);
    expect(cinemaEye(45).own).toBeCloseTo(0.5, 9);
  });
  it('neue Übungsarten sind lösbar', () => {
    for (let n = 1; n <= 80; n++) {
      const t = makeTask(n);
      if (t.kind === 'sky' || t.kind === 'ghost') expect(checkTask(t, String(Math.round(t.answer * 10) / 10).replace('.', ','))).toBe(true);
    }
  });
});

/* Unabhängige Nachrechnungen: hier ohne die Funktionen aus model.ts. */
const rad = (d: number) => (d * Math.PI) / 180;

describe('Intensität und Amplitude', () => {
  it('die Amplitude ist die Wurzel der Intensität', () => {
    for (let d = 0; d <= 180; d += 7) expect(amplitudeFactor(d) ** 2).toBeCloseTo(malus(d), 12);
  });
  it('bei 45° bleibt die halbe Intensität, aber 70,7 % der Amplitude', () => {
    expect(amplitudeFactor(45)).toBeCloseTo(Math.SQRT1_2, 12);
    expect(malus(45)).toBeCloseTo(0.5, 12);
  });
  it('Winkel zum gewünschten Anteil', () => {
    expect(angleForShare(0.75)).toBeCloseTo(30, 10);
    expect(angleForShare(0.5)).toBeCloseTo(45, 10);
    expect(angleForShare(0.25)).toBeCloseTo(60, 10);
    expect(angleForShare(0.1)).toBeCloseTo(71.565, 2);
    expect(angleForShare(1)).toBeCloseTo(0, 10);
    expect(angleForShare(2)).toBeCloseTo(0, 10);
  });
});

describe('Filterkette mit Kohärenzmatrix', () => {
  it('ideale Filter geben dasselbe wie die Kette nach Malus', () => {
    for (const a of [[0], [0, 60], [20, 75, 110], [0, 90], [0, 45, 90], [10, 40, 70, 100]]) {
      expect(stages(a, IDEAL).at(-1)).toBeCloseTo(chain(a), 12);
      a.forEach((_, k) => expect(stages(a)[k]).toBeCloseTo(chain(a.slice(0, k + 1)), 12));
    }
  });
  it('reale Folie: ein Filter lässt (k1 + k2)/2 durch', () => {
    expect(stages([33], REAL)[0]).toBeCloseTo((0.8 + 0.002) / 2, 12);
  });
  it('reale Folien: parallel (k1² + k2²)/2, gekreuzt k1·k2', () => {
    expect(stages([20, 20], REAL)[1]).toBeCloseTo((0.8 ** 2 + 0.002 ** 2) / 2, 12);
    expect(stages([0, 90], REAL)[1]).toBeCloseTo(0.8 * 0.002, 12);
    expect(stages([0, 90], REAL)[1]).toBeGreaterThan(0);
  });
  it('reale Folien lassen nie mehr durch als davor', () => {
    for (let m = 0; m <= 180; m += 15) {
      const v = stages([0, m, 90], REAL);
      expect(v[1]!).toBeLessThanOrEqual(v[0]! + 1e-12);
      expect(v[2]!).toBeLessThanOrEqual(v[1]! + 1e-12);
    }
  });
  it('drittes Filter: höchstens bei 45° ein Achtel, unabhängig als sin²(2θ)/8', () => {
    for (let m = 0; m <= 180; m += 5) expect(chain([0, m, 90])).toBeCloseTo(Math.sin(rad(2 * m)) ** 2 / 8, 12);
  });
});

describe('Spalt und Welle', () => {
  it('Längswellen kommen immer durch, unpolarisierte zur Hälfte', () => {
    for (const a of [0, 30, 90, 150]) {
      expect(slitPass('laengs', a)).toBe(1);
      expect(slitPass('unpol', a)).toBe(0.5);
      expect(slitPass('quer', a)).toBeCloseTo(Math.cos(rad(a)) ** 2, 12);
    }
  });
});

describe('Fresnel unabhängig nachgerechnet', () => {
  it('Werte für Wasser bei 53° und Glas bei 30° (Lehrbuchformel mit Sinus und Tangens)', () => {
    for (const [a, n] of [[30, 1.5], [53, 1.33], [70, 2.42], [10, 1.33]] as const) {
      const b = Math.asin(Math.sin(rad(a)) / n);
      const rs = (Math.sin(rad(a) - b) / Math.sin(rad(a) + b)) ** 2;
      const rp = (Math.tan(rad(a) - b) / Math.tan(rad(a) + b)) ** 2;
      expect(fresnel(a, n).rs).toBeCloseTo(rs, 10);
      expect(fresnel(a, n).rp).toBeCloseTo(rp, 10);
    }
  });
  it('Polarisationsgrad der Spiegelung: 0 bei senkrechtem Einfall, 1 beim Brewster-Winkel', () => {
    expect(reflectedDegree(0, 1.5)).toBeCloseTo(0, 10);
    expect(reflectedDegree(brewster(1.5), 1.5)).toBeCloseTo(1, 10);
    expect(brewster(1.5)).toBeCloseTo(56.31, 2);
    expect(brewster(2.42)).toBeCloseTo(67.55, 2);
  });
});

describe('Brillenvergleich', () => {
  it('Grau schwächt Blendung und übriges Licht gleich, das Verhältnis bleibt 1', () => {
    for (const a of [20, 53, 80]) {
      const g = glasses('grau', a, 1.33);
      expect(g.glare / g.rest).toBeCloseTo(1, 12);
      expect(g.rest).toBe(GREY);
    }
  });
  it('das Polfilter senkt das Verhältnis, beim Brewster-Winkel auf 0', () => {
    for (const a of [20, 40, 70, 85]) {
      const g = glasses('pol', a, 1.33);
      expect(g.glare / g.rest).toBeLessThan(1);
    }
    expect(glasses('pol', brewster(1.33), 1.33).glare).toBeLessThan(1e-9);
  });
  it('Polfilter und Grau dunkeln unpolarisiertes Licht gleich stark ab (fairer Vergleich)', () => {
    expect(glasses('pol', 30, 1.33).rest).toBeCloseTo(glasses('grau', 30, 1.33).rest, 12);
    expect(glasses('none', 30, 1.33)).toEqual({ glare: 1, rest: 1 });
  });
});

describe('LCD', () => {
  it('die Drehung nimmt mit der Spannung ab, Helligkeit = sin²(Drehung)/2', () => {
    for (let u = 0; u <= 1; u += 0.1) {
      expect(lcdBrightness(u)).toBeCloseTo(Math.sin(rad(lcdTwist(u))) ** 2 / 2, 12);
    }
    expect(lcdTwist(-1)).toBe(90);
    expect(lcdTwist(2)).toBe(0);
  });
});

describe('Zwölf Aufgabenarten', () => {
  const many = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  it('zwölf Arten auf zwei Niveaus, abwechselnd', () => {
    expect(KINDS).toHaveLength(12);
    expect(new Set(KINDS).size).toBe(12);
    for (let n = 1; n <= 24; n++) expect(makeTask(n).level).toBe((n - 1) % 2 === 0 ? 'basic' : 'advanced');
  });
  it('jede Aufgabe 1–999 ist lösbar und hat vollständige Texte, Skizze und Fotos', () => {
    for (const t of many) {
      expect(checkTask(t, t.tol === 0 ? String(t.answer) : t.answer.toFixed(2))).toBe(true);
      expect(t.text.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(5);
      expect(t.photos.length).toBeGreaterThanOrEqual(1);
      expect(t.photos.length).toBeLessThanOrEqual(3);
      for (const k of t.photos) expect(IMAGES[k]).toBeTruthy();
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      } else {
        expect(t.answer).toBeGreaterThan(0);
        expect(t.unit).toBeTruthy();
      }
    }
  });
  it('Rechenaufgaben stimmen mit unabhängiger Rechnung überein', () => {
    for (const t of many) {
      const d = Number(t.text.de.match(/um (\d+)°/)?.[1]);
      if (t.kind === 'malus') expect(t.answer).toBeCloseTo(100 * Math.cos(rad(d)) ** 2, 8);
      if (t.kind === 'amplitude') expect(t.answer).toBeCloseTo(100 * Math.cos(rad(d)), 8);
      if (t.kind === 'angle') {
        const p = Number(t.text.de.match(/nur (\d+)/)![1]);
        expect(Math.cos(rad(t.answer)) ** 2).toBeCloseTo(p / 100, 8);
      }
      if (t.kind === 'chain') {
        const m = Number(t.text.de.match(/, (\d+)° und 90°/)![1]);
        expect(t.answer).toBeCloseTo(50 * Math.cos(rad(m)) ** 2 * Math.cos(rad(90 - m)) ** 2, 8);
      }
      if (t.kind === 'brewster') {
        const n = Number(t.text.en.match(/n\s=\s([\d.]+)/)![1]);
        expect(Math.tan(rad(t.answer))).toBeCloseTo(n, 8);
      }
      if (t.kind === 'sky') {
        const P = Number(t.text.de.match(/zu (\d+)/)![1]);
        expect(t.answer).toBeCloseTo((100 - P) / 2, 8);
      }
      if (t.kind === 'ghost') {
        const a = Number(t.text.de.match(/Kopf um (\d+)°/)![1]);
        expect(t.answer).toBeCloseTo(100 * Math.sin(rad(a)) ** 2, 8);
      }
      if (t.kind === 'glare') {
        const [rs, rp] = [...t.text.en.matchAll(/([\d.]+)\s% of the/g)].map((m) => Number(m[1]));
        expect(t.answer).toBeCloseTo((100 * rp!) / (rs! + rp!), 8);
      }
    }
  });
  it('Lösungstext nennt das Ergebnis', () => {
    for (const t of many) {
      if (t.choices) continue;
      const d = t.kind === 'malus' ? 0 : 1;
      expect(t.solution.de).toContain(numText(t.answer, 'de', d));
    }
  });
  it('keine Skizze verrät das Ergebnis', () => {
    for (const t of many) {
      if (t.kind === 'angle') expect(t.sketch).toMatchObject({ type: 'filters', unknownLast: true, angles: [0] });
      if (t.kind === 'brewster') expect(t.sketch).toEqual({ type: 'brewster' });
    }
  });
  it('unsinnige Nummern und Eingaben werden abgefangen', () => {
    for (const n of [0, -5, Number.NaN]) expect(makeTask(n)).toEqual(makeTask(1));
    for (const s of ['', 'abc', '-3', '1e5', '..', '5,5,5']) expect(checkTask(makeTask(1), s)).toBeNull();
  });
});

describe('Beispiele, Texte und Bilder', () => {
  const sim = simulation as unknown as { params: { key: string; type: string; options?: { value: string }[] }[] };
  it('alle früheren Parameter und Ansichten bleiben', () => {
    const keys = sim.params.map((p) => p.key);
    for (const k of ['mode', 'wt', 'wpol', 'wf', 'ra', 'stoff', 'brille', 'u', 'ziffer', 'hs', 'hon', 'hf', 'kt', 'kb', 'qn', 'qa', 'th1', 'mitte', 'th3', 'th2', 'alpha', 'n']) expect(keys).toContain(k);
    const modes = sim.params.find((p) => p.key === 'mode')!.options!.map((o) => o.value);
    expect(modes.sort()).toEqual(['himmel', 'huygens', 'kino', 'lcd', 'pol', 'spiegel', 'ueben', 'welle']);
  });
  it('mindestens zwölf Beispiele, jeder Wert gehört zu einem Parameter', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    for (const pr of PRESETS)
      for (const [k, v] of Object.entries(pr.values)) {
        const p = sim.params.find((x) => x.key === k);
        expect(p, `${pr.id}.${k}`).toBeDefined();
        if (p!.options) expect(p!.options!.map((o) => o.value)).toContain(v);
      }
    for (const id of ['malus', 'gekreuzt', 'drei', 'glas', 'total', 'seil', 'unpol', 'schall', 'see', 'brille', 'schaufenster', 'lcdAus', 'lcdAn', 'himmel', 'sonne', 'kino', 'kopf', 'quiz']) expect(PRESETS.map((p) => p.id)).toContain(id);
  });
  it('jedes Foto hat eine Bildunterschrift in beiden Sprachen', () => {
    for (const k of Object.keys(IMAGES)) {
      expect(STRINGS.de).toHaveProperty(`ph_${k}`);
      expect(STRINGS.en).toHaveProperty(`ph_${k}`);
    }
  });
  it('Platzhalter sind in beiden Sprachen gleich', () => {
    for (const [k, v] of Object.entries(STRINGS.de)) {
      const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
      expect(ph(STRINGS.en[k as keyof typeof STRINGS.en]), k).toBe(ph(v));
    }
  });
});
