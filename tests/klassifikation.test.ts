/**
 * Tests der Simulation „Trainieren und Testen“: Aufteilung, Lernverfahren,
 * Konfusionsmatrix und Kennzahlen gegen unabhängiges Nachzählen, seltene Klasse,
 * Verzerrung, Lernkurve, Aufgaben 1 bis 999, Beispiele, Texte und Bilder.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, sanitize } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import sim from '../src/simulations/informatik/klassifikation';
import {
  amountSample,
  amountTest,
  AMOUNT_FEATURES,
  bestThreshold,
  BIAS,
  BIAS_IDS,
  biasReport,
  biasTest,
  biasTrain,
  boundary,
  CASE_IDS,
  CASES,
  caseItems,
  centroid,
  classify,
  costOf,
  CURVE_SIZES,
  DATASETS,
  distance,
  itemsOf,
  learningCurve,
  matrixAt,
  matrixOf,
  metrics,
  ONE_SIDED_MAX,
  PARTS,
  partsOf,
  percent,
  percentText,
  rareMatrix,
  readInt,
  readSet,
  round1,
  score,
  SET_IDS,
  split,
  testError,
  train,
  type Item,
} from '../src/simulations/informatik/klassifikation/model';
import { PRESETS } from '../src/simulations/informatik/klassifikation/presets';
import { curveRows, amountMessage } from '../src/simulations/informatik/klassifikation/scene-amount';
import { biasMessage, groupRows } from '../src/simulations/informatik/klassifikation/scene-bias';
import { errorsMessage, metricLines } from '../src/simulations/informatik/klassifikation/scene-errors';
import { rareMessage, ruleRows } from '../src/simulations/informatik/klassifikation/scene-rare';
import { countRows, resultRows, runSplit, splitMessage, type SplitState } from '../src/simulations/informatik/klassifikation/scene-split';
import { TASK_EXTRA, TASK_TILE } from '../src/simulations/informatik/klassifikation/scene-quiz';
import { STRINGS } from '../src/simulations/informatik/klassifikation/strings';
import { checkTask, makeTask, MAX_TASK, TASK_COUNT } from '../src/simulations/informatik/klassifikation/tasks';
import { IMAGES } from '../src/simulations/informatik/klassifikation/tiles';

const LANGS = ['de', 'en'] as const;
type Lang = (typeof LANGS)[number];
const view = (lang: Lang) => ({
  lang,
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key] ?? `fehlt:${key}`, vars),
  fmt: { num: (n: number) => String(n), fixed: (n: number, d: number) => n.toFixed(d) } as never,
});
/** Alle Werte eines Links oder Beispiels, wie der Host sie übernimmt. */
const applied = (values: Record<string, unknown>): Record<string, unknown> => Object.fromEntries(sim.params.map((d) => [d.key, sanitize(d, values[d.key] ?? d.default)]));
const clean = (s: string) => expect(s).not.toMatch(/undefined|NaN|fehlt:|\{\w+[}|]/);

describe('Datensätze und Aufteilung', () => {
  it('je 20 Beispiele pro Klasse, in den Achsen, reproduzierbar, keine doppelten Messwertpaare', () => {
    for (const id of SET_IDS) {
      const items = itemsOf(id);
      expect(items).toHaveLength(40);
      expect(items.filter((i) => i.cls === 0)).toHaveLength(20);
      expect(new Set(items.map((i) => `${i.x},${i.y}`)).size).toBe(40);
      expect(itemsOf(id)).toEqual(items);
      const f = DATASETS[id].features;
      for (const i of items) {
        expect(i.x).toBeGreaterThanOrEqual(f.ax.min);
        expect(i.x).toBeLessThanOrEqual(f.ax.max);
        expect(i.y).toBeGreaterThanOrEqual(f.ay.min);
        expect(i.y).toBeLessThanOrEqual(f.ay.max);
      }
    }
  });
  it('Training und Test überschneiden sich nicht und sind zusammen vollständig', () => {
    for (const id of SET_IDS)
      for (let pct = 20; pct <= 90; pct += 5)
        for (const seed of [1, 2, 3, 77, 999]) {
          const { train: a, test: b } = split(itemsOf(id), pct, seed);
          const ids = [...a, ...b].map((i) => i.id).sort((x, y) => x - y);
          expect(ids).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
          expect(a.length).toBe(2 * Math.round((20 * pct) / 100));
          expect(split(itemsOf(id), pct, seed)).toEqual({ train: a, test: b });
          expect(a.filter((i) => i.cls === 0).length).toBe(a.filter((i) => i.cls === 1).length);
        }
  });
  it('verschiedene Nummern ergeben verschiedene Aufteilungen, 70 % sind 28 und 12', () => {
    const a = split(itemsOf('obst'), 70, 1);
    const b = split(itemsOf('obst'), 70, 2);
    expect(a.train.map((i) => i.id)).not.toEqual(b.train.map((i) => i.id));
    expect([a.train.length, a.test.length]).toEqual([28, 12]);
  });
  it('winzige Listen behalten je Klasse Training und Test', () => {
    const items: Item[] = [0, 0, 1, 1].map((c, i) => ({ id: i + 1, cls: c as 0 | 1, x: i, y: i, group: '' }));
    for (const pct of [1, 99]) {
      const s = split(items, pct, 4);
      expect(s.train).toHaveLength(2);
      expect(s.test).toHaveLength(2);
    }
  });
});

describe('Lernverfahren', () => {
  const f = DATASETS.obst.features;
  it('Mittelpunkte: unabhängig nachgerechnet, Einordnung = näherer Mittelpunkt', () => {
    for (const id of SET_IDS)
      for (const seed of [1, 2, 3]) {
        const { train: tr, test } = split(itemsOf(id), 70, seed);
        const feat = DATASETS[id].features;
        const m = train(tr, 'mittel', feat);
        for (const c of [0, 1] as const) {
          const l = tr.filter((i) => i.cls === c);
          expect(m.means[c]!.x).toBeCloseTo(l.reduce((a, i) => a + i.x, 0) / l.length, 9);
          expect(m.means[c]!.y).toBeCloseTo(l.reduce((a, i) => a + i.y, 0) / l.length, 9);
        }
        for (const p of test) {
          const d = m.means.map((c) => Math.sqrt(((p.x - c!.x) / (feat.ax.max - feat.ax.min)) ** 2 + ((p.y - c!.y) / (feat.ay.max - feat.ay.min)) ** 2));
          expect(classify(m, p)).toBe(d[0]! <= d[1]! ? 0 : 1);
          expect(distance(p, m.means[0]!, feat)).toBeCloseTo(d[0]!, 9);
        }
      }
  });
  it('die Trennlinie liegt gleich weit von beiden Mittelpunkten', () => {
    for (const id of SET_IDS) {
      const m = train(split(itemsOf(id), 60, 5).train, 'mittel', DATASETS[id].features);
      const [p, q] = boundary(m)!;
      for (const t of [0.3, 0.5, 0.7]) {
        const pt = { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
        expect(distance(pt, m.means[0]!, m.features)).toBeCloseTo(distance(pt, m.means[1]!, m.features), 6);
      }
    }
  });
  it('Auswendiglerner: 100 % im Training, auf neuen Daten nur etwa die Hälfte', () => {
    for (const id of SET_IDS)
      for (let seed = 1; seed <= 30; seed++) {
        const { train: tr, test } = split(itemsOf(id), 70, seed);
        const m = train(tr, 'merken', DATASETS[id].features);
        expect(score(m, tr)).toEqual({ right: tr.length, total: tr.length });
        expect(score(m, test).right).toBe(test.filter((t) => t.cls === 0).length);
        expect(boundary(m)).toBeNull();
      }
  });
  it('Randfälle: nur eine oder keine Klasse, Gleichstand', () => {
    const one: Item[] = [{ id: 1, cls: 1, x: 100, y: 70, group: '' }];
    const m = train(one, 'mittel', f);
    expect(classify(m, { x: 200, y: 100 })).toBe(1);
    expect(centroid(one, 0)).toBeNull();
    expect(classify(train([], 'mittel', f), { x: 1, y: 1 })).toBe(0);
    expect(boundary(m)).toBeNull();
    const tie = train(
      [
        { id: 1, cls: 0, x: 100, y: 70, group: '' },
        { id: 2, cls: 1, x: 120, y: 70, group: '' },
      ],
      'mittel',
      f,
    );
    expect(classify(tie, { x: 110, y: 70 })).toBe(0);
  });
});

/** Unabhängiges Zählen. */
function countNaive(list: { real: boolean; said: boolean }[]) {
  const n = (r: boolean, s: boolean) => list.filter((x) => x.real === r && x.said === s).length;
  return { tp: n(true, true), fp: n(false, true), fn: n(true, false), tn: n(false, false) };
}

describe('Konfusionsmatrix und Kennzahlen', () => {
  it('alle Schwellenwerte beider Fälle gegen Nachzählen', () => {
    for (const id of CASE_IDS) {
      const items = caseItems(id);
      expect(items.filter((i) => i.positive)).toHaveLength(CASES[id].nPos);
      expect(items).toHaveLength(CASES[id].nPos + CASES[id].nNeg);
      for (let t = 0; t <= 101; t++) {
        const m = matrixAt(items, t);
        expect(m).toEqual(countNaive(items.map((i) => ({ real: i.positive, said: i.value >= t }))));
        const x = metrics(m);
        expect(x.accuracy).toBeCloseTo((100 * (m.tp + m.tn)) / items.length, 9);
        expect(x.recall).toBeCloseTo((100 * m.tp) / CASES[id].nPos, 9);
        if (m.tp + m.fp === 0) expect(x.precision).toBeNull();
        else expect(x.precision).toBeCloseTo((100 * m.tp) / (m.tp + m.fp), 9);
      }
    }
  });
  it('Nenner 0 ist „nicht berechenbar“', () => {
    expect(metrics(matrixOf([]))).toEqual({ accuracy: null, recall: null, precision: null });
    expect(metrics({ tp: 0, fp: 0, fn: 3, tn: 7 }).precision).toBeNull();
    expect(metrics({ tp: 0, fp: 2, fn: 0, tn: 7 }).recall).toBeNull();
    expect(percent(1, 0)).toBeNull();
    expect(percentText(null, 'de')).toBe('nicht berechenbar');
    expect(percentText(null, 'en')).toBe('not defined');
    const lines = metricLines(view('de'), { tp: 0, fp: 0, fn: 5, tn: 95 });
    expect(lines[2]!.value).toBe('0 : 0 → nicht berechenbar');
  });
  it('Prüfwerte von Hand', () => {
    const x = metrics({ tp: 18, fp: 3, fn: 2, tn: 27 });
    expect(x.accuracy).toBe(90);
    expect(x.recall).toBe(90);
    expect(round1(x.precision!)).toBe(85.7);
    expect(percentText(x.precision, 'de')).toBe('85,7 %');
  });
  it('feste Werte der Fälle (auch im Lernmaterial)', () => {
    expect(matrixAt(caseItems('spam'), 50)).toEqual({ tp: 14, fp: 1, fn: 6, tn: 29 });
    expect(matrixAt(caseItems('rauch'), 40)).toEqual({ tp: 15, fp: 6, fn: 0, tn: 29 });
    expect(matrixAt(caseItems('rauch'), 70)).toEqual({ tp: 8, fp: 0, fn: 7, tn: 35 });
  });
  it('kleinster Schaden gegen vollständiges Probieren; Extreme', () => {
    for (const id of CASE_IDS) {
      const items = caseItems(id);
      for (const [kn, kp] of [[1, 1], [1, 8], [20, 1], [30, 30]] as const) {
        const b = bestThreshold(items, kn, kp);
        const all = Array.from({ length: 102 }, (_, t) => costOf(matrixAt(items, t), kn, kp));
        expect(b.cost).toBe(Math.min(...all));
        expect(all[b.lo]).toBe(b.cost);
        expect(all[b.hi]).toBe(b.cost);
        expect(b.lo).toBe(all.indexOf(b.cost));
      }
      expect(matrixAt(items, 0).fn + matrixAt(items, 0).tn).toBe(0);
      expect(matrixAt(items, 101).tp + matrixAt(items, 101).fp).toBe(0);
    }
    expect(bestThreshold(caseItems('spam'), 1, 8)).toEqual({ cost: 9, lo: 59, hi: 63 });
    expect(bestThreshold(caseItems('rauch'), 20, 1)).toEqual({ cost: 5, lo: 41, hi: 44 });
  });
  it('Meldungen', () => {
    for (const id of CASE_IDS)
      for (let t = 0; t <= 101; t += 7)
        for (const l of LANGS) {
          clean(errorsMessage(view(l), { id, t, kfn: 1, kfp: 8, hidden: false }).text);
          clean(errorsMessage(view(l), { id, t, kfn: 1, kfp: 1, hidden: true }).text);
        }
    expect(errorsMessage(view('de'), { id: 'rauch', t: 0, kfn: 20, kfp: 1, hidden: false }).text).toContain('100 %');
    expect(errorsMessage(view('de'), { id: 'spam', t: 101, kfn: 1, kfp: 8, hidden: false }).text).toContain('0 %');
  });
});

describe('Seltene Klasse', () => {
  it('genau so viele defekte Teile wie eingestellt', () => {
    for (let d = 1; d <= 50; d++) {
      const p = partsOf(d);
      expect(p).toHaveLength(PARTS);
      expect(p.filter((x) => x.defect)).toHaveLength(d);
      expect(partsOf(d)).toEqual(p);
    }
  });
  it('„immer in Ordnung“ hat genau 95 % Genauigkeit und findet nichts', () => {
    const m = rareMatrix(partsOf(5), 'immer', 45);
    expect(m).toEqual({ tp: 0, fp: 0, fn: 5, tn: 95 });
    expect(metrics(m)).toEqual({ accuracy: 95, recall: 0, precision: null });
  });
  it('„immer defekt“ findet alles; Prüfgerät gegen Nachzählen', () => {
    expect(metrics(rareMatrix(partsOf(5), 'alles', 0))).toEqual({ accuracy: 5, recall: 100, precision: 5 });
    for (const t of [0, 30, 40, 50, 101])
      expect(rareMatrix(partsOf(5), 'pruef', t)).toEqual(countNaive(partsOf(5).map((p) => ({ real: p.defect, said: p.value >= t }))));
    expect(rareMatrix(partsOf(5), 'pruef', 40)).toEqual({ tp: 5, fp: 5, fn: 0, tn: 90 });
  });
  it('Tabelle und Meldungen', () => {
    const s = { d: 5, rule: 'immer' as const, t: 45, hidden: false };
    expect(ruleRows(view('de'), s)[1]).toEqual(['immer „in Ordnung“', '95 %', '0 %']);
    expect(ruleRows(view('de'), { ...s, hidden: true })[1]).toEqual(['immer „in Ordnung“', '?', '?']);
    for (const rule of ['immer', 'pruef', 'alles'] as const)
      for (const d of [1, 2, 50]) for (const l of LANGS) clean(rareMessage(view(l), { ...s, rule, d }).text);
  });
});

describe('Verzerrung', () => {
  it('Trainings- und Testdaten sind getrennt erzeugt und fest', () => {
    for (const id of BIAS_IDS) {
      const test = biasTest(id);
      expect(test).toHaveLength(10 * BIAS[id].groups.length);
      expect(biasTest(id)).toEqual(test);
      const training = biasTrain(id, 12);
      expect(new Set(training.map((i) => i.id)).size).toBe(training.length);
      const keys = new Set(training.map((i) => `${i.group}:${i.x},${i.y}`));
      expect(test.filter((t) => keys.has(`${t.group}:${t.x},${t.y}`)).length).toBe(0);
    }
  });
  it('ohne Ergänzung fehlt eine Gruppe, sie wird schlecht erkannt; gleichartige Testdaten sehen perfekt aus', () => {
    for (const id of BIAS_IDS) {
      const r = biasReport(id, 0);
      const missing = r.groups.filter((g) => g.trained === 0);
      expect(missing.length).toBeGreaterThan(0);
      for (const g of missing) expect(g.right / g.total).toBeLessThanOrEqual(0.2);
      expect(r.known.right).toBe(r.known.total);
      expect(r.overall.right).toBeLessThan(r.overall.total * 0.75);
    }
  });
  it('nach dem Ergänzen ist der Fehler kleiner; Werte stimmen mit eigenem Zählen', () => {
    for (const id of BIAS_IDS) {
      const before = biasReport(id, 0);
      const after = biasReport(id, 12);
      expect(after.overall.right).toBeGreaterThan(before.overall.right);
      expect(after.worst).toBeGreaterThan(before.worst);
      for (const r of [before, after]) {
        const byHand = r.test.filter((t) => classify(r.model, t) === t.cls).length;
        expect(r.overall.right).toBe(byHand);
        expect(r.groups.reduce((a, g) => a + g.right, 0)).toBe(byHand);
      }
    }
    expect(biasReport('obst', 8).overall.right).toBe(30);
    expect(biasReport('licht', 12).overall.right).toBe(40);
    expect(biasReport('tiere', 12).groups[2]!.right).toBe(6);
  });
  it('Meldungen und Tabelle, verdeckt ohne Zahlen', () => {
    for (const id of BIAS_IDS)
      for (let added = 0; added <= 12; added += 2)
        for (const l of LANGS) clean(biasMessage(view(l), { id, added, sel: 0, hidden: false }).text);
    const rows = groupRows(view('de'), { id: 'obst', added: 0, sel: 0, hidden: true });
    expect(rows.slice(1).every((r) => r[2] === '?')).toBe(true);
    expect(biasMessage(view('de'), { id: 'tiere', added: 12, sel: 0, hidden: false }).text).toContain('Ergänzen allein reicht hier nicht');
  });
});

describe('Datenmenge', () => {
  const base = { method: 'mittel' as const, noise: 0, fit: 'passend' as const, runs: 20 };
  it('Testdaten fest, Beschriftungen nur bei Rauschen verfälscht', () => {
    expect(amountTest()).toHaveLength(400);
    expect(amountSample(100, 3, base).wrong.size).toBe(0);
    const s = amountSample(100, 3, { ...base, noise: 30 });
    expect(s.wrong.size).toBeGreaterThan(15);
    for (const i of s.items) expect(i.cls !== Number(i.group)).toBe(s.wrong.has(i.id));
  });
  it('einseitig: nur kleine Früchte im Training', () => {
    for (const seed of [1, 2, 3]) for (const i of amountSample(64, seed, { ...base, fit: 'einseitig' }).items) expect(i.y).toBeLessThanOrEqual(ONE_SIDED_MAX[Number(i.group) as 0 | 1]);
    expect(AMOUNT_FEATURES.ay.min).toBeLessThan(ONE_SIDED_MAX[0]);
  });
  it('Lernkurve ist reproduzierbar und gegen eigenes Mitteln richtig', () => {
    const c = learningCurve(base);
    expect(c).toHaveLength(CURVE_SIZES.length);
    expect(learningCurve({ ...base })).toEqual(c);
    let sum = 0;
    for (let s = 1; s <= 20; s++) sum += testError(amountSample(10, s, base).items);
    expect(c[3]).toBeCloseTo(sum / 20, 9);
    for (const e of c) {
      expect(e).toBeGreaterThanOrEqual(0);
      expect(e).toBeLessThanOrEqual(100);
    }
  });
  it('mehr Daten helfen, wenn sie passen; Rauschen und Einseitigkeit nicht', () => {
    const good = learningCurve(base);
    expect(good.at(-1)!).toBeLessThan(good[0]! - 8);
    const one = learningCurve({ ...base, fit: 'einseitig' });
    expect(one.at(-1)!).toBeGreaterThan(good.at(-1)! + 4);
    const noisy = learningCurve({ ...base, method: 'nachbar', noise: 30 });
    expect(noisy.at(-1)!).toBeGreaterThan(30);
    const meansNoisy = learningCurve({ ...base, noise: 30 });
    expect(meansNoisy.at(-1)!).toBeLessThan(good.at(-1)! + 3);
  });
  it('Meldungen und Tabelle', () => {
    const s = { cfg: base, k: 6, hidden: false };
    for (const cfg of [base, { ...base, noise: 30 }, { ...base, method: 'nachbar' as const, noise: 30 }, { ...base, fit: 'einseitig' as const }])
      for (const l of LANGS) {
        clean(amountMessage(view(l), { ...s, cfg }).text);
        clean(amountMessage(view(l), { ...s, cfg, hidden: true }).text);
      }
    expect(curveRows(view('de'), s, false)[1]).toHaveLength(10);
    expect(curveRows(view('de'), { ...s, hidden: true }, true)[1]!.slice(1)).toEqual(['?', '?', '?', '?', '?']);
  });
});

describe('Training und Test: Anzeige', () => {
  const s: SplitState = { set: 'obst', percent: 70, seed: 2, learner: 'mittel', step: 4, sel: 0, hidden: false };
  it('Zahlen der Karten und Ergebnisse stimmen mit dem Modell', () => {
    const r = runSplit(s);
    const rows = countRows(view('de'), r, 4);
    expect(rows[1]).toEqual(['Äpfel', '14', '6', '20']);
    const res = resultRows(view('de'), r, s);
    const t = score(r.model, r.parts.test);
    expect(res[1]![2]).toBe(`${t.right}/${t.total}`);
    expect(res[2]![0]).toBe('Auswendiglerner');
    expect(res[2]![1]).toBe('28/28');
    expect(resultRows(view('de'), r, { ...s, step: 3 })[1]![1]).toBe('–');
    expect(resultRows(view('de'), r, { ...s, hidden: true })[1]![1]).toBe('?');
    expect(countRows(view('de'), r, 1)[1]![1]).toBe('–');
  });
  it('Meldungen aller Schritte und Verfahren', () => {
    for (const set of SET_IDS)
      for (const learner of ['mittel', 'merken'] as const)
        for (const step of [1, 2, 3, 4]) for (const l of LANGS) clean(splitMessage(view(l), { ...s, set, learner, step }).text);
    expect(splitMessage(view('de'), { ...s, learner: 'merken' }).text).toContain('100 %');
    expect(splitMessage(view('de'), { ...s, hidden: true }).text).toBe(STRINGS.de.splitHidden);
  });
});

describe('Aufgaben 1 bis 999', () => {
  const all = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));
  it('12 Arten auf zwei Niveaus, reproduzierbar, Lösung wird angenommen, keine doppelten Antworten', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    expect(all.filter((t) => t.level === 'basic').length).toBeGreaterThan(400);
    for (const t of all) {
      expect(makeTask(t.n)).toEqual(t);
      for (const l of LANGS) {
        clean(`${t.question[l]} ${t.solution[l]}`);
        if (t.options) {
          expect(new Set(t.options.map((o) => o[l])).size, `Nr. ${t.n}`).toBe(t.options.length);
          expect(t.answer).toBeGreaterThanOrEqual(0);
        }
      }
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer)), `Nr. ${t.n}`).toBe('ok');
      expect(checkTask(t, String(t.options ? ((t.answer + 1) % t.options.length) + 1 : t.answer + 1)), `Nr. ${t.n}`).toBe('wrong');
    }
  });
  it('Zahlenaufgaben unabhängig nachgerechnet, Lösungstext nennt das Ergebnis', () => {
    for (const t of all) {
      const q = t.question.de;
      const nums = (q.match(/\d+/g) ?? []).map(Number);
      if (t.kind === 1) {
        const [n, pct] = nums as [number, number];
        expect(t.answer).toBe(n - (n * pct) / 100);
        expect(Number.isInteger(t.answer)).toBe(true);
      }
      if (t.kind === 3) {
        const [n, tp, fp, fn, tn] = nums as [number, number, number, number, number];
        expect(tp + fp + fn + tn).toBe(n);
        expect(t.answer).toBeCloseTo((100 * (tp + tn)) / n, 9);
        expect(Math.min(tp, fp, fn, tn)).toBeGreaterThan(0);
      }
      if (t.kind === 7) {
        const [tp, fn] = nums as [number, number];
        expect(t.answer).toBeCloseTo((100 * tp) / (tp + fn), 9);
      }
      if (t.kind === 8) {
        const [tp, fp] = nums as [number, number];
        expect(t.answer).toBeCloseTo((100 * tp) / (tp + fp), 9);
      }
      if (t.kind === 9) {
        const [n, k] = nums as [number, number];
        expect(t.answer).toBeCloseTo((100 * (n - k)) / n, 9);
        expect(Number.isInteger(t.answer)).toBe(true);
      }
      if (!t.options) {
        expect(t.solution.de).toContain(String(t.answer));
        expect(t.percent).toBe(t.kind !== 1);
      }
    }
  });
  it('Fehlerart und Mittelpunkt-Aufgabe passen', () => {
    for (const t of all) {
      const q = t.question.de;
      if (t.kind === 4) {
        const right = t.options![t.answer]!.de;
        const real = !/Wirklich ist: (echte Post|nur Kochdampf|die Schraube ist in Ordnung)/.test(q);
        const said = /sagt: (Spam|Alarm|defekt)/.test(q);
        expect(right, q).toBe(real ? (said ? 'richtig positiv' : 'falsch negativ') : said ? 'falsch positiv' : 'richtig negativ');
      }
      if (t.kind === 6) {
        const m = /(\p{L}+) (\d+) \p{L}+, (\p{L}+) (\d+) \p{L}+ .*bei (\d+) /u.exec(q)!;
        const x = Number(m[5]);
        const da = Math.abs(x - Number(m[2]));
        const db = Math.abs(x - Number(m[4]));
        expect(da).not.toBe(db);
        expect(t.options![t.answer]!.de, q).toBe(da < db ? m[1] : m[3]);
      }
      if (t.kind === 10) {
        const lower = q.includes('gesenkt');
        expect(t.options![t.answer]!.de.startsWith(lower ? 'Es findet mindestens' : 'Es gibt höchstens')).toBe(true);
      }
    }
  });
  it('ungültige Eingaben, Komma und Prozentzeichen', () => {
    const num = makeTask(1);
    const pick = makeTask(2);
    for (const x of ['', 'a', '-1', '0', '9', '1e3', '1.5', '1234567']) expect(checkTask(pick, x), x).toBe('invalid');
    for (const x of ['', 'x', '-3', '1,2,3']) expect(checkTask(num, x), x).toBe('invalid');
    expect(checkTask({ ...num, answer: 90 }, '90 %')).toBe('ok');
    expect(checkTask({ ...num, answer: 90 }, '90,0')).toBe('ok');
    expect(makeTask(Number.NaN).n).toBe(1);
    expect(makeTask(-7).n).toBe(1);
    expect(makeTask(5000).n).toBe(MAX_TASK);
  });
  it('jede Art hat Kacheln', () => {
    for (let k = 1; k <= TASK_COUNT; k++) {
      expect(IMAGES[TASK_TILE[k]!]).toBeDefined();
      for (const x of TASK_EXTRA[k]!) expect(IMAGES[x]).toBeDefined();
    }
  });
});

describe('Parameter, Beispiele, Links, Bilder, Lernmaterial', () => {
  it('kaputte Werte aus Links werden begrenzt', () => {
    expect(readInt('abc', 1, 9, 7)).toBe(7);
    expect(readInt(-5, 1, 9, 7)).toBe(1);
    expect(readInt(1e9, 1, 9, 7)).toBe(9);
    expect(readInt(Number.NaN, 1, 9, 7)).toBe(7);
    expect(readSet('quatsch')).toBe('obst');
    const v = applied({ ant: 1000, s: -3, t: 500, d: 0, erg: 99, mode: 'x', ds: 'y' });
    expect(v).toMatchObject({ ant: 90, s: 1, t: 101, d: 1, erg: 12, mode: 'teilen', ds: 'obst' });
  });
  it('Parameterschlüssel ohne Unterstrich; Start zeigt ein fertiges Ergebnis', () => {
    for (const p of sim.params) expect(p.key.startsWith('_')).toBe(false);
    expect(defaultValues(sim.params)).toMatchObject({ mode: 'teilen', st: 4, s: 2 });
  });
  it('jeder Beispielwert kommt an, alle Ansichten haben Beispiele', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
    for (const preset of PRESETS) {
      const got = applied(preset.values);
      for (const [k, val] of Object.entries(preset.values)) expect(got[k], `${preset.id}.${k}`).toEqual(val);
    }
    const modes = new Set(PRESETS.map((p) => p.values.mode));
    expect([...modes].sort()).toEqual(['bias', 'fehler', 'menge', 'selten', 'teilen', 'ueben']);
  });
  it('Englisch hat dieselben Schlüssel und Platzhalter', () => {
    const marks = (s: string) => [...s.matchAll(/\{(\w+)/g)].map((m) => m[1]).sort();
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const [k, val] of Object.entries(STRINGS.de)) expect(marks((STRINGS.en as Record<string, string>)[k]!), k).toEqual(marks(val));
  });
  it('alle Bilder sind in BILDER.md eingetragen', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    for (const file of Object.values(IMAGES)) expect(doc).toContain(`src/assets/sims/klassifikation/${file}`);
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const file of Object.values(IMAGES)) if (!existsSync(`src/assets/sims/klassifikation/${file}`)) expect(wish).toContain(file);
  });
  it('die Zahlen im Lernmaterial stimmen und jeder Link setzt gültige Werte', () => {
    for (const l of LANGS) {
      const md = readFileSync(`src/content/simulations/${l}/klassifikation.md`, 'utf8');
      const links = [...md.matchAll(/\]\(\?([^)]+)\)/g)].map((m) => m[1]!);
      expect(links.length).toBeGreaterThanOrEqual(10);
      for (const link of links) {
        const q = new URLSearchParams(link);
        for (const [k, val] of q) {
          if (k === '_hide') continue;
          const param = sim.params.find((p) => p.key === k);
          expect(param, `${l}: ${k}`).toBeDefined();
          expect(String(sanitize(param!, param!.type === 'number' ? Number(val) : val)), `${l}: ${link}`).toBe(val);
        }
      }
    }
    const r = runSplit({ set: 'obst', percent: 70, seed: 2, learner: 'merken', step: 4, sel: 0, hidden: false });
    expect([score(r.model, r.parts.train), score(r.model, r.parts.test)]).toEqual([
      { right: 28, total: 28 },
      { right: 6, total: 12 },
    ]);
  });
});
