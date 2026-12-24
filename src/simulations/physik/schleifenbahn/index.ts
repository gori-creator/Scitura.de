import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import {
  configurations,
  elongation,
  lonRate,
  planetById,
  retrograde,
  shape,
  shownRetro,
  synodic,
  venusPhase,
  windowOf,
  PLANETS,
  SHOWN,
  T_MAX,
  T_MIN,
  FLAT,
  type ConfigId,
  type Weltbild,
} from './model';
import { PRESETS } from './presets';
import { drawHimmel, himmelMessage, shapeText } from './scene-himmel';
import { drawQuiz, showSolution } from './scene-quiz';
import { drawSonne, sonneMessage, type SkyState } from './scene-sonne';
import { drawStell, stellMessage } from './scene-stell';
import { drawVenus, venusMessage, type VenusState } from './scene-venus';
import { drawWelt, modelDirections, weltMessage, type WeltState, type WeltView } from './scene-welt';
import { drawZeit, zeitMessage } from './scene-zeit';
import { STRINGS } from './strings';
import { checkTask, makeTask, taskNumber, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'sonne' | 'himmel' | 'zeit' | 'welt' | 'stell' | 'venus' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const timed = (v: Values) => !is('ueben')(v);
const withPlanet = is('sonne', 'himmel', 'zeit', 'welt', 'stell');

/**
 * Schleifenbahnen der Planeten: Draufsicht mit Sichtlinien, Weg vor den Sternen, Länge über der
 * Zeit, geozentrisches und heliozentrisches Modell, Stellungen, Venusphasen und Aufgaben.
 */
export default defineSimulation({
  id: 'schleifenbahn',
  animated: true,
  animatedIf: timed,
  layout: { aspect: 1.3, aspectNarrow: 0.62, aspectPhone: 0.54 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'sonne', label: L('Von oben', 'From above') },
        { value: 'himmel', label: L('Weg am Himmel', 'Path in the sky') },
        { value: 'zeit', label: L('Länge über der Zeit', 'Longitude over time') },
        { value: 'welt', label: L('Zwei Weltbilder', 'Two world views') },
        { value: 'stell', label: L('Stellungen', 'Configurations') },
        { value: 'venus', label: L('Venusphasen', 'Phases of Venus') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'sonne',
    },
    {
      key: 'pl',
      type: 'choice',
      label: L('Planet', 'Planet'),
      options: [
        { value: 'merkur', label: L('Merkur', 'Mercury') },
        { value: 'venus', label: L('Venus', 'Venus') },
        { value: 'mars', label: L('Mars', 'Mars') },
        { value: 'jupiter', label: L('Jupiter', 'Jupiter') },
        { value: 'saturn', label: L('Saturn', 'Saturn') },
      ],
      default: 'mars',
      visibleIf: withPlanet,
    },
    { key: 't', type: 'number', label: L('Zeit t (0 = Überholen)', 'Time t (0 = overtaking)'), min: T_MIN, max: T_MAX, step: 1, default: -60, unit: 'd', visibleIf: timed },
    { key: 'u', type: 'number', label: L('Lage zum Knoten u₀', 'Position relative to node u₀'), min: 0, max: 355, step: 5, default: 90, unit: '°', visibleIf: is('himmel') },
    { key: 'nf', type: 'number', label: L('Bahnneigung (1 = wirklich)', 'Inclination (1 = real)'), min: 0, max: 4, step: 0.5, default: 1, unit: '×', visibleIf: is('himmel') },
    { key: 'sl', type: 'boolean', label: L('Nummerierte Sichtlinien', 'Numbered sight lines'), default: true, visibleIf: is('sonne') },
    { key: 'wb', type: 'choice', label: L('Modell zeigen', 'Show model'), options: [{ value: 'beide', label: L('beide', 'both') }, { value: 'geo', label: L('geozentrisch', 'geocentric') }, { value: 'helio', label: L('heliozentrisch', 'heliocentric') }], default: 'beide', visibleIf: is('welt') },
    { key: 'bahn', type: 'boolean', label: L('Weg des Planeten um die Erde', 'Path of the planet around Earth'), default: true, visibleIf: is('welt') },
    { key: 'vm', type: 'choice', label: L('Modell', 'Model'), options: [{ value: 'kopernikus', label: L('Sonne in der Mitte', 'Sun at centre') }, { value: 'ptolemaeus', label: L('Ptolemäus', 'Ptolemy') }], default: 'kopernikus', visibleIf: is('venus') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('sonne')(v)
      ? L('Schiebe die Zeit und beobachte die gestrichelte Sichtlinie. Wann dreht sie zurück?', 'Move the time and watch the dashed line of sight. When does it swing back?')
      : is('himmel')(v)
        ? L('Sag voraus: Schleife oder S-Bogen? Dann ändere die Lage zum Knoten.', 'Predict: loop or S shape? Then change the position relative to the node.')
        : is('zeit')(v)
          ? L('Vergleiche Mars, Jupiter und Saturn: Wer läuft länger zurück, wer weiter? Tippe ins Diagramm, um eine Zeit zu wählen.', 'Compare Mars, Jupiter and Saturn: which runs back longer, which farther? Tap a chart to pick a time.')
          : is('welt')(v)
            ? L('Zeigen beide Modelle den Planeten in derselben Richtung?', 'Do both models show the planet in the same direction?')
            : is('stell')(v)
              ? L('Tippe eine Stellung an oder ins Diagramm. Wann ist der Planet am besten zu sehen?', 'Tap a position or the chart. When is the planet best seen?')
              : is('venus')(v)
                ? L('Wechsle zum ptolemäischen Modell: Welche Gestalten fehlen dort?', 'Switch to the Ptolemaic model: which shapes are missing there?')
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
    const score = { right: 0, total: 0, streak: 0 };
    /** Laufende Zeit beim Abspielen (feiner als der Regler). */
    let playT = Number(p.t);

    const veiled = () => ctx.isHidden('res');
    const planet = () => planetById(String(p.pl));

    const sky = (): SkyState => ({
      planet: planet(),
      t: Number(p.t),
      orient: mode() === 'himmel' ? { u0: Number(p.u), nf: Number(p.nf) } : FLAT,
      hidden: veiled(),
    });
    const welt = (): WeltState => ({ ...sky(), view: p.wb as WeltView, trail: Boolean(p.bahn) });
    const venus = (): VenusState => ({ t: Number(p.t), model: p.vm as Weltbild, hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'sonne') return sonneMessage(tv, sky()).text;
      if (m === 'himmel') return himmelMessage(tv, sky()).text;
      if (m === 'zeit') return zeitMessage(tv, sky()).text;
      if (m === 'welt') return weltMessage(tv, welt()).text;
      if (m === 'stell') return stellMessage(tv, sky()).text;
      if (m === 'venus') return venusMessage(tv, venus()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }

    function result(): string | null {
      const m = mode();
      const f = ctx.fmt;
      const s = sky();
      if (m === 'sonne') return `${f.fixed(lonRate(s.planet, s.t, FLAT), 3)} °/d`;
      if (m === 'himmel') return shapeText(tv, shape(s.planet, s.orient));
      if (m === 'zeit') return `${f.fixed(shownRetro(s.planet, FLAT).days, 1)} d`;
      if (m === 'welt') return `Δλ = ${f.fixed(modelDirections(s.planet, s.t).helio, 2)}°`;
      if (m === 'stell') return `${f.fixed(elongation(s.planet, s.t, FLAT), 1)}°, S = ${f.fixed(synodic(s.planet), 1)} d`;
      if (m === 'venus') {
        const ph = venusPhase(Number(p.t), p.vm as Weltbild);
        return `${f.fixed(ph.lit * 100, 0)} %, ${f.fixed(ph.size, 1)}″`;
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
    let pointer = { x: 0, y: 0 };
    const clampT = (t: number) => Math.max(T_MIN, Math.min(T_MAX, Math.round(t)));
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split(/[-:](.*)/);
      if (kind === 'opt') ctx.set({ qa: a });
      else if (ctx.locked) return;
      else if (kind === 'pl') {
        if (SHOWN.includes(a as (typeof SHOWN)[number])) ctx.set({ pl: a as 'mars' });
      } else if (kind === 'sh') ctx.set(a === 'flach' ? { nf: 0 } : { u: a === 'knoten' ? 0 : 90, nf: 1 });
      else if (kind === 'wb') ctx.set({ wb: a as 'beide' });
      else if (kind === 'vm') ctx.set({ vm: a as 'kopernikus' });
      else if (kind === 'cf') {
        const c = configurations(planet()).find((x) => x.id === (a as ConfigId));
        if (c) ctx.set({ t: clampT(c.tau) });
      } else if (kind === 'time' || kind === 'syn') {
        const [x0 = 0, w = 1, span = 100] = a.split(':').map(Number);
        const frac = Math.max(0, Math.min(1, (pointer.x - x0) / w));
        ctx.set({ t: clampT(kind === 'time' ? -span + 2 * span * frac : -span / 2 + span * frac) });
      }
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

    /** Zeitraum (± Tage) und Geschwindigkeit (Tage je Sekunde) beim Abspielen. */
    function playRange(): { half: number; speed: number } {
      const m = mode();
      if (m === 'venus') return { half: Math.floor(synodic(PLANETS.venus) / 2), speed: 30 };
      if (m === 'stell') {
        const half = Math.min(T_MAX, Math.floor(synodic(planet()) / 2));
        return { half, speed: half / 9 };
      }
      const half = windowOf(planet());
      return { half: m === 'sonne' ? Math.round(retrograde(planet()).end * 3) : half, speed: half / 7 };
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (changed.has('t') && (source !== 'sim' || Math.abs(playT - Number(p.t)) > 1)) playT = Number(p.t);
        if (fresh || (source === 'input' && changed.has('mode'))) ctx.clock.pause();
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
        }
        refresh();
      },
      tick(dt) {
        if (!timed(p) || prefersReducedMotion()) {
          ctx.clock.pause();
          return;
        }
        const { half, speed } = playRange();
        playT += Math.min(dt, 0.1) * speed;
        if (playT > half || playT < -half) playT = -half;
        ctx.set({ t: clampT(playT) });
      },
      resetTime() {
        playT = -playRange().half;
        ctx.set({ t: clampT(playT) });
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
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'sonne') drawSonne(v, r, sky(), Boolean(p.sl));
        else if (m === 'himmel') drawHimmel(v, r, sky());
        else if (m === 'zeit') drawZeit(v, r, sky());
        else if (m === 'welt') drawWelt(v, r, welt());
        else if (m === 'stell') drawStell(v, r, sky());
        else if (m === 'venus') drawVenus(v, r, venus());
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
