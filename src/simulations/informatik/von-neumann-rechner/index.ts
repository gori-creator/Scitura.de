import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { splitAsm } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { EDIT_OPS, insertLine, MAX_SOURCE, mustRun, parseInputs, race, readCell, removeLine, runProgram, sampleOf, SAMPLES, setLineOp, stepOperand, toggleHash, type Run } from './model';
import { PRESETS } from './presets';
import { drawBuild, drawCycle, buildMessage, cycleMessage, type BuildState, type CycleState } from './scene-machine';
import { drawMemory, memoryMessage, type MemoryState } from './scene-memory';
import { num, PARTS, type CellForm, type PartId } from './scene-parts';
import { drawProgram, errorText, programMessage, type ProgramState } from './scene-program';
import { drawQuiz } from './scene-quiz';
import { drawRace, raceMessage, type RaceState } from './scene-race';
import { STRINGS } from './strings';
import { checkTask, makeTask, type AsmTask, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'aufbau' | 'zyklus' | 'programm' | 'speicher' | 'flaschenhals' | 'ueben';

/** Sekunden je Schritt beim Abspielen: Teilschritt und ganzer Befehl. */
const STEP_TIME = { zyklus: 2.2, programm: 1.1 } as const;

type Values = Record<string, unknown>;
/** Ansichten mit Schritten (vor, zurück, abspielen). */
const hasSteps = (v: Values) => v.mode === 'zyklus' || (v.mode === 'programm' && !v.ed);
/** Ansichten, die ein Programm laufen lassen. */
const hasProgram = (v: Values) => v.mode === 'zyklus' || v.mode === 'programm' || v.mode === 'speicher' || v.mode === 'flaschenhals';

/**
 * Von-Neumann-Rechner: Bauplan, Befehlszyklus in Teilschritten, Assembler,
 * Speicherzellen als Befehl oder Zahl, Flaschenhals und Harvard, Aufgaben.
 */
export default defineSimulation({
  id: 'von-neumann-rechner',
  animated: true,
  animatedIf: (v) => hasSteps(v),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'aufbau', label: L('Aufbau', 'Structure') },
        { value: 'zyklus', label: L('Befehlszyklus', 'Instruction cycle') },
        { value: 'programm', label: L('Assembler', 'Assembly') },
        { value: 'speicher', label: L('Befehl oder Zahl?', 'Instruction or number?') },
        { value: 'flaschenhals', label: L('Flaschenhals', 'Bottleneck') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'aufbau',
    },
    { key: 'tl', type: 'text', label: L('Gewählter Teil', 'Selected part'), default: 'sw', maxLength: 3, control: false },
    {
      key: 'bs',
      type: 'choice',
      label: L('Programm', 'Program'),
      options: SAMPLES.map((s) => ({ value: s.id, label: s.label })),
      default: 'p1',
      visibleIf: hasProgram,
    },
    {
      key: 'pr',
      type: 'text',
      label: L('Eigenes Programm', 'Your own program'),
      default: '',
      maxLength: MAX_SOURCE,
      placeholder: L('IN / ADD #1 / OUT / HALT', 'IN / ADD #1 / OUT / HALT'),
      help: L('Leer lassen für das Beispiel. Befehle mit / trennen, Marken mit Doppelpunkt: „a: DAT 5“.', 'Leave empty for the example. Separate instructions with /, labels end with a colon: “a: DAT 5”.'),
      visibleIf: hasProgram,
    },
    {
      key: 'ei',
      type: 'text',
      label: L('Eingaben für IN', 'Inputs for IN'),
      default: '',
      maxLength: 40,
      placeholder: L('23, 17', '23, 17'),
      visibleIf: (v) => (v.mode === 'programm' || v.mode === 'zyklus') && (v.bs === 'p3' || /\bin\b/i.test(String(v.pr))),
    },
    { key: 'ed', type: 'boolean', label: L('Programm ändern', 'Change the program'), default: false, visibleIf: (v) => v.mode === 'programm' },
    { key: 'zl', type: 'text', label: L('Gewählte Zeile', 'Selected line'), default: '1', maxLength: 2, control: false },
    { key: 'ze', type: 'text', label: L('Gewählte Zelle', 'Selected cell'), default: '0', maxLength: 2, control: false },
    {
      key: 'fm',
      type: 'choice',
      label: L('Speicher zeigen', 'Show memory'),
      options: [
        { value: 'befehl', label: L('wie gemeint', 'as meant') },
        { value: 'zahl', label: L('als Zahlen', 'as numbers') },
        { value: 'hex', label: L('hexadezimal', 'hexadecimal') },
      ],
      default: 'befehl',
      visibleIf: (v) => v.mode === 'aufbau' || v.mode === 'zyklus' || v.mode === 'speicher',
    },
    { key: 'nl', type: 'boolean', label: L('Nach dem Lauf', 'After the run'), default: false, visibleIf: (v) => v.mode === 'speicher' },
    { key: 'zm', type: 'number', label: L('Takte je Speicherzugriff', 'Ticks per memory access'), min: 1, max: 6, step: 1, default: 3, visibleIf: (v) => v.mode === 'flaschenhals' },
    { key: 'zr', type: 'number', label: L('Takte fürs Rechnen', 'Ticks for calculating'), min: 1, max: 6, step: 1, default: 1, visibleIf: (v) => v.mode === 'flaschenhals' },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 4, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 300, placeholder: L('Nummer, Zahl oder Programm', 'number or program'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'cycle', label: L('Nächster Befehl', 'Next instruction'), visibleIf: (v) => v.mode === 'zyklus' },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'zyklus'
      ? L('„Nächster Schritt“ zeigt, was gerade über den Bus wandert.', '“Next step” shows what is travelling along the bus.')
      : v.mode === 'programm'
        ? v.ed
          ? L(
              'Zeile wählen, dann Befehl und Operand mit den Tasten ändern. Danach „Programm ändern“ ausschalten und laufen lassen.',
              'Select a line, then change instruction and operand with the keys. Then switch off “Change the program” and run it.',
            )
          : L('„Nächster Schritt“ führt einen Befehl aus. Überlege vorher, was im Akkumulator stehen wird.', '“Next step” executes one instruction. Think first what the accumulator will hold.')
        : v.mode === 'speicher'
          ? L('Zelle antippen: Derselbe Inhalt lässt sich als Befehl oder als Zahl lesen.', 'Tap a cell: the same content can be read as an instruction or as a number.')
          : v.mode === 'flaschenhals'
            ? L('Mach den Speicher langsamer oder das Rechnen schneller und vergleiche beide Bauarten.', 'Make memory slower or calculating faster and compare both designs.')
            : v.mode === 'ueben'
              ? L('Aufgabe lesen, Antwort antippen oder eingeben, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.')
              : L('Teil antippen: Was macht er, und womit lässt er sich vergleichen?', 'Tap a part: what does it do, and what can it be compared to?'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Angaben', 'Details') },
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
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit im laufenden Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;

    // Üben
    let task: AsmTask = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    /** „Weiter“ im verdeckten Zustand angetippt: Meldung statt wortlos nichts. */
    let blocked = false;
    const source = (): string => String(p.pr).trim() || sampleOf(String(p.bs)).source[lang];
    const inputs = (): number[] => (String(p.ei).trim() ? parseInputs(String(p.ei)) : String(p.pr).trim() ? [] : sampleOf(String(p.bs)).input);
    const result = () => runProgram(source(), inputs());
    /** Lauf für die Ansichten mit Bauplan; bei einem Fehler zeigen sie die Programmansicht. */
    const run = (): Run | null => {
      const r = result();
      return 'error' in r ? null : r;
    };
    const intOf = (s: unknown, lo: number, hi: number) => Math.max(lo, Math.min(hi, /^\d+$/.test(String(s)) ? Number(s) : lo));
    const first = (): number => (p.mode === 'zyklus' ? 1 : 0);
    const length = (): number => {
      const r = run();
      return !r ? 0 : p.mode === 'zyklus' ? r.micro.length : r.cycles.length;
    };
    const step = (): number => intOf(p.st, first(), length());
    const form = () => p.fm as CellForm;
    const buildState = (): BuildState => ({ part: (PARTS as readonly string[]).includes(String(p.tl)) ? (p.tl as PartId) : 'sw', form: form(), hidden: veiled() });
    const cycleState = (): CycleState => ({ step: step(), t: clockT === null ? 1 : Math.min(1, clockT / (STEP_TIME.zyklus * 0.75)), form: form(), hidden: veiled(), blocked });
    const programState = (): ProgramState => ({ source: source(), run: result(), done: step(), edit: Boolean(p.ed) && p.mode === 'programm', line: intOf(p.zl, 1, splitAsm(source()).length) - 1, hidden: veiled(), blocked });
    const memoryState = (): MemoryState => ({ cell: intOf(p.ze, 0, 31), after: Boolean(p.nl), form: form(), hidden: veiled() });
    const raceState = (): RaceState => ({ memory: Number(p.zm), work: Number(p.zr), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      const m = mode();
      if (m === 'ueben') return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      if (m === 'aufbau') return buildMessage(tv, buildState()).text;
      const r = run();
      if (m === 'programm' || !r) return programMessage(tv, programState()).text;
      return (m === 'zyklus' ? cycleMessage(tv, r, cycleState()) : m === 'speicher' ? memoryMessage(tv, r, memoryState()) : raceMessage(tv, r, raceState())).text;
    }
    function goTo(k: number): void {
      const next = Math.max(first(), Math.min(length(), k));
      // Verdeckt nicht weiter: Der nächste Stand wäre die Lösung
      if (veiled() && hasSteps(p) && next > step()) {
        blocked = true;
        ctx.announce(message());
        return;
      }
      if (String(p.st) !== String(next)) ctx.set({ st: String(next) });
      ctx.announce(message());
    }

    /* ---------------- Antippen ---------------- */
    function edit(next: string, line = programState().line): void {
      if (next.length > MAX_SOURCE) return;
      ctx.set({ pr: next, zl: String(line + 1), st: '0' });
    }
    function tap(id: string): void {
      const [kind, a = ''] = id.split('-');
      if (kind === 'part') ctx.set({ tl: a });
      else if (kind === 'cell') ctx.set({ ze: a });
      else if (kind === 'line') ctx.set({ zl: String(Number(a) + 1) });
      else if (kind === 'op') edit(setLineOp(source(), programState().line, EDIT_OPS.find((o) => o === a) ?? 'OUT'));
      else if (kind === 'ed') {
        const s = source();
        const { line } = programState();
        const n = splitAsm(s).length;
        if (a === 'up') ctx.set({ zl: String(Math.max(1, line)) });
        else if (a === 'down') ctx.set({ zl: String(Math.min(n, line + 2)) });
        else if (a === 'hash') edit(toggleHash(s, line));
        else if (a === 'add') edit(insertLine(s, line), Math.min(line + 1, n));
        else if (a === 'del') edit(removeLine(s, line), Math.min(line, Math.max(0, n - 2)));
        else edit(stepOperand(s, line, a === 'plus' ? 1 : -1));
        ctx.announce(`${tr('eLine', { n: programState().line + 1 })}${splitAsm(source())[programState().line] ?? ''}`);
        refresh();
        return;
      } else if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        refresh();
        return;
      }
      ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid' || solved) return;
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
    /** Zusatzangaben und Ergebnis je Ansicht. */
    function details(): { key: string | null; res: string | null } {
      const m = mode();
      if (m === 'ueben') return { key: null, res: null };
      if (m === 'aufbau') return { key: null, res: tr(`p_${buildState().part}`) };
      const r = result();
      if ('error' in r) return { key: source(), res: errorText(tv, r.error) };
      const out = r.end.output.map(num).join(', ') || tr('aNoOut');
      if (m === 'speicher') {
        const s = memoryState();
        const c = readCell((s.after ? r.end : r.start).memory[s.cell]!);
        return { key: tr('sCell', { a: s.cell, m: '' }), res: tr('rRead', { i: c.instruction ?? tr('sNone'), z: num(c.number), h: c.hex }) };
      }
      if (m === 'flaschenhals') {
        const q = race(r.cycles, Number(p.zm), Number(p.zr));
        return { key: null, res: tr('rRace', { a: q.neumann.total, b: q.harvard.total }) };
      }
      return { key: source(), res: r.endless ? tr('aEndless', { n: r.cycles.length }) : tr('rOut', { o: out }) };
    }
    function refresh(): void {
      const names: Record<Mode, string> = { aufbau: 'canvasBuild', zyklus: 'canvasCycle', programm: 'canvasProgram', speicher: 'canvasMemory', flaschenhals: 'canvasRace', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(names[mode()]));
      const d = details();
      // Ein Unterstrich in eigenen Marken ist kein Index
      const plain = (s: string | null) => (s === null ? null : s.replace(/_/g, '\\_'));
      ctx.readout('info', plain(message()));
      ctx.readout('key', plain(d.key));
      ctx.readout('res', plain(d.res));
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        blocked = false;
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        const flow = ['mode', 'bs', 'pr', 'ei', 'ed'];
        // Andere Ansicht oder anderes Programm: Der Ablauf beginnt von vorn
        if (source === 'input') {
          if (changed.has('bs')) ctx.set({ pr: '', ei: '', zl: '1' });
          if (any(...flow)) ctx.set({ st: String(first()) });
        }
        if (fresh || any(...flow)) {
          ctx.clock.pause();
          clockT = null;
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (source === 'input' && changed.has('qn') && !changed.has('qa') && p.qa !== '') ctx.set({ qa: '' });
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        blocked = false;
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'last' || id === 'cycle') {
          ctx.clock.pause();
          clockT = null;
          const r = run();
          // Vom Ende aus beginnt „Nächster Schritt“ wieder vorn
          if (id === 'cycle' && r) {
            const now = r.micro[step() - 1]!.cycle;
            const next = r.micro.findIndex((m) => m.cycle > now);
            goTo(next < 0 ? 1 : next + 1);
          } else goTo(id === 'first' ? first() : id === 'last' ? length() : id === 'prev' ? step() - 1 : step() >= length() ? first() : step() + 1);
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!hasSteps(p) || veiled() || length() === 0) {
          ctx.clock.pause();
          if (hasSteps(p) && veiled()) {
            blocked = true;
            ctx.announce(message());
            refresh();
          }
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= length()) goTo(first());
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= STEP_TIME[p.mode === 'zyklus' ? 'zyklus' : 'programm']) {
          if (step() >= length()) {
            clockT = null;
            ctx.clock.pause();
          } else {
            clockT = 0;
            goTo(step() + 1);
          }
          refresh();
        } else if (p.mode === 'zyklus' && !prefersReducedMotion()) ctx.requestRender();
      },
      resetTime() {
        blocked = false;
        clockT = null;
        if (hasSteps(p)) goTo(first());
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
        const lauf = run();
        if (m === 'ueben') drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        else if (m === 'aufbau') drawBuild(v, r, buildState(), mustRun(SAMPLES[0]!.source[lang]));
        else if (m === 'programm' || !lauf) drawProgram(v, r, programState());
        else if (m === 'zyklus') drawCycle(v, r, v.still ? { ...cycleState(), t: 1 } : cycleState(), lauf);
        else if (m === 'speicher') drawMemory(v, r, lauf, memoryState());
        else drawRace(v, r, lauf, raceState());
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
