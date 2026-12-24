/** Platonische Körper: Geometrie, Netze, Dualität und Übungsaufgaben. */
import { describe, expect, it } from 'vitest';
import {
  centroid, counts, degrees, dualInside, dualScaled, edgeForVolume, edges, euler, faceKinds, faceNormal, isConvex, measures,
  PLATONIC_IDS, platonic, solid, SCHLAEFLI, DUAL_OF, fromSchlaefli, interiorAngle, vertexKind, solidFor,
  type PlatonicId, type Poly, type V3,
} from '../src/simulations/mathematik/platonische-koerper/model';
import { allNets, catalog, check, fold, isFlat, NET_TOTAL } from '../src/simulations/mathematik/platonische-koerper/nets';
import { BASIC, checkTask, makeTask, MAX_TASK, parseNumber, STATEMENTS, TASK_COUNT } from '../src/simulations/mathematik/platonische-koerper/tasks';
import { bodyMessage } from '../src/simulations/mathematik/platonische-koerper/scene-bodies';
import { dualMessage } from '../src/simulations/mathematik/platonische-koerper/scene-dual';
import { EULER_IDS, eulerMessage } from '../src/simulations/mathematik/platonische-koerper/scene-euler';
import { netNo } from '../src/simulations/mathematik/platonische-koerper/scene-nets';
import { NAMES } from '../src/simulations/mathematik/platonische-koerper/names';
import { PRESETS } from '../src/simulations/mathematik/platonische-koerper/presets';

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.sqrt(dot(a, a));
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Unabhängige Referenz: Volumen als Summe der Pyramiden vom Schwerpunkt aus. */
function refVolume(p: Poly): number {
  const c = centroid(p.vertices);
  let sum = 0;
  for (const f of p.faces) {
    for (let i = 1; i + 1 < f.length; i++) {
      const a = sub(p.vertices[f[0]!]!, c);
      const b = sub(p.vertices[f[i]!]!, c);
      const d = sub(p.vertices[f[i + 1]!]!, c);
      sum += Math.abs(dot(a, cross(b, d))) / 6;
    }
  }
  return sum;
}
function refArea(p: Poly): number {
  let sum = 0;
  for (const f of p.faces) for (let i = 1; i + 1 < f.length; i++) sum += len(cross(sub(p.vertices[f[i]!]!, p.vertices[f[0]!]!), sub(p.vertices[f[i + 1]!]!, p.vertices[f[0]!]!))) / 2;
  return sum;
}

/** Literaturwerte bei Kante 1: e, k, f, Volumen, Oberfläche, R, r, Flächenwinkel. */
const s5 = Math.sqrt(5);
const TABLE: Record<PlatonicId, number[]> = {
  tetra: [4, 6, 4, Math.SQRT2 / 12, Math.sqrt(3), Math.sqrt(6) / 4, Math.sqrt(6) / 12, 70.53],
  hexa: [8, 12, 6, 1, 6, Math.sqrt(3) / 2, 0.5, 90],
  okta: [6, 12, 8, Math.SQRT2 / 3, 2 * Math.sqrt(3), Math.SQRT2 / 2, Math.sqrt(6) / 6, 109.47],
  dodeka: [20, 30, 12, (15 + 7 * s5) / 4, 3 * Math.sqrt(25 + 10 * s5), (Math.sqrt(3) * (1 + s5)) / 4, Math.sqrt(250 + 110 * s5) / 20, 116.57],
  ikosa: [12, 30, 20, (5 * (3 + s5)) / 12, 5 * Math.sqrt(3), Math.sqrt(10 + 2 * s5) / 4, (Math.sqrt(3) * (3 + s5)) / 12, 138.19],
};

describe('platonische Körper', () => {
  it.each(PLATONIC_IDS)('%s: Zahlen, gleiche Kanten, ebene Flächen', (id) => {
    const p = platonic(id);
    const [e, k, f] = TABLE[id];
    expect(counts(p)).toEqual({ e, k, f });
    expect(euler(p)).toBe(2);
    expect(isConvex(p)).toBe(true);
    for (const ed of edges(p)) expect(len(sub(p.vertices[ed.a]!, p.vertices[ed.b]!))).toBeCloseTo(1, 9);
    for (const [fi, face] of p.faces.entries()) {
      const n = faceNormal(p, fi);
      for (const i of face) expect(dot(n, sub(p.vertices[i]!, p.vertices[face[0]!]!))).toBeCloseTo(0, 9);
    }
    expect(faceKinds(p).size).toBe(1);
    const [pp, q] = SCHLAEFLI[id];
    expect(new Set(degrees(p))).toEqual(new Set([q]));
    expect([...faceKinds(p).keys()]).toEqual([pp]);
    expect(fromSchlaefli(pp, q)).toEqual({ e, k, f });
  });

  it.each(PLATONIC_IDS)('%s: Maße wie in der Literatur', (id) => {
    const p = platonic(id);
    const [, , , v, o, ru, ri, angle] = TABLE[id];
    const m = measures(id, 1);
    expect(m.volume).toBeCloseTo(v!, 9);
    expect(refVolume(p)).toBeCloseTo(v!, 9);
    expect(m.surface).toBeCloseTo(o!, 9);
    expect(refArea(p)).toBeCloseTo(o!, 9);
    expect(m.ru).toBeCloseTo(ru!, 9);
    expect(m.ri).toBeCloseTo(ri!, 9);
    expect(m.angle).toBeCloseTo(angle!, 2);
    const c = centroid(p.vertices);
    for (const x of p.vertices) expect(len(sub(x, c))).toBeCloseTo(ru!, 9);
    for (const [fi, face] of p.faces.entries()) expect(Math.abs(dot(faceNormal(p, fi), sub(p.vertices[face[0]!]!, c)))).toBeCloseTo(ri!, 9);
    const two = measures(id, 2);
    expect(two.volume).toBeCloseTo(8 * v!, 9);
    expect(two.surface).toBeCloseTo(4 * o!, 9);
    expect(measures(id, edgeForVolume(id, 27)).volume).toBeCloseTo(27, 8);
  });

  it('gegenbeispiele und andere Körper', () => {
    const d = solid('doppel');
    expect(counts(d)).toEqual({ e: 5, k: 9, f: 6 });
    expect([...degrees(d)].sort()).toEqual([3, 3, 4, 4, 4]);
    for (const ed of edges(d)) expect(len(sub(d.vertices[ed.a]!, d.vertices[ed.b]!))).toBeCloseTo(1, 9);
    const delle = solid('delle');
    expect(isConvex(delle)).toBe(false);
    expect(counts(delle)).toEqual({ e: 12, k: 30, f: 20 });
    for (const ed of edges(delle)) expect(len(sub(delle.vertices[ed.a]!, delle.vertices[ed.b]!))).toBeCloseTo(1, 9);
    expect(counts(solid('rahmen'))).toEqual({ e: 16, k: 32, f: 16 });
    expect(euler(solid('rahmen'))).toBe(0);
    expect(counts(solid('fussball'))).toEqual({ e: 60, k: 90, f: 32 });
    expect(faceKinds(solid('fussball'))).toEqual(new Map([[5, 12], [6, 20]]));
    expect(counts(solid('stumpftetra'))).toEqual({ e: 12, k: 18, f: 8 });
    expect(counts(solid('stumpfokta'))).toEqual({ e: 24, k: 36, f: 14 });
    expect(counts(solid('kubokta'))).toEqual({ e: 12, k: 24, f: 14 });
    for (let n = 3; n <= 8; n++) {
      expect(counts(solid('prisma', n))).toEqual({ e: 2 * n, k: 3 * n, f: n + 2 });
      expect(counts(solid('pyramide', n))).toEqual({ e: n + 1, k: 2 * n, f: n + 1 });
      expect(euler(solid('prisma', n))).toBe(2);
      expect(euler(solid('pyramide', n))).toBe(2);
    }
  });

  it('die Winkelsumme lässt genau fünf Körper zu', () => {
    const corners: string[] = [];
    for (let p = 3; p <= 8; p++) {
      for (let q = 3; q <= 8; q++) {
        const sum = q * ((180 * (p - 2)) / p);
        expect(interiorAngle(p)).toBeCloseTo((180 * (p - 2)) / p, 9);
        expect(vertexKind(p, q)).toBe(sum < 360 - 1e-6 ? 'corner' : sum > 360 + 1e-6 ? 'overlap' : 'flat');
        if (sum < 360 - 1e-6) corners.push(`${p},${q}`);
      }
    }
    expect(corners.sort()).toEqual(['3,3', '3,4', '3,5', '4,3', '5,3']);
    expect(PLATONIC_IDS.map((id) => solidFor(...SCHLAEFLI[id]))).toEqual([...PLATONIC_IDS]);
  });

  it('duale Körper: Flächenmitten liefern den dualen Körper', () => {
    for (const id of PLATONIC_IDS) {
      const inner = dualInside(id);
      const want = counts(platonic(DUAL_OF[id]));
      expect(counts(inner)).toEqual(want);
      const lengths = edges(inner).map((e) => len(sub(inner.vertices[e.a]!, inner.vertices[e.b]!)));
      for (const l of lengths) expect(l).toBeCloseTo(lengths[0]!, 8);
      expect(inner.vertices.length).toBe(platonic(id).faces.length);
      // Vergrößert: die Kanten kreuzen sich in ihren Mitten
      const big = dualScaled(id, 1);
      const mids = (p: Poly) => edges(p).map((e) => centroid([p.vertices[e.a]!, p.vertices[e.b]!]));
      const outer = mids(platonic(id));
      for (const m of mids(big)) expect(Math.min(...outer.map((o) => len(sub(o, m))))).toBeLessThan(1e-8);
    }
  });
});

describe('Netze', () => {
  it('Zahlen der Netze', () => {
    expect(allNets('tetra').length).toBe(2);
    expect(allNets('hexa').length).toBe(11);
    expect(allNets('okta').length).toBe(11);
    expect(NET_TOTAL).toEqual({ tetra: 2, hexa: 11, okta: 11, dodeka: 43380, ikosa: 43380 });
  });

  it.each(PLATONIC_IDS)('%s: jedes Netz ist flach, die Gültigkeit stimmt mit dem Falten überein', (id) => {
    const cat = catalog(id);
    const solidPoly = platonic(id);
    const angle = measures(id, 1).angle;
    expect(cat.valid[0]).toBe(true);
    expect(catalog(id).nets).toEqual(cat.nets);
    cat.nets.forEach((net, i) => {
      expect(net.nodes.length).toBe(solidPoly.faces.length);
      expect(isFlat(net)).toBe(true);
      const result = check(net, angle);
      expect(result.ok).toBe(cat.valid[i]);
      // Unabhängige Probe: gefaltete Flächenmitten sind verschieden und liegen auf einer Kugel
      const centers = fold(net, 1, angle).map((f) => centroid(f));
      const distinct = centers.filter((c, j) => centers.every((d, k) => k >= j || len(sub(c, d)) > 1e-4));
      expect(distinct.length === solidPoly.faces.length).toBe(cat.valid[i]);
      if (cat.valid[i]) {
        const mid = centroid(centers);
        for (const c of centers) expect(len(sub(c, mid))).toBeCloseTo(measures(id, 1).ri, 6);
      }
    });
    if (id === 'tetra' || id === 'hexa' || id === 'okta') expect(cat.valid.filter(Boolean).length).toBe(NET_TOTAL[id]);
    expect(cat.valid.some((v) => !v)).toBe(true);
  });
});

describe('Übungsaufgaben', () => {
  it('parseNumber liest Komma, Minus, Einheiten', () => {
    expect(parseNumber('12,5 cm²')).toBe(12.5);
    expect(parseNumber('−3')).toBe(-3);
    expect(parseNumber(' 300° ')).toBe(300);
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('1e5')).toBeNull();
  });

  it('1 bis 999: Lösung wird angenommen, Antworten sind verschieden', () => {
    for (let n = 1; n <= MAX_TASK; n++) {
      const t = makeTask(n);
      expect(t.n).toBe(n);
      expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
      const right = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `Aufgabe ${n}`).toBe('ok');
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, '9')).toBe('invalid');
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
        const shown = t.solution.de.replace(/\s/g, '');
        expect(shown).toContain(String(t.answer).replace('.', ','));
      }
      for (const lang of ['de', 'en'] as const) {
        expect(t.question[lang].length).toBeGreaterThan(10);
        expect(t.question[lang]).not.toMatch(/undefined|NaN|\^/);
        expect(t.solution[lang]).not.toMatch(/undefined|NaN/);
      }
      expect(t.tiles).toHaveLength(2);
    }
  });

  it('12 Arten, Zahlen wechseln, außerhalb wird begrenzt', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(Array.from({ length: 12 }, (_, i) => makeTask(i + 1).kind)).size).toBe(12);
    for (let kind = 1; kind <= 12; kind++) {
      const set = new Set(Array.from({ length: 40 }, (_, r) => JSON.stringify([makeTask(r * 12 + kind).question.de, makeTask(r * 12 + kind).answer, makeTask(r * 12 + kind).options])));
      expect(set.size).toBeGreaterThan(1);
    }
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(1e9).n).toBe(MAX_TASK);
    expect(makeTask(NaN).n).toBe(1);
  });

  it('Falschvorstellungen werden widerlegt', () => {
    expect(STATEMENTS.length).toBeGreaterThanOrEqual(3);
    for (const s of STATEMENTS) expect(new Set([s.right.de, ...s.wrong.map((w) => w.de)]).size).toBe(4);
  });
});

describe('Beispiele', () => {
  it('10 bis 20 Beispiele mit eindeutigen Kennungen', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(10);
    expect(PRESETS.length).toBeLessThanOrEqual(20);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
});

describe('Aufgabenlinks verraten nichts', () => {
  const blind = { say: (de: string) => de, veiled: true, lang: 'de' as const, fmt: undefined as never };

  it('Ergebnisse stehen nicht in den Meldungen', () => {
    for (const id of PLATONIC_IDS) {
      expect(dualMessage(blind, { id, t: 0 }).text).not.toContain(NAMES[DUAL_OF[id]].de + ':');
      const text = bodyMessage(blind, { id, mark: 'keine', n: 30, hidden: true }).text;
      expect(text).not.toMatch(/\d/);
    }
    for (const id of EULER_IDS) expect(eulerMessage(blind, { id, n: 5, show: 'alle' }).text).not.toMatch(/\d{2}/);
  });

  it('Zahl der Figur wird bei kaputten Links begrenzt', () => {
    expect(netNo({ id: 'hexa', nr: -3 })).toBe(1);
    expect(netNo({ id: 'hexa', nr: 999 })).toBe(catalog('hexa').nets.length);
    expect(netNo({ id: 'tetra', nr: 14 })).toBe(catalog('tetra').nets.length);
    expect(netNo({ id: 'ikosa', nr: 2.4 })).toBe(2);
  });
});

describe('Tabelle auf kleinem Platz', () => {
  it('zeigt die gewählte Zeile immer', async () => {
    const { visibleRows } = await import('../src/simulations/mathematik/platonische-koerper/table');
    for (let active = 0; active < 10; active++) for (const h of [60, 90, 120, 150, 400]) expect(visibleRows(10, h, active)).toContain(active);
  });
});
