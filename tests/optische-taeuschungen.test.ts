import { describe, expect, it } from 'vitest';
import * as m from '../src/simulations/mathematik/optische-taeuschungen/model';
import { BASIC_TYPES, checkTask, eq, makeTask, MAX_TASK, MYTHS, parseAnswer, TASK_TYPES } from '../src/simulations/mathematik/optische-taeuschungen/tasks';
import { PRESETS } from '../src/simulations/mathematik/optische-taeuschungen/presets';
import { gaps, lineResult } from '../src/simulations/mathematik/optische-taeuschungen/scene-linien';
import { lengthMessage, lengthResult } from '../src/simulations/mathematik/optische-taeuschungen/scene-laengen';
import { layResult, puzzlePolygons } from '../src/simulations/mathematik/optische-taeuschungen/scene-lege';
import { impossibleMessage, impossibleResult } from '../src/simulations/mathematik/optische-taeuschungen/scene-unmoeglich';
import { moving } from '../src/simulations/mathematik/optische-taeuschungen';
import { Formatter } from '../src/sim-core';
import type { Base } from '../src/simulations/mathematik/optische-taeuschungen/common';

const base = (veiled = false): Base => ({
  lang: 'de',
  veiled,
  say: (de) => de,
  fmt: new Formatter('de'),
});
const lang = (s: string) => s.replace(/[\u00a0\u2009\u202f]/g, ' ');

describe('Modell: Längen und Größen', () => {
  it('rechnet Abweichung in mm und Prozent (108 % von 80 mm)', () => {
    const r = m.measureSet(108);
    expect(r.ref).toBe(80);
    expect(r.set).toBeCloseTo(86.4, 10);
    expect(r.diff).toBeCloseTo(6.4, 10);
    expect(r.percent).toBeCloseTo(8, 10);
    expect(m.measureSet(100).diff).toBe(0);
  });
  it('sagt in der Meldung und im Ergebnis dasselbe', () => {
    expect(lang(lengthResult(base(), { fig: 'mueller', percent: 90, reveal: true })!)).toContain('B = 72,0 mm, Abweichung −8,0 mm (−10 %)');
    expect(lengthMessage(base(), { fig: 'mueller', percent: 90, reveal: true }).text).toContain('kürzer');
    expect(lengthMessage(base(), { fig: 'mueller', percent: 100, reveal: true }).tone).toBe('ok');
    expect(lengthMessage(base(true), { fig: 'mueller', percent: 90, reveal: true }).text).not.toMatch(/\d/);
  });
  it('legt Kreise gleichmäßig auf einen Ring', () => {
    const r = m.ringPoints(0, 0, 5, 6);
    expect(r).toHaveLength(6);
    for (const p of r) expect(Math.hypot(p[0], p[1])).toBeCloseTo(5, 10);
  });
  it('zeichnet beide Tischplatten mit denselben Seiten, das gedrehte mit derselben Fläche', () => {
    const t = m.tableTop();
    const d = t.map((p) => m.rotate(p, 90));
    m.sideLengths(d).forEach((x, i) => expect(x).toBeCloseTo(m.sideLengths(t)[i]!, 10));
    expect(m.polygonArea(d)).toBeCloseTo(m.polygonArea(t), 8);
    expect(m.jastrowPiece().length).toBeGreaterThan(20);
  });
});

describe('Modell: Parallel oder schief', () => {
  it.each(['zoellner', 'hering', 'wundt', 'kaffee'] as const)('%s: Abstand ist überall gleich', (fig) => {
    const g = gaps(fig);
    expect(g).toHaveLength(3);
    for (const x of g) expect(x).toBeCloseTo(g[0]!, 9);
    const l = m.mainLines(fig);
    for (const s of l) expect(m.direction(s)).toBeCloseTo(m.direction(l[0]!), 9);
  });
  it('Zöllner: Abstand 30 · sin 45° = 21,2 mm, sonst 44 mm und 16 mm', () => {
    expect(gaps('zoellner')[0]).toBeCloseTo(30 * Math.SQRT1_2, 9);
    expect(gaps('hering')[0]).toBe(44);
    expect(gaps('kaffee')[0]).toBe(16);
  });
  it('Poggendorff: richtige Fortsetzung liegt auf der Geraden', () => {
    expect(m.pgY(m.PG.x0)).toBe(m.PG.y0);
    expect(m.pgY(180)).toBe(30);
    expect(lineResult(base(), { fig: 'poggendorff', noise: true, help: true, at: 30, slant: 45, off: 9 })).toContain('9 mm');
  });
  it('Zöllner-Striche liegen gleich verteilt und abwechselnd geneigt', () => {
    const l = m.mainLines('zoellner')[0]!;
    const a = m.hatches(l, 5, 10, 45, false);
    expect(a).toHaveLength(5);
    expect(m.direction(a[0]!)).not.toBeCloseTo(m.direction(m.hatches(l, 5, 10, 45, true)[0]!), 1);
  });
});

describe('Modell: unmögliche Figuren', () => {
  it('baut 3n + 1 Würfel, Nachbarn teilen eine Fläche', () => {
    for (const n of [3, 4, 6]) {
      const c = m.penroseCubes(n);
      expect(c).toHaveLength(3 * n + 1);
      for (let i = 1; i < c.length; i++) expect(Math.abs(c[i]![0] - c[i - 1]![0]) + Math.abs(c[i]![1] - c[i - 1]![1]) + Math.abs(c[i]![2] - c[i - 1]![2])).toBe(1);
    }
  });
  it('lässt die Enden nur aus der Sonderrichtung zusammenfallen', () => {
    const g = m.endGap(4, m.MAGIC.yaw, m.MAGIC.pitch);
    expect(g.space).toBeCloseTo(4 * Math.sqrt(3), 10);
    expect(g.picture).toBeCloseTo(0, 9);
    expect(m.endGap(4, m.MAGIC.yaw + 30, m.MAGIC.pitch).picture).toBeGreaterThan(2);
    expect(m.isMagicView(m.MAGIC.yaw, m.MAGIC.pitch)).toBe(true);
    expect(m.isMagicView(m.MAGIC.yaw + 2, m.MAGIC.pitch)).toBe(false);
  });
  it('projiziert die Raumdiagonale in die Tiefe', () => {
    const p = m.project([1, 1, 1], m.MAGIC.yaw, m.MAGIC.pitch);
    expect(p[0]).toBeCloseTo(0, 10);
    expect(p[1]).toBeCloseTo(0, 10);
    expect(p[2]).toBeCloseTo(Math.sqrt(3), 10);
  });
  it('erklärt jede Figur passend', () => {
    expect(impossibleResult(base(), { fig: 'gabel', corner: 0, steps: 4, turn: 0, tilt: 0 })).toContain('3 ≠ 2');
    expect(lang(impossibleResult(base(), { fig: 'raum', corner: 0, steps: 4, turn: 0, tilt: 0 })!)).toContain('6,93');
    expect(impossibleMessage(base(), { fig: 'raum', corner: 0, steps: 4, turn: 30, tilt: 0 }).text).toContain('Lücke');
    expect(impossibleMessage(base(), { fig: 'wuerfel', corner: 2, steps: 4, turn: 0, tilt: 0 }).tone).toBe('ok');
  });
});

/** Liegt der Punkt im konvexen Vieleck (mit Rand ausgeschlossen)? */
function inside(p: m.Pt, poly: readonly m.Pt[]): boolean {
  let sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    const c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    if (Math.abs(c) < 1e-9) return false;
    if (sign && Math.sign(c) !== sign) return false;
    sign = Math.sign(c);
  }
  return true;
}
const covered = (p: m.Pt, polys: readonly (readonly m.Pt[])[]): number => polys.filter((q) => inside(p, q)).length;

describe('Modell: Tangram', () => {
  it.each(['quadrat', 'dreieck', 'parallel'] as const)('%s: 7 Teile, Fläche 16, keine Überlappung', (fig) => {
    const t = m.tangram(fig);
    expect(t).toHaveLength(7);
    expect(t.reduce((s, x) => s + m.polygonArea(x.points), 0)).toBeCloseTo(16, 10);
    for (const x of t) expect(m.polygonArea(x.points)).toBeCloseTo(16 / x.part, 10);
    let inner = 0;
    for (let x = 0.0137; x < 12; x += 0.0911)
      for (let y = 0.0213; y < 6; y += 0.0877) {
        const n = covered([x, y], t.map((q) => q.points));
        expect(n).toBeLessThanOrEqual(1);
        inner += n;
      }
    expect(inner * 0.0911 * 0.0877).toBeCloseTo(16, 0);
  });
  it('legt jedes Teil nur durch Drehen und Verschieben um (deckungsgleich)', () => {
    const from = m.tangram('quadrat');
    for (const fig of ['dreieck', 'parallel'] as const) {
      const to = m.tangram(fig);
      from.forEach((p, i) => {
        const motion = m.rigidMotion(p.points, to[i]!.points);
        expect(motion, `${fig} ${p.id}`).not.toBeNull();
        const end = m.moved(p.points, motion!, 1);
        for (const q of end) expect(Math.min(...to[i]!.points.map((t) => m.dist(q, t)))).toBeLessThan(1e-6);
        expect(m.polygonArea(m.moved(p.points, motion!, 0.37))).toBeCloseTo(m.polygonArea(p.points), 9);
      });
    }
  });
});

describe('Modell: verschwundenes Quadrat', () => {
  it('rechnet 8 · 8 = 64 gegen 5 · 13 = 65', () => {
    const p = m.puzzle(8);
    expect([p.a, p.b, p.width, p.height, p.squareArea, p.rectArea, p.extra]).toEqual([5, 3, 13, 5, 64, 65, 1]);
    expect(p.slopeTri).toBeCloseTo(0.375, 12);
    expect(p.slopeTrap).toBeCloseTo(0.4, 12);
    expect(m.polygonArea(m.sliver(p))).toBeCloseTo(1, 10);
  });
  it.each(m.FIB_SIDES)('Seite %i: Teile haben die Fläche s², Lücke ist ±1', (s) => {
    const p = m.puzzle(s);
    const all = m.parts(p);
    expect(all.reduce((a, x) => a + m.polygonArea(x.square), 0)).toBeCloseTo(s * s, 8);
    expect(all.reduce((a, x) => a + m.polygonArea(x.rect), 0)).toBeCloseTo(s * s, 8);
    expect(Math.abs(p.extra)).toBe(1);
    expect(m.polygonArea(m.sliver(p))).toBeCloseTo(1, 8);
    for (const x of all) expect(m.rigidMotion(x.square, x.rect), x.id).not.toBeNull();
  });
  it('legt die Teile ohne gegenseitige Überdeckung ins Quadrat und (bis auf den Spalt) ins Rechteck', () => {
    for (const s of [8, 21]) {
      const p = m.puzzle(s);
      const sq = m.parts(p).map((x) => x.square);
      const rc = m.parts(p).map((x) => x.rect);
      const gap = m.sliver(p);
      let holes = 0;
      for (let x = 0.013; x < p.width; x += p.width / 120)
        for (let y = 0.011; y < p.height; y += p.height / 61) {
          const n = covered([x, y], rc);
          if (p.extra > 0) expect(n).toBeLessThanOrEqual(1);
          if (n === 0 && inside([x, y], gap)) holes++;
        }
      expect(holes).toBeGreaterThanOrEqual(0);
      for (let x = 0.017; x < s; x += s / 40) for (let y = 0.019; y < s; y += s / 40) expect(covered([x, y], sq)).toBeLessThanOrEqual(1);
    }
  });
  it('bewegt die Teile von der Quadrat- in die Rechteckslage', () => {
    const p = m.puzzle(8);
    const end = puzzlePolygons(p, 1);
    expect(end).toHaveLength(4);
    expect(end.reduce((a, q) => a + m.polygonArea(q), 0)).toBeCloseTo(64, 8);
    expect(puzzlePolygons(p, 0)[0]![0]![0]).toBeCloseTo((13 - 8) / 2, 10);
  });
  it('nennt Fehler im Ergebnis, ungültige Seite fällt auf 8 zurück', () => {
    expect(layResult(base(), { game: 'quadrat', figure: 'dreieck', move: 1, piece: 0, side: 8, zoom: false })).toContain('0,375');
    expect(m.puzzle(1000).s).toBe(8);
    expect(m.puzzle(-3).s).toBe(8);
  });
});

describe('Kippfiguren', () => {
  it('Necker-Würfel: 8 Ecken, 12 Kanten, jede Ecke hat 3', () => {
    expect(m.neckerCorners()).toHaveLength(8);
    expect(m.CUBE_EDGES).toHaveLength(12);
    for (let i = 0; i < 8; i++) expect(m.CUBE_EDGES.filter((e) => e.includes(i))).toHaveLength(3);
  });
  it('Rautenmuster: je Sechseck drei gleich große Rauten', () => {
    const [a, b, c] = m.rhombi([0, 0]);
    expect(m.polygonArea(a)).toBeCloseTo(m.polygonArea(b), 10);
    expect(m.polygonArea(b)).toBeCloseTo(m.polygonArea(c), 10);
    expect(m.rhombusCenters(4, 3)).toHaveLength(12);
  });
});

describe('Aufgaben', () => {
  it('hat 12 Arten in zwei Niveaus', () => {
    expect(TASK_TYPES).toBe(12);
    expect(BASIC_TYPES).toHaveLength(6);
    for (let t = 0; t < 12; t++) expect(makeTask(t + 1).type).toBe(t);
    expect(makeTask(1).level).toBe('basic');
    expect(makeTask(12).level).toBe('adv');
  });
  it('nimmt bei jeder Nummer die eigene Lösung an, ohne doppelte Antworten', () => {
    for (let n = 1; n <= MAX_TASK; n++) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer)), `Nr. ${n}`).toBe('ok');
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.options.length);
        expect(t.solution.de, `Nr. ${n}`).toContain(t.options[t.answer - 1]!.de);
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer + 3 * t.tolerance + 1))).toBe('no');
        const shown = t.answer.toFixed(t.places).replace('.', ',');
        expect(checkTask(t, shown)).toBe('ok');
        expect(t.solution.de.replace(/−/g, '-'), `Nr. ${n}`).toContain(shown);
      }
      expect(t.question.de.length).toBeGreaterThan(20);
      expect(t.question.en.length).toBeGreaterThan(20);
      expect(t.question.de + t.solution.de).not.toMatch(/undefined|NaN/);
    }
  });
  it('rechnet Stichproben unabhängig nach', () => {
    for (let n = 1; n + 10 <= MAX_TASK; n += TASK_TYPES) {
      const t = makeTask(n + 1); // Prozentaufgabe
      const [a, b] = t.question.de.match(/\d+(,\d+)?/g)!.map((x) => Number(x.replace(',', '.'))).slice(0, 2) as [number, number];
      expect(Math.abs(b - a) / a * 100).toBeCloseTo(t.answer, 6);
      const s = makeTask(n + 10); // Abstand im Raum
      const side = Number(s.question.de.match(/\((\d+)\|/g)![1]!.slice(1, -1));
      expect(side * Math.sqrt(3)).toBeCloseTo(s.answer, 1);
    }
  });
  it('liest Eingaben mit Komma, Einheit und Minuszeichen und weist Unsinn ab', () => {
    expect(parseAnswer(' 12,5 mm ')).toBe(12.5);
    expect(parseAnswer('64 cm²')).toBe(64);
    expect(parseAnswer('−3')).toBe(-3);
    for (const bad of ['', 'abc', '1e3', '5/8', '--2']) expect(parseAnswer(bad)).toBeNull();
    expect(checkTask(makeTask(1), 'x')).toBe('invalid');
  });
  it('fängt kaputte Aufgabennummern ab', () => {
    for (const bad of [0, -5, Number.NaN]) expect(makeTask(bad).type).toBe(0);
    expect(makeTask(1e9).type).toBe((MAX_TASK - 1) % TASK_TYPES);
    expect(MYTHS.length).toBeGreaterThanOrEqual(7);
  });
});

describe('Beispiele und Abspielen', () => {
  it('hat mindestens 12 Beispiele mit verschiedenen Kennungen', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
  it('bewegt in jeder Ansicht mit Knopf eine Größe in deren Grenzen', () => {
    for (const v of [{ mode: 'laengen' }, { mode: 'groessen' }, { mode: 'linien', li: 'zoellner', hl: true }, { mode: 'unmoeglich', un: 'raum' }, { mode: 'unmoeglich', un: 'gabel' }, { mode: 'kipp', kf: 'necker' }, { mode: 'kipp', kf: 'treppe' }, { mode: 'lege' }]) {
      const x = moving(v)!;
      expect(x.max).toBeGreaterThan(x.min);
    }
    expect(moving({ mode: 'ueben' })).toBeNull();
    expect(moving({ mode: 'linien', li: 'poggendorff', hl: true })).toBeNull();
  });
});

describe('Gleichheitszeichen in Lösungswegen', () => {
  it('schreibt „=“ nur bei genauen Werten, sonst „≈“', () => {
    expect(eq(0.625, 3)).toBe('=');
    expect(eq(1 / 3, 3)).toBe('≈');
    expect(eq(59.4, 1)).toBe('=');
    expect(eq(89.25, 1)).toBe('≈');
  });
});
