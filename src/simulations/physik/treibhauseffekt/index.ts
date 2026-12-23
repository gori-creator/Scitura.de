import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import {
  celsius, clamp, equilibriumTemperature, forcing, GASES, layerBudget, PLANETS, roundedFlows, sensitivityOf, totalFactor, unitToLambda, lambdaToUnit, warming,
  BASE_WARMING, feedbackSteps, planetEquilibrium, PLANET_DATA, type Planet,
} from './model';
import { PRESETS } from './presets';
import { balanceMessage, drawBalance, type BalanceState } from './scene-balance';
import { co2Message, drawCo2, type Co2State } from './scene-co2';
import { compareMessage, drawCompare, type CompareState, type Topic } from './scene-compare';
import { drawFeedback, feedbackMessage, MAX_ROUNDS, type FeedbackState } from './scene-feedback';
import { drawGases, gasMessage, GAS_LAMBDA, type GasChoice, type GasState } from './scene-gases';
import { drawLayer, layerMessage, shownTemperature, type LayerState } from './scene-layer';
import { drawQuiz, showSolution } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'bilanz' | 'schicht' | 'gase' | 'co2' | 'rueck' | 'vergleich' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const topicIs = (t: Topic) => (v: Values) => is('vergleich')(v) && v.vt === t;

/** Ansichten, in denen sich etwas bewegt. */
export const animatedModes = (v: Values): boolean => is('bilanz', 'schicht', 'gase', 'rueck')(v) || topicIs('haus')(v);
/** Standbild für reduzierte Bewegung und vor dem ersten Abspielen. */
export const STILL_TIME = 1.3;
const ROUND_TIME = 1.1;

/**
 * Treibhauseffekt und Strahlungshaushalt: Bilanz, Ein-Schicht-Modell, Gase und Spektrum,
 * zusätzliches CO₂, Rückkopplungen, Planeten und Gewächshaus, Aufgaben. Lernmodelle.
 */
export default defineSimulation({
  id: 'treibhauseffekt',
  animated: true,
  animatedIf: animatedModes,
  layout: { aspect: 1.3, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bilanz', label: L('Strahlungsbilanz', 'Radiation budget') },
        { value: 'schicht', label: L('Atmosphäre als Schicht', 'Atmosphere as a layer') },
        { value: 'gase', label: L('Gase und Spektrum', 'Gases and spectrum') },
        { value: 'co2', label: L('Zusätzliches CO₂', 'Extra CO₂') },
        { value: 'rueck', label: L('Rückkopplungen', 'Feedbacks') },
        { value: 'vergleich', label: L('Planeten und Gewächshaus', 'Planets and glasshouse') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'schicht',
    },
    { key: 'alb', type: 'number', label: L('Albedo (Anteil reflektiert)', 'Albedo (share reflected)'), min: 0, max: 0.9, step: 0.01, default: 0.3, visibleIf: is('bilanz', 'schicht') },
    { key: 'sol', type: 'number', label: L('Solarkonstante S', 'Solar constant S'), min: 500, max: 2700, step: 1, default: 1361, unit: 'W/m²', visibleIf: is('bilanz') },
    {
      key: 'eps',
      type: 'number',
      label: L('Anteil ε der Wärmestrahlung, den die Schicht aufnimmt', 'Share ε of heat radiation absorbed by the layer'),
      min: 0,
      max: 1,
      step: 0.01,
      default: 0.78,
      visibleIf: is('schicht'),
    },
    { key: 'mir', type: 'boolean', label: L('Spiegel-Idee zum Vergleich', 'Compare the mirror idea'), default: false, visibleIf: is('schicht') },
    {
      key: 'gas',
      type: 'choice',
      label: L('Gas hervorheben', 'Highlight gas'),
      options: [
        { value: 'all', label: L('alle', 'all') },
        { value: 'h2o', label: L('Wasserdampf H₂O', 'water vapour H₂O') },
        { value: 'co2', label: L('CO₂', 'CO₂') },
        { value: 'ch4', label: L('Methan CH₄', 'methane CH₄') },
        { value: 'o3', label: L('Ozon O₃', 'ozone O₃') },
        { value: 'n2', label: L('Stickstoff und Sauerstoff', 'nitrogen and oxygen') },
      ],
      default: 'all',
      visibleIf: is('gase'),
    },
    { key: 'lam', type: 'number', label: L('Wellenlänge λ', 'Wavelength λ'), min: 0.2, max: 50, step: 0.01, default: 15, unit: 'µm', visibleIf: is('gase') },
    { key: 'te', type: 'number', label: L('Temperatur der Erdkurve', 'Temperature of the Earth curve'), min: 220, max: 320, step: 1, default: 288, unit: 'K', visibleIf: is('gase') },
    { key: 'c', type: 'number', label: L('CO₂-Konzentration', 'CO₂ concentration'), min: 280, max: 1120, step: 10, default: 420, unit: 'ppm', visibleIf: is('co2') },
    {
      key: 'ecs',
      type: 'choice',
      label: L('Klimaempfindlichkeit (°C je Verdopplung)', 'Climate sensitivity (°C per doubling)'),
      options: [
        { value: '2.5', label: L('2,5 °C', '2.5 °C') },
        { value: '3', label: L('3 °C (beste Schätzung)', '3 °C (best estimate)') },
        { value: '4', label: L('4 °C', '4 °C') },
      ],
      default: '3',
      visibleIf: is('co2'),
    },
    { key: 'fw', type: 'number', label: L('Faktor Wasserdampf', 'Factor water vapour'), min: 0, max: 0.5, step: 0.01, default: 0.4, visibleIf: is('rueck') },
    { key: 'fi', type: 'number', label: L('Faktor Eis und Schnee', 'Factor ice and snow'), min: 0, max: 0.25, step: 0.01, default: 0.11, visibleIf: is('rueck') },
    { key: 'fc', type: 'number', label: L('Faktor Wolken (unsicher)', 'Factor clouds (uncertain)'), min: -0.15, max: 0.2, step: 0.01, default: 0.13, visibleIf: is('rueck') },
    { key: 'it', type: 'number', label: L('Runde', 'Round'), min: 0, max: MAX_ROUNDS, step: 1, default: 3, visibleIf: is('rueck') },
    { key: 'vt', type: 'choice', label: L('Vergleich', 'Comparison'), options: [{ value: 'planeten', label: L('Planeten', 'Planets') }, { value: 'haus', label: L('Gewächshaus', 'Glasshouse') }], default: 'planeten', visibleIf: is('vergleich') },
    {
      key: 'ort',
      type: 'choice',
      label: L('Himmelskörper', 'Body'),
      options: [
        { value: 'venus', label: L('Venus', 'Venus') },
        { value: 'earth', label: L('Erde', 'Earth') },
        { value: 'mars', label: L('Mars', 'Mars') },
        { value: 'moon', label: L('Mond', 'Moon') },
      ],
      default: 'earth',
      visibleIf: topicIs('planeten'),
    },
    { key: 'dach', type: 'boolean', label: L('Dachfenster offen', 'Roof window open'), default: false, visibleIf: topicIs('haus') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Antwortnummer', 'number or option'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'round', label: L('Nächste Runde', 'Next round'), primary: true, visibleIf: is('rueck') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('bilanz')(v)
      ? L('Tippe auf eine Fläche und sag voraus, ob es wärmer oder kälter wird.', 'Tap a surface and predict whether it gets warmer or colder.')
      : is('schicht')(v)
        ? L('Schätze zuerst die Temperatur, dann ändere ε. Vergleiche mit der Spiegel-Idee.', 'Estimate the temperature first, then change ε. Compare with the mirror idea.')
        : is('gase')(v)
          ? L('Tippe ins Spektrum oder auf ein Gas. Welches Molekül schwingt?', 'Tap the spectrum or a gas. Which molecule vibrates?')
          : is('co2')(v)
            ? L('Verdopple zweimal: Warum ist die zweite Stufe genauso hoch wie die erste?', 'Double twice: why is the second step as high as the first?')
            : is('rueck')(v)
              ? L('Schalte Runde für Runde weiter. Wann wird die Summe kaum noch größer?', 'Step round by round. When does the total barely grow any more?')
              : is('vergleich')(v)
                ? L('Sag voraus, wo Messung und Rechnung am weitesten auseinanderliegen.', 'Predict where measurement and calculation differ most.')
                : L('Aufgabe lesen, Antwort eintragen oder antippen, dann „Prüfen“.', 'Read the task, enter or tap an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 580);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) =>
      ctx
        .t(key)
        .replace(/\{(\w+)\|([^|{}]*)\|([^|{}]*)\}/g, (_m: string, k: string, one: string, many: string) => (String(vars[k]) === '1' ? one : many))
        .replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang, fmt: ctx.fmt };

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let pointer = { x: 0, y: 0 };
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    /** Animationszeit; steht, solange nicht abgespielt wird. */
    let time = STILL_TIME;
    let roundClock = 0;

    const veiled = () => ctx.isHidden('res');
    const balance = (): BalanceState => ({ albedo: Number(p.alb), solar: Number(p.sol), hidden: veiled() });
    const layer = (): LayerState => ({ albedo: Number(p.alb), eps: Number(p.eps), mirror: Boolean(p.mir), hidden: veiled() });
    const gases = (): GasState => ({ gas: p.gas as GasChoice, lambda: Number(p.lam), earthK: Number(p.te), hidden: veiled() });
    const co2 = (): Co2State => ({ ppm: Number(p.c), sensitivity: sensitivityOf(p.ecs), hidden: veiled() });
    const feedback = (): FeedbackState => ({ factors: { water: Number(p.fw), ice: Number(p.fi), clouds: Number(p.fc) }, rounds: clamp(Math.round(Number(p.it)), 0, MAX_ROUNDS), hidden: veiled() });
    const compare = (): CompareState => ({ topic: p.vt as Topic, planet: (PLANETS as readonly string[]).includes(String(p.ort)) ? (p.ort as Planet) : 'earth', open: Boolean(p.dach), hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'bilanz') return balanceMessage(tv, balance());
      if (m === 'schicht') return layerMessage(tv, layer());
      if (m === 'gase') return gasMessage(tv, gases());
      if (m === 'co2') return co2Message(tv, co2());
      if (m === 'rueck') return feedbackMessage(tv, feedback());
      if (m === 'vergleich') return compareMessage(tv, compare());
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    function result(): string | null {
      const m = mode();
      const f = ctx.fmt;
      const temp = (k: number) => `${f.num(celsius(k), 1)} °C (${f.num(k, 1)} K)`;
      if (m === 'bilanz') return temp(equilibriumTemperature(Number(p.sol), Number(p.alb)));
      if (m === 'schicht') {
        const t = shownTemperature(layer());
        if (t === null) return '∞';
        const flows = roundedFlows(layerBudget(Number(p.alb), Number(p.eps)));
        return p.mir ? temp(t) : `${temp(t)}; ${tr('fDown')} ${f.num(flows.each, 0)} W/m²`;
      }
      if (m === 'gase') return null;
      if (m === 'co2') {
        const s = co2();
        return `ΔF = ${f.num(forcing(s.ppm), 2)} W/m², ΔT = ${f.num(warming(s.ppm, s.sensitivity), 2)} °C`;
      }
      if (m === 'rueck') {
        const s = feedback();
        const steps = feedbackSteps(BASE_WARMING, totalFactor(s.factors), s.rounds);
        return `${f.num(steps[steps.length - 1]!.total, 2)} °C`;
      }
      if (m === 'vergleich') {
        const s = compare();
        if (s.topic === 'haus') return null;
        return `${tr(`p_${s.planet}`)}: ${temp(planetEquilibrium(s.planet))} / ${temp(PLANET_DATA[s.planet].measuredK)}`;
      }
      return null;
    }
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (ctx.locked && ['alb', 'mir', 'gas', 'spec', 'ppm', 'ecs', 'co2chart', 'round', 'ort', 'vt', 'dach'].includes(kind)) return;
      if (kind === 'alb') {
        const f = { ozean: 0.06, wald: 0.15, wueste: 0.35, eis: 0.6, neuschnee: 0.85 }[a as 'ozean'];
        if (f !== undefined) ctx.set({ alb: f });
      } else if (kind === 'mir') ctx.set({ mir: a === '1' });
      else if (kind === 'gas') {
        if (a === 'all') ctx.set({ gas: 'all' });
        else if ((GASES as readonly string[]).includes(a)) ctx.set({ gas: a as GasChoice, lam: GAS_LAMBDA[a as (typeof GASES)[number]] });
      } else if (kind === 'spec') {
        const hit = hits.find((h) => h.id === 'spec');
        if (hit) ctx.set({ lam: Math.round(unitToLambda((pointer.x - hit.r.x) / hit.r.w) * 100) / 100 });
      } else if (kind === 'ppm') ctx.set({ c: Number(a) });
      else if (kind === 'co2chart') {
        const hit = hits.find((h) => h.id === 'co2chart');
        if (hit) ctx.set({ c: Math.round(clamp(280 + ((pointer.x - hit.r.x) / hit.r.w) * 840, 280, 1120) / 10) * 10 });
      } else if (kind === 'ecs') ctx.set({ ecs: a as '2.5' | '3' | '4' });
      else if (kind === 'round') ctx.set({ it: a === 'next' ? (Number(p.it) >= MAX_ROUNDS ? 0 : Number(p.it) + 1) : Number(a) });
      else if (kind === 'ort') ctx.set({ ort: a as Planet });
      else if (kind === 'vt') ctx.set({ vt: a as Topic });
      else if (kind === 'dach') ctx.set({ dach: a === '1' });
      else if (kind === 'opt') ctx.set({ qa: a });
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        pointer = { x: px, y: py };
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    /** Tastatur: im Diagramm λ bzw. c schrittweise weiterschalten. */
    function activate(id: string): void {
      if (ctx.locked && id !== 'spec') {
        tap(id);
        return;
      }
      if (id === 'spec') {
        const u = lambdaToUnit(Number(p.lam)) + 0.05;
        if (!ctx.locked) ctx.set({ lam: Math.round(unitToLambda(u > 1.001 ? 0 : u) * 100) / 100 });
        ctx.announce(message());
      } else if (id === 'co2chart') {
        ctx.set({ c: Number(p.c) >= 1120 ? 280 : Math.min(1120, Number(p.c) + 70) });
        ctx.announce(message());
      } else tap(id);
    }

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = verdict === 'ok';
      verdict = res;
      if (res === 'invalid' || solved) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(`${tr(res === 'ok' ? 'qOk' : 'qNo')} ${showSolution({ verdict, tries }) ? task.solution[lang] : ''}`.trim());
    }

    let autoplayed = false;
    function autoplay(): void {
      // Einmal beim ersten Anzeigen einer bewegten Ansicht; nicht bei Aufgaben und reduzierter Bewegung
      if (autoplayed || prefersReducedMotion() || veiled() || !animatedModes(p as Values) || mode() === 'rueck') return;
      autoplayed = true;
      ctx.clock.play();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || changed.has('mode')) {
          roundClock = 0;
          if (mode() === 'rueck') ctx.clock.pause();
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (fresh || changed.has('mode') || changed.has('vt')) autoplay();
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'round') {
          ctx.clock.pause();
          ctx.set({ it: Number(p.it) >= MAX_ROUNDS ? 0 : Number(p.it) + 1 });
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        const step = Math.min(dt, 0.1);
        time += step;
        if (mode() !== 'rueck' || veiled()) return;
        roundClock += step;
        if (roundClock < ROUND_TIME) return;
        roundClock = 0;
        if (Number(p.it) >= MAX_ROUNDS) ctx.clock.pause();
        else ctx.set({ it: Number(p.it) + 1 });
        refresh();
      },
      resetTime() {
        time = STILL_TIME;
        roundClock = 0;
        if (mode() === 'rueck') ctx.set({ it: 0 });
        refresh();
      },
      hiddenChange: refresh,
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
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
          time,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'bilanz') drawBalance(v, r, balance());
        else if (m === 'schicht') drawLayer(v, r, layer());
        else if (m === 'gase') drawGases(v, r, gases());
        else if (m === 'co2') drawCo2(v, r, co2());
        else if (m === 'rueck') drawFeedback(v, r, feedback());
        else if (m === 'vergleich') drawCompare(v, r, compare());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
        // Diagramme ohne eigene Beschriftung bekommen hier eine für die Tastatur
        const named = hits.map((h) => (h.id === 'spec' ? { ...h, label: tr('gAxis') } : h.id === 'co2chart' ? { ...h, label: tr('cAxisX') } : h));
        const all: KeyTarget[] = named.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => activate(h.id) }));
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
