import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { COLORS, MOTIF_KEYS, PAINTING_KEYS, readPicture, SHADE_KEYS, SMALL, writePicture, type Motif, type Painting, type Shade } from './motifs';
import { PRESETS } from './presets';
import { percent } from './rle';
import { CHOICES, drawLoss, lossMessage, lossView, type Levels } from './scene-loss';
import { drawMotifs, K_MAX, motifMessage, motifView, type Reading } from './scene-motifs';
import { drawPaint, paintMessage, paintView, type RowEnd } from './scene-paint';
import { drawQuiz } from './scene-quiz';
import { drawText, MAX_OUT, MAX_TEXT, textMessage, textView, type Direction } from './scene-text';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['bild', 'text', 'motive', 'verlust', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
/** Auswahl aus Texten, die es schon gibt: Wert und Schlüssel. */
const named = (list: readonly (readonly [string, string])[]) => list.map(([value, key]) => ({ value, label: L((STRINGS.de as Values)[key] as string, (STRINGS.en as Values)[key] as string) }));
/** Alles gepackt: mehr Läufe als Pixel gibt es nicht. */
const ALL = SMALL * SMALL;
/**
 * Kompression mit Lauflängen: Bilder und Texte packen, günstige und ungünstige
 * Motive vergleichen, Farben verringern (verlustbehaftet).
 */
export default defineSimulation({
  id: 'lauflaengencodierung',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bild', label: L('Bild packen', 'Pack a picture') },
        { value: 'text', label: L('Text packen', 'Pack text') },
        { value: 'motive', label: L('Bilder vergleichen', 'Compare pictures') },
        { value: 'verlust', label: L('Farben verringern', 'Reduce colours') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bild',
    },
    // Bild packen: Vorlage, eigenes Bild, Stift, Zeilenende, gepackte Läufe
    {
      key: 'pm',
      type: 'choice',
      label: L('Vorlage', 'Template'),
      options: [
        { value: 'flagge', label: L('Flagge', 'Flag') },
        { value: 'herz', label: L('Herz', 'Heart') },
        { value: 'haus', label: L('Haus', 'House') },
        { value: 'pfeil', label: L('Pfeil', 'Arrow') },
        { value: 'schach', label: L('Schachbrett', 'Chess board') },
        { value: 'leer', label: L('leeres Blatt', 'blank sheet') },
      ],
      default: 'flagge',
      visibleIf: is('bild'),
    },
    { key: 'pd', type: 'text', label: L('Bild', 'Picture'), default: '', maxLength: ALL, control: false },
    {
      key: 'pc',
      type: 'choice',
      label: L('Antippen malt', 'Tapping paints'),
      options: named(Array.from({ length: COLORS }, (_, i) => [String(i), `c${i}`] as const)),
      default: '1',
      visibleIf: is('bild'),
    },
    {
      key: 'pe',
      type: 'choice',
      label: L('Am Zeilenende', 'At the end of a row'),
      options: [
        { value: 'neu', label: L('neuen Lauf beginnen', 'start a new run') },
        { value: 'weiter', label: L('weiterzählen', 'keep counting') },
      ],
      default: 'neu',
      visibleIf: is('bild'),
    },
    { key: 'ps', type: 'text', label: L('Gepackte Läufe', 'Packed runs'), default: '0', maxLength: 2, control: false },
    // Text packen: Richtung, Text, gepackter Text, Eins weglassen
    {
      key: 'td',
      type: 'choice',
      label: L('Richtung', 'Direction'),
      options: [
        { value: 'packen', label: L('packen', 'pack') },
        { value: 'entpacken', label: L('entpacken', 'unpack') },
      ],
      default: 'packen',
      visibleIf: is('text'),
    },
    { key: 'tx', type: 'text', label: L('Text (A bis Z)', 'Text (A to Z)'), default: 'AAAABBBCCD', maxLength: MAX_TEXT, visibleIf: (v) => v.mode === 'text' && v.td === 'packen' },
    { key: 'ts', type: 'boolean', label: L('Die Zahl 1 weglassen', 'Leave out the number 1'), default: false, visibleIf: (v) => v.mode === 'text' && v.td === 'packen' },
    { key: 'tp', type: 'text', label: L('Gepackter Text', 'Packed text'), default: '12W3S9W', maxLength: MAX_OUT, visibleIf: (v) => v.mode === 'text' && v.td === 'entpacken' },
    // Bilder vergleichen: Motiv, Leserichtung, Bits für die Länge
    { key: 'mm', type: 'choice', label: L('Motiv', 'Picture'), options: named(MOTIF_KEYS.map((m) => [m, `m_${m}`] as const)), default: 'quer', visibleIf: is('motive') },
    {
      key: 'md',
      type: 'choice',
      label: L('Gelesen wird', 'Reading goes'),
      options: [
        { value: 'zeilen', label: L('Zeile für Zeile', 'row by row') },
        { value: 'spalten', label: L('Spalte für Spalte', 'column by column') },
      ],
      default: 'zeilen',
      visibleIf: is('motive'),
    },
    { key: 'mk', type: 'number', label: L('Bits für die Länge', 'Bits for the length'), min: 1, max: K_MAX, step: 1, default: 4, visibleIf: is('motive') },
    // Farben verringern: Bild und Stufen
    {
      key: 'vm',
      type: 'choice',
      label: L('Bild', 'Picture'),
      options: [
        { value: 'foto', label: L('Landschaft (Foto)', 'Landscape (photo)') },
        { value: 'kugel', label: L('Kugel im Licht', 'Sphere in the light') },
        { value: 'abend', label: L('Sonnenuntergang', 'Sunset') },
      ],
      default: 'foto',
      visibleIf: is('verlust'),
    },
    { key: 'vn', type: 'choice', label: L('Farbstufen', 'Colour levels'), options: CHOICES.map((n) => ({ value: String(n), label: L(String(n), String(n)) })), default: '4', visibleIf: is('verlust') },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'next', label: L('Nächster Lauf', 'Next run'), primary: true, visibleIf: is('bild') },
    { id: 'all', label: L('Alles packen', 'Pack everything'), visibleIf: is('bild') },
    { id: 'reset', label: L('Von vorn', 'Start again'), visibleIf: (v) => v.mode === 'bild' && Number(v.ps) > 0 },
    { id: 'turn', label: L('Ergebnis entpacken', 'Unpack the result'), primary: true, visibleIf: (v) => v.mode === 'text' && v.td === 'packen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      bild: L('Pixel antippen und malen, dann Lauf für Lauf packen.', 'Tap pixels to paint, then pack run by run.'),
      text: L('Eigenen Text eintragen: Wann wird er kürzer, wann länger?', 'Enter your own text: when does it get shorter, when longer?'),
      motive: L('Motiv und Leserichtung wechseln: Was bleibt übrig?', 'Change picture and reading direction: what remains?'),
      verlust: L('Farbstufen verringern und Bild und Größe vergleichen.', 'Reduce the colour levels and compare picture and size.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.bild;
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
    const steps = () => (/^\d+$/.test(String(p.ps)) ? Number(p.ps) : 0);
    const paint = () => ({ ...paintView(readPicture(String(p.pd), p.pm as Painting), p.pe as RowEnd, steps()), hidden: veiled() });
    const words = () => ({ ...textView(p.td as Direction, String(p.tx), String(p.tp), Boolean(p.ts)), hidden: veiled() });
    const motifs = () => ({ ...motifView(p.mm as Motif, p.md as Reading, Number(p.mk)), hidden: veiled() });
    const loss = () => ({ ...lossView(p.vm as Shade, Number(p.vn) as Levels), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'bild':
          return paintMessage(tv, paint()).text;
        case 'text':
          return textMessage(tv, words()).text;
        case 'motive':
          return motifMessage(tv, motifs()).text;
        case 'verlust':
          return lossMessage(tv, loss()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else {
        const data = [...paint().data];
        const i = Number(id.slice(2));
        // Gleiche Farbe noch einmal: wieder weiß, wie mit einem Radierer
        data[i] = data[i] === Number(p.pc) ? 0 : Number(p.pc);
        ctx.set({ pd: writePicture(data, p.pm as Painting) });
        ctx.announce(message());
      }
      refresh();
    }
    /** Packt den nächsten Lauf; nach dem letzten bleibt auch ein neu gemaltes Bild ganz gepackt. */
    function packNext(): void {
      const s = paint();
      ctx.set({ ps: String(s.step + 1 >= s.runs.length ? ALL : s.step + 1) });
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
        case 'bild': {
          const s = paint();
          return tr('resBild', { r: s.runs.length, b: s.packed, a: s.plain, p: ctx.fmt.num(percent(s.packed, s.plain), 0) });
        }
        case 'text': {
          const s = words();
          return s.error ? '–' : tr('resText', { s: s.dir === 'packen' ? s.packed : s.word });
        }
        case 'motive': {
          const s = motifs();
          return tr('resMotive', { r: s.runs.length, p: ctx.fmt.num(s.percent, 0) });
        }
        case 'verlust': {
          const { row } = loss();
          return tr('resMotive', { r: row.runs, p: ctx.fmt.num(row.percent, 0) });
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
          // Neue Vorlage: Das eigene Bild gehörte zur alten
          if (changed.has('pm')) ctx.set({ pd: '' });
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
          if (id === 'next') packNext();
          else if (id === 'all') ctx.set({ ps: String(ALL) });
          else if (id === 'reset') ctx.set({ ps: '0' });
          // Verdeckt stünde der gepackte Text sonst als Angabe da
          else if (!veiled()) ctx.set({ td: 'entpacken', tp: words().packed });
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
        if (m === 'bild') drawPaint(v, r, paint());
        else if (m === 'text') drawText(v, r, words());
        else if (m === 'motive') drawMotifs(v, r, motifs());
        else if (m === 'verlust') drawLoss(v, r, loss());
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
