/** Tests zur Simulation „Zelluläre Automaten“: Lebensspiel, Regeln, eigene Muster, Regeln 0–255 und Staumodell. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import {
  alive,
  carsFor,
  decodeCells,
  digits,
  encodeCells,
  fateOf,
  flowAt,
  fromRows,
  KNOWN,
  LIFE,
  LINE_W,
  lineStart,
  look,
  MAX_GEN,
  MAX_LINE,
  MAX_ROAD,
  moving,
  neighbours,
  nextState,
  PATTERNS,
  ROAD,
  roadStart,
  ruleBit,
  ruleBits,
  RULES,
  runGrid,
  runLine,
  runOpen,
  sameGrid,
  startGrid,
  stepGrid,
  stepLine,
  toRows,
  TRAFFIC,
  TRIPLES,
  tryStart,
  windowOf,
} from '../src/simulations/informatik/zellulaere-automaten/model';
import { PRESETS } from '../src/simulations/informatik/zellulaere-automaten/presets';
import { drawMessage, drawState } from '../src/simulations/informatik/zellulaere-automaten/scene-draw';
import { lifeMessage, lifeState } from '../src/simulations/informatik/zellulaere-automaten/scene-life';
import { lineMessage, lineState } from '../src/simulations/informatik/zellulaere-automaten/scene-line';
import { DENSITIES, roadMessage, roadState } from '../src/simulations/informatik/zellulaere-automaten/scene-road';
import { ruleMessage, ruleName, ruleState, toggleCell, toggleDigit } from '../src/simulations/informatik/zellulaere-automaten/scene-rule';
import { STRINGS } from '../src/simulations/informatik/zellulaere-automaten/strings';
import { BASIC, checkTask, FIGURES, makeTask, TASK_COUNT } from '../src/simulations/informatik/zellulaere-automaten/tasks';

const tv = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (k: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[k];
    if (s === undefined) throw new Error(`Text fehlt: ${k}`);
    return fill(s, vars);
  },
});
const v = tv('de');
const BOTH = [v, tv('en')];
const clean = /[{}]|NaN|undefined/;

describe('Lebensspiel', () => {
  it('zählt Nachbarn mit totem Rand und im Ring', () => {
    const g = fromRows(['#.#', '...', '#.#']);
    expect(neighbours(g, 1, 1)).toBe(4);
    expect(neighbours(g, 0, 0)).toBe(0);
    expect(neighbours(g, 0, 0, 'ring')).toBe(3);
  });
  it('kennt Geburt bei 3, Überleben bei 2 oder 3', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((n) => nextState(true, n))).toEqual([2, 3]);
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((n) => nextState(false, n))).toEqual([3]);
  });
  it('lässt den Blinker umklappen', () => {
    const g = fromRows(['.....', '.....', '.###.', '.....', '.....']);
    expect(toRows(stepGrid(g))).toEqual(['.....', '..#..', '..#..', '..#..', '.....']);
    expect(sameGrid(stepGrid(stepGrid(g)), g)).toBe(true);
  });
  it('ordnet jedes Startmuster richtig ein', () => {
    const at = (id: (typeof PATTERNS)[number], n: number) => lifeState(id, 'ring', n).look;
    expect(at('block', 1)).toEqual({ kind: 'still' });
    expect(at('blinker', 2)).toEqual({ kind: 'blinkt', period: 2 });
    expect(at('pulsar', 3)).toEqual({ kind: 'blinkt', period: 3 });
    expect(at('gleiter', 4)).toEqual({ kind: 'wandert', dx: 1, dy: 1 });
    expect(at('segler', 4)).toEqual({ kind: 'wandert', dx: 2, dy: 0 });
    expect(at('gleiter', 200)).toEqual({ kind: 'wandert', dx: 1, dy: 1 });
    expect(at('fuenfer', 100)).toEqual({ kind: 'unruhig' });
    expect(alive(startGrid('pulsar'))).toBe(48);
    expect(alive(startGrid('segler'))).toBe(9);
    expect(alive(startGrid('fuenfer'))).toBe(5);
    const part = alive(startGrid('zufall')) / 1040;
    expect(part).toBeGreaterThan(0.26);
    expect(part).toBeLessThan(0.34);
  });
  it('schießt mit der Kanone alle 30 Generationen einen Gleiter ab', () => {
    const list = runGrid(startGrid('kanone'), MAX_GEN);
    expect(alive(list[0]!)).toBe(36);
    // Solange kein Gleiter den Rand erreicht, kommen je Durchgang fünf Zellen dazu
    expect([30, 60].map((n) => alive(list[n]!))).toEqual([41, 46]);
    // Die Kanone selbst (oberer Teil) sieht auch am Ende aus wie am Anfang
    for (const n of [30, 90, 180]) expect(toRows(list[n]!).slice(0, 8), `Generation ${n}`).toEqual(toRows(list[0]!).slice(0, 8));
  });
  it('erkennt leere und unruhige Felder', () => {
    const list = runGrid(fromRows(['#....', '.....', '.....']), 2);
    expect(look(list, 0, 'tot').kind).toBe('unruhig');
    expect(look(list, 1, 'tot').kind).toBe('leer');
  });
  it('meldet jede Generation in beiden Sprachen, verdeckt nur die Frage', () => {
    for (const t of BOTH)
      for (const id of PATTERNS)
        for (const edge of ['tot', 'ring'] as const)
          for (let n = 0; n <= MAX_GEN; n += 9) {
            const m = lifeMessage(t, lifeState(id, edge, n));
            expect(m.text).not.toMatch(clean);
            expect(lifeMessage(t, lifeState(id, edge, n, true))).toEqual(lifeMessage(t, lifeState(id, edge, 0)));
          }
    expect(lifeMessage(v, lifeState('gleiter', 'ring', 4)).text).toBe('Generation 4: 5 Zellen leben. Die Form ist in 4 Generationen eine Zelle schräg gewandert.');
    expect(lifeMessage(v, lifeState('kanone', 'tot', 60)).text).toContain('Alle 30 Generationen');
  });
});

describe('Regel einstellen', () => {
  it('liest Zahlen und Felder robust', () => {
    expect(digits('3 2x32')).toEqual([2, 3]);
    expect(ruleState('kaputt', '3', '23', 0).count).toBe(3);
    expect(toggleDigit([2, 3], 0)).toBe('023');
    expect(toggleDigit([2, 3], 3)).toBe('2');
    expect(toggleCell([true, false, false], 1)).toBe('110');
  });
  it('entscheidet für alle 512 Nachbarschaften wie das Gitter', () => {
    for (const r of RULES)
      for (let k = 0; k < 512; k++) {
        const s = ruleState(k.toString(2).padStart(9, '0'), r.birth, r.stay, 0);
        const g = fromRows(
          [0, 3, 6].map((i) =>
            s.cells
              .slice(i, i + 3)
              .map((c) => (c ? '#' : '.'))
              .join(''),
          ),
        );
        expect(stepGrid(g, s.rule).cells[4] === 1).toBe(s.next);
        expect(s.id).toBe(r.id);
      }
  });
  it('zeigt deutlich verschiedene Wirkungen der vier Regeln', () => {
    expect(alive(tryStart())).toBe(8);
    const end = RULES.map((r) => alive(ruleState('000000000', r.birth, r.stay, 60).list[60]!));
    expect(new Set(end).size).toBe(4);
    // Ohne Tod wird es nie weniger
    const s = ruleState('000000000', '3', '012345678', 0);
    s.list.forEach((g, i) => i && expect(alive(g)).toBeGreaterThanOrEqual(alive(s.list[i - 1]!)));
    expect(ruleName(LIFE)).toBe('B3/S23');
  });
  it('meldet alle vier Fälle und verrät verdeckt nichts', () => {
    const msg = (c: string, hidden = false) => ruleMessage(v, ruleState(c, '3', '23', 0, hidden));
    expect(msg('010010000').text).toBe('Die Zelle lebt und hat einen lebenden Nachbarn. Sie stirbt.');
    expect(msg('110010000').text).toContain('Sie lebt weiter.');
    expect(msg('111000000').text).toContain('Sie wird lebendig.');
    expect(msg('110000000').text).toContain('Sie bleibt tot.');
    expect(msg('111000000', true).tone).toBe(msg('110000000', true).tone);
    expect(msg('111000000', true).text).not.toContain('lebendig');
  });
});

describe('Eigenes Muster', () => {
  const fate = (...rows: string[]) => fateOf(runOpen(fromRows(rows, 7, 7, 2, 2)));
  it('kodiert Startfelder verlustfrei und fängt Unsinn ab', () => {
    for (const code of ['0000007f000000', '00000818080000', '7f7f7f7f7f7f7f', '00000000000000']) expect(encodeCells(decodeCells(code))).toBe(code);
    expect(alive(decodeCells('quatsch'))).toBe(0);
    expect(alive(decodeCells('ffffffffffffff'))).toBe(49);
  });
  it('ordnet bekannte Muster ein', () => {
    expect(fate('##', '##')).toEqual({ kind: 'still', at: 0 });
    expect(fate('###')).toEqual({ kind: 'blinkt', at: 0, period: 2 });
    expect(fate('.#.', '..#', '###')).toEqual({ kind: 'wandert', at: 0, period: 4, dx: 1, dy: 1 });
    expect(fate('##', '#.')).toEqual({ kind: 'still', at: 1 });
    expect(fate('#.#')).toEqual({ kind: 'tot', at: 1 });
    expect(fate('.##', '##.', '.#.')).toEqual({ kind: 'offen', at: 100 });
    expect(fateOf(runOpen(decodeCells('00000000000000')))).toEqual({ kind: 'leer', at: 0 });
  });
  it('rechnet ohne Rand wie auf einem großen Gitter', () => {
    const open = runOpen(decodeCells('0000007f000000'), 20);
    const big = runGrid(fromRows(['#######'], 61, 61, 27, 30), 20);
    for (let n = 0; n <= 20; n++) expect(open[n]!.size).toBe(alive(big[n]!));
    // Der Ausschnitt ist um das Startfeld zentriert
    expect(toRows(windowOf(open[0]!))[12]).toBe('.'.repeat(11) + '#######' + '.'.repeat(11));
  });
  it('meldet jede Einordnung in beiden Sprachen', () => {
    for (const t of BOTH)
      for (const code of ['00000000000000', '00000818080000', '00001818000000', '00001c00000000', '0000007f000000', '00000c18080000', '00001000000000', '0008041c000000'])
        for (const n of [0, 1, 50]) {
          expect(drawMessage(t, drawState(code, n)).text).not.toMatch(clean);
          if (code !== '00000000000000') expect(drawMessage(t, drawState(code, n, true)).text).toBe(t.tr('zAsk'));
        }
    expect(drawMessage(v, drawState('0008041c000000', 4)).text).toContain('alle 4 Generationen eine Zelle schräg');
  });
});

describe('Regeln 0 bis 255', () => {
  it('liest die Regelnummer als Dualzahl', () => {
    expect(ruleBits(90)).toBe('01011010');
    expect(TRIPLES.map((_, i) => ruleBit(110, 7 - i)).join('')).toBe('01101110');
    for (let r = 0; r < 256; r++) TRIPLES.forEach((t, i) => expect(stepLine([...t].map(Number), r)[1]).toBe(Number(ruleBits(r)[i])));
  });
  it('zeichnet die bekannten Muster', () => {
    const sums = (r: number) => runLine(lineStart('eine'), r, MAX_LINE).map((row) => row.reduce((a, b) => a + b, 0));
    // Regel 90: 2 hoch (Zahl der Einsen in n)
    sums(90).forEach((k, n) => expect(k).toBe(2 ** [...n.toString(2)].filter((c) => c === '1').length));
    expect(sums(30).slice(0, 5)).toEqual([1, 3, 3, 6, 4]);
    sums(254).forEach((k, n) => expect(k).toBe(2 * n + 1));
    sums(250).forEach((k, n) => expect(k).toBe(n + 1));
    expect(new Set(sums(184))).toEqual(new Set([1]));
    expect(
      sums(0)
        .slice(1)
        .every((k) => k === 0),
    ).toBe(true);
    expect(
      sums(255)
        .slice(1)
        .every((k) => k === LINE_W),
    ).toBe(true);
    for (const start of ['eine', 'zufall'] as const) expect(runLine(lineStart(start), 204, 5)[5]).toEqual(lineStart(start));
  });
  it('berührt mit einer Startzelle den Rand nicht', () => {
    const wide = Array.from({ length: 201 }, (_, i) => (i === 100 ? 1 : 0));
    for (const r of [30, 90, 110, 45, 73]) expect(runLine(lineStart('eine'), r, MAX_LINE)[MAX_LINE], `Regel ${r}`).toEqual(runLine(wide, r, MAX_LINE)[MAX_LINE]!.slice(100 - 31, 100 + 32));
  });
  it('meldet jede Regel und verdeckt das Ergebnis', () => {
    for (const t of BOTH)
      for (let r = 0; r < 256; r++)
        for (const start of ['eine', 'zufall'] as const) {
          expect(lineMessage(t, lineState(r, start, 15)).text).not.toMatch(clean);
          expect(lineMessage(t, lineState(r, start, 15, true)).text).toBe(lineMessage(t, lineState(r, start, 0)).text);
        }
    expect(KNOWN).toContain(TRAFFIC);
    expect(lineState(999, 'eine', 99)).toMatchObject({ rule: 255, n: MAX_LINE });
  });
});

describe('Staumodell', () => {
  it('verliert nie ein Auto', () => {
    for (const d of DENSITIES) for (const row of runLine(roadStart(d), TRAFFIC, MAX_ROAD)) expect(row.reduce((a, b) => a + b, 0)).toBe(carsFor(d));
  });
  it('erreicht am Ende den größtmöglichen Fluss', () => {
    for (const d of DENSITIES) expect(flowAt(d), `${d} %`).toBe(Math.min(carsFor(d), ROAD - carsFor(d)));
    expect([carsFor(40), flowAt(40), carsFor(70), flowAt(70)]).toEqual([12, 12, 21, 9]);
  });
  it('lässt den Stau gegen die Fahrtrichtung wandern', () => {
    const rows = runLine(roadStart(70), TRAFFIC, MAX_ROAD);
    // Eine Lücke im dichten Verkehr rückt in jedem Takt ein Feld nach links
    const [a, b] = [rows[MAX_ROAD - 1]!, rows[MAX_ROAD]!];
    expect(b).toEqual(a.map((_, i) => a[(i + 1) % ROAD]!));
  });
  it('fahren genau die Autos mit freiem Feld davor', () => {
    expect(moving([1, 1, 0, 1])).toBe(1);
    expect(moving([1, 1, 1])).toBe(0);
    for (const t of BOTH)
      for (const d of DENSITIES)
        for (let n = 0; n <= MAX_ROAD; n++) {
          expect(roadMessage(t, roadState(d, n)).text).not.toMatch(clean);
          expect(roadMessage(t, roadState(d, n, true)).text).toBe(roadMessage(t, roadState(d, 0)).text);
        }
    expect(roadMessage(v, roadState(70, 30)).text).toContain('9 von 21 Autos fahren, 12 stehen.');
    expect(roadMessage(v, roadState(40, 30)).tone).toBe('ok');
  });
});

describe('Texte, Beispiele und Aufgaben', () => {
  it('hat alle Texte in beiden Sprachen und gültige Beispiele', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
  it('sind lösbar, eindeutig und in beiden Sprachen vorhanden', () => {
    for (let n = 1; n <= 600; n++) {
      const t = makeTask(n);
      expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
      for (const s of [t.question, t.solution]) expect(s.de + s.en).not.toMatch(/undefined|NaN|--/);
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size, `Aufgabe ${n}`).toBe(t.options.length);
        expect(t.options.length).toBeGreaterThanOrEqual(3);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isInteger(t.answer) && t.answer >= 0).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      expect(checkTask(t, 'x')).toBe('invalid');
      expect(makeTask(n)).toEqual(t);
    }
  });
  it('zeigen Muster, die sich wirklich so verhalten', () => {
    const kind = { still: 'bleibt', blinkt: 'blinkt', wandert: 'wandert', tot: 'stirbt', leer: '', offen: '' } as const;
    for (const f of FIGURES) expect(kind[fateOf(runOpen(fromRows(f.rows))).kind], f.rows.join('/')).toBe(f.is);
  });
  it('haben nachgerechnete Lösungen', () => {
    const bits = (s: string) => (s.match(/[01](?= |$)/g) ?? []).map(Number);
    for (let k = 0; k < 40; k++) {
      const at = (kind: number) => makeTask(k * TASK_COUNT + kind);
      const { g, mark } = at(1).grid!;
      expect(neighbours(g, mark! % 5, Math.floor(mark! / 5))).toBe(at(1).answer);
      const small = at(4).grid!.g;
      expect(runOpen(small, 1)[1]!.size).toBe(at(4).answer);
      expect(alive(small)).toBe(5);
      expect(moving(bits(at(6).figure![0] as string))).toBe(at(6).answer);
      expect(parseInt((at(7).figure![1] as string).replace(/ /g, ''), 2)).toBe(at(7).answer);
      const t = at(8);
      const rule = Number(/\d+/.exec(t.question.de)![0]);
      const row = bits((t.figure!.at(-1) as { de: string }).de.replace('Reihe:', ''));
      expect(row.length).toBe(8);
      expect(t.options![t.answer]!.de).toBe(stepLine(row, rule).join(' '));
    }
  });
});
