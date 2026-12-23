import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { ENGINE_EXAMPLES, OTTO_PHASES, PROCESSES, type Device, type EngineKind, type Process } from './model';
import { PRESETS } from './presets';
import { balanceFrom, drawEntropy, entropyMessage, type EntropyInput } from './scene-entropy';
import { drawFlow, flowMessage, flowValues, type FlowState } from './scene-flow';
import { drawHome, heatingShown, homeMessage, type HomeInput } from './scene-home';
import { drawOtto, ottoFrom, ottoMessage, ottoShown, type OttoInput } from './scene-otto';
import { drawPump, pumpFrom, pumpMessage, type PumpInput } from './scene-pump';
import { drawQuiz, showSolution } from './scene-quiz';
import { drawStirling, stirlingFrom, stirlingMessage, stirlingShown, type StirlingInput } from './scene-stirling';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'fluss' | 'otto' | 'stirling' | 'pumpe' | 'hauptsatz' | 'heizen' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const flowIs = (k: EngineKind) => (v: Values) => is('fluss')(v) && v.bsp === k;
const wp = (v: Values) => is('pumpe')(v) && v.dev === 'wp';
const ks = (v: Values) => is('pumpe')(v) && v.dev === 'ks';

/** Sekunden je Abschnitt beim Abspielen (Stillstand bei Zündung und Ventil kürzer). */
export const OTTO_SECONDS = [1, 1, 0.55, 1, 0.55, 1] as const;
export const STIRLING_SECONDS = 1.3;
/** Mitte jedes der vier Takte im Ablauf (für Knöpfe und Vor/Zurück). */
export const STROKE_POSITION = [0.5, 1.5, 3.5, 5.5] as const;

/** Stelle nach `dt` Sekunden im Viertaktablauf (0…6, läuft um). */
export function advanceOtto(s: number, dt: number): number {
  let x = s;
  let left = dt;
  for (let i = 0; i < 20 && left > 1e-9; i++) {
    const phase = Math.min(OTTO_PHASES - 1, Math.floor(x));
    const rest = (phase + 1 - x) * OTTO_SECONDS[phase]!;
    if (left < rest) return x + left / OTTO_SECONDS[phase]!;
    left -= rest;
    x = phase + 1 >= OTTO_PHASES ? 0 : phase + 1;
  }
  return x;
}

/** Nächster bzw. voriger Takt, auch über das Ende hinaus. */
export function strokeStep(s: number, dir: 1 | -1): number {
  const stroke = s < 1 ? 0 : s < 2 ? 1 : s < 5 ? 2 : 3;
  return STROKE_POSITION[(stroke + dir + 4) % 4]!;
}

/**
 * Wärmekraftmaschine und Wärmepumpe: Energiefluss, Viertaktmotor, Stirling-Prozess,
 * Kältekreislauf, Entropiebilanz, Heizvergleich und Aufgaben.
 */
export default defineSimulation({
  id: 'waermekraftmaschine',
  animated: true,
  animatedIf: is('fluss', 'otto', 'stirling', 'pumpe', 'hauptsatz'),
  layout: { aspect: 1.3, aspectNarrow: 0.55, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'fluss', label: L('Energiefluss', 'Energy flow') },
        { value: 'otto', label: L('Viertaktmotor', 'Four-stroke engine') },
        { value: 'stirling', label: L('Stirling-Prozess', 'Stirling cycle') },
        { value: 'pumpe', label: L('Wärmepumpe und Kühlschrank', 'Heat pump and fridge') },
        { value: 'hauptsatz', label: L('Zweiter Hauptsatz', 'Second law') },
        { value: 'heizen', label: L('Heizen im Vergleich', 'Heating compared') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'fluss',
    },
    {
      key: 'bsp',
      type: 'choice',
      label: L('Beispielmaschine', 'Example engine'),
      options: [
        { value: 'kraftwerk', label: L('Dampfkraftwerk', 'Steam power station') },
        { value: 'auto', label: L('Automotor', 'Car engine') },
        { value: 'dampf', label: L('Alte Dampfmaschine', 'Old steam engine') },
        { value: 'fluss', label: L('Kraftwerk am Fluss', 'Power station on a river') },
        { value: 'fernwaerme', label: L('Heizkraftwerk', 'Combined heat and power') },
        { value: 'eigen', label: L('Eigene Maschine', 'Your own engine') },
      ],
      default: 'kraftwerk',
      visibleIf: is('fluss'),
    },
    { key: 'th', type: 'number', label: L('Heiße Seite', 'Hot side'), min: 40, max: 2500, step: 1, default: 540, unit: '°C', visibleIf: is('fluss') },
    { key: 'tk', type: 'number', label: L('Kalte Seite', 'Cold side'), min: -30, max: 400, step: 1, default: 30, unit: '°C', visibleIf: is('fluss') },
    {
      key: 'eta',
      type: 'number',
      label: L('Wirklicher Wirkungsgrad', 'Actual efficiency'),
      min: 1,
      max: 100,
      step: 1,
      default: 40,
      unit: '%',
      help: L('Über der Grenze η_C ist es nicht möglich.', 'Above the limit η_C it is impossible.'),
      visibleIf: is('fluss'),
    },
    { key: 'qh', type: 'number', label: L('Zugeführte Wärme Q_h', 'Heat supplied Q_h'), min: 1, max: 5000, step: 1, default: 2500, visibleIf: is('fluss') },
    { key: 'fw', type: 'number', label: L('Genutzte Abwärme', 'Waste heat used'), min: 0, max: 100, step: 5, default: 70, unit: '%', visibleIf: flowIs('fernwaerme') },
    { key: 'fl', type: 'number', label: L('Wasser im Fluss', 'River flow'), min: 20, max: 1000, step: 10, default: 200, unit: 'm³/s', visibleIf: flowIs('fluss') },

    { key: 'r', type: 'number', label: L('Verdichtungsverhältnis r', 'Compression ratio r'), min: 5, max: 14, step: 0.5, default: 10, visibleIf: is('otto') },
    { key: 'zt', type: 'number', label: L('Erwärmung durch Zündung', 'Temperature rise at ignition'), min: 500, max: 2500, step: 100, default: 1800, unit: 'K', visibleIf: is('otto') },
    { key: 'os', type: 'number', label: L('Stelle im Arbeitsspiel', 'Position in the cycle'), min: 0, max: 6, step: 0.05, default: 0.5, help: L('0 bis 6: Ansaugen, Verdichten, Zündung, Arbeiten, Ventil auf, Ausstoßen.', '0 to 6: intake, compression, ignition, power, valve opens, exhaust.'), visibleIf: is('otto') },

    { key: 'sh', type: 'number', label: L('Heißer Zylinder', 'Hot cylinder'), min: 50, max: 900, step: 1, default: 327, unit: '°C', visibleIf: is('stirling') },
    { key: 'sk', type: 'number', label: L('Kalter Zylinder', 'Cold cylinder'), min: -20, max: 200, step: 1, default: 27, unit: '°C', visibleIf: is('stirling') },
    { key: 'vr', type: 'number', label: L('Volumenverhältnis', 'Volume ratio'), min: 1.5, max: 4, step: 0.1, default: 2, visibleIf: is('stirling') },
    { key: 'rg', type: 'number', label: L('Güte des Regenerators', 'Regenerator quality'), min: 0, max: 100, step: 5, default: 100, unit: '%', visibleIf: is('stirling') },
    { key: 'ss', type: 'number', label: L('Stelle im Kreisprozess', 'Position in the cycle'), min: 0, max: 4, step: 0.05, default: 0.5, visibleIf: is('stirling') },
    { key: 'cv', type: 'boolean', label: L('Carnot-Prozess zum Vergleich', 'Compare with Carnot cycle'), default: false, visibleIf: is('stirling') },

    { key: 'dev', type: 'choice', label: L('Gerät', 'Device'), options: [{ value: 'wp', label: L('Wärmepumpe', 'Heat pump') }, { value: 'ks', label: L('Kühlschrank', 'Refrigerator') }], default: 'wp', visibleIf: is('pumpe') },
    { key: 'tq', type: 'number', label: L('Außentemperatur', 'Outside temperature'), min: -20, max: 20, step: 1, default: 5, unit: '°C', visibleIf: wp },
    { key: 'tv', type: 'number', label: L('Vorlauftemperatur', 'Flow temperature'), min: 25, max: 75, step: 1, default: 35, unit: '°C', visibleIf: wp },
    { key: 'gg', type: 'number', label: L('Gütegrad (Anteil am Ideal)', 'Quality grade (share of ideal)'), min: 20, max: 60, step: 1, default: 45, unit: '%', visibleIf: wp },
    { key: 'qw', type: 'number', label: L('Heizleistung', 'Heating power'), min: 2, max: 20, step: 0.5, default: 8, unit: 'kW', visibleIf: wp },
    { key: 'ti', type: 'number', label: L('Temperatur im Inneren', 'Temperature inside'), min: -20, max: 10, step: 1, default: 5, unit: '°C', visibleIf: ks },
    { key: 'tr', type: 'number', label: L('Raumtemperatur', 'Room temperature'), min: 10, max: 35, step: 1, default: 22, unit: '°C', visibleIf: ks },
    { key: 'gk', type: 'number', label: L('Gütegrad (Anteil am Ideal)', 'Quality grade (share of ideal)'), min: 10, max: 60, step: 1, default: 30, unit: '%', visibleIf: ks },
    { key: 'qk', type: 'number', label: L('Kälteleistung', 'Cooling power'), min: 20, max: 200, step: 5, default: 60, unit: 'W', visibleIf: ks },
    { key: 'op', type: 'boolean', label: L('Tür offen', 'Door open'), default: false, visibleIf: ks },

    { key: 'pr', type: 'choice', label: L('Vorgang', 'Process'), options: PROCESSES.map((p) => ({ value: p, label: L(STRINGS.de[`p_${p}`], STRINGS.en[`p_${p}`]) })), default: 'leitung', visibleIf: is('hauptsatz') },
    { key: 'ht', type: 'number', label: L('Heißes Reservoir', 'Hot reservoir'), min: 0, max: 900, step: 1, default: 227, unit: '°C', visibleIf: is('hauptsatz') },
    { key: 'kt', type: 'number', label: L('Kaltes Reservoir', 'Cold reservoir'), min: -50, max: 200, step: 1, default: -23, unit: '°C', visibleIf: is('hauptsatz') },
    { key: 'qs', type: 'number', label: L('Wärme Q', 'Heat Q'), min: 100, max: 5000, step: 100, default: 1000, unit: 'J', visibleIf: is('hauptsatz') },
    { key: 'rv', type: 'boolean', label: L('Film rückwärts', 'Film backwards'), default: false, visibleIf: is('hauptsatz') },

    { key: 'hd', type: 'number', label: L('Nutzwärme im Jahr', 'Useful heat per year'), min: 2000, max: 40000, step: 500, default: 15000, unit: 'kWh', visibleIf: is('heizen') },
    { key: 'jz', type: 'number', label: L('Jahresarbeitszahl der Wärmepumpe', 'Seasonal performance of the heat pump'), min: 1.5, max: 6, step: 0.1, default: 3.5, visibleIf: is('heizen') },
    { key: 'kw', type: 'number', label: L('Nutzungsgrad des Gaskessels', 'Gas boiler efficiency'), min: 70, max: 105, step: 1, default: 90, unit: '%', visibleIf: is('heizen') },
    { key: 'pf', type: 'number', label: L('Primärenergiefaktor Strom (Annahme)', 'Primary energy factor, electricity (assumption)'), min: 1, max: 3, step: 0.1, default: 1.8, visibleIf: is('heizen') },
    { key: 'pg', type: 'number', label: L('Primärenergiefaktor Gas (Annahme)', 'Primary energy factor, gas (assumption)'), min: 1, max: 1.4, step: 0.05, default: 1.1, visibleIf: is('heizen') },

    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: is('otto', 'stirling') },
    { id: 'next', label: L('Weiter', 'Next'), primary: true, visibleIf: is('otto', 'stirling') },
    { id: 'reverse', label: L('Film rückwärts', 'Film backwards'), primary: true, visibleIf: is('hauptsatz') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('fluss')(v)
      ? L('Stell den Wirkungsgrad höher als die Grenze η_C. Was passiert?', 'Set the efficiency above the limit η_C. What happens?')
      : is('otto')(v)
        ? L('Verfolge den Punkt im Diagramm und den Kolben gleichzeitig.', 'Follow the dot in the diagram and the piston together.')
        : is('stirling')(v)
          ? L('Senke die Güte des Regenerators und beobachte den Wirkungsgrad.', 'Lower the regenerator quality and watch the efficiency.')
          : is('pumpe')(v)
            ? L('Sag voraus: Wie ändert sich ε bei Frost?', 'Predict: how does ε change in frost?')
            : is('hauptsatz')(v)
              ? L('Spiel den Film rückwärts. Bei welchen Vorgängen ist das erlaubt?', 'Run the film backwards. For which processes is that allowed?')
              : is('heizen')(v)
                ? L('Die Annahmen kannst du ändern. Ab welcher Arbeitszahl wird die Wärmepumpe sparsamer?', 'You can change the assumptions. From which performance factor is the heat pump thriftier?')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS as never,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 580);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) =>
      ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    let flow = 0;
    /** Stelle im Kreisprozess während des Abspielens; `null` = Wert des Reglers. */
    let live: number | null = null;
    let readoutWait = 0;
    let reducedWait = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const flowState = (): FlowState => {
      const kind = p.bsp as EngineKind;
      return {
        kind,
        hot: Number(p.th),
        cold: Number(p.tk),
        eta: Number(p.eta) / 100,
        qh: Number(p.qh),
        unit: ENGINE_EXAMPLES[kind].unit,
        use: Number(p.fw) / 100,
        river: Number(p.fl),
        hidden: veiled(),
      };
    };
    const ottoInput = (): OttoInput => ({ r: Number(p.r), heat: Number(p.zt), s: live ?? Number(p.os), hidden: veiled() });
    const stirlingInput = (): StirlingInput => ({ hot: Number(p.sh), cold: Number(p.sk), ratio: Number(p.vr), regen: Number(p.rg) / 100, s: live ?? Number(p.ss), carnot: Boolean(p.cv), hidden: veiled() });
    const pumpInput = (): PumpInput => ({
      device: p.dev as Device,
      source: Number(p.tq),
      flow: Number(p.tv),
      grade: Number(p.gg) / 100,
      heat: Number(p.qw),
      inside: Number(p.ti),
      room: Number(p.tr),
      fgrade: Number(p.gk) / 100,
      cooling: Number(p.qk),
      open: Boolean(p.op),
      hidden: veiled(),
    });
    const entropyInput = (): EntropyInput => ({ process: p.pr as Process, hot: Number(p.ht), cold: Number(p.kt), q: Number(p.qs), reversed: Boolean(p.rv), hidden: veiled() });
    const homeInput = (): HomeInput => ({ demand: Number(p.hd), jaz: Number(p.jz), boiler: Number(p.kw) / 100, pfPower: Number(p.pf), pfGas: Number(p.pg), hidden: veiled() });

    function message(): string {
      switch (mode()) {
        case 'fluss':
          return flowMessage(tv, flowState()).text;
        case 'otto':
          return ottoMessage(tv, ottoInput()).text;
        case 'stirling':
          return stirlingMessage(tv, stirlingInput()).text;
        case 'pumpe':
          return pumpMessage(tv, pumpInput()).text;
        case 'hauptsatz':
          return entropyMessage(tv, entropyInput()).text;
        case 'heizen':
          return homeMessage(tv, homeInput()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }
    function result(): string | null {
      const f = ctx.fmt;
      const pc = (x: number) => `${f.num(x * 100, 1)} %`;
      switch (mode()) {
        case 'fluss': {
          const s = flowState();
          const v = flowValues(s);
          return `W = ${f.num(v.work, 0)} ${s.unit}, Q_k = ${f.num(v.qc, 0)} ${s.unit}, η_C = ${pc(v.limit)}`;
        }
        case 'otto': {
          const { c } = ottoFrom(ottoInput());
          return `η = ${pc(c.eta)}, W = ${f.num(ottoShown(c).work, 1)} J`;
        }
        case 'stirling': {
          const { c } = stirlingFrom(stirlingInput());
          return `W = ${f.num(stirlingShown(c).work, 1)} J, η = ${pc(c.eta)}, η_C = ${pc(c.carnot)}`;
        }
        case 'pumpe': {
          const i = pumpInput();
          const v = pumpFrom(i);
          return `${i.device === 'wp' ? 'ε' : 'ε_K'} = ${f.num(v.cop, 2)}, W = ${f.num(v.work, v.digits)} ${v.u}`;
        }
        case 'hauptsatz': {
          const b = balanceFrom(entropyInput());
          return `ΔS = ${f.num(b.ds, 2)} J/K`;
        }
        case 'heizen': {
          const h = heatingShown(homeInput());
          return `${tr('hPrimary')}: ${f.num(h.gas.primary, 0)} / ${f.num(h.strom.primary, 0)} / ${f.num(h.pumpe.primary, 0)} kWh`;
        }
        default:
          return null;
      }
    }
    function readouts(): void {
      ctx.readout('info', message());
      ctx.readout('res', result());
    }
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      readouts();
      ctx.requestRender();
    }
    /** Laufende Stelle in den Regler übernehmen. */
    function settle(): void {
      if (live === null) return;
      const x = Math.round(live * 20) / 20;
      const key = mode() === 'otto' ? 'os' : 'ss';
      live = null;
      ctx.set({ [key]: x } as never);
    }
    function halt(): void {
      ctx.clock.pause();
      live = null;
    }
    const offClock = ctx.clock.onChange((playing) => {
      if (!playing) settle();
      ctx.requestRender();
    });

    /* ---------------- Antippen ---------------- */
    function setPosition(x: number): void {
      halt();
      ctx.set((mode() === 'otto' ? { os: x } : { ss: x }) as never);
      ctx.announce(message());
    }
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'stroke') setPosition(STROKE_POSITION[Number(a) - 1]!);
      else if (kind === 'phase') setPosition(Number(a) + 0.5);
      else if (kind === 'pr') {
        ctx.set({ pr: a as Process });
        ctx.announce(message());
      } else if (kind === 'opt' && !ctx.locked) ctx.set({ qa: a });
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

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

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input') {
          if (changed.has('bsp')) {
            const e = ENGINE_EXAMPLES[p.bsp as EngineKind];
            if (!changed.has('th') && !changed.has('tk')) ctx.set({ th: e.hot, tk: e.cold, eta: e.eta, qh: e.qh });
          }
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || ['mode', 'os', 'ss', 'r', 'zt', 'vr'].some((k) => changed.has(k))) {
          if (source !== 'sim') halt();
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'reverse') {
          ctx.set({ rv: !p.rv });
          ctx.announce(message());
        } else {
          halt();
          const dir = id === 'next' ? 1 : -1;
          if (mode() === 'otto') setPosition(strokeStep(Number(p.os), dir));
          else setPosition((((Math.floor(Math.min(3.999, Number(p.ss))) + dir + 4) % 4) + 0.5));
        }
        refresh();
      },
      tick(dt) {
        const step = Math.min(dt, 0.1);
        const m = mode();
        if (prefersReducedMotion()) {
          // Feste Bilder: nur sprungweise von Abschnitt zu Abschnitt
          reducedWait += step;
          if (reducedWait < 1.5) return;
          reducedWait = 0;
          if (m === 'otto') live = strokeStep(live ?? Number(p.os), 1);
          else if (m === 'stirling') live = ((Math.floor(live ?? Number(p.ss)) + 1) % 4) + 0.5;
          else return;
          refresh();
          return;
        }
        flow += step;
        if (m === 'otto') live = advanceOtto(live ?? Number(p.os), step);
        else if (m === 'stirling') live = ((live ?? Number(p.ss)) + step / STIRLING_SECONDS) % 4;
        readoutWait += step;
        if (readoutWait > 0.4 && (m === 'otto' || m === 'stirling')) {
          readoutWait = 0;
          readouts();
        }
        ctx.requestRender();
      },
      resetTime() {
        flow = 0;
        halt();
        if (mode() === 'otto') ctx.set({ os: 0.5 });
        else if (mode() === 'stirling') ctx.set({ ss: 0.5 });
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
          compact: surface.width < 600,
          image: (k) => ctx.images.get(k) ?? null,
          flow,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'fluss') drawFlow(v, r, flowState());
        else if (m === 'otto') drawOtto(v, r, ottoInput());
        else if (m === 'stirling') drawStirling(v, r, stirlingInput());
        else if (m === 'pumpe') drawPump(v, r, pumpInput());
        else if (m === 'hauptsatz') drawEntropy(v, r, entropyInput());
        else if (m === 'heizen') drawHome(v, r, homeInput());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => {
        offClock();
        surface.destroy();
      },
    };
  },
});
