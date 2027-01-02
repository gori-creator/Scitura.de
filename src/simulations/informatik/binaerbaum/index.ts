import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { PRESETS } from './presets';
import { compareMessage, decodeGuesses, drawCompare, encodeGuesses, type CompareView } from './scene-compare';
import { deleteMessage, drawDelete, type DeleteView } from './scene-delete';
import { drawHeight, heightMessage, type HeightView } from './scene-height';
import { drawInsert, insertMessage, insertState, nextPlace, slotName, type InsertView } from './scene-insert';
import { drawQuiz } from './scene-quiz';
import { drawSearch, searchMessage, searchState, type SearchView } from './scene-search';
import { drawWalk, walkMessage, type WalkTree, type WalkView } from './scene-walk';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';
import {
  at,
  build,
  CALC,
  caseOf,
  cheapest,
  cost,
  DEFAULT_VALUES,
  find,
  height,
  KEYS,
  labels,
  MAX_VALUES,
  parseOrder,
  parseValues,
  playDeletions,
  randomValues,
  SIZES,
  substitutes,
  targetIn,
  traverse,
  writeDeletions,
  type Decision,
  type Goal,
  type Order,
  type Path,
  type Structure,
  type Work,
} from './tree';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['suchen', 'einfuegen', 'loeschen', 'durchlauf', 'hoehe', 'vergleich', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

/** Dauer eines Schritts beim Abspielen (Sekunden). */
const STEP_TIME = 1.1;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const whole = (raw: unknown, fallback: number): number => (/^\d+$/.test(String(raw)) ? Number(raw) : fallback);
/** Eigene Werte gibt es in vier Ansichten; beim Durchlaufen nur für den Suchbaum. */
const usesValues = (v: Values) => is('suchen', 'einfuegen', 'loeschen')(v) || (v.mode === 'durchlauf' && v.dt === 'suchbaum');

/**
 * Binäre Suchbäume: suchen, einfügen, löschen, durchlaufen; Höhe und
 * Reihenfolge; Vergleich mit Feld und Liste.
 */
export default defineSimulation({
  id: 'binaerbaum',
  animated: true,
  animatedIf: is('suchen', 'einfuegen', 'durchlauf'),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'suchen', label: L('Suchen', 'Searching') },
        { value: 'einfuegen', label: L('Einfügen', 'Inserting') },
        { value: 'loeschen', label: L('Löschen', 'Deleting') },
        { value: 'durchlauf', label: L('Durchlaufen', 'Traversal') },
        { value: 'hoehe', label: L('Höhe', 'Height') },
        { value: 'vergleich', label: L('Vergleich', 'Comparison') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'suchen',
    },
    // Baum
    {
      key: 'bv',
      type: 'text',
      label: L('Eigene Werte, der Reihe nach eingefügt', 'Your own values, inserted in order'),
      default: DEFAULT_VALUES,
      maxLength: 3 * MAX_VALUES,
      placeholder: L('z. B. 50 30 70', 'e.g. 50 30 70'),
      visibleIf: usesValues,
    },
    { key: 'bz', type: 'text', label: L('Zahlenreihe Nr.', 'Number series no.'), default: '0', maxLength: 2, control: false },
    // Suchen
    { key: 'sx', type: 'number', label: L('Gesuchter Wert', 'Value to search for'), min: 0, max: 99, step: 1, default: 35, visibleIf: is('suchen') },
    { key: 'ss', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 2, control: false },
    // Einfügen
    { key: 'en', type: 'text', label: L('Eingefügt', 'Inserted'), default: '1', maxLength: 2, control: false },
    // Löschen
    { key: 'ld', type: 'text', label: L('Gelöscht', 'Deleted'), default: '', maxLength: 6 * MAX_VALUES, control: false },
    { key: 'lx', type: 'text', label: L('Gewählt', 'Chosen'), default: '', maxLength: 2, control: false },
    { key: 'lf', type: 'text', label: L('Fall bestimmt', 'Case found'), default: '0', maxLength: 1, control: false },
    // Durchlaufen
    {
      key: 'da',
      type: 'choice',
      label: L('Reihenfolge', 'Order'),
      options: [
        { value: 'pre', label: L('Preorder', 'Preorder') },
        { value: 'in', label: L('Inorder', 'Inorder') },
        { value: 'post', label: L('Postorder', 'Postorder') },
      ],
      default: 'in',
      visibleIf: is('durchlauf'),
    },
    {
      key: 'dt',
      type: 'choice',
      label: L('Baum', 'Tree'),
      options: [
        { value: 'suchbaum', label: L('Suchbaum', 'search tree') },
        { value: 'rechnung', label: L('Rechnung', 'calculation') },
      ],
      default: 'suchbaum',
      visibleIf: is('durchlauf'),
    },
    { key: 'ds', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 2, control: false },
    // Höhe
    {
      key: 'fz',
      type: 'choice',
      label: L('Ziel', 'Goal'),
      options: [
        { value: 'frei', label: L('frei', 'free') },
        { value: 'flach', label: L('Höhe 3', 'height 3') },
        { value: 'kette', label: L('Höhe 7', 'height 7') },
      ],
      default: 'frei',
      visibleIf: is('hoehe'),
    },
    { key: 'fo', type: 'text', label: L('Reihenfolge', 'Order'), default: '', maxLength: KEYS, control: false },
    // Vergleich
    {
      key: 'vw',
      type: 'choice',
      control: 'select',
      label: L('Arbeit', 'Job'),
      options: [
        { value: 'suchen', label: L('einen Wert suchen', 'search for a value') },
        { value: 'einfuegen', label: L('einen Wert einfügen', 'insert a value') },
        { value: 'kleinster', label: L('kleinsten Wert finden', 'find the smallest value') },
        { value: 'wechsel', label: L('einfügen, dann suchen', 'insert, then search') },
      ],
      default: 'suchen',
      visibleIf: is('vergleich'),
    },
    {
      key: 'vn',
      type: 'choice',
      label: L('Zahl der Werte n', 'Number of values n'),
      options: [
        { value: '7', label: L('7', '7') },
        { value: '127', label: L('127', '127') },
        { value: '1023', label: L('1023', '1023') },
        { value: '1048575', label: L('1\u202f048\u202f575', '1\u202f048\u202f575') },
      ],
      default: '1023',
      visibleIf: is('vergleich'),
    },
    { key: 'vg', type: 'text', label: L('Vorhersagen', 'Predictions'), default: '', maxLength: 4, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: (v) => !is('ueben', 'vergleich')(v) },
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: (v) => !is('ueben')(v) },
    { id: 'fresh', label: L('Neue Zahlen', 'New numbers'), visibleIf: usesValues },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      suchen: L('Entscheide an jedem Knoten selbst. „Abspielen“ zeigt den ganzen Weg.', 'Decide at each node yourself. “Play” shows the whole way.'),
      einfuegen: L('Tippe auf den freien Platz (+), an den der nächste Wert gehört.', 'Tap the free place (+) where the next value belongs.'),
      loeschen: L('Knoten antippen, Fall bestimmen, wenn nötig einen Ersatzwert antippen.', 'Tap a node, find the case, tap a substitute if needed.'),
      durchlauf: L('Tippe die Knoten in der Reihenfolge der Ausgabe an.', 'Tap the nodes in the order of the output.'),
      hoehe: L('Wähle die Reihenfolge der Werte und beobachte, wie hoch der Baum wird.', 'Choose the order of the values and watch how high the tree gets.'),
      vergleich: L('Erst vorhersagen, dann vergleichen. Probiere verschiedene Arbeiten und Größen.', 'Predict first, then compare. Try different jobs and sizes.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.suchen;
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
    /** Letzter falscher Versuch; gilt bis zur nächsten Änderung und steht nicht im Link. */
    let miss: { mode: Mode; id: string } | null = null;
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const missed = (m: Mode) => (miss?.mode === m ? miss.id : null);
    /** Werte des Baums; Unlesbares führt zum Startbeispiel mit Hinweis. */
    const own = () => {
      const list = parseValues(String(p.bv));
      return { values: list ?? parseValues(DEFAULT_VALUES)!, bad: !list };
    };

    const searchView = (): SearchView => {
      const { values, bad } = own();
      const x = Number(p.sx);
      return { values, bad, x, ...searchState(values, x, veiled() ? 0 : whole(p.ss, 0)), wrong: missed('suchen') as Decision | null, hidden: veiled() };
    };
    const insertView = (): InsertView => {
      const { values, bad } = own();
      return { ...insertState(values, whole(p.en, 1)), wrong: missed('einfuegen'), bad, hidden: veiled() };
    };
    const deleteView = (): DeleteView => {
      const { values, bad } = own();
      const { tree, list } = playDeletions(build(values), String(p.ld));
      const x = whole(p.lx, -1);
      const path = find(tree, x);
      const node = path === null ? null : at(tree, path)!;
      return { tree, list, pick: node ? x : null, sure: !!node && p.lf === '1' && caseOf(node) === 'two', wrong: missed('loeschen'), bad, hidden: veiled() };
    };
    const walkView = (): WalkView => {
      const { values, bad } = own();
      const kind = p.dt as WalkTree;
      const order = p.da as Order;
      const tree = kind === 'rechnung' ? CALC : build(values);
      const path = traverse(tree, order);
      return { tree, kind, order, path, step: veiled() ? 0 : Math.min(whole(p.ds, 0), path.length), wrong: missed('durchlauf'), bad: bad && kind === 'suchbaum', hidden: veiled() };
    };
    const heightView = (): HeightView => ({ order: veiled() ? [] : parseOrder(String(p.fo)), goal: p.fz as Goal, hidden: veiled() });
    const compareView = (): CompareView => ({ work: p.vw as Work, n: SIZES.find((n) => String(n) === p.vn) ?? 1023, guesses: decodeGuesses(String(p.vg)), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'suchen':
          return searchMessage(tv, searchView()).text;
        case 'einfuegen':
          return insertMessage(tv, insertView()).text;
        case 'loeschen':
          return deleteMessage(tv, deleteView()).text;
        case 'durchlauf':
          return walkMessage(tv, walkView()).text;
        case 'hoehe':
          return heightMessage(tv, heightView()).text;
        case 'vergleich':
          return compareMessage(tv, compareView()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tapSearch(act: string): void {
      const s = searchView();
      const st = s.run.steps[s.step];
      if (!st) return;
      if (st.act === act) ctx.set({ ss: String(s.step + 1) });
      else miss = { mode: 'suchen', id: act };
    }
    function tapInsert(path: Path): void {
      const s = insertView();
      if (nextPlace(s) === path) ctx.set({ en: String(s.k + 1) });
      else miss = { mode: 'einfuegen', id: path };
    }
    const drop = (s: DeleteView, sub: number | null) => ctx.set({ ld: writeDeletions([...s.list, { x: s.pick!, sub }]), lx: '', lf: '0' });
    function tapDelete(kind: string, arg: string): void {
      const s = deleteView();
      if (kind === 'l' && !s.sure) ctx.set({ lx: arg, lf: '0' });
      else if (s.pick === null) return;
      else {
        const node = at(s.tree, find(s.tree, s.pick)!)!;
        const is = caseOf(node);
        if (kind === 'l') {
          if (substitutes(node).includes(Number(arg))) drop(s, Number(arg));
          else miss = { mode: 'loeschen', id: arg };
        } else if (arg !== is) miss = { mode: 'loeschen', id: arg };
        else if (is === 'two') ctx.set({ lf: '1' });
        else drop(s, null);
      }
    }
    function tapWalk(path: Path): void {
      const s = walkView();
      if (s.path[s.step] === path) ctx.set({ ds: String(s.step + 1) });
      else miss = { mode: 'durchlauf', id: path };
    }
    function tap(id: string): void {
      const m = mode();
      const rest = id.slice(2);
      miss = null;
      halt();
      if (m === 'suchen') tapSearch(rest);
      else if (m === 'einfuegen') tapInsert(rest);
      else if (m === 'loeschen') tapDelete(id[0]!, rest);
      else if (m === 'durchlauf') tapWalk(rest);
      else if (m === 'hoehe') ctx.set({ fo: heightView().order.join('') + rest });
      else if (m === 'vergleich') {
        const s = compareView();
        ctx.set({ vg: encodeGuesses({ ...s.guesses, [s.work]: rest as Structure }) });
      } else if (id.startsWith('opt')) {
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
      const res = checkTask(task, String(p.qa));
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
        case 'suchen': {
          const s = searchView();
          if (!veil && s.step < s.run.steps.length) return null;
          return tr(s.run.found ? 'rSuchen' : 'rSuchenNo', { a: s.run.visited.map((q) => at(s.tree, q)!.label).join(', ') });
        }
        case 'einfuegen': {
          const s = insertView();
          const place = nextPlace(s);
          if (!veil) return null;
          if (place === null) return tr('rAllIn', { h: height(s.tree) });
          return tr('rEinfuegen', { x: s.values[s.k]!, p: place ? slotName(tv, s.tree, place) : tr('rRoot') });
        }
        case 'loeschen': {
          const s = deleteView();
          if (!veil) return null;
          if (s.pick === null) return tr('rNoPick');
          const node = at(s.tree, find(s.tree, s.pick)!)!;
          const [a, b] = substitutes(node);
          return a === undefined ? tr('rCase', { x: s.pick, c: tr(`case_${caseOf(node)}`) }) : tr('rLoeschen', { a, b: b! });
        }
        case 'durchlauf': {
          const s = walkView();
          return veil || s.step >= s.path.length ? tr('rDurchlauf', { a: labels(s.tree, s.order).join(s.kind === 'rechnung' ? ' ' : ', ') }) : null;
        }
        case 'hoehe': {
          const s = heightView();
          if (veil && s.goal === 'frei') return tr('rFree');
          if (veil) return tr('rHoeheEx', { a: s.goal === 'flach' ? '4, 2, 6, 1, 3, 5, 7' : '1, 2, 3, 4, 5, 6, 7' });
          return s.order.length === KEYS ? tr('rHoehe', { a: s.order.join(', '), h: height(build(s.order)) }) : null;
        }
        case 'vergleich': {
          const s = compareView();
          if (!veil && !s.guesses[s.work]) return null;
          const best = cheapest(s.work, s.n);
          return tr('rVergleich', { a: best.map((x) => tr(`s_${x}`)).join('; '), k: ctx.fmt.num(cost(s.work, best[0]!, s.n)) });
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
      const minus = (x: number, lo = 0) => String(Math.max(lo, x - 1));
      if (m === 'suchen') ctx.set({ ss: minus(searchView().step) });
      else if (m === 'einfuegen') ctx.set({ en: minus(insertView().k) });
      else if (m === 'durchlauf') ctx.set({ ds: minus(walkView().step) });
      else if (m === 'hoehe') ctx.set({ fo: heightView().order.slice(0, -1).join('') });
      else if (m === 'loeschen') {
        const s = deleteView();
        if (s.sure) ctx.set({ lf: '0' });
        else if (s.pick !== null) ctx.set({ lx: '' });
        else ctx.set({ ld: writeDeletions(s.list.slice(0, -1)) });
      }
    }
    function again(m: Mode): void {
      if (m === 'suchen') ctx.set({ ss: '0' });
      else if (m === 'einfuegen') ctx.set({ en: '1' });
      else if (m === 'loeschen') ctx.set({ ld: '', lx: '', lf: '0' });
      else if (m === 'durchlauf') ctx.set({ ds: '0' });
      else if (m === 'hoehe') ctx.set({ fo: '' });
      else if (m === 'vergleich') ctx.set({ vg: '' });
    }
    /** Ein Schritt weiter beim Abspielen; `false`, wenn nichts mehr kommt. */
    function forward(): boolean {
      if (veiled()) return false;
      miss = null;
      const m = mode();
      if (m === 'suchen') {
        const s = searchView();
        if (s.bad || s.step >= s.run.steps.length) return false;
        ctx.set({ ss: String(s.step + 1) });
      } else if (m === 'einfuegen') {
        const s = insertView();
        if (s.bad || s.k >= s.values.length) return false;
        ctx.set({ en: String(s.k + 1) });
      } else {
        const s = walkView();
        if (s.bad || s.step >= s.path.length) return false;
        ctx.set({ ds: String(s.step + 1) });
      }
      return true;
    }
    /** Neue Werte und ein passendes Suchziel. */
    function fresh(): void {
      const bz = (whole(p.bz, 0) % 99) + 1;
      const values = randomValues(bz);
      ctx.set({ bz: String(bz), bv: values.join(' '), sx: targetIn(values, bz), ss: '0', en: '1', ld: '', lx: '', lf: '0', ds: '0' });
    }

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        miss = null;
        if (source === 'input') {
          if (changed.has('bv') && !any('ss', 'en', 'ld', 'ds')) ctx.set({ ss: '0', en: '1', ld: '', lx: '', lf: '0', ds: '0' });
          if (changed.has('sx') && !changed.has('ss')) ctx.set({ ss: '0' });
          if (any('da', 'dt') && !changed.has('ds')) ctx.set({ ds: '0' });
          if (changed.has('fz') && !changed.has('fo')) ctx.set({ fo: '' });
          if (changed.has('vn') && !changed.has('vg')) ctx.set({ vg: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || any('mode', 'bv', 'sx', 'da', 'dt')) halt();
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
          const cleared = miss !== null;
          miss = null;
          if (id === 'back' && !cleared) back(m);
          else if (id === 'again') again(m);
          else if (id === 'fresh') fresh();
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        if (!['suchen', 'einfuegen', 'durchlauf'].includes(mode())) {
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
        if (m === 'suchen') drawSearch(v, r, searchView());
        else if (m === 'einfuegen') drawInsert(v, r, insertView());
        else if (m === 'loeschen') drawDelete(v, r, deleteView());
        else if (m === 'durchlauf') drawWalk(v, r, walkView());
        else if (m === 'hoehe') drawHeight(v, r, heightView());
        else if (m === 'vergleich') drawCompare(v, r, compareView());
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
