/**
 * Tests der Simulation „Spielbäume“. Die Vergleichswerte kommen aus eigenen,
 * einfachen Umsetzungen (vollständige Suche ohne Formel und ohne die
 * Rechenlogik der Simulation).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Formatter, sanitize, seededRandom } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import sim, { clampInt, miniShape, readToggled } from '../src/simulations/informatik/spielbaum';
import {
  boardValue,
  canonical,
  EMPTY,
  freeCells,
  isLegal,
  isOver,
  leafValues,
  leavesSeen,
  miniSteps,
  miniTree,
  minimax,
  moveValues,
  nimAnswer,
  nimBest,
  nimChoose,
  nimMoves,
  nimReplay,
  nimTree,
  nimTreeCounts,
  nimWinning,
  place,
  readBoard,
  readLeaves,
  searchCount,
  toMove,
  tttAnswer,
  tttCensus,
  tttChoose,
  walk,
  winnerOf,
  winningCells,
  type Board,
  type Level,
  type MiniNode,
  type NimRules,
} from '../src/simulations/informatik/spielbaum/model';
import { PRESETS } from '../src/simulations/informatik/spielbaum/presets';
import { duration, gameSeconds, menschMessage, superscript } from '../src/simulations/informatik/spielbaum/scene-mensch';
import { miniDrawTree, miniMessage, stepsOf } from '../src/simulations/informatik/spielbaum/scene-mini';
import { nimAdvice, nimMessage } from '../src/simulations/informatik/spielbaum/scene-nim';
import { TASK_TILE } from '../src/simulations/informatik/spielbaum/scene-quiz';
import { moveList, shownNodes, treeMessage, visibleTree, type TreeState } from '../src/simulations/informatik/spielbaum/scene-tree';
import { tttMessage, tttVerdict } from '../src/simulations/informatik/spielbaum/scene-ttt';
import { losingUpTo, winMessage, winWhy, type WinState } from '../src/simulations/informatik/spielbaum/scene-win';
import { STRINGS } from '../src/simulations/informatik/spielbaum/strings';
import { BASIC_FACTS, checkTask, DEEP_FACTS, makeTask, TASK_COUNT } from '../src/simulations/informatik/spielbaum/tasks';
import { IMAGES } from '../src/simulations/informatik/spielbaum/tiles';
import { layoutTree, treeBoxes, type DrawNode } from '../src/simulations/informatik/spielbaum/tree-draw';

const view = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[key]!, vars),
});
const de = view('de');
const BAD = /undefined|NaN|[{}]/;
const param = (key: string) => sim.params.find((p) => p.key === key)!;

/* ------------------------------------------------------------------ */
/* Unabhängige Referenzen                                              */
/* ------------------------------------------------------------------ */

/** Vollständige Suche: Kann die Seite am Zug gewinnen? */
function refNim(n: number, max: number, misere: boolean, memo = new Map<number, boolean>()): boolean {
  if (n === 0) return misere;
  const known = memo.get(n);
  if (known !== undefined) return known;
  let win = false;
  for (let k = 1; k <= max && k <= n; k++) if (!refNim(n - k, max, misere, memo)) win = true;
  memo.set(n, win);
  return win;
}
const refWin = (b: string, m: string): boolean => ['012', '345', '678', '036', '147', '258', '048', '246'].some((l) => [...l].every((i) => b[Number(i)] === m));

describe('NIM', () => {
  it('die Formel stimmt für alle Höchstzahlen und beide Regeln mit der vollständigen Suche überein', () => {
    for (let max = 1; max <= 9; max++)
      for (const misere of [false, true])
        for (let n = 0; n <= 60; n++) expect(nimWinning(n, { max, misere }), `${n} ${max} ${misere}`).toBe(refNim(n, max, misere));
  });
  it('der perfekte Rechner gewinnt aus jeder Gewinnstellung gegen alle Gegenzüge', () => {
    for (let max = 2; max <= 6; max++)
      for (const misere of [false, true]) {
        const r: NimRules = { max, misere };
        // Bei n = 0 hat die vorige Seite das letzte Holz genommen
        const wins = (n: number, computer: boolean): boolean => {
          if (n === 0) return computer === misere;
          const moves = computer ? [nimChoose(n, r, 'p', () => 0.99)] : nimMoves(n, r);
          return moves.every((k) => wins(n - k, !computer));
        };
        for (let n = 1; n <= 24; n++) if (refNim(n, max, misere)) expect(wins(n, true), `${n} ${max} ${misere}`).toBe(true);
      }
  });
  it('rechnet die Prüfwerte', () => {
    expect(nimBest(10, { max: 3, misere: false })).toBe(2);
    expect(nimBest(10, { max: 3, misere: true })).toBe(1);
    expect(nimBest(8, { max: 3, misere: false })).toBeNull();
    expect(losingUpTo(13, { max: 3, misere: false })).toEqual([0, 4, 8, 12]);
    expect(losingUpTo(13, { max: 3, misere: true })).toEqual([1, 5, 9, 13]);
  });
  it('alle Stufen machen nur erlaubte Züge; die begrenzte nimmt den sofortigen Gewinn', () => {
    const rand = seededRandom(3);
    for (const level of ['z', 'b', 'p'] as Level[])
      for (let n = 1; n <= 30; n++)
        for (const misere of [false, true]) {
          const k = nimChoose(n, { max: 3, misere }, level, rand);
          expect(nimMoves(n, { max: 3, misere })).toContain(k);
        }
    expect(nimChoose(3, { max: 3, misere: false }, 'b', rand)).toBe(3);
    expect(nimChoose(3, { max: 3, misere: true }, 'b', rand)).toBe(2);
  });
  it('liest die Zugfolge, verwirft Ungültiges und bestimmt den Gewinner', () => {
    const r = { max: 3, misere: false };
    expect(nimReplay(10, r, '39x1', false)).toMatchObject({ takes: [3], rest: 7, computerTurn: true, over: false });
    expect(nimReplay(4, r, '31', false)).toMatchObject({ over: true, winner: 'computer' });
    expect(nimReplay(4, { max: 3, misere: true }, '31', false).winner).toBe('me');
    expect(nimReplay(4, r, '31', true).winner).toBe('me');
    const after = nimAnswer(nimReplay(9, r, '', true), 'p', 1);
    expect(after).toBe('1');
    expect(nimReplay(9, r, after, true).computerTurn).toBe(false);
  });
  it('Meldungen und Tipp verraten im verdeckten Zustand nichts', () => {
    const r = { max: 3, misere: false };
    const game = nimReplay(10, r, '', false);
    expect(nimAdvice(de, { game, hint: true, hidden: false })).toContain('Nimm 2');
    expect(nimAdvice(de, { game, hint: true, hidden: true })).toBe(de.tr('guess'));
    expect(nimMessage(de, { game: nimReplay(3, r, '3', false), hint: false, hidden: false }).text).toContain('gewonnen');
  });
});

describe('Spielbaum', () => {
  it('zählt Knoten und Blätter wie der aufgebaute Baum', () => {
    for (let max = 2; max <= 3; max++)
      for (let n = 1; n <= 6; n++) {
        let nodes = 0;
        let leaves = 0;
        const rests = new Set<number>();
        walk(nimTree(n, max), (node) => {
          nodes++;
          rests.add(node.rest);
          if (!node.children.length) leaves++;
        });
        expect(nimTreeCounts(n, max)).toEqual({ nodes, leaves, positions: rests.size });
      }
    expect(nimTreeCounts(4, 2)).toEqual({ nodes: 12, leaves: 5, positions: 5 });
    expect(nimTreeCounts(6, 3)).toEqual({ nodes: 52, leaves: 24, positions: 7 });
  });
  const state: TreeState = { n: 4, rules: { max: 2, misere: false }, levels: 1, toggled: new Set(), stage: 0, merged: false, hidden: false };
  it('klappt Ebenen und einzelne Knoten auf und zu', () => {
    expect(shownNodes(visibleTree(state, de))).toBe(3);
    expect(shownNodes(visibleTree({ ...state, levels: 6 }, de))).toBe(12);
    expect(shownNodes(visibleTree({ ...state, toggled: new Set(['1']) }, de))).toBe(5);
    expect(shownNodes(visibleTree({ ...state, toggled: new Set(['0']) }, de))).toBe(1);
  });
  it('bewertet von unten nach oben und nie verdeckt', () => {
    const labels = (s: TreeState) => {
      const out: string[] = [];
      const go = (n: DrawNode) => {
        out.push(n.label);
        n.children.forEach(go);
      };
      go(visibleTree(s, de));
      return out;
    };
    const full = { ...state, levels: 6 };
    expect(labels({ ...full, stage: 1 }).filter((l) => /[GV]/.test(l)).every((l) => l === '0V')).toBe(true);
    expect(labels({ ...full, stage: 5 })[0]).toBe('4G');
    expect(labels({ ...full, stage: 5, hidden: true }).join('')).not.toMatch(/[GV]/);
    expect(treeMessage(de, { ...state, stage: 5 }).text).toContain('Gewinnstellung');
    expect(treeMessage(de, { ...state, merged: true }).text).toContain('5 Stellungen statt 12');
    expect(moveList(de, state)).toEqual(['von 4 nach 3, 2', 'von 3 nach 2, 1', 'von 2 nach 1, 0', 'von 1 nach 0']);
  });
  it('Kästen überlappen sich weder breit noch schmal', () => {
    const tree = visibleTree({ ...state, n: 6, rules: { max: 3, misere: false }, levels: 6 }, de);
    expect(layoutTree(tree).leaves).toBe(24);
    for (const [r, across] of [
      [{ x: 0, y: 0, w: 794, h: 440 }, false],
      [{ x: 0, y: 0, w: 290, h: 390 }, true],
    ] as const) {
      const boxes = [...treeBoxes(tree, r, across).boxes.values()];
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const [a, b] = [boxes[i]!, boxes[j]!];
          expect(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h, `${across} ${i} ${j}`).toBe(false);
        }
      expect(boxes.every((b) => b.x >= r.x - 1 && b.x + b.w <= r.x + r.w + 1)).toBe(true);
    }
  });
});

describe('Tic-Tac-Toe', () => {
  it('hat 5478 Stellungen, 255168 Partien und 765 ohne Symmetrien', () => {
    const c = tttCensus();
    expect([c.positions, c.games, c.shapes]).toEqual([5478, 255168, 765]);
    expect(c.byMarks).toEqual([1, 9, 72, 252, 756, 1260, 1520, 1140, 390, 78]);
    expect(searchCount(EMPTY)).toBe(5478);
    expect(canonical('x........')).toBe(canonical('........x'));
  });
  it('die leere Stellung ist unentschieden', () => {
    expect(boardValue(EMPTY)).toBe(0);
    expect(moveValues(EMPTY).every((m) => m.value === 0)).toBe(true);
  });
  it('der perfekte Rechner verliert gegen keinen vollständig aufgezählten Gegner', () => {
    for (const computer of ['x', 'o'] as const) {
      const seen = new Set<Board>();
      let games = 0;
      let lost = 0;
      const go = (b: Board) => {
        if (seen.has(b)) return;
        seen.add(b);
        if (isOver(b)) {
          games++;
          if (winnerOf(b) && winnerOf(b)!.mark !== computer) lost++;
          return;
        }
        if (toMove(b) === computer) {
          // Alle Züge, die der Rechner wählen kann
          const picks = new Set([0, 0.2, 0.4, 0.6, 0.8, 0.999].map((r) => tttChoose(b, 'p', () => r)));
          picks.forEach((i) => go(place(b, i)));
        } else freeCells(b).forEach((i) => go(place(b, i)));
      };
      go(EMPTY);
      expect(games).toBeGreaterThan(30);
      expect(lost).toBe(0);
    }
  });
  it('erkennt Gewinne wie die Referenz und prüft Stellungen aus Links', () => {
    const rand = seededRandom(9);
    for (let t = 0; t < 500; t++) {
      const b = Array.from({ length: 9 }, () => 'xo.'[Math.floor(rand() * 3)]).join('');
      expect(winnerOf(b) !== null).toBe(refWin(b, 'x') || refWin(b, 'o'));
    }
    expect(isLegal('xxx......')).toBe(false);
    expect(isLegal('xxxooo...')).toBe(false);
    expect(isLegal('x...o....')).toBe(true);
    expect(readBoard('abc')).toBe(EMPTY);
    expect(readBoard('xx.......')).toBe(EMPTY);
  });
  it('die begrenzte Stufe gewinnt sofort und blockt', () => {
    expect(winningCells('xx.oo....', 'x')).toEqual([2]);
    expect(tttChoose('xx.oo....', 'b', () => 0.5)).toBe(2);
    expect(tttChoose('xx..o....', 'b', () => 0.5)).toBe(2);
    expect(tttAnswer(EMPTY, 'x', 'p', 1)).toBe(EMPTY);
    expect(toMove(tttAnswer(EMPTY, 'o', 'p', 1))).toBe('o');
  });
  it('das Beispiel mit der Falle hat verlierende und rettende Züge', () => {
    const values = moveValues('x...o...x').map((m) => m.value);
    expect(values).toContain(-1);
    expect(values).toContain(0);
    expect(tttVerdict(de, { board: 'x...o...x', human: 'o', rate: true, hidden: false })).toContain('unentschieden');
    expect(tttVerdict(de, { board: EMPTY, human: 'x', rate: true, hidden: true })).toBe(de.tr('guess'));
    expect(tttMessage(de, { board: 'xxxoo....', human: 'o', rate: true, hidden: false }).tone).toBe('no');
  });
});

describe('Minimax und Alpha-Beta', () => {
  /** Referenz: rekursiv über die Blattliste. */
  const ref = (leaves: number[], width: number, max: boolean): number => {
    if (leaves.length === 1) return leaves[0]!;
    const part = leaves.length / width;
    const v = Array.from({ length: width }, (_, i) => ref(leaves.slice(i * part, (i + 1) * part), width, !max));
    return max ? Math.max(...v) : Math.min(...v);
  };
  it('liefern bei vielen zufälligen Bäumen denselben Wert; Alpha-Beta wertet nie mehr aus', () => {
    let saved = 0;
    for (let seed = 1; seed <= 400; seed++)
      for (const [w, d] of [
        [2, 2],
        [2, 3],
        [2, 4],
        [3, 2],
        [3, 3],
      ] as const) {
        const leaves = leafValues(w ** d, seed);
        const tree = miniTree(w, d, leaves);
        const full = miniSteps(tree, false);
        const pruned = miniSteps(tree, true);
        const root = (s: typeof full) => {
          const last = s[s.length - 1]!;
          return last.kind === 'node' ? last.value : null;
        };
        expect(minimax(tree)).toBe(ref(leaves, w, true));
        expect(root(full)).toBe(minimax(tree));
        expect(root(pruned)).toBe(minimax(tree));
        expect(leavesSeen(full)).toBe(w ** d);
        expect(leavesSeen(pruned)).toBeLessThanOrEqual(w ** d);
        saved += w ** d - leavesSeen(pruned);
      }
    expect(saved).toBeGreaterThan(1000);
  });
  it('rechnet den Prüfbaum 3, 5, 2, 9', () => {
    const tree = miniTree(2, 2, [3, 5, 2, 9]);
    expect(minimax(tree)).toBe(3);
    expect(leavesSeen(miniSteps(tree, true))).toBe(3);
    const s = { tree, width: 2, depth: 2, prune: true, step: 99, hidden: false };
    expect(miniMessage(de, s).text).toContain('3 von 4');
    const drawn = miniDrawTree(s, { max: 'a', min: 'b', done: 'c', cut: 'd' });
    const find = (n: DrawNode): string[] => [n.label, ...n.children.flatMap(find)];
    expect(find(drawn)).toContain('✂');
    expect(find(miniDrawTree({ ...s, hidden: true }, { max: 'a', min: 'b', done: 'c', cut: 'd' })).filter((l) => l === '?')).toHaveLength(3);
    for (let step = 0; step <= stepsOf(s).length; step++) expect(miniMessage(de, { ...s, step }).text).not.toMatch(BAD);
  });
  it('liest eigene Blattwerte und begrenzt die Form', () => {
    expect(readLeaves('3,5,2,9', 4)).toEqual([3, 5, 2, 9]);
    expect(readLeaves('3,5,2', 4)).toBeNull();
    expect(readLeaves('3,5,2,99', 4)).toBeNull();
    expect(miniShape('3', 4)).toEqual({ width: 3, depth: 2 });
    expect(miniShape('7', 99)).toEqual({ width: 2, depth: 4 });
  });
});

describe('Aufgaben', () => {
  it('alle Nummern 1 bis 999: Lösung wird angenommen, Antworten sind verschieden, Text passt', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(((n - 1) % TASK_COUNT) + 1);
      const right = String(t.options ? t.answer + 1 : t.answer);
      expect(checkTask(t, right), `Aufgabe ${n}`).toBe('ok');
      for (const l of ['de', 'en'] as const) {
        expect(t.question[l]).not.toMatch(BAD);
        expect(t.solution[l]).not.toMatch(BAD);
        if (t.options) {
          const o = t.options.map((x) => x[l]);
          expect(new Set(o).size).toBe(o.length);
        } else expect(t.solution[l], `Aufgabe ${n}: ${t.solution[l]}`).toContain(String(t.answer));
      }
      if (t.kind === 3 || t.kind === 4) {
        const f = t.figure!;
        if (f.type !== 'board') throw new Error('Brett erwartet');
        const me = toMove(f.board);
        const target = winningCells(f.board, t.kind === 3 ? me : me === 'x' ? 'o' : 'x');
        expect(target).toEqual([t.answer - 1]);
      }
      if (t.figure?.type === 'sticks' && [1, 7, 8].includes(t.kind)) {
        const max = Number(/1 bis (\d)/.exec(t.question.de)![1]);
        const misere = t.kind === 8;
        expect(refNim(t.figure.n, max, misere)).toBe(true);
        const good = nimMoves(t.figure.n, { max, misere }).filter((k) => !refNim(t.figure!.type === 'sticks' ? t.figure!.n - k : 0, max, misere));
        expect(good).toEqual([t.answer]);
      }
    }
  });
  it('je sechs Arten auf zwei Niveaus, falsche und unsinnige Eingaben', () => {
    expect(Array.from({ length: 12 }, (_, i) => makeTask(i + 1).level).filter((l) => l === 'basic')).toHaveLength(6);
    const t = makeTask(1);
    expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
    for (const bad of ['', '-1', 'abc', '1,5', '99999']) expect(checkTask(t, bad)).toBe('invalid');
    expect(checkTask(makeTask(2), '3')).toBe('invalid');
    expect(makeTask(NaN).n).toBe(1);
    expect(makeTask(5000).n).toBe(999);
    expect(TASK_TILE).toHaveLength(TASK_COUNT);
    for (const k of TASK_TILE) expect(IMAGES).toHaveProperty(k);
  });
  it('Wissensfragen haben drei verschiedene Antworten', () => {
    for (const f of [...BASIC_FACTS, ...DEEP_FACTS]) expect(new Set(f.items.map((i) => i.de)).size).toBe(3);
  });
});

describe('Texte, Beispiele, Links', () => {
  it('jeder Beispielwert kommt an', () => {
    for (const p of PRESETS)
      for (const [k, x] of Object.entries(p.values)) expect(sanitize(param(k), x), `${p.id}.${k}`).toEqual(x);
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
  });
  it('kaputte Links werden abgefangen', () => {
    const got = ([['n', -5], ['m', 99], ['tn', 1000], ['tm', 0], ['qn', -3]] as const).map(([k, x]) => sanitize(param(k), x));
    expect(got).toEqual([1, 6, 6, 2, 1]);
    expect(clampInt('abc', 1, 9, 4)).toBe(4);
    expect(clampInt('-2', 1, 9, 4)).toBe(4);
    expect([...readToggled('0.12.x.4.1111111')]).toEqual(['0', '12']);
  });
  it('Gewinnstellungen: Meldungen und Begründungen in beiden Sprachen', () => {
    for (const misere of [false, true])
      for (let max = 2; max <= 6; max++) {
        const s: WinState = { n: 20, rules: { max, misere }, shown: 21, pick: null, hidden: false };
        for (const l of ['de', 'en'] as const) {
          expect(winMessage(view(l), s).text).not.toMatch(BAD);
          for (let i = 0; i <= 20; i++) expect(winWhy(view(l), s, i)).not.toMatch(BAD);
        }
      }
    expect(winWhy(de, { n: 20, rules: { max: 3, misere: false }, shown: 0, pick: 8, hidden: true }, 8)).toBe(de.tr('guess'));
  });
  it('Zahlen zu großen Spielen stimmen rechnerisch', () => {
    expect(superscript(44)).toBe('⁴⁴');
    expect(duration(de, gameSeconds(0, 1e9))).toBe('unter 1 Sekunde');
    expect(duration(de, gameSeconds(1, 1e9))).toBe('etwa 75 Minuten');
    expect(duration(de, gameSeconds(3, 1e9))).toContain('10²⁷ Jahre');
    expect(menschMessage(de, { topic: 'zahlen', speed: 1e9, hidden: true }).text).toBe(de.tr('guess'));
  });
  it('Deutsch und Englisch haben dieselben Schlüssel und Platzhalter', () => {
    const names = (s: string) => [...s.matchAll(/\{(\w+)/g)].map((m) => m[1]).sort();
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    for (const [k, v] of Object.entries(STRINGS.de)) expect([...new Set(names(v))], k).toEqual([...new Set(names((STRINGS.en as Record<string, string>)[k]!))]);
  });
  it('Lernmaterial: jeder Link setzt nur bekannte Parameter', () => {
    const keys = new Set<string>(sim.params.map((p) => p.key));
    for (const lang of ['de', 'en']) {
      const md = readFileSync(`src/content/simulations/${lang}/spielbaum.md`, 'utf8');
      for (const [, query] of md.matchAll(/\]\(\?([^)]+)\)/g))
        for (const [k, x] of new URLSearchParams(query)) {
          if (k.startsWith('_')) continue;
          expect(keys.has(k), `${lang}: ${k}`).toBe(true);
          if (k === 'tb') expect(readBoard(x)).toBe(x);
        }
    }
  });
});
