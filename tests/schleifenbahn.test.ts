/**
 * Schleifenbahnen: Die Rechenlogik wird gegen Werte geprüft, die unabhängig vom Code bekannt sind
 * (Lehrbuchwerte, geschlossene Formeln bei Kreisbahnen), dazu Aufgaben, Beispiele, Texte und das
 * Lernmaterial.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sanitize, valuesEqual } from '../src/sim-core/params';
import type { ParamDef } from '../src/sim-core/types';
import sim from '../src/simulations/physik/schleifenbahn';
import {
  brightness,
  configurationAt,
  configurations,
  deltaLon,
  EARTH_T,
  elongation,
  epicycle,
  FLAT,
  geocentric,
  geoVector,
  isEast,
  isInner,
  lonRate,
  maxElongation,
  PLANETS,
  rateAtAlignment,
  relativeMotion,
  retrograde,
  SHOWN,
  shape,
  shownRetro,
  siderealFromSynodic,
  skyOfVector,
  skyPath,
  stationaryAngle,
  synodic,
  VENUS_ARCSEC_1AU,
  venusPhase,
  visibility,
  windowOf,
  wrap180,
} from '../src/simulations/physik/schleifenbahn/model';
import { PRESETS } from '../src/simulations/physik/schleifenbahn/presets';
import { STRINGS } from '../src/simulations/physik/schleifenbahn/strings';
import { checkTask, makeTask, parseNumber, TASK_COUNT, taskNumber, toSig } from '../src/simulations/physik/schleifenbahn/tasks';

const { merkur, venus, mars, jupiter, saturn } = PLANETS;
const RAD = Math.PI / 180;
const all = SHOWN.map((id) => PLANETS[id]);

describe('Umlaufzeiten', () => {
  it('synodische Umlaufzeiten wie im Lehrbuch', () => {
    expect(synodic(merkur)).toBeCloseTo(115.88, 1);
    expect(synodic(venus)).toBeCloseTo(583.92, 0);
    expect(synodic(mars)).toBeCloseTo(779.94, 0);
    expect(synodic(jupiter)).toBeCloseTo(398.88, 0);
    expect(synodic(saturn)).toBeCloseTo(378.09, 0);
  });

  it('erfüllt 1/S = |1/T_E − 1/T| direkt', () => {
    for (const p of Object.values(PLANETS)) expect(1 / synodic(p)).toBeCloseTo(Math.abs(1 / EARTH_T - 1 / p.T), 12);
  });

  it('die Umkehrung liefert die siderische Zeit zurück', () => {
    for (const p of Object.values(PLANETS)) expect(siderealFromSynodic(synodic(p), isInner(p))).toBeCloseTo(p.T, 6);
  });

  it('Mars braucht gut zwei Jahre, Jupiter gut ein Jahr', () => {
    expect(synodic(mars) / EARTH_T).toBeCloseTo(2.135, 2);
    expect(synodic(jupiter) / EARTH_T).toBeCloseTo(1.092, 2);
  });
});

describe('Rückläufigkeit', () => {
  it('am Überholzeitpunkt läuft jeder Planet rückwärts, fern davon vorwärts', () => {
    for (const p of all) {
      expect(lonRate(p, 0, FLAT), p.id).toBeLessThan(0);
      expect(lonRate(p, synodic(p) / 2, FLAT), p.id).toBeGreaterThan(0);
    }
  });

  it('Tempo bei τ = 0 passt zur Ableitung (a·n − n_E)/(a − 1)', () => {
    for (const p of all) expect(lonRate(p, 0, FLAT)).toBeCloseTo(rateAtAlignment(p), 3);
  });

  it('Dauer folgt aus dem Stillstandswinkel cos φ = √a/(a − √a + 1)', () => {
    for (const p of all) {
      const sq = Math.sqrt(p.a);
      const phi = Math.acos(sq / (p.a - sq + 1)) / RAD;
      expect(stationaryAngle(p.a)).toBeCloseTo(phi, 10);
      const relative = Math.abs(360 / p.T - 360 / EARTH_T);
      expect(retrograde(p, FLAT).days, p.id).toBeCloseTo((2 * phi) / relative, 1);
    }
  });

  it('liefert die üblichen Größenordnungen (Kreisbahnen)', () => {
    const expected: Record<string, [number, number]> = { merkur: [22.9, 13.8], venus: [42.2, 16.15], mars: [72.7, 15.93], jupiter: [120.6, 9.94], saturn: [137.6, 6.8] };
    for (const p of all) {
      const [days, arc] = expected[p.id]!;
      expect(retrograde(p, FLAT).days, p.id).toBeCloseTo(days, 0);
      expect(retrograde(p, FLAT).arc, p.id).toBeCloseTo(arc, 1);
    }
  });

  it('liegt symmetrisch um τ = 0 und endet, wo das Tempo null ist', () => {
    for (const p of all) {
      const r = retrograde(p, FLAT);
      expect(r.start + r.end).toBeCloseTo(0, 1);
      expect(Math.abs(lonRate(p, r.start, FLAT))).toBeLessThan(2e-3);
      expect(Math.abs(lonRate(p, r.end, FLAT))).toBeLessThan(2e-3);
    }
  });

  it('die angezeigten Zahlen gehen für jede Lage zum Knoten auf', () => {
    for (const p of all) {
      for (let u0 = 0; u0 < 360; u0 += 45) {
        for (const nf of [0, 1, 4]) {
          const s = shownRetro(p, { u0, nf });
          expect(Number((s.end - s.start).toFixed(1))).toBe(s.days);
          expect(Number((s.lonStart - s.lonEnd).toFixed(1))).toBe(s.arc);
          expect(s.days).toBeGreaterThan(0);
          expect(s.arc).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('Form der Bahn am Himmel', () => {
  it('ohne Neigung nur eine Linie', () => {
    for (const p of all) expect(shape(p, FLAT), p.id).toBe('linie');
  });

  it('am Knoten ein S-Bogen, fern davon eine Schleife', () => {
    expect(shape(mars, { u0: 0, nf: 1 })).toBe('sbogen');
    expect(shape(mars, { u0: 180, nf: 1 })).toBe('sbogen');
    for (const u0 of [45, 90, 135, 270]) expect(shape(mars, { u0, nf: 1 }), `u0=${u0}`).toBe('schleife');
  });

  it('die Breite wechselt bei S-Bögen das Vorzeichen, bei Schleifen nicht', () => {
    const sign = (u0: number) => {
      const r = retrograde(mars, { u0, nf: 1 });
      return Math.sign(geocentric(mars, r.start, { u0, nf: 1 }).lat) * Math.sign(geocentric(mars, r.end, { u0, nf: 1 }).lat);
    };
    expect(sign(0)).toBe(-1);
    expect(sign(90)).toBe(1);
  });

  it('die Breite wächst mit der Neigung', () => {
    const lat = (nf: number) => geocentric(mars, 0, { u0: 90, nf }).lat;
    expect(lat(0)).toBeCloseTo(0, 10);
    expect(lat(2)).toBeGreaterThan(lat(1));
    expect(lat(1)).toBeCloseTo(5.37, 1);
  });

  it('skyPath ist stetig, auch über den Sprung bei ±180°', () => {
    for (const p of all) {
      const pts = skyPath(p, { u0: 90, nf: 1 }, -windowOf(p), windowOf(p), 300);
      for (let i = 1; i < pts.length; i++) expect(Math.abs(pts[i]![0] - pts[i - 1]![0])).toBeLessThan(3);
    }
  });

  it('wrap180 bleibt im Bereich', () => {
    for (const x of [-720, -541, -180, -1, 0, 179, 180, 181, 900]) {
      const y = wrap180(x);
      expect(y).toBeGreaterThanOrEqual(-180);
      expect(y).toBeLessThanOrEqual(180);
      expect(Math.cos(y * RAD)).toBeCloseTo(Math.cos(x * RAD), 9);
    }
  });
});

describe('Stellungen und Sichtbarkeit', () => {
  it('Opposition: Elongation 180°, Konjunktion 0°', () => {
    for (const p of [mars, jupiter, saturn]) {
      expect(elongation(p, 0, FLAT)).toBeCloseTo(180, 6);
      expect(elongation(p, synodic(p) / 2, FLAT)).toBeCloseTo(0, 4);
    }
  });

  it('Quadraturen: 90°, östlich am Abend', () => {
    for (const p of [mars, jupiter, saturn]) {
      for (const c of configurations(p)) {
        if (c.id !== 'oquad' && c.id !== 'wquad') continue;
        expect(elongation(p, c.tau, FLAT), `${p.id} ${c.id}`).toBeCloseTo(90, 6);
        expect(isEast(p, c.tau, FLAT)).toBe(c.id === 'oquad');
      }
    }
  });

  it('größte Elongation innerer Planeten: sin e = a', () => {
    expect(maxElongation(venus)).toBeCloseTo(46.33, 1);
    expect(maxElongation(merkur)).toBeCloseTo(22.77, 1);
    for (const p of [merkur, venus]) {
      for (const c of configurations(p)) {
        if (c.id !== 'oelong' && c.id !== 'welong') continue;
        expect(elongation(p, c.tau, FLAT)).toBeCloseTo(maxElongation(p), 4);
        expect(isEast(p, c.tau, FLAT)).toBe(c.id === 'oelong');
      }
    }
  });

  it('innere Planeten kommen nie weiter als die größte Elongation', () => {
    for (const p of [merkur, venus]) {
      for (let t = -400; t <= 400; t += 3) expect(elongation(p, t, FLAT)).toBeLessThanOrEqual(maxElongation(p) + 1e-6);
    }
  });

  it('configurationAt findet die Stellung nur innerhalb der Toleranz', () => {
    expect(configurationAt(mars, 0, 2)).toBe('opposition');
    expect(configurationAt(mars, 1, 2)).toBe('opposition');
    expect(configurationAt(mars, 40, 2)).toBeNull();
    expect(configurationAt(venus, 0, 2)).toBe('unten');
  });

  it('Sichtbarkeitsregel', () => {
    expect(visibility(5, true)).toBe('unsichtbar');
    expect(visibility(170, false)).toBe('nacht');
    expect(visibility(45, true)).toBe('abend');
    expect(visibility(45, false)).toBe('morgen');
  });

  it('relativeMotion passt zur synodischen Zeit', () => {
    for (const p of all) expect(360 / relativeMotion(p)).toBeCloseTo(synodic(p), 6);
  });
});

describe('Venusphasen', () => {
  it('untere Konjunktion unbeleuchtet und groß, obere voll und klein', () => {
    const near = venusPhase(0, 'kopernikus');
    const far = venusPhase(synodic(venus) / 2, 'kopernikus');
    expect(near.lit).toBeCloseTo(0, 6);
    expect(far.lit).toBeCloseTo(1, 4);
    expect(near.dist).toBeCloseTo(1 - venus.a, 6);
    expect(far.dist).toBeCloseTo(1 + venus.a, 4);
    expect(near.size).toBeCloseTo(60.3, 0);
    expect(far.size).toBeCloseTo(9.7, 0);
    expect(near.size / far.size).toBeCloseTo((1 + venus.a) / (1 - venus.a), 3);
  });

  it('der Winkeldurchmesser folgt aus dem wahren Durchmesser', () => {
    expect(VENUS_ARCSEC_1AU).toBeCloseTo((12104 / 149597870.7) * (180 / Math.PI) * 3600, 2);
  });

  it('größte Elongation: etwa halb beleuchtet (rechter Winkel bei der Venus)', () => {
    const t = configurations(venus).find((c) => c.id === 'welong')!.tau;
    expect(venusPhase(t, 'kopernikus').lit).toBeCloseTo(0.5, 2);
  });

  it('größte Helligkeit nahe 40° Elongation, deutlich sichelförmig', () => {
    let best = 1;
    for (let t = 1; t <= synodic(venus) / 2; t++) if (brightness(venusPhase(t, 'kopernikus')) > brightness(venusPhase(best, 'kopernikus'))) best = t;
    expect(venusPhase(best, 'kopernikus').elong).toBeGreaterThan(37);
    expect(venusPhase(best, 'kopernikus').elong).toBeLessThan(42);
    expect(venusPhase(best, 'kopernikus').lit).toBeLessThan(0.35);
  });

  it('ptolemäisch nie mehr als halb, aber dieselbe Richtung', () => {
    for (let t = -400; t <= 400; t += 2) {
      const p = venusPhase(t, 'ptolemaeus');
      expect(p.lit).toBeLessThan(0.5);
      expect(p.elong).toBeCloseTo(venusPhase(t, 'kopernikus').elong, 9);
    }
  });
});

describe('Zwei Weltbilder', () => {
  it('Deferent und Epizykel ergeben den heliozentrischen Ortsvektor', () => {
    for (const p of all) {
      for (let t = -200; t <= 200; t += 17) {
        const e = epicycle(p, t);
        const d = geoVector(p, t, FLAT);
        expect(e.pos[0]).toBeCloseTo(d[0], 9);
        expect(e.pos[1]).toBeCloseTo(d[1], 9);
        expect(skyOfVector(e.pos).lon).toBeCloseTo(geocentric(p, t, FLAT).lon, 6);
        expect(Math.hypot(e.center[0], e.center[1])).toBeCloseTo(e.deferent, 9);
        expect(Math.hypot(e.pos[0] - e.center[0], e.pos[1] - e.center[1])).toBeCloseTo(e.epicycle, 9);
      }
    }
  });

  it('die Länge läuft stetig und beginnt bei null', () => {
    for (const p of all) expect(deltaLon(p, 0, FLAT)).toBeCloseTo(0, 10);
  });
});

describe('Aufgaben', () => {
  const numbers = Array.from({ length: 999 }, (_, i) => i + 1);

  it('zwölf Arten auf zwei Niveaus', () => {
    expect(TASK_COUNT).toBe(12);
    const first = Array.from({ length: 12 }, (_, i) => makeTask(i + 1));
    expect(first.filter((t) => t.level === 'basic')).toHaveLength(6);
    expect(first.filter((t) => t.level === 'advanced')).toHaveLength(6);
    expect(new Set(first.map((t) => t.kind)).size).toBe(12);
  });

  it('sind aus der Nummer reproduzierbar', () => {
    for (const n of [1, 7, 42, 500]) expect(makeTask(n)).toEqual(makeTask(n));
  });

  it('die richtige Antwort wird angenommen, eine falsche nicht', () => {
    for (const n of numbers) {
      const task = makeTask(n);
      if (task.options) {
        expect(checkTask(task, String(task.answer + 1)), `Nr. ${n}`).toBe('ok');
        expect(checkTask(task, String(((task.answer + 1) % task.options.length) + 1))).toBe('wrong');
      } else {
        expect(task.answer, `Nr. ${n}`).toBeGreaterThan(0);
        expect(checkTask(task, String(task.answer))).toBe('ok');
        expect(checkTask(task, String(task.answer * 1.2))).toBe('wrong');
        expect(checkTask(task, String(task.answer).replace('.', ','))).toBe('ok');
      }
    }
  });

  it('Antwortmöglichkeiten sind verschieden und in beiden Sprachen vorhanden', () => {
    for (const n of numbers) {
      const task = makeTask(n);
      for (const lang of ['de', 'en'] as const) {
        expect(task.question[lang].length).toBeGreaterThan(20);
        expect(task.solution[lang].length).toBeGreaterThan(3);
        if (task.options) {
          expect(task.options.length).toBeGreaterThanOrEqual(3);
          expect(new Set(task.options.map((o) => o[lang])).size, `Nr. ${n}`).toBe(task.options.length);
        }
        expect(`${task.question[lang]}${task.solution[lang]}`).not.toMatch(/undefined|NaN|\{|\}/);
      }
    }
  });

  it('keine Aufgabe nennt die gesuchte Formel in der Frage', () => {
    for (const n of numbers) expect(makeTask(n).question.de).not.toMatch(/1\/S|sin e =/);
  });

  it('eingegebene Werte werden robust gelesen', () => {
    expect(parseNumber(' 12,5 ')).toBe(12.5);
    expect(parseNumber('−3')).toBe(-3);
    for (const bad of ['', 'abc', '1e9', '12 d', '1,2,3']) expect(parseNumber(bad)).toBeNull();
    const task = makeTask(3);
    for (const bad of ['0', '9', '1.5', 'x']) expect(checkTask(task, bad)).toBe('invalid');
  });

  it('die Aufgabennummer wird begrenzt', () => {
    expect(taskNumber(0)).toBe(1);
    expect(taskNumber(5000)).toBe(999);
    expect(taskNumber('x')).toBe(1);
    expect(toSig(779.935)).toBe(780);
  });
});

describe('Beispiele und Texte', () => {
  const defs = new Map((sim.params as readonly ParamDef[]).map((p) => [p.key, p]));

  it('mindestens zwölf Beispiele, jeder Wert gültig', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const preset of PRESETS) {
      for (const [key, value] of Object.entries(preset.values)) {
        const def = defs.get(key);
        expect(def, `${preset.id}: ${key}`).toBeDefined();
        expect(valuesEqual(sanitize(def!, value), value as never), `${preset.id}: ${key}`).toBe(true);
      }
    }
  });

  it('die Beispieltitel passen zum Modell', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as unknown as Record<string, number>;
    expect(shape(mars, { u0: get('loop').u!, nf: get('loop').nf! })).toBe('schleife');
    expect(shape(mars, { u0: get('sbow').u!, nf: get('sbow').nf! })).toBe('sbogen');
    expect(shape(mars, { u0: get('flat').u!, nf: get('flat').nf! })).toBe('linie');
    expect(elongation(mars, get('quad').t!, FLAT)).toBeCloseTo(90, 0);
    expect(elongation(venus, get('elong').t!, FLAT)).toBeCloseTo(maxElongation(venus), 1);
    expect(venusPhase(get('gibbous').t!, 'kopernikus').lit).toBeGreaterThan(0.95);
    expect(venusPhase(get('ptolemy').t!, 'ptolemaeus').lit).toBeLessThan(0.5);
  });

  it('Deutsch und Englisch haben dieselben Schlüssel und Platzhalter', () => {
    const de = STRINGS.de as Record<string, string>;
    const en = STRINGS.en as Record<string, string>;
    expect(Object.keys(en).sort()).toEqual(Object.keys(de).sort());
    const slots = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const key of Object.keys(de)) expect(slots(en[key]!), key).toEqual(slots(de[key]!));
  });
});

describe('Lernmaterial', () => {
  const de = readFileSync('src/content/simulations/de/schleifenbahn.md', 'utf8');

  it('die Tabelle stimmt mit dem Modell überein', () => {
    const row = (name: string) => de.split('\n').find((l) => l.startsWith(`| ${name} |`))!.split('|').map((c) => c.trim());
    const names: Record<string, string> = { Merkur: 'merkur', Venus: 'venus', Mars: 'mars', Jupiter: 'jupiter', Saturn: 'saturn' };
    for (const [name, id] of Object.entries(names)) {
      const p = PLANETS[id as keyof typeof PLANETS];
      const cells = row(name);
      const num = (c: string) => Number(c.replace(/[^0-9,]/g, '').replace(',', '.'));
      expect(Number(cells[2]!.replace(',', '.'))).toBe(p.T);
      expect(num(cells[3]!)).toBeCloseTo(synodic(p), 0);
      expect(num(cells[4]!)).toBe(Math.round(retrograde(p, FLAT).days));
      expect(Number(cells[5]!.replace('{,}', '.').replace(/[^0-9.]/g, ''))).toBe(shownRetro(p, FLAT).arc);
    }
  });

  it('enthält die geforderten Abschnitte genau einmal', () => {
    for (const heading of ['## Ausprobieren', '## Aufgaben', '## Ideen für den Unterricht']) expect(de.split(`\n${heading}\n`)).toHaveLength(2);
  });
});

describe('kaputte Links', () => {
  it('unsinnige Werte werden zu gültigen, das Modell rechnet damit endlich', () => {
    for (const def of sim.params as readonly ParamDef[]) {
      for (const junk of [-1e9, 1e9, Number.NaN, 'xyz', '']) {
        const value = sanitize(def, junk as never);
        expect(valuesEqual(sanitize(def, value as never), value), `${def.key}: ${String(junk)}`).toBe(true);
        if (def.type === 'number') expect(Number.isFinite(value as number)).toBe(true);
      }
    }
    for (const p of all) {
      for (const t of [-400, 400]) {
        expect(Number.isFinite(lonRate(p, t, { u0: 355, nf: 4 }))).toBe(true);
        expect(Number.isFinite(elongation(p, t, { u0: 355, nf: 4 }))).toBe(true);
      }
    }
  });
});
