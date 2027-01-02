import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { activate, neuronMistakes, type Activation } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { casesOf, SCENES, sceneOf, SETS, setOf } from './data';
import { course, jump, neuronOf, NETS, runNet, settingText, STARTS, type Course } from './model';
import { PRESETS } from './presets';
import { curveMessage, drawCurve, KINDS, type CurveState } from './scene-curve';
import { drawLearn, learnMessage, type LearnState } from './scene-learn';
import { drawLine, lineMessage, type LineState } from './scene-line';
import { drawNet, netMessage, type NetState } from './scene-net';
import { drawNeuron, neuronMessage, type NeuronState } from './scene-neuron';
import { drawQuiz, judgeText, settingOf } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type NeuronTask, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'neuron' | 'gerade' | 'lernen' | 'netz' | 'kurve' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = 1.6;
const isLearn = (v: Values) => v.mode === 'lernen';
const isNeuron = (v: Values) => v.mode === 'neuron';
const isLine = (v: Values) => v.mode === 'gerade';

/**
 * Künstliches Neuron: Eingaben, Gewichte und Schwellenwert, Trenngerade,
 * Perceptron Learning Rule, XOR mit drei Neuronen, Aktivierungsfunktionen,
 * Aufgaben.
 */
export default defineSimulation({
  id: 'kuenstliches-neuron',
  animated: true,
  animatedIf: isLearn,
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'neuron', label: L('Ein Neuron', 'One neuron') },
        { value: 'gerade', label: L('Trenngerade', 'Dividing line') },
        { value: 'lernen', label: L('Lernregel', 'Learning rule') },
        { value: 'netz', label: L('Drei Neuronen', 'Three neurons') },
        { value: 'kurve', label: L('Aktivierung', 'Activation') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'neuron',
    },
    { key: 'sz', type: 'choice', label: L('Beispiel', 'Example'), options: SCENES.map((s) => ({ value: s.id, label: s.label })), default: 'licht', visibleIf: isNeuron },
    { key: 'in', type: 'text', label: L('Eingaben', 'Inputs'), default: '111', maxLength: 3, control: false },
    { key: 'w1', type: 'number', label: L('Gewicht w₁', 'Weight w₁'), min: -3, max: 3, step: 0.5, default: 1, visibleIf: isNeuron },
    { key: 'w2', type: 'number', label: L('Gewicht w₂', 'Weight w₂'), min: -3, max: 3, step: 0.5, default: 1, visibleIf: isNeuron },
    { key: 'w3', type: 'number', label: L('Gewicht w₃', 'Weight w₃'), min: -3, max: 3, step: 0.5, default: 0, visibleIf: isNeuron },
    { key: 'ws', type: 'number', label: L('Schwellenwert S', 'Threshold S'), min: -3, max: 3, step: 0.5, default: 2, visibleIf: isNeuron },
    { key: 'sg', type: 'choice', label: L('Beispiele', 'Examples'), options: SETS.map((s) => ({ value: s.id, label: s.label })), default: 'und', visibleIf: (v) => isLine(v) || isLearn(v) },
    { key: 'g1', type: 'number', label: L('Gewicht w₁', 'Weight w₁'), min: -2, max: 2, step: 0.1, default: 1, visibleIf: isLine },
    { key: 'g2', type: 'number', label: L('Gewicht w₂', 'Weight w₂'), min: -2, max: 2, step: 0.1, default: 1, visibleIf: isLine },
    { key: 'gs', type: 'number', label: L('Schwellenwert S', 'Threshold S'), min: -2, max: 2, step: 0.1, default: 0.5, visibleIf: isLine },
    { key: 'pt', type: 'text', label: L('Gewählter Punkt', 'Selected point'), default: '1', maxLength: 2, control: false },
    {
      key: 'lr',
      type: 'choice',
      label: L('Lernrate', 'Rate'),
      options: [
        { value: '0.1', label: L('0,1', '0.1') },
        { value: '0.5', label: L('0,5', '0.5') },
        { value: '1', label: L('1', '1') },
      ],
      default: '0.5',
      visibleIf: isLearn,
    },
    {
      key: 'sv',
      type: 'choice',
      label: L('Startwerte', 'Starting values'),
      options: [
        { value: 'null', label: L('alles 0', 'all 0') },
        { value: 'schief', label: L('ungünstig', 'poor') },
      ],
      default: 'null',
      help: L('Ungünstig heißt: w₁ = −1, w₂ = 0,5, S = 0,5.', 'Poor means: w₁ = −1, w₂ = 0.5, S = 0.5.'),
      visibleIf: isLearn,
    },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 4, control: false },
    {
      key: 'nt',
      type: 'choice',
      label: L('Aufgabe des Netzes', 'Job of the network'),
      options: [
        { value: 'xor', label: L('XOR: genau eine 1', 'XOR: exactly one 1') },
        { value: 'gleich', label: L('beide gleich', 'both equal') },
      ],
      default: 'xor',
      visibleIf: (v) => v.mode === 'netz',
    },
    { key: 'nx', type: 'text', label: L('Eingaben', 'Inputs'), default: '10', maxLength: 2, control: false },
    {
      key: 'ak',
      type: 'choice',
      label: L('Funktion', 'Function'),
      options: [
        { value: 'step', label: L('Stufe', 'step') },
        { value: 'sigmoid', label: L('Sigmoid', 'sigmoid') },
        { value: 'relu', label: L('ReLU', 'ReLU') },
      ],
      default: 'step',
      visibleIf: (v) => v.mode === 'kurve',
    },
    { key: 'z', type: 'number', label: L('z = Summe − S', 'z = sum − S'), min: -4, max: 4, step: 0.5, default: 1, visibleIf: (v) => v.mode === 'kurve' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    {
      key: 'qa',
      type: 'text',
      label: L('Deine Antwort', 'Your answer'),
      default: '',
      maxLength: 30,
      placeholder: L('Nummer oder Zahl', 'number'),
      help: L('Beim Einstellen eines Neurons füllt sich das Feld von selbst.', 'When you set a neuron, this field fills itself.'),
      visibleIf: (v) => v.mode === 'ueben',
    },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: isLearn },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: isLearn },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: isLearn },
    { id: 'error', label: L('Nächster Fehler', 'Next mistake'), visibleIf: isLearn },
    { id: 'epoch', label: L('Nächste Runde', 'Next round'), visibleIf: isLearn },
    { id: 'last', label: L('Ende', 'End'), visibleIf: isLearn },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'neuron'
      ? L('Tippe Eingaben oder Fälle an. Stelle die Gewichte so ein, dass alle acht Fälle stimmen.', 'Tap inputs or cases. Set the weights so that all eight cases are correct.')
      : v.mode === 'gerade'
        ? L('Verschiebe und drehe die Gerade, bis kein Punkt mehr eingekreist ist. Tippe einen Punkt an, um die Rechnung zu sehen.', 'Shift and rotate the line until no point is circled. Tap a point to see the calculation.')
        : v.mode === 'lernen'
          ? L('Sag vor jedem Schritt voraus: Stimmt die Ausgabe? Welche Werte ändern sich?', 'Before each step predict: is the output correct? Which values change?')
          : v.mode === 'netz'
            ? L('Schalte die Eingaben um und verfolge, welche Neuronen 1 ausgeben.', 'Switch the inputs and follow which neurons output 1.')
            : v.mode === 'kurve'
              ? L('Verändere z und vergleiche Ausgabe und Steigung der drei Funktionen.', 'Change z and compare output and slope of the three functions.')
              : L('Aufgabe lesen, Antwort antippen, eintragen oder Neuron einstellen, dann „Prüfen“.', 'Read the task, tap or enter an answer or set the neuron, then “Check”.'),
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
    /** Zeit im laufenden Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;

    // Üben
    let task: NeuronTask = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    /** „Weiter“ im verdeckten Zustand angetippt: Meldung statt wortlos nichts. */
    let blocked = false;
    const intOf = (s: unknown, lo: number, hi: number) => Math.max(lo, Math.min(hi, /^\d+$/.test(String(s)) ? Number(s) : lo));
    const bitsOf = (s: unknown, n: number): number[] => Array.from({ length: n }, (_, i) => (String(s)[i] === '1' ? 1 : 0));

    /** Lernablauf; bleibt gespeichert, solange sich nichts ändert. */
    let learned: { sig: string; course: Course } | null = null;
    function learning(): Course {
      const sig = [p.sg, p.lr, p.sv].join('|');
      if (learned?.sig !== sig) learned = { sig, course: course(setOf(String(p.sg)), STARTS[String(p.sv)]!, Number(p.lr)) };
      return learned.course;
    }
    const last = (): number => learning().phases.length - 1;
    const step = (): number => intOf(p.st, 0, last());

    const neuronState = (): NeuronState => ({ scene: sceneOf(String(p.sz)), n: neuronOf(Number(p.w1), Number(p.w2), Number(p.w3), Number(p.ws)), x: bitsOf(p.in, 3), hidden: veiled() });
    const lineState = (): LineState => {
      const set = setOf(String(p.sg));
      return { set, n: neuronOf(Number(p.g1), Number(p.g2), Number(p.gs)), at: intOf(p.pt, 0, set.rows.length - 1), hidden: veiled() };
    };
    const learnState = (): LearnState => ({ set: setOf(String(p.sg)), course: learning(), at: step(), rate: Number(p.lr), hidden: veiled(), blocked });
    const netState = (): NetState => ({ net: NETS[String(p.nt)]!, x: bitsOf(p.nx, 2), hidden: veiled() });
    const curveState = (): CurveState => ({ kind: KINDS.find((k) => k === p.ak) ?? ('step' as Activation), z: Number(p.z), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      const m = mode();
      if (m === 'neuron') return neuronMessage(tv, neuronState()).text;
      if (m === 'gerade') return lineMessage(tv, lineState()).text;
      if (m === 'lernen') return learnMessage(tv, learnState()).text;
      if (m === 'netz') return netMessage(tv, netState()).text;
      if (m === 'kurve') return curveMessage(tv, curveState()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    function goTo(k: number): void {
      const next = Math.max(0, Math.min(last(), k));
      // Verdeckt nicht weiter: Die nächsten Beispiele zeigen die neuen Werte
      if (veiled() && next > step()) {
        blocked = true;
        ctx.announce(message());
        return;
      }
      if (String(p.st) !== String(next)) ctx.set({ st: String(next) });
      ctx.announce(message());
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      const flip = (bits: number[]) => bits.map((b, i) => (i === Number(a) ? 1 - b : b)).join('');
      // Nach der richtigen Antwort bleibt die Antwort stehen
      if (qVerdict === 'ok' && mode() === 'ueben' && ['up', 'down', 'opt'].some((k) => id.startsWith(k))) return;
      if (kind === 'in') ctx.set(mode() === 'netz' ? { nx: flip(bitsOf(p.nx, 2)) } : { in: flip(bitsOf(p.in, 3)) });
      else if (kind === 'case') ctx.set({ in: a });
      else if (kind === 'pt') ctx.set(mode() === 'netz' ? { nx: `${Number(a) >> 1}${Number(a) & 1}` } : { pt: a });
      else if (kind === 'up' || kind === 'down') {
        const n = settingOf(task, String(p.qa));
        const all = [...n.w, n.s];
        const k = Number(a);
        all[k] = Math.max(-9, Math.min(9, all[k]! + (kind === 'up' ? 0.5 : -0.5)));
        const next = neuronOf(...all);
        // Weiterstellen nimmt eine alte Rückmeldung weg
        qVerdict = null;
        ctx.set({ qa: settingText(next) });
        ctx.announce(`${k < n.w.length ? `w${k + 1}` : 'S'} = ${ctx.fmt.num(all[k]!, 1)}`);
      } else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
            if (!hits[i]!.id.startsWith('pt-')) return hits[i]!.id;
            // Dicht liegende Punkte: der nächste zählt
            let best = hits[i]!;
            let dist = Infinity;
            for (const h of hits) {
              if (!h.id.startsWith('pt-')) continue;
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
      if (m === 'neuron') {
        const s = neuronState();
        return { key: s.scene.goal[lang], res: tr('rCases', { k: 8 - neuronMistakes(s.n, casesOf(s.scene)), n: 8 }) };
      }
      if (m === 'gerade') {
        const s = lineState();
        const n = s.set.rows.length;
        return { key: s.set.goal[lang], res: tr('rPoints', { k: n - neuronMistakes(s.n, s.set.rows), n }) };
      }
      if (m === 'lernen') {
        const { run } = learning();
        return { key: setOf(String(p.sg)).goal[lang], res: tr('rEnd', { n: run.mistakes.length, e: run.mistakes.at(-1)! }) };
      }
      if (m === 'netz') return { key: tr(p.nt === 'xor' ? 'zGoalXor' : 'zGoalSame'), res: tr('rOut', { o: runNet(netState().net, netState().x).out }) };
      if (m === 'kurve') return { key: tr(`kFormula_${curveState().kind}`), res: tr('rOut', { o: ctx.fmt.num(activate(curveState().kind, Number(p.z)), 3) }) };
      return { key: null, res: null };
    }
    function refresh(): void {
      const names: Record<Mode, string> = { neuron: 'canvasNeuron', gerade: 'canvasLine', lernen: 'canvasLearn', netz: 'canvasNet', kurve: 'canvasCurve', ueben: 'canvasQuiz' };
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

    return {
      update(changed, source) {
        blocked = false;
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        // Andere Beispiele oder Startwerte: Der Ablauf beginnt von vorn
        if (source === 'input') {
          if (changed.has('sg')) ctx.set({ pt: '0', st: '0' });
          else if (any('lr', 'sv')) ctx.set({ st: '0' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'sg', 'lr', 'sv')) halt();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        blocked = false;
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else {
          halt();
          const at = step();
          const { phases } = learning();
          if (id === 'first') goTo(0);
          else if (id === 'last') goTo(last());
          else if (id === 'prev') goTo(at - 1);
          else if (at >= last()) goTo(0);
          else goTo(id === 'error' || id === 'epoch' ? jump(phases, at, id) : at + 1);
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!isLearn(p) || veiled()) {
          ctx.clock.pause();
          if (isLearn(p) && veiled()) {
            blocked = true;
            ctx.announce(message());
            refresh();
          }
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= last()) goTo(0);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT < STEP_TIME) return;
        if (step() >= last()) halt();
        else {
          clockT = 0;
          goTo(step() + 1);
        }
        refresh();
      },
      resetTime() {
        blocked = false;
        clockT = null;
        if (isLearn(p)) goTo(0);
        refresh();
      },
      hiddenChange() {
        blocked = false;
        refresh();
      },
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
        if (m === 'neuron') drawNeuron(v, r, neuronState());
        else if (m === 'gerade') drawLine(v, r, lineState());
        else if (m === 'lernen') drawLearn(v, r, learnState());
        else if (m === 'netz') drawNet(v, r, netState());
        else if (m === 'kurve') drawCurve(v, r, curveState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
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
