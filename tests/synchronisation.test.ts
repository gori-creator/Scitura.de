/** Simulation „Nebenläufigkeit und Synchronisation“: Rechenlogik, Meldungen, Aufgaben, Beispiele. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Formatter, seededRandom } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { sanitize, valuesEqual } from '../src/sim-core/params';
import sim from '../src/simulations/informatik/synchronisation';
import {
  acquire,
  ACCOUNT_CASES,
  allDone,
  binomial,
  brokenBy,
  caseOf,
  cleanEvents,
  cleanSchedule,
  completeSchedule,
  correctResult,
  deadlockMachine,
  emptyTable,
  enabled,
  explore,
  exploreTable,
  findCycle,
  forksOf,
  initial,
  interleavings,
  isDeadlock,
  LOCK_MODES,
  lockMachine,
  raceMachine,
  raceTable,
  release,
  REMEDIES,
  resourceGraph,
  runSchedule,
  schedule,
  simulateBuffer,
  simulatePark,
  simulateTable,
  step,
  tableCycle,
  tableStuck,
  waitsFor,
  WORK,
  OVERHEAD,
  type Case,
  type Sem,
} from '../src/simulations/informatik/synchronisation/model';
import { PRESETS } from '../src/simulations/informatik/synchronisation/presets';
import { bestThreads, compareMessage, totals, type CompareState } from '../src/simulations/informatik/synchronisation/scene-compare';
import { deadMessage, deadSummary, tableLayout, tableMessage } from '../src/simulations/informatik/synchronisation/scene-dead';
import { inCritical, lockMessage, lockSummary, MONITOR_CODE } from '../src/simulations/informatik/synchronisation/scene-lock';
import { mythFacts, mythMessage, MYTHS } from '../src/simulations/informatik/synchronisation/scene-myths';
import { showSolution } from '../src/simulations/informatik/synchronisation/scene-quiz';
import { raceMessage } from '../src/simulations/informatik/synchronisation/scene-race';
import { bufferLog, bufferMessage, parkLog, parkMessage } from '../src/simulations/informatik/synchronisation/scene-sem';
import { STRINGS } from '../src/simulations/informatik/synchronisation/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/synchronisation/tasks';

const tv = (lang: 'de' | 'en' = 'de') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    expect(s, key).toBeDefined();
    const out = fill(s!, vars);
    expect(out, key).not.toMatch(/\{\w/);
    return out;
  },
});

/* ---------------- Unabhängige zweite Umsetzung ---------------- */

/** Alle Reihenfolgen als Bitmuster: genau `na` Einsen unter `na + nb` Stellen. */
function allOrders(na: number, nb: number): string[] {
  const out: string[] = [];
  for (let mask = 0; mask < 1 << (na + nb); mask++) {
    const s = Array.from({ length: na + nb }, (_, i) => ((mask >> i) & 1 ? 'a' : 'b')).join('');
    if ([...s].filter((c) => c === 'a').length === na) out.push(s);
  }
  return out.sort();
}

/** Konto direkt nachgerechnet, ohne die Maschine aus dem Modell. */
function account(c: Case, order: string): number {
  let balance = c.start;
  const at = { a: 0, b: 0 };
  const reg = { a: 0, b: 0 };
  for (const t of order as Iterable<'a' | 'b'>) {
    const k = at[t]++;
    if (k === 0) reg[t] = balance;
    else if (k === 1) reg[t] += t === 'a' ? c.a : c.b;
    else balance = reg[t];
  }
  return balance;
}

describe('Wettlauf', () => {
  it('zählt genau die 20 Verzahnungen auf', () => {
    expect(interleavings(3, 3)).toEqual(allOrders(3, 3));
    expect(interleavings(3, 3)).toHaveLength(20);
    expect(new Set(interleavings(3, 3)).size).toBe(20);
  });
  it('stimmt für jeden Fall und jede Reihenfolge mit der zweiten Rechnung überein', () => {
    for (const c of ACCOUNT_CASES)
      for (const row of raceTable(c)) expect(row.shared, `${c.id} ${row.schedule}`).toBe(account(c, row.schedule));
  });
  it('hat nur die zwei nacheinander laufenden Reihenfolgen richtig, je 9 verlieren A bzw. B', () => {
    for (const c of ACCOUNT_CASES) {
      const rows = raceTable(c);
      expect(rows.filter((r) => r.ok).map((r) => r.schedule)).toEqual(['aaabbb', 'bbbaaa']);
      expect(rows.filter((r) => r.lost === 'a')).toHaveLength(9);
      expect(rows.filter((r) => r.lost === 'b')).toHaveLength(9);
      expect(correctResult(c)).toBe(c.start + c.a + c.b);
    }
  });
  it('rechnet die Zahl der Verzahnungen als Binomialkoeffizient', () => {
    for (let a = 1; a <= 5; a++) for (let b = 1; b <= 5; b++) expect(binomial(a + b, a)).toBe(allOrders(a, b).length);
  });
  it('übergeht unsinnige Zeichen und überzählige Schritte', () => {
    expect(cleanSchedule('aXbY1 a!', 6)).toBe('aba');
    expect(cleanSchedule('a'.repeat(99), 24)).toHaveLength(24);
    const m = raceMachine(ACCOUNT_CASES[0]!);
    expect(runSchedule(m, 'aaaaaaaa').rows).toHaveLength(3);
    expect(runSchedule(m, 'cz').rows).toHaveLength(0);
  });
  it('spielt abwechselnd ab, Schritt für Schritt dieselbe Folge', () => {
    const m = raceMachine(ACCOUNT_CASES[0]!);
    let schedule = '';
    for (let i = 0; i < 6; i++) schedule = completeSchedule(m, schedule).slice(0, i + 1);
    expect(schedule).toBe('ababab');
  });
  it('ergänzt jeden angefangenen Ablauf zu einem fertigen', () => {
    for (const mode of LOCK_MODES) {
      const m = lockMachine(ACCOUNT_CASES[1]!, mode);
      for (const start of ['', 'aa', 'bbbb', 'abababab', 'aaaaaaaaa']) {
        const full = completeSchedule(m, start);
        expect(full.startsWith(start)).toBe(true);
        expect(allDone(m, runSchedule(m, full).state), `${mode} ${start}`).toBe(true);
      }
    }
  });
});

/** Zufälliger vollständiger Ablauf, wobei nur ausführbare Schritte gewählt werden. */
function randomRun(m: ReturnType<typeof lockMachine>, seed: number) {
  const rand = seededRandom(seed);
  let state = initial(m);
  const visited = [state];
  for (let i = 0; i < 100; i++) {
    const can = m.programs.map((_, t) => t).filter((t) => enabled(m, state, t));
    if (!can.length) break;
    state = step(m, state, can[Math.floor(rand() * can.length)]!)!;
    visited.push(state);
  }
  return { state, visited };
}

describe('Sperre und Monitor', () => {
  it('ist mit Sperre in jeder Reihenfolge richtig und nie zu zweit im kritischen Abschnitt', () => {
    for (const c of ACCOUNT_CASES) {
      const m = lockMachine(c, 'ganz');
      const e = explore(m);
      expect(e.runs.length).toBeGreaterThan(2);
      expect(e.deadlocks).toHaveLength(0);
      for (const r of e.runs) expect(r.shared, r.schedule).toBe(correctResult(c));
      for (const s of e.states) expect([0, 1].filter((t) => inCritical(m, s, t)).length).toBeLessThanOrEqual(1);
      for (let seed = 1; seed <= 200; seed++) expect(randomRun(m, seed).state.shared).toBe(correctResult(c));
    }
  });
  it('verliert ohne wirksame Sperre in manchen Abläufen Geld', () => {
    for (const c of ACCOUNT_CASES)
      for (const mode of ['keine', 'schreiben', 'eigene'] as const) {
        const sum = lockSummary(c, mode);
        expect(sum.good, `${c.id} ${mode}`).toBeGreaterThan(0);
        expect(sum.good).toBeLessThan(sum.total);
        expect(sum.inside).toBe(2);
      }
    expect(lockSummary(ACCOUNT_CASES[0]!, 'ganz')).toMatchObject({ inside: 1 });
  });
  it('lässt den zweiten Thread warten und zählt den Versuch', () => {
    const m = lockMachine(ACCOUNT_CASES[0]!, 'ganz');
    const r = runSchedule(m, 'aabb');
    expect(r.waits).toBe(1);
    expect(waitsFor(m, r.state, 1)).toEqual(['S']);
    expect(r.rows[3]!.waited).toBe(true);
    expect(lockMessage(tv(), { c: ACCOUNT_CASES[0]!, mode: 'ganz', schedule: 'aabb', hidden: false }).text).toContain('Thread B');
  });
  it('zeigt den Monitor-Pseudocode in beiden Sprachen mit gleicher Zeilenzahl', () => {
    expect(MONITOR_CODE.de).toHaveLength(MONITOR_CODE.en.length);
  });
});

describe('Semaphor', () => {
  it('wird nie negativ und bedient die Schlange der Reihe nach', () => {
    const s: Sem = { value: 1, queue: [] };
    expect(acquire(s, 1)).toBe(true);
    expect(acquire(s, 2)).toBe(false);
    expect(acquire(s, 3)).toBe(false);
    expect(s).toEqual({ value: 0, queue: [2, 3] });
    expect(release(s)).toBe(2);
    expect(release(s)).toBe(3);
    expect(release(s)).toBeNull();
    expect(s.value).toBe(1);
  });
  it('hält im Parkhaus bei zufälligen Ereignissen alle Zusagen', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const rand = seededRandom(seed);
      const places = 1 + Math.floor(rand() * 5);
      let events = '';
      for (let i = 0; i < 30; i++) {
        events += rand() < 0.6 ? 'k' : 'f';
        const p = simulatePark(places, events);
        expect(p.value).toBeGreaterThanOrEqual(0);
        expect(p.inside.length).toBeLessThanOrEqual(places);
        expect(p.value + p.inside.length).toBe(places);
        if (p.queue.length) expect(p.value).toBe(0);
        expect([...p.queue].sort((a, b) => a - b)).toEqual(p.queue);
      }
    }
  });
  it('lässt ohne Semaphor zu viele Autos hinein', () => {
    const p = simulatePark(3, 'kkkkk', false);
    expect(p.inside).toHaveLength(5);
    expect(p.clash).toBe(2);
  });
  it('füllt den Puffer nie über und nie unter', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const rand = seededRandom(seed * 3);
      const size = 1 + Math.floor(rand() * 5);
      let events = '';
      for (let i = 0; i < 30; i++) {
        events += rand() < 0.5 ? 'p' : 'c';
        const b = simulateBuffer(size, events);
        expect(b.items.length).toBeGreaterThanOrEqual(0);
        expect(b.items.length).toBeLessThanOrEqual(size);
        expect(b.free).toBeGreaterThanOrEqual(0);
        expect(b.used).toBeGreaterThanOrEqual(0);
        expect(b.free + b.used).toBe(size);
        expect(b.used).toBe(b.items.length);
        expect(b.producerWaits && b.consumerWaits).toBe(false);
        expect(b.errors).toBe(0);
        // Die Pakete kommen in der Reihenfolge ihrer Entstehung heraus
        const taken = b.events.filter((e) => e.kind === 'take' && e.result === 'done').map((e) => e.item);
        expect([...taken].sort((x, y) => x - y)).toEqual(taken);
      }
    }
  });
  it('weckt den Wartenden', () => {
    const full = simulateBuffer(2, 'ppp');
    expect(full.producerWaits).toBe(true);
    const after = simulateBuffer(2, 'pppc');
    expect(after.producerWaits).toBe(false);
    expect(after.items).toEqual([2, 3]);
    const waiting = simulateBuffer(2, 'cp');
    expect(waiting.consumerWaits).toBe(false);
    expect(waiting.items).toEqual([]);
    expect(waiting.free).toBe(2);
  });
  it('macht ohne Semaphor Fehler sichtbar', () => {
    expect(simulateBuffer(2, 'ppp', false).errors).toBe(1);
    expect(simulateBuffer(2, 'c', false).errors).toBe(1);
  });
});

describe('Verklemmung', () => {
  it('hat einen Kreis genau dann, wenn kein Thread mehr weiterkann', () => {
    for (const remedy of REMEDIES) {
      const m = deadlockMachine(remedy);
      for (const s of explore(m).states) {
        const stuck = !allDone(m, s) && !enabled(m, s, 0) && !enabled(m, s, 1);
        expect(findCycle(resourceGraph(m, s)) !== null).toBe(stuck);
        expect(isDeadlock(m, s)).toBe(stuck);
      }
    }
  });
  it('verklemmt nur ohne Abhilfe', () => {
    expect(explore(deadlockMachine('keine')).deadlocks.length).toBeGreaterThan(0);
    for (const remedy of ['ordnung', 'alles'] as const) {
      const e = explore(deadlockMachine(remedy));
      expect(e.deadlocks).toHaveLength(0);
      expect(e.stuck).toHaveLength(0);
      for (const r of e.runs) expect(allDone(deadlockMachine(remedy), runSchedule(deadlockMachine(remedy), r.schedule).state)).toBe(true);
    }
  });
  it('führt mit A, B direkt in den Kreis, ohne Folgezustand', () => {
    const m = deadlockMachine('keine');
    const s = runSchedule(m, 'ab').state;
    expect(findCycle(resourceGraph(m, s))).not.toBeNull();
    expect(step(m, s, 0)).toBeNull();
    expect(step(m, s, 1)).toBeNull();
  });
  it('nennt die aufgehobene Bedingung', () => {
    expect(brokenBy('keine')).toBeNull();
    expect(brokenBy('ordnung')).toBe('kreis');
    expect(brokenBy('alles')).toBe('halten');
    expect(deadSummary('keine').stuck).toBeGreaterThan(0);
    expect(deadSummary('ordnung').stuck).toBe(0);
  });
  it('findet bei den Philosophen Kreis und Stillstand gleichzeitig', () => {
    for (let n = 3; n <= 6; n++)
      for (const ordered of [false, true]) {
        const states = exploreTable(n, ordered);
        for (const t of states) {
          expect(tableCycle(t, ordered)).toBe(tableStuck(t, ordered));
          expect(t.stage.filter((x) => x === 2).length).toBeLessThanOrEqual(Math.floor(n / 2));
        }
        expect(states.some((t) => tableStuck(t, ordered))).toBe(!ordered);
      }
  });
  it('verklemmt, wenn jeder zuerst die linke Gabel nimmt', () => {
    expect(tableStuck(simulateTable(5, '12345', false), false)).toBe(true);
    expect(tableStuck(simulateTable(5, '12345', true), true)).toBe(false);
    expect(forksOf(4, 5, true)).toEqual([0, 4]);
    expect(simulateTable(5, '909x', false)).toEqual(emptyTable(5));
    expect(simulateTable(3, '111', false).meals[0]).toBe(1);
  });
  it('legt Teller und Gabeln überschneidungsfrei um den Tisch', () => {
    for (let n = 3; n <= 6; n++) {
      const l = tableLayout(0, 0, 160, n);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < i; j++) expect(Math.hypot(l.plate(i)[0] - l.plate(j)[0], l.plate(i)[1] - l.plate(j)[1])).toBeGreaterThan(2 * l.plateR);
    }
  });
});

describe('Zeitmodell', () => {
  it('rechnet die Prüfwerte des Steckbriefs', () => {
    expect(schedule(1, 4, 100).total).toBe(OVERHEAD + WORK);
    expect(schedule(4, 4, 100).total).toBe(OVERHEAD + WORK);
    expect(schedule(4, 4, 0).total).toBe(OVERHEAD + WORK / 4);
  });
  it('rechnet alle Arbeit ab und lässt nie zwei in den kritischen Abschnitt oder mehr als die Kerne laufen', () => {
    for (let th = 1; th <= 8; th++)
      for (let co = 1; co <= 4; co++)
        for (const sh of [0, 25, 50, 75, 100]) {
          const t = schedule(th, co, sh);
          const all = t.lanes.flat();
          expect(all.filter((p) => p === 'free' || p === 'lock')).toHaveLength(WORK);
          expect(all.filter((p) => p === 'lock')).toHaveLength((WORK * sh) / 100);
          expect(all.filter((p) => p === 'setup')).toHaveLength(th * OVERHEAD);
          for (let k = 0; k < t.total; k++) {
            const now = t.lanes.map((l) => l[k]);
            expect(now.filter((p) => p === 'lock').length).toBeLessThanOrEqual(1);
            expect(now.filter((p) => p === 'setup' || p === 'free' || p === 'lock').length).toBeLessThanOrEqual(co);
          }
          expect(t.total).toBeGreaterThanOrEqual((WORK * sh) / 100);
          expect(t.total).toBeGreaterThanOrEqual(Math.ceil((WORK + th * OVERHEAD) / co));
        }
  });
  it('zeigt: mehr Threads sind nicht immer schneller', () => {
    const state: CompareState = { threads: 8, cores: 4, locked: 25, unsafe: false, cursor: -1, hidden: false };
    const list = totals(state);
    expect(list[7]!).toBeGreaterThan(Math.min(...list));
    expect(bestThreads(list)).toBeLessThan(8);
    expect(compareMessage(tv(), state).tone).toBe('no');
    expect(compareMessage(tv(), { ...state, unsafe: true }).text).toContain('falsch');
    expect(compareMessage(tv(), { ...state, locked: 100, threads: 4 }).text).toContain('nacheinander');
  });
});

describe('Meldungen', () => {
  it('sind in beiden Sprachen vorhanden und ohne offene Platzhalter', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    for (const lang of ['de', 'en'] as const) {
      const v = tv(lang);
      for (const c of ACCOUNT_CASES) {
        for (const s of interleavings(3, 3)) for (let n = 0; n <= 6; n++) raceMessage(v, { c, schedule: s.slice(0, n), hidden: false });
        for (const mode of LOCK_MODES) for (let n = 0; n < 14; n++) lockMessage(v, { c, mode, schedule: 'abbaaabbbaab'.slice(0, n), hidden: false });
      }
      for (const events of ['', 'k', 'kkkkk', 'kkkkkf', 'f', 'kf', 'kkkf']) {
        parkMessage(v, { places: 3, events, sem: true, hidden: false });
        parkMessage(v, { places: 3, events, sem: false, hidden: false });
        parkLog(v, simulatePark(3, events));
      }
      for (const events of ['', 'p', 'c', 'pp', 'ppp', 'pppc', 'cp', 'cc', 'ppppp', 'ccp']) {
        bufferMessage(v, { size: 2, events, sem: true, hidden: false });
        bufferMessage(v, { size: 2, events, sem: false, hidden: false });
        bufferLog(v, simulateBuffer(2, events));
      }
      for (const remedy of REMEDIES) for (const s of ['', 'a', 'ab', 'aab', 'aaaaa', 'aaaaabbbbb']) deadMessage(v, { remedy, schedule: s, hidden: false });
      for (const events of ['', '1', '11', '111', '12', '12345', '21']) tableMessage(v, { n: 5, events, ordered: false, hidden: false });
      for (let i = 1; i <= MYTHS; i++) expect(mythMessage(v, { which: i, hidden: false }).length).toBeGreaterThan(30);
    }
  });
  it('verrät verdeckt nichts', () => {
    const v = tv();
    const c = ACCOUNT_CASES[0]!;
    expect(raceMessage(v, { c, schedule: 'ababab', hidden: true }).text).not.toMatch(/\d/);
    expect(lockMessage(v, { c, mode: 'keine', schedule: 'ab', hidden: true }).text).not.toMatch(/\d/);
    expect(deadMessage(v, { remedy: 'keine', schedule: 'ab', hidden: true }).text).not.toContain('Kreis');
    expect(mythMessage(v, { which: 1, hidden: true })).not.toContain(v.tr('truth1'));
    expect(showSolution({ verdict: 'ok', tries: 1, hidden: true })).toBe(false);
  });
  it('rechnet die Zahlen der Irrtümer aus dem Modell', () => {
    const f = mythFacts();
    expect([f.orders, f.right, f.result, f.expected]).toEqual([20, 2, 110, 120]);
    expect(f.whole.good).toBe(f.whole.total);
    expect(f.write.good).toBeLessThan(f.write.total);
    expect(f.moves).toBe(0);
    expect(f.stuck).toBeGreaterThan(0);
  });
});

describe('Aufgaben', () => {
  it('nimmt für jede Nummer die eigene Lösung an und hat keine doppelten Antworten', () => {
    for (let n = 1; n <= 999; n++) {
      const task = makeTask(n);
      expect(task.kind).toBe((n - 1) % TASK_COUNT);
      expect(task.level).toBe(task.kind < 6 ? 'basic' : 'advanced');
      const right = task.options ? String(task.answer + 1) : String(task.answer);
      expect(checkTask(task, right), `Aufgabe ${n}`).toBe('ok');
      expect(checkTask(task, task.options ? String(((task.answer + 1) % task.options.length) + 1) : String(task.answer + 1))).toBe('wrong');
      expect(Number.isInteger(task.answer)).toBe(true);
      expect(task.answer).toBeGreaterThanOrEqual(0);
      if (task.options) {
        expect(new Set(task.options.map((o) => o.de)).size).toBe(task.options.length);
        expect(new Set(task.options.map((o) => o.en)).size).toBe(task.options.length);
        expect(task.answer).toBeLessThan(task.options.length);
      }
      for (const lang of ['de', 'en'] as const) {
        const all = `${task.question[lang]} ${task.solution[lang]} ${task.code.map((c) => c[lang]).join(' ')}`;
        expect(all, `Aufgabe ${n}`).not.toMatch(/undefined|NaN|\{|\b1 (Plätze|Pakete|Autos|spaces|cars|packets)\b/);
      }
    }
  });
  it('wechselt die Antworten innerhalb einer Art', () => {
    for (let kind = 0; kind < TASK_COUNT; kind++) {
      const seen = new Set(Array.from({ length: 30 }, (_, r) => {
        const t = makeTask(kind + 1 + r * TASK_COUNT);
        return t.options ? t.options[t.answer]!.de : String(t.answer);
      }));
      expect(seen.size, `Art ${kind}`).toBeGreaterThan(1);
    }
  });
  it('erklärt den Endstand passend zur gezeigten Reihenfolge', () => {
    for (let r = 0; r < 40; r++) {
      const task = makeTask(1 + r * TASK_COUNT);
      expect(task.solution.de).toContain(String(task.answer));
    }
  });
  it('weist Unsinn zurück und klemmt die Nummer', () => {
    const task = makeTask(1);
    for (const bad of ['', 'x', '1,5', '1.5', '999999999', 'NaN']) expect(checkTask(task, bad)).toBe('invalid');
    const choice = makeTask(2);
    expect(checkTask(choice, '0')).toBe('invalid');
    expect(checkTask(choice, '4')).toBe('invalid');
    expect([makeTask(-5).n, makeTask(5000).n, makeTask(Number.NaN).n]).toEqual([1, 999, 1]);
  });
});

describe('Beispiele, Links und Lernmaterial', () => {
  it('lässt jeden Wert eines Beispiels ankommen', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    for (const preset of PRESETS) {
      for (const [key, value] of Object.entries(preset.values)) {
        const def = sim.params.find((p) => p.key === key);
        expect(def, `${preset.id} ${key}`).toBeDefined();
        expect(valuesEqual(sanitize(def!, value) as never, value as never), `${preset.id} ${key}`).toBe(true);
      }
    }
  });
  it('erlaubt nur passende Zeichen in Ereignislisten', () => {
    expect(cleanEvents('kxf9KF', 'kf')).toBe('kfkf');
    expect(cleanEvents('p'.repeat(100), 'pc')).toHaveLength(30);
    expect(caseOf('gibtsnicht')).toBe(ACCOUNT_CASES[0]);
  });
  it('verlinkt im Lernmaterial nur bekannte Parameter', () => {
    const keys = new Set([...sim.params.map((p) => p.key), '_hide']);
    for (const lang of ['de', 'en']) {
      const md = readFileSync(`src/content/simulations/${lang}/synchronisation.md`, 'utf8');
      const links = [...md.matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);
      expect(links.length).toBeGreaterThan(20);
      for (const link of links) {
        for (const [key, value] of new URLSearchParams(link)) {
          expect(keys.has(key), `${lang} ${link}`).toBe(true);
          const def = sim.params.find((p) => p.key === key);
          if (!def) continue;
          const got = sanitize(def, def.type === 'number' ? Number(value) : def.type === 'boolean' ? value === '1' : value);
          expect(typeof got === 'boolean' ? (got ? '1' : '0') : String(got), `${lang} ${link}`).toBe(value);
        }
      }
    }
  });
});
