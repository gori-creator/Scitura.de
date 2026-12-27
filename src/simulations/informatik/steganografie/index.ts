import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { FILLS, FOUND, LETTERS, type Fill } from './data';
import { cleanText, EVENTS, IMAGE_IDS, MAX_K, MAX_TEXT, PIXELS, WAYS, type Event, type ImageId, type Way } from './model';
import { PRESETS } from './presets';
import { compareMessage, compareState, drawCompare } from './scene-compare';
import { drawHide, hideMessage, hideState, pixelAt } from './scene-hide';
import { drawPlane, planeMessage, planeState, topSmooth } from './scene-plane';
import { drawQuiz } from './scene-quiz';
import { drawRead, readMessage, readState } from './scene-read';
import { drawText, readNow, textMessage, textState } from './scene-text';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['text', 'verstecken', 'auslesen', 'ebenen', 'vergleich', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, def: number, mode: Mode, help?: { de: string; en: string }) => ({
  key,
  type: 'number' as const,
  label,
  min,
  max,
  step: 1,
  default: def,
  visibleIf: is(mode),
  ...(help ? { help } : {}),
});
const DE = STRINGS.de as Record<string, string>;
const EN = STRINGS.en as Record<string, string>;
const choices = (list: readonly string[], prefix: string) => list.map((value) => ({ value, label: L(DE[prefix + value]!, EN[prefix + value]!) }));

/** Steganografie: Botschaften in Text und Pixelbildern verstecken, auslesen, entdecken und mit Verschlüsselung vergleichen. */
export default defineSimulation({
  id: 'steganografie',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.46 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'text', label: L('Im Text', 'In a text') },
        { value: 'verstecken', label: L('Verstecken', 'Hide') },
        { value: 'auslesen', label: L('Auslesen', 'Read out') },
        { value: 'ebenen', label: L('Bitebenen', 'Bit planes') },
        { value: 'vergleich', label: L('Vergleich', 'Comparison') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'verstecken',
    },
    // Im Text
    { key: 'ta', type: 'choice', label: L('Brief', 'Letter'), options: LETTERS.map((l) => ({ value: l.id, label: l.name })), default: 'rad', visibleIf: is('text') },
    num('tp', L('Buchstabe je Zeile (5 = letzter)', 'Letter of each line (5 = last)'), 1, 5, 3, 'text'),
    // Verstecken
    { key: 'tx', type: 'text', label: L('Nachricht', 'Message'), default: 'Hallo Mia', maxLength: MAX_TEXT, visibleIf: is('verstecken') },
    { key: 'im', type: 'choice', label: L('Bild', 'Picture'), options: choices(IMAGE_IDS, 'im_'), default: 'strand', visibleIf: is('verstecken', 'ebenen') },
    num('kb', L('Bits je Farbwert', 'Bits per colour value'), 1, MAX_K, 1, 'verstecken'),
    num('px', L('Pixel Nr.', 'Pixel no.'), 1, PIXELS, 1, 'verstecken'),
    // Auslesen
    { key: 'fb', type: 'choice', label: L('Gefundenes Bild', 'Found picture'), options: FOUND.map((f) => ({ value: f.id, label: f.name })), default: 'a', visibleIf: is('auslesen') },
    num('rs', L('Gelesene Bits', 'Bits read'), 0, 136, 0, 'auslesen'),
    // Bitebenen
    num('pl', L('Bit (1 = letztes, 8 = erstes)', 'Bit (1 = last, 8 = first)'), 1, 8, 1, 'ebenen'),
    // Bei verdeckter Antwort stünde die Lösung sonst im Regler
    { key: 'pm', type: 'choice', label: L('Nachricht im Bild', 'Message in the picture'), options: choices(FILLS, 'fill_'), default: 'ohne', control: false },
    // Vergleich
    { key: 'vw', type: 'choice', label: L('Verschickt', 'Sent'), options: choices(WAYS, 'way_'), default: 'steg', visibleIf: is('vergleich') },
    { key: 'vs', type: 'choice', label: L('Unterwegs', 'On the way'), options: choices(EVENTS, 'event_'), default: 'blick', visibleIf: is('vergleich') },
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, 999, 1, 'ueben'),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'bit', label: L('Nächstes Bit', 'Next bit'), primary: true, visibleIf: is('auslesen') },
    { id: 'char', label: L('Ganzes Zeichen', 'Whole character'), visibleIf: is('auslesen') },
    { id: 'all', label: L('Alles lesen', 'Read all'), visibleIf: is('auslesen') },
    { id: 'restart', label: L('Von vorn', 'Start again'), visibleIf: is('auslesen') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      text: L('Wähle, welcher Buchstabe jeder Zeile zählt.', 'Choose which letter of each line counts.'),
      verstecken: L('Tippe auf ein Pixel oben im Bild. Ändere Nachricht und Bits je Farbwert.', 'Tap a pixel at the top of the picture. Change the message and the bits per colour value.'),
      auslesen: L('Lies Bit für Bit. Je acht Bits ergeben ein Zeichen.', 'Read bit by bit. Eight bits make one character.'),
      ebenen: L('Wähle ein Bit, ein Bild und eine Nachricht. Vergleiche.', 'Choose a bit, a picture and a message. Compare.'),
      vergleich: L('Wähle, wie die Nachricht verschickt wird und was unterwegs passiert.', 'Choose how the message is sent and what happens on the way.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.verstecken;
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
    const mode = (): Mode => MODES.find((m) => m === p.mode) ?? 'verstecken';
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
    const text = () => textState(p.ta, Number(p.tp), veiled());
    const hide = () => ({ ...hideState(cleanText(p.tx), p.im as ImageId, Number(p.kb), Number(p.px) - 1), hidden: veiled() });
    const read = () => ({ ...readState(p.fb, Number(p.rs), lang), hidden: veiled() });
    const plane = () => ({ ...planeState(p.im as ImageId, Number(p.pl), p.pm as Fill), hidden: veiled() });
    const compare = () => ({ ...compareState(p.vw as Way, p.vs as Event, lang), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'text':
          return textMessage(tv, text()).text;
        case 'verstecken':
          return hideMessage(tv, hide()).text;
        case 'auslesen':
          return readMessage(tv, read()).text;
        case 'ebenen':
          return planeMessage(tv, plane()).text;
        case 'vergleich':
          return compareMessage(tv, compare()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string, x = 0, y = 0): void {
      const n = Number(id.replace(/^\D+/, ''));
      switch (mode()) {
        case 'text':
          if (id[0] === 'l') ctx.set({ ta: LETTERS[n]!.id });
          else ctx.set({ tp: n });
          break;
        case 'verstecken': {
          const area = hits.find((h) => h.id === id)?.r;
          if ((id === 'i' || id === 'j') && area) ctx.set({ px: pixelAt(area, x, y) + 1 });
          else ctx.set({ px: Math.min(PIXELS, Math.max(1, Number(p.px) + (id === 'next' ? 1 : -1))) });
          break;
        }
        case 'auslesen':
          ctx.set({ fb: FOUND[n]!.id, rs: 0 });
          break;
        case 'ebenen':
          if (id[0] === 'p') ctx.set({ pl: n });
          else if (id[0] === 'm') ctx.set({ im: IMAGE_IDS[n]! });
          else ctx.set({ pm: FILLS[n]! });
          break;
        case 'vergleich':
          if (id[0] === 'w') ctx.set({ vw: WAYS[n]! });
          else ctx.set({ vs: EVENTS[n]! });
          break;
        default:
          ctx.set({ qa: String(n) });
      }
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    // Stelle des letzten Tippens, um im Bild das Pixel zu finden
    let [lastX, lastY] = [0, 0];
    new TapTarget(surface, {
      hit: (px, py) => {
        [lastX, lastY] = [px, py];
        return hits.find((h) => inside(h.r, px, py))?.id ?? null;
      },
      onTap: (id) => tap(id, lastX, lastY),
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
    /** Ergebnis je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const n = (x: number) => ctx.fmt.num(x, 0);
      switch (mode()) {
        case 'text':
          return tr('resText', { w: readNow(tv, text()) });
        case 'verstecken': {
          const s = hide();
          return tr('resVerstecken', { c: n(s.diff.changed), u: n(s.diff.used), m: s.diff.max });
        }
        case 'auslesen': {
          const s = read();
          return tr(s.read >= s.total ? 'resAuslesen' : 'resAuslesenPart', { t: s.text || '–' });
        }
        case 'ebenen':
          return tr('resEbenen', { p: n(topSmooth(plane()) * 100) });
        case 'vergleich': {
          const q = compare().result;
          const say = (b: boolean) => tr(b ? 'yes' : 'no');
          return tr('resVergleich', { a: say(q.noticed), b: say(q.readable), c: say(q.received !== null) });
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
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(m === 'verstecken' && Number(p.kb) > 1 ? 'kMehrBits' : `k${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    return {
      update(changed, src) {
        const first = src === 'init' || src === 'replace';
        if (src === 'input') {
          if (changed.has('fb') && !changed.has('rs')) ctx.set({ rs: 0 });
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
        } else {
          const s = read();
          const next = id === 'bit' ? s.read + 1 : id === 'char' ? (Math.floor(s.read / 8) + 1) * 8 : id === 'all' ? s.total : 0;
          ctx.set({ rs: Math.min(s.total, next) });
          ctx.announce(message());
        }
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
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'text') drawText(v, r, text());
        else if (m === 'verstecken') drawHide(v, r, hide());
        else if (m === 'auslesen') drawRead(v, r, read());
        else if (m === 'ebenen') drawPlane(v, r, plane());
        else if (m === 'vergleich') drawCompare(v, r, compare());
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
