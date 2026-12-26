import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { type Lang, type Tv, type View } from './common';
import { checkTask, EMPTY_LEDGER, groundLedger, makeTask, rubLedger, touchLedger, type ChargeTask, type InductionState, type Ledger, type Material, TRIBO } from './model';
import { PRESETS } from './presets';
import { atomMessage, atomSummary, drawAtom, type AtomState } from './scene-atom';
import { balloonMessage, balloonSummary, drawBalloon, type BalloonState } from './scene-balloon';
import { coulombMessage, coulombSummary, drawCoulomb, type CoulombState } from './scene-coulomb';
import { drawField, fieldMessage, fieldSummary, type FieldState } from './scene-field';
import { drawInduction, indMessage, indSummary, shifted, type IndState } from './scene-induction';
import { drawQuiz, showSolution, type Verdict } from './scene-quiz';
import { drawRub, rubMessage, rubSummary, type RubState } from './scene-rub';
import { drawSkop, skopMessage, skopSummary, type SkopState } from './scene-skop';
import { drawStorm, stormMessage, stormSummary, type StormState } from './scene-storm';
import { STRINGS } from './strings';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'reiben' | 'skop' | 'influenz' | 'coulomb' | 'feld' | 'atom' | 'ballon' | 'gewitter' | 'ueben';
type Values = Record<string, unknown>;

/** Läuft in dieser Ansicht eine Bewegung? */
export const moves = (v: Values): boolean => v.mode === 'influenz' || v.mode === 'ballon' || v.mode === 'gewitter' || v.mode === 'reiben';

const MAT_NAMES: Record<Material, [string, string]> = {
  hair: ['Haare', 'hair'],
  glass: ['Glas', 'glass'],
  wool: ['Wolle', 'wool'],
  silk: ['Seide', 'silk'],
  paper: ['Papier', 'paper'],
  wood: ['Holz', 'wood'],
  amber: ['Bernstein', 'amber'],
  rubber: ['Gummi', 'rubber'],
  pvc: ['Kunststoff (PVC)', 'plastic (PVC)'],
};
const matOptions = TRIBO.map((m) => ({ value: m, label: L(MAT_NAMES[m][0], MAT_NAMES[m][1]) }));

/**
 * Elektrische Ladungen: Reibungselektrizität, Elektroskop, Influenz, das
 * Coulomb’sche Gesetz, Feldlinien, das Atom, Ballon und Schnipsel, Gewitter
 * und Aufgaben.
 */
export default defineSimulation({
  id: 'ladungen-coulomb',
  images: { ...IMAGES },
  animated: true,
  animatedIf: moves,
  layout: { aspect: 1.2, aspectNarrow: 0.62, aspectPhone: 0.45 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'reiben', label: L('Reibungselektrizität', 'Charging by friction') },
        { value: 'skop', label: L('Elektroskop', 'Electroscope') },
        { value: 'influenz', label: L('Influenz: laden ohne Berühren', 'Induction: charging without touching') },
        { value: 'coulomb', label: L('Coulomb’sches Gesetz', 'Coulomb’s law') },
        { value: 'feld', label: L('Feldlinien zweier Ladungen', 'Field lines of two charges') },
        { value: 'atom', label: L('Im Atom: elektrische Kraft und Gravitation', 'In the atom: electric force and gravity') },
        { value: 'ballon', label: L('Alltag: Luftballon und Papierschnipsel', 'Everyday: balloon and paper scraps') },
        { value: 'gewitter', label: L('Gewitter und Blitzableiter', 'Thunderstorm and lightning rod') },
        { value: 'ueben', label: L('Üben: Aufgaben zu Ladungen', 'Practice: tasks on charges') },
      ],
      default: 'reiben',
      display: 'menu',
    },
    { key: 'ma', type: 'choice', label: L('Stab aus', 'Rod made of'), options: matOptions, default: 'pvc', visibleIf: (v) => v.mode === 'reiben' || v.mode === 'skop' },
    { key: 'mb', type: 'choice', label: L('Gerieben mit', 'Rubbed with'), options: matOptions, default: 'wool', visibleIf: (v) => v.mode === 'reiben' || v.mode === 'skop' },
    { key: 'nah', type: 'boolean', label: L('Stab nur in die Nähe halten', 'Hold the rod nearby only'), default: false, visibleIf: (v) => v.mode === 'skop' },
    { key: 'q1', type: 'number', label: L('Ladung Q₁', 'Charge Q₁'), min: -5, max: 5, step: 0.5, default: 2, unit: 'µC', visibleIf: (v) => v.mode === 'coulomb' || v.mode === 'feld' },
    { key: 'q2', type: 'number', label: L('Ladung Q₂', 'Charge Q₂'), min: -5, max: 5, step: 0.5, default: -1, unit: 'µC', visibleIf: (v) => v.mode === 'coulomb' || v.mode === 'feld' },
    { key: 'r', type: 'number', label: L('Abstand r', 'Distance r'), min: 5, max: 50, step: 1, default: 20, unit: 'cm', visibleIf: (v) => v.mode === 'coulomb' },
    {
      key: 'sgn',
      type: 'choice',
      label: L('Ladung des Stabs', 'Charge of the rod'),
      options: [
        { value: 'minus', label: L('negativ', 'negative') },
        { value: 'plus', label: L('positiv', 'positive') },
      ],
      default: 'minus',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'influenz',
    },
    { key: 'd', type: 'number', label: L('Abstand Stab – Kugel', 'Distance rod – sphere'), min: 5, max: 40, step: 1, default: 12, unit: 'cm', visibleIf: (v) => v.mode === 'influenz' },
    { key: 'rp', type: 'number', label: L('Abstand Elektron – Proton', 'Distance electron – proton'), min: 20, max: 200, step: 1, default: 53, unit: 'pm', visibleIf: (v) => v.mode === 'atom' },
    { key: 'qb', type: 'number', label: L('Ladung des Ballons', 'Charge of the balloon'), min: 0, max: 30, step: 1, default: 15, unit: 'nC', visibleIf: (v) => v.mode === 'ballon' },
    { key: 'db', type: 'number', label: L('Abstand zu den Schnipseln', 'Distance to the scraps'), min: 1, max: 8, step: 0.5, default: 3, unit: 'cm', visibleIf: (v) => v.mode === 'ballon' },
    { key: 'qw', type: 'number', label: L('Ladung der Gewitterwolke', 'Charge of the thundercloud'), min: 5, max: 40, step: 1, default: 20, unit: 'C', visibleIf: (v) => v.mode === 'gewitter' },
    { key: 'hw', type: 'number', label: L('Höhe der Wolke', 'Height of the cloud'), min: 1, max: 4, step: 0.1, default: 2, unit: 'km', visibleIf: (v) => v.mode === 'gewitter' },
    { key: 'stab', type: 'boolean', label: L('Blitzableiter auf dem Haus', 'Lightning rod on the house'), default: true, visibleIf: (v) => v.mode === 'gewitter' },
    { key: 'td', type: 'number', label: L('Zeit zwischen Blitz und Donner', 'Time between lightning and thunder'), min: 1, max: 40, step: 1, default: 6, unit: 's', visibleIf: (v) => v.mode === 'gewitter' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'reiben'
      ? L('Drücke mehrmals „Reiben“ und verfolge die Summe der Ladungen.', 'Press “Rub” several times and follow the total charge.')
      : v.mode === 'skop'
        ? L('Reibe den Stab, berühre das Elektroskop oder halte den Stab nur in die Nähe.', 'Rub the rod, touch the electroscope or just hold the rod nearby.')
        : v.mode === 'coulomb'
          ? L('Gleiche Ladungen stoßen sich ab, ungleiche ziehen sich an. Wie hängt die Kraft vom Abstand ab?', 'Like charges repel, unlike charges attract. How does the force depend on distance?')
          : v.mode === 'influenz'
            ? L(
                'Nähere den Stab der Metallkugel. Erde die Kugel kurz und nimm dann den Stab weg – sie bleibt geladen.',
                'Bring the rod close to the metal sphere. Earth the sphere briefly, then remove the rod – it stays charged.',
              )
            : v.mode === 'feld'
              ? L(
                  'Feldlinien zeigen, in welche Richtung eine kleine positive Probeladung gezogen würde. Je dichter, desto stärker das Feld.',
                  'Field lines show the direction a small positive test charge would be pulled. The denser they are, the stronger the field.',
                )
              : v.mode === 'atom'
                ? L(
                    'Elektron und Proton ziehen sich elektrisch und durch Gravitation an. Vergleiche die beiden Kräfte.',
                    'Electron and proton attract each other electrically and by gravity. Compare the two forces.',
                  )
                : L('Rechne oder entscheide und gib die Zahl ein. Komma oder Punkt sind beide in Ordnung.', 'Work it out or decide and enter the number. A comma or a point are both fine.'),
  actions: [
    { id: 'rub', label: L('Reiben', 'Rub'), primary: true, visibleIf: (v) => v.mode === 'reiben' || v.mode === 'skop' },
    { id: 'touch', label: L('Elektroskop berühren', 'Touch the electroscope'), visibleIf: (v) => v.mode === 'skop' },
    { id: 'ground', label: L('Entladen (erden)', 'Discharge (earth)'), visibleIf: (v) => v.mode === 'reiben' || v.mode === 'skop' },
    { id: 'earth', label: L('Kugel kurz erden', 'Earth the sphere briefly'), primary: true, visibleIf: (v) => v.mode === 'influenz' },
    { id: 'away', label: L('Stab wegnehmen / zurück', 'Remove rod / bring back'), visibleIf: (v) => v.mode === 'influenz' },
    { id: 'reset', label: L('Neu', 'Reset'), visibleIf: (v) => v.mode === 'influenz' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'charge', label: L('Ladungen', 'Charges'), spoiler: true },
    { key: 'F', label: L('Kraft', 'Force'), spoiler: true },
    { key: 'what', label: L('Was passiert?', 'What happens?') },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas_reiben'));
    surface.autoZoom(760, 640);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m, k: string) => String(vars[k] ?? m));
    const tv: Tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let time = 0.3;
    /** Restdauer der Reibe-Animation in s. */
    let rubT = 0;
    let ledger: Ledger = EMPTY_LEDGER;
    let ind: InductionState = 0;
    let earthed = 0;
    let task: ChargeTask = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const hidden = () => ctx.isHidden('charge') || ctx.isHidden('F');
    /** Feste Zeit bei reduzierter Bewegung und in Bildtests. */
    const t = () => (prefersReducedMotion() ? 0.3 : time);
    const num = (k: string) => Number((p as unknown as Values)[k]);

    const rubState = (): RubState => ({ ma: p.ma as Material, mb: p.mb as Material, ledger, anim: rubT, t: t(), hidden: hidden() });
    const skopState = (): SkopState => ({ ma: p.ma as Material, ledger, near: Boolean(p.nah), hidden: hidden() });
    const indState = (): IndState => ({ sign: p.sgn === 'plus' ? 1 : -1, d: num('d'), state: ind, earthed, t: t(), hidden: hidden() });
    const cou = (): CoulombState => ({ q1: num('q1'), q2: num('q2'), r: num('r'), hidden: hidden() });
    const feld = (): FieldState => ({ q1: num('q1'), q2: num('q2'), hidden: hidden() });
    const atom = (): AtomState => ({ r: num('rp'), hidden: hidden() });
    const balloon = (): BalloonState => ({ q: num('qb'), d: num('db'), t: t(), hidden: hidden() });
    const storm = (): StormState => ({ q: num('qw'), h: num('hw'), rodOn: Boolean(p.stab), delay: num('td'), t: t(), hidden: hidden() });

    /** Texte für die drei Ergebnisfelder. */
    function readouts(): { charge: string | null; F: string | null; what: string } {
      switch (mode()) {
        case 'reiben':
          return { charge: rubSummary(tv, rubState()), F: null, what: rubMessage(tv, rubState()).text };
        case 'skop':
          return { charge: skopSummary(tv, skopState()), F: null, what: skopMessage(tv, skopState()).text };
        case 'influenz':
          return { charge: indSummary(tv, indState()), F: null, what: indMessage(tv, indState()).text };
        case 'coulomb':
          return { charge: null, F: coulombSummary(tv, cou()), what: coulombMessage(tv, cou()).text };
        case 'feld':
          return { charge: fieldSummary(tv, feld()), F: null, what: fieldMessage(tv, feld()).text };
        case 'atom':
          return { charge: null, F: atomSummary(tv, atom()), what: atomMessage(tv, atom()).text };
        case 'ballon':
          return { charge: null, F: balloonSummary(tv, balloon()), what: balloonMessage(tv, balloon()).text };
        case 'gewitter': {
          const s = stormSummary(tv, storm());
          return { charge: s.ground, F: s.tip, what: stormMessage(tv, storm()).text };
        }
        default:
          return { charge: null, F: null, what: tr('quizScore', { k: score.right, n: score.total, s: score.streak }) };
      }
    }
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      const r = readouts();
      ctx.readout('charge', r.charge);
      ctx.readout('F', r.F);
      ctx.readout('what', r.what);
      ctx.requestRender();
    }

    /* ---------------- Antippen ---------------- */
    function earth(): void {
      if (ind === 0) {
        earthed = shifted({ d: num('d'), state: 0, earthed: 0 });
        ind = 1;
      } else if (ind === 2) {
        ind = 3;
        earthed = 0;
      }
    }
    function away(): void {
      ind = ind === 0 ? 3 : ind === 1 ? 2 : 0;
      if (ind === 0) earthed = 0;
    }
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'opt') ctx.set({ qa: a });
      else if (ctx.locked) return;
      else if (kind === 'step') {
        if (a === '0') {
          ind = 0;
          earthed = 0;
        } else if (a === '1') {
          ind = 0;
          earth();
        } else {
          if (ind === 0) earth();
          ind = 2;
        }
      }
      refresh();
      if (mode() !== 'ueben') ctx.announce(readouts().what);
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
      verdict = res === null ? 'invalid' : res ? 'ok' : 'wrong';
      if (res === null || solved) return;
      tries++;
      if (tries === 1) score.total++;
      if (res) {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      const solution = showSolution({ verdict, tries, veiled: ctx.taskMode }) ? task.solution[lang] : '';
      ctx.announce(`${tr(res ? 'quizOk' : 'quizNo')} ${solution}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || changed.has('ma') || changed.has('mb') || changed.has('mode')) {
          ledger = EMPTY_LEDGER;
          rubT = 0;
        }
        if (fresh || changed.has('mode') || changed.has('sgn') || (changed.has('d') && ind !== 1)) {
          ind = 0;
          earthed = 0;
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(num('qn'));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      action(id) {
        if (id === 'rub') {
          ledger = rubLedger(ledger, p.ma as Material, p.mb as Material);
          if (!prefersReducedMotion() && mode() === 'reiben') {
            rubT = 0.9;
            ctx.clock.play();
          }
        } else if (id === 'touch') {
          if (p.nah) ctx.set({ nah: false });
          ledger = touchLedger(ledger);
        } else if (id === 'ground') ledger = groundLedger(ledger);
        else if (id === 'earth') earth();
        else if (id === 'away') away();
        else if (id === 'reset') {
          ind = 0;
          earthed = 0;
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: num('qn') >= 999 ? 1 : num('qn') + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!moves(p as unknown as Values)) {
          ctx.clock.pause();
          return;
        }
        const step = Math.min(dt, 0.05);
        time += step;
        if (mode() === 'reiben') {
          rubT = Math.max(0, rubT - step);
          if (rubT === 0) ctx.clock.pause();
        }
        ctx.requestRender();
      },
      resetTime() {
        time = 0.3;
        rubT = 0;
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
          dpr: surface.dpr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'reiben') drawRub(v, r, rubState());
        else if (m === 'skop') drawSkop(v, r, skopState());
        else if (m === 'influenz') drawInduction(v, r, indState());
        else if (m === 'coulomb') drawCoulomb(v, r, cou());
        else if (m === 'feld') drawField(v, r, feld());
        else if (m === 'atom') drawAtom(v, r, atom());
        else if (m === 'ballon') drawBalloon(v, r, balloon());
        else if (m === 'gewitter') drawStorm(v, r, storm());
        else drawQuiz(v, r, { n: num('qn'), task, answer: String(p.qa), verdict, tries, score, veiled: ctx.taskMode });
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
