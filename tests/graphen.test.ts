import { describe, expect, it } from 'vitest';
import { formatNumber } from '../src/sim-core';
import { fill, runSource } from '../src/sim-core/info';
import def from '../src/simulations/informatik/graphen';
import { listLine } from '../src/simulations/informatik/graphen/draw-graph';
import {
  byWeight,
  candidates,
  closesCycle,
  component,
  connected,
  costGraph,
  cyclePath,
  degree,
  edgeBetween,
  edgeName,
  farthest,
  FIGURES,
  filledCells,
  fullSearch,
  inDegree,
  indexOf,
  KINDS,
  letter,
  listEntries,
  MAPS,
  matrix,
  matrixGraph,
  modelGraph,
  moveTo,
  neighbours,
  oddNodes,
  outDegree,
  parseEdges,
  parseTour,
  pathTo,
  SEARCH_MAPS,
  searchAt,
  searchSteps,
  solveTour,
  spanningTree,
  START_EDGES,
  toggleEdge,
  total,
  tourDone,
  tourMoves,
  TOURS,
  writeEdges,
  type Graph,
  type Tour,
  type TourKind,
} from '../src/simulations/informatik/graphen/graph';
import { codeIn, MATRIX_CODE, SEARCH_LINE, searchCode, searchProgram } from '../src/simulations/informatik/graphen/programs';
import { matrixMessage, missing, type MatrixView } from '../src/simulations/informatik/graphen/scene-matrix';
import { modelMessage, type ModelView } from '../src/simulations/informatik/graphen/scene-model';
import { routes, searchMessage, searchView } from '../src/simulations/informatik/graphen/scene-search';
import { drawTour, tourMessage, tourView } from '../src/simulations/informatik/graphen/scene-tour';
import { skipped, treeMessage, treeView } from '../src/simulations/informatik/graphen/scene-tree';
import { STRINGS } from '../src/simulations/informatik/graphen/strings';
import { BASIC, checkTask, makeTask, SITUATIONS, smallMap, TASK_COUNT } from '../src/simulations/informatik/graphen/tasks';

const LANGS = ['de', 'en'] as const;
const KINDS_OF_SEARCH = ['breite', 'tiefe'] as const;
const KINDS_OF_TREE = ['kruskal', 'prim'] as const;
const KINDS_OF_TOUR = ['euler', 'hamilton'] as const;
const view = (lang: 'de' | 'en') =>
  ({
    lang,
    tr: (key: string, vars: Record<string, string | number> = {}) => {
      const s = (STRINGS[lang] as Record<string, string>)[key];
      if (s === undefined) throw new Error(`Text fehlt: ${key}`);
      const out = fill(s, vars);
      if (/[{}]|undefined|NaN/.test(out)) throw new Error(`Lücke in ${key}: ${out}`);
      return out;
    },
    fmt: { num: (x: number, d = 2) => formatNumber(x, lang, { decimals: d }) },
  }) as unknown as Parameters<typeof modelMessage>[0];
const names = (list: readonly number[]) => list.map(letter).join('');
const spell = (g: Graph, list: readonly number[]) => list.map((i) => edgeName(g, g.edges[i]!)).join(' ');
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);
/** Abstände, unabhängig vom Modell: Kanten so lange entspannen, bis sich nichts ändert. */
function distances(g: Graph, start: number): number[] {
  const d = Array<number>(g.n).fill(Infinity);
  d[start] = 0;
  for (let i = 0; i < g.n; i++)
    for (const { a, b } of g.edges) {
      d[b] = Math.min(d[b]!, d[a]! + 1);
      if (!g.directed) d[a] = Math.min(d[a]!, d[b]! + 1);
    }
  return d;
}
/** Kleinste Summe über alle Spannbäume (alle Teilmengen mit n − 1 Kanten). */
function cheapestTree(g: Graph): number {
  let best = Infinity;
  const go = (i: number, chosen: number[]) => {
    if (chosen.length === g.n - 1) {
      best = Math.min(best, total(g, chosen));
      return;
    }
    if (i >= g.edges.length) return;
    if (!closesCycle(g, chosen, i)) go(i + 1, [...chosen, i]);
    go(i + 1, chosen);
  };
  go(0, []);
  return best;
}

describe('Graph, Matrix und Liste', () => {
  it('liest und schreibt Kanten', () => {
    const e = parseEdges('AB4 BA2 CC AZ BC12 xx', 6, false, true);
    expect(e).toEqual([
      { a: 0, b: 1, w: 4 },
      { a: 1, b: 2, w: 12 },
    ]);
    expect(writeEdges(e, true)).toBe('AB4 BC12');
    expect(parseEdges('AB BA', 6, true)).toHaveLength(2);
    expect(parseEdges('AH', 6, false)).toEqual([]);
    expect(parseEdges('', 6, false)).toEqual([]);
  });
  it.each(KINDS)('Beispiel %s: Text, Matrix, Liste und Grade passen zusammen', (kind) => {
    const g = modelGraph(kind, START_EDGES[kind]);
    expect(writeEdges(g.edges, g.weighted)).toBe(START_EDGES[kind]);
    const m = matrix(g);
    expect(m.flat().filter((x) => x > 0)).toHaveLength(listEntries(g));
    g.at.forEach((_, k) => {
      expect(m[k]![k]).toBe(0);
      expect(neighbours(g, k)).toEqual(m[k]!.map((x, i) => (x ? i : -1)).filter((i) => i >= 0));
      if (g.directed) expect(degree(g, k)).toBe(inDegree(g, k) + outDegree(g, k));
      else expect(m[k]).toEqual(m.map((r) => r[k]));
    });
    expect(g.at.reduce((s, _, k) => s + degree(g, k), 0)).toBe(2 * g.edges.length);
  });
  it('schreibt Zeilen der Liste mit und ohne Gewicht', () => {
    expect(listLine(modelGraph('strassen', START_EDGES.strassen), 1)).toBe('B: A (4), C (3), F (2)');
    expect(listLine(modelGraph('folgen', START_EDGES.folgen), 2)).toBe('C: B');
    expect(listLine(modelGraph('freunde', START_EDGES.freunde), 5)).toBe('F: –');
  });
  it('zieht und löscht Kanten; Gegenpfeile sind eigene Kanten', () => {
    const g = modelGraph('freunde', 'AB');
    expect(toggleEdge(g, 1, 0, 1)).toEqual([]);
    const d = modelGraph('folgen', 'AB');
    expect(writeEdges(toggleEdge(d, 1, 0, 1), false)).toBe('AB BA');
  });
  it('würfelt brauchbare Graphen und prüft Einträge', () => {
    for (const seed of SEEDS)
      for (const directed of [false, true]) {
        const g = matrixGraph(seed, directed);
        expect(g.edges.length).toBeGreaterThanOrEqual(5);
        expect(g.edges.length).toBeLessThanOrEqual(8);
        g.at.forEach((_, k) => expect(degree(g, k)).toBeGreaterThan(0));
        const all = g.edges.map((e) => letter(e.a) + letter(e.b)).join(' ');
        expect(filledCells(g, `${all} ${all}`)).toHaveLength(g.edges.length);
        expect(filledCells(g, 'AA EE HH')).toEqual([]);
      }
  });
  it('fehlende Einträge: ungerichtet zählt in der Matrix beide, beim Zeichnen eine', () => {
    const g = matrixGraph(1, false);
    const e = g.edges[0]!;
    expect(missing({ graph: g, dir: 'matrix', cells: [[e.a, e.b]] })).toBe(2 * g.edges.length - 1);
    expect(missing({ graph: g, dir: 'graph', cells: [[e.b, e.a]] })).toBe(g.edges.length - 1);
  });
});

describe('Suchen', () => {
  it('Prüfwerte im Netz', () => {
    const g = SEARCH_MAPS.netz;
    expect(names(fullSearch(g, 0, 'breite').order)).toBe('ABCDEFGH');
    expect(names(fullSearch(g, 0, 'tiefe').order)).toBe('ABDCFGEH');
    const b = routes({ graph: g, start: 0, kind: 'breite' });
    const t = routes({ graph: g, start: 0, kind: 'tiefe' });
    expect([letter(b.goal), names(b.way), names(t.way)]).toEqual(['H', 'ADGH', 'ABDCFGH']);
  });
  it.each(MAPS)('%s: Breitensuche findet kürzeste Wege, beide finden alles Erreichbare', (map) => {
    const g = SEARCH_MAPS[map];
    for (let s = 0; s < g.n; s++) {
      const d = distances(g, s);
      const bfs = fullSearch(g, s, 'breite');
      const dfs = fullSearch(g, s, 'tiefe');
      const reach = d.filter((x) => x < Infinity).length;
      expect(bfs.order).toHaveLength(reach);
      expect([...dfs.order].sort()).toEqual([...bfs.order].sort());
      for (const k of bfs.order) {
        expect(pathTo(bfs.parent, k)).toHaveLength(d[k]! + 1);
        expect(pathTo(dfs.parent, k).length).toBeGreaterThanOrEqual(d[k]! + 1);
      }
      expect(d[farthest(g, s)]).toBe(Math.max(...d.filter((x) => x < Infinity)));
    }
  });
  it('der Stapel enthält immer den Weg vom Start zum aktuellen Knoten', () => {
    const g = SEARCH_MAPS.netz;
    const n = searchSteps(g, 0, 'tiefe').length;
    for (let i = 0; i < n; i++) {
      const s = searchAt(g, 0, 'tiefe', i);
      expect(s.open).toEqual(pathTo(s.parent, s.active!));
    }
    expect(searchAt(g, 0, 'tiefe', n).open).toEqual([]);
  });
  it.each(KINDS_OF_SEARCH)('das Programm (%s) liefert dieselbe Reihenfolge, auch mit englischen Namen', (kind) => {
    for (const map of MAPS) {
      const g = SEARCH_MAPS[map];
      const lists = g.at.map((_, k) => neighbours(g, k));
      for (const start of [0, 3, 7])
        for (const lang of LANGS) {
          const run = runSource(codeIn(searchProgram(kind, lists, start), lang), { maxSteps: 20000 });
          expect(run.error).toBeNull();
          expect(run.output.join(' ').trim().split(/\s+/).map(Number)).toEqual(fullSearch(g, start, kind).order);
        }
    }
  });
  it('die Programme unterscheiden sich nur in zwei Zeilen; markierte Zeilen stimmen', () => {
    const [a, b] = [searchCode('breite').split('\n'), searchCode('tiefe').split('\n')];
    expect(a.filter((x, i) => x !== b[i])).toEqual(['    k = offen[0]', '        offen.pop(0)']);
    expect(a[SEARCH_LINE.take - 1]).toContain('k = ');
    expect(a[SEARCH_LINE.done - 1]).toContain('pop');
    expect(a[SEARCH_LINE.find - 1]).toContain('append');
    expect(codeIn(searchCode('breite'), 'en')).not.toMatch(/offen|neu\b|naechster|gefunden/);
  });
});

describe('Spannbaum', () => {
  it('Kruskal und Prim finden denselben, billigsten Baum', () => {
    for (const seed of SEEDS) {
      const g = costGraph(seed);
      expect(new Set(g.edges.map((e) => e.w)).size).toBe(g.edges.length);
      const [k, p] = [spanningTree(g, 'kruskal'), spanningTree(g, 'prim')];
      expect(k).toHaveLength(g.n - 1);
      expect([...p].sort()).toEqual([...k].sort());
      expect(component(g, k, 0).size).toBe(g.n);
      expect(k.map((i) => g.edges[i]!.w)).toEqual(k.map((i) => g.edges[i]!.w).sort((x, y) => x - y));
      if (seed <= 6) expect(total(g, k)).toBe(cheapestTree(g));
    }
  });
  it('erkennt Kreise und nennt sie', () => {
    const g = costGraph(1);
    const at = (s: string) => edgeBetween(g, indexOf(s[0]!), indexOf(s[1]!));
    const chosen = [at('AB'), at('BD')];
    expect(closesCycle(g, chosen, at('AD'))).toBe(true);
    expect(names(cyclePath(g, chosen, at('AD')))).toBe('ABD');
    expect(closesCycle(g, chosen, at('AC'))).toBe(false);
    expect(candidates(g, [], 'prim').every((i) => g.edges[i]!.a === 0 || g.edges[i]!.b === 0)).toBe(true);
    expect(byWeight(g)).toHaveLength(13);
  });
  it('übersprungene Kanten sind billiger als die nächste und schließen einen Kreis', () => {
    for (const seed of SEEDS) {
      const s = treeView(seed, 'kruskal', 5);
      for (const i of skipped(s)) {
        expect(closesCycle(s.graph, s.chosen, i)).toBe(true);
        expect(s.graph.edges[i]!.w).toBeLessThan(s.graph.edges[s.plan[5]!]!.w);
      }
      const done = treeView(seed, 'kruskal', 99);
      expect(done.step).toBe(7);
      expect(skipped(done)).toHaveLength(6);
    }
  });
});

describe('Euler und Hamilton', () => {
  /** Zählt alle Eulerwege ab einem Knoten. */
  const count = (g: Graph, kind: TourKind, t: Tour): number =>
    tourDone(g, t, kind)
      ? 1
      : tourMoves(g, t, kind).reduce((s, k) => {
          const m = moveTo(g, t, kind, k);
          return 'edge' in m ? s + count(g, kind, { nodes: [...t.nodes, k], edges: [...t.edges, m.edge] }) : s;
        }, 0);
  it('Haus vom Nikolaus: 44 Lösungen, nur von unten', () => {
    const g = TOURS.haus;
    expect(g.at.map((_, k) => degree(g, k))).toEqual([3, 3, 4, 4, 2]);
    expect(g.at.map((_, k) => count(g, 'euler', { nodes: [k], edges: [] }))).toEqual([44, 44, 0, 0, 0]);
  });
  it.each(FIGURES)('%s: die Regel mit den Graden stimmt mit dem Durchprobieren überein', (f) => {
    const g = TOURS[f];
    expect(connected(g)).toBe(true);
    expect(solveTour(g, 'euler') !== null).toBe(oddNodes(g).length <= 2);
  });
  it('welche Figur geht?', () => {
    const can = (kind: TourKind) => FIGURES.filter((f) => solveTour(TOURS[f], kind) !== null);
    expect(can('euler')).toEqual(['haus', 'windrad']);
    expect(can('hamilton')).toEqual(['haus', 'bruecken']);
    expect(TOURS.bruecken.at.map((_, k) => degree(TOURS.bruecken, k))).toEqual([5, 3, 3, 3]);
  });
  it('liest Wege bis zum ersten unmöglichen Schritt', () => {
    const g = TOURS.bruecken;
    expect(names(parseTour(g, 'euler', 'ABABD').nodes)).toBe('ABA');
    expect(names(parseTour(g, 'hamilton', 'ABA').nodes)).toBe('AB');
    expect(parseTour(g, 'euler', 'x').nodes).toEqual([]);
    expect(moveTo(g, parseTour(g, 'euler', 'A'), 'euler', 0)).toEqual({ why: 'same' });
    expect(moveTo(g, parseTour(g, 'euler', 'B'), 'euler', 2)).toEqual({ why: 'none' });
    expect(tourView('bruecken', 'euler', 'x').claim).toBe(true);
    expect(tourView('haus', 'euler', 'x').claim).toBe(false);
  });
});

describe('Meldungen', () => {
  it.each(LANGS)('Modellieren und Matrix: für jeden Zustand ein Text (%s)', (lang) => {
    const v = view(lang);
    for (const kind of KINDS) {
      const s: ModelView = { kind, graph: modelGraph(kind, START_EDGES[kind]), pick: null, last: null, hidden: false };
      expect(modelMessage(v, s).text).not.toBe('');
      for (const x of [{ pick: 1 }, { last: { a: 0, b: 1, on: true } }, { last: { a: 0, b: 1, on: false } }, { hidden: true }]) expect(modelMessage(v, { ...s, ...x }).text.length).toBeGreaterThan(10);
    }
    for (const dir of ['matrix', 'graph'] as const)
      for (const directed of [false, true]) {
        const graph = matrixGraph(3, directed);
        const base: MatrixView = { graph, dir, cells: [], pick: null, wrong: null, hidden: false };
        const m = matrix(graph);
        for (let a = 0; a < 5; a++) {
          expect(matrixMessage(v, { ...base, pick: a }).text).toContain(letter(a));
          for (let b = 0; b < 5; b++) if (!m[a]![b]) expect(matrixMessage(v, { ...base, wrong: [a, b] }).tone).toBe('no');
        }
        const cells: [number, number][] = [];
        for (let a = 0; a < 5; a++)
          for (let b = 0; b < 5; b++)
            if (m[a]![b]) {
              expect(matrixMessage(v, { ...base, cells: [...cells] }).text).not.toBe('');
              cells.push([a, b]);
            }
        const done = matrixMessage(v, { ...base, cells });
        expect(done.tone).toBe('ok');
        expect(done.text).toContain(String(graph.edges.length));
      }
  });
  it.each(LANGS)('Suchen: für jeden Schritt und jeden falschen Tipp eine Erklärung (%s)', (lang) => {
    const v = view(lang);
    for (const map of MAPS)
      for (const kind of KINDS_OF_SEARCH)
        for (const start of [0, 5]) {
          const n = searchView(map, kind, start, 0).steps.length;
          for (let i = 0; i <= n; i++) {
            const s = searchView(map, kind, start, i);
            expect(searchMessage(v, { ...s, wrong: null, hidden: false }).tone).toBe(i === n ? 'ok' : 'info');
            const next = s.steps[i];
            if (!next) continue;
            for (let k = 0; k < 8; k++) if (next.act === 'done' || next.node !== k) expect(searchMessage(v, { ...s, wrong: k, hidden: false }).tone).toBe('no');
            if (next.act === 'find') expect(searchMessage(v, { ...s, wrong: 'done', hidden: false }).text).toContain(letter(next.node));
          }
        }
  });
  it.each(LANGS)('Spannbaum und Wege: Meldung passt zur Lage (%s)', (lang) => {
    const v = view(lang);
    for (const kind of KINDS_OF_TREE)
      for (let i = 0; i <= 7; i++) {
        const s = treeView(2, kind, i);
        expect(treeMessage(v, { ...s, wrong: null, hidden: false }).text).not.toBe('');
        if (i < 7) s.graph.edges.forEach((_, k) => k !== s.plan[i] && expect(treeMessage(v, { ...s, wrong: k, hidden: false }).tone).toBe('no'));
      }
    for (const f of FIGURES)
      for (const kind of KINDS_OF_TOUR) {
        const s = tourView(f, kind, '');
        expect(tourMessage(v, { ...s, wrong: null, hidden: false }).tone).toBe('info');
        const way = solveTour(s.graph, kind);
        expect(s.possible).toBe(way !== null);
        if (way) {
          expect(tourMessage(v, { ...tourView(f, kind, names(way.nodes)), wrong: null, hidden: false }).tone).toBe('ok');
          expect(tourMessage(v, { ...s, wrong: 'never', hidden: false }).tone).toBe('no');
        } else expect(tourMessage(v, { ...tourView(f, kind, 'x'), wrong: null, hidden: false }).tone).toBe('ok');
      }
    expect(tourMessage(v, { ...tourView('haus', 'euler', 'ACBA'), wrong: 1, hidden: false }).tone).toBe('no');
  });
  it('Erfolg beim Haus nennt Start und Ende, nicht den ganzen Weg', () => {
    const s = { ...tourView('haus', 'euler', 'ABCADCEDB'), wrong: null, hidden: false };
    expect(tourMessage(view('de'), s)).toEqual({ text: 'Geschafft! Start A und Ende B sind genau die beiden Knoten mit ungeradem Grad.', tone: 'ok' });
  });
  it('Sackgasse beim Haus wird erkannt', () => {
    const s = tourView('haus', 'euler', 'CBACDEC');
    expect(tourMoves(s.graph, s.tour, 'euler')).toEqual([]);
    expect(tourMessage(view('de'), { ...s, wrong: null, hidden: false }).text).toContain('Sackgasse bei C: 2 Kanten sind übrig');
  });
});

describe('Aufgaben', () => {
  const ALL = Array.from({ length: 25 * TASK_COUNT }, (_, i) => makeTask(i + 1));
  it('sind reproduzierbar, eindeutig und in beiden Sprachen vollständig', () => {
    expect(TASK_COUNT - BASIC).toBe(BASIC);
    for (const t of ALL) {
      expect(makeTask(t.n)).toEqual(t);
      for (const lang of LANGS) {
        expect(t.question[lang].length).toBeGreaterThan(15);
        expect(t.solution[lang]).not.toMatch(/undefined|NaN|Infinity/);
        if (t.options) expect(new Set(t.options.map((o) => o[lang])).size).toBe(t.options.length);
      }
      if (t.options) {
        expect(t.options.length).toBeGreaterThanOrEqual(3);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, '9')).toBe('invalid');
      } else {
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      expect(checkTask(t, '')).toBe('invalid');
      expect(checkTask(t, 'a')).toBe('invalid');
    }
    expect(
      checkTask(
        ALL.find((t) => t.kind === 11 && t.answer >= 10000)!,
        '10.000',
      ),
    ).not.toBe('invalid');
  });
  it('Lösungen sind unabhängig nachgerechnet', () => {
    for (const t of ALL) {
      const g = t.graph;
      const right = t.options?.[t.answer]?.de;
      if (t.kind === 1) expect(t.answer).toBe(neighbours(g!, indexOf(/Knoten (\w)/.exec(t.question.de)![1]!)).length);
      if (t.kind === 2) {
        const k = indexOf(/von (\w)\?/.exec(t.question.de)![1]!);
        expect(right).toBe(
          matrix(g!)
            [k]!.map((x, i) => (x ? letter(i) : ''))
            .filter(Boolean)
            .join(', '),
        );
      }
      if (t.kind === 3)
        expect(t.answer).toBe(
          matrix(g!)
            .flat()
            .reduce((x, y) => x + y, 0) / 2,
        );
      if (t.kind === 4) expect(right).not.toBe('A, B, C, D, E, F, G');
      if (t.kind === 5) {
        const s = SITUATIONS[Math.floor((t.n - 1) / TASK_COUNT) % SITUATIONS.length]!;
        expect(right).toBe(`${s.directed ? 'gerichtet' : 'ungerichtet'}, ${s.weighted ? 'gewichtet' : 'ungewichtet'}`);
      }
      if (t.kind === 6) expect(t.answer).toBe(Math.max(...distances(g!, 0)));
      if (t.kind === 8) expect(t.answer).toBe(cheapestTree(g!));
      if (t.kind === 9) {
        const way = solveTour(g!, 'euler');
        expect(t.answer).toBe(way ? (way.nodes[0] === way.nodes[way.nodes.length - 1] ? 0 : 1) : 2);
      }
      if (t.kind === 12) {
        const run = runSource(`M = ${JSON.stringify(matrix(g!)).replaceAll(',', ', ')}\n${t.code!.en}`);
        expect(run.error).toBeNull();
        expect(Number(run.output.join('').trim())).toBe(t.answer);
      }
    }
    expect(Object.keys(MATRIX_CODE)).toHaveLength(3);
  });
  it('kleine Karten hängen zusammen; Breiten- und Tiefensuche unterscheiden sich', () => {
    for (const seed of SEEDS) {
      const g = smallMap(seed);
      expect(connected(g)).toBe(true);
      expect(names(fullSearch(g, 0, 'breite').order)).not.toBe(names(fullSearch(g, 0, 'tiefe').order));
    }
  });
});

describe('Beschreibung der Simulation', () => {
  it('Texte sind in beiden Sprachen vollständig', () => {
    expect(Object.keys(STRINGS.de).sort()).toEqual(Object.keys(STRINGS.en).sort());
  });
  it('Beispiele verwenden nur bekannte Regler mit erlaubten Werten', () => {
    expect(def.presets!.length).toBeGreaterThanOrEqual(8);
    const modes = new Set<string>();
    for (const pr of def.presets!) {
      const values = pr.values as Record<string, unknown>;
      modes.add(String(values.mode));
      for (const [key, value] of Object.entries(values)) {
        const par = def.params.find((x) => x.key === key);
        expect(par, key).toBeDefined();
        if (par!.type === 'choice') expect(par!.options.map((o) => o.value)).toContain(value);
        if (par!.type === 'number') expect(Number(value)).toBeLessThanOrEqual(par!.max);
      }
    }
    expect(modes.size).toBe(6);
  });
});

describe('Prüfpunkte: Schreibweise der Antwort', () => {
  const task = { ...makeTask(1), options: null, answer: 10000 };
  it('liest keine Kommazahl als ganze Zahl', () => {
    for (const bad of ['1.5', '1,5', '1 5', '10.00', '10,00']) {
      expect(checkTask({ ...task, answer: 15 }, bad, 'de'), bad).toBe('invalid');
      expect(checkTask({ ...task, answer: 15 }, bad, 'en'), bad).toBe('invalid');
    }
  });
  it('nimmt Tausendertrennung je Sprache an', () => {
    for (const ok of ['10000', '10 000', '10\u202f000']) expect(checkTask(task, ok, 'de')).toBe('ok');
    expect(checkTask(task, '10.000', 'de')).toBe('ok');
    expect(checkTask(task, '10,000', 'en')).toBe('ok');
    expect(checkTask(task, '10,000', 'de')).toBe('invalid');
    expect(checkTask(task, '10.000', 'en')).toBe('invalid');
  });
});

/** Zeichnet in eine Attrappe und merkt sich Rechtecke und Texte samt Farbe. */
function fakeCanvas(lang: 'de' | 'en' = 'de') {
  const texts: { s: string; color: string }[] = [];
  const rects: number[][] = [];
  const state: Record<string, unknown> = {};
  const g = new Proxy(state, {
    get: (o, k: string) => {
      if (k in o) return o[k];
      if (k === 'measureText') return (s: string) => ({ width: s.length * 7 });
      if (k === 'fillText') return (s: string) => texts.push({ s, color: String(o.fillStyle) });
      if (k === 'rect') return (...a: number[]) => rects.push(a);
      if (k.startsWith('create')) return () => ({ addColorStop: () => {} });
      return () => {};
    },
  }) as unknown as CanvasRenderingContext2D;
  const th = { bg: '#ffffff', text: '#111111', muted: '#666666', grid: '#dddddd', axis: '#333333', font: 'sans-serif', dark: false, series: ['#1f77b4', '#d62728', '#2ca02c', '#ff7f0e', '#9467bd', '#8c564b', '#e377c2'] };
  return { texts, rects, v: { ...view(lang), g, th, compact: false, hit: () => {}, image: () => null } as never };
}

describe('Prüfpunkt: „ungerade Grade“ verdeckt', () => {
  const color = (hidden: boolean) => {
    const f = fakeCanvas();
    drawTour(f.v, { x: 0, y: 0, w: 760, h: 420 }, { ...tourView('bruecken', 'euler', ''), claim: false, wrong: null, hidden });
    return f.texts.filter((t) => t.s === (hidden ? '?' : '4')).map((t) => t.color);
  };
  it('färbt das „?“ nicht rot', () => {
    // Gegenprobe: offen ist die Zahl rot
    expect(color(false)).toContain('#d62728');
    expect(color(true)).toHaveLength(2);
    expect(color(true)).not.toContain('#d62728');
  });
});
