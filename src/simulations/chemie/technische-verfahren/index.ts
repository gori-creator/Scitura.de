import { defineSimulation, prefersReducedMotion, Surface, TaskSheet } from '../../../sim-core';
import { drawAusbeute } from './scene-ausbeute';
import { drawEnergie } from './scene-energie';
import { drawGegenstrom } from './scene-gegenstrom';
import type { V } from './common';
import {
  checkTask,
  energyCalc,
  EXAMPLE_INFO,
  EXAMPLES,
  exchanger,
  isExample,
  isReaction,
  REACTION_INFO,
  REACTIONS,
  taskFor,
  yieldCalc,
  type ExampleId,
  type FlowMode,
  type ReactionId,
  type Task,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'ausbeute' | 'energie' | 'gegenstrom' | 'ueben';

/**
 * Technische Verfahren (Sek. I): Ausbeute aus Massenverhältnissen, Energiebilanz eines Ofens
 * mit Wärmerückgewinnung und Gegenstromprinzip am Wärmetauscher; Aufgaben.
 */
export default defineSimulation({
  id: 'technische-verfahren',
  animated: true,
  animatedIf: (v) => v.mode === 'gegenstrom',
  layout: { aspect: 1.12, aspectNarrow: 0.42, aspectPhone: 0.42 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ausbeute', label: L('Ausbeute', 'Yield') },
        { value: 'energie', label: L('Energiebilanz', 'Energy balance') },
        { value: 'gegenstrom', label: L('Gegenstromprinzip', 'Countercurrent principle') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'ausbeute',
    },
    { key: 're', type: 'choice', label: L('Reaktion', 'Reaction'), options: REACTIONS.map((r) => ({ value: r, label: REACTION_INFO[r].name })), default: 'kalk', visibleIf: (v) => v.mode === 'ausbeute' },
    { key: 'm', type: 'number', label: L('Eingesetzte Masse', 'Mass used'), min: 100, max: 2000, step: 50, default: 1000, unit: 'kg', visibleIf: (v) => v.mode === 'ausbeute' },
    { key: 'u', type: 'number', label: L('Umsatz: Anteil, der reagiert', 'Conversion: share that reacts'), min: 50, max: 100, step: 1, default: 92, unit: '%', visibleIf: (v) => v.mode === 'ausbeute' },
    { key: 'ne', type: 'number', label: L('Nebenreaktion: Anteil des Umgesetzten', 'Side reaction: share of the converted'), min: 0, max: 30, step: 1, default: 4, unit: '%', visibleIf: (v) => v.mode === 'ausbeute' },
    { key: 'vl', type: 'number', label: L('Verlust beim Abtrennen', 'Loss in separation'), min: 0, max: 20, step: 1, default: 3, unit: '%', visibleIf: (v) => v.mode === 'ausbeute' },
    { key: 'wd', type: 'number', label: L('Wandverlust (schlechte Dämmung = viel)', 'Wall loss (poor insulation = high)'), min: 5, max: 30, step: 1, default: 15, unit: '%', visibleIf: (v) => v.mode === 'energie' },
    { key: 'rg', type: 'number', label: L('Wärmerückgewinnung aus dem Abgas', 'Heat recovery from the exhaust'), min: 0, max: 90, step: 5, default: 0, unit: '%', visibleIf: (v) => v.mode === 'energie' },
    {
      key: 'fl',
      type: 'choice',
      label: L('Strömung', 'Flow'),
      options: [
        { value: 'gegen', label: L('Gegenstrom', 'Countercurrent') },
        { value: 'gleich', label: L('Gleichstrom', 'Cocurrent') },
      ],
      default: 'gegen',
      visibleIf: (v) => v.mode === 'gegenstrom',
    },
    { key: 'ex', type: 'choice', label: L('Beispiel aus der Technik', 'Technical example'), options: EXAMPLES.map((e) => ({ value: e, label: EXAMPLE_INFO[e].name })), default: 'tauscher', visibleIf: (v) => v.mode === 'gegenstrom' },
    { key: 'k', type: 'number', label: L('Länge des Tauschers', 'Length of the exchanger'), min: 0.2, max: 8, step: 0.1, default: 3, visibleIf: (v) => v.mode === 'gegenstrom' },
    { key: 'rr', type: 'number', label: L('Durchfluss heiß ÷ kalt', 'Flow hot ÷ cold'), min: 0.5, max: 2, step: 0.1, default: 1, visibleIf: (v) => v.mode === 'gegenstrom' },
    { key: 'thI', type: 'number', label: L('Eintritt heiß', 'Hot inlet'), min: 30, max: 1500, step: 5, default: 90, unit: '°C', visibleIf: (v) => v.mode === 'gegenstrom' },
    { key: 'tcI', type: 'number', label: L('Eintritt kalt', 'Cold inlet'), min: 0, max: 600, step: 5, default: 20, unit: '°C', visibleIf: (v) => v.mode === 'gegenstrom' },
    { key: 'num', type: 'boolean', label: L('Zahlenwerte', 'Numbers'), default: true, visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  resultsParam: 'num',
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'ausbeute'
      ? L('Stelle die drei Verlustregler ein. Wie groß ist die Ausbeute, und wohin geht der Rest?', 'Set the three loss sliders. How large is the yield, and where does the rest go?')
      : v.mode === 'energie'
        ? L('Verbessere die Dämmung und hole Wärme aus dem Abgas zurück. Wie viel Brennstoff sparst du?', 'Improve the insulation and take heat back from the exhaust. How much fuel do you save?')
        : v.mode === 'gegenstrom'
          ? L('Schalte zwischen Gleichstrom und Gegenstrom um. Welche Temperatur erreicht das kalte Gut?', 'Switch between cocurrent and countercurrent. What temperature does the cold stream reach?')
          : L('Gib die Antwort ein (bei Auswahl: die Nummer) und tippe auf „Prüfen“.', 'Enter the answer (for choices: the number) and tap “Check”.'),
  readouts: [
    { key: 'ausb', label: L('Ausbeute', 'Yield'), spoiler: true },
    { key: 'mt', label: L('Theoretisch mögliche Masse', 'Theoretical mass'), spoiler: true },
    { key: 'wk', label: L('Wirkungsgrad des Ofens', 'Furnace efficiency'), spoiler: true },
    { key: 'ep', label: L('Wirksamkeit', 'Effectiveness'), spoiler: true },
    { key: 'tk', label: L('Austritt kalter Strom', 'Cold stream outlet'), spoiler: true },
  ],
  presets: [
    { id: 'kalk', label: L('Kalkbrennen', 'Burning lime'), values: { mode: 'ausbeute', re: 'kalk', m: 1000, u: 92, ne: 4, vl: 3 } },
    { id: 'eisen', label: L('Eisen aus Erz mit Verlusten', 'Iron from ore with losses'), values: { mode: 'ausbeute', re: 'eisen', m: 1000, u: 88, ne: 6, vl: 5 } },
    { id: 'kupfer', label: L('Kupfer fast vollständig', 'Copper almost complete'), values: { mode: 'ausbeute', re: 'kupfer', m: 500, u: 99, ne: 0, vl: 2 } },
    { id: 'ideal', label: L('Ohne Verluste (nur Theorie)', 'No losses (theory only)'), values: { mode: 'ausbeute', re: 'kalk', m: 1000, u: 100, ne: 0, vl: 0 } },
    { id: 'schlecht', label: L('Ofen schlecht gedämmt', 'Poorly insulated kiln'), values: { mode: 'energie', wd: 25, rg: 0 } },
    { id: 'rueck', label: L('Ofen mit Wärmerückgewinnung', 'Kiln with heat recovery'), values: { mode: 'energie', wd: 8, rg: 70 } },
    { id: 'gleich', label: L('Wärmetauscher im Gleichstrom', 'Heat exchanger, cocurrent'), values: { mode: 'gegenstrom', fl: 'gleich', ex: 'tauscher', k: 3, rr: 1, thI: 90, tcI: 20 } },
    { id: 'gegen', label: L('Wärmetauscher im Gegenstrom', 'Heat exchanger, countercurrent'), values: { mode: 'gegenstrom', fl: 'gegen', ex: 'tauscher', k: 3, rr: 1, thI: 90, tcI: 20 } },
    { id: 'kalkofen', label: L('Kalkschachtofen', 'Lime shaft kiln'), values: { mode: 'gegenstrom', fl: 'gegen', ex: 'kalkofen', k: 4, rr: 1, thI: 1000, tcI: 20 } },
    { id: 'hochofen', label: L('Hochofen', 'Blast furnace'), values: { mode: 'gegenstrom', fl: 'gegen', ex: 'hochofen', k: 5, rr: 1, thI: 1200, tcI: 20 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  images: {
    kalkofen: 'kalkschachtofen.webp',
    tauscher: 'rohrbuendel-waermetauscher.webp',
    hochofen: 'hochofen.webp',
    kalkstein: 'kalkstein.webp',
    branntkalk: 'branntkalk.webp',
    erz: 'eisenerz.webp',
    eisen: 'probe-eisen.webp',
    kupfer: 'probe-kupfer.webp',
  },
  strings: {
    de: {
      canvas: 'Technische Verfahren',
      canvasAusbeute: 'Ausbeute: Reaktionsgleichung, Rechenweg, Balken für eingesetzte, theoretisch mögliche und erhaltene Masse und 20 Portionen des Einsatzstoffs',
      canvasEnergie: 'Energiebilanz eines Kalkofens als Sankey-Diagramm: zugeführte Energie, Nutzenergie, Wandverlust, Abgaswärme und Wärmerückgewinnung',
      canvasGegen: 'Wärmetauscher mit zwei farbigen Rohren und Temperaturverlauf beider Ströme im Gleichstrom oder Gegenstrom',
      canvasQuiz: 'Übungsaufgabe zu technischen Verfahren',
    },
    en: {
      canvas: 'Industrial processes',
      canvasAusbeute: 'Yield: reaction equation, calculation, bars for mass used, theoretical and obtained mass, and 20 portions of the starting material',
      canvasEnergie: 'Energy balance of a lime kiln as a Sankey diagram: energy supplied, useful energy, wall loss, exhaust heat and heat recovery',
      canvasGegen: 'Heat exchanger with two coloured pipes and temperature profile of both streams in cocurrent or countercurrent flow',
      canvasQuiz: 'Practice task on industrial processes',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(720, 640);
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const still = () => prefersReducedMotion();
    const reaction = (): ReactionId => (isReaction(p.re) ? p.re : 'kalk');
    const example = (): ExampleId => (isExample(p.ex) ? p.ex : 'tauscher');
    const flow = (): FlowMode => (p.fl === 'gleich' ? 'gleich' : 'gegen');

    let task: Task = taskFor(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };
    let time = 0;

    const yieldNow = () => yieldCalc({ reaction: reaction(), mIn: p.m, conversion: p.u / 100, side: p.ne / 100, loss: p.vl / 100 });
    const energyNow = () => energyCalc(p.wd / 100, p.rg / 100);
    /** Eintritt heiß liegt immer deutlich über kalt */
    const hotIn = () => Math.max(p.thI, p.tcI + 10);
    const exchNow = () => exchanger({ mode: flow(), k: p.k, r: p.rr, thIn: hotIn(), tcIn: p.tcI });

    function updateReadouts(): void {
      const m = mode();
      const off = { ausb: null, mt: null, wk: null, ep: null, tk: null } as Record<string, string | null>;
      if (m === 'ausbeute') {
        const r = yieldNow();
        off.ausb = `${ctx.fmt.num(r.yield * 100, 1)} %`;
        off.mt = `${ctx.fmt.num(r.mTheo, r.mTheo >= 100 ? 0 : 1)} kg`;
      } else if (m === 'energie') {
        off.wk = `${ctx.fmt.num(energyNow().efficiency * 100, 0)} %`;
      } else if (m === 'gegenstrom') {
        const e = exchNow();
        off.ep = `${ctx.fmt.num(e.effectiveness * 100, 0)} %`;
        off.tk = `${ctx.fmt.num(e.tcOut, 0)} °C`;
      }
      for (const [k, val] of Object.entries(off)) ctx.readout(k, val);
    }

    function runCheck(): void {
      const r = checkTask(task, p.qa);
      if (r === null) {
        badInput = true;
        return;
      }
      badInput = false;
      verdict = r;
      tries += 1;
      if (tries === 1) score = { right: score.right + (r ? 1 : 0), all: score.all + 1 };
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input') {
          if (changed.has('thI') && p.tcI > p.thI - 10) ctx.set({ tcI: Math.max(0, p.thI - 10) });
          else if (changed.has('tcI') && p.tcI > p.thI - 10) ctx.set({ thI: Math.min(1500, p.tcI + 10) });
        }
        if (fresh || changed.has('qn')) {
          task = taskFor(p.qn);
          verdict = null;
          tries = 0;
          badInput = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        if ((fresh || changed.has('mode')) && mode() === 'gegenstrom' && !still()) ctx.clock.play();
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'ausbeute' ? 'canvasAusbeute' : m === 'energie' ? 'canvasEnergie' : m === 'gegenstrom' ? 'canvasGegen' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        ctx.requestRender();
      },
      tick(dt) {
        time += Math.min(dt, 0.05);
      },
      resetTime() {
        time = 0;
      },
      render() {
        const g = surface.begin();
        const v: V = { g, th: ctx.theme, lang: ctx.lang, fmt: ctx.fmt, W: surface.width, H: surface.height, hid: ctx.hidden, time, still: still(), image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null };
        if (v.W < 120 || v.H < 120) return;
        const m = mode();
        if (m !== 'ueben') sheet.leave();
        if (m === 'ausbeute') drawAusbeute(v, { re: reaction(), res: yieldNow() });
        else if (m === 'energie') drawEnergie(v, { res: energyNow(), recovery: p.rg / 100 });
        else if (m === 'gegenstrom') drawGegenstrom(v, { flow: flow(), ex: example(), thIn: hotIn(), tcIn: p.tcI, r: p.rr, res: exchNow() });
        else
          sheet.draw(v.W, v.H, {
            n: p.qn,
            advanced: task.level !== 1,
            question: task.text[ctx.lang],
            choices: task.choices.map((c) => c[ctx.lang]),
            answer: p.qa,
            badInput,
            verdict,
            tries,
            solution: task.solution[ctx.lang],
            score,
          });
      },
      destroy: () => surface.destroy(),
    };
  },
});
