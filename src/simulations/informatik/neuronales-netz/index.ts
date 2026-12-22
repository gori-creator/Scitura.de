import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { forwardNetwork, networkSize, type HiddenKind, type Network } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { NOISY, scale, SETS, setOf } from './data';
import {
  bestEpoch,
  courseStore,
  descend,
  MAX_EPOCH,
  netName,
  NETS_OVER,
  nextStop,
  RATES,
  showcase,
  sizesOf,
  SLICE_RATES,
  SLICE_STEPS,
  sliceError,
  TRIAL_EPOCHS,
  TRIALS,
  trainTo,
  trialConfigs,
  type Config,
  type Course,
  type Vary,
} from './model';
import { PRESETS } from './presets';
import { drawForward, forwardMessage, type ForwardState } from './scene-forward';
import { drawOver, overMessage, type OverState } from './scene-over';
import { buildOf, drawQuiz, judgeText } from './scene-quiz';
import { drawTrain, trainMessage, type TrainState } from './scene-train';
import { drawTrial, trialMessage, type TrialState } from './scene-trial';
import { drawWeight, weightMessage, type WeightState } from './scene-weight';
import { STRINGS } from './strings';
import { checkTask, makeTask, type NetTask, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'vor' | 'training' | 'gewicht' | 'versuch' | 'ueber' | 'ueben';
type Values = Record<string, unknown>;

/** Epochen je Sekunde und Sekunden je Gewichtsschritt beim Abspielen. */
const SPEED = 15;
const STEP_TIME = 0.7;
/** So lange ist das fertige Netz in „Vorwärtsrechnen“ trainiert. */
const READY = 300;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const plays = is('training', 'gewicht');
const number = (s: string) => L(s.replace('.', ','), s);

/**
 * Neuronales Netz: Vorwärtsrechnen, Training mit Backpropagation, Gradient
 * Descent an einem Gewicht, Versuche mit Hyperparametern, Überanpassung,
 * Aufgaben.
 */
export default defineSimulation({
  id: 'neuronales-netz',
  animated: true,
  animatedIf: plays,
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'vor', label: L('Vorwärtsrechnen', 'Forward pass') },
        { value: 'training', label: L('Training', 'Training') },
        { value: 'gewicht', label: L('Ein Gewicht', 'One weight') },
        { value: 'versuch', label: L('Versuche', 'Trials') },
        { value: 'ueber', label: L('Überanpassung', 'Overfitting') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'vor',
    },
    { key: 'ds', type: 'choice', label: L('Daten', 'Data'), options: SETS.map((s) => ({ value: s.id, label: s.label })), default: 'kekse', visibleIf: is('vor', 'training', 'versuch') },
    {
      key: 'vt',
      type: 'choice',
      label: L('Netz', 'Network'),
      options: [
        { value: 'start', label: L('untrainiert', 'untrained') },
        { value: 'fertig', label: L('trainiert', 'trained') },
      ],
      default: 'fertig',
      visibleIf: is('vor'),
    },
    { key: 'px', type: 'number', label: L('Eingabe x₁', 'Input x₁'), min: 0, max: 1, step: 0.01, default: 0.65, visibleIf: is('vor') },
    { key: 'py', type: 'number', label: L('Eingabe x₂', 'Input x₂'), min: 0, max: 1, step: 0.01, default: 0.4, visibleIf: is('vor') },
    { key: 'sel', type: 'text', label: L('Gewähltes Neuron', 'Selected neuron'), default: '0.0', maxLength: 3, control: false },
    { key: 'n1', type: 'number', label: L('Neuronen, 1. Schicht', 'Neurons, 1st layer'), min: 0, max: 8, step: 1, default: 4, visibleIf: is('vor', 'training') },
    { key: 'n2', type: 'number', label: L('Neuronen, 2. Schicht', 'Neurons, 2nd layer'), min: 0, max: 8, step: 1, default: 0, visibleIf: (v) => is('vor', 'training')(v) && Number(v.n1) > 0 },
    { key: 'lr', type: 'choice', label: L('Lernrate', 'Rate'), options: RATES.map((r) => ({ value: r, label: number(r) })), default: '1', visibleIf: is('training') },
    {
      key: 'ak',
      type: 'choice',
      label: L('Aktivierung', 'Activation'),
      options: [
        { value: 'tanh', label: L('tanh', 'tanh') },
        { value: 'relu', label: L('ReLU', 'ReLU') },
        { value: 'sigmoid', label: L('Sigmoid', 'sigmoid') },
      ],
      default: 'tanh',
      help: L('Gilt für die versteckten Neuronen. Das Ausgabe-Neuron nutzt immer Sigmoid.', 'Applies to the hidden neurons. The output neuron always uses sigmoid.'),
      visibleIf: (v) => is('vor', 'training')(v) && Number(v.n1) > 0,
    },
    {
      key: 'sd',
      type: 'number',
      label: L('Startnummer', 'Start number'),
      min: 1,
      max: 6,
      step: 1,
      default: 1,
      help: L('Jede Nummer steht für andere zufällige Startgewichte. Gleiche Nummer, gleiches Ergebnis.', 'Each number stands for other random starting weights. Same number, same result.'),
      visibleIf: is('vor', 'training'),
    },
    { key: 'ep', type: 'text', label: L('Epoche', 'Epoch'), default: '0', maxLength: 4, control: false },
    { key: 'gw', type: 'number', label: L('Startwert des Gewichts', 'Starting value of the weight'), min: -5, max: 5, step: 0.5, default: 1, visibleIf: is('gewicht') },
    { key: 'gl', type: 'choice', label: L('Lernrate', 'Rate'), options: SLICE_RATES.map((r) => ({ value: r, label: number(r) })), default: '10', visibleIf: is('gewicht') },
    { key: 'gs', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 2, control: false },
    {
      key: 'hy',
      type: 'choice',
      label: L('Was ist verschieden?', 'What differs?'),
      options: [
        { value: 'n1', label: L('Neuronen', 'neurons') },
        { value: 'rate', label: L('Lernrate', 'rate') },
        { value: 'seed', label: L('Startgewichte', 'starting weights') },
        { value: 'kind', label: L('Aktivierung', 'activation') },
      ],
      default: 'n1',
      visibleIf: is('versuch'),
    },
    { key: 'hs', type: 'text', label: L('Gewähltes Netz', 'Selected network'), default: '0', maxLength: 1, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    {
      key: 'qa',
      type: 'text',
      label: L('Deine Antwort', 'Your answer'),
      default: '',
      maxLength: 12,
      placeholder: L('Nummer oder Zahl', 'number'),
      help: L('Beim Bauen eines Netzes füllt sich das Feld von selbst.', 'When you build a network, this field fills itself.'),
      visibleIf: is('ueben'),
    },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: is('training', 'gewicht', 'ueber') },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: is('gewicht', 'ueber') },
    { id: 'e1', label: L('+1 Epoche', '+1 epoch'), visibleIf: is('training') },
    { id: 'e10', label: L('+10', '+10'), primary: true, visibleIf: is('training') },
    { id: 'e100', label: L('+100', '+100'), visibleIf: is('training') },
    { id: 'next', label: L('Weiter', 'Next'), primary: true, visibleIf: is('gewicht', 'ueber') },
    { id: 'last', label: L('Ende', 'End'), visibleIf: is('gewicht', 'ueber') },
    { id: 'open', label: L('Dieses Netz im Training öffnen', 'Open this network in training'), visibleIf: is('versuch') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('vor')(v)
      ? L('Tippe einen Punkt und dann ein Neuron an. Rechne nach, wie die Ausgabe entsteht.', 'Tap a point and then a neuron. Check how the output is calculated.')
      : is('training')(v)
        ? L('Sag voraus, wie sich die Grenze verändert. Dann trainiere Epoche für Epoche.', 'Predict how the border will change. Then train epoch by epoch.')
        : is('gewicht')(v)
          ? L('Sag vor jedem Schritt voraus: Wird das Gewicht größer oder kleiner?', 'Before each step predict: will the weight become larger or smaller?')
          : is('versuch')(v)
            ? L('Vergleiche die Netze. Nur eine Einstellung ist verschieden. Tippe ein Netz an.', 'Compare the networks. Only one setting differs. Tap a network.')
            : is('ueber')(v)
              ? L('Tippe unter den Kurven eine Epoche an. Vergleiche Training und Test.', 'Tap an epoch below the curves. Compare training and test.')
              : L('Aufgabe lesen, Antwort antippen, eintragen oder Netz bauen, dann „Prüfen“.', 'Read the task, tap or enter an answer or build the network, then “Check”.'),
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
    /** Zeit seit dem letzten Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;
    const courseOf = courseStore();
    const slice = showcase();

    // Üben
    let task: NetTask = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const intOf = (s: unknown, lo: number, hi: number) => Math.max(lo, Math.min(hi, /^\d+$/.test(String(s)) ? Number(s) : lo));
    const epoch = () => intOf(p.ep, 0, MAX_EPOCH);
    const sizes = () => sizesOf(Number(p.n1), Number(p.n2));

    const config = (rate: number): Config => {
      const n1 = Number(p.n1);
      return { set: setOf(String(p.ds)), n1, n2: n1 ? Number(p.n2) : 0, kind: String(p.ak) as HiddenKind, rate, seed: Number(p.sd) };
    };
    const chosen = (net: Network): readonly [number, number] => {
      const [k = 0, j = 0] = String(p.sel).split('.').map(Number);
      const layer = Math.min(net.w.length - 1, Number.isInteger(k) ? k : 0);
      return [layer, Math.min(net.w[layer]!.length - 1, Number.isInteger(j) ? j : 0)];
    };
    const forwardState = (): ForwardState => {
      const trained = p.vt === 'fertig';
      const net = trainTo(courseOf(config(1)), trained ? READY : 0);
      return { set: setOf(String(p.ds)), net, x: [Number(p.px), Number(p.py)], selected: chosen(net), trained, hidden: veiled() };
    };
    const trainState = (): TrainState => {
      const course = courseOf(config(Number(p.lr)));
      trainTo(course, epoch());
      return { course, epoch: epoch(), hidden: veiled() };
    };
    const weightState = (): WeightState => ({ slice, path: descend(slice, Number(p.gw), Number(p.gl), intOf(p.gs, 0, SLICE_STEPS)), rate: Number(p.gl), hidden: veiled() });
    const done = (c: Course) => c.nets.length > TRIAL_EPOCHS;
    const trialState = (): TrialState => {
      const set = setOf(String(p.ds));
      const vary = String(p.hy) as Vary;
      const courses = trialConfigs(set, vary).map(courseOf);
      return { set, vary, courses: courses.map((c) => (done(c) ? c : null)), selected: intOf(p.hs, 0, TRIALS[vary].length - 1), hidden: veiled() };
    };
    const overState = (): OverState => ({ small: courseOf(NETS_OVER.klein!), big: courseOf(NETS_OVER.gross!), epoch: epoch(), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      const m = mode();
      if (m === 'vor') return forwardMessage(tv, forwardState()).text;
      if (m === 'training') return trainMessage(tv, trainState()).text;
      if (m === 'gewicht') return weightMessage(tv, weightState()).text;
      if (m === 'versuch') return trialMessage(tv, trialState()).text;
      if (m === 'ueber') return overMessage(tv, overState()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    function goTo(k: number, quiet = false): void {
      const [key, max] = mode() === 'gewicht' ? (['gs', SLICE_STEPS] as const) : (['ep', MAX_EPOCH] as const);
      const next = String(Math.max(0, Math.min(max, k)));
      if (String(p[key]) !== next) ctx.set({ [key]: next });
      if (!quiet) ctx.announce(message());
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'pt') {
        const { x } = setOf(String(p.ds)).train[Number(a)]!;
        ctx.set({ px: x[0]!, py: x[1]! });
      } else if (kind === 'neu') ctx.set({ sel: a });
      else if (kind === 'trial') ctx.set({ hs: a });
      else if (kind === 'stop') ctx.set({ ep: a });
      else if (kind === 'up' || kind === 'down') {
        const b = buildOf(String(p.qa));
        const i = Number(a) as 0 | 1;
        b[i] = Math.max(0, Math.min(8, b[i] + (kind === 'up' ? 1 : -1)));
        if (!b[0]) b[1] = 0;
        // Weiterbauen nimmt eine alte Rückmeldung weg
        if (qVerdict !== 'ok') qVerdict = null;
        ctx.set({ qa: b.join(' ') });
        ctx.announce(tr('bYours', { s: netName(sizesOf(...b)) }));
      } else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
            const dense = /^(pt|neu)-/.exec(hits[i]!.id)?.[0];
            if (!dense) return hits[i]!.id;
            // Dicht liegende Punkte und Neuronen: der nächste zählt
            let best = hits[i]!;
            let dist = Infinity;
            for (const h of hits) {
              if (!h.id.startsWith(dense)) continue;
              const d = Math.hypot(px - h.r.x - h.r.w / 2, py - h.r.y - h.r.h / 2);
              if (d < dist) [best, dist] = [h, d];
            }
            return best.id;
          }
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
      ctx.announce(`${tr(res === 'ok' ? 'qOk' : 'qNo')} ${res === 'wrong' ? judgeText(tv, { task, answer: String(p.qa) }) : ''}`.trim());
    }

    /* ---------------- Anzeige ---------------- */
    /** Zusatzangaben und Ergebnis je Ansicht. */
    function details(): { key: string | null; res: string | null } {
      const m = mode();
      const f = ctx.fmt;
      if (m === 'vor') return { key: setOf(String(p.ds)).goal[lang], res: tr('rFwd', { y: f.num(forwardNetwork(forwardState().net, scale([Number(p.px), Number(p.py)])).y, 3) }) };
      if (m === 'training') {
        const s = trainState();
        return { key: `${setOf(String(p.ds)).goal[lang]} ${tr('tNet', { s: netName(sizes()), n: networkSize(sizes()) })}.`, res: tr('rErr', { a: f.num(s.course.train[s.epoch]!, 3), b: f.num(s.course.test[s.epoch]!, 3) }) };
      }
      if (m === 'gewicht') {
        const w = weightState().path.at(-1)!;
        return { key: tr('wWhich'), res: tr('rWeight', { w: f.num(w, 2), e: f.num(sliceError(slice, w), 3) }) };
      }
      if (m === 'versuch') return { key: tr(`vLesson_${String(p.hy)}`), res: null };
      if (m === 'ueber') return { key: NOISY.goal[lang], res: epoch() ? tr('rBest', { b: f.num(bestEpoch(overState().big, epoch())) }) : null };
      return { key: null, res: null };
    }
    function refresh(): void {
      const names: Record<Mode, string> = { vor: 'canvasForward', training: 'canvasTrain', gewicht: 'canvasWeight', versuch: 'canvasTrial', ueber: 'canvasOver', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(names[mode()]));
      const d = details();
      ctx.readout('info', message());
      ctx.readout('key', d.key);
      ctx.readout('res', d.res);
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      clockT = null;
    }
    /** Trainiert je Bild ein noch offenes Netz der Versuche; so bleibt die Seite bedienbar. */
    let gone = false;
    function trainOne(): void {
      if (gone || mode() !== 'versuch') return;
      const open = trialConfigs(setOf(String(p.ds)), String(p.hy) as Vary)
        .map(courseOf)
        .find((c) => !done(c));
      if (!open) return;
      trainTo(open, TRIAL_EPOCHS);
      refresh();
    }
    /** Das gewählte Netz eines Versuchs mit denselben Einstellungen unter „Training“ zeigen. */
    function openTrial(): void {
      const s = trialState();
      const c = trialConfigs(s.set, s.vary)[s.selected]!;
      ctx.set({ mode: 'training', n1: c.n1, n2: 0, lr: RATES.find((r) => Number(r) === c.rate)!, ak: c.kind, sd: c.seed, ep: String(TRIAL_EPOCHS) });
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        // Andere Daten oder Einstellungen: Das Training beginnt von vorn
        if (source === 'input') {
          if (p.mode === 'training' && any('ds', 'n1', 'n2', 'lr', 'ak', 'sd') && !changed.has('ep')) ctx.set({ ep: '0' });
          if (any('gw', 'gl') && !changed.has('gs')) ctx.set({ gs: '0' });
          if (changed.has('hy')) ctx.set({ hs: '0' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'ds', 'n1', 'n2', 'lr', 'ak', 'sd', 'gw', 'gl')) halt();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'open') openTrial();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else {
          halt();
          const weight = mode() === 'gewicht';
          const at = weight ? intOf(p.gs, 0, SLICE_STEPS) : epoch();
          if (id === 'first') goTo(0);
          else if (id === 'last') goTo(weight ? SLICE_STEPS : MAX_EPOCH);
          else if (id === 'prev') goTo(weight ? at - 1 : nextStop(at, -1));
          else if (id === 'next') goTo(weight ? at + 1 : nextStop(at, 1));
          else goTo(at + Number(id.slice(1)));
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!plays(p) || veiled()) {
          ctx.clock.pause();
          return;
        }
        const weight = mode() === 'gewicht';
        const at = () => (weight ? intOf(p.gs, 0, SLICE_STEPS) : epoch());
        const max = weight ? SLICE_STEPS : MAX_EPOCH;
        if (clockT === null) {
          clockT = 0;
          if (at() >= max) goTo(0);
        }
        clockT += Math.min(dt, 0.2);
        const unit = weight ? STEP_TIME : 1 / SPEED;
        const steps = Math.floor(clockT / unit);
        if (!steps) return;
        clockT -= steps * unit;
        if (at() >= max) halt();
        // Im Training nur gelegentlich vorlesen
        else goTo(at() + steps, !weight && (at() + steps) % 50 !== 0);
        refresh();
      },
      resetTime() {
        clockT = null;
        if (plays(p)) goTo(0);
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
          still: prefersReducedMotion(),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'vor') drawForward(v, r, forwardState());
        else if (m === 'training') drawTrain(v, r, trainState());
        else if (m === 'gewicht') drawWeight(v, r, weightState());
        else if (m === 'versuch') drawTrial(v, r, trialState());
        else if (m === 'ueber') drawOver(v, r, overState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        if (m === 'versuch') requestAnimationFrame(trainOne);
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => {
        gone = true;
        surface.destroy();
      },
    };
  },
});
