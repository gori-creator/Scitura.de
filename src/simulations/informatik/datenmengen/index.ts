import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { PRESETS } from './presets';
import { changeCount, drawFill, fillMessage, fillView, writeCounts } from './scene-fill';
import { drawNeed, needMessage, needView } from './scene-need';
import { drawOrder, nextThing, orderMessage, orderView } from './scene-order';
import { drawQuiz } from './scene-quiz';
import { drawTime, RUN, timeMessage, timeView } from './scene-time';
import { drawUnits, partner, unitsMessage, unitsView } from './scene-units';
import { BINARY, bytesPer, DECIMAL, SHRINK, short, sizeText, timeText, toggleFlag, unitName, type Factor, type Media, type Unit } from './size';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { FILES, LINES, ROUND, sorted, STORES } from './things';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['bedarf', 'einheiten', 'ordnen', 'dauer', 'voll', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
/** Regler zum Speicherbedarf erscheinen nur bei den passenden Medien. */
const needs =
  (...media: Media[]) =>
  (v: Values) =>
    v.mode === 'bedarf' && media.includes(v.me as Media);
const whole = (raw: unknown, fallback: number): number => (/^\d+$/.test(String(raw)) ? Number(raw) : fallback);
const same = (s: string) => ({ value: s, label: L(s, s) });
/**
 * Datenmengen: Speicherbedarf von Text, Bild, Ton und Video, Einheiten mit
 * 1000 und 1024, Größen ordnen, Übertragungsdauer, Speicher füllen.
 */
export default defineSimulation({
  id: 'datenmengen',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  animated: true,
  animatedIf: is('dauer'),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bedarf', label: L('Speicherbedarf', 'Storage needed') },
        { value: 'einheiten', label: L('Einheiten', 'Units') },
        { value: 'ordnen', label: L('Ordnen', 'Put in order') },
        { value: 'dauer', label: L('Übertragung', 'Transfer') },
        { value: 'voll', label: L('Speicher füllen', 'Fill the storage') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bedarf',
    },
    // Speicherbedarf: Medium und seine Größen
    {
      key: 'me',
      type: 'choice',
      label: L('Was wird gespeichert?', 'What is stored?'),
      options: [
        { value: 'text', label: L('Text', 'Text') },
        { value: 'bild', label: L('Bild', 'Picture') },
        { value: 'ton', label: L('Ton', 'Sound') },
        { value: 'video', label: L('Video', 'Video') },
      ],
      default: 'bild',
      visibleIf: is('bedarf'),
    },
    { key: 'pa', type: 'number', label: L('Seiten', 'Pages'), min: 1, max: 1000, step: 1, default: 300, visibleIf: needs('text') },
    { key: 'ch', type: 'number', label: L('Zeichen je Seite', 'Characters per page'), min: 500, max: 4000, step: 100, default: 2000, visibleIf: needs('text') },
    {
      key: 're',
      type: 'choice',
      label: L('Pixel', 'Pixels'),
      options: ['640x480', '1920x1080', '4000x3000'].map((r) => ({ value: r, label: L(r.replace('x', ' × '), r.replace('x', ' × ')) })),
      default: '1920x1080',
      visibleIf: needs('bild', 'video'),
    },
    {
      key: 'bd',
      type: 'choice',
      label: L('Farbtiefe', 'Colour depth'),
      options: [
        { value: '1', label: L('1 Bit', '1 bit') },
        { value: '8', label: L('8 Bit', '8 bits') },
        { value: '24', label: L('24 Bit', '24 bits') },
      ],
      default: '24',
      visibleIf: needs('bild', 'video'),
    },
    {
      key: 'sr',
      type: 'choice',
      label: L('Messwerte je Sekunde', 'Samples per second'),
      options: ['8000', '22050', '44100'].map((x) => ({ value: x, label: L(short(Number(x), 'de'), short(Number(x), 'en')) })),
      default: '44100',
      visibleIf: needs('ton'),
    },
    { key: 'sb', type: 'choice', label: L('Bit je Messwert', 'Bits per sample'), options: ['8', '16', '24'].map(same), default: '16', visibleIf: needs('ton') },
    {
      key: 'st',
      type: 'choice',
      label: L('Kanäle', 'Channels'),
      options: [
        { value: '1', label: L('mono', 'mono') },
        { value: '2', label: L('stereo', 'stereo') },
      ],
      default: '2',
      visibleIf: needs('ton'),
    },
    { key: 'fr', type: 'choice', label: L('Bilder je Sekunde', 'Frames per second'), options: ['25', '30', '50'].map(same), default: '25', visibleIf: needs('video') },
    { key: 'se', type: 'number', label: L('Sekunden', 'Seconds'), min: 1, max: 600, step: 1, default: 60, visibleIf: needs('ton', 'video') },
    { key: 'zi', type: 'boolean', label: L('Komprimiert vergleichen', 'Compare compressed'), default: false, visibleIf: is('bedarf') },
    { key: 'dx', type: 'text', label: L('Verdoppelt', 'Doubled'), default: '', maxLength: 5, control: false },
    // Einheiten
    { key: 'ev', type: 'number', label: L('Zahl', 'Number'), min: 1, max: 1024, step: 1, default: 64, visibleIf: is('einheiten') },
    { key: 'eu', type: 'choice', label: L('Einheit', 'Unit'), options: [...DECIMAL, ...BINARY.slice(1)].map((u) => ({ value: u as string, label: L(u, unitName(u, 2, 'en')) })), default: 'GB', visibleIf: is('einheiten') },
    // Ordnen: Runde, richtig angetippte Dateien, letzte falsche Wahl
    { key: 'on', type: 'number', label: L('Runde', 'Round'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('ordnen') },
    { key: 'oc', type: 'text', label: L('Geordnet', 'In order'), default: '0', maxLength: 1, control: false },
    { key: 'ow', type: 'text', label: L('Letzte Wahl', 'Last choice'), default: '', maxLength: 1, control: false },
    // Übertragung: Datei, Verbindung, Fortschritt in Prozent
    {
      key: 'df',
      type: 'choice',
      label: L('Datei', 'File'),
      options: FILES.map((f) => ({ value: f.key, label: L(`${f.name.de} (${sizeText(f.bytes, 'de')})`, `${f.name.en} (${sizeText(f.bytes, 'en')})`) })),
      default: 'film',
      visibleIf: is('dauer'),
    },
    { key: 'dl', type: 'choice', label: L('Verbindung', 'Connection'), options: LINES.map((l) => ({ value: l.key, label: l.name })), default: 'c', visibleIf: is('dauer') },
    { key: 'dp', type: 'text', label: L('Fortschritt', 'Progress'), default: '0', maxLength: 3, control: false },
    { key: 'dg', type: 'text', label: L('Schätzung', 'Guess'), default: '', maxLength: 1, control: false },
    // Speicher füllen: Gerät und Anzahlen
    {
      key: 'vs',
      type: 'choice',
      label: L('Speicher', 'Storage'),
      options: STORES.map((s) => ({ value: s.key, label: L(`${s.name.de} (${sizeText(s.bytes, 'de')})`, `${s.name.en} (${sizeText(s.bytes, 'en')})`) })),
      default: 'stick',
      visibleIf: is('voll'),
    },
    { key: 'vc', type: 'text', label: L('Anzahlen', 'Counts'), default: '0.0.2000.1', maxLength: 23, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'plain', label: L('Verdoppeln zurücknehmen', 'Undo doubling'), visibleIf: (v) => is('bedarf')(v) && v.dx !== '' },
    { id: 'other', label: L('Andere Leiter', 'Other ladder'), primary: true, visibleIf: (v) => is('einheiten')(v) && v.eu !== 'Byte' },
    { id: 'fresh', label: L('Neue Dateien', 'New files'), primary: true, visibleIf: is('ordnen') },
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: is('ordnen', 'dauer') },
    { id: 'end', label: L('Zum Ende', 'To the end'), visibleIf: is('dauer') },
    { id: 'clear', label: L('Alles löschen', 'Delete everything'), visibleIf: is('voll') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      bedarf: L('Medium wählen und Faktoren antippen: Sie verdoppeln sich.', 'Choose a medium and tap factors: they double.'),
      einheiten: L('Eine Einheit antippen: Die Zahl bleibt, die Einheit wechselt.', 'Tap a unit: the number stays, the unit changes.'),
      ordnen: L('Tippe die Dateien an, die kleinste zuerst.', 'Tap the files, smallest first.'),
      dauer: L('Verbindung antippen, Zeit schätzen, dann „Abspielen“.', 'Tap a connection, guess the time, then “Play”.'),
      voll: L('Mit + und − laden und löschen, bis der Speicher voll ist.', 'Load and delete with + and − until the storage is full.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.bedarf;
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

    /** Laufende Übertragung: Anteil von 0 bis 1; `null` heißt: Es gilt der Wert aus dem Link. */
    let run: number | null = null;
    /** Verdeckt läuft die Übertragung nicht; die Meldung sagt, warum. */
    let blocked = false;

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    /** Einstellung, die verdeckt gezeigt wurde: Nach dem Aufdecken bleibt ihr Ergebnis stehen. */
    let asked = '';
    const topic = () => [p.mode, p.on, p.df, p.dl].join();

    /** Faktoren des gewählten Mediums. */
    function factors(): Factor[] {
      const n = (key: Factor['key'], raw: unknown): Factor => ({ key, value: Number(raw) });
      const [w, h] = String(p.re).split('x');
      switch (p.me as Media) {
        case 'text':
          return [n('pages', p.pa), n('chars', p.ch)];
        case 'bild':
          return [n('width', w), n('height', h), n('depth', p.bd)];
        case 'ton':
          return [n('rate', p.sr), n('sample', p.sb), n('channels', p.st), n('seconds', p.se)];
        default:
          return [n('width', w), n('height', h), n('depth', p.bd), n('frames', p.fr), n('seconds', p.se)];
      }
    }
    const need = () => ({ ...needView(p.me as Media, factors(), String(p.dx), Boolean(p.zi)), hidden: veiled() });
    const units = () => ({ ...unitsView(Number(p.ev), p.eu as Unit), hidden: veiled() });
    // Verdeckt darf nichts verraten, was schon geordnet ist
    const order = () => ({ ...orderView(Number(p.on), veiled() ? 0 : whole(p.oc, 0), veiled() ? '' : String(p.ow)), hidden: veiled() });
    const time = () => ({ ...timeView(String(p.df), String(p.dl), run ?? whole(p.dp, 0) / 100, whole(p.dg, -1)), hidden: veiled(), blocked });
    const store = () => ({ ...fillView(String(p.vs), String(p.vc)), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'bedarf':
          return needMessage(tv, need()).text;
        case 'einheiten':
          return unitsMessage(tv, units()).text;
        case 'ordnen':
          return orderMessage(tv, order()).text;
        case 'dauer':
          return timeMessage(tv, time()).text;
        case 'voll':
          return fillMessage(tv, store()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    /** Übertragung anhalten; `at` in Prozent wird gemerkt. */
    function stop(at: number): void {
      ctx.clock.pause();
      run = null;
      ctx.set({ dp: String(Math.round(at)) });
    }
    function pickFile(key: string): void {
      const s = order();
      if (nextThing(s)?.key === key) ctx.set({ oc: String(s.done.length + 1), ow: '' });
      else ctx.set({ ow: key });
    }
    function tap(id: string): void {
      blocked = false;
      const m = mode();
      const rest = id.slice(2);
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (m === 'bedarf') ctx.set({ dx: toggleFlag(String(p.dx), Number(rest), factors().length) });
      else if (m === 'einheiten') ctx.set({ eu: rest });
      else if (m === 'ordnen') pickFile(rest);
      else if (m === 'dauer') {
        if (id[0] === 'g') ctx.set({ dg: rest });
        else {
          stop(0);
          ctx.set({ dl: rest, dg: '' });
        }
      } else ctx.set({ vc: writeCounts(changeCount(store().counts, Number(rest[0]), rest[1] === 'm' ? -1 : 1)) });
      if (m !== 'ueben') ctx.announce(message());
      refresh();
    }
    /** Tippfläche an dieser Stelle; bei überlappenden zählt die nächste Mitte. */
    function hitAt(px: number, py: number): string | null {
      const inside = hits.filter(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
      const dist = ({ r }: { r: Rect }) => Math.hypot(px - r.x - r.w / 2, py - r.y - r.h / 2);
      return inside.sort((a, b) => dist(a) - dist(b))[0]?.id ?? null;
    }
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
      if (veiled()) asked = topic();
      const veil = asked === topic();
      switch (mode()) {
        case 'bedarf': {
          const s = need();
          const size = sizeText(s.bytes, lang);
          return s.packed ? tr('resZip', { s: size, z: sizeText(s.bytes / SHRINK[s.media], lang) }) : tr('resBedarf', { s: size, n: short(s.bytes, lang) });
        }
        case 'einheiten': {
          const s = units();
          const other = partner(s.unit);
          const a = `${short(s.value, lang)} ${unitName(s.unit, s.value, lang)}`;
          return s.unit === 'Byte' ? tr('eBits', { a, b: short(s.bytes * 8, lang) }) : tr('resUnits', { a, b: `${short(s.bytes / bytesPer(other), lang)} ${other}`, n: short(s.bytes, lang) });
        }
        case 'ordnen': {
          const s = order();
          return veil || s.done.length === ROUND
            ? sorted(s.list)
                .map((t) => t.name[lang])
                .join(' < ')
            : null;
        }
        case 'dauer': {
          const s = time();
          return veil || s.at >= 1 || s.guess >= 0 ? tr('resTime', { s: sizeText(s.file.bytes, lang), r: short(s.line.mbit, lang), t: timeText(s.total, lang) }) : null;
        }
        case 'voll': {
          const s = store();
          return tr(s.free < 0 ? 'resOver' : 'resFill', { s: sizeText(s.used, lang), f: sizeText(Math.abs(s.free), lang) });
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
        blocked = false;
        const first = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (changed.has('me') && !changed.has('dx')) ctx.set({ dx: '' });
          if (changed.has('on') && !changed.has('oc')) ctx.set({ oc: '0', ow: '' });
          if (any('df', 'dl') && !changed.has('dp')) {
            stop(0);
            ctx.set({ dg: '' });
          }
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || any('mode', 'dp')) run = null;
        if (first || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      tick(dt) {
        if (mode() !== 'dauer' || veiled()) {
          ctx.clock.pause();
          if (mode() === 'dauer') {
            blocked = true;
            ctx.announce(message());
            refresh();
          }
          return;
        }
        const at = time().at;
        // Nach dem Ende beginnt „Abspielen“ von vorn
        run = (at >= 1 ? 0 : at) + Math.min(dt, 0.1) / RUN;
        if (run >= 1) {
          stop(100);
          ctx.announce(message());
        }
        refresh();
      },
      action(id) {
        blocked = false;
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else {
          if (id === 'plain') ctx.set({ dx: '' });
          else if (id === 'other') ctx.set({ eu: partner(p.eu as Unit) });
          else if (id === 'fresh') ctx.set({ on: Number(p.on) >= 99 ? 1 : Number(p.on) + 1, oc: '0', ow: '' });
          else if (id === 'clear') ctx.set({ vc: '0.0.0.0' });
          else if (id === 'end') {
            if (veiled()) blocked = true;
            else stop(100);
          }
          else if (mode() === 'dauer') {
            stop(0);
            ctx.set({ dg: '' });
          } else ctx.set({ oc: '0', ow: '' });
          ctx.announce(message());
        }
        refresh();
      },
      hiddenChange() {
        blocked = false;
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
        if (m === 'bedarf') drawNeed(v, r, need());
        else if (m === 'einheiten') drawUnits(v, r, units());
        else if (m === 'ordnen') drawOrder(v, r, order());
        else if (m === 'dauer') drawTime(v, r, time());
        else if (m === 'voll') drawFill(v, r, store());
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
