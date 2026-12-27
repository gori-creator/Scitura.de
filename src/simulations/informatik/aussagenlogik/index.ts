import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill, StepPlayer, STEP_SPEEDS, termText } from '../../../sim-core/info';
import type { View } from './common';
import { checkBlocks, clampVars, decodeBlocks, decodeSelection, decodeTableBits, encodeBlocks, encodeSelection, judgeSelection, MAX_BLOCKS } from './kv';
import { checkFill, cycle, decodeFill, encodeFill, MAX_EXPR, type Bit } from './model';
import { MAX_COND, showValue, truthy } from './cond';
import { PRESETS } from './presets';
import { RULE_IDS, type RuleId } from './rules';
import { condById, COND_SCENES, decodeValues, encodeValues, OP_IDS, OP_WORD, sceneById, SCENES, type OpId } from './scenarios';
import { condData, condMessage, drawCond, resultSentence, stepText, type CondView } from './scene-cond';
import { blocksFormula, drawKvView, kvMessage, type KvView } from './scene-kv';
import { drawLink, linkNote, linkValue, type LinkView } from './scene-link';
import { drawQuiz } from './scene-quiz';
import { drawExpr, exprTable, isError, parseMessage } from './scene-table';
import { derivationSentence, drawCompare, drawSteps, sidesOf, stepsData, verdictText, type CompareView } from './scene-transform';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'verkn' | 'tafel' | 'bed' | 'umform' | 'kv' | 'ueben';
type Values = Record<string, unknown>;

/** Größter Schrittwert: alle Schritte zeigen. */
const ALL = 40;

const stepping = (v: Values) => v.mode === 'bed' || (v.mode === 'umform' && v.um === 'schritte');
const only = (mode: Mode) => (v: Values) => v.mode === mode;

/**
 * Aussagenlogik: Verknüpfungen im Alltag, Wahrheitstafeln, Bedingungen im
 * Programm, Umformen, Normalform mit KV-Diagramm und Aufgaben.
 */
export default defineSimulation({
  id: 'aussagenlogik',
  animated: true,
  animatedIf: stepping,
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.5 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'verkn', label: L('Verknüpfungen', 'Connectives') },
        { value: 'tafel', label: L('Wahrheitstafel', 'Truth table') },
        { value: 'bed', label: L('Bedingungen im Programm', 'Conditions in programs') },
        { value: 'umform', label: L('Umformen', 'Rewriting') },
        { value: 'kv', label: L('Normalform und KV', 'Normal form and K-map') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'verkn',
    },
    { key: 'sc', type: 'choice', label: L('Szene', 'Scene'), options: SCENES.map((s) => ({ value: s.id, label: s.title })), default: 'regen', display: 'menu', visibleIf: only('verkn') },
    { key: 'op', type: 'choice', label: L('Verknüpfung', 'Connective'), options: OP_IDS.map((o) => ({ value: o as string, label: OP_WORD[o] })), default: 'oder', display: 'menu', visibleIf: only('verkn') },
    { key: 'a', type: 'boolean', label: L('A ist wahr', 'A is true'), default: true, visibleIf: only('verkn') },
    { key: 'b', type: 'boolean', label: L('B ist wahr', 'B is true'), default: false, visibleIf: only('verkn') },
    { key: 'sym', type: 'boolean', label: L('Zeichen zeigen (∧ ∨ ¬)', 'Show symbols (∧ ∨ ¬)'), default: false, visibleIf: only('verkn') },
    { key: 'ex', type: 'text', label: L('Ausdruck', 'Expression'), default: 'A and (B or not C)', maxLength: MAX_EXPR, help: L('Zum Beispiel A and not B, oder mit ¬ ∧ ∨ →', 'For example A and not B, or with ¬ ∧ ∨ →'), visibleIf: only('tafel') },
    { key: 'zw', type: 'boolean', label: L('Zwischenspalten', 'Helper columns'), default: true, visibleIf: only('tafel') },
    { key: 'sm', type: 'boolean', label: L('Selbst ausfüllen', 'Fill in yourself'), default: false, visibleIf: only('tafel') },
    { key: 'fl', type: 'text', label: L('Eingetragen', 'Filled in'), default: '', maxLength: 160, control: false },
    { key: 'ck', type: 'boolean', label: L('Geprüft', 'Checked'), default: false, visibleIf: () => false },
    { key: 'cs', type: 'choice', label: L('Programm', 'Program'), options: COND_SCENES.map((s) => ({ value: s.id, label: s.title })), default: 'bahn', display: 'menu', visibleIf: only('bed') },
    { key: 'ce', type: 'text', label: L('Eigene Bedingung', 'Your own condition'), default: '', maxLength: MAX_COND, placeholder: L('leer = Beispiel', 'empty = example'), visibleIf: only('bed') },
    { key: 'vv', type: 'text', label: L('Werte', 'Values'), default: '', maxLength: 30, control: false },
    {
      key: 'um',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'regel', label: L('Gesetze', 'Laws') },
        { value: 'vergleich', label: L('Zwei Ausdrücke', 'Two expressions') },
        { value: 'schritte', label: L('Vereinfachen', 'Simplify') },
      ],
      default: 'regel',
      visibleIf: only('umform'),
    },
    { key: 'rl', type: 'choice', label: L('Gesetz', 'Law'), options: RULE_IDS.map((id) => ({ value: id as string, label: L(STRINGS.de[`rl_${id}`], STRINGS.en[`rl_${id}`]) })), default: 'dmAnd', display: 'menu', visibleIf: (v) => v.mode === 'umform' && v.um === 'regel' },
    { key: 'l1', type: 'text', label: L('Linker Ausdruck', 'Left expression'), default: 'A or (A and B)', maxLength: MAX_EXPR, visibleIf: (v) => v.mode === 'umform' && v.um === 'vergleich' },
    { key: 'l2', type: 'text', label: L('Rechter Ausdruck', 'Right expression'), default: 'A', maxLength: MAX_EXPR, visibleIf: (v) => v.mode === 'umform' && v.um === 'vergleich' },
    { key: 'us', type: 'text', label: L('Zu vereinfachen', 'To simplify'), default: 'not (not A or B) or (A and B)', maxLength: MAX_EXPR, visibleIf: (v) => v.mode === 'umform' && v.um === 'schritte' },
    { key: 'nv', type: 'number', label: L('Variablen', 'Variables'), min: 2, max: 4, step: 1, default: 3, visibleIf: only('kv') },
    { key: 'tt', type: 'text', label: L('Ergebnisspalte', 'Result column'), default: '01110111', maxLength: 16, control: false },
    { key: 'se', type: 'text', label: L('Auswahl', 'Selection'), default: '', maxLength: 16, control: false },
    { key: 'bl', type: 'text', label: L('Blöcke', 'Blocks'), default: '', maxLength: MAX_BLOCKS * 5, control: false },
    { key: 'lo', type: 'boolean', label: L('Kürzeste Lösung zeigen', 'Show shortest solution'), default: false, visibleIf: only('kv'), spoiler: true },
    { key: 'sp', type: 'number', label: L('Tempo', 'Speed'), min: 1, max: STEP_SPEEDS.length, step: 1, default: 3, visibleIf: stepping },
    { key: 'k', type: 'number', label: L('Schritt', 'Step'), min: 0, max: ALL, step: 1, default: ALL, visibleIf: () => false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: only('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 3, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: only('ueben') },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: stepping },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: stepping },
    { id: 'next', label: L('Schritt', 'Step'), primary: true, visibleIf: stepping },
    { id: 'last', label: L('Ende', 'End'), visibleIf: stepping },
    { id: 'fillcheck', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'tafel' && Boolean(v.sm) },
    { id: 'fillclear', label: L('Felder leeren', 'Clear cells'), visibleIf: (v) => v.mode === 'tafel' && Boolean(v.sm) },
    { id: 'block', label: L('Block bilden', 'Make block'), primary: true, visibleIf: only('kv') },
    { id: 'unsel', label: L('Auswahl leeren', 'Clear selection'), visibleIf: only('kv') },
    { id: 'unblock', label: L('Blöcke löschen', 'Delete blocks'), visibleIf: only('kv') },
    { id: 'mix', label: L('Neue Tafel', 'New table'), visibleIf: only('kv') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: only('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: only('ueben') },
  ],
  hint: (v) =>
    v.mode === 'verkn'
      ? L('Aussage A oder B antippen und eine Verknüpfung wählen.', 'Tap statement A or B and choose a connective.')
      : v.mode === 'tafel'
        ? v.sm
          ? L('Fragezeichen antippen: erst 1, dann 0. Dann „Prüfen“.', 'Tap a question mark: first 1, then 0. Then “Check”.')
          : L('Eigenen Ausdruck eintippen; die Tafel entsteht sofort.', 'Type your own expression; the table appears at once.')
        : v.mode === 'bed'
          ? L('Werte mit − und + ändern und vorher überlegen: True oder False?', 'Change the values with − and + and guess first: True or False?')
          : v.mode === 'umform'
            ? v.um === 'schritte'
              ? L('Schritt für Schritt: Welches Gesetz kommt als Nächstes?', 'Step by step: which law comes next?')
              : L('Stimmen die Spalten L und R in jeder Zeile überein?', 'Do columns L and R agree in every row?')
            : v.mode === 'kv'
              ? L('Spalte X antippen ändert die Funktion; Felder im Diagramm antippen wählt aus.', 'Tap column X to change the function; tap cells in the map to select.')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 500);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang: ctx.lang };

    let hits: { id: string; r: Rect; label: string }[] = [];
    let keySig = '';
    let player: StepPlayer<null>;
    let task: Task = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let mixes = 1;
    /** Verdeckt weitergehen wollen: Die Ansicht sagt, warum nichts passiert. */
    let blocked = false;

    /* ---------------- Stand der Ansichten ---------------- */
    const hidden = () => ctx.isHidden('res');
    const linkView = (): LinkView => ({ scene: sceneById(String(p.sc)), op: p.op as OpId, a: p.a ? 1 : 0, b: p.b ? 1 : 0, symbols: Boolean(p.sym), hidden: hidden() });
    const condView = (): CondView => {
      const scene = condById(String(p.cs));
      return { scene, source: String(p.ce), values: decodeValues(String(p.vv), scene), k: player?.index ?? Number(p.k), hidden: hidden(), blocked };
    };
    const compareView = (): CompareView => ({ kind: p.um === 'vergleich' ? 'vergleich' : 'regel', rule: p.rl as RuleId, left: String(p.l1), right: String(p.l2), hidden: hidden() });
    const kvView = (): KvView => {
      const n = clampVars(Number(p.nv));
      return { n, table: decodeTableBits(String(p.tt), n), selected: decodeSelection(String(p.se), n), blocks: decodeBlocks(String(p.bl), n), solution: Boolean(p.lo), hidden: hidden() };
    };
    const exprState = () => {
      const t = exprTable(String(p.ex), Boolean(p.zw));
      if (isError(t)) return { error: t, table: null, cells: [] as (Bit | null)[][] };
      return { error: null, table: t, cells: decodeFill(String(p.fl), 1 << t.vars.length, t.shown.length) };
    };

    /** Schrittzahl der laufenden Ansicht (mit Schritt 0). */
    function stepCount(): number {
      if (mode() === 'bed') {
        const d = condData(condView());
        return 'run' in d ? d.run.steps.length + 1 : 1;
      }
      if (mode() === 'umform' && p.um === 'schritte') {
        const list = stepsData(String(p.us));
        return Array.isArray(list) ? list.length : 1;
      }
      return 1;
    }

    function rebuild(): void {
      const n = stepCount();
      player = new StepPlayer(Array.from({ length: n }, () => ({ state: null, line: 0, text: { de: '', en: '' }, counters: {} })));
      player.goto(hidden() ? 0 : Number(p.k));
    }

    function sentence(): string {
      const m = mode();
      if (m === 'bed') {
        if (hidden()) return tr(blocked ? 'locked' : 'hidSteps');
        const s = condView();
        const d = condData(s);
        if ('error' in d) return condMessage(tv, d.error, s.scene);
        if (s.k >= d.run.steps.length) return resultSentence(tv, s, d.run);
        return s.k ? stepText(tv, d.run.steps[s.k - 1]!) : tr('pressStep');
      }
      if (m === 'umform') {
        if (hidden()) return tr(blocked ? 'locked' : 'hidSteps');
        const list = stepsData(String(p.us));
        return Array.isArray(list) ? derivationSentence(tv, list, player.index) : parseMessage(tv, list);
      }
      return '';
    }

    function goTo(k: number): void {
      ctx.clock.pause();
      // Verdeckt: Erst nach dem Aufdecken laufen die Schritte
      const max = hidden() ? 0 : player.length - 1;
      blocked = hidden() && k > max;
      if (player.goto(Math.max(0, Math.min(max, k)))) ctx.set({ k: player.atEnd ? ALL : player.index });
      ctx.announce(sentence());
      refresh();
    }

    function fillCheck(): void {
      const s = exprState();
      if (!s.table) return ctx.announce(parseMessage(tv, s.error));
      ctx.set({ ck: true });
      const res = checkFill(s.cells, s.table.shown);
      ctx.announce(hidden() ? tr('hidResult') : res.wrong === 0 && res.open === 0 ? tr('fillAll', { n: res.total }) : tr('fillState', { r: res.right, w: res.wrong, o: res.open }));
    }

    function makeBlock(): void {
      const s = kvView();
      const rows = s.selected.flatMap((b, i) => (b ? [i] : []));
      const j = judgeSelection(rows, s.table, s.n);
      if (j.verdict !== 'ok' || !j.term) return ctx.announce(kvMessage(tv, { ...s, solution: false }).text);
      const key = encodeBlocks([j.term]);
      const list = s.blocks.filter((t) => encodeBlocks([t]) !== key);
      if (list.length >= MAX_BLOCKS) return;
      ctx.set({ bl: encodeBlocks([...list, j.term]), se: '', lo: false });
      ctx.announce(`${tr('blockMade')} ${termText(j.term)}. ${kvMessage(tv, kvView()).text}`);
    }

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid') ctx.announce(tr('qInvalid'));
      if (res === 'invalid' || solved) return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(hidden() ? 'hidQuiz' : res === 'ok' ? 'qOk' : 'qNo'));
    }

    function tap(id: string): void {
      blocked = false;
      const rest = (prefix: string) => id.slice(prefix.length);
      if (id === 'tga' || id === 'tgb') {
        ctx.set(id === 'tga' ? { a: !p.a } : { b: !p.b });
        const s = linkView();
        if (!s.hidden) ctx.announce(`${tr(linkValue(s) ? 'resTrue' : 'resFalse')} ${linkNote(tv, s)}`);
      } else if (id.startsWith('op-')) ctx.set({ op: rest('op-') });
      else if (id.startsWith('row')) {
        const [a, b] = rest('row');
        ctx.set({ a: a === '1', b: b === '1' });
      } else if (id.startsWith('rl-')) {
        ctx.set({ rl: rest('rl-') });
        const sides = sidesOf(compareView());
        if (!('code' in sides) && !hidden()) ctx.announce(verdictText(tv, sides).text);
      } else if (id.startsWith('flip') || id.startsWith('dec') || id.startsWith('inc')) {
        ctx.clock.pause();
        const s = condView();
        const flip = id.startsWith('flip');
        const i = Number(rest(flip ? 'flip' : 'inc'));
        const v = s.scene.vars[i]!;
        const values = [...s.values];
        values[i] = flip ? (values[i] ? 0 : 1) : Math.min(v.max, Math.max(v.min, values[i]! + (id.startsWith('inc') ? v.step : -v.step)));
        ctx.set({ vv: encodeValues(values), k: ALL });
        rebuild();
        ctx.announce(`${v.name} = ${v.kind === 'bool' ? showValue(truthy(values[i]!)) : values[i]}. ${sentence()}`);
      } else if (id.startsWith('f')) {
        const [r, c] = rest('f').split('-').map(Number) as [number, number];
        const s = exprState();
        if (!s.table) return;
        const cells = s.cells.map((row) => [...row]);
        cells[r]![c] = cycle(cells[r]![c]!);
        ctx.set({ fl: encodeFill(cells), ck: false });
        ctx.announce(String(cells[r]![c] ?? tr('empty')));
      } else if (id.startsWith('sel')) {
        const s = kvView();
        const sel = [...s.selected];
        sel[Number(rest('sel'))] = !sel[Number(rest('sel'))];
        ctx.set({ se: encodeSelection(sel), lo: false });
        ctx.announce(kvMessage(tv, kvView()).text);
      } else if (id.startsWith('tt')) {
        const s = kvView();
        const table = [...s.table];
        const row = Number(rest('tt'));
        table[row] = table[row] ? 0 : 1;
        // Blöcke, die jetzt eine Null enthielten, bleiben stehen; die Meldung benennt sie
        ctx.set({ tt: table.join('') });
        ctx.announce(kvMessage(tv, kvView()).text);
      } else if (id.startsWith('opt')) ctx.set({ qa: rest('opt') });
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    /* ---------------- Anzeige ---------------- */
    function updateReadouts(): void {
      const set = (info: string | null, res: string | null, failed = false) => {
        ctx.readout('info', info);
        // Ohne eigenes Ergebnis braucht es verdeckt trotzdem eine Zeile zum Aufdecken
        ctx.readout('res', res ?? (hidden() && !failed ? tr('hidResult') : null));
      };
      const m = mode();
      if (m === 'verkn') {
        const s = linkView();
        return set(`${s.scene.a[s.a ? 0 : 1][ctx.lang]} ${s.scene.b[s.b ? 0 : 1][ctx.lang]} ${OP_WORD[s.op][ctx.lang]}`, `${tr(linkValue(s) ? 'resTrue' : 'resFalse')} ${(linkValue(s) ? s.scene.yes : s.scene.no)[ctx.lang]}`);
      }
      if (m === 'tafel') {
        const s = exprState();
        if (!s.table) return set(parseMessage(tv, s.error), null, true);
        const last = s.table.cols[s.table.cols.length - 1]!;
        return set(`X = ${last.text}`, p.sm ? null : tr('onesRows', { k: last.values.filter(Boolean).length, n: last.values.length }));
      }
      if (m === 'bed') {
        const s = condView();
        const d = condData(s);
        return set(`${s.scene.title[ctx.lang]}: ${d.source}`, 'error' in d ? condMessage(tv, d.error, s.scene) : resultSentence(tv, s, d.run));
      }
      if (m === 'umform') {
        if (p.um === 'schritte') {
          const list = stepsData(String(p.us));
          if (!Array.isArray(list)) return set(parseMessage(tv, list), null, true);
          return set(sentence(), list[list.length - 1]!.text);
        }
        const sides = sidesOf(compareView());
        if ('code' in sides) return set(parseMessage(tv, sides), null, true);
        return set(null, verdictText(tv, sides).text);
      }
      if (m === 'kv') {
        const s = kvView();
        const own = checkBlocks(s.blocks, s.table);
        // Die kürzeste Formel steht erst da, wenn sie gefunden oder gezeigt ist
        const formula = s.solution ? blocksFormula(s) : own.minimal ? blocksFormula({ ...s, solution: false }) : null;
        return set(s.blocks.length || (s.solution && !s.hidden) ? `${blocksFormula(s)}. ${kvMessage(tv, s).text}` : kvMessage(tv, s).text, s.hidden && s.solution ? blocksFormula({ ...s, hidden: false }) : formula);
      }
      set(hidden() ? tr('qTitle', { n: Number(p.qn) }) : tr('qScore', { k: score.right, n: score.total, s: score.streak }), null);
    }
    function refresh(): void {
      const m = mode();
      const key = m === 'umform' ? (p.um === 'schritte' ? 'canvasSteps' : 'canvasCompare') : { verkn: 'canvasLink', tafel: 'canvasTable', bed: 'canvasCond', kv: 'canvasKv', ueben: 'canvasQuiz' }[m];
      surface.canvas.setAttribute('aria-label', ctx.t(key));
      if (m === 'kv') {
        const s = kvView();
        ctx.setAction('block', { enabled: s.selected.some(Boolean) });
        ctx.setAction('unsel', { enabled: s.selected.some(Boolean) });
        ctx.setAction('unblock', { enabled: s.blocks.length > 0 });
      }
      updateReadouts();
      ctx.requestRender();
    }

    rebuild();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source !== 'sim') blocked = false;
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (any('cs')) ctx.set({ vv: '', ce: '', k: ALL });
          if (any('ce', 'us', 'um', 'mode')) ctx.set({ k: ALL });
          if (any('ex', 'zw')) ctx.set({ fl: '', ck: false });
          if (any('nv')) ctx.set({ tt: '0'.repeat(1 << clampVars(Number(p.nv))), se: '', bl: '', lo: false });
        }
        if (fresh || any('mode', 'um', 'cs', 'ce', 'vv', 'us')) {
          ctx.clock.pause();
          rebuild();
        } else if (any('k')) player.goto(hidden() ? 0 : Number(p.k));
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'first') return goTo(0);
        if (id === 'prev') return goTo(player.index - 1);
        if (id === 'next') return goTo(player.index + 1);
        if (id === 'last') return goTo(player.length - 1);
        if (id === 'fillcheck') fillCheck();
        else if (id === 'fillclear') ctx.set({ fl: '', ck: false });
        else if (id === 'block') makeBlock();
        else if (id === 'unsel') ctx.set({ se: '' });
        else if (id === 'unblock') ctx.set({ bl: '', se: '', lo: false });
        else if (id === 'mix') {
          mixes++;
          const n = clampVars(Number(p.nv));
          let x = mixes * 2654435761;
          const bits = Array.from({ length: 1 << n }, () => {
            x = (Math.imul(x, 1103515245) + 12345) >>> 0;
            return (x >>> 16) & 1;
          });
          ctx.set({ tt: bits.join(''), se: '', bl: '', lo: false });
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!stepping(p)) return ctx.clock.pause();
        if (hidden()) {
          ctx.clock.pause();
          blocked = true;
          ctx.announce(sentence());
          return refresh();
        }
        const speed = STEP_SPEEDS[Number(p.sp) - 1] ?? 2;
        // Am Ende gedrückt: noch einmal von vorn
        if (player.atEnd) player.goto(0);
        if (!player.advance(Math.min(dt, 0.2), speed * (prefersReducedMotion() ? 1 : 0.8))) return;
        if (player.atEnd) {
          ctx.clock.pause();
          ctx.set({ k: ALL });
          ctx.announce(sentence());
        }
        refresh();
      },
      resetTime() {
        blocked = false;
        player.goto(0);
        ctx.set({ k: 0 });
        refresh();
      },
      hiddenChange() {
        blocked = false;
        // KV-Diagramm ohne eigene Blöcke: Aufdecken zeigt die kürzeste Formel
        if (mode() === 'kv' && !hidden() && !String(p.bl)) ctx.set({ lo: true });
        rebuild();
        refresh();
      },
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (key) => ctx.images.get(key) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'verkn') drawLink(v, r, linkView());
        else if (m === 'tafel') drawExpr(v, r, { source: String(p.ex), inter: Boolean(p.zw), self: Boolean(p.sm), fill: String(p.fl), checked: Boolean(p.ck), hidden: hidden() });
        else if (m === 'bed') drawCond(v, r, condView());
        else if (m === 'umform') {
          if (p.um === 'schritte') drawSteps(v, r, { source: String(p.us), k: player.index, hidden: hidden(), blocked });
          else drawCompare(v, r, compareView());
        } else if (m === 'kv') drawKvView(v, r, kvView());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score, hidden: hidden() });
        const all: KeyTarget[] = hits.map((h) => ({ id: h.id, label: h.label, rect: h.r, activate: () => tap(h.id) }));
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
