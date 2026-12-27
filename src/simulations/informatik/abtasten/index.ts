import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { nearestSample, plotRect } from './chart';
import type { Lang, View } from './common';
import { bytes } from './parts';
import { PRESETS } from './presets';
import { aliasMessage, aliasView, drawAlias } from './scene-alias';
import { drawQuant, gapText, quantMessage, quantView } from './scene-quant';
import { drawQuiz } from './scene-quiz';
import { drawSample, rateText, sampleMessage, sampleView, withUnit } from './scene-sample';
import { drawSize, duration, sizeMessage, sizeView } from './scene-size';
import { drawSort, ITEMS, nextOpen, setAnswer, sortMessage, sortView } from './scene-sort';
import { levels, MAX_BITS, MAX_SAMPLES, type Curve, type Fill } from './signal';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['zuordnen', 'abtasten', 'quant', 'alias', 'groesse', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
/**
 * Analog und digital: Kurven abtasten und quantisieren, falsche Töne bei zu
 * kleiner Abtastrate erkennen, Dateigröße berechnen.
 */
export default defineSimulation({
  id: 'abtasten',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zuordnen', label: L('Analog oder digital?', 'Analogue or digital?') },
        { value: 'abtasten', label: L('Abtasten', 'Sampling') },
        { value: 'quant', label: L('Quantisieren', 'Quantising') },
        { value: 'alias', label: L('Zu selten gemessen', 'Measured too rarely') },
        { value: 'groesse', label: L('Dateigröße', 'File size') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'abtasten',
    },
    { key: 'di', type: 'number', label: L('Karte', 'Card'), min: 1, max: ITEMS.length, step: 1, default: 1, visibleIf: is('zuordnen') },
    { key: 'da', type: 'text', label: L('Antworten', 'Answers'), default: '', maxLength: ITEMS.length, control: false },
    // Abtasten und Quantisieren teilen sich Kurve und Messpunkte
    {
      key: 'sc',
      type: 'choice',
      label: L('Kurve', 'Curve'),
      options: [
        { value: 'ton', label: L('Reiner Ton', 'Pure tone') },
        { value: 'klang', label: L('Klang aus zwei Tönen', 'Sound made of two tones') },
        { value: 'temp', label: L('Temperatur an einem Tag', 'Temperature over a day') },
        { value: 'herz', label: L('Herzschlag', 'Heartbeat') },
      ],
      default: 'ton',
      visibleIf: is('abtasten', 'quant'),
    },
    { key: 'sn', type: 'number', label: L('Zahl der Messwerte', 'Number of samples'), min: 4, max: MAX_SAMPLES, step: 1, default: 16, visibleIf: is('abtasten', 'quant') },
    {
      key: 'sf',
      type: 'choice',
      label: L('Lücken füllen', 'Fill the gaps'),
      options: [
        { value: 'treppe', label: L('Treppe', 'Staircase') },
        { value: 'linie', label: L('gerade verbinden', 'join with lines') },
      ],
      default: 'treppe',
      visibleIf: is('abtasten'),
    },
    { key: 'sb', type: 'number', label: L('Bittiefe (Bit)', 'Bit depth (bits)'), min: 1, max: MAX_BITS, step: 1, default: 3, visibleIf: is('quant') },
    { key: 'sk', type: 'number', label: L('Messpunkt', 'Sample'), min: 1, max: MAX_SAMPLES, step: 1, default: 3, visibleIf: is('abtasten', 'quant') },
    // Zu selten gemessen
    { key: 'af', type: 'number', label: L('Frequenz des Tons', 'Frequency of the tone'), unit: 'Hz', min: 100, max: 2000, step: 100, default: 700, visibleIf: is('alias') },
    { key: 'ar', type: 'number', label: L('Messwerte je Sekunde', 'Samples per second'), min: 500, max: 5000, step: 100, default: 1000, visibleIf: is('alias') },
    // Dateigröße
    {
      key: 'gr',
      type: 'choice',
      label: L('Abtastrate', 'Sampling rate'),
      options: [
        { value: '8000', label: L('8000 (Telefon)', '8000 (telephone)') },
        { value: '16000', label: L('16 000 (Sprache)', '16,000 (speech)') },
        { value: '44100', label: L('44 100 (CD)', '44,100 (CD)') },
        { value: '96000', label: L('96 000 (Studio)', '96,000 (studio)') },
      ],
      default: '44100',
      visibleIf: is('groesse'),
    },
    {
      key: 'gb',
      type: 'choice',
      label: L('Bittiefe', 'Bit depth'),
      options: [8, 16, 24].map((n) => ({ value: String(n), label: L(`${n} Bit`, `${n} bits`) })),
      default: '16',
      visibleIf: is('groesse'),
    },
    {
      key: 'gc',
      type: 'choice',
      label: L('Kanäle', 'Channels'),
      options: [
        { value: '1', label: L('1 (Mono)', '1 (mono)') },
        { value: '2', label: L('2 (Stereo)', '2 (stereo)') },
      ],
      default: '2',
      visibleIf: is('groesse'),
    },
    { key: 'gs', type: 'number', label: L('Dauer', 'Duration'), unit: 's', min: 10, max: 600, step: 10, default: 60, visibleIf: is('groesse') },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'card', label: L('Nächste Karte', 'Next card'), primary: true, visibleIf: is('zuordnen') },
    { id: 'clear', label: L('Antworten löschen', 'Clear answers'), visibleIf: (v) => v.mode === 'zuordnen' && v.da !== '' },
    { id: 'next', label: L('Nächster Messpunkt', 'Next sample'), primary: true, visibleIf: is('abtasten', 'quant') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      zuordnen: L('Schau die Karte an und tippe „analog“ oder „digital“ an.', 'Look at the card and tap “analogue” or “digital”.'),
      abtasten: L('Verändere die Zahl der Messwerte. Tippe einen Messpunkt an.', 'Change the number of samples. Tap a sample point.'),
      quant: L('Verändere die Bittiefe. Tippe einen Messpunkt an und lies die Bits ab.', 'Change the bit depth. Tap a sample point and read the bits.'),
      alias: L('Verkleinere die Abtastrate, bis ein falscher Ton entsteht.', 'Reduce the sampling rate until a wrong tone appears.'),
      groesse: L('Wähle Abtastrate, Bittiefe, Kanäle und Dauer und vergleiche.', 'Choose sampling rate, bit depth, channels and duration and compare.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.abtasten;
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
    const count = () => Number(p.sn);
    const sorted = () => ({ ...sortView(String(p.da), Number(p.di)), hidden: veiled() });
    const sampled = () => ({ ...sampleView(p.sc as Curve, count(), Number(p.sk), p.sf as Fill), hidden: veiled() });
    const quantised = () => ({ ...quantView(p.sc as Curve, count(), Number(p.sk), Number(p.sb)), hidden: veiled() });
    const folded = () => ({ ...aliasView(Number(p.af), Number(p.ar)), hidden: veiled() });
    const sized = () => ({ ...sizeView({ rate: Number(p.gr), bits: Number(p.gb), channels: Number(p.gc), seconds: Number(p.gs) }), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'zuordnen':
          return sortMessage(tv, sorted()).text;
        case 'abtasten':
          return sampleMessage(tv, sampled()).text;
        case 'quant':
          return quantMessage(tv, quantised()).text;
        case 'alias':
          return aliasMessage(tv, folded()).text;
        case 'groesse':
          return sizeMessage(tv, sized()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id === 'ana' || id === 'dig') {
        ctx.set({ da: setAnswer(String(p.da), sorted().i, id === 'ana' ? 'a' : 'd') });
        ctx.announce(message());
      } else if (id.startsWith('i')) {
        ctx.set({ di: Number(id.slice(1)) });
        ctx.announce(message());
      }
      else {
        // „sample“ kommt von der Tastatur: zum nächsten Messpunkt
        ctx.set({ sk: id === 'sample' ? (Number(p.sk) >= count() ? 1 : Number(p.sk) + 1) : Number(id.slice(1)) });
        ctx.announce(message());
      }
      refresh();
    }
    /** Im Diagramm zählt der nächste Messpunkt, sonst die Tippfläche. */
    function hitAt(px: number, py: number): string | null {
      const at = (r: Rect) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
      if (is('abtasten', 'quant')(p)) {
        const r = plotRect(narrow(), stage());
        return at(r) ? `s${nearestSample(r, px, count()) + 1}` : null;
      }
      return hits.find((h) => at(h.r))?.id ?? null;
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
      const { fmt } = ctx;
      switch (mode()) {
        case 'zuordnen': {
          const s = sorted();
          return s.done ? tr('resZuordnen', { r: s.right, n: s.done }) : tr('resNone');
        }
        case 'abtasten': {
          const s = sampled();
          return tr('resAbtasten', { n: count(), r: rateText(tv, s.curve, count()), g: fmt.num(s.gap * 100, 1), s: withUnit(tv, s.curve, s.seen) });
        }
        case 'quant': {
          const s = quantised();
          return tr('resQuant', { l: levels(s.bits), w: gapText(tv, s.curve, s.worst), x: count() * s.bits, n: count() });
        }
        case 'alias': {
          const { heard } = folded();
          return heard ? tr('resAlias', { x: fmt.num(heard, 0) }) : tr('resStill');
        }
        case 'groesse': {
          const s = sized();
          return tr('resGroesse', { b: bytes(tv, s.bytes), t: duration(s.rec.seconds), k: fmt.num(s.bitRate / 1000, 1) });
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
          if (changed.has('sn') && Number(p.sk) > count()) ctx.set({ sk: count() });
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
        } else if (id === 'card') tap(`i${nextOpen(sorted().answers, sorted().i)}`);
        else if (id === 'clear') ctx.set({ da: '', di: 1 });
        else tap('sample');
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
        if (m === 'zuordnen') drawSort(v, r, sorted());
        else if (m === 'abtasten') drawSample(v, r, sampled());
        else if (m === 'quant') drawQuant(v, r, quantised());
        else if (m === 'alias') drawAlias(v, r, folded());
        else if (m === 'groesse') drawSize(v, r, sized());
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
