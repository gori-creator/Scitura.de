/**
 * Tests der Simulation „k-nächste Nachbarn“. Die Vergleichswerte kommen aus
 * einer eigenen, einfachen Umsetzung (alle Abstände mit Gleitkommazahlen
 * rechnen, vollständig sortieren, Stimmen zählen), nicht aus der Rechenlogik.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, Formatter, sanitize, seededRandom } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/naechste-nachbarn';
import { FILMS, MY_STARS, PROFILES, SETS, setOf, value, indexOfValue, pointName } from '../src/simulations/informatik/naechste-nachbarn/data';
import {
  bestK,
  cellCentre,
  classGrid,
  classify,
  decodePoints,
  distanceCount,
  encodePoints,
  errorCurve,
  GRID,
  MAX_POINTS,
  mistakes,
  nearestProfiles,
  neighbours,
  parseStars,
  profileDistance,
  recommend,
  vote,
  type Cls,
  type Metric,
  type Point,
  type Query,
  type Scale,
} from '../src/simulations/informatik/naechste-nachbarn/model';
import { boxDistance, CELLS, freeSpot, leaderSpot, overlaps, type Box } from '../src/simulations/informatik/naechste-nachbarn/parts';
import { distanceMessage, compare } from '../src/simulations/informatik/naechste-nachbarn/scene-distance';
import { distanceLines, FIND_STEPS, findMessage, findResult, scaleLine } from '../src/simulations/informatik/naechste-nachbarn/scene-find';
import { curves, kMessage } from '../src/simulations/informatik/naechste-nachbarn/scene-k';
import { BALL_QUERY, mythMessage, MYTHS, mythValues, UNIT_QUERY } from '../src/simulations/informatik/naechste-nachbarn/scene-myths';
import { tipMessage } from '../src/simulations/informatik/naechste-nachbarn/scene-daily';
import { STRINGS } from '../src/simulations/informatik/naechste-nachbarn/strings';
import { BASIC_FACTS, checkTask, DEEP_FACTS, makeTask, TASK_COUNT } from '../src/simulations/informatik/naechste-nachbarn/tasks';
import { TASK_TILE } from '../src/simulations/informatik/naechste-nachbarn/scene-quiz';
import { IMAGES } from '../src/simulations/informatik/naechste-nachbarn/tiles';

const LANGS = ['de', 'en'] as const;
const view = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key]!, vars),
});
const de = view('de');
const BAD = /undefined|NaN|[{}]/;
const OBST = setOf('obst');

/* ------------------------------------------------------------------ */
/* Unabhängige zweite Umsetzung                                        */
/* ------------------------------------------------------------------ */

/** Echte Werte je Skalierung; die Rasterschritte sind 5 g und 0,1 cm. */
function coords(p: Query, scale: Scale): [number, number] {
  if (scale === 'n') return [p.x / 5, p.y / 5];
  const g = 50 + 5 * p.x;
  const cm = 4 + p.y / 10;
  return scale === 'g' ? [g, cm] : [g / 1000, cm];
}
function refDistance(a: Query, b: Query, metric: Metric, scale: Scale): number {
  const [ax, ay] = coords(a, scale);
  const [bx, by] = coords(b, scale);
  return metric === 'e' ? Math.hypot(ax - bx, ay - by) : Math.abs(ax - bx) + Math.abs(ay - by);
}
function refOrder(points: readonly Point[], q: Query, metric: Metric, scale: Scale): number[] {
  return points
    .map((p, i) => ({ i, d: refDistance(q, p, metric, scale) }))
    .sort((a, b) => (Math.abs(a.d - b.d) < 1e-9 ? a.i - b.i : a.d - b.d))
    .map((x) => x.i);
}
function refClass(points: readonly Point[], q: Query, k: number, metric: Metric, scale: Scale): number {
  const near = refOrder(points, q, metric, scale).slice(0, k);
  const counts = [0, 0, 0];
  for (const i of near) counts[points[i]!.c]!++;
  const top = Math.max(...counts);
  return points[near.find((i) => counts[points[i]!.c] === top)!]!.c;
}
function randomPoints(seed: number, n: number, span: number = GRID): Point[] {
  const rand = seededRandom(seed);
  return Array.from({ length: n }, () => ({ x: Math.floor(rand() * (span + 1)), y: Math.floor(rand() * (span + 1)), c: Math.floor(rand() * 3) as Cls }));
}

describe('Nachbarn und Entscheidung gegen die zweite Umsetzung', () => {
  it('Reihenfolge und Klasse für viele Datensätze, alle k, beide Maße, alle Skalierungen', () => {
    let checked = 0;
    for (let seed = 1; seed <= 60; seed++) {
      // Kleine Spannweiten erzeugen viele gleiche Abstände
      const points = randomPoints(seed, 3 + (seed % 20), seed % 3 ? GRID : 6);
      const queries = randomPoints(seed + 500, 4, seed % 3 ? GRID : 6);
      for (const q of queries)
        for (const metric of ['e', 'm'] as const)
          for (const scale of ['n', 'g', 'kg'] as const) {
            const near = neighbours(points, q, metric, scale);
            expect(near.map((n) => n.i)).toEqual(refOrder(points, q, metric, scale));
            for (const n of near) expect(n.d).toBeCloseTo(refDistance(q, points[n.i]!, metric, scale), 9);
            for (let k = 1; k <= points.length; k++) {
              expect(classify(points, q, k, metric, scale)).toBe(refClass(points, q, k, metric, scale));
              checked++;
            }
          }
    }
    expect(checked).toBeGreaterThan(10000);
  });
  it('Randfälle: ein Beispiel, k größer als die Zahl der Beispiele, gleiche Punkte', () => {
    const one: Point[] = [{ x: 3, y: 3, c: 2 }];
    expect(classify(one, { x: 50, y: 0 }, 1)).toBe(2);
    expect(vote(neighbours(one, { x: 0, y: 0 }), 99).k).toBe(1);
    const same: Point[] = [
      { x: 5, y: 5, c: 1 },
      { x: 5, y: 5, c: 0 },
    ];
    expect(neighbours(same, { x: 5, y: 5 }).map((n) => n.i)).toEqual([0, 1]);
    expect(classify(same, { x: 5, y: 5 }, 1)).toBe(1);
  });
});

describe('Gleichstand', () => {
  const points: Point[] = [
    { x: 20, y: 20, c: 0 },
    { x: 14, y: 20, c: 1 },
    { x: 26, y: 20, c: 1 },
    { x: 20, y: 30, c: 0 },
  ];
  it('bei 2 : 2 entscheidet der nächste Nachbar der führenden Klassen', () => {
    const r = vote(neighbours(points, { x: 19, y: 20 }), 4);
    expect(r.tie).toBe(true);
    expect(r.counts).toEqual([2, 2, 0]);
    expect(r.winner).toBe(0);
    expect(vote(neighbours(points, { x: 15, y: 20 }), 4).winner).toBe(1);
  });
  it('der allernächste zählt nicht, wenn seine Klasse weniger Stimmen hat', () => {
    const list: Point[] = [
      { x: 10, y: 10, c: 2 },
      { x: 12, y: 10, c: 0 },
      { x: 13, y: 10, c: 0 },
      { x: 14, y: 10, c: 1 },
      { x: 15, y: 10, c: 1 },
    ];
    const r = vote(neighbours(list, { x: 10, y: 10 }), 5);
    expect(r).toMatchObject({ tie: true, winner: 0 });
  });
  it('Meldung nennt den entscheidenden Punkt', () => {
    const s = { set: OBST, q: { x: 28, y: 40 }, k: 4, metric: 'e' as const, step: 8, hidden: false };
    expect(findResult(s).vote).toMatchObject({ tie: true, counts: [2, 2, 0], winner: 1 });
    const m = findMessage(de, s);
    expect(m.text).toContain('Gleichstand');
    expect(m.text).toContain(pointName(findResult(s).near[0]!.i));
    expect(m.text).toContain('Orange');
  });
});

describe('Beispiele und Prüfwerte', () => {
  it('190 g und 8,0 cm: die Antwort hängt von k ab', () => {
    const q = { x: indexOfValue(OBST.features[0], 190), y: indexOfValue(OBST.features[1], 8) };
    expect(q).toEqual({ x: 28, y: 40 });
    expect([1, 3, 5, 7].map((k) => classify(OBST.train, q, k))).toEqual([1, 0, 0, 1]);
    expect(vote(neighbours(OBST.train, q), 3).counts).toEqual([2, 1, 0]);
    expect(vote(neighbours(OBST.train, q), 7).counts).toEqual([3, 4, 0]);
  });
  it('Normieren ändert die Reihenfolge im gezeigten Beispiel wirklich', () => {
    const q = { x: indexOfValue(OBST.features[0], 195), y: indexOfValue(OBST.features[1], 6) };
    const all = compare({ set: OBST, q, k: 3, metric: 'e' });
    expect(all.map((a) => a.scale)).toEqual(['g', 'kg', 'n']);
    expect(all.map((a) => a.vote.winner)).toEqual([1, 2, 0]);
    const orders = all.map((a) => a.near.slice(0, 3).map((n) => n.i).join());
    expect(new Set(orders).size).toBe(3);
    const msg = distanceMessage(de, { set: OBST, q, k: 3, metric: 'e', scale: 'g', hidden: false });
    expect(msg.text).toContain('Gramm: Orange');
    expect(msg.text).toContain('Kilogramm: Zitrone');
    expect(msg.text).toContain('normiert: Apfel');
  });
  it('die Abstandsrechnung stimmt: Skalenwerte, Kreis und Raute', () => {
    const s = { set: OBST, q: { x: 28, y: 40 }, metric: 'e' as const };
    expect(scaleLine(de, OBST, 0, 28)).toBe('u = (190 − 50) : 25 = 5,6');
    expect(scaleLine(de, OBST, 1, 40)).toBe('v = (8 − 4) · 2 = 8');
    // Punkt A: (18 | 27), also Δu = 2, Δv = 2,6
    expect(distanceLines(de, s, 0)).toEqual(['Δu = |3,6 − 5,6| = 2', 'Δv = |5,4 − 8| = 2,6', 'd = √(2² + 2,6²)', 'd = √10,76 ≈ 3,28']);
    expect(distanceLines(de, { ...s, metric: 'm' }, 0).at(-1)).toBe('d = 2 + 2,6 = 4,6');
    expect(neighbours(OBST.train, { x: 0, y: 0 }, 'e')[0]!.d).toBeGreaterThan(0);
  });
  it('Testfehler: k = 1 folgt dem Ausreißer, sehr großes k nimmt die Mehrheit', () => {
    const curve = curves(OBST, 'e');
    expect(OBST.train).toHaveLength(25);
    expect(OBST.test).toHaveLength(15);
    expect([curve.test[0], curve.test[2], curve.test[24]]).toEqual([3, 1, 9]);
    expect([curve.train[0], curve.train[24]]).toEqual([0, 15]);
    expect(bestK(curve.test)).toBe(3);
    // k = alle: überall Äpfel (häufigste Klasse)
    for (const p of OBST.test) expect(classify(OBST.train, p, 25)).toBe(0);
    expect(kMessage(de, { set: OBST, k: 25, metric: 'e', hidden: false }).text).toContain('Apfel');
    expect(kMessage(de, { set: OBST, k: 1, metric: 'e', hidden: false }).text).toContain('3 von 15');
  });
  it('die Fehlerkurve gleicht den einzeln gezählten Fehlern, auch für Manhattan und Bücher', () => {
    for (const s of SETS)
      for (const metric of ['e', 'm'] as const) {
        const curve = errorCurve(s.train, s.test, metric);
        curve.forEach((e, j) => expect(e).toBe(mistakes(s.train, s.test, j + 1, metric)));
        curve.forEach((e, j) => expect(e).toBe(s.test.filter((p) => refClassSet(s.train, p, j + 1, metric) !== p.c).length));
      }
  });
  it('Daten: Werte im Raster, keine doppelten Stellen, alle Klassen kommen vor', () => {
    for (const s of SETS) {
      const all = [...s.train, ...s.test];
      for (const p of all) {
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.x).toBeLessThanOrEqual(GRID);
        expect(p.y).toBeLessThanOrEqual(GRID);
      }
      expect(new Set(s.train.map((p) => `${p.x},${p.y}`)).size).toBe(s.train.length);
      expect(new Set(s.train.map((p) => p.c)).size).toBe(3);
      expect(s.train.length).toBeLessThanOrEqual(MAX_POINTS);
      for (const f of s.features) for (let i = 0; i <= GRID; i++) expect(indexOfValue(f, value(f, i))).toBe(i);
    }
  });
});

/** Die zweite Umsetzung in Skaleneinheiten: gilt für beide Datensätze. */
function refClassSet(points: readonly Point[], q: Query, k: number, metric: Metric): number {
  return refClass(points, q, k, metric, 'n');
}

describe('Entscheidungsgrenze', () => {
  it('jede Zelle stimmt mit der Klassifikation ihres Mittelpunkts überein', () => {
    for (const metric of ['e', 'm'] as const)
      for (const [seed, k] of [
        [3, 1],
        [4, 4],
        [5, 7],
      ] as const) {
        const points = randomPoints(seed, 20);
        const grid = classGrid(points, k, metric, CELLS);
        for (let row = 0; row < CELLS; row += 3)
          for (let col = 0; col < CELLS; col += 3) {
            const c = cellCentre(col, row, CELLS);
            expect(grid[row * CELLS + col]).toBe(classify(points, c, k, metric));
            expect(grid[row * CELLS + col]).toBe(refClass(points, c, k, metric, 'n'));
          }
      }
  });
  it('k = 1 ergibt an jedem Punkt seine Klasse, k = alle überall die gleiche', () => {
    for (const p of OBST.train) expect(classify(OBST.train, p, 1)).toBe(p.c);
    expect(new Set(classGrid(OBST.train, OBST.train.length, 'e', 20)).size).toBe(1);
  });
  it('die Fläche bleibt flüssig: größte Punktzahl in weniger als 200 ms', () => {
    const points = randomPoints(9, MAX_POINTS);
    const t = performance.now();
    classGrid(points, 25, 'e', CELLS);
    expect(performance.now() - t).toBeLessThan(200);
    expect(CELLS).toBeLessThanOrEqual(60);
  });
  it('eigene Punkte überstehen den Link; Unsinn wird verworfen', () => {
    for (let seed = 1; seed < 40; seed++) {
      const points = randomPoints(seed, 1 + (seed % MAX_POINTS));
      expect(decodePoints(encodePoints(points))).toEqual(points);
    }
    for (const bad of ['', 'ab', 'abc', '00z', '003', '-10', 'z00', '000'.repeat(MAX_POINTS + 1)]) expect(decodePoints(bad)).toBeNull();
  });
});

describe('Beschriftungen', () => {
  const inside: Box = { x: 0, y: 0, w: 200, h: 200 };
  it('frei heißt: kein Kasten überlappt und der eigene Punkt ist am nächsten', () => {
    const others = [
      [100, 100],
      [112, 100],
    ] as const;
    const box = freeSpot(100, 100, 12, 14, [{ x: 95, y: 95, w: 10, h: 10 }, { x: 107, y: 95, w: 10, h: 10 }], inside, others)!;
    expect(box).not.toBeNull();
    expect(boxDistance(box, 112, 100)).toBeGreaterThan(boxDistance(box, 100, 100));
  });
  it('mit Führungslinie, wenn ringsum belegt', () => {
    const wall: Box[] = [];
    for (let dx = -20; dx <= 20; dx += 10) for (const dy of [-20, 20]) wall.push({ x: 100 + dx, y: 100 + dy, w: 4, h: 4 });
    const spot = leaderSpot(100, 100, 12, 14, wall, inside)!;
    expect(spot).not.toBeNull();
    expect(wall.some((t) => overlaps(spot.box, t))).toBe(false);
  });
});

describe('Aufwand und Empfehlung', () => {
  it('Abstände = Beispiele · neue Objekte', () => {
    expect(distanceCount(25, 4)).toBe(100);
    expect(distanceCount(1_000_000, 100)).toBe(100_000_000);
  });
  it('ähnlichste Profile und Empfehlung wie von Hand', () => {
    expect(profileDistance([5, 2, 4, 0, 0, 0], PROFILES[0]!.stars)).toBe(0 + 0 + 1);
    const near = nearestProfiles(MY_STARS, PROFILES);
    expect(near.slice(0, 3).map((n) => n.p.name)).toEqual(['Ada', 'Emil', 'Cem']);
    const tips = recommend(MY_STARS, PROFILES, 3);
    expect(FILMS[tips[0]!.item]!.de).toBe('Roboter im Garten');
    expect(tips[0]!.mean).toBe((4 + 3 + 5) / 3);
    // Mit allen Profilen gewinnt ein anderer Titel
    expect(recommend(MY_STARS, PROFILES, 7)[0]!.item).not.toBe(tips[0]!.item);
  });
  it('Sternetext aus dem Link; Meldungen für alle Fälle', () => {
    expect(parseStars('123450', 6, MY_STARS)).toEqual([1, 2, 3, 4, 5, 0]);
    for (const bad of ['', '12', '999999', 'abcdef', '-10000']) expect(parseStars(bad, 6, MY_STARS)).toEqual([...MY_STARS]);
    for (const mine of [MY_STARS, [1, 1, 1, 1, 1, 1], [0, 0, 0, 0, 0, 0]])
      for (const lang of LANGS) expect(tipMessage(view(lang), { mine, k: 3, hidden: false }).text).not.toMatch(BAD);
  });
});

describe('Irrtümer', () => {
  it('die Gegenbeispiele belegen die Behauptung aus den Daten', () => {
    const v = mythValues(de);
    const g = neighbours(OBST.train, UNIT_QUERY, 'e', 'g')[0]!;
    const n = neighbours(OBST.train, UNIT_QUERY)[0]!;
    expect(g.i).not.toBe(n.i);
    expect(g.c).not.toBe(n.c);
    expect(v.g).toBe(pointName(g.i));
    expect(classify(OBST.train, BALL_QUERY, 3)).toBe(2);
    expect(v.ball).toBe('Zitrone');
  });
  it('alle Meldungen in beiden Sprachen vollständig', () => {
    for (let which = 1; which <= MYTHS; which++)
      for (const lang of LANGS) {
        expect(mythMessage(view(lang), { which, hidden: false }).text).not.toMatch(BAD);
        expect(view(lang).tr(`myth${which}Detail`, mythValues(view(lang)))).not.toMatch(BAD);
        expect(view(lang).tr(`myth${which}Claim`)).not.toMatch(BAD);
      }
    expect(mythMessage(de, { which: 1, hidden: true }).text).toBe(STRINGS.de.guess);
  });
});

describe('Meldungen und verdeckte Ansicht', () => {
  it('jeder Schritt hat einen vollständigen Satz, verdeckt ohne Ergebnis', () => {
    for (const set of SETS)
      for (const metric of ['e', 'm'] as const)
        for (let step = 1; step <= FIND_STEPS; step++)
          for (const lang of LANGS) {
            const s = { set, q: { x: 25, y: 25 }, k: 4, metric, step, hidden: false };
            expect(findMessage(view(lang), s).text).not.toMatch(BAD);
            if (step >= 7) expect(findMessage(view(lang), { ...s, hidden: true }).text).toBe(view(lang).tr('guess'));
          }
    for (let k = 1; k <= 25; k++) for (const set of SETS) expect(kMessage(de, { set, k, metric: 'e', hidden: false }).text).not.toMatch(BAD);
  });
  it('Texte: Englisch hat alle Schlüssel und gleiche Platzhalter', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    const vars = (s: string) => [...s.matchAll(/\{(\w+)[|}]/g)].map((m) => m[1]).sort();
    for (const key of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(vars(STRINGS.en[key]), key).toEqual(vars(STRINGS.de[key]));
  });
});

describe('Aufgaben 1–999', () => {
  const tasks = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));
  it('zwölf Arten auf zwei Niveaus, reproduzierbar', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(tasks.slice(0, 12).map((t) => t.kind)).size).toBe(12);
    expect(tasks.filter((t) => t.level === 'basic').length).toBeGreaterThan(480);
    expect(makeTask(77)).toEqual(makeTask(77));
    expect(TASK_TILE).toHaveLength(12);
  });
  it('die Lösung wird angenommen, andere Antworten nicht; Texte vollständig', () => {
    for (const t of tasks) {
      const right = t.options ? String(t.answer + 1) : String(t.answer);
      expect(checkTask(t, right), `Aufgabe ${t.n}`).toBe('ok');
      expect(checkTask(t, t.options ? String(((t.answer + 1) % t.options.length) + 1) : String(t.answer + 1))).toBe('wrong');
      for (const lang of LANGS) {
        expect(t.question[lang]).not.toMatch(/undefined|NaN/);
        expect(t.solution[lang]).not.toMatch(/undefined|NaN/);
        if (t.options) expect(new Set(t.options.map((o) => o[lang])).size, `Aufgabe ${t.n}`).toBe(t.options.length);
      }
    }
  });
  it('Lösungen mit eigener Rechnung nachgeprüft', () => {
    const n = (s: string) => Number(s.replace(',', '.'));
    const cls = ['Apfel', 'Orange', 'Zitrone'];
    for (const t of tasks) {
      const rows = t.table?.rows.map((r) => r.map((c) => c.de)) ?? [];
      const q = t.grid?.query;
      if (t.kind === 1) expect(t.answer).toBeCloseTo(Math.hypot(t.grid!.points[0]!.x - q!.x, t.grid!.points[0]!.y - q!.y), 9);
      if (t.kind === 2) expect(t.answer).toBe(Math.abs(t.grid!.points[0]!.x - q!.x) + Math.abs(t.grid!.points[0]!.y - q!.y));
      if (t.kind === 3 || t.kind === 7) {
        const k = t.kind === 3 ? 3 : 4;
        const near = [...rows].sort((a, b) => n(a[2]!) - n(b[2]!)).slice(0, k);
        const counts = cls.map((c) => near.filter((r) => r[1] === c).length);
        const top = Math.max(...counts);
        expect(t.options![t.answer]!.de).toBe(near.find((r) => counts[cls.indexOf(r[1]!)] === top)![1]);
        expect(counts.filter((c) => c === top)).toHaveLength(t.kind === 3 ? 1 : 2);
        expect(new Set(rows.map((r) => r[2])).size).toBe(rows.length);
      }
      if (t.kind === 4) {
        const d = t.grid!.points.map((p) => Math.hypot(p.x - q!.x, p.y - q!.y));
        expect(d.filter((x) => x === Math.min(...d))).toHaveLength(1);
        expect(t.answer).toBe(d.indexOf(Math.min(...d)));
      }
      if (t.grid) for (const p of [...t.grid.points, t.grid.query]) expect(Math.min(p.x, p.y) >= 0 && Math.max(p.x, p.y) <= t.grid.size, `Aufgabe ${t.n}`).toBe(true);
      if (t.kind === 9) {
        const at = (kg: boolean) => rows.map((r) => Math.hypot(n(r[1]!) * (kg ? 0.001 : 1), n(r[2]!)));
        const best = (d: number[]) => rows[d.indexOf(Math.min(...d))]![0];
        expect(best(at(true))).toBe(t.options![t.answer]!.de);
        expect(best(at(false))).not.toBe(best(at(true)));
      }
      if (t.kind === 10) {
        const errors = rows.map((r) => n(r[1]!));
        expect(errors.filter((e) => e === Math.min(...errors))).toHaveLength(1);
        expect(t.answer).toBe(n(rows[errors.indexOf(Math.min(...errors))]![0]!));
      }
      if (t.kind === 11) {
        const counts = rows.map((r) => n(r[1]!));
        expect(counts.filter((c) => c === Math.max(...counts))).toHaveLength(1);
        expect(t.answer).toBe(counts.indexOf(Math.max(...counts)));
      }
    }
  });
  it('Wissensfragen: die erste Antwort ist immer die richtige Quelle', () => {
    for (const t of tasks.filter((x) => x.kind === 6 || x.kind === 12)) {
      const fact = (t.kind === 6 ? BASIC_FACTS : DEEP_FACTS)[Math.floor((t.n - 1) / 12) % 4]!;
      expect(t.options![t.answer]).toEqual(fact.items[0]);
      expect(t.solution).toEqual(fact.why);
    }
  });
  it('ungültige Eingaben', () => {
    const num = makeTask(1);
    const opt = makeTask(3);
    for (const bad of ['', 'x', '1e3', '--2', '9999999']) expect(checkTask(num, bad)).toBe('invalid');
    for (const bad of ['0', '4', '1,5']) expect(checkTask(opt, bad)).toBe('invalid');
    expect(checkTask(makeTask(8), ` ${makeTask(8).answer},0 `.trim())).toBe('ok');
  });
});

describe('Simulation', () => {
  const byKey = new Map<string, (typeof sim.params)[number]>(sim.params.map((p) => [p.key, p]));
  it('jeder Wert jedes Beispiels kommt an', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(6);
    expect(new Set(sim.presets!.map((p) => p.id)).size).toBe(sim.presets!.length);
    for (const preset of sim.presets!) {
      for (const [key, v] of Object.entries(preset.values)) {
        const def = byKey.get(key);
        expect(def, `${preset.id}: ${key}`).toBeDefined();
        expect(sanitize(def!, v), `${preset.id}: ${key}`).toBe(v);
      }
    }
  });
  it('kaputte Links fallen auf gültige Werte', () => {
    const junk: Record<string, unknown> = { mode: 'nix', ds: '', k: '-5', om: '99999', od: 'x', bh: -1, bs: 1e9, qn: '0', kk: '50', an: '-3', sc: 'x', wz: 'x', nx: 'NaN', ir: 77 };
    for (const [key, raw] of Object.entries(junk)) {
      const def = byKey.get(key)!;
      const v = sanitize(def, raw);
      if (def.type === 'number') expect(v).toBeGreaterThanOrEqual(def.min!), expect(v).toBeLessThanOrEqual(def.max!);
      else if (def.type === 'choice') expect(def.options.map((o) => o.value)).toContain(v);
    }
  });
  it('die Startwerte sind das Beispiel mit 190 g und 8,0 cm', () => {
    const def = defaultValues(sim.params) as Record<string, unknown>;
    expect([def.mode, def.om, def.od, def.k]).toEqual(['finden', 190, 8, 5]);
  });
  it('jeder Bildschlüssel steht in docs/BILDER.md, übernommene Dateien sind vorhanden', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    for (const file of Object.values(IMAGES)) expect(doc).toContain(`src/assets/sims/naechste-nachbarn/${file}`);
    for (const key of ['apfel', 'orange', 'waage', 'lineal', 'taxi', 'regal', 'karteikasten', 'obstschale', 'laptop'] as const) expect(existsSync(`src/assets/sims/naechste-nachbarn/${IMAGES[key]}`)).toBe(true);
  });
  it('die Zahlen im Lernmaterial stimmen', () => {
    for (const lang of LANGS) {
      const md = readFileSync(`src/content/simulations/${lang}/naechste-nachbarn.md`, 'utf8');
      const curve = curves(OBST, 'e');
      for (const k of [1, 3, 25]) expect(md).toContain(`| ${k} | ${curve.train[k - 1]} | ${curve.test[k - 1]} |`);
      expect(md.split('\n').length).toBeGreaterThanOrEqual(125);
    }
  });
});
