import { describe, expect, it } from 'vitest';
import {
  additiveMix,
  airMass,
  checkTask,
  colorName,
  coneFromMix,
  coneResponse,
  dropAngle,
  filterPasses,
  LIGHTS,
  makeTask,
  objectColor,
  objectColorUnder,
  prismDeviation,
  rainbowAngle,
  REFLECT,
  refractiveIndex,
  spectralName,
  subtractiveMix,
  sunAndSky,
  transmission,
  waterIndex,
  bandOf,
  deviationDeg,
  filterRgb,
  filterStack,
  KINDS,
  matchMix,
  MAX_TASK,
  mixSpectrum,
  opticalDepth,
  rayleighRatio,
  SPECTRAL_ROWS,
  spectralWord,
  wavelengthToRgb,
} from '../src/simulations/physik/farben/model';

describe('Farben', () => {
  it('Blau wird stärker gebrochen als Rot (Dispersion)', () => {
    expect(refractiveIndex(400)).toBeGreaterThan(refractiveIndex(700));
    const apex = (60 * Math.PI) / 180;
    const a = (50 * Math.PI) / 180;
    const dBlue = prismDeviation(refractiveIndex(400), apex, a);
    const dRed = prismDeviation(refractiveIndex(700), apex, a);
    expect(dBlue).toBeGreaterThan(dRed);
    // Ablenkung bei n ≈ 1,51 und 60° um 38–40°
    expect((dRed * 180) / Math.PI).toBeGreaterThan(36);
    expect((dBlue * 180) / Math.PI).toBeLessThan(44);
  });

  it('additive Mischung: Rot + Grün = Gelb, alle drei = Weiß', () => {
    expect(colorName(additiveMix(1, 1, 0))).toBe('yellow');
    expect(colorName(additiveMix(1, 0, 1))).toBe('magenta');
    expect(colorName(additiveMix(0, 1, 1))).toBe('cyan');
    expect(colorName(additiveMix(1, 1, 1))).toBe('white');
    expect(colorName(additiveMix(0, 0, 0))).toBe('black');
    expect(colorName(additiveMix(1, 0.5, 0))).toBe('orange');
  });

  it('subtraktive Mischung: Cyan + Gelb = Grün, alle drei = Schwarz', () => {
    expect(colorName(subtractiveMix(1, 0, 1))).toBe('green');
    expect(colorName(subtractiveMix(0, 1, 1))).toBe('red');
    expect(colorName(subtractiveMix(1, 1, 0))).toBe('blue');
    expect(colorName(subtractiveMix(1, 1, 1))).toBe('black');
    expect(colorName(subtractiveMix(0, 0, 0))).toBe('white');
  });

  it('Filter lassen nur ihre Farbe durch', () => {
    expect(filterPasses('red', 650)).toBe(true);
    expect(filterPasses('red', 450)).toBe(false);
    expect(filterPasses('yellow', 530)).toBe(true);
    expect(filterPasses('yellow', 450)).toBe(false);
    expect(filterPasses('cyan', 650)).toBe(false);
  });
});

describe('Körperfarben', () => {
  it('ein roter Apfel ist im grünen Licht schwarz, im roten Licht rot', () => {
    expect(colorName(objectColor(LIGHTS.green, REFLECT.apple))).toBe('black');
    expect(colorName(objectColor(LIGHTS.red, REFLECT.apple))).toBe('red');
    expect(colorName(objectColor(LIGHTS.white, REFLECT.leaf))).toBe('green');
    expect(colorName(objectColor(LIGHTS.blue, REFLECT.paper))).toBe('blue');
    expect(colorName(objectColor(LIGHTS.white, REFLECT.coal))).toBe('black');
    // Natriumdampflicht ist fast einfarbig: grünes Blatt und roter Apfel sehen gelblich aus, Kohle schwarz
    expect(colorName(objectColorUnder('sodium', REFLECT.leaf))).toBe('yellow');
    expect(colorName(objectColorUnder('sodium', REFLECT.apple))).toBe('yellow');
    expect(colorName(objectColorUnder('sodium', REFLECT.coal))).toBe('black');
    expect(objectColorUnder('sodium', REFLECT.leaf)[0]).toBeLessThan(objectColorUnder('sodium', REFLECT.paper)[0]);
    expect(objectColorUnder('red', REFLECT.apple)).toEqual(objectColor(LIGHTS.red, REFLECT.apple));
  });
});

describe('Farbensehen', () => {
  it('Zapfen: L am empfindlichsten bei langen, S bei kurzen Wellenlängen', () => {
    expect(coneResponse(564)[0]).toBeCloseTo(1, 12);
    expect(coneResponse(420)[2]).toBeCloseTo(1, 12);
    expect(coneResponse(650)[0]).toBeGreaterThan(coneResponse(650)[1]);
    expect(coneResponse(450)[2]).toBeGreaterThan(coneResponse(450)[0]);
  });

  it('Gelb 580 nm und eine Rot-Grün-Mischung reizen die Zapfen ähnlich (Metamerie)', () => {
    const y = coneResponse(580);
    const m = coneFromMix(1, 0.6, 0);
    const ratio = (c: readonly number[]) => c[0]! / c[1]!;
    expect(Math.abs(ratio(y) - ratio(m))).toBeLessThan(0.35);
    expect(m[2]).toBeLessThan(0.05);
  });

  it('Farbbereiche der Wellenlängen', () => {
    expect(spectralName(450)).toBe('cyan');
    expect(spectralName(530)).toBe('green');
    expect(spectralName(650)).toBe('red');
    expect(spectralName(300)).toBe('uv');
    expect(spectralName(900)).toBe('ir');
  });
});

describe('Übung Farben', () => {
  it('jede Aufgabe ist mit ihrer Antwort richtig, mit einer falschen nicht', () => {
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, String(t.answer + 1))).toBe(false);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
      }
    }
    expect(checkTask(makeTask(1), 'gelb')).toBeNull();
  });
});

describe('Regenbogen und Himmelsfarben', () => {
  it('Regenbogenwinkel: Rot etwa 42°, Blau etwa 40,5°, Rot außen', () => {
    expect(rainbowAngle(680)).toBeGreaterThan(41.8);
    expect(rainbowAngle(680)).toBeLessThan(42.6);
    expect(rainbowAngle(440)).toBeGreaterThan(40);
    expect(rainbowAngle(440)).toBeLessThan(41.2);
    expect(rainbowAngle(680)).toBeGreaterThan(rainbowAngle(440));
  });
  it('der Regenbogenwinkel ist der größte Rückstreuwinkel', () => {
    const n = waterIndex(600);
    const max = rainbowAngle(600);
    for (let b = 0.05; b < 1; b += 0.05) expect(dropAngle(b, n)).toBeLessThanOrEqual(max + 1e-9);
  });
  it('tiefe Sonne: längerer Weg, weniger Blau, rötere Sonne', () => {
    expect(airMass(90)).toBeCloseTo(1, 2);
    expect(airMass(5)).toBeGreaterThan(8);
    expect(transmission(450, airMass(2))).toBeLessThan(transmission(450, airMass(60)));
    expect(transmission(650, airMass(2))).toBeGreaterThan(transmission(450, airMass(2)));
    const hi = sunAndSky(60);
    const lo = sunAndSky(2);
    expect(lo.sun[2]).toBeLessThan(hi.sun[2]);
    expect(hi.sky[2]).toBe(1);
  });
});

/* ------------------------------------------------------------------ */
/* Unabhängige Nachrechnungen der angezeigten Werte                    */
/* ------------------------------------------------------------------ */

const DEG = Math.PI / 180;

/** Brechungsgesetz Schritt für Schritt: unabhängig von prismDeviation. */
function deviationByHand(n: number, apexDeg: number, incidenceDeg: number): number {
  const inside1 = Math.asin(Math.sin(incidenceDeg * DEG) / n);
  const inside2 = apexDeg * DEG - inside1;
  const out = Math.asin(n * Math.sin(inside2));
  return (incidenceDeg * DEG - inside1 + (out - inside2)) / DEG;
}

describe('Prisma: Brechzahl und Ablenkung', () => {
  it('Cauchy-Formel von Hand: n(410) und n(660)', () => {
    expect(refractiveIndex(410)).toBeCloseTo(1.5046 + 4200 / 168100, 12);
    expect(refractiveIndex(410)).toBeCloseTo(1.52958, 4);
    expect(refractiveIndex(660)).toBeCloseTo(1.51424, 4);
  });
  it('Ablenkung stimmt mit dem schrittweise gerechneten Brechungsgesetz überein', () => {
    for (const { nm } of SPECTRAL_ROWS) expect(deviationDeg(nm)).toBeCloseTo(deviationByHand(1.5046 + 4200 / (nm * nm), 60, 50), 9);
  });
  it('Rot am wenigsten, Violett am stärksten: in der Tabellenreihenfolge streng wachsend', () => {
    const d = SPECTRAL_ROWS.map((r) => deviationDeg(r.nm));
    for (let i = 1; i < d.length; i++) expect(d[i]!).toBeGreaterThan(d[i - 1]!);
    expect(SPECTRAL_ROWS[0]!.id).toBe('red');
    expect(SPECTRAL_ROWS.at(-1)!.id).toBe('violet');
  });
  it('die Ablenkung liegt im Bereich des Diagramms (37° bis 41°)', () => {
    for (let l = 400; l <= 700; l += 5) {
      expect(deviationDeg(l)).toBeGreaterThan(37);
      expect(deviationDeg(l)).toBeLessThan(41);
    }
  });
});

describe('Filter, Mischung und Spektren', () => {
  it('Bereiche der idealen Filter: Rot ab 600 nm, Blau unter 495 nm', () => {
    expect([bandOf(650), bandOf(600), bandOf(599), bandOf(495), bandOf(494)]).toEqual([0, 0, 1, 1, 2]);
  });
  it('filterStack entspricht für jede Kombination dem Produkt der Einzelfilter', () => {
    const single = [
      (l: number) => (filterPasses('cyan', l) ? 1 : 0),
      (l: number) => (filterPasses('magenta', l) ? 1 : 0),
      (l: number) => (filterPasses('yellow', l) ? 1 : 0),
    ];
    for (let mask = 0; mask < 8; mask++) {
      const k = [mask & 1, (mask >> 1) & 1, (mask >> 2) & 1] as const;
      for (let l = 400; l <= 700; l += 7) {
        const product = single.reduce((p, f, i) => p * (k[i] ? f(l) : 1), 1);
        expect(filterStack(l, k[0], k[1], k[2])).toBe(product);
      }
    }
  });
  it('Filter schwächen nur: kein Bereich wird durch einen weiteren Filter heller', () => {
    for (let c = 0; c <= 1; c += 0.5)
      for (let m = 0; m <= 1; m += 0.5)
        for (let l = 400; l <= 700; l += 20) expect(filterStack(l, c, m, 0.5)).toBeLessThanOrEqual(filterStack(l, c, m, 0));
  });
  it('filterRgb der Grundfarben', () => {
    expect(filterRgb('red')).toEqual([1, 0, 0]);
    expect(filterRgb('yellow')).toEqual([1, 1, 0]);
    expect(filterRgb('none')).toEqual([1, 1, 1]);
  });
  it('Spektrum des Mischlichts: Gipfel bei den Grundfarben, additiv', () => {
    expect(mixSpectrum(610, 1, 0, 0)).toBeCloseTo(1, 6);
    expect(mixSpectrum(545, 0, 0.5, 0)).toBeCloseTo(0.5, 6);
    expect(mixSpectrum(580, 1, 1, 0)).toBeCloseTo(mixSpectrum(580, 1, 0, 0) + mixSpectrum(580, 0, 1, 0), 12);
    expect(mixSpectrum(580, 0, 0, 0)).toBe(0);
  });
  it('die Bildschirm-Mischung für 580 nm reizt die Zapfen fast gleich und braucht kein Blau', () => {
    const mx = matchMix(580);
    const a = coneResponse(580);
    const b = coneFromMix(mx[0], mx[1], mx[2]);
    for (let i = 0; i < 3; i++) expect(Math.abs(a[i]! - b[i]!)).toBeLessThan(0.05);
    expect(mx[2]).toBe(0);
  });
});

describe('Farbwörter', () => {
  it('Richtwerte für die Anzeige', () => {
    expect([410, 460, 490, 530, 580, 600, 650].map(spectralWord)).toEqual(['violet', 'blue', 'cyan', 'green', 'yellow', 'orange', 'red']);
  });
  it('wavelengthToRgb: Grundtöne', () => {
    const [r, g, b] = wavelengthToRgb(650);
    expect(r).toBeGreaterThan(200);
    expect(g + b).toBe(0);
    expect(wavelengthToRgb(460)[2]).toBe(255);
  });
});

describe('Streuung und Durchlass', () => {
  it('Rayleigh: (650/450)^4 ≈ 4,35 und (700/400)^4 ≈ 9,38', () => {
    expect(rayleighRatio(450, 650)).toBeCloseTo((650 * 650 * 650 * 650) / (450 * 450 * 450 * 450), 10);
    expect(rayleighRatio(450, 650)).toBeCloseTo(4.35, 2);
    expect(rayleighRatio(400, 700)).toBeCloseTo(9.38, 2);
  });
  it('transmission = e^(−τ·m) mit τ = 0,1 bei 550 nm', () => {
    expect(opticalDepth(550)).toBeCloseTo(0.1, 12);
    expect(transmission(550, 1)).toBeCloseTo(Math.exp(-0.1), 12);
    expect(transmission(450, 3)).toBeCloseTo(Math.exp(-3 * opticalDepth(450)), 12);
  });
  it('bei Sonnenhöhe 2° kommt von Blau viel weniger an als von Rot', () => {
    const m = airMass(2);
    expect(transmission(450, m)).toBeLessThan(0.05);
    expect(transmission(650, m)).toBeGreaterThan(0.3);
  });
});

describe('Übungsaufgaben (alle Nummern)', () => {
  const tasks = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));

  it('zwölf Aufgabenarten, sechs je Niveau', () => {
    expect(new Set(KINDS).size).toBe(12);
    const first = tasks.slice(0, 12);
    expect(new Set(first.map((t) => t.kind)).size).toBe(12);
    expect(first.filter((t) => t.level === 'basic')).toHaveLength(6);
  });

  it('die Antwort wird angenommen, auch mit Dezimalkomma; eine andere nicht', () => {
    for (const t of tasks) {
      const s = String(t.answer);
      expect(checkTask(t, s), `${t.text.de} ${s}`).toBe(true);
      expect(checkTask(t, s.replace('.', ',')), t.text.de).toBe(true);
      expect(checkTask(t, String(t.answer + 1)), t.text.de).toBe(false);
      expect(t.answer).toBeGreaterThanOrEqual(0);
      expect(String(t.answer).length).toBeLessThanOrEqual(8);
    }
  });

  it('Auswahlen sind eindeutig, die Antwort liegt im Bereich', () => {
    for (const t of tasks) {
      if (!t.choices) continue;
      expect(new Set(t.choices.map((c) => c.de)).size, t.text.de).toBe(t.choices.length);
      expect(new Set(t.choices.map((c) => c.en)).size, t.text.en).toBe(t.choices.length);
      expect(t.answer).toBeGreaterThanOrEqual(1);
      expect(t.answer).toBeLessThanOrEqual(t.choices.length);
    }
  });

  it('gleiche Nummer, gleiche Aufgabe; Texte zweisprachig', () => {
    for (const n of [1, 77, 500, 999]) expect(makeTask(n)).toEqual(makeTask(n));
    for (const t of tasks) {
      for (const l of ['de', 'en'] as const) {
        expect(t.text[l].length).toBeGreaterThan(15);
        expect(t.solution[l].length).toBeGreaterThan(15);
      }
      expect(t.photos.length).toBeGreaterThan(0);
      expect(t.photos.length).toBeLessThanOrEqual(2);
    }
  });

  const right = (t: (typeof tasks)[number]) => t.choices![t.answer - 1]!.de;

  it('Mischaufgaben unabhängig nachgerechnet', () => {
    const colorDe: Record<string, readonly [number, number, number]> = { Rot: [1, 0, 0], Grün: [0, 1, 0], Blau: [0, 0, 1] };
    const resultDe: Record<string, string> = { '110': 'Gelb', '101': 'Magenta', '011': 'Cyan' };
    for (const t of tasks.filter((x) => x.kind === 'add')) {
      const names = /Scheinwerfer, (\S+) und (\S+),/.exec(t.text.de)!.slice(1);
      const sum = [0, 1, 2].map((i) => names.reduce((s, n) => s + colorDe[n]![i]!, 0)).join('');
      expect(right(t), t.text.de).toBe(resultDe[sum]);
    }
  });

  it('Filteraufgaben: gleiche Farbe kommt durch, sonst Schwarz', () => {
    for (const t of tasks.filter((x) => x.kind === 'filter')) {
      const m = /^(\S+)es Licht fällt auf einen (\S+)filter/.exec(t.text.de)!;
      expect(right(t)).toBe(m[1] === m[2] ? m[1] : 'Schwarz');
    }
  });

  it('Regenbogen: außen Rot, innen Violett, Sonne im Rücken', () => {
    for (const t of tasks.filter((x) => x.kind === 'rainbow')) {
      if (t.text.de.includes('außen')) expect(right(t)).toBe('Rot');
      else if (t.text.de.includes('innen')) expect(right(t)).toBe('Violett');
      else expect(right(t)).toBe(t.text.de.includes('Morgen') ? 'nach Westen' : 'nach Osten');
    }
  });

  it('Streuung, Ablenkung und gestapelte Filter unabhängig gerechnet', () => {
    for (const t of tasks) {
      if (t.kind === 'scatter') {
        const [l, s] = [...t.text.de.matchAll(/(\d{3}) nm/g)].map((m) => Number(m[1]));
        expect(t.answer).toBeCloseTo((l! / s!) ** 4, 1);
      }
      if (t.kind === 'angle') {
        const apex = Number(t.text.de.match(/γ\s=\s(\d+)°/)![1]);
        const n = Number(t.text.de.match(/n\s=\s(\d,\d{3})/)![1]!.replace(',', '.'));
        expect(n).toBeGreaterThan(1.5);
        expect(n).toBeLessThan(1.54);
        expect(Math.abs(t.answer - (n - 1) * apex)).toBeLessThanOrEqual(0.05 + 1e-9);
      }
      if (t.kind === 'stack') {
        const [a, b] = [...t.text.de.matchAll(/(\d+) %/g)].map((m) => Number(m[1]));
        expect(t.answer).toBeCloseTo((a! / 100) * (b! / 100) * 100, 9);
      }
    }
  });

  it('Körperfarben: Ergebnis aus Licht mal Rückstrahlung', () => {
    for (const t of tasks.filter((x) => x.kind === 'object')) {
      const s = t.sketch as { type: 'object'; object: 'apple'; light: [number, number, number] };
      const seen = s.light.map((l, i) => l * REFLECT[s.object][i]!);
      const max = Math.max(...seen);
      if (max < 0.12) expect(right(t)).toBe('Schwarz');
      else expect(right(t)).not.toBe('Schwarz');
    }
  });
});
