import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { edgeName } from './draw-graph';
import {
  costGraph,
  filledCells,
  fullSearch,
  indexOf,
  letter,
  matrix,
  matrixGraph,
  modelGraph,
  moveTo,
  solveTour,
  spanningTree,
  START_EDGES,
  toggleEdge,
  total,
  tourDone,
  writeEdges,
  type FigureId,
  type Kind,
  type MapId,
  type SearchKind,
  type TourKind,
  type TreeKind,
} from './graph';
import { PRESETS } from './presets';
import { drawMatrixScene, drawn, matrixMessage, missing, type Direction, type MatrixView } from './scene-matrix';
import { drawModel, modelMessage, type ModelView } from './scene-model';
import { drawQuiz } from './scene-quiz';
import { drawSearch, searchMessage, searchView, type SearchView } from './scene-search';
import { drawTour, tourMessage, tourView, type TourView } from './scene-tour';
import { drawTreeScene, treeMessage, treeView, type TreeView } from './scene-tree';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['modell', 'matrix', 'suche', 'spannbaum', 'wege', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

/** Dauer eines Schritts beim Abspielen (Sekunden). */
const STEP_TIME = 1.2;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const whole = (raw: unknown, fallback: number): number => (/^\d+$/.test(String(raw)) ? Number(raw) : fallback);
const same = (s: string) => L(s, s);

/**
 * Graphen: modellieren, Matrix und Liste, Breiten- und Tiefensuche,
 * minimaler Spannbaum, Euler- und Hamiltonwege.
 */
export default defineSimulation({
  id: 'graphen',
  animated: true,
  animatedIf: is('suche', 'spannbaum'),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'modell', label: L('Modellieren', 'Modelling') },
        { value: 'matrix', label: L('Matrix und Liste', 'Matrix and list') },
        { value: 'suche', label: L('Durchsuchen', 'Searching') },
        { value: 'spannbaum', label: L('Spannbaum', 'Spanning tree') },
        { value: 'wege', label: L('Euler und Hamilton', 'Euler and Hamilton') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'modell',
    },
    // Modellieren
    {
      key: 'mk',
      type: 'choice',
      label: L('Situation', 'Situation'),
      options: [
        { value: 'freunde', label: L('Freundschaft', 'friendship') },
        { value: 'folgen', label: L('„folgt“', '“follows”') },
        { value: 'strassen', label: L('Straßen', 'roads') },
      ],
      default: 'freunde',
      visibleIf: is('modell'),
    },
    { key: 'mg', type: 'number', label: L('Länge der nächsten Straße (km)', 'Length of the next road (km)'), min: 1, max: 20, step: 1, default: 5, visibleIf: (v) => v.mode === 'modell' && v.mk === 'strassen' },
    { key: 'me', type: 'text', label: L('Kanten', 'Edges'), default: START_EDGES.freunde, maxLength: 160, control: false },
    // Matrix und Liste
    {
      key: 'mr',
      type: 'choice',
      label: L('Gegeben ist', 'Given is'),
      options: [
        { value: 'matrix', label: L('der Graph', 'the graph') },
        { value: 'graph', label: L('die Matrix', 'the matrix') },
      ],
      default: 'matrix',
      visibleIf: is('matrix'),
    },
    { key: 'md', type: 'boolean', label: L('gerichtet (Pfeile)', 'directed (arrows)'), default: false, visibleIf: is('matrix') },
    { key: 'mz', type: 'number', label: L('Graph Nr.', 'Graph no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('matrix') },
    { key: 'mf', type: 'text', label: L('Eingetragen', 'Filled in'), default: '', maxLength: 90, control: false },
    // Durchsuchen
    {
      key: 'sa',
      type: 'choice',
      label: L('Verfahren', 'Method'),
      options: [
        { value: 'breite', label: L('BFS', 'BFS') },
        { value: 'tiefe', label: L('DFS', 'DFS') },
      ],
      default: 'breite',
      visibleIf: is('suche'),
    },
    {
      key: 'sg',
      type: 'choice',
      label: L('Graph', 'Graph'),
      options: [
        { value: 'netz', label: L('Netz', 'network') },
        { value: 'labyrinth', label: L('Labyrinth', 'maze') },
        { value: 'teile', label: L('zwei Teile', 'two parts') },
      ],
      default: 'netz',
      visibleIf: is('suche'),
    },
    {
      key: 'sv',
      type: 'choice',
      label: L('Start', 'Start'),
      options: [
        { value: 'A', label: same('A') },
        { value: 'B', label: same('B') },
        { value: 'C', label: same('C') },
        { value: 'D', label: same('D') },
        { value: 'E', label: same('E') },
        { value: 'F', label: same('F') },
        { value: 'G', label: same('G') },
        { value: 'H', label: same('H') },
      ],
      default: 'A',
      visibleIf: is('suche'),
    },
    { key: 'ss', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 2, control: false },
    // Spannbaum
    {
      key: 'pa',
      type: 'choice',
      label: L('Verfahren', 'Method'),
      options: [
        { value: 'kruskal', label: L('Kruskal', 'Kruskal') },
        { value: 'prim', label: L('Prim', 'Prim') },
      ],
      default: 'kruskal',
      visibleIf: is('spannbaum'),
    },
    { key: 'pz', type: 'number', label: L('Netz Nr.', 'Network no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('spannbaum') },
    { key: 'ps', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 2, control: false },
    // Euler und Hamilton
    {
      key: 'wa',
      type: 'choice',
      label: L('Gesucht', 'Wanted'),
      options: [
        { value: 'euler', label: L('Eulerweg', 'Euler path') },
        { value: 'hamilton', label: L('Hamiltonweg', 'Hamiltonian path') },
      ],
      default: 'euler',
      visibleIf: is('wege'),
    },
    {
      key: 'wg',
      type: 'choice',
      label: L('Figur', 'Figure'),
      options: [
        { value: 'haus', label: L('Haus', 'house') },
        { value: 'bruecken', label: L('sieben Brücken', 'seven bridges') },
        { value: 'windrad', label: L('Windrad', 'pinwheel') },
      ],
      default: 'haus',
      visibleIf: is('wege'),
    },
    { key: 'wp', type: 'text', label: L('Weg', 'Path'), default: '', maxLength: 12, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: (v) => !is('ueben', 'modell')(v) },
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: (v) => !is('ueben')(v) },
    { id: 'empty', label: L('Alle Kanten löschen', 'Delete all edges'), visibleIf: is('modell') },
    { id: 'fresh', label: L('Neuer Graph', 'New graph'), visibleIf: is('matrix', 'spannbaum') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      modell: L('Zwei Knoten antippen zieht oder löscht eine Kante. Beobachte Matrix und Liste.', 'Tapping two nodes draws or deletes an edge. Watch matrix and list.'),
      matrix: L('Zeile = Start, Spalte = Ziel. Falsche Felder werden erklärt.', 'Row = start, column = target. Wrong cells are explained.'),
      suche: L('Entscheide selbst, welcher Knoten entdeckt wird und wann einer fertig ist. „Abspielen“ zeigt den Ablauf.', 'Decide yourself which node is discovered and when one is finished. “Play” shows the run.'),
      spannbaum: L('Tippe auf die Zahl an der Kante, die das Verfahren als Nächstes nimmt.', 'Tap the number on the edge that the method takes next.'),
      wege: L('Tippe die Knoten der Reihe nach an. Bist du sicher, dass es nicht geht, tippe auf „geht nicht“.', 'Tap the nodes one after the other. If you are sure it cannot be done, tap “impossible”.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.modell;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Idee', 'Idea') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let time = 0;
    /** Letzter falscher Versuch (Kennung der Tippfläche); steht nicht im Link. */
    let miss: string | null = null;
    /** Zuerst angetippter Knoten beim Verbinden. */
    let picked: number | null = null;
    let last: ModelView['last'] = null;
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const missNo = () => (miss === null ? null : Number(miss.slice(2)));

    const modelView = (): ModelView => ({ kind: p.mk as Kind, graph: modelGraph(p.mk as Kind, String(p.me)), pick: picked, last, hidden: false });
    const matrixView = (): MatrixView => {
      const graph = matrixGraph(Number(p.mz), p.md === true);
      const wrong = miss === null ? null : ([Number(miss[2]), Number(miss[3])] as [number, number]);
      return { graph, dir: p.mr as Direction, cells: veiled() ? [] : filledCells(graph, String(p.mf)), pick: picked, wrong, hidden: veiled() };
    };
    const lookView = (): SearchView => ({ ...searchView(p.sg as MapId, p.sa as SearchKind, indexOf(String(p.sv)), veiled() ? 0 : whole(p.ss, 0)), wrong: miss === 'd-done' ? 'done' : missNo(), hidden: veiled() });
    const spanView = (): TreeView => ({ ...treeView(Number(p.pz), p.pa as TreeKind, veiled() ? 0 : whole(p.ps, 0)), wrong: missNo(), hidden: veiled() });
    const pathView = (): TourView => ({ ...tourView(p.wg as FigureId, p.wa as TourKind, veiled() ? '' : String(p.wp)), wrong: miss === 'x-never' ? 'never' : missNo(), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'modell':
          return modelMessage(tv, modelView()).text;
        case 'matrix':
          return matrixMessage(tv, matrixView()).text;
        case 'suche':
          return searchMessage(tv, lookView()).text;
        case 'spannbaum':
          return treeMessage(tv, spanView()).text;
        case 'wege':
          return tourMessage(tv, pathView()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tapModel(k: number): void {
      const from = picked;
      picked = from === k || from !== null ? null : k;
      last = null;
      if (from === null || from === k) return;
      const s = modelView();
      const edges = toggleEdge(s.graph, from, k, Number(p.mg));
      ctx.set({ me: writeEdges(edges, s.graph.weighted) });
      last = { a: from, b: k, on: edges.length > s.graph.edges.length };
    }
    const enter = (s: MatrixView, a: number, b: number) => ctx.set({ mf: [...s.cells, [a, b] as const].map(([x, y]) => letter(x) + letter(y)).join(' ') });
    function tapMatrix(id: string): void {
      const s = matrixView();
      const m = matrix(s.graph);
      if (id[0] === 'c') {
        const [a, b] = [Number(id[2]), Number(id[3])];
        if (m[a]![b]) enter(s, a, b);
        else miss = id;
        return;
      }
      const k = Number(id.slice(2));
      const from = picked;
      picked = from === null ? k : null;
      if (from === null || from === k) return;
      if (!m[from]![k]) miss = `v-${from}${k}`;
      else if (!drawn(s, from, k)) enter(s, from, k);
    }
    function tapSearch(id: string): void {
      const s = lookView();
      const next = s.steps[s.step];
      if (!next) return;
      const right = next.act === 'done' ? id === 'd-done' : id === `n-${next.node}`;
      if (right) ctx.set({ ss: String(s.step + 1) });
      else miss = id;
    }
    function tapTree(id: string): void {
      const s = spanView();
      if (s.plan[s.step] === Number(id.slice(2))) ctx.set({ ps: String(s.step + 1) });
      else miss = id;
    }
    function tapTour(id: string): void {
      const s = pathView();
      if (id === 'x-never') {
        if (s.possible) miss = id;
        else ctx.set({ wp: 'x' });
        return;
      }
      const k = Number(id.slice(2));
      const free = !s.tour.nodes.length || 'edge' in moveTo(s.graph, s.tour, s.kind, k);
      if (free) ctx.set({ wp: [...s.tour.nodes, k].map(letter).join('') });
      else miss = id;
    }
    function tap(id: string): void {
      const m = mode();
      miss = null;
      halt();
      if (m === 'modell') tapModel(Number(id.slice(2)));
      else if (m === 'matrix') tapMatrix(id);
      else if (m === 'suche') tapSearch(id);
      else if (m === 'spannbaum') tapTree(id);
      else if (m === 'wege') tapTour(id);
      else if (id.startsWith('opt')) {
        // Nach der richtigen Antwort bleibt die Auswahl stehen
        if (qVerdict !== 'ok') ctx.set({ qa: id.slice(3) });
      }
      if (m !== 'ueben') ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      // Bei überlappenden Tippflächen zählt die nächste Mitte
      hit: (px, py) => {
        const inside = hits.filter(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
        const dist = ({ r }: { r: Rect }) => Math.hypot(px - r.x - r.w / 2, py - r.y - r.h / 2);
        return inside.sort((a, b) => dist(a) - dist(b))[0]?.id ?? null;
      },
      onTap: tap,
    });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa), lang);
      const done = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid' || done) return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }

    /* ---------------- Anzeige ---------------- */
    /** Ergebnis je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const veil = veiled();
      switch (mode()) {
        case 'matrix': {
          const s = matrixView();
          if (!veil && missing(s)) return null;
          if (s.dir === 'graph') return tr('rMatrixGraph', { a: s.graph.edges.map((e) => edgeName(s.graph, e)).join(', ') });
          const rows = matrix(s.graph).map((r, i) => `${letter(i)} ${r.reduce((x, y) => x + y, 0)}`);
          return tr('rMatrix', { a: rows.join(', ') });
        }
        case 'suche': {
          const s = lookView();
          if (!veil && s.step < s.steps.length) return null;
          return tr('rSuche', { a: fullSearch(s.graph, s.start, s.kind).order.map(letter).join(', ') });
        }
        case 'spannbaum': {
          const s = spanView();
          if (!veil && s.step < s.plan.length) return null;
          const plan = spanningTree(s.graph, s.kind);
          return tr('rSpannbaum', { a: plan.map((i) => edgeName(s.graph, s.graph.edges[i]!)).join(', '), s: total(s.graph, plan) });
        }
        case 'wege': {
          const s = pathView();
          if (!veil && !s.claim && !tourDone(s.graph, s.tour, s.kind)) return null;
          if (!s.possible) return tr('rNie');
          return veil ? tr('rWeg', { a: solveTour(s.graph, s.kind)!.nodes.map(letter).join(' ') }) : s.tour.nodes.map(letter).join(' ');
        }
        default:
          return null;
      }
    }
    const cap = (m: Mode) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      // Die Idee würde bei verdeckten Aufgaben oft schon die Antwort verraten
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`k${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      time = 0;
    }
    function back(m: Mode): void {
      if (m === 'matrix')
        ctx.set({
          mf: matrixView()
            .cells.slice(0, -1)
            .map(([a, b]) => letter(a) + letter(b))
            .join(' '),
        });
      else if (m === 'suche') ctx.set({ ss: String(Math.max(0, lookView().step - 1)) });
      else if (m === 'spannbaum') ctx.set({ ps: String(Math.max(0, spanView().step - 1)) });
      else if (m === 'wege') ctx.set({ wp: pathView().tour.nodes.slice(0, -1).map(letter).join('') });
    }
    function again(m: Mode): void {
      picked = null;
      last = null;
      if (m === 'modell') ctx.set({ me: START_EDGES[p.mk as Kind] });
      else if (m === 'matrix') ctx.set({ mf: '' });
      else if (m === 'suche') ctx.set({ ss: '0' });
      else if (m === 'spannbaum') ctx.set({ ps: '0' });
      else if (m === 'wege') ctx.set({ wp: '' });
    }
    /** Ein Schritt weiter beim Abspielen; `false`, wenn nichts mehr kommt. */
    function forward(): boolean {
      if (veiled()) return false;
      miss = null;
      if (mode() === 'suche') {
        const s = lookView();
        if (s.step >= s.steps.length) return false;
        ctx.set({ ss: String(s.step + 1) });
      } else {
        const s = spanView();
        if (s.step >= s.plan.length) return false;
        ctx.set({ ps: String(s.step + 1) });
      }
      return true;
    }
    const cycle = (x: unknown) => (Number(x) % 99) + 1;

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        miss = null;
        if (first || any('mode', 'mk', 'mr', 'md', 'mz')) {
          picked = null;
          last = null;
        }
        if (source === 'input') {
          if (changed.has('mk') && !changed.has('me')) ctx.set({ me: START_EDGES[p.mk as Kind] });
          if (any('mr', 'md', 'mz') && !changed.has('mf')) ctx.set({ mf: '' });
          if (any('sg', 'sa', 'sv') && !changed.has('ss')) ctx.set({ ss: '0' });
          if (any('pa', 'pz') && !changed.has('ps')) ctx.set({ ps: '0' });
          if (any('wa', 'wg') && !changed.has('wp')) ctx.set({ wp: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || any('mode', 'sg', 'sa', 'sv', 'pa', 'pz')) halt();
        if (first || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        const m = mode();
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else {
          halt();
          // Nach einem falschen Versuch nimmt „Zurück“ nur die Meldung weg
          const cleared = miss !== null || (picked !== null && m === 'matrix');
          miss = null;
          if (id !== 'again') picked = null;
          if (id === 'back' && !cleared) back(m);
          else if (id === 'again') again(m);
          else if (id === 'empty') {
            last = null;
            ctx.set({ me: '' });
          } else if (id === 'fresh') ctx.set(m === 'matrix' ? { mz: cycle(p.mz), mf: '' } : { pz: cycle(p.pz), ps: '0' });
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        if (!['suche', 'spannbaum'].includes(mode())) {
          ctx.clock.pause();
          return;
        }
        time += Math.min(dt, 0.2);
        if (time < STEP_TIME) return;
        time -= STEP_TIME;
        if (!forward()) halt();
        ctx.announce(message());
        refresh();
      },
      resetTime() {
        time = 0;
        miss = null;
        again(mode());
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          still: prefersReducedMotion(),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'modell') drawModel(v, r, modelView());
        else if (m === 'matrix') drawMatrixScene(v, r, matrixView());
        else if (m === 'suche') drawSearch(v, r, lookView());
        else if (m === 'spannbaum') drawTreeScene(v, r, spanView());
        else if (m === 'wege') drawTour(v, r, pathView());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
