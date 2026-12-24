import { describe, expect, it } from 'vitest';
import * as M from '../src/simulations/mathematik/bauzeichnungen/model';
import { BASIC, checkTask, makeTask, MAX_TASK, parseNumber, TASK_COUNT, VIEW_BODIES, viewSignature, viewSolid } from '../src/simulations/mathematik/bauzeichnungen/tasks';
import { roofMessage } from '../src/simulations/mathematik/bauzeichnungen/scene-roof';
import { viewsMessage } from '../src/simulations/mathematik/bauzeichnungen/scene-views';
import { PRESETS } from '../src/simulations/mathematik/bauzeichnungen/presets';
import { plain } from '../src/simulations/mathematik/bauzeichnungen/math';
import { IMAGES, CAPTIONS } from '../src/simulations/mathematik/bauzeichnungen/tiles';
import { DRAWINGS } from '../src/simulations/mathematik/bauzeichnungen/drawings';

/** Alle 4^9 Baupläne, einmal erzeugt – unabhängiger Vergleich für `sameViews`. */
const ALL_PLANS: number[][][] = Array.from({ length: 4 ** 9 }, (_, n) => {
  const flat = Array.from({ length: 9 }, (__, i) => Math.floor(n / 4 ** i) % 4);
  return [flat.slice(0, 3), flat.slice(3, 6), flat.slice(6, 9)];
});

/** Die drei Ansichten als Text, hier noch einmal selbst ausgerechnet. */
const seen = (h: number[][]): string => {
  const front: number[] = [0, 0, 0];
  const side: number[] = [0, 0, 0];
  let top = '';
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) {
      const x = h[r]![c]!;
      if (x > front[c]!) front[c] = x;
      if (x > side[r]!) side[r] = x;
      top += x > 0 ? '1' : '0';
    }
  return `${front.join('')}-${side.join('')}-${top}`;
};

const BY_VIEWS = new Map<string, number[][][]>();
for (const h of ALL_PLANS) {
  const key = seen(h);
  const list = BY_VIEWS.get(key);
  if (list) list.push(h);
  else BY_VIEWS.set(key, [h]);
}
const count = (h: number[][]): number => h.flat().reduce((s, x) => s + x, 0);

/** Werte eines Beispiels nach Schlüssel. */
const preset = (id: string): Record<string, unknown> => PRESETS.find((p) => p.id === id)!.values;

describe('Körper', () => {
  const dims = { a: 10, b: 6, h: 3, d: 2 };
  const solids = Object.fromEntries(M.BODY_IDS.map((id) => [id, M.body(id, dims.a, dims.b, dims.h, dims.d)]));

  it('Volumen wie von Hand gerechnet', () => {
    expect(M.volume(solids.quader!)).toBeCloseTo(10 * 6 * 3, 9);
    expect(M.volume(solids.haus!)).toBeCloseTo(10 * 6 * 3 + (10 * 6 * 2) / 2, 9);
    expect(M.volume(solids.pult!)).toBeCloseTo(10 * 6 * 3 + (10 * 6 * 2) / 2, 9);
  });

  it('alle Körper sind geschlossen: jede Kante gehört zu genau zwei Flächen', () => {
    for (const [id, s] of Object.entries(solids)) {
      const use = new Map<string, number>();
      for (const f of s.f)
        f.forEach((p, i) => {
          const q = f[(i + 1) % f.length]!;
          const key = p < q ? `${p}-${q}` : `${q}-${p}`;
          use.set(key, (use.get(key) ?? 0) + 1);
        });
      expect([...use.values()].every((n) => n === 2), id).toBe(true);
      expect(M.volume(s), id).toBeGreaterThan(0);
    }
  });

  it('Aufriss und Grundriss sind so breit wie der Körper, der Seitenriss so breit wie er tief ist', () => {
    for (const [id, s] of Object.entries(solids)) {
      const span = (pr: M.Projection) => {
        const u = s.v.map((p) => pr.u(p));
        return Math.max(...u) - Math.min(...u);
      };
      expect(span(M.FRONT), id).toBeCloseTo(span(M.TOP), 9);
      const y = s.v.map((p) => p[1]);
      expect(span(M.leftSide(Math.max(...y))), id).toBeCloseTo(Math.max(...y) - Math.min(...y), 9);
    }
  });

  it('Projektionsmethode 1: Vorderseite liegt im Grundriss unten und im Seitenriss rechts', () => {
    const front = [0, 0, 0] as const;
    const back = [0, 6, 0] as const;
    expect(M.TOP.v(front)).toBeLessThan(M.TOP.v(back));
    expect(M.leftSide(6).u(front)).toBeGreaterThan(M.leftSide(6).u(back));
    // Links im Körper bleibt links im Aufriss und im Grundriss
    expect(M.FRONT.u([0, 0, 0])).toBeLessThan(M.FRONT.u([10, 0, 0]));
  });

  it('gestrichelt nur dort, wo wirklich etwas verdeckt ist', () => {
    const q = solids.quader!;
    for (const pr of [M.FRONT, M.TOP, M.leftSide(6)]) expect(M.visibleDashes(M.projectLines(q, pr))).toBe(false);
    // Die Rinne ist von vorn verdeckt, von links und von oben zu sehen
    const nut = solids.nut!;
    expect(M.visibleDashes(M.projectLines(nut, M.FRONT))).toBe(true);
    expect(M.visibleDashes(M.projectLines(nut, M.leftSide(6)))).toBe(false);
    expect(M.visibleDashes(M.projectLines(nut, M.TOP))).toBe(false);
  });

  it('Schrägbild: genau drei verdeckte Kanten beim Quader, Tiefe mit k verkürzt', () => {
    const pr = M.oblique(45, 0.5);
    const lines = M.projectLines(solids.quader!, pr);
    expect(lines.filter((l) => l.hidden).length).toBe(3);
    const du = pr.u([0, 6, 0]) - pr.u([0, 0, 0]);
    const dv = pr.v([0, 6, 0]) - pr.v([0, 0, 0]);
    expect(Math.hypot(du, dv)).toBeCloseTo(3, 9);
    expect(du).toBeCloseTo(dv, 9);
    // Vorderfläche unverzerrt
    expect(pr.u([10, 0, 0]) - pr.u([0, 0, 0])).toBeCloseTo(10, 9);
    expect(pr.v([0, 0, 3]) - pr.v([0, 0, 0])).toBeCloseTo(3, 9);
  });

  it('Blickrichtung passt zum Bild: entlang w verschoben ändert sich das Bild nicht', () => {
    for (const pr of [M.FRONT, M.TOP, M.leftSide(6), M.oblique(30, 0.7), M.ISO, M.turned(40), M.turned(-135)]) {
      const p = [1, 2, 3] as const;
      const q = [1 + 2 * pr.w[0], 2 + 2 * pr.w[1], 3 + 2 * pr.w[2]] as const;
      expect(pr.u(q)).toBeCloseTo(pr.u(p), 9);
      expect(pr.v(q)).toBeCloseTo(pr.v(p), 9);
    }
  });

  it('die drei Bilder der Zuordnungsaufgabe sind bei jedem Körper verschieden', () => {
    for (const c of VIEW_BODIES) {
      const s = viewSolid(c);
      const all = (['front', 'side', 'top'] as const).map((k) => viewSignature(s, k));
      expect(new Set(all).size, c.id).toBe(3);
    }
  });
});

describe('Dach', () => {
  const rad = (x: number) => (x * Math.PI) / 180;
  it('Dachfläche = Grundfläche : cos β, und die Summe der umgeklappten Flächen ergibt dasselbe', () => {
    for (const id of M.ROOF_IDS)
      for (const [a, b] of [[9, 5], [10, 6], [14, 8]] as const)
        for (const beta of [15, 35, 45, 60]) {
          const r = M.roof(id, a, b, beta);
          expect(r.real).toBeCloseTo((a * b) / Math.cos(rad(beta)), 8);
          expect(r.inPlan).toBeCloseTo(a * b, 8);
          const sum = M.roofFaces(id, a, b, beta).reduce((s, f) => s + M.polygonArea(f.poly) * f.count, 0);
          expect(sum, `${id} ${a}×${b} ${beta}°`).toBeCloseTo(r.real, 8);
          const flat = M.roofFaces(id, a, b, beta, 0).reduce((s, f) => s + M.polygonArea(f.poly) * f.count, 0);
          expect(flat).toBeCloseTo(a * b, 8);
        }
  });

  it('Höhe und Schräge im rechtwinkligen Dreieck', () => {
    const r = M.roof('sattel', 10, 8, 35);
    expect(r.rise).toBeCloseTo(4 * Math.tan(rad(35)), 9);
    expect(r.s * r.s).toBeCloseTo(4 * 4 + r.rise * r.rise, 9);
  });

  it('Neigung in Prozent und Grad', () => {
    expect(M.percentFromDeg(45)).toBeCloseTo(100, 9);
    expect(M.degFromPercent(100)).toBeCloseTo(45, 9);
    expect(M.percentFromDeg(30)).toBeCloseTo(57.735, 3);
    for (const x of [5, 20, 50, 70]) expect(M.degFromPercent(M.percentFromDeg(x))).toBeCloseTo(x, 9);
  });
});

describe('Wohnung', () => {
  it('Raumflächen und Gesamtfläche', () => {
    const rooms = Object.fromEntries(M.PLANS.wohnung.rooms.map((r) => [r.id, M.roomArea(r)]));
    expect(rooms).toEqual({ wohnen: 20, schlafen: 14, kueche: 7.5, flur: 5, bad: 8.25 });
    expect(M.planArea('wohnung')).toBeCloseTo(54.75, 9);
  });

  it('Räume liegen innerhalb der Wohnung und überlappen nicht', () => {
    for (const id of M.PLAN_IDS) {
      const plan = M.PLANS[id];
      plan.rooms.forEach((a, i) => {
        expect(a.x >= 0 && a.y >= 0 && a.x + a.w <= plan.w && a.y + a.d <= plan.d, `${id} ${a.id}`).toBe(true);
        for (const b of plan.rooms.slice(i + 1)) expect(M.overlap(a, b), `${id} ${a.id}/${b.id}`).toBe(false);
      });
    }
  });

  it('Maßstab hin und zurück', () => {
    expect(M.onPaper(5, 100)).toBe(5);
    expect(M.onPaper(5, 50)).toBe(10);
    expect(M.inReality(7, 50)).toBe(3.5);
    for (const s of [50, 100, 200]) expect(M.inReality(M.onPaper(3.75, s), s)).toBeCloseTo(3.75, 12);
  });

  it('Möbel passen nur ganz in einen Raum und nicht aufeinander', () => {
    const plan = M.PLANS.wohnung;
    const bed: M.Piece = { id: 'doppelbett', x: 62, y: 2, turned: false };
    expect(M.fits(plan, bed, [])).toMatchObject({ ok: true, room: { id: 'schlafen' } });
    expect(M.fits(plan, { ...bed, x: 45 }, [])).toEqual({ ok: false, reason: 'wall' });
    expect(M.fits(plan, { id: 'sofa', x: 66, y: 3, turned: false }, [bed])).toEqual({ ok: false, reason: 'furniture' });
    expect(M.footprint({ ...bed, turned: true })).toMatchObject({ w: M.FURNITURE.doppelbett.d, d: M.FURNITURE.doppelbett.w });
  });

  it('gemerkte Möbel: schreiben, lesen und kaputte Links', () => {
    const list: M.Piece[] = [
      { id: 'bett', x: 5, y: 10, turned: false },
      { id: 'tisch', x: 0, y: 0, turned: true },
    ];
    expect(M.parsePieces(M.writePieces(list))).toEqual(list);
    expect(M.parsePieces('quatsch')).toEqual([]);
    expect(M.parsePieces('klavier:1:1:0;bett:a:b:c')).toEqual([]);
    expect(M.parsePieces(Array(30).fill('tisch:1:1:0').join(';')).length).toBeLessThanOrEqual(M.MAX_PIECES);
    for (const p of M.parsePieces('bett:999999:-5:1')) expect(M.fits(M.PLANS.wohnung, p, []).ok).toBe(false);
  });
});

describe('Treppe', () => {
  it('Steigung, Schrittmaß und Lauflänge', () => {
    const s = M.stair(2.8, 16, 28);
    expect(s.rise).toBeCloseTo(17.5, 9);
    expect(s.stride).toBeCloseTo(63, 9);
    expect(s.run).toBeCloseTo(4.2, 9);
    expect(s.angle).toBeCloseTo((Math.atan(17.5 / 28) * 180) / Math.PI, 9);
  });
  it('Urteil nach der Faustregel', () => {
    expect(M.strideVerdict(63)).toBe('good');
    expect(M.strideVerdict(59.9)).toBe('short');
    expect(M.strideVerdict(65.1)).toBe('long');
  });
});

describe('Körper aus Würfeln', () => {
  it('Ansichten eines Bauplans', () => {
    const h = M.parseHeights('120/310/201');
    expect(M.cubeCount(h)).toBe(10);
    expect(M.frontProfile(h)).toEqual([3, 2, 1]);
    expect(M.sideProfile(h)).toEqual([2, 3, 2]);
    expect(M.writeHeights(h)).toBe('120/310/201');
  });

  it('kaputte Baupläne aus dem Link', () => {
    for (const bad of ['', 'abc', '999/999/999', '12/3', '-1-1-1']) {
      const h = M.parseHeights(bad);
      expect(h.length).toBe(3);
      expect(h.flat().every((x) => Number.isInteger(x) && x >= 0 && x <= M.TOP_HEIGHT)).toBe(true);
    }
  });

  it('sameViews findet genau die Baupläne der vollständigen Durchzählung', () => {
    for (let n = 0; n < ALL_PLANS.length; n += 4099) {
      const h = ALL_PLANS[n]!;
      const expected = BY_VIEWS.get(seen(h))!.map(M.writeHeights).sort();
      expect(M.sameViews(h).map(M.writeHeights).sort()).toEqual(expected);
    }
  });

  it('die Beispiele „eindeutig“ und „mehrdeutig“ halten, was sie sagen', () => {
    const unique = M.parseHeights(preset('eindeutig').wb as string);
    expect(BY_VIEWS.get(seen(unique))!.length).toBe(1);
    const many = M.parseHeights(preset('mehrdeutig').wb as string);
    expect(BY_VIEWS.get(seen(many))!.length).toBeGreaterThan(1);
  });
});

describe('Aufgaben', () => {
  const tasks = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));
  const asInput = (t: (typeof tasks)[number]) => (t.options ? String(t.answer + 1) : String(t.answer).replace('.', ','));

  it('12 Arten, die ersten sechs Grundniveau', () => {
    expect(TASK_COUNT).toBe(12);
    tasks.forEach((t, i) => {
      expect(t.kind).toBe((i % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
    });
  });

  it('jede Lösung wird angenommen, Unsinn nicht', () => {
    for (const t of tasks) {
      expect(checkTask(t, asInput(t)), `Aufgabe ${t.n}`).toBe('ok');
      expect(checkTask(t, 'abc')).toBe('invalid');
      const wrong = t.options ? String(((t.answer + 1) % 3) + 1) : String(t.answer + 1);
      expect(checkTask(t, wrong), `Aufgabe ${t.n}`).toBe('wrong');
    }
  });

  it('gleiche Nummer, gleiche Aufgabe; Nummern außerhalb werden begrenzt', () => {
    expect(makeTask(37)).toEqual(makeTask(37));
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(1e9).n).toBe(MAX_TASK);
    expect(makeTask(Number.NaN).n).toBe(1);
  });

  it('keine Zahl ist unbrauchbar und kein Text enthält offene Platzhalter', () => {
    for (const t of tasks) {
      expect(Number.isFinite(t.answer), `Aufgabe ${t.n}`).toBe(true);
      for (const text of [t.question, t.solution, ...(t.options ?? [])])
        for (const lang of ['de', 'en'] as const) expect(plain(text[lang])).not.toMatch(/NaN|undefined|Infinity|\{|\}|\^|_/);
    }
  });

  it('der Lösungstext nennt die Antwort', () => {
    for (const t of tasks) {
      const de = plain(t.solution.de);
      if (t.options) expect(de, `Aufgabe ${t.n}`).toContain(`Zeichnung ${'ABC'[t.answer]}`);
      else expect(de, `Aufgabe ${t.n}`).toContain(String(t.answer).replace('.', ','));
    }
  });

  it('Auswahlaufgaben haben nur eine richtige Zeichnung', () => {
    for (const t of tasks) {
      if (t.sketch.type === 'profiles') {
        const { h, order } = t.sketch;
        expect(new Set(order.map((o) => o.join())).size, `Aufgabe ${t.n}`).toBe(3);
        const want = t.question.de.includes('Aufriss') ? M.frontProfile(h) : M.sideProfile(h);
        expect(order[t.answer]).toEqual(want);
      }
      if (t.sketch.type === 'views') {
        expect(new Set(t.sketch.order).size).toBe(3);
        const want = t.question.de.includes('Aufriss') ? 'front' : t.question.de.includes('Seitenriss') ? 'side' : 'top';
        expect(t.sketch.order[t.answer]).toBe(want);
      }
    }
  });

  it('Mindest- und Höchstzahl der Würfel stimmen mit der vollständigen Durchzählung', () => {
    for (const t of tasks) {
      if (t.sketch.type !== 'threeviews') continue;
      const counts = BY_VIEWS.get(seen(t.sketch.h))!.map(count);
      expect(counts.length, `Aufgabe ${t.n}`).toBeGreaterThan(1);
      expect(t.answer).toBe(t.question.de.includes('höchstens') ? Math.max(...counts) : Math.min(...counts));
    }
  });

  it('die Rechenaufgaben stimmen mit den Zahlen der Skizze', () => {
    for (const t of tasks) {
      const s = t.sketch;
      if (s.type === 'ruler') expect(t.answer).toBeCloseTo((s.cm * s.scale) / 100, 9);
      if (s.type === 'wall') expect(t.answer).toBeCloseTo((s.m * 100) / s.scale, 9);
      if (s.type === 'room') expect(t.answer).toBeCloseTo((s.w * s.d * s.scale * s.scale) / 10000, 9);
      if (s.type === 'cubeplan') expect(t.answer).toBe(count(s.h));
      if (s.type === 'gable') expect(Math.abs(t.answer - Math.hypot(s.run, s.rise))).toBeLessThanOrEqual(0.005);
      if (s.type === 'roofplan') expect(Math.abs(t.answer - (s.a * s.b) / Math.cos((s.beta * Math.PI) / 180))).toBeLessThanOrEqual(0.051);
    }
  });

  it('liest Komma, Punkt, Einheit und Minus', () => {
    expect(parseNumber('3,5')).toBe(3.5);
    expect(parseNumber(' 3.5 m ')).toBe(3.5);
    expect(parseNumber('108 m²')).toBe(108);
    expect(parseNumber('−2')).toBe(-2);
    expect(parseNumber('35°')).toBe(35);
    expect(parseNumber('1,2,3')).toBeNull();
    expect(parseNumber('')).toBeNull();
  });
});

describe('Beispiele und Bilder', () => {
  it('mindestens acht Beispiele mit eigenen Namen', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const p of PRESETS) expect(p.label.de.length && p.label.en.length).toBeTruthy();
  });

  it('das Beispiel mit dem Doppelbett passt wirklich', () => {
    const v = preset('bett');
    const fit = M.fits(M.PLANS.wohnung, { id: 'doppelbett', x: Number(v.mx), y: Number(v.my), turned: false }, []);
    expect(fit).toMatchObject({ ok: true, room: { id: 'schlafen' } });
  });

  it('jedes Bild hat Unterschrift und gezeichnete Ersatzgrafik', () => {
    for (const key of Object.keys(IMAGES)) {
      expect(CAPTIONS, key).toHaveProperty(key);
      expect(DRAWINGS, key).toHaveProperty(key);
    }
    for (const t of Array.from({ length: 48 }, (_, i) => makeTask(i + 1))) for (const key of t.tiles) expect(IMAGES).toHaveProperty(key);
  });
});

describe('Hinweistexte verraten in Aufgabenlinks nichts', () => {
  const say = (de: string) => de;
  const fmt = { num: (x: number) => String(x) } as never;
  it('Dach: bei 45° steht die Prozentzahl nur ohne Verdecken da', () => {
    const state = { kind: 'pult' as const, a: 10, b: 6, beta: 45, open: 100 };
    expect(roofMessage({ say, fmt, veiled: false }, state)).toContain('100 %');
    expect(roofMessage({ say, fmt, veiled: true }, state)).not.toContain('100 %');
  });
  it('Ansichten: die Koordinaten des Punktes bleiben verdeckt', () => {
    const state = { id: 'haus' as const, a: 10, b: 6, h: 3, d: 3, rot: -30, pt: 9, lines: true };
    expect(viewsMessage({ say, fmt, veiled: false }, state)).toContain('Punkt P liegt');
    expect(viewsMessage({ say, fmt, veiled: true }, state)).not.toContain('Punkt P liegt');
  });
});
