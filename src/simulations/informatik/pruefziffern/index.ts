import { defineSimulation, prefersReducedMotion, seededRandom, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { FIRST, readPattern } from './barcode';
import { change, complete, digitText, MODULUS, readBody, type Kind } from './check';
import type { Lang, View } from './common';
import { PRESETS } from './presets';
import { barsMessage, barsView, drawBars, toggleBit, widths } from './scene-bars';
import { digitMessage, digitView, drawDigit, fullNumber } from './scene-digit';
import { drawError, errorMessage, errorView, hiddenError, tapDigit, writeTyped, type How } from './scene-error';
import { drawQr, nextPatch, qrMessage, qrView } from './scene-qr';
import { drawQuiz } from './scene-quiz';
import { LEVELS, MAX_TEXT, writePatches, type Level } from './qr';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['ziffer', 'fehler', 'strich', 'qr', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
/** Eingabe der Nummer erscheint nur bei der passenden Art. */
const kindIs = (kind: Kind) => (v: Values) => is('ziffer', 'fehler')(v) && v.nk === kind;
const whole = (raw: unknown, fallback: number): number => (/^\d+$/.test(String(raw)) ? Number(raw) : fallback);
/**
 * Prüfziffern: letzte Ziffer berechnen, Tippfehler erkennen (und wann nicht),
 * Aufbau des Strichcodes, Fehlerkorrektur im QR-Code.
 */
export default defineSimulation({
  id: 'pruefziffern',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ziffer', label: L('Prüfziffer', 'Check digit') },
        { value: 'fehler', label: L('Tippfehler', 'Typing errors') },
        { value: 'strich', label: L('Strichcode', 'Barcode') },
        { value: 'qr', label: L('QR-Code', 'QR code') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'ziffer',
    },
    // Nummer: Art und Ziffern ohne Prüfziffer
    {
      key: 'nk',
      type: 'choice',
      label: L('Art der Nummer', 'Kind of number'),
      options: [
        { value: 'ean', label: L('Strichcode (EAN-13)', 'Barcode (EAN-13)') },
        { value: 'isbn', label: L('Altes Buch (ISBN-10)', 'Old book (ISBN-10)') },
      ],
      default: 'ean',
      visibleIf: is('ziffer', 'fehler'),
    },
    {
      key: 'nr',
      type: 'text',
      label: L('Nummer ohne Prüfziffer (12 Ziffern)', 'Number without check digit (12 digits)'),
      default: '401234567890',
      maxLength: 16,
      visibleIf: (v) => is('strich')(v) || kindIs('ean')(v),
    },
    { key: 'ni', type: 'text', label: L('Nummer ohne Prüfziffer (9 Ziffern)', 'Number without check digit (9 digits)'), default: '316148410', maxLength: 12, visibleIf: kindIs('isbn') },
    { key: 'pg', type: 'text', label: L('Gewählte Prüfziffer', 'Chosen check digit'), default: '', maxLength: 2, control: false },
    // Tippfehler: Art des Fehlers und getippte Nummer
    {
      key: 'fa',
      type: 'choice',
      label: L('Fehler', 'Error'),
      options: [
        { value: 'aendern', label: L('Ziffer ändern', 'Change a digit') },
        { value: 'tauschen', label: L('Nachbarn tauschen', 'Swap neighbours') },
      ],
      default: 'aendern',
      visibleIf: is('fehler'),
    },
    { key: 'fd', type: 'text', label: L('Getippt', 'Typed'), default: '', maxLength: 13, control: false },
    // Strichcode: gewählte Stelle und verändertes Muster
    { key: 'si', type: 'text', label: L('Stelle', 'Position'), default: '1', maxLength: 2, control: false },
    { key: 'sb', type: 'text', label: L('Muster', 'Pattern'), default: '', maxLength: 7, control: false },
    // QR-Code: Text, Stufe, Flecken
    { key: 'qt', type: 'text', label: L('Text (höchstens 7 Zeichen, ohne Umlaute)', 'Text (at most 7 characters, no accents)'), default: 'Schule', maxLength: MAX_TEXT, visibleIf: is('qr') },
    {
      key: 'ql',
      type: 'choice',
      label: L('Fehlerkorrektur', 'Error correction'),
      options: LEVELS.map((l) => ({ value: l as string, label: L(`Stufe ${l}`, `level ${l}`) })),
      default: 'M',
      visibleIf: is('qr'),
    },
    { key: 'qp', type: 'text', label: L('Flecken', 'Stains'), default: '', maxLength: 49, control: false },
    { key: 'qc', type: 'boolean', label: L('Daten und Korrektur färben', 'Colour data and correction'), default: false, visibleIf: is('qr') },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'nudge', label: L('Andere Nummer', 'Another number'), visibleIf: is('ziffer', 'strich') },
    { id: 'trick', label: L('Fehler, den niemand bemerkt', 'An error nobody notices'), primary: true, visibleIf: is('fehler') },
    { id: 'undo', label: L('Zurücksetzen', 'Reset'), visibleIf: (v) => (is('fehler')(v) && v.fd !== '') || (is('strich')(v) && v.sb !== '') },
    { id: 'stain', label: L('Fleck dazu', 'Add a stain'), primary: true, visibleIf: is('qr') },
    { id: 'clean', label: L('Flecken weg', 'Remove stains'), visibleIf: is('qr') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      ziffer: L('Ziffern antippen ändert die Nummer. Dann die Prüfziffer wählen.', 'Tap digits to change the number. Then choose the check digit.'),
      fehler: L('Ziffern antippen und Fehler einbauen: Werden sie bemerkt?', 'Tap digits to build in errors: are they noticed?'),
      strich: L('Eine Ziffer antippen, dann ihre sieben Streifen ansehen.', 'Tap a digit, then look at its seven strips.'),
      qr: L('Auf den Code tippen setzt oder entfernt einen Fleck.', 'Tap the code to add or remove a stain.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.ziffer;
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
    /** Einstellung, die verdeckt gezeigt wurde: Nach dem Aufdecken bleibt ihr Ergebnis stehen. */
    let asked = '';
    const topic = () => [p.mode, p.nk, p.nr, p.ni, p.si, p.sb, p.fd, p.qp, p.ql].join();

    const kind = () => (mode() === 'strich' ? 'ean' : (p.nk as Kind));
    const bodyKey = () => (kind() === 'ean' ? 'nr' : 'ni');
    const body = () => readBody(kind(), String(p[bodyKey()]));
    const digit = () => ({ ...digitView(kind(), body(), whole(p.pg, -1)), hidden: veiled() });
    const error = () => ({ ...errorView(kind(), complete(kind(), body()), String(p.fd), p.fa as How), hidden: veiled() });
    const bars = () => ({ ...barsView(body(), whole(p.si, 1), String(p.sb)), hidden: veiled() });
    const qr = () => ({ ...qrView(String(p.qt), p.ql as Level, String(p.qp), Boolean(p.qc)), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'ziffer':
          return digitMessage(tv, digit()).text;
        case 'fehler':
          return errorMessage(tv, error()).text;
        case 'strich':
          return barsMessage(tv, bars()).text;
        case 'qr':
          return qrMessage(tv, qr()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    /** Neue Nummer eintragen; Schätzung, Fehler und Muster gelten dann nicht mehr. */
    const setBody = (d: readonly number[]): void => ctx.set({ [bodyKey()]: d.join(''), pg: '', fd: '', sb: '' });
    function togglePatch(n: number): void {
      const list = qr().patches;
      ctx.set({ qp: writePatches(list.includes(n) ? list.filter((x) => x !== n) : [...list, n].sort((a, b) => a - b)) });
    }
    function tap(id: string): void {
      const n = Number(id.slice(2));
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id[0] === 'k') ctx.set({ pg: String(n) });
      else if (id[0] === 's') ctx.set({ si: String(n), sb: '' });
      else if (id[0] === 'm') {
        const s = bars();
        const bits = toggleBit(s.bits, n);
        ctx.set({ sb: bits === s.original ? '' : bits });
      } else if (id[0] === 'p') togglePatch(n);
      else if (mode() === 'ziffer') setBody(change(kind(), body(), n));
      else {
        const s = error();
        const typed = tapDigit(s, n);
        if (typed) ctx.set({ fd: writeTyped(typed, s.right) });
      }
      if (mode() !== 'ueben') ctx.announce(message());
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
        case 'ziffer': {
          const s = digit();
          return veil || s.solved ? tr('resZiffer', { d: digitText(s.check), n: fullNumber(s) }) : null;
        }
        case 'fehler': {
          const s = error();
          return tr(!s.wrong.length ? 'resRight' : s.valid ? 'resMissed' : 'resFound', { s: s.sum });
        }
        case 'strich': {
          const s = bars();
          const d = s.digits[s.index]!;
          if (!s.set) return tr('resFirst', { d, p: FIRST[d]! });
          const found = readPattern(s.bits);
          return found ? tr('resStrich', { d: found.digit, s: found.set, w: widths(s.bits) }) : tr('resNoDigit');
        }
        case 'qr': {
          const { words, limit, readable } = qr().damage;
          return tr('resQr', { n: words.length, k: limit, r: tr(readable ? 'readable' : 'unreadable') });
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
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(m === 'fehler' && kind() === 'isbn' ? 'iFehlerIsbn' : `i${cap(m)}`, { m: MODULUS[kind()] }));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (any('nk', 'nr', 'ni') && !any('pg', 'fd', 'sb')) ctx.set({ pg: '', fd: '', sb: '' });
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
          if (id === 'nudge') {
            const rand = seededRandom((Number(body().join('')) % 1e6) + 7);
            setBody(body().map((d, i) => (i < 3 && kind() === 'ean' ? d : Math.floor(rand() * 10))));
          } else if (id === 'trick') {
            const s = error();
            ctx.set({ fd: writeTyped(hiddenError(s.kind, s.right), s.right) });
          } else if (id === 'undo') ctx.set({ fd: '', sb: '' });
          else if (id === 'clean') ctx.set({ qp: '' });
          else {
            const n = nextPatch(qr().patches);
            if (n !== null) togglePatch(n);
          }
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
        if (m === 'ziffer') drawDigit(v, r, digit());
        else if (m === 'fehler') drawError(v, r, error());
        else if (m === 'strich') drawBars(v, r, bars());
        else if (m === 'qr') drawQr(v, r, qr());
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
