import { describe, expect, it } from 'vitest';
import { formatNumber } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import def from '../src/simulations/informatik/objekte-klassen';
import { argText, BLUEPRINTS, blueprintOf, classCode, construct, constructText, literal, MAX_OBJECTS, methodLine, readOps, runOps, writeOps, type Value, type Values } from '../src/simulations/informatik/objekte-klassen/classes';
import { answer, attrsWithOrigin, callText as familyCall, constructorText, FAMILIES, lineage, lookup, memberCode, type Family } from '../src/simulations/informatik/objekte-klassen/family';
import { faultsOf, inRange, rangeText, readLinks, RELATIONS, relationOf, toggleLink, writeLinks } from '../src/simulations/informatik/objekte-klassen/links';
import { PRESETS } from '../src/simulations/informatik/objekte-klassen/presets';
import { namesOf, reachable, runScript, scriptOf, SCRIPTS } from '../src/simulations/informatik/objekte-klassen/refs';
import { CLASS_TILE, factoryMessage, factoryView } from '../src/simulations/informatik/objekte-klassen/scene-classes';
import { familyMessage, familyView, FAMILY_TILE, resultText, treeRects } from '../src/simulations/informatik/objekte-klassen/scene-family';
import { LINK_TILE, linkCode, linksMessage, linksView } from '../src/simulations/informatik/objekte-klassen/scene-links';
import { objectsMessage, objectsView, opsFor, solved } from '../src/simulations/informatik/objekte-klassen/scene-objects';
import { lostNow, REF_TILE, refsMessage, refsView } from '../src/simulations/informatik/objekte-klassen/scene-refs';
import { STRINGS } from '../src/simulations/informatik/objekte-klassen/strings';
import { BASIC, checkTask, makeTask, MEMORY, TASK_COUNT } from '../src/simulations/informatik/objekte-klassen/tasks';
import { IMAGES } from '../src/simulations/informatik/objekte-klassen/tiles';
import { known, say } from '../src/simulations/informatik/objekte-klassen/words';
import { applyOp, areaOf, attrsOf, callText, GOALS, MAX_CALLS, readCalls, runCalls, SIZE, START, WORLD, writeCalls, type Op } from '../src/simulations/informatik/objekte-klassen/world';

const LANGS = ['de', 'en'] as const;
type Lang = (typeof LANGS)[number];
const view = (lang: Lang) => ({
  lang,
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    if (s === undefined) throw new Error(`Text fehlt: ${key}`);
    const out = fill(s, vars);
    if (/[{}]|undefined|NaN|Infinity/.test(out)) throw new Error(`Lücke in ${key}: ${out}`);
    return out;
  },
  fmt: { num: (x: number, d = 0) => formatNumber(x, lang, { decimals: d }) } as never,
});

/* ------------------------------------------------------------------ */
/* Klassentexte ausführen: Python-nah → JavaScript (nur für den Test)   */
/* ------------------------------------------------------------------ */
type Live = Record<string, unknown> & Record<string, (...args: unknown[]) => unknown>;
const expression = (s: string): string =>
  s
    .replace(/\bself\b/g, 'this')
    .replace(/\bTrue\b/g, 'true')
    .replace(/\bFalse\b/g, 'false')
    .replace(/\bnot /g, '!')
    .replace(/ == /g, ' === ');
/** Übersetzt Klassen in der Lehrsprache und gibt sie als JavaScript-Klassen zurück. */
function compile(codes: readonly (readonly string[])[], extra = ''): Record<string, new (...args: unknown[]) => Live> {
  const names: string[] = [];
  const out: string[] = [];
  for (const lines of codes) {
    const head = /^class (\p{L}+)(?:\((\p{L}+)\))?:$/u.exec(lines[0]!)!;
    names.push(head[1]!);
    out.push(`class ${head[1]} ${head[2] ? `extends ${head[2]} ` : ''}{`);
    let open = 0;
    for (const line of lines.slice(1)) {
      if (line.trim() === 'pass') continue;
      const depth = (line.length - line.trimStart().length) / 4;
      while (open >= depth) {
        out.push('}');
        open--;
      }
      const s = line.trim();
      const method = /^def ([\p{L}_]+)\(self(?:, )?(.*)\):$/u.exec(s);
      const branch = /^if (.*):$/.exec(s);
      if (method) out.push(`${method[1] === '__init__' ? `constructor(${method[2]}) { ` : `${method[1]}(${method[2]}) {`}`);
      else if (branch) out.push(`if (${expression(branch[1]!)}) {`);
      else out.push(`${expression(s)};`);
      if (method || branch) open++;
    }
    while (open-- > 0) out.push('}');
    out.push('}');
  }
  return new Function(`${out.join('\n')}\n${extra}\nreturn { ${names.join(', ')} };`)() as Record<string, new (...args: unknown[]) => Live>;
}
const stateOf = (o: Live, attrs: readonly string[]): Values => Object.fromEntries(attrs.map((a) => [a, o[a] as unknown as Value]));
const argOf = (s: string): unknown[] => (s ? [JSON.parse(s)] : []);

describe('Objekte im Bild', () => {
  it('liest und schreibt Aufrufe und überspringt Unlesbares', () => {
    expect(writeCalls(readCalls('brbpcr'))).toBe('brbpcr');
    expect(readCalls('zz!a9br')).toEqual([{ who: 1, op: 'r' }]);
    expect(readCalls('')).toEqual([]);
    expect(readCalls('ar'.repeat(60))).toHaveLength(MAX_CALLS);
  });
  it('ändert bei jedem Aufruf nur das eine Objekt', () => {
    for (let who = 0; who < START.length; who++)
      for (const op of ['r', 'l', 'u', 'd', 'p', 'm', 'i', '0', '1', '2', '3', '4'] as Op[]) {
        const { figures } = runCalls([{ who, op }]);
        figures.forEach((f, i) => i !== who && expect(f).toEqual(START[i]));
      }
  });
  it('verschiebt um 10, verdoppelt und halbiert, der Flächeninhalt ändert nichts', () => {
    const [sun, house] = [START[0]!, START[1]!];
    expect(applyOp(house, 'r')).toEqual({ ...house, x: 70 });
    expect(applyOp(house, 'd')).toEqual({ ...house, y: 20 });
    expect(applyOp(house, 'p')).toEqual({ ...house, size: 80, high: 80 });
    expect(applyOp(sun, 'm')).toEqual({ ...sun, size: 5 });
    expect(applyOp(house, 'i')).toBe(house);
    expect(applyOp(house, '0').color).toBe(0);
  });
  it('bleibt im Bild und in den erlaubten Größen', () => {
    for (const f of START)
      for (const op of ['r', 'l', 'u', 'd', 'p', 'm'] as Op[]) {
        let g = f;
        for (let i = 0; i < 40; i++) g = applyOp(g, op);
        expect(g.x >= 0 && g.x <= WORLD.w && g.y >= 0 && g.y <= WORLD.h).toBe(true);
        for (const s of f.cls === 'Kreis' ? [g.size] : [g.size, g.high]) expect(s >= SIZE.min && s <= SIZE.max).toBe(true);
        expect(applyOp(g, op)).toBe(g);
      }
  });
  it('rechnet Flächeninhalte richtig', () => {
    expect(areaOf(START[0]!)).toBeCloseTo(314.159, 2);
    expect(areaOf(START[1]!)).toBe(1600);
    expect(areaOf(START[2]!)).toBe(400);
  });
  it('zeigt auf der Karte je Klasse die passenden Attribute', () => {
    expect(attrsOf(START[0]!).map(([a]) => a)).toEqual(['x', 'y', 'radius', 'farbe']);
    expect(attrsOf(START[1]!).map(([a]) => a)).toEqual(['x', 'y', 'breite', 'höhe', 'farbe']);
  });
  it('löst jeden Auftrag mit der Musterlösung, am Anfang ist keiner gelöst', () => {
    GOALS.forEach((g, i) => {
      const at = (raw: string) => ({ ...objectsView(raw, 0, i), hidden: false });
      if (!i) return expect(solved(at(''))).toBe(false);
      expect(solved(at(''))).toBe(false);
      expect(solved(at(g.solution))).toBe(true);
      // Kürzer geht es nicht: Ohne einen beliebigen Aufruf fehlt etwas
      const calls = readCalls(g.solution);
      calls.forEach((_, k) => expect(solved(at(writeCalls(calls.filter((__, j) => j !== k))))).toBe(false));
      expect(objectsMessage(view('de'), at(g.solution)).tone).toBe('ok');
    });
  });
  it('bietet acht verschiedene Methodenaufrufe, die Farbe ist immer eine neue', () => {
    for (const f of START) {
      const ops = opsFor(f);
      expect(new Set(ops).size).toBe(8);
      expect(ops).not.toContain(String(f.color));
      expect(new Set(ops.map(callText)).size).toBe(8);
    }
  });
  it('meldet Änderungen, Anfragen und Aufrufe ohne Wirkung', () => {
    const at = (raw: string) => objectsMessage(view('de'), { ...objectsView(raw, 0, 0), hidden: false });
    expect(at('br').text).toContain('haus.verschiebe(10, 0) ändert x.');
    expect(at('bp').text).toContain('ändert breite und höhe');
    expect(at('ai').text).toContain('gibt 314,2 zurück');
    expect(at('b1').text).toContain('war schon so');
    expect(at('amam')).toMatchObject({ tone: 'no' });
    expect(objectsMessage(view('en'), { ...objectsView('ai', 0, 0), hidden: false }).text).toContain('returns 314.2');
  });
});

describe('Klassen als Bauplan', () => {
  it('verhält sich genau wie der gezeigte Programmtext', () => {
    for (const b of BLUEPRINTS) {
      const names = b.attrs.map(([a]) => a);
      const Cls = compile([classCode(b)])[b.cls]!;
      for (let i = 0; i < MAX_OBJECTS; i++) {
        const live = new Cls(...b.starts[i]!);
        let state = construct(b, i);
        expect(stateOf(live, names)).toEqual(state);
        // Alle Folgen aus vier Aufrufen
        for (let code = 0; code < 81; code++) {
          for (const k of [0, 1, 2, 3].map((d) => Math.floor(code / 3 ** d) % 3)) {
            const m = b.methods[k]!;
            const back = live[m.name]!(...(m.arg === undefined ? argOf(argText(m)) : [m.arg]));
            if (m.ask) expect(back).toBe(m.ask(state));
            state = m.run(state, m.arg ?? 0);
            expect(stateOf(live, names)).toEqual(state);
          }
        }
      }
    }
  });
  it('findet die Zeile jeder Methode und des Konstruktors', () => {
    for (const b of BLUEPRINTS) {
      expect(classCode(b)[methodLine(b, -1) - 1]).toContain('__init__');
      b.methods.forEach((m, i) => expect(classCode(b)[methodLine(b, i) - 1]).toContain(`def ${m.name}(self`));
      expect(classCode(b).length).toBeLessThanOrEqual(13);
    }
  });
  it('liest den Verlauf, höchstens vier Objekte, keine Aufrufe ohne Objekt', () => {
    expect(writeOps(readOps('nna0b2'))).toBe('nna0b2');
    expect(readOps('a0')).toEqual([]);
    expect(readOps('nb0')).toEqual([{ k: 'new' }]);
    expect(readOps('nnnnnn')).toHaveLength(4);
    expect(readOps('na3x')).toEqual([{ k: 'new' }]);
  });
  it('ändert nur das angesprochene Objekt', () => {
    const b = blueprintOf('konto');
    const { objects } = runOps(b, readOps('nnnb0'));
    expect(objects.map((o) => o.stand)).toEqual([50, 40, 0]);
    // Abheben ohne genug Geld ändert nichts
    expect(runOps(b, readOps('nnnc1')).objects[2]!.stand).toBe(0);
    expect(runOps(b, readOps('na1')).objects[0]!.stand).toBe(0);
    expect(runOps(b, readOps('na1a2')).last!.back).toBe(true);
  });
  it('hält Grenzen ein: Lampe höchstens Stufe 3, Fahrrad höchstens Gang 7', () => {
    expect(runOps(blueprintOf('lampe'), readOps(`n${'a1'.repeat(9)}`)).objects[0]!.stufe).toBe(3);
    expect(runOps(blueprintOf('fahrrad'), readOps(`n${'a0'.repeat(12)}`)).objects[0]!.gang).toBe(7);
  });
  it('beschreibt jeden Schritt in beiden Sprachen ohne Lücken', () => {
    for (const lang of LANGS)
      for (const b of BLUEPRINTS)
        for (const raw of ['', 'n', 'nn', 'na0', 'na1', 'na2', 'nna0b1', `n${'a1'.repeat(4)}`]) {
          const s = { ...factoryView(b.key, raw, 0, 'code'), hidden: false };
          expect(factoryMessage(view(lang), s).text.length).toBeGreaterThan(10);
          expect(factoryMessage(view(lang), { ...s, hidden: true }).text).toContain(lang === 'de' ? 'verdeckt' : 'covered');
        }
    expect(factoryMessage(view('de'), { ...factoryView('konto', 'n', 0, 'code'), hidden: false }).text).toContain('1 Objekt der Klasse Konto');
    expect(factoryMessage(view('de'), { ...factoryView('konto', 'nn', 0, 'code'), hidden: false }).text).toContain('2 Objekte der Klasse Konto');
  });
  it('schreibt Werte wie in Python', () => {
    expect([literal('Ada'), literal(true), literal(false), literal(7)]).toEqual(['"Ada"', 'True', 'False', '7']);
    expect(constructText(blueprintOf('konto'), 1)).toBe('Konto("Ben", 20)');
  });
});

describe('Beziehungen', () => {
  it('schreibt Multiplizitäten wie in der UML', () => {
    expect([rangeText([0, 1]), rangeText([1, 1]), rangeText([1, Infinity]), rangeText([0, Infinity]), rangeText([2, 4])]).toEqual(['0..1', '1', '1..*', '*', '2..4']);
    expect([inRange(0, [0, 1]), inRange(2, [0, 1]), inRange(99, [1, Infinity])]).toEqual([true, false, true]);
  });
  it('hat zu jedem Beispiel einen Anfang mit Fehler und eine gültige Lösung', () => {
    for (const r of RELATIONS) {
      expect(faultsOf(r, readLinks(r, r.start)).length, r.key).toBeGreaterThan(0);
      expect(faultsOf(r, readLinks(r, r.solution)), r.key).toEqual([]);
      expect(r.countA).toBeLessThanOrEqual(3);
      expect(r.countB).toBeLessThanOrEqual(5);
    }
  });
  it('zählt Fehler auf beiden Seiten', () => {
    const r = relationOf('rad');
    // Ohne Verbindungen fehlt allen etwas
    expect(faultsOf(r, [])).toHaveLength(r.countA + r.countB);
    const books = relationOf('buecher');
    expect(faultsOf(books, [])).toEqual([]);
    expect(faultsOf(books, readLinks(books, 'a1b1'))).toEqual([{ side: 'b', index: 0, have: 2, want: [0, 1] }]);
    expect(faultsOf(books, readLinks(books, 'a1a2a3a4'))).toEqual([{ side: 'a', index: 0, have: 4, want: [0, 3] }]);
  });
  it('verbindet und trennt, liest nur vorhandene Objekte', () => {
    const r = relationOf('haus');
    const one = toggleLink([], 0, 1);
    expect(writeLinks(one)).toBe('a2');
    expect(toggleLink(one, 0, 1)).toEqual([]);
    expect(writeLinks([])).toBe('-');
    expect(readLinks(r, '-')).toEqual([]);
    expect(readLinks(r, 'a1a1c1a5b4')).toEqual([
      [0, 0],
      [1, 3],
    ]);
  });
  it('meldet Fehler, Auswahl und Erfolg', () => {
    for (const lang of LANGS)
      for (const r of RELATIONS) {
        const s = (raw: string, held = '') => ({ ...linksView(r.key, raw, held), hidden: false });
        expect(linksMessage(view(lang), s('')).tone).toBe('no');
        expect(linksMessage(view(lang), s(r.solution)).tone).toBe('ok');
        expect(linksMessage(view(lang), s('', 'a0')).text).toContain(say(r.b, lang));
        expect(linkCode(s(r.solution), lang)).toHaveLength(readLinks(r, r.solution).length);
      }
    expect(linksView('haus', '', 'a7').held).toBe('');
    expect(linkCode(linksView('buecher', 'a2', ''), 'de')).toEqual(['leser1.bücher.append(buch2)']);
  });
});

describe('Referenzen', () => {
  const out = (key: string) => runScript(scriptOf(key).lines).at(-1)!.output;
  it('gibt aus, was Python ausgeben würde', () => {
    expect(out('kopie')).toEqual(['blau']);
    expect(out('wert')).toEqual(['5']);
    expect(out('zwei')).toEqual(['False', '20']);
    expect(out('verloren')).toEqual(['grün']);
    expect(out('tausch')).toEqual(['blau']);
    expect(out('freund')).toEqual(['Bo']);
    expect(out('none')).toEqual(['None']);
    expect(out('kette')).toEqual(['Cem']);
  });
  it('bricht nur beim Zugriff auf None ab', () => {
    for (const s of SCRIPTS) {
      const last = runScript(s.lines).at(-1)!;
      expect(last.kind === 'fault', s.key).toBe(s.key === 'none');
      expect(last.line).toBe(s.lines.length);
    }
  });
  it('zeigt mit b = a auf dasselbe Objekt und legt kein neues an', () => {
    const steps = runScript(scriptOf('kopie').lines);
    expect(steps.map((s) => s.objs.length)).toEqual([1, 1, 1, 1]);
    expect(namesOf(steps[1]!, 0)).toEqual(['a', 'b']);
    expect(steps[2]!.objs[0]!.attrs.farbe).toBe('blau');
    // Frühere Schritte bleiben unverändert (eigene Kopien)
    expect(steps[1]!.objs[0]!.attrs.farbe).toBe('rot');
  });
  it('erkennt Objekte, zu denen kein Weg mehr führt', () => {
    const lost = runScript(scriptOf('verloren').lines);
    expect([...reachable(lost[1]!)]).toEqual([0, 1]);
    expect([...reachable(lost[2]!)]).toEqual([1]);
    expect(lostNow({ steps: lost, step: 3 })).toEqual([0]);
    expect(lostNow({ steps: lost, step: 4 })).toEqual([]);
    // In der Kette bleibt alles erreichbar, obwohl q None ist
    const chain = runScript(scriptOf('kette').lines);
    expect(reachable(chain.at(-1)!).size).toBe(3);
    expect(namesOf(chain.at(-1)!, 1)).toEqual([]);
  });
  it('beschreibt jeden Schritt in beiden Sprachen ohne Lücken', () => {
    for (const lang of LANGS) for (const s of SCRIPTS) for (let i = 0; i <= s.lines.length; i++) expect(refsMessage(view(lang), { ...refsView(s.key, i), hidden: false }).text.length, `${s.key} ${i}`).toBeGreaterThan(8);
    expect(refsMessage(view('de'), { ...refsView('kopie', 2), hidden: false }).text).toContain('zeigen jetzt a und b');
    expect(refsMessage(view('de'), { ...refsView('verloren', 3), hidden: false }).text).toContain('kein Weg');
    expect(refsView('kopie', 99).step).toBe(4);
  });
});

describe('Vererbung', () => {
  /** Klassen der Familie mit nachgereichten Attributwerten ausführen. */
  const live = (f: Family, i: number): Live => {
    const o = new (compile(f.members.map((_, k) => memberCode(f, k)))[f.members[i]!.cls]!)();
    return Object.assign(o, f.members[i]!.sample);
  };
  it('findet dieselbe Methode wie die ausgeführten Klassentexte', () => {
    for (const f of FAMILIES)
      f.members.forEach((m, i) =>
        f.calls.forEach(([name, arg], c) => {
          const o = live(f, i);
          const got = answer(f, i, c);
          if (typeof o[name] !== 'function') return expect(got, `${m.cls}.${name}`).toBeNull();
          const back = o[name]!(...argOf(arg));
          if (got!.back === undefined) expect(stateOf(o, Object.keys(m.sample))).toEqual(got!.after);
          else if (typeof back === 'number') expect(back).toBeCloseTo(got!.back as number, 9);
          else expect(back).toBe(got!.back);
        }),
      );
  });
  it('sucht von unten nach oben und hört beim ersten Treffer auf', () => {
    const [shapes, animals, vehicles] = FAMILIES as [Family, Family, Family];
    expect(lookup(shapes, 3, 'inhalt')).toEqual({ path: [3, 1], found: 1 });
    expect(lookup(shapes, 3, 'setze_farbe')).toEqual({ path: [3, 1, 0], found: 0 });
    expect(lookup(shapes, 2, 'ist_quadrat')).toEqual({ path: [2, 0], found: -1 });
    expect(lookup(animals, 3, 'laut')).toEqual({ path: [3], found: 3 });
    expect(answer(shapes, 3, 0)!.back).toBe(25);
    expect(answer(vehicles, 3, 0)!.back).toBe('Strom');
    expect(lineage(shapes, 3)).toEqual([3, 1, 0]);
  });
  it('gibt jedem Beispielobjekt genau die eigenen und geerbten Attribute', () => {
    for (const f of FAMILIES)
      f.members.forEach((m, i) => {
        expect(attrsWithOrigin(f, i).map((a) => a.name)).toEqual(Object.keys(m.sample));
        expect(constructorText(f, i)).toContain(m.cls);
      });
  });
  it('zeigt in jeder Familie Erben, Überschreiben und einen Fehler', () => {
    for (const f of FAMILIES) {
      const looks = f.members.flatMap((_, i) => f.calls.map(([n]) => ({ i, ...lookup(f, i, n) })));
      expect(looks.some((l) => l.found < 0)).toBe(true);
      expect(looks.some((l) => l.found >= 0 && l.found !== l.i)).toBe(true);
      expect(f.members.filter((m) => m.methods.some((x) => x.name === f.calls[0]![0])).length).toBeGreaterThan(1);
    }
  });
  it('beschreibt jeden Suchschritt in beiden Sprachen ohne Lücken', () => {
    for (const lang of LANGS)
      for (const f of FAMILIES)
        for (let i = 0; i < 4; i++)
          for (let c = 0; c < f.calls.length; c++) {
            const s = familyView(f.key, i, c, 99);
            for (let k = 0; k <= s.look.path.length; k++) {
              const m = familyMessage(view(lang), { ...s, step: k, hidden: false });
              expect(m.text.length).toBeGreaterThan(10);
              expect(m.tone).toBe(k < s.look.path.length ? 'info' : s.look.found < 0 ? 'no' : 'ok');
            }
            expect(resultText(view(lang), f, i, c)).not.toBe('');
            expect(familyCall(f, c)).toMatch(/\(.*\)$/);
          }
  });
  it('zeichnet den Baum ohne Überlappung auf breiter und schmaler Bühne', () => {
    for (const f of FAMILIES)
      for (const [w, h, line] of [
        [448, 396, 19],
        [328, 300, 16],
      ] as const) {
        const rects = treeRects({ x: 8, y: 32, w, h }, f, line);
        rects.forEach((a, i) =>
          rects.forEach((b, k) => {
            if (i < k) expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${f.key} ${i} ${k}`).toBe(true);
          }),
        );
        expect(Math.max(...rects.map((r) => r.y + r.h))).toBeLessThanOrEqual(32 + h + 12);
      }
  });
});

describe('Namen und Texte', () => {
  it('kennt zu jedem deutschen Namen im Code eine Übersetzung', () => {
    const code = [
      ...BLUEPRINTS.flatMap((b) => [...classCode(b), ...b.attrs.map(([a, t]) => `${a}: ${t}`), ...b.starts.map((_, i) => constructText(b, i)), ...b.methods.map((m) => argText(m))]),
      ...FAMILIES.flatMap((f) => f.members.flatMap((_, i) => [...memberCode(f, i), constructorText(f, i)])),
      ...SCRIPTS.flatMap((s) => s.lines),
      ...MEMORY.flat(),
      ...RELATIONS.flatMap((r) => [r.a, r.b, r.list, r.a.toLowerCase(), r.b.toLowerCase()]),
      ...START.flatMap((f) => [f.key, f.cls, ...attrsOf(f).flat()]),
      ...(['r', 'p', 'i', '0', '1', '2', '3', '4'] as Op[]).map(callText),
    ];
    const free = new Set([
      'class',
      'def',
      'return',
      'if',
      'not',
      'pass',
      'is',
      'print',
      'self',
      '__init__',
      'True',
      'False',
      'None',
      'Ada',
      'Ben',
      'Cem',
      'Dana',
      'Bo',
      'Rex',
      'Luna',
      'Balu',
      'Kira',
      'Pip',
      'Mia',
      'Leo',
      'a',
      'b',
      'c',
      'h',
      'p',
      'q',
      'x',
      'y',
    ]);
    const missing = new Set(
      code
        .flatMap((l) => l.match(/[\p{L}_]+/gu) ?? [])
        .values()
        .filter((w) => !free.has(w) && !known(w)),
    );
    expect([...missing]).toEqual([]);
  });
  it('übersetzt ganze Wörter und lässt Ziffern und Schlüsselwörter stehen', () => {
    expect(say('konto2.einzahlen(20)', 'en')).toBe('account2.deposit(20)');
    expect(say('self.an = not self.an', 'en')).toBe('self.on = not self.on');
    expect(say('konto2.einzahlen(20)', 'de')).toBe('konto2.einzahlen(20)');
  });
  it('hat alle Texte in beiden Sprachen mit denselben Platzhaltern', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    const holes = (s: string) => [...new Set([...s.matchAll(/\{(\w+)/g)].map((m) => m[1]))].sort();
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(holes(STRINGS.en[k]), k).toEqual(holes(STRINGS.de[k]));
  });
  it('benutzt nur vorhandene Kacheln', () => {
    for (const key of [...Object.values(CLASS_TILE), ...Object.values(LINK_TILE), ...Object.values(REF_TILE), ...Object.values(FAMILY_TILE).flat()]) expect(IMAGES).toHaveProperty(key);
    for (const b of BLUEPRINTS) expect(CLASS_TILE).toHaveProperty(b.key);
    for (const r of RELATIONS) expect(LINK_TILE).toHaveProperty(r.key);
    for (const s of SCRIPTS) expect(REF_TILE).toHaveProperty(s.key);
    for (const f of FAMILIES) expect(FAMILY_TILE[f.key]).toHaveLength(4);
  });
});

describe('Üben', () => {
  const ALL = Array.from({ length: 360 }, (_, i) => makeTask(i + 1));
  it('hat zwölf Arten auf zwei Niveaus, reproduzierbar', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(ALL.map((t) => t.kind)).size).toBe(12);
    expect(ALL.filter((t) => t.level === 'basic')).toHaveLength((ALL.length / TASK_COUNT) * BASIC);
    expect(makeTask(77)).toEqual(makeTask(77));
  });
  it('hat bei Auswahl vier verschiedene Antworten und nimmt nur die richtige an', () => {
    for (const t of ALL) {
      if (!t.options) {
        expect(Number.isInteger(t.answer) && t.answer >= 0, `Aufgabe ${t.n}`).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
        continue;
      }
      expect(t.options).toHaveLength(4);
      for (const lang of LANGS) expect(new Set(t.options.map((o) => o[lang])).size, `Aufgabe ${t.n}`).toBe(4);
      expect(t.options.map((_, i) => checkTask(t, String(i + 1))).filter((v) => v === 'ok')).toHaveLength(1);
      expect(checkTask(t, '5')).toBe('invalid');
    }
    expect(checkTask(ALL[0]!, '')).toBe('invalid');
    expect(checkTask(ALL[0]!, 'abc')).toBe('invalid');
  });
  it('rechnet Kontostände wie der Klassentext', () => {
    const Konto = compile([classCode(blueprintOf('konto'))]).Konto!;
    const tasks = ALL.filter((t) => t.kind === 2 && t.figure?.k === 'code');
    expect(tasks.length).toBeGreaterThan(5);
    for (const t of tasks) {
      const lines = (t.figure as { lines: readonly string[] }).lines;
      const num = (i: number) => Number(/(\d+)\)$/.exec(lines[i]!)![1]);
      const k = new Konto('Ada', num(0));
      k.einzahlen!(num(1));
      k.abheben!(num(2));
      expect(t.answer, `Aufgabe ${t.n}`).toBe(k.stand);
    }
  });
  it('fragt bei Multiplizitäten nach einer Zahl, die wirklich passt oder nicht passt', () => {
    for (const t of ALL.filter((x) => x.kind === 9)) {
      const rel = RELATIONS[(t.figure as { relation: number }).relation]!;
      const bad = t.question.de.includes('nicht erlaubt');
      t.options!.forEach((o, i) => expect(inRange(Number(o.de), rel.perA) !== bad, `Aufgabe ${t.n}`).toBe(i === t.answer));
    }
  });
  it('zählt erreichbare Objekte in jedem Speicherprogramm richtig', () => {
    expect(MEMORY.map((l) => reachable(runScript(l).at(-1)!).size)).toEqual([2, 1, 1, 1, 1]);
    expect(MEMORY.map((l) => runScript(l).at(-1)!.objs.length)).toEqual([2, 2, 2, 2, 3]);
    for (const l of MEMORY) expect(runScript(l)).toHaveLength(l.length);
  });
  it('hat Fragen und Lösungen in beiden Sprachen ohne Lücken', () => {
    for (const t of ALL)
      for (const lang of LANGS)
        for (const s of [t.question[lang], t.solution[lang], ...(t.options?.map((o) => o[lang]) ?? [])]) {
          expect(s.length).toBeGreaterThan(0);
          expect(s).not.toMatch(/undefined|NaN|\{|\}/);
        }
  });
});

describe('Simulation', () => {
  it('hat gültige Beispiele und stabile Schlüssel', () => {
    const keys = new Set<string>(def.params.map((p) => p.key));
    for (const p of PRESETS)
      for (const [k, x] of Object.entries(p.values)) {
        expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
        const param = def.params.find((q) => q.key === k)!;
        if (param.type === 'choice') expect(param.options.map((o) => o.value)).toContain(x);
        if (param.type === 'text') expect(String(x).length).toBeLessThanOrEqual(param.maxLength ?? 99);
      }
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(PRESETS.map((p) => p.values.mode)).size).toBe(6);
  });
});
