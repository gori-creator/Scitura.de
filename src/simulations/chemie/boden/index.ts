import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  ACTION_IDS,
  ACTIONS,
  applyAction,
  harvest,
  inTarget,
  nitrateMgL,
  NITRATE_LIMIT,
  occupied,
  phAfterLime,
  RESERVES,
  SITES,
  SOIL_IDS,
  SOILS,
  startState,
  type ExchangeAction,
  type ExchangeState,
  type Localized,
  type ReserveId,
  type SoilId,
} from './model';
import { drawAustauschView } from './scene-austausch';
import { drawDuengungView, DUE_GUESS_NAME } from './scene-duengung';
import { CD_GUESS_NAME, drawPhView, LIME_MAX } from './scene-ph';
import { drawQuiz } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'ph' | 'austausch' | 'duengung' | 'ueben';

/** Dauer der Abläufe (s) */
const DUR = { measure: 1.3, exchange: 1.6 };

/** ein Buchstabe je Aktion im Parameter `ac` (teilbare Links) */
const LETTER: Record<ExchangeAction, string> = { acidRain: 'a', rain: 'r', lime: 'l', potash: 'k', ammoniumNitrate: 'n', root: 'w' };
const FROM_LETTER: Record<string, ExchangeAction> = Object.fromEntries(ACTION_IDS.map((id) => [LETTER[id], id]));
const AC_MAX = 40;

const guessOpts = (names: Record<string, Localized>) => [{ value: 'offen', label: L('noch offen', 'not yet') }, ...Object.entries(names).map(([value, label]) => ({ value, label }))];

/** Aktionen aus dem Text `ac` */
function parseActions(ac: string): ExchangeAction[] {
  const out: ExchangeAction[] = [];
  for (const ch of ac) {
    const a = FROM_LETTER[ch];
    if (a) out.push(a);
  }
  return out;
}

/** Zustand aus der Aktionsfolge (immer neu aus dem Startzustand gerechnet) */
function stateOf(actions: readonly ExchangeAction[]): ExchangeState {
  return actions.reduce(applyAction, startState());
}

/** empfohlene Gabe: Stickstoff 160 kg/ha, P und K so, dass sie nicht im Minimum liegen */
function recommend(reserve: ReserveId): { fn: number; fp: number; fk: number } {
  const need = (c: number, have: number) => Math.max(0, Math.ceil((Math.log(20) / c - have) / 10) * 10);
  const k = RESERVES[reserve].kg;
  return { fn: 160, fp: Math.min(150, need(0.0384, k.P)), fk: Math.min(300, need(0.0115, k.K)) };
}

/**
 * Boden und Dünger (Klasse 11–13): Boden-pH messen und kalken, Ionenaustausch
 * am Tonteilchen, Düngung mit Minimumgesetz und Nitrat im Sickerwasser; immer
 * erst vermuten.
 */
export default defineSimulation({
  id: 'boden',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  layout: { aspect: 1.3, aspectNarrow: 0.66 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ph', label: L('Boden-pH und Kalken', 'Soil pH and liming') },
        { value: 'austausch', label: L('Ionenaustausch', 'Ion exchange') },
        { value: 'duengung', label: L('Düngung und Nitrat', 'Fertilising and nitrate') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'ph',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Grundlagen', 'basic') },
        { value: 'vertieft', label: L('vertieft', 'advanced') },
      ],
      default: 'einfach',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'ask', type: 'boolean', label: L('Erst vermuten', 'Predict first'), default: true, visibleIf: (v) => v.mode === 'ph' || v.mode === 'duengung' },
    // Boden-pH
    {
      key: 'so',
      type: 'choice',
      label: L('Bodenart', 'Soil type'),
      options: SOIL_IDS.map((id) => ({ value: id, label: SOILS[id].name })),
      default: 'sand',
      visibleIf: (v) => v.mode === 'ph',
    },
    { key: 'me', type: 'boolean', label: L('pH gemessen', 'pH measured'), default: false, visibleIf: () => false },
    { key: 'li', type: 'number', label: L('Kalk (CaCO₃)', 'Lime (CaCO₃)'), min: 0, max: LIME_MAX, step: 0.5, default: 0, unit: 't/ha', visibleIf: (v) => v.mode === 'ph' && !!v.me },
    { key: 'vc', type: 'choice', label: L('Vermutung Cadmium', 'Prediction cadmium'), options: guessOpts(CD_GUESS_NAME), default: 'offen', visibleIf: (v) => v.mode === 'ph' && !!v.ask },
    // Ionenaustausch
    { key: 'ac', type: 'text', label: L('Aktionen', 'Actions'), default: '', maxLength: AC_MAX, visibleIf: () => false },
    // Düngung
    {
      key: 'bv',
      type: 'choice',
      label: L('Bodenvorrat', 'Soil reserve'),
      options: [
        { value: 'gut', label: L('gut versorgt', 'well supplied') },
        { value: 'arm', label: L('ausgelaugt', 'depleted') },
      ],
      default: 'gut',
      visibleIf: (v) => v.mode === 'duengung',
    },
    { key: 'fn', type: 'number', label: L('Stickstoffdünger', 'Nitrogen fertiliser'), min: 0, max: 300, step: 10, default: 100, unit: 'kg/ha', visibleIf: (v) => v.mode === 'duengung' },
    { key: 'fp', type: 'number', label: L('Phosphordünger', 'Phosphorus fertiliser'), min: 0, max: 150, step: 10, default: 40, unit: 'kg/ha', visibleIf: (v) => v.mode === 'duengung' },
    { key: 'fk', type: 'number', label: L('Kaliumdünger', 'Potassium fertiliser'), min: 0, max: 300, step: 10, default: 80, unit: 'kg/ha', visibleIf: (v) => v.mode === 'duengung' },
    { key: 'sw', type: 'number', label: L('Sickerwasser', 'Seepage water'), min: 100, max: 400, step: 10, default: 200, unit: 'mm/Jahr', visibleIf: (v) => v.mode === 'duengung' },
    { key: 'vd', type: 'choice', label: L('Vermutung Dünger', 'Prediction fertiliser'), options: guessOpts(DUE_GUESS_NAME), default: 'offen', visibleIf: (v) => v.mode === 'duengung' && !!v.ask },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'ph'
      ? L('Bodenart wählen, „pH messen“, dann Kalk einstellen und beobachten.', 'Choose a soil, “Measure pH”, then set the lime and watch.')
      : v.mode === 'austausch'
        ? L('Aktion antippen und beobachten, welche Ionen sich verdrängen.', 'Tap an action and watch which ions displace each other.')
        : v.mode === 'duengung'
          ? L('Erst vermuten, dann Regler verstellen und Tonne, Ertrag und Nitrat vergleichen.', 'Predict first, then move the sliders and compare barrel, yield and nitrate.')
          : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'measure', label: L('pH messen', 'Measure pH'), primary: true, visibleIf: (v) => v.mode === 'ph' },
    { id: 'acidRain', label: ACTIONS.acidRain.name, visibleIf: (v) => v.mode === 'austausch' },
    { id: 'rain', label: ACTIONS.rain.name, primary: true, visibleIf: (v) => v.mode === 'austausch' },
    { id: 'lime', label: ACTIONS.lime.name, visibleIf: (v) => v.mode === 'austausch' },
    { id: 'potash', label: ACTIONS.potash.name, visibleIf: (v) => v.mode === 'austausch' },
    { id: 'ammoniumNitrate', label: ACTIONS.ammoniumNitrate.name, visibleIf: (v) => v.mode === 'austausch' },
    { id: 'root', label: ACTIONS.root.name, visibleIf: (v) => v.mode === 'austausch' },
    { id: 'rec', label: L('Empfehlung einstellen', 'Set recommendation'), primary: true, visibleIf: (v) => v.mode === 'duengung' },
    { id: 'again', label: L('Neu', 'Reset'), visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Lösung', 'Answer'), spoiler: true },
  ],
  presets: [
    { id: 'sand-messen', label: L('Saurer Sandboden messen (pH 5,0)', 'Measure acidic sandy soil (pH 5.0)'), values: { mode: 'ph', so: 'sand', me: true, li: 0, ask: false, vc: 'offen' } },
    { id: 'sand-kalken', label: L('Sandboden kalken (2 t CaCO₃/ha)', 'Lime sandy soil (2 t CaCO₃/ha)'), values: { mode: 'ph', so: 'sand', me: true, li: 2, ask: false, vc: 'offen' } },
    { id: 'wald', label: L('Waldboden pH 4,2: Aluminium und Schwermetalle beweglich', 'Forest soil pH 4.2: aluminium and heavy metals mobile'), values: { mode: 'ph', so: 'wald', me: true, li: 0, ask: false, vc: 'offen' } },
    { id: 'ton', label: L('Tonboden im Zielbereich', 'Clay soil in the target range'), values: { mode: 'ph', so: 'ton', me: true, li: 0, ask: false, vc: 'offen' } },
    { id: 'kalkung', label: L('Kalkung als Ionengleichung (vertieft)', 'Liming as an ionic equation (advanced)'), values: { mode: 'ph', so: 'lehm', me: true, li: 2.5, lvl: 'vertieft', ask: false, vc: 'offen' } },
    { id: 'saurer-regen', label: L('Saurer Regen verdrängt Calcium', 'Acid rain displaces calcium'), values: { mode: 'austausch', ac: 'aa' } },
    { id: 'kalken', label: L('Kalken tauscht Oxonium-Ionen aus', 'Liming exchanges oxonium ions'), values: { mode: 'austausch', ac: 'aal' } },
    { id: 'ammonium', label: L('Ammoniumnitrat: Ammonium bleibt, Nitrat wird ausgewaschen', 'Ammonium nitrate: ammonium stays, nitrate is washed out'), values: { mode: 'austausch', ac: 'nr' } },
    { id: 'wurzel', label: L('Pflanzenwurzel holt Kalium', 'Plant root takes up potassium'), values: { mode: 'austausch', ac: 'kww' } },
    { id: 'kalium-minimum', label: L('Kalium im Minimum', 'Potassium in the minimum'), values: { mode: 'duengung', bv: 'arm', fn: 160, fp: 60, fk: 0, sw: 200, ask: false, vd: 'offen' } },
    { id: 'bedarf', label: L('Bedarfsgerecht düngen (160 kg N/ha)', 'Fertilise as needed (160 kg N/ha)'), values: { mode: 'duengung', bv: 'gut', fn: 160, fp: 0, fk: 0, sw: 200, ask: false, vd: 'offen' } },
    { id: 'ueberduengung', label: L('Überdüngung (250 kg N/ha): Nitrat über dem Grenzwert', 'Over-fertilising (250 kg N/ha): nitrate above the limit'), values: { mode: 'duengung', bv: 'gut', fn: 250, fp: 0, fk: 0, sw: 200, ask: false, vd: 'offen' } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    profil: 'profil.webp',
    phmeter: 'phmeter.webp',
    sand: 'boden-sand.webp',
    lehm: 'boden-lehm.webp',
    ton: 'boden-ton.webp',
    waldboden: 'boden-wald.webp',
    kalksack: 'kalkduenger.webp',
    duenger: 'duengerkoerner.webp',
    weizen: 'weizenaehren.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasP'));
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

    /** laufende Abläufe: Probe fällt ins Becherglas, Ionen wandern */
    let measureT: number | null = null;
    let exchange: { prev: ExchangeState; t: number } | null = null;
    let warnUntil = 0;
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;
    /** gewählter Reiter je Ansicht (nur auf schmaler Bühne sichtbar) */
    const tabs: Record<string, number> = { ph: 0, austausch: 0, duengung: 0 };
    let acCache = { key: '\u0000', state: startState(), actions: [] as ExchangeAction[] };

    const simple = () => p.lvl !== 'vertieft';
    const still = () => prefersReducedMotion();
    const play = () => {
      if (!still()) ctx.clock.play();
    };
    const soilId = (): SoilId => (SOIL_IDS.includes(p.so as SoilId) ? (p.so as SoilId) : 'sand');
    const reserve = (): ReserveId => (p.bv === 'arm' ? 'arm' : 'gut');
    const ausState = () => {
      if (acCache.key !== p.ac) {
        const actions = parseActions(p.ac);
        acCache = { key: p.ac, state: stateOf(actions), actions };
      }
      return acCache;
    };
    const fert = () => ({ N: p.fn, P: p.fp, K: p.fk });
    const limeAmount = () => (p.me ? p.li : 0);

    const guessKey = (): 'vc' | 'vd' | null => (p.mode === 'ph' ? 'vc' : p.mode === 'duengung' ? 'vd' : null);
    const warn = () => {
      warnUntil = time + 2.5;
      play();
      ctx.requestRender();
    };
    const askFirst = () => {
      tabs.ph = 2;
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
      if (kind === 'tab' && val) {
        tabs[p.mode] = Number(val);
        ctx.requestRender();
        return;
      }
      if (kind === 'guess' && val) {
        const k = guessKey();
        if (!k || measureT !== null) return;
        if (k === 'vc' && p.me && p.li > 0) return;
        ctx.set({ [k]: val });
        return;
      }
      if (kind === 'so' && val && SOIL_IDS.includes(val as SoilId) && measureT === null) {
        measureT = null;
        ctx.set({ so: val as SoilId, me: false, li: 0, vc: 'offen' });
      }
    }

    function measure(): void {
      if (measureT !== null) return;
      if (p.me) {
        ctx.announce(ctx.lang === 'de' ? 'Der pH-Wert ist schon gemessen. „Neu“ nimmt eine frische Probe.' : 'The pH is already measured. “Reset” takes a fresh sample.');
        warn();
        return;
      }
      if (still()) {
        ctx.set({ me: true });
        return;
      }
      measureT = 0;
      play();
      ctx.requestRender();
    }

    function doAction(a: ExchangeAction): void {
      const cur = ausState();
      if (p.ac.length >= AC_MAX) {
        ctx.announce(ctx.lang === 'de' ? 'Genug Aktionen. „Neu“ beginnt wieder mit dem Startzustand.' : 'Enough actions. “Reset” returns to the starting state.');
        warn();
        return;
      }
      tabs.austausch = 0;
      exchange = still() ? null : { prev: cur.state, t: 0 };
      play();
      ctx.set({ ac: p.ac + LETTER[a] });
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

    const dueDone = () => (p.ask ? p.vd !== 'offen' : true);

    const updateReadouts = () => {
      const mode = p.mode as Mode;
      const lang = ctx.lang;
      let key = '–';
      if (mode === 'ph') {
        const soil = SOILS[soilId()];
        const ph = phAfterLime(soil, limeAmount());
        const st = inTarget(soil, ph);
        const word = st === 'ok' ? (lang === 'de' ? 'im Zielbereich' : 'in the target range') : st === 'low' ? (lang === 'de' ? 'zu sauer' : 'too acidic') : lang === 'de' ? 'zu viel gekalkt' : 'too much lime';
        ctx.readout('info', tr('rdPh', { s: soil.name[lang], p: p.me ? `pH ${fmt.fixed(ph, 1)}, ${word}` : lang === 'de' ? 'pH noch nicht gemessen' : 'pH not measured yet' }));
        key = lang === 'de' ? 'Cadmium wird weniger beweglich: Schwermetalle bleiben im Boden, sind aber fester gebunden.' : 'Cadmium becomes less mobile: heavy metals stay in the soil but are bound more firmly.';
      } else if (mode === 'austausch') {
        const st = ausState();
        ctx.readout('info', tr('rdAus', { n: st.actions.length, b: fmt.num(occupied(st.state), 0), t: SITES }));
        key = lang === 'de' ? 'Nitrat ist negativ geladen: Das Tonteilchen hält es nicht, es wird ausgewaschen.' : 'Nitrate is negatively charged: the clay particle does not hold it and it is washed out.';
      } else if (mode === 'duengung') {
        const h = harvest(fert(), reserve());
        ctx.readout('info', tr('rdDue', { y: fmt.fixed(h.yield, 1), n: dueDone() ? `${fmt.num(nitrateMgL(h.surplus, p.sw), 0)} mg/L` : '–' }));
        key = lang === 'de' ? `Nein: Der Ertrag flacht ab, der Überschuss steigt. Grenzwert Nitrat ${NITRATE_LIMIT} mg/L.` : `No: the yield levels off and the surplus rises. Nitrate limit ${NITRATE_LIMIT} mg/L.`;
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { ph: 'canvasP', austausch: 'canvasA', duengung: 'canvasD', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasP';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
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
        if (fresh || (source === 'input' && (changed.has('mode') || changed.has('ac') || changed.has('so')))) {
          measureT = null;
          exchange = null;
        }
        if (source === 'input') {
          // andere Bodenart über den Regler: neue Probe
          if (changed.has('so') && !changed.has('me')) ctx.set({ me: false, li: 0, vc: 'offen' });
          // Kalk erst nach der Vermutung
          else if (changed.has('li') && p.li > 0 && p.ask && p.vc === 'offen') {
            ctx.set({ li: 0 });
            askFirst();
          }
        }
        if (p.mode !== 'ueben') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'measure') return measure();
        if (id in LETTER) return doAction(id as ExchangeAction);
        if (id === 'rec') {
          const rec = recommend(reserve());
          ctx.set(rec);
        } else if (id === 'again') {
          measureT = null;
          exchange = null;
          const mode = p.mode as Mode;
          if (mode === 'ph') ctx.set({ me: false, li: 0, vc: 'offen' });
          else if (mode === 'austausch') ctx.set({ ac: '' });
          else if (mode === 'duengung') ctx.set({ fn: 100, fp: 40, fk: 80, sw: 200, vd: 'offen' });
          return;
        } else if (id === 'check') runCheck();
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
        if (measureT !== null) {
          measureT += h / DUR.measure;
          if (measureT >= 1) {
            measureT = null;
            ctx.set({ me: true });
          }
        }
        if (exchange) {
          exchange.t += h / DUR.exchange;
          if (exchange.t >= 1) exchange = null;
        }
        const idle = measureT === null && !exchange && time > warnUntil;
        if (idle && (still() || p.mode !== 'austausch')) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        measureT = null;
        exchange = null;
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
        } else if (mode === 'ph') {
          drawPhView(v, r, { soil: soilId(), measured: !!p.me, lime: p.li, drop: measureT, ask: p.ask, guess: String(p.vc), simple: simple(), warn: w, tab: tabs.ph! });
        } else if (mode === 'austausch') {
          const st = ausState();
          const last = st.actions.length ? st.actions[st.actions.length - 1]! : null;
          drawAustauschView(v, r, { cur: st.state, prev: exchange ? exchange.prev : null, t: exchange ? exchange.t : 1, last, count: st.actions.length, simple: simple(), tab: tabs.austausch! });
        } else if (mode === 'duengung') {
          drawDuengungView(v, r, { fert: fert(), reserve: reserve(), seep: p.sw, ask: p.ask, guess: String(p.vd), simple: simple(), warn: w, tab: tabs.duengung! });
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
