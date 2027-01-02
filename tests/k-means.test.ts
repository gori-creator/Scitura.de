/** Simulation „Gruppen finden mit k-Means“: Rechenlogik, Daten, Bildfarben, Meldungen, Aufgaben, Beispiele. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Formatter, seededRandom } from '../src/sim-core';
import { sanitize, valuesEqual } from '../src/sim-core/params';
import sim, { intOf, startCentres } from '../src/simulations/informatik/k-means';
import { CASES, caseOf, rescale, SETS, setOf } from '../src/simulations/informatik/k-means/data';
import { colorCount, indexBits, picture, quantize, storage, WIDTH, HEIGHT } from '../src/simulations/informatik/k-means/image';
import {
  assign,
  bestSeries,
  distinctPoints,
  formatCenters,
  last,
  means,
  mismatches,
  parseCenters,
  result,
  run,
  samePartition,
  sse,
  startAnywhere,
  startFromPoints,
  type Pt,
} from '../src/simulations/informatik/k-means/model';
import { PRESETS } from '../src/simulations/informatik/k-means/presets';
import { chooseMessage, columns } from '../src/simulations/informatik/k-means/scene-choose';
import { colorMessage, storageLines } from '../src/simulations/informatik/k-means/scene-colors';
import { limitMessage, limitResult } from '../src/simulations/informatik/k-means/scene-limits';
import { mythMessage, mythPanels, MYTHS } from '../src/simulations/informatik/k-means/scene-myths';
import { bestRun, differentResults, startMessage } from '../src/simulations/informatik/k-means/scene-start';
import { meanLine, stepMessage, workLines } from '../src/simulations/informatik/k-means/scene-step';
import { showSolution } from '../src/simulations/informatik/k-means/scene-quiz';
import { STRINGS } from '../src/simulations/informatik/k-means/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/k-means/tasks';

const tv = (lang: 'de' | 'en' = 'de') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    expect(s, key).toBeDefined();
    return s!.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  },
});

/* ---------------- Unabhängige zweite Umsetzung ---------------- */
function reference(points: Pt[], init: Pt[]) {
  let centres = init.map((c) => [...c]);
  let labels: number[] = points.map(() => -1);
  for (let guard = 0; guard < 100; guard++) {
    const next = points.map((p, n) => {
      const d = centres.map((c) => Math.hypot(...p.map((x, i) => x - c[i]!)) ** 2);
      const min = Math.min(...d);
      const own = labels[n]!;
      return own >= 0 && d[own]! <= min + 1e-9 ? own : d.findIndex((x) => x <= min + 1e-9);
    });
    if (next.join() === labels.join()) break;
    labels = next;
    centres = centres.map((c, i) => {
      const own = points.filter((_, n) => labels[n] === i);
      return own.length ? c.map((_, d) => own.reduce((s, p) => s + p[d]!, 0) / own.length) : c;
    });
  }
  return { centres, labels };
}

/** Zufällige, reproduzierbare Fälle; kleine ganze Zahlen erzeugen viele Gleichstände. */
function randomCase(seed: number) {
  const rand = seededRandom(seed);
  const n = 1 + Math.floor(rand() * 30);
  const grid = seed % 2 ? 4 : 100;
  const point = () => [Math.floor(rand() * grid), Math.floor(rand() * grid)];
  const points = Array.from({ length: n }, point);
  const centres = Array.from({ length: 1 + Math.floor(rand() * 6) }, point);
  return { points, centres };
}

describe('Verfahren', () => {
  it('stimmt mit der unabhängigen Umsetzung überein (400 Fälle)', () => {
    for (let seed = 1; seed <= 400; seed++) {
      const { points, centres } = randomCase(seed);
      const end = last(run(points, centres));
      const ref = reference(points, centres);
      expect(end.labels, `Fall ${seed}`).toEqual(ref.labels);
      end.centers.forEach((c, i) => c.forEach((x, d) => expect(x).toBeCloseTo(ref.centres[i]![d]!, 9)));
    }
  });

  it('lässt die Fehlersumme nie steigen, endet und bleibt dann stabil', () => {
    for (let seed = 1; seed <= 400; seed++) {
      const { points, centres } = randomCase(seed * 13);
      const steps = run(points, centres);
      const end = last(steps);
      expect(end.phase, `Fall ${seed}`).toBe('done');
      for (let i = 2; i < steps.length; i++) expect(steps[i]!.sse!).toBeLessThanOrEqual(steps[i - 1]!.sse! + 1e-9);
      expect(assign(points, end.centers, end.labels)).toEqual(end.labels);
      const again = means(points, end.labels!, end.centers).centers;
      again.forEach((c, i) => c.forEach((x, d) => expect(x).toBeCloseTo(end.centers[i]![d]!, 9)));
      expect(end.counts.reduce((a, b) => a + b, 0)).toBe(points.length);
    }
  });

  it('rechnet den Prüfwert aus dem Steckbrief', () => {
    const points = [
      [1, 1],
      [2, 1],
      [8, 8],
      [9, 8],
    ];
    const end = last(run(points, [points[0]!, points[1]!]));
    expect(end.centers).toEqual([
      [1.5, 1],
      [8.5, 8],
    ]);
    expect(end.sse).toBeCloseTo(1, 12);
  });

  it('entscheidet Gleichstände fest', () => {
    const centres = [
      [0, 0],
      [2, 0],
    ];
    expect(assign([[1, 0]], centres)).toEqual([0]);
    expect(assign([[1, 0]], centres, [1])).toEqual([1]);
  });

  it('lässt das Zentrum einer leeren Gruppe stehen', () => {
    const points = [
      [1, 1],
      [2, 2],
    ];
    const end = last(run(points, [[1.5, 1.5], [9, 9]]));
    expect(end.counts).toEqual([2, 0]);
    expect(end.centers[1]).toEqual([9, 9]);
    expect(end.phase).toBe('done');
  });

  it('kommt mit Randfällen zurecht', () => {
    expect(last(run([[3, 3]], [[0, 0]])).sse).toBe(0);
    const same = [
      [2, 2],
      [2, 2],
      [2, 2],
    ];
    expect(last(run(same, startFromPoints(same, 2, 1))).sse).toBe(0);
    expect(distinctPoints(same)).toHaveLength(1);
  });

  it('wählt verschiedene Datenpunkte bzw. Orte im Bereich als Start', () => {
    const set = setOf('obst');
    for (let seed = 1; seed < 30; seed++) {
      const s = startFromPoints(set.points, 5, seed);
      expect(new Set(s.map(String)).size).toBe(5);
      for (const c of s) expect(set.points.some((p) => String(p) === String(c))).toBe(true);
      for (const c of startAnywhere(10, 6, seed)) expect(c.every((x) => x >= 0 && x <= 10)).toBe(true);
    }
  });

  it('liest eigene Zentren und verwirft Unsinn', () => {
    expect(parseCenters('2,5|3 7.5|8', 10, 3)).toEqual([
      [2.5, 3],
      [7.5, 8],
    ]);
    expect(parseCenters('-1|2 99|1 a|b 1|2|3 NaN|1 1e3|1', 10, 6)).toEqual([]);
    expect(parseCenters('1|1 2|2 3|3', 10, 2)).toHaveLength(2);
    expect(parseCenters(formatCenters([[2.54, 0]]), 10, 1)).toEqual([[2.5, 0]]);
    expect(startCentres('obst', 3, 'punkte', 1, '1|1')).toHaveLength(3);
    expect(startCentres('obst', 3, 'punkte', 1, '1|1')[0]).toEqual([1, 1]);
    expect(intOf('abc', 0, 7)).toBe(0);
    expect(intOf('-3', 0, 7)).toBe(0);
    expect(intOf('999', 0, 7)).toBe(7);
  });

  it('erkennt gleiche Einteilungen mit anderen Nummern', () => {
    expect(samePartition([0, 0, 1], [2, 2, 0])).toBe(true);
    expect(samePartition([0, 0, 1], [0, 1, 1])).toBe(false);
    expect(mismatches([1, 1, 0, 0], [0, 0, 1, 1])).toBe(0);
    expect(mismatches([0, 0, 0, 0], [0, 0, 1, 1])).toBe(2);
    expect(mismatches([2, 2, 1, 0], [0, 0, 1, 1])).toBe(1);
  });
});

describe('Startwerte und Wahl von k', () => {
  it('liefert bei gleichen Daten wirklich zwei verschiedene Ergebnisse', () => {
    const set = setOf('stadt');
    const runs = [1, 2, 3, 4, 5, 6].map((n) => result(set.points, startFromPoints(set.points, 4, n), n));
    expect(differentResults(runs)).toBeGreaterThanOrEqual(2);
    expect(Math.max(...runs.map((r) => r.sse)) - Math.min(...runs.map((r) => r.sse))).toBeGreaterThan(50);
    expect(runs[bestRun(runs)]!.sse).toBeCloseTo(Math.min(...runs.map((r) => r.sse)), 9);
  });

  it('lässt den Fehler mit k sinken; Fehler 0 bei k = Zahl verschiedener Punkte', () => {
    for (const set of SETS) {
      const n = distinctPoints(set.points).length;
      const series = bestSeries(set.points, n);
      for (let k = 1; k < n; k++) expect(series[k]!.sse, `${set.id} k=${k + 1}`).toBeLessThanOrEqual(series[k - 1]!.sse + 1e-9);
      expect(series[n - 1]!.sse).toBeCloseTo(0, 9);
      expect(series[0]!.sse).toBeCloseTo(sse(set.points, means(set.points, set.points.map(() => 0), [[0, 0]]).centers, set.points.map(() => 0)), 9);
    }
  });

  it('findet bei k = 3 bzw. 4 die erzeugten Siedlungen und Obstgruppen', () => {
    const groups: Record<string, number[]> = { obst: [7, 7, 8], stadt: [6, 6, 6, 6], knoepfe: [7, 6, 7] };
    for (const [id, sizes] of Object.entries(groups)) {
      const set = setOf(id);
      const truth = sizes.flatMap((n, i) => Array<number>(n).fill(i));
      expect(mismatches(bestSeries(set.points, sizes.length)[sizes.length - 1]!.labels, truth), id).toBe(0);
    }
  });

  it('zeigt Spalten bis 8, das gewählte k und alle Punkte', () => {
    const set = setOf('obst');
    const series = bestSeries(set.points, 22);
    expect(columns({ series, k: 3 })).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 22]);
    expect(columns({ series, k: 12 })).toContain(12);
    expect(chooseMessage(tv(), { set, series, k: 22, hidden: false }).text).toContain('Fehlersumme 0');
    expect(chooseMessage(tv(), { set, series, k: 3, hidden: false }).tone).toBe('ok');
  });
});

describe('Grenzen', () => {
  it('scheitert in allen Fällen sichtbar, mit Umrechnen der Einheiten aber nicht', () => {
    for (const c of CASES) {
      if (!c.truth) continue;
      expect(mismatches(limitResult(c, false).labels, c.truth), c.id).toBeGreaterThanOrEqual(10);
    }
    const units = caseOf('einheiten');
    expect(mismatches(limitResult(units, true).labels, units.truth!)).toBe(0);
    for (const z of limitResult(units, true).centers) expect(z[0]!).toBeGreaterThan(100);
  });

  it('findet auch in Zufallspunkten die verlangte Zahl Gruppen', () => {
    const c = caseOf('zufall');
    expect(c.truth).toBeNull();
    expect(new Set(limitResult(c, false).labels).size).toBe(c.k);
  });

  it('rechnet Achsen auf 0 bis 1 um, auch ohne Spannweite', () => {
    expect(rescale([[100, 3], [200, 3]])).toEqual([
      [0, 0],
      [1, 0],
    ]);
  });

  it('meldet Einzahl und Mehrzahl richtig', () => {
    expect(limitMessage(tv(), { item: caseOf('ringe'), normed: false, hidden: false }).text).toContain('Punkte von 44');
    expect(limitMessage(tv(), { item: caseOf('einheiten'), normed: true, hidden: false }).tone).toBe('ok');
  });
});

describe('Bildfarben', () => {
  it('zählt die Farben und verringert sie auf höchstens k', () => {
    for (const id of ['haus', 'obst'] as const) {
      const pixels = picture(id);
      expect(pixels).toHaveLength(WIDTH * HEIGHT);
      expect(picture(id)).toEqual(pixels);
      expect(colorCount(pixels)).toBe(new Set(pixels.map(String)).size);
      expect(colorCount(pixels)).toBeGreaterThan(100);
      let before = Infinity;
      for (const k of [2, 4, 8, 16]) {
        const q = quantize(pixels, k);
        expect(q.palette).toHaveLength(k);
        expect(colorCount(q.pixels)).toBeLessThanOrEqual(k);
        expect(q.counts.reduce((a, b) => a + b, 0)).toBe(pixels.length);
        expect(q.meanError).toBeLessThan(before);
        before = q.meanError;
      }
    }
  });

  it('rechnet den Speicherbedarf', () => {
    expect([2, 3, 4, 5, 8, 9, 16].map(indexBits)).toEqual([1, 2, 2, 3, 3, 4, 4]);
    expect(storage(432, 4)).toEqual({ before: 10368, indexBits: 2, image: 864, palette: 96, after: 960 });
    expect(storageLines(tv(), 4, false)[3]).toContain('960 Bit = 120 B');
    expect(storageLines(tv(), 4, true).join()).not.toContain('960');
    expect(colorMessage(tv(), { id: 'haus', k: 4, hidden: false }).text).toContain('9 %');
  });
});

describe('Meldungen und Irrtümer', () => {
  const set = setOf('obst');
  const steps = run(set.points, startFromPoints(set.points, 3, 1));

  it('beschreibt jeden Schritt in beiden Sprachen und rechnet für jede Gruppe', () => {
    for (const lang of ['de', 'en'] as const)
      for (let at = 0; at < steps.length; at++) {
        for (let sel = 0; sel < 3; sel++) {
          const s = { set, steps, at, sel, hidden: false };
          expect(stepMessage(tv(lang), s).text).not.toMatch(/[{}]/);
          const w = workLines(tv(lang), s);
          expect([w.head, ...w.rows].join()).not.toMatch(/[{}]|NaN|undefined/);
        }
      }
    expect(meanLine(tv(), 'x', [2, 3, 4])).toBe('x = (2 + 3 + 4) : 3 = 3');
    expect(meanLine(tv(), 'y', [1, 1, 2])).toBe('y = (1 + 1 + 2) : 3 ≈ 1,33');
    expect(stepMessage(tv(), { set, steps, at: 3, sel: 0, hidden: true }).text).toContain('verdeckt');
  });

  it('nennt leere Gruppen', () => {
    const list = run(set.points, startCentres('obst', 3, 'orte', 2, ''));
    const s = { set, steps: list, at: 3, sel: 2, hidden: false };
    expect(stepMessage(tv(), s).text).toContain('Gruppe 3 ist leer');
    expect(workLines(tv(), s).rows[0]).toContain('Es bleibt bei');
  });

  it('fasst die Starts zusammen', () => {
    const runs = [1, 2, 3, 4, 5, 6].map((n) => {
      const st = setOf('stadt');
      return { ...result(st.points, startFromPoints(st.points, 4, n), n), init: startFromPoints(st.points, 4, n) };
    });
    expect(startMessage(tv(), { set: setOf('stadt'), k: 4, runs, sel: 0, hidden: false }).text).toContain('verschiedene Einteilungen');
  });

  it('belegt jede Behauptung mit zwei Karten', () => {
    for (let i = 1; i <= MYTHS; i++) {
      expect(mythPanels(i)).toHaveLength(2);
      expect(mythMessage(tv(), { which: i, hidden: false })).toContain('Falsch');
      expect(mythMessage(tv(), { which: i, hidden: true })).not.toContain('Falsch');
    }
    const [a, b] = mythPanels(1);
    expect(samePartition(a!.labels!, b!.labels!)).toBe(true);
    expect(a!.labels).not.toEqual(b!.labels);
    const [c, d] = mythPanels(2);
    expect(Math.abs(c!.vars.e! - d!.vars.e!)).toBeGreaterThan(1);
    expect(mythPanels(3)[1]!.vars.e).toBeCloseTo(0, 9);
    const before = mythPanels(5)[0]!;
    expect(before.centers!.some((z) => !before.points.some((p) => String(p) === String(z)))).toBe(true);
  });

  it('hat in beiden Sprachen dieselben Texte', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });
});

describe('Aufgaben 1 bis 999', () => {
  it('haben zwölf Arten auf zwei Niveaus', () => {
    const list = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    expect(new Set(list.map((t) => t.kind)).size).toBe(12);
    expect(list.filter((t) => t.level === 'basic')).toHaveLength(6);
  });

  it('nennen als Zentrum einer Gruppe den echten Mittelpunkt', () => {
    for (let n = 8; n <= 999; n += TASK_COUNT) {
      const t = makeTask(n);
      const points = t.table!.rows.map((r) => [Number(r[1]!.de), Number(r[2]!.de)]);
      const [c] = means(points, points.map(() => 0), [[0, 0]]).centers;
      expect(t.question.de, `Aufgabe ${n}`).toContain(`(${c![0]} | ${c![1]})`);
    }
  });

  it('nehmen die Lösung an, haben keine doppelten Antworten und passende Lösungstexte', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      for (const lang of ['de', 'en'] as const) {
        expect(`${t.question[lang]} ${t.solution[lang]}`, `Aufgabe ${n}`).not.toMatch(/NaN|undefined|Infinity/);
        if (t.options) expect(new Set(t.options.map((o) => o[lang])).size, `Aufgabe ${n}`).toBe(t.options.length);
      }
      if (t.options) {
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, '9')).toBe('invalid');
      } else {
        const s = String(Math.round(t.answer * 100) / 100);
        expect(checkTask(t, s), `Aufgabe ${n}`).toBe('ok');
        expect(checkTask(t, s.replace('.', ','))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
        expect(checkTask(t, '')).toBe('invalid');
        expect(t.solution.de, `Aufgabe ${n}`).toContain(s.replace('.', ','));
      }
    }
  });

  it('rechnen die Zahlen aus den gezeigten Werten nach', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      const cell = (r: number, c: number) => Number(t.table!.rows[r]![c]!.en.replace('−', '-'));
      if (t.kind === 0) {
        const d = t.map!.centers.map((c) => sse(t.map!.points, [c], [0]));
        expect(t.answer).toBe(d.indexOf(Math.min(...d)));
        expect(d.filter((x) => x === Math.min(...d))).toHaveLength(1);
      } else if (t.kind === 1) expect(t.answer).toBe(sse(t.map!.points, t.map!.centers, [0]));
      else if (t.kind === 3) {
        const labels = assign(t.map!.points, t.map!.centers);
        const which = t.question.en.includes('centre 1 get') ? 0 : 1;
        expect(t.answer).toBe(labels.filter((l) => l === which).length);
      } else if (t.kind === 8) {
        const values = t.table!.rows.map((_, i) => cell(i, 1));
        const drops = values.slice(1).map((x, i) => (values[i]! - x) / values[i]!);
        const knee = Number(t.options![t.answer]!.en.replace('k = ', ''));
        drops.forEach((d, i) => expect(d > 0.4, `Aufgabe ${n}`).toBe(i + 2 <= knee));
      } else if (t.kind === 9) {
        const m = /(\d+) · (\d+) pixels and only (\d+)/.exec(t.question.en)!;
        const [w, h, k] = m.slice(1).map(Number);
        expect(t.answer).toBe(w! * h! * Math.log2(k!) + k! * 24);
      } else if (t.kind === 10) {
        const values = t.table!.rows.map((_, i) => cell(i, 1));
        expect(values[t.answer]).toBe(Math.min(...values));
      }
    }
  });

  it('fangen unsinnige Nummern ab und zeigen die Lösung erst spät', () => {
    for (const n of [-5, 0, Number.NaN, 1e9]) expect(makeTask(n).n).toBeGreaterThanOrEqual(1);
    expect(showSolution({ verdict: 'wrong', tries: 1 })).toBe(false);
    expect(showSolution({ verdict: 'wrong', tries: 2 })).toBe(true);
  });
});

describe('Beispiele', () => {
  it('kommen vollständig an', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
    for (const p of PRESETS) {
      for (const [key, value] of Object.entries(p.values)) {
        const def = sim.params.find((d) => d.key === key)!;
        expect(def, `${p.id}.${key}`).toBeDefined();
        expect(valuesEqual(sanitize(def, value) as never, value as never), `${p.id}.${key}`).toBe(true);
      }
    }
  });

  it('zeigen, was ihr Name sagt', () => {
    for (const p of PRESETS) {
      const v = p.values as Record<string, unknown>;
      if (v.mode === 'start') {
        const set = setOf(String(v.ds));
        const runs = [1, 2, 3, 4, 5, 6].map((n) => result(set.points, startCentres(set.id, Number(v.k), String(v.art), n, ''), n));
        expect(differentResults(runs), p.id).toBeGreaterThanOrEqual(2);
      }
      if (v.mode === 'schritt') {
        const set = setOf(String(v.ds));
        const list = run(set.points, startCentres(set.id, Number(v.k), String(v.art), Number(v.sn), String(v.cs)));
        expect(Number(v.st), p.id).toBeLessThan(list.length);
        if (p.id === 'anywhere') expect(list[Number(v.st)]!.counts[Number(v.sel) - 1]).toBe(0);
      }
    }
  });

  it('passen zu den Links im Lernmaterial', () => {
    for (const lang of ['de', 'en']) {
      const md = readFileSync(`src/content/simulations/${lang}/k-means.md`, 'utf8');
      const links = [...md.matchAll(/\]\((\?[^)]*)\)/g)].map((m) => new URLSearchParams(m[1]));
      expect(links.length).toBeGreaterThan(8);
      for (const q of links)
        for (const [key, value] of q) {
          if (key.startsWith('_')) continue;
          const def = sim.params.find((d) => d.key === key)!;
          expect(def, key).toBeDefined();
          expect(String(sanitize(def, def.type === 'number' ? Number(value) : def.type === 'boolean' ? value === '1' : value)), `${key}=${value}`).toBe(def.type === 'boolean' ? String(value === '1') : value);
        }
    }
  });
});
