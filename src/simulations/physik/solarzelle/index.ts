/**
 * Solarzelle: Module im Betrieb – Kennlinie mit Last, größte Leistung, Reihe und parallel,
 * Schatten mit Bypassdiode, Neigung und Sonnenstand, Ertrag einer Anlage und Aufgaben.
 * Bändermodell und p-n-Übergang erklärt die Chemie-Simulation „Halbleiter und Solarzelle“.
 */
import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { bounded, loadOf, maxPowerPoint, moduleOf, operatingPoint, saving, skyOf, type Plant } from './model';
import { PRESETS } from './presets';
import { balanceOf, drawYieldView, yieldMessage, yieldRows, type YieldState } from './scene-ertrag';
import { curveMessage, curveRows, drawCurveView, setupOf, type CurveState } from './scene-kennlinie';
import { drawPowerView, powerMessage, powerRows, type PowerState } from './scene-leistung';
import { clock, drawTiltView, sunState, tiltMessage, type TiltState } from './scene-neigung';
import { drawQuiz, scoreText, showSolution } from './scene-quiz';
import { circuitMessage, circuitRows, drawCircuitView, type CircuitState } from './scene-schaltung';
import { drawShadeView, shadeMessage, shadeResult, type ShadeState } from './scene-schatten';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'kennlinie' | 'leistung' | 'schaltung' | 'schatten' | 'neigung' | 'ertrag' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const option = <T extends string>(value: T, de: string, en = de) => ({ value, label: L(de, en) });
/** Sonne im Tagesverlauf: eine Stunde dauert so viele Sekunden. */
const SECONDS_PER_HOUR = 0.6;
const PLAY_END = 21;

export default defineSimulation({
  id: 'solarzelle',
  animated: true,
  animatedIf: is('kennlinie', 'neigung'),
  layout: { aspect: 1.25, aspectNarrow: 0.55, aspectPhone: 0.5 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        option('kennlinie', 'Kennlinie und Arbeitspunkt', 'Characteristic and operating point'),
        option('leistung', 'Größte Leistung', 'Maximum power'),
        option('schaltung', 'Reihe und parallel', 'Series and parallel'),
        option('schatten', 'Schatten und Bypass', 'Shade and bypass'),
        option('neigung', 'Neigung und Sonnenstand', 'Tilt and sun position'),
        option('ertrag', 'Ertrag einer Anlage', 'Yield of a system'),
        option('ueben', 'Üben', 'Practice'),
      ],
      default: 'kennlinie',
    },
    { key: 'typ', type: 'choice', label: L('Modul', 'Module'), options: [option('klein', 'Schulmodul (6 Zellen)', 'school module (6 cells)'), option('dach', 'Dachmodul (60 Zellen)', 'roof module (60 cells)')], default: 'klein', visibleIf: is('kennlinie', 'leistung', 'schaltung') },
    { key: 'E', type: 'number', label: L('Bestrahlungsstärke', 'Irradiance'), min: 0, max: 1000, step: 10, default: 800, unit: 'W/m²', visibleIf: is('kennlinie', 'leistung', 'schaltung', 'schatten') },
    { key: 'T', type: 'number', label: L('Zelltemperatur', 'Cell temperature'), min: -20, max: 75, step: 5, default: 25, unit: '°C', help: L('Zellen sind in der Sonne meist wärmer als die Luft.', 'In sunlight cells are usually warmer than the air.'), visibleIf: is('kennlinie', 'leistung', 'schaltung', 'schatten') },
    { key: 'last', type: 'choice', label: L('Belastung', 'Load'), options: [option('r', 'Widerstand', 'resistor'), option('kurz', 'Kurzschluss', 'short circuit'), option('offen', 'Leerlauf', 'open circuit')], default: 'r', visibleIf: is('kennlinie', 'schaltung') },
    { key: 'R', type: 'number', label: L('Lastwiderstand', 'Load resistance'), min: 0.2, max: 60, step: 0.1, default: 8, unit: 'Ω', visibleIf: (v) => is('kennlinie', 'schaltung')(v) && v.last === 'r' },
    { key: 'gr', type: 'choice', label: L('Diagramm', 'Graph'), options: [option('pu', 'Leistung über Spannung', 'power against voltage'), option('ff', 'Füllfaktor', 'fill factor'), option('temp', 'Temperatur', 'temperature'), option('licht', 'Licht', 'light')], default: 'pu', visibleIf: is('leistung') },
    { key: 'ns', type: 'number', label: L('Module in Reihe', 'Modules in series'), min: 1, max: 6, step: 1, default: 2, visibleIf: is('schaltung') },
    { key: 'np', type: 'number', label: L('Stränge parallel', 'Strings in parallel'), min: 1, max: 4, step: 1, default: 1, visibleIf: is('schaltung') },
    { key: 'nm', type: 'number', label: L('Module im Strang', 'Modules in the string'), min: 1, max: 3, step: 1, default: 2, visibleIf: is('schatten') },
    { key: 'sg', type: 'number', label: L('Verschattete Zellgruppen', 'Shaded cell groups'), min: 0, max: 9, step: 1, default: 1, help: L('Jedes Modul hat drei Gruppen mit je einer Bypassdiode.', 'Each module has three groups with one bypass diode each.'), visibleIf: is('schatten') },
    { key: 'ss', type: 'number', label: L('Schatten nimmt Licht weg', 'Shade removes light'), min: 0, max: 100, step: 5, default: 70, unit: '%', help: L('Ein Schatten hält vor allem das direkte Licht ab, diffuses Licht bleibt.', 'A shadow mainly blocks direct light; diffuse light remains.'), visibleIf: is('schatten') },
    { key: 'by', type: 'boolean', label: L('Mit Bypassdioden', 'With bypass diodes'), default: true, visibleIf: is('schatten') },
    { key: 'lat', type: 'number', label: L('Geografische Breite', 'Latitude'), min: 0, max: 65, step: 1, default: 50, unit: '°', visibleIf: is('neigung') },
    { key: 'mon', type: 'number', label: L('Monat (am 21.)', 'Month (on the 21st)'), min: 1, max: 12, step: 1, default: 6, visibleIf: is('neigung') },
    { key: 'uhr', type: 'number', label: L('Uhrzeit (wahre Ortszeit)', 'Time (solar time)'), min: 0, max: 24, step: 0.25, default: 12, unit: 'h', help: L('12 Uhr wahre Ortszeit: Die Sonne steht am höchsten. Die Uhrzeit auf der Armbanduhr weicht ab.', 'At 12 h solar time the sun is highest. Clock time differs from it.'), visibleIf: is('neigung') },
    { key: 'beta', type: 'number', label: L('Neigung der Module', 'Module tilt'), min: 0, max: 90, step: 5, default: 35, unit: '°', visibleIf: is('neigung', 'ertrag') },
    { key: 'az', type: 'number', label: L('Ausrichtung (0 = Süden, −90 = Osten)', 'Azimuth (0 = south, −90 = east)'), min: -180, max: 180, step: 5, default: 0, unit: '°', visibleIf: is('neigung', 'ertrag') },
    { key: 'sky', type: 'choice', label: L('Himmel', 'Sky'), options: [option('klar', 'klar', 'clear'), option('bedeckt', 'bedeckt', 'overcast')], default: 'klar', visibleIf: is('neigung') },
    { key: 'anl', type: 'choice', label: L('Anlage', 'System'), options: [option('balkon', 'Balkonkraftwerk', 'balcony system'), option('dach', 'Dachanlage', 'roof system')], default: 'balkon', visibleIf: is('ertrag') },
    { key: 'kb', type: 'number', label: L('Modulleistung am Balkon', 'Module power on the balcony'), min: 0.3, max: 2, step: 0.1, default: 0.8, unit: 'kWp', visibleIf: (v) => is('ertrag')(v) && v.anl === 'balkon' },
    { key: 'kd', type: 'number', label: L('Modulleistung auf dem Dach', 'Module power on the roof'), min: 1, max: 20, step: 0.5, default: 10, unit: 'kWp', visibleIf: (v) => is('ertrag')(v) && v.anl === 'dach' },
    { key: 'wr', type: 'choice', label: L('Wechselrichtergrenze', 'Inverter limit'), options: [option('600', '600 W'), option('800', '800 W'), option('0', 'keine', 'none')], default: '800', help: L('Angenommener Wert des Modells, keine Rechtsauskunft.', 'Assumed model value, not legal advice.'), visibleIf: (v) => is('ertrag')(v) && v.anl === 'balkon' },
    { key: 'cons', type: 'number', label: L('Stromverbrauch des Haushalts im Jahr', 'Household electricity per year'), min: 1000, max: 8000, step: 100, default: 3500, unit: 'kWh', visibleIf: is('ertrag') },
    { key: 'bat', type: 'number', label: L('Speicher (nutzbar)', 'Battery (usable)'), min: 0, max: 15, step: 0.5, default: 0, unit: 'kWh', visibleIf: is('ertrag') },
    { key: 'gr2', type: 'choice', label: L('Diagramm', 'Graph'), options: [option('tag', 'Tagesgang', 'day'), option('jahr', 'Jahresverlauf', 'year'), option('winkel', 'Neigung und Ausrichtung', 'tilt and azimuth')], default: 'tag', visibleIf: is('ertrag') },
    { key: 'mm', type: 'number', label: L('Monat im Tagesgang', 'Month of the day graph'), min: 1, max: 12, step: 1, default: 6, visibleIf: (v) => is('ertrag')(v) && v.gr2 === 'tag' },
    { key: 'pb', type: 'number', label: L('Angenommener Strompreis', 'Assumed price of electricity'), min: 20, max: 60, step: 1, default: 35, unit: 'ct/kWh', visibleIf: is('ertrag') },
    { key: 'pf', type: 'number', label: L('Angenommene Vergütung für Einspeisung', 'Assumed feed-in payment'), min: 0, max: 20, step: 0.5, default: 8, unit: 'ct/kWh', visibleIf: is('ertrag') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: MAX_TASK, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'mpp', label: L('Widerstand für größte Leistung', 'Resistance for maximum power'), primary: true, visibleIf: (v) => is('kennlinie', 'schaltung')(v) && v.last === 'r' },
    { id: 'play', label: L('Tag abspielen', 'Play the day'), primary: true, visibleIf: is('neigung') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('kennlinie')(v)
      ? L('Ändere den Widerstand: Wo wird die Fläche unter dem Arbeitspunkt am größten?', 'Change the resistance: where does the area under the operating point become largest?')
      : is('leistung')(v)
        ? L('Vergleiche die Kurven bei anderer Temperatur und anderem Licht.', 'Compare the curves at another temperature and light.')
        : is('schaltung')(v)
          ? L('Was addiert sich in Reihe, was parallel?', 'What adds up in series, what in parallel?')
          : is('schatten')(v)
            ? L('Schalte die Bypassdioden aus und ein. Wie viel rettet sie?', 'Switch the bypass diodes off and on. How much do they save?')
            : is('neigung')(v)
              ? L('Stelle die Fläche zur Sonne und vergleiche mit flach.', 'Turn the surface to the sun and compare with flat.')
              : is('ertrag')(v)
                ? L('Ändere Größe, Neigung und Speicher. Alle Werte sind Richtwerte eines Modelljahres.', 'Change size, tilt and battery. All values are guide values of a model year.')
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
    let flow = 0.3;
    /** Uhrzeit beim Abspielen des Tages; sonst `null`. */
    let playing: number | null = null;
    const score = { right: 0, total: 0, streak: 0 };

    const curveState = (): CurveState => ({ type: moduleOf(p.typ).id, G: bounded(p.E, 0, 1000, 800), celsius: bounded(p.T, -20, 75, 25), R: bounded(p.R, 0.2, 60, 8), load: loadOf(p.last), hidden: veiled() });
    const powerState = (): PowerState => ({ type: moduleOf(p.typ).id, G: bounded(p.E, 0, 1000, 800), celsius: bounded(p.T, -20, 75, 25), chart: p.gr === 'ff' || p.gr === 'temp' || p.gr === 'licht' ? p.gr : 'pu', hidden: veiled() });
    const circuitState = (): CircuitState => ({ ...curveState(), series: Math.round(bounded(p.ns, 1, 6, 2)), parallel: Math.round(bounded(p.np, 1, 4, 1)) });
    const shadeState = (): ShadeState => ({
      modules: Math.round(bounded(p.nm, 1, 3, 2)),
      shaded: Math.round(bounded(p.sg, 0, 9, 1)),
      strength: bounded(p.ss, 0, 100, 70) / 100,
      bypass: p.by !== false,
      G: bounded(p.E, 0, 1000, 800),
      celsius: bounded(p.T, -20, 75, 25),
      hidden: veiled(),
    });
    const tiltState = (): TiltState => ({
      lat: bounded(p.lat, 0, 65, 50),
      month: Math.round(bounded(p.mon, 1, 12, 6)),
      hour: playing ?? bounded(p.uhr, 0, 24, 12),
      tilt: bounded(p.beta, 0, 90, 35),
      azimuth: bounded(p.az, -180, 180, 0),
      sky: skyOf(p.sky),
      hidden: veiled(),
    });
    const plant = (): Plant => {
      const roof = p.anl === 'dach';
      return {
        kwp: roof ? bounded(p.kd, 1, 20, 10) : bounded(p.kb, 0.3, 2, 0.8),
        tilt: bounded(p.beta, 0, 90, 35),
        azimuth: bounded(p.az, -180, 180, 0),
        limit: roof ? 0 : bounded(p.wr, 0, 800, 800) / 1000,
        consumption: bounded(p.cons, 1000, 8000, 3500),
        battery: bounded(p.bat, 0, 15, 0),
      };
    };
    const yieldState = (): YieldState => ({
      inst: p.anl === 'dach' ? 'dach' : 'balkon',
      plant: plant(),
      month: Math.round(bounded(p.mm, 1, 12, 6)),
      chart: p.gr2 === 'jahr' || p.gr2 === 'winkel' ? p.gr2 : 'tag',
      buy: bounded(p.pb, 20, 60, 35),
      feedIn: bounded(p.pf, 0, 20, 8),
      hidden: veiled(),
    });

    function message(): string {
      const m = mode();
      if (m === 'kennlinie') return curveMessage(tv, curveState()).text;
      if (m === 'leistung') return powerMessage(tv, powerState()).text;
      if (m === 'schaltung') return circuitMessage(tv, circuitState()).text;
      if (m === 'schatten') return shadeMessage(tv, shadeState()).text;
      if (m === 'neigung') return tiltMessage(tv, tiltState()).text;
      if (m === 'ertrag') return yieldMessage(tv, yieldState()).text;
      return scoreText(tv, score);
    }

    function result(): string | null {
      const m = mode();
      const de = lang === 'de';
      if (m === 'kennlinie') {
        const rows = curveRows(tv, curveState());
        return `U = ${rows[1]![1]}, I = ${rows[2]![1]}, P = ${rows[3]![1]}`;
      }
      if (m === 'leistung') {
        const rows = powerRows(tv, powerState());
        return `P_MPP = ${rows[4]![1]} ${de ? 'bei' : 'at'} U = ${rows[2]![1]}`;
      }
      if (m === 'schaltung') {
        const rows = circuitRows(tv, circuitState());
        return `${de ? 'Anlage' : 'array'}: ${rows[0]![2]}, ${rows[1]![2]}, ${rows[2]![2]}`;
      }
      if (m === 'schatten') {
        const s = shadeState();
        const r = shadeResult(s);
        const loss = r.free > 0 ? (1 - r.best.P / r.free) * 100 : 0;
        return `P = ${fmt.fixed(r.best.P, 0)} W, ${de ? 'Verlust' : 'loss'} ${fmt.fixed(loss, 0)} %`;
      }
      if (m === 'neigung') {
        const s = tiltState();
        const { sun, irr } = sunState(s);
        return `${clock(s.hour)}: ${de ? 'Sonnenhöhe' : 'elevation'} ${fmt.fixed(sun.elevation, 1)}°, ${fmt.fixed(irr.total, 0)} W/m²`;
      }
      if (m === 'ertrag') {
        const s = yieldState();
        const b = balanceOf(s);
        return `${fmt.num(b.production, 0)} kWh, ${de ? 'davon genutzt' : 'used'} ${fmt.num(b.used, 0)} kWh, ${de ? 'Ersparnis' : 'saving'} ${fmt.num(Math.round(saving(b, s.buy, s.feedIn)), 0)} €`;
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
      const step = (value: unknown, lo: number, hi: number, fallback: number) => Math.round(bounded(value, lo, hi, fallback)) + (a === 'more' ? 1 : -1);
      if (kind === 'typ') ctx.set({ typ: a as (typeof p)['typ'] });
      else if (kind === 'last') ctx.set({ last: a as (typeof p)['last'] });
      else if (kind === 'gr') ctx.set({ gr: a as (typeof p)['gr'] });
      else if (kind === 'ns') ctx.set({ ns: Math.min(6, Math.max(1, step(p.ns, 1, 6, 2))) });
      else if (kind === 'np') ctx.set({ np: Math.min(4, Math.max(1, step(p.np, 1, 4, 1))) });
      else if (kind === 'sg') ctx.set({ sg: Math.min(Math.round(bounded(p.nm, 1, 3, 2)) * 3, Math.max(0, step(p.sg, 0, 9, 1))) });
      else if (kind === 'by') ctx.set({ by: a === '1' });
      else if (kind === 'sky') ctx.set({ sky: a as (typeof p)['sky'] });
      else if (kind === 'mon') ctx.set({ mon: Number(a) });
      else if (kind === 'anl') ctx.set({ anl: a as (typeof p)['anl'] });
      else if (kind === 'gr2') ctx.set({ gr2: a as (typeof p)['gr2'] });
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

    /** Widerstand, bei dem die Leistung am größten ist (auf das Regler-Raster gerundet). */
    function setBestLoad(): void {
      if (veiled()) return;
      const s = mode() === 'schaltung' ? circuitState() : curveState();
      const m = maxPowerPoint(setupOf(s).c);
      if (m.I <= 0) return;
      const ratio = mode() === 'schaltung' ? circuitState().series / circuitState().parallel : 1;
      ctx.set({ R: Math.round(Math.min(60, Math.max(0.2, (m.U / m.I) * ratio)) * 10) / 10 });
      const op = operatingPoint({ ...setupOf(s), series: 1, parallel: 1 }, m.U / m.I);
      ctx.announce(`${lang === 'de' ? 'Größte Leistung eines Moduls' : 'Maximum power of one module'}: ${fmt.fixed(op.P, 2)} W`);
    }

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
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (fresh || changed.has('mode') || changed.has('uhr') || changed.has('mon')) playing = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= MAX_TASK ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'mpp') setBestLoad();
        else if (id === 'play') {
          if (prefersReducedMotion()) ctx.set({ uhr: (Math.floor(bounded(p.uhr, 0, 24, 12)) + 1) % 25 });
          else {
            playing = 4;
            ctx.clock.play();
          }
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if ((m !== 'kennlinie' && m !== 'neigung') || veiled()) {
          ctx.clock.pause();
          return;
        }
        if (prefersReducedMotion()) return;
        const step = Math.min(dt, 0.1);
        if (m === 'kennlinie') flow = (flow + step * 1.4) % 1;
        if (m === 'neigung' && playing !== null) {
          playing += step / SECONDS_PER_HOUR;
          if (playing >= PLAY_END) playing = null;
          ctx.readout('res', result());
        }
        ctx.requestRender();
      },
      resetTime() {
        flow = 0.3;
        playing = null;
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
        if (m === 'kennlinie') drawCurveView(v, r, curveState(), flow);
        else if (m === 'leistung') drawPowerView(v, r, powerState());
        else if (m === 'schaltung') drawCircuitView(v, r, circuitState());
        else if (m === 'schatten') drawShadeView(v, r, shadeState());
        else if (m === 'neigung') drawTiltView(v, r, tiltState());
        else if (m === 'ertrag') drawYieldView(v, r, yieldState());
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

