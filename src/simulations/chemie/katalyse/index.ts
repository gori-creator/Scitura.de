import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  CATALYSTS,
  enzymeRate,
  esterEquilibrium,
  esterRun,
  K0,
  lightOff,
  coConversion,
  optimumTemperature,
  oxygenAt,
  oxygenFinal,
  PATH,
  pathEa,
  PATHS,
  peroxideHalfLife,
  runAt,
  SITE_FACTOR,
  speedUp,
  timeTo95,
  timeWindow,
  type CatalystId,
  type Localized,
  type PathId,
  type PeroxideSetup,
  type SiteSize,
} from './model';
import { drawEnergy } from './scene-energy';
import { drawEnzyme } from './scene-enzyme';
import { drawEquilibrium } from './scene-equilibrium';
import { drawExperiment } from './scene-experiment';
import { drawQuiz } from './scene-quiz';
import { drawSurface } from './scene-surface';
import { STRINGS } from './strings';
import { checkTask, makeTask, type CatTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'versuch' | 'energie' | 'oberflaeche' | 'enzym' | 'gleichgewicht' | 'ueben';

/** Dauer eines Versuchs im Zeitraffer (s) */
const RUN_TIME = 12;
/** längste Zeitachse im Versuch (s) */
const T_MAX = 600;

const catOptions = [
  { value: 'mno2', label: L('Braunstein (MnO₂)', 'Manganese dioxide (MnO₂)') },
  { value: 'ki', label: L('Kaliumiodid-Lösung', 'Potassium iodide solution') },
  { value: 'katalase', label: L('Kartoffel (Katalase)', 'Potato (catalase)') },
  { value: 'none', label: L('ohne Katalysator', 'no catalyst') },
];

/**
 * Katalyse auf drei Ebenen: Zersetzung von Wasserstoffperoxid mit Braunstein,
 * Iodid und Kartoffel (Stoff), Oberfläche des Abgaskatalysators und Enzyme im
 * Teilchenbild (Teilchen), Energiediagramm, Umsatzkurven, Michaelis-Menten und
 * Gleichgewicht der Veresterung (Symbol); dazu 12 Aufgaben.
 */
export default defineSimulation({
  id: 'katalyse',
  images: {
    balance: 'digitalwaage.webp',
    syringe: 'kolbenprober.webp',
    splint: 'holzspan.webp',
    converter: 'abgaskatalysator.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'versuch' || v.mode === 'oberflaeche' || v.mode === 'enzym',
  layout: { aspect: 1.65, aspectNarrow: 0.5 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'versuch', label: L('Versuch: Wasserstoffperoxid zersetzen', 'Experiment: decomposing hydrogen peroxide') },
        { value: 'energie', label: L('Energiediagramm: anderer Weg', 'Energy diagram: a different route') },
        { value: 'oberflaeche', label: L('Oberfläche: Abgaskatalysator', 'Surface: catalytic converter') },
        { value: 'enzym', label: L('Enzym: Biokatalyse', 'Enzyme: biocatalysis') },
        { value: 'gleichgewicht', label: L('Gleichgewicht: Veresterung', 'Equilibrium: esterification') },
        { value: 'ueben', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks') },
      ],
      default: 'versuch',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Einstieg', 'basic') },
        { value: 'vertieft', label: L('vertieft', 'advanced') },
      ],
      default: 'vertieft',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'cat', type: 'choice', label: L('Katalysator (A)', 'Catalyst (A)'), options: catOptions, default: 'mno2', visibleIf: (v) => v.mode === 'versuch' },
    { key: 'amt', type: 'number', label: L('Menge Katalysator (Portionen)', 'Amount of catalyst (portions)'), min: 1, max: 3, step: 1, default: 1, visibleIf: (v) => v.mode === 'versuch' && v.cat !== 'none' },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), min: 5, max: 60, step: 5, default: 20, unit: '°C', visibleIf: (v) => v.mode === 'versuch' },
    { key: 'vol', type: 'number', label: L('H₂O₂-Lösung (3 %)', 'H₂O₂ solution (3 %)'), min: 2, max: 8, step: 1, default: 5, unit: 'mL', visibleIf: (v) => v.mode === 'versuch' },
    {
      key: 'cmp',
      type: 'choice',
      label: L('Vergleich (B)', 'Comparison (B)'),
      options: [{ value: 'aus', label: L('kein Vergleich', 'no comparison') }, ...catOptions],
      default: 'aus',
      visibleIf: (v) => v.mode === 'versuch',
    },
    { key: 'sec', type: 'boolean', label: L('zweite Portion H₂O₂ auf denselben Katalysator', 'second portion of H₂O₂ on the same catalyst'), default: false, visibleIf: (v) => v.mode === 'versuch' && v.cat !== 'none' },
    { key: 'vt', type: 'number', label: L('Zeit seit dem Start', 'Time since the start'), min: 0, max: T_MAX, step: 1, default: T_MAX, unit: 's', visibleIf: (v) => v.mode === 'versuch' },
    {
      key: 'pa',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: PATHS.map((id) => ({ value: id, label: PATH[id].name })),
      default: 'iodid',
      visibleIf: (v) => v.mode === 'energie',
    },
    { key: 'Te', type: 'number', label: L('Temperatur', 'Temperature'), min: 0, max: 400, step: 5, default: 20, unit: '°C', visibleIf: (v) => v.mode === 'energie' },
    { key: 'Ts', type: 'number', label: L('Abgastemperatur', 'Exhaust temperature'), min: 100, max: 800, step: 25, default: 300, unit: '°C', visibleIf: (v) => v.mode === 'oberflaeche' },
    { key: 'poi', type: 'number', label: L('Stellen durch Blei blockiert', 'Sites blocked by lead'), min: 0, max: 90, step: 10, default: 0, unit: '%', visibleIf: (v) => v.mode === 'oberflaeche' },
    {
      key: 'sit',
      type: 'choice',
      label: L('Oberfläche des Platins', 'Platinum surface area'),
      options: [
        { value: 'klein', label: L('klein (kompaktes Blech)', 'small (compact sheet)') },
        { value: 'mittel', label: L('mittel', 'medium') },
        { value: 'gross', label: L('groß (fein verteilt)', 'large (finely divided)') },
      ],
      default: 'mittel',
      visibleIf: (v) => v.mode === 'oberflaeche',
    },
    { key: 'S', type: 'number', label: L('Substratkonzentration', 'Substrate concentration'), min: 0, max: 200, step: 5, default: 50, unit: 'mmol/L', visibleIf: (v) => v.mode === 'enzym' },
    { key: 'Tz', type: 'number', label: L('Temperatur', 'Temperature'), min: 0, max: 80, step: 2, default: 20, unit: '°C', visibleIf: (v) => v.mode === 'enzym' },
    { key: 'ph', type: 'number', label: L('pH-Wert', 'pH'), min: 2, max: 12, step: 0.5, default: 7, visibleIf: (v) => v.mode === 'enzym' },
    { key: 'inh', type: 'boolean', label: L('Hemmstoff zugeben', 'add inhibitor'), default: false, visibleIf: (v) => v.mode === 'enzym' && v.lvl === 'vertieft' },
    { key: 'alc', type: 'number', label: L('Ethanol je mol Essigsäure', 'Ethanol per mol of acetic acid'), min: 1, max: 3, step: 0.5, default: 1, unit: 'mol', visibleIf: (v) => v.mode === 'gleichgewicht' },
    { key: 'tq', type: 'number', label: L('Zeitpunkt', 'Point in time'), min: 0, max: 900, step: 10, default: 120, unit: 'min', visibleIf: (v) => v.mode === 'gleichgewicht' },
    { key: 'nums', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' && v.lvl === 'vertieft' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'versuch'
      ? L('Start: Der Versuch läuft im Zeitraffer. Vergleiche Katalysatoren, Menge und Temperatur; die Waage zeigt, dass der Katalysator nicht verbraucht wird.', 'Start: the experiment runs in time-lapse. Compare catalysts, amount and temperature; the balance shows that the catalyst is not used up.')
      : v.mode === 'energie'
        ? L('Wähle eine Reaktion: Der Katalysator senkt den höchsten Berg, Anfang und Ende bleiben gleich.', 'Choose a reaction: the catalyst lowers the highest hill, start and end stay the same.')
        : v.mode === 'oberflaeche'
          ? L('Erhöhe die Abgastemperatur, bis der Katalysator „anspringt“. Blei blockiert Stellen.', 'Raise the exhaust temperature until the converter "lights off". Lead blocks sites.')
          : v.mode === 'enzym'
            ? L('Ändere Substratkonzentration, Temperatur und pH-Wert; die Punkte zeigen den aktuellen Zustand.', 'Change substrate concentration, temperature and pH; the dots show the current state.')
            : v.mode === 'gleichgewicht'
              ? L('Verschiebe den Zeitpunkt: Mit Säure geht es schneller, die Gleichgewichtslage bleibt gleich.', 'Move the point in time: with acid it goes faster, the equilibrium position stays the same.')
              : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then "Check".'),
  actions: [
    { id: 'run', label: L('Start', 'Start'), primary: true, visibleIf: (v) => v.mode === 'versuch' },
    { id: 'zero', label: L('Zurück auf 0', 'Back to 0'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Kennzahl', 'Key value'), spoiler: true },
  ],
  presets: [
    { id: 'braunstein', label: L('Braunstein: Wasserstoffperoxid zersetzt sich schnell', 'Manganese dioxide: hydrogen peroxide decomposes quickly'), values: { mode: 'versuch', cat: 'mno2', amt: 1, T: 20, vol: 5, cmp: 'none', sec: false, vt: T_MAX } },
    { id: 'ohne', label: L('Ohne Katalysator: fast nichts', 'No catalyst: hardly anything'), values: { mode: 'versuch', cat: 'none', T: 20, vol: 5, cmp: 'aus', sec: false, vt: T_MAX } },
    { id: 'zweite', label: L('Katalysator wird nicht verbraucht (zweite Portion)', 'The catalyst is not used up (second portion)'), values: { mode: 'versuch', cat: 'mno2', amt: 1, T: 20, vol: 5, cmp: 'aus', sec: true, vt: T_MAX } },
    { id: 'kartoffel', label: L('Kartoffel: Katalase im Vergleich mit Iodid', 'Potato: catalase compared with iodide'), values: { mode: 'versuch', cat: 'katalase', amt: 1, T: 20, vol: 5, cmp: 'ki', sec: false, vt: T_MAX } },
    { id: 'iodid', label: L('Iodid: anderer Weg über eine Zwischenstufe', 'Iodide: a different route via an intermediate'), values: { mode: 'energie', pa: 'iodid', Te: 20 } },
    { id: 'diagramm', label: L('Energiediagramm mit und ohne Katalysator (Katalase)', 'Energy diagram with and without catalyst (catalase)'), values: { mode: 'energie', pa: 'katalase', Te: 20 } },
    { id: 'anspringen', label: L('Abgaskatalysator: Anspringtemperatur', 'Catalytic converter: light-off temperature'), values: { mode: 'oberflaeche', Ts: 275, poi: 0, sit: 'mittel' } },
    { id: 'blei', label: L('Katalysatorgift Blei', 'Catalyst poison lead'), values: { mode: 'oberflaeche', Ts: 275, poi: 90, sit: 'mittel' } },
    { id: 'optimum', label: L('Enzym: Temperaturoptimum', 'Enzyme: temperature optimum'), values: { mode: 'enzym', S: 100, Tz: 44, ph: 7, inh: false } },
    { id: 'saettigung', label: L('Enzym: Sättigung (Michaelis-Menten)', 'Enzyme: saturation (Michaelis–Menten)'), values: { mode: 'enzym', S: 75, Tz: 20, ph: 7, inh: false, lvl: 'vertieft' } },
    { id: 'gleichgewicht', label: L('Gleichgewicht: schneller, aber nicht mehr Ester', 'Equilibrium: faster, but no more ester'), values: { mode: 'gleichgewicht', alc: 1, tq: 120 } },
    { id: 'quiz', label: L('Üben: 12 Aufgaben', 'Practice: 12 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasV'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    let colors = readAtomColors();

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    new TapTarget(surface, {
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

    // Versuch
    let running = false;
    let runT = 0;
    // Gleichgewicht
    let runs = { alc: NaN, uncat: esterRun(false, 1), cat: esterRun(true, 1) };
    // Üben
    let task: CatTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let time = 0;

    const simple = () => p.lvl === 'einfach';
    // Aufgabenmodus: berechnete Zahlen erst nach dem Aufdecken
    const numbers = () => !simple() && p.nums && !ctx.hidden;
    const still = () => prefersReducedMotion();
    const play = () => {
      if (!still()) ctx.clock.play();
    };

    const catId = (x: string): CatalystId => ((CATALYSTS as readonly string[]).includes(x) ? (x as CatalystId) : 'mno2');
    const setupA = (): PeroxideSetup => ({ cat: catId(p.cat), amount: p.amt, T: p.T, vol: p.vol });
    const setupB = (): PeroxideSetup | null => (p.cmp === 'aus' || !(CATALYSTS as readonly string[]).includes(p.cmp) ? null : { cat: catId(p.cmp), amount: p.amt, T: p.T, vol: p.vol });
    const windowS = () => {
      const b = setupB();
      return b ? timeWindow(setupA(), b) : timeWindow(setupA());
    };
    const shownT = () => (running ? runT : Math.min(p.vt, windowS()));
    const path = () => PATH[(PATHS as readonly string[]).includes(p.pa) ? (p.pa as PathId) : 'iodid'];
    const sites = (): SiteSize => (p.sit in SITE_FACTOR ? (p.sit as SiteSize) : 'mittel');
    const esterRuns = () => {
      if (runs.alc !== p.alc) runs = { alc: p.alc, uncat: esterRun(false, p.alc), cat: esterRun(true, p.alc) };
      return runs;
    };

    function tap(id: string): void {
      if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        return;
      }
      updateReadouts();
      ctx.requestRender();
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
      let key = '–';
      const mode = p.mode as Mode;
      if (mode === 'versuch') {
        const a = setupA();
        const t = shownT();
        ctx.readout('info', tr('rdExp', { t: fmt.num(t, 0), v: ctx.hidden ? '?' : fmt.num(oxygenAt(a, t), 1), e: ctx.hidden ? '?' : fmt.num(oxygenFinal(a.vol), 1) }));
        if (a.cat === 'none') key = tr('rdNone');
        else {
          const h = peroxideHalfLife(a);
          key = tr('rdHalf', { h: fmt.num(h, h < 100 ? 1 : 0) });
        }
      } else if (mode === 'energie') {
        const { ea, eaCat } = pathEa(path());
        ctx.readout('info', tr('rdEnergy', { a: fmt.num(ea, 0), b: fmt.num(eaCat, 0) }));
        const f = speedUp(ea, eaCat, p.Te + K0);
        key = tr('rdFactor', { f: f >= 1000 ? sci(f) : fmt.num(f, f < 10 ? 1 : 0), t: fmt.num(p.Te, 0) });
      } else if (mode === 'oberflaeche') {
        const o = { catalyst: true, poison: p.poi / 100, sites: sites() };
        ctx.readout('info', tr('rdSurf', { t: fmt.num(p.Ts, 0), x: fmt.num(coConversion(p.Ts + K0, o) * 100, 0) }));
        const lo = lightOff(o);
        key = lo === null ? '–' : tr('rdLight', { a: fmt.num(lo - K0, 0) });
      } else if (mode === 'enzym') {
        ctx.readout('info', tr('rdEnz', { v: fmt.num(enzymeRate(p.S, p.Tz + K0, p.ph, p.inh), 2) }));
        key = tr('rdOpt', { t: fmt.num(optimumTemperature() - K0, 0) });
      } else if (mode === 'gleichgewicht') {
        const r = esterRuns();
        ctx.readout('info', tr('rdEq', { t: fmt.num(p.tq, 0), a: fmt.fixed(runAt(r.uncat, p.tq)[2]!, 2), b: fmt.fixed(runAt(r.cat, p.tq)[2]!, 2) }));
        const xEq = esterEquilibrium(p.alc);
        const t95 = (run: typeof r.cat) => {
          const t = timeTo95(run, xEq);
          return t === null ? '> 900' : fmt.num(t, 0);
        };
        key = tr('rdT95', { a: t95(r.uncat), b: t95(r.cat) });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    /** Große Zahl als „1,9 · 10⁹“ (ohne Zeichenumgebung) */
    const sci = (x: number) => {
      const e = Math.floor(Math.log10(x));
      const sup = String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
      return `${fmt.num(x / Math.pow(10, e), 1)} · 10${sup}`;
    };

    const canvasLabel = () => {
      const k = { versuch: 'canvasV', energie: 'canvasE', oberflaeche: 'canvasO', enzym: 'canvasZ', gleichgewicht: 'canvasG', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasV';
      surface.canvas.setAttribute('aria-label', ctx.t(k));
    };

    return {
      hiddenChange: () => updateReadouts(),
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (!fresh && ['cat', 'amt', 'T', 'vol', 'cmp', 'vt'].some((k) => changed.has(k))) running = false;
        if (p.mode === 'oberflaeche' || p.mode === 'enzym') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'run') {
          running = !still();
          runT = 0;
          if (still() && p.vt !== T_MAX) {
            ctx.set({ vt: T_MAX });
            return;
          }
          play();
        } else if (id === 'zero') {
          running = false;
          if (p.vt !== 0) {
            ctx.set({ vt: 0 });
            return;
          }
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
        let busy = false;
        if (p.mode === 'versuch') {
          if (running) {
            const w = windowS();
            runT = Math.min(w, runT + (h * w) / RUN_TIME);
            if (runT >= w) {
              running = false;
              if (p.vt !== T_MAX) ctx.set({ vt: T_MAX });
            }
          }
          busy = running;
        } else if (p.mode === 'oberflaeche' || p.mode === 'enzym') busy = !still();
        if (!busy) ctx.clock.pause();
        updateReadouts();
      },
      resetTime() {
        time = 0;
        running = false;
      },
      render() {
        const g = surface.begin();
        colors = readAtomColors(surface.canvas);
        const k = Math.max(1, Math.min(1.5, Math.min(surface.width / 900, surface.height / 520)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surface.width / k, h: surface.height / k };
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
          dpr: surface.dpr * k,
        };
        switch (p.mode as Mode) {
          case 'versuch': {
            const a = setupA();
            drawExperiment(v, r, { a, b: setupB(), second: p.sec && a.cat !== 'none', t: shownT(), window: windowS(), numbers: numbers(), simple: simple(), hide: ctx.hidden });
            break;
          }
          case 'energie':
            drawEnergy(v, r, { path: path(), T: p.Te + K0, numbers: numbers(), simple: simple(), hide: ctx.hidden });
            break;
          case 'oberflaeche':
            drawSurface(v, r, { T: p.Ts + K0, poison: p.poi / 100, sites: sites(), numbers: numbers(), simple: simple() });
            break;
          case 'enzym':
            drawEnzyme(v, r, { S: p.S, T: p.Tz + K0, pH: p.ph, inhibitor: p.inh && !simple(), numbers: numbers(), simple: simple(), hide: ctx.hidden });
            break;
          case 'gleichgewicht': {
            const rr = esterRuns();
            drawEquilibrium(v, r, { alcohol: p.alc, t: p.tq, uncat: rr.uncat, cat: rr.cat, numbers: numbers(), simple: simple(), hide: ctx.hidden });
            break;
          }
          case 'ueben':
            drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries: qTries, score });
            break;
        }
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => tap(h.id) })));
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
