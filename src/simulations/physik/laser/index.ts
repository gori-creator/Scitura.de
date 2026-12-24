/**
 * Laser: Licht und Atome, Besetzung der Niveaus, Resonator, Laserlicht im Vergleich,
 * Anwendungen, Sicherheit und Aufgaben.
 */
import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { bounded, lasingModes, photonKindOf, powerOf, processOf, sourceOf, systemOf, transitionOf, useOf, classOf, coherenceLength, spotDiameter, echoTime, MOON_M, powerDensity, steadyIntensity, thresholdGain } from './model';
import { PRESETS } from './presets';
import { atomMessage, atomRows, drawAtomView, type AtomState } from './scene-atom';
import { bandMessage, drawBand, levelPercents, type BandState } from './scene-besetzung';
import { cavityMessage, drawCavity, tripCount, type CavityState, type Chart } from './scene-resonator';
import { drawLight, lengthText, lightMessage, type LightState } from './scene-licht';
import { drawUse, useMessage, type UseState } from './scene-anwendung';
import { drawSafety, safetyMessage, type SafetyState } from './scene-sicherheit';
import { drawQuiz, scoreText, showSolution } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'atom' | 'besetzung' | 'resonator' | 'licht' | 'anwendung' | 'sicherheit' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const option = <T extends string>(value: T, de: string, en = de) => ({ value, label: L(de, en) });
const animated = is('atom', 'besetzung', 'resonator', 'licht', 'anwendung');
/** Ruhestellung: zeigt das Ergebnis des Vorgangs (auch bei reduzierter Bewegung). */
const ATOM_REST = 0.82;
const USE_REST = 0.3;
/** Dauer eines Durchlaufs bis zum Einschwingen beim Resonator in Sekunden. */
const BUILD_SECONDS = 7;

export default defineSimulation({
  id: 'laser',
  animated: true,
  animatedIf: animated,
  layout: { aspect: 1.25, aspectNarrow: 0.62, aspectPhone: 0.6 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        option('atom', 'Licht und Atom', 'Light and atom'),
        option('besetzung', 'Besetzung und Pumpen', 'Populations and pumping'),
        option('resonator', 'Resonator', 'Resonator'),
        option('licht', 'Laserlicht', 'Laser light'),
        option('anwendung', 'Anwendungen', 'Applications'),
        option('sicherheit', 'Sicherheit', 'Safety'),
        option('ueben', 'Üben', 'Practice'),
      ],
      default: 'atom',
    },
    { key: 'pr', type: 'choice', label: L('Vorgang', 'Process'), options: [option('abs', 'Absorption'), option('spon', 'Spontane Emission', 'Spontaneous emission'), option('stim', 'Stimulierte Emission', 'Stimulated emission')], default: 'stim', visibleIf: is('atom') },
    { key: 'tr', type: 'choice', label: L('Übergang', 'Transition'), options: [option('hene', 'Helium-Neon, 632,8 nm', 'helium–neon, 632.8 nm'), option('rubin', 'Rubin, 694,3 nm', 'ruby, 694.3 nm'), option('ndyag', 'Nd:YAG, 1064 nm', 'Nd:YAG, 1064 nm')], default: 'hene', visibleIf: is('atom') },
    { key: 'ph', type: 'choice', label: L('Eintreffendes Photon', 'Incoming photon'), options: [option('match', 'passende Energie', 'matching energy'), option('high', '10 % zu viel', '10 % too much'), option('low', '10 % zu wenig', '10 % too little')], default: 'match', visibleIf: (v) => is('atom')(v) && v.pr !== 'spon' },
    { key: 'tn', type: 'number', label: L('Versuch Nr. (Zufallsrichtung)', 'Run no. (random direction)'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => is('atom')(v) && v.pr === 'spon' },
    { key: 'sys', type: 'choice', label: L('Anregung', 'Excitation'), options: [option('therm', 'nur Wärme', 'heat only'), option('2', '2 Niveaus', '2 levels'), option('3', '3 Niveaus', '3 levels'), option('4', '4 Niveaus', '4 levels')], default: '3', visibleIf: is('besetzung') },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), min: 300, max: 20000, step: 100, default: 3000, unit: 'K', visibleIf: (v) => is('besetzung')(v) && v.sys === 'therm' },
    { key: 'dE', type: 'number', label: L('Niveauabstand ΔE', 'Level spacing ΔE'), min: 0.1, max: 3, step: 0.01, default: 1.96, unit: 'eV', visibleIf: (v) => is('besetzung')(v) && v.sys === 'therm' },
    { key: 'w', type: 'number', label: L('Pumprate (in spontanen Raten)', 'Pump rate (in spontaneous rates)'), min: 0, max: 10, step: 0.1, default: 2, visibleIf: (v) => is('besetzung')(v) && v.sys !== 'therm' },
    { key: 'g1', type: 'number', label: L('Entleerung des unteren Niveaus', 'Emptying of the lower level'), min: 0.2, max: 20, step: 0.1, default: 10, help: L('Wie viel schneller das untere Laserniveau zerfällt als das obere.', 'How much faster the lower laser level decays than the upper one.'), visibleIf: (v) => is('besetzung')(v) && v.sys === '4' },
    { key: 'g', type: 'number', label: L('Verstärkung je Durchgang', 'Gain per pass'), min: 0, max: 6, step: 0.05, default: 2, unit: '%', visibleIf: is('resonator') },
    { key: 'R', type: 'number', label: L('Reflexion des Auskoppelspiegels', 'Reflectance of the output mirror'), min: 90, max: 99.9, step: 0.1, default: 99, unit: '%', visibleIf: is('resonator') },
    { key: 'len', type: 'number', label: L('Länge des Resonators', 'Length of the resonator'), min: 10, max: 100, step: 5, default: 30, unit: 'cm', visibleIf: is('resonator') },
    { key: 'gr', type: 'choice', label: L('Diagramm', 'Graph'), options: [option('zeit', 'Anschwingen', 'build-up'), option('spiegel', 'Spiegel', 'mirror'), option('moden', 'Moden', 'modes')], default: 'zeit', visibleIf: is('resonator') },
    { key: 'src', type: 'choice', label: L('Lichtquelle', 'Light source'), options: [option('lamp', 'Glühlampe', 'bulb'), option('led', 'LED'), option('laser', 'Laser')], default: 'laser', visibleIf: is('licht') },
    { key: 'D', type: 'number', label: L('Entfernung zur Wand', 'Distance to the wall'), min: 1, max: 100, step: 1, default: 10, unit: 'm', visibleIf: is('licht') },
    { key: 'd0', type: 'number', label: L('Strahldurchmesser beim Austritt', 'Beam diameter at exit'), min: 0.5, max: 5, step: 0.1, default: 1, unit: 'mm', visibleIf: (v) => is('licht')(v) && v.src === 'laser' },
    { key: 'use', type: 'choice', label: L('Anwendung', 'Application'), options: [option('dist', 'Entfernung messen', 'measuring distance'), option('moon', 'Laser zum Mond', 'laser to the Moon'), option('scan', 'Strichcode lesen', 'reading a barcode'), option('cut', 'Schneiden', 'cutting')], default: 'dist', visibleIf: is('anwendung') },
    { key: 'dm', type: 'number', label: L('Entfernung zur Wand', 'Distance to the wall'), min: 1, max: 200, step: 0.5, default: 12, unit: 'm', visibleIf: (v) => is('anwendung')(v) && v.use === 'dist' },
    { key: 'P', type: 'number', label: L('Laserleistung', 'Laser power'), min: 100, max: 6000, step: 100, default: 2000, unit: 'W', visibleIf: (v) => is('anwendung')(v) && v.use === 'cut' },
    { key: 'sp', type: 'number', label: L('Fleckdurchmesser', 'Spot diameter'), min: 50, max: 500, step: 10, default: 100, unit: 'µm', visibleIf: (v) => is('anwendung')(v) && v.use === 'cut' },
    { key: 'pw', type: 'choice', label: L('Strahlleistung', 'Beam power'), options: [option('0.2', '0,2 mW', '0.2 mW'), option('1', '1 mW'), option('5', '5 mW'), option('50', '50 mW'), option('500', '500 mW'), option('2000', '2000 mW')], default: '1', visibleIf: is('sicherheit') },
    { key: 'pu', type: 'number', label: L('Pupille beim Sonnenvergleich', 'Pupil for the Sun comparison'), min: 2, max: 7, step: 0.5, default: 3, unit: 'mm', visibleIf: is('sicherheit') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: MAX_TASK, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'again', label: L('Noch einmal', 'Once more'), primary: true, visibleIf: is('atom') },
    { id: 'start', label: L('Laser einschalten', 'Switch the laser on'), primary: true, visibleIf: (v) => is('resonator')(v) && v.gr === 'zeit' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('atom')(v)
      ? L('Wähle den Vorgang und vergleiche die Energie vorher und nachher.', 'Choose the process and compare the energy before and after.')
      : is('besetzung')(v)
        ? L('Pumpe stärker: Ab wann sind oben mehr Atome als unten? Vergleiche die Systeme.', 'Pump harder: when are more atoms up than down? Compare the systems.')
        : is('resonator')(v)
          ? L('Ändere Verstärkung und Spiegel: Wann springt der Laser an?', 'Change gain and mirror: when does the laser switch on?')
          : is('licht')(v)
            ? L('Gleiche Lichtleistung, andere Verteilung: Vergleiche die drei Quellen.', 'Same light power, different distribution: compare the three sources.')
            : is('anwendung')(v)
              ? L('Wähle eine Anwendung und ändere die Werte.', 'Choose an application and change the values.')
              : is('sicherheit')(v)
                ? L('Vergleiche Leistung und Netzhaut. Gefährlich ist die Leistung pro Fläche.', 'Compare power and retina. What is dangerous is the power per area.')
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
    let atomPhase = ATOM_REST;
    let flow = 0.3;
    let usePhase = USE_REST;
    let waveTime = 0;
    /** Umlauf im Resonator; −1: eingeschwungen. */
    let trip = -1;
    const score = { right: 0, total: 0, streak: 0 };

    const atom = (): AtomState => ({ process: processOf(p.pr), transition: transitionOf(p.tr), kind: photonKindOf(p.ph), trial: Math.round(bounded(p.tn, 1, 999, 1)), hidden: veiled() });
    const band = (): BandState => ({ sys: systemOf(p.sys), w: bounded(p.w, 0, 10, 2), g1: bounded(p.g1, 0.2, 20, 10), T: bounded(p.T, 300, 20000, 3000), gap: bounded(p.dE, 0.1, 3, 1.96), hidden: veiled() });
    const cavity = (): CavityState => ({ gain: bounded(p.g, 0, 6, 2) / 100, R: bounded(p.R, 90, 99.9, 99) / 100, L: bounded(p.len, 10, 100, 30) / 100, chart: (p.gr === 'spiegel' || p.gr === 'moden' ? p.gr : 'zeit') as Chart, hidden: veiled() });
    const light = (): LightState => ({ source: sourceOf(p.src), D: bounded(p.D, 1, 100, 10), d0: bounded(p.d0, 0.5, 5, 1) / 1000, hidden: veiled() });
    const use = (): UseState => ({ use: useOf(p.use), d: bounded(p.dm, 1, 200, 12), P: bounded(p.P, 100, 6000, 2000), spot: bounded(p.sp, 50, 500, 100) * 1e-6, hidden: veiled() });
    const safety = (): SafetyState => ({ mW: powerOf(p.pw), pupil: bounded(p.pu, 2, 7, 3) / 1000, hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'atom') return atomMessage(tv, atom()).text;
      if (m === 'besetzung') return bandMessage(tv, band()).text;
      if (m === 'resonator') return cavityMessage(tv, cavity()).text;
      if (m === 'licht') return lightMessage(tv, light()).text;
      if (m === 'anwendung') return useMessage(tv, use()).text;
      if (m === 'sicherheit') return safetyMessage(tv, safety()).text;
      return scoreText(tv, score);
    }

    function result(): string | null {
      const m = mode();
      const de = lang === 'de';
      if (m === 'atom') {
        const rows = atomRows(tv, atom());
        return `${rows[1]![0]}: ${rows[1]![1]} → ${rows[1]![2]}`;
      }
      if (m === 'besetzung') {
        const q = levelPercents(band());
        return `${de ? 'oben − unten' : 'upper − lower'} = ${fmt.fixed(q.inversion, 1)} %`;
      }
      if (m === 'resonator') {
        const s = cavity();
        const n = lasingModes(s.gain, s.R, s.L).length;
        return `${de ? 'Schwelle' : 'threshold'} ${fmt.fixed(thresholdGain(s.R) * 100, 2)} %; I = ${fmt.fixed(steadyIntensity(s.gain, s.R), 2)}; ${de ? 'Moden' : 'modes'} ${n}`;
      }
      if (m === 'licht') {
        const s = light();
        const d = spotDiameter(s.source, s.D, s.d0);
        return `${de ? 'Kohärenzlänge' : 'coherence length'} ${lengthText(tv, coherenceLength(s.source))}; ${de ? 'Fleck' : 'spot'} ${d === null ? (de ? 'alle Richtungen' : 'all directions') : lengthText(tv, d)}`;
      }
      if (m === 'anwendung') {
        const s = use();
        if (s.use === 'cut') return `I = ${fmt.num(powerDensity(s.P, s.spot) / 1e10, 2)}·10¹⁰ W/m²`;
        if (s.use === 'scan') return null;
        const t = echoTime(s.use === 'moon' ? MOON_M : s.d);
        return s.use === 'moon' ? `t = ${fmt.fixed(t, 2)} s` : `t = ${fmt.fixed(t * 1e9, 1)} ns`;
      }
      if (m === 'sicherheit') return `${de ? 'Klasse' : 'class'} ${classOf(safety().mW)}`;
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
      if (kind === 'pr') ctx.set({ pr: a as (typeof p)['pr'] });
      else if (kind === 'sys') ctx.set({ sys: a as (typeof p)['sys'] });
      else if (kind === 'gr') ctx.set({ gr: a as (typeof p)['gr'] });
      else if (kind === 'src') ctx.set({ src: a as (typeof p)['src'] });
      else if (kind === 'use') ctx.set({ use: a as (typeof p)['use'] });
      else if (kind === 'pw') ctx.set({ pw: a as (typeof p)['pw'] });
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
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (fresh || changed.has('mode') || changed.has('pr') || changed.has('tr') || changed.has('ph') || changed.has('tn')) atomPhase = ctx.clock.playing && !fresh ? 0 : ATOM_REST;
        if (fresh || changed.has('mode') || changed.has('g') || changed.has('R') || changed.has('gr')) trip = -1;
        if (fresh || changed.has('mode') || changed.has('use')) usePhase = USE_REST;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= MAX_TASK ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'again') {
          if (processOf(p.pr) === 'spon') ctx.set({ tn: (Math.round(bounded(p.tn, 1, 999, 1)) % 999) + 1 });
          if (!prefersReducedMotion()) {
            atomPhase = 0;
            ctx.clock.play();
          }
          ctx.announce(message());
        } else if (id === 'start') {
          if (prefersReducedMotion()) trip = -1;
          else {
            trip = 0;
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
        flow = (flow + step * 0.5) % 1;
        waveTime = (waveTime + step * 0.6) % 1;
        if (m === 'atom') atomPhase = (atomPhase + step / 3.2) % 1;
        if (m === 'anwendung') usePhase = (usePhase + step / 4) % 1;
        if (m === 'resonator' && trip >= 0) {
          const total = tripCount(cavity());
          trip += Math.max(1, Math.round((step / BUILD_SECONDS) * total));
          if (trip >= total) trip = -1;
        }
        ctx.requestRender();
      },
      resetTime() {
        atomPhase = ATOM_REST;
        usePhase = USE_REST;
        flow = 0.3;
        waveTime = 0;
        trip = -1;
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
        if (m === 'atom') drawAtomView(v, r, atom(), atomPhase);
        else if (m === 'besetzung') drawBand(v, r, band(), flow);
        else if (m === 'resonator') drawCavity(v, r, cavity(), trip < 0 ? Number.MAX_SAFE_INTEGER : trip, flow);
        else if (m === 'licht') drawLight(v, r, light(), waveTime);
        else if (m === 'anwendung') drawUse(v, r, use(), usePhase);
        else if (m === 'sicherheit') drawSafety(v, r, safety());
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
