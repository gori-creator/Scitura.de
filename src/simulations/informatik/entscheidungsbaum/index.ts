import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { askInTree, treeNodeAt, treeQuestionCount, type DecisionNode, type MixKind } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { DATASETS, dataSet, type DataSet } from './datasets';
import { cleanPath, decodeTree, decodeWishes, depthTable, encodeTree, encodeWishes, learn, learnPhases, nearestLimit, nextMixed, offers, questionText, report, testRun, type LearnPhase } from './model';
import { PRESETS } from './presets';
import { drawHand, handMessage, type HandState } from './scene-build';
import { dataMessage, drawData, type DataState } from './scene-data';
import { depthMessage, drawDepth, type DepthState, type Shown } from './scene-depth';
import { drawLearn, learnMessage, type LearnState } from './scene-learn';
import { drawQuiz, judgeText } from './scene-quiz';
import { drawTest, testMessage, type TestState } from './scene-test';
import { STRINGS } from './strings';
import { checkTask, judgeBuild, makeTask, type TreeTask, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'daten' | 'hand' | 'lernen' | 'testen' | 'tiefe' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = { lernen: 2.4, testen: 1.1 } as const;
/** Ansichten mit Schritten (vor, zurück, abspielen). */
const hasSteps = (v: Values) => v.mode === 'lernen' || v.mode === 'testen';

/**
 * Entscheidungsbaum: Beispieldaten ansehen, Baum selbst bauen, lernen lassen,
 * mit neuen Beispielen testen, Überanpassung erkennen, Aufgaben.
 */
export default defineSimulation({
  id: 'entscheidungsbaum',
  animated: true,
  animatedIf: (v) => hasSteps(v),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'daten', label: L('Daten', 'Data') },
        { value: 'hand', label: L('Selbst bauen', 'Build it yourself') },
        { value: 'lernen', label: L('Lernen lassen', 'Let it learn') },
        { value: 'testen', label: L('Testen', 'Test') },
        { value: 'tiefe', label: L('Zu tief?', 'Too deep?') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'hand',
    },
    {
      key: 'ds',
      type: 'choice',
      label: L('Beispiele', 'Examples'),
      options: DATASETS.map((d) => ({ value: d.id, label: d.label })),
      default: 'tiere',
      visibleIf: (v) => v.mode !== 'tiefe' && v.mode !== 'ueben',
    },
    {
      key: 'da',
      type: 'choice',
      label: L('Datenteil', 'Part of the data'),
      options: [
        { value: 'train', label: L('Trainingsdaten', 'training data') },
        { value: 'test', label: L('Testdaten', 'test data') },
      ],
      default: 'train',
      visibleIf: (v) => v.mode === 'daten',
    },
    {
      key: 'dt',
      type: 'choice',
      label: L('Geprüft wird mit', 'Check with'),
      options: [
        { value: 'test', label: L('Testdaten', 'test data') },
        { value: 'train', label: L('Trainingsdaten', 'training data') },
      ],
      default: 'test',
      visibleIf: (v) => v.mode === 'testen',
    },
    { key: 'ex', type: 'text', label: L('Gewähltes Beispiel', 'Selected example'), default: '1', maxLength: 2, control: false },
    { key: 'bt', type: 'text', label: L('Eigener Baum', 'Your own tree'), default: '', maxLength: 120, control: false },
    { key: 'kn', type: 'text', label: L('Gewählter Ast', 'Selected branch'), default: '', maxLength: 6, control: false },
    { key: 'gw', type: 'text', label: L('Gewählte Grenzen', 'Chosen limits'), default: '', maxLength: 20, control: false },
    { key: 'vs', type: 'boolean', label: L('Aufteilung vorab zeigen', 'Show the split in advance'), default: true, visibleIf: (v) => v.mode === 'hand' },
    {
      key: 'bq',
      type: 'choice',
      label: L('Welcher Baum?', 'Which tree?'),
      options: [
        { value: 'gelernt', label: L('gelernt', 'learned') },
        { value: 'eigen', label: L('selbst gebaut', 'built by you') },
      ],
      default: 'gelernt',
      visibleIf: (v) => v.mode === 'testen',
    },
    {
      key: 'mx',
      type: 'choice',
      label: L('Maß für „gemischt“', 'Measure for “mixed”'),
      options: [
        { value: 'gini', label: L('Gini', 'Gini') },
        { value: 'entropy', label: L('Entropie', 'entropy') },
        { value: 'errors', label: L('Fehleranteil', 'error share') },
      ],
      default: 'gini',
      visibleIf: (v) => v.mode === 'lernen',
    },
    { key: 'mt', type: 'number', label: L('Erlaubte Tiefe', 'Allowed depth'), min: 1, max: 4, step: 1, default: 3, visibleIf: (v) => v.mode === 'lernen' || (v.mode === 'testen' && v.bq === 'gelernt') },
    {
      key: 'oh',
      type: 'choice',
      label: L('Beim Lernen weglassen', 'Leave out when learning'),
      options: [
        { value: '-', label: L('nichts', 'nothing') },
        { value: '0', label: L('Säugetiere', 'mammals') },
        { value: '1', label: L('Vögel', 'birds') },
        { value: '2', label: L('Fische', 'fish') },
      ],
      default: '-',
      visibleIf: (v) => v.ds === 'tiere' && (v.mode === 'lernen' || (v.mode === 'testen' && v.bq === 'gelernt')),
    },
    { key: 'fr', type: 'text', label: L('Gezeigte Rechnung', 'Calculation shown'), default: '', maxLength: 1, control: false },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 4, control: false },
    { key: 'td', type: 'number', label: L('Erlaubte Tiefe', 'Allowed depth'), min: 0, max: 6, step: 1, default: 1, visibleIf: (v) => v.mode === 'tiefe' },
    {
      key: 'pk',
      type: 'choice',
      label: L('Punkte zeigen', 'Show points'),
      options: [
        { value: 'beide', label: L('alle', 'all') },
        { value: 'train', label: L('Training', 'training') },
        { value: 'test', label: L('Test', 'test') },
      ],
      default: 'train',
      visibleIf: (v) => v.mode === 'tiefe',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    {
      key: 'qa',
      type: 'text',
      label: L('Deine Antwort', 'Your answer'),
      default: '',
      maxLength: 60,
      placeholder: L('Nummer oder Zahl', 'number'),
      help: L('Beim Baumbauen füllt sich das Feld von selbst.', 'When you build a tree, this field fills itself.'),
      visibleIf: (v) => v.mode === 'ueben',
    },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'skip', label: L('Nächstes Beispiel', 'Next example'), visibleIf: (v) => v.mode === 'testen' },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'clear', label: L('Baum leeren', 'Clear the tree'), visibleIf: (v) => v.mode === 'hand' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'daten'
      ? L('Welche Merkmale haben alle Beispiele einer Klasse gemeinsam?', 'Which features do all examples of a class share?')
      : v.mode === 'hand'
        ? L('Wähle einen gemischten Ast und dann eine Frage, die ihn gut trennt.', 'Select a mixed branch, then a question that separates it well.')
        : v.mode === 'lernen'
          ? L('Rate zuerst, welche Frage gewinnt. „Nächster Schritt“ setzt sie ein. Tippe eine Frage an, um die Rechnung zu sehen.', 'First guess which question wins. “Next step” puts it in. Tap a question to see the calculation.')
          : v.mode === 'testen'
            ? L('Sag bei jedem Beispiel voraus, wo es landet, bevor du weiterklickst.', 'Predict where each example will end up before you click on.')
            : v.mode === 'tiefe'
              ? L('Erhöhe die Tiefe und vergleiche beide Fehlerkurven.', 'Increase the depth and compare both error curves.')
              : L('Aufgabe lesen, Antwort antippen, eintragen oder Baum bauen, dann „Prüfen“.', 'Read the task, tap or enter an answer or build the tree, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Angaben', 'Details') },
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
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit im laufenden Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;

    // Üben
    let task: TreeTask = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    /** „Weiter“ im verdeckten Zustand angetippt: Meldung statt wortlos nichts. */
    let blocked = false;
    const intOf = (s: unknown, lo: number, hi: number) => Math.max(lo, Math.min(hi, /^\d+$/.test(String(s)) ? Number(s) : lo));
    const ds = (): DataSet => (p.mode === 'tiefe' ? dataSet('obst') : dataSet(String(p.ds)));
    const without = (): number | null => (p.ds === 'tiere' && p.oh !== '-' ? Number(p.oh) : null);

    /** Gelernter Baum mit seinen Schritten; bleibt gespeichert, solange sich nichts ändert. */
    let learned: { sig: string; tree: DecisionNode; phases: LearnPhase[] } | null = null;
    function learning() {
      const mix = (p.mode === 'lernen' ? p.mx : 'gini') as MixKind;
      const sig = [p.ds, mix, p.mt, without()].join('|');
      if (learned?.sig !== sig) {
        const { tree, steps } = learn(ds(), { mix, maxDepth: Number(p.mt), without: without() });
        learned = { sig, tree, phases: learnPhases(steps, tree) };
      }
      return learned;
    }
    const ownTree = () => decodeTree(String(p.bt), ds());
    const isBuild = () => p.mode === 'ueben' && task.build !== null;
    /** Baum, an dem gerade gebaut wird: eigene Ansicht oder Aufgabe. */
    const site = () => (isBuild() ? { set: task.build!.ds, tree: decodeTree(String(p.qa), task.build!.ds) } : { set: ds(), tree: ownTree() });

    const isTest = () => (p.mode === 'daten' ? p.da : p.dt) === 'test';
    const rows = () => (isTest() ? ds().test : ds().train);
    const dataState = (): DataState => ({ rows: rows(), test: isTest(), at: intOf(p.ex, 1, rows().length) - 1, hidden: veiled() });
    const handState = (): HandState => {
      const tree = ownTree();
      return { tree, path: cleanPath(tree, String(p.kn)), wishes: decodeWishes(String(p.gw), ds()), preview: Boolean(p.vs) && !veiled() };
    };
    const learnState = (): LearnState => {
      const { phases } = learning();
      const f = /^\d$/.test(String(p.fr)) ? Number(p.fr) : null;
      return { phases, at: intOf(p.st, 0, phases.length - 1), mix: p.mx as MixKind, feature: f, without: without(), hidden: veiled(), blocked };
    };
    const testState = (): TestState => {
      const own = p.bq === 'eigen';
      const tree = own ? ownTree() : learning().tree;
      const stops = testRun(tree, rows());
      return { tree, rows: rows(), stops, at: intOf(p.st, 0, stops.length), test: isTest(), own, without: own ? null : without(), hidden: veiled() };
    };
    const depthState = (): DepthState => ({ rows: depthTable(dataSet('obst')), depth: Number(p.td), show: p.pk as Shown, hidden: veiled() });

    const last = (): number => (p.mode === 'lernen' ? learning().phases.length - 1 : p.mode === 'testen' ? testState().stops.length : 0);
    const step = (): number => intOf(p.st, 0, last());

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      const m = mode();
      if (m === 'ueben') return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      if (m === 'daten') return dataMessage(tv, ds(), dataState()).text;
      if (m === 'hand') return handMessage(tv, ds(), handState()).text;
      if (m === 'lernen') return learnMessage(tv, ds(), learnState()).text;
      if (m === 'testen') return testMessage(tv, ds(), testState()).text;
      return depthMessage(tv, depthState()).text;
    }
    function goTo(k: number): void {
      const next = Math.max(0, Math.min(last(), k));
      // Verdeckt nicht weiter lernen: Der nächste Schritt setzt die gesuchte Frage ein
      if (veiled() && mode() === 'lernen' && next > step()) {
        blocked = true;
        ctx.announce(message());
        return;
      }
      if (String(p.st) !== String(next)) ctx.set({ st: String(next), fr: '' });
      ctx.announce(message());
    }

    /* ---------------- Bauen ---------------- */
    /** Neuen Baum übernehmen; danach zum nächsten gemischten Ast springen. */
    function setTree(tree: DecisionNode, path: string): void {
      const code = encodeTree(tree);
      ctx.set(isBuild() ? { qa: code, kn: path } : { bt: code, kn: path });
    }
    function buildTap(kind: string, a: string): boolean {
      // Ein richtig gelöster Baum lässt sich ansehen, aber nicht mehr umbauen
      if (isBuild() && qVerdict === 'ok' && ['cut', 'ask', 'less', 'more'].includes(kind)) return true;
      const { set, tree } = site();
      const path = cleanPath(tree, String(p.kn));
      const wishes = decodeWishes(String(p.gw), set);
      const node = treeNodeAt(tree, path)!;
      if (kind === 'node') ctx.set({ kn: a });
      else if (kind === 'nav') {
        if (a === 'up') ctx.set({ kn: path.slice(0, -1) });
        else if (a === 'mixed') ctx.set({ kn: nextMixed(tree, set) ?? path });
        else if (node.question) ctx.set({ kn: path + a });
      } else if (kind === 'cut') setTree(askInTree(tree, path, null, set.classes.length), path);
      else if (kind === 'ask') {
        const o = offers(set, node.rows as DataSet['train'], wishes)[Number(a)];
        if (!o?.useful || node.question) return true;
        const next = askInTree(tree, path, o.question, set.classes.length);
        ctx.announce(questionText(set, o.question, lang, ctx.fmt));
        setTree(next, nextMixed(next, set) ?? path);
      } else if (kind === 'less' || kind === 'more') {
        const f = Number(a);
        const o = offers(set, node.rows as DataSet['train'], wishes)[f];
        if (!o?.limits.length) return true;
        const at = o.limits.indexOf(nearestLimit(o.limits, o.question.limit)!) + (kind === 'more' ? 1 : -1);
        const limit = o.limits[Math.max(0, Math.min(o.limits.length - 1, at))]!;
        wishes.set(f, limit);
        ctx.set({ gw: encodeWishes(wishes) });
        ctx.announce(questionText(set, { feature: f, limit }, lang, ctx.fmt));
      } else return false;
      return true;
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (buildTap(kind, a)) {
        // Weiterbauen nimmt eine alte Rückmeldung weg, eine Lösung bleibt stehen
        if (qVerdict !== 'ok' && qTries < 2) qVerdict = null;
      } else if (kind === 'row') {
        const s = dataState();
        const n = s.rows.length;
        const at = a === 'prev' ? (s.at + n - 1) % n : a === 'next' ? (s.at + 1) % n : Number(a);
        ctx.set({ ex: String(at + 1) });
      } else if (kind === 'rank') ctx.set({ fr: a });
      else if (kind === 'depth') ctx.set({ td: Number(a) });
      else if (id.startsWith('opt')) {
        // Nach der richtigen Antwort bleibt die Auswahl stehen
        if (qVerdict !== 'ok') ctx.set({ qa: id.slice(3) });
        refresh();
        return;
      }
      if (mode() !== 'ueben') ctx.announce(message());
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
      const why = task.build && res === 'wrong' ? judgeBuild(task.build, String(p.qa)) : null;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo') + (why ? ` ${judgeText(tv, why)}` : ''));
    }

    /* ---------------- Anzeige ---------------- */
    /** Zusatzangaben und Ergebnis je Ansicht. */
    function details(): { key: string | null; res: string | null } {
      const m = mode();
      if (m === 'ueben') return { key: null, res: null };
      if (m === 'daten') {
        const s = dataState();
        return { key: ds().goal[lang], res: ds().classes[s.rows[s.at]!.label]!.one[lang] };
      }
      if (m === 'tiefe') {
        const r = depthState().rows[Number(p.td)]!;
        return { key: tr('rQuestions', { n: r.questions }), res: tr('rDepth', { a: r.train, b: r.test }) };
      }
      if (m === 'testen') {
        const s = testState();
        const r = report(s.tree, s.rows, ds().classes.length);
        return { key: ds().goal[lang], res: tr('rTest', { k: r.right, n: r.total }) };
      }
      const tree = m === 'hand' ? handState().tree : learning().tree;
      const r = report(tree, ds().train, ds().classes.length);
      return { key: ds().goal[lang], res: `${tr('rQuestions', { n: treeQuestionCount(tree) })}; ${tr('rTest', { k: r.right, n: r.total })}` };
    }
    function refresh(): void {
      const names: Record<Mode, string> = { daten: 'canvasData', hand: 'canvasHand', lernen: 'canvasLearn', testen: 'canvasTest', tiefe: 'canvasDepth', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(names[mode()]));
      const d = details();
      ctx.readout('info', message());
      ctx.readout('key', d.key);
      ctx.readout('res', d.res);
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        blocked = false;
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        const flow = ['mode', 'ds', 'da', 'dt', 'bq', 'mx', 'mt', 'oh'];
        // Andere Daten oder anderer Baum: Der Ablauf beginnt von vorn
        if (source === 'input') {
          if (changed.has('ds')) ctx.set({ bt: '', kn: '', gw: '', ex: '1' });
          else if (any('da', 'dt')) ctx.set({ ex: '1' });
          if (changed.has('mode')) ctx.set({ kn: '', gw: '' });
          if (any(...flow)) ctx.set({ st: '0', fr: '' });
        }
        if (fresh || any(...flow)) {
          ctx.clock.pause();
          clockT = null;
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (source === 'input' && changed.has('qn')) ctx.set(changed.has('qa') ? { kn: '', gw: '' } : { qa: '', kn: '', gw: '' });
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        blocked = false;
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'last' || id === 'skip') {
          ctx.clock.pause();
          clockT = null;
          if (id === 'skip') {
            // Bis zum Blatt dieses Beispiels, danach zum nächsten Blatt
            const next = testState().stops.findIndex((t, i) => i > step() && t.result !== null);
            goTo(step() >= last() ? 0 : next < 0 ? last() : next);
          } else goTo(id === 'first' ? 0 : id === 'last' ? last() : id === 'prev' ? step() - 1 : step() >= last() ? 0 : step() + 1);
        } else if (id === 'clear') ctx.set({ bt: '', kn: '', gw: '' });
        else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '', kn: '', gw: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!hasSteps(p) || veiled()) {
          ctx.clock.pause();
          if (veiled() && mode() === 'lernen') {
            blocked = true;
            ctx.announce(message());
            refresh();
          }
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= last()) goTo(0);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT < STEP_TIME[p.mode === 'lernen' ? 'lernen' : 'testen']) return;
        if (step() >= last()) {
          clockT = null;
          ctx.clock.pause();
        } else {
          clockT = 0;
          goTo(step() + 1);
        }
        refresh();
      },
      resetTime() {
        blocked = false;
        clockT = null;
        if (hasSteps(p)) goTo(0);
        refresh();
      },
      hiddenChange() {
        blocked = false;
        refresh();
      },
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
        if (m === 'daten') drawData(v, r, ds(), dataState());
        else if (m === 'hand') drawHand(v, r, ds(), handState());
        else if (m === 'lernen') drawLearn(v, r, ds(), learnState());
        else if (m === 'testen') drawTest(v, r, ds(), testState());
        else if (m === 'tiefe') drawDepth(v, r, ds(), depthState());
        else {
          const wishes = task.build ? decodeWishes(String(p.gw), task.build.ds) : new Map<number, number>();
          drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score, path: String(p.kn), wishes });
        }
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
