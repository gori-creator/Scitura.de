import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Message, View } from './common';
import { BIAS_IDS, BIAS, CASE_IDS, CASES, CURVE_SIZES, DATASETS, MAX_ADD, MAX_T, PER_CLASS, RARE_RULES, SET_IDS, biasReport, caseItems, learningCurve, matrixAt, metrics, percentText, partsOf, rareMatrix, readBias, readCase, readFit, readInt, readLearner, readMethod, readRule, readSet, score } from './model';
import { PRESETS } from './presets';
import { amountMessage, drawAmount, type AmountState } from './scene-amount';
import { biasMessage, drawBias, type BiasState } from './scene-bias';
import { drawErrors, errorsMessage, type ErrorState } from './scene-errors';
import { drawQuiz } from './scene-quiz';
import { drawRare, rareMessage, type RareState } from './scene-rare';
import { drawSplit, runSplit, splitMessage, SPLIT_STEPS, type SplitState } from './scene-split';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type KlTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'teilen' | 'fehler' | 'selten' | 'bias' | 'menge' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen. */
const SPEED = { teilen: 2.8, menge: 1.3 } as const;
const isAnimated = (v: Values) => v.mode === 'teilen' || v.mode === 'menge';

/**
 * Trainieren und Testen: Daten aufteilen, Fehlerarten, seltene Klassen,
 * Verzerrung, Datenmenge und Aufgaben. Alle Datensätze sind erfunden.
 */
export default defineSimulation({
  id: 'klassifikation',
  animated: true,
  animatedIf: (v) => isAnimated(v),
  layout: { aspect: 1.45, aspectNarrow: 0.6, aspectPhone: 0.5 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'teilen', label: L('Training und Test', 'Training and test') },
        { value: 'fehler', label: L('Fehlerarten', 'Kinds of errors') },
        { value: 'selten', label: L('Genauigkeit täuscht', 'Accuracy misleads') },
        { value: 'bias', label: L('Verzerrung', 'Bias') },
        { value: 'menge', label: L('Datenmenge', 'Amount of data') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'teilen',
    },
    { key: 'ds', type: 'choice', label: L('Daten', 'Data'), options: SET_IDS.map((id) => ({ value: id, label: DATASETS[id].label })), default: 'obst', visibleIf: (v) => v.mode === 'teilen' },
    { key: 'ant', type: 'number', label: L('Anteil Training in %', 'Training share in %'), min: 20, max: 90, step: 5, default: 70, visibleIf: (v) => v.mode === 'teilen' },
    { key: 's', type: 'number', label: L('Aufteilung Nr.', 'Split no.'), min: 1, max: 999, step: 1, default: 2, visibleIf: (v) => v.mode === 'teilen' },
    {
      key: 'lern',
      type: 'choice',
      label: L('Verfahren', 'Method'),
      options: [
        { value: 'mittel', label: L('Mittelpunkte', 'Centroids') },
        { value: 'merken', label: L('Auswendiglerner', 'Memoriser') },
      ],
      default: 'mittel',
      visibleIf: (v) => v.mode === 'teilen',
    },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 1, max: SPLIT_STEPS, step: 1, default: SPLIT_STEPS, visibleIf: (v) => v.mode === 'teilen' },
    { key: 'w', type: 'number', label: L('Beispiel ansehen (0 = automatisch)', 'Look at example (0 = automatic)'), min: 0, max: 2 * PER_CLASS, step: 1, default: 0, visibleIf: (v) => v.mode === 'teilen' || v.mode === 'bias' },
    { key: 'fall', type: 'choice', label: L('Fall', 'Case'), options: CASE_IDS.map((id) => ({ value: id, label: CASES[id].label })), default: 'spam', visibleIf: (v) => v.mode === 'fehler' },
    { key: 't', type: 'number', label: L('Schwellenwert', 'Threshold'), min: 0, max: MAX_T, step: 1, default: 50, visibleIf: (v) => v.mode === 'fehler' },
    { key: 'kn', type: 'number', label: L('Schaden je falsch negativ', 'Harm per false negative'), min: 1, max: 30, step: 1, default: 1, visibleIf: (v) => v.mode === 'fehler' },
    { key: 'kp', type: 'number', label: L('Schaden je falsch positiv', 'Harm per false positive'), min: 1, max: 30, step: 1, default: 8, visibleIf: (v) => v.mode === 'fehler' },
    { key: 'd', type: 'number', label: L('Defekte unter 100 Teilen', 'Defective among 100 parts'), min: 1, max: 50, step: 1, default: 5, visibleIf: (v) => v.mode === 'selten' },
    {
      key: 'reg',
      type: 'choice',
      label: L('Regel', 'Rule'),
      options: [
        { value: RARE_RULES[0]!, label: L('immer „in Ordnung“', 'always “fine”') },
        { value: RARE_RULES[1]!, label: L('Prüfgerät', 'testing device') },
        { value: RARE_RULES[2]!, label: L('immer „defekt“', 'always “defective”') },
      ],
      default: 'immer',
      visibleIf: (v) => v.mode === 'selten',
    },
    { key: 'pt', type: 'number', label: L('Prüfgerät: defekt ab Abweichung', 'Device: defective from deviation'), min: 0, max: MAX_T, step: 1, default: 45, visibleIf: (v) => v.mode === 'selten' && v.reg === 'pruef' },
    { key: 'bs', type: 'choice', label: L('Fall', 'Case'), options: BIAS_IDS.map((id) => ({ value: id, label: BIAS[id].label })), default: 'obst', visibleIf: (v) => v.mode === 'bias' },
    { key: 'erg', type: 'number', label: L('Ergänzte Beispiele je fehlender Gruppe', 'Added examples per missing group'), min: 0, max: MAX_ADD, step: 1, default: 0, visibleIf: (v) => v.mode === 'bias' },
    {
      key: 'mth',
      type: 'choice',
      label: L('Verfahren', 'Method'),
      options: [
        { value: 'mittel', label: L('Mittelpunkte', 'Centroids') },
        { value: 'nachbar', label: L('Ähnlichstes Beispiel', 'Most similar example') },
      ],
      default: 'mittel',
      visibleIf: (v) => v.mode === 'menge',
    },
    { key: 'rs', type: 'number', label: L('Falsche Beschriftungen in %', 'Wrong labels in %'), min: 0, max: 50, step: 5, default: 0, visibleIf: (v) => v.mode === 'menge' },
    {
      key: 'pas',
      type: 'choice',
      label: L('Trainingsdaten', 'Training data'),
      options: [
        { value: 'passend', label: L('passen zum Einsatz', 'match the use') },
        { value: 'einseitig', label: L('einseitig: nur kleine Früchte', 'one-sided: only small fruit') },
      ],
      default: 'passend',
      visibleIf: (v) => v.mode === 'menge',
    },
    { key: 'r', type: 'number', label: L('Durchläufe mitteln', 'Runs to average'), min: 1, max: 50, step: 1, default: 20, visibleIf: (v) => v.mode === 'menge' },
    { key: 'mn', type: 'number', label: L('Trainingsmenge (Stufe 1 bis 9)', 'Amount of training data (step 1 to 9)'), min: 1, max: CURVE_SIZES.length, step: 1, default: 7, visibleIf: (v) => v.mode === 'menge' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: MAX_TASK, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: (v) => v.mode === 'teilen' },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: isAnimated },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: isAnimated },
    { id: 'shuffle', label: L('Neu aufteilen', 'Split again'), visibleIf: (v) => v.mode === 'teilen' },
    { id: 'add', label: L('Daten ergänzen', 'Add data'), primary: true, visibleIf: (v) => v.mode === 'bias' },
    { id: 'clear', label: L('Ergänzung zurücknehmen', 'Undo additions'), visibleIf: (v) => v.mode === 'bias' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'teilen'
      ? L('Schritt für Schritt teilen, trainieren, testen. Punkte antippen zeigt, was das Modell sieht.', 'Split, train, test step by step. Tap a point to see what the model sees.')
      : v.mode === 'fehler'
        ? L('Schwellenwert verschieben oder in die Punktreihen tippen und die vier Felder beobachten.', 'Move the threshold or tap into the dot rows and watch the four cells.')
        : v.mode === 'selten'
          ? L('Die drei Regeln vergleichen: Was sagt die Genauigkeit, was die Trefferquote?', 'Compare the three rules: what does accuracy say, what does recall say?')
          : v.mode === 'bias'
            ? L('Welche Gruppe fällt durch? Dann „Daten ergänzen“ und neu vergleichen.', 'Which group fails? Then “Add data” and compare again.')
            : v.mode === 'menge'
              ? L('Trainingsmenge durchgehen, dann falsche Beschriftungen und einseitige Daten ausprobieren.', 'Step through the amounts, then try wrong labels and one-sided data.')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 520);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang: ctx.lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT: number | null = null;

    let task: KlTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score_ = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const splitState = (): SplitState => ({ set: readSet(p.ds), percent: readInt(p.ant, 20, 90, 70), seed: readInt(p.s, 1, 999, 2), learner: readLearner(p.lern), step: readInt(p.st, 1, SPLIT_STEPS, SPLIT_STEPS), sel: readInt(p.w, 0, 2 * PER_CLASS, 0), hidden: veiled() });
    const errorState = (): ErrorState => ({ id: readCase(p.fall), t: readInt(p.t, 0, MAX_T, 50), kfn: readInt(p.kn, 1, 30, 1), kfp: readInt(p.kp, 1, 30, 1), hidden: veiled() });
    const rareState = (): RareState => ({ d: readInt(p.d, 1, 50, 5), rule: readRule(p.reg), t: readInt(p.pt, 0, MAX_T, 45), hidden: veiled() });
    const biasState = (): BiasState => ({ id: readBias(p.bs), added: readInt(p.erg, 0, MAX_ADD, 0), sel: readInt(p.w, 0, 2 * PER_CLASS, 0), hidden: veiled() });
    const amountState = (): AmountState => ({ cfg: { method: readMethod(p.mth), noise: readInt(p.rs, 0, 50, 0), fit: readFit(p.pas), runs: readInt(p.r, 1, 50, 20) }, k: readInt(p.mn, 1, CURVE_SIZES.length, 7) - 1, hidden: veiled() });

    function message(): Message {
      const m = mode();
      if (m === 'teilen') return splitMessage(tv, splitState());
      if (m === 'fehler') return errorsMessage(tv, errorState());
      if (m === 'selten') return rareMessage(tv, rareState());
      if (m === 'bias') return biasMessage(tv, biasState());
      if (m === 'menge') return amountMessage(tv, amountState());
      return { text: tr('qScore', { k: score_.right, n: score_.total, s: score_.streak }), tone: 'info' };
    }

    /* ---------------- Schritte ---------------- */
    const stepKey = (): 'st' | 'mn' => (mode() === 'menge' ? 'mn' : 'st');
    const stepMax = (): number => (mode() === 'menge' ? CURVE_SIZES.length : SPLIT_STEPS);
    const step = (): number => readInt(p[stepKey()], 1, stepMax(), stepMax());
    function goTo(k: number): void {
      const next = Math.max(1, Math.min(stepMax(), k));
      if (next !== step() || Number(p[stepKey()]) !== next) ctx.set({ [stepKey()]: next });
      const head = mode() === 'menge' ? tr('errorAt', { n: CURVE_SIZES[next - 1]!, e: veiled() ? '?' : percentText(learningCurve(amountState().cfg)[next - 1]!, ctx.lang) }) : tr('stepOf', { i: next, n: stepMax() });
      ctx.announce(`${head}: ${message().text}`);
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      if (id.startsWith('opt') && qVerdict !== 'ok') ctx.set({ qa: id.slice(3) }); // Nach der richtigen Antwort bleibt die Auswahl stehen
      else if (id.startsWith('item')) ctx.set({ w: Number(id.slice(4)) });
      else if (id.startsWith('test')) ctx.set({ w: Number(id.slice(4)) });
      else if (id.startsWith('size')) ctx.set({ mn: Number(id.slice(4)) });
      else if (id.startsWith('t')) ctx.set({ t: Number(id.slice(1)) });
      ctx.announce(message().text);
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
      if (qTries === 1) score_.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score_.right++;
          score_.streak++;
        }
      } else score_.streak = 0;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }

    /* ---------------- Anzeige ---------------- */
    function result(): string | null {
      const m = mode();
      if (m === 'ueben') return null;
      if (veiled()) return '?';
      if (m === 'teilen') {
        const s = splitState();
        if (s.step < SPLIT_STEPS) return null;
        const run = runSplit(s);
        const a = score(run.model, run.parts.train);
        const b = score(run.model, run.parts.test);
        return `${tr('train')} ${a.right}/${a.total} · ${tr('test')} ${b.right}/${b.total}`;
      }
      if (m === 'fehler') {
        const s = errorState();
        const x = metrics(matrixAt(caseItems(s.id), s.t));
        return `${tr('accuracy')} ${percentText(x.accuracy, ctx.lang)} · ${tr('recall')} ${percentText(x.recall, ctx.lang)} · ${tr('precision')} ${percentText(x.precision, ctx.lang)}`;
      }
      if (m === 'selten') {
        const s = rareState();
        const x = metrics(rareMatrix(partsOf(s.d), s.rule, s.t));
        return `${tr('accuracy')} ${percentText(x.accuracy, ctx.lang)} · ${tr('recall')} ${percentText(x.recall, ctx.lang)}`;
      }
      if (m === 'bias') {
        const s = biasState();
        const rep = biasReport(s.id, s.added);
        return rep.groups.map((g) => `${g.group.label[ctx.lang]} ${g.right}/${g.total}`).join(' · ');
      }
      const s = amountState();
      return `${percentText(learningCurve(s.cfg)[s.k]!, ctx.lang)} (${CURVE_SIZES[s.k]})`;
    }
    function refresh(): void {
      const keys: Record<Mode, string> = { teilen: 'canvasSplit', fehler: 'canvasErrors', selten: 'canvasRare', bias: 'canvasBias', menge: 'canvasAmount', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(keys[mode()]));
      ctx.readout('info', message().text);
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function stopClock(): void {
      ctx.clock.pause();
      clockT = null;
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        // Wechselt der Fall, gelten dessen typische Kosten
        if (source === 'input' && changed.has('fall')) {
          const c = CASES[readCase(p.fall)].costs;
          ctx.set({ kn: c.fn, kp: c.fp });
        }
        if (source === 'input' && (changed.has('bs') || changed.has('ds') || changed.has('ant') || changed.has('s'))) ctx.set({ w: 0 });
        if (fresh || changed.has('mode')) stopClock();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'first' || id === 'prev' || id === 'next') {
          stopClock();
          // Vom Ende aus beginnt „Nächster Schritt“ wieder vorn
          goTo(id === 'first' ? 1 : id === 'prev' ? step() - 1 : step() >= stepMax() ? 1 : step() + 1);
        } else if (id === 'shuffle') {
          stopClock();
          ctx.set({ s: readInt(p.s, 1, 999, 1) >= 999 ? 1 : readInt(p.s, 1, 999, 1) + 1, w: 0 });
          ctx.announce(message().text);
        } else if (id === 'add') {
          ctx.set({ erg: Math.min(MAX_ADD, readInt(p.erg, 0, MAX_ADD, 0) + 2) });
          ctx.announce(message().text);
        } else if (id === 'clear') {
          ctx.set({ erg: 0 });
          ctx.announce(message().text);
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= MAX_TASK ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (m !== 'teilen' && m !== 'menge') {
          ctx.clock.pause();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= stepMax()) goTo(1);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= SPEED[m]) {
          if (step() >= stepMax()) stopClock();
          else {
            clockT = 0;
            goTo(step() + 1);
          }
        }
        refresh();
      },
      resetTime() {
        clockT = null;
        if (isAnimated(p)) goTo(1);
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'teilen') drawSplit(v, r, splitState());
        else if (m === 'fehler') drawErrors(v, r, errorState());
        else if (m === 'selten') drawRare(v, r, rareState());
        else if (m === 'bias') drawBias(v, r, biasState());
        else if (m === 'menge') drawAmount(v, r, amountState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score: score_ });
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
