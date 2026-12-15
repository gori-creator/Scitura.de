import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  colorName,
  efficacy,
  filamentKelvin,
  isThermal,
  LAMP_IDS,
  LAMPS,
  LUMEN,
  ledWavelength,
  mostEfficient,
  SPECTRA,
  TUNGSTEN_MELT,
  wienPeak,
  type LampId,
  type Localized,
  type SpectrumId,
} from './model';
import { drawEntstehungView, PARTS, STEP_COUNT, type Part } from './scene-entstehung';
import { drawQuiz } from './scene-quiz';
import { drawSpektrumView, MAX_GUESS_NAME, maxRegion, SPECTRUM_IDS, type MaxGuess, type PlotGeo } from './scene-spektrum';
import { drawVergleichView, GUESS_NAME, powerGuessRight, type PowerGuess } from './scene-vergleich';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'vergleich' | 'spektrum' | 'entstehung' | 'ueben';

const DUR_MEASURE = 1.1;

const isLamp = (x: unknown): x is LampId => (LAMP_IDS as string[]).includes(String(x));
const isSpectrum = (x: unknown): x is SpectrumId => (SPECTRUM_IDS as string[]).includes(String(x));
const isPart = (x: unknown): x is Part => (PARTS as string[]).includes(String(x));

const guessOpts = (names: Record<string, Localized>) => [{ value: 'offen', label: L('noch offen', 'not yet') }, ...Object.entries(names).map(([value, label]) => ({ value, label }))];

/**
 * Leuchtmittel (Klasse 11–13, Wahlthema): Glühlampe, Halogenlampe,
 * Leuchtstofflampe und LED bei gleicher Helligkeit vergleichen, Spektren
 * lesen, verstehen, wie das Licht entsteht; immer erst vermuten.
 */
export default defineSimulation({
  id: 'leuchtmittel',
  animated: true,
  animatedIf: (v) => v.mode === 'entstehung',
  layout: { aspect: 1.45, aspectNarrow: 0.56, aspectPhone: 0.44 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'vergleich', label: L('Lampen vergleichen', 'Compare lamps') },
        { value: 'spektrum', label: L('Spektren', 'Spectra') },
        { value: 'entstehung', label: L('So entsteht das Licht', 'How light is made') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'vergleich',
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
    { key: 'ask', type: 'boolean', label: L('Erst vermuten', 'Predict first'), default: true, visibleIf: (v) => v.mode === 'vergleich' || v.mode === 'spektrum' },
    // Lampen vergleichen
    { key: 'lp', type: 'choice', label: L('Lampe', 'Lamp'), options: LAMP_IDS.map((id) => ({ value: id, label: LAMPS[id].name })), default: 'gluehlampe', visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'hd', type: 'number', label: L('Stunden am Tag', 'Hours per day'), min: 1, max: 8, step: 1, default: 3, unit: 'h', visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'co', type: 'number', label: L('Strom-CO₂ (g je kWh)', 'Electricity CO₂ (g per kWh)'), min: 100, max: 800, step: 10, default: 380, visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'vg', type: 'choice', label: L('Deine Vermutung', 'Your prediction'), options: guessOpts(GUESS_NAME), default: 'offen', visibleIf: (v) => v.mode === 'vergleich' && !!v.ask },
    { key: 'ms', type: 'boolean', label: L('Gemessen', 'Measured'), default: false, visibleIf: () => false },
    // Spektren
    {
      key: 'sp',
      type: 'choice',
      label: L('Lichtquelle', 'Light source'),
      options: SPECTRUM_IDS.map((id) => ({ value: id, label: SPECTRA[id].name })),
      default: 'gluehlampe',
      visibleIf: (v) => v.mode === 'spektrum',
    },
    { key: 'tk', type: 'number', label: L('Temperatur', 'Temperature'), min: 1000, max: 6000, step: 50, default: 2700, unit: 'K', visibleIf: (v) => v.mode === 'spektrum' && isThermal(v.sp as SpectrumId) },
    { key: 'vp', type: 'choice', label: L('Deine Vermutung: Maximum', 'Your prediction: maximum'), options: guessOpts(MAX_GUESS_NAME), default: 'offen', visibleIf: (v) => v.mode === 'spektrum' && !!v.ask && isThermal(v.sp as SpectrumId) },
    { key: 'sh', type: 'boolean', label: L('Spektrum gezeigt', 'Spectrum shown'), default: false, visibleIf: () => false },
    // So entsteht das Licht
    {
      key: 'pt',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'draht', label: L('Glühdraht', 'Hot wire') },
        { value: 'leuchtstoff', label: L('Leuchtstofflampe', 'Fluorescent lamp') },
        { value: 'led', label: L('LED', 'LED') },
      ],
      default: 'draht',
      visibleIf: (v) => v.mode === 'entstehung',
    },
    { key: 'cu', type: 'number', label: L('Strom (relativ)', 'Current (relative)'), min: 0.05, max: 1, step: 0.01, default: 0.7, visibleIf: (v) => v.mode === 'entstehung' && v.pt === 'draht' },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 1, max: STEP_COUNT, step: 1, default: 1, visibleIf: (v) => v.mode === 'entstehung' && v.pt === 'leuchtstoff' },
    { key: 'eg', type: 'number', label: L('Bandlücke', 'Band gap'), min: 1.6, max: 3.3, step: 0.01, default: 2.36, unit: 'eV', visibleIf: (v) => v.mode === 'entstehung' && v.pt === 'led' },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'vergleich'
      ? L('Lampe wählen, vermuten, dann „Messen“.', 'Choose a lamp, predict, then “Measure”.')
      : v.mode === 'spektrum'
        ? L('Lichtquelle wählen, vermuten, dann „Spektrum zeigen“; ins Diagramm tippen zeigt die Wellenlänge.', 'Choose a light source, predict, then “Show spectrum”; tap the chart to see the wavelength.')
        : v.mode === 'entstehung'
          ? L('Teil wählen; bei der Leuchtstofflampe mit „Weiter“ durch die Schritte gehen.', 'Choose a part; for the fluorescent lamp go through the steps with “Next”.')
          : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'measure', label: L('Messen', 'Measure'), primary: true, visibleIf: (v) => v.mode === 'vergleich' && !!v.ask && !v.ms },
    { id: 'reveal', label: L('Spektrum zeigen', 'Show spectrum'), primary: true, visibleIf: (v) => v.mode === 'spektrum' && !!v.ask && isThermal(v.sp as SpectrumId) && !v.sh },
    { id: 'next', label: L('Weiter', 'Next'), primary: true, visibleIf: (v) => v.mode === 'entstehung' && v.pt === 'leuchtstoff' },
    { id: 'again', label: L('Neu anfangen', 'Start again'), visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Lösung', 'Answer'), spoiler: true },
  ],
  presets: [
    { id: 'vier-lampen', label: L('Vier Lampen, gleich hell', 'Four lamps, equally bright'), values: { mode: 'vergleich', lp: 'gluehlampe', hd: 3, co: 380, ask: false, vg: 'offen', ms: false } },
    { id: 'gluehlampe-led', label: L('Glühlampe gegen LED: Strom und CO₂ im Jahr', 'Incandescent against LED: electricity and CO₂ per year'), values: { mode: 'vergleich', lp: 'led', hd: 3, co: 380, ask: true, vg: 'offen', ms: false } },
    { id: 'leuchtstoff', label: L('Leuchtstofflampe', 'Fluorescent lamp'), values: { mode: 'vergleich', lp: 'leuchtstoff', ask: false, vg: 'offen', ms: false } },
    { id: 'spektrum-gluehlampe', label: L('Spektrum der Glühlampe: das meiste ist Infrarot', 'Spectrum of the incandescent lamp: mostly infrared'), values: { mode: 'spektrum', sp: 'gluehlampe', tk: 2700, ask: true, vp: 'offen', sh: false } },
    { id: 'heisser', label: L('Heißer, weißer, heller: 2700 K bis 5800 K', 'Hotter, whiter, brighter: 2700 K to 5800 K'), values: { mode: 'spektrum', sp: 'sonne', tk: 5800, lvl: 'vertieft', ask: false, vp: 'offen', sh: false } },
    { id: 'linien', label: L('Linien und Leuchtstoff: die Leuchtstofflampe', 'Lines and phosphor: the fluorescent lamp'), values: { mode: 'spektrum', sp: 'leuchtstoff', ask: false, vp: 'offen', sh: false } },
    { id: 'weisse-led', label: L('Weiße LED: blau plus gelb', 'White LED: blue plus yellow'), values: { mode: 'spektrum', sp: 'ledweiss', ask: false, vp: 'offen', sh: false } },
    { id: 'draht', label: L('Glühdraht wird heißer', 'The wire gets hotter'), values: { mode: 'entstehung', pt: 'draht', cu: 0.9, ask: false } },
    { id: 'uv-sichtbar', label: L('Von UV zu sichtbarem Licht', 'From UV to visible light'), values: { mode: 'entstehung', pt: 'leuchtstoff', st: 5, ask: false } },
    { id: 'rote-led', label: L('Bandlücke bestimmt die Farbe: rote LED', 'The band gap fixes the colour: red LED'), values: { mode: 'entstehung', pt: 'led', eg: 1.97, ask: false } },
    { id: 'blaue-led', label: L('Blaue LED (vertieft)', 'Blue LED (advanced)'), values: { mode: 'entstehung', pt: 'led', eg: 2.72, lvl: 'vertieft', ask: false } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    gluehlampe: 'gluehlampe.webp',
    halogen: 'halogenlampe.webp',
    leuchtstoff: 'kompaktleuchtstofflampe.webp',
    led: 'led.webp',
    sonne: 'sonne.webp',
    wolfram: 'wolfram.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasV'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    let colors = readAtomColors();

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    const geo: { current: PlotGeo | null } = { current: null };
    let selNm: number | null = null;
    new TapTarget(surfaceEl, {
      hit: (px, py) => {
        const x = px / scale;
        const y = py / scale;
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i]!;
          if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id;
        }
        const gp = geo.current;
        if (p.mode === 'spektrum' && gp && spectrumShown() && x >= gp.x0 && x <= gp.x1 && y >= gp.y0 && y <= gp.y1) return `nm:${Math.round(gp.nmAt(x))}`;
        return null;
      },
      onTap: (id) => tap(id),
    });

    /** laufende Messung */
    let anim: { t: number } | null = null;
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
    const lamp = (): LampId => (isLamp(p.lp) ? p.lp : 'gluehlampe');
    const spec = (): SpectrumId => (isSpectrum(p.sp) ? p.sp : 'gluehlampe');
    const part = (): Part => (isPart(p.pt) ? p.pt : 'draht');
    const measured = () => !p.ask || !!p.ms;
    function spectrumShown(): boolean {
      return !p.ask || !isThermal(spec()) || !!p.sh;
    }
    const kelvin = () => Math.max(1000, Math.min(6000, p.tk));
    /** Schritt 0…4 (der Regler zählt 1…5) */
    const stepN = () => Math.max(0, Math.min(STEP_COUNT - 1, Math.round(p.st) - 1));
    const busy = () => anim !== null;
    const hideKey = () => ctx.isHidden('key');

    const guessKey = (): 'vg' | 'vp' | null => (p.mode === 'vergleich' ? 'vg' : p.mode === 'spektrum' && isThermal(spec()) ? 'vp' : null);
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

    function tap(id: string): void {
      const parts = id.split(':');
      const kind = parts[0];
      const val = parts[1];
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      if (kind === 'nm' && val) {
        selNm = Number(val);
        ctx.requestRender();
        return;
      }
      if (kind === 'guess' && val) {
        const k = guessKey();
        if (!k || busy()) return;
        if (k === 'vg' && measured()) return;
        if (k === 'vp' && spectrumShown()) return;
        ctx.set({ [k]: val });
        return;
      }
      if (busy()) return;
      if (kind === 'lp' && val && isLamp(val)) ctx.set({ lp: val });
      else if (kind === 'sp' && val && isSpectrum(val)) {
        selNm = null;
        ctx.set({ sp: val, sh: false, vp: 'offen', ...(isThermal(val) ? { tk: SPECTRA[val].kelvin! } : {}) });
      } else if (kind === 'pt' && val && isPart(val)) ctx.set({ pt: val, st: 1 });
      else if (kind === 'eg' && val) ctx.set({ eg: Number(val) });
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
      if (mode === 'vergleich') {
        const l = LAMPS[lamp()];
        const m = measured() ? `${l.watt} W · ${fmt.num(efficacy(lamp()), 1)} lm/W` : `${LUMEN} lm`;
        ctx.readout('info', tr('rdVergleich', { l: l.name[lang], m }));
        const best = mostEfficient();
        key = `${LAMPS[best].name[lang]}: ${LAMPS[best].watt} W (${GUESS_NAME[powerGuessRight()][lang]})`;
      } else if (mode === 'spektrum') {
        const id = spec();
        let m: string;
        if (isThermal(id)) {
          m = spectrumShown() && !hideKey() ? `${fmt.num(kelvin(), 0)} K · ${fmt.num(wienPeak(kelvin()), 0)} nm` : `${fmt.num(kelvin(), 0)} K`;
          key = `${fmt.num(wienPeak(kelvin()), 0)} nm: ${MAX_GUESS_NAME[maxRegion(wienPeak(kelvin()))][lang]}`;
        } else m = lang === 'de' ? 'Linien und Banden' : 'lines and bands';
        ctx.readout('info', tr('rdSpektrum', { s: SPECTRA[id].name[lang], m }));
      } else if (mode === 'entstehung') {
        const pt = part();
        let m: string;
        let name: string;
        if (pt === 'draht') {
          const K = filamentKelvin(p.cu);
          m = `${fmt.num(K, 0)} K = ${fmt.num(K - 273.15, 0)} °C (${lang === 'de' ? 'Schmelzpunkt' : 'melting point'} ${fmt.num(TUNGSTEN_MELT, 0)} °C)`;
          name = lang === 'de' ? 'Glühdraht' : 'Hot wire';
        } else if (pt === 'leuchtstoff') {
          m = lang === 'de' ? `Schritt ${stepN() + 1} von ${STEP_COUNT}` : `step ${stepN() + 1} of ${STEP_COUNT}`;
          name = lang === 'de' ? 'Leuchtstofflampe' : 'Fluorescent lamp';
        } else {
          const lam = ledWavelength(p.eg);
          m = hideKey() ? `${fmt.num(p.eg, 2)} eV` : `${fmt.num(p.eg, 2)} eV → ${fmt.num(lam, 0)} nm (${colorName(lam)[lang]})`;
          name = 'LED';
        }
        ctx.readout('info', tr('rdEntstehung', { p: name, m }));
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { vergleich: 'canvasV', spektrum: 'canvasS', entstehung: 'canvasE', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasV';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    function finishMeasure(): void {
      anim = null;
      ctx.set({ ms: true });
    }

    function beginMeasure(): void {
      if (still()) {
        finishMeasure();
        return;
      }
      anim = { t: 0 };
      play();
      ctx.requestRender();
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
        if (!fresh && source === 'input' && ['mode', 'lp', 'ms'].some((k) => changed.has(k))) anim = null;
        if (source === 'input') {
          // Andere Lichtquelle über den Regler: Temperatur passend setzen, Vermutung zurück
          if (changed.has('sp')) {
            selNm = null;
            const id = spec();
            ctx.set({ sh: false, vp: 'offen', ...(isThermal(id) && !changed.has('tk') ? { tk: SPECTRA[id].kelvin! } : {}) });
          }
          if (changed.has('ask') && p.ask) ctx.set({ ms: false, vg: 'offen', sh: false, vp: 'offen' });
        }
        if (changed.has('mode')) selNm = null;
        if (p.mode === 'entstehung') play();
        canvasLabel();
        updateReadouts();
        ctx.requestRender();
      },
      action(id) {
        if (id === 'measure') {
          if (busy()) return;
          if (needGuess()) return askFirst();
          return beginMeasure();
        }
        if (id === 'reveal') {
          if (needGuess()) return askFirst();
          ctx.set({ sh: true });
          return;
        }
        if (id === 'next') {
          ctx.set({ st: ((stepN() + 1) % STEP_COUNT) + 1 });
          return;
        }
        if (id === 'again') {
          anim = null;
          const mode = p.mode as Mode;
          if (mode === 'vergleich') ctx.set({ ms: false, vg: 'offen' });
          else if (mode === 'spektrum') {
            selNm = null;
            ctx.set({ sh: false, vp: 'offen' });
          } else if (mode === 'entstehung') ctx.set({ st: 1 });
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
          if (anim.t >= DUR_MEASURE) finishMeasure();
        }
        const needsClock = p.mode === 'entstehung' && !still();
        if (!needsClock && !anim && time > warnUntil) ctx.clock.pause();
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
        geo.current = null;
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
        const hide = hideKey();
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'vergleich') {
          drawVergleichView(v, r, { lamp: lamp(), hd: p.hd, co: p.co, ask: !!p.ask, guess: String(p.vg) as PowerGuess | 'offen', measured: measured(), measure: anim ? Math.min(1, anim.t / DUR_MEASURE) : null, simple: simple(), warn: w, hideKey: hide });
        } else if (mode === 'spektrum') {
          drawSpektrumView(v, r, { id: spec(), kelvin: kelvin(), ask: !!p.ask, guess: String(p.vp) as MaxGuess | 'offen', shown: spectrumShown(), simple: simple(), warn: w, sel: selNm, geo, hideKey: hide });
        } else if (mode === 'entstehung') {
          drawEntstehungView(v, r, { part: part(), cu: p.cu, step: stepN(), eg: p.eg, simple: simple(), hideKey: hide });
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
