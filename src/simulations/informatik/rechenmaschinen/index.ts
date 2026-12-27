import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { EVENTS } from './history';
import { ABACUS_MAX, binary, BITS, COUNT_MAX, NAPIER_MAX, napierOf, readNumber, relayAdd, RESULT_MAX, SET_PLACES, SUMMAND_MAX, tapBead, turn, type Drum } from './model';
import { PRESETS } from './presets';
import { abacusMessage, abacusState, drawAbacus } from './scene-abacus';
import { drawDrum, drumMessage, type DrumState } from './scene-drum';
import { drawNapier, napierMessage } from './scene-napier';
import { drawQuiz } from './scene-quiz';
import { drawRelay, relayMessage, relayState } from './scene-relay';
import { drawTime, timeMessage } from './scene-time';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['abakus', 'staebchen', 'walze', 'relais', 'zeit', 'ueben'] as const;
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
/** Dauer einer Umdrehung in Millisekunden. */
const TURN_MS = 1100;

/** Rechenmaschinen der Geschichte: Abakus, Rechenstäbchen, Staffelwalze und Relais-Addierer zum Bedienen. */
export default defineSimulation({
  id: 'rechenmaschinen',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.46 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'abakus', label: L('Abakus', 'Abacus') },
        { value: 'staebchen', label: L('Rechenstäbchen', 'Napier’s bones') },
        { value: 'walze', label: L('Staffelwalze', 'Stepped drum') },
        { value: 'relais', label: L('Relais-Addierer', 'Relay adder') },
        { value: 'zeit', label: L('Zeitleiste', 'Timeline') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'abakus',
    },
    // Abakus: Die eingestellte Zahl hat keinen Regler, sonst stünde sie beim Ablesen schon da
    { key: 'aa', type: 'text', label: L('Eingestellte Zahl', 'Number set'), default: '358', maxLength: 6, control: false },
    num('ab', L('Diese Zahl addieren', 'Add this number'), 0, SUMMAND_MAX, 467, 'abakus'),
    { ...num('at', L('Addierte Stellen', 'Places added'), 0, 4, 0, 'abakus'), spoiler: true },
    // Rechenstäbchen
    num('nm', L('Zahl auf den Stäbchen', 'Number on the rods'), 1, NAPIER_MAX, 425, 'staebchen'),
    num('nf', L('Mal', 'Times'), 1, 99, 6, 'staebchen'),
    // Staffelwalze
    num('wd', L('Eingestellte Zahl', 'Number set'), 0, 10 ** SET_PLACES - 1, 34, 'walze'),
    num('wv', L('Schlitten (0 Einer, 1 Zehner, 2 Hunderter)', 'Carriage (0 ones, 1 tens, 2 hundreds)'), 0, 2, 0, 'walze'),
    { key: 'wr', type: 'text', label: L('Ergebniswerk', 'Result'), default: '', maxLength: 6, control: false },
    { key: 'wz', type: 'text', label: L('Zählwerk', 'Counter'), default: '', maxLength: 3, control: false },
    // Relais
    num('ra', L('Zahl A', 'Number A'), 0, 2 ** BITS - 1, 6, 'relais'),
    num('rb', L('Zahl B', 'Number B'), 0, 2 ** BITS - 1, 7, 'relais'),
    num('rp', L('Gezeigte Stelle (0 ganz rechts)', 'Place shown (0 is on the right)'), 0, BITS - 1, 0, 'relais'),
    // Zeitleiste
    { key: 'zt', type: 'choice', label: L('Meilenstein', 'Milestone'), options: EVENTS.map((e) => ({ value: e.id, label: e.name })), default: 'rechentafel', display: 'menu', visibleIf: is('zeit') },
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, 999, 1, 'ueben'),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'step', label: L('Nächste Stelle addieren', 'Add the next place'), primary: true, visibleIf: is('abakus') },
    { id: 'restart', label: L('Addition von vorn', 'Restart the addition'), visibleIf: is('abakus') },
    { id: 'zero', label: L('Abakus auf 0', 'Set abacus to 0'), visibleIf: is('abakus') },
    { id: 'clear', label: L('Werke löschen', 'Clear the machine'), visibleIf: is('walze') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      abakus: L('Tippe auf Perlen. Oder addiere Stelle für Stelle mit dem Knopf.', 'Tap beads. Or add place by place with the button.'),
      staebchen: L('Tippe auf eine Zeile, um mit dieser Zahl zu multiplizieren.', 'Tap a row to multiply by this number.'),
      walze: L('Stelle eine Zahl ein, drehe die Kurbel und verschiebe den Schlitten.', 'Set a number, turn the crank and shift the carriage.'),
      relais: L('Tippe auf 0 und 1. Wähle eine Stelle, um den Weg des Stroms zu sehen.', 'Tap 0 and 1. Choose a place to see the path of the current.'),
      zeit: L('Tippe auf einen Meilenstein.', 'Tap a milestone.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.abakus;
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
    const mode = (): Mode => MODES.find((m) => m === p.mode) ?? 'abakus';
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    /** Laufende Umdrehung: Bis sie fertig ist, zeigt die Maschine den Stand davor. */
    let spin: { before: Drum; start: number; dir: 1 | -1 } | null = null;
    let blocked = false;
    /** Abakus: Weiterzählen im verdeckten Zustand versucht. */
    let held = false;

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const abacus = () => ({ ...abacusState(readNumber(p.aa, ABACUS_MAX), Number(p.ab), Number(p.at)), hidden: veiled(), held });
    const napier = () => ({ ...napierOf(Number(p.nm), Number(p.nf)), hidden: veiled() });
    const drumNow = (): Drum => ({ setting: Number(p.wd), shift: Number(p.wv), result: readNumber(p.wr, RESULT_MAX), counter: readNumber(p.wz, COUNT_MAX) });
    const drum = (): DrumState => {
      const t = spin ? (performance.now() - spin.start) / TURN_MS : 1;
      if (t >= 1) spin = null;
      return { ...(spin ? spin.before : drumNow()), hidden: veiled(), blocked, spin: spin ? { t: Math.max(0, t), dir: spin.dir } : null };
    };
    const relay = () => ({ ...relayState(Number(p.ra), Number(p.rb), Number(p.rp)), hidden: veiled() });
    const time = () => ({
      index: Math.max(
        0,
        EVENTS.findIndex((e) => e.id === p.zt),
      ),
      hidden: veiled(),
    });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'abakus':
          return abacusMessage(tv, abacus()).text;
        case 'staebchen':
          return napierMessage(tv, napier()).text;
        case 'walze':
          return drumMessage(tv, { ...drumNow(), hidden: veiled(), blocked, spin: null }).text;
        case 'relais':
          return relayMessage(tv, relay()).text;
        case 'zeit':
          return timeMessage(tv, time()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function crank(dir: 1 | -1): void {
      const before = drumNow();
      const next = turn(before, dir);
      blocked = !next;
      spin = null;
      if (!next) return;
      if (!prefersReducedMotion()) spin = { before, start: performance.now(), dir };
      ctx.set({ wr: String(next.result), wz: String(next.counter) });
    }
    function tapDrum(id: string): void {
      if (id === 'turn' || id === 'back') return crank(id === 'turn' ? 1 : -1);
      blocked = false;
      spin = null;
      if (id === 'left' || id === 'right') ctx.set({ wv: Math.min(2, Math.max(0, Number(p.wv) + (id === 'left' ? 1 : -1))) });
      else {
        // Einstellräder laufen rund: nach 9 kommt 0
        const place = 10 ** Number(id[1]);
        const digit = Math.floor(Number(p.wd) / place) % 10;
        const next = (digit + (id.endsWith('+') ? 1 : 9)) % 10;
        ctx.set({ wd: Number(p.wd) + (next - digit) * place });
      }
    }
    function tap(id: string): void {
      held = false;
      const n = Number(id.replace(/^\D+/, ''));
      switch (mode()) {
        case 'abakus': {
          const [rod, bead] = id.slice(1).split('-').map(Number);
          ctx.set({ aa: String(tapBead(abacus().value, rod!, bead!)), at: 0 });
          break;
        }
        case 'staebchen':
          ctx.set({ nf: n });
          break;
        case 'walze':
          tapDrum(id);
          break;
        case 'relais':
          if (id[0] === 'p') ctx.set({ rp: n });
          else if (id[0] === 'a') ctx.set({ ra: Number(p.ra) ^ (1 << n), rp: n });
          else ctx.set({ rb: Number(p.rb) ^ (1 << n), rp: n });
          break;
        case 'zeit':
          ctx.set({ zt: EVENTS[n]!.id });
          break;
        default:
          ctx.set({ qa: String(n) });
      }
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    new TapTarget(surface, { hit: (px, py) => hits.find((h) => inside(h.r, px, py))?.id ?? null, onTap: tap });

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
        case 'abakus': {
          const { value, steps, start, add } = abacus();
          return tr(add ? 'resSumme' : 'resAbakus', { n: n(value), a: n(start), b: n(add), s: n(start + add), k: steps.filter((x) => x.carry).length });
        }
        case 'staebchen': {
          const s = napier();
          return tr('resStaebchen', { n: n(s.n), f: s.factor, p: n(s.product) });
        }
        case 'walze': {
          const s = drumNow();
          return tr('resWalze', { p: n(s.result), z: s.counter });
        }
        case 'relais': {
          const [a, b] = [Number(p.ra), Number(p.rb)];
          return tr('resRelais', { a, b, s: a + b, d: binary(a + b, BITS + (relayAdd(a, b)[BITS - 1]!.carryOut ? 1 : 0)) });
        }
        case 'zeit': {
          const e = EVENTS[time().index]!;
          return tr('resZeit', { n: e.name[lang], w: e.when[lang] });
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
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`k${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    return {
      update(changed, src) {
        const first = src === 'init' || src === 'replace';
        if (first) spin = null;
        held = false;
        if (src === 'input') {
          if (changed.has('ab') && !changed.has('at')) ctx.set({ at: 0 });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
          if (changed.has('wd') || changed.has('wv')) {
            spin = null;
            blocked = false;
          }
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
          // Verdeckt nicht weiter: Jede Stelle zeigt am Abakus mehr von der Summe
          held = id === 'step' && veiled();
          if (id === 'step') {
            if (!held) ctx.set({ at: Math.min(abacus().steps.length, abacus().step + 1) });
          } else if (id === 'restart') ctx.set({ at: 0 });
          else if (id === 'zero') ctx.set({ aa: '0', at: 0 });
          else {
            spin = null;
            blocked = false;
            ctx.set({ wr: '', wz: '' });
          }
          ctx.announce(message());
        }
        refresh();
      },
      hiddenChange() {
        held = false;
        refresh();
      },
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
        if (m === 'abakus') drawAbacus(v, r, abacus());
        else if (m === 'staebchen') drawNapier(v, r, napier());
        else if (m === 'walze') {
          drawDrum(v, r, drum());
          if (spin) ctx.requestRender();
        } else if (m === 'relais') drawRelay(v, r, relay());
        else if (m === 'zeit') drawTime(v, r, time());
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
