import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  AMOUNT_NAME,
  cellsAt,
  dissolveState,
  ease,
  FORM_ITEMS,
  FORM_NAME,
  FORM_SHAPE,
  FORM_START,
  formScore,
  formsText,
  growAmount,
  growAt,
  isMethod,
  isSubstance,
  isTemp,
  parseForms,
  RUN_T,
  SHAPE_NAME,
  SHAPES,
  SPOONS_MAX,
  SUBSTANCE,
  SUBSTANCES,
  type Localized,
  type Method,
  type Speed,
  type SubstanceId,
} from './model';
import { drawFormenView } from './scene-formen';
import { drawGitterView } from './scene-gitter';
import { drawLoesView, firstRestSpoon } from './scene-loesen';
import { drawQuiz } from './scene-quiz';
import { drawWachsView, METHOD_NAME } from './scene-wachsen';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'wachsen' | 'loesen' | 'gitter' | 'formen' | 'ueben';
type TimeKey = 'tw' | 'tg';

const isMode = (m: unknown, ...ms: Mode[]) => (ms as string[]).includes(String(m));
const substanceOptions = SUBSTANCES.map((id) => ({ value: id, label: SUBSTANCE[id].name }));
/** Dauer, bis ein Löffel geschüttet ist (s) */
const POUR_T = 0.8;

/**
 * Kristalle (Klasse 5–7): Kristalle aus Kochsalz, Alaun und Zucker durch
 * Verdunsten oder Abkühlen wachsen lassen, Lösen bis zum Bodensatz,
 * Teilchenbild des wachsenden Gitters, Kristallformen zuordnen; immer erst
 * vermuten.
 */
export default defineSimulation({
  id: 'kristalle',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'formen',
  layout: { aspect: 1.65, aspectNarrow: 0.5 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'wachsen', label: L('Kristalle wachsen', 'Grow crystals') },
        { value: 'loesen', label: L('Lösen', 'Dissolve') },
        { value: 'gitter', label: L('Teilchenbild', 'Particle model') },
        { value: 'formen', label: L('Formen', 'Shapes') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'wachsen',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Einstieg', 'basic') },
        { value: 'vertieft', label: L('vertieft', 'advanced') },
      ],
      default: 'einfach',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'ask', type: 'boolean', label: L('Erst vermuten', 'Predict first'), default: true, visibleIf: (v) => isMode(v.mode, 'wachsen', 'loesen', 'gitter') },
    { key: 'st', type: 'choice', label: L('Stoff', 'Substance'), options: substanceOptions, default: 'salz', visibleIf: (v) => isMode(v.mode, 'wachsen', 'loesen', 'gitter') },
    {
      key: 'wm',
      type: 'choice',
      label: L('Weg', 'Method'),
      options: [
        { value: 'verdunsten', label: L('Verdunsten', 'Evaporate') },
        { value: 'abkuehlen', label: L('Abkühlen', 'Cool down') },
      ],
      default: 'verdunsten',
      visibleIf: (v) => v.mode === 'wachsen',
    },
    {
      key: 'vs',
      type: 'choice',
      label: L('Tempo', 'Speed'),
      options: [
        { value: 'langsam', label: L('langsam', 'slow') },
        { value: 'schnell', label: L('schnell', 'fast') },
      ],
      default: 'langsam',
      visibleIf: (v) => v.mode === 'wachsen',
    },
    {
      key: 'vw',
      type: 'choice',
      label: L('Deine Vermutung', 'Your prediction'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'meist', label: AMOUNT_NAME.meist },
        { value: 'teil', label: AMOUNT_NAME.teil },
        { value: 'kaum', label: AMOUNT_NAME.kaum },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'wachsen' && !!v.ask,
    },
    { key: 'tw', type: 'number', label: L('Zeit', 'Time'), min: 0, max: RUN_T, step: 0.5, default: 0, unit: 's', visibleIf: (v) => v.mode === 'wachsen' },
    {
      key: 'lt',
      type: 'choice',
      label: L('Temperatur', 'Temperature'),
      options: [
        { value: '20', label: L('20 °C', '20 °C') },
        { value: '40', label: L('40 °C', '40 °C') },
        { value: '60', label: L('60 °C', '60 °C') },
        { value: '80', label: L('80 °C', '80 °C') },
      ],
      default: '20',
      visibleIf: (v) => v.mode === 'loesen',
    },
    { key: 'ls', type: 'number', label: L('Löffel', 'Spoons'), min: 0, max: SPOONS_MAX, step: 1, default: 0, visibleIf: (v) => v.mode === 'loesen' },
    {
      key: 'vl',
      type: 'choice',
      label: L('Deine Vermutung', 'Your prediction'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'immer', label: L('löst sich immer', 'keeps dissolving') },
        { value: 'grenze', label: L('Grenze', 'limit') },
        { value: 'fest', label: L('wird fest', 'turns solid') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'loesen' && !!v.ask,
    },
    {
      key: 'vt',
      type: 'choice',
      label: L('Deine Vermutung', 'Your prediction'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'groesser', label: L('größer', 'bigger') },
        { value: 'mehr', label: L('mehr Teilchen', 'more particles') },
        { value: 'weg', label: L('verschwinden', 'disappear') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'gitter' && !!v.ask,
    },
    { key: 'tg', type: 'number', label: L('Zeit', 'Time'), min: 0, max: RUN_T, step: 0.5, default: 0, unit: 's', visibleIf: (v) => v.mode === 'gitter' },
    { key: 'fz', type: 'text', label: L('Zuordnung', 'Matching'), default: FORM_START, visibleIf: () => false },
    { key: 'fs', type: 'number', label: L('Gewählter Kristall', 'Selected crystal'), min: 0, max: FORM_ITEMS.length, step: 1, default: 0, visibleIf: () => false },
    { key: 'fp', type: 'boolean', label: L('Geprüft', 'Checked'), default: false, visibleIf: (v) => v.mode === 'formen' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'wachsen'
      ? L('Stoff und Weg wählen, vermuten, dann „Start“.', 'Choose substance and method, predict, then “Start”.')
      : v.mode === 'loesen'
        ? L('Vermuten, dann Löffel für Löffel dazugeben.', 'Predict, then add spoon by spoon.')
        : v.mode === 'gitter'
          ? L('Vermuten, dann „Start“: Der Kristall wächst.', 'Predict, then “Start”: the crystal grows.')
          : v.mode === 'formen'
            ? L('Kristall antippen, dann die Form. Zum Schluss „Prüfen“.', 'Tap a crystal, then its shape. Finally “Check”.')
            : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'start', label: L('Start', 'Start'), primary: true, visibleIf: (v) => isMode(v.mode, 'wachsen', 'gitter') },
    { id: 'spoon', label: L('Löffel dazu', 'Add a spoon'), primary: true, visibleIf: (v) => v.mode === 'loesen' },
    { id: 'again', label: L('Neu anfangen', 'Start again'), visibleIf: (v) => isMode(v.mode, 'wachsen', 'loesen', 'gitter') },
    { id: 'formcheck', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'formen' },
    { id: 'formnew', label: L('Neu anfangen', 'Start again'), visibleIf: (v) => v.mode === 'formen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Lösung', 'Answer'), spoiler: true },
  ],
  presets: [
    { id: 'salzVerdunsten', label: L('Kochsalz verdunsten: Würfel', 'Evaporate salt: cubes'), values: { mode: 'wachsen', st: 'salz', wm: 'verdunsten', vs: 'langsam', ask: false, vw: 'offen', tw: RUN_T } },
    { id: 'alaunKuehlen', label: L('Alaun abkühlen: Kristall am Faden', 'Cool alum: crystal on a thread'), values: { mode: 'wachsen', st: 'alaun', wm: 'abkuehlen', vs: 'langsam', ask: false, vw: 'offen', tw: RUN_T } },
    { id: 'salzKuehlen', label: L('Kochsalz abkühlen: fast nichts (vertieft)', 'Cool salt: hardly anything (advanced)'), values: { mode: 'wachsen', st: 'salz', wm: 'abkuehlen', vs: 'langsam', lvl: 'vertieft', ask: false, vw: 'offen', tw: RUN_T } },
    { id: 'kandis', label: L('Zucker: Kandis am Faden', 'Sugar: rock candy on a thread'), values: { mode: 'wachsen', st: 'zucker', wm: 'abkuehlen', vs: 'langsam', ask: false, vw: 'offen', tw: RUN_T } },
    { id: 'schnell', label: L('Schnell abgekühlt: viele kleine Kristalle', 'Cooled quickly: many small crystals'), values: { mode: 'wachsen', st: 'alaun', wm: 'abkuehlen', vs: 'schnell', ask: false, vw: 'offen', tw: RUN_T } },
    { id: 'vermuten', label: L('Erst vermuten: Kochsalz abkühlen', 'Predict first: cool salt'), values: { mode: 'wachsen', st: 'salz', wm: 'abkuehlen', vs: 'langsam', ask: true, vw: 'offen', tw: 0 } },
    { id: 'loesen', label: L('Lösen bis zum Bodensatz', 'Dissolve until some stays'), values: { mode: 'loesen', st: 'salz', lt: '20', ls: 8, ask: false, vl: 'offen' } },
    { id: 'warmAlaun', label: L('Warmes Wasser löst mehr Alaun (vertieft)', 'Warm water dissolves more alum (advanced)'), values: { mode: 'loesen', st: 'alaun', lt: '60', ls: 5, lvl: 'vertieft', ask: false, vl: 'offen' } },
    { id: 'gitterSalz', label: L('Teilchenbild: Würfel wächst', 'Particle model: cube grows'), values: { mode: 'gitter', st: 'salz', ask: false, vt: 'offen', tg: RUN_T } },
    { id: 'gitterAlaun', label: L('Teilchenbild: Alaun', 'Particle model: alum'), values: { mode: 'gitter', st: 'alaun', ask: false, vt: 'offen', tg: RUN_T } },
    { id: 'formen', label: L('Formen zuordnen', 'Match the shapes'), values: { mode: 'formen', fz: FORM_START, fs: 0, fp: false } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    bench: 'labortisch.webp',
    salzkristall: 'salzkristall.webp',
    alaunkristall: 'alaunkristall.webp',
    kandis: 'kandis.webp',
    teeloeffel: 'teeloeffel.webp',
    schneeflocke: 'schneeflocke.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasW'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    let colors = readAtomColors();

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    new TapTarget(surfaceEl, {
      hit: (px, py) => {
        const x = px / scale;
        const y = py / scale;
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i]!;
          if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id;
        }
        return null;
      },
      onTap: (id) => tap(id),
    });

    let running = false;
    let runT = 0;
    /** Löffel wird geschüttet: Fortschritt 0…1 oder null */
    let pour: number | null = null;
    let warnUntil = 0;
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl !== 'vertieft';
    const still = () => prefersReducedMotion();
    const play = () => {
      if (!still()) ctx.clock.play();
    };
    const sub = (): SubstanceId => (isSubstance(p.st) ? p.st : 'salz');
    const method = (): Method => (isMethod(p.wm) ? p.wm : 'verdunsten');
    const speed = (): Speed => (p.vs === 'schnell' ? 'schnell' : 'langsam');
    const temp = (): number => Number(isTemp(p.lt) ? p.lt : '20');
    const spoons = (): number => Math.max(0, Math.min(SPOONS_MAX, Math.round(p.ls)));
    const timeKey = (): TimeKey | null => (p.mode === 'wachsen' ? 'tw' : p.mode === 'gitter' ? 'tg' : null);
    const now = (key: TimeKey) => (running && timeKey() === key ? runT : (p[key] as number));
    const guessKey = (): 'vw' | 'vl' | 'vt' | null => (p.mode === 'wachsen' ? 'vw' : p.mode === 'loesen' ? 'vl' : p.mode === 'gitter' ? 'vt' : null);
    const guess = (): string => {
      const k = guessKey();
      return k ? String(p[k]) : 'offen';
    };
    const needGuess = () => !!p.ask && guess() === 'offen';
    const formSel = () => Math.max(-1, Math.min(FORM_ITEMS.length - 1, Math.round(p.fs) - 1));
    const warn = () => {
      warnUntil = time + 2.5;
      play();
      ctx.requestRender();
    };
    const askFirst = () => {
      ctx.announce(ctx.t('guessFirst'));
      warn();
    };

    function tap(id: string): void {
      const parts = id.split(':');
      const kind = parts[0];
      const val = parts[1];
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      if (kind === 'st' && val && isSubstance(val)) {
        running = false;
        pour = null;
        const k = guessKey();
        const tk = timeKey();
        ctx.set({ st: val, ...(k ? { [k]: 'offen' } : {}), ...(tk ? { [tk]: 0 } : {}), ...(p.mode === 'loesen' ? { ls: 0 } : {}) });
        return;
      }
      if (kind === 'wm' && val && isMethod(val)) {
        running = false;
        ctx.set({ wm: val, vw: 'offen', tw: 0 });
        return;
      }
      if (kind === 'lt' && val && isTemp(val)) {
        ctx.set({ lt: val });
        return;
      }
      if (kind === 'guess' && val) {
        const k = guessKey();
        if (!k) return;
        const tk = timeKey();
        if (tk && now(tk) > 0) return; // während und nach dem Versuch nicht mehr ändern
        if (k === 'vl' && spoons() > 0) return;
        ctx.set({ [k]: val });
        return;
      }
      if (kind === 'kr' && val !== undefined) {
        const i = Number(val);
        if (!Number.isInteger(i) || i < 0 || i >= FORM_ITEMS.length) return;
        ctx.set({ fs: formSel() === i && !p.fp ? 0 : i + 1 });
        return;
      }
      if (kind === 'fo' && val !== undefined) {
        const j = Number(val);
        if (!Number.isInteger(j) || j < 0 || j >= SHAPES.length) return;
        const sel = formSel();
        if (sel < 0) {
          ctx.announce(ctx.lang === 'de' ? 'Tippe erst einen Kristall an.' : 'Tap a crystal first.');
          warn();
          return;
        }
        const a = parseForms(p.fz);
        a[sel] = SHAPES[j]!;
        // nächster Kristall ohne Form wird gleich ausgewählt
        const next = a.findIndex((x, i) => !x && i !== sel);
        ctx.set({ fz: formsText(a), fs: next >= 0 ? next + 1 : 0, fp: false });
        return;
      }
    }

    const runCheck = () => {
      const res = checkTask(task, p.qa);
      verdict = res;
      if (res === 'invalid') return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(ctx.t(res === 'ok' ? 'qOk' : 'qNo'));
    };

    const updateReadouts = () => {
      const mode = p.mode as Mode;
      const lang = ctx.lang;
      let key = '–';
      if (mode === 'wachsen') {
        const t = now('tw');
        const st = growAt(sub(), method(), t);
        const a = growAmount(sub(), method());
        ctx.readout(
          'info',
          tr('rdGrow', {
            s: SUBSTANCE[sub()].name[lang],
            m: METHOD_NAME[method()][lang],
            c: t >= RUN_T ? `${fmt.num(st.crystals, st.crystals < 10 ? 1 : 0)} g ${lang === 'de' ? 'Kristalle' : 'crystals'}` : '…',
          }),
        );
        key = tr('keyGrow', { a: AMOUNT_NAME[a][lang] });
      } else if (mode === 'loesen') {
        const d = dissolveState(sub(), temp(), spoons());
        ctx.readout(
          'info',
          tr('rdLoes', {
            s: SUBSTANCE[sub()].name[lang],
            t: temp(),
            n: spoons(),
            c: d.saturated ? (lang === 'de' ? 'gesättigt, Bodensatz' : 'saturated, sediment') : lang === 'de' ? 'alles gelöst' : 'all dissolved',
          }),
        );
        key = tr('keyLoes', { n: firstRestSpoon(sub(), temp()) });
      } else if (mode === 'gitter') {
        ctx.readout('info', tr('rdGitter', { s: SUBSTANCE[sub()].name[lang], n: cellsAt(sub(), ease(now('tg') / RUN_T)) }));
        key = ctx.t('keyGitter');
      } else if (mode === 'formen') {
        const a = parseForms(p.fz);
        const sc = formScore(a);
        ctx.readout('info', tr('rdForm', { g: sc.given, r: p.fp ? (lang === 'de' ? `, ${sc.right} richtig` : `, ${sc.right} right`) : '' }));
        key = tr('keyForm', { r: FORM_ITEMS.map((it) => `${FORM_NAME[it][lang]}: ${SHAPE_NAME[FORM_SHAPE[it]][lang]}`).join(', ') });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { wachsen: 'canvasW', loesen: 'canvasL', gitter: 'canvasG', formen: 'canvasF', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasW';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    /** Lauf starten; ohne Bewegung gleich ans Ende */
    function startRun(key: TimeKey): void {
      if (still()) {
        running = false;
        ctx.set({ [key]: RUN_T });
        return;
      }
      running = true;
      runT = 0;
      if (p[key] !== 0) ctx.set({ [key]: 0 });
      play();
    }

    const start = () => {
      const key = timeKey();
      if (!key) return;
      if (needGuess()) {
        askFirst();
        return;
      }
      startRun(key);
    };

    const addSpoon = () => {
      if (needGuess()) {
        askFirst();
        return;
      }
      if (spoons() >= SPOONS_MAX || pour !== null) return;
      if (still()) {
        ctx.set({ ls: spoons() + 1 });
        return;
      }
      pour = 0;
      play();
    };

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (!fresh && source === 'input' && ['tw', 'tg', 'mode', 'st', 'wm', 'vs', 'ls'].some((k) => changed.has(k))) {
          running = false;
          pour = null;
        }
        // Anderer Stoff oder Weg: neue Vermutung, Versuch von vorn (nur bei eigener Eingabe, nicht bei geteilten Links)
        if (source === 'input') {
          if (changed.has('st') || changed.has('wm') || changed.has('vs')) {
            const k = guessKey();
            const tk = timeKey();
            if (k && !changed.has(k)) ctx.set({ [k]: 'offen' });
            if (tk && !changed.has(tk)) ctx.set({ [tk]: 0 });
            if (p.mode === 'loesen' && changed.has('st') && !changed.has('ls')) ctx.set({ ls: 0 });
          }
        }
        if (isMode(p.mode, 'wachsen', 'loesen', 'gitter')) play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'start') return start();
        if (id === 'spoon') return addSpoon();
        if (id === 'again') {
          running = false;
          pour = null;
          const k = guessKey();
          ctx.set({ ...(k ? { [k]: 'offen' } : {}), tw: 0, tg: 0, ls: 0 });
          return;
        }
        if (id === 'formcheck') {
          const a = parseForms(p.fz);
          const sc = formScore(a);
          if (sc.given < FORM_ITEMS.length) {
            ctx.announce(ctx.lang === 'de' ? 'Ordne erst allen vier Kristallen eine Form zu.' : 'Give all four crystals a shape first.');
            warn();
            return;
          }
          ctx.set({ fp: true, fs: 0 });
          ctx.announce(ctx.lang === 'de' ? `${sc.right} von 4 richtig` : `${sc.right} of 4 right`);
          return;
        }
        if (id === 'formnew') {
          ctx.set({ fz: FORM_START, fs: 1, fp: false });
          return;
        }
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        time += h;
        if (pour !== null && p.mode === 'loesen') {
          pour = Math.min(1, pour + h / POUR_T);
          if (pour >= 1) {
            pour = null;
            ctx.set({ ls: Math.min(SPOONS_MAX, spoons() + 1) });
          }
        }
        const key = timeKey();
        if (running && key) {
          runT = Math.min(RUN_T, runT + h);
          if (runT >= RUN_T) {
            running = false;
            if (p[key] !== RUN_T) ctx.set({ [key]: RUN_T });
          }
        }
        if ((still() || isMode(p.mode, 'formen', 'ueben')) && !running && pour === null && time > warnUntil) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        running = false;
        pour = null;
      },
      render() {
        const g = surfaceEl.begin();
        colors = readAtomColors(surfaceEl.canvas);
        const k = Math.max(1, Math.min(1.5, Math.min(surfaceEl.width / 900, surfaceEl.height / 520)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surfaceEl.width / k, h: surfaceEl.height / k };
        hits = [];
        const v: View = {
          g,
          th: ctx.theme,
          colors,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: still(),
        };
        const mode = p.mode as Mode;
        const w = time < warnUntil;
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'wachsen') {
          drawWachsView(v, r, { id: sub(), method: method(), speed: speed(), t: now('tw'), running, ask: p.ask, guess: p.vw, simple: simple(), warn: w });
        } else if (mode === 'loesen') {
          drawLoesView(v, r, { id: sub(), temp: temp(), spoons: spoons(), pour, ask: p.ask, guess: p.vl, simple: simple(), warn: w });
        } else if (mode === 'gitter') {
          drawGitterView(v, r, { id: sub(), t: now('tg'), running, ask: p.ask, guess: p.vt, simple: simple(), warn: w });
        } else if (mode === 'formen') {
          drawFormenView(v, r, { forms: parseForms(p.fz), sel: formSel(), checked: p.fp, simple: simple(), warn: w });
        } else {
          drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries: qTries, score });
        }
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => tap(h.id) })));
        }
      },
      destroy: () => surfaceEl.destroy(),
    };
  },
});
