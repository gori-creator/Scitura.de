import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { gadgetOf, INPUT_MAX, INPUT_MIN, START, STEPS } from './eva';
import type { Role } from './hardware';
import { ACTIONS, MAX_ACTIONS, PROGRAMS, seconds, toggle, type Action } from './memory';
import { PRESETS } from './presets';
import { drawEva, evaData, evaMessage, type EvaView } from './scene-eva';
import { drawLoad, loadMessage, loadView, openGb, secText } from './scene-load';
import { drawParts, partsMessage, partsView } from './scene-parts';
import { drawQuiz } from './scene-quiz';
import { drawSave, saveMessage, saveView } from './scene-save';
import { drawSort, ITEMS, nextOpen, setAnswer, sortMessage, sortView } from './scene-sort';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['teile', 'eva', 'zuordnen', 'speichern', 'platz', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
/**
 * Aufbau des Computers: Bauteile und ihre Aufgaben, der Weg der Daten (EVA),
 * Speichern und Ausschalten, Platz im Arbeitsspeicher und Ladezeit.
 */
export default defineSimulation({
  id: 'computer-aufbau',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'teile', label: L('Bauteile', 'Parts') },
        { value: 'eva', label: L('EVA-Prinzip', 'IPO principle') },
        { value: 'zuordnen', label: L('Zuordnen', 'Sorting') },
        { value: 'speichern', label: L('Speichern', 'Saving') },
        { value: 'platz', label: L('Reicht der Platz?', 'Enough room?') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'teile',
    },
    // Bauteile: Die Kürzel stehen in `hardware.ts`
    {
      key: 'tg',
      type: 'choice',
      label: L('Gerät', 'Device'),
      options: [
        { value: 'pc', label: L('PC', 'PC') },
        { value: 'handy', label: L('Handy', 'Phone') },
      ],
      default: 'pc',
      visibleIf: is('teile'),
    },
    { key: 'tb', type: 'text', label: L('Bauteil', 'Part'), default: 'p', maxLength: 1, control: false },
    // EVA-Prinzip
    {
      key: 'eg',
      type: 'choice',
      label: L('Gerät', 'Device'),
      options: [
        { value: 'rechner', label: L('Taschenrechner', 'Calculator') },
        { value: 'wasch', label: L('Waschmaschine', 'Washing machine') },
        { value: 'kasse', label: L('Kasse', 'Checkout') },
        { value: 'foto', label: L('Handyfoto', 'Phone photo') },
        { value: 'spiel', label: L('Spielkonsole', 'Games console') },
      ],
      default: 'rechner',
      visibleIf: is('eva'),
    },
    { key: 'ez', type: 'number', label: L('Eingabewert', 'Input value'), min: INPUT_MIN, max: INPUT_MAX, step: 1, default: START.rechner, visibleIf: is('eva') },
    { key: 'es', type: 'number', label: L('Schritt', 'Step'), min: 1, max: 4, step: 1, default: 1, visibleIf: is('eva') },
    // Zuordnen
    { key: 'yi', type: 'number', label: L('Karte', 'Card'), min: 1, max: ITEMS.length, step: 1, default: 1, visibleIf: is('zuordnen') },
    { key: 'ya', type: 'text', label: L('Antworten', 'Answers'), default: '', maxLength: ITEMS.length, control: false },
    // Speichern: Ablauf als Buchstabenfolge, siehe `memory.ts`
    { key: 'sa', type: 'text', label: L('Ablauf', 'Sequence'), default: '', maxLength: MAX_ACTIONS, control: false },
    // Reicht der Platz?
    { key: 'pp', type: 'text', label: L('Offene Programme', 'Open programs'), default: 'b', maxLength: PROGRAMS.length, control: false },
    {
      key: 'pr',
      type: 'choice',
      label: L('Arbeitsspeicher', 'Main memory'),
      options: ['4', '8', '16', '32'].map((n) => ({ value: n, label: L(`${n} GB`, `${n} GB`) })),
      default: '8',
      visibleIf: is('platz'),
    },
    {
      key: 'pm',
      type: 'choice',
      label: L('Massenspeicher', 'Storage'),
      options: [
        { value: 'hdd', label: L('Festplatte', 'Hard disk') },
        { value: 'ssd', label: L('einfache SSD', 'Basic SSD') },
        { value: 'nvme', label: L('schnelle SSD', 'Fast SSD') },
      ],
      default: 'ssd',
      visibleIf: is('platz'),
    },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('eva') },
    { id: 'card', label: L('Nächste Karte', 'Next card'), primary: true, visibleIf: is('zuordnen') },
    { id: 'clear', label: L('Antworten löschen', 'Clear answers'), visibleIf: (v) => v.mode === 'zuordnen' && v.ya !== '' },
    { id: 'undo', label: L('Einen Schritt zurück', 'One step back'), visibleIf: (v) => v.mode === 'speichern' && v.sa !== '' },
    { id: 'fresh', label: L('Von vorn', 'Start again'), visibleIf: (v) => v.mode === 'speichern' && v.sa !== '' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      teile: L('Tippe ein Bauteil an und lies, was es macht.', 'Tap a part and read what it does.'),
      eva: L('Schicke die Daten Schritt für Schritt weiter und ändere den Eingabewert.', 'Send the data on step by step and change the input value.'),
      zuordnen: L('Kommen Daten hinein, heraus, oder bleiben sie da? Tippe die Rolle an.', 'Do data go in, come out, or stay? Tap the role.'),
      speichern: L('Öffne den Text, tippe ein Wort und schalte den Strom aus.', 'Open the text, type a word and switch the power off.'),
      platz: L('Öffne Programme und ändere den Arbeitsspeicher.', 'Open programs and change the main memory.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.teile;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Idee', 'Idea') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const stage = (): Rect => ({ x: 0, y: 0, w: surface.width, h: surface.height });
    const narrow = () => surface.width < 560;
    const parts = () => ({ ...partsView(String(p.tg), String(p.tb)), hidden: veiled() });
    const flow = (): EvaView => ({ gadget: gadgetOf(String(p.eg)), x: Number(p.ez), step: Number(p.es), hidden: veiled() });
    const sorted = () => ({ ...sortView(String(p.ya), Number(p.yi)), hidden: veiled() });
    const saved = () => ({ ...saveView(String(p.sa)), hidden: veiled() });
    const loaded = () => ({ ...loadView(String(p.pp), Number(p.pr), String(p.pm)), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'teile':
          return partsMessage(tv, parts()).text;
        case 'eva':
          return evaMessage(tv, flow()).text;
        case 'zuordnen':
          return sortMessage(tv, sorted()).text;
        case 'speichern':
          return saveMessage(tv, saved()).text;
        case 'platz':
          return loadMessage(tv, loaded()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const m = mode();
      const key = id.slice(1);
      if (m === 'ueben') ctx.set({ qa: id.slice(3) });
      else if (m === 'teile') ctx.set({ tb: key });
      else if (m === 'eva') ctx.set({ es: Number(key) });
      else if (m === 'speichern') {
        // Den bereinigten Ablauf fortsetzen; bei voller Länge fallen die Knöpfe weg
        const run = saved().run.join('');
        if (run.length < MAX_ACTIONS && ACTIONS.includes(key as Action)) ctx.set({ sa: run + key });
      } else if (m === 'platz') ctx.set({ pp: toggle(String(p.pp), key) });
      else if (id.startsWith('t')) ctx.set({ ya: setAnswer(String(p.ya), sorted().i, key as Role) });
      else ctx.set({ yi: Number(key) });
      if (m !== 'ueben') ctx.announce(message());
      refresh();
    }
    const hitAt = (px: number, py: number): string | null => hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null;
    new TapTarget(surface, { hit: hitAt, onTap: tap });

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
    /** Ergebnis je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      switch (mode()) {
        case 'teile': {
          const { part } = parts();
          return tr('resTeile', { n: part.name[lang], r: tr(`role_${part.role}`), j: tr(`job_${part.id}`) });
        }
        case 'eva': {
          const s = { ...flow(), hidden: false };
          return tr('resEva', { v: evaData(tv, s, 'V'), a: evaData(tv, s, 'A') });
        }
        case 'zuordnen': {
          const s = sorted();
          return s.done ? tr('resZuordnen', { r: s.right, n: s.done }) : tr('resNone');
        }
        case 'speichern': {
          const { state } = saved();
          return tr('resSpeichern', { a: state.ram === null ? tr('resEmpty') : tr('resWords', { n: state.ram }), n: state.disk });
        }
        case 'platz': {
          const s = loaded();
          return tr('resPlatz', { n: s.need, s: s.swap, t: secText(tv, seconds(openGb(s), s.drive)) });
        }
        default:
          return null;
      }
    }
    const cap = (m: Mode) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      // Die Idee würde bei verdeckten Aufgaben oft schon die Antwort verraten
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`i${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (source === 'input') {
          // Im Handy gibt es andere Bauteile, jedes Alltagsgerät hat seinen eigenen Startwert
          if (changed.has('tg')) ctx.set({ tb: parts().part.id });
          if (changed.has('eg')) ctx.set({ ez: START[gadgetOf(String(p.eg))], es: 1 });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'step') ctx.set({ es: Number(p.es) >= STEPS[flow().gadget].length ? 1 : Number(p.es) + 1 });
        else if (id === 'card') ctx.set({ yi: nextOpen(sorted().answers, sorted().i) });
        else if (id === 'clear') ctx.set({ ya: '', yi: 1 });
        else if (id === 'undo') ctx.set({ sa: saved().run.slice(0, -1).join('') });
        else if (id === 'fresh') ctx.set({ sa: '' });
        if (id !== 'check') ctx.announce(message());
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
          still: prefersReducedMotion(),
          compact: narrow(),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r = stage();
        const m = mode();
        if (m === 'teile') drawParts(v, r, parts());
        else if (m === 'eva') drawEva(v, r, flow());
        else if (m === 'zuordnen') drawSort(v, r, sorted());
        else if (m === 'speichern') drawSave(v, r, saved());
        else if (m === 'platz') drawLoad(v, r, loaded());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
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
