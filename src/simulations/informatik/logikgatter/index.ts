import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import {
  circuitFromTerms,
  CircuitEditor,
  decodeCircuit,
  dnf,
  encodeCircuit,
  evalOrder,
  evaluate,
  fitsGrid,
  gateCount,
  gateValue,
  inputsOf,
  isGate,
  MAX_NODES,
  minimize,
  nodeName,
  termGateCount,
  termsText,
  type Circuit,
  type Signal,
  type SymbolStyle,
} from '../../../sim-core/info';
import { inside, type View } from './common';
import { formulaOf, gateCalc, gateInfo, GATES, goalById, GOALS, judge, NAND_GOALS, NAND_PARTS, nandGoal, parseTable, starter, tableCode, type Verdict } from './model';
import { gateTable } from '../../../sim-core/info';
import { PRESETS } from './presets';
import { drawBuild, verdictText, type BuildState } from './scene-build';
import { drawGateView } from './scene-gate';
import { drawQuiz } from './scene-quiz';
import { drawTableView } from './scene-table';
import { STRINGS } from './strings';
import { checkTask, makeTask, type GateTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'gatter' | 'bauen' | 'tafel' | 'nand' | 'ueben';

/** Sekunden je Gatter bei „Schritt für Schritt“. */
const STEP_TIME = 1.1;
const SWITCHES = ['a', 'b', 'c', 'd'] as const;

const editing = (v: Record<string, unknown>) => v.mode === 'bauen' || v.mode === 'nand';

/**
 * Logikgatter und Schaltnetze: Grundgatter mit Stromkreis und
 * Wahrheitstafel, Schaltungen bauen, von der Tafel zur Schaltung (Normalform,
 * KV-Diagramm), Schaltungen nur aus NAND.
 */
export default defineSimulation({
  id: 'logikgatter',
  animated: true,
  animatedIf: (v) => editing(v),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'gatter', label: L('Ein Gatter', 'One gate') },
        { value: 'bauen', label: L('Schaltung bauen', 'Build a circuit') },
        { value: 'tafel', label: L('Von der Tafel zur Schaltung', 'From table to circuit') },
        { value: 'nand', label: L('Alles aus NAND', 'Everything from NAND') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'gatter',
    },
    {
      key: 'gt',
      type: 'choice',
      label: L('Gatter', 'Gate'),
      options: GATES.map((g) => ({ value: g.type, label: g.name })),
      default: 'and',
      display: 'menu',
      visibleIf: (v) => v.mode === 'gatter',
    },
    {
      key: 'zl',
      type: 'choice',
      label: L('Auftrag', 'Task'),
      options: GOALS.map((g) => ({ value: g.id, label: g.title })),
      default: 'lueften',
      display: 'menu',
      help: L('Ein neuer Auftrag beginnt mit einer leeren Fläche.', 'A new task starts with an empty board.'),
      visibleIf: (v) => v.mode === 'bauen',
    },
    {
      key: 'nz',
      type: 'choice',
      label: L('Nachbauen', 'Rebuild'),
      options: NAND_GOALS.map((g) => ({ value: g.id, label: gateInfo(g.id).name })),
      default: 'not',
      display: 'menu',
      visibleIf: (v) => v.mode === 'nand',
    },
    {
      key: 'n',
      type: 'choice',
      label: L('Zahl der Eingänge', 'Number of inputs'),
      options: ['2', '3', '4'].map((x) => ({ value: x, label: L(x, x) })),
      default: '3',
      visibleIf: (v) => v.mode === 'tafel',
    },
    {
      key: 'vf',
      type: 'choice',
      label: L('Formel', 'Formula'),
      options: [
        { value: 'dnf', label: L('Normalform', 'Normal form') },
        { value: 'kurz', label: L('vereinfacht', 'simplified') },
      ],
      default: 'dnf',
      visibleIf: (v) => v.mode === 'tafel',
    },
    { key: 'a', type: 'boolean', label: L('Schalter A', 'Switch A'), default: false, visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'b', type: 'boolean', label: L('Schalter B', 'Switch B'), default: false, visibleIf: (v) => v.mode !== 'ueben' && !(v.mode === 'gatter' && v.gt === 'not') && !(v.mode === 'nand' && v.nz === 'not') },
    {
      key: 'c',
      type: 'boolean',
      label: L('Schalter C', 'Switch C'),
      default: false,
      visibleIf: (v) => (v.mode === 'bauen' && (goalById(String(v.zl)).table?.length ?? 16) > 4) || (v.mode === 'tafel' && v.n !== '2'),
    },
    { key: 'd', type: 'boolean', label: L('Schalter D', 'Switch D'), default: false, visibleIf: (v) => (v.mode === 'bauen' && v.zl === 'frei') || (v.mode === 'tafel' && v.n === '4') },
    {
      key: 'sy',
      type: 'choice',
      label: L('Schaltzeichen', 'Symbols'),
      options: [
        { value: 'iec', label: L('Rechtecke (IEC)', 'Rectangles (IEC)') },
        { value: 'us', label: L('amerikanisch', 'American') },
      ],
      default: 'iec',
    },
    { key: 'f', type: 'text', label: L('Ergebnisspalte', 'Result column'), default: '00010111', maxLength: 16, control: false },
    { key: 'cb', type: 'text', label: L('Schaltung (Bauen)', 'Circuit (build)'), default: '', maxLength: 220, control: false },
    { key: 'cn', type: 'text', label: L('Schaltung (NAND)', 'Circuit (NAND)'), default: '', maxLength: 220, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'steps', label: L('Signal Schritt für Schritt', 'Signal step by step'), primary: true, visibleIf: editing },
    { id: 'undo', label: L('Rückgängig', 'Undo'), visibleIf: editing },
    { id: 'clear', label: L('Neu beginnen', 'Start again'), visibleIf: editing },
    { id: 'solve', label: L('Lösung zeigen', 'Show solution'), visibleIf: (v) => v.mode === 'nand' || (v.mode === 'bauen' && v.zl !== 'frei') },
    { id: 'edit', label: L('Schaltung im Editor öffnen', 'Open circuit in the editor'), primary: true, visibleIf: (v) => v.mode === 'tafel' },
    { id: 'zero', label: L('Alle Ergebnisse auf 0', 'Set all results to 0'), visibleIf: (v) => v.mode === 'tafel' },
    { id: 'flip', label: L('0 und 1 vertauschen', 'Swap 0 and 1'), visibleIf: (v) => v.mode === 'tafel' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'gatter'
      ? L('Schalter A und B antippen. Lampe, Tafel und Stromkreis reagieren sofort.', 'Tap switches A and B. Lamp, table and circuit react at once.')
      : v.mode === 'tafel'
        ? L('In der Spalte X festlegen, wann die Lampe leuchten soll. Formel und Schaltung entstehen von selbst.', 'Set in column X when the lamp should be on. Formula and circuit appear by themselves.')
        : v.mode === 'ueben'
          ? L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.')
          : L(
              'Bauteil antippen, dann Leitungen ziehen: vom Ausgang rechts zum Eingang links. Belegten Eingang antippen löst die Leitung.',
              'Tap a part, then drag wires: from the output on the right to an input on the left. Tapping a used input removes its wire.',
            ),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'lamp', label: L('Lampe X', 'Lamp X') },
    { key: 'formula', label: L('Formel', 'Formula'), spoiler: true },
    { key: 'gates', label: L('Gatter', 'Gates'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const style = () => (p.sy === 'us' ? 'us' : 'iec') as SymbolStyle;
    const inputs = () => SWITCHES.map((k) => (p[k] ? 1 : 0) as 0 | 1);
    const isEditor = () => editing(p);

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let circuit: Circuit = starter(2);
    let history: string[] = [];
    let note = '';
    /** Schritt für Schritt: Reihenfolge der Bauteile und Zahl der fertigen. */
    let steps: { order: number[]; done: number; t: number } | null = null;

    // Üben
    let task: GateTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /* ---------------- Schaltung ---------------- */
    const codeKey = () => (mode() === 'nand' ? 'cn' : 'cb');
    const want = (): (0 | 1)[] | null => (mode() === 'nand' ? (gateTable(nandGoal(String(p.nz)).id) as (0 | 1)[]) : goalById(String(p.zl)).table);
    const palette = () => (mode() === 'nand' ? NAND_PARTS : goalById(String(p.zl)).palette);
    function startCircuit(): Circuit {
      const t = want();
      return starter(t ? Math.round(Math.log2(t.length)) : 2);
    }
    function loadCircuit(): void {
      const code = String(p[codeKey()]);
      circuit = (code ? decodeCircuit(code) : null) ?? startCircuit();
      steps = null;
      editor.reset();
    }
    function store(c: Circuit, keep = true): void {
      if (keep) {
        history.push(encodeCircuit(circuit));
        if (history.length > 60) history.shift();
      }
      circuit = c;
      steps = null;
      note = '';
      ctx.clock.pause();
      ctx.set({ [codeKey()]: encodeCircuit(c) } as Partial<typeof p>);
      refresh();
    }
    const editor: CircuitEditor = new CircuitEditor({
      lang: ctx.lang,
      onChange: (c) => {
        const before = verdict().kind;
        store(c);
        const now = verdict();
        if (now.kind === 'ok' && before !== 'ok') ctx.announce(verdictText({ tr, lang: ctx.lang }, now, gateCount(circuit)).text);
      },
      onToggle: (k) => toggle(k),
      requestRender: () => ctx.requestRender(),
      announce: (t) => ctx.announce(t),
    });
    const verdict = (): Verdict => judge(circuit, want(), palette());
    function toggle(k: number): void {
      const key = SWITCHES[k];
      if (!key) return;
      ctx.set({ [key]: !p[key] } as Partial<typeof p>);
      steps = null;
      ctx.clock.pause();
      refresh();
    }

    /* ---------------- Schritt für Schritt ---------------- */
    /** Signale, soweit sie schon angekommen sind. */
    function stepValues(): Signal[] | null {
      if (!steps) return null;
      const all = evaluate(circuit, inputs());
      const ready = new Set(steps.order.slice(0, steps.done));
      return circuit.nodes.map((n, i) => (n.type === 'in' || ready.has(i) ? all[i]! : null));
    }
    function stepText(): string | null {
      if (!steps || !steps.done) return null;
      if (steps.done >= steps.order.length) return tr('stepDone');
      const i = steps.order[steps.done - 1]!;
      const n = circuit.nodes[i]!;
      const all = evaluate(circuit, inputs());
      const name = n.type === 'out' ? nodeName(circuit, i) : gateInfo(n.type).name[ctx.lang];
      const calc = isGate(n.type)
        ? gateCalc(
            n.type,
            n.src.map((x) => (x === null ? null : all[x]!)),
            all[i]!,
          )
        : `${name} = ${all[i] ?? '?'}`;
      return tr('stepNow', { k: steps.done, n: steps.order.length, t: isGate(n.type) ? `${name}: ${calc}` : calc });
    }

    /* ---------------- Tafel ---------------- */
    const tableN = () => Number(p.n) || 3;
    const table = () => parseTable(String(p.f), tableN());
    const terms = () => (p.vf === 'kurz' ? minimize(table()) : dnf(table()));

    /* ---------------- Zeiger ---------------- */
    const edPtr = editor.pointer(isEditor, (c) => surface.setCursor(c));
    surface.addTarget(edPtr);

    function setRow(k: number): void {
      const n = mode() === 'gatter' ? (gateInfo(String(p.gt)).b ? 2 : 1) : mode() === 'tafel' ? tableN() : inputsOf(circuit).length;
      const next: Record<string, boolean> = {};
      for (let i = 0; i < n; i++) next[SWITCHES[i]!] = ((k >> (n - 1 - i)) & 1) === 1;
      ctx.set(next as Partial<typeof p>);
      steps = null;
      ctx.clock.pause();
    }
    function flipOut(k: number): void {
      const t = table();
      t[k] = t[k] ? 0 : 1;
      ctx.set({ f: tableCode(t) });
      setRow(k);
    }
    function tap(id: string): void {
      if (id.startsWith('gt-')) ctx.set({ gt: id.slice(3) as typeof p.gt });
      else if (id.startsWith('sw')) toggle(Number(id.slice(2)));
      else if (id.startsWith('row')) setRow(Number(id.slice(3)));
      else if (id.startsWith('out')) flipOut(Number(id.slice(3)));
      else if (id.startsWith('kv')) flipOut(Number(id.slice(2)));
      else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) if (inside(hits[i]!.r, px, py)) return hits[i]!.id;
        return null;
      },
      onTap: tap,
    });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid' || solved) return;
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
    const lampText = (s: Signal) => (s === null ? '?' : `${s} (${tr(s ? 'lampOn' : 'lampOff')})`);
    function updateReadouts(): void {
      const m = mode();
      const ins = inputs();
      if (m === 'gatter') {
        const g = gateInfo(String(p.gt));
        const used = ins.slice(0, g.b ? 2 : 1);
        const out = gateValue(g.type, used);
        ctx.readout('info', `${g.name[ctx.lang]}: ${gateCalc(g.type, used, out)}`);
        ctx.readout('lamp', lampText(out));
        ctx.readout('formula', g.formula);
        ctx.readout('gates', null);
      } else if (m === 'tafel') {
        const t = terms();
        ctx.readout('info', note || tr(t.length === 1 ? (p.vf === 'kurz' ? 'minHead1' : 'dnfHead1') : p.vf === 'kurz' ? 'minHead' : 'dnfHead', { k: t.length }));
        ctx.readout('lamp', lampText(table()[ins.slice(0, tableN()).reduce<number>((a, b) => a * 2 + b, 0)]!));
        ctx.readout('formula', `X = ${termsText(t)}`);
        ctx.readout('gates', String(termGateCount(t, tableN()).total));
      } else if (m === 'ueben') {
        ctx.readout('info', tr('rdTask', { k: score.right, n: score.total, s: score.streak }));
        ctx.readout('lamp', null);
        ctx.readout('formula', null);
        ctx.readout('gates', null);
      } else {
        const values = stepValues() ?? evaluate(circuit, ins);
        const out = circuit.nodes.findIndex((x) => x.type === 'out');
        ctx.readout('info', stepText() ?? (note || verdictText({ tr, lang: ctx.lang }, verdict(), gateCount(circuit)).text));
        ctx.readout('lamp', out < 0 ? '–' : lampText(values[out]!));
        ctx.readout('formula', formulaOf(circuit) || '–');
        ctx.readout('gates', String(gateCount(circuit)));
      }
    }
    function canvasLabel(): void {
      const k = { gatter: 'canvasGate', bauen: 'canvasBuild', tafel: 'canvasTable', nand: 'canvasNand', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
    }
    function refresh(): void {
      updateReadouts();
      ctx.requestRender();
    }
    function viewFor(): View {
      return {
        g: surface.g,
        th: ctx.theme,
        lang: ctx.lang,
        fmt: ctx.fmt,
        tr,
        hit: (id, r, label) => hits.push({ id, r, label }),
        still: false,
        compact: surface.width < 560,
        image: (key) => ctx.images.get(key) ?? null,
      };
    }
    function buildState(): BuildState {
      const base = { editor, verdict: verdict(), inputs: inputs(), want: want(), step: stepText() };
      if (mode() === 'nand') {
        const g = nandGoal(String(p.nz));
        const info = gateInfo(g.id);
        return {
          ...base,
          title: L(`${info.name.de} nur aus NAND`, `${info.name.en} from NAND only`),
          story: info.rule,
          names: [],
          image: 'chip',
          help: {
            head: tr('stepsHead'),
            lines: [...g.steps.map((x) => ({ text: x[ctx.lang], mono: true })), { text: g.why[ctx.lang], mono: false }, { text: tr('nandCount', { k: gateCount(g.solution) }), mono: false }],
          },
        };
      }
      const g = goalById(String(p.zl));
      return { ...base, title: g.title, story: g.story, names: g.names, image: g.image, help: g.table ? { head: tr('hintHead'), lines: [{ text: g.hint[ctx.lang], mono: false }] } : null };
    }

    loadCircuit();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Neuer Auftrag: leere Fläche (geteilte Links behalten ihre Schaltung)
          if (changed.has('zl')) ctx.set({ cb: '' });
          if (changed.has('nz')) ctx.set({ cn: '' });
          if (changed.has('n')) {
            // Mehr Eingänge: Spalte wiederholen, weniger: Anfang behalten
            const old = String(p.f).replace(/[^01]/g, '') || '0';
            const len = 1 << tableN();
            ctx.set({ f: old.repeat(Math.ceil(len / old.length)).slice(0, len) });
          }
        }
        if (fresh || any('mode', 'zl', 'nz')) {
          history = [];
          note = '';
          loadCircuit();
          ctx.clock.pause();
        } else if (any('cb', 'cn') && String(p[codeKey()]) !== encodeCircuit(circuit)) loadCircuit();
        if (any(...SWITCHES) && steps) {
          steps = null;
          ctx.clock.pause();
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        note = '';
        if (id === 'steps') {
          const order = evalOrder(circuit).filter((i) => circuit.nodes[i]!.type !== 'in');
          if (order.length) {
            editor.reset();
            steps = { order, done: 0, t: 0 };
            ctx.clock.play();
          }
        } else if (id === 'undo') {
          const last = history.pop();
          const c = last === undefined ? null : decodeCircuit(last);
          if (c) {
            editor.reset();
            store(c, false);
          } else note = tr('undoNone');
        } else if (id === 'clear') {
          editor.reset();
          store(startCircuit());
        } else if (id === 'solve') {
          const c = mode() === 'nand' ? nandGoal(String(p.nz)).solution : goalById(String(p.zl)).solution;
          if (c) {
            editor.reset();
            store(c);
            ctx.announce(tr('solved'));
          }
        } else if (id === 'edit') {
          const c = circuitFromTerms(terms(), tableN());
          if (fitsGrid(c) && c.nodes.length <= MAX_NODES) {
            ctx.set({ mode: 'bauen', zl: 'frei', cb: encodeCircuit(c) });
            return;
          }
          note = tr('tooBig');
          ctx.announce(note);
        } else if (id === 'zero') ctx.set({ f: tableCode(table().map(() => 0)) });
        else if (id === 'flip') ctx.set({ f: tableCode(table().map((x) => 1 - x)) });
        else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!isEditor()) {
          ctx.clock.pause();
          return;
        }
        if (!steps) steps = { order: evalOrder(circuit).filter((i) => circuit.nodes[i]!.type !== 'in'), done: 0, t: 0 };
        steps.t += Math.min(dt, 0.2);
        const done = Math.min(steps.order.length, Math.floor(steps.t / STEP_TIME) + 1);
        if (done !== steps.done) {
          steps.done = done;
          const text = stepText();
          if (text) ctx.announce(text);
          updateReadouts();
        }
        if (steps.t > (steps.order.length + 0.5) * STEP_TIME) {
          steps = null;
          ctx.clock.pause();
          updateReadouts();
        }
      },
      resetTime() {
        steps = null;
        refresh();
      },
      render() {
        surface.begin();
        hits = [];
        const v = viewFor();
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        let keys: KeyTarget[] = [];
        if (m === 'gatter') drawGateView(v, r, { info: gateInfo(String(p.gt)), inputs: inputs(), style: style() });
        else if (m === 'tafel') drawTableView(v, r, { n: tableN(), table: table(), terms: terms(), form: p.vf === 'kurz' ? 'kurz' : 'dnf', inputs: inputs(), style: style() });
        else if (m === 'ueben') drawQuiz(v, r, { task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score, style: style() });
        else {
          editor.palette = palette();
          editor.style = style();
          editor.setCircuit(circuit, inputs());
          editor.values = stepValues();
          editor.active = steps && steps.done ? (steps.order[steps.done - 1] ?? null) : null;
          drawBuild(v, r, buildState());
          keys = editor.keyTargets();
        }
        const all: KeyTarget[] = [...keys, ...hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }))];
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
