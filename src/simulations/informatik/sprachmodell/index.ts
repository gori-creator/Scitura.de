import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { quote, type Message, type View } from './common';
import { BIAS_WORD, CORPUS_IDS, CORPUS_NAMES } from './corpora';
import { STRATEGIES, biasShare, modelOf, percentText, readCorpus, readInt, readNum, readStrategy, sentence, startWords } from './model';
import { PRESETS } from './presets';
import { contextIndexAt, countData, countMessage, drawCount, type CountState } from './scene-count';
import { drawGenerate, genData, genMessage, genSteps, type GenState } from './scene-generate';
import { animalData, drawLimits, limitMessage, readLimit, type LimitState } from './scene-limits';
import { drawMemory, memData, memMessage, type MemState } from './scene-memory';
import { drawQuiz } from './scene-quiz';
import { SAMPLES, drawStrategy, stratData, stratMessage, type StratState } from './scene-strategy';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type SmTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'zaehlen' | 'erzeugen' | 'strategie' | 'gedaechtnis' | 'grenzen' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen. */
const SPEED = { zaehlen: 1.4, erzeugen: 2 } as const;
const MAX_STEP = 99;
const isAnimated = (v: Values) => v.mode === 'zaehlen' || v.mode === 'erzeugen';
const usesText = (v: Values) => v.mode === 'zaehlen' || v.mode === 'erzeugen' || v.mode === 'strategie' || v.mode === 'gedaechtnis';

const STRATEGY_LABELS = {
  max: L('immer das wahrscheinlichste', 'always the most likely'),
  zufall: L('gewichteter Zufall', 'weighted random'),
  temp: L('Temperatur', 'temperature'),
  top: L('nur die besten k', 'only the best k'),
};

/**
 * Sprachmodell mit Zählungen: Folgewörter zählen, Text erzeugen, Auswahl-
 * strategien, Gedächtnislänge, Grenzen und Aufgaben. Alle Texte sind selbst
 * geschrieben.
 */
export default defineSimulation({
  id: 'sprachmodell',
  animated: true,
  animatedIf: (v) => isAnimated(v),
  layout: { aspect: 1.4, aspectNarrow: 0.6, aspectPhone: 0.48 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zaehlen', label: L('Zählen', 'Counting') },
        { value: 'erzeugen', label: L('Text erzeugen', 'Generating text') },
        { value: 'strategie', label: L('Auswahlstrategie', 'Choosing strategy') },
        { value: 'gedaechtnis', label: L('Gedächtnis', 'Memory') },
        { value: 'grenzen', label: L('Grenzen', 'Limits') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'zaehlen',
    },
    { key: 'tx', type: 'choice', label: L('Text', 'Text'), options: CORPUS_IDS.map((id) => ({ value: id, label: CORPUS_NAMES[id] })), default: 'wetter', visibleIf: usesText },
    {
      key: 'n',
      type: 'choice',
      label: L('Gedächtnis (Wörter Kontext)', 'Memory (words of context)'),
      options: [
        { value: '1', label: L('1 Wort', '1 word') },
        { value: '2', label: L('2 Wörter', '2 words') },
        { value: '3', label: L('3 Wörter', '3 words') },
      ],
      default: '1',
      visibleIf: (v) => usesText(v) || (v.mode === 'grenzen' && v.gf !== 'gross'),
    },
    { key: 'w', type: 'number', label: L('Kontext Nr. (0 = automatisch)', 'Context no. (0 = automatic)'), min: 0, max: 200, step: 1, default: 0, visibleIf: (v) => v.mode === 'zaehlen' || v.mode === 'strategie' },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 0, max: MAX_STEP, step: 1, default: MAX_STEP, visibleIf: isAnimated },
    { key: 'str', type: 'choice', label: L('Strategie', 'Strategy'), options: STRATEGIES.map((s) => ({ value: s, label: STRATEGY_LABELS[s] })), default: 'zufall', visibleIf: (v) => v.mode === 'strategie' },
    { key: 'tp', type: 'number', label: L('Temperatur T', 'Temperature T'), min: 0.1, max: 3, step: 0.1, default: 1, visibleIf: (v) => v.mode === 'strategie' && v.str === 'temp' },
    { key: 'k', type: 'number', label: L('Beste k', 'Best k'), min: 1, max: 5, step: 1, default: 2, visibleIf: (v) => v.mode === 'strategie' && v.str === 'top' },
    { key: 'bs', type: 'number', label: L('Anfang Nr. (4 ist unbekannt)', 'Start no. (4 is unknown)'), min: 1, max: 4, step: 1, default: 1, visibleIf: (v) => v.mode === 'gedaechtnis' },
    { key: 'an', type: 'text', label: L('Eigener Anfang (leer: Vorschlag)', 'Own start (empty: suggestion)'), default: '', maxLength: 40, placeholder: L('z. B. Am Morgen', 'e.g. In the morning'), visibleIf: (v) => v.mode === 'gedaechtnis' },
    { key: 'sd', type: 'number', label: L('Startwert Zufall', 'Random seed'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'erzeugen' || v.mode === 'strategie' || v.mode === 'gedaechtnis' || (v.mode === 'grenzen' && v.gf !== 'gross') },
    {
      key: 'gf',
      type: 'choice',
      label: L('Grenze', 'Limit'),
      options: [
        { value: 'tiere', label: L('flüssig, aber falsch', 'fluent but false') },
        { value: 'sport', label: L('einseitiger Text', 'one-sided text') },
        { value: 'gross', label: L('große Modelle', 'large models') },
      ],
      default: 'tiere',
      visibleIf: (v) => v.mode === 'grenzen',
    },
    { key: 'mx', type: 'boolean', label: L('Mehr wahre Sätze dazu', 'Add more true sentences'), default: false, visibleIf: (v) => v.mode === 'grenzen' && v.gf === 'tiere' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: MAX_TASK, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: isAnimated },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: isAnimated },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: isAnimated },
    { id: 'new', label: L('Neuer Satz', 'New sentence'), visibleIf: (v) => v.mode === 'erzeugen' },
    { id: 'roll', label: L('Neu würfeln', 'Roll again'), primary: true, visibleIf: (v) => v.mode === 'strategie' || (v.mode === 'grenzen' && v.gf !== 'gross') || v.mode === 'gedaechtnis' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'zaehlen'
      ? L('Ein Wort im Text antippen zählt, was danach folgt. „Nächster Schritt“ geht die Fundstellen durch.', 'Tap a word in the text to count what follows. “Next step” walks through the matches.')
      : v.mode === 'erzeugen'
        ? L('Schritt für Schritt das nächste Wort ziehen und anhängen.', 'Draw the next word step by step and append it.')
        : v.mode === 'strategie'
          ? L('Strategie wechseln und vergleichen, was mit den fünf Sätzen geschieht.', 'Change the strategy and compare the five sentences.')
          : v.mode === 'gedaechtnis'
            ? L('1, 2 oder 3 Wörter Kontext: besser klingen oder nur abschreiben?', '1, 2 or 3 words of context: sounding better or only copying?')
            : v.mode === 'grenzen'
              ? L('Kann ein Modell aus wahren Sätzen falsche machen?', 'Can a model make false sentences from true ones?')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 540);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang: ctx.lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT: number | null = null;
    // „Weiter“ im verdeckten Zustand: Meldung statt neuem Wort
    let blocked = false;

    let task: SmTask = makeTask(1, ctx.lang);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score_ = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const order = () => readInt(p.n, 1, 3, 1);
    const seed = () => readInt(p.sd, 1, 999, 1);
    const countState = (): CountState => ({ corpus: readCorpus(p.tx), order: order(), w: readInt(p.w, 0, 200, 0), step: readInt(p.st, 0, MAX_STEP, MAX_STEP), hidden: veiled() });
    const genState = (): GenState => ({ corpus: readCorpus(p.tx), order: order(), seed: seed(), step: readInt(p.st, 0, MAX_STEP, MAX_STEP), hidden: veiled(), blocked });
    const stratState = (): StratState => ({ corpus: readCorpus(p.tx), order: order(), w: readInt(p.w, 0, 200, 0), strategy: readStrategy(p.str), temp: readNum(p.tp, 0.1, 3, 1), k: readInt(p.k, 1, 5, 2), seed: seed(), hidden: veiled() });
    const memState = (): MemState => ({ corpus: readCorpus(p.tx), order: order(), seed: seed(), start: startWords(ctx.lang, readCorpus(p.tx), p.bs, p.an), hidden: veiled() });
    const limitState = (): LimitState => ({ fall: readLimit(p.gf), order: order(), seed: seed(), more: Boolean(p.mx), hidden: veiled() });

    function message(): Message {
      const m = mode();
      if (m === 'zaehlen') return countMessage(tv, countState());
      if (m === 'erzeugen') return genMessage(tv, genState());
      if (m === 'strategie') return stratMessage(tv, stratState());
      if (m === 'gedaechtnis') return memMessage(tv, memState());
      if (m === 'grenzen') return limitMessage(tv, limitState());
      return { text: tr('qScore', { k: score_.right, n: score_.total, s: score_.streak }), tone: 'info' };
    }

    /* ---------------- Schritte ---------------- */
    const stepMax = (): number => (mode() === 'erzeugen' ? genSteps(ctx.lang, genState()) : countData(ctx.lang, countState()).hits.length);
    const step = (): number => Math.min(stepMax(), readInt(p.st, 0, MAX_STEP, MAX_STEP));
    function goTo(k: number): void {
      if (mode() === 'erzeugen' && veiled() && k > 0) {
        blocked = true;
        ctx.announce(message().text);
        return;
      }
      const next = Math.max(0, Math.min(stepMax(), k));
      if (next !== step() || Number(p.st) !== next) ctx.set({ st: next });
      ctx.announce(message().text);
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      if (id.startsWith('opt') && qVerdict !== 'ok') ctx.set({ qa: id.slice(3) }); // Nach der richtigen Antwort bleibt die Auswahl stehen
      else if (id.startsWith('w')) {
        const [sentenceNo, at] = id.slice(1).split('-').map(Number);
        const d = countData(ctx.lang, countState());
        // Das angetippte Wort steht an Stelle `at` (ab 1): sein Kontext endet dort
        const index = contextIndexAt(d.m, sentenceNo!, at!);
        if (index > 0) ctx.set({ w: index, st: MAX_STEP });
      }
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
      if (veiled()) return m === 'grenzen' && readLimit(p.gf) === 'gross' ? null : '?';
      if (m === 'zaehlen') {
        const d = countData(ctx.lang, countState());
        const cands = d.m.tables[d.m.order]!.get(d.context.join(' '))!;
        const all = cands.reduce((a, c) => a + c.count, 0);
        return `${quote(tv, d.context)}: ${cands.slice(0, 4).map((c) => `${c.word === '$' ? tr('end') : c.word} ${c.count}/${all}`).join(' · ')}`;
      }
      if (m === 'erzeugen') {
        const d = genData(ctx.lang, genState());
        return sentence(d.words) || '–';
      }
      if (m === 'strategie') {
        const d = stratData(ctx.lang, stratState());
        return d.samples.map((x) => sentence(x.words) + (x.done ? '' : ' …')).join(' | ');
      }
      if (m === 'gedaechtnis') return memData(ctx.lang, memState()).rows.map((x) => `${tr('memRow', { n: x.order })}: ${percentText(x.copyShare, ctx.lang)}`).join(' · ');
      const s = limitState();
      if (s.fall === 'tiere') return tr('limExact', { p: percentText(animalData(ctx.lang, s).share, ctx.lang) });
      if (s.fall === 'sport') {
        return (['einseitig', 'gemischt'] as const).map((id) => `${tr(id === 'einseitig' ? 'limOne' : 'limMix')}: ${tr('limShare', { w: BIAS_WORD[ctx.lang], p: percentText(biasShare(ctx.lang, modelOf(ctx.lang, id, s.order)), ctx.lang) })}`).join(' · ');
      }
      return null;
    }
    function refresh(): void {
      const keys: Record<Mode, string> = { zaehlen: 'canvasCount', erzeugen: 'canvasGenerate', strategie: 'canvasStrategy', gedaechtnis: 'canvasMemory', grenzen: 'canvasLimits', ueben: 'canvasQuiz' };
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
        blocked = false;
        // Anderer Text oder anderes Gedächtnis: Kontextnummer und Schritt passen nicht mehr
        if (source === 'input' && (changed.has('tx') || changed.has('n'))) ctx.set({ w: 0, st: MAX_STEP });
        if (source === 'input' && changed.has('tx')) ctx.set({ an: '' });
        if (source === 'input' && changed.has('bs')) ctx.set({ an: '' });
        if (fresh || changed.has('mode')) stopClock();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn), ctx.lang);
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        blocked = false;
        if (id === 'first' || id === 'prev' || id === 'next') {
          stopClock();
          const m0 = mode();
          // Vom Ende aus beginnt „Nächster Schritt“ wieder vorn
          const wrap = step() >= stepMax() && !(m0 === 'erzeugen' && veiled());
          goTo(id === 'first' ? 0 : id === 'prev' ? (m0 === 'erzeugen' && veiled() ? 0 : step() - 1) : wrap ? 0 : step() + 1);
        } else if (id === 'new') {
          stopClock();
          ctx.set({ sd: seed() >= 999 ? 1 : seed() + 1, st: 0 });
          ctx.announce(message().text);
        } else if (id === 'roll') {
          const by = mode() === 'strategie' ? SAMPLES : mode() === 'grenzen' ? 6 : 1;
          ctx.set({ sd: seed() + by > 999 ? 1 : seed() + by });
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
        if (m !== 'zaehlen' && m !== 'erzeugen') {
          ctx.clock.pause();
          return;
        }
        if (m === 'erzeugen' && veiled()) {
          stopClock();
          goTo(1);
          refresh();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= stepMax()) goTo(0);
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
        blocked = false;
        clockT = null;
        if (isAnimated(p)) goTo(0);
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
          lang: ctx.lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'zaehlen') drawCount(v, r, countState());
        else if (m === 'erzeugen') drawGenerate(v, r, genState());
        else if (m === 'strategie') drawStrategy(v, r, stratState());
        else if (m === 'gedaechtnis') drawMemory(v, r, memState());
        else if (m === 'grenzen') drawLimits(v, r, limitState());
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
