import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { UNITS, L, type Lang, type View } from './common';
import {
  DEC_IDS, EPS_IDS, PATTERN_IDS, PATTERN_MAX, Q_IDS, SEQ_IDS, SERIES_IDS,
  type DecId, type EpsId, type PatternId, type QId, type SeqId, type SeriesId,
} from './model';
import { plain } from '../../../sim-core/math-board';
import { PRESETS } from './presets';
import { compareMessage, compareResult, drawCompare, type CompareState } from './scene-compare';
import { discoverMessage, discoverResult, drawDiscover, PATTERN_NAMES, type DiscoverState } from './scene-discover';
import { drawInfinite, infiniteMessage, infiniteResult, NAMES as SERIES_NAMES, type InfiniteState } from './scene-infinite';
import { drawLimit, limitMessage, limitResult, SEQ_NAMES, type LimitState } from './scene-limit';
import { drawLoan, drawSaving, loanMessage, loanResult, savingMessage, savingResult, type LoanState, type SavingState } from './scene-money';
import { drawQuiz } from './scene-quiz';
import { ballMessage, ballResult, decimalMessage, decimalName, decimalResult, drawBall, drawDecimal, drawKoch, kochMessage, kochResult, type BallState, type DecimalState, type KochState } from './scene-shapes';
import { drawSums, NAMES as SUM_NAMES, sumsMessage, sumsResult, type SumKind, type SumState } from './scene-sums';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const MODES = ['entdecken', 'vergleich', 'grenz', 'summen', 'unendlich', 'anwendung', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type AppId = 'spar' | 'kredit' | 'ball' | 'dezimal' | 'koch';
type Values = Record<string, unknown>;

const is =
  (mode: Mode, extra: (v: Values) => boolean = () => true) =>
  (v: Values) =>
    v.mode === mode && extra(v);
const app = (ac: AppId) => is('anwendung', (v) => v.ac === ac);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, visibleIf: (v: Values) => boolean, unit?: string) => ({ key, type: 'number' as const, label, min, max, step, default: def, unit, visibleIf });
const choice = <K extends string, V extends string>(key: K, label: { de: string; en: string }, options: readonly (readonly [V, string, string])[], def: V, visibleIf: (v: Values) => boolean) => ({
  key,
  type: 'choice' as const,
  label,
  options: options.map(([value, de, en]) => ({ value, label: L(de, en) })),
  default: def,
  visibleIf,
});

const decimalText = (s: string, lang: Lang): string => (lang === 'de' ? s.replace('.', ',').replace('-', '−') : s.replace('-', '−'));
const qOptions = Q_IDS.map((id) => [id, decimalText(id, 'de'), decimalText(id, 'en')] as const);

/** Zeitlich bewegte Größe je Ansicht: Parameterschlüssel und Grenzen. */
function moving(v: Values): { key: 'n' | 'm' | 'eps' | 's' | 'k' | 'hm' | 't' | 'kt' | 'bn' | 'dn' | 'kn'; min: number; max: number } | null {
  switch (v.mode as Mode) {
    case 'entdecken':
      return { key: 'n', min: 1, max: PATTERN_MAX[v.mu as PatternId] };
    case 'vergleich':
      return { key: 'm', min: 2, max: 15 };
    case 'grenz':
      return { key: 'eps', min: 0, max: EPS_IDS.length - 1 };
    case 'summen':
      return { key: 's', min: 1, max: 12 };
    case 'unendlich':
      return v.rk === 'harm' ? { key: 'hm', min: 0, max: 16 } : { key: 'k', min: 1, max: 40 };
    case 'anwendung': {
      const list = { spar: ['t', 1, 40], kredit: ['kt', 1, 40], ball: ['bn', 1, 15], dezimal: ['dn', 1, 10], koch: ['kn', 0, 6] } as const;
      const [key, min, max] = list[v.ac as AppId];
      return { key, min, max };
    }
    default:
      return null;
  }
}

/**
 * Folgen und Reihen: Muster entdecken, arithmetisch und geometrisch, Grenzwert
 * mit ε-Streifen, Teilsummen, unendliche Reihen, Anwendungen und Übungen.
 */
export default defineSimulation({
  id: 'folgen-reihen',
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
        { value: 'entdecken', label: L('Muster entdecken', 'Discover patterns') },
        { value: 'vergleich', label: L('Arithmetisch und geometrisch', 'Arithmetic and geometric') },
        { value: 'grenz', label: L('Grenzwert', 'Limit') },
        { value: 'summen', label: L('Teilsummen', 'Partial sums') },
        { value: 'unendlich', label: L('Unendliche Reihen', 'Infinite series') },
        { value: 'anwendung', label: L('Anwendungen', 'Applications') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'entdecken',
    },
    // Muster entdecken
    choice('mu', L('Muster', 'Pattern'), PATTERN_IDS.map((id) => [id, ...PATTERN_NAMES[id]] as const), 'hoelzer', is('entdecken')),
    num('n', L('Figur Nr. n', 'Figure no. n'), 1, 10, 1, 4, is('entdecken')),
    // Vergleich
    num('a', L('Anfangsglied a₁', 'First term a₁'), -5, 10, 0.5, 1, (v) => v.mode === 'vergleich' || (v.mode === 'unendlich' && v.rk === 'geom')),
    num('d', L('Differenz d', 'Difference d'), -5, 10, 0.5, 2, is('vergleich')),
    choice('vq', L('Quotient q', 'Ratio q'), qOptions, '1.5', is('vergleich')),
    num('m', L('Glieder bis n', 'Terms up to n'), 2, 15, 1, 8, is('vergleich')),
    // Grenzwert
    choice('sq', L('Folge', 'Sequence'), SEQ_IDS.map((id) => [id, ...SEQ_NAMES[id]] as const), 'inv', is('grenz')),
    choice('gq', L('q in qⁿ', 'q in qⁿ'), qOptions, '-0.5', is('grenz', (v) => v.sq === 'geom')),
    choice('eps', L('ε', 'ε'), EPS_IDS.map((id) => [id, decimalText(id, 'de'), id] as const), '0.1', is('grenz')),
    choice('gm', L('Streifen um', 'Strip around'), [['wahr', 'den Grenzwert', 'the limit'], ['eigen', 'eigenen Wert g', 'your own value g']] as const, 'wahr', is('grenz')),
    num('gv', L('Eigener Wert g', 'Own value g'), -2, 3, 0.05, 1, is('grenz', (v) => v.gm === 'eigen')),
    // Teilsummen
    choice('sk', L('Summe', 'Sum'), (['arith', 'ungerade', 'geom'] as const).map((id) => [id, ...SUM_NAMES[id]] as const), 'arith', is('summen')),
    num('s', L('Anzahl der Glieder n', 'Number of terms n'), 1, 12, 1, 6, is('summen')),
    num('sa', L('Erstes Glied a₁', 'First term a₁'), 1, 10, 1, 1, is('summen', (v) => v.sk !== 'ungerade')),
    num('sd', L('Differenz d', 'Difference d'), 0, 5, 1, 1, is('summen', (v) => v.sk === 'arith')),
    choice('q', L('Quotient q', 'Ratio q'), qOptions, '0.5', (v) => (v.mode === 'summen' && v.sk === 'geom') || (v.mode === 'unendlich' && v.rk === 'geom')),
    // Unendliche Reihen
    choice('rk', L('Reihe', 'Series'), SERIES_IDS.map((id) => [id, ...SERIES_NAMES[id]] as const), 'geom', is('unendlich')),
    num('k', L('Zahl der Glieder n', 'Number of terms n'), 1, 40, 1, 8, is('unendlich', (v) => v.rk !== 'harm')),
    num('hm', L('2^m Glieder: m', '2^m terms: m'), 0, 16, 1, 6, is('unendlich', (v) => v.rk === 'harm')),
    // Anwendungen
    choice('ac', L('Anwendung', 'Application'), [['spar', 'Sparplan', 'Savings plan'], ['kredit', 'Kredit', 'Loan'], ['ball', 'Springender Ball', 'Bouncing ball'], ['dezimal', 'Periodische Zahl', 'Recurring decimal'], ['koch', 'Koch-Schneeflocke', 'Koch snowflake']] as const, 'spar', is('anwendung')),
    num('sr', L('Jährliche Rate R', 'Yearly instalment R'), 100, 3000, 100, 1200, app('spar'), '€'),
    num('zp', L('Zinssatz p', 'Interest rate p'), 0, 8, 0.5, 3, is('anwendung', (v) => v.ac === 'spar' || v.ac === 'kredit'), '%'),
    num('t', L('Jahre n', 'Years n'), 1, 40, 1, 10, app('spar')),
    { key: 'vb', type: 'boolean', label: L('Rate am Jahresanfang', 'Instalment at the start of the year'), default: false, visibleIf: app('spar') },
    num('ks', L('Kreditsumme', 'Loan amount'), 1000, 50000, 1000, 10000, app('kredit'), '€'),
    num('kr', L('Jährliche Rate A', 'Yearly instalment A'), 500, 10000, 100, 1500, app('kredit'), '€'),
    num('kt', L('Jahre', 'Years'), 1, 40, 1, 6, app('kredit')),
    num('bh', L('Fallhöhe h', 'Drop height h'), 0.5, 5, 0.5, 2, app('ball'), 'm'),
    num('bq', L('Höhenanteil q', 'Height fraction q'), 0.1, 0.9, 0.05, 0.6, app('ball')),
    num('bn', L('Aufprälle bis n', 'Impacts up to n'), 1, 15, 1, 5, app('ball')),
    choice('dz', L('Dezimalzahl', 'Decimal'), DEC_IDS.map((id) => [id, decimalName('de', id), decimalName('en', id)] as const), '9', app('dezimal')),
    num('dn', L('Perioden bis n', 'Periods up to n'), 1, 10, 1, 4, app('dezimal')),
    num('kn', L('Stufe n', 'Stage n'), 0, 6, 1, 3, app('koch')),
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
      entdecken: L('Gehe mit n vorwärts: Was kommt bei jeder Figur dazu? Kannst du a₁₀₀ ohne Zeichnen angeben?', 'Step through n: what is added with each figure? Can you give a₁₀₀ without drawing?'),
      vergleich: L('Wähle d und q so, dass die geometrische Folge zuerst zurückliegt. Ab wann holt sie auf?', 'Choose d and q so that the geometric sequence starts behind. When does it catch up?'),
      grenz: L('Verkleinere ε und suche jedes Mal das neue N. Stelle auch einen eigenen Wert g ein.', 'Make ε smaller and find the new N each time. Also set your own value g.'),
      summen: L('Lies die Formel aus dem Bild: Wie oft steht die Summe darin?', 'Read the formula from the picture: how often is the sum in it?'),
      unendlich: L('Wachsen die Teilsummen immer weiter oder bleiben sie unter einer Schranke?', 'Do the partial sums keep growing or stay below a bound?'),
      anwendung: L('Überlege: Wo steckt die geometrische Folge? Was ist q?', 'Think: where is the geometric sequence? What is q?'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.entdecken;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Modell und Grenzen', 'Model and limits') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasEntdecken'));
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
    const discoverS = (): DiscoverState => ({ id: p.mu as PatternId, n: p.n });
    const compareS = (): CompareState => ({ a: p.a, d: p.d, q: p.vq as QId, n: p.m });
    const limitS = (): LimitState => ({ seq: p.sq as SeqId, q: p.gq as QId, eps: Number(p.eps as EpsId), own: p.gm === 'eigen' ? p.gv : null });
    const sumS = (): SumState => ({ kind: p.sk as SumKind, n: p.s, a: p.sa, d: p.sd, q: p.q as QId });
    const infiniteS = (): InfiniteState => ({ kind: p.rk as SeriesId, a: p.a, q: p.q as QId, n: p.rk === 'harm' ? 2 ** p.hm : p.k });
    const savingS = (): SavingState => ({ rate: p.sr, percent: p.zp, years: p.t, begin: p.vb });
    const loanS = (): LoanState => ({ sum: p.ks, percent: p.zp, rate: p.kr, years: p.kt });
    const ballS = (): BallState => ({ h: p.bh, q: p.bq, n: p.bn });
    const decimalS = (): DecimalState => ({ id: p.dz as DecId, n: p.dn });
    const kochS = (): KochState => ({ n: p.kn });

    function rawMessage(): string {
      const b = base();
      switch (mode()) {
        case 'entdecken':
          return discoverMessage(b, discoverS()).text;
        case 'vergleich':
          return compareMessage(b, compareS()).text;
        case 'grenz':
          return limitMessage(b, limitS()).text;
        case 'summen':
          return sumsMessage(b, sumS()).text;
        case 'unendlich':
          return infiniteMessage(b, infiniteS()).text;
        case 'anwendung':
          switch (p.ac as AppId) {
            case 'spar':
              return savingMessage(b, savingS()).text;
            case 'kredit':
              return loanMessage(b, loanS()).text;
            case 'ball':
              return ballMessage(b, ballS()).text;
            case 'dezimal':
              return decimalMessage(b, decimalS()).text;
            default:
              return kochMessage(b, kochS()).text;
          }
        default:
          return say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`);
      }
    }
    const message = (): string => plain(rawMessage(), lang);

    /** Ergebniszeile je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const b = base();
      switch (mode()) {
        case 'entdecken':
          return discoverResult(b, discoverS());
        case 'vergleich':
          return compareResult(b, compareS());
        case 'grenz':
          return limitResult(b, limitS());
        case 'summen':
          return sumsResult(b, sumS());
        case 'unendlich':
          return infiniteResult(b, infiniteS());
        case 'anwendung':
          switch (p.ac as AppId) {
            case 'spar':
              return savingResult(b, savingS());
            case 'kredit':
              return loanResult(b, loanS());
            case 'ball':
              return ballResult(b, ballS());
            case 'dezimal':
              return decimalResult(b, decimalS());
            default:
              return kochResult(b, kochS());
          }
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

    /** Aktueller Stand der bewegten Größe als Zahl (ε ist eine Auswahl). */
    const position = (key: string): number => (key === 'eps' ? EPS_IDS.indexOf(p.eps as EpsId) : (p[key as 'n'] as number));
    function moveTo(key: string, value: number): void {
      ctx.set({ [key]: key === 'eps' ? EPS_IDS[value]! : value });
    }
    /** Um einen Schritt weiter; false am Ende. */
    function advance(): boolean {
      const m = moving(p);
      if (!m) return false;
      const at = position(m.key);
      if (at >= m.max) return false;
      moveTo(m.key, at + 1);
      return at + 1 < m.max;
    }
    function rewind(): void {
      const m = moving(p);
      if (m) moveTo(m.key, m.min);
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
      if (m && position(m.key) >= m.max) rewind();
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
        if (clockSteps < 0.8 && !still) return;
        clockSteps = 0;
        if (still) {
          const m = moving(p);
          if (m) moveTo(m.key, m.max);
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
        if (m === 'entdecken') drawDiscover(v, r, discoverS());
        else if (m === 'vergleich') drawCompare(v, r, compareS());
        else if (m === 'grenz') drawLimit(v, r, limitS());
        else if (m === 'summen') drawSums(v, r, sumS());
        else if (m === 'unendlich') drawInfinite(v, r, infiniteS());
        else if (m === 'anwendung') {
          const a = p.ac as AppId;
          if (a === 'spar') drawSaving(v, r, savingS());
          else if (a === 'kredit') drawLoan(v, r, loanS());
          else if (a === 'ball') drawBall(v, r, ballS());
          else if (a === 'dezimal') drawDecimal(v, r, decimalS());
          else drawKoch(v, r, kochS());
        } else drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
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
