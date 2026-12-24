import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { L, type Base, type Lang, type View } from './common';
import { bundleMax, divisionSteps, EGYPT_MAX, BABYLON_MAX, MAYA_MAX, ROMAN_MAX } from './model';
import { PRESETS } from './presets';
import { drawOld, oldMessage, oldResult, type OldState, type OldView } from './scene-alt';
import { bundleMessage, bundleResult, drawBundles, type BundleState } from './scene-buendeln';
import { drawQuiz } from './scene-quiz';
import { drawRoman, romanMessage, romanResult, romanStepCount, type RomanState, type RomanView } from './scene-roemisch';
import { bumpDigit, drawPlaces, PLACE_MAX, placeMessage, placeResult, type PlaceState } from './scene-stellen';
import { convertMessage, convertResult, convertSteps, drawConvert, type ConvertState, type Way } from './scene-umrechnen';
import { compareMessage, compareResult, drawCompare, type CompareState } from './scene-vergleich';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const MODES = ['buendeln', 'stellen', 'umrechnen', 'roemisch', 'alt', 'vergleich', 'ueben'] as const;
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

/** Beim Abspielen bewegte Größe: Schlüssel, Grenzen und Schritt. */
export function moving(v: Values): { key: 'bs' | 'sn' | 'us' | 'rs' | 'rn' | 'rh' | 'an' | 'bz' | 'ts' | 'mn' | 'vn'; min: number; max: number } | null {
  switch (v.mode as Mode) {
    case 'buendeln':
      return { key: 'bs', min: 0, max: 3 };
    case 'stellen':
      return { key: 'sn', min: 0, max: PLACE_MAX };
    case 'umrechnen':
      return { key: 'us', min: 0, max: convertSteps(v.uw as Way, v.un as number, v.ub as number) };
    case 'roemisch':
      if (v.ra === 'jahr') return { key: 'rn', min: 1, max: ROMAN_MAX };
      if (v.ra === 'uhr') return { key: 'rh', min: 1, max: 12 };
      return { key: 'rs', min: 0, max: romanStepCount(v.ra as RomanView, v.rn as number) };
    case 'alt':
      if (v.av === 'aeg') return { key: 'an', min: 1, max: EGYPT_MAX };
      if (v.av === 'bab') return { key: 'bz', min: 1, max: BABYLON_MAX };
      if (v.av === 'zeit') return { key: 'ts', min: 0, max: 59 };
      return { key: 'mn', min: 0, max: MAYA_MAX };
    case 'vergleich':
      return { key: 'vn', min: 0, max: ROMAN_MAX };
    default:
      return null;
  }
}

/**
 * Zahlensysteme und alte Zahlschriften: Bündeln, Stellenwerte zur Basis 2 bis
 * 16, Umrechnen, römische, ägyptische, babylonische und Maya-Zahlen.
 */
export default defineSimulation({
  id: 'zahlensysteme',
  layout: { aspect: 1.34, aspectNarrow: 0.62, aspectPhone: 0.58 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'buendeln', label: L('Bündeln', 'Grouping') },
        { value: 'stellen', label: L('Stellenwerte', 'Place values') },
        { value: 'umrechnen', label: L('Umrechnen', 'Converting') },
        { value: 'roemisch', label: L('Römische Zahlen', 'Roman numerals') },
        { value: 'alt', label: L('Ägypten, Babylon, Maya', 'Egypt, Babylon, Maya') },
        { value: 'vergleich', label: L('Vergleichen', 'Comparing') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'buendeln',
    },
    // Bündeln
    choice('bg', L('Wie viele in ein Päckchen?', 'How many per packet?'), [['2', '2', '2'], ['5', '5', '5'], ['8', '8', '8'], ['10', '10', '10'], ['12', '12', '12']] as const, '10', is('buendeln')),
    num('bn', L('Anzahl der Dinge', 'Number of objects'), 0, 2000, 1, 47, is('buendeln')),
    num('bs', L('Bündelschritte', 'Grouping steps'), 0, 3, 1, 3, is('buendeln')),
    // Stellenwerte
    num('sb', L('Basis', 'Base'), 2, 16, 1, 2, is('stellen')),
    num('sn', L('Zahl (Zehnersystem)', 'Number (base ten)'), 0, PLACE_MAX, 1, 11, is('stellen')),
    // Umrechnen
    choice('uw', L('Verfahren', 'Method'), [['div', 'Teilen mit Rest', 'division with remainder'], ['pot', 'größte Potenz', 'largest power'], ['zurueck', 'zurück ins Zehnersystem', 'back into base ten']] as const, 'div', is('umrechnen')),
    num('ub', L('Basis', 'Base'), 2, 16, 1, 2, is('umrechnen')),
    num('un', L('Zahl (Zehnersystem)', 'Number (base ten)'), 0, PLACE_MAX, 1, 13, is('umrechnen')),
    num('us', L('Gezeigte Schritte', 'Steps shown'), 0, 13, 1, 13, is('umrechnen')),
    // Römisch
    choice('ra', L('Was ansehen?', 'What to look at?'), [['bauen', 'Zahl aufbauen', 'build a number'], ['lesen', 'Zahl lesen', 'read a numeral'], ['jahr', 'Jahreszahl am Haus', 'year on a house'], ['uhr', 'Uhr', 'clock']] as const, 'bauen', is('roemisch')),
    num('rn', L('Zahl', 'Number'), 1, ROMAN_MAX, 1, 1994, is('roemisch', (v) => v.ra !== 'uhr')),
    num('rs', L('Gezeigte Schritte', 'Steps shown'), 0, 15, 1, 15, is('roemisch', (v) => v.ra === 'bauen' || v.ra === 'lesen')),
    num('rh', L('Uhrzeit (volle Stunde)', 'Time (full hour)'), 1, 12, 1, 4, is('roemisch', (v) => v.ra === 'uhr')),
    { key: 'rv', type: 'boolean', label: L('IIII statt IV', 'IIII instead of IV'), default: true, visibleIf: is('roemisch', (v) => v.ra === 'uhr') },
    // Alte Zahlschriften
    choice('av', L('Welche Schrift?', 'Which writing?'), [['aeg', 'Ägypten', 'Egypt'], ['bab', 'Babylon', 'Babylon'], ['zeit', 'Unsere Zeit', 'our time'], ['maya', 'Maya', 'Maya']] as const, 'aeg', is('alt')),
    num('an', L('Zahl', 'Number'), 1, EGYPT_MAX, 1, 1326, is('alt', (v) => v.av === 'aeg')),
    { key: 'es', type: 'boolean', label: L('Gruppen durcheinander', 'Jumble the groups'), default: false, visibleIf: is('alt', (v) => v.av === 'aeg') },
    num('bz', L('Zahl', 'Number'), 1, BABYLON_MAX, 1, 75, is('alt', (v) => v.av === 'bab')),
    { key: 'bl', type: 'boolean', label: L('mit späterem Lückenzeichen', 'with the later gap sign'), default: false, visibleIf: is('alt', (v) => v.av === 'bab') },
    num('th', L('Stunden', 'Hours'), 0, 23, 1, 2, is('alt', (v) => v.av === 'zeit'), 'h'),
    num('tm', L('Minuten', 'Minutes'), 0, 59, 1, 30, is('alt', (v) => v.av === 'zeit'), 'min'),
    num('ts', L('Sekunden', 'Seconds'), 0, 59, 1, 15, is('alt', (v) => v.av === 'zeit'), 's'),
    num('mn', L('Zahl', 'Number'), 0, MAYA_MAX, 1, 2026, is('alt', (v) => v.av === 'maya')),
    // Vergleichen
    num('vn', L('Zahl', 'Number'), 0, ROMAN_MAX, 1, 2026, is('vergleich')),
    num('vb', L('Weitere Basis', 'Extra base'), 2, 16, 1, 2, is('vergleich')),
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, MAX_TASK, 1, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'more', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'restart', label: L('Von vorn', 'Start over'), visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      buendeln: L('Spiele ab und sieh, wie aus Einzelnen Päckchen und Kisten werden.', 'Press play and watch single objects become packets and crates.'),
      stellen: L('Tippe eine Ziffer an, um sie zu erhöhen. Beim Abspielen zählt die Tafel weiter.', 'Tap a digit to raise it. Press play and the table counts on.'),
      umrechnen: L('Gehe Schritt für Schritt: Welcher Rest kommt als Nächstes?', 'Go step by step: which remainder comes next?'),
      roemisch: L('Ändere die Zahl und beobachte, wann abgezogen wird.', 'Change the number and watch when signs are subtracted.'),
      alt: L('Vergleiche die Zeichen: Zählt der Platz mit oder nicht?', 'Compare the signs: does position count or not?'),
      vergleich: L('Ändere die Zahl und zähle die Zeichen jeder Schreibweise.', 'Change the number and count the signs of each way of writing.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.buendeln;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Gut zu wissen', 'Good to know') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasBuendeln'));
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
    const bundleS = (): BundleState => ({ base: Number(p.bg), n: Math.min(p.bn, bundleMax(Number(p.bg))), step: p.bs });
    const placeS = (): PlaceState => ({ base: p.sb, n: p.sn });
    const convertS = (): ConvertState => ({ way: p.uw as Way, base: p.ub, n: p.un, step: p.us });
    const romanS = (): RomanState => ({ view: p.ra as RomanView, n: p.rn, step: p.rs, hour: p.rh, four: p.rv });
    const oldS = (): OldState => ({ view: p.av as OldView, egypt: p.an, mixed: p.es, babylon: p.bz, gap: p.bl, h: p.th, m: p.tm, s: p.ts, maya: p.mn });
    const compareS = (): CompareState => ({ n: p.vn, base: p.vb });

    function message(): string {
      const b = base();
      switch (mode()) {
        case 'buendeln':
          return bundleMessage(b, bundleS()).text;
        case 'stellen':
          return placeMessage(b, placeS()).text;
        case 'umrechnen':
          return convertMessage(b, convertS()).text;
        case 'roemisch':
          return romanMessage(b, romanS()).text;
        case 'alt':
          return oldMessage(b, oldS()).text;
        case 'vergleich':
          return compareMessage(b, compareS()).text;
        default:
          return say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`);
      }
    }

    /** Ergebniszeile je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const b = base();
      switch (mode()) {
        case 'buendeln':
          return bundleResult(b, bundleS());
        case 'stellen':
          return placeResult(b, placeS());
        case 'umrechnen':
          return p.us >= convertSteps(p.uw as Way, p.un, p.ub) ? convertResult(b, convertS()) : null;
        case 'roemisch':
          return romanResult(b, romanS());
        case 'alt':
          return oldResult(b, oldS());
        case 'vergleich':
          return compareResult(b, compareS());
        default:
          return null;
      }
    }

    const cap = (m: string) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      ctx.readout('idea', ctx.t(`i${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }

    /** Die bewegte Größe um einen Schritt weiterschieben; false am Ende. */
    function advance(): boolean {
      const m = moving(p);
      if (!m) return false;
      const value = Math.min(p[m.key] as number, m.max);
      if (value >= m.max) return false;
      ctx.set({ [m.key]: value + 1 });
      return value + 1 < m.max;
    }
    function rewind(): void {
      const m = moving(p);
      if (m) ctx.set({ [m.key]: m.min });
    }

    function tap(id: string): void {
      const [key, value] = id.split(':') as [string, string];
      if (key === 'place') ctx.set({ sn: bumpDigit(p.sn, p.sb, Number(value)) });
      else {
        ctx.set({ qa: value });
        verdict = null;
      }
      refresh();
      if (key === 'place') ctx.announce(message());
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
        if (source === 'input' && changed.has('bg') && !changed.has('bn') && p.bn > bundleMax(Number(p.bg))) ctx.set({ bn: bundleMax(Number(p.bg)) });
        // neue Zahl: wieder alle Schritte zeigen
        if (source === 'input' && (changed.has('un') || changed.has('ub') || changed.has('uw')) && !changed.has('us')) ctx.set({ us: divisionSteps(p.un, p.ub).length });
        if (source === 'input' && (changed.has('rn') || changed.has('ra')) && !changed.has('rs')) ctx.set({ rs: 15 });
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
        if (clockSteps < 0.8 && !still) return;
        clockSteps = 0;
        if (still) {
          // ohne Bewegung: ein Schritt, dann anhalten
          advance();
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
          veiled: ctx.isHidden('res'),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'buendeln') drawBundles(v, r, bundleS());
        else if (m === 'stellen') drawPlaces(v, r, placeS());
        else if (m === 'umrechnen') drawConvert(v, r, convertS());
        else if (m === 'roemisch') drawRoman(v, r, romanS());
        else if (m === 'alt') drawOld(v, r, oldS());
        else if (m === 'vergleich') drawCompare(v, r, compareS());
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
