import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { type View } from './common';
import { APPS, APP_IDS, PEOPLE, type AppId } from './data';
import { clampInt, onlyNeeded, person, toggleBit, type BirthLevel, type Levels, type PlzLevel, type TrackSettings } from './model';
import { MYTHS } from './myths';
import { PRESETS } from './presets';
import { CASES } from './rights';
import { DAY_STEPS, dayMessage, drawDay, type DayState } from './scene-day';
import { drawLink, linkMessage, type LinkState } from './scene-link';
import { drawMin, minMessage, type MinState } from './scene-min';
import { drawMyths, mythMessage, type MythState } from './scene-myths';
import { drawQuiz } from './scene-quiz';
import { drawRights, rightsMessage, rightsVerdict, type RightsState } from './scene-rights';
import { drawTrack, TRACK_STEPS, trackMessage, trackSummary, type TrackState } from './scene-track';
import { STRINGS } from './strings';
import { checkTask, makeTask, type TraceTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'link' | 'verfolgen' | 'tag' | 'sparen' | 'rechte' | 'irrtum' | 'ueben';

type Values = Record<string, unknown>;
/** Ansichten mit Schritten (vor, zurück, abspielen). */
const hasSteps = (v: Values) => v.mode === 'verfolgen' || v.mode === 'tag';
const stepCount = (mode: Mode) => (mode === 'tag' ? DAY_STEPS : TRACK_STEPS);
/** Sekunden je Schritt beim Abspielen. */
const stepSeconds = 2.6;

/**
 * Datenspuren und Datenschutz: Tabellen verknüpfen, Verfolgen über Seiten,
 * Spuren eines Tages, Datensparsamkeit, Grundsätze, Irrtümer, Aufgaben.
 * Alle Personen, Seiten und Dienste sind erfunden; nichts wird abgefragt.
 */
export default defineSimulation({
  id: 'datenspuren',
  animated: true,
  animatedIf: (v) => hasSteps(v),
  layout: { aspect: 1.4, aspectNarrow: 0.55, aspectPhone: 0.55 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'link', label: L('Verknüpfen', 'Linking') },
        { value: 'verfolgen', label: L('Verfolgen', 'Tracking') },
        { value: 'tag', label: L('Spuren eines Tages', 'Traces of a day') },
        { value: 'sparen', label: L('Datensparsamkeit', 'Data minimisation') },
        { value: 'rechte', label: L('Rechte', 'Rights') },
        { value: 'irrtum', label: L('Irrtümer', 'Misconceptions') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'link',
    },
    { key: 'wo', type: 'number', label: L('Gesuchte Person Nr.', 'Wanted person no.'), min: 1, max: PEOPLE.length, step: 1, default: 1, visibleIf: (v) => v.mode === 'link' },
    {
      key: 'pz',
      type: 'choice',
      label: L('Postleitzahl', 'Postcode'),
      options: [
        { value: '5', label: L('alle 5 Stellen', 'all 5 digits') },
        { value: '2', label: L('nur 2 Stellen', '2 digits only') },
        { value: '0', label: L('weglassen', 'leave out') },
      ],
      default: '5',
      visibleIf: (v) => v.mode === 'link',
    },
    {
      key: 'gb',
      type: 'choice',
      label: L('Geburtsangabe', 'Birth detail'),
      options: [
        { value: 'd', label: L('Datum', 'date') },
        { value: 'j', label: L('Jahr', 'year') },
        { value: 'a', label: L('Jahrzehnt', 'decade') },
        { value: '0', label: L('weglassen', 'leave out') },
      ],
      default: 'd',
      visibleIf: (v) => v.mode === 'link',
    },
    { key: 'gs', type: 'boolean', label: L('Geschlecht bekannt', 'Sex known'), default: true, visibleIf: (v) => v.mode === 'link' },
    { key: 'ck', type: 'boolean', label: L('Cookies Dritter erlaubt', 'Third-party cookies allowed'), default: true, visibleIf: (v) => v.mode === 'verfolgen' },
    { key: 'pv', type: 'boolean', label: L('Privates Fenster ab Besuch 4', 'Private window from visit 4'), default: false, visibleIf: (v) => v.mode === 'verfolgen' },
    { key: 'cl', type: 'boolean', label: L('Cookies nach Besuch 3 löschen', 'Delete cookies after visit 3'), default: false, visibleIf: (v) => v.mode === 'verfolgen' },
    { key: 'bl', type: 'boolean', label: L('Werbeblocker', 'Ad blocker'), default: false, visibleIf: (v) => v.mode === 'verfolgen' },
    { key: 'wr', type: 'boolean', label: L('Wahrheit zeigen', 'Show the truth'), default: false, visibleIf: (v) => v.mode === 'tag' },
    { key: 'nf', type: 'boolean', label: L('Foto ohne Ortsangabe', 'Photo without location'), default: false, visibleIf: (v) => v.mode === 'tag' },
    {
      key: 'sz',
      type: 'choice',
      label: L('App', 'App'),
      options: APP_IDS.map((id) => ({ value: id, label: APPS[id].name })),
      default: 'lampe' as AppId,
      visibleIf: (v) => v.mode === 'sparen',
    },
    { key: 'gi', type: 'text', label: L('Gegebene Angaben', 'Details given'), default: '', maxLength: 6, control: false },
    { key: 'er', type: 'boolean', label: L('Begründungen zeigen', 'Show reasons'), default: false, visibleIf: (v) => v.mode === 'sparen' },
    { key: 'fa', type: 'number', label: L('Fall Nr. (0 = Überblick)', 'Case no. (0 = overview)'), min: 0, max: CASES.length, step: 1, default: 0, visibleIf: (v) => v.mode === 'rechte' },
    { key: 'an', type: 'text', label: L('Antwort', 'Answer'), default: '', maxLength: 1, control: false },
    { key: 'ir', type: 'number', label: L('Irrtum Nr.', 'Misconception no.'), min: 1, max: MYTHS, step: 1, default: 1, visibleIf: (v) => v.mode === 'irrtum' },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '99', maxLength: 3, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 8, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'pprev', label: L('Vorige Person', 'Previous person'), visibleIf: (v) => v.mode === 'link' },
    { id: 'pnext', label: L('Nächste Person', 'Next person'), primary: true, visibleIf: (v) => v.mode === 'link' },
    { id: 'all', label: L('Alles geben', 'Give everything'), visibleIf: (v) => v.mode === 'sparen' },
    { id: 'need', label: L('Nur das Nötige', 'Only what is needed'), primary: true, visibleIf: (v) => v.mode === 'sparen' },
    { id: 'fnext', label: L('Nächster Fall', 'Next case'), primary: true, visibleIf: (v) => v.mode === 'rechte' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'link'
      ? L('Merkmale antippen: an, gröber, weg. Die Zahl der passenden Zeilen ändert sich sofort.', 'Tap the details: on, coarser, off. The number of matching rows changes at once.')
      : v.mode === 'verfolgen'
        ? L('Mit „Nächster Schritt“ Seiten besuchen. Einstellungen antippen und vergleichen.', 'Visit pages with “Next step”. Tap the settings and compare.')
        : v.mode === 'tag'
          ? L('Spur antippen oder abspielen. „Wahrheit zeigen“ deckt falsche Schlüsse auf.', 'Tap a trace or press play. “Show the truth” reveals wrong conclusions.')
          : v.mode === 'sparen'
            ? L('Angaben antippen und überlegen, was der Zweck braucht.', 'Tap details and think about what the purpose needs.')
            : v.mode === 'rechte'
              ? L('Fall lesen und den passenden Grundsatz antippen. Entwurf, keine Rechtsberatung.', 'Read the case and tap the principle. Draft, not legal advice.')
              : v.mode === 'irrtum'
                ? L('Behauptung antippen und das Gegenbeispiel prüfen.', 'Tap a claim and check the counterexample.')
                : L('Aufgabe lesen, antworten, dann „Prüfen“.', 'Read the task, answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 560);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang: ctx.lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit im laufenden Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;
    let task: TraceTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    let lastItem = -1;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const length = () => stepCount(mode());
    /** `st` darf größer sein als die Ansicht lang ist: dann gilt der letzte Schritt. */
    const step = (): number => Math.max(1, Math.min(length(), clampInt(p.st, 1, 999, 999)));

    const levels = (): Levels => ({ plz: p.pz as PlzLevel, birth: p.gb as BirthLevel, sex: !!p.gs });
    const linkState = (): LinkState => ({ target: person(Number(p.wo)), levels: levels(), hidden: veiled() });
    const settings = (): TrackSettings => ({ cookies: !!p.ck, privateWindow: !!p.pv, clear: !!p.cl, blocker: !!p.bl });
    const trackState = (): TrackState => ({ settings: settings(), step: step(), hidden: veiled() });
    const dayState = (): DayState => ({ step: step(), truth: !!p.wr, noPlace: !!p.nf, hidden: veiled() });
    const appId = (): AppId => (APP_IDS.includes(p.sz as AppId) ? (p.sz as AppId) : 'lampe');
    const minState = (): MinState => ({ app: appId(), bits: String(p.gi).replace(/[^01]/g, ''), explain: !!p.er, last: lastItem, hidden: veiled() });
    const rightsState = (): RightsState => ({ which: clampInt(p.fa, 0, CASES.length, 0), answer: String(p.an), hidden: veiled() });
    const mythState = (): MythState => ({ which: clampInt(p.ir, 1, MYTHS, 1), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'link':
          return linkMessage(tv, linkState());
        case 'verfolgen':
          return trackMessage(tv, trackState());
        case 'tag':
          return dayMessage(tv, dayState());
        case 'sparen':
          return minMessage(tv, minState());
        case 'rechte':
          return rightsMessage(tv, rightsState());
        case 'irrtum':
          return mythMessage(tv, mythState());
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    function goTo(k: number): void {
      const next = Math.max(1, Math.min(length(), k));
      if (next !== step() || Number(p.st) !== next) ctx.set({ st: String(next) });
      ctx.announce(`${tr('stepOf', { i: next, n: length() })}: ${message()}`);
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const n = Number(id.replace(/^\D+/, ''));
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id.startsWith('app')) {
        lastItem = -1;
        ctx.set({ sz: APP_IDS.find((a) => a === id.slice(3)) ?? 'lampe', gi: '' });
      } else if (id.startsWith('it')) {
        lastItem = n;
        ctx.set({ gi: toggleBit(appId(), minState().bits, n) });
      } else if (id === 'cplz') ctx.set({ pz: p.pz === '5' ? '2' : p.pz === '2' ? '0' : '5' });
      else if (id === 'cbirth') ctx.set({ gb: p.gb === 'd' ? 'j' : p.gb === 'j' ? 'a' : p.gb === 'a' ? '0' : 'd' });
      else if (id === 'csex') ctx.set({ gs: !p.gs });
      else if (id === 'tcookies') ctx.set({ ck: !p.ck });
      else if (id === 'tprivate') ctx.set({ pv: !p.pv });
      else if (id === 'tclear') ctx.set({ cl: !p.cl });
      else if (id === 'tblock') ctx.set({ bl: !p.bl });
      else if (id === 'dtruth') ctx.set({ wr: !p.wr });
      else if (id.startsWith('ir')) ctx.set({ ir: n });
      else if (id.startsWith('p')) ctx.set({ wo: n });
      else if (id.startsWith('v') || id.startsWith('d')) ctx.set({ st: String(n) });
      else if (id.startsWith('r')) ctx.set({ an: String(n) });
      ctx.announce(message());
      refresh();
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

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const done = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid' || done) return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }

    /* ---------------- Anzeige ---------------- */
    function result(): string | null {
      switch (mode()) {
        case 'link':
          return veiled() ? '?' : linkMessage(tv, linkState());
        case 'verfolgen':
          return veiled() ? '?' : trackSummary(tv, { ...trackState(), step: TRACK_STEPS });
        case 'tag':
          return veiled() ? '?' : p.wr ? dayMessage(tv, dayState()) : null;
        case 'sparen':
          return veiled() ? '?' : minMessage(tv, minState());
        case 'rechte':
          return veiled() && Number(p.fa) > 0 ? '?' : rightsVerdict(rightsState()) === 'ok' ? rightsMessage(tv, rightsState()) : null;
        case 'irrtum':
          return veiled() ? '?' : mythMessage(tv, mythState());
        default:
          return null;
      }
    }

    function updateReadouts(): void {
      ctx.readout('info', mode() === 'link' || mode() === 'sparen' ? tr(mode() === 'link' ? 'lTitle' : 'mTitle') : message());
      ctx.readout('res', result());
    }
    const LABELS: Record<Mode, string> = { link: 'canvasLink', verfolgen: 'canvasTrack', tag: 'canvasDay', sparen: 'canvasMin', rechte: 'canvasRights', irrtum: 'canvasMyths', ueben: 'canvasQuiz' };
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(LABELS[mode()]));
      updateReadouts();
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        // Andere Ansicht: Der Ablauf zeigt wieder das Ende
        if (source === 'input' && any('mode') && !changed.has('st')) ctx.set({ st: '99' });
        if (source === 'input' && changed.has('fa') && !changed.has('an')) ctx.set({ an: '' });
        if (source === 'input' && changed.has('sz') && !changed.has('gi')) ctx.set({ gi: '' });
        if (fresh || any('mode')) {
          ctx.clock.pause();
          clockT = null;
          lastItem = -1;
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'last') {
          ctx.clock.pause();
          clockT = null;
          // Vom Ende aus beginnt „Nächster Schritt“ wieder vorn
          goTo(id === 'first' ? 1 : id === 'last' ? length() : id === 'prev' ? step() - 1 : step() >= length() ? 1 : step() + 1);
        } else if (id === 'pprev' || id === 'pnext') {
          const n = PEOPLE.length;
          const cur = person(Number(p.wo)).n - 1;
          ctx.set({ wo: ((cur + (id === 'pnext' ? 1 : n - 1)) % n) + 1 });
          ctx.announce(message());
        } else if (id === 'all') {
          ctx.set({ gi: '' });
          lastItem = -1;
        } else if (id === 'need') {
          ctx.set({ gi: onlyNeeded(appId()) });
          lastItem = -1;
        } else if (id === 'fnext') ctx.set({ fa: (clampInt(p.fa, 0, CASES.length, 0) % CASES.length) + 1, an: '' });
        else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!hasSteps(p)) {
          ctx.clock.pause();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= length()) goTo(1);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= stepSeconds) {
          if (step() >= length()) {
            clockT = null;
            ctx.clock.pause();
          } else {
            clockT = 0;
            goTo(step() + 1);
          }
        }
        refresh();
      },
      resetTime() {
        clockT = null;
        if (hasSteps(p)) goTo(1);
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'ueben') drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        else if (m === 'link') drawLink(v, r, linkState());
        else if (m === 'verfolgen') drawTrack(v, r, trackState());
        else if (m === 'tag') drawDay(v, r, dayState());
        else if (m === 'sparen') drawMin(v, r, minState());
        else if (m === 'rechte') drawRights(v, r, rightsState());
        else drawMyths(v, r, mythState());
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

