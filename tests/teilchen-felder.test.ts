import { describe, expect, it } from 'vitest';
import {
  checkTask,
  cyclotron,
  deflection,
  E,
  fadenRadius,
  floatVoltage,
  hallVoltage,
  helix,
  HELMHOLTZ_K,
  makeTask,
  ME,
  millikanCharge,
  MP,
  SAMPLES,
  screenSpot,
  specificCharge,
  spectrometerRadius,
  speedAfter,
} from '../src/simulations/physik/teilchen-felder/model';
import {
  C,
  classicalError,
  cyclotronEnergy,
  cyclotronMaxEnergy,
  driftSpeed,
  dropletSeries,
  fadenSlope,
  filterFate,
  gammaOf,
  hallSign,
  isotopeGap,
  MA,
  PARTICLES,
  particleOf,
  screenDeflection,
  speedRelativistic,
  voltageForError,
  wienSpeed,
} from '../src/simulations/physik/teilchen-felder/model';
import { formatNumber } from '../src/sim-core';
import { num, power, q, sci, scaled, type Tv } from '../src/simulations/physik/teilchen-felder/common';
import { PRESETS } from '../src/simulations/physik/teilchen-felder/presets';
import { STRINGS } from '../src/simulations/physik/teilchen-felder/strings';
import { CIRCLES, DIRECTIONS, HALLS, KINDS, show } from '../src/simulations/physik/teilchen-felder/tasks';
import { gunMessage, gunSummary } from '../src/simulations/physik/teilchen-felder/scene-gun';
import { beamPath, deflectMessage, deflectSummary, PLATE_D } from '../src/simulations/physik/teilchen-felder/scene-deflect';
import { DROP_MASS, millikanMessage, millikanSummary, motion } from '../src/simulations/physik/teilchen-felder/scene-millikan';
import { cyclotronMessage, cyclotronSummary, DEE_R, halfTurn, spiral } from '../src/simulations/physik/teilchen-felder/scene-cyclotron';
import { carrierOf, hallSummary, hallValue } from '../src/simulations/physik/teilchen-felder/scene-hall';
import { spectroSummary, ionSpeed } from '../src/simulations/physik/teilchen-felder/scene-spectro';
import { helixMessage, helixOf, helixPoint, helixSummary } from '../src/simulations/physik/teilchen-felder/scene-helix';
import { fadenMessage, fadenSummary, hitsGlass } from '../src/simulations/physik/teilchen-felder/scene-faden';

describe('Teilchen in Feldern', () => {
  it('Elektron nach 1 kV: etwa 1,9 · 10⁷ m/s', () => {
    expect(speedAfter(1000)).toBeCloseTo(1.875e7, -5);
  });

  it('Ablenkung: doppelte Spannung, doppelte Ablenkung', () => {
    const v = speedAfter(1000);
    const a = deflection(100, 0.02, 0.05, v);
    const b = deflection(200, 0.02, 0.05, v);
    expect(b.yEnd / a.yEnd).toBeCloseTo(2, 10);
    // y = Ud l² / (4 d Ua) unabhängig von q/m
    expect(a.yEnd).toBeCloseTo((100 * 0.05 ** 2) / (4 * 0.02 * 1000), 10);
  });

  it('Millikan: Ladung als Vielfaches von e', () => {
    const U = floatVoltage(1e-6, 875, 3, 0.005);
    expect(millikanCharge(1e-6, 875, U, 0.005) / E).toBeCloseTo(3, 10);
  });

  it('Zyklotron: Frequenz unabhängig von der Geschwindigkeit', () => {
    const a = cyclotron(1, 1e6);
    const b = cyclotron(1, 2e6);
    expect(a.f).toBeCloseTo(b.f, 6);
    expect(b.r / a.r).toBeCloseTo(2, 10);
    expect(a.f).toBeCloseTo((E * 1) / (2 * Math.PI * MP), 3);
  });

  it('Hall-Spannung in Kupfer ist winzig', () => {
    // n ≈ 8,5 · 10²⁸ /m³, d = 0,1 mm, B = 1 T, I = 5 A
    expect(hallVoltage(1, 5, 8.5e28, 1e-4)).toBeCloseTo(3.67e-6, 7);
  });
});

describe('Massenspektrometer und Schraubenbahn', () => {
  it('schwerere Isotope fliegen weiter', () => {
    const v = 1e5;
    expect(spectrometerRadius(37, v, 0.5)).toBeGreaterThan(spectrometerRadius(35, v, 0.5));
    expect(spectrometerRadius(37, v, 0.5) / spectrometerRadius(35, v, 0.5)).toBeCloseTo(37 / 35, 9);
    // doppeltes Feld: halber Radius
    expect(spectrometerRadius(12, v, 1)).toBeCloseTo(spectrometerRadius(12, v, 0.5) / 2, 12);
  });
  it('Anteile jeder Probe ergeben zusammen etwa 100 %', () => {
    for (const smp of Object.values(SAMPLES)) {
      const sum = smp.isotopes.reduce((a, i) => a + i.share, 0);
      expect(sum).toBeGreaterThan(0.99);
      expect(sum).toBeLessThan(1.01);
    }
  });
  it('Schraubenbahn: senkrecht ein Kreis, parallel eine Gerade', () => {
    const perp = helix(1e7, 90, 1);
    expect(perp.pitch).toBeCloseTo(0, 12);
    expect(perp.r).toBeCloseTo((ME * 1e7) / (E * 1), 12);
    const par = helix(1e7, 0, 1);
    expect(par.r).toBeCloseTo(0, 12);
    expect(par.pitch).toBeCloseTo(1e7 * par.T, 9);
  });
});

describe('Übung', () => {
  it('ist reproduzierbar und wechselt die Aufgabenarten', () => {
    expect(makeTask(2)).toEqual(makeTask(2));
    expect(new Set(Array.from({ length: 16 }, (_, i) => makeTask(i + 1).kind)).size).toBe(12);
  });
  it('erkennt die hinterlegte Antwort', () => {
    for (let i = 1; i <= 120; i++) {
      const t = makeTask(i);
      const v = t.tol === 0 ? String(t.answer) : String(Math.round(t.answer * 1000) / 1000).replace('.', ',');
      expect(checkTask(t, v)).toBe(true);
      expect(checkTask(t, String(t.answer * 3 + 1))).toBe(false);
      if (t.choices) expect(t.answer).toBeLessThanOrEqual(t.choices.length);
    }
    expect(checkTask(makeTask(1), 'V')).toBeNull();
  });
  it('Texte: deutsch mit Komma, englisch mit Punkt', () => {
    for (let i = 1; i <= 120; i++) {
      const t = makeTask(i);
      expect(t.text.en + t.solution.en).not.toMatch(/\d,\d/);
      expect(t.text.de + t.solution.de).not.toMatch(/\d\.\d/);
    }
  });
});

describe('Fadenstrahlrohr und Oszilloskop', () => {
  it('aus U, B und r folgt wieder e/m', () => {
    const B = HELMHOLTZ_K * 1.5;
    const r = fadenRadius(200, B);
    expect(r).toBeGreaterThan(0.03);
    expect(r).toBeLessThan(0.06);
    expect(specificCharge(200, B, r)).toBeCloseTo(E / ME, -8);
    expect(HELMHOLTZ_K * 1000).toBeCloseTo(0.78, 2);
  });
  it('größere Spannung, größerer Kreis; stärkeres Feld, kleinerer Kreis', () => {
    expect(fadenRadius(300, 1e-3)).toBeGreaterThan(fadenRadius(200, 1e-3));
    expect(fadenRadius(200, 2e-3)).toBeCloseTo(fadenRadius(200, 1e-3) / 2, 12);
  });
  it('Leuchtfleck: Sägezahn läuft von links nach rechts, Lissajous 1:1 mit 90° ist ein Kreis', () => {
    expect(screenSpot(0, true, 1, 0, 1)[0]).toBeCloseTo(-1, 9);
    expect(screenSpot(0.5, true, 1, 0, 1)[0]).toBeCloseTo(0, 9);
    for (const t of [0.1, 0.37, 0.8]) {
      const [x, y] = screenSpot(t, false, 1, 90, 1);
      expect(x * x + y * y).toBeCloseTo(1, 9);
    }
  });
  it('neue Übungsarten haben eine gültige Antwort', () => {
    for (let n = 1; n <= 80; n++) {
      const t = makeTask(n);
      if (t.kind === 'em' || t.kind === 'circle') expect(checkTask(t, String(Math.round(t.answer * 1000) / 1000).replace('.', ','))).toBe(true);
    }
  });
});

/** Texte und Zahlen wie in der Simulation, ohne Zeichenfläche. */
const tvFor = (lang: 'de' | 'en'): Tv => ({
  lang,
  fmt: {
    num: (x: number, decimals = 2) => formatNumber(x, lang, { decimals }),
    fixed: (x: number, decimals = 2) => formatNumber(x, lang, { decimals, fixed: true }),
    sig: (x: number, digits = 3) => formatNumber(x, lang, { decimals: Math.max(0, digits - 1 - Math.floor(Math.log10(Math.abs(x) || 1))) }),
  } as unknown as Tv['fmt'],
  tr: (key, vars = {}) => {
    let s = (STRINGS[lang] as Record<string, string>)[key] ?? key;
    for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  },
});
const de = tvFor('de');

describe('Grenze der klassischen Rechnung', () => {
  it('bei 5 kV sind Elektronen rund 14 % der Lichtgeschwindigkeit schnell', () => {
    expect(speedAfter(5000)).toBeCloseTo(4.19e7, -5);
    expect(speedAfter(5000) / C).toBeCloseTo(0.14, 2);
    expect(speedRelativistic(5000)).toBeLessThan(speedAfter(5000));
  });
  it('1 % Fehler etwa bei 6,8 kV', () => {
    const U = voltageForError(0.01);
    expect(U / 1000).toBeCloseTo(6.8, 1);
    expect(classicalError(U)).toBeCloseTo(0.01, 4);
    expect(classicalError(1000)).toBeLessThan(0.002);
  });
  it('relativistisch immer langsamer als das Licht', () => {
    for (const U of [1e3, 1e5, 1e6, 1e9]) expect(speedRelativistic(U)).toBeLessThan(C);
    expect(speedAfter(1e6)).toBeGreaterThan(C);
  });
  it('die Meldung wechselt an der Grenze', () => {
    expect(gunMessage(de, { U: 1000 } as never).tone).toBe('info');
    expect(gunMessage(de, { U: 10000 } as never).tone).toBe('no');
    expect(gunSummary(de, { U: 1000, hidden: true } as never)).toContain('?');
    expect(gunSummary(de, { U: 1000, hidden: false } as never)).not.toContain('?');
  });
});

describe('Ablenkung: Vorzeichen und Teilchenart', () => {
  it('Elektron zur positiven Platte, positive Teilchen zur negativen', () => {
    const e = screenDeflection(100, 0.02, 0.05, 0.15, 1000, PARTICLES.e.q);
    const p = screenDeflection(100, 0.02, 0.05, 0.15, 1000, PARTICLES.p.q);
    expect(e.atEnd).toBeGreaterThan(0);
    expect(p.atEnd).toBeCloseTo(-e.atEnd, 12);
    expect(e.atEnd * 1000).toBeCloseTo(3.125, 6);
    expect(e.atScreen * 1000).toBeCloseTo(21.875, 6);
    expect(screenDeflection(-100, 0.02, 0.05, 0.15, 1000, PARTICLES.e.q).atEnd).toBeCloseTo(-e.atEnd, 12);
  });
  it('Alphateilchen werden genauso weit abgelenkt wie Protonen', () => {
    expect(particleOf('a').m).toBeCloseTo(MA, 35);
    const a = beamPath({ Ub: 1000, Uy: 100, part: 'a' });
    const p = beamPath({ Ub: 1000, Uy: 100, part: 'p' });
    expect(a.atScreen).toBeCloseTo(p.atScreen, 12);
  });
  it('bei großer Ablenkung trifft der Strahl eine Platte', () => {
    const b = beamPath({ Ub: 100, Uy: 300, part: 'e' });
    expect(b.hit).toBe(true);
    expect(Math.abs(b.pts[b.pts.length - 1]![1])).toBeCloseTo(PLATE_D / 2, 12);
    expect(deflectMessage(de, { Ub: 100, Uy: 300, part: 'e' } as never).tone).toBe('no');
    expect(beamPath({ Ub: 1000, Uy: 100, part: 'e' }).hit).toBe(false);
  });
  it('verdeckt zeigt die Zusammenfassung keine Ablenkung', () => {
    expect(deflectSummary(de, { Ub: 1000, Uy: 100, part: 'e', hidden: true } as never)).toContain('?');
    expect(deflectSummary(de, { Ub: 1000, Uy: 100, part: 'e', hidden: false } as never)).toContain('3,13');
  });
});

describe('Millikan und Zyklotron', () => {
  it('die Messreihe liegt nahe an Vielfachen von e', () => {
    const list = dropletSeries(36);
    expect(list).toHaveLength(36);
    expect(dropletSeries(36)).toEqual(list);
    for (const d of list) {
      expect(Math.abs(d.q / E - d.n)).toBeLessThanOrEqual(0.2);
      expect(Math.round(d.q / E)).toBe(d.n);
    }
  });
  it('Schwebespannung und Bewegung passen zusammen', () => {
    const uf = floatVoltage(0.8e-6, 875, 3, 0.005);
    expect(uf).toBeCloseTo(192, 0);
    expect(motion({ n: 3, U: uf })).toBe('hover');
    expect(motion({ n: 3, U: uf + 20 })).toBe('up');
    expect(motion({ n: 3, U: uf - 20 })).toBe('down');
    expect(DROP_MASS).toBeCloseTo(1.877e-15, 17);
  });
  it('verdeckt verrät die Millikan-Meldung die Ladung nicht', () => {
    const uf = floatVoltage(0.8e-6, 875, 3, 0.005);
    expect(millikanMessage(de, { n: 3, U: uf, hidden: true } as never).text).not.toMatch(/4,81|3\s*e/);
    expect(millikanMessage(de, { n: 3, U: uf, hidden: false } as never).text).toContain('4,81');
    expect(millikanSummary(de, { n: 3, U: uf, hidden: true } as never)).not.toContain('192');
  });
  it('Frequenz, Energie und Zeit je halber Runde', () => {
    expect(cyclotron(1, 1e6).f / 1e6).toBeCloseTo(15.2, 1);
    expect(halfTurn(1) * 1e9).toBeCloseTo(32.8, 1);
    expect(halfTurn(2)).toBeCloseTo(halfTurn(1) / 2, 15);
    expect(cyclotronEnergy(10, 20e3) / E).toBeCloseTo(400e3, 3);
    expect(cyclotronMaxEnergy(1, DEE_R) / E / 1e6).toBeCloseTo(12, 0);
    expect(gammaOf(cyclotronMaxEnergy(2, DEE_R))).toBeGreaterThan(1.02);
    expect(cyclotronMessage(de, { B: 2 } as never).tone).toBe('no');
    expect(cyclotronMessage(de, { B: 0.5 } as never).tone).toBe('info');
    expect(cyclotronSummary(de, { B: 1, Uz: 20, turns: 10, hidden: true } as never)).toContain('?');
  });
  it('die Spiralbahn wird von innen nach außen größer und bleibt im Duanten', () => {
    const halves = spiral(0, 0, 100, 10, 8);
    expect(halves).toHaveLength(16);
    const reach = halves.map((h) => Math.max(...h.map(([x, y]) => Math.hypot(x, y))));
    expect(reach[reach.length - 1]!).toBeGreaterThan(reach[0]!);
    expect(reach[reach.length - 1]!).toBeLessThan(115);
  });
});

describe('Hall-Effekt, Filter und Spektrometer', () => {
  it('Vorzeichen: Elektronen oben Minus, Löcher oben Plus, Kupfer immer Elektronen', () => {
    expect(hallSign('n')).toBe(-1);
    expect(hallSign('p')).toBe(1);
    expect(carrierOf({ material: 'cu', carrier: 'p' })).toBe('n');
    expect(hallValue({ B: 1, I: 1, material: 'hl', carrier: 'n' })).toBeLessThan(0);
    expect(hallValue({ B: 1, I: 1, material: 'hl', carrier: 'p' })).toBeGreaterThan(0);
    expect(Math.abs(hallValue({ B: 1, I: 1, material: 'hl', carrier: 'n' }))).toBeCloseTo(0.624, 3);
  });
  it('Lorentzkraft gleicht im Gleichgewicht das Querfeld aus', () => {
    const n = 1e22;
    const b = 0.01;
    const d = 0.001;
    const vd = driftSpeed(1, n, b, d);
    expect(vd).toBeCloseTo(62.4, 1);
    expect(vd * 1 * b).toBeCloseTo(hallVoltage(1, 1, n, d), 9);
  });
  it('verdeckt ohne Zahl', () => {
    expect(hallSummary(de, { B: 1, I: 1, material: 'hl', carrier: 'n', hidden: true } as never)).toContain('?');
  });
  it('Wien-Filter: nur v = E/B₁ geht durch', () => {
    const v0 = wienSpeed(20000, 0.2);
    expect(v0).toBeCloseTo(1e5, 6);
    expect(filterFate(v0, v0)).toBe('pass');
    expect(filterFate(v0 * 1.2, v0)).toBe('mag');
    expect(filterFate(v0 * 0.8, v0)).toBe('el');
    expect(ionSpeed({ Ef: 20 })).toBeCloseTo(1e5, 6);
  });
  it('Chlor bei 0,5 T: 7,25 cm und 7,67 cm, Abstand 0,83 cm', () => {
    expect(spectrometerRadius(35, 1e5, 0.5) * 100).toBeCloseTo(7.26, 1);
    expect(spectrometerRadius(37, 1e5, 0.5) * 100).toBeCloseTo(7.67, 2);
    expect(isotopeGap(35, 37, 1e5, 0.5) * 100).toBeCloseTo(0.83, 2);
    expect(spectroSummary(de, { probe: 'chlor', Ef: 20, B: 0.5, hidden: true } as never)).toContain('?');
  });
});

describe('Schraubenbahn und Fadenstrahlrohr in den Ansichten', () => {
  it('bei 90° ist die Ganghöhe genau null, der Umlaufsinn hängt vom Vorzeichen ab', () => {
    expect(helixOf({ B: 1, al: 90, part: 'p' }).pitch).toBe(0);
    expect(helixPoint(Math.PI / 2, 1, 0, true)[2]).toBeCloseTo(1, 12);
    expect(helixPoint(Math.PI / 2, 1, 0, false)[2]).toBeCloseTo(-1, 12);
    expect(helixMessage(de, { al: 90 } as never).text).not.toBe(helixMessage(de, { al: 60 } as never).text);
    expect(helixSummary(de, { B: 1, al: 60, part: 'e', hidden: true } as never)).toContain('?');
  });
  it('r² über U ist eine Ursprungsgerade', () => {
    const B = HELMHOLTZ_K * 1.5;
    for (const U of [100, 200, 300]) expect(fadenRadius(U, B) ** 2).toBeCloseTo(fadenSlope(B) * U, 12);
  });
  it('zu schwaches Feld: Strahl trifft das Glas', () => {
    expect(hitsGlass({ U: 300, I: 0.8 })).toBe(true);
    expect(hitsGlass({ U: 200, I: 1.5 })).toBe(false);
    expect(fadenMessage(de, { U: 300, I: 0.8 } as never).tone).toBe('no');
    expect(fadenSummary(de, { U: 200, I: 1.5, hidden: true } as never)).toContain('?');
  });
});

describe('Zahlen, Texte und Beispiele', () => {
  it('Zahlenformate mit Komma, echtem Minus und Zehnerpotenzen', () => {
    expect(num(de, -3.125)).toBe('−3,13');
    expect(power(-19)).toBe('10⁻¹⁹');
    expect(sci(de, 1.875e7)).toContain('10⁷');
    expect(q(de, 5, 'V', true)).toBe('?\u00A0V');
    expect(scaled(de, 3.67e-6, 'V')).toContain('µV');
  });
  it('beide Sprachen haben dieselben Schlüssel', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });
  it('Beispielkennungen sind eindeutig, alte bleiben erhalten', () => {
    const ids = PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ['gun', 'braun', 'mil', 'cyc', 'hall', 'kupfer', 'chlor', 'uran', 'polar', 'kreis', 'faden', 'saege', 'acht', 'quiz']) expect(ids).toContain(id);
    expect(ids.length).toBeGreaterThanOrEqual(12);
  });
});

describe('Aufgaben 1 bis 999', () => {
  const tasks = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  it('zwölf Arten auf zwei Niveaus', () => {
    expect(KINDS).toHaveLength(12);
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(12);
    expect(tasks.filter((t) => t.level === 'basic').length).toBeGreaterThan(400);
    expect(tasks.filter((t) => t.level === 'advanced').length).toBeGreaterThan(400);
  });
  it('die gerundete Lösung wird angenommen, Unsinn nicht', () => {
    for (const t of tasks) {
      const answer = t.choices ? String(t.answer) : show(t.answer, 'de');
      expect(checkTask(t, answer), `${t.kind}: ${answer}`).toBe(true);
      expect(checkTask(t, t.choices ? String((t.answer % t.choices.length) + 1) : String(t.answer * 2 + 1))).toBe(false);
    }
  });
  it('keine doppelten Antworten, Einheiten nur bei Zahlenaufgaben', () => {
    for (const t of tasks) {
      if (t.choices) {
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
      } else {
        expect(t.answer).toBeGreaterThan(0);
        expect(t.solution.de).toContain(show(t.answer, 'de'));
        expect(t.solution.en).toContain(show(t.answer, 'en'));
      }
      expect(t.photos.length).toBeGreaterThanOrEqual(1);
      expect(t.photos.length).toBeLessThanOrEqual(3);
    }
  });
  it('jede Begriffsfrage hat genau eine richtige Antwort', () => {
    for (const c of [...DIRECTIONS, ...CIRCLES, ...HALLS]) {
      expect(c.wrong).toHaveLength(2);
      expect(c.wrong.map((w) => w.de)).not.toContain(c.right.de);
    }
  });
});
