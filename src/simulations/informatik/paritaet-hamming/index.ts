import { defineSimulation, prefersReducedMotion, seededRandom, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { METHODS, type Method } from './channel';
import type { Lang, View } from './common';
import { flip, ones, readBits, readSpots, toggle, writeSpots, type Parity } from './parity';
import { PRESETS } from './presets';
import { bitMessage, bitView, DATA_BITS, drawBit } from './scene-bit';
import { channelMessage, channelView, drawChannel } from './scene-channel';
import { drawGrid, gridMessage, gridView, repair, SIZES, writePicture } from './scene-grid';
import { drawHamming, hammingMessage, hammingView, sumLine } from './scene-hamming';
import { drawQuiz } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['bit', 'feld', 'hamming', 'kanal', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
/** Schlüssel der gekippten Stellen je Ansicht. */
const SPOTS: Partial<Record<Mode, 'pe' | 'fe' | 'he'>> = { bit: 'pe', feld: 'fe', hamming: 'he' };
/**
 * Fehler erkennen und korrigieren: Paritätsbit, Kreuzparität, Hamming-Code und
 * der Vergleich der Verfahren auf einer gestörten Leitung.
 */
export default defineSimulation({
  id: 'paritaet-hamming',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bit', label: L('Paritätsbit', 'Parity bit') },
        { value: 'feld', label: L('Kreuzparität', 'Two-dimensional parity') },
        { value: 'hamming', label: L('Hamming-Code', 'Hamming code') },
        { value: 'kanal', label: L('Kanal vergleichen', 'Compare on a channel') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bit',
    },
    // Paritätsbit: Daten, Regel, gekippte Stellen
    { key: 'pd', type: 'text', label: L('Daten (7 Bits)', 'Data (7 bits)'), default: '1000111', maxLength: DATA_BITS, visibleIf: is('bit') },
    {
      key: 'pk',
      type: 'choice',
      label: L('Zahl der Einsen soll sein', 'Number of ones should be'),
      options: [
        { value: 'gerade', label: L('gerade', 'even') },
        { value: 'ungerade', label: L('ungerade', 'odd') },
      ],
      default: 'gerade',
      visibleIf: is('bit'),
    },
    { key: 'pe', type: 'text', label: L('Gekippte Bits', 'Flipped bits'), default: '', maxLength: 8, control: false },
    // Kreuzparität: Größe, Bild, was Antippen bewirkt
    { key: 'fn', type: 'number', label: L('Zeilen und Spalten mit Daten', 'Rows and columns of data'), min: SIZES[0], max: SIZES.at(-1)!, step: 1, default: 5, visibleIf: is('feld') },
    {
      key: 'ft',
      type: 'choice',
      label: L('Antippen', 'Tapping'),
      options: [
        { value: 'kippen', label: L('kippt ein Bit unterwegs', 'flips a bit on the way') },
        { value: 'malen', label: L('ändert das gesendete Bild', 'changes the sent picture') },
      ],
      default: 'kippen',
      visibleIf: is('feld'),
    },
    { key: 'fd', type: 'text', label: L('Bild', 'Picture'), default: '', maxLength: 36, control: false },
    { key: 'fe', type: 'text', label: L('Gekippte Bits', 'Flipped bits'), default: '', maxLength: 49, control: false },
    // Hamming-Code: Daten, achtes Bit, gekippte Stellen
    { key: 'hd', type: 'text', label: L('Daten (4 Bits)', 'Data (4 bits)'), default: '1011', maxLength: 4, visibleIf: is('hamming') },
    { key: 'hx', type: 'boolean', label: L('Achtes Bit: Parität über alle', 'Eighth bit: parity over all'), default: false, visibleIf: is('hamming') },
    { key: 'he', type: 'text', label: L('Gekippte Bits', 'Flipped bits'), default: '', maxLength: 8, control: false },
    // Kanal: Verfahren, Störung, Zufall
    {
      key: 'km',
      type: 'choice',
      label: L('Verfahren', 'Method'),
      options: METHODS.map((m) => ({ value: m as string, label: L(STRINGS.de[`m_${m}`], STRINGS.en[`m_${m}`]) })),
      default: 'ohne',
      visibleIf: is('kanal'),
    },
    { key: 'kp', type: 'number', label: L('Störung: So viele Bits kippen', 'Noise: share of bits that flip'), unit: '%', min: 0, max: 30, step: 1, default: 5, visibleIf: is('kanal') },
    { key: 'ks', type: 'number', label: L('Durchgang Nr.', 'Run no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('kanal') },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'noise', label: L('Zufälliges Bit kippen', 'Flip a random bit'), primary: true, visibleIf: is('bit', 'feld', 'hamming') },
    { id: 'repair', label: L('Reparieren', 'Repair'), visibleIf: is('feld', 'hamming') },
    { id: 'clean', label: L('Störung entfernen', 'Remove errors'), visibleIf: (v) => Boolean(v[SPOTS[v.mode as Mode] ?? '']) },
    { id: 'again', label: L('Noch einmal senden', 'Send again'), primary: true, visibleIf: is('kanal') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      bit: L('Unten Bits antippen und kippen: Wird der Fehler bemerkt?', 'Tap bits below to flip them: is the error noticed?'),
      feld: L('Ein Bit antippen und sehen, welche Zeile und Spalte nicht mehr passt.', 'Tap a bit and see which row and column no longer match.'),
      hamming: L('Ein Bit kippen, im Wort oder in den Kreisen.', 'Flip a bit, in the word or in the circles.'),
      kanal: L('Verfahren wechseln und vergleichen. Dann die Störung verstärken.', 'Switch methods and compare. Then increase the noise.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.bit;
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
    const bit = () => ({ ...bitView(readBits(String(p.pd), DATA_BITS), p.pk as Parity, readSpots(String(p.pe), DATA_BITS + 1)), hidden: veiled() });
    const grid = () => {
      const n = Number(p.fn);
      return { ...gridView(n, String(p.fd), readSpots(String(p.fe), (n + 1) ** 2)), hidden: veiled() };
    };
    const hamming = () => ({ ...hammingView(readBits(String(p.hd), 4), Boolean(p.hx), readSpots(String(p.he), 8)), hidden: veiled() });
    const channel = () => ({ ...channelView(p.km as Method, Number(p.kp), Number(p.ks)), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'bit':
          return bitMessage(tv, bit()).text;
        case 'feld':
          return gridMessage(tv, grid()).text;
        case 'hamming':
          return hammingMessage(tv, hamming()).text;
        case 'kanal':
          return channelMessage(tv, channel()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    const spotKey = () => SPOTS[mode()];
    const spots = (): number[] => (mode() === 'bit' ? bit().spots : mode() === 'feld' ? grid().spots : hamming().spots);
    function setSpots(list: readonly number[]): void {
      const key = spotKey();
      if (key) ctx.set({ [key]: writeSpots(list) });
    }
    function tap(id: string): void {
      const n = Number(id.slice(2));
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id[0] === 'd') {
        // Neue Daten: Die Störung gehörte zur alten Nachricht
        if (mode() === 'bit') ctx.set({ pd: flip(bit().data, [n]).join(''), pe: '' });
        else ctx.set({ hd: flip(hamming().data, [n]).join(''), he: '' });
      } else if (id[0] === 'g' && p.ft === 'malen') {
        const s = grid();
        const row = Math.floor(n / s.w);
        const col = n % s.w;
        // Prüfbits ergeben sich von selbst
        if (row < s.n && col < s.n) ctx.set({ fd: writePicture(flip(s.data, [row * s.n + col]), s.n), fe: '' });
      } else setSpots(toggle(spots(), n));
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    /** Kippt ein zufälliges Bit, das noch richtig ist. */
    function addNoise(): void {
      const list = spots();
      const size = mode() === 'bit' ? DATA_BITS + 1 : mode() === 'feld' ? grid().got.length : hamming().got.length;
      const free = Array.from({ length: size }, (_, i) => i).filter((i) => !list.includes(i));
      if (!free.length) return;
      const rand = seededRandom(list.reduce((s, x) => s * 31 + x + 1, size) + ones(mode() === 'feld' ? grid().data : mode() === 'bit' ? bit().data : hamming().data) * 101);
      setSpots(toggle(list, free[Math.floor(rand() * free.length)]!));
    }
    /** Tut, was der Empfänger für richtig hält, auch wenn es falsch ist. */
    function runRepair(): void {
      // Verdeckt würde das Reparieren die gesuchte Stelle zeigen
      if (veiled()) return;
      const next = mode() === 'feld' ? repair(grid()) : hamming().out.fix ? toggle(hamming().spots, hamming().out.fix - 1) : null;
      if (next) setSpots(next);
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
      switch (mode()) {
        case 'bit': {
          const s = bit();
          return `${tr('resBit', { k: s.ones, w: tr(s.ones % 2 ? 'ungerade' : 'gerade') })}: ${tr(!s.spots.length ? 'okNone' : s.ok ? 'okMissed' : 'okSeen')}`;
        }
        case 'feld': {
          const s = grid();
          if (s.verdict.kind === 'spot') return tr('resSpot', { r: s.rows[0]! + 1, c: s.cols[0]! + 1 });
          return tr(s.verdict.kind === 'lost' ? 'resLost' : s.spots.length ? 'okMissed' : 'okNone');
        }
        case 'hamming': {
          const s = hamming();
          if (s.out.double) return tr('resHammingTwo');
          return tr(s.out.fix === 8 ? 'resHamming8' : s.out.fix ? 'resHamming' : 'resHammingOk', { l: sumLine(s.odd), d: s.out.data.join('') });
        }
        case 'kanal': {
          const { right, asked, wrong } = channel().count;
          return tr('resKanal', { a: right, b: asked, c: wrong });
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
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Neue Daten oder neue Größe: Die alten Störungen passen nicht mehr
          if (changed.has('pd') && !changed.has('pe')) ctx.set({ pe: '' });
          if (changed.has('fn')) ctx.set({ fd: '', fe: '' });
          if (any('hd', 'hx') && !changed.has('he')) ctx.set({ he: '' });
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
          if (id === 'noise') addNoise();
          else if (id === 'repair') runRepair();
          else if (id === 'clean') setSpots([]);
          else ctx.set({ ks: Number(p.ks) >= 99 ? 1 : Number(p.ks) + 1 });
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
        if (m === 'bit') drawBit(v, r, bit());
        else if (m === 'feld') drawGrid(v, r, grid());
        else if (m === 'hamming') drawHamming(v, r, hamming());
        else if (m === 'kanal') drawChannel(v, r, channel());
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
