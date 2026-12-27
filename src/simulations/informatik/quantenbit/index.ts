import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { pct, type Lang, type View } from './common';
import { fromAngle, formatPairCircuit, parseCircuit, parsePairCircuit, probabilities, MAX_GATES, MAX_PAIR_OPS, MAX_QUBITS, type PairOp } from './model';
import { PRESETS } from './presets';
import { bitMessage, drawBit, type BitState } from './scene-bit';
import { canMessage, countText, drawCan, ERRORS, noiseLine, searchNumbers, taskRows, TOPICS, type CanState, type Topic } from './scene-can';
import { drawGates, gateMessage, gateStates, type GateState } from './scene-gates';
import { COUNTS, drawMeasure, manyResult, MAX_REPEAT, measureMessage, singleResults, type MeasureState } from './scene-measure';
import { drawMyths, mythMessage, MYTHS, type MythState } from './scene-myths';
import { drawQuiz, showSolution } from './scene-quiz';
import { currentPair, drawTwo, measuredIndex, twoMessage, type TwoState } from './scene-two';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'bit' | 'messen' | 'gatter' | 'zwei' | 'kann' | 'irrtum' | 'ueben';
type Values = Record<string, unknown>;
/** Sekunden je Schaltungsschritt bzw. für den ganzen Messdurchlauf. */
const STEP_TIME = 1.2;
const RUN_TIME = 3.5;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const topicIs = (t: Topic) => (v: Values) => is('kann')(v) && v.kt === t;

/** Zahlen der Messungen aus dem Link (nur die angebotenen). */
export const countOf = (s: unknown): number => COUNTS.find((c) => String(c) === String(s)) ?? 100;
export const errorOf = (s: unknown): number => Number(ERRORS.find((e) => e === String(s)) ?? '1');
/** Hervorgehobener Schritt: leer = der letzte. */
export const stepOf = (s: unknown, len: number): number => (/^\d$/.test(String(s)) ? Math.min(len, Number(s)) : len);

/**
 * Quantenbits (Einführung): ein Qubit als Pfeil mit reellen Amplituden, Messung, Gatter,
 * zwei Qubits, Grenzen der Quantencomputer, Irrtümer und Aufgaben. Ein Lernmodell.
 */
export default defineSimulation({
  id: 'quantenbit',
  animated: true,
  animatedIf: is('messen', 'gatter'),
  layout: { aspect: 1.3, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bit', label: L('Bit und Quantenbit', 'Bit and qubit') },
        { value: 'messen', label: L('Messen', 'Measuring') },
        { value: 'gatter', label: L('Gatter', 'Gates') },
        { value: 'zwei', label: L('Zwei Qubits', 'Two qubits') },
        { value: 'kann', label: L('Was Quantencomputer können', 'What quantum computers can do') },
        { value: 'irrtum', label: L('Irrtümer', 'Misconceptions') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bit',
    },
    {
      key: 'w',
      type: 'number',
      label: L('Winkel des Pfeils', 'Angle of the arrow'),
      min: -180,
      max: 180,
      step: 1,
      default: 30,
      unit: '°',
      help: L('Winkel zur |0⟩-Richtung. Nicht der Winkel auf der Bloch-Kugel.', 'Angle to the |0⟩ direction. Not the angle on the Bloch sphere.'),
      visibleIf: is('bit', 'messen'),
    },
    { key: 'cb', type: 'boolean', label: L('Klassisches Bit auf 1', 'Classical bit set to 1'), default: false, visibleIf: is('bit') },
    { key: 'mk', type: 'number', label: L('Messungen am einzelnen Qubit', 'Measurements of the single qubit'), min: 0, max: MAX_REPEAT, step: 1, default: 0, visibleIf: is('messen') },
    { key: 'n', type: 'choice', label: L('Viele Messungen', 'Many measurements'), options: COUNTS.map((c) => ({ value: String(c), label: L(String(c), String(c)) })), default: '100', visibleIf: is('messen') },
    { key: 'sn', type: 'number', label: L('Zufallsnummer', 'Random number'), min: 1, max: 99, step: 1, default: 1, help: L('Gleiche Nummer, gleiche Ergebnisse.', 'Same number, same results.'), visibleIf: is('messen', 'zwei') },
    { key: 'gw', type: 'number', label: L('Startwinkel', 'Start angle'), min: -180, max: 180, step: 5, default: 0, unit: '°', visibleIf: is('gatter') },
    { key: 'gc', type: 'text', label: L('Schaltung', 'Circuit'), default: 'HH', maxLength: 8, placeholder: L('z. B. HZH', 'e.g. HZH'), help: L('Bis zu 4 Gatter aus X, Z, H.', 'Up to 4 gates from X, Z, H.'), visibleIf: is('gatter') },
    { key: 'gs', type: 'text', label: L('Hervorgehobener Schritt', 'Highlighted step'), default: '', maxLength: 1, control: false },
    { key: 'zs', type: 'text', label: L('Schaltung (2 Qubits)', 'Circuit (2 qubits)'), default: 'HC', maxLength: 12, help: L('H X Z für Alice, h x z für Bob, C für CNOT.', 'H X Z for Alice, h x z for Bob, C for CNOT.'), visibleIf: is('zwei') },
    { key: 'zm', type: 'boolean', label: L('Ein Paar gemessen', 'One pair measured'), default: false, visibleIf: is('zwei') },
    { key: 'zc', type: 'boolean', label: L('1000 Paare gemessen', '1000 pairs measured'), default: false, visibleIf: is('zwei') },
    { key: 'kt', type: 'choice', label: L('Thema', 'Topic'), options: TOPICS.map((t) => ({ value: t, label: L(STRINGS.de[`k_${t}`], STRINGS.en[`k_${t}`]) })), default: 'amp', visibleIf: is('kann') },
    { key: 'nq', type: 'number', label: L('Zahl der Qubits', 'Number of qubits'), min: 1, max: MAX_QUBITS, step: 1, default: 10, visibleIf: topicIs('amp') },
    { key: 'ne', type: 'number', label: L('Einträge: 10 hoch', 'Entries: 10 to the power'), min: 1, max: 12, step: 1, default: 6, visibleIf: topicIs('such') },
    { key: 'sp', type: 'choice', label: L('Fehler je Gatter', 'Error per gate'), options: ERRORS.map((e) => ({ value: e, label: L(`${e.replace('.', ',')} %`, `${e}%`) })), default: '1', visibleIf: topicIs('stoer') },
    { key: 'sm', type: 'number', label: L('Zahl der Gatter', 'Number of gates'), min: 1, max: 1000, step: 1, default: 100, visibleIf: topicIs('stoer') },
    { key: 'ir', type: 'number', label: L('Behauptung Nr.', 'Claim no.'), min: 1, max: MYTHS, step: 1, default: 1, visibleIf: is('irrtum') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'measure', label: L('Messen', 'Measure'), primary: true, visibleIf: is('messen') },
    { id: 'prepare', label: L('Neu vorbereiten', 'Prepare again'), visibleIf: is('messen') },
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: is('gatter') },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: is('gatter') },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('gatter') },
    { id: 'zmeasure', label: L('Beide messen', 'Measure both'), primary: true, visibleIf: is('zwei') },
    { id: 'zprepare', label: L('Neu vorbereiten', 'Prepare again'), visibleIf: is('zwei') },
    { id: 'zmany', label: L('1000 Paare messen', 'Measure 1000 pairs'), visibleIf: is('zwei') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('bit')(v)
      ? L('Tippe auf den Kreis und schätze die Wahrscheinlichkeiten, bevor du sie abliest.', 'Tap on the circle and estimate the probabilities before reading them.')
      : is('messen')(v)
        ? L('Sag das Ergebnis voraus, dann miss. Was passiert beim zweiten Mal?', 'Predict the result, then measure. What happens the second time?')
        : is('gatter')(v)
          ? L('Sag voraus, wohin der Pfeil springt, bevor du ein Gatter anfügst.', 'Predict where the arrow jumps before you add a gate.')
          : is('zwei')(v)
            ? L('Baue mit H und CNOT einen verschränkten Zustand. Miss dann beide Qubits.', 'Use H and CNOT to build an entangled state. Then measure both qubits.')
            : is('kann')(v)
              ? L('Wähle ein Thema und vergleiche mit einem normalen Rechner.', 'Choose a topic and compare with an ordinary computer.')
              : is('irrtum')(v)
                ? L('Stimmt die Behauptung? Überlege, dann vergleiche.', 'Is the claim true? Think, then compare.')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 580);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) =>
      ctx
        .t(key)
        .replace(/\{(\w+)\|([^|{}]*)\|([^|{}]*)\}/g, (_m: string, k: string, one: string, many: string) => (String(vars[k]) === '1' ? one : many))
        .replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let pointer = { x: 0, y: 0 };
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    /** Zeit seit dem Start des Abspielens; `null` = steht. */
    let runT: number | null = null;
    let shown = Number.POSITIVE_INFINITY;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const circuit = () => parseCircuit(String(p.gc));
    const pairOps = () => parsePairCircuit(String(p.zs));

    const bitState = (): BitState => ({ angle: Number(p.w), classic: p.cb ? 1 : 0, hidden: veiled() });
    const measureState = (): MeasureState => ({ angle: Number(p.w), measured: Number(p.mk), seed: Number(p.sn), n: countOf(p.n), shown, hidden: veiled() });
    const gateState = (): GateState => {
      const gates = circuit();
      return { start: Number(p.gw), gates, at: stepOf(p.gs, gates.length), hidden: veiled() };
    };
    const twoState = (): TwoState => ({ ops: pairOps(), measured: Boolean(p.zm), many: Boolean(p.zc), seed: Number(p.sn), hidden: veiled() });
    const canState = (): CanState => ({ topic: p.kt as Topic, qubits: Number(p.nq), exp: Number(p.ne), error: errorOf(p.sp), gates: Number(p.sm), hidden: veiled() });
    const mythState = (): MythState => ({ which: Number(p.ir), hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'bit') return bitMessage(tv, bitState()).text;
      if (m === 'messen') return measureMessage(tv, measureState()).text;
      if (m === 'gatter') return gateMessage(tv, gateState()).text;
      if (m === 'zwei') return twoMessage(tv, twoState()).text;
      if (m === 'kann') return canMessage(tv, canState()).text;
      if (m === 'irrtum') return mythMessage(tv, mythState());
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    function result(): string | null {
      const m = mode();
      const f = ctx.fmt;
      const percent = (x: number) => pct(tv, x);
      if (m === 'bit' || m === 'messen') {
        const [p0, p1] = probabilities(fromAngle(Number(p.w)));
        if (m === 'bit') return `P(0) = ${percent(p0)}, P(1) = ${percent(p1)}`;
        const s = measureState();
        const many = manyResult(s);
        return `${singleResults(s).join(', ') || '–'}; ${tr('mFreq', { b: 1, k: f.num(many.ones, 0), s: percent(many.share) })}`;
      }
      if (m === 'gatter') {
        const s = gateState();
        const [p0, p1] = probabilities(gateStates(s)[s.gates.length]!);
        return `P(0) = ${percent(p0)}, P(1) = ${percent(p1)}`;
      }
      if (m === 'zwei') {
        const s = twoState();
        return currentPair(s)
          .map((c, i) => `|${['00', '01', '10', '11'][i]}⟩: ${f.num(c, 3)}`)
          .join(', ');
      }
      if (m === 'kann') {
        const s = canState();
        if (s.topic === 'amp') return countText(tv, s.qubits);
        if (s.topic === 'such') return `${tr('kGrover')}: ${f.num(searchNumbers(s.exp).grover, 0)}`;
        if (s.topic === 'stoer') return noiseLine(tv, s);
        return taskRows(tv, false).map(([t, x]) => `${t}: ${x}`).join('; ');
      }
      return m === 'irrtum' ? tr('iWrong') : null;
    }
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      runT = null;
      shown = Number.POSITIVE_INFINITY;
    }
    function goTo(n: number): void {
      const len = circuit().length;
      const next = String(Math.max(0, Math.min(len, n)));
      if (String(p.gs) !== next) ctx.set({ gs: next });
      ctx.announce(message());
    }

    /* ---------------- Antippen ---------------- */
    function setPairCircuit(ops: PairOp[]): void {
      ctx.set({ zs: formatPairCircuit(ops), zm: false });
    }
    function tapArrow(): void {
      if (ctx.locked) return;
      const hit = hits.find((h) => h.id === 'arrow');
      if (!hit) return;
      const deg = (Math.atan2(hit.r.y + hit.r.h / 2 - pointer.y, pointer.x - (hit.r.x + hit.r.w / 2)) * 180) / Math.PI;
      const snapped = Math.round(deg / 5) * 5;
      halt();
      ctx.set({ w: snapped, mk: 0 });
      ctx.announce(tr('angle', { a: ctx.fmt.num(snapped, 0) }));
    }
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (ctx.locked && ['add', 'del', 'clear', 'zop', 'zdel', 'zclear', 'cb'].includes(kind)) return;
      if (kind === 'arrow') tapArrow();
      else if (kind === 'cb') ctx.set({ cb: !p.cb });
      else if (kind === 'at') goTo(Number(a));
      else if (kind === 'add') {
        const gates = circuit();
        if (gates.length < MAX_GATES) ctx.set({ gc: gates.join('') + a, gs: '' });
        else ctx.announce(tr('gFull'));
      } else if (kind === 'del') ctx.set({ gc: circuit().join('').slice(0, -1), gs: '' });
      else if (kind === 'clear') ctx.set({ gc: '', gs: '' });
      else if (kind === 'zop') {
        const ops = pairOps();
        if (ops.length < MAX_PAIR_OPS) setPairCircuit([...ops, a as PairOp]);
        else ctx.announce(tr('zFull'));
      } else if (kind === 'zdel') setPairCircuit(pairOps().slice(0, -1));
      else if (kind === 'zclear') setPairCircuit([]);
      else if (kind === 'kt') ctx.set({ kt: a as Topic });
      else if (kind === 'ir') ctx.set({ ir: Number(a) });
      else if (kind === 'opt') ctx.set({ qa: a });
      if (mode() !== 'ueben' && kind !== 'arrow') ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        pointer = { x: px, y: py };
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = verdict === 'ok';
      verdict = res;
      if (res === 'invalid' || solved) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(`${tr(res === 'ok' ? 'qOk' : 'qNo')} ${showSolution({ verdict, tries }) ? task.solution[lang] : ''}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (changed.has('w') && !changed.has('mk')) ctx.set({ mk: 0 });
          if (changed.has('zs') && !changed.has('zm')) ctx.set({ zm: false });
          if (changed.has('gc') && !changed.has('gs')) ctx.set({ gs: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'w', 'sn', 'n', 'gc', 'gw')) halt();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (veiled() && ['measure', 'zmeasure', 'zmany', 'next'].includes(id)) {
          // Verdeckt: Die Meldung verweist auf „Aufdecken“, sonst würde die Ansage das Ergebnis nennen
          halt();
          ctx.announce(message());
        } else if (id === 'measure') {
          halt();
          ctx.set({ mk: Math.min(MAX_REPEAT, Number(p.mk) + 1) });
          ctx.announce(message());
        } else if (id === 'prepare') {
          halt();
          ctx.set({ mk: 0, sn: (Number(p.sn) % 99) + 1 });
        } else if (id === 'zmeasure') {
          if (!p.zm) ctx.set({ zm: true });
          ctx.announce(tr('zOne', { a: measuredIndex(twoState()) >> 1, b: measuredIndex(twoState()) & 1 }));
        } else if (id === 'zprepare') ctx.set({ zm: false, sn: (Number(p.sn) % 99) + 1 });
        else if (id === 'zmany') ctx.set({ zc: true });
        else {
          halt();
          const s = gateState();
          goTo(id === 'first' ? 0 : id === 'prev' ? s.at - 1 : s.at + 1);
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        const m = mode();
        if ((m !== 'messen' && m !== 'gatter') || veiled()) {
          ctx.clock.pause();
          if (veiled()) ctx.announce(message());
          return;
        }
        const step = Math.min(dt, 0.2) / (prefersReducedMotion() ? 1.5 : 1);
        if (runT === null) {
          runT = 0;
          if (m === 'gatter' && gateState().at >= circuit().length) goTo(0);
        }
        runT += step;
        if (m === 'gatter') {
          if (runT < STEP_TIME) return;
          runT = 0;
          if (gateState().at >= circuit().length) halt();
          else goTo(gateState().at + 1);
          refresh();
          return;
        }
        // Messungen laufen logarithmisch beschleunigt ein
        const n = countOf(p.n);
        shown = Math.max(1, Math.round(Math.pow(n, Math.min(1, runT / RUN_TIME))));
        if (runT >= RUN_TIME) halt();
        refresh();
      },
      resetTime() {
        halt();
        if (mode() === 'gatter') goTo(0);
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
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'bit') drawBit(v, r, bitState());
        else if (m === 'messen') drawMeasure(v, r, measureState());
        else if (m === 'gatter') drawGates(v, r, gateState());
        else if (m === 'zwei') drawTwo(v, r, twoState());
        else if (m === 'kann') drawCan(v, r, canState());
        else if (m === 'irrtum') drawMyths(v, r, mythState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
        // Der Pfeil ist über den Regler ohne Maus zu bedienen, alle Knöpfe über die Tastatur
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
