/**
 * Tests der Simulation „Automaten mit Ausgabe“
 * (src/simulations/informatik/automat-mit-ausgabe): jeder Beispielautomat gegen
 * eine Referenzfunktion für alle Eingabewörter bis zur Länge 8 (bei vier
 * Zeichen bis 6), Kassenbuch des Getränkeautomaten, Ampel als Mealy- und
 * Moore-Automat, Vergleich eigener Automaten, Link-Code, Aufgaben, Beispiele
 * und die Erweiterung des Kerns um Ausgaben an den Pfeilen.
 */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultValues, Formatter, sanitize } from '../src/sim-core';
import { layoutDfa, words } from '../src/sim-core/info';
import { circleDepth, dfaFit } from '../src/sim-core/info/automaton/draw';
import sim from '../src/simulations/informatik/automat-mit-ausgabe';
import {
  cleanWord,
  CODE_LENGTH,
  coinWays,
  decodeMealy,
  drinkLabels,
  drinks,
  dropState,
  emptyMealy,
  encodeMealy,
  incoming,
  inputWord,
  judge,
  LAMPS,
  ledger,
  LIGHT,
  lightLabels,
  machineById,
  MACHINES,
  makeMealy,
  mealyDifference,
  minimalMealy,
  missingArrows,
  money,
  outputWord,
  PRICES,
  randomMealy,
  runMealy,
  setOutput,
  shortHistory,
  withArrows,
  type MachineId,
  type Mealy,
} from '../src/simulations/informatik/automat-mit-ausgabe/model';
import { testRows, verdictText } from '../src/simulations/informatik/automat-mit-ausgabe/scene-build';
import { drinkText, memoryText } from '../src/simulations/informatik/automat-mit-ausgabe/scene-drink';
import { lightText } from '../src/simulations/informatik/automat-mit-ausgabe/scene-light';
import { readText } from '../src/simulations/informatik/automat-mit-ausgabe/scene-table';
import { STRINGS } from '../src/simulations/informatik/automat-mit-ausgabe/strings';
import { checkTask, makeTask, pathText, TASK_COUNT } from '../src/simulations/informatik/automat-mit-ausgabe/tasks';
import { IMAGES } from '../src/simulations/informatik/automat-mit-ausgabe/tiles';

const view = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => (STRINGS[lang] as Record<string, string>)[key]!.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)),
});
const de = view('de');
const num = (w: string, c: string) => [...w].filter((x) => x === c).length;

/** Referenzen, unabhängig von den Automaten: Ausgabewort als Text. */
const REFERENCE: Record<MachineId, (w: string) => string> = {
  paritaet: (w) => [...w].map((_, i) => num(w.slice(0, i + 1), '1') % 2).join(''),
  invert: (w) => w.replace(/[01]/g, (c) => (c === '0' ? '1' : '0')),
  zweite: (w) => (w.match(/../g) ?? []).map((pair) => pair[1]).join(''),
  schieben: (w) => (w ? `0${w.slice(0, -1)}` : ''),
  wechsel: (w) => [...w].map((c, i) => (c === ('0' + w)[i] ? 0 : 1)).join(''),
  doppelt: (w) => [...w].map((c, i) => (c === w[i - 1] ? 1 : 0)).join(''),
  drei: (w) => [...w].map((_, i) => (i >= 2 && w.slice(i - 2, i + 1) === '111' ? 1 : 0)).join(''),
  addierer: (w) => {
    if (!w) return '';
    const bit = (c: string, k: number) => '00011011'.slice(Number(c) * 2, Number(c) * 2 + 2)[k]!;
    const value = (k: number) => parseInt([...w].map((c) => bit(c, k)).reverse().join(''), 2);
    return (value(0) + value(1)).toString(2).padStart(w.length, '0').split('').reverse().join('').slice(0, w.length);
  },
};

const outputsOf = (id: MachineId, w: string) => {
  const x = machineById(id);
  return outputWord(runMealy(x.m, w).outs, x.outputs);
};

describe('Beispielautomaten', () => {
  it('stimmen für alle Wörter mit der Referenz überein', () => {
    for (const x of MACHINES) {
      const alphabet = x.m.d.alphabet;
      const max = alphabet.length > 2 ? 6 : 8;
      const all = words(alphabet, max);
      expect(all.length).toBeGreaterThan(alphabet.length > 2 ? 5000 : 500);
      for (const w of all) {
        const r = runMealy(x.m, w);
        expect(r.stuck).toBe(-1);
        expect(r.outs.length).toBe(w.length);
        const want = REFERENCE[x.id](w) || 'ε';
        expect(outputWord(r.outs, x.outputs), `${x.id} ${w}`).toBe(want);
        // Die mitgelieferte Referenz (für das Band) sagt dasselbe Zeichen für Zeichen
        expect(r.outs, `${x.id} ${w}`).toEqual(x.ref(w));
      }
    }
  });

  it('sind vollständig, haben keine Endzustände und so wenige Zustände wie möglich', () => {
    const states: Record<MachineId, number> = { paritaet: 2, invert: 1, zweite: 2, schieben: 2, wechsel: 2, doppelt: 3, drei: 3, addierer: 2 };
    for (const x of MACHINES) {
      expect(missingArrows(x.m), x.id).toBe(0);
      expect(x.m.d.states.some((s) => s.accept)).toBe(false);
      expect(minimalMealy(x.m), x.id).toBe(states[x.id]);
      expect(x.m.d.states.length, x.id).toBe(states[x.id]);
      expect(x.states.length).toBe(states[x.id]);
      expect(x.inputs.length).toBe(x.m.d.alphabet.length);
    }
  });

  it('liefern die Prüfwerte aus dem Steckbrief', () => {
    expect(outputsOf('paritaet', '1101')).toBe('1001');
    expect(outputsOf('zweite', 'abba')).toBe('ba');
    expect(runMealy(machineById('zweite').m, 'abba').outs).toEqual([null, 1, null, 0]);
    expect(outputsOf('schieben', '1101')).toBe('0110');
    // 3 + 1 = 4: Paare 11, 10, 00 (niedrigstes Bit zuerst)
    expect(outputsOf('addierer', '320')).toBe('001');
    expect(inputWord('320', machineById('addierer').m.d.alphabet, machineById('addierer').inputs)).toBe('11 10 00');
    expect(inputWord('', ['0'], ['0'])).toBe('ε');
    expect(cleanWord('1x2 0110', ['0', '1'], 3)).toBe('101');
  });
});

describe('Getränkeautomat', () => {
  it('erfüllt für jede Münzfolge: eingeworfen = Getränke × Preis + Rückgeld + Guthaben', () => {
    for (const price of PRICES) {
      const a = drinks(price);
      expect(a.m.d.states.length).toBe(price / 50);
      expect(missingArrows(a.m)).toBe(0);
      expect(minimalMealy(a.m)).toBe(price / 50);
      for (const w of words(['a', 'b', 'c', 'r'], 6)) {
        // unabhängig nachgerechnet
        let credit = 0;
        let paid = 0;
        let count = 0;
        let change = 0;
        for (const c of w) {
          if (c === 'r') {
            change += credit;
            credit = 0;
            continue;
          }
          const coin = c === 'a' ? 50 : c === 'b' ? 100 : 200;
          paid += coin;
          credit += coin;
          if (credit >= price) {
            count++;
            change += credit - price;
            credit = 0;
          }
        }
        const l = ledger(a, w);
        expect([l.paid, l.drinks, l.change, l.credit], `${price} ${w}`).toEqual([paid, count, change, credit]);
        expect(l.paid).toBe(l.drinks * price + l.change + l.credit);
        expect(l.state * 50).toBe(l.credit);
      }
    }
  });

  it('hat die Prüfwerte: 1 € + 1 € bei 1,50 € gibt Getränk und 50 ct zurück', () => {
    const a = drinks(150);
    expect(runMealy(a.m, 'bb').path).toEqual([0, 2, 0]);
    expect(ledger(a, 'b').last).toBeNull();
    expect(ledger(a, 'bb').last).toEqual({ drink: true, change: 50 });
    expect(ledger(a, 'bb')).toMatchObject({ paid: 200, drinks: 1, change: 50, credit: 0 });
    expect(ledger(drinks(200), 'ar')).toMatchObject({ state: 0, change: 50, credit: 0 });
    expect(ledger(a, 'r').last).toBeNull();
  });

  it('zeigt: gleicher Zustand nach verschiedenen Münzen, verschiedene Ausgaben auf den Pfeilen dorthin', () => {
    const a = drinks(150);
    expect(coinWays(2).sort()).toEqual(['aa', 'b']);
    expect(ledger(a, 'aa').state).toBe(ledger(a, 'b').state);
    const into0 = new Set(incoming(a.m, 0).map((e) => e.out));
    expect(into0.size).toBeGreaterThan(2);
    const m = memoryText(de, a, 'b');
    expect(m.ways).toContain('50 ct, 50 ct');
    expect(m.ways).toContain('1 €');
    expect(memoryText(de, a, '').arrows).toContain('G + R 50 ct');
    for (const price of PRICES) for (let q = 0; q < price / 50; q++) for (const w of coinWays(q)) expect(ledger(drinks(price), w).state).toBe(q);
  });

  it('schreibt Geld mit Komma und sagt jeden Schritt an', () => {
    expect(money(50, de.fmt)).toBe('50 ct');
    expect(money(100, de.fmt)).toBe('1 €');
    expect(money(150, de.fmt)).toBe('1,50 €');
    expect(money(150, new Formatter('en'))).toBe('1.50 €');
    const a = drinks(150);
    expect(drinkLabels(a, 'de', de.fmt).inputs).toEqual(['50 ct', '1 €', '2 €', 'Abbruch']);
    expect(drinkText(de, a, '')).toContain('1,50 €');
    expect(drinkText(de, a, 'a')).toContain('ε');
    expect(drinkText(de, a, 'bb')).toContain('Getränk und 50 ct Rückgeld');
    expect(drinkText(de, a, 'aaa')).toContain('Getränk.');
    expect(drinkText(de, a, 'br')).toContain('1 € zurück');
    expect(drinkText(de, a, 'r')).toContain('ohne Guthaben');
    for (let i = 0; i < 4 ** 3; i++) {
      const w = words(['a', 'b', 'c', 'r'], 3)[i]!;
      for (const lang of ['de', 'en'] as const) expect(drinkText(view(lang), a, w)).not.toMatch(/[{}]|undefined/);
    }
  });

  it('beginnt das Kassenbuch bei vollem Verlauf mit demselben Guthaben neu', () => {
    const a = drinks(200);
    const w = 'ab'.repeat(15);
    const short = shortHistory(a, w);
    expect(short.length).toBeLessThanOrEqual(3);
    expect(ledger(a, short).state).toBe(ledger(a, w).state);
  });
});

describe('Ampel', () => {
  it('beschreibt als Mealy- und als Moore-Automat dieselben Lampen', () => {
    expect(missingArrows(LIGHT)).toBe(0);
    expect(LAMPS.length).toBe(LIGHT.d.states.length);
    for (const w of words(['T', 'Z'], 9)) {
      // Lampenbild allein aus den Ausgaben (Mealy) fortschreiben
      let car = 'green';
      let walk = false;
      let wait = false;
      for (const o of runMealy(LIGHT, w).outs) {
        if (o === 0) wait = true;
        if (o === 1) car = 'amber';
        if (o === 2) car = 'red';
        if (o === 3) [walk, wait] = [true, false];
        if (o === 4) walk = false;
        if (o === 5) car = 'redamber';
        if (o === 6) car = 'green';
      }
      const q = runMealy(LIGHT, w).path[w.length]!;
      expect({ car, walk, wait }, w).toEqual(LAMPS[q]);
    }
  });

  it('gibt nie gleichzeitig Autos und Fußgängern Grün und läuft nach dem Taster einmal durch', () => {
    expect(LAMPS.some((l) => l.walk && l.car !== 'red')).toBe(false);
    expect(runMealy(LIGHT, 'TZZZZZZ').path).toEqual([0, 1, 2, 3, 4, 5, 6, 0]);
    const labels = lightLabels('de');
    expect(runMealy(LIGHT, 'TZZZ').outs.map((o) => labels.outputs[o!])).toEqual(['Warten', 'A gelb', 'A rot', 'F grün']);
    expect(runMealy(LIGHT, 'ZT').outs[0]).toBeNull();
    // zweiter Druck: leere Ausgabe
    expect(runMealy(LIGHT, 'TT').outs[1]).toBeNull();
  });

  it('erklärt jeden Schritt in beiden Darstellungen', () => {
    expect(lightText(de, { word: 'Z', moore: false })).toContain('Ausgabe ε');
    expect(lightText(de, { word: 'T', moore: false })).toContain('Warten');
    expect(lightText(de, { word: 'TZ', moore: true })).toContain('gelb');
    expect(lightText(de, { word: '', moore: true })).toContain('vor der ersten Eingabe');
    for (const w of words(['T', 'Z'], 4)) for (const moore of [false, true]) expect(lightText(view('en'), { word: w, moore })).not.toMatch(/[{}]|undefined/);
  });
});

describe('Lesen Zeichen für Zeichen', () => {
  it('nennt Zustand, Eingabe und Ausgabe und am Ende das Ausgabewort', () => {
    const x = machineById('paritaet');
    expect(readText(de, { machine: x, word: '1101', pos: 0 })).toContain('z0');
    expect(readText(de, { machine: x, word: '1101', pos: 2 })).toContain('z1, Eingabe 1 → z0, Ausgabe 0');
    expect(readText(de, { machine: x, word: '1101', pos: 4 })).toContain('Ausgabewort: 1001');
    expect(readText(de, { machine: x, word: '', pos: 0 })).toContain('Leeres Wort');
    expect(pathText(x.m, '11')).toBe('z0 –1/1→ z1 –1/0→ z0');
  });
});

describe('Eigene Automaten', () => {
  const goal = machineById('doppelt');

  it('werden für alle Wörter geprüft, mit dem kürzesten Gegenbeispiel', () => {
    expect(judge(goal.m, goal)).toEqual({ kind: 'ok', states: 3, min: 3 });
    const bug = setOutput(goal.m, 2, 0, 1);
    const diff = mealyDifference(bug, goal.m)!;
    expect(diff.word).toBe('10');
    expect([diff.got, diff.want]).toEqual([1, 0]);
    // Kein kürzeres Wort unterscheidet die beiden
    for (const w of words(['0', '1'], diff.word.length - 1)) expect(runMealy(bug, w).outs).toEqual(runMealy(goal.m, w).outs);
    expect(judge(bug, goal).kind).toBe('wrong');
  });

  it('melden leere, unvollständige und zu große Automaten', () => {
    expect(judge(emptyMealy('01'), goal).kind).toBe('empty');
    const gap = makeMealy('01', ['0-', '01'], ['0-', '00'], [[6, 8], [18, 8]]);
    expect(judge(gap, goal)).toEqual({ kind: 'incomplete', missing: 1 });
    expect(runMealy(gap, '10').stuck).toBe(0);
    const double = makeMealy('01', ['11', '00'], ['10', '10'], [[6, 8], [18, 8]]);
    expect(judge(double, machineById('invert'))).toEqual({ kind: 'ok', states: 2, min: 1 });
    expect(judge(double, null)).toEqual({ kind: 'free', states: 2, min: 1 });
  });

  it('zeigen Urteil und Testbänder verständlich', () => {
    const labels = { inputs: goal.inputs, outputs: goal.outputs, states: [] };
    const bug = setOutput(goal.m, 2, 0, 1);
    expect(verdictText(de, judge(bug, goal), labels, goal.m.d.alphabet).text).toContain('Eingabe 10: Beim 2. Zeichen gibt dein Automat 1 aus statt 0');
    expect(verdictText(de, judge(goal.m, goal), labels, goal.m.d.alphabet).tone).toBe('ok');
    const rows = testRows(de, { m: bug, labels, goal }, '10', 2);
    expect(rows.map((r) => r.cells.join(''))).toEqual(['10', '01', '00']);
    expect(rows[1]!.wrong).toBe(1);
  });

  it('halten Ausgaben und Pfeile beim Bearbeiten zusammen', () => {
    const d = { ...goal.m.d, delta: goal.m.d.delta.map((row, i) => (i === 1 ? [null, row[1]!] : row)) };
    expect(withArrows(goal.m, d).lambda[1]![0]).toBeNull();
    const less = dropState(goal.m, 0);
    expect(less.d.states.length).toBe(2);
    expect(less.lambda).toEqual([goal.m.lambda[1], goal.m.lambda[2]]);
  });
});

describe('Link-Code', () => {
  const same = (a: Mealy, b: Mealy) => expect({ s: a.d.start, d: a.d.delta, l: a.lambda }).toEqual({ s: b.d.start, d: b.d.delta, l: b.lambda });

  it('stellt jeden Automaten wieder her', () => {
    for (const x of MACHINES) {
      const code = encodeMealy(x.m);
      expect(code.length).toBeLessThanOrEqual(CODE_LENGTH);
      same(decodeMealy(code, x.m.d.alphabet.join(''), x.outputs.length)!, x.m);
    }
    for (let i = 0; i < 40; i++) same(decodeMealy(encodeMealy(randomMealy(i)), '01', 2)!, randomMealy(i));
    expect(encodeMealy(emptyMealy('01'))).toBe('');
  });

  it('weist kaputte Codes ab', () => {
    const ok = encodeMealy(machineById('paritaet').m);
    for (const bad of [
      '',
      'x',
      ok.slice(0, -1),
      `${ok}0`,
      `9${ok.slice(1)}`, // Start außerhalb
      `-${ok.slice(1)}`, // kein Start
      `0zz${ok.slice(3)}`, // außerhalb der Fläche
      ok.slice(0, 3) + '9' + ok.slice(4), // Ziel außerhalb
      ok.slice(0, 4) + '7' + ok.slice(5), // Ausgabe außerhalb
      ok.slice(0, 3) + '-' + ok.slice(4), // Ausgabe ohne Pfeil
      `0680000680000`, // zwei Zustände am selben Platz
      '0'.repeat(500),
    ])
      expect(decodeMealy(bad, '01', 2), bad).toBeNull();
  });
});

describe('Kern: Ausgaben an den Pfeilen', () => {
  const m = machineById('paritaet').m;
  const gm = { x: 0, y: 0, u: 20, r: 22 };
  const measure = (s: string) => s.length * 8;

  it('lässt die bisherige Beschriftung unverändert und nimmt eigene, auch mehrzeilige', () => {
    const old = layoutDfa(m.d, gm, measure, (k) => m.d.alphabet[k]!);
    expect(old.edges.map((e) => e.text)).toEqual(['0', '1', '0', '1']);
    expect(old.edges.every((e) => e.label.h === 19)).toBe(true);
    const own = layoutDfa(m.d, gm, measure, (k) => m.d.alphabet[k]!, undefined, undefined, (from) => (from ? '' : 'a / 1\nb / 0'));
    expect(own.edges.filter((e) => e.from === 0).every((e) => e.label.h === 35)).toBe(true);
    expect(own.edges.filter((e) => e.from === 1).every((e) => e.label.w === 0)).toBe(true);
  });
});

describe('Aufgaben', () => {
  it('haben 12 Arten auf zwei Niveaus mit eindeutiger Lösung', () => {
    expect(TASK_COUNT).toBe(12);
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      for (const s of [t.question, t.solution]) for (const x of [s.de, s.en]) expect(x, `${n}`).not.toMatch(/undefined|NaN|\[object|[{}]/);
      if (t.options) {
        expect(t.options.length, `${n}`).toBeGreaterThanOrEqual(2);
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, '9')).toBe('invalid');
      } else {
        expect(Number.isInteger(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      expect(checkTask(t, 'x')).toBe('invalid');
    }
  });

  it('rechnen richtig (aus Frage und Diagramm nachvollzogen)', () => {
    const right = (n: number) => makeTask(n).options![makeTask(n).answer]!.de;
    for (let r = 0; r < 15; r++) {
      const n = (kind: number) => r * TASK_COUNT + kind;
      // Art 2: Ausgabewort, aus dem gezeigten Automaten
      const two = makeTask(n(2));
      const w2 = /Wort ([01]+)\./.exec(two.question.de)![1]!;
      expect(right(n(2))).toBe(outputWord(runMealy(two.show!.m, w2).outs, ['0', '1']));
      // Art 3: Zustand nach dem Wort
      const three = makeTask(n(3));
      const w3 = /Eingabe ([01]+)\?/.exec(three.question.de)![1]!;
      expect(right(n(3))).toBe(`z${runMealy(three.show!.m, w3).path[4]}`);
      // Art 11: genau eine Antwort passt zur Ausgabe
      const eleven = makeTask(n(11));
      const out = /hat ([01]+) ausgegeben/.exec(eleven.question.de)![1]!;
      const fits = eleven.options!.filter((o) => outputWord(runMealy(eleven.show!.m, o.de).outs, ['0', '1']) === out);
      expect(fits.map((o) => o.de)).toEqual([right(n(11))]);
      // Art 12: nur der genannte Pfeil macht den Automaten falsch
      const twelve = makeTask(n(12));
      const goal = MACHINES.find((x) => twelve.question.de.includes(x.rule.de))!;
      const [, z, k] = /z(\d) mit (\d)/.exec(right(n(12)))!;
      const bad = twelve.show!.m;
      expect(mealyDifference(bad, goal.m)).not.toBeNull();
      expect(mealyDifference(setOutput(bad, Number(z), Number(k), 1 - bad.lambda[Number(z)]![Number(k)]!), goal.m)).toBeNull();
      // Art 7: die Regel gehört zum gezeigten Automaten
      const seven = makeTask(n(7));
      expect(mealyDifference(seven.show!.m, MACHINES.find((x) => x.rule.de === right(n(7)))!.m)).toBeNull();
    }
  });

  it('wechseln mit der Nummer und sind reproduzierbar', () => {
    expect(makeTask(3)).toMatchObject({ question: makeTask(3).question });
    expect(makeTask(2).question.de).not.toBe(makeTask(14).question.de);
    expect(makeTask(Number.NaN).n).toBe(1);
    expect(makeTask(-4).n).toBe(1);
    for (let i = 0; i < 60; i++) expect(minimalMealy(randomMealy(i))).toBe(3);
  });
});

describe('Beispiele, Parameter und Texte', () => {
  const byKey = new Map(sim.params.map((p) => [p.key, p]));

  it('hat mindestens acht gültige Beispiele, die zeigen, was sie sagen', () => {
    expect(sim.presets!.length).toBeGreaterThanOrEqual(8);
    for (const preset of sim.presets!) {
      const values = { ...defaultValues(sim.params), ...preset.values } as Record<string, unknown>;
      for (const [k, x] of Object.entries(preset.values)) {
        const def = byKey.get(k as never)!;
        expect(sanitize(def, x), `${preset.id}.${k}`).toEqual(x);
      }
      if (values.mode === 'bauen' && values.cb) {
        const goal = MACHINES.find((x) => x.id === values.zl) ?? null;
        const abc = goal ? goal.m.d.alphabet.join('') : String(values.al);
        const m = decodeMealy(String(values.cb), abc, 2);
        expect(m, preset.id).not.toBeNull();
        if (preset.id === 'find-bug') expect(judge(m!, goal).kind).toBe('wrong');
        if (preset.id === 'free') expect(judge(m!, goal).kind).toBe('free');
      }
      if (values.mode === 'tafel') expect(cleanWord(String(values.w), machineById(String(values.bm)).m.d.alphabet, 12)).toBe(values.w);
    }
  });

  it('begrenzt kaputte Werte aus Links', () => {
    expect(sanitize(byKey.get('qn')!, -5)).toBe(1);
    expect(sanitize(byKey.get('qn')!, 1e9)).toBe(999);
    expect(sanitize(byKey.get('pr')!, '7')).toBe('150');
    expect(String(sanitize(byKey.get('cb')!, 'x'.repeat(900))).length).toBeLessThanOrEqual(CODE_LENGTH);
    expect(cleanWord('<script>TTZ', ['T', 'Z'], 30)).toBe('TTZ');
    expect(sim.params.every((p) => !p.key.startsWith('_'))).toBe(true);
  });

  it('hat beide Sprachen mit denselben Schlüsseln und Platzhaltern', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
    for (const key of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) {
      const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      expect(vars(STRINGS.en[key]), key).toEqual(vars(STRINGS.de[key]));
    }
  });

  it('führt jedes Bild mit Pfad in docs/BILDER.md und der Wunschliste', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    const wishes = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const file of Object.values(IMAGES)) {
      expect(doc).toContain(`src/assets/sims/automat-mit-ausgabe/${file}`);
      expect(wishes).toContain(file);
    }
    expect(existsSync('src/simulations/informatik/automat-mit-ausgabe/thumb.svg')).toBe(true);
    expect(MACHINES.every((x) => x.id in IMAGES)).toBe(true);
  });

  it('beschriftet leere Ausgabe und Namen', () => {
    expect(outputWord([], ['0'])).toBe('ε');
    expect(outputWord([null, 0, null], ['b'])).toBe('b');
  });
});

describe('Beschriftungen suchen freie Lage', () => {
  const cases = [
    { name: 'Ampel, Desktop', m: LIGHT, labels: lightLabels('de'), box: { x: 0, y: 0, w: 494, h: 540 } },
    { name: 'Getränk 2 €, Desktop', m: drinks(200).m, labels: drinkLabels(drinks(200), 'de', new Formatter('de')), box: { x: 0, y: 0, w: 544, h: 312 } },
    { name: 'Serienaddierer, Handy', m: MACHINES.find((x) => x.id === 'addierer')!.m, labels: null, box: { x: 0, y: 0, w: 315, h: 190 } },
  ];
  for (const { name, m, labels, box } of cases) {
    it(`${name}: im Rahmen, neben den Kreisen und ohne einander zu verdecken`, () => {
      const gm = dfaFit(box, m.d);
      const sym = (k: number) => labels?.inputs[k] ?? m.d.alphabet[k]!;
      const lay = layoutDfa(m.d, gm, (s) => s.length * 7.8, sym, box, undefined, (from, syms) =>
        syms.map((k) => `${sym(k)} / ${labels ? (m.lambda[from]![k] === null ? 'ε' : labels.outputs[m.lambda[from]![k]!]) : '1'}`).join('\n'),
      );
      lay.edges.forEach((e, i) => {
        const q = e.label;
        expect(q.x >= 0 && q.y >= 0 && q.x + q.w <= box.w && q.y + q.h <= box.h, `${e.text} im Rahmen`).toBe(true);
        for (const p of lay.centers) expect(circleDepth(q, p, gm.r), `${e.text} neben den Kreisen`).toBe(0);
        // Beim Getränk mit allen 16 Pfeilen ist es eng; die Ansicht beschriftet dort nur einen
        if (name.startsWith('Getränk')) return;
        for (const o of lay.edges.slice(i + 1)) {
          const r = o.label;
          expect(q.x < r.x + r.w && r.x < q.x + q.w && q.y < r.y + r.h && r.y < q.y + q.h, `${e.text} und ${o.text}`).toBe(false);
        }
      });
    });
  }
});
