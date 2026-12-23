/** Tabellenkalkulation: Formeln lesen, rechnen und kopieren, Ansichten, Diagrammarten, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { calculate, contentText, COPY_TABLES, dependents, FLOW_TABLE, readContent, readEdits, sheetOf, TABLE_IDS, TABLES, tableOf, valueText, WRITE_TABLE, writeEdit } from '../src/simulations/informatik/tabellenkalkulation/data';
import { addr, errorText, evaluate, failed, formulaText, FUNCTIONS, isFormula, parse, shift, usedCells, type Expr, type Lang, type Value } from '../src/simulations/informatik/tabellenkalkulation/formula';
import { PRESETS } from '../src/simulations/informatik/tabellenkalkulation/presets';
import { axisStart, CHARTS, chartMessage, chartView, DATA, DATA_IDS, looks, readValues, share, writeValue } from '../src/simulations/informatik/tabellenkalkulation/scene-chart';
import { COPY_IDS, copyMessage, copyView, freeCells, LOCKS, refNote, SETUPS } from '../src/simulations/informatik/tabellenkalkulation/scene-copy';
import { FLOW_IDS, flowMessage, flowView, FLOWS } from '../src/simulations/informatik/tabellenkalkulation/scene-flow';
import { CASE_IDS, ifMessage, ifView, OPS } from '../src/simulations/informatik/tabellenkalkulation/scene-if';
import { sheetMessage, sheetView } from '../src/simulations/informatik/tabellenkalkulation/scene-sheet';
import { ORDERS, writeMessage, writeView } from '../src/simulations/informatik/tabellenkalkulation/scene-write';
import { STRINGS } from '../src/simulations/informatik/tabellenkalkulation/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/tabellenkalkulation/tasks';

const LANGS = ['de', 'en'] as const;
const tv = (lang: Lang) => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = STRINGS[lang][key as keyof (typeof STRINGS)['de']];
    if (s === undefined) throw new Error(`Text fehlt: ${key}`);
    return fill(s, vars);
  },
});
const de = tv('de');
const clean = (s: string) => expect(s).not.toMatch(/undefined|NaN|[{}|]/);
const read = (s: string, lang: Lang = 'de'): Expr => {
  const p = parse(s, lang);
  if (!p.ok) throw new Error(`${s}: ${p.problem} ${p.word}`);
  return p.expr;
};
const CELLS: Record<string, Value> = { B2: 4, B3: 1.5, B4: null, C2: 'Text', C3: 10, C4: -2 };
const run = (s: string, lang: Lang = 'de') => evaluate(read(s, lang), (c, r) => CELLS[addr(c, r)] ?? null);
const problem = (s: string, lang: Lang = 'de') => {
  const p = parse(s, lang);
  return p.ok ? null : p.problem;
};

describe('tabellenkalkulation: Formeln', () => {
  it('rechnet Punkt vor Strich, Klammern und Vorzeichen', () => {
    expect(run('=2+3*4')).toBe(14);
    expect(run('=(2+3)*4')).toBe(20);
    expect(run('=20-5-3')).toBe(12);
    expect(run('=24/4/2')).toBe(3);
    expect(run('=-2+5')).toBe(3);
    expect(run('=0,1+0,2')).toBe(0.3);
    expect(run('=B2*B3')).toBe(6);
  });
  it('kennt die Funktionen in beiden Sprachen', () => {
    expect(run('=SUMME(B2:C4)')).toBe(13.5);
    expect(run('=summe(b2;b3)')).toBe(5.5);
    expect(run('=SUM(B2,B3)', 'en')).toBe(5.5);
    expect(run('=MITTELWERT(B2:B4)')).toBe(2.75);
    expect([run('=MAX(B2:C4)'), run('=MIN(B2:C4)'), run('=ANZAHL(B2:C4)')]).toEqual([10, -2, 4]);
    expect(run('=RUNDEN(2,345;1)')).toBe(2.3);
    expect(run('=RUNDEN(-2,5;0)')).toBe(-3);
    expect(run('=WENN(B2>=4;"ja";"nein")')).toBe('ja');
    expect(run('=IF(B2>4,"yes","no")', 'en')).toBe('no');
    expect(run('=WENN(1=2;1/0;7)')).toBe(7);
  });
  it('vergleicht Zahlen, Texte und leere Zellen', () => {
    expect([run('=B2=4'), run('=B2<>4'), run('=B2<4'), run('=B2<=4')]).toEqual([true, false, false, true]);
    expect(run('=C2="text"')).toBe(true);
    expect(run('=B4=0')).toBe(true);
    expect(run('=B4=""')).toBe(true);
    expect(run('=C2=4')).toBe(false);
  });
  it('meldet Fehler beim Rechnen', () => {
    expect(run('=1/0')).toEqual({ error: 'div' });
    expect(run('=B2/B4')).toEqual({ error: 'div' });
    expect(run('=C2*2')).toEqual({ error: 'value' });
    expect(run('=MITTELWERT(B4)')).toEqual({ error: 'div' });
    expect(run('=1/0+C2')).toEqual({ error: 'div' });
    const sheet = new Map([
      ['A1', read('=B1+1')],
      ['B1', read('=A1+1')],
      ['C1', read('=A1')],
    ]);
    expect(calculate(sheet)(2, 1)).toEqual({ error: 'cycle' });
    for (const l of LANGS) for (const k of ['div', 'value', 'ref', 'cycle', 'syntax'] as const) expect(errorText(k, l)).toMatch(/^#/);
  });
  it('erklärt, warum eine Eingabe nicht lesbar ist', () => {
    const cases: Record<string, string> = {
      '': 'empty',
      '=': 'end',
      'B2*3': 'start',
      '=2+': 'end',
      '=(2+3': 'paren',
      '=2+3)': 'paren',
      '=SUMME(B2:B4': 'paren',
      '=FOO(B2)': 'fn',
      '=Z99': 'cell',
      '=B2:B4': 'range',
      '=SUMME(B2:)': 'range',
      '=WENN(1)': 'args',
      '=2 3': 'char',
      '=2%': 'char',
      '="ja': 'quote',
      '=WENN(B2:B4;1;2)': 'range',
      '=SUMME()': 'args',
    };
    for (const [s, k] of Object.entries(cases)) {
      expect(problem(s), s).toBe(k);
      for (const l of LANGS) clean(tv(l).tr(`f_${k}`, { w: 'X' }));
    }
  });
  it('gibt jede Formel so aus, dass sie wieder gleich gelesen wird', () => {
    for (const s of ['=2-(3-1)', '=2/(3*4)', '=-(B2+1)', '=(B2+B3)*$C$2', '=WENN(SUMME(B2:B4)>=30;0;4,5)', '=B$2+$A3', '="a"="b"', '=RUNDEN(MAX(B2:B4)/3;2)'])
      for (const style of ['de', 'en', 'link'] as const) {
        const text = formulaText(read(s), style);
        expect(read(text, style === 'en' ? 'en' : 'de'), text).toEqual(read(s));
        if (style === 'link') expect(read(text, 'en')).toEqual(read(s));
      }
    expect(formulaText(read('=WENN(B2>1,5;1;2)'), 'en')).toBe('=IF(B2>1.5,1,2)');
    expect(new Set(FUNCTIONS).size).toBe(7);
  });
  it('verschiebt Bezüge beim Kopieren wie im Steckbrief', () => {
    const move = (s: string, dc: number, dr: number) => formulaText(shift(read(s), dc, dr), 'de');
    expect(move('=B2*C2', 0, 2)).toBe('=B4*C4');
    expect(move('=B2*C2', 1, 0)).toBe('=C2*D2');
    expect(move('=B2*$F$1', 0, 3)).toBe('=B5*$F$1');
    expect(move('=B$2+$A3', 1, 1)).toBe('=C$2+$A4');
    expect(move('=SUMME(B2:B4)', 1, 0)).toBe('=SUMME(C2:C4)');
    expect(move('=A1', -1, 0)).toBe('=#BEZUG!');
    expect(evaluate(shift(read('=A1'), -1, 0), () => 1)).toEqual({ error: 'ref' });
    expect(usedCells(read('=B2+SUMME(B2:B4)'))).toEqual(['B2', 'B3', 'B4']);
  });
});

describe('tabellenkalkulation: Tabelle', () => {
  const at = (id: string, key: string, code = '') => sheetView(id, key, code, 'de').value(key);
  it('rechnet die Prüfwerte', () => {
    expect(['D2', 'D3', 'D4', 'D5', 'D6', 'C6'].map((k) => at('kiosk', k))).toEqual([6, 8, 6, 6, 26, 29]);
    expect([at('sport', 'E4'), at('sport', 'F4')]).toEqual([3.6, 3.5]);
    expect(['E1', 'E2', 'E3', 'E4', 'E5'].map((k) => at('wetter', k))).toEqual([16.6, 21, 12, 5, 9]);
    expect(at('kiosk', 'D6', 'C2=20')).toBe(50);
  });
  it('alle Vorgaben sind lesbar und fehlerfrei', () => {
    for (const l of LANGS)
      for (const t of [...Object.values(TABLES), ...Object.values(COPY_TABLES), WRITE_TABLE, FLOW_TABLE]) {
        const sheet = sheetOf(t, l);
        const cell = calculate(sheet);
        for (const k of sheet.keys()) {
          expect(k.charCodeAt(0) - 65).toBeLessThan(t.cols);
          expect(failed(cell(k.charCodeAt(0) - 65, Number(k[1]))), k).toBe(false);
        }
      }
  });
  it('merkt sich Änderungen in beiden Sprachen lesbar', () => {
    const t = tableOf('kiosk');
    let code = writeEdit('', t, 'B2', '1,75', 'de');
    expect(code).toBe('B2=1.75');
    code = writeEdit(code, t, 'D2', '=WENN(B2>1,5;1;2)', 'de');
    expect(code).toBe('B2=1.75~D2==IF(B2>1.5;1;2)');
    for (const l of LANGS) expect(sheetView('kiosk', 'D2', code, l).value('D2')).toBe(1);
    // Zurück zum Ausgangswert: Der Eintrag verschwindet
    code = writeEdit(code, t, 'D2', '=B2*C2', 'de');
    expect(writeEdit(code, t, 'B2', '1,5', 'de')).toBe('');
    expect(sheetView('kiosk', 'B2', writeEdit('', t, 'B2', '', 'de'), 'de').sheet.has('B2')).toBe(false);
    expect(writeEdit('', t, 'B2', 'a~C2=9', 'de')).toBe('B2=aC2=9');
    expect([...readEdits('Q9=1~B2~F1=3~A1=x', t).keys()]).toEqual(['A1']);
    expect(writeEdit(`A1=${'x'.repeat(150)}`, t, 'B2', 'viel zu lang', 'de')).toHaveLength(153);
  });
  it('deutet Eingaben und findet abhängige Zellen', () => {
    expect([readContent('3,5', 'de'), readContent('3.5', 'en'), readContent(' ', 'de'), readContent('7a', 'de'), readContent('=2+', 'de')]).toEqual([3.5, 3.5, null, '7a', '=2+']);
    expect(contentText(1.5, 'de')).toBe('1,5');
    const sheet = sheetOf(tableOf('kiosk'), 'de');
    expect(dependents(sheet, 'C2', (c) => (isFormula(c) ? usedCells(c) : []))).toEqual(['C6', 'D2', 'D6']);
  });
  it('hat zu jeder Zelle eine passende Meldung', () => {
    const say = (l: Lang, id: string, key: string, code: string, hidden = false) => sheetMessage(tv(l), { ...sheetView(id, key, code, l), hidden });
    for (const l of LANGS) for (const id of TABLE_IDS) for (let c = 0; c < tableOf(id).cols; c++) for (let r = 1; r <= tableOf(id).rows; r++) clean(say(l, id, addr(c, r), '').text);
    expect(say('de', 'kiosk', 'D2', 'C2=viel')).toEqual({ text: '#WERT!: Mit einem Text kann man nicht rechnen.', tone: 'no' });
    expect(say('de', 'kiosk', 'D2', 'D2==D6').text).toContain('#ZIRKEL!');
    expect(say('de', 'kiosk', 'D2', 'D2==B2*').tone).toBe('no');
    expect(say('de', 'kiosk', 'D6', 'D2==B2*').text).toContain('#NAME?');
    expect(say('de', 'kiosk', 'D2', 'C2=viel', true)).toMatchObject({ tone: 'info' });
    expect(sheetView('x', 'Z9', '', 'de')).toMatchObject({ id: 'kiosk', key: 'D2' });
  });
});

describe('tabellenkalkulation: Kopieren', () => {
  const wrong = (id: string, lock: string) => copyView(id, lock, '', true, 'de').wrong.length;
  it('nur der passende feste Teil stimmt überall', () => {
    expect(LOCKS.map((k) => wrong('kiosk', k) === 0)).toEqual([true, true, false, false]);
    expect(LOCKS.map((k) => wrong('rabatt', k) === 0)).toEqual([false, false, true, true]);
    expect(LOCKS.map((k) => wrong('reihe', k) === 0)).toEqual([false, false, true, false]);
    expect(wrong('rabatt', 'frei')).toBe(3);
  });
  it('zeigt Formeln, Werte und Meldungen zu jeder Zielzelle', () => {
    for (const id of COPY_IDS)
      for (const lock of LOCKS)
        for (const to of freeCells(id))
          for (const all of [true, false]) {
            const s = copyView(id, lock, to, all, 'de');
            expect(s.to).toBe(to);
            expect(s.filled).toContain(to);
            for (const l of LANGS) {
              clean(copyMessage(tv(l), { ...s, hidden: false }).text);
              expect(copyMessage(tv(l), { ...s, hidden: true }).tone).toBe('info');
            }
          }
    const s = copyView('rabatt', 'beide', 'C4', false, 'de');
    expect(formulaText(s.target, 'de')).toBe('=B4*$E$1');
    expect(s.value('C4')).toBe(12);
    expect(formulaText(copyView('kiosk', 'frei', 'E3', false, 'de').target, 'de')).toBe('=C3*D3');
    expect(copyView('kiosk', 'frei', 'A1', false, 'de').to).toBe(SETUPS.kiosk.to);
    expect(refNote(de, { col: 2, row: 2, absCol: false, absRow: true }, [1, 3]).change).toBe('C$2 → D$2');
  });
});

describe('tabellenkalkulation: Selbst schreiben', () => {
  it('nimmt die Musterlösungen und andere richtige Wege an', () => {
    ORDERS.forEach((o, i) => {
      for (const l of LANGS) expect(writeView(i + 1, o.solution[l], l).state, o.solution[l]).toBe('ok');
      expect(writeView(i + 1, '', 'de').state).toBe('empty');
    });
    expect(writeView(2, '=C2+C3+C4', 'de').state).toBe('ok');
    expect(writeView(4, '=SUMME(B2:B4)/3', 'de').state).toBe('ok');
  });
  it('erkennt eingetippte Ergebnisse, falsche und unfertige Formeln', () => {
    expect(writeView(1, '12', 'de').state).toBe('lucky');
    expect(writeView(1, '=3*4', 'de').state).toBe('lucky');
    expect(writeView(3, '=B3', 'de').state).toBe('lucky');
    expect(writeView(7, '=WENN(B3>=5;"teuer";"gut")', 'de').state).toBe('ok');
    expect(writeView(1, '=B2+C2', 'de').state).toBe('wrong');
    expect(writeView(1, '=B2*', 'de')).toMatchObject({ state: 'problem', problem: 'end' });
    expect(writeView(1, '=E4', 'de').value).toEqual({ error: 'cycle' });
    for (const l of LANGS)
      for (const t of ['', '12', '=B2*C2', '=B2+C2', '=B2*', '=A1*2', '=E4']) {
        clean(writeMessage(tv(l), { ...writeView(1, t, l), hidden: false }).text);
        // Verdeckt darf die Rückmeldung richtig und falsch nicht unterscheiden
        if (['12', '=B2*C2', '=B2+C2', '=A1*2', '=E4'].includes(t)) expect(writeMessage(tv(l), { ...writeView(1, t, l), hidden: true })).toEqual({ text: tv(l).tr('wHidden'), tone: 'info' });
      }
  });
});

describe('tabellenkalkulation: WENN', () => {
  it('entscheidet jede Zeile für sich, auch genau auf der Grenze', () => {
    const count = (op: string) => ifView('punkte', op, 50, 2, 'de').count;
    expect(['ge', 'gt', 'eq', 'le', 'lt'].map(count)).toEqual([3, 2, 1, 3, 2]);
    expect(ifView('punkte', 'ge', 50, 3, 'de').out(3)).toBe('ja');
    expect(ifView('punkte', 'ge', 50, 4, 'de').out(4)).toBe('nein');
    expect([2, 3, 4, 5, 6].map((r) => ifView('versand', 'ge', 30, 2, 'de').out(r))).toEqual([4, 0, 0, 4, 0]);
    expect(formulaText(ifView('punkte', 'ge', 50, 2, 'en').formula(2), 'en')).toBe('=IF(B2>=50,"yes","no")');
  });
  it('hat immer eine Meldung und verrät verdeckt nichts', () => {
    for (const l of LANGS)
      for (const id of CASE_IDS)
        for (const op of Object.keys(OPS))
          for (let row = 2; row <= 6; row++) {
            const s = ifView(id, op, 30, row, l);
            clean(ifMessage(tv(l), { ...s, hidden: false }).text);
            expect(ifMessage(tv(l), { ...s, hidden: true }).text).not.toMatch(/ist wahr\.|ist falsch\.|is true\.|is false\./);
          }
  });
});

describe('tabellenkalkulation: Datenfluss', () => {
  const end = (id: string, own = '') => flowView(id, own, 0, 'de').root?.value;
  it('rechnet die Beispiele und eigene Formeln', () => {
    expect(['rabatt', 'versand', 'mittel', 'einkauf'].map((k) => end(k))).toEqual([22.5, 4, 8.3, 27]);
    expect(end('eigen', '=(B2+B3)*C4')).toBe(34);
    expect(flowView('eigen', '=B2+', 0, 'de')).toMatchObject({ root: null, steps: 0 });
    expect(flowView('eigen', '=B2+B3+B4+C2+C3+C4', 0, 'de').tooBig).toBe(true);
  });
  it('rechnet Eingaben immer vor der Funktion und erzählt jeden Schritt', () => {
    for (const id of FLOW_IDS) {
      const s = flowView(id, '=(B2+B3)*C4', 99, 'de');
      expect(s.step).toBe(s.steps);
      expect(s.root!.order).toBe(s.steps);
      for (const n of s.nodes) for (const c of n.children) if (n.order) expect(c.order).toBeLessThan(n.order);
      for (const l of LANGS)
        for (let k = 0; k <= s.steps; k++) {
          const v = flowView(id, '=(B2+B3)*C4', k, l);
          clean(flowMessage(tv(l), { ...v, hidden: false }).text);
          expect(flowMessage(tv(l), { ...v, hidden: true }).text).toBe(tv(l).tr('dAsk'));
        }
    }
    expect(flowMessage(de, { ...flowView('einkauf', '', 2, 'de'), hidden: false }).text).toBe('„·“ bekommt 5 und 3 und liefert 15.');
    expect(flowMessage(de, { ...flowView('versand', '', 3, 'de'), hidden: false }).text).toBe('WENN bekommt FALSCH, 0 und 4 und liefert das Ergebnis: 4.');
    expect(Object.keys(FLOWS)).toHaveLength(4);
  });
});

describe('tabellenkalkulation: Diagramm', () => {
  it('hat je Datensatz genau eine beste Art und zu jeder eine Begründung', () => {
    for (const id of DATA_IDS) {
      expect(Object.values(DATA[id].fit).sort()).toEqual(['fair', 'good', 'poor']);
      for (const c of CHARTS)
        for (const l of LANGS) {
          const s = chartView(id, c, '', 1, true);
          clean(chartMessage(tv(l), { ...s, hidden: false }).text);
          expect(chartMessage(tv(l), { ...s, hidden: false }).tone).toBe({ good: 'ok', fair: 'info', poor: 'no' }[DATA[id].fit[c]]);
          expect(chartMessage(tv(l), { ...s, hidden: true }).tone).toBe('info');
        }
      expect(DATA[id].values.reduce((a, _, i) => a + share(chartView(id, 'kreis', '', 1, true), i), 0)).toBeCloseTo(1, 9);
    }
  });
  it('warnt vor der abgeschnittenen Achse', () => {
    const s = chartView('buecher', 'saeulen', '', 1, false);
    expect(axisStart(s)).toBe(19);
    expect(looks(s)).toBe(4);
    expect(looks({ values: s.values, zero: true })).toBeCloseTo(27 / 21, 9);
    expect(chartMessage(de, { ...s, hidden: false })).toMatchObject({ tone: 'no' });
    expect(looks({ values: [0, 5], zero: false })).toBeNull();
    expect(share({ values: [0, 0] }, 0)).toBe(0);
  });
  it('liest und schreibt Werte', () => {
    expect(readValues('9-x-99', 'geld')).toEqual([9, 12, 30, 16]);
    expect(writeValue('', 'geld', 1, 20)).toBe('8-20-4-16');
    expect(writeValue('8-20-4-16', 'geld', 1, 12)).toBe('');
  });
});

describe('tabellenkalkulation: Üben', () => {
  const tasks = Array.from({ length: 144 }, (_, i) => makeTask(i + 1));
  const of = (kind: number) => tasks.filter((t) => t.kind === kind);
  const cellsOf = (t: (typeof tasks)[number]) => new Map((t.figure ?? []).flatMap((x) => [...(typeof x === 'string' ? x : x.de).matchAll(/([A-F][1-8]): (\d+)/g)].map((m) => [m[1]!, Number(m[2])] as [string, number])));
  const formula = (s: string) => s.match(/=(?:[^\s„“]|"[^"]*")+?(?=[.?]?(?:\s|$))/)![0].replace(/\.$/, '');
  it('hat 12 Arten auf zwei Niveaus mit genau einer richtigen Antwort', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of tasks) {
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(checkTask(t, t.options ? String(t.answer + 1) : String(t.answer)), `${t.n}`).toBe('ok');
      expect(checkTask(t, '')).toBe('invalid');
      if (t.options) for (const l of LANGS) expect(new Set(t.options.map((o) => o[l])).size, `${t.n}`).toBe(4);
      else expect(Number.isInteger(t.answer) && t.answer >= 0, `${t.n} ${t.answer}`).toBe(true);
      for (const l of LANGS) for (const s of [t.question[l], t.solution[l]]) clean(s);
    }
  });
  it('rechnet alle Zahlenaufgaben mit der gezeigten Formel nach', () => {
    for (const k of [1, 4, 8, 10])
      for (const t of of(k)) {
        const cells = cellsOf(t);
        for (const l of LANGS)
          expect(
            evaluate(read(formula(t.question[l]), l), (c, r) => cells.get(addr(c, r)) ?? null),
            t.question[l],
          ).toBe(t.answer);
      }
    for (const t of of(5)) {
      const e = read(formula(t.question.de));
      const cells = cellsOf(t);
      const yes = [0, 1, 2, 3, 4].filter((dr) => evaluate(shift(e, 0, dr), (c, r) => cells.get(addr(c, r)) ?? null) === 'ja');
      expect(t.answer).toBe(yes.length);
    }
  });
  it('verschiebt Bezüge in den Kopieraufgaben richtig', () => {
    for (const k of [3, 7])
      for (const t of of(k)) {
        const [from, to] = [t.question.de.match(/^In ([A-F]\d)/)![1]!, t.question.de.match(/nach ([A-F]\d) kopiert/)![1]!];
        const right = shift(read(formula(t.question.de)), to.charCodeAt(0) - from.charCodeAt(0), Number(to[1]) - Number(from[1]));
        expect(t.options![t.answer]).toEqual({ de: formulaText(right, 'de'), en: formulaText(right, 'en') });
      }
  });
  it('hat gleiche Schlüssel in beiden Sprachen und gültige Beispiele', () => {
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
    for (const { values } of PRESETS) {
      const p = values as Record<string, string | number | boolean>;
      if (p.kz) expect(copyView(String(p.kf), String(p.kd), String(p.kz), Boolean(p.kv), 'de').to).toBe(p.kz);
      if (p.tz) expect(sheetView(String(p.ts), String(p.tz), '', 'de').key).toBe(p.tz);
      if (p.dw) expect(readValues('', p.dd as 'geld')[Number(p.di) - 1]).toBe(p.dw);
    }
    expect(valueText(true, de.fmt, 'de')).toBe('WAHR');
    expect(valueText(6, de.fmt, 'de', 'eur')).toBe('6,00 €');
  });
});
