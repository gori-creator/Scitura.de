import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  ampHoursPerKg,
  avogadroFromFaraday,
  CATHODE_START,
  charge,
  coulometerReading,
  currentEfficiency,
  deviationPercent,
  electronMoles,
  energyPerKg,
  evaluateRun,
  F_REFERENCE,
  faradayFromMeasurement,
  faradayFromSlope,
  gasMolarVolume,
  H2_HHV_KWH_PER_KG,
  layerMass,
  layerThickness,
  NA_REFERENCE,
  noise,
  originSlope,
  particles,
  processByKey,
  PROCESSES,
  product,
  productMass,
  productMoles,
  productVolume,
  PRODUCTS,
  roundTo,
  SERIES_CHOICES,
  SERIES_RUNS,
  SERIES_SETS,
  seriesResults,
  slopePerCoulomb,
  solve,
  type CalcInput,
} from '../src/simulations/chemie/faraday/model';
import {
  amountText,
  calcLines,
  coulometerLines,
  law1Lines,
  law2Lines,
  massText,
  molText,
  platingLines,
  sig,
  tableRow,
  techLines,
  timeText,
  type PanelContext,
} from '../src/simulations/chemie/faraday/panels';
import { scaleStep } from '../src/simulations/chemie/faraday/apparatus';
import { ionPhase, lensLayers } from '../src/simulations/chemie/faraday/lens';
import def, { _internal } from '../src/simulations/chemie/faraday/index';
import type { PanelLine } from '../src/simulations/chemie/faraday/util';

const theme = {
  bg: '#fff',
  text: '#111',
  muted: '#666',
  grid: '#ddd',
  axis: '#333',
  font: 'sans-serif',
  dark: false,
  series: ['#1', '#2', '#3', '#4', '#5', '#6'],
} as unknown as PanelContext['theme'];
const pc = (lang: 'de' | 'en', advanced = false): PanelContext => ({ theme, lang, advanced });
const allText = (lines: PanelLine[]) => lines.map((l) => `${l.label ?? ''} ${l.text}`).join('\n');
const shownText = (lines: PanelLine[]) => lines.filter((l) => !l.hidden).map((l) => `${l.label ?? ''} ${l.text}`).join('\n');

describe('Grundgrößen: Ladung, Elektronen, Produkte', () => {
  it('Produkte haben plausible Wertigkeiten und molare Massen aus dem Kern', () => {
    expect(PRODUCTS.length).toBe(10);
    expect(product('cu').z).toBe(2);
    expect(product('ag').z).toBe(1);
    expect(product('au').z).toBe(3);
    expect(product('al').z).toBe(3);
    expect(product('o2').z).toBe(4);
    expect(product('cu').M).toBeCloseTo(63.546, 2);
    expect(product('ag').M).toBeCloseTo(107.87, 1);
    expect(product('h2').M).toBeCloseTo(2.016, 2);
    expect(product('cl2').M).toBeCloseTo(70.9, 1);
    expect(product('ni').density).toBeCloseTo(8.9, 1);
    for (const q of PRODUCTS) {
      expect(q.gas, q.key).toBe(q.density === null);
      expect(q.equation).toContain('e⁻');
    }
    expect(product('o2').side).toBe('anode');
    expect(product('cl2').side).toBe('anode');
  });

  it('Prüfwert 1: 0,50 A · 1200 s = 600 C → 6,219 mmol e⁻, 0,1976 g Cu', () => {
    const Q = charge(0.5, 1200);
    expect(Q).toBe(600);
    expect(electronMoles(Q) * 1000).toBeCloseTo(6.219, 3);
    expect(productMoles(product('cu'), Q) * 1000).toBeCloseTo(3.109, 3);
    expect(productMass(product('cu'), Q)).toBeCloseTo(0.1976, 4);
  });

  it('Prüfwert 2: 600 C → 0,6708 g Silber', () => {
    expect(productMass(product('ag'), 600)).toBeCloseTo(0.6708, 4);
  });

  it('Prüfwert 3: 600 C → 74,8 mL H₂ und 37,4 mL O₂ (20 °C), 69,7 mL H₂ bei 0 °C', () => {
    expect(gasMolarVolume()).toBeCloseTo(24.055, 2);
    expect(productVolume(product('h2'), 600)).toBeCloseTo(74.8, 1);
    expect(productVolume(product('o2'), 600)).toBeCloseTo(37.4, 1);
    expect(productVolume(product('h2'), 600, 1, 273.15)).toBeCloseTo(69.7, 1);
    // Verhältnis immer 2 : 1
    expect(productVolume(product('h2'), 1234) / productVolume(product('o2'), 1234)).toBeCloseTo(2, 10);
  });

  it('Stromausbeute verringert die Menge proportional', () => {
    expect(productMass(product('ni'), 1000, 0.8)).toBeCloseTo(0.8 * productMass(product('ni'), 1000), 12);
    expect(currentEfficiency(0.8, 1)).toBeCloseTo(0.8, 12);
    expect(currentEfficiency(1, 0)).toBe(0);
  });

  it('Steigung m/Q bzw. V/Q und Teilchenzahl', () => {
    expect(slopePerCoulomb(product('cu'))).toBeCloseTo(63.546 / (2 * F_REFERENCE), 8);
    expect(slopePerCoulomb(product('h2'))).toBeCloseTo(0.1247, 3);
    expect(particles(1)).toBeCloseTo(NA_REFERENCE, -15);
  });
});

describe('Faraday-Konstante aus Messungen', () => {
  it('Prüfwert 4: Δm = 0,197 g bei 0,5 A und 1200 s → F ≈ 96 770 C/mol, N_A ≈ 6,04 · 10²³', () => {
    const F = faradayFromMeasurement(0.5, 1200, 0.197, 63.546, 2)!;
    expect(F).toBeCloseTo(96770, -1);
    expect(avogadroFromFaraday(F) / 1e23).toBeCloseTo(6.04, 2);
    expect(deviationPercent(F, F_REFERENCE)).toBeCloseTo(0.3, 1);
    expect(faradayFromMeasurement(0.5, 1200, 0, 63.546, 2)).toBeNull();
  });

  it('Ausgleichsgerade durch den Ursprung', () => {
    expect(originSlope([])).toBeNull();
    expect(originSlope([{ x: 100, y: 2 }, { x: 200, y: 4 }])).toBeCloseTo(0.02, 12);
    const pts = SERIES_RUNS.map((r) => ({ x: r.I * r.t, y: productMass(product('cu'), r.I * r.t) }));
    const k = originSlope(pts)!;
    expect(faradayFromSlope(k, product('cu').M, 2)).toBeCloseTo(F_REFERENCE, 3);
  });

  it('Messreihe enthält gleiche Ladung mit verschiedener Stromstärke', () => {
    const Qs = SERIES_RUNS.map((r) => r.I * r.t);
    expect(Qs.filter((q) => q === 600).length).toBeGreaterThanOrEqual(2);
    expect(new Set(SERIES_RUNS.map((r) => r.I)).size).toBeGreaterThanOrEqual(4);
  });

  it('Coulometer ohne Messabweichung trifft F bis auf die Rundung der Waage', () => {
    const m1 = coulometerReading(CATHODE_START, 0.5, 1200, 1, false);
    expect(m1).toBeCloseTo(CATHODE_START + 0.198, 3);
    const ev = evaluateRun({ I: 0.5, t: 1200, m0: CATHODE_START, m1 })!;
    expect(ev.Q).toBe(600);
    expect(ev.dm).toBeCloseTo(0.198, 3);
    expect(Math.abs(ev.dev!)).toBeLessThan(0.5);
    expect(ev.NA! / 1e23).toBeCloseTo(6.0, 0);
  });

  it('Messabweichungen bleiben klein und wiederholbar', () => {
    for (let run = 1; run <= 30; run++) {
      const a = coulometerReading(CATHODE_START, 1, 1200, run, true);
      expect(coulometerReading(CATHODE_START, 1, 1200, run, true)).toBe(a);
      const ev = evaluateRun({ I: 1, t: 1200, m0: CATHODE_START, m1: a });
      expect(Math.abs(ev.dev!), `run ${run}`).toBeLessThan(3);
      // Waage zeigt Milligramm
      expect(roundTo(a, 3)).toBe(a);
    }
    for (let i = 0; i < 50; i++) {
      expect(noise(i)).toBeGreaterThanOrEqual(-1);
      expect(noise(i)).toBeLessThanOrEqual(1);
    }
  });

  it('kein Strom, keine Massenzunahme, kein F', () => {
    const ev = evaluateRun({ I: 0.5, t: 0, m0: 20, m1: 20 });
    expect(ev.F).toBeNull();
    expect(ev.NA).toBeNull();
  });
});

describe('Zweites Gesetz: Zellen in Reihe', () => {
  it('Prüfwert 5: 1000 C → Ag 1,118 g, Cu 0,3293 g, Ni 0,3042 g, Au 0,6805 g; n · z gleich', () => {
    const res = seriesResults(['ag', 'cu', 'ni', 'au'], 1000);
    const m = Object.fromEntries(res.map((r) => [r.p.key, r.amount]));
    expect(m.ag).toBeCloseTo(1.118, 3);
    expect(m.cu).toBeCloseTo(0.3293, 4);
    expect(m.ni).toBeCloseTo(0.3042, 4);
    expect(m.au).toBeCloseTo(0.6805, 4);
    for (const r of res) expect(r.nz * 1000).toBeCloseTo(10.36, 2);
  });

  it('Massen verhalten sich wie M/z', () => {
    const [ag, cu] = seriesResults(['ag', 'cu'], 777);
    expect(ag!.amount / cu!.amount).toBeCloseTo(product('ag').M / 1 / (product('cu').M / 2), 10);
  });

  it('Gaszelle gibt Volumen in mL', () => {
    const [cu, h2] = seriesResults(['cu', 'h2'], 600);
    expect(cu!.amount).toBeCloseTo(0.1976, 4);
    expect(h2!.amount).toBeCloseTo(74.8, 1);
    expect(h2!.n).toBeCloseTo(cu!.n, 12);
  });

  it('Sätze bestehen aus wählbaren Zellen', () => {
    for (const [k, set] of Object.entries(SERIES_SETS)) {
      expect(set.length, k).toBeGreaterThanOrEqual(2);
      for (const key of set) expect(SERIES_CHOICES).toContain(key);
    }
  });
});

describe('Rechnen und Galvanik', () => {
  const x = (key: string, o: Partial<CalcInput> = {}): CalcInput => ({ p: product(key), I: 1, t: 600, amount: 1, efficiency: 1, ...o });

  it('Prüfwert 6: 1 g Kupfer bei 2 A → 1518 s', () => {
    const r = solve('time', x('cu', { I: 2, amount: 1 }));
    expect(r.t).toBeCloseTo(1518.5, 0);
    expect(r.Q).toBeCloseTo(3036.7, 0);
  });

  it('Prüfwert 7: 1 Ah → 449 mL Wasserstoff', () => {
    const r = solve('amount', x('h2', { I: 1, t: 3600 }));
    expect(r.Q).toBe(3600);
    expect(r.amount).toBeCloseTo(448.7, 0);
  });

  it('Stromstärke aus Menge und Zeit; Kreisprobe', () => {
    const r = solve('current', x('ag', { amount: 2, t: 1800 }));
    const back = solve('amount', x('ag', { I: r.I, t: 1800 }));
    expect(back.amount).toBeCloseTo(2, 10);
    expect(solve('time', x('cu', { I: 0 })).t).toBe(Infinity);
  });

  it('Stromausbeute: mehr Ladung für dieselbe Menge', () => {
    const a = solve('time', x('zn', { amount: 1, I: 1 }));
    const b = solve('time', x('zn', { amount: 1, I: 1, efficiency: 0.9 }));
    expect(b.t / a.t).toBeCloseTo(1 / 0.9, 10);
  });

  it('Prüfwert 8: 10 µm Nickel auf 50 cm² → 0,4454 g, 1541 s bei 1 A und 95 %', () => {
    const m = layerMass(product('ni'), 50, 10);
    expect(m).toBeCloseTo(0.4454, 3);
    expect(layerThickness(product('ni'), 50, m)).toBeCloseTo(10, 10);
    const r = solve('time', x('ni', { amount: m, I: 1, efficiency: 0.95 }));
    expect(r.t).toBeCloseTo(1541, -1);
    expect(layerThickness(product('h2'), 50, 1)).toBe(0);
  });
});

describe('Technik: Energiebedarf', () => {
  it('Prüfwerte 9–11: Aluminium 13,6, Wasserstoff 50,5, Chlor 2,39 kWh/kg', () => {
    expect(energyPerKg(product('al'), 4.2, 0.92)).toBeCloseTo(13.6, 1);
    expect(energyPerKg(product('h2'), 1.9, 1)).toBeCloseTo(50.5, 1);
    expect(energyPerKg(product('cl2'), 3.0, 0.95)).toBeCloseTo(2.39, 2);
    expect((H2_HHV_KWH_PER_KG / energyPerKg(product('h2'), 1.9, 1)) * 100).toBeCloseTo(78, 0);
    expect(energyPerKg(product('al'), 4.2, 0)).toBe(Infinity);
  });

  it('Ah je kg und Verfahren', () => {
    expect(ampHoursPerKg(product('al'), 1)).toBeCloseTo(2980, 0);
    expect(PROCESSES.map((q) => q.key)).toEqual(['al', 'cl2', 'h2', 'cu', 'zn']);
    for (const q of PROCESSES) {
      expect(q.U).toBeGreaterThanOrEqual(q.Urange[0]);
      expect(q.U).toBeLessThanOrEqual(q.Urange[1]);
      if (q.Umin !== null) expect(q.Umin).toBeLessThan(q.U);
      expect(q.efficiency).toBeGreaterThan(0.5);
      expect(q.efficiency).toBeLessThanOrEqual(1);
    }
    expect(processByKey('xyz').key).toBe('al');
  });
});

describe('Texte und Rechenwege', () => {
  it('Zahlen lesbar mit Dezimalkomma', () => {
    expect(sig(0.19762, 'de')).toBe('0,198');
    expect(sig(96485, 'de', 5)).toBe('96\u202f485');
    expect(sig(1518.5, 'en', 4)).toBe('1519');
    expect(timeText(30, 'de')).toBe('30,0 s');
    expect(timeText(1518.5, 'de')).toContain('25,3 min');
    expect(timeText(10000, 'en')).toContain('2.78 h');
    expect(massText(0.05, 'de')).toBe('50,0 mg');
    expect(massText(0.1976, 'de')).toBe('0,1976 g');
    expect(molText(0.006219, 'de')).toBe('6,22 mmol');
    expect(amountText(product('h2'), 74.8, 'de')).toBe('74,8 mL');
  });

  it('Coulometer: Schritte bis F, N_A nur vertieft, Ergebnis versteckbar', () => {
    const s = { I: 0.5, t: 1200, m0: 24.873, m1: 25.07, running: false };
    const basic = allText(coulometerLines(pc('de'), s, false));
    expect(basic).toContain('Q = I · t = 600');
    expect(basic).toContain('Δm = 0,197 g');
    expect(basic).toContain('96\u202f771');
    expect(basic).not.toContain('N_A');
    expect(allText(coulometerLines(pc('de', true), s, false))).toContain('N_A');
    const hidden = coulometerLines(pc('de'), s, true);
    expect(shownText(hidden)).not.toContain('96\u202f771');
    const before = allText(coulometerLines(pc('en'), { ...s, m1: null }, false));
    expect(before).toContain('Weigh cathode');
  });

  it('Messtabelle: eine Zeile mit F', () => {
    const row = tableRow({ I: 0.5, t: 1200, m0: 24.873, m1: 25.07 }, 'de');
    expect(row).toEqual(['0,50', '1200', '600', '0,197', '96\u202f771']);
  });

  it('Erstes Gesetz: Masse oder Volumen, F aus der Steigung', () => {
    const k = slopePerCoulomb(product('cu'));
    const t = allText(law1Lines(pc('de'), product('cu'), k, 5, false));
    expect(t).toContain('m ~ Q');
    expect(t).toContain('96\u202f485');
    const gas = allText(law1Lines(pc('en'), product('h2'), null, 0, false));
    expect(gas).toContain('V ∝ Q');
    expect(gas).toContain('at least two');
  });

  it('Zweites Gesetz: n · z in jeder Zeile gleich', () => {
    const t = allText(law2Lines(pc('de'), seriesResults(['ag', 'cu', 'au'], 1000), 1000, false));
    expect(t.match(/n · z = 10,4 mmol/g)!.length).toBe(3);
    expect(t).toContain('M/z');
  });

  it('Rechnen: Rechenweg vorwärts und rückwärts', () => {
    const inp: CalcInput = { p: product('cu'), I: 2, t: 1200, amount: 1, efficiency: 1 };
    const fwd = allText(calcLines(pc('de'), 'amount', inp, solve('amount', inp), false));
    expect(fwd).toContain('Q = I · t = 2400 C');
    expect(fwd).toContain('m = n · M');
    const back = allText(calcLines(pc('de'), 'time', inp, solve('time', inp), false));
    expect(back).toContain('n = m / M');
    expect(back).toContain('25,3 min');
    const cur = allText(calcLines(pc('en'), 'current', inp, solve('current', inp), false));
    expect(cur).toContain('I = Q / t');
    const eta = allText(calcLines(pc('de'), 'time', { ...inp, efficiency: 0.9 }, solve('time', { ...inp, efficiency: 0.9 }), false));
    expect(eta).toContain('η = 90 %');
  });

  it('Galvanik und Technik: Rechenwege', () => {
    const g = allText(platingLines(pc('de', true), product('ni'), 50, 10, 1, 0.95, false));
    expect(g).toContain('0,4454 g');
    expect(g).toContain('25,7 min');
    const al = allText(techLines(pc('de', true), processByKey('al'), 4.2, 0.92, false));
    expect(al).toContain('13,6 kWh/kg');
    expect(al).toContain('Recycling');
    const h2 = allText(techLines(pc('en', true), processByKey('h2'), 1.9, 1, false));
    expect(h2).toContain('78 %');
    const cu = allText(techLines(pc('de', true), processByKey('cu'), 0.3, 0.95, false));
    expect(cu).toContain('Gegenrichtung');
  });
});

describe('Aufgabenmodus', () => {
  it('Teilgleichung, zweites Gesetz und Recycling-Anteil bleiben verdeckt', () => {
    const inp: CalcInput = { p: product('cu'), I: 2, t: 1200, amount: 1, efficiency: 1 };
    const calc = calcLines(pc('de'), 'amount', inp, solve('amount', inp), true, true);
    expect(calc[0]!.text).toContain('z = ?');
    expect(calc[0]!.text).not.toContain('e⁻');
    const law = law2Lines(pc('de'), seriesResults(['ag', 'cu', 'au'], 1000), 1000, true, true);
    expect(law[law.length - 1]!.hidden).toBe(true);
    const al = techLines(pc('de', true), processByKey('al'), 4.2, 0.92, true, true);
    expect(al.find((l) => l.label === 'Recycling')!.hidden).toBe(true);
  });
});

describe('Zeichenhilfen', () => {
  it('Skala der Messrohre: fünf bis zehn beschriftete Striche', () => {
    for (const cap of [50, 100, 200, 300, 500, 1000]) {
      const n = cap / scaleStep(cap);
      expect(n, String(cap)).toBeGreaterThanOrEqual(5);
      expect(n, String(cap)).toBeLessThanOrEqual(10);
    }
  });

  it('Lupe: Lagen wachsen mit der Masse, Ionen wandern zyklisch', () => {
    expect(lensLayers(0)).toBe(0);
    expect(lensLayers(0.34)).toBe(1);
    expect(lensLayers(1)).toBe(3);
    expect(lensLayers(5)).toBe(3);
    for (let i = 0; i < 10; i++) {
      const ph = ionPhase(3.7, i, 0.18);
      expect(ph).toBeGreaterThanOrEqual(0);
      expect(ph).toBeLessThan(1);
    }
  });
});

describe('Definition und Lernmaterial', () => {
  const keys = new Set<string>(def.params.map((p) => p.key));

  it('fünf Ansichten, mindestens acht Beispiele, nur bekannte Schlüssel', () => {
    const mode = def.params.find((p) => p.key === 'mode') as unknown as { options: readonly { value: string }[] };
    expect(mode.options.map((o) => o.value)).toEqual(['coulometer', 'gesetz1', 'gesetz2', 'rechnen', 'technik']);
    expect(def.presets!.length).toBeGreaterThanOrEqual(8);
    for (const p of def.presets!) for (const k of Object.keys(p.values)) expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
    for (const k of keys) expect(k.startsWith('_')).toBe(false);
  });

  it('Beispiele nennen gültige Produkte, Verfahren und Sätze', () => {
    for (const p of def.presets!) {
      const v = p.values as Record<string, unknown>;
      if (typeof v.prod === 'string') expect(_internal.CALC_PRODUCTS.map((c) => c.value)).toContain(v.prod);
      if (typeof v.proc === 'string') expect(PROCESSES.map((q) => q.key)).toContain(v.proc);
      if (typeof v.set === 'string') expect(Object.keys(SERIES_SETS)).toContain(v.set);
    }
    for (const k of Object.keys(SERIES_SETS)) expect(_internal.SET_LABELS[k]).toBeDefined();
    for (const q of PROCESSES) expect(_internal.PROCESS_SHORT[q.key]).toBeDefined();
  });

  it('Links im Lernmaterial (DE und EN) benutzen nur bekannte Schlüssel und sind gleich', () => {
    const links = (lang: string) => {
      const md = readFileSync(`src/content/simulations/${lang}/faraday.md`, 'utf8');
      return [...md.matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);
    };
    const de = links('de');
    const en = links('en');
    expect(de.length).toBeGreaterThanOrEqual(20);
    expect(en).toEqual(de);
    for (const q of de) {
      for (const part of q.split('&')) {
        const k = part.split('=')[0]!;
        if (k === '_hide') continue;
        expect(keys.has(k), `${q}: ${k}`).toBe(true);
      }
    }
  });

  it('zwölf Aufgaben, die Hälfte auf erhöhtem Niveau', () => {
    const de = readFileSync('src/content/simulations/de/faraday.md', 'utf8');
    const en = readFileSync('src/content/simulations/en/faraday.md', 'utf8');
    expect(de.match(/^### Aufgabe \d+/gm)!.length).toBe(12);
    expect(en.match(/^### Task \d+/gm)!.length).toBe(12);
    expect(de.match(/erhöhtes Niveau\)/g)!.length).toBe(6);
  });
});
