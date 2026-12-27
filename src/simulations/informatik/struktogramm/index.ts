import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { insertBlock, JOBS, readTree, removeBlock, spotAfter, spotInside, spotsOf, treeSource } from './build';
import type { Lang, View } from './common';
import type { Diagram } from './draw';
import { PRESETS } from './presets';
import { ALGOS, algoOf, MAX_IN, MIN_IN } from './programs';
import { buildMessage, buildView, drawBuild } from './scene-build';
import { countKinds, drawForms, formsMessage, formsView } from './scene-forms';
import { drawQuiz } from './scene-quiz';
import { drawRun, outputList, runMessage, runView } from './scene-run';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['formen', 'ablauf', 'bauen', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

/** Zeit zwischen zwei Schritten beim Abspielen (Sekunden). */
const PACE = 1.1;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const withAlgo = is('formen', 'ablauf');
const whole = (raw: unknown, fallback: number): number => (/^\d+$/.test(String(raw)) ? Number(raw) : fallback);
/**
 * Algorithmen darstellen: Pseudocode, Struktogramm und Programmablaufplan
 * vergleichen, schrittweise ausführen und aus Bausteinen bauen.
 */
export default defineSimulation({
  id: 'struktogramm',
  animated: true,
  animatedIf: is('ablauf'),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'formen', label: L('Drei Darstellungen', 'Three representations') },
        { value: 'ablauf', label: L('Ausführen', 'Running') },
        { value: 'bauen', label: L('Bauen', 'Building') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'formen',
    },
    // Algorithmus (gemeinsam für „Drei Darstellungen“ und „Ausführen“)
    { key: 'fa', type: 'choice', label: L('Algorithmus', 'Algorithm'), options: ALGOS.map((a) => ({ value: a.key, label: a.name })), default: 'euclid', visibleIf: withAlgo },
    { key: 'fp', type: 'text', label: L('Angetippte Zeile', 'Tapped line'), default: '0', maxLength: 2, control: false },
    {
      key: 'fd',
      type: 'choice',
      label: L('Diagramm', 'Diagram'),
      options: [
        { value: 'struktogramm', label: L('Struktogramm', 'Structure diagram') },
        { value: 'pap', label: L('Programmablaufplan', 'Flowchart') },
      ],
      default: 'struktogramm',
      visibleIf: is('ablauf'),
    },
    { key: 'ea', type: 'number', label: L('Erste Eingabe', 'First input'), min: MIN_IN, max: MAX_IN, step: 1, default: 12, visibleIf: is('ablauf') },
    { key: 'eb', type: 'number', label: L('Zweite Eingabe', 'Second input'), min: MIN_IN, max: MAX_IN, step: 1, default: 8, visibleIf: (v) => is('ablauf')(v) && algoOf(String(v.fa)).inputs.length > 1 },
    { key: 'as', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 3, control: false },
    // Bauen
    { key: 'bn', type: 'number', label: L('Auftrag Nr.', 'Job no.'), min: 1, max: JOBS.length, step: 1, default: 1, visibleIf: is('bauen') },
    { key: 'bb', type: 'text', label: L('Struktogramm', 'Structure diagram'), default: '', maxLength: 24, control: false },
    { key: 'bm', type: 'text', label: L('Marke', 'Marker'), default: '0', maxLength: 2, control: false },
    { key: 'bt', type: 'text', label: L('Getestet', 'Tested'), default: '', maxLength: 1, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: is('ablauf') },
    { id: 'step', label: L('Nächster Schritt', 'Next step'), visibleIf: is('ablauf') },
    { id: 'end', label: L('Bis zum Ende', 'To the end'), visibleIf: is('ablauf') },
    { id: 'test', label: L('Testen', 'Test'), primary: true, visibleIf: is('bauen') },
    { id: 'undo', label: L('Baustein entfernen', 'Remove block'), visibleIf: is('bauen') },
    { id: 'mark', label: L('Marke weiter', 'Move marker'), visibleIf: is('bauen') },
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: is('ablauf', 'bauen') },
    { id: 'job', label: L('Nächster Auftrag', 'Next job'), visibleIf: is('bauen') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      formen: L('Tippe einen Teil an: Er leuchtet in allen Darstellungen auf.', 'Tap a part: it lights up in all representations.'),
      ablauf: L('„Nächster Schritt“ oder „Abspielen“. Ändere die Eingaben und vergleiche.', '“Next step” or “Play”. Change the inputs and compare.'),
      bauen: L('Baustein antippen: Er landet an der orangen Marke. Tippe im Struktogramm, um die Marke zu setzen.', 'Tap a block: it goes to the orange marker. Tap in the structure diagram to place the marker.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.formen;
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
    const algo = () => algoOf(String(p.fa));
    const forms = () => ({ ...formsView(algo(), lang, whole(p.fp, 0), p.fd as Diagram), hidden: veiled() });
    const running = () => ({ ...runView(algo(), lang, [Number(p.ea), Number(p.eb)], whole(p.as, 0), p.fd as Diagram), hidden: veiled(), blocked });
    const job = () => JOBS[Number(p.bn) - 1]!;
    const building = () => buildView(Number(p.bn), job(), String(p.bb), whole(p.bm, 0), p.bt === '1');

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'formen':
          return formsMessage(tv, forms()).text;
        case 'ablauf':
          return runMessage(tv, running()).text;
        case 'bauen':
          return buildMessage(tv, building()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    /** Marke setzen: auf einen Block hinter ihn, auf ein leeres Feld hinein. */
    function moveMark(id: string): void {
      const [, a, b] = id.split('-');
      const spots = spotsOf(job(), readTree(job(), String(p.bb)));
      const inside = id.startsWith('e') ? (a === '0' ? 0 : spotInside(spots, Number(a) - 1, b === '1' ? 1 : 0)) : spotAfter(spots, Number(a));
      ctx.set({ bm: String(Math.max(0, inside)) });
    }
    function tap(id: string): void {
      const m = mode();
      halt();
      blocked = false;
      if (id.startsWith('p-')) ctx.set({ fp: p.fp === id.slice(2) ? '0' : id.slice(2) });
      else if (id.startsWith('d-')) ctx.set({ fd: id.slice(2) as Diagram });
      else if (id.startsWith('b-')) {
        const s = building();
        const next = insertBlock(s.job, s.raw, s.at, Number(id.slice(2)));
        ctx.set({ bb: next.raw, bm: String(next.at), bt: '' });
      } else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else moveMark(id);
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
      const veil = veiled();
      switch (mode()) {
        case 'formen': {
          const c = countKinds(forms().parts);
          return tr('rForms', { a: c.acts, i: c.ifs, l: c.loops });
        }
        case 'ablauf': {
          const { trace, step } = running();
          if (!veil && step < trace.steps.length) return null;
          return trace.ok ? tr('rRun', { o: outputList(trace.output), k: trace.rounds, c: trace.checks }) : tr(trace.fault ? 'aZero' : 'aLimit');
        }
        case 'bauen': {
          const s = building();
          if (!veil && !s.results?.every((t) => t.ok)) return null;
          return treeSource(s.job, readTree(s.job, s.job.solution), lang).split('\n').slice(1).join(' ⏎ ').replace(/ {4}/g, '→ ');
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
    function halt(): void {
      ctx.clock.pause();
      time = 0;
    }
    function goTo(step: number): void {
      ctx.set({ as: String(Math.min(Math.max(0, step), running().trace.steps.length)) });
    }
    /** Einen Schritt weiter; `false` am Ende. */
    function forward(): boolean {
      const { trace, step } = running();
      if (veiled()) {
        blocked = true;
        return false;
      }
      if (step >= trace.steps.length) return false;
      goTo(step + 1);
      return true;
    }
    const start = (m: Mode) => {
      if (m === 'ablauf') ctx.set({ as: '0' });
      else if (m === 'bauen') ctx.set({ bb: '', bm: '0', bt: '' });
    };
    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        blocked = false;
        if (source === 'input') {
          if (changed.has('fa')) {
            const [ea, eb] = algo().start;
            ctx.set({ fp: '0', as: '0', ...(changed.has('ea') ? {} : { ea, eb }) });
          } else if (any('ea', 'eb') && !changed.has('as')) ctx.set({ as: '0' });
          if (changed.has('bn') && !changed.has('bb')) ctx.set({ bb: '', bm: '0', bt: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || any('mode', 'fa', 'ea', 'eb')) halt();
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
          if (id === 'step') forward();
          else if (id === 'back') goTo(running().step - 1);
          else if (id === 'end' && veiled()) blocked = true;
          else if (id === 'end') goTo(Infinity);
          else if (id === 'again') start(m);
          else if (id === 'test') ctx.set({ bt: '1' });
          else if (id === 'undo') {
            const s = building();
            const next = removeBlock(s.job, s.raw, s.at);
            ctx.set({ bb: next.raw, bm: String(next.at), bt: '' });
          } else if (id === 'mark') {
            const s = building();
            ctx.set({ bm: String((s.at + 1) % spotsOf(s.job, readTree(s.job, s.raw)).length) });
          } else if (id === 'job') ctx.set({ bn: (Number(p.bn) % JOBS.length) + 1, bb: '', bm: '0', bt: '' });
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        if (mode() !== 'ablauf') {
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
        if (m === 'formen') drawForms(v, r, forms());
        else if (m === 'ablauf') drawRun(v, r, running());
        else if (m === 'bauen') drawBuild(v, r, building());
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
