import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { PARTS, type Part } from './apparatus';
import { percents, type Lang, type View } from './common';
import { PRESETS } from './presets';
import { appOf, anwendungMessage, drawAnwendung, gasValues, modValues, obstacleData, type AnwendungState } from './scene-anwendung';
import { aufbauMessage, drawAufbau, partOf, type AufbauState } from './scene-aufbau';
import { countOf, COUNTS, drawPhotonen, photonData, photonMessage, sourceOf, type PhotonState } from './scene-photonen';
import { drawQuiz, showSolution } from './scene-quiz';
import { choiceOf, drawWahl, wahlData, wahlMessage, whenOf, type WahlState } from './scene-wahl';
import { drawWeg, wegMessage, wegValues, type WegState } from './scene-weg';
import { darstOf, drawWellen, wellenMessage, wellenValues, type WellenState } from './scene-wellen';
import { STRINGS } from './strings';
import { checkTask, makeTask, taskNumber, type Task, type Verdict } from './tasks';
import { outputs, percentParts, rad } from './model';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'aufbau' | 'wellen' | 'photonen' | 'weg' | 'wahl' | 'anwendung' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const app = (id: string) => (v: Values) => is('anwendung')(v) && v.app === id;
const counting = (v: Values) => is('photonen', 'wahl')(v) || app('obst')(v);
/** Sekunden, bis alle Photonen gezählt sind. */
const RUN_TIME = 6;

/**
 * Mach-Zehnder-Interferometer: Aufbau, Wellen und Phase, einzelne Photonen, Welcher-Weg-Information
 * mit Radierer, verzögerte Wahl, Anwendungen und Aufgaben.
 */
export default defineSimulation({
  id: 'mach-zehnder',
  animated: true,
  animatedIf: (v) => is('aufbau', 'photonen', 'wahl')(v) || (is('wellen')(v) && v.dar === 'welle') || app('mod')(v) || app('obst')(v),
  layout: { aspect: 1.3, aspectNarrow: 0.62, aspectPhone: 0.52 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'aufbau', label: L('Aufbau', 'Setup') },
        { value: 'wellen', label: L('Wellen und Phase', 'Waves and phase') },
        { value: 'photonen', label: L('Einzelne Photonen', 'Single photons') },
        { value: 'weg', label: L('Welcher Weg?', 'Which path?') },
        { value: 'wahl', label: L('Verzögerte Wahl', 'Delayed choice') },
        { value: 'anwendung', label: L('Anwendungen', 'Applications') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'aufbau',
    },
    { key: 'ph', type: 'number', label: L('Phasenverschiebung Δφ', 'Phase shift Δφ'), min: 0, max: 360, step: 5, default: 0, unit: '°', visibleIf: is('aufbau', 'photonen', 'weg', 'wahl') },
    { key: 'bt', type: 'choice', label: L('Bauteil', 'Component'), options: PARTS.map((part) => ({ value: part, label: L(STRINGS.de[`chip_${part}`], STRINGS.en[`chip_${part}`]) })), default: 'bs1', visibleIf: is('aufbau') },
    {
      key: 'dar',
      type: 'choice',
      label: L('Darstellung', 'Representation'),
      options: [
        { value: 'welle', label: L('Wellen', 'Waves') },
        { value: 'zeiger', label: L('Zeiger', 'Phasors') },
        { value: 'matrix', label: L('Matrizen (Oberstufe)', 'Matrices (advanced)') },
      ],
      default: 'welle',
      visibleIf: is('wellen'),
    },
    { key: 'ds', type: 'number', label: L('Umweg Δs', 'Extra path Δs'), min: 0, max: 1400, step: 0.25, default: 158.25, unit: 'nm', visibleIf: is('wellen') },
    { key: 'gd', type: 'number', label: L('Dicke des Glasplättchens d', 'Glass plate thickness d'), min: 0, max: 3, step: 0.001, default: 0, unit: 'µm', help: L('Brechzahl 1,5', 'refractive index 1.5'), visibleIf: is('wellen') },
    { key: 'lam', type: 'number', label: L('Wellenlänge λ', 'Wavelength λ'), min: 400, max: 700, step: 1, default: 633, unit: 'nm', visibleIf: is('wellen') },
    {
      key: 'src',
      type: 'choice',
      label: L('Lichtquelle', 'Light source'),
      options: [
        { value: 'one', label: L('Einzelne Photonen', 'Single photons') },
        { value: 'weak', label: L('Stark abgeschwächter Laser', 'Strongly attenuated laser') },
      ],
      default: 'one',
      visibleIf: is('photonen'),
    },
    { key: 'mu', type: 'number', label: L('Mittlere Photonenzahl μ je Fenster', 'Mean photon number μ per window'), min: 0.05, max: 1, step: 0.05, default: 0.2, visibleIf: (v) => is('photonen')(v) && v.src === 'weak' },
    { key: 'th', type: 'number', label: L('Polarisation oben gedreht um θ', 'Upper polarisation rotated by θ'), min: 0, max: 90, step: 1, default: 90, unit: '°', visibleIf: is('weg') },
    { key: 'flt', type: 'boolean', label: L('Filter hinter dem zweiten Strahlteiler (Radierer)', 'Filter after the second splitter (eraser)'), default: false, visibleIf: is('weg') },
    { key: 'be', type: 'number', label: L('Winkel des Filters β', 'Filter angle β'), min: 0, max: 180, step: 5, default: 45, unit: '°', visibleIf: (v) => is('weg')(v) && v.flt === true },
    {
      key: 'wm',
      type: 'choice',
      label: L('Zweiter Strahlteiler', 'Second beam splitter'),
      options: [
        { value: 'in', label: L('eingesetzt', 'in place') },
        { value: 'out', label: L('entfernt', 'removed') },
        { value: 'random', label: L('zufällig pro Photon', 'random per photon') },
      ],
      default: 'in',
      visibleIf: is('wahl'),
    },
    {
      key: 'tz',
      type: 'choice',
      label: L('Zeitpunkt der Wahl', 'Time of choice'),
      options: [
        { value: 'early', label: L('vor dem ersten Teiler', 'before the first splitter') },
        { value: 'flight', label: L('während des Flugs', 'during the flight') },
        { value: 'late', label: L('kurz vor dem zweiten Teiler', 'just before the second splitter') },
      ],
      default: 'late',
      visibleIf: is('wahl'),
    },
    {
      key: 'app',
      type: 'choice',
      label: L('Anwendung', 'Application'),
      options: [
        { value: 'gas', label: L('Gaszelle', 'Gas cell') },
        { value: 'mod', label: L('Lichtmodulator', 'Light modulator') },
        { value: 'obst', label: L('Hindernis finden', 'Find an obstacle') },
      ],
      default: 'gas',
      visibleIf: is('anwendung'),
    },
    { key: 'pr', type: 'number', label: L('Druck in der Zelle', 'Pressure in the cell'), min: 0, max: 1013, step: 1, default: 100, unit: 'hPa', visibleIf: app('gas') },
    { key: 'cl', type: 'number', label: L('Länge der Zelle ℓ', 'Cell length ℓ'), min: 1, max: 20, step: 0.5, default: 10, unit: 'cm', visibleIf: app('gas') },
    { key: 'uv', type: 'number', label: L('Spannung am Modulator U', 'Modulator voltage U'), min: 0, max: 8, step: 0.1, default: 2, unit: 'V', visibleIf: app('mod') },
    { key: 'ob', type: 'boolean', label: L('Hindernis im oberen Weg', 'Obstacle in the upper path'), default: true, visibleIf: app('obst') },
    { key: 'np', type: 'choice', label: L('Photonen', 'Photons'), options: COUNTS.map((c) => ({ value: String(c), label: c === 0 ? L('keine', 'none') : L(String(c), String(c)) })), default: '0', visibleIf: counting },
    { key: 'sn', type: 'number', label: L('Zufallsnummer', 'Random number'), min: 1, max: 99, step: 1, default: 1, help: L('Gleiche Nummer, gleiche Ergebnisse.', 'Same number, same results.'), visibleIf: counting },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'again', label: L('Neue Photonen', 'New photons'), primary: true, visibleIf: counting },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('aufbau')(v)
      ? L('Tippe ein Bauteil an. Wie verteilt sich das Licht, wenn du Δφ änderst?', 'Tap a component. How does the light split when you change Δφ?')
      : is('wellen')(v)
        ? L('Sag voraus, welcher Ausgang bei halber Wellenlänge Umweg hell ist.', 'Predict which output is bright for half a wavelength of extra path.')
        : is('photonen')(v)
          ? L('Schätze erst, dann sende Photonen. Klicken je beide Detektoren zugleich?', 'Estimate first, then send photons. Do both detectors ever click at once?')
          : is('weg')(v)
            ? L('Drehe θ: Was wird aus den Streifen? Dann setze das Filter ein.', 'Turn θ: what happens to the fringes? Then add the filter.')
            : is('wahl')(v)
              ? L('Ändert der Zeitpunkt der Wahl das Ergebnis?', 'Does the time of the choice change the result?')
              : is('anwendung')(v)
                ? L('Wo steckt das Interferometer in der Technik?', 'Where is the interferometer used in technology?')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 620);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    /** Sekunden seit Beginn der Animation (0 = steht still). */
    let time = 0;
    /** Zahl der gezeigten Photonen beim Abspielen. */
    let shown = Number.POSITIVE_INFINITY;
    let runT = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const phase = () => Number(p.ph);
    const count = () => countOf(p.np);

    const aufbau = (): AufbauState => ({ phase: phase(), part: partOf(p.bt), hidden: veiled() });
    const wellen = (): WellenState => ({ darst: darstOf(p.dar), ds: Number(p.ds), gd: Number(p.gd), lam: Number(p.lam), hidden: veiled() });
    const photonen = (): PhotonState => ({ source: sourceOf(p.src), mu: Number(p.mu), phase: phase(), count: count(), seed: Number(p.sn), shown, hidden: veiled() });
    const weg = (): WegState => ({ theta: Number(p.th), filter: Boolean(p.flt), beta: Number(p.be), phase: phase(), hidden: veiled() });
    const wahl = (): WahlState => ({ choice: choiceOf(p.wm), when: whenOf(p.tz), phase: phase(), count: count(), seed: Number(p.sn), shown, hidden: veiled() });
    const anwendung = (): AnwendungState => ({
      app: appOf(p.app),
      pressure: Number(p.pr),
      length: Number(p.cl),
      volt: Number(p.uv),
      obstacle: Boolean(p.ob),
      count: count(),
      seed: Number(p.sn),
      shown,
      hidden: veiled(),
    });

    function message(): string {
      const m = mode();
      if (m === 'aufbau') return aufbauMessage(tv, aufbau()).text;
      if (m === 'wellen') return wellenMessage(tv, wellen()).text;
      if (m === 'photonen') return photonMessage(tv, photonen()).text;
      if (m === 'weg') return wegMessage(tv, weg()).text;
      if (m === 'wahl') return wahlMessage(tv, wahl()).text;
      if (m === 'anwendung') return anwendungMessage(tv, anwendung()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }

    const pair = (shares: readonly number[]): string => {
      const [a, b] = percents(tv, shares);
      return `D1 ${a}, D2 ${b}`;
    };

    function result(): string | null {
      const m = mode();
      const f = ctx.fmt;
      if (m === 'aufbau') {
        const o = outputs(rad(phase()));
        return pair([o.d1, o.d2]);
      }
      if (m === 'wellen') {
        const x = wellenValues(wellen());
        return pair([x.d1, x.d2]);
      }
      if (m === 'photonen') {
        const d = photonData(photonen());
        return d.n ? `D1 ${f.num(d.only1 + d.both, 0)}, D2 ${f.num(d.only2 + d.both, 0)}` : pair([d.o.p1, 1 - d.o.p1]);
      }
      if (m === 'weg') {
        const x = wegValues(weg());
        const [a = 0, b = 0, c = 0] = percentParts([x.d1, x.d2, x.absorbed]);
        const base = `D1 ${f.fixed(a, 1)} %, D2 ${f.fixed(b, 1)} %`;
        return `${base}${p.flt ? `, Filter ${f.fixed(c, 1)} %` : ''}; V = ${f.fixed(x.sq.v, 3)}, D = ${f.fixed(x.sq.d, 3)}`;
      }
      if (m === 'wahl') {
        const d = wahlData(wahl());
        return d.n ? `D1 ${f.num(d.counts[0] + d.counts[2], 0)}, D2 ${f.num(d.counts[1] + d.counts[3], 0)}` : null;
      }
      if (m === 'anwendung') {
        const s = anwendung();
        if (s.app === 'gas') {
          const g = gasValues(s);
          return `N = ${f.fixed(g.fringes, 2)}, ${pair([g.d1, 1 - g.d1])}`;
        }
        if (s.app === 'mod') {
          const x = modValues(s.volt);
          return pair([x.d1, 1 - x.d1]);
        }
        const d = obstacleData(s);
        return d.n ? `D1 ${f.num(d.d1, 0)}, D2 ${f.num(d.d2, 0)}, ${tr('rLost')} ${f.num(d.lost, 0)}` : null;
      }
      return null;
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      time = 0;
      runT = 0;
      shown = Number.POSITIVE_INFINITY;
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const at = id.indexOf('-');
      const kind = id.slice(0, at);
      const a = id.slice(at + 1);
      if (kind === 'opt') ctx.set({ qa: a });
      else if (ctx.locked) return;
      else if (kind === 'part') ctx.set({ bt: a as Part });
      else if (kind === 'dar') ctx.set({ dar: darstOf(a) });
      else if (kind === 'np') ctx.set({ np: String(countOf(a)) });
      else if (kind === 'wm') ctx.set({ wm: choiceOf(a) });
      else if (kind === 'tz') ctx.set({ tz: whenOf(a) });
      else if (kind === 'app') ctx.set({ app: appOf(a) });
      // Umschalten beginnt die Zählung neu
      if (kind !== 'opt' && kind !== 'part') halt();
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    let pointer = { x: 0, y: 0 };
    new TapTarget(surface, {
      hit: (px, py) => {
        pointer = { x: px, y: py };
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (pointer.x >= r.x && pointer.x <= r.x + r.w && pointer.y >= r.y && pointer.y <= r.y + r.h) return hits[i]!.id;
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
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || (source === 'input' && ['mode', 'np', 'sn', 'src', 'wm', 'app', 'ob'].some((k) => changed.has(k)))) halt();
        if (fresh || changed.has('qn')) {
          task = makeTask(taskNumber(p.qn));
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
        } else if (id === 'again') {
          halt();
          ctx.set({ sn: (Number(p.sn) % 99) + 1, np: count() === 0 ? '100' : String(p.np) });
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Die laufenden Photonen würden die Lösung zeigen
        if (veiled() || mode() === 'ueben' || mode() === 'weg') {
          ctx.clock.pause();
          return;
        }
        if (prefersReducedMotion()) {
          halt();
          refresh();
          return;
        }
        const step = Math.min(dt, 0.2);
        time += step;
        const m = mode();
        const counts = m === 'photonen' || m === 'wahl' || (m === 'anwendung' && p.app === 'obst');
        if (counts) {
          const n = count();
          if (!n) {
            ctx.set({ np: '100' });
            return;
          }
          runT += step;
          shown = Math.min(n, Math.max(0, Math.floor(Math.pow(n + 1, Math.min(1, runT / RUN_TIME)) - 1)));
          if (runT >= RUN_TIME) shown = n;
          refresh();
          return;
        }
        ctx.requestRender();
      },
      resetTime() {
        halt();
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
        if (m === 'aufbau') drawAufbau(v, r, aufbau());
        else if (m === 'wellen') drawWellen(v, r, wellen());
        else if (m === 'photonen') drawPhotonen(v, r, photonen());
        else if (m === 'weg') drawWeg(v, r, weg());
        else if (m === 'wahl') drawWahl(v, r, wahl());
        else if (m === 'anwendung') drawAnwendung(v, r, anwendung());
        else drawQuiz(v, r, { n: taskNumber(p.qn), task, answer: String(p.qa), verdict, tries, score });
        // Alle Knöpfe im Bild sind auch über die Tastatur erreichbar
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
