import { describe, expect, it } from 'vitest';
import {
  airRange, appExact, appRate, appTable, APP_IDS, APPS, bestAngle, BODIES, bodyK, dragConstant, dragOf, energyFactor, EVALS, fallError, fallExact, fallVelocity, flight, force, formulas, handTable, integrate, METHODS, MOTION_IDS, MOTIONS, motionExact, order, program, rangeOf, round, roundSig, SPRING, springAccel, springEnergy, springRun, step, stepCount, terminalVelocity, THROWS, THROW_IDS, trace, vacuumBestAngle, vacuumRange,
} from '../src/simulations/physik/kleine-schritte/model';
import { BASIC, checkTask, makeTask, parseNumber, TASK_COUNT } from '../src/simulations/physik/kleine-schritte/tasks';
import { errorRows, errorText, exactAtT } from '../src/simulations/physik/kleine-schritte/scene-error';
import { fallValues } from '../src/simulations/physik/kleine-schritte/scene-fall';
import { calcLines, stepsState } from '../src/simulations/physik/kleine-schritte/scene-steps';
import { energyRatio, ratioText } from '../src/simulations/physik/kleine-schritte/scene-methods';
import { Formatter } from '../src/sim-core/format';

const fmt = new Formatter('de');
const view = { fmt, say: (de: string) => de, veiled: false };

describe('Runden', () => {
  it('kaufmännisch, auch bei halben Werten und negativen Zahlen', () => {
    expect(round(4.905, 2)).toBe(4.91);
    expect(round(-4.905, 2)).toBe(-4.91);
    expect(round(-0.001, 2)).toBe(0);
    expect(roundSig(51.14684, 4)).toBe(51.15);
    expect(roundSig(0, 4)).toBe(0);
  });
});

describe('Fall mit Luftwiderstand', () => {
  it('Lehrbuchwerte: Widerstandskonstante und Grenzgeschwindigkeit', () => {
    // k = ½ · 1,2 kg/m³ · 1,0 · 0,5 m² = 0,3 kg/m; v_G = √(80 · 9,81 / 0,3) = 51,15 m/s
    expect(dragConstant(1, 0.5)).toBeCloseTo(0.3, 12);
    expect(terminalVelocity(80, 0.3)).toBeCloseTo(51.147, 2);
    // Fallschirm (c_w 1,3, 30 m²): etwa 5,8 m/s; Regentropfen 2 mm: etwa 6 m/s
    expect(terminalVelocity(BODIES.schirm.m, bodyK(BODIES.schirm))).toBeCloseTo(5.79, 2);
    expect(terminalVelocity(BODIES.tropfen.m, bodyK(BODIES.tropfen))).toBeCloseTo(6.03, 1);
    expect(terminalVelocity(BODIES.tt.m, bodyK(BODIES.tt))).toBeCloseTo(8.82, 1);
  });

  it('Regentropfen: Masse einer Wasserkugel mit 2 mm Durchmesser', () => {
    expect(BODIES.tropfen.m).toBeCloseTo(1000 * (4 / 3) * Math.PI * 0.001 ** 3, 8);
    expect(BODIES.tropfen.A).toBeCloseTo(Math.PI * 0.001 ** 2, 8);
  });

  it('die genaue Lösung erfüllt die Bewegungsgleichung', () => {
    for (const t of [0.1, 1, 3, 8, 20]) {
      const h = 1e-5;
      const dv = (fallExact(80, 0.3, t + h).v - fallExact(80, 0.3, t - h).v) / (2 * h);
      const v = fallExact(80, 0.3, t).v;
      expect(dv).toBeCloseTo(9.81 - (0.3 / 80) * v * v, 5);
      const ds = (fallExact(80, 0.3, t + h).s - fallExact(80, 0.3, t - h).s) / (2 * h);
      expect(ds).toBeCloseTo(v, 5);
    }
  });

  it('doppelte Masse: Grenzgeschwindigkeit mal √2; ohne Luft für beide gleich', () => {
    const s = { body: 'ball' as const, heavy: true, vacuum: false, t: 8 };
    expect(fallValues(s, 2).vG / fallValues(s).vG).toBeCloseTo(Math.SQRT2, 10);
    expect(fallValues({ ...s, vacuum: true }, 2).v).toBe(fallValues({ ...s, vacuum: true }).v);
    expect(fallValues({ ...s, vacuum: true }).FL).toBe(0);
  });

  it('angezeigte Kräfte gehen auf: F_res = F_G − F_L', () => {
    for (const body of Object.keys(BODIES) as (keyof typeof BODIES)[])
      for (let p = 0; p <= 100; p += 3) {
        const a = fallValues({ body, heavy: false, vacuum: false, t: (p / 100) * BODIES[body].T });
        expect(a.Fres).toBe(round(a.FG - a.FL, 1));
        expect(a.FL).toBeLessThanOrEqual(a.FG);
      }
  });
});

describe('Verfahren', () => {
  const orders: [(typeof METHODS)[number], number][] = [
    ['euler', 1],
    ['heun', 2],
    ['rk4', 4],
  ];
  it.each(orders)('%s hat beim Fall die Ordnung %i', (method, p) => {
    const e1 = fallError(method, 0.25);
    const e2 = fallError(method, 0.125);
    expect(order(0.25, e1, 0.125, e2)).toBeCloseTo(p, 0);
  });

  it('Euler: halbes Δt, halber Fehler', () => {
    expect(fallError('euler', 0.1) / fallError('euler', 0.05)).toBeCloseTo(2, 1);
  });

  it('alle Verfahren nähern sich der genauen Federschwingung an', () => {
    for (const method of METHODS) {
      const path = springRun(method, 0.001, 1);
      const last = path[path.length - 1]!;
      expect(last.x).toBeCloseTo(Math.cos(2 * last.t), 1);
    }
  });

  it('Euler-Cromer: Fehlerordnung 1 an der Feder', () => {
    const err = (dt: number) => {
      const p = integrate('cromer', springAccel, { x: 1, v: 0 }, dt, stepCount(2, dt));
      return Math.abs(p[p.length - 1]!.x - Math.cos(4));
    };
    expect(err(0.02) / err(0.01)).toBeCloseTo(2, 0);
  });

  it('Energiefaktor je Schritt stimmt mit der Rechnung überein', () => {
    for (const method of ['euler', 'heun', 'rk4'] as const)
      for (const dt of [0.05, 0.2, 0.4, 0.8]) {
        const s = { x: 0.7, v: -0.4 };
        const n = step(method, springAccel, s, dt);
        expect(springEnergy(n) / springEnergy(s)).toBeCloseTo(energyFactor(method, dt)!, 10);
      }
    expect(energyFactor('euler', 0.2)).toBeCloseTo(1.16, 12);
    expect(energyFactor('cromer', 0.2)).toBeNull();
  });

  it('Euler wächst, Euler-Cromer bleibt beschränkt', () => {
    const euler = springRun('euler', 0.2, 3);
    expect(energyRatio(euler)).toBeCloseTo(1.16 ** (euler.length - 1), 4);
    const cromer = springRun('cromer', 0.2, 30);
    for (const p of cromer) expect(springEnergy(p) / springEnergy({ x: SPRING.x0, v: 0 })).toBeLessThan(1.3);
    for (const p of cromer) expect(springEnergy(p) / 2).toBeGreaterThan(0.75);
    // Euler-Cromer (erst v, dann x) behält die leicht veränderte Größe v² + ω²x² − ω²Δt·x·v (hier 4·0,2)
    const inv = (s: { x: number; v: number }) => s.v * s.v + 4 * s.x * s.x - 4 * 0.2 * s.x * s.v;
    for (const p of cromer) expect(inv(p)).toBeCloseTo(inv(cromer[0]!), 8);
  });

  it('Aufwand: Kraftauswertungen je Schritt', () => {
    let calls = 0;
    const a = () => {
      calls++;
      return 1;
    };
    for (const m of METHODS) {
      calls = 0;
      step(m, a, { x: 0, v: 0 }, 1);
      expect(calls).toBe(EVALS[m]);
    }
  });

  it('Energieverhältnis wird lesbar geschrieben', () => {
    expect(ratioText(view, 1070.35)).toBe('1,1·10³');
    expect(ratioText(view, 0.99738)).toBe('0,997');
    expect(ratioText(view, 12.34)).toBe('12,3');
  });
});

describe('Rundungsfehler und Schrittweite', () => {
  it('mit vier Ziffern wird winziges Δt wieder schlechter', () => {
    const best = fallError('euler', 0.02, 5, 4);
    expect(fallError('euler', 0.001, 5, 4)).toBeGreaterThan(10 * best);
    expect(fallError('euler', 0.001, 5, 0)).toBeLessThan(best);
  });

  it('die Fehleranzeige ist die Differenz der angezeigten Zahlen', () => {
    for (const method of ['euler', 'heun', 'rk4'] as const)
      for (const dt of [2.5, 1, 0.5, 0.25, 0.1, 0.05]) {
        const val = fallVelocity(method, dt, 5);
        const t = errorText(view, val, exactAtT());
        if (!t.includes('·') && !t.startsWith('≈')) expect(Number(t.replace(',', '.'))).toBeCloseTo(Math.abs(round(val, 3) - round(exactAtT(), 3)), 9);
      }
    expect(errorRows({ method: 'euler', dt: 2.5, rounded: false })).toEqual([0, 1, 2, 3]);
    expect(errorRows({ method: 'euler', dt: 0.001, rounded: false })).toEqual([7, 8, 9, 10]);
  });
});

describe('Tabelle von Hand (Idee)', () => {
  const dts = [2, 1, 0.5, 0.2, 0.1];
  it('erster Schritt beim Fall: a = 9,81, v = 9,81·Δt, Ort bleibt 0 (Euler)', () => {
    const t = handTable('fall', 2, 2);
    expect(t[0]).toMatchObject({ x: 0, v: 0, a: 9.81, F: 784.8 });
    expect(t[1]).toMatchObject({ t: 2, x: 0, v: 19.62, a: 8.37 });
    expect(t[2]).toMatchObject({ x: 39.24, v: 36.36 });
  });

  it('jede Zeile lässt sich aus der Zeile davor nachrechnen', () => {
    for (const id of MOTION_IDS)
      for (const dt of dts) {
        const t = handTable(id, dt, stepCount(MOTIONS[id].T, dt));
        for (let i = 1; i < t.length; i++) {
          const p = t[i - 1]!;
          expect(p.F).toBe(round(force(id, p.x, p.v), 2));
          expect(p.a).toBe(round(p.F / MOTIONS[id].m, 2));
          expect(t[i]!.x).toBe(round(p.x + p.v * dt, 2));
          const v = round(p.v + p.a * dt, 2);
          expect(t[i]!.v).toBe(id === 'bremsen' && v < 0 ? 0 : v);
        }
      }
  });

  it('die Vollbremsung endet bei v = 0 und bleibt stehen', () => {
    const t = handTable('bremsen', 0.5, 12);
    expect(t[12]!.v).toBe(0);
    expect(t[12]!.a).toBe(0);
    expect(t[12]!.x).toBeGreaterThan(t[11]!.x - 1e-9);
  });

  it('die genauen Vergleichswerte stimmen mit feiner Rechnung überein', () => {
    for (const id of MOTION_IDS) {
      const m = MOTIONS[id];
      const a = (x: number, v: number) => force(id, x, v) / m.m;
      const path = integrate('rk4', a, { x: m.x0, v: m.v0 }, 0.001, 3000);
      const e = motionExact(id, 3);
      expect(path[3000]!.x).toBeCloseTo(e.x, 3);
      expect(path[3000]!.v).toBeCloseTo(e.v, 3);
    }
  });

  it('die Rechenzeilen nennen die Werte der Tabelle', () => {
    const s = stepsState('fall', 2, 2);
    const lines = calcLines(view, s);
    expect(lines[1]).toContain('669,32');
    expect(lines[2]).toContain('36,36');
    expect(calcLines({ ...view, veiled: true }, s)[2]).not.toContain('36,36');
    expect(stepsState('fall', 2, 99).n).toBe(5);
    expect(stepsState('fall', 2, -3).n).toBe(0);
  });
});

describe('Schiefer Wurf', () => {
  it('ohne Luft: Lehrbuchformel v²·sin 2α / g und bester Winkel 45°', () => {
    expect(vacuumRange(10, 45, 0)).toBeCloseTo(100 / 9.81, 8);
    expect(vacuumBestAngle(25, 0)).toBeCloseTo(45, 8);
    for (const a of [15, 40, 70]) {
      const path = flight('rk4', 0, 20, a, 1.5, 0.01);
      expect(rangeOf(path)).toBeCloseTo(vacuumRange(20, a, 1.5), 3);
    }
  });

  it('aus 2 m Höhe ist der beste Winkel schon ohne Luft unter 45°', () => {
    const a = vacuumBestAngle(13, 2);
    expect(a).toBeLessThan(43);
    expect(vacuumRange(13, a, 2)).toBeGreaterThan(vacuumRange(13, 45, 2));
    expect(vacuumRange(13, a, 2)).toBeGreaterThan(vacuumRange(13, a + 1, 2));
    expect(vacuumRange(13, a, 2)).toBeGreaterThan(vacuumRange(13, a - 1, 2));
  });

  it('mit Luft fliegt alles kürzer, der beste Winkel liegt unter 45°', () => {
    for (const id of THROW_IDS) {
      const p = THROWS[id];
      expect(airRange(p, p.v0, 45, p.h)).toBeLessThan(vacuumRange(p.v0, 45, p.h));
      const b = bestAngle(p, p.v0, p.h);
      expect(b.angle).toBeLessThan(45);
      expect(b.range).toBeGreaterThanOrEqual(airRange(p, p.v0, 45, p.h));
      expect(b.range).toBeGreaterThanOrEqual(airRange(p, p.v0, b.angle + 1, p.h));
      expect(b.range).toBeGreaterThanOrEqual(airRange(p, p.v0, b.angle - 1, p.h));
    }
    // Die schwere Stoßkugel merkt vom Widerstand fast nichts
    expect(airRange(THROWS.kugel, 13, 42, 2) / vacuumRange(13, 42, 2)).toBeGreaterThan(0.99);
    expect(airRange(THROWS.tt, 20, 45, 0) / vacuumRange(20, 45, 0)).toBeLessThan(0.3);
  });

  it('die Grenzgeschwindigkeit ist auch beim Wurf die Endgeschwindigkeit', () => {
    const p = THROWS.tt;
    const path = flight('rk4', dragOf(p), 20, 80, 0, 0.01);
    const vG = terminalVelocity(p.m, dragConstant(p.cw, p.A));
    for (const q of path.slice(-20)) expect(Math.abs(q.vy)).toBeLessThan(vG);
  });

  it('Euler-Punkte nähern sich der genauen Bahn an', () => {
    const k = dragOf(THROWS.ball);
    const ref = rangeOf(flight('rk4', k, 25, 40, 0, 0.001));
    const err = (dt: number) => Math.abs(rangeOf(flight('euler', k, 25, 40, 0, dt)) - ref);
    expect(err(0.1)).toBeLessThan(err(0.5));
    expect(err(0.01)).toBeLessThan(err(0.1));
  });
});

describe('Tabelle und Programm', () => {
  it('jede Zeile ist aus der Zeile davor nachrechenbar, auch beim Abkühlen und Entladen', () => {
    for (const id of APP_IDS)
      for (const dt of APPS[id].dts) {
        const t = appTable(id, dt, stepCount(APPS[id].T, dt));
        for (let i = 1; i < t.length; i++) {
          expect(t[i - 1]!.r).toBe(appRate(id, t[i - 1]!.y));
          expect(t[i]!.y).toBe(round(t[i - 1]!.y + t[i - 1]!.r * dt, 2));
        }
        expect(t[t.length - 1]!.t).toBeCloseTo(APPS[id].T, 6);
      }
  });

  it('genaue Lösungen: Newtonsche Abkühlung und Entladung', () => {
    // Tee: 20 + 70·e^(−0,2·5) = 45,75 °C; Kondensator: 9·e^(−1) = 3,31 V nach τ = 4,7 s
    expect(appExact('kuehl', 5)).toBeCloseTo(45.75, 2);
    expect(appExact('kond', 4.7)).toBeCloseTo(9 / Math.E, 10);
    expect(APPS.kond.k).toBeCloseTo(10_000 * 470e-6, 10);
  });

  it('zu große Schritte: Δt = 5 min bringt den Tee sofort auf Zimmertemperatur', () => {
    expect(appTable('kuehl', 5, 1)[1]!.y).toBe(20);
  });

  it('das Programm läuft Zeile für Zeile und endet mit der letzten Tabellenzeile', () => {
    for (const id of APP_IDS)
      for (const dt of APPS[id].dts) {
        const lines = program(id, dt);
        const tr = trace(id, dt);
        const table = appTable(id, dt, stepCount(APPS[id].T, dt));
        expect(Math.max(...tr.map((s) => s.line))).toBe(lines.length - 1);
        expect(tr[tr.length - 1]!.y).toBe(table[table.length - 1]!.y);
        expect(tr[tr.length - 1]!.rows).toBe(table.length - 1);
        expect(lines.join('\n')).toContain(`dt = ${dt}`);
      }
  });

  it('die Tabellenformeln verweisen auf die Zeile davor', () => {
    expect(formulas('fall', 3)).toEqual(['=A2+$F$1', '=RUNDEN(B2+C2*$F$1;2)', '=RUNDEN($F$2-$F$3/$F$4*B3^2;2)']);
    expect(formulas('kond', 2)[1]).toBe('=$F$2');
  });
});

describe('Aufgaben', () => {
  it('jede Nummer 1 bis 999: Lösung wird angenommen, Antworten eindeutig', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(((n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
      expect(t.tiles[0]).not.toBe(t.tiles[1]);
      for (const lang of ['de', 'en'] as const) {
        expect(t.question[lang]).not.toContain('undefined');
        expect(t.solution[lang]).not.toContain('NaN');
      }
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, '9')).toBe('invalid');
      } else {
        const typed = t.answer.toFixed(t.decimals).replace('.', ',');
        expect(checkTask(t, typed), `${n}: ${typed}`).toBe('ok');
        expect(checkTask(t, String(t.answer + 3 * 10 ** -t.decimals + 0.3))).toBe('wrong');
        expect(t.solution.de).toContain(new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 }).format(t.answer).replace('-', '−').replace(/\./g, ''));
      }
    }
  });

  it('gleiche Nummer, gleiche Aufgabe; unsinnige Nummern werden begrenzt', () => {
    expect(makeTask(37)).toEqual(makeTask(37));
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(5000).n).toBe(999);
    expect(makeTask(Number.NaN).n).toBe(1);
  });

  it('liest Eingaben mit Komma, echtem Minus und Einheit', () => {
    expect(parseNumber(' 12,5 m/s ')).toBe(12.5);
    expect(parseNumber('−3')).toBe(-3);
    expect(parseNumber('2.5 N')).toBe(2.5);
    for (const bad of ['', 'abc', '1,2,3', '--2', 'Infinity']) expect(parseNumber(bad)).toBeNull();
  });

  it('Grenzgeschwindigkeit in Aufgaben: unabhängig nachgerechnet', () => {
    const t = makeTask(7);
    const [m, cw, A] = [...t.question.en.matchAll(/(?:\(|= )([\d.]+)/g)].map((x) => Number(x[1]));
    expect(t.answer).toBeCloseTo(Math.sqrt((2 * m! * 9.81) / (1.2 * cw! * A!)), 1);
  });
});

describe('Verdeckte Aufgabe', () => {
  it('die Rechenzeilen verraten keinen Wert der Vorzeile', () => {
    const v = { ...view, veiled: true };
    for (const motion of ['fall', 'feder', 'bremsen'] as const) {
      const rows = handTable(motion, 1, 6);
      const force = calcLines(v, { motion, dt: 1, rows, n: 4, max: 6 })[0]!;
      expect(force.split(' = ').slice(0, -1).join(' ')).toMatch(motion === 'fall' ? /·\?²/ : motion === 'feder' ? /·\?/ : /·\?²|^F = 0/);
    }
  });
});
