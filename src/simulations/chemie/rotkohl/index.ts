import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors, readIndicatorColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  cabbageHue,
  detCase,
  detScore,
  detText,
  dilutedPH,
  DILUTION_NAME,
  dropsAt,
  HUE_NAME,
  isKind,
  isSample,
  kindOf,
  KIND_NAME,
  mixPH,
  parseDet,
  parseRow,
  parseTested,
  ROW,
  ROW_START,
  rowCorrect,
  rowText,
  RUN_T,
  SAFT,
  SAFT_STEPS,
  SAMPLE,
  SAMPLES,
  sampleKind,
  swapRow,
  testedText,
  VINEGAR_MAX,
  vinegarToUseUp,
  type Dilution,
  type Localized,
  type SampleId,
} from './model';
import { drawDetView } from './scene-detektiv';
import { drawMixView, MIX_DONE } from './scene-mischen';
import { drawPruefView } from './scene-pruefen';
import { drawQuiz } from './scene-quiz';
import { drawRowView } from './scene-reihe';
import { drawSaftView } from './scene-saft';
import { drawStripView } from './scene-streifen';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'saft' | 'pruefen' | 'reihe' | 'streifen' | 'mischen' | 'detektiv' | 'ueben';
type TimeKey = 'tp' | 'tz' | 'ta';

const sampleOptions = SAMPLES.map((id) => ({ value: id, label: SAMPLE[id].name }));
const isMode = (m: unknown, ...ms: Mode[]) => (ms as string[]).includes(String(m));
const kindGuess = [
  { value: 'offen', label: L('noch offen', 'not yet') },
  { value: 'sauer', label: L('sauer', 'acidic') },
  { value: 'neutral', label: L('neutral', 'neutral') },
  { value: 'alkalisch', label: L('alkalisch', 'alkaline') },
];
/** Geschwindigkeit beim Zutropfen (mL je Sekunde) */
const DRIP_RATE = 5;

/**
 * Rotkohlsaft als Anzeiger (Klasse 5–7): Rotkohlsaft herstellen,
 * Haushaltsstoffe prüfen, Gläser von sauer nach alkalisch ordnen, mit dem
 * Teststreifen vergleichen und verdünnen, Essig in Natronlösung tropfen,
 * unbekannte Flüssigkeiten erkennen; immer erst vermuten.
 */
export default defineSimulation({
  id: 'rotkohl',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'reihe' && v.mode !== 'detektiv',
  layout: { aspect: 1.65, aspectNarrow: 0.5, aspectPhone: 0.4 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'pruefen', label: L('Prüfen', 'Test') },
        { value: 'saft', label: L('Saft herstellen', 'Make the juice') },
        { value: 'reihe', label: L('Ordnen', 'Order') },
        { value: 'streifen', label: L('Teststreifen', 'Test strip') },
        { value: 'mischen', label: L('Zutropfen', 'Drip in') },
        { value: 'detektiv', label: L('Detektiv', 'Detective') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'pruefen',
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
    { key: 'ask', type: 'boolean', label: L('Erst vermuten', 'Predict first'), default: true, visibleIf: (v) => isMode(v.mode, 'saft', 'pruefen', 'streifen', 'mischen') },
    { key: 'vg', type: 'choice', label: L('Stoff', 'Substance'), options: sampleOptions, default: 'zitrone', visibleIf: (v) => isMode(v.mode, 'pruefen', 'streifen') },
    // Prüfen
    { key: 'vp', type: 'choice', label: L('Deine Vermutung', 'Your prediction'), options: kindGuess, default: 'offen', visibleIf: (v) => v.mode === 'pruefen' && !!v.ask },
    { key: 'tp', type: 'number', label: L('Zeit', 'Time'), min: 0, max: RUN_T, step: 0.5, default: 0, unit: 's', visibleIf: (v) => v.mode === 'pruefen' },
    // Saft herstellen
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 0, max: SAFT_STEPS - 1, step: 1, default: 0, visibleIf: (v) => v.mode === 'saft' },
    {
      key: 'va',
      type: 'choice',
      label: L('Deine Vermutung', 'Your prediction'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'rot', label: L('rot', 'red') },
        { value: 'violett', label: L('violett', 'violet') },
        { value: 'blau', label: L('blau', 'blue') },
        { value: 'gruen', label: L('grün', 'green') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'saft' && !!v.ask,
    },
    { key: 'ta', type: 'number', label: L('Ziehen lassen', 'Steeping'), min: 0, max: RUN_T, step: 0.5, default: 0, unit: 's', visibleIf: (v) => v.mode === 'saft' && v.st === 3 },
    // Ordnen
    { key: 'ro', type: 'text', label: L('Reihenfolge', 'Order'), default: ROW_START, visibleIf: () => false },
    { key: 'rs', type: 'number', label: L('Gewähltes Glas', 'Selected tube'), min: 0, max: ROW.length, step: 1, default: 0, visibleIf: () => false },
    { key: 'rp', type: 'boolean', label: L('Geprüft', 'Checked'), default: false, visibleIf: (v) => v.mode === 'reihe' },
    // Teststreifen
    {
      key: 'vd',
      type: 'choice',
      label: L('Verdünnung', 'Dilution'),
      options: [
        { value: '0', label: DILUTION_NAME[0] },
        { value: '1', label: L('1 : 10', '1 : 10') },
        { value: '2', label: L('1 : 100', '1 : 100') },
      ],
      default: '0',
      visibleIf: (v) => v.mode === 'streifen',
    },
    { key: 'vz', type: 'choice', label: L('Deine Vermutung', 'Your prediction'), options: kindGuess, default: 'offen', visibleIf: (v) => v.mode === 'streifen' && !!v.ask },
    { key: 'tz', type: 'number', label: L('Zeit', 'Time'), min: 0, max: RUN_T, step: 0.5, default: 0, unit: 's', visibleIf: (v) => v.mode === 'streifen' },
    // Zutropfen
    {
      key: 'vm',
      type: 'choice',
      label: L('Deine Vermutung', 'Your prediction'),
      options: [
        { value: 'offen', label: L('noch offen', 'not yet') },
        { value: 'blau', label: L('bleibt blau', 'stays blue') },
        { value: 'pink', label: L('violett, dann pink', 'violet, then pink') },
        { value: 'gruen', label: L('wird grün', 'turns green') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'mischen' && !!v.ask,
    },
    { key: 'me', type: 'number', label: L('Essig', 'Vinegar'), min: 0, max: VINEGAR_MAX, step: 1, default: 0, unit: 'mL', visibleIf: (v) => v.mode === 'mischen' },
    // Detektiv
    { key: 'dn', type: 'number', label: L('Fall', 'Case'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => v.mode === 'detektiv' },
    { key: 'dt', type: 'text', label: L('Geprüft', 'Tested'), default: '000', visibleIf: () => false },
    { key: 'da', type: 'text', label: L('Antworten', 'Answers'), default: 'ooo', visibleIf: () => false },
    { key: 'dp', type: 'boolean', label: L('Ausgewertet', 'Checked'), default: false, visibleIf: (v) => v.mode === 'detektiv' },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'pruefen'
      ? L('Stoff antippen, vermuten, dann „Tropfen dazu“.', 'Tap a substance, predict, then “Add drops”.')
      : v.mode === 'saft'
        ? L('Vermute die Farbe, dann Schritt für Schritt weiter.', 'Predict the colour, then go on step by step.')
        : v.mode === 'reihe'
          ? L('Zwei Gläser antippen tauscht sie. Zum Schluss „Prüfen“.', 'Tapping two tubes swaps them. Finally “Check”.')
          : v.mode === 'streifen'
            ? L('Stoff und Verdünnung wählen, vermuten, dann „Prüfen“.', 'Choose substance and dilution, predict, then “Test”.')
            : v.mode === 'mischen'
              ? L('Vermuten, dann Essig zutropfen.', 'Predict, then add vinegar drop by drop.')
              : v.mode === 'detektiv'
                ? L('Glas antippen, Farbe ansehen, zuordnen, dann „Prüfen“.', 'Tap a tube, look at the colour, classify, then “Check”.')
                : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'drops', label: L('Tropfen dazu', 'Add drops'), primary: true, visibleIf: (v) => v.mode === 'pruefen' },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'saft' },
    { id: 'dip', label: L('Prüfen', 'Test'), primary: true, visibleIf: (v) => v.mode === 'streifen' },
    { id: 'drip', label: L('Zutropfen', 'Add drop by drop'), primary: true, visibleIf: (v) => v.mode === 'mischen' },
    { id: 'plus', label: L('+ 2 mL Essig', '+ 2 mL vinegar'), visibleIf: (v) => v.mode === 'mischen' },
    { id: 'again', label: L('Neu anfangen', 'Start again'), visibleIf: (v) => isMode(v.mode, 'saft', 'pruefen', 'streifen', 'mischen') },
    { id: 'rowcheck', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'reihe' },
    { id: 'rowmix', label: L('Neu mischen', 'Shuffle'), visibleIf: (v) => v.mode === 'reihe' },
    { id: 'detcheck', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'detektiv' },
    { id: 'detnew', label: L('Neuer Fall', 'New case'), visibleIf: (v) => v.mode === 'detektiv' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Lösung', 'Answer'), spoiler: true },
  ],
  presets: [
    { id: 'zitrone', label: L('Zitronensaft wird rot', 'Lemon juice turns red'), values: { mode: 'pruefen', vg: 'zitrone', ask: false, vp: 'offen', tp: RUN_T } },
    { id: 'leitung', label: L('Leitungswasser bleibt violett', 'Tap water stays violet'), values: { mode: 'pruefen', vg: 'leitung', ask: false, vp: 'offen', tp: RUN_T } },
    { id: 'seife', label: L('Seifenlösung wird blaugrün', 'Soap solution turns blue-green'), values: { mode: 'pruefen', vg: 'seife', ask: false, vp: 'offen', tp: RUN_T } },
    { id: 'kalk', label: L('Kalkwasser (nur Lehrkraft)', 'Limewater (teacher only)'), values: { mode: 'pruefen', vg: 'kalk', lvl: 'vertieft', ask: false, vp: 'offen', tp: RUN_T } },
    { id: 'reihe', label: L('Sechs Gläser ordnen', 'Order six tubes'), values: { mode: 'reihe', ro: ROW_START, rs: 0, rp: false } },
    { id: 'saft', label: L('Rotkohlsaft selbst herstellen', 'Make red cabbage juice'), values: { mode: 'saft', st: 0, va: 'offen', ask: true, ta: 0 } },
    { id: 'streifen', label: L('Teststreifen gegen Rotkohlsaft', 'Test strip versus red cabbage juice'), values: { mode: 'streifen', vg: 'essig', vd: '0', lvl: 'vertieft', ask: false, vz: 'offen', tz: RUN_T } },
    { id: 'verduennt', label: L('Verdünnter Essig bleibt sauer', 'Diluted vinegar stays acidic'), values: { mode: 'streifen', vg: 'essig', vd: '2', lvl: 'vertieft', ask: false, vz: 'offen', tz: RUN_T } },
    { id: 'mischen', label: L('Essig in Natronlösung tropfen', 'Vinegar into baking soda solution'), values: { mode: 'mischen', me: 20, ask: false, vm: 'offen' } },
    { id: 'mischenEnde', label: L('Natron aufgebraucht: pink (vertieft)', 'Baking soda used up: pink (advanced)'), values: { mode: 'mischen', me: 50, lvl: 'vertieft', ask: false, vm: 'offen' } },
    { id: 'detektiv', label: L('Detektiv: drei unbekannte Flüssigkeiten', 'Detective: three unknown liquids'), values: { mode: 'detektiv', dn: 1, dt: '000', da: 'ooo', dp: false } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    zitronensaft: 'zitronensaft.webp',
    essig: 'essig.webp',
    sprudelwasser: 'sprudelwasser.webp',
    natron: 'natron.webp',
    fluessigseife: 'fluessigseife.webp',
    salmiakreiniger: 'salmiakreiniger.webp',
    rotkohl: 'rotkohl.webp',
    wasser: 'wasser.webp',
    laborflasche: 'laborflasche.webp',
    bench: 'labortisch.webp',
    rack: 'staender.webp',
    rack5: 'staender-5.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasP'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    let colors = readAtomColors();
    let pal = readIndicatorColors();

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
    /** Zutropfen: aktuelle Menge beim Laufen und Ziel */
    let mixMl = 0;
    let mixTarget = 0;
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
    const sample = (): SampleId => (isSample(p.vg) ? p.vg : 'zitrone');
    const dil = (): Dilution => (p.vd === '1' ? 1 : p.vd === '2' ? 2 : 0);
    const step = () => Math.max(0, Math.min(SAFT_STEPS - 1, Math.round(p.st)));
    const timeKey = (): TimeKey | null => (p.mode === 'pruefen' ? 'tp' : p.mode === 'streifen' ? 'tz' : p.mode === 'saft' && step() === 3 ? 'ta' : null);
    const now = (key: TimeKey) => (running && timeKey() === key ? runT : (p[key] as number));
    const ml = () => (running && p.mode === 'mischen' ? mixMl : p.me);
    const guessKey = (): 'vp' | 'vz' | 'va' | 'vm' | null => (p.mode === 'pruefen' ? 'vp' : p.mode === 'streifen' ? 'vz' : p.mode === 'saft' ? 'va' : p.mode === 'mischen' ? 'vm' : null);
    const guess = (): string => {
      const k = guessKey();
      return k ? String(p[k]) : 'offen';
    };
    const needGuess = () => !!p.ask && guess() === 'offen';
    const rowSel = () => Math.max(-1, Math.min(ROW.length - 1, Math.round(p.rs) - 1));
    const caseN = () => Math.max(1, Math.round(p.dn));
    const warn = () => {
      warnUntil = time + 2.5;
      play();
      ctx.requestRender();
    };
    const askFirst = () => {
      ctx.announce(ctx.t('guessFirst'));
      warn();
    };

    /** Saft: zu Schritt i gehen (ab Schritt 4 erst vermuten) */
    const goStep = (i: number) => {
      const to = Math.max(0, Math.min(SAFT_STEPS - 1, i));
      if (to >= 3 && needGuess()) {
        askFirst();
        return;
      }
      running = false;
      ctx.set({ st: to, ta: to > 3 ? RUN_T : 0 });
      if (to === 3) startRun('ta');
    };

    function tap(id: string): void {
      const parts = id.split(':');
      const kind = parts[0];
      const val = parts[1];
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      if (kind === 'vg' && val && isSample(val)) {
        running = false;
        const k = guessKey();
        const tk = timeKey();
        ctx.set({ vg: val, ...(k ? { [k]: 'offen' } : {}), ...(tk ? { [tk]: 0 } : {}) });
        return;
      }
      if (kind === 'guess' && val) {
        const k = guessKey();
        if (!k) return;
        const tk = timeKey();
        if (k === 'va' && step() >= 3) return; // Saft: nach dem Ziehen nicht mehr ändern
        if (k === 'vm' && ml() > 0) return;
        if (tk && k !== 'va' && now(tk) > 0) return; // während und nach dem Versuch nicht mehr ändern
        ctx.set({ [k]: val });
        return;
      }
      if (kind === 'step' && val !== undefined) {
        goStep(Number(val));
        return;
      }
      if (kind === 'pos' && val !== undefined) {
        const i = Number(val);
        if (!Number.isInteger(i) || i < 0 || i >= ROW.length) return;
        const sel = rowSel();
        if (sel < 0) ctx.set({ rs: i + 1 });
        else if (sel === i) ctx.set({ rs: 0 });
        else ctx.set({ ro: rowText(swapRow(parseRow(p.ro), sel, i)), rs: 0, rp: false });
        return;
      }
      if (kind === 'test' && val !== undefined) {
        const i = Number(val);
        if (!Number.isInteger(i) || i < 0 || i > 2) return;
        const t = parseTested(p.dt);
        t[i] = true;
        ctx.set({ dt: testedText(t) });
        return;
      }
      if (kind === 'ans' && val !== undefined && isKind(parts[2])) {
        const i = Number(val);
        if (!Number.isInteger(i) || i < 0 || i > 2) return;
        if (!parseTested(p.dt)[i]) {
          ctx.announce(ctx.lang === 'de' ? 'Erst das Glas prüfen.' : 'Test the tube first.');
          warn();
          return;
        }
        const a = parseDet(p.da);
        a[i] = parts[2];
        ctx.set({ da: detText(a), dp: false });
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

    const hue = (pH: number) => HUE_NAME[cabbageHue(pH)][ctx.lang];
    const kindName = (pH: number) => KIND_NAME[kindOf(pH)][ctx.lang];

    const updateReadouts = () => {
      const mode = p.mode as Mode;
      let key = '–';
      if (mode === 'pruefen') {
        const s = SAMPLE[sample()];
        const t = now('tp');
        ctx.readout('info', tr('rdTest', { p: s.name[ctx.lang], c: t >= RUN_T ? `${hue(s.pH)}, ${kindName(s.pH)}` : `${dropsAt(t)} / 6` }));
        key = tr('keyKind', { k: `${hue(s.pH)}, ${kindName(s.pH)}` });
      } else if (mode === 'saft') {
        ctx.readout('info', tr('rdSaft', { n: step() + 1, s: SAFT[step()]!.title[ctx.lang] }));
        key = HUE_NAME.violet[ctx.lang];
      } else if (mode === 'reihe') {
        const ok = rowCorrect(parseRow(p.ro));
        ctx.readout('info', p.rp ? tr('rdRow', { k: ok.filter(Boolean).length }) : ctx.t('rdRowOpen'));
        key = tr('keyRow', {
          r: ROW.slice()
            .sort((a, b) => SAMPLE[a].pH - SAMPLE[b].pH)
            .map((id) => SAMPLE[id].short[ctx.lang])
            .join(' – '),
        });
      } else if (mode === 'streifen') {
        const pH = dilutedPH(sample(), dil());
        ctx.readout('info', tr('rdStrip', { p: SAMPLE[sample()].name[ctx.lang], d: DILUTION_NAME[dil()][ctx.lang], c: now('tz') >= RUN_T ? kindName(pH) : '…' }));
        key = tr('keyKind', { k: kindName(pH) });
      } else if (mode === 'mischen') {
        const m = ml();
        ctx.readout('info', tr('rdMix', { m: fmt.num(m, m % 1 ? 1 : 0), c: hue(mixPH(m)) }));
        key = tr('keyMix', { m: fmt.num(vinegarToUseUp(), 1) });
      } else if (mode === 'detektiv') {
        const c = detCase(caseN());
        const t = parseTested(p.dt).filter(Boolean).length;
        const a = parseDet(p.da).filter(Boolean).length;
        ctx.readout('info', tr('rdDet', { n: caseN(), t, a }));
        key = tr('keyDet', { r: c.map((id, i) => `${'ABC'[i]}: ${SAMPLE[id].name[ctx.lang]} (${KIND_NAME[sampleKind(id)][ctx.lang]})`).join(', ') });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { saft: 'canvasA', pruefen: 'canvasP', reihe: 'canvasR', streifen: 'canvasT', mischen: 'canvasM', detektiv: 'canvasD', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasP';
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

    /** Essig zutropfen bis `target` mL */
    const dripTo = (target: number) => {
      if (needGuess()) {
        askFirst();
        return;
      }
      const to = Math.min(VINEGAR_MAX, target);
      if (still()) {
        running = false;
        ctx.set({ me: to });
        return;
      }
      mixMl = p.me;
      mixTarget = to;
      running = true;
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
        if (!fresh && source === 'input' && ['tp', 'tz', 'ta', 'me', 'mode', 'vg', 'vd', 'st'].some((k) => changed.has(k))) running = false;
        // Anderer Stoff, andere Verdünnung: neue Vermutung, Versuch von vorn (nur bei eigener Eingabe, nicht bei geteilten Links)
        if (source === 'input') {
          if (changed.has('vg') || changed.has('vd')) {
            const k = guessKey();
            const tk = timeKey();
            if (k && !changed.has(k)) ctx.set({ [k]: 'offen' });
            if (tk && !changed.has(tk)) ctx.set({ [tk]: 0 });
          }
          if (changed.has('st') && !changed.has('ta')) ctx.set({ ta: step() > 3 ? RUN_T : 0 });
          if (changed.has('dn')) ctx.set({ dt: '000', da: 'ooo', dp: false });
        }
        if (isMode(p.mode, 'saft', 'pruefen', 'streifen', 'mischen')) play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'drops' || id === 'dip') return start();
        if (id === 'next') return goStep(step() + 1);
        if (id === 'drip') return dripTo(Math.max(MIX_DONE + 5, p.me + 10));
        if (id === 'plus') {
          if (needGuess()) return askFirst();
          running = false;
          ctx.set({ me: Math.min(VINEGAR_MAX, p.me + 2) });
          return;
        }
        if (id === 'again') {
          running = false;
          const k = guessKey();
          ctx.set({ ...(k ? { [k]: 'offen' } : {}), tp: 0, tz: 0, ta: 0, me: 0, ...(p.mode === 'saft' ? { st: 0 } : {}) });
          return;
        }
        if (id === 'rowcheck') {
          ctx.set({ rp: true, rs: 0 });
          const n = rowCorrect(parseRow(p.ro)).filter(Boolean).length;
          ctx.announce(ctx.lang === 'de' ? `${n} von 6 richtig` : `${n} of 6 right`);
          return;
        }
        if (id === 'rowmix') {
          // neue, reproduzierbare Mischung aus der bisherigen Reihenfolge
          const a = parseRow(p.ro);
          const b = [a[3]!, a[0]!, a[5]!, a[1]!, a[4]!, a[2]!];
          ctx.set({ ro: rowText(rowCorrect(b).every(Boolean) ? ROW_START.split('').map(Number) : b), rs: 0, rp: false });
          return;
        }
        if (id === 'detcheck') {
          const sc = detScore(caseN(), parseDet(p.da));
          if (sc.given === 0) {
            ctx.announce(ctx.lang === 'de' ? 'Ordne erst die Gläser zu.' : 'Classify the tubes first.');
            warn();
            return;
          }
          ctx.set({ dp: true });
          ctx.announce(ctx.lang === 'de' ? `${sc.right} von 3 richtig` : `${sc.right} of 3 right`);
          return;
        }
        if (id === 'detnew') {
          ctx.set({ dn: caseN() >= 99 ? 1 : caseN() + 1, dt: '000', da: 'ooo', dp: false });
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
        if (running && p.mode === 'mischen') {
          mixMl = Math.min(mixTarget, mixMl + h * DRIP_RATE);
          if (mixMl >= mixTarget - 1e-9) {
            running = false;
            ctx.set({ me: Math.round(mixTarget) });
          }
        } else {
          const key = timeKey();
          if (running && key) {
            runT = Math.min(RUN_T, runT + h * 1.5);
            if (runT >= RUN_T) {
              running = false;
              if (p[key] !== RUN_T) ctx.set({ [key]: RUN_T });
            }
          }
        }
        if ((still() || isMode(p.mode, 'reihe', 'detektiv', 'ueben')) && !running && time > warnUntil) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        running = false;
      },
      render() {
        const g = surfaceEl.begin();
        colors = readAtomColors(surfaceEl.canvas);
        pal = readIndicatorColors(surfaceEl.canvas);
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
          pal,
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
        } else if (mode === 'pruefen') {
          drawPruefView(v, r, { id: sample(), t: now('tp'), running, ask: p.ask, guess: p.vp, simple: simple(), warn: w });
        } else if (mode === 'saft') {
          drawSaftView(v, r, { step: step(), t: step() === 3 ? now('ta') : step() > 3 ? RUN_T : 0, running, ask: p.ask, guess: p.va, simple: simple(), warn: w });
        } else if (mode === 'reihe') {
          drawRowView(v, r, { order: parseRow(p.ro), sel: rowSel(), checked: p.rp, simple: simple(), warn: w });
        } else if (mode === 'streifen') {
          drawStripView(v, r, { id: sample(), dil: dil(), t: now('tz'), running, ask: p.ask, guess: p.vz, simple: simple(), warn: w });
        } else if (mode === 'mischen') {
          drawMixView(v, r, { ml: ml(), running, ask: p.ask, guess: p.vm, simple: simple(), warn: w });
        } else if (mode === 'detektiv') {
          drawDetView(v, r, { n: caseN(), tested: parseTested(p.dt), answers: parseDet(p.da), checked: p.dp, simple: simple(), warn: w });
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
