/** Simulation „Prozesse und Scheduling“: Strategien, Kennzahlen, Zustände, Meldungen, Aufgaben, Beispiele. */
import { describe, expect, it } from 'vitest';
import { Formatter, seededRandom } from '../src/sim-core';
import { sanitize, valuesEqual } from '../src/sim-core/params';
import { fill } from '../src/sim-core/info';
import sim, { intOf, procsFrom } from '../src/simulations/informatik/scheduling';
import { DEFAULT_ROWS, rowValues } from '../src/simulations/informatik/scheduling/data';
import { ganttLayout, rowPieces } from '../src/simulations/informatik/scheduling/gantt';
import {
  ALGS,
  effectivePrio,
  eventsAt,
  hungerProcs,
  metrics,
  multiCore,
  queueAt,
  remainingAt,
  simulate,
  stateAt,
  type Options,
  type Proc,
  type Run,
} from '../src/simulations/informatik/scheduling/model';
import { PRESETS } from '../src/simulations/informatik/scheduling/presets';
import { bestAlgs, compareMessage, compareRows } from '../src/simulations/informatik/scheduling/scene-compare';
import { fairMessage, FAIR_TOPICS, hungerRun, SLOW, type FairState } from '../src/simulations/informatik/scheduling/scene-fair';
import { mythMessage, mythPanels, MYTHS } from '../src/simulations/informatik/scheduling/scene-myths';
import { formulaLines, numberMessage } from '../src/simulations/informatik/scheduling/scene-numbers';
import { showSolution } from '../src/simulations/informatik/scheduling/scene-quiz';
import { queueText, runMessage } from '../src/simulations/informatik/scheduling/scene-run';
import { likeFcfs, sliceMessage, sliceSeries } from '../src/simulations/informatik/scheduling/scene-slice';
import { STRINGS } from '../src/simulations/informatik/scheduling/strings';
import { checkTask, makeTask, startOrder, TASK_COUNT, timeline } from '../src/simulations/informatik/scheduling/tasks';

const tv = (lang: 'de' | 'en' = 'de') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    expect(s, key).toBeDefined();
    const out = fill(s!, vars);
    expect(out, key).not.toMatch(/\{\w+/);
    return out;
  },
});

/* ---------------- Unabhängige zweite Umsetzung: Zeiteinheit für Zeiteinheit ---------------- */
function reference(procs: Proc[], o: Options) {
  const q = o.q ?? 2;
  const cost = o.alg === 'rr' ? (o.cost ?? 0) : 0;
  const s = procs.map((p, i) => ({ i, p, done: 0, finish: -1, first: -1, since: 0, ioUntil: -1, ioUsed: !p.io || p.io.after >= p.burst }));
  type P = (typeof s)[number];
  const queue: P[] = [];
  const line: string[] = [];
  let cur: P | null = null;
  let last: P | null = null;
  let slice = 0;
  let switching = 0;
  const left = (x: P) => (x.ioUsed ? x.p.burst - x.done : x.p.io!.after - x.done);
  for (let t = 0; s.some((x) => x.finish < 0); t++) {
    expect(t).toBeLessThan(1000);
    // Erst Ankünfte, dann Rückkehrer, dann der Unterbrochene
    for (const x of s)
      if (x.p.arrival === t) {
        x.since = t;
        queue.push(x);
      }
    for (const x of s)
      if (x.ioUntil === t) {
        x.since = t;
        queue.push(x);
      }
    if (cur && switching === 0) {
      const c: P = cur;
      if (o.alg === 'rr' && slice === 0) {
        c.since = t;
        queue.push(c);
        cur = null;
      } else if (o.alg === 'srtf' && queue.some((x) => left(x) < left(c))) {
        c.since = t;
        queue.push(c);
        cur = null;
      }
    }
    if (!cur && queue.length) {
      const key = (x: P): number[] => {
        if (o.alg === 'sjf' || o.alg === 'srtf') return [left(x), x.p.arrival, x.i];
        if (o.alg === 'prio') {
          const up = o.aging ? Math.floor((t - x.since) / o.aging) : 0;
          return [Math.max(1, x.p.prio - up), x.p.arrival, x.i];
        }
        return [0];
      };
      const sorted = o.alg === 'fcfs' || o.alg === 'rr' ? queue : [...queue].sort((a, b) => key(a).map((v, k) => v - key(b)[k]!).find((d) => d !== 0) ?? 0);
      cur = sorted[0]!;
      queue.splice(queue.indexOf(cur), 1);
      switching = cost > 0 && last && last !== cur ? cost : 0;
      slice = q;
    }
    if (!cur) {
      line.push('-');
      last = null;
      continue;
    }
    if (switching > 0) {
      switching--;
      line.push('*');
      continue;
    }
    if (cur.first < 0) cur.first = t;
    line.push(cur.p.name);
    cur.done++;
    slice--;
    last = cur;
    if (cur.done === cur.p.burst) {
      cur.finish = t + 1;
      cur = null;
    } else if (!cur.ioUsed && cur.done === cur.p.io!.after) {
      cur.ioUsed = true;
      cur.ioUntil = t + 1 + cur.p.io!.length;
      cur = null;
    }
  }
  return { line: line.join(''), finish: s.map((x) => x.finish), first: s.map((x) => x.first) };
}

const lineOf = (run: Run) => run.segments.map((s) => (s.kind === 'run' ? run.procs[s.p]!.name : s.kind === 'switch' ? '*' : '-').repeat(s.to - s.from)).join('');

function randomProcs(rand: () => number, io = false): Proc[] {
  const int = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
  return Array.from({ length: int(2, 6) }, (_, i) => {
    const p: Proc = { name: 'ABCDEF'[i]!, arrival: int(0, 12), burst: int(1, 10), prio: int(1, 5) };
    if (io && rand() < 0.4) p.io = { after: int(1, 5), length: int(1, 5) };
    return p;
  });
}
function randomOptions(rand: () => number, alg: Options['alg']): Options {
  return { alg, q: 1 + Math.floor(rand() * 6), cost: Math.floor(rand() * 3), aging: Math.floor(rand() * 4) };
}

describe('Strategien gegen eine zweite Umsetzung', () => {
  it.each(ALGS)('%s: gleiche Zeitstrahlen für viele zufällige Prozessmengen', (alg) => {
    const rand = seededRandom(100 + ALGS.indexOf(alg));
    for (let i = 0; i < 600; i++) {
      const procs = randomProcs(rand, i % 2 === 1);
      const o = randomOptions(rand, alg);
      const run = simulate(procs, o);
      const ref = reference(procs, o);
      const label = JSON.stringify({ procs, o });
      expect(lineOf(run), label).toBe(ref.line);
      expect(run.finish, label).toEqual(ref.finish);
      expect(run.first, label).toEqual(ref.first);
    }
  });
});

describe('Eigenschaften', () => {
  const rand = seededRandom(7);
  const cases = Array.from({ length: 300 }, (_, i) => ({ procs: randomProcs(rand, i % 3 === 0), o: randomOptions(rand, ALGS[i % ALGS.length]!) }));

  it('Zeitstrahlen sind lückenlos und jeder rechnet genau seine Rechenzeit', () => {
    for (const { procs, o } of cases) {
      const run = simulate(procs, o);
      let t = 0;
      for (const s of run.segments) {
        expect(s.from).toBe(t);
        expect(s.to).toBeGreaterThan(s.from);
        t = s.to;
      }
      expect(t).toBe(run.end);
      procs.forEach((p, i) => {
        const sum = run.segments.filter((s) => s.kind === 'run' && s.p === i).reduce((a, s) => a + s.to - s.from, 0);
        expect(sum).toBe(p.burst);
        expect(run.first[i]).toBeGreaterThanOrEqual(p.arrival);
      });
    }
  });

  it('Leerlauf gibt es nur, wenn niemand bereit ist', () => {
    for (const { procs, o } of cases) {
      const run = simulate(procs, o);
      for (const s of run.segments.filter((x) => x.kind === 'idle'))
        for (let t = s.from; t < s.to; t++) procs.forEach((_, p) => expect(['neu', 'wartend', 'fertig']).toContain(stateAt(run, p, t)));
    }
  });

  it('in jeder Zeiteinheit rechnet höchstens ein Prozess, und die Zustände passen', () => {
    for (const { procs, o } of cases) {
      const run = simulate(procs, o);
      for (let t = 0; t <= run.end; t++) {
        const states = procs.map((_, p) => stateAt(run, p, t));
        expect(states.filter((s) => s === 'rechnend').length).toBeLessThanOrEqual(1);
        expect(queueAt(run, t).length).toBe(states.filter((s) => s === 'bereit').length);
      }
      procs.forEach((_, p) => {
        expect(remainingAt(run, p, run.end)).toBe(0);
        expect(stateAt(run, p, run.end)).toBe('fertig');
      });
    }
  });

  it('Shortest Remaining Time First hat ohne Umschaltkosten nie die größere mittlere Wartezeit', () => {
    const r = seededRandom(11);
    for (let i = 0; i < 500; i++) {
      const procs = randomProcs(r);
      const best = metrics(simulate(procs, { alg: 'srtf' })).meanWaiting;
      for (const alg of ALGS) for (const q of [1, 2, 4]) expect(best).toBeLessThanOrEqual(metrics(simulate(procs, { alg, q })).meanWaiting + 1e-9);
    }
  });

  it('Round Robin mit sehr großer Zeitscheibe ist First Come First Served', () => {
    const r = seededRandom(12);
    for (let i = 0; i < 300; i++) {
      const procs = randomProcs(r);
      expect(lineOf(simulate(procs, { alg: 'rr', q: likeFcfs(procs) }))).toBe(lineOf(simulate(procs, { alg: 'fcfs' })));
    }
  });

  it('Durchlaufzeit = Wartezeit + Rechenzeit + Ein-/Ausgabe, Antwortzeit ist nie größer als die Wartezeit ohne Ein-/Ausgabe', () => {
    for (const { procs, o } of cases) {
      const run = simulate(procs, o);
      const m = metrics(run);
      procs.forEach((p, i) => {
        const io = run.blocked[i]!.reduce((a, b) => a + b.to - b.from, 0);
        expect(m.turnaround[i]).toBe(m.waiting[i]! + p.burst + io);
        if (!p.io) expect(m.response[i]).toBeLessThanOrEqual(m.waiting[i]!);
      });
      expect(m.utilisation).toBeGreaterThan(0);
      expect(m.utilisation).toBeLessThanOrEqual(1);
      expect(m.lost).toBe(run.switches * (o.alg === 'rr' ? o.cost! : 0));
    }
  });
});

describe('Handgerechnetes Lehrbuchbeispiel', () => {
  const book: Proc[] = [
    { name: 'A', arrival: 0, burst: 5, prio: 3 },
    { name: 'B', arrival: 1, burst: 3, prio: 1 },
    { name: 'C', arrival: 2, burst: 8, prio: 4 },
    { name: 'D', arrival: 3, burst: 2, prio: 2 },
  ];
  const text = (o: Options) => timeline(simulate(book, o)).de;

  it('liefert die Zeitstrahlen aus dem Steckbrief', () => {
    expect(text({ alg: 'fcfs' })).toBe('A 0–5, B 5–8, C 8–16, D 16–18');
    expect(text({ alg: 'sjf' })).toBe('A 0–5, D 5–7, B 7–10, C 10–18');
    expect(text({ alg: 'srtf' })).toBe('A 0–1, B 1–4, D 4–6, A 6–10, C 10–18');
    expect(text({ alg: 'rr', q: 2 })).toBe('A 0–2, B 2–4, C 4–6, A 6–8, D 8–10, B 10–11, C 11–13, A 13–14, C 14–18');
    expect(text({ alg: 'prio' })).toBe('A 0–5, B 5–8, D 8–10, C 10–18');
  });

  it('liefert die Wartezeiten aus dem Steckbrief', () => {
    expect(metrics(simulate(book, { alg: 'fcfs' })).waiting).toEqual([0, 4, 6, 13]);
    expect(metrics(simulate(book, { alg: 'fcfs' })).meanWaiting).toBe(5.75);
    expect(metrics(simulate(book, { alg: 'sjf' })).waiting).toEqual([0, 6, 8, 2]);
    expect(metrics(simulate(book, { alg: 'srtf' })).waiting).toEqual([5, 0, 8, 1]);
    expect(metrics(simulate(book, { alg: 'rr', q: 2 })).meanWaiting).toBe(7.25);
  });

  it('entspricht den Startwerten der Regler', () => {
    expect(procsFrom({ ...rowValues(DEFAULT_ROWS.slice(0, 4)) })).toEqual(book);
  });

  it('zählt Umschaltungen auch ohne Kosten', () => {
    const run = simulate(book, { alg: 'rr', q: 2 });
    expect([run.end, run.switches, metrics(run).lost]).toEqual([18, 8, 0]);
  });

  it('rechnet Umschaltkosten ein', () => {
    const run = simulate(book, { alg: 'rr', q: 1, cost: 1 });
    expect([run.end, run.switches, metrics(run).lost]).toEqual([31, 13, 13]);
  });

  it('Ein-/Ausgabe macht den Zustand „wartend“ sichtbar', () => {
    const run = simulate(procsFrom(rowValues(DEFAULT_ROWS.slice(0, 4)), true), { alg: 'fcfs' });
    expect(stateAt(run, 0, 3)).toBe('wartend');
    expect(eventsAt(run, 2).some((e) => e.kind === 'block')).toBe(true);
    expect(eventsAt(run, 6).some((e) => e.kind === 'back')).toBe(true);
    expect(metrics(run).waiting[0]).toBe(9);
  });

  it('Gleichstand: neu Angekommener vor dem Unterbrochenen; SRTF unterbricht nicht bei Gleichheit', () => {
    const two: Proc[] = [
      { name: 'A', arrival: 0, burst: 4, prio: 1 },
      { name: 'B', arrival: 2, burst: 2, prio: 1 },
    ];
    expect(lineOf(simulate(two, { alg: 'rr', q: 2 }))).toBe('AABBAA');
    expect(lineOf(simulate(two, { alg: 'srtf' }))).toBe('AAAABB');
  });
});

describe('Verhungern, Altern, mehrere Kerne', () => {
  it('X wartet ohne Altern umso länger, je mehr bevorzugte Prozesse kommen', () => {
    for (const hs of ['prio', 'sjf'] as const) {
      const waits = [1, 2, 4, 8].map((n) => metrics(simulate(hungerProcs(n, hs), { alg: hs })).waiting[SLOW]!);
      expect(waits).toEqual([6, 9, 15, 27]);
    }
  });
  it('Altern begrenzt die Wartezeit', () => {
    const waits = [2, 4, 6, 8].map((n) => metrics(hungerRun({ hs: 'prio', hn: n, aging: 2 })).waiting[SLOW]!);
    expect(waits).toEqual([9, 9, 9, 9]);
    expect(effectivePrio(5, 7, 2)).toBe(2);
    expect(effectivePrio(5, 100, 2)).toBe(1);
    expect(effectivePrio(5, 100, 0)).toBe(5);
  });
  it('ein Kern ist First Come First Served, mehrere Kerne sind nie später fertig', () => {
    const r = seededRandom(5);
    for (let i = 0; i < 200; i++) {
      const procs = randomProcs(r);
      const one = multiCore(procs, 1);
      expect(one.end).toBe(simulate(procs, { alg: 'fcfs' }).end);
      expect(one.meanWaiting).toBeCloseTo(metrics(simulate(procs, { alg: 'fcfs' })).meanWaiting);
      for (const k of [2, 3, 4]) expect(multiCore(procs, k).end).toBeLessThanOrEqual(multiCore(procs, k - 1).end);
    }
  });
});

describe('Ansichten und Meldungen', () => {
  const procs = procsFrom(rowValues(DEFAULT_ROWS.slice(0, 4)));
  const fair: FairState = { topic: 'hunger', procs, hs: 'prio', hn: 4, aging: 0, cores: 2, t: 3, hidden: false };

  it('liefern in beiden Sprachen vollständige Sätze ohne offene Platzhalter', () => {
    for (const lang of ['de', 'en'] as const) {
      const v = tv(lang);
      for (const alg of ALGS) {
        const run = simulate(procs, { alg, q: 2, cost: 1 });
        for (let t = 0; t <= run.end; t++) {
          runMessage(v, { run, t, hidden: false });
          queueText(v, { run, t, hidden: false });
        }
        numberMessage(v, { procs, alg, q: 2, sel: 0, metric: 'w', hidden: false });
        expect(formulaLines(v, { procs, alg, q: 2, sel: 1, metric: 'w', hidden: false })).toHaveLength(3);
      }
      compareMessage(v, { procs, q: 2, alg: 'fcfs', hidden: false });
      for (const cost of [0, 1]) for (const q of [1, 2, 12]) sliceMessage(v, { procs, q, cost, hidden: false });
      for (const topic of FAIR_TOPICS) for (const hn of [1, 8]) fairMessage(v, { ...fair, topic, hn });
      fairMessage(v, { ...fair, hs: 'sjf' });
      fairMessage(v, { ...fair, aging: 2 });
    }
  });

  it('verraten verdeckt keine Zahlen', () => {
    const v = tv();
    const run = simulate(procs, { alg: 'fcfs' });
    expect(runMessage(v, { run, t: 4, hidden: true })).toBe(STRINGS.de.guess);
    expect(compareMessage(v, { procs, q: 2, alg: 'fcfs', hidden: true })).toBe(STRINGS.de.guess);
    expect(sliceMessage(v, { procs, q: 2, cost: 1, hidden: true })).toBe(STRINGS.de.guess);
    expect(fairMessage(v, { ...fair, hidden: true })).toBe(STRINGS.de.guess);
    expect(formulaLines(v, { procs, alg: 'fcfs', q: 2, sel: 1, metric: 'w', hidden: true }).join(' ')).not.toMatch(/= (4|7|8)$/);
  });

  it('nennen die besten Strategien, auch bei Gleichstand', () => {
    const rows = compareRows(procs, 2);
    expect(bestAlgs(rows, (m) => m.meanWaiting)).toEqual(['srtf']);
    expect(bestAlgs(rows, (m) => m.meanResponse)).toEqual(['rr']);
    expect(bestAlgs(compareRows(procs.slice(0, 1), 9), (m) => m.meanWaiting)).toHaveLength(ALGS.length);
  });

  it('Einzahl und Mehrzahl stimmen', () => {
    expect(tv().tr('huRow', { n: 1 })).toBe('1 bevorzugter');
    expect(tv().tr('cores', { k: 1 })).toBe('1 Kern');
    expect(tv().tr('slCost', { q: 1, n: 1, l: 1, e: 9, u: 90 })).toContain('1 Umschaltung,');
  });

  it('die Zeitscheiben-Kurve hat zwölf Werte und große Scheiben gleichen First Come First Served', () => {
    const series = sliceSeries({ procs, cost: 0 });
    expect(series).toHaveLength(12);
    expect(series[11]!.meanWaiting).toBe(metrics(simulate(procs, { alg: 'fcfs' })).meanWaiting);
  });

  it('lange Zeitstrahlen werden umbrochen, ohne Zeit zu verlieren', () => {
    const run = simulate(procsFrom(rowValues(Array.from({ length: 6 }, () => [15, 12, 1] as const))), { alg: 'rr', q: 1, cost: 3 });
    const { per, rows, unit } = ganttLayout(300, run.end);
    expect(unit).toBeGreaterThanOrEqual(17);
    let total = 0;
    for (let r = 0; r < rows; r++) total += rowPieces(run.segments, per, r, run.end).reduce((a, s) => a + s.to - s.from, 0);
    expect(total).toBe(run.end);
  });
});

describe('Irrtümer', () => {
  it('haben je zwei Gegenbeispiele und Texte in beiden Sprachen', () => {
    for (let i = 1; i <= MYTHS; i++) {
      expect(mythPanels(i)).toHaveLength(2);
      for (const lang of ['de', 'en'] as const) {
        const v = tv(lang);
        mythMessage(v, { which: i, hidden: false });
        for (const p of mythPanels(i)) v.tr(p.fact, p.vars);
      }
    }
  });
  it('die Zahlen widerlegen die Behauptungen', () => {
    const [f, s] = mythPanels(2);
    expect(s!.vars.m!).toBeLessThan(f!.vars.m!);
    expect(s!.vars.w!).toBeGreaterThan(f!.vars.w!);
    const [big, small] = mythPanels(3);
    expect(small!.vars.e!).toBeGreaterThan(big!.vars.e!);
    for (const p of mythPanels(4)) expect(p.vars.t).toBe(p.vars.w! + p.vars.b!);
    expect(mythPanels(5).map((p) => p.run.finish.reduce((a, b) => Math.max(a, b)))).toEqual([8, 8]);
    const [fcfs, rr] = mythPanels(6);
    expect([fcfs!.vars.u, rr!.vars.u]).toEqual([100, 100]);
    expect(fcfs!.vars.b!).toBeGreaterThan(rr!.vars.b!);
  });
});

describe('Aufgaben', () => {
  const tasks = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));

  it('wechseln durch 12 Arten auf zwei Niveaus und sind reproduzierbar', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(tasks.slice(0, 12).map((t) => t.kind)).size).toBe(12);
    for (const t of tasks) expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
    expect(makeTask(17)).toEqual(makeTask(17));
  });

  it('nehmen die Lösung an, haben keine doppelten Antworten und passende Lösungstexte', () => {
    for (const t of tasks) {
      const right = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `Aufgabe ${t.n}`).toBe('ok');
      if (t.options) {
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(new Set(t.options.map((o) => o.de)).size, `Aufgabe ${t.n}`).toBe(t.options.length);
        for (let i = 0; i < t.options.length; i++) if (i !== t.answer) expect(checkTask(t, String(i + 1))).toBe('wrong');
      } else {
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
        expect(t.solution.de, `Aufgabe ${t.n}`).toContain(String(Math.round(t.answer * 100) / 100).replace('.', ','));
      }
      for (const s of [t.question.de, t.question.en, t.solution.de, t.solution.en]) expect(s).not.toMatch(/undefined|NaN| \./);
    }
  });

  it('die Antworten stimmen mit einer Nachrechnung überein', () => {
    for (const t of tasks) {
      if (!t.run) continue;
      const ref = reference([...t.run.procs], t.run.opts);
      expect(lineOf(t.run)).toBe(ref.line);
      const m = metrics(t.run);
      if (t.kind === 1 || t.kind === 8) expect(t.run.finish).toContain(t.answer);
      if (t.kind === 2) expect(m.waiting).toContain(t.answer);
      if (t.kind === 7 || t.kind === 9) expect(t.answer).toBe(m.meanWaiting);
      if (t.kind === 3 || t.kind === 10) expect(t.options![t.answer]!.de).toBe(startOrder(t.run));
      if (t.kind === 11) expect(t.answer).toBe(ref.line.length);
    }
  });

  it('prüfen Eingaben und geben die Lösung erst spät preis', () => {
    const t = makeTask(1);
    for (const bad of ['', 'abc', '1e3', '12345', '--1']) expect(checkTask(t, bad)).toBe('invalid');
    expect(checkTask(makeTask(3), '9')).toBe('invalid');
    expect(showSolution({ verdict: 'wrong', tries: 1 })).toBe(false);
    expect(showSolution({ verdict: 'wrong', tries: 2 })).toBe(true);
    expect(showSolution({ verdict: 'ok', tries: 1 })).toBe(true);
  });
});

describe('Beispiele und Links', () => {
  it('jeder Wert eines Beispiels kommt unverändert an', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) {
        const def = sim.params.find((d) => d.key === key)!;
        expect(def, `${preset.id}: ${key}`).toBeDefined();
        expect(valuesEqual(sanitize(def, value as never), value as never), `${preset.id}: ${key}=${value}`).toBe(true);
      }
  });

  it('unsinnige Werte aus Links werden abgefangen', () => {
    for (const bad of ['-3', 'abc', '99999', '', '1.5']) expect(intOf(bad, 0, 20)).toBeGreaterThanOrEqual(0);
    expect(intOf('500', 0, 20)).toBe(20);
    expect(procsFrom({ ...rowValues(DEFAULT_ROWS), n: 99 })).toHaveLength(6);
    expect(procsFrom({ ...rowValues(DEFAULT_ROWS), n: -4 })).toHaveLength(2);
    for (const def of sim.params) if (def.type === 'number') for (const v of [-1e9, 1e9, Number.NaN]) expect(Number.isFinite(Number(sanitize(def, v)))).toBe(true);
  });
});
