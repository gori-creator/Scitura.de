import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { allowed, build, decode, finish, MAX_TEXT, readCodes, showSymbol } from './huffman';
import { PRESETS } from './presets';
import { ALL_STEPS, buildMessage, buildView, drawBuild } from './scene-build';
import { codeMessage, codeView, drawCode, type CodeKind } from './scene-code';
import { compareMessage, compareView, drawCompare, MAX_COUNT, NAMES, PROFILES, type Profile } from './scene-compare';
import { drawLzw, lzwMessage, lzwView } from './scene-lzw';
import { drawQuiz } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['baum', 'code', 'vergleich', 'lzw', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
/** Regler für die Anzahl eines Zeichens; der feste Schlüssel hält den Typ genau. */
const amount = <const K extends string>(key: K, i: number) => ({ key, type: 'number' as const, label: L(`Anzahl ${NAMES[i]}`, `Count ${NAMES[i]}`), min: 0, max: MAX_COUNT, step: 1, default: PROFILES.halb[i]!, visibleIf: is('vergleich') });
/** Alles gelesen oder gepackt: So viele Bits oder Schritte gibt es nie. */
const ALL = 999;
/**
 * Huffman-Codierung: Baum aus Häufigkeiten bauen, präfixfrei codieren und
 * decodieren, mit fester Länge vergleichen; LZW als Vertiefung.
 */
export default defineSimulation({
  id: 'huffman',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'baum', label: L('Baum bauen', 'Build the tree') },
        { value: 'code', label: L('Codieren und decodieren', 'Encode and decode') },
        { value: 'vergleich', label: L('Vergleich', 'Comparison') },
        { value: 'lzw', label: L('LZW', 'LZW') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'baum',
    },
    // Baum bauen und Codieren teilen sich den Text
    { key: 'tx', type: 'text', label: L('Text (A bis Z)', 'Text (A to Z)'), default: 'ABRAKADABRA', maxLength: MAX_TEXT, visibleIf: is('baum', 'code') },
    { key: 'bm', type: 'text', label: L('Schritte', 'Steps'), default: '', maxLength: 24, control: false },
    {
      key: 'cc',
      type: 'choice',
      label: L('Code', 'Code'),
      options: [
        { value: 'huffman', label: L('Huffman', 'Huffman') },
        { value: 'fest', label: L('feste Länge', 'fixed length') },
        { value: 'kurz', label: L('zu kurz', 'too short') },
      ],
      default: 'huffman',
      visibleIf: is('code'),
    },
    { key: 'ce', type: 'number', label: L('Dieses Bit kippt (0: keins)', 'This bit flips (0: none)'), min: 0, max: 96, step: 1, default: 0, visibleIf: (v) => v.mode === 'code' && v.cc !== 'kurz' },
    { key: 'cs', type: 'text', label: L('Gelesene Bits', 'Bits read'), default: '0', maxLength: 3, control: false },
    // Vergleich: Vorlage und sechs Anzahlen
    {
      key: 'vp',
      type: 'choice',
      label: L('Verteilung', 'Distribution'),
      options: [
        { value: 'halb', label: L('immer die Hälfte', 'always half') },
        { value: 'schief', label: L('ein Zeichen sehr oft', 'one character very often') },
        { value: 'gleich', label: L('vier gleich häufig', 'four equally often') },
        { value: 'leicht', label: L('fast gleich', 'nearly equal') },
      ],
      default: 'halb',
      visibleIf: is('vergleich'),
    },
    amount('v1', 0),
    amount('v2', 1),
    amount('v3', 2),
    amount('v4', 3),
    amount('v5', 4),
    amount('v6', 5),
    // LZW: Text und Schritte
    { key: 'lx', type: 'text', label: L('Text (A bis Z)', 'Text (A to Z)'), default: 'BLABLABLABLABLA', maxLength: MAX_TEXT, visibleIf: is('lzw') },
    { key: 'ls', type: 'text', label: L('Schritte', 'Steps'), default: '0', maxLength: 3, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('baum', 'lzw') },
    { id: 'bit', label: L('Nächstes Bit', 'Next bit'), primary: true, visibleIf: (v) => v.mode === 'code' && v.cc !== 'kurz' },
    { id: 'all', label: L('Alle Schritte', 'All steps'), visibleIf: (v) => v.mode === 'baum' || v.mode === 'lzw' || (v.mode === 'code' && v.cc !== 'kurz') },
    { id: 'reset', label: L('Von vorn', 'Start again'), visibleIf: (v) => (v.mode === 'baum' && v.bm !== '') || (v.mode === 'code' && v.cs !== '0') || (v.mode === 'lzw' && v.ls !== '0') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      baum: L('Tippe immer die zwei Bäume mit den kleinsten Zahlen an.', 'Always tap the two trees with the smallest numbers.'),
      code: L('Lies Bit für Bit am Baum entlang. Was passiert, wenn ein Bit kippt?', 'Read bit by bit along the tree. What happens when a bit flips?'),
      vergleich: L('Anzahlen verstellen: Wann spart Huffman viel, wann nichts?', 'Change the counts: when does Huffman save a lot, when nothing?'),
      lzw: L('Schritt für Schritt packen: Welche Stücke kennt das Wörterbuch schon?', 'Pack step by step: which pieces does the dictionary already know?'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.baum;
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
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key === 'hiddenMsg' && blocked ? 'locked' : key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Angetippter Baum und zuletzt abgelehntes Paar. */
    let selected: number | null = null;
    let refused: readonly [number, number] | null = null;
    /** Verdeckt wurde versucht weiterzugehen: Die Meldung nennt den Weg über „Aufdecken“. */
    let blocked = false;
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const count = (key: 'cs' | 'ls') => (/^\d+$/.test(String(p[key])) ? Number(p[key]) : 0);
    const tree = () => ({ ...buildView(String(p.tx), String(p.bm)), selected, refused, hidden: veiled() });
    const coded = () => ({ ...codeView(String(p.tx), p.cc as CodeKind, Number(p.ce), count('cs')), hidden: veiled() });
    const compared = () => ({ ...compareView(NAMES.map((_, i) => Number((p as Values)[`v${i + 1}`]))), hidden: veiled() });
    const lzw = () => ({ ...lzwView(String(p.lx), count('ls')), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'baum':
          return buildMessage(tv, tree()).text;
        case 'code':
          return codeMessage(tv, coded()).text;
        case 'vergleich':
          return compareMessage(tv, compared()).text;
        case 'lzw':
          return lzwMessage(tv, lzw()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else {
        pickTree(Number(id.slice(1)));
        ctx.announce(message());
      }
      refresh();
    }
    /** Erst einen Baum wählen, dann den zweiten: Nur die zwei kleinsten lassen sich verbinden. */
    function pickTree(id: number): void {
      const { queue, steps } = tree();
      refused = null;
      if (selected === null || selected === id) {
        selected = selected === id ? null : id;
        return;
      }
      const pair = [selected, id] as const;
      selected = null;
      if (allowed(queue, ...pair)) ctx.set({ bm: steps + pair.map((x) => x.toString(36)).join('') });
      else refused = pair.map((x) => queue.find((t) => t.id === x)?.n ?? 0).sort((a, b) => a - b) as unknown as readonly [number, number];
    }
    /** Ein Schritt weiter in der aktuellen Ansicht; `ALL` macht alle. */
    function advance(by: number): void {
      selected = refused = null;
      blocked = veiled();
      if (blocked) return;
      if (mode() === 'baum') {
        const s = tree();
        if (s.error) return;
        ctx.set({ bm: by === ALL ? ALL_STEPS : finish(s.counts, s.steps, 1) });
      } else if (mode() === 'code') {
        const s = coded();
        ctx.set({ cs: String(Math.min(s.got.length, s.read + by)) });
      } else {
        const s = lzw();
        ctx.set({ ls: String(Math.min(s.steps.length, s.done + by)) });
      }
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
        case 'baum': {
          const s = tree();
          if (s.error) return '–';
          const { queue } = build(s.counts, finish(s.counts, s.steps));
          const code = readCodes(queue[0]!);
          return tr('resBaum', { b: s.bits, f: s.fixed, c: [...code].map(([c, x]) => `${showSymbol(c)} ${x}`).join(', ') });
        }
        case 'code': {
          const s = coded();
          if (s.error) return '–';
          if (s.kind === 'kurz') return tr('resWays', { b: s.got.length, w: ctx.fmt.num(s.ways, 0) });
          return tr('resCode', { b: s.got, t: [...decode(s.got, s.code).text].map(showSymbol).join('') });
        }
        case 'vergleich': {
          const s = compared();
          return s.total ? tr('resVergleich', { m: ctx.fmt.num(s.mean, 2), f: s.fixed, h: ctx.fmt.num(s.bound, 2) }) : '–';
        }
        case 'lzw': {
          const s = lzw();
          return s.error ? '–' : tr('resLzw', { o: s.steps.map((t) => t.out).join(', '), b: s.steps.length * s.each, p: s.plain });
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
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(m === 'code' && p.cc === 'kurz' ? 'iKurz' : `i${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        blocked = false;
        if (source === 'input') {
          // Neuer Text: Die Schritte gehörten zum alten
          if (changed.has('tx')) ctx.set({ bm: '', cs: '0' });
          if (changed.has('cc') || changed.has('ce')) ctx.set({ cs: '0' });
          if (changed.has('lx')) ctx.set({ ls: '0' });
          if (changed.has('vp')) ctx.set(Object.fromEntries(PROFILES[p.vp as Profile].map((n, i) => [`v${i + 1}`, n])));
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || changed.has('tx') || changed.has('mode')) selected = refused = null;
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
          if (id === 'next' || id === 'bit') advance(1);
          else if (id === 'all') advance(ALL);
          else {
            selected = refused = null;
            blocked = false;
            ctx.set(mode() === 'baum' ? { bm: '' } : mode() === 'code' ? { cs: '0' } : { ls: '0' });
          }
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
        if (m === 'baum') drawBuild(v, r, tree());
        else if (m === 'code') drawCode(v, r, coded());
        else if (m === 'vergleich') drawCompare(v, r, compared());
        else if (m === 'lzw') drawLzw(v, r, lzw());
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
