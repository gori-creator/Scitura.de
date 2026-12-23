import { describe, expect, it } from 'vitest';
import * as M from '../src/simulations/physik/mach-zehnder/model';
import { checkTask, makeTask, parseNumber, TASK_COUNT, taskNumber } from '../src/simulations/physik/mach-zehnder/tasks';
import { PRESETS } from '../src/simulations/physik/mach-zehnder/presets';
import { STRINGS } from '../src/simulations/physik/mach-zehnder/strings';
import { IMAGES } from '../src/simulations/physik/mach-zehnder/tiles';
import { geometry, partPosition, PARTS, along } from '../src/simulations/physik/mach-zehnder/apparatus';
import { wellenValues, complexText } from '../src/simulations/physik/mach-zehnder/scene-wellen';
import { wegValues } from '../src/simulations/physik/mach-zehnder/scene-weg';
import { photonData } from '../src/simulations/physik/mach-zehnder/scene-photonen';
import { wahlData } from '../src/simulations/physik/mach-zehnder/scene-wahl';
import { gasValues, modValues, obstacleData } from '../src/simulations/physik/mach-zehnder/scene-anwendung';
import { Formatter } from '../src/sim-core';
import { COUNTS } from '../src/simulations/physik/mach-zehnder/scene-photonen';

const ANGLES = Array.from({ length: 73 }, (_, i) => M.rad(i * 5));

describe('Strahlteiler und Interferometer', () => {
  it('Matrix ist unitär', () => {
    const [a, b] = M.BEAM_SPLITTER;
    expect(M.abs2(a[0]) + M.abs2(b[0])).toBeCloseTo(1, 12);
    const dot = M.add(M.mul({ re: a[0].re, im: -a[0].im }, a[1]), M.mul({ re: b[0].re, im: -b[0].im }, b[1]));
    expect(M.abs2(dot)).toBeCloseTo(0, 20);
  });

  it('Matrixrechnung stimmt mit cos² und sin² überein', () => {
    for (const phi of ANGLES) {
      const o = M.outputs(phi);
      expect(o.d1).toBeCloseTo(M.intensity1(phi), 12);
      expect(o.d2).toBeCloseTo(M.intensity2(phi), 12);
      expect(o.d1 + o.d2).toBeCloseTo(1, 12);
    }
  });

  it('Lehrbuchwerte: 0°, 60°, 90°, 180°', () => {
    expect(M.outputs(0).d1).toBeCloseTo(1, 12);
    expect(M.outputs(M.rad(60)).d1).toBeCloseTo(0.75, 12);
    expect(M.outputs(M.rad(90)).d2).toBeCloseTo(0.5, 12);
    expect(M.outputs(M.rad(180)).d2).toBeCloseTo(1, 12);
  });

  it('ohne zweiten Strahlteiler immer je die Hälfte', () => {
    for (const phi of ANGLES) {
      const o = M.outputs(phi, false);
      expect(o.d1).toBeCloseTo(0.5, 12);
      expect(o.d2).toBeCloseTo(0.5, 12);
    }
  });

  it('Endzustand entspricht dem Produkt der Matrizen', () => {
    const s = M.amplitudeSteps(M.rad(70));
    const m = M.apply(M.BEAM_SPLITTER, M.apply(M.phaseMatrix(M.rad(70)), M.apply(M.BEAM_SPLITTER, s.start)));
    expect(m[0].re).toBeCloseTo(s.end[0].re, 12);
    expect(m[1].im).toBeCloseTo(s.end[1].im, 12);
  });
});

describe('Weg, Glas und Wellenlänge', () => {
  it('halbe Wellenlänge vertauscht die Ausgänge', () => {
    const v = wellenValues({ ds: 316.5, gd: 0, lam: 633 });
    expect(v.deg).toBeCloseTo(180, 10);
    expect(v.d2).toBeCloseTo(1, 12);
  });

  it('Glasplättchen: (n − 1) · d', () => {
    expect(M.extraPath(0, 0.633)).toBeCloseTo(316.5, 10);
    expect(M.swapThickness(633)).toBeCloseTo(0.633, 12);
    expect(M.swapThickness(500, 1.6)).toBeCloseTo(0.4167, 3);
  });

  it('Wert für Δs = 158,25 nm bei 633 nm: 90°', () => {
    expect(M.phaseDegrees(158.25, 633)).toBeCloseTo(90, 10);
  });

  it('angezeigte Summen gehen über viele Einstellungen auf', () => {
    for (let ds = 0; ds <= 1400; ds += 11.25) {
      for (const lam of [400, 532, 633, 700]) {
        const v = wellenValues({ ds, gd: 0.137, lam });
        expect(v.p1 + v.p2).toBeCloseTo(100, 9);
      }
    }
  });

  it('komplexe Zahlen als Text', () => {
    const fmt = new Formatter('de');
    expect(complexText({ fmt }, M.c(0.5, -0.5))).toBe('0,50 − 0,50 i');
    expect(complexText({ fmt }, M.c(0, Math.SQRT1_2))).toBe('0,71 i');
    expect(complexText({ fmt }, M.c(-1e-9, 0))).toBe('0,00');
  });
});

describe('gerundete Prozentzahlen', () => {
  it('Summe entspricht der gerundeten Gesamtsumme', () => {
    for (let k = 0; k < 400; k++) {
      const a = (k % 97) / 97;
      const b = (1 - a) * ((k % 13) / 13);
      const parts = M.percentParts([a, b, 1 - a - b]);
      expect(parts.reduce((x, y) => x + y, 0)).toBeCloseTo(100, 9);
    }
    expect(M.percentParts([1 / 3, 1 / 3, 1 / 3])).toEqual([33.4, 33.3, 33.3]);
  });
});

describe('Welcher Weg?', () => {
  it('Markierung: Kontrast |cos θ|, D² + V² = 1', () => {
    for (let t = 0; t <= 90; t++) {
      expect(M.visibility(t) ** 2 + M.distinguishability(t) ** 2).toBeCloseTo(1, 12);
      const hi = M.marked(t, 0).d1;
      const lo = M.marked(t, Math.PI).d1;
      expect(M.contrast(hi, lo)).toBeCloseTo(M.visibility(t), 12);
      const sq = M.squares(t);
      expect(sq.v2 + sq.d2).toBeCloseTo(1, 12);
    }
    expect(M.visibility(60)).toBeCloseTo(0.5, 12);
    expect(M.distinguishability(60)).toBeCloseTo(0.866, 3);
  });

  it('Vergleich mit den Zustandsvektoren: Polarisation und Weg', () => {
    for (const t of [0, 25, 60, 90]) {
      for (const phi of [0, 0.7, 2, 3.1]) {
        // Amplituden an D1 für Polarisation waagerecht und senkrecht
        const lower = { h: 0.5, v: 0 };
        const upper = { h: 0.5 * Math.cos(M.rad(t)), v: 0.5 * Math.sin(M.rad(t)) };
        const sum = (k: 'h' | 'v') => M.abs2(M.add(M.c(lower[k]), M.scale(M.expi(phi), upper[k])));
        expect(M.marked(t, phi).d1).toBeCloseTo(sum('h') + sum('v'), 12);
      }
    }
  });

  it('Radierer unter 45° bei θ = 90°: volle Streifen, Hälfte fehlt', () => {
    const r = M.marked(90, 0, 45);
    expect(r.d1).toBeCloseTo(0.5, 12);
    expect(r.d2).toBeCloseTo(0, 12);
    expect(r.absorbed).toBeCloseTo(0.5, 12);
    expect(M.eraserVisibility(90, 45)).toBeCloseTo(1, 12);
    expect(M.eraserVisibility(90, 0)).toBeCloseTo(0, 12);
  });

  it('Summe der Wahrscheinlichkeiten mit und ohne Filterverluste', () => {
    for (let t = 0; t <= 90; t += 15) {
      for (let beta = 0; beta <= 180; beta += 15) {
        for (const phi of ANGLES.filter((_, i) => i % 9 === 0)) {
          const r = M.marked(t, phi, beta);
          expect(r.d1 + r.d2 + r.absorbed).toBeCloseTo(1, 12);
          expect(r.absorbed).toBeGreaterThanOrEqual(-1e-12);
          expect(r.d1).toBeGreaterThanOrEqual(-1e-12);
          // β und β + 90° zusammen ergeben die Verteilung ohne Filter
          const o = M.marked(t, phi, beta + 90);
          expect(r.d1 + o.d1).toBeCloseTo(M.marked(t, phi).d1, 12);
        }
      }
    }
  });

  it('angezeigte Anteile der Ansicht ergeben 100 %', () => {
    for (let t = 0; t <= 90; t += 7) {
      for (let phase = 0; phase <= 360; phase += 35) {
        const w = wegValues({ theta: t, filter: true, beta: 55, phase });
        expect(w.p1 + w.p2 + w.lost).toBeCloseTo(100, 9);
      }
    }
  });
});

describe('einzelne Photonen', () => {
  const base = { source: 'one' as const, mu: 0.2, phase: 60, count: 10000, seed: 1, shown: Infinity, hidden: false };

  it('Häufigkeit liegt innerhalb von vier Standardabweichungen', () => {
    for (const seed of [1, 2, 3, 7, 42]) {
      const d = photonData({ ...base, seed });
      expect(Math.abs(d.only1 / d.n - 0.75)).toBeLessThan(4 * M.spread(0.75, d.n));
      expect(d.both).toBe(0);
      expect(d.only1 + d.only2).toBe(10000);
    }
  });

  it('gleiche Wege: D2 bleibt dunkel', () => {
    const d = photonData({ ...base, phase: 0 });
    expect(d.only2).toBe(0);
  });

  it('gleiche Zufallsnummer, gleiche Ergebnisse', () => {
    expect(photonData(base).list).toEqual(photonData(base).list);
    expect(photonData(base).list).not.toEqual(photonData({ ...base, seed: 2 }).list);
  });

  it('beim Abspielen wird nur der Anfang gezählt', () => {
    const d = photonData({ ...base, shown: 37 });
    expect(d.only1 + d.only2).toBe(37);
  });

  it('schwacher Laser: Poisson-Werte und α = 1', () => {
    const o = M.laserOdds(0.5, 0.5);
    expect(o.p1).toBeCloseTo(1 - Math.exp(-0.25), 12);
    expect(o.both).toBeCloseTo(o.p1 * o.p2, 12);
    expect(o.only1 + o.only2 + o.both + o.none).toBeCloseTo(1, 12);
    expect(o.alpha).toBe(1);
    expect(M.singlePhotonOdds(0.5).alpha).toBe(0);
    const d = photonData({ ...base, source: 'weak', mu: 0.5, phase: 90, count: 10000 });
    expect(Math.abs(d.both / d.n - o.both)).toBeLessThan(4 * M.spread(o.both, d.n));
    expect(d.only1 + d.only2 + d.both + d.none).toBe(d.n);
  });

  it('laufender Anteil und Stützstellen', () => {
    const pts = M.runningShare(new Uint8Array([0, 1, 0, 0]), [1, 2, 4]);
    expect(pts.map((p) => p.share)).toEqual([1, 0.5, 0.75]);
    const log = M.logPoints(10000);
    expect(log[0]).toBe(1);
    expect(log[log.length - 1]).toBe(10000);
    expect(new Set(log).size).toBe(log.length);
  });
});

describe('verzögerte Wahl', () => {
  const base = { choice: 'random' as const, when: 'late' as const, phase: 0, count: 10000, seed: 3, shown: Infinity, hidden: false };

  it('der Zeitpunkt ändert die Ergebnisse nicht', () => {
    const late = wahlData(base).counts;
    expect(wahlData({ ...base, when: 'early' }).counts).toEqual(late);
    expect(wahlData({ ...base, when: 'flight' }).counts).toEqual(late);
  });

  it('sortierte Gruppen zeigen ihr eigenes Bild', () => {
    const [in1, in2, out1, out2] = wahlData(base).counts;
    expect(in2).toBe(0);
    expect(in1).toBeGreaterThan(4500);
    expect(Math.abs(out1 / (out1 + out2) - 0.5)).toBeLessThan(0.03);
    expect(in1 + in2 + out1 + out2).toBe(10000);
  });

  it('feste Wahl', () => {
    const out = M.choiceRun(0, 500, 1, 'out');
    expect(out.inPlace.every((x) => x === 0)).toBe(true);
    expect(M.choiceTally(out)[0] + M.choiceTally(out)[1]).toBe(0);
    expect(M.choiceTally(M.choiceRun(0, 500, 1, 'in'))[0]).toBe(500);
  });
});

describe('Anwendungen', () => {
  it('Gaszelle: 10 cm Luft bei Normaldruck etwa 43 Streifen', () => {
    expect(M.gasFringes(1013.25, 10)).toBeCloseTo(42.97, 1);
    expect(M.gasFringes(0, 10)).toBe(0);
    expect(M.indexFromFringes(M.gasFringes(500, 8), 8)).toBeCloseTo(M.airIndexMinusOne(500), 12);
    const g = gasValues({ pressure: 100, length: 10 });
    expect(g.fringes).toBeCloseTo((2.72e-4 * (100 / 1013.25) * 1e8) / 633, 9);
    expect(g.p1 + g.p2).toBeCloseTo(100, 9);
  });

  it('Modulator: U = 0 hell, U = U_π dunkel', () => {
    expect(M.modulatorOutput(0)).toBeCloseTo(1, 12);
    expect(M.modulatorOutput(M.HALF_WAVE_VOLT)).toBeCloseTo(0, 12);
    expect(M.modulatorOutput(2)).toBeCloseTo(0.5, 12);
    expect(modValues(2).phase).toBeCloseTo(90, 10);
    expect(M.bitVoltage(1)).toBe(0);
    expect(M.bitVoltage(0)).toBe(M.HALF_WAVE_VOLT);
  });

  it('Hindernis: 50 %, 25 %, 25 % wie im Matrixmodell', () => {
    const s = M.amplitudeSteps(0);
    const blocked: M.Vec = [s.split[0], M.c(0)];
    const end = M.apply(M.BEAM_SPLITTER, blocked);
    const o = M.obstacle(true);
    expect(M.abs2(end[0])).toBeCloseTo(o.d2, 12);
    expect(M.abs2(end[1])).toBeCloseTo(o.d1, 12);
    expect(M.abs2(s.split[1])).toBeCloseTo(o.absorbed, 12);
    expect(M.detectionWithoutAbsorption()).toBeCloseTo(1 / 3, 12);
    let p = 0;
    for (let k = 0; k < 40; k++) p += o.d1 ** k * o.d2;
    expect(p).toBeCloseTo(1 / 3, 10);
  });

  it('Zählung mit Hindernis geht auf', () => {
    const d = obstacleData({ obstacle: true, count: 10000, seed: 1, shown: Infinity });
    expect(d.d1 + d.d2 + d.lost).toBe(10000);
    expect(Math.abs(d.lost / 10000 - 0.5)).toBeLessThan(0.02);
    expect(obstacleData({ obstacle: false, count: 100, seed: 1, shown: Infinity }).d1).toBe(100);
  });
});

describe('Zeichnung', () => {
  it('Bauteile liegen in jeder Größe getrennt und im Bild', () => {
    for (const [w, h] of [[342, 210], [342, 300], [460, 340], [520, 190]] as const) {
      const G = geometry({ x: 0, y: 0, w, h });
      expect(G.x1).toBeLessThan(G.x2);
      expect(G.x2).toBeLessThan(G.xd - 40);
      expect(G.yt).toBeLessThan(G.yb - 60);
      const pts = PARTS.map((part) => partPosition(G, part));
      pts.forEach(([x, y], i) => {
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(w);
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(h);
        pts.slice(i + 1).forEach(([a, b]) => expect(Math.hypot(x - a, y - b)).toBeGreaterThan(30));
      });
    }
  });

  it('Punkt auf einem Streckenzug', () => {
    expect(along([[0, 0], [10, 0], [10, 10]], 0.5)).toEqual([10, 0]);
    expect(along([[0, 0], [10, 0], [10, 10]], 1)).toEqual([10, 10]);
    expect(along([[0, 0], [10, 0]], -1)).toEqual([0, 0]);
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));

  it('zwölf Arten auf zwei Niveaus', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(all.map((t) => t.kind)).size).toBe(12);
    expect(all.filter((t) => t.level === 'basic').length).toBeGreaterThan(400);
    expect(all.filter((t) => t.level === 'advanced').length).toBeGreaterThan(400);
  });

  it('die richtige Antwort wird angenommen, falsche nicht', () => {
    for (const t of all) {
      const right = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `Aufgabe ${t.n}: ${t.question.de}`).toBe('ok');
      const wrong = t.options ? String(((t.answer + 1) % t.options.length) + 1) : String(t.answer + 5);
      expect(checkTask(t, wrong), `Aufgabe ${t.n}`).toBe('wrong');
      expect(checkTask(t, 'abc')).toBe('invalid');
    }
  });

  it('Antwortmöglichkeiten sind eindeutig, Texte zweisprachig', () => {
    for (const t of all) {
      for (const l of ['de', 'en'] as const) {
        expect(t.question[l].length).toBeGreaterThan(10);
        expect(t.solution[l].length).toBeGreaterThan(5);
        if (t.options) expect(new Set(t.options.map((o) => o[l])).size).toBe(t.options.length);
      }
      expect(Number.isFinite(t.answer)).toBe(true);
      expect(t.photos.every((k) => k in IMAGES)).toBe(true);
    }
  });

  it('Rechenaufgaben mit unabhängiger Kontrolle', () => {
    for (const t of all) {
      const q = t.question.de;
      let m: RegExpMatchArray | null;
      if ((m = q.match(/Δφ = (\d+)°\. Wie viel Prozent des Lichts kommen am Detektor D([12])/))) {
        const half = (Number(m[1]) * Math.PI) / 360;
        const expected = 100 * (m[2] === '1' ? Math.cos(half) ** 2 : Math.sin(half) ** 2);
        expect(t.answer).toBeCloseTo(expected, 0);
      } else if ((m = q.match(/λ = (\d+) nm läuft im oberen Weg um Δs = ([\d,]+) nm/))) {
        expect(t.answer).toBeCloseTo((360 * Number(m[2]!.replace(',', '.'))) / Number(m[1]), 6);
      } else if ((m = q.match(/(\d+) volle Perioden/))) {
        const cm = Number(q.match(/ℓ = (\d+) cm/)![1]);
        expect(t.answer).toBeCloseTo((Number(m[1]) * 633e-9) / (cm * 1e-2) / 1e-4, 2);
      } else if ((m = q.match(/n = ([\d,]+)\) steht im oberen Weg\. Bei λ = (\d+) nm/))) {
        const n = Number(m[1]!.replace(',', '.'));
        expect(t.answer).toBeCloseTo(Number(m[2]) / (2 * (n - 1)) / 1000, 2);
      }
    }
  });

  it('Nummern werden geklemmt, Zahlen geprüft', () => {
    expect(taskNumber(-4)).toBe(1);
    expect(taskNumber('abc')).toBe(1);
    expect(taskNumber(1e9)).toBe(999);
    expect(parseNumber(' 3,5 ')).toBe(3.5);
    expect(parseNumber('−2')).toBe(-2);
    expect(parseNumber('1e3')).toBeNull();
  });

  it('Aufgaben sind reproduzierbar', () => {
    expect(makeTask(17)).toEqual(makeTask(17));
  });
});

describe('Texte und Beispiele', () => {
  it('Deutsch und Englisch haben dieselben Schlüssel und Platzhalter', () => {
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
    for (const [k, de] of Object.entries(STRINGS.de)) {
      const en = STRINGS.en[k as keyof typeof STRINGS.en];
      const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      expect(vars(en), k).toEqual(vars(de));
    }
  });

  it('jedes Bild hat eine Unterschrift', () => {
    for (const k of Object.keys(IMAGES)) expect(STRINGS.de).toHaveProperty(`c_${k}`);
  });

  it('mindestens zwölf Beispiele, Zählwerte gültig', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    for (const p of PRESETS) {
      const np = (p.values as { np?: string }).np;
      if (np !== undefined) expect(COUNTS as readonly number[]).toContain(Number(np));
    }
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
});
