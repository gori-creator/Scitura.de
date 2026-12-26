import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  ACID_MAX,
  co2After,
  cycleState,
  fizzRight,
  fizzState,
  GAS,
  GAS_MAX,
  GAS_MAX_SIMPLE,
  GASES,
  hardRange,
  hardRight,
  HEAT_STEPS,
  isCycleStep,
  isGas,
  isHardExp,
  isKettleL,
  isSample,
  isTreat,
  isWater,
  limeRight,
  limeState,
  RANGE_NAME,
  SAMPLE,
  SAMPLES,
  SOAP_MAX,
  STEP_ACTION,
  STEP_SOLID,
  TREAT,
  TREATS,
  WATER,
  WATERS,
  type CycleStep,
  type GasId,
  type HardExp,
  type KettleL,
  type Localized,
  type SampleId,
  type TreatId,
  type WaterId,
} from './model';
import { drawAcidView, FIZZ_NAME } from './scene-saeure';
import { drawHardView, HARD_GUESS_NAME } from './scene-haerte';
import { drawLimeView, LIME_GUESS_NAME, turbidLevel } from './scene-kalkwasser';
import { drawKreisView, HEAT_NAME, MASS_NAME, stepRight } from './scene-kreislauf';
import { drawQuiz } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'kreislauf' | 'kalkwasser' | 'saeure' | 'haerte' | 'ueben';
type AnimKind = 'step' | 'gas' | 'acid' | 'run' | 'soap' | 'descale';

const isMode = (m: unknown, ...ms: Mode[]) => (ms as string[]).includes(String(m));

/** Dauer der Abläufe (s) */
const DUR: Record<AnimKind, number> = { step: 3.2, gas: 1.1, acid: 1.3, run: 2.6, soap: 0.6, descale: 1.6 };

const guessOpts = (names: Record<string, Localized>) => [{ value: 'offen', label: L('noch offen', 'not yet') }, ...Object.entries(names).map(([value, label]) => ({ value, label }))];

/**
 * Kalk und Carbonate (Klasse 8–11): technischer Kalkkreislauf, Kalkwasser
 * als Nachweis für Kohlenstoffdioxid, Carbonate und Hydrogencarbonate mit
 * Säure oder Hitze, Wasserhärte; immer erst vermuten.
 */
export default defineSimulation({
  id: 'kalk',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  layout: { aspect: 1.65, aspectNarrow: 0.5, aspectPhone: 0.4 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'kreislauf', label: L('Kalkkreislauf', 'Lime cycle') },
        { value: 'kalkwasser', label: L('Kalkwasser', 'Limewater') },
        { value: 'saeure', label: L('Carbonat und Säure', 'Carbonate and acid') },
        { value: 'haerte', label: L('Wasserhärte', 'Water hardness') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'kreislauf',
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
    { key: 'ask', type: 'boolean', label: L('Erst vermuten', 'Predict first'), default: true, visibleIf: (v) => v.mode !== 'ueben' },
    // Kalkkreislauf
    { key: 'ks', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 3, step: 1, default: 0, visibleIf: (v) => v.mode === 'kreislauf' },
    { key: 'vb', type: 'choice', label: L('Vermutung Brennen', 'Prediction burning'), options: guessOpts(MASS_NAME), default: 'offen', visibleIf: (v) => v.mode === 'kreislauf' && !!v.ask },
    { key: 'vl', type: 'choice', label: L('Vermutung Löschen', 'Prediction slaking'), options: guessOpts(HEAT_NAME), default: 'offen', visibleIf: (v) => v.mode === 'kreislauf' && !!v.ask },
    { key: 'va', type: 'choice', label: L('Vermutung Abbinden', 'Prediction setting'), options: guessOpts(MASS_NAME), default: 'offen', visibleIf: (v) => v.mode === 'kreislauf' && !!v.ask },
    // Kalkwasser
    { key: 'gs', type: 'choice', label: L('Gas', 'Gas'), options: GASES.map((id) => ({ value: id, label: GAS[id].name })), default: 'atem', visibleIf: (v) => v.mode === 'kalkwasser' },
    { key: 'gn', type: 'number', label: L('Portionen', 'Portions'), min: 0, max: GAS_MAX, step: 1, default: 0, visibleIf: (v) => v.mode === 'kalkwasser' },
    { key: 'vg', type: 'choice', label: L('Deine Vermutung', 'Your prediction'), options: guessOpts(LIME_GUESS_NAME), default: 'offen', visibleIf: (v) => v.mode === 'kalkwasser' && !!v.ask },
    // Carbonat und Säure
    { key: 'pr', type: 'choice', label: L('Probe', 'Sample'), options: SAMPLES.map((id) => ({ value: id, label: SAMPLE[id].name })), default: 'marmor', visibleIf: (v) => v.mode === 'saeure' },
    { key: 'sa', type: 'choice', label: L('Säure oder Hitze', 'Acid or heat'), options: TREATS.map((id) => ({ value: id, label: TREAT[id].name })), default: 'hcl', visibleIf: (v) => v.mode === 'saeure' },
    { key: 'sn', type: 'number', label: L('Portionen', 'Portions'), min: 0, max: ACID_MAX, step: 1, default: 0, visibleIf: (v) => v.mode === 'saeure' },
    { key: 'vp', type: 'choice', label: L('Deine Vermutung', 'Your prediction'), options: guessOpts(FIZZ_NAME), default: 'offen', visibleIf: (v) => v.mode === 'saeure' && !!v.ask },
    // Wasserhärte
    { key: 'wa', type: 'choice', label: L('Wasser', 'Water'), options: WATERS.map((id) => ({ value: id, label: WATER[id].name })), default: 'hart', visibleIf: (v) => v.mode === 'haerte' },
    {
      key: 'he',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'eindampfen', label: L('Eindampfen', 'Evaporate') },
        { value: 'seife', label: L('Seifentest', 'Soap test') },
        { value: 'kocher', label: L('Wasserkocher', 'Kettle') },
      ],
      default: 'eindampfen',
      visibleIf: (v) => v.mode === 'haerte',
    },
    { key: 'hr', type: 'boolean', label: L('Versuch gelaufen', 'Experiment done'), default: false, visibleIf: (v) => v.mode === 'haerte' && v.he !== 'seife' },
    { key: 'hn', type: 'number', label: L('Portionen Seife', 'Soap portions'), min: 0, max: SOAP_MAX, step: 1, default: 0, visibleIf: (v) => v.mode === 'haerte' && v.he === 'seife' },
    {
      key: 'hl',
      type: 'choice',
      label: L('Liter gekocht', 'Litres boiled'),
      options: [
        { value: '1', label: L('1 L', '1 L') },
        { value: '10', label: L('10 L', '10 L') },
        { value: '100', label: L('100 L', '100 L') },
        { value: '365', label: L('365 L', '365 L') },
      ],
      default: '10',
      visibleIf: (v) => v.mode === 'haerte' && v.he === 'kocher',
    },
    { key: 'hk', type: 'boolean', label: L('Entkalkt', 'Descaled'), default: false, visibleIf: (v) => v.mode === 'haerte' && v.he === 'kocher' },
    { key: 'vw', type: 'choice', label: L('Deine Vermutung', 'Your prediction'), options: guessOpts(HARD_GUESS_NAME), default: 'offen', visibleIf: (v) => v.mode === 'haerte' && !!v.ask },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'kreislauf'
      ? L('Vermuten, dann „Nächster Schritt“: brennen, löschen, abbinden.', 'Predict, then “Next step”: burn, slake, set.')
      : v.mode === 'kalkwasser'
        ? L('Gas wählen, vermuten, dann „Gas einleiten“.', 'Choose a gas, predict, then “Pass in gas”.')
        : v.mode === 'saeure'
          ? L('Probe und Säure wählen, vermuten, dann „Säure dazu“ bzw. „Erhitzen“.', 'Choose sample and acid, predict, then “Add acid” or “Heat”.')
          : v.mode === 'haerte'
            ? L('Wasser und Versuch wählen, vermuten, dann starten.', 'Choose water and experiment, predict, then start.')
            : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'kreislauf' },
    { id: 'gas', label: L('Gas einleiten', 'Pass in gas'), primary: true, visibleIf: (v) => v.mode === 'kalkwasser' },
    { id: 'acid', label: L('Säure dazu', 'Add acid'), primary: true, visibleIf: (v) => v.mode === 'saeure' && v.sa !== 'heat' },
    { id: 'heat', label: L('Erhitzen', 'Heat'), primary: true, visibleIf: (v) => v.mode === 'saeure' && v.sa === 'heat' },
    { id: 'run', label: L('Versuch starten', 'Start experiment'), primary: true, visibleIf: (v) => v.mode === 'haerte' && v.he !== 'seife' },
    { id: 'soap', label: L('Seife dazu', 'Add soap'), primary: true, visibleIf: (v) => v.mode === 'haerte' && v.he === 'seife' },
    { id: 'descale', label: L('Entkalken mit Essig', 'Descale with vinegar'), visibleIf: (v) => v.mode === 'haerte' && v.he === 'kocher' },
    { id: 'again', label: L('Neu anfangen', 'Start again'), visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Lösung', 'Answer'), spoiler: true },
  ],
  presets: [
    { id: 'brennen', label: L('Kalkkreislauf: Brennen', 'Lime cycle: burning'), values: { mode: 'kreislauf', ks: 1, ask: false, vb: 'offen', vl: 'offen', va: 'offen' } },
    { id: 'loeschen', label: L('Löschen: Branntkalk wird heiß', 'Slaking: quicklime gets hot'), values: { mode: 'kreislauf', ks: 2, ask: false, vb: 'offen', vl: 'offen', va: 'offen' } },
    { id: 'abbinden', label: L('Mörtel bindet ab (vertieft)', 'Mortar sets (advanced)'), values: { mode: 'kreislauf', ks: 3, lvl: 'vertieft', ask: false, vb: 'offen', vl: 'offen', va: 'offen' } },
    { id: 'atem', label: L('Kalkwasser mit Ausatemluft', 'Limewater with exhaled air'), values: { mode: 'kalkwasser', gs: 'atem', gn: 3, ask: false, vg: 'offen' } },
    { id: 'luft', label: L('Luft: kaum trüb', 'Air: hardly cloudy'), values: { mode: 'kalkwasser', gs: 'luft', gn: 3, ask: false, vg: 'offen' } },
    { id: 'klar', label: L('Kalkwasser wird wieder klar (vertieft)', 'Limewater clears again (advanced)'), values: { mode: 'kalkwasser', gs: 'co2', gn: 8, lvl: 'vertieft', ask: false, vg: 'offen' } },
    { id: 'eierschale', label: L('Eierschale und Essig', 'Eggshell and vinegar'), values: { mode: 'saeure', pr: 'eierschale', sa: 'essig', sn: 3, ask: false, vp: 'offen' } },
    { id: 'sand', label: L('Sand und Säure: kein Carbonat', 'Sand and acid: no carbonate'), values: { mode: 'saeure', pr: 'sand', sa: 'hcl', sn: 2, ask: false, vp: 'offen' } },
    { id: 'backpulver', label: L('Backpulver: Natron erhitzen (vertieft)', 'Baking powder: heat baking soda (advanced)'), values: { mode: 'saeure', pr: 'natron', sa: 'heat', sn: HEAT_STEPS, lvl: 'vertieft', ask: false, vp: 'offen' } },
    { id: 'kesselstein', label: L('Hartes Wasser: Kesselstein', 'Hard water: scale'), values: { mode: 'haerte', wa: 'hart', he: 'kocher', hl: '365', hr: true, hk: false, ask: false, vw: 'offen' } },
    { id: 'seife', label: L('Seifentest', 'Soap test'), values: { mode: 'haerte', wa: 'hart', he: 'seife', hn: 4, ask: false, vw: 'offen' } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    bench: 'labortisch.webp',
    staender: 'staender.webp',
    stativ: 'stativ.webp',
    kalkstein: 'kalkstein.webp',
    eierschale: 'eierschale.webp',
    kesselstein: 'kesselstein.webp',
    natron: 'natron.webp',
    essig: 'essig.webp',
    marmor: 'marmor.webp',
    soda: 'soda.webp',
    sand: 'sand.webp',
    kochsalz: 'kochsalz.webp',
    loeschkalk: 'loeschkalk.webp',
    branntkalk: 'branntkalk.webp',
    brenner: 'brenner.webp',
    waage: 'digitalwaage.webp',
    laborflasche: 'laborflasche.webp',
    luftpumpe: 'luftpumpe.webp',
    strohhalm: 'strohhalm-farbig.webp',
    ziegelwand: 'ziegelwand.webp',
    gasflasche: 'gasflasche-klein.webp',
    dreifuss: 'dreifuss.webp',
    sprudelwasser: 'sprudelwasser.webp',
    seife: 'fluessigseife.webp',
    wasserkocher: 'wasserkocher.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasK'));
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

    /** laufender Ablauf (Zeitraffer, Bläschen …) */
    let anim: { kind: AnimKind; t: number } | null = null;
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
    const step = (): CycleStep => {
      const n = Math.round(p.ks);
      return isCycleStep(n) ? n : 0;
    };
    const gas = (): GasId => (isGas(p.gs) ? p.gs : 'atem');
    const gasMax = () => (simple() ? GAS_MAX_SIMPLE : GAS_MAX);
    const gasN = () => Math.max(0, Math.min(GAS_MAX, Math.round(p.gn)));
    const sample = (): SampleId => (isSample(p.pr) ? p.pr : 'marmor');
    const treat = (): TreatId => (isTreat(p.sa) ? p.sa : 'hcl');
    const acidN = () => Math.max(0, Math.min(ACID_MAX, Math.round(p.sn)));
    const water = (): WaterId => (isWater(p.wa) ? p.wa : 'hart');
    const hexp = (): HardExp => (isHardExp(p.he) ? p.he : 'eindampfen');
    const liters = (): KettleL => {
      const n = Number(p.hl);
      return isKettleL(n) ? n : 10;
    };
    const soapN = () => Math.max(0, Math.min(SOAP_MAX, Math.round(p.hn)));
    const prog = (k: AnimKind): number | null => (anim && anim.kind === k ? Math.min(1, anim.t / DUR[k]) : null);

    /** Vermutungs-Schlüssel der Ansicht (Kreislauf: je nach Schritt) */
    const guessKey = (): 'vb' | 'vl' | 'va' | 'vg' | 'vp' | 'vw' | null => {
      if (p.mode === 'kreislauf') {
        const s = step();
        return s === 0 ? 'vb' : s === 1 ? 'vl' : s === 2 ? 'va' : null;
      }
      return p.mode === 'kalkwasser' ? 'vg' : p.mode === 'saeure' ? 'vp' : p.mode === 'haerte' ? 'vw' : null;
    };
    const needGuess = () => {
      const k = guessKey();
      return !!p.ask && !!k && String(p[k]) === 'offen';
    };
    const warn = () => {
      warnUntil = time + 2.5;
      play();
      ctx.requestRender();
    };
    const askFirst = () => {
      ctx.announce(ctx.t('guessFirst'));
      warn();
    };
    const busy = () => anim !== null;

    function tap(id: string): void {
      const parts = id.split(':');
      const kind = parts[0];
      const val = parts[1];
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      if (kind === 'guess' && val) {
        const k = guessKey();
        if (!k || busy()) return;
        // nach dem Versuch nicht mehr ändern
        if (k === 'vg' && gasN() > 0) return;
        if (k === 'vp' && acidN() > 0) return;
        if (k === 'vw' && (p.hr || soapN() > 0)) return;
        ctx.set({ [k]: val });
        return;
      }
      if (busy()) return;
      if (kind === 'gs' && val && isGas(val)) ctx.set({ gs: val, gn: 0, vg: 'offen' });
      else if (kind === 'pr' && val && isSample(val)) ctx.set({ pr: val, sn: 0, vp: 'offen' });
      else if (kind === 'sa' && val && isTreat(val)) ctx.set({ sa: val, sn: 0, vp: 'offen' });
      else if (kind === 'wa' && val && isWater(val)) ctx.set({ wa: val, hr: false, hn: 0, hk: false, vw: 'offen' });
      else if (kind === 'he' && val && isHardExp(val)) ctx.set({ he: val, hr: false, hn: 0, hk: false });
      else if (kind === 'hl' && val && isKettleL(Number(val))) ctx.set({ hl: val as '1' | '10' | '100' | '365', hr: false, hk: false });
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
      if (mode === 'kreislauf') {
        const s = step();
        ctx.readout('info', tr('rdKreis', { s: STEP_SOLID[s][lang], m: fmt.num(cycleState(s).solid, 1) }));
        if (s < 3) {
          const next = (s + 1) as 1 | 2 | 3;
          const right = stepRight(next);
          key = `${STEP_ACTION[next][lang]}: ${(next === 2 ? HEAT_NAME[right as keyof typeof HEAT_NAME] : MASS_NAME[right as keyof typeof MASS_NAME])[lang]}`;
        } else key = lang === 'de' ? 'Der Kreis ist geschlossen: wieder 100 g Kalkstein.' : 'The cycle is closed: 100 g of limestone again.';
      } else if (mode === 'kalkwasser') {
        const st = limeState(co2After(gas(), gasN()));
        const words = lang === 'de' ? ['klar', 'leicht trüb', 'trüb', 'milchig'] : ['clear', 'faint', 'cloudy', 'milky'];
        ctx.readout('info', tr('rdLime', { g: GAS[gas()].name[lang], n: gasN(), c: words[turbidLevel(st.turbid)]! }));
        key = tr('keyLime', { a: LIME_GUESS_NAME[limeRight(limeState(co2After(gas(), Math.max(1, gasN()))))][lang] });
      } else if (mode === 'saeure') {
        const st = fizzState(sample(), treat(), acidN());
        ctx.readout('info', tr('rdAcid', { p: SAMPLE[sample()].name[lang], t: TREAT[treat()].short[lang], c: `${fmt.num(st.ml, 0)} mL CO₂` }));
        key = tr('keyAcid', { a: FIZZ_NAME[fizzRight(sample(), treat())][lang] });
      } else if (mode === 'haerte') {
        const c = WATER[water()].c;
        ctx.readout('info', tr('rdHard', { w: WATER[water()].name[lang], r: `${RANGE_NAME[hardRange(c)][lang]}${simple() ? '' : `, ${fmt.num(c, 1)} mmol/L`}` }));
        key = tr('keyHard', { a: HARD_GUESS_NAME[hardRight(water())][lang] });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { kreislauf: 'canvasK', kalkwasser: 'canvasW', saeure: 'canvasS', haerte: 'canvasH', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasK';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    /** Ablauf zu Ende: Zustand in die Parameter schreiben */
    function finish(kind: AnimKind): void {
      anim = null;
      if (kind === 'step') ctx.set({ ks: Math.min(3, step() + 1) });
      else if (kind === 'gas') ctx.set({ gn: Math.min(gasMax(), gasN() + 1) });
      else if (kind === 'acid') ctx.set({ sn: Math.min(ACID_MAX, acidN() + 1) });
      else if (kind === 'run') ctx.set({ hr: true, hk: false });
      else if (kind === 'soap') ctx.set({ hn: Math.min(SOAP_MAX, soapN() + 1) });
      else ctx.set({ hk: true });
    }

    function begin(kind: AnimKind): void {
      if (still()) {
        finish(kind);
        return;
      }
      anim = { kind, t: 0 };
      play();
      ctx.requestRender();
    }

    /** Versuchsknopf: erst vermuten, dann Ablauf starten */
    function trigger(kind: AnimKind, allowed: boolean, full: string): void {
      if (busy()) return;
      if (kind !== 'descale' && needGuess()) {
        askFirst();
        return;
      }
      if (!allowed) {
        ctx.announce(full);
        warn();
        return;
      }
      begin(kind);
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (!fresh && source === 'input' && ['mode', 'ks', 'gs', 'gn', 'pr', 'sa', 'sn', 'wa', 'he', 'hr', 'hn', 'hl', 'hk'].some((k) => changed.has(k))) anim = null;
        // Andere Auswahl über die Regler: Versuch von vorn (nur bei eigener Eingabe, nicht bei geteilten Links)
        if (source === 'input') {
          if ((changed.has('gs') && !changed.has('gn')) || (changed.has('lvl') && simple() && gasN() > GAS_MAX_SIMPLE)) ctx.set({ gn: 0, vg: 'offen' });
          if ((changed.has('pr') || changed.has('sa')) && !changed.has('sn')) ctx.set({ sn: 0, vp: 'offen' });
          if (changed.has('wa') && !changed.has('hr') && !changed.has('hn')) ctx.set({ hr: false, hn: 0, hk: false, vw: 'offen' });
          if ((changed.has('he') || changed.has('hl')) && !changed.has('hr')) ctx.set({ hr: false, hn: 0, hk: false });
        }
        if (p.mode !== 'ueben') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        const de = ctx.lang === 'de';
        if (id === 'next') {
          if (step() >= 3) {
            ctx.announce(de ? 'Der Kreis ist geschlossen. „Neu anfangen“ beginnt wieder mit Kalkstein.' : 'The cycle is closed. “Start again” begins with limestone.');
            warn();
            return;
          }
          return trigger('step', true, '');
        }
        if (id === 'gas') return trigger('gas', gasN() < gasMax(), de ? `Höchstens ${gasMax()} Portionen. „Neu anfangen“ für frisches Kalkwasser.` : `At most ${gasMax()} portions. “Start again” for fresh limewater.`);
        if (id === 'acid' || id === 'heat') return trigger('acid', acidN() < (treat() === 'heat' ? HEAT_STEPS : ACID_MAX), de ? 'Das Reagenzglas ist voll. „Neu anfangen“ für eine neue Probe.' : 'The test tube is full. “Start again” for a new sample.');
        if (id === 'run') return trigger('run', true, '');
        if (id === 'soap') return trigger('soap', soapN() < SOAP_MAX, de ? 'Genug Seife. „Neu anfangen“ für eine neue Probe.' : 'Enough soap. “Start again” for a new sample.');
        if (id === 'descale') {
          if (hexp() !== 'kocher') return;
          return trigger('descale', !!p.hr && !p.hk, de ? 'Erst Wasser kochen („Versuch starten“), dann entkalken.' : 'Boil water first (“Start experiment”), then descale.');
        }
        if (id === 'again') {
          anim = null;
          const mode = p.mode as Mode;
          if (mode === 'kreislauf') ctx.set({ ks: 0, vb: 'offen', vl: 'offen', va: 'offen' });
          else if (mode === 'kalkwasser') ctx.set({ gn: 0, vg: 'offen' });
          else if (mode === 'saeure') ctx.set({ sn: 0, vp: 'offen' });
          else if (mode === 'haerte') ctx.set({ hr: false, hn: 0, hk: false, vw: 'offen' });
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
        if (anim) {
          anim.t += h;
          if (anim.t >= DUR[anim.kind]) finish(anim.kind);
        }
        if ((still() || p.mode === 'ueben') && !anim && time > warnUntil) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        anim = null;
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
          dpr: surfaceEl.dpr,
        };
        const mode = p.mode as Mode;
        const w = time < warnUntil;
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'kreislauf') {
          drawKreisView(v, r, { step: step(), anim: prog('step'), ask: p.ask, guesses: [String(p.vb), String(p.vl), String(p.va)], simple: simple(), warn: w });
        } else if (mode === 'kalkwasser') {
          drawLimeView(v, r, { gas: gas(), presses: gasN(), max: gasMax(), bubble: prog('gas'), ask: p.ask, guess: String(p.vg), simple: simple(), warn: w });
        } else if (mode === 'saeure') {
          drawAcidView(v, r, { id: sample(), treat: treat(), presses: acidN(), bubble: prog('acid'), ask: p.ask, guess: String(p.vp), simple: simple(), warn: w });
        } else if (mode === 'haerte') {
          const a = prog('run') ?? prog('soap') ?? prog('descale');
          const ak = anim && (anim.kind === 'run' || anim.kind === 'soap' || anim.kind === 'descale') ? anim.kind : null;
          drawHardView(v, r, { id: water(), exp: hexp(), ran: !!p.hr, anim: a, animKind: ak, soap: soapN(), liters: liters(), descaled: !!p.hk, ask: p.ask, guess: String(p.vw), simple: simple(), warn: w });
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
