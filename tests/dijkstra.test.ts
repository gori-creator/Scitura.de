import { describe, expect, it } from 'vitest';
import { formatNumber } from '../src/sim-core';
import { fill, runSource } from '../src/sim-core/info';
import def from '../src/simulations/informatik/dijkstra';
import { distText } from '../src/simulations/informatik/dijkstra/draw-graph';
import {
  apply,
  bestPath,
  COLS,
  dijkstra,
  dijkstraSteps,
  edgeBetween,
  FIELD_GOAL,
  FIELD_START,
  FIELDS,
  fieldNeighbours,
  freshTable,
  GROUND,
  indexOf,
  letter,
  METHODS,
  naviGraph,
  names,
  negativeGraph,
  negativeResult,
  neighbours,
  netGraph,
  nextGround,
  parseEdges,
  parseField,
  parseJams,
  parsePath,
  pathSum,
  pathTo,
  queueOf,
  ROWS,
  searchField,
  STREETS,
  surcharge,
  tableAt,
  weight,
  writeJams,
  type Goal,
  type Graph,
  type Ground,
} from '../src/simulations/informatik/dijkstra/graph';
import { BACK, codeIn, DIJKSTRA, fullProgram } from '../src/simulations/informatik/dijkstra/programs';
import { backMessage, backView, drawBack } from '../src/simulations/informatik/dijkstra/scene-back';
import { fieldMessage, fieldView } from '../src/simulations/informatik/dijkstra/scene-field';
import { limitsMessage } from '../src/simulations/informatik/dijkstra/scene-limits';
import { arrived, measures, naviMessage, naviView } from '../src/simulations/informatik/dijkstra/scene-navi';
import { tableMessage, tableView } from '../src/simulations/informatik/dijkstra/scene-table';
import { STRINGS } from '../src/simulations/informatik/dijkstra/strings';
import { BASIC, checkTask, fewest, makeTask, TASK_COUNT } from '../src/simulations/informatik/dijkstra/tasks';

const LANGS = ['de', 'en'] as const;
const GOALS = ['km', 'min', 'kanten'] as const satisfies readonly Goal[];
const view = (lang: 'de' | 'en') => ({
  lang,
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    if (s === undefined) throw new Error(`Text fehlt: ${key}`);
    const out = fill(s, vars);
    if (/[{}]|undefined|NaN/.test(out)) throw new Error(`Lücke in ${key}: ${out}`);
    return out;
  },
  fmt: { num: (x: number, d = 0) => formatNumber(x, lang, { decimals: d }) } as never,
});
const SEEDS = Array.from({ length: 99 }, (_, i) => i + 1);
/** Unabhängige Rechnung (Bellman-Ford): so oft über alle Kanten gehen, bis nichts mehr besser wird. */
function relaxAll(g: Graph, start: number): number[] {
  const d = g.at.map((_, k) => (k === start ? 0 : Infinity));
  for (let i = 0; i < g.n; i++)
    for (const e of g.edges) {
      d[e.b] = Math.min(d[e.b]!, d[e.a]! + e.w);
      if (!g.directed) d[e.a] = Math.min(d[e.a]!, d[e.b]! + e.w);
    }
  return d;
}
/** Unabhängig: billigste Kosten je Feld, ebenso durch wiederholtes Verbessern. */
function fieldCost(field: readonly Ground[]): number {
  const d = field.map((_, i) => (i === FIELD_START ? 0 : Infinity));
  for (let r = 0; r < field.length; r++) field.forEach((_, i) => fieldNeighbours(i).forEach((x) => (d[x] = Math.min(d[x]!, d[i]! + GROUND[field[x]!]))));
  return d[FIELD_GOAL]!;
}

describe('Dijkstra mit Tabelle', () => {
  it('Prüfwerte für Netz 1', () => {
    const g = netGraph(1);
    const t = dijkstra(g, 0);
    expect(t.dist).toEqual([0, 9, 4, 5, 15, 6, 16, 18]);
    expect(names(t.order, '')).toBe('ACDFBEGH');
    expect(names(pathTo(t.prev, 7), '')).toBe('ACDGH');
    expect(dijkstraSteps(g, 0)).toHaveLength(21);
  });
  it('stimmt für alle Netze mit einer unabhängigen Rechnung und mit allen Wegen überein', () => {
    for (const seed of SEEDS) {
      const g = netGraph(seed);
      const t = dijkstra(g, 0);
      expect(t.dist).toEqual(relaxAll(g, 0));
      expect(new Set(t.dist).size).toBe(8);
      for (let k = 0; k < 8; k++) expect(pathSum(g, pathTo(t.prev, k))).toBe(t.dist[k]);
      expect(pathSum(g, bestPath(g, 0, 7)!)).toBe(t.dist[7]);
    }
  });
  it('fertige Knoten kommen nach Abstand geordnet und ändern sich nie mehr', () => {
    for (const seed of SEEDS.slice(0, 30)) {
      const g = netGraph(seed);
      const steps = dijkstraSteps(g, 0);
      let t = freshTable(g, 0);
      for (const s of steps) {
        const before = t;
        if (s.act === 'pick') expect(s.node).toBe(queueOf(before)[0]);
        else {
          expect(before.done[s.to]).toBe(false);
          expect(before.order[before.order.length - 1]).toBe(s.from);
          expect(s.alt).toBe(before.dist[s.from]! + weight(g, s.from, s.to));
        }
        t = apply(t, s);
        before.done.forEach((d, k) => d && expect([t.dist[k], t.prev[k]]).toEqual([before.dist[k], before.prev[k]]));
      }
      const by = t.order.map((k) => t.dist[k]!);
      expect(by).toEqual([...by].sort((a, b) => a - b));
      expect(steps.filter((s) => s.act === 'relax' && s.better && s.old < Infinity).length).toBeGreaterThanOrEqual(3);
    }
  });
  it('getrennte Teile bleiben bei ∞', () => {
    const g: Graph = { n: 3, directed: false, weighted: true, at: netGraph(1).at.slice(0, 3), edges: parseEdges('AB4') };
    expect(dijkstra(g, 0).dist).toEqual([0, 4, Infinity]);
    expect(distText(Infinity)).toBe('∞');
    expect(distText(-3)).toBe('−3');
  });
  it('die Programme liefern dieselben Zahlen, auch mit englischen Namen', () => {
    for (const seed of [1, 2, 3, 17, 50]) {
      const g = netGraph(seed);
      const t = dijkstra(g, 0);
      const lists = g.at.map((_, k) => neighbours(g, k).map((x) => [x, weight(g, k, x)] as const));
      for (const lang of LANGS) {
        const run = runSource(codeIn(`${fullProgram(lists, 0)}\nziel = 7\n${BACK}`, lang));
        expect(run.error).toBeNull();
        const out = run.output.join('\n').split('\n').filter(Boolean);
        expect(out[0]).toBe(`[${t.dist.join(', ')}]`);
        expect(out[1]).toBe(`[${t.prev.map((x) => x ?? -1).join(', ')}]`);
        expect(out[2]).toBe(`[${[...pathTo(t.prev, 7)].reverse().join(', ')}]`);
      }
    }
    expect(codeIn(DIJKSTRA, 'en')).not.toMatch(/abstand|fertig|nachbarn|vorgaenger|kleinster|paar/);
  });
});

describe('Navigation', () => {
  it('Prüfwerte: kürzeste, schnellste und kantenärmste Fahrt sind verschieden', () => {
    const best = (goal: Goal, jams = '') => names(naviView(goal, 7, jams, '').best, '');
    expect([best('km'), best('min'), best('kanten'), best('min', 'CF')]).toEqual(['ABDGH', 'ACFGH', 'ADGH', 'ABDGH']);
    expect(measures([0, 1, 3, 6, 7], [])).toEqual({ km: 29, min: 32, kanten: 4 });
    expect(measures([0, 2, 5, 6, 7], [])).toEqual({ km: 47, min: 28, kanten: 4 });
    expect(measures([0, 3, 6, 7], [])).toEqual({ km: 32, min: 35, kanten: 3 });
    expect(measures([0, 2, 5, 6, 7], parseJams('CF')).min).toBe(55);
  });
  it('findet für jedes Ziel und viele Staus das Beste', () => {
    for (let mask = 0; mask < 1 << STREETS.length; mask += 37) {
      const jams = STREETS.map((_, i) => i).filter((i) => mask & (1 << i));
      expect(parseJams(writeJams(jams))).toEqual(jams);
      for (const goal of GOALS) {
        const g = naviGraph(goal, jams);
        expect(dijkstra(g, 0).dist).toEqual(relaxAll(g, 0));
      }
    }
  });
  it('liest Wege bis zum ersten unmöglichen Schritt', () => {
    const g = naviGraph('km', []);
    expect(names(parsePath(g, 0, 'ABDX'), '')).toBe('ABD');
    expect(names(parsePath(g, 0, 'BDB'), '')).toBe('ABD');
    expect(names(parsePath(g, 0, 'H'), '')).toBe('A');
    // Nach dem Ziel ist Schluss
    expect(names(naviView('km', 3, '', 'BDG').path, '')).toBe('ABD');
  });
  it('Meldungen zum eigenen Weg', () => {
    for (const lang of LANGS) {
      const v = view(lang);
      for (const goal of GOALS) {
        const msg = (raw: string, wrong: number | null = null, jams = '') => naviMessage(v, { ...naviView(goal, 7, jams, raw), wrong, hidden: false });
        expect(msg('').tone).toBe('info');
        expect(msg('BE').tone).toBe('info');
        expect(msg('', 7).tone).toBe('no');
        expect(msg('B', 0).tone).toBe('no');
        expect(msg(names(naviView(goal, 7, '', '').best, '')).tone).toBe('ok');
        expect(msg('BEDCFGH').tone).toBe('no');
        // Sackgasse: von C aus sind A, D und F schon besucht
        expect(msg('BEDFC').tone).toBe('no');
      }
    }
    expect(naviMessage(view('de'), { ...naviView('kanten', 7, '', 'B'), wrong: null, hidden: false }).text).toContain('1 Straße.');
    expect(arrived(naviView('km', 7, '', 'DGH'))).toBe(true);
  });
});

describe('Gelände', () => {
  it('Prüfwerte', () => {
    const run = (f: keyof typeof FIELDS) => METHODS.map((m) => searchField(parseField(FIELDS[f]), m)).map((r) => [r.order.length, r.cost]);
    expect(run('sumpf')).toEqual([
      [36, 26],
      [35, 11],
      [20, 11],
    ]);
    expect(run('mauer')).toEqual([
      [38, 11],
      [38, 11],
      [19, 11],
    ]);
    expect(run('ebene')).toEqual([
      [36, 7],
      [36, 7],
      [8, 7],
    ]);
  });
  it('Dijkstra und A* finden auf Zufallsgelände immer die kleinsten Kosten', () => {
    let state = 5;
    const rand = () => (state = (state * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 60; i++) {
      const field = parseField(Array.from({ length: COLS * ROWS }, () => 'wwwggsm'[Math.floor(rand() * 7)]).join(''));
      const best = fieldCost(field);
      const runs = METHODS.map((m) => searchField(field, m));
      expect(runs[1]!.cost).toBe(best);
      expect(runs[2]!.cost).toBe(best);
      if (best === Infinity) {
        expect(runs.map((r) => r.path)).toEqual([null, null, null]);
        continue;
      }
      // Breitensuche: nie mehr Schritte als die anderen, Kosten nie kleiner
      expect(runs[0]!.path!.length).toBeLessThanOrEqual(runs[1]!.path!.length);
      expect(runs[0]!.cost).toBeGreaterThanOrEqual(best);
      expect(runs[2]!.order.length).toBeLessThanOrEqual(runs[1]!.order.length);
      for (const r of runs) {
        expect(r.path!.slice(1).reduce((s, x) => s + GROUND[field[x]!], 0)).toBe(r.cost);
        r.path!.slice(1).forEach((x, k) => expect(fieldNeighbours(r.path![k]!)).toContain(x));
      }
    }
  });
  it('liest Gelände: Unbekanntes wird Weg, Start und Ziel sind frei', () => {
    const f = parseField('m'.repeat(60));
    expect(f).toHaveLength(42);
    expect([f[FIELD_START], f[FIELD_GOAL], f[0]]).toEqual(['w', 'w', 'm']);
    expect(parseField('zz')[0]).toBe('w');
    expect(['w', 'g', 's', 'm'].map((x) => nextGround(x as Ground))).toEqual(['g', 's', 'm', 'w']);
    for (const lang of LANGS) {
      const msg = (raw: string, m: (typeof METHODS)[number], step: number) => fieldMessage(view(lang), { ...fieldView(raw, m, step), hidden: false });
      expect(msg('m'.repeat(42), 'dijkstra', 99).tone).toBe('no');
      for (const m of METHODS) expect(['ok', 'no']).toContain(msg(FIELDS.sumpf, m, 99).tone);
      for (const m of METHODS) for (const step of [0, 1, 7]) expect(msg(FIELDS.sumpf, m, step).tone).toBe('info');
    }
  });
});

describe('Negative Kanten', () => {
  it('ab −3 ist das Ergebnis falsch, mit und ohne Zuschlag', () => {
    for (let w = -6; w <= 4; w++) {
      const real = relaxAll(negativeGraph(w), 0)[3]!;
      for (const plus of [false, true]) {
        const r = negativeResult(w, plus);
        expect(r.bestSum).toBe(real);
        expect(r.sum).toBe(5);
        expect(r.ok).toBe(w >= -2);
      }
      expect(Math.min(...negativeGraph(w, surcharge(w)).edges.map((e) => e.w))).toBeGreaterThanOrEqual(0);
    }
    expect(neighbours(negativeGraph(-4), 1)).toEqual([3]);
    expect(edgeBetween(negativeGraph(-4), 1, 2)).toBe(-1);
  });
  it('Meldungen passen zur Vorhersage', () => {
    for (const lang of LANGS)
      for (let w = -6; w <= 4; w++)
        for (const plus of [false, true]) {
          const msg = (guess: '' | 'j' | 'n') => limitsMessage(view(lang), { w, plus, guess, hidden: false });
          expect(msg('').tone).toBe('info');
          expect(msg('j').tone).toBe(w >= -2 ? 'ok' : 'no');
          expect(msg('n').tone).toBe(w >= -2 ? 'no' : 'ok');
        }
  });
});

describe('Meldungen zu Tabelle und Weg', () => {
  it('jeder Schritt und jeder falsche Versuch hat einen vollständigen Text', () => {
    for (const lang of LANGS)
      for (const seed of [1, 2, 9]) {
        const n = tableView(seed, 0).steps.length;
        for (let step = 0; step <= n; step++) {
          const s = tableView(seed, step);
          const next = s.steps[step];
          expect(tableMessage(view(lang), { ...s, wrong: null, hidden: false }).tone).toBe(next ? 'info' : 'ok');
          if (!next) continue;
          const tries = next.act === 'relax' ? [next.better ? ('keep' as const) : ('take' as const)] : s.table.dist.map((_, k) => k).filter((k) => k !== next.node);
          for (const wrong of tries) expect(tableMessage(view(lang), { ...s, wrong, hidden: false }).tone).toBe('no');
        }
        expect(tableView(seed, 99).step).toBe(n);
      }
    expect(tableAt(netGraph(1), 0, dijkstraSteps(netGraph(1), 0), 0)).toEqual(freshTable(netGraph(1), 0));
  });
  it('Rückweg: nur der eingetragene Vorgänger zählt', () => {
    expect(names(backView(1, 7, 'GDCA').trail, '')).toBe('HGDCA');
    expect(names(backView(1, 7, 'GFC').trail, '')).toBe('HG');
    for (const lang of LANGS) {
      const msg = (raw: string, wrong: number | null = null) => backMessage(view(lang), { ...backView(1, 7, raw), wrong, hidden: false });
      expect(msg('GDCA').text).toContain('4 + 1 + 11 + 2 = 18');
      expect([msg('').tone, msg('G').tone, msg('G', 6).tone, msg('G', 0).tone, msg('G', 4).tone]).toEqual(['info', 'info', 'no', 'no', 'no']);
      expect(backMessage(view(lang), { ...backView(1, 7, ''), wrong: null, hidden: true }).tone).toBe('info');
    }
  });
});

describe('Aufgaben', () => {
  const ALL = Array.from({ length: TASK_COUNT * 25 }, (_, i) => makeTask(i + 1));
  it('sind reproduzierbar, eindeutig und in beiden Sprachen vollständig', () => {
    for (const t of ALL) {
      expect(makeTask(t.n)).toEqual(t);
      expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
      for (const lang of LANGS) {
        for (const s of [t.question[lang], t.solution[lang]]) expect(s).not.toMatch(/undefined|NaN|Infinity|∞|\{|--/);
        if (!t.options) continue;
        const texts = t.options.map((o) => o[lang]);
        expect(new Set(texts).size, `Aufgabe ${t.n}: ${texts.join(' | ')}`).toBe(texts.length);
        expect(texts).toHaveLength(4);
      }
      expect(checkTask(t, String(t.options ? t.answer + 1 : t.answer))).toBe('ok');
      if (!t.options) expect(t.answer).toBeGreaterThan(0);
      expect(checkTask(t, String(t.options ? ((t.answer + 1) % 4) + 1 : t.answer + 1))).toBe('wrong');
      for (const bad of ['', 'x', '-1', '1,5']) expect(checkTask(t, bad)).toBe('invalid');
    }
    expect(checkTask(ALL[2]!, '5')).toBe('invalid');
  });
  it('Lösungen sind unabhängig nachgerechnet', () => {
    for (const t of ALL) {
      const right = t.options?.[t.answer]?.de ?? '';
      const nums = [...t.question.de.matchAll(/\d+/g)].map((m) => Number(m[0]));
      if (t.kind === 1) {
        const p = /Weg (\S+)\?/.exec(t.question.de)![1]!.split('–').map(indexOf);
        p.slice(1).forEach((k, i) => expect(edgeBetween(t.graph!, p[i]!, k)).toBeGreaterThanOrEqual(0));
        expect(t.answer).toBe(pathSum(t.graph!, p));
      }
      if (t.kind === 2) {
        const k = indexOf(/nach (\w)\?/.exec(t.question.de)![1]!);
        expect(t.answer).toBe(relaxAll(t.graph!, 0)[k]);
        // Der Weg mit den wenigsten Kanten wäre die falsche Antwort
        expect(pathSum(t.graph!, fewest(t.graph!, k))).toBeGreaterThan(t.answer);
      }
      if (t.kind === 3) {
        const open = t.table!.dist.filter((_, k) => !t.table!.done[k]);
        expect(t.table!.dist[indexOf(right)]).toBe(Math.min(...open));
        expect(t.table!.done[indexOf(right)]).toBe(false);
      }
      if (t.kind === 4) {
        const p = right.split('–').map(indexOf);
        for (let i = p.length - 1; i > 0; i--) expect(t.table!.prev[p[i]!]).toBe(p[i - 1]);
        expect(p[0]).toBe(0);
      }
      if (t.kind === 5) {
        const [d, w, old] = nums as [number, number, number];
        expect(right).toBe(d + w < old ? `${d + w} und Vorgänger K eintragen` : `${old} stehen lassen`);
      }
      if (t.kind === 7) {
        const d = relaxAll(t.graph!, 0);
        expect(right).toBe(
          d
            .map((_, k) => k)
            .sort((a, b) => d[a]! - d[b]!)
            .map(letter)
            .join(', '),
        );
      }
      if (t.kind === 8) {
        // Bester Weg, der unterwegs nur fertige Knoten benutzt
        const done = /\(([A-H, ]+)\)/.exec(t.question.de)![1]!.split(', ').map(indexOf);
        const k = indexOf(/bei (\w)\?/.exec(t.question.de)![1]!);
        const g = t.graph!;
        const sub: Graph = { ...g, edges: g.edges.filter((e) => (done.includes(e.a) || e.a === k) && (done.includes(e.b) || e.b === k)) };
        expect(t.answer).toBe(relaxAll(sub, 0)[k]);
        expect(t.answer).toBeGreaterThan(relaxAll(g, 0)[k]!);
      }
      if (t.kind === 9) {
        const best = relaxAll(t.graph!, 0)[3]!;
        expect(right).toBe(best < 5 ? `5, möglich wäre ${distText(best)}` : '5, und das stimmt');
      }
      if (t.kind === 10) {
        const [, e1, s1, , e2, s2, plus] = nums as [number, number, number, number, number, number, number];
        const [a, b] = [s1 + e1 * plus, s2 + e2 * plus];
        expect(a).not.toBe(b);
        expect(right).toBe(a < b ? `Weg 1 (${a} gegen ${b})` : `Weg 2 (${b} gegen ${a})`);
        expect(s2).toBeLessThan(s1);
      }
      if (t.kind === 11) expect(t.answer).toBe(nums[0]! ** 2);
      if (t.kind === 12)
        for (const lang of LANGS) {
          const run = runSource(t.code![lang]);
          expect(run.error).toBeNull();
          expect(run.output.join('').trim()).toBe(right);
        }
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

describe('Prüfpunkt: „Weg ablesen“ verdeckt', () => {
  const count = (hidden: boolean, goal: number) => {
    const f = fakeCanvas();
    drawBack(f.v, { x: 0, y: 0, w: 760, h: 420 }, { ...backView(1, goal, ''), wrong: null, hidden });
    // Kästchen des Wegs sind 30 hoch
    return f.rects.filter((a) => a[3] === 30).length;
  };
  it('verrät die Weglänge nicht durch die Zahl der Kästchen', () => {
    for (const goal of [4, 5, 6, 7]) expect(count(true, goal)).toBe(1);
    // Gegenprobe: offen ist der Weg am Anfang ein Kästchen, erst am Ende vollständig
    expect(count(false, 7)).toBe(1);
  });
});
