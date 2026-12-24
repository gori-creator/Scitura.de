import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { L, type Base, type Lang, type View } from './common';
import { INTERVALS, N_STEPS, trialsUntilHit } from './model';
import { PRESETS } from './presets';
import { countMessage, countResult, drawCount, SIT, SITUATIONS, type CountState, type SitId } from './scene-count';
import { chooseMessage, chooseResult, drawChoose, type ChooseState } from './scene-choose';
import { drawExpScene, expMessage, expResult, type ExpState, type ExpView } from './scene-exp';
import { drawGeo, geoMessage, geoResult, type GeoState } from './scene-geo';
import { drawLimit, limitMessage, limitResult, type LimitState } from './scene-limit';
import { drawQuiz } from './scene-quiz';
import { drawUrnScene, urnMessage, urnResult, type UrnState } from './scene-urn';
import { SITUATION_LIST } from './situations';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const MODES = ['beob', 'grenz', 'urne', 'treffer', 'warte', 'wahl', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;
const is =
  (mode: Mode, extra: (v: Values) => boolean = () => true) =>
  (v: Values) =>
    v.mode === mode && extra(v);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, visibleIf: (v: Values) => boolean, unit?: string) => ({ key, type: 'number' as const, label, min, max, step, default: def, unit, visibleIf });
const choice = <K extends string, V extends string>(key: K, label: { de: string; en: string }, options: readonly (readonly [V, string, string])[], def: V, visibleIf: (v: Values) => boolean) => ({
  key,
  type: 'choice' as const,
  label,
  options: options.map(([value, de, en]) => ({ value, label: L(de, en) })),
  default: def,
  visibleIf,
});

/** Zufallsgrößen mit festem Startwert gibt es in diesen Ansichten. */
const random = (v: Values) => v.mode === 'beob' || v.mode === 'urne' || v.mode === 'treffer' || (v.mode === 'warte' && v.wa === 'halb');

/** Beim Abspielen bewegte Größe: Schlüssel, Grenzen und Schritt. */
export function moving(v: Values): { key: 'st' | 'gn' | 'ud' | 'tr' | 'wt' | 'ws'; min: number; max: number; step: number } | null {
  switch (v.mode as Mode) {
    case 'beob':
      return { key: 'st', min: 0, max: INTERVALS.length - 1, step: 1 };
    case 'grenz':
      return { key: 'gn', min: 0, max: N_STEPS.length - 1, step: 1 };
    case 'urne':
      return { key: 'ud', min: 0, max: Math.min(v.uz as number, v.un as number), step: 1 };
    case 'treffer':
      return { key: 'tr', min: 0, max: trialsUntilHit(v.tp as number, v.sd as number).length, step: 1 };
    case 'warte':
      return v.wa === 'alter' ? { key: 'ws', min: 0, max: 8, step: 0.5 } : { key: 'wt', min: 0, max: 8, step: 0.5 };
    default:
      return null;
  }
}

/**
 * Weitere Verteilungen: Poisson (Zählen und Grenzfall), hypergeometrisch,
 * geometrisch, exponentiell, Entscheidungshilfe und Übungsaufgaben.
 */
export default defineSimulation({
  id: 'verteilungen',
  layout: { aspect: 1.34, aspectNarrow: 0.62, aspectPhone: 0.61 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'wahl',
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'beob', label: L('Zählen', 'Counting') },
        { value: 'grenz', label: L('Grenzfall', 'Limit') },
        { value: 'urne', label: L('Urne', 'Urn') },
        { value: 'treffer', label: L('Erster Treffer', 'First hit') },
        { value: 'warte', label: L('Wartezeit', 'Waiting time') },
        { value: 'wahl', label: L('Welche passt?', 'Which fits?') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'beob',
    },
    // Zählen
    choice('sit', L('Was wird gezählt?', 'What is counted?'), SITUATIONS.map((id) => [id, SIT[id].name.de, SIT[id].name.en] as const), 'anruf', is('beob')),
    num('lam', L('Mittelwert λ je Abschnitt', 'Mean λ per section'), 0.2, 12, 0.1, 3, is('beob')),
    num('st', L('Beobachtete Abschnitte (Stufe)', 'Sections observed (level)'), 0, INTERVALS.length - 1, 1, 7, is('beob')),
    num('bk', L('Anzahl k', 'Number k'), 0, 30, 1, 3, is('beob')),
    // Grenzfall
    num('gl', L('λ = n · p', 'λ = n · p'), 0.5, 10, 0.5, 3, is('grenz')),
    num('gn', L('n (Stufe)', 'n (level)'), 0, N_STEPS.length - 1, 1, 2, is('grenz')),
    num('gk', L('Anzahl k', 'Number k'), 0, 30, 1, 3, is('grenz')),
    // Urne
    num('un', L('Kugeln in der Urne N', 'Balls in the urn N'), 5, 100, 1, 49, is('urne')),
    num('um', L('davon Treffer M', 'of which hits M'), 1, 100, 1, 6, is('urne')),
    num('uz', L('gezogen n', 'drawn n'), 1, 30, 1, 6, is('urne')),
    num('uk', L('Treffer k', 'Hits k'), 0, 30, 1, 3, is('urne')),
    { key: 'uv', type: 'boolean', label: L('mit Zurücklegen vergleichen', 'compare with replacement'), default: true, visibleIf: is('urne') },
    num('ud', L('Vorführung: gezogene Kugeln', 'Demonstration: balls drawn'), 0, 30, 1, 30, is('urne')),
    // Erster Treffer
    num('tp', L('Trefferwahrscheinlichkeit p', 'Success probability p'), 0.05, 0.9, 0.01, 0.17, is('treffer')),
    num('tk', L('Anzahl k', 'Number k'), 0, 30, 1, 3, is('treffer')),
    num('tm', L('Schon Fehlversuche m', 'Misses so far m'), 0, 30, 1, 10, is('treffer')),
    choice('tz', L('Zählweise', 'Counting'), [['versuch', 'Nummer des Treffers (ab 1)', 'number of the hit (from 1)'], ['fehl', 'Fehlversuche davor (ab 0)', 'misses before (from 0)']] as const, 'versuch', is('treffer')),
    num('tr', L('Vorführung: gezeigte Versuche', 'Demonstration: trials shown'), 0, 200, 1, 200, is('treffer')),
    // Wartezeit
    choice('wa', L('Fragestellung', 'Question'), [['flaeche', 'Fläche bis t', 'area up to t'], ['punkt', 'genau t?', 'exactly t?'], ['alter', 'schon gewartet', 'already waited'], ['halb', 'Halbwertszeit', 'half-life']] as const, 'flaeche', is('warte')),
    num('rt', L('Rate λ (je Stunde)', 'Rate λ (per hour)'), 0.1, 3, 0.05, 0.5, is('warte')),
    num('wt', L('Zeit t', 'Time t'), 0, 12, 0.1, 2, is('warte'), 'h'),
    num('ws', L('Schon gewartet s', 'Already waited s'), 0, 10, 0.5, 3, is('warte', (v) => v.wa === 'alter'), 'h'),
    num('wd', L('Breite des Streifens', 'Width of the strip'), 0.05, 2, 0.05, 0.5, is('warte', (v) => v.wa === 'punkt'), 'h'),
    // Welche passt?
    num('wf', L('Situation Nr.', 'Situation no.'), 1, SITUATION_LIST.length, 1, 1, is('wahl')),
    choice('wg', L('Deine Antwort', 'Your answer'), [['0', 'noch keine', 'none yet'], ['1', 'Binomial', 'binomial'], ['2', 'Poisson', 'Poisson'], ['3', 'hypergeometrisch', 'hypergeometric'], ['4', 'geometrisch', 'geometric'], ['5', 'exponentiell', 'exponential']] as const, '0', is('wahl')),
    { key: 'wr', type: 'boolean', label: L('Entscheidungsweg zeigen', 'Show decision path'), default: false, visibleIf: is('wahl') },
    // Zufall
    num('sd', L('Zufallslauf Nr.', 'Random run no.'), 1, 99, 1, 1, random),
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, MAX_TASK, 1, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'more', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'wahl' },
    { id: 'restart', label: L('Von vorn', 'Start over'), visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'wahl' },
    { id: 'roll', label: L('Neuer Zufallslauf', 'New random run'), visibleIf: random },
    { id: 'reveal', label: L('Weg zeigen', 'Show path'), primary: true, visibleIf: is('wahl') },
    { id: 'wnext', label: L('Nächste Situation', 'Next situation'), visibleIf: is('wahl') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      beob: L('Spiele ab: Mit mehr Abschnitten nähern sich die Säulen den Punkten.', 'Press play: with more sections the bars approach the markers.'),
      grenz: L('Erhöhe n bei festem λ. Wann sind die Unterschiede kleiner als 1 Prozentpunkt?', 'Increase n with λ fixed. When are the differences below 1 percentage point?'),
      urne: L('Ziehe ohne Zurücklegen. Verändere N bei gleichem Anteil M/N.', 'Draw without replacement. Change N keeping the share M/N.'),
      treffer: L('Lass würfeln. Ändert sich die Chance nach vielen Fehlversuchen?', 'Roll. Does the chance change after many misses?'),
      warte: L('Ziehe t. Die Wahrscheinlichkeit ist die Fläche, nicht die Höhe der Kurve.', 'Change t. The probability is the area, not the height of the curve.'),
      wahl: L('Tippe die Verteilung an, die zur Situation passt.', 'Tap the distribution that fits the situation.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.beob;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Modell und Grenzen', 'Model and limits') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasBeob'));
    surface.autoZoom(780, 582);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const say = (de: string, en: string) => (lang === 'en' ? en : de);

    let hits: { id: string; r: Rect; label: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let clockSteps = 0;

    const base = (): Base => ({ fmt: ctx.fmt, say, veiled: ctx.isHidden('res'), lang });
    const countS = (): CountState => ({ sit: p.sit as SitId, lam: p.lam, st: p.st, k: p.bk, seed: p.sd });
    const limitS = (): LimitState => ({ lam: p.gl, st: p.gn, k: p.gk });
    const urnS = (): UrnState => ({ N: p.un, M: p.um, n: p.uz, k: p.uk, compare: p.uv, drawn: p.ud, seed: p.sd });
    const geoS = (): GeoState => ({ p: p.tp, k: p.tk, m: p.tm, count: p.tz as 'versuch' | 'fehl', seed: p.sd, shown: p.tr });
    const expS = (): ExpState => ({ view: p.wa as ExpView, rate: p.rt, t: p.wt, s: p.ws, d: p.wd, seed: p.sd });
    const chooseS = (): ChooseState => ({ nr: p.wf, guess: Number(p.wg), show: p.wr });

    function message(): string {
      const b = base();
      switch (mode()) {
        case 'beob':
          return countMessage(b, countS()).text;
        case 'grenz':
          return limitMessage(b, limitS()).text;
        case 'urne':
          return urnMessage(b, urnS()).text;
        case 'treffer':
          return geoMessage(b, geoS()).text;
        case 'warte':
          return expMessage(b, expS()).text;
        case 'wahl':
          return chooseMessage(b, chooseS()).text;
        default:
          return say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`);
      }
    }

    /** Ergebniszeile je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const b = base();
      switch (mode()) {
        case 'beob':
          return countResult(b, countS());
        case 'grenz':
          return limitResult(b, limitS());
        case 'urne':
          return urnResult(b, urnS());
        case 'treffer':
          return geoResult(b, geoS());
        case 'warte':
          return expResult(b, expS());
        case 'wahl':
          return p.wr || Number(p.wg) === SITUATION_LIST[p.wf - 1]!.dist ? chooseResult(b, chooseS()) : null;
        default:
          return null;
      }
    }

    const cap = (m: string) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      // Beim Zählen kommt die Voraussetzung der gewählten Situation dazu
      ctx.readout('idea', m === 'beob' ? `${SIT[p.sit as SitId].note[lang]} ${ctx.t('iBeob')}` : ctx.t(`i${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }

    /** Die bewegte Größe um einen Schritt weiterschieben; false am Ende. */
    function advance(): boolean {
      const m = moving(p);
      if (!m) return false;
      const value = Math.min(p[m.key] as number, m.max);
      if (value >= m.max) return false;
      ctx.set({ [m.key]: Math.min(m.max, value + m.step) });
      return value + m.step < m.max;
    }
    function rewind(): void {
      const m = moving(p);
      if (m) ctx.set({ [m.key]: m.min });
    }

    function tap(id: string): void {
      const [key, value] = id.split(':') as [string, string];
      if (key === 'wg') ctx.set({ wg: value as typeof p.wg });
      else {
        ctx.set({ qa: value });
        verdict = null;
      }
      refresh();
      if (key === 'wg') ctx.announce(message());
    }
    const hitAt = (px: number, py: number): string | null => hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null;
    new TapTarget(surface, { hit: hitAt, onTap: tap });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const done = verdict === 'ok';
      verdict = res;
      if (res === 'invalid' || done) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(res === 'ok' ? say('Richtig!', 'Correct!') : say('Noch nicht richtig.', 'Not yet right.'));
    }

    ctx.clock.onChange((playing) => {
      if (!playing) return;
      clockSteps = 0;
      const m = moving(p);
      if (m && (p[m.key] as number) >= m.max) rewind();
      refresh();
    });

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (source === 'input' && changed.has('wf') && !changed.has('wg')) ctx.set({ wg: '0', wr: false });
        if (first || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      tick(dt) {
        if (!moving(p)) return;
        const still = prefersReducedMotion();
        clockSteps += dt;
        if (clockSteps < 0.7 && !still) return;
        clockSteps = 0;
        if (still) {
          const m = moving(p);
          if (m) ctx.set({ [m.key]: m.max });
          ctx.clock.pause();
        } else if (!advance()) ctx.clock.pause();
        refresh();
      },
      resetTime() {
        rewind();
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'wnext') {
          ctx.set({ wf: p.wf >= SITUATION_LIST.length ? 1 : p.wf + 1, wg: '0', wr: false });
        } else if (id === 'reveal') ctx.set({ wr: true });
        else if (id === 'roll') ctx.set({ sd: p.sd >= 99 ? 1 : p.sd + 1 });
        else if (id === 'more') advance();
        else if (id === 'restart') rewind();
        refresh();
        if (id !== 'check') ctx.announce(message());
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const narrow = surface.width < 560;
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          say,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: narrow,
          veiled: ctx.isHidden('res'),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'beob') drawCount(v, r, countS());
        else if (m === 'grenz') drawLimit(v, r, limitS());
        else if (m === 'urne') drawUrnScene(v, r, urnS());
        else if (m === 'treffer') drawGeo(v, r, geoS());
        else if (m === 'warte') drawExpScene(v, r, expS());
        else if (m === 'wahl') drawChoose(v, r, chooseS());
        else drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
        const keys: KeyTarget[] = hits.map((h) => ({ id: h.id, label: h.label, rect: h.r, activate: () => tap(h.id) }));
        const sig = keys.map((k) => `${k.id}:${k.label}:${Math.round(k.rect!.x)},${Math.round(k.rect!.y)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(keys);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
