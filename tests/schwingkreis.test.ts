import { describe, expect, it } from 'vitest';
import {
  bandwidth,
  capacitanceFor,
  CM_PER_VOLT,
  criticalResistance,
  energySplit,
  feedbackBalance,
  maxCurrent,
  overshoot,
  PENDULUM_MASS,
  pendulumState,
  quality,
  settleTime,
  dampedPeriod,
  dampingCase,
  energies,
  feedbackAmplitude,
  lcState,
  RADIO_L,
  resonanceFrequency,
  resonanceResponse,
  springForSamePeriod,
  STATIONS,
  switchOff,
  switchOn,
  thomsonPeriod,
  timeConstant,
  tuning,
} from '../src/simulations/physik/schwingkreis/model';
import { PRESETS } from '../src/simulations/physik/schwingkreis/presets';
import { caseChips } from '../src/simulations/physik/schwingkreis/scene-damp';
import { STRINGS } from '../src/simulations/physik/schwingkreis/strings';
import { checkTask, KINDS, makeTask } from '../src/simulations/physik/schwingkreis/tasks';
import { IMAGES } from '../src/simulations/physik/schwingkreis/tiles';

describe('Schwingkreis', () => {
  it('Thomson-Gleichung mit Lehrbuchwerten', () => {
    // L = 500 H, C = 40 µF: T = 2π·√(0,02) ≈ 0,889 s
    expect(thomsonPeriod(500, 40e-6)).toBeCloseTo(0.8886, 3);
    // Vierfache Kapazität → doppelte Periode
    expect(thomsonPeriod(500, 160e-6) / thomsonPeriod(500, 40e-6)).toBeCloseTo(2, 9);
  });

  it('ungedämpft: Energie bleibt erhalten und wechselt die Form', () => {
    const L = 500;
    const C = 40e-6;
    const q0 = C * 10;
    const E0 = energies(L, C, q0, 0).el;
    const T = thomsonPeriod(L, C);
    for (const f of [0, 0.1, 0.25, 0.4, 0.5, 0.9]) {
      const s = lcState(L, C, 0, q0, f * T);
      const e = energies(L, C, s.q, s.i);
      expect(e.el + e.mag).toBeCloseTo(E0, 9);
    }
    const quarter = lcState(L, C, 0, q0, T / 4);
    expect(quarter.q).toBeCloseTo(0, 9);
    expect(energies(L, C, quarter.q, quarter.i).mag).toBeCloseTo(E0, 9);
    expect(lcState(L, C, 0, q0, T / 2).q).toBeCloseTo(-q0, 9);
  });

  it('Lösung erfüllt die Schwingungsgleichung (auch Grenz- und Kriechfall)', () => {
    const L = 500;
    const C = 40e-6;
    const q0 = 4e-4;
    const Rc = 2 * Math.sqrt(L / C);
    for (const R of [0, 300, Rc, 3 * Rc]) {
      expect(lcState(L, C, R, q0, 0).q).toBeCloseTo(q0, 12);
      expect(lcState(L, C, R, q0, 0).i).toBeCloseTo(0, 12);
      for (const t of [0.05, 0.3, 0.7]) {
        const h = 1e-5;
        const a = lcState(L, C, R, q0, t - h);
        const b = lcState(L, C, R, q0, t);
        const c = lcState(L, C, R, q0, t + h);
        expect((c.q - a.q) / (2 * h)).toBeCloseTo(b.i, 6);
        const qpp = (c.q - 2 * b.q + a.q) / (h * h);
        expect(L * qpp + R * b.i + b.q / C).toBeCloseTo(0, 3);
      }
    }
    expect(dampingCase(L, C, 0)).toBe('none');
    expect(dampingCase(L, C, 300)).toBe('weak');
    expect(dampingCase(L, C, Rc)).toBe('critical');
    expect(dampingCase(L, C, 3 * Rc)).toBe('strong');
    expect(dampedPeriod(L, C, 300)).toBeGreaterThan(thomsonPeriod(L, C));
    expect(dampedPeriod(L, C, 3 * Rc)).toBe(Infinity);
  });

  it('Federpendel mit gleicher Periode', () => {
    const D = springForSamePeriod(500, 40e-6, 0.5);
    expect(2 * Math.PI * Math.sqrt(0.5 / D)).toBeCloseTo(thomsonPeriod(500, 40e-6), 9);
  });
});

describe('Selbstinduktion', () => {
  it('Einschalten: nach τ etwa 63 %, Spulenspannung anfangs U₀', () => {
    const s = switchOn(10, 100, 500, timeConstant(500, 100));
    expect(s.iCoil / 0.1).toBeCloseTo(1 - Math.exp(-1), 9);
    expect(switchOn(10, 100, 500, 0).uL).toBeCloseTo(10, 9);
    expect(switchOn(10, 100, 500, 0).iRes).toBeCloseTo(0.1, 9);
  });
  it('Ausschalten: Strom läuft weiter, Spannungsstoß 2·R·I₀', () => {
    const s = switchOff(10, 100, 500, 0);
    expect(s.iCoil).toBeCloseTo(0.1, 9);
    expect(s.iRes).toBeCloseTo(-0.1, 9);
    expect(Math.abs(s.uL)).toBeCloseTo(20, 9);
    expect(switchOff(10, 100, 500, 2.5).iCoil).toBeCloseTo(0.1 * Math.exp(-1), 9);
  });
});

describe('Radio abstimmen', () => {
  it('Resonanzfrequenz und passende Kapazität', () => {
    const C = capacitanceFor(1e6, RADIO_L);
    expect(resonanceFrequency(RADIO_L, C)).toBeCloseTo(1e6, 3);
    expect(resonanceFrequency(RADIO_L, 127e-12) / 1e3).toBeCloseTo(999, 0);
  });
  it('bei der Eigenfrequenz ist die Antwort 1, daneben kleiner', () => {
    const C = capacitanceFor(1e6, RADIO_L);
    expect(resonanceResponse(1e6, RADIO_L, C, 20)).toBeCloseTo(1, 9);
    expect(resonanceResponse(0.8e6, RADIO_L, C, 20)).toBeLessThan(0.1);
    // größerer Widerstand: breitere Kurve
    expect(resonanceResponse(0.8e6, RADIO_L, C, 200)).toBeGreaterThan(resonanceResponse(0.8e6, RADIO_L, C, 20));
  });
  it('wählt den passenden Sender', () => {
    for (const st of STATIONS) {
      const t = tuning(capacitanceFor(st.f, RADIO_L), 20);
      expect(t.best.id).toBe(st.id);
      expect(t.level).toBeCloseTo(1, 6);
      expect(t.crosstalk).toBeLessThan(0.3);
    }
  });
});

describe('Rückkopplung', () => {
  it('ohne Rückkopplung klingt die Amplitude ab, mit Rückkopplung geht sie gegen 1', () => {
    expect(feedbackAmplitude(5, 0.5, false)).toBeCloseTo(Math.exp(-2.5), 9);
    expect(feedbackAmplitude(30, 0.5, true, 0.15)).toBeCloseTo(1, 3);
    expect(feedbackAmplitude(0, 0.5, true, 0.15)).toBeCloseTo(0.15, 9);
  });
});

describe('Übung', () => {
  it('ist reproduzierbar und wechselt die Aufgabenarten', () => {
    expect(makeTask(9)).toEqual(makeTask(9));
    expect(new Set(Array.from({ length: 12 }, (_, i) => makeTask(i + 1).kind)).size).toBe(12);
  });
  it('erkennt die hinterlegte Antwort', () => {
    for (let i = 1; i <= 120; i++) {
      const t = makeTask(i);
      const v = t.tol === 0 ? String(t.answer) : String(Math.round(t.answer * 1000) / 1000).replace('.', ',');
      expect(checkTask(t, v)).toBe(true);
      expect(checkTask(t, String(t.answer * 3 + 1))).toBe(false);
      if (t.choices) expect(t.answer).toBeLessThanOrEqual(t.choices.length);
    }
    expect(checkTask(makeTask(1), 's')).toBeNull();
  });
  it('Texte: deutsch mit Komma, englisch mit Punkt', () => {
    for (let i = 1; i <= 120; i++) {
      const t = makeTask(i);
      expect(t.text.en + t.solution.en).not.toMatch(/\d,\d/);
      expect(t.text.de + t.solution.de).not.toMatch(/\d\.\d/);
    }
  });
});

/* ------------------------------------------------------------------ */
/* Ausbau: Grenzwiderstand, Energie, Abklingen, Analogie, Güte,        */
/* Rückkopplung und die zwölf Aufgabenarten                            */
/* ------------------------------------------------------------------ */

const GRID = { L: [100, 250, 500, 1000], C: [10e-6, 40e-6, 100e-6, 200e-6], R: [0, 10, 400, 1000, 4000, 7070, 8000] };

describe('Dämpfung', () => {
  it('Grenzwiderstand: Lehrbuchwerte', () => {
    expect(criticalResistance(500, 40e-6)).toBeCloseTo(7071.07, 1);
    expect(criticalResistance(400, 100e-6)).toBeCloseTo(4000, 6);
  });
  it('am Regler einstellbarer Grenzfall zählt als Grenzfall', () => {
    expect(dampingCase(500, 40e-6, 7070)).toBe('critical');
    expect(dampingCase(500, 40e-6, 7000)).toBe('weak');
    expect(dampingCase(500, 40e-6, 7200)).toBe('strong');
  });
  it('Überschwingen ist der Betrag am ersten Umkehrpunkt', () => {
    const T = dampedPeriod(500, 40e-6, 1000);
    expect(overshoot(500, 40e-6, 1000)).toBeCloseTo(-lcState(500, 40e-6, 1000, 1, T / 2).q, 9);
    expect(overshoot(500, 40e-6, 8000)).toBe(0);
  });
  it('Abklingzeit stimmt mit dem Abtasten der Kurve überein', () => {
    for (const R of [400, 1000, 4000, 4900, 7070, 8000]) {
      const t = settleTime(500, 40e-6, R);
      let last = 0;
      for (let x = 0; x <= 20; x += 0.0005) if (Math.abs(lcState(500, 40e-6, R, 1, x).q) > 0.05) last = x;
      expect(Math.abs(t - last)).toBeLessThan(0.002);
    }
    expect(settleTime(500, 40e-6, 0)).toBe(Infinity);
  });
  it('im Kriechfall dauert es mit mehr Widerstand länger', () => {
    expect(settleTime(100, 200e-6, 8000)).toBeGreaterThan(settleTime(100, 200e-6, 4000));
    expect(settleTime(100, 200e-6, 4000)).toBeGreaterThan(settleTime(100, 200e-6, 1420));
  });
});

describe('Energieanteile in der Anzeige', () => {
  it('die gerundeten Anteile ergeben die gerundete Summe, nie negativ', () => {
    for (const L of GRID.L)
      for (const C of GRID.C)
        for (const R of GRID.R)
          for (const U0 of [2, 7, 12])
            for (const t of [0, 0.01, 0.1, 0.37, 1, 4]) {
              const e = energySplit(L, C, R, U0, t);
              const k = 10 ** e.decimals;
              expect(Math.round((e.el + e.mag + e.heat) * k)).toBe(Math.round(e.total * k));
              expect(Math.min(e.el, e.mag, e.heat)).toBeGreaterThanOrEqual(0);
              if (R === 0) expect(e.heat).toBe(0);
            }
  });
  it('Anfangsenergie ½·C·U²', () => {
    expect(energySplit(500, 40e-6, 0, 10, 0)).toMatchObject({ total: 2, el: 2, mag: 0, heat: 0 });
  });
  it('größter Strom aus der Energieerhaltung', () => {
    // U·√(C/L) = 10 V · √(40 µF / 500 H) ≈ 2,83 mA
    expect(maxCurrent(500, 40e-6, 10) * 1000).toBeCloseTo(2.828, 3);
    const T = thomsonPeriod(500, 40e-6);
    expect(Math.abs(lcState(500, 40e-6, 0, 4e-4, T / 4).i)).toBeCloseTo(maxCurrent(500, 40e-6, 10), 12);
  });
});

describe('Federpendel im Vergleich', () => {
  it('erfüllt m·s″ + k·s′ + D·s = 0 mit derselben Lösung', () => {
    const [L, C, R, U, h] = [500, 40e-6, 1000, 10, 1e-4];
    for (const t of [0.1, 0.4, 0.9]) {
      const a = pendulumState(L, C, R, U, t - h);
      const b = pendulumState(L, C, R, U, t);
      const c = pendulumState(L, C, R, U, t + h);
      expect((c.s - a.s) / (2 * h)).toBeCloseTo(b.v, 4);
      expect((PENDULUM_MASS * (c.s - 2 * b.s + a.s)) / (h * h) + b.friction * b.v + b.stiffness * b.s).toBeCloseTo(0, 2);
    }
    expect(pendulumState(L, C, R, U, 0)).toMatchObject({ s: U * CM_PER_VOLT, v: -0 });
    expect(pendulumState(L, C, R, U, 0).stiffness).toBeCloseTo(25, 9);
  });
});

describe('Güte und Bandbreite', () => {
  it('Lehrbuchwerte des Radiokreises', () => {
    expect(quality(RADIO_L, 127e-12, 20)).toBeCloseTo(62.75, 1);
    expect(bandwidth(RADIO_L, 20) / 1e3).toBeCloseTo(15.915, 2);
  });
  it('an den Rändern der Bandbreite ist der Strom I_max/√2', () => {
    const [C, R] = [127e-12, 50];
    const w0 = 1 / Math.sqrt(RADIO_L * C);
    const half = R / (2 * RADIO_L);
    for (const sign of [1, -1]) {
      const w = Math.sqrt(w0 * w0 + half * half) + sign * half;
      expect(resonanceResponse(w / (2 * Math.PI), RADIO_L, C, R)).toBeCloseTo(Math.SQRT1_2, 9);
    }
  });
});

describe('Energiebilanz der Rückkopplung', () => {
  it('ohne Verstärker wird nichts nachgeliefert', () => {
    const b = feedbackBalance(0, 0.4, false);
    expect(b).toMatchObject({ amplitude: 1, supplied: 0 });
    expect(b.lost).toBeCloseTo(100 * (1 - Math.exp(-0.8)), 9);
  });
  it('beim Aufschaukeln mehr als der Verlust, eingeschwungen genau so viel', () => {
    const start = feedbackBalance(1, 0.3, true);
    expect(start.supplied).toBeGreaterThan(start.lost);
    const end = feedbackBalance(80, 0.3, true);
    expect(end.supplied).toBeCloseTo(end.lost, 6);
    expect(end.amplitude).toBeCloseTo(1, 6);
  });
});

/** Alle Zahlen eines deutschen Aufgabentextes in der Reihenfolge ihres Auftretens. */
const numbersIn = (s: string) => [...s.replace(/[\u00A0\u202F](?=\d{3})/g, '').matchAll(/\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));

describe('Zwölf Aufgabenarten', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));

  it('wechseln zwischen zwei Niveaus und kommen alle vor', () => {
    expect(new Set(all.slice(0, 12).map((t) => t.kind))).toEqual(new Set(KINDS));
    all.forEach((t, i) => expect(t.level).toBe(i % 2 === 0 ? 'basic' : 'advanced'));
  });
  it('jede Aufgabe nimmt ihre Lösung an und hat keine doppelten Antworten', () => {
    for (const t of all) {
      expect(checkTask(t, String(t.tol === 0 ? t.answer : Math.round(t.answer * 1000) / 1000))).toBe(true);
      expect(Number.isFinite(t.answer) && t.answer > 0).toBe(true);
      if (t.choices) {
        expect(Number.isInteger(t.answer) && t.answer >= 1 && t.answer <= t.choices.length).toBe(true);
        for (const l of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[l])).size).toBe(t.choices.length);
      }
      expect(t.text.en + t.solution.en).not.toMatch(/\d,\d/);
      expect(t.text.de + t.solution.de).not.toMatch(/\d\.\d/);
    }
  });
  it('Zahlenaufgaben lassen sich aus dem Text nachrechnen', () => {
    for (const t of all.slice(0, 480)) {
      const x = numbersIn(t.text.de);
      let expected: number | null = null;
      if (t.kind === 'period') expected = 2 * Math.PI * Math.sqrt(x[0]! * x[1]! * 1e-6);
      if (t.kind === 'freq') expected = 1 / (2 * Math.PI * Math.sqrt(x[0]! * 1e-6 * x[1]! * 1e-12)) / 1000;
      if (t.kind === 'cap') expected = 1e12 / (4 * Math.PI ** 2 * (x[0]! * 1000) ** 2 * x[1]! * 1e-6);
      if (t.kind === 'energy') expected = 0.5 * x[0]! * x[1]! ** 2;
      if (t.kind === 'imax') expected = 1000 * x[1]! * Math.sqrt((x[0]! * 1e-6) / x[2]!);
      if (t.kind === 'tau') expected = x[0]! / x[1]!;
      if (t.kind === 'switchoff') expected = 1000 * (x[0]! / x[2]!) * Math.exp((-x[3]! * 2 * x[2]!) / x[1]!);
      if (expected !== null) expect(t.answer, t.text.de).toBeCloseTo(expected, 6);
    }
  });
  it('Dämpfungsaufgabe: Fall passt zum Grenzwiderstand', () => {
    for (const t of all.filter((x) => x.kind === 'damping')) {
      const [L, C, R] = numbersIn(t.text.de) as [number, number, number];
      const rc = 2 * Math.sqrt(L / (C * 1e-6));
      expect(t.answer).toBe(Math.abs(R - rc) < 1 ? 2 : R < rc ? 1 : 3);
    }
  });
  it('liest Einheiten und Dezimalkomma, weist Unsinn ab', () => {
    const t = makeTask(1);
    expect(checkTask(t, `${String(Math.round(t.answer * 1000) / 1000).replace('.', ',')} s`)).toBe(true);
    for (const bad of ['', 'abc', '-1', '1,2,3']) expect(checkTask(t, bad)).toBeNull();
    for (const nr of [0, -5, 1e9, 2.4]) expect(KINDS).toContain(makeTask(nr).kind);
  });
});

describe('Beispiele und Texte', () => {
  it('Kennungen der früheren Beispiele bleiben erhalten', () => {
    const ids = PRESETS.map((p) => p.id);
    for (const id of ['start', 'weak', 'critical', 'slow', 'pendel', 'spule', 'tau', 'stark', 'pop', 'klassik', 'unscharf', 'ohne', 'mit', 'quiz']) expect(ids).toContain(id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(12);
  });
  it('deutsche und englische Texte haben dieselben Schlüssel, jedes Foto eine Unterschrift', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const key of Object.keys(IMAGES)) expect(STRINGS.de).toHaveProperty(`ph_${key}`);
  });
  it('die Antipp-Widerstände ergeben den genannten Fall', () => {
    for (const L of GRID.L)
      for (const C of GRID.C)
        for (const c of caseChips(L, C)) {
          expect(c.r).toBeLessThanOrEqual(8000);
          expect(c.r % 10).toBe(0);
          if (c.id !== 'critical') expect(dampingCase(L, C, c.r)).toBe(c.id);
        }
  });
});
