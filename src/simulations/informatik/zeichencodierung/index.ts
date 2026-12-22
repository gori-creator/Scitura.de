import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { charOf, kindOf, replaceAt, sizeOf, toField, visible } from './code';
import type { Lang, View } from './common';
import { PRESETS } from './presets';
import { asciiMessage, asciiView, drawAscii, MAX_ASCII } from './scene-ascii';
import { drawQuiz } from './scene-quiz';
import { drawSelf, selfMessage, selfView, type Direction } from './scene-self';
import { drawStream, MAX_STREAM, streamMessage, streamText, streamView } from './scene-stream';
import { byteList, drawUnicode, MAX_UNICODE, unicodeMessage, unicodeView } from './scene-unicode';
import { drawWrong, MAX_WRONG, readText, wrongMessage, wrongView, type Table } from './scene-wrong';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';
import { MAX_WORD, ownWord, SAMPLES, WORDS } from './words';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['ascii', 'strom', 'unicode', 'falsch', 'selbst', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const whole = (raw: unknown, fallback: number): number => (/^\d+$/.test(String(raw)) ? Number(raw) : fallback);
const TABLES = [
  { value: 'utf8', label: L('UTF-8', 'UTF-8') },
  { value: 'latin1', label: L('Latin-1', 'Latin-1') },
];
/**
 * Zeichencodierung: Text als ASCII-Codes und Bits, Codepunkte und UTF-8,
 * Zeichensalat durch die falsche Tabelle, selbst codieren und decodieren.
 */
export default defineSimulation({
  id: 'zeichencodierung',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ascii', label: L('ASCII', 'ASCII') },
        { value: 'strom', label: L('Bitstrom', 'Bit stream') },
        { value: 'unicode', label: L('Unicode', 'Unicode') },
        { value: 'falsch', label: L('Falsch gelesen', 'Misread') },
        { value: 'selbst', label: L('Selbst codieren', 'Encode it yourself') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'ascii',
    },
    // ASCII: Text, gewähltes Zeichen, Tabellenhälfte (leer = passend zum Zeichen)
    { key: 'ta', type: 'text', label: L('Text', 'Text'), default: 'Hallo 7b', maxLength: MAX_ASCII, visibleIf: is('ascii') },
    { key: 'ai', type: 'text', label: L('Zeichen', 'Character'), default: '0', maxLength: 2, control: false },
    { key: 'pg', type: 'text', label: L('Tabelle', 'Table'), default: '', maxLength: 1, control: false },
    // Bitstrom: Text, übersprungene Bits, Länge der Stücke
    { key: 'tb', type: 'text', label: L('Text', 'Text'), default: 'HALLO', maxLength: MAX_STREAM, visibleIf: is('strom') },
    { key: 'bs', type: 'number', label: L('Erster Schnitt nach … Bits', 'First cut after … bits'), min: 0, max: 7, step: 1, default: 3, visibleIf: is('strom') },
    {
      key: 'bl',
      type: 'choice',
      label: L('Bits je Zeichen', 'Bits per character'),
      options: [
        { value: '7', label: L('7', '7') },
        { value: '8', label: L('8', '8') },
      ],
      default: '8',
      visibleIf: is('strom'),
    },
    // Unicode: Text und gewähltes Zeichen
    { key: 'tu', type: 'text', label: L('Text', 'Text'), default: 'Aä€😀', maxLength: MAX_UNICODE, visibleIf: is('unicode') },
    { key: 'ui', type: 'text', label: L('Zeichen', 'Character'), default: '1', maxLength: 2, control: false },
    // Falsch gelesen: Text und die beiden Tabellen
    { key: 'tf', type: 'text', label: L('Text', 'Text'), default: 'Käse süß', maxLength: MAX_WRONG, visibleIf: is('falsch') },
    { key: 'wr', type: 'choice', label: L('Schreiben mit', 'Write with'), options: TABLES, default: 'utf8', visibleIf: is('falsch') },
    { key: 'rd', type: 'choice', label: L('Lesen mit', 'Read with'), options: TABLES, default: 'latin1', visibleIf: is('falsch') },
    { key: 'fx', type: 'text', label: L('Fehlendes Byte', 'Missing byte'), default: '', maxLength: 2, control: false },
    // Selbst codieren: Richtung, Wort, fertige Zeichen, Schalter, letzte falsche Wahl
    {
      key: 'dr',
      type: 'choice',
      label: L('Richtung', 'Direction'),
      options: [
        { value: 'hin', label: L('Buchstabe → Bits', 'Letter → bits') },
        { value: 'zurueck', label: L('Bits → Buchstabe', 'Bits → letter') },
      ],
      default: 'hin',
      visibleIf: is('selbst'),
    },
    {
      key: 'wo',
      type: 'choice',
      label: L('Wort', 'Word'),
      options: [...WORDS.map((w, i) => ({ value: String(i), label: L(`Wort ${i + 1} (${w.length} Zeichen)`, `Word ${i + 1} (${w.length} characters)`) })), { value: 'x', label: L('Eigenes Wort', 'Your own word') }],
      default: '0',
      visibleIf: is('selbst'),
    },
    {
      key: 'we',
      type: 'text',
      label: L('Eigenes Wort', 'Your own word'),
      default: 'Hut',
      maxLength: MAX_WORD,
      placeholder: L('A–Z, a–z, 0–9', 'A–Z, a–z, 0–9'),
      visibleIf: (v) => is('selbst')(v) && v.wo === 'x',
    },
    { key: 'sd', type: 'text', label: L('Fertig', 'Done'), default: '0', maxLength: 1, control: false },
    { key: 'sn', type: 'text', label: L('Schalter', 'Switches'), default: '0', maxLength: 3, control: false },
    { key: 'sx', type: 'text', label: L('Letzte Wahl', 'Last choice'), default: '', maxLength: 3, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'prev', label: L('Voriges Zeichen', 'Previous character'), visibleIf: is('ascii', 'unicode') },
    { id: 'next', label: L('Nächstes Zeichen', 'Next character'), primary: true, visibleIf: is('ascii', 'unicode') },
    { id: 'case', label: L('Groß ↔ klein', 'Capital ↔ small'), visibleIf: is('ascii') },
    { id: 'swap', label: L('Tabellen tauschen', 'Swap tables'), primary: true, visibleIf: is('falsch') },
    { id: 'whole', label: L('Fehlendes Byte zurück', 'Restore missing byte'), visibleIf: (v) => is('falsch')(v) && v.fx !== '' },
    { id: 'right', label: L('Mit der richtigen Tabelle lesen', 'Read with the right table'), visibleIf: is('falsch') },
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: is('selbst') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      ascii: L('Text eintippen, ein Zeichen antippen und seine Bits umschalten.', 'Type a text, tap a character and toggle its bits.'),
      strom: L('Verschiebe den ersten Schnitt, bis du ein Wort lesen kannst.', 'Move the first cut until you can read a word.'),
      unicode: L('Zeichen anhängen und antippen. Wie viele Byte braucht es?', 'Add characters and tap them. How many bytes do they need?'),
      falsch: L('Tabellen zum Schreiben und Lesen wählen. Oder ein Byte antippen: Dann geht es verloren.', 'Choose the tables for writing and reading. Or tap a byte: then it gets lost.'),
      selbst: L('Schalter antippen, bis der Code zum Buchstaben passt.', 'Tap the switches until the code fits the letter.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.ascii;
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
    /** Wort, das verdeckt gezeigt wurde: Nach dem Aufdecken bleibt sein Ergebnis stehen, auch wenn es nicht fertig ist. */
    let asked = '';
    /** Lob zum zuletzt richtig bestimmten Zeichen. */
    let praise = '';
    const topic = () => [p.mode, p.dr, p.wo, p.we].join();
    const ascii = () => ({ ...asciiView(String(p.ta), whole(p.ai, 0), String(p.pg)), hidden: veiled() });
    const uni = () => ({ ...unicodeView(String(p.tu), whole(p.ui, 0)), hidden: veiled() });
    const stream = () => ({ ...streamView(String(p.tb), Number(p.bs), Number(p.bl)), hidden: veiled() });
    const wrong = () => ({ ...wrongView(String(p.tf), p.wr as Table, p.rd as Table, p.fx === '' ? -1 : whole(p.fx, -1)), hidden: veiled() });
    const self = () => ({ ...selfView(p.wo === 'x' ? ownWord(String(p.we)) : (WORDS[Number(p.wo)] ?? WORDS[0]), p.dr as Direction, whole(p.sd, 0), whole(p.sn, 0), whole(p.sx, 0)), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'ascii':
          return asciiMessage(tv, ascii()).text;
        case 'strom':
          return streamMessage(tv, stream()).text;
        case 'unicode':
          return unicodeMessage(tv, uni()).text;
        case 'falsch':
          return wrongMessage(tv, wrong()).text;
        case 'selbst':
          return selfMessage(tv, self()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    /** Zeichen im ASCII-Text ersetzen; im leeren Text das erste schreiben. */
    function write(cp: number): void {
      const s = ascii();
      const old = s.cps.map((c) => charOf(toField(c))).join('');
      ctx.set({ ta: s.cps.length ? replaceAt(old, s.at, toField(cp)) : charOf(toField(cp)) });
    }
    /** Bei allen Buchstaben das Bit mit dem Wert 32 umschalten. */
    function flipCase(): void {
      const flip = (c: number) => (['upper', 'lower'].includes(kindOf(c)) ? c ^ 32 : c);
      const text = ascii().cps.map((c) => charOf(toField(flip(c))));
      ctx.set({ ta: text.join('') });
    }
    /** Zeichen `cp` im Wort versucht; richtig geht es mit dem nächsten weiter. */
    function attempt(cp: number, hit: boolean): void {
      const s = self();
      if (hit) {
        if (!s.hidden) praise = tr('sRight', { c: charOf(cp), n: cp });
        ctx.set({ sd: String(s.done + 1), sn: '0', sx: '' });
      } else ctx.set(s.dir === 'hin' ? { sn: String(cp) } : { sx: String(cp) });
    }
    function tap(id: string): void {
      const m = mode();
      praise = '';
      const rest = id.slice(2);
      const n = Number(rest);
      const kind = id[0];
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (kind === 'c') ctx.set({ ai: rest });
      else if (kind === 'u') ctx.set({ ui: rest });
      else if (kind === 'b') write((ascii().cps[ascii().at] ?? 0) ^ (1 << (7 - n)));
      else if (kind === 't') write(n);
      else if (kind === 'x') ctx.set({ fx: p.fx === rest ? '' : rest });
      else if (kind === 'k') ctx.set({ bs: n });
      else if (kind === 's') ctx.set({ pg: n ? rest : '' });
      else if (kind === 'i') {
        // Voll: das letzte Zeichen wird ersetzt
        const old = uni().cps.slice(0, MAX_UNICODE - 1);
        ctx.set({ tu: old.map(charOf).join('') + SAMPLES[n]!.c, ui: String(old.length) });
      } else {
        const s = self();
        const want = s.cps[s.done];
        const got = kind === 'q' ? s.now ^ (1 << (7 - n)) : n;
        if (want !== undefined) attempt(got, got === want);
      }
      if (m !== 'ueben') ctx.announce(praise || message());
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
        case 'ascii': {
          const { cps } = ascii();
          return cps.length ? tr('resCodes', { l: cps.map((c) => `${visible(c)} ${c > 127 ? '–' : c}`).join(' · ') }) : null;
        }
        case 'strom': {
          const s = stream();
          return s.cps.length ? tr('resRead', { t: streamText(s) }) : null;
        }
        case 'unicode': {
          const s = uni();
          return s.cps.length ? tr('resUtf', { l: byteList(s), n: sizeOf(s.text, 'utf8') ?? 0 }) : null;
        }
        case 'falsch': {
          const s = wrong();
          return s.cps.length ? tr('resRead', { t: readText(s) }) : null;
        }
        case 'selbst': {
          const s = self();
          return veil || s.done === s.cps.length ? tr('resCodes', { l: s.cps.map((c) => `${charOf(c)} ${c}`).join(' · ') }) : null;
        }
        default:
          return null;
      }
    }
    const cap = (m: Mode) => m[0]!.toUpperCase() + m.slice(1);
    /** Rückwärtsstrich und Unterstrich sollen im Ergebnisfeld als solche erscheinen. */
    const plain = (t: string | null) => t && t.replace(/_/g, '\\_');
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', plain(message()));
      // Die Idee würde bei verdeckten Aufgaben oft schon die Antwort verraten
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`i${cap(m)}`));
      ctx.readout('res', plain(result()));
      ctx.requestRender();
    }
    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Neuer Text: das zuletzt getippte Zeichen zeigen
          if (changed.has('ta') && !changed.has('ai')) ctx.set({ ai: String(Math.min(whole(p.ai, 0), Math.max(0, ascii().cps.length - 1))) });
          if (changed.has('bl') && p.bl === '7' && Number(p.bs) > 6) ctx.set({ bs: 6 });
          if (any('tf', 'wr') && !changed.has('fx')) ctx.set({ fx: '' });
          if (changed.has('tu') && !changed.has('ui')) ctx.set({ ui: String(Math.max(0, uni().cps.length - 1)) });
          if (any('dr', 'wo', 'we') && !changed.has('sd')) ctx.set({ sd: '0', sn: '0', sx: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || any('mode', 'dr', 'wo', 'we')) praise = '';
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
          praise = '';
          if (id === 'swap') ctx.set({ wr: String(p.rd), rd: String(p.wr) });
          else if (id === 'case') flipCase();
          else if (id === 'whole') ctx.set({ fx: '' });
          else if (id === 'right') ctx.set({ rd: String(p.wr) });
          else if (id === 'again') ctx.set({ sd: '0', sn: '0', sx: '' });
          else {
            const s = mode() === 'ascii' ? ascii() : uni();
            const n = Math.max(1, s.cps.length);
            ctx.set({ [mode() === 'ascii' ? 'ai' : 'ui']: String((s.at + (id === 'next' ? 1 : n - 1)) % n) });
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
        if (m === 'ascii') drawAscii(v, r, ascii());
        else if (m === 'strom') drawStream(v, r, stream());
        else if (m === 'unicode') drawUnicode(v, r, uni());
        else if (m === 'falsch') drawWrong(v, r, wrong());
        else if (m === 'selbst') drawSelf(v, r, self(), praise);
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
