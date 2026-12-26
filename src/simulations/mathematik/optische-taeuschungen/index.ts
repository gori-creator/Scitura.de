import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { L, type Base, type Lang, type View } from './common';
import { FIB_SIDES, type KippFig, type LengthFig, type LineFig, type SizeFig, type TangramFig } from './model';
import { PRESETS } from './presets';
import { drawLengths, lengthMessage, lengthResult, type LengthState } from './scene-laengen';
import { drawSizes, hasSlider, sizeMessage, sizeResult, type SizeState } from './scene-groessen';
import { drawLines, lineMessage, lineResult, type LineState } from './scene-linien';
import { CORNERS, drawImpossible, impossibleMessage, impossibleResult, type Impossible, type ImpossibleState } from './scene-unmoeglich';
import { drawKipp, kippMessage, kippResult, type KippState } from './scene-kipp';
import { drawLaying, layMessage, layResult, type LayState } from './scene-lege';
import { drawQuiz } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const MODES = ['laengen', 'groessen', 'linien', 'unmoeglich', 'kipp', 'lege', 'ueben'] as const;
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

/** Beim Abspielen bewegte Größe: Schlüssel, Grenzen, Schritt und Wartezeit. */
export function moving(v: Values): { key: 'set' | 'gs' | 'sch' | 'mx' | 'dh' | 'ec' | 'fl' | 'dr' | 'mo'; min: number; max: number; step: number; wait: number } | null {
  switch (v.mode as Mode) {
    case 'laengen':
      return { key: 'set', min: 80, max: 120, step: 2, wait: 0.2 };
    case 'groessen':
      return { key: 'sch', min: 0, max: 1, step: 0.04, wait: 0.08 };
    case 'linien':
      return v.li === 'poggendorff' || !v.hl ? null : { key: 'mx', min: 5, max: 95, step: 3, wait: 0.12 };
    case 'unmoeglich':
      return v.un === 'raum' ? { key: 'dh', min: -40, max: 40, step: 2, wait: 0.1 } : { key: 'ec', min: 0, max: CORNERS[v.un as Impossible] ?? 2, step: 1, wait: 1.6 };
    case 'kipp':
      return v.kf === 'treppe' || v.kf === 'wuerfel' ? { key: 'dr', min: 0, max: 180, step: 3, wait: 0.08 } : { key: 'fl', min: 0, max: 2, step: 1, wait: 2 };
    case 'lege':
      return { key: 'mo', min: 0, max: 1, step: 0.02, wait: 0.06 };
    default:
      return null;
  }
}
const animates = (v: Values): boolean => moving(v) !== null;

/**
 * Optische Täuschungen: nachmessen statt dem Auge trauen. Längen, Größen,
 * parallele Linien, unmögliche Figuren, Kippfiguren, Legespiele und Übungen.
 */
export default defineSimulation({
  id: 'optische-taeuschungen',
  layout: { aspect: 1.34, aspectNarrow: 0.62, aspectPhone: 0.61 },
  animated: true,
  animatedIf: animates,
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'laengen', label: L('Längen vergleichen', 'Compare lengths') },
        { value: 'groessen', label: L('Größen vergleichen', 'Compare sizes') },
        { value: 'linien', label: L('Parallel oder schief', 'Parallel or slanted') },
        { value: 'unmoeglich', label: L('Unmögliche Figuren', 'Impossible figures') },
        { value: 'kipp', label: L('Kippfiguren', 'Ambiguous figures') },
        { value: 'lege', label: L('Legespiele', 'Tiling puzzles') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'laengen',
    },
    // Längen
    choice('lf', L('Figur', 'Figure'), [['mueller', 'Müller-Lyer (Pfeile)', 'Müller-Lyer (arrows)'], ['ponzo', 'Ponzo (Schienen)', 'Ponzo (rails)'], ['senkrecht', 'Senkrecht und waagerecht', 'Vertical and horizontal']] as const, 'mueller', is('laengen')),
    num('set', L('Länge von B (in Prozent von A)', 'Length of B (percent of A)'), 70, 130, 1, 100, is('laengen'), '%'),
    // Größen
    choice('gf', L('Figur', 'Figure'), [['ebbinghaus', 'Ebbinghaus', 'Ebbinghaus'], ['delboeuf', 'Delboeuf', 'Delboeuf'], ['jastrow', 'Jastrow', 'Jastrow'], ['tische', 'Tischplatten', 'table tops']] as const, 'ebbinghaus', is('groessen')),
    num('gs', L('Rechter Kreis (Durchmesser in Prozent)', 'Right circle (diameter in percent)'), 70, 130, 1, 100, is('groessen', (v) => hasSlider(v.gf as SizeFig)), '%'),
    num('sch', L('Deckungsprobe: Kopie verschieben', 'Overlay test: move the copy'), 0, 1, 0.02, 0, is('groessen')),
    { key: 'rv', type: 'boolean', label: L('Nachmessen', 'Measure'), default: false, spoiler: true, visibleIf: (v: Values) => v.mode === 'laengen' || (v.mode === 'groessen' && hasSlider(v.gf as SizeFig)) },
    // Parallel oder schief
    choice('li', L('Figur', 'Figure'), [['zoellner', 'Zöllner', 'Zöllner'], ['hering', 'Hering', 'Hering'], ['wundt', 'Wundt', 'Wundt'], ['kaffee', 'Kaffeehauswand', 'café wall'], ['poggendorff', 'Poggendorff', 'Poggendorff']] as const, 'zoellner', is('linien')),
    { key: 'st', type: 'boolean', label: L('Störmuster zeigen', 'Show the distracting pattern'), default: true, visibleIf: is('linien') },
    { key: 'hl', type: 'boolean', label: L('Hilfslinie anlegen', 'Add a guide line'), default: false, spoiler: true, visibleIf: is('linien') },
    num('mx', L('Messstelle', 'Measuring position'), 5, 95, 1, 30, is('linien', (v) => v.li !== 'poggendorff'), '%'),
    num('wn', L('Neigung der kurzen Striche', 'Slant of the short strokes'), 20, 70, 5, 45, is('linien', (v) => v.li === 'zoellner'), '°'),
    num('pg', L('Höhe des rechten Strichs', 'Height of the right line'), -30, 30, 1, 0, is('linien', (v) => v.li === 'poggendorff'), 'mm'),
    // Unmögliche Figuren
    choice('un', L('Figur', 'Figure'), [['dreieck', 'Penrose-Dreieck', 'Penrose triangle'], ['raum', 'Würfelkörper drehen', 'turn the body of cubes'], ['wuerfel', 'unmöglicher Würfel', 'impossible cube'], ['gabel', 'Teufelsgabel', 'devil’s fork']] as const, 'dreieck', is('unmoeglich')),
    num('ec', L('Teil ansehen (0 = alles)', 'Show part (0 = all)'), 0, 3, 1, 0, is('unmoeglich')),
    num('kn', L('Würfel je Balkenschritt', 'Cube steps per beam'), 3, 6, 1, 4, is('unmoeglich', (v) => v.un === 'dreieck' || v.un === 'raum')),
    num('dh', L('Körper drehen', 'Turn the body'), -60, 60, 1, 0, is('unmoeglich', (v) => v.un === 'raum'), '°'),
    num('nk', L('Körper neigen', 'Tilt the body'), -25, 40, 1, 0, is('unmoeglich', (v) => v.un === 'raum'), '°'),
    // Kippfiguren
    choice('kf', L('Figur', 'Figure'), [['necker', 'Necker-Würfel', 'Necker cube'], ['vase', 'Vase oder Gesichter', 'vase or faces'], ['treppe', 'umklappende Treppe', 'flipping staircase'], ['wuerfel', 'Würfel aus Rauten', 'rhombus cubes']] as const, 'necker', is('kipp')),
    num('fl', L('Lesart (0 = offen)', 'Reading (0 = open)'), 0, 2, 1, 0, is('kipp', (v) => v.kf === 'necker' || v.kf === 'vase')),
    num('dr', L('Figur drehen', 'Turn the figure'), 0, 180, 3, 0, is('kipp', (v) => v.kf === 'treppe' || v.kf === 'wuerfel'), '°'),
    // Legespiele
    choice('lg', L('Spiel', 'Puzzle'), [['tangram', 'Tangram', 'tangram'], ['quadrat', 'verschwundenes Quadrat', 'vanishing square']] as const, 'tangram', is('lege')),
    choice('tf', L('Neue Figur', 'New shape'), [['quadrat', 'Quadrat', 'square'], ['dreieck', 'großes Dreieck', 'large triangle'], ['parallel', 'Parallelogramm', 'parallelogram']] as const, 'dreieck', is('lege', (v) => v.lg === 'tangram')),
    choice('fb', L('Seite des Quadrats', 'Side of the square'), FIB_SIDES.map((s) => [String(s), String(s), String(s)] as const), '8', is('lege', (v) => v.lg === 'quadrat')),
    num('mo', L('Umlegen', 'Rearrange'), 0, 1, 0.02, 0, is('lege')),
    num('tn', L('Teil hervorheben (0 = keins)', 'Highlight a piece (0 = none)'), 0, 7, 1, 0, is('lege', (v) => v.lg === 'tangram')),
    { key: 'zl', type: 'boolean', label: L('Spalt vergrößern', 'Magnify the gap'), default: false, visibleIf: is('lege', (v) => v.lg === 'quadrat') },
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, MAX_TASK, 1, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'measure', label: L('Nachmessen', 'Measure'), primary: true, visibleIf: (v) => v.mode === 'laengen' || (v.mode === 'groessen' && hasSlider(v.gf as SizeFig)) },
    { id: 'more', label: L('Nächster Schritt', 'Next step'), visibleIf: animates },
    { id: 'restart', label: L('Von vorn', 'Start over'), visibleIf: animates },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      laengen: L('Erst schätzen, dann nachmessen. Stelle B so ein, dass sie für dich gleich lang wie A aussieht.', 'Estimate first, then measure. Set B so that it looks as long as A to you.'),
      groessen: L('Schiebe die Kopie auf die andere Figur: Passt sie genau, sind beide deckungsgleich.', 'Move the copy onto the other shape: if it fits exactly, both are congruent.'),
      linien: L('Vertraue nicht dem Auge: Miss den Abstand an mehreren Stellen.', 'Do not trust your eye: measure the gap in several places.'),
      unmoeglich: L('Schau dir die Ecken einzeln an und dann das Ganze.', 'Look at the corners one by one, then at the whole.'),
      kipp: L('Welche Fläche liegt vorn? Beide Antworten sind möglich.', 'Which face is in front? Both answers are possible.'),
      lege: L('Teile umlegen und die Fläche zählen.', 'Rearrange the pieces and count the area.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.laengen;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Modell und Grenzen', 'Model and limits') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasLaengen'));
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
    const lenS = (): LengthState => ({ fig: p.lf as LengthFig, percent: p.set, reveal: p.rv });
    const sizeS = (): SizeState => ({ fig: p.gf as SizeFig, percent: p.gs, slide: p.sch, reveal: p.rv });
    const lineS = (): LineState => ({ fig: p.li as LineFig, noise: p.st, help: p.hl, at: p.mx, slant: p.wn, off: p.pg });
    const impS = (): ImpossibleState => ({ fig: p.un as Impossible, corner: Math.min(p.ec, CORNERS[p.un as Impossible]), steps: p.kn, turn: p.dh, tilt: p.nk });
    const kippS = (): KippState => ({ fig: p.kf as KippFig, side: p.fl, angle: p.dr });
    const layS = (): LayState => ({ game: p.lg as LayState['game'], figure: p.tf as TangramFig, move: p.mo, piece: p.tn, side: Number(p.fb), zoom: p.zl });

    function message(): string {
      const b = base();
      switch (mode()) {
        case 'laengen':
          return lengthMessage(b, lenS()).text;
        case 'groessen':
          return sizeMessage(b, sizeS()).text;
        case 'linien':
          return lineMessage(b, lineS()).text;
        case 'unmoeglich':
          return impossibleMessage(b, impS()).text;
        case 'kipp':
          return kippMessage(b, kippS()).text;
        case 'lege':
          return layMessage(b, layS()).text;
        default:
          return say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`);
      }
    }

    /** Ergebniszeile je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const b = base();
      switch (mode()) {
        case 'laengen':
          return p.rv ? lengthResult(b, lenS()) : null;
        case 'groessen':
          return hasSlider(p.gf as SizeFig) && !p.rv ? null : sizeResult(b, sizeS());
        case 'linien':
          return p.hl ? lineResult(b, lineS()) : null;
        case 'unmoeglich':
          return impossibleResult(b, impS());
        case 'kipp':
          return kippResult(b, kippS());
        case 'lege':
          return layResult(b, layS());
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
      if (value >= m.max - 1e-9) return false;
      ctx.set({ [m.key]: Math.min(m.max, value + m.step) });
      return value + m.step < m.max - 1e-9;
    }
    function rewind(): void {
      const m = moving(p);
      if (m) ctx.set({ [m.key]: m.min });
    }

    function tap(id: string): void {
      const [key, value] = id.split(':') as [string, string];
      if (key === 'tn') ctx.set({ tn: p.tn === Number(value) ? 0 : Number(value) });
      else {
        ctx.set({ qa: value });
        verdict = null;
      }
      refresh();
      if (key === 'tn') ctx.announce(message());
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
      if (m && (p[m.key] as number) >= m.max - 1e-9) rewind();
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
        const m = moving(p);
        if (!m) return;
        if (prefersReducedMotion()) {
          ctx.set({ [m.key]: m.max });
          ctx.clock.pause();
          refresh();
          return;
        }
        clockSteps += dt;
        if (clockSteps < m.wait) return;
        clockSteps = 0;
        if (!advance()) ctx.clock.pause();
        refresh();
      },
      resetTime() {
        rewind();
        refresh();
      },
      action(id) {
        if (ctx.locked && id !== 'check' && id !== 'qnext') return;
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'measure') ctx.set({ rv: !p.rv });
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
        if (m === 'laengen') drawLengths(v, r, lenS());
        else if (m === 'groessen') drawSizes(v, r, sizeS());
        else if (m === 'linien') drawLines(v, r, lineS());
        else if (m === 'unmoeglich') drawImpossible(v, r, impS());
        else if (m === 'kipp') drawKipp(v, r, kippS());
        else if (m === 'lege') drawLaying(v, r, layS());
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
