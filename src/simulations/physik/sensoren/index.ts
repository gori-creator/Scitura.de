/**
 * Sensoren: Signalkette, Kennlinien (Heißleiter, PT100, Fotowiderstand), Spannungsteiler,
 * Schalten mit Hysterese, Ultraschall, Dehnungsmessstreifen und Impulsgeber,
 * Messen und Kalibrieren sowie Aufgaben.
 */
import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { appOf, APPS, bounded, loadOf, rangeOf } from './model';
import { PRESETS } from './presets';
import { chain, deviceOf, drawSensor, sensorMessage, type SensorState } from './scene-sensor';
import { curveMessage, curveOf, currentResistance, drawCurve, type CurveState } from './scene-kennlinie';
import { dividerMessage, dividerRows, drawDivider, type DividerState } from './scene-teiler';
import { drawSwitch, simulate, switchMessage, type SwitchState } from './scene-schalten';
import { drawMore, moreMessage, moreOf, moreRows, type MoreState } from './scene-mehr';
import { drawMeasure, measureMessage, quality, type MeasureState } from './scene-messen';
import { drawQuiz, scoreText, showSolution } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'sensor' | 'kennlinie' | 'teiler' | 'schalten' | 'mehr' | 'messen' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const option = <T extends string>(value: T, de: string, en = de) => ({ value, label: L(de, en) });
const animated = is('sensor', 'teiler', 'schalten', 'mehr');
/** Ruhestellung der Animationen. */
const SIGNAL_REST = 0.5;
const FLOW_REST = 0.3;
const SWITCH_REST = 1;
const MORE_REST = 0.3;
/** Dauer eines Durchlaufs der Zeitachse beim Schalten in Sekunden. */
const SWITCH_SECONDS = 9;

export default defineSimulation({
  id: 'sensoren',
  animated: true,
  animatedIf: animated,
  layout: { aspect: 1.2, aspectNarrow: 0.6, aspectPhone: 0.43 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        option('sensor', 'Was ist ein Sensor?', 'What is a sensor?'),
        option('kennlinie', 'Kennlinien', 'Characteristics'),
        option('teiler', 'Spannungsteiler', 'Voltage divider'),
        option('schalten', 'Schalten', 'Switching'),
        option('mehr', 'Weitere Sensoren', 'More sensors'),
        option('messen', 'Messen', 'Measuring'),
        option('ueben', 'Üben', 'Practice'),
      ],
      default: 'sensor',
    },
    { key: 'dev', type: 'choice', label: L('Gerät', 'Device'), options: [option('thermostat', 'Thermostat', 'thermostat'), option('laterne', 'Straßenlaterne', 'street lamp'), option('einpark', 'Einparkhilfe', 'parking aid'), option('waage', 'Küchenwaage', 'kitchen scale'), option('tacho', 'Fahrradtacho', 'bike computer'), option('fieber', 'Fieberthermometer', 'fever thermometer'), option('melder', 'Bewegungsmelder', 'motion detector')], default: 'thermostat', visibleIf: is('sensor') },
    { key: 's', type: 'choice', label: L('Sensor', 'Sensor'), options: [option('ntc', 'Heißleiter', 'thermistor'), option('pt', 'PT100'), option('ldr', 'Fotowiderstand', 'photoresistor')], default: 'ntc', visibleIf: is('kennlinie') },
    { key: 's2', type: 'choice', label: L('Sensor', 'Sensor'), options: [option('ntc', 'Heißleiter', 'thermistor'), option('ldr', 'Fotowiderstand', 'photoresistor')], default: 'ntc', visibleIf: is('teiler') },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), min: -20, max: 100, step: 1, default: 25, unit: '°C', visibleIf: (v) => (is('kennlinie')(v) && v.s !== 'ldr') || (is('teiler')(v) && v.s2 === 'ntc') },
    { key: 'lg', type: 'number', label: L('Helligkeit (Zehnerpotenz der Lux)', 'Brightness (power of ten of lux)'), min: -1, max: 4, step: 0.1, default: 2, visibleIf: (v) => (is('kennlinie')(v) && v.s === 'ldr') || (is('teiler')(v) && v.s2 === 'ldr') },
    { key: 'lin', type: 'boolean', label: L('Gerade zum Vergleich', 'Straight line for comparison'), default: false, visibleIf: (v) => is('kennlinie')(v) && v.s === 'ntc' },
    { key: 'Rf', type: 'number', label: L('Festwiderstand', 'Fixed resistor'), min: 0.1, max: 100, step: 0.1, default: 10, unit: 'kΩ', visibleIf: is('teiler') },
    { key: 'U', type: 'choice', label: L('Quellspannung', 'Source voltage'), options: [option('3.3', '3,3 V', '3.3 V'), option('5', '5 V'), option('9', '9 V')], default: '5', visibleIf: is('teiler') },
    { key: 'pos', type: 'choice', label: L('Lage des Sensors', 'Position of the sensor'), options: [option('oben', 'oben', 'top'), option('unten', 'unten', 'bottom')], default: 'oben', visibleIf: is('teiler') },
    { key: 'rl', type: 'choice', label: L('Last parallel zum unteren Widerstand', 'Load across the lower resistor'), options: [option('none', 'keine', 'none'), option('m10', 'Messgerät 10 MΩ', 'meter 10 MΩ'), option('k100', '100 kΩ'), option('k10', '10 kΩ'), option('k1', '1 kΩ')], default: 'none', visibleIf: is('teiler') },
    { key: 'app', type: 'choice', label: L('Anwendung', 'Application'), options: [option('licht', 'Dämmerungsschalter', 'dusk switch'), option('heizen', 'Thermostat', 'thermostat'), option('luefter', 'Lüfter', 'fan')], default: 'licht', visibleIf: is('schalten') },
    { key: 'Us', type: 'number', label: L('Schaltschwelle (Mitte)', 'Switching threshold (middle)'), min: 1, max: 4, step: 0.05, default: 2.5, unit: 'V', visibleIf: is('schalten') },
    { key: 'h', type: 'number', label: L('Hysterese', 'Hysteresis'), min: 0, max: 1, step: 0.05, default: 0.4, unit: 'V', visibleIf: is('schalten') },
    { key: 'z', type: 'number', label: L('Störung', 'Noise'), min: 0, max: 0.3, step: 0.01, default: 0.12, unit: 'V', visibleIf: is('schalten') },
    { key: 'w', type: 'choice', label: L('Sensorart', 'Kind of sensor'), options: [option('us', 'Ultraschall', 'ultrasound'), option('dms', 'Dehnungsmessstreifen', 'strain gauge'), option('reed', 'Impulsgeber am Rad', 'pulse sensor on a wheel')], default: 'us', visibleIf: is('mehr') },
    { key: 'd', type: 'number', label: L('Abstand zum Hindernis', 'Distance to the obstacle'), min: 0.1, max: 4, step: 0.05, default: 1.5, unit: 'm', visibleIf: (v) => is('mehr')(v) && v.w === 'us' },
    { key: 'air', type: 'number', label: L('Lufttemperatur', 'Air temperature'), min: -20, max: 40, step: 1, default: 20, unit: '°C', visibleIf: (v) => is('mehr')(v) && v.w === 'us' },
    { key: 'komp', type: 'boolean', label: L('Gerät misst die Temperatur mit', 'Device measures the temperature'), default: false, visibleIf: (v) => is('mehr')(v) && v.w === 'us' },
    { key: 'eps', type: 'number', label: L('Dehnung', 'Strain'), min: 0, max: 2000, step: 50, default: 500, unit: 'µm/m', visibleIf: (v) => is('mehr')(v) && v.w === 'dms' },
    { key: 'kmh', type: 'number', label: L('Geschwindigkeit', 'Speed'), min: 5, max: 45, step: 1, default: 18, unit: 'km/h', visibleIf: (v) => is('mehr')(v) && v.w === 'reed' },
    { key: 'um', type: 'number', label: L('Radumfang', 'Wheel circumference'), min: 1.5, max: 2.3, step: 0.05, default: 2.1, unit: 'm', visibleIf: (v) => is('mehr')(v) && v.w === 'reed' },
    { key: 'cal', type: 'boolean', label: L('eigene Ausgleichsgerade benutzen', 'use your own best-fit line'), default: true, visibleIf: is('messen') },
    { key: 'rg', type: 'choice', label: L('Messbereich', 'Range'), options: [option('schmal', '10 °C bis 40 °C', '10 °C to 40 °C'), option('weit', '−20 °C bis 90 °C', '−20 °C to 90 °C')], default: 'schmal', visibleIf: is('messen') },
    { key: 'np', type: 'number', label: L('Zahl der Messpunkte', 'Number of data points'), min: 2, max: 9, step: 1, default: 5, visibleIf: is('messen') },
    { key: 'nz', type: 'number', label: L('Zufallsfehler', 'Random error'), min: 0, max: 40, step: 5, default: 5, unit: 'mV', visibleIf: is('messen') },
    { key: 'res', type: 'choice', label: L('Stufe der Anzeige', 'Step of the display'), options: [option('1', '1 mV'), option('10', '10 mV'), option('100', '100 mV')], default: '10', visibleIf: is('messen') },
    { key: 'off', type: 'number', label: L('Fester Fehler des Messgeräts', 'Fixed error of the meter'), min: -200, max: 200, step: 10, default: 60, unit: 'mV', visibleIf: is('messen') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: MAX_TASK, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'replay', label: L('Ablauf abspielen', 'Play the sequence'), primary: true, visibleIf: is('schalten') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('sensor')(v)
      ? L('Wähle ein Gerät und verfolge das Signal von links nach rechts.', 'Choose a device and follow the signal from start to end.')
      : is('kennlinie')(v)
        ? L('Vergleiche: Welcher Widerstand steigt, welcher fällt? Ist die Kennlinie eine Gerade?', 'Compare: which resistance rises, which falls? Is the curve a straight line?')
        : is('teiler')(v)
          ? L('Ändere die Temperatur oder das Licht, vertausche die Widerstände und hänge eine Last an.', 'Change temperature or light, swap the resistors and attach a load.')
          : is('schalten')(v)
            ? L('Stelle die Hysterese auf null und beobachte, was die Störung bewirkt.', 'Set the hysteresis to zero and watch what the noise does.')
            : is('mehr')(v)
              ? L('Drei Sensoren, drei Ideen: Laufzeit, Widerstandsänderung, Impulse.', 'Three sensors, three ideas: travel time, change of resistance, pulses.')
              : is('messen')(v)
                ? L('Vergleiche Datenblatt und eigene Ausgleichsgerade. Was ändert die feinere Stufe?', 'Compare datasheet and your best-fit line. What does a finer step change?')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 600);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const fmt = ctx.fmt;
    const tv = { lang, fmt, tr: (k: string) => ctx.t(k) };
    const mode = () => p.mode as Mode;
    const veiled = () => ctx.isHidden('res');

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    let signal = SIGNAL_REST;
    let flow = FLOW_REST;
    let time = SWITCH_REST;
    let more = MORE_REST;
    const score = { right: 0, total: 0, streak: 0 };

    const sensor = (): SensorState => ({ dev: deviceOf(p.dev) });
    const curve = (): CurveState => ({ s: curveOf(p.s), T: bounded(p.T, -20, 100, 25), lg: bounded(p.lg, -1, 4, 2), lin: !!p.lin, hidden: veiled() });
    const divider = (): DividerState => ({ kind: p.s2 === 'ldr' ? 'ldr' : 'ntc', T: bounded(p.T, -20, 100, 25), lg: bounded(p.lg, -1, 4, 2), rFixed: bounded(p.Rf, 0.1, 100, 10) * 1000, position: p.pos === 'unten' ? 'unten' : 'oben', U: bounded(Number(p.U), 3.3, 9, 5), load: loadOf(p.rl), hidden: veiled() });
    const switching = (): SwitchState => {
      const app = appOf(p.app);
      return { app, us: bounded(p.Us, 1, 4, APPS[app].us), h: bounded(p.h, 0, 1, APPS[app].h), z: bounded(p.z, 0, 0.3, 0.12), hidden: veiled() };
    };
    const extra = (): MoreState => ({ w: moreOf(p.w), d: bounded(p.d, 0.1, 4, 1.5), air: bounded(p.air, -20, 40, 20), komp: !!p.komp, eps: bounded(p.eps, 0, 2000, 500), kmh: bounded(p.kmh, 5, 45, 18), um: bounded(p.um, 1.5, 2.3, 2.1), hidden: veiled() });
    const measuring = (): MeasureState => ({
      cal: !!p.cal,
      range: rangeOf(p.rg),
      points: Math.round(bounded(p.np, 2, 9, 5)),
      noise: bounded(p.nz, 0, 40, 5) / 1000,
      resolution: bounded(Number(p.res), 1, 100, 10) / 1000,
      offset: bounded(p.off, -200, 200, 60) / 1000,
      hidden: veiled(),
    });

    function message(): string {
      const m = mode();
      if (m === 'sensor') return sensorMessage(tv, sensor()).text;
      if (m === 'kennlinie') return curveMessage(tv, curve()).text;
      if (m === 'teiler') return dividerMessage(tv, divider()).text;
      if (m === 'schalten') return switchMessage(tv, switching()).text;
      if (m === 'mehr') return moreMessage(tv, extra()).text;
      if (m === 'messen') return measureMessage(tv, measuring()).text;
      return scoreText(tv, score);
    }

    function result(): string | null {
      const m = mode();
      const de = lang === 'de';
      if (m === 'sensor') {
        const c = chain({ ...tv } as View, deviceOf(p.dev));
        return `${c[1]!.value} → ${c[4]!.value}`;
      }
      if (m === 'kennlinie') {
        const s = curve();
        return `R = ${fmt.fixed(currentResistance(s), 2)} ${s.s === 'pt' ? 'Ω' : 'kΩ'}`;
      }
      if (m === 'teiler') {
        const rows = dividerRows(tv, { ...divider(), hidden: false });
        return `U₁ = ${rows[0]![2]}, U₂ = ${rows[1]![2]}`;
      }
      if (m === 'schalten') return `${de ? 'Umschaltungen' : 'switchings'}: ${simulate(switching()).count}`;
      if (m === 'mehr') {
        const rows = moreRows(tv, { ...extra(), hidden: false }).rows;
        const s = extra();
        if (s.w === 'us') return `${rows[3]![0]}: ${rows[3]![1]}`;
        return `${rows[2]![0]}: ${rows[2]![1]}`;
      }
      if (m === 'messen') {
        const q = quality(measuring());
        return `${de ? 'größte Abweichung' : 'largest deviation'} ${fmt.fixed(q.worst, 1)} K`;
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
      const i = id.indexOf('-');
      const kind = id.slice(0, i);
      const a = id.slice(i + 1);
      if (ctx.locked) return;
      if (kind === 'dev') ctx.set({ dev: a as (typeof p)['dev'] });
      else if (kind === 's') ctx.set({ s: a as (typeof p)['s'] });
      else if (kind === 'lin') ctx.set({ lin: a === '1' });
      else if (kind === 'pos') ctx.set({ pos: a as (typeof p)['pos'] });
      else if (kind === 'app') {
        const app = appOf(a);
        ctx.set({ app, Us: APPS[app].us, h: APPS[app].h });
      } else if (kind === 'h') ctx.set({ h: a === '0' ? 0 : APPS[appOf(p.app)].h });
      else if (kind === 'w') ctx.set({ w: a as (typeof p)['w'] });
      else if (kind === 'cal') ctx.set({ cal: a === '1' });
      else if (kind === 'rg') ctx.set({ rg: a as (typeof p)['rg'] });
      else if (kind === 'opt') ctx.set({ qa: a });
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let k = hits.length - 1; k >= 0; k--) {
          const { r } = hits[k]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[k]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solvedBefore = verdict === 'ok';
      verdict = res;
      if (res === 'invalid' || solvedBefore) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      const head = res === 'ok' ? (lang === 'de' ? 'Richtig!' : 'Correct!') : lang === 'de' ? 'Noch nicht richtig.' : 'Not yet right.';
      ctx.announce(`${head} ${showSolution({ verdict, tries }) ? task.solution[lang] : ''}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        // Beim Wechsel der Anwendung passen Schwelle und Hysterese zur neuen Schaltung.
        if (source === 'input' && changed.has('app') && !changed.has('Us') && !changed.has('h')) ctx.set({ Us: APPS[appOf(p.app)].us, h: APPS[appOf(p.app)].h });
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (fresh || changed.has('mode') || changed.has('app') || changed.has('h') || changed.has('z') || changed.has('Us')) time = SWITCH_REST;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= MAX_TASK ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'replay') {
          if (!prefersReducedMotion() && !veiled()) {
            time = 0;
            ctx.clock.play();
          }
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (!animated(p as unknown as Values) || veiled()) {
          ctx.clock.pause();
          return;
        }
        if (prefersReducedMotion()) return;
        const step = Math.min(dt, 0.1);
        if (m === 'sensor') signal = (signal + step * 0.5) % 1;
        if (m === 'teiler') flow = (flow + step * 0.25) % 1;
        if (m === 'schalten') time = time >= 1 ? 0 : Math.min(1, time + step / SWITCH_SECONDS);
        if (m === 'mehr') more = (more + step / (extra().w === 'reed' ? 2 : 3)) % 1;
        ctx.requestRender();
      },
      resetTime() {
        signal = SIGNAL_REST;
        flow = FLOW_REST;
        time = SWITCH_REST;
        more = MORE_REST;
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
          fmt,
          tr: tv.tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'sensor') drawSensor(v, r, sensor(), signal);
        else if (m === 'kennlinie') drawCurve(v, r, curve());
        else if (m === 'teiler') drawDivider(v, r, divider(), flow);
        else if (m === 'schalten') drawSwitch(v, r, switching(), time);
        else if (m === 'mehr') drawMore(v, r, extra(), more);
        else if (m === 'messen') drawMeasure(v, r, measuring());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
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
