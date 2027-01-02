import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { UNITS, L, type Lang, type View } from './common';
import { BODY_IDS, BOTH_IDS, B_LIST, EPS_LIST, GRENZE_IDS, HORN_B, INNER_IDS, type AppId, type BodyId, type BothId, type GrenzeId, type InnerId } from './model';
import { PRESETS } from './presets';
import { appLength, appMessage, appResult, BODY_NAMES, drawApp, type AppState } from './scene-app';
import { BOTH_NAMES, bothMessage, bothResult, drawBoth, type BothState } from './scene-both';
import { drawHorn, hornMessage, hornResult, type HornState } from './scene-horn';
import { drawLimit, FN_NAMES, limitMessage, limitResult, type LimitState } from './scene-limit';
import { drawPole, INNER_NAMES, poleMessage, poleResult, type PoleState } from './scene-pole';
import { drawPower, powerMessage, powerResult, type PowerState } from './scene-power';
import { drawQuiz } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';
import { plain } from '../../../sim-core/math-board';

const MODES = ['grenze', 'potenz', 'pol', 'beide', 'horn', 'anwendung', 'ueben'] as const;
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

/** Zeitlich bewegte Größe je Ansicht: Parameterschlüssel und letzter Index. */
function moving(v: Values): { key: 'gk' | 'pm' | 'pe' | 'ba' | 'hb' | 'aw' | 'ar' | 'at'; min: number; max: number; step: number } | null {
  switch (v.mode as Mode) {
    case 'grenze':
      return { key: 'gk', min: 0, max: B_LIST.length - 1, step: 1 };
    case 'potenz':
      return { key: 'pm', min: 1, max: 8, step: 1 };
    case 'pol':
      return { key: 'pe', min: 0, max: EPS_LIST.length - 1, step: 1 };
    case 'beide':
      return { key: 'ba', min: 0, max: 20, step: 1 };
    case 'horn':
      return { key: 'hb', min: 0, max: HORN_B.length - 1, step: 1 };
    case 'anwendung': {
      const app = v.ac as AppId;
      return { key: app === 'warte' ? 'aw' : app === 'flucht' ? 'ar' : 'at', min: 0, max: appLength(app) - 1, step: 1 };
    }
    default:
      return null;
  }
}

/**
 * Uneigentliche Integrale: offene Grenze, Potenzfunktionen, Polstellen, beide
 * Seiten offen, Gabriels Horn, Anwendungen und Übungsaufgaben.
 */
export default defineSimulation({
  id: 'uneigentliche-integrale',
  layout: { aspect: 1.42, aspectNarrow: 0.52, aspectPhone: 0.44 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'grenze', label: L('Offene Grenze', 'Open limit') },
        { value: 'potenz', label: L('Potenzen', 'Powers') },
        { value: 'pol', label: L('Polstelle', 'Pole') },
        { value: 'beide', label: L('Beide Seiten', 'Both sides') },
        { value: 'horn', label: L('Gabriels Horn', 'Gabriel’s horn') },
        { value: 'anwendung', label: L('Anwendungen', 'Applications') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'grenze',
    },
    // Offene Grenze
    choice('gf', L('Funktion', 'Function'), GRENZE_IDS.map((id) => [id, FN_NAMES[id], FN_NAMES[id]] as const), 'invq', is('grenze')),
    num('gk', L('Obere Grenze b (Stufe)', 'Upper limit b (level)'), 0, B_LIST.length - 1, 1, 3, is('grenze')),
    // Potenzen
    num('pp', L('Exponent p', 'Exponent p'), 0.25, 3, 0.05, 2, is('potenz')),
    num('pm', L('Zehnerabschnitte bis b = 10^…', 'Decades up to b = 10^…'), 1, 8, 1, 4, is('potenz')),
    // Polstelle
    choice('pc', L('Wo liegt der Pol?', 'Where is the pole?'), [['rand', 'am Rand', 'at the edge'], ['innen', 'im Inneren', 'inside']] as const, 'rand', is('pol')),
    num('pq', L('Exponent p', 'Exponent p'), 0.25, 2, 0.05, 0.5, is('pol', (v) => v.pc === 'rand')),
    choice('pf', L('Funktion', 'Function'), INNER_IDS.map((id) => [id, INNER_NAMES[id], INNER_NAMES[id]] as const), 'quad', is('pol', (v) => v.pc === 'innen')),
    num('pe', L('Untere Grenze ε (Stufe)', 'Lower limit ε (level)'), 0, EPS_LIST.length - 1, 1, 2, is('pol')),
    // Beide Seiten
    choice('bf', L('Funktion', 'Function'), BOTH_IDS.map((id) => [id, BOTH_NAMES[id], BOTH_NAMES[id]] as const), 'lor', is('beide')),
    num('ba', L('Linke Grenze −a: a', 'Left limit −a: a'), 0, 20, 0.5, 4, is('beide')),
    choice('bs', L('Rechte Grenze b', 'Right limit b'), [['gleich', 'b = a', 'b = a'], ['doppelt', 'b = 2a', 'b = 2a'], ['frei', 'frei', 'free']] as const, 'gleich', is('beide')),
    num('bb', L('b', 'b'), 0, 20, 0.5, 4, is('beide', (v) => v.bs === 'frei')),
    // Gabriels Horn
    num('hb', L('Ende b (Stufe)', 'End b (level)'), 0, HORN_B.length - 1, 1, 3, is('horn')),
    { key: 'hp', type: 'boolean', label: L('Mit Farbe füllen', 'Fill with paint'), default: false, visibleIf: is('horn') },
    // Anwendungen
    choice('ac', L('Anwendung', 'Application'), [['warte', 'Wartezeit', 'Waiting time'], ['flucht', 'Fluchtenergie', 'Escape energy'], ['dosis', 'Wirkstoff', 'Drug']] as const, 'warte', is('anwendung')),
    num('aw', L('Zeit t (Stufe)', 'Time t (level)'), 0, 6, 1, 3, is('anwendung', (v) => v.ac === 'warte')),
    choice('ag', L('Himmelskörper', 'Body'), BODY_IDS.map((id) => [id, ...BODY_NAMES[id]] as const), 'erde', is('anwendung', (v) => v.ac === 'flucht')),
    num('ar', L('Abstand r (Stufe)', 'Distance r (level)'), 0, 9, 1, 4, is('anwendung', (v) => v.ac === 'flucht')),
    choice('ah', L('Halbwertszeit', 'Half-life'), [['2', '2 h', '2 h'], ['4', '4 h', '4 h'], ['8', '8 h', '8 h']] as const, '4', is('anwendung', (v) => v.ac === 'dosis')),
    num('at', L('Zeit t (Stufe)', 'Time t (level)'), 0, 7, 1, 4, is('anwendung', (v) => v.ac === 'dosis')),
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, MAX_TASK, 1, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'more', label: L('Weiter hinaus', 'Further out'), primary: true, visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'restart', label: L('Von vorn', 'Start over'), visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      grenze: L('Vergrößere b: Nähert sich I(b) einer Zahl? Prüfe es mit der Stammfunktion.', 'Increase b: does I(b) approach a number? Check with the antiderivative.'),
      potenz: L('Ändere p um 1 herum: Ab wann werden die Säulen von Abschnitt zu Abschnitt kleiner?', 'Change p around 1: when do the columns shrink from section to section?'),
      pol: L('Schiebe ε gegen den Pol. Schalte auch „im Inneren“ ein.', 'Push ε towards the pole. Also try “inside”.'),
      beide: L('Vergleiche b = a mit b = 2a. Bleibt der Wert gleich?', 'Compare b = a with b = 2a. Does the value stay the same?'),
      horn: L('Verlängere das Horn: Welche Größe bleibt beschränkt?', 'Extend the horn: which quantity stays bounded?'),
      anwendung: L('Lass die Grenze wachsen und vergleiche mit dem Grenzwert.', 'Let the limit grow and compare with the limiting value.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.grenze;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Modell und Grenzen', 'Model and limits') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasGrenze'));
    surface.autoZoom(780, 550);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const veiled = () => ctx.isHidden('res');

    let hits: { id: string; r: Rect; label: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let clockSteps = 0;

    const base = () => ({ fmt: ctx.fmt, say, veiled: veiled(), lang });
    const limitS = (): LimitState => ({ id: p.gf as GrenzeId, k: p.gk });
    const powerS = (): PowerState => ({ p: p.pp, m: p.pm });
    const poleS = (): PoleState => ({ inside: p.pc === 'innen', p: p.pq, f: p.pf as InnerId, k: p.pe });
    const bothS = (): BothState => ({ id: p.bf as BothId, a: p.ba, b: p.bs === 'gleich' ? p.ba : p.bs === 'doppelt' ? 2 * p.ba : p.bb });
    const hornS = (): HornState => ({ k: p.hb, paint: p.hp });
    const appS = (): AppState => {
      const app = p.ac as AppId;
      return { app, k: app === 'warte' ? p.aw : app === 'flucht' ? p.ar : p.at, body: p.ag as BodyId, half: Number(p.ah) };
    };

    function message(): string {
      return plain(rawMessage(), lang);
    }
    function rawMessage(): string {
      const b = base();
      switch (mode()) {
        case 'grenze':
          return limitMessage(b, limitS()).text;
        case 'potenz':
          return powerMessage(b, powerS()).text;
        case 'pol':
          return poleMessage(b, poleS()).text;
        case 'beide':
          return bothMessage(b, bothS()).text;
        case 'horn':
          return hornMessage(b, hornS()).text;
        case 'anwendung':
          return appMessage(b, appS()).text;
        default:
          return say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`);
      }
    }

    /** Ergebniszeile je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const b = base();
      switch (mode()) {
        case 'grenze':
          return limitResult(b, limitS());
        case 'potenz':
          return powerResult(b, powerS());
        case 'pol':
          return poleResult(b, poleS());
        case 'beide':
          return bothResult(b, bothS());
        case 'horn':
          return hornResult(b, hornS());
        case 'anwendung':
          return appResult(b, appS());
        default:
          return null;
      }
    }

    const cap = (m: string) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      ctx.readout('idea', m === 'ueben' ? null : ctx.t(`i${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }

    /** Die bewegte Größe um einen Schritt weiterschieben; false am Ende. */
    function advance(): boolean {
      const m = moving(p);
      if (!m) return false;
      const value = p[m.key] as number;
      if (value >= m.max) return false;
      ctx.set({ [m.key]: Math.min(m.max, value + m.step) });
      return value + m.step < m.max;
    }
    function rewind(): void {
      const m = moving(p);
      if (m) ctx.set({ [m.key]: m.min });
    }

    function tap(id: string): void {
      ctx.set({ qa: id.slice(3) });
      verdict = null;
      refresh();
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
        if (first || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      tick(dt) {
        if (mode() === 'ueben') return;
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
        } else if (id === 'more') advance();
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
          units: UNITS,
          veiled: veiled(),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'grenze') drawLimit(v, r, limitS());
        else if (m === 'potenz') drawPower(v, r, powerS());
        else if (m === 'pol') drawPole(v, r, poleS());
        else if (m === 'beide') drawBoth(v, r, bothS());
        else if (m === 'horn') drawHorn(v, r, hornS());
        else if (m === 'anwendung') drawApp(v, r, appS());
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
