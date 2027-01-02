import { defineSimulation, Surface, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { FILMS, indexOfValue, MY_STARS, setOf, value, type DataSet } from './data';
import { clampGrid, decodePoints, encodePoints, MAX_POINTS, neighbours, parseStars, type Cls, type Metric, type Point, type Query, type Scale } from './model';
import type { Frame } from './parts';
import { PRESETS } from './presets';
import { borderMessage, drawBorder, TOOLS, type BorderState, type Tool } from './scene-border';
import { drawEffort, drawTips, effortMessage, tipMessage, tipResult, type EffortState, type TipState } from './scene-daily';
import { distanceMessage, drawDistance, SCALE_IDS, type DistanceState } from './scene-distance';
import { drawFind, FIND_STEPS, findMessage, findResult, type FindState } from './scene-find';
import { drawK, kMessage, type KState } from './scene-k';
import { drawMyths, mythMessage, MYTHS, type MythState } from './scene-myths';
import { drawQuiz } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'finden' | 'k' | 'grenze' | 'abstand' | 'alltag' | 'irrtum' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const hasSteps = is('finden');
/** Merkmalsregler der Ansicht: je Datensatz eigene Größen. */
const obstQuery = (v: Values) => is('finden', 'abstand')(v) && (v.ds !== 'buch' || v.mode === 'abstand');
const bookQuery = (v: Values) => is('finden')(v) && v.ds === 'buch';
/** Sekunden je Schritt beim Abspielen. */
const stepSeconds = 2.4;
export const MAX_K = 25;

/** Ganze Zahl aus einem Text- oder Zahlenwert, sonst `fallback`. */
export const clampInt = (s: unknown, lo: number, hi: number, fallback: number): number => {
  const t = String(s);
  return /^\d{1,7}$/.test(t) ? Math.max(lo, Math.min(hi, Number(t))) : fallback;
};

/**
 * k-nächste Nachbarn: Nachbarn finden und abstimmen, Wahl von k,
 * Entscheidungsgrenze, Abstandsmaß und Skalierung, Aufwand und Empfehlungen,
 * Irrtümer, Aufgaben. Alle Daten sind erfunden.
 */
export default defineSimulation({
  id: 'naechste-nachbarn',
  animated: true,
  animatedIf: hasSteps,
  layout: { aspect: 1.4, aspectNarrow: 0.58, aspectPhone: 0.52 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'finden', label: L('Nachbarn finden', 'Find neighbours') },
        { value: 'k', label: L('k wählen', 'Choosing k') },
        { value: 'grenze', label: L('Entscheidungsgrenze', 'Decision boundary') },
        { value: 'abstand', label: L('Abstand und Skalierung', 'Distance and scaling') },
        { value: 'alltag', label: L('Aufwand und Alltag', 'Effort and everyday use') },
        { value: 'irrtum', label: L('Irrtümer', 'Misconceptions') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'finden',
    },
    {
      key: 'ds',
      type: 'choice',
      label: L('Daten', 'Data'),
      options: [
        { value: 'obst', label: L('Obst', 'Fruit') },
        { value: 'buch', label: L('Bücher', 'Books') },
      ],
      default: 'obst',
      visibleIf: is('finden', 'k', 'grenze'),
    },
    { key: 'om', type: 'number', label: L('Neuer Punkt: Masse in g', 'New point: mass in g'), min: 50, max: 300, step: 5, default: 190, visibleIf: obstQuery },
    { key: 'od', type: 'number', label: L('Neuer Punkt: Durchmesser in cm', 'New point: diameter in cm'), min: 4, max: 9, step: 0.1, default: 8, visibleIf: obstQuery },
    { key: 'bh', type: 'number', label: L('Neuer Punkt: Höhe in cm', 'New point: height in cm'), min: 10, max: 30, step: 0.4, default: 24.8, visibleIf: bookQuery },
    { key: 'bs', type: 'number', label: L('Neuer Punkt: Seitenzahl', 'New point: pages'), min: 0, max: 600, step: 12, default: 312, visibleIf: bookQuery },
    { key: 'k', type: 'number', label: L('k (Zahl der Nachbarn)', 'k (number of neighbours)'), min: 1, max: MAX_K, step: 1, default: 5, visibleIf: is('finden', 'k', 'grenze', 'abstand') },
    {
      key: 'mt',
      type: 'choice',
      label: L('Abstandsmaß', 'Distance measure'),
      options: [
        { value: 'e', label: L('euklidisch', 'Euclidean') },
        { value: 'm', label: L('Manhattan', 'Manhattan') },
      ],
      default: 'e',
      visibleIf: is('finden', 'k', 'grenze', 'abstand'),
    },
    {
      key: 'sc',
      type: 'choice',
      label: L('Skalierung', 'Scaling'),
      options: [
        { value: 'n', label: L('normiert 0 bis 10', 'normalised 0 to 10') },
        { value: 'g', label: L('Gramm und cm', 'grams and cm') },
        { value: 'kg', label: L('Kilogramm und cm', 'kilograms and cm') },
      ],
      default: 'n',
      visibleIf: is('abstand'),
    },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '99', maxLength: 3, control: false },
    {
      key: 'wz',
      type: 'choice',
      label: L('Werkzeug', 'Tool'),
      options: [
        { value: 'mv', label: L('Verschieben', 'Move') },
        { value: 'a0', label: L('+ Klasse 1', '+ class 1') },
        { value: 'a1', label: L('+ Klasse 2', '+ class 2') },
        { value: 'a2', label: L('+ Klasse 3', '+ class 3') },
        { value: 'cl', label: L('Klasse ändern', 'Change class') },
        { value: 'del', label: L('Löschen', 'Delete') },
      ],
      default: 'mv',
      visibleIf: is('grenze'),
    },
    { key: 'pk', type: 'text', label: L('Eigene Punkte', 'Own points'), default: '', maxLength: 3 * MAX_POINTS, control: false },
    { key: 'nx', type: 'number', label: L('Neue Stelle: waagerecht (0 bis 10)', 'New spot: across (0 to 10)'), min: 0, max: 10, step: 0.2, default: 5, visibleIf: is('grenze') },
    { key: 'ny', type: 'number', label: L('Neue Stelle: senkrecht (0 bis 10)', 'New spot: up (0 to 10)'), min: 0, max: 10, step: 0.2, default: 5, visibleIf: is('grenze') },
    {
      key: 'al',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'aufwand', label: L('Aufwand', 'Effort') },
        { value: 'tipp', label: L('Empfehlung', 'Recommendation') },
      ],
      default: 'aufwand',
      visibleIf: is('alltag'),
    },
    {
      key: 'an',
      type: 'choice',
      label: L('Gespeicherte Beispiele', 'Stored examples'),
      options: ['25', '100', '1000', '10000', '100000', '1000000'].map((n) => ({ value: n, label: L(n.replace(/\B(?=(\d{3})+$)/g, ' '), n.replace(/\B(?=(\d{3})+$)/g, ' ')) })),
      default: '25',
      visibleIf: (v) => v.mode === 'alltag' && v.al !== 'tipp',
    },
    {
      key: 'aq',
      type: 'choice',
      label: L('Neue Objekte', 'New objects'),
      options: ['1', '10', '100', '1000'].map((n) => ({ value: n, label: L(n, n) })),
      default: '1',
      visibleIf: (v) => v.mode === 'alltag' && v.al !== 'tipp',
    },
    { key: 'rt', type: 'text', label: L('Deine Sterne', 'Your stars'), default: MY_STARS.join(''), maxLength: 6, control: false },
    { key: 'kk', type: 'number', label: L('k (Zahl der Profile)', 'k (number of profiles)'), min: 1, max: 7, step: 1, default: 3, visibleIf: (v) => v.mode === 'alltag' && v.al === 'tipp' },
    { key: 'ir', type: 'number', label: L('Behauptung Nr.', 'Claim no.'), min: 1, max: MYTHS, step: 1, default: 1, visibleIf: is('irrtum') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 8, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'kminus', label: L('k kleiner', 'smaller k'), visibleIf: is('k') },
    { id: 'kplus', label: L('k größer', 'larger k'), primary: true, visibleIf: is('k') },
    { id: 'badd', label: L('An der neuen Stelle hinzufügen', 'Add at the new spot'), visibleIf: is('grenze') },
    { id: 'breset', label: L('Ausgangsdaten', 'Original data'), visibleIf: is('grenze') },
    { id: 'mshow', label: L('Nächste Behauptung', 'Next claim'), primary: true, visibleIf: is('irrtum') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    v.mode === 'finden'
      ? L('Neuen Punkt im Bild ziehen oder mit den Reglern setzen. „Nächster Schritt“ zeigt die Rechnung.', 'Drag the new point in the picture or set it with the sliders. “Next step” shows the calculation.')
      : v.mode === 'k'
        ? L('Sage voraus, wie viele Fehler k = 1 und ein riesiges k machen. Tippe dann ins Diagramm.', 'Predict the errors of k = 1 and of a huge k. Then tap the chart.')
        : v.mode === 'grenze'
          ? L('Werkzeug wählen, Punkte verschieben oder setzen und die Grenze beobachten.', 'Choose a tool, move or add points and watch the boundary.')
          : v.mode === 'abstand'
            ? L('Dieselben Früchte in Gramm, in Kilogramm und normiert. Sind die Nachbarn gleich?', 'The same fruit in grams, kilograms and normalised. Are the neighbours the same?')
            : v.mode === 'alltag'
              ? L('Aufwand zählen oder eine Empfehlung aus ähnlichen Profilen ansehen.', 'Count the effort or see a recommendation from similar profiles.')
              : v.mode === 'irrtum'
                ? L('Behauptung lesen, selbst entscheiden, dann das Gegenbeispiel prüfen.', 'Read the claim, decide yourself, then check the counterexample.')
                : L('Aufgabe lesen, antworten, dann „Prüfen“.', 'Read the task, answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 560);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT: number | null = null;
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    /** Zuletzt angefasster Punkt der Grenze-Ansicht. */
    let selected: number | null = null;
    let note: string | null = null;
    let frame: Frame | null = null;

    const veiled = () => ctx.isHidden('res');
    const set = (): DataSet => setOf(mode() === 'abstand' ? 'obst' : String(p.ds));
    const step = () => clampInt(p.st, 1, FIND_STEPS, FIND_STEPS);
    const metric = () => p.mt as Metric;
    const kValue = () => Math.max(1, Math.min(MAX_K, Math.round(Number(p.k))));
    const points = (): readonly Point[] => decodePoints(String(p.pk)) ?? set().train;
    const query = (): Query => {
      const s = set();
      const [a, b] = s.id === 'obst' ? [Number(p.om), Number(p.od)] : [Number(p.bh), Number(p.bs)];
      return { x: clampGrid(indexOfValue(s.features[0], a)), y: clampGrid(indexOfValue(s.features[1], b)) };
    };
    const spot = (): Query => ({ x: clampGrid(Number(p.nx) * 5), y: clampGrid(Number(p.ny) * 5) });

    const findState = (): FindState => ({ set: set(), q: query(), k: kValue(), metric: metric(), step: step(), hidden: veiled() });
    const kState = (): KState => ({ set: set(), k: kValue(), metric: metric(), hidden: veiled() });
    const tool = (): Tool => (TOOLS.includes(p.wz as Tool) ? (p.wz as Tool) : 'mv');
    const borderState = (): BorderState => ({ set: set(), points: points(), k: kValue(), metric: metric(), tool: tool(), at: spot(), selected, edited: String(p.pk) !== '', hidden: veiled() });
    const distState = (): DistanceState => ({ set: set(), q: query(), k: kValue(), metric: metric(), scale: (SCALE_IDS.includes(p.sc as Scale) ? p.sc : 'n') as Scale, hidden: veiled() });
    const effortState = (): EffortState => ({ examples: clampInt(p.an, 1, 1000000, 25), queries: clampInt(p.aq, 1, 1000, 1), hidden: veiled() });
    const tipState = (): TipState => ({ mine: parseStars(String(p.rt), FILMS.length, MY_STARS), k: clampInt(p.kk, 1, 7, 3), hidden: veiled() });
    const mythState = (): MythState => ({ which: clampInt(p.ir, 1, MYTHS, 1), hidden: veiled() });

    function message(): string {
      switch (mode()) {
        case 'finden':
          return findMessage(tv, findState()).text;
        case 'k':
          return kMessage(tv, kState()).text;
        case 'grenze':
          return note ?? borderMessage(tv, borderState()).text;
        case 'abstand':
          return distanceMessage(tv, distState()).text;
        case 'alltag':
          return p.al === 'tipp' ? tipMessage(tv, tipState()).text : effortMessage(tv, effortState()).text;
        case 'irrtum':
          return mythMessage(tv, mythState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }
    function result(): string | null {
      if (mode() === 'ueben') return null;
      if (veiled()) return '?';
      switch (mode()) {
        case 'finden': {
          const s = findState();
          return s.set.classes[findResult(s).vote.winner][lang];
        }
        case 'abstand': {
          const s = distState();
          const near = neighbours(s.set.train, s.q, s.metric, s.scale);
          return near.slice(0, 3).map((n) => `${s.set.classes[n.c][lang]} ${ctx.fmt.num(n.d, 2)}`).join(', ');
        }
        case 'alltag': {
          if (p.al !== 'tipp') return ctx.fmt.num(effortState().examples * effortState().queries);
          const t = tipResult(tipState()).tips[0];
          return t ? FILMS[t.item]![lang] : null;
        }
        default:
          return null;
      }
    }
    const LABELS: Record<Mode, string> = { finden: 'canvasFind', k: 'canvasK', grenze: 'canvasBorder', abstand: 'canvasDist', alltag: 'canvasEffort', irrtum: 'canvasMyth', ueben: 'canvasQuiz' };
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(mode() === 'alltag' && p.al === 'tipp' ? 'canvasTips' : LABELS[mode()]));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }

    function goTo(k: number): void {
      const next = Math.max(1, Math.min(FIND_STEPS, k));
      if (next !== step() || String(p.st) !== String(next)) ctx.set({ st: String(next) });
      ctx.announce(`${tr('stepOf', { i: next, n: FIND_STEPS })}: ${message()}`);
    }

    /* ---------------- Punkte bearbeiten ---------------- */
    function writePoints(next: readonly Point[]): void {
      ctx.set({ pk: encodePoints(next) });
    }
    function addPoint(c: Cls, at: Query): void {
      const list = [...points()];
      if (list.length >= MAX_POINTS) {
        note = tr('bLimit', { n: MAX_POINTS });
        return;
      }
      selected = list.length;
      list.push({ x: clampGrid(at.x), y: clampGrid(at.y), c });
      writePoints(list);
    }
    function usePoint(i: number): void {
      const list = [...points()];
      const pt = list[i];
      if (!pt) return;
      const t = tool();
      selected = i;
      if (t === 'del') {
        if (list.length === 1) {
          note = tr('bLast');
          return;
        }
        list.splice(i, 1);
        selected = null;
        writePoints(list);
      } else if (t === 'cl') {
        list[i] = { ...pt, c: ((pt.c + 1) % 3) as Cls };
        writePoints(list);
      }
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      note = null;
      const n = Number(id.replace(/^\D+-?/, ''));
      if (id.startsWith('pt-')) usePoint(n);
      else if (id.startsWith('tool-')) ctx.set({ wz: TOOLS.find((t) => t === id.slice(5)) ?? 'mv' });
      else if (id.startsWith('opt') && qVerdict !== 'ok') ctx.set({ qa: id.slice(3) }); // Nach der richtigen Antwort bleibt die Auswahl stehen
      else if (id.startsWith('k-')) ctx.set({ k: n });
      else if (id.startsWith('sc-')) ctx.set({ sc: SCALE_IDS.find((x) => x === id.slice(3)) ?? 'n' });
      else if (id.startsWith('myth-')) ctx.set({ ir: n });
      else if (id.startsWith('star-')) {
        const [, film, stars] = id.split('-').map(Number);
        const mine = [...tipState().mine];
        mine[film!] = mine[film!] === stars! ? 0 : stars!;
        ctx.set({ rt: mine.join('') });
      }
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    const hitAt = (px: number, py: number): string | null => {
      let best: string | null = null;
      let dist = Infinity;
      for (const h of hits) {
        if (px < h.r.x || px > h.r.x + h.r.w || py < h.r.y || py > h.r.y + h.r.h) continue;
        // Dicht liegende Punkte: der nächste zählt
        const d = Math.hypot(px - h.r.x - h.r.w / 2, py - h.r.y - h.r.h / 2);
        if (d < dist) [best, dist] = [h.id, d];
      }
      return best;
    };
    const onPlot = (px: number, py: number): boolean => !!frame && px >= frame.p.x && px <= frame.p.x + frame.p.w && py >= frame.p.y && py <= frame.p.y + frame.p.h;
    /** Ziehen: in „Nachbarn finden“ und „Abstand“ der neue Punkt, in „Grenze“ ein gespeicherter. */
    let drag: { kind: 'query' | 'point'; index: number; moved: boolean; sx: number; sy: number; id: string | null } | null = null;
    const movable = () => !ctx.locked && (mode() === 'finden' || mode() === 'abstand');
    function moveQuery(ptr: { px: number; py: number }): void {
      const at = frame!.at(ptr.px, ptr.py);
      const s = set();
      const x = value(s.features[0], clampGrid(at.x));
      const y = value(s.features[1], clampGrid(at.y));
      ctx.set(s.id === 'obst' ? { om: x, od: y } : { bh: x, bs: y });
      refresh();
    }
    surface.addTarget({
      contains: (px, py) => hitAt(px, py) !== null || (onPlot(px, py) && (movable() || mode() === 'grenze')),
      pointerDown(ptr) {
        const id = hitAt(ptr.px, ptr.py);
        drag = { kind: 'point', index: -1, moved: false, sx: ptr.px, sy: ptr.py, id };
        if (movable() && onPlot(ptr.px, ptr.py)) drag.kind = 'query';
        else if (id?.startsWith('pt-') && tool() === 'mv') drag.index = Number(id.slice(3));
        return true;
      },
      pointerMove(ptr) {
        if (!drag || !frame) return;
        if (!drag.moved && Math.hypot(ptr.px - drag.sx, ptr.py - drag.sy) < 4) return;
        drag.moved = true;
        if (drag.kind === 'query') moveQuery(ptr);
        else if (drag.index >= 0 && !ctx.locked) {
          const list = [...points()];
          const at = frame.at(ptr.px, ptr.py);
          list[drag.index] = { x: clampGrid(at.x), y: clampGrid(at.y), c: list[drag.index]!.c };
          selected = drag.index;
          note = null;
          writePoints(list);
          refresh();
        }
      },
      pointerUp(ptr) {
        const d = drag;
        drag = null;
        if (!d || d.moved) return;
        if (d.id) tap(d.id);
        else if (d.kind === 'query') moveQuery(ptr);
        else if (mode() === 'grenze' && frame && onPlot(ptr.px, ptr.py) && !ctx.locked) {
          note = null;
          if (tool().startsWith('a')) addPoint(Number(tool()[1]) as Cls, frame.at(ptr.px, ptr.py));
          else selected = null;
          refresh();
        }
      },
      hover(ptr) {
        surface.setCursor(ptr ? 'pointer' : '');
      },
      wheel: () => false,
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

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Anderer Datensatz: eigene Punkte verwerfen
          if (changed.has('ds') && !changed.has('pk')) ctx.set({ pk: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
          if (any('mode', 'ds') && !changed.has('st')) ctx.set({ st: '99' });
        }
        if (fresh || any('mode', 'ds', 'pk')) {
          if (!changed.has('pk') || fresh) selected = null;
        }
        if (fresh || any('mode')) {
          ctx.clock.pause();
          clockT = null;
          note = null;
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        note = null;
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'last') {
          ctx.clock.pause();
          clockT = null;
          goTo(id === 'first' ? 1 : id === 'last' ? FIND_STEPS : id === 'prev' ? step() - 1 : step() >= FIND_STEPS ? 1 : step() + 1);
        } else if (id === 'kminus' || id === 'kplus') ctx.set({ k: Math.max(1, Math.min(MAX_K, kValue() + (id === 'kplus' ? 1 : -1))) });
        else if (id === 'badd') addPoint((tool().startsWith('a') ? Number(tool()[1]) : 0) as Cls, spot());
        else if (id === 'breset') {
          selected = null;
          ctx.set({ pk: '' });
        } else if (id === 'mshow') ctx.set({ ir: (clampInt(p.ir, 1, MYTHS, 1) % MYTHS) + 1 });
        else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        ctx.announce(message());
        refresh();
      },
      tick(dt) {
        // Verdeckt läuft der Ablauf weiter: Ab „Sortieren“ zeigt er dann nur „?“
        if (!hasSteps(p)) {
          ctx.clock.pause();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= FIND_STEPS) goTo(1);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= stepSeconds) {
          if (step() >= FIND_STEPS) {
            clockT = null;
            ctx.clock.pause();
          } else {
            clockT = 0;
            goTo(step() + 1);
          }
        }
        refresh();
      },
      resetTime() {
        clockT = null;
        if (hasSteps(p)) goTo(1);
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        frame = null;
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'finden') frame = drawFind(v, r, findState());
        else if (m === 'k') drawK(v, r, kState());
        else if (m === 'grenze') frame = drawBorder(v, r, { ...borderState() });
        else if (m === 'abstand') frame = drawDistance(v, r, distState());
        else if (m === 'alltag') {
          if (p.al === 'tipp') drawTips(v, r, tipState());
          else drawEffort(v, r, effortState());
        } else if (m === 'irrtum') drawMyths(v, r, mythState());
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
