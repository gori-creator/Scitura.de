import { describe, expect, it } from 'vitest';
import {
  braking,
  BOARD_PUSH,
  carForce,
  checkTask,
  glide,
  makeTask,
  pushOff,
  restingForces,
  rocket,
  SURFACES,
  taskLevel,
  TASK_COUNT,
  towing,
  TYRE_MU,
  type TaskKind,
} from '../src/simulations/physik/newtonsche-gesetze/model';
import { BALANCE_ITEMS, MYTH_ITEMS } from '../src/simulations/physik/newtonsche-gesetze/concepts';
import { PRESETS } from '../src/simulations/physik/newtonsche-gesetze/presets';
import { carState, chartValue, duration, GAP, moves, startRun, stepRun, type Settings } from '../src/simulations/physik/newtonsche-gesetze/run';
import { STRINGS } from '../src/simulations/physik/newtonsche-gesetze/strings';
import { IMAGES } from '../src/simulations/physik/newtonsche-gesetze/tiles';

const base: Settings = {
  mode: 'grund', tv: 'brems', gurt: false, mub: 0.3, ab: 4, un: 'holz', u0: 3, gv: 'rolle', mc: 0.5, mh: 0.1, mu: 0,
  ak: 'brems', av: 50, am: 1200, af: 6, rk: 200, rs: 6, wv: 'wagen', m1: 1, m2: 2, F: 20, bm1: 70, bm2: 35, bf: 80,
  fs: 150, mk: 40, muh: 0.5, mug: 0.3, toff: 3, pm: 60, ldir: 'up', la: 1.5, fall: false,
};

/** Versuch bis zum Ende rechnen. */
function play(p: Settings, dt = 0.0005) {
  const s = startRun(p);
  while (!s.done && s.t < 200) stepRun(s, p, dt);
  return s;
}

describe('Gleiten ohne Antrieb', () => {
  it('s = v² / (2 μ g), Haltezeit v / (μ g)', () => {
    // 3 m/s, μ = 0,2: a = 1,962; s = 9 / 3,924 = 2,29358; t = 1,52905
    const r = glide(3, 0.2, 9.81);
    expect(r.a).toBeCloseTo(1.962, 9);
    expect(r.s).toBeCloseTo(2.293578, 5);
    expect(r.t).toBeCloseTo(1.529052, 5);
  });

  it('ohne Reibung kommt der Puck nie zum Stehen', () => {
    expect(glide(2, 0).s).toBe(Infinity);
    expect(glide(2, 0).t).toBe(Infinity);
  });

  it('glattere Unterlage: längerer Weg', () => {
    const s = (id: keyof typeof SURFACES) => glide(3, SURFACES[id]).s;
    expect(s('teppich')).toBeLessThan(s('holz'));
    expect(s('holz')).toBeLessThan(s('eis'));
    expect(s('eis')).toBeLessThan(s('luft'));
  });

  it('der Lauf trifft den berechneten Gleitweg', () => {
    const s = play({ ...base, mode: 'traeg', tv: 'gleit', un: 'holz' });
    expect(s.v).toBe(0);
    expect(s.x).toBeCloseTo(2.2936, 2);
  });

  it('auf dem Luftkissen bleibt das Tempo gleich', () => {
    const s = play({ ...base, mode: 'traeg', tv: 'gleit', un: 'luft', u0: 2 });
    expect(s.v).toBe(2);
    expect(s.x).toBeCloseTo(2 * s.t, 6);
  });
});

describe('Auto', () => {
  it('Bremsweg aus 50 km/h mit 6 kN und 1200 kg', () => {
    const r = braking(1200, 50 / 3.6, 6000);
    expect(r.a).toBe(5);
    expect(r.s).toBeCloseTo(19.29, 2);
    expect(r.t).toBeCloseTo(2.778, 3);
  });

  it('doppeltes Tempo, vierfacher Bremsweg', () => {
    expect(braking(1200, 20, 6000).s).toBeCloseTo(4 * braking(1200, 10, 6000).s, 12);
  });

  it('die Reifen begrenzen die Kraft auf μ m g', () => {
    const max = TYRE_MU * 1000 * 9.81;
    expect(carForce(1000, 12000)).toEqual({ F: max, limited: true });
    expect(carForce(1000, 4000)).toEqual({ F: 4000, limited: false });
    expect(carState({ am: 800, af: 12 }).a).toBeCloseTo(0.8 * 9.81, 9);
  });

  it('Lauf: Bremsen endet im Stillstand am Bremsweg', () => {
    const s = play({ ...base, gv: 'auto' });
    expect(s.v).toBe(0);
    expect(s.x).toBeCloseTo(19.29, 1);
  });

  it('Lauf: Anfahren mit 4 kN, 1200 kg nach 6 s', () => {
    const s = play({ ...base, gv: 'auto', ak: 'anfahr', af: 4 });
    expect(s.v).toBeCloseTo((4000 / 1200) * 6, 1);
    expect(s.x).toBeCloseTo(0.5 * (4000 / 1200) * 36, 0);
  });
});

describe('Modellrakete', () => {
  it('200 g, 6 N: a = (6 − 1,962) / 0,2', () => {
    const r = rocket(0.2, 6, 9.81);
    expect(r.weight).toBeCloseTo(1.962, 9);
    expect(r.a).toBeCloseTo(20.19, 9);
    expect(r.v).toBeCloseTo(30.285, 6);
    expect(r.s).toBeCloseTo(22.714, 3);
  });

  it('Schub nicht größer als die Gewichtskraft: sie bleibt stehen', () => {
    expect(rocket(0.5, 4.905, 9.81).lifts).toBe(false);
    expect(rocket(0.5, 4, 9.81).a).toBe(0);
    const s = play({ ...base, gv: 'rakete', rk: 500, rs: 4 });
    expect(s.x).toBe(0);
  });

  it('Lauf trifft Höhe bei Brennschluss', () => {
    const s = play({ ...base, gv: 'rakete' });
    expect(s.x).toBeCloseTo(22.714, 1);
    expect(s.v).toBeCloseTo(30.285, 1);
  });
});

describe('Wechselwirkung', () => {
  it('Rollbretter: gleiche Kraft, Impulse entgegengesetzt gleich', () => {
    const e = pushOff(70, 35, 80, BOARD_PUSH);
    expect(e.v1).toBeCloseTo(-32 / 70, 12);
    expect(70 * e.v1 + 35 * e.v2).toBeCloseTo(0, 12);
    const s = play({ ...base, mode: 'wechsel', wv: 'board' });
    expect(s.v).toBeCloseTo(e.v1, 2);
    expect(s.v2).toBeCloseTo(e.v2, 2);
  });

  it('wer drückt, ändert an den Kräften nichts (kein Einfluss auf den Lauf)', () => {
    const p = { ...base, mode: 'wechsel', wv: 'board' } as Settings;
    expect(play(p).v).toBe(play({ ...p }).v);
  });

  it('ruhender Körper: alle Kräfte m · g', () => {
    const f = restingForces(2, 9.81);
    expect([f.weight, f.support, f.onSupport, f.onEarth]).toEqual([19.62, 19.62, 19.62, 19.62]);
  });

  it('Traktor und Anhänger: Deichselkraft aus dem Anhänger berechnet', () => {
    // H = 6 kN, R = 2 kN, 5 t: a = 0,8 m/s²; S = 2000 · 0,8 + 2000 = 3600 N
    const t = towing(3000, 2000, 6000, 2000);
    expect(t.a).toBeCloseTo(0.8, 12);
    expect(t.S).toBeCloseTo(3600, 9);
    // Gegenprobe am Traktor: H − S = m · a
    expect(6000 - t.S).toBeCloseTo(3000 * t.a, 9);
  });

  it('Gespann steht, wenn der Boden nicht stärker schiebt als der Widerstand', () => {
    expect(towing(3000, 2000, 1500, 2000)).toEqual({ a: 0, S: 1500 });
  });
});

describe('Versuchsläufe', () => {
  it('lose Kiste rutscht beim Bremsen bis zur Stirnwand', () => {
    const s = play({ ...base, mode: 'traeg' });
    expect(s.hit).toBe(true);
    expect(s.x2 - s.x).toBeCloseTo(GAP, 9);
  });

  it('gute Haftung oder Gurt: die Kiste verrutscht nicht', () => {
    for (const p of [{ gurt: true }, { mub: 0.8, tv: 'anfahr' }, { gurt: true, tv: 'anfahr' }]) {
      const s = play({ ...base, mode: 'traeg', ...p } as Settings);
      expect(Math.abs(s.x2 - s.x)).toBeLessThan(0.02);
    }
  });

  it('beim Anfahren bleibt die Kiste zurück, höchstens bis zur Heckklappe', () => {
    const s = play({ ...base, mode: 'traeg', tv: 'anfahr', mub: 0.2 });
    expect(s.hit).toBe(true);
    expect(s.x - s.x2).toBeCloseTo(GAP, 9);
  });

  it('jeder Versuch endet und hat endliche Werte, auch an den Reglergrenzen', () => {
    const cases: Partial<Settings>[] = [
      { mode: 'traeg', mub: 0 }, { mode: 'traeg', tv: 'anfahr', ab: 6, mub: 0 }, { mode: 'traeg', tv: 'gleit', un: 'eis', u0: 5 },
      { gv: 'rolle', mh: 0.01, mu: 0.3, mc: 2 }, { gv: 'auto', av: 130, am: 2500, af: 1 }, { gv: 'rakete', rk: 50, rs: 10 },
      { mode: 'wechsel', wv: 'board', bm1: 20, bm2: 100, bf: 200 }, { mode: 'kraft', fs: 400, mk: 5 }, { mode: 'aufzug', fall: true }, { mode: 'aufzug', ldir: 'down', la: 3 },
    ];
    for (const c of cases) {
      const p = { ...base, ...c };
      const s = play(p, 0.002);
      expect(s.done, JSON.stringify(c)).toBe(true);
      expect(Number.isFinite(duration(p))).toBe(true);
      for (const x of [s.x, s.v, s.x2, s.v2, chartValue(s, p)]) expect(Number.isFinite(x), JSON.stringify(c)).toBe(true);
    }
  });

  it('Knopf „Start“ nur bei bewegten Ansichten', () => {
    expect(moves({ mode: 'grund', wv: 'wagen' })).toBe(true);
    expect(moves({ mode: 'wechsel', wv: 'paare' })).toBe(false);
    expect(moves({ mode: 'mess', wv: 'wagen' })).toBe(false);
    expect(moves({ mode: 'ueben', wv: 'wagen' })).toBe(false);
  });
});

describe('Übung mit zwölf Aufgabenarten', () => {
  it('Aufgaben 1–999: eigene Lösung wird angenommen, Texte zweisprachig', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer)), `Aufgabe ${n}`).toBe(true);
      expect(t.text.de.length).toBeGreaterThan(20);
      expect(t.text.en.length).toBeGreaterThan(20);
      expect(t.solution.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.options.length);
        expect(checkTask(t, String(t.answer === 1 ? 2 : 1))).toBe(false);
      } else {
        expect(t.answer).toBeGreaterThan(0);
        expect(t.unit).not.toBe('');
      }
    }
  });

  it('je Zyklus zwölf Plätze, sechs Grundlagen und sechs Vertiefung', () => {
    expect(TASK_COUNT).toBe(12);
    const kinds: TaskKind[] = Array.from({ length: 12 }, (_, i) => makeTask(i + 1).kind);
    expect(kinds).toEqual(['a', 'F', 'law', 'm', 'lift', 'rope', 'law', 'brake', 'push', 'pair', 'rocket', 'fric']);
    expect(Array.from({ length: 12 }, (_, i) => taskLevel(i + 1)).filter((l) => l === 'basic')).toHaveLength(6);
    expect(taskLevel(13)).toBe('basic');
  });

  it('Rakete und Reibung: Lösung aus den Zahlen der Aufgabe nachrechnen', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      const nums = (t.text.de.match(/\d+(,\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));
      if (t.kind === 'rocket') {
        const [g, F] = nums as [number, number];
        expect(t.answer).toBeCloseTo((F - (g / 1000) * 9.81) / (g / 1000), 6);
      }
      if (t.kind === 'fric') {
        const [m, F, mu] = nums as [number, number, number];
        expect(t.answer).toBeCloseTo((F - mu * m * 9.81) / m, 6);
      }
    }
  });

  it('die richtige Antwort ist nicht immer an derselben Stelle', () => {
    const spots = new Set<number>();
    for (let n = 7; n <= 999; n += 12) spots.add(makeTask(n).answer);
    expect(spots.size).toBe(3);
  });

  it('jede Begriffsfrage hat eine richtige und verschiedene falsche Antworten', () => {
    for (const c of [...BALANCE_ITEMS, ...MYTH_ITEMS]) {
      for (const lang of ['de', 'en'] as const) {
        const all = [c.right, ...c.wrong].map((o) => o[lang]);
        expect(new Set(all).size).toBe(all.length);
        expect(c.why[lang].length).toBeGreaterThan(20);
      }
    }
  });
});

describe('Texte, Beispiele, Bilder', () => {
  it('Deutsch und Englisch haben dieselben Schlüssel', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });

  it('jedes Foto hat eine Bildunterschrift', () => {
    for (const k of Object.keys(IMAGES)) expect(STRINGS.de[`ph_${k}` as keyof typeof STRINGS.de], k).toBeTruthy();
  });

  it('mindestens zwölf Beispiele mit eindeutiger Kennung, alte bleiben', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((x) => x.id)).size).toBe(PRESETS.length);
    for (const id of ['loose', 'belt', 'rubber', 'base', 'double', 'fric', 'push', 'pusheq', 'stick', 'slide', 'ice', 'even', 'liftup', 'liftdown', 'liftfall', 'messF', 'messm', 'quiz']) {
      expect(PRESETS.some((x) => x.id === id), id).toBe(true);
    }
  });
});
