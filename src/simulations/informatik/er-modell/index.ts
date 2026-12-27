import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { MODELS, nextCard, STEPS } from './erm';
import { PAIRS, toggleLink, writeLinks } from './pairs';
import { PRESETS } from './presets';
import { cardMessage, cardView, drawCards } from './scene-card';
import { drawQuiz } from './scene-quiz';
import { drawTables, tablesMessage, tablesView, type TablesLook } from './scene-tables';
import { drawText, nextOpen, textMessage, textView } from './scene-text';
import { cardText, compare, foreignKeys, schemaOf } from './erm';
import { writeRoles, type Role } from './story';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';
import { say } from './words';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['text', 'karten', 'tabellen', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

/** Zeit zwischen zwei Schritten beim Abspielen (Sekunden). */
const PACE = 1.6;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const stepped = is('tabellen');
const whole = (raw: unknown, fallback: number): number => (/^\d+$/.test(String(raw)) ? Number(raw) : fallback);
const pair = (de: string) => L(say(de, 'de'), say(de, 'en'));
/**
 * ER-Modell: aus einem Text Entitätstypen, Attribute und Beziehungen
 * herausfinden, Kardinalitäten bestimmen und in Tabellen überführen.
 */
export default defineSimulation({
  id: 'er-modell',
  animated: true,
  animatedIf: stepped,
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'text', label: L('Vom Text zum Modell', 'From text to model') },
        { value: 'karten', label: L('Kardinalitäten', 'Cardinalities') },
        { value: 'tabellen', label: L('Tabellen', 'Tables') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'text',
    },
    { key: 'm', type: 'choice', label: L('Beispiel', 'Example'), options: MODELS.map((x) => ({ value: x.key, label: x.title })), default: 'schule', visibleIf: is('text', 'tabellen') },
    // Text: Einordnung je Wort, aktuelles Wort
    { key: 'ta', type: 'text', label: L('Einordnung', 'Roles'), default: '', maxLength: 16, control: false },
    { key: 'ti', type: 'text', label: L('Wort', 'Word'), default: '0', maxLength: 2, control: false },
    // Kardinalitäten: Paar, Verbindungen, Wahl, angetippter Datensatz
    { key: 'ck', type: 'choice', label: L('Beispiel', 'Example'), options: PAIRS.map((x) => ({ value: x.key, label: pair(`${x.a} – ${x.b}`) })), default: 'klasse', visibleIf: is('karten') },
    { key: 'cl', type: 'text', label: L('Verbindungen', 'Links'), default: '', maxLength: 30, control: false },
    { key: 'cc', type: 'text', label: L('Kardinalität', 'Cardinality'), default: '', maxLength: 2, control: false },
    { key: 'ci', type: 'text', label: L('Angetippt', 'Tapped'), default: '', maxLength: 2, control: false },
    // Tabellen: Darstellung, Kardinalitäten, Schritt
    {
      key: 'sl',
      type: 'choice',
      label: L('Anzeigen', 'Show'),
      options: [
        { value: 'schema', label: L('Schema', 'Schema') },
        { value: 'daten', label: L('Beispieldaten', 'Sample data') },
      ],
      default: 'schema',
      visibleIf: is('tabellen'),
    },
    { key: 'sc', type: 'text', label: L('Kardinalitäten', 'Cardinalities'), default: '', maxLength: 4, control: false },
    { key: 'ss', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 1, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'prev', label: L('Voriges Wort', 'Previous word'), visibleIf: is('text') },
    { id: 'next', label: L('Nächstes Wort', 'Next word'), primary: true, visibleIf: is('text') },
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: stepped },
    { id: 'step', label: L('Nächster Schritt', 'Next step'), visibleIf: stepped },
    { id: 'end', label: L('Bis zum Ende', 'To the end'), visibleIf: stepped },
    { id: 'cut', label: L('Alle trennen', 'Separate all'), visibleIf: is('karten') },
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: (v) => !is('ueben')(v) },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      text: L('Ordne das umrandete Wort ein. Das Diagramm wächst mit.', 'Classify the framed word. The diagram grows with it.'),
      karten: L('Regel lesen, Kardinalität wählen und mit Verbindungen ausprobieren.', 'Read the rule, choose a cardinality and try it out with links.'),
      tabellen: L('„Nächster Schritt“ baut die Tabellen auf. Eine Raute antippen ändert ihre Kardinalität.', '“Next step” builds the tables. Tap a diamond to change its cardinality.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.text;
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
    let time = 0;
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    /** Verdeckt „Weiter“, „Ende“ oder Abspielen versucht: Die Meldung erklärt, warum nichts passiert. */
    let blocked = false;
    /** Zustand, der verdeckt gezeigt wurde: Nach dem Aufdecken bleibt sein Ergebnis stehen, auch vor dem letzten Schritt. */
    let asked = '';
    /** Begründung zum zuletzt richtig eingeordneten Wort. */
    let praise = '';
    const topic = () => [p.mode, p.m, p.ck, p.sc].join();
    const story = () => ({ ...textView(String(p.m), String(p.ta), whole(p.ti, 0), lang), hidden: veiled() });
    const linking = () => ({ ...cardView(String(p.ck), String(p.cl), String(p.cc), String(p.ci)), hidden: veiled() });
    const tables = () => ({ ...tablesView(String(p.m), String(p.sc), whole(p.ss, 0), p.sl as TablesLook), hidden: veiled(), blocked });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'text':
          return textMessage(tv, story()).text;
        case 'karten':
          return cardMessage(tv, linking()).text;
        case 'tabellen':
          return tablesMessage(tv, tables()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    /** Wort einordnen; war es richtig, geht es mit dem nächsten offenen weiter. */
    function assign(role: Role): void {
      const s = story();
      const roles = s.roles.map((x, i) => (i === s.at ? role : x));
      const right = role === s.marks[s.at]!.role;
      const now = { ...s, roles };
      if (right && !s.hidden) praise = textMessage(tv, now).text;
      ctx.set({ ta: writeRoles(roles), ti: String(right || s.hidden ? nextOpen(s.hidden ? { ...now, marks: s.marks.map((m, i) => ({ ...m, role: roles[i] ?? m.role })) } : now, s.at) : s.at) });
    }
    /** Erstes Antippen wählt, das zweite auf der anderen Seite verbindet oder trennt. */
    function link(id: string): void {
      const s = linking();
      if (!s.held || s.held[0] === id[0]) {
        ctx.set({ ci: s.held === id ? '' : id });
        return;
      }
      const [a, b] = id[0] === 'a' ? [id, s.held] : [s.held, id];
      ctx.set({ cl: writeLinks(toggleLink(s.links, Number(a[1]), Number(b[1]))), ci: '' });
    }
    function turn(i: number): void {
      const { cards } = tables();
      ctx.set({ sc: cards.map((c, k) => (k === i ? nextCard(c) : c)).join('') });
    }
    function tap(id: string): void {
      const m = mode();
      halt();
      blocked = false;
      praise = '';
      const rest = id.slice(2);
      if (id.startsWith('w-')) assign(rest as Role);
      else if (id.startsWith('c-')) ctx.set({ cc: p.cc === rest ? '' : rest, ci: '' });
      else if (id.startsWith('d-')) turn(Number(rest));
      else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else link(id);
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
      const res = checkTask(task, String(p.qa), lang);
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
        case 'text': {
          const s = story();
          const of = (r: Role) =>
            s.marks
              .filter((k) => k.role === r)
              .map((k) => k.word)
              .join(', ');
          return veil || s.marks.every((k, i) => s.roles[i] === k.role) ? tr('resText', { e: of('e'), a: of('a'), r: of('r'), w: of('w') }) : null;
        }
        case 'karten': {
          const s = linking();
          const c = s.pair.card;
          if (!veil && (!s.chosen || compare(s.chosen, c).narrow || compare(s.chosen, c).wide)) return null;
          return tr('resCard', { a: say(s.pair.a, lang), b: say(s.pair.b, lang), c: cardText(c) });
        }
        case 'tabellen': {
          const s = tables();
          if (!veil && s.step < STEPS) return null;
          const t = schemaOf(s.model, s.cards);
          return tr('resTables', { t: t.map((x) => `${say(x.name, lang)}(${x.cols.map((c) => (c.ref ? '↑' : '') + say(c.name, lang)).join(', ')})`).join(' · '), f: foreignKeys(t) });
        }
        default:
          return null;
      }
    }
    const cap = (m: Mode) => m[0]!.toUpperCase() + m.slice(1);
    /** Unterstriche in Namen wie „ist_leer“ sollen im Ergebnisfeld nicht als Tiefstellung erscheinen. */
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
    function halt(): void {
      ctx.clock.pause();
      time = 0;
    }
    function goTo(step: number): void {
      ctx.set({ ss: String(Math.min(Math.max(0, step), STEPS)) });
    }
    /** Einen Schritt weiter; `false` am Ende. */
    function forward(): boolean {
      const { step } = tables();
      if (veiled()) {
        blocked = true;
        return false;
      }
      if (step >= STEPS) return false;
      goTo(step + 1);
      return true;
    }
    const start = (m: Mode) => {
      if (m === 'text') ctx.set({ ta: '', ti: '0' });
      else if (m === 'karten') ctx.set({ cl: '', cc: '', ci: '' });
      else if (m === 'tabellen') ctx.set({ ss: '0', sc: '' });
    };
    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        blocked = false;
        if (source === 'input') {
          if (changed.has('m') && !changed.has('ta')) ctx.set({ ta: '', ti: '0', sc: '', ss: '0' });
          if (changed.has('ck') && !changed.has('cl')) ctx.set({ cl: '', cc: '', ci: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || any('mode', 'm')) halt();
        if (first || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        const m = mode();
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else {
          halt();
          blocked = false;
          praise = '';
          const s = story();
          const n = s.marks.length;
          if (id === 'step') forward();
          else if (id === 'back') goTo(tables().step - 1);
          else if (id === 'end' && veiled()) blocked = true;
          else if (id === 'end') goTo(STEPS);
          else if (id === 'again') start(m);
          else if (id === 'cut') ctx.set({ cl: '-', ci: '' });
          else if (id === 'prev') ctx.set({ ti: String((s.at + n - 1) % n) });
          else if (id === 'next') ctx.set({ ti: String((s.at + 1) % n) });
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        if (!stepped(p)) {
          ctx.clock.pause();
          return;
        }
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (veiled()) {
          halt();
          blocked = true;
          ctx.announce(message());
          refresh();
          return;
        }
        time += Math.min(dt, 0.2);
        if (time < PACE) return;
        time -= PACE;
        if (!forward()) {
          halt();
          ctx.announce(message());
        }
        refresh();
      },
      resetTime() {
        blocked = false;
        time = 0;
        start(mode());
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
        if (m === 'text') drawText(v, r, story(), praise);
        else if (m === 'karten') drawCards(v, r, linking());
        else if (m === 'tabellen') drawTables(v, r, tables());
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
