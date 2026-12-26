import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import { readAtomColors } from '../../../sim-core/chem';
import { type View } from './common';
import {
  atomCount,
  bubbleRate,
  CLOUD_WORDS,
  cloudWord,
  CO2_EXHALED,
  CO2_ROOM,
  energySplit,
  gasVolume,
  limeCloud,
  MOVE_MAX,
  REACTION,
  splintResult,
  TIME_LAPSE,
  type Element,
  type Localized,
  type ReactionId,
} from './model';
import { drawEnergyView } from './scene-energie';
import { drawCycleView } from './scene-kreislauf';
import { drawLimeView, LIME_END } from './scene-kalk';
import { drawQuiz } from './scene-quiz';
import { drawPlantView } from './scene-versuch';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string): Localized => ({ de, en });

type Mode = 'kreislauf' | 'pflanze' | 'energie' | 'kalk' | 'ueben';
const isMode = (m: unknown, ...ms: Mode[]) => (ms as string[]).includes(String(m));

/**
 * Zellatmung und Fotosynthese (Klasse 5–7): Kreislauf zwischen Pflanze und
 * Tier mit Wortgleichungen und Teilchenbild, Versuch mit der Wasserpflanze
 * (Bläschen, Glimmspanprobe), Energie von Licht über Traubenzucker zu Bewegung
 * und Wärme, Kalkwasserprobe an Ausatemluft; dazu 10 Aufgaben.
 */
export default defineSimulation({
  id: 'zellatmung-fotosynthese',
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  layout: { aspect: 1.65, aspectNarrow: 0.42, aspectPhone: 0.42 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'kreislauf', label: L('Kreislauf', 'Cycle') },
        { value: 'pflanze', label: L('Versuch Wasserpflanze', 'Waterweed experiment') },
        { value: 'energie', label: L('Energie', 'Energy') },
        { value: 'kalk', label: L('Kalkwasser und Atemluft', 'Limewater and breath') },
        { value: 'ueben', label: L('Üben: 10 Aufgaben', 'Practice: 10 tasks') },
      ],
      default: 'kreislauf',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Einstieg (Wörter)', 'basic (words)') },
        { value: 'vertieft', label: L('vertieft (mit Formeln)', 'advanced (with formulas)') },
      ],
      default: 'einfach',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    // Kreislauf
    { key: 'li', type: 'boolean', label: L('Licht', 'Light'), default: true, visibleIf: (v) => v.mode === 'kreislauf' },
    { key: 'tl', type: 'boolean', label: L('Teilchenbild', 'Particle picture'), default: false, visibleIf: (v) => isMode(v.mode, 'kreislauf', 'kalk') },
    {
      key: 'rx',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: [
        { value: 'foto', label: L('Fotosynthese', 'Photosynthesis') },
        { value: 'atmung', label: L('Zellatmung', 'Respiration') },
      ],
      default: 'foto',
      visibleIf: (v) => v.mode === 'kreislauf' && !!v.tl,
    },
    {
      key: 'el',
      type: 'choice',
      label: L('Atome zählen', 'Count atoms'),
      options: [
        { value: 'alle', label: L('alle Atome', 'all atoms') },
        { value: 'c', label: L('Kohlenstoff (C)', 'carbon (C)') },
        { value: 'h', label: L('Wasserstoff (H)', 'hydrogen (H)') },
        { value: 'o', label: L('Sauerstoff (O)', 'oxygen (O)') },
      ],
      default: 'alle',
      visibleIf: (v) => v.mode === 'kreislauf' && !!v.tl,
    },
    // Wasserpflanze
    { key: 'ls', type: 'number', label: L('Lichtstärke der Lampe', 'Lamp brightness'), min: 0, max: 100, step: 10, default: 100, unit: '%', visibleIf: (v) => v.mode === 'pflanze' },
    { key: 'ea', type: 'number', label: L('Abstand Lampe – Pflanze', 'Distance lamp – plant'), min: 10, max: 80, step: 5, default: 20, unit: 'cm', visibleIf: (v) => v.mode === 'pflanze' },
    { key: 'tm', type: 'number', label: L('Zeit des Sammelns', 'Collecting time'), min: 0, max: 20, step: 1, default: 10, unit: 'min', visibleIf: (v) => v.mode === 'pflanze' },
    { key: 'kp', type: 'boolean', label: L('Ohne Pflanze (Kontrolle)', 'Without plant (control)'), default: false, visibleIf: (v) => v.mode === 'pflanze' },
    { key: 'gp', type: 'boolean', label: L('Glimmspanprobe', 'Glowing-splint test'), default: false, visibleIf: (v) => v.mode === 'pflanze' },
    // Energie
    { key: 'mg', type: 'number', label: L('Menge Traubenzucker', 'Amount of glucose'), min: 1, max: 50, step: 1, default: 10, unit: 'g', visibleIf: (v) => v.mode === 'energie' },
    { key: 'bw', type: 'number', label: L('Anteil Bewegung', 'Share for movement'), min: 0, max: MOVE_MAX, step: 5, default: 25, unit: '%', help: L('0 % = Tier in Ruhe, 25 % = höchstens bei kräftiger Bewegung', '0% = animal at rest, 25% = at most during strong movement'), visibleIf: (v) => v.mode === 'energie' },
    // Kalkwasser
    { key: 'tk', type: 'number', label: L('Zeit mit Gaszufuhr', 'Time of gas supply'), min: 0, max: LIME_END, step: 1, default: 20, unit: 's', visibleIf: (v) => v.mode === 'kalk' },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'kreislauf'
      ? L('Schalte das Licht aus: Atmet die Pflanze dann auch? Mit „Teilchenbild“ kannst du die Atome zählen.', 'Switch the light off: does the plant still respire? With “Particle picture” you can count the atoms.')
      : v.mode === 'pflanze'
        ? L('Verändere Abstand und Lichtstärke und zähle die Bläschen. Dann „Glimmspanprobe“.', 'Change distance and light and count the bubbles. Then “Glowing-splint test”.')
        : v.mode === 'energie'
          ? L('Stelle den Anteil Bewegung auf 0 %: Wohin geht dann die Energie?', 'Set the share for movement to 0%: where does the energy go then?')
          : v.mode === 'kalk'
            ? L('„Gas einleiten“ startet den Versuch im Zeitraffer. Vergleiche Ausatemluft und Zimmerluft.', '“Pass the gas in” starts the experiment in time-lapse. Compare exhaled air and room air.')
            : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'start', label: L('Gas einleiten', 'Pass the gas in'), primary: true, visibleIf: (v) => v.mode === 'kalk' },
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: (v) => v.mode === 'kalk' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: [
    { id: 'licht', label: L('Kreislauf bei Licht', 'Cycle in light'), values: { mode: 'kreislauf', li: true, tl: false } },
    { id: 'dunkel', label: L('Im Dunkeln atmen auch Pflanzen', 'In the dark plants respire too'), values: { mode: 'kreislauf', li: false, tl: false } },
    { id: 'tfoto', label: L('Teilchenbild: Fotosynthese', 'Particle picture: photosynthesis'), values: { mode: 'kreislauf', tl: true, rx: 'foto', el: 'alle' } },
    { id: 'tatmung', label: L('Teilchenbild: Sauerstoff-Atome zählen', 'Particle picture: counting oxygen atoms'), values: { mode: 'kreislauf', lvl: 'vertieft', tl: true, rx: 'atmung', el: 'o' } },
    { id: 'nah', label: L('Wasserpest ganz nah an der Lampe', 'Waterweed very close to the lamp'), values: { mode: 'pflanze', ea: 10 } },
    { id: 'fern', label: L('Wasserpest weit von der Lampe', 'Waterweed far from the lamp'), values: { mode: 'pflanze', ea: 80 } },
    { id: 'finster', label: L('Wasserpest im Dunkeln', 'Waterweed in the dark'), values: { mode: 'pflanze', ls: 0, gp: true } },
    { id: 'kontrolle', label: L('Kontrolle ohne Pflanze', 'Control without plant'), values: { mode: 'pflanze', kp: true, gp: true } },
    { id: 'span', label: L('Glimmspanprobe mit dem Gas', 'Glowing-splint test of the gas'), values: { mode: 'pflanze', gp: true } },
    { id: 'ruhe', label: L('Energie in Ruhe: nur Wärme', 'Energy at rest: only heat'), values: { mode: 'energie', bw: 0 } },
    { id: 'sport', label: L('Energie bei kräftiger Bewegung', 'Energy during strong movement'), values: { mode: 'energie', bw: 25 } },
    { id: 'kalk', label: L('Ausatemluft trübt Kalkwasser', 'Exhaled air clouds limewater'), values: { mode: 'kalk', tk: 20 } },
    { id: 'quiz', label: L('Üben: 10 Aufgaben', 'Practice: 10 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    wasserpest: 'wasserpest.webp',
    maus: 'maus.webp',
    bench: 'labortisch.webp',
    rack: 'staender.webp',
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
      onTap: (id) => {
        if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      },
    });

    let time = 0;
    let running = false;
    let runT = 0;
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const deep = () => p.lvl === 'vertieft';
    const still = () => prefersReducedMotion();
    const play = () => {
      if (!still()) ctx.clock.play();
    };
    const rxOf = (): ReactionId => (p.rx === 'atmung' ? 'atmung' : 'foto');
    const hiOf = (): Element | null => (p.el === 'c' ? 'C' : p.el === 'h' ? 'H' : p.el === 'o' ? 'O' : null);
    const limeT = () => (running ? runT : p.tk);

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
      if (mode === 'kreislauf') {
        ctx.readout('info', ctx.t(p.li ? 'rdLightOn' : 'rdLightOff'));
        if (p.tl) {
          const rx = REACTION[rxOf()];
          key = tr('rdBalance', { r: rx.name[ctx.lang], c: atomCount(rx.left, 'C'), h: atomCount(rx.left, 'H'), o: atomCount(rx.left, 'O') });
        } else key = tr('rdWords', { r: REACTION[rxOf()].name[ctx.lang] });
      } else if (mode === 'pflanze') {
        const rate = bubbleRate(p.ls, p.ea, p.kp);
        const gas = gasVolume(rate, p.tm);
        ctx.readout('info', tr('rdPlant', { n: fmt.num(rate, 0), v: fmt.num(gas, 1), t: fmt.num(p.tm, 0) }));
        const res = splintResult(gas);
        key = !p.gp ? ctx.t('rdSplintOff') : ctx.t(res === 'flare' ? 'rdSplintFlare' : res === 'nothing' ? 'rdSplintNothing' : 'rdSplintNone');
      } else if (mode === 'energie') {
        const e = energySplit(p.mg, p.bw);
        ctx.readout('info', tr('rdEnergy', { g: fmt.num(p.mg, 0), e: fmt.num(e.chem, 0) }));
        key = tr('rdEnergyKey', { m: fmt.num(e.move, 0), h: fmt.num(e.heat, 0) });
      } else if (mode === 'kalk') {
        const t = limeT();
        const w = (c: number) => CLOUD_WORDS[cloudWord(c)][ctx.lang];
        ctx.readout('info', tr('rdLime', { a: w(limeCloud(t, CO2_EXHALED)), b: w(limeCloud(t, CO2_ROOM)), t: fmt.num(t, 0) }));
        key = ctx.t('rdLimeKey');
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
        key = null;
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { kreislauf: 'canvasK', pflanze: 'canvasP', energie: 'canvasE', kalk: 'canvasL', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasK';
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
        if (!fresh && source === 'input' && (changed.has('tk') || changed.has('mode'))) running = false;
        if (p.mode !== 'ueben') play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'start') {
          if (still()) {
            running = false;
            ctx.set({ tk: LIME_END });
            return;
          }
          running = true;
          runT = 0;
          if (p.tk !== 0) ctx.set({ tk: 0 });
          play();
        } else if (id === 'again') {
          running = false;
          ctx.set({ tk: 0 });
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
        if (running) {
          runT = Math.min(LIME_END, runT + h * TIME_LAPSE);
          if (runT >= LIME_END) {
            running = false;
            if (p.tk !== LIME_END) ctx.set({ tk: LIME_END });
          }
        }
        if (p.mode === 'kalk') updateReadouts();
      },
      resetTime() {
        time = 0;
        running = false;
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
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'kreislauf') {
          drawCycleView(v, r, { light: p.li, deep: deep(), particles: p.tl, reaction: rxOf(), hi: hiOf() });
        } else if (mode === 'pflanze') {
          drawPlantView(v, r, { power: p.ls, dist: p.ea, minutes: p.tm, control: p.kp, test: p.gp, deep: deep() });
        } else if (mode === 'energie') {
          drawEnergyView(v, r, { grams: p.mg, movePct: p.bw, deep: deep() });
        } else if (mode === 'kalk') {
          drawLimeView(v, r, { t: limeT(), particles: p.tl, deep: deep() });
        } else {
          drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries: qTries, score });
        }
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => ctx.set({ qa: h.id.slice(3) }) })));
        }
      },
      destroy: () => surfaceEl.destroy(),
    };
  },
});
