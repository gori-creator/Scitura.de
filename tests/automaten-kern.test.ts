/**
 * Tests des Automaten-Kerns (src/sim-core/info/automaton): Ausführen,
 * Unterschied zweier Automaten, kleinste Zahl von Zuständen, Bearbeiten,
 * Link-Code und Anordnung des Diagramms.
 */
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import {
  accepts,
  addState,
  complete,
  countWords,
  decodeDfa,
  dfaFit,
  dfaGeom,
  DFA_H,
  DFA_W,
  DfaEditor,
  difference,
  edgeGroups,
  emptyDfa,
  encodeDfa,
  isComplete,
  layoutDfa,
  makeDfa,
  MAX_STATES,
  minimalStates,
  missingCount,
  moveState,
  reachable,
  removeState,
  run,
  setStart,
  setTarget,
  shortestAccepted,
  STATE_GAP,
  toggleAccept,
  words,
  wordTo,
  type Dfa,
} from '../src/sim-core/info';

const at: [number, number][] = [
  [4, 8],
  [12, 8],
  [20, 8],
  [12, 13],
];
/** enthält ab */
const AB = makeDfa('ab', 0, [2], ['10', '12', '22'], at);
/** beginnt mit ab (Pfeile fehlen) */
const START = makeDfa('ab', 0, [2], ['1-', '-2', '22'], at);

/** Zufälliger Automat, auch mit Lücken und überflüssigen Zuständen. */
function random(seed: number, n = 4): Dfa {
  const r = seededRandom(seed);
  r();
  const cell = () => (r() < 0.15 ? '-' : String(Math.floor(r() * n)));
  return makeDfa(
    'ab',
    0,
    Array.from({ length: n }, (_, i) => i).filter(() => r() < 0.4),
    Array.from({ length: n }, () => cell() + cell()),
    at,
  );
}

describe('Ausführen', () => {
  it('Weg, Ergebnis und Stelle des fehlenden Pfeils', () => {
    expect(run(AB, 'baab')).toEqual({ path: [0, 0, 1, 1, 2], accepted: true, stuck: -1 });
    expect(run(START, 'bab')).toEqual({ path: [0, null, null, null], accepted: false, stuck: 0 });
    expect(run(START, 'aab').stuck).toBe(1);
    expect(run(AB, '')).toMatchObject({ path: [0], accepted: false });
    expect(accepts(emptyDfa('ab'), '')).toBe(false);
    expect(accepts(AB, 'axb')).toBe(false);
  });
  it('Wörter: kurze zuerst, 2^(n+1) − 1 Stück', () => {
    expect(words(['a', 'b'], 2)).toEqual(['', 'a', 'b', 'aa', 'ab', 'ba', 'bb']);
    expect(words(['a', 'b'], 8)).toHaveLength(511);
    expect(words(['a', 'b', 'c'], 3)).toHaveLength(40);
  });
  it('Zahl der akzeptierten Wörter gegen direktes Zählen', () => {
    for (let s = 1; s <= 25; s++) {
      const d = random(s);
      for (let n = 0; n <= 6; n++) expect(countWords(d, n)).toBe(words(d.alphabet, 6).filter((w) => w.length === n && accepts(d, w)).length);
    }
  });
});

describe('Untersuchen', () => {
  it('Unterschied: kürzestes Wort, genau dann null, wenn die Sprachen gleich sind', () => {
    let equal = 0;
    for (let s = 1; s <= 120; s++) {
      const a = random(s, 3);
      const b = s % 4 === 0 ? (complete(a) ?? a) : random(s + 500, 3);
      const w = difference(a, b);
      // Zwei Automaten mit höchstens 4 Zuständen (samt Fehlerzustand) unterscheiden sich schon bei kurzen Wörtern
      const first = words(a.alphabet, 7).find((x) => accepts(a, x) !== accepts(b, x)) ?? null;
      expect(w).toBe(first);
      if (w === null) equal++;
    }
    expect(equal).toBeGreaterThan(25);
  });
  it('Fehlerzustand ergänzen ändert die Sprache nicht', () => {
    const c = complete(START)!;
    expect(c.states).toHaveLength(4);
    expect(isComplete(c)).toBe(true);
    expect(difference(c, START)).toBeNull();
    expect(complete(AB)).toBe(AB);
    expect(missingCount(START)).toBe(2);
  });
  it('kleinste Zahl von Zuständen: Prüfwerte', () => {
    expect(minimalStates(AB)).toBe(3);
    expect(minimalStates(START)).toBe(3);
    expect(minimalStates(START, true)).toBe(4);
    expect(minimalStates(complete(START)!, true)).toBe(4);
    // „endet auf a“ mit einem überflüssigen Zustand
    expect(minimalStates(makeDfa('ab', 0, [1], ['10', '12', '10'], at))).toBe(2);
    // leere Sprache und „alle Wörter“
    expect(minimalStates(makeDfa('ab', 0, [], ['10', '01'], at))).toBe(1);
    expect(minimalStates(makeDfa('ab', 0, [0, 1], ['10', '01'], at))).toBe(1);
  });
  it('kleinste Zahl von Zuständen gegen die Zahl unterscheidbarer Anfänge (Myhill-Nerode)', () => {
    const tests = words(['a', 'b'], 4);
    for (let s = 1; s <= 60; s++) {
      const d = random(s);
      const classes = new Set(tests.map((u) => tests.map((v) => (accepts(d, u + v) ? 1 : 0)).join('')));
      const dead = tests.map(() => 0).join('');
      expect(minimalStates(d, true)).toBe(classes.size);
      expect(minimalStates(d)).toBe(Math.max(1, classes.size - (classes.has(dead) ? 1 : 0)));
    }
  });
  it('kürzestes Wort und Weg zu einem Zustand', () => {
    expect(shortestAccepted(AB)).toBe('ab');
    expect(shortestAccepted(makeDfa('ab', 0, [], ['00'], at))).toBeNull();
    expect(wordTo(AB, 0)).toBe('');
    expect(wordTo(AB, 2)).toBe('ab');
    expect(wordTo(AB, null)).toBeNull();
    expect([...reachable(makeDfa('ab', 0, [], ['00', '11'], at))]).toEqual([0]);
  });
});

describe('Bearbeiten', () => {
  it('Zustände hinzufügen bis zur Höchstzahl, immer mit Abstand; der erste ist der Start', () => {
    let d = emptyDfa('ab');
    for (let i = 0; i < MAX_STATES; i++) d = addState(d)!;
    expect(d.start).toBe(0);
    expect(addState(d)).toBeNull();
    for (const [i, a] of d.states.entries()) for (const b of d.states.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(STATE_GAP);
  });
  it('Verschieben bleibt auf der Fläche und hält Abstand', () => {
    const far = moveState(AB, 0, -50, 99);
    expect(far.states[0]).toMatchObject({ x: 2, y: DFA_H - 2 });
    const near = moveState(AB, 0, 12, 8);
    expect(Math.hypot(near.states[0]!.x - 12, near.states[0]!.y - 8)).toBeGreaterThanOrEqual(STATE_GAP);
    expect(moveState(AB, 9, 3, 3)).toBe(AB);
  });
  it('Löschen lässt spätere Nummern aufrücken und entfernt Pfeile', () => {
    const d = removeState(AB, 1);
    expect(d.states).toHaveLength(2);
    expect(d.delta).toEqual([
      [null, 0],
      [1, 1],
    ]);
    expect(removeState(AB, 0).start).toBeNull();
  });
  it('ändert nie den alten Automaten', () => {
    const before = JSON.stringify(AB);
    setTarget(AB, 0, 0, null);
    toggleAccept(AB, 0);
    setStart(AB, 2);
    complete(START);
    expect(JSON.stringify(AB)).toBe(before);
    expect(toggleAccept(AB, 0).states[0]!.accept).toBe(true);
  });
});

describe('Link-Code', () => {
  it('hin und zurück', () => {
    for (let s = 1; s <= 40; s++) {
      const d = random(s);
      expect(decodeDfa(encodeDfa(d), 'ab')).toEqual(d);
    }
    expect(decodeDfa(encodeDfa(emptyDfa('01')), '01')).toEqual(emptyDfa('01'));
    expect(encodeDfa(AB)).toBe('04801' + '0c80' + '12k8122');
  });
  it('lehnt Unsinn ab', () => {
    const ok = encodeDfa(AB);
    for (const bad of ['', 'x', ok.slice(0, -1), ok + '0', '9' + ok.slice(1), ok.replace('48', '40'), ok.replace('c8', '58'), ok.replace('k8122', 'k8129'), ok.replace('k81', 'k82'), '<script>', ok.repeat(5)])
      expect(decodeDfa(bad, 'ab'), bad).toBeNull();
    expect(decodeDfa(ok, 'abc')).toBeNull();
  });
});

describe('Diagramm', () => {
  const measure = (s: string) => s.length * 8;
  const box = { x: 0, y: 0, w: 480, h: 330 };
  it('fasst Pfeile gleicher Richtung zusammen', () => {
    expect(edgeGroups(AB)).toEqual([
      { from: 0, to: 1, syms: [0] },
      { from: 0, to: 0, syms: [1] },
      { from: 1, to: 1, syms: [0] },
      { from: 1, to: 2, syms: [1] },
      { from: 2, to: 2, syms: [0, 1] },
    ]);
  });
  it('Zustände liegen im Rahmen, Pfeile enden am Rand ihres Ziels, Hin- und Rückweg sind getrennt', () => {
    for (let s = 1; s <= 30; s++) {
      const d = random(s);
      for (const gm of [dfaGeom(box), dfaFit(box, d), dfaGeom({ x: 0, y: 0, w: 337, h: 230 })]) {
        const lay = layoutDfa(d, gm, measure, (k) => 'ab'[k]!, box);
        lay.centers.forEach((p) => expect(p.x > gm.r && p.x < box.w - gm.r + 1 && p.y > 0 && p.y < box.h).toBe(true));
        for (const e of lay.edges) {
          const end = e.pts[e.pts.length - 1]!;
          const to = lay.centers[e.to]!;
          expect(Math.abs(Math.hypot(end.x - to.x, end.y - to.y) - gm.r)).toBeLessThan(14);
          const back = lay.edges.find((q) => q.from === e.to && q.to === e.from && q !== e);
          if (back) {
            const a = e.pts[Math.floor(e.pts.length / 2)]!;
            const b = back.pts[Math.floor(back.pts.length / 2)]!;
            expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(14);
          }
        }
      }
    }
  });
  it('gerade Pfeile laufen nicht durch andere Zustände', () => {
    // q0 → q2 liegt auf einer Linie mit q1
    const d = makeDfa('ab', 0, [2], ['12', '1-', '--'], at);
    const lay = layoutDfa(d, dfaGeom(box), measure, (k) => 'ab'[k]!, box);
    const e = lay.edges.find((q) => q.from === 0 && q.to === 2)!;
    for (const p of e.pts) expect(Math.hypot(p.x - lay.centers[1]!.x, p.y - lay.centers[1]!.y)).toBeGreaterThan(lay.gm.r);
  });
  it('Namen und Beschriftungen überdecken sich nicht', () => {
    const lay = layoutDfa(AB, dfaFit(box, AB), measure, (k) => ['Münze', 'Drücken'][k]!, box, ['gesperrt', 'frei', 'offen']);
    const all = [...lay.names, ...lay.edges.map((e) => e.label)];
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h).toBe(false)));
  });
});

describe('Editor ohne Zeichenfläche', () => {
  it('Zeichen und Ziel wählen, Ansagen in beiden Sprachen', () => {
    for (const lang of ['de', 'en'] as const) {
      const said: string[] = [];
      const ed = new DfaEditor({ lang, onChange: () => {}, requestRender: () => {}, announce: (t) => said.push(t) });
      expect(ed.hint()).toContain(lang === 'de' ? 'Zustand' : 'State');
      ed.setDfa(START);
      ed.openArrow(1, 0);
      expect([ed.selected, ed.armed]).toEqual([1, 0]);
      expect(said[0]).toContain('q1');
      expect(ed.stateLabel(2)).toContain(lang === 'de' ? 'Endzustand' : 'accepting');
      ed.openArrow(7, 0);
      expect(ed.selected).toBe(1);
      ed.setDfa(emptyDfa('ab'));
      expect(ed.selected).toBeNull();
    }
    expect(DfaEditor.barHeight(true)).toBeGreaterThan(DfaEditor.barHeight(false));
    expect(DFA_W).toBeGreaterThan(DFA_H);
  });
});
