import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import type { BioView } from '../../../sim-core/bio';
import {
  bloodState,
  Chamber,
  equilibriumShift,
  fitLine,
  hemolysis,
  plantState,
  POTATO_END,
  potatoRun,
  protoplastVolume,
} from './model';
import { DAILY, DAILY_IDS, drawDailyView, type DailyId } from './scene-alltag';
import { drawBloodView } from './scene-blut';
import { drawPotatoView } from './scene-kartoffel';
import { drawPlantView } from './scene-pflanze';
import { drawQuiz } from './scene-quiz';
import { drawParticleView } from './scene-teilchen';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'teilchen' | 'pflanze' | 'blut' | 'kartoffel' | 'alltag' | 'ueben';

/** Dauer des Ablaufs im Alltagsbild (s) */
const DAILY_TIME = 4;
/** Zeitraffer beim Kartoffel-Versuch: Versuchsminuten je Sekunde */
const POTATO_RATE = 12;

/**
 * Osmose: Teilchenkammer mit teildurchlässiger Membran, Zwiebelzelle (Plasmolyse),
 * rote Blutkörperchen, Kartoffel-Versuch, Alltag und Aufgaben. Zahlen der Gewebe
 * sind Modellwerte.
 */
export default defineSimulation({
  id: 'osmose',
  animated: true,
  animatedIf: (v) => v.mode === 'teilchen' || v.mode === 'pflanze' || v.mode === 'blut' || v.mode === 'alltag' || v.mode === 'kartoffel',
  layout: { aspect: 1.55, aspectNarrow: 0.56 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'teilchen', label: L('Teilchen', 'Particles') },
        { value: 'pflanze', label: L('Pflanzenzelle', 'Plant cell') },
        { value: 'blut', label: L('Rotes Blutkörperchen', 'Red blood cell') },
        { value: 'kartoffel', label: L('Kartoffel-Versuch', 'Potato experiment') },
        { value: 'alltag', label: L('Alltag', 'Everyday life') },
        { value: 'ueben', label: L('Üben: Aufgaben', 'Practice: tasks') },
      ],
      default: 'teilchen',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Grundansicht', 'basic') },
        { value: 'vertieft', label: L('vertieft (osmotischer Druck)', 'advanced (osmotic pressure)') },
      ],
      default: 'einfach',
      visibleIf: (v) => v.mode === 'teilchen' || v.mode === 'pflanze' || v.mode === 'blut',
    },
    { key: 'cl', type: 'number', label: L('Gelöstes links', 'Solute on the left'), min: 0, max: 1, step: 0.1, default: 0.1, unit: 'mol/L', visibleIf: (v) => v.mode === 'teilchen' },
    { key: 'cr', type: 'number', label: L('Gelöstes rechts', 'Solute on the right'), min: 0, max: 1, step: 0.1, default: 0.7, unit: 'mol/L', visibleIf: (v) => v.mode === 'teilchen' },
    { key: 'eq', type: 'boolean', label: L('Im Gleichgewicht beginnen', 'Start at equilibrium'), default: false, visibleIf: (v) => v.mode === 'teilchen' },
    { key: 'ca', type: 'number', label: L('Außenlösung: Saccharose', 'Outside solution: sucrose'), min: 0, max: 1, step: 0.05, default: 0.6, unit: 'mol/L', visibleIf: (v) => v.mode === 'pflanze' },
    { key: 'nc', type: 'number', label: L('Kochsalz (g je 100 mL)', 'Salt (g per 100 mL)'), min: 0, max: 3, step: 0.05, default: 0.9, unit: '%', visibleIf: (v) => v.mode === 'blut' },
    { key: 'tm', type: 'number', label: L('Zeit in der Lösung', 'Time in the solution'), min: 0, max: POTATO_END, step: 5, default: 0, unit: 'min', visibleIf: (v) => v.mode === 'kartoffel' },
    { key: 'gl', type: 'boolean', label: L('Ausgleichsgerade', 'Line of best fit'), default: false, spoiler: true, visibleIf: (v) => v.mode === 'kartoffel' },
    { key: 'vs', type: 'number', label: L('Messreihe', 'Trial'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => v.mode === 'kartoffel' },
    {
      key: 'al',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: DAILY_IDS.map((id) => ({ value: id, label: L(...DAILY[id].tab) })),
      default: 'kirsche',
      visibleIf: (v) => v.mode === 'alltag',
    },
    { key: 'pg', type: 'number', label: L('Ablauf', 'Progress'), min: 0, max: 100, step: 5, default: 100, unit: '%', visibleIf: (v) => v.mode === 'alltag' && v.al !== 'infusion' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'teilchen'
      ? L('Stelle links und rechts gleich viel Gelöstes ein. Bewegt sich dann noch etwas?', 'Set the same amount of solute on both sides. Does anything still move?')
      : v.mode === 'pflanze'
        ? L('Ziehe die Konzentration von 0 bis 1 mol/L und wieder zurück: Plasmolyse und Deplasmolyse.', 'Drag the concentration from 0 to 1 mol/L and back again: plasmolysis and deplasmolysis.')
        : v.mode === 'blut'
          ? L('Gib die Zellen in reines Wasser (0 %) und in 3 % Salz.', 'Put the cells into pure water (0%) and into 3% salt.')
          : v.mode === 'kartoffel'
            ? L('„Einlegen“ startet den Versuch im Zeitraffer. Wiege vorher und nachher.', '“Put in” starts the experiment in time-lapse. Weigh before and after.')
            : v.mode === 'alltag'
              ? L('Wähle ein Beispiel und überlege zuerst: Was ist außen, was innen?', 'Choose an example and think first: what is outside, what is inside?')
              : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'zero', label: L('Zähler auf 0', 'Reset counters'), visibleIf: (v) => v.mode === 'teilchen' },
    { id: 'insert', label: L('Stäbchen einlegen', 'Put the sticks in'), primary: true, visibleIf: (v) => v.mode === 'kartoffel' },
    { id: 'newrun', label: L('Neue Messreihe', 'New trial'), visibleIf: (v) => v.mode === 'kartoffel' },
    { id: 'show', label: L('Ablauf zeigen', 'Show what happens'), primary: true, visibleIf: (v) => v.mode === 'alltag' && v.al !== 'infusion' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: [
    { id: 'gleich', label: L('Teilchen: gleich konzentriert', 'Particles: equal concentrations'), values: { mode: 'teilchen', cl: 0.4, cr: 0.4, eq: false } },
    { id: 'rechts', label: L('Teilchen: rechts mehr gelöst', 'Particles: more solute on the right'), values: { mode: 'teilchen', cl: 0.1, cr: 0.7, eq: false } },
    { id: 'gg', label: L('Teilchen: Gleichgewicht mit Höhenunterschied', 'Particles: equilibrium with different heights'), values: { mode: 'teilchen', cl: 0, cr: 1, eq: true, lvl: 'vertieft' } },
    { id: 'turgor', label: L('Zwiebelzelle in Wasser (prall)', 'Onion cell in water (turgid)'), values: { mode: 'pflanze', ca: 0 } },
    { id: 'grenz', label: L('Zwiebelzelle: Grenzplasmolyse', 'Onion cell: incipient plasmolysis'), values: { mode: 'pflanze', ca: 0.3 } },
    { id: 'plasmo', label: L('Zwiebelzelle: Plasmolyse', 'Onion cell: plasmolysis'), values: { mode: 'pflanze', ca: 0.8, lvl: 'vertieft' } },
    { id: 'wasser', label: L('Blutkörperchen in reinem Wasser', 'Red blood cells in pure water'), values: { mode: 'blut', nc: 0 } },
    { id: 'halb', label: L('Blutkörperchen: Hämolyse beginnt', 'Red blood cells: haemolysis begins'), values: { mode: 'blut', nc: 0.4 } },
    { id: 'iso', label: L('Blutkörperchen in 0,9 % Kochsalz', 'Red blood cells in 0.9% salt'), values: { mode: 'blut', nc: 0.9 } },
    { id: 'salz', label: L('Blutkörperchen in 3 % Kochsalz', 'Red blood cells in 3% salt'), values: { mode: 'blut', nc: 3, lvl: 'vertieft' } },
    { id: 'kstart', label: L('Kartoffel: vor dem Einlegen', 'Potato: before putting in'), values: { mode: 'kartoffel', tm: 0 } },
    { id: 'kergebnis', label: L('Kartoffel: isotonische Lösung ablesen', 'Potato: read off the isotonic solution'), values: { mode: 'kartoffel', tm: 60, gl: true } },
    { id: 'kirsche', label: L('Kirschen platzen im Regen', 'Cherries split in the rain'), values: { mode: 'alltag', al: 'kirsche', pg: 100 } },
    { id: 'salat', label: L('Salat mit Dressing', 'Salad with dressing'), values: { mode: 'alltag', al: 'salat', pg: 100 } },
    { id: 'gurke', label: L('Gurkenscheiben mit Salz', 'Cucumber slices with salt'), values: { mode: 'alltag', al: 'gurke', pg: 100 } },
    { id: 'meer', label: L('Meerwasser trinken', 'Drinking sea water'), values: { mode: 'alltag', al: 'meer', pg: 100 } },
    { id: 'infusion', label: L('Infusion 0,9 %', 'Infusion 0.9%'), values: { mode: 'alltag', al: 'infusion' } },
    { id: 'quiz', label: L('Üben: Aufgaben', 'Practice: tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    beaker: 'becherglas.webp',
    cucumber: 'gurke.webp',
    bag: 'infusionsbeutel.webp',
    sea: 'meer.webp',
    cherry: 'kirsche.webp',
    cherrySplit: 'kirsche-geplatzt.webp',
    saladFresh: 'salat-frisch.webp',
    saladLimp: 'salat-schlaff.webp',
    onion: 'zwiebel-rot.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasT'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    const activate = (id: string) => {
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id.startsWith('al_')) ctx.set({ al: id.slice(3) as DailyId });
    };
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
      onTap: activate,
    });

    let time = 0;
    let chamber = new Chamber(0, 0);
    let shownC = 0;
    let potatoRunning = false;
    let potatoMin = 0;
    let dailyRunning = false;
    let dailyT = 0;
    let readoutT = 0;
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const still = () => prefersReducedMotion();
    const play = () => {
      if (!still()) ctx.clock.play();
    };
    const hide = () => ctx.isHidden('key');
    const minutes = () => (potatoRunning ? potatoMin : p.tm);
    const progress = () => (dailyRunning ? dailyT / DAILY_TIME : p.pg / 100);

    const newChamber = () => {
      const start = p.eq ? equilibriumShift(p.cl, p.cr) : 0;
      chamber = new Chamber(p.cl, p.cr, start);
    };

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
      let key: string | null = '–';
      if (mode === 'teilchen') {
        ctx.readout('info', tr('rdTeil', { a: fmt.num(p.cl, 1), b: fmt.num(p.cr, 1), r: chamber.toRight, l: chamber.toLeft }));
        const d = equilibriumShift(p.cl, p.cr);
        if (p.cl === p.cr || Math.abs(chamber.shift - d) < 0.05) key = ctx.t('rdTeilKey0');
        else key = tr(p.cr > p.cl ? 'rdTeilKeyR' : 'rdTeilKeyL', { n: Math.abs(chamber.net) });
      } else if (mode === 'pflanze') {
        ctx.readout('info', tr('rdPlant', { c: fmt.num(p.ca, 2) }));
        key = tr(`rdPlant_${plantState(p.ca)}`, { v: fmt.num(protoplastVolume(p.ca) * 100, 0) });
      } else if (mode === 'blut') {
        ctx.readout('info', tr('rdBlood', { c: fmt.num(p.nc, 2) }));
        key = tr(`rdBlood_${bloodState(p.nc)}`, { h: fmt.num(hemolysis(p.nc) * 100, 0) });
      } else if (mode === 'kartoffel') {
        const m = minutes();
        ctx.readout('info', tr('rdPotato', { t: fmt.num(m, 0) }));
        const zero = fitLine(potatoRun(p.vs, m)).zero;
        key = m > 0 && zero !== null ? tr('rdPotatoKey', { c: fmt.num(zero, 2) }) : ctx.t('rdPotatoNone');
      } else if (mode === 'alltag') {
        const d = DAILY[p.al as DailyId];
        ctx.readout('info', tr('rdDaily', { n: d.title[ctx.lang === 'de' ? 0 : 1] }));
        key = ctx.t(d.flow === 'in' ? 'rdDailyIn' : d.flow === 'out' ? 'rdDailyOut' : 'rdDailyNone');
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
        key = null;
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { teilchen: 'canvasT', pflanze: 'canvasP', blut: 'canvasB', kartoffel: 'canvasK', alltag: 'canvasA', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasT';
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
        if (fresh || changed.has('cl') || changed.has('cr') || changed.has('eq')) newChamber();
        if (fresh || still()) shownC = p.ca;
        if (fresh || (source === 'input' && (changed.has('tm') || changed.has('mode')))) potatoRunning = false;
        if (fresh || (source === 'input' && (changed.has('pg') || changed.has('mode') || changed.has('al')))) dailyRunning = false;
        if (p.mode !== 'ueben') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'zero') newChamber();
        else if (id === 'insert') {
          if (still()) {
            ctx.set({ tm: POTATO_END });
            return;
          }
          potatoRunning = true;
          potatoMin = 0;
          if (p.tm !== 0) ctx.set({ tm: 0 });
          play();
        } else if (id === 'newrun') {
          potatoRunning = false;
          ctx.set({ vs: p.vs >= 99 ? 1 : p.vs + 1, tm: 0 });
          return;
        } else if (id === 'show') {
          if (still()) {
            ctx.set({ pg: 100 });
            return;
          }
          dailyRunning = true;
          dailyT = 0;
          play();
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
        const mode = p.mode as Mode;
        if (mode === 'teilchen') chamber.step(h);
        else if (mode === 'pflanze') {
          const diff = p.ca - shownC;
          shownC = Math.abs(diff) < 0.004 ? p.ca : shownC + diff * Math.min(1, h * 1.3);
        } else if (mode === 'kartoffel' && potatoRunning) {
          potatoMin = Math.min(POTATO_END, potatoMin + h * POTATO_RATE);
          if (potatoMin >= POTATO_END) {
            potatoRunning = false;
            ctx.set({ tm: POTATO_END });
          }
        } else if (mode === 'alltag' && dailyRunning) {
          dailyT = Math.min(DAILY_TIME, dailyT + h);
          if (dailyT >= DAILY_TIME) {
            dailyRunning = false;
            if (p.pg !== 100) ctx.set({ pg: 100 });
          }
        }
        readoutT += h;
        if (readoutT > 0.4 && (mode === 'teilchen' || mode === 'kartoffel')) {
          readoutT = 0;
          updateReadouts();
        }
      },
      resetTime() {
        time = 0;
        // zurückspulen: die Zelle beginnt prall (nur, wenn die Animation auch läuft)
        shownC = ctx.clock.playing && !still() ? 0 : p.ca;
        potatoRunning = false;
        dailyRunning = false;
        newChamber();
        updateReadouts();
      },
      render() {
        const g = surfaceEl.begin();
        const k = Math.max(1, Math.min(1.5, Math.min(surfaceEl.width / 900, surfaceEl.height / 580)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surfaceEl.width / k, h: surfaceEl.height / k };
        hits = [];
        const v: BioView = {
          g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: still(),
        };
        const mode = p.mode as Mode;
        const deep = p.lvl === 'vertieft';
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'teilchen') {
          drawParticleView(v, r, { chamber, deep, hide: hide() });
        } else if (mode === 'pflanze') {
          drawPlantView(v, r, { c: shownC, target: p.ca, deep, hide: hide() });
        } else if (mode === 'blut') {
          drawBloodView(v, r, { percent: p.nc, deep, hide: hide() });
        } else if (mode === 'kartoffel') {
          drawPotatoView(v, r, { trial: p.vs, minutes: minutes(), line: p.gl, hide: hide() });
        } else if (mode === 'alltag') {
          drawDailyView(v, r, { id: p.al as DailyId, progress: p.al === 'infusion' ? 1 : progress(), hide: hide() });
        } else {
          drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries: qTries, score });
        }
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => activate(h.id) })));
        }
      },
      destroy: () => surfaceEl.destroy(),
    };
  },
});
