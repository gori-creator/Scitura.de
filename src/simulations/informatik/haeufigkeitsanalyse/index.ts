import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { ALPHABET, caesar, fill, letterIndex, mod } from '../../../sim-core/info';
import type { View } from './common';
import {
  assign,
  bestShift,
  caesarRiddle,
  clean,
  decode,
  EMPTY_MAP,
  hitRate,
  LENGTHS,
  letterList,
  letterTotal,
  MAX_TEXT,
  parseMap,
  rankMap,
  RIDDLES,
  sample,
  SAMPLES,
  solutionMap,
  solved,
  SUB_RIDDLES,
  subRiddle,
  tip,
  type Counter,
  type Lang,
  type Source,
} from './model';
import { PRESETS } from './presets';
import { caesarMessage, drawCaesar, type CaesarState } from './scene-caesar';
import { countMessage, drawCount, type CountState, type Unit } from './scene-count';
import { counterResult, drawCounter, type CounterState } from './scene-counter';
import { drawLimits, limitMessage, type LimitState } from './scene-limits';
import { drawQuiz } from './scene-quiz';
import { drawSub, subMessage, type SubState } from './scene-sub';
import { STRINGS } from './strings';
import { checkTask, makeTask, type FreqTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'zaehlen' | 'caesar' | 'tausch' | 'grenzen' | 'gegen' | 'ueben';

/** Sekunden je Buchstabe (Zählen), je Schlüssel bzw. je Textlänge beim Abspielen. */
const STEP_COUNT = 0.07;
const STEP_KEY = 0.6;
const STEP_LENGTH = 1.1;

const usesSample = (m: unknown) => m === 'zaehlen' || m === 'gegen';
const usesLang = (m: unknown) => m === 'zaehlen' || m === 'caesar' || m === 'tausch' || m === 'gegen';
const usesCipher = (m: unknown) => m === 'caesar' || m === 'tausch';

/**
 * Häufigkeitsanalyse: Buchstaben, Paare und Wörter zählen, Caesar und
 * Substitution knacken, Grenzen bei kurzen Texten, Gegenmittel, Aufgaben.
 */
export default defineSimulation({
  id: 'haeufigkeitsanalyse',
  animated: true,
  animatedIf: (v) => v.mode === 'zaehlen' || v.mode === 'caesar' || v.mode === 'grenzen',
  layout: { aspect: 1.45, aspectNarrow: 0.6, aspectPhone: 0.38 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zaehlen', label: L('Häufigkeiten zählen', 'Count frequencies') },
        { value: 'caesar', label: L('Caesar knacken', 'Break Caesar') },
        { value: 'tausch', label: L('Substitution knacken', 'Break a substitution') },
        { value: 'grenzen', label: L('Grenzen', 'Limits') },
        { value: 'gegen', label: L('Gegenmittel', 'Countermeasures') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'zaehlen',
    },
    {
      key: 'sp',
      type: 'choice',
      label: L('Sprache des Textes', 'Language of the text'),
      options: [
        { value: 'auto', label: L('wie die Seite', 'like the page') },
        { value: 'de', label: L('Deutsch', 'German') },
        { value: 'en', label: L('Englisch', 'English') },
      ],
      default: 'auto',
      visibleIf: (v) => usesLang(v.mode),
    },
    {
      key: 'tx',
      type: 'choice',
      label: L('Text', 'Text'),
      options: [
        ...Array.from({ length: SAMPLES }, (_, i) => ({ value: String(i + 1), label: L(`Beispiel ${i + 1}`, `Example ${i + 1}`) })),
        { value: 'eigen', label: L('eigener Text', 'your own text') },
      ],
      default: '1',
      visibleIf: (v) => usesSample(v.mode),
    },
    { key: 'tt', type: 'text', label: L('Eigener Text', 'Your own text'), default: '', maxLength: MAX_TEXT, placeholder: L('Text eingeben', 'Enter a text'), visibleIf: (v) => usesSample(v.mode) && v.tx === 'eigen' },
    {
      key: 'u',
      type: 'choice',
      label: L('Zählen', 'Count'),
      options: [
        { value: 'b', label: L('Buchstaben', 'Letters') },
        { value: 'p', label: L('Paare', 'Pairs') },
        { value: 'w', label: L('Wörter', 'Words') },
      ],
      default: 'b',
      visibleIf: (v) => v.mode === 'zaehlen',
    },
    { key: 'so', type: 'boolean', label: L('Nach Häufigkeit sortieren', 'Sort by frequency'), default: false, visibleIf: (v) => v.mode === 'zaehlen' && v.u === 'b' },
    { key: 'vg', type: 'boolean', label: L('Mit der anderen Sprache vergleichen', 'Compare with the other language'), default: false, visibleIf: (v) => v.mode === 'zaehlen' },
    {
      key: 'gq',
      type: 'choice',
      label: L('Geheimtext', 'Ciphertext'),
      options: [
        { value: 'raetsel', label: L('Rätsel', 'Riddle') },
        { value: 'eigen', label: L('eigener', 'your own') },
      ],
      default: 'raetsel',
      visibleIf: (v) => usesCipher(v.mode),
    },
    { key: 'rn', type: 'number', label: L('Rätsel Nr.', 'Riddle no.'), min: 1, max: RIDDLES, step: 1, default: 1, visibleIf: (v) => v.mode === 'caesar' && v.gq === 'raetsel' },
    { key: 'sn', type: 'number', label: L('Rätsel Nr.', 'Riddle no.'), min: 1, max: SUB_RIDDLES, step: 1, default: 1, visibleIf: (v) => v.mode === 'tausch' && v.gq === 'raetsel' },
    { key: 'ct', type: 'text', label: L('Eigener Geheimtext', 'Your own ciphertext'), default: '', maxLength: MAX_TEXT, placeholder: L('Geheimtext einfügen', 'Paste a ciphertext'), visibleIf: (v) => usesCipher(v.mode) && v.gq === 'eigen' },
    { key: 'k', type: 'number', label: L('Verschiebung (Schlüssel)', 'Shift (key)'), min: 0, max: 25, step: 1, default: 0, visibleIf: (v) => v.mode === 'caesar' },
    { key: 'm', type: 'text', label: L('Zuordnung', 'Mapping'), default: EMPTY_MAP, maxLength: 26, control: false },
    { key: 'sc', type: 'text', label: L('Gewählter Buchstabe', 'Chosen letter'), default: '', maxLength: 1, control: false },
    {
      key: 'gs',
      type: 'choice',
      label: L('Textart', 'Kind of text'),
      options: [
        { value: 'de', label: L('deutsch', 'German') },
        { value: 'en', label: L('englisch', 'English') },
        { value: 'ohne', label: L('ohne E', 'without E') },
        { value: 'zz', label: L('viele Z und P', 'many Z and P') },
      ],
      default: 'de',
      visibleIf: (v) => v.mode === 'grenzen',
    },
    { key: 'n', type: 'number', label: L('Buchstaben im Ausschnitt', 'Letters in the excerpt'), min: 10, max: 640, step: 10, default: 20, visibleIf: (v) => v.mode === 'grenzen' },
    { key: 'sd', type: 'number', label: L('Startwert', 'Seed'), min: 1, max: 99, step: 1, default: 3, visibleIf: (v) => v.mode === 'grenzen' },
    {
      key: 'gm',
      type: 'choice',
      label: L('Gegenmittel', 'Countermeasure'),
      options: [
        { value: 'keins', label: L('keins', 'none') },
        { value: 'homo', label: L('Homophone', 'homophones') },
        { value: 'leer', label: L('ohne Leerzeichen', 'no spaces') },
        { value: 'beides', label: L('beides', 'both') },
      ],
      default: 'homo',
      visibleIf: (v) => v.mode === 'gegen',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 8, placeholder: L('Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'count10', label: L('10 weiter zählen', 'Count 10 more'), visibleIf: (v) => v.mode === 'zaehlen' },
    { id: 'countall', label: L('Alles zählen', 'Count all'), visibleIf: (v) => v.mode === 'zaehlen' },
    { id: 'best', label: L('Besten Schlüssel nehmen', 'Use the best key'), primary: true, visibleIf: (v) => v.mode === 'caesar' },
    { id: 'rnext', label: L('Nächstes Rätsel', 'Next riddle'), visibleIf: (v) => usesCipher(v.mode) && v.gq === 'raetsel' },
    { id: 'undo', label: L('Zurücknehmen', 'Undo'), visibleIf: (v) => v.mode === 'tausch' },
    { id: 'tip', label: L('Tipp', 'Hint'), primary: true, visibleIf: (v) => v.mode === 'tausch' },
    { id: 'rank', label: L('Nach Häufigkeit raten', 'Guess by frequency'), visibleIf: (v) => v.mode === 'tausch' },
    { id: 'reset', label: L('Alles löschen', 'Clear all'), visibleIf: (v) => v.mode === 'tausch' },
    { id: 'roll', label: L('Anderer Ausschnitt', 'Another excerpt'), primary: true, visibleIf: (v) => v.mode === 'grenzen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'zaehlen'
      ? L('Abspielen zählt Buchstabe für Buchstabe. Die roten Striche zeigen die üblichen Werte.', 'Play counts letter by letter. The red marks show the usual values.')
      : v.mode === 'caesar'
        ? L('Mit −1 und +1 verschieben, bis die Säulen zu den roten Strichen passen.', 'Shift with −1 and +1 until the bars fit the red marks.')
        : v.mode === 'tausch'
          ? L('Geheimbuchstabe antippen, dann den Klarbuchstaben.', 'Tap a cipher letter, then the plain letter.')
          : v.mode === 'grenzen'
            ? L('Textlänge und Textart ändern oder einen Punkt der Kurve antippen.', 'Change length and kind of text or tap a point of the curve.')
            : v.mode === 'gegen'
              ? L('Gegenmittel wählen und die Säulen vergleichen.', 'Choose a countermeasure and compare the bars.')
              : L('Aufgabe lesen, antworten, dann „Prüfen“.', 'Read the task, answer, then “Check”.'),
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
    let clockT = 0;
    /** Gezählte Buchstaben in „Zählen“. */
    let pos = 0;
    /** Verdeckt: Weiterzählen wurde versucht und ist gesperrt. */
    let blocked = false;
    let note = '';
    let history: string[] = [];
    let task: FreqTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const textLang = (): Lang => (p.sp === 'de' || p.sp === 'en' ? p.sp : ctx.lang);
    const otherLang = (l: Lang): Lang => (l === 'de' ? 'en' : 'de');
    const veiled = () => ctx.isHidden('res');

    /* ---------------- Daten ---------------- */
    const plainText = (): string => {
      if (p.tx === 'eigen') {
        const own = clean(String(p.tt));
        return own || sample(textLang(), 1);
      }
      return sample(textLang(), Number(p.tx));
    };
    const ownCipher = (): string => clean(String(p.ct));
    const caesarState = (): CaesarState => {
      const lang = textLang();
      const k = mod(Math.round(Number(p.k)));
      if (p.gq === 'eigen') return { cipher: ownCipher() || caesar(sample(lang, 1), 7), lang, k, answer: null, hidden: veiled() };
      const r = caesarRiddle(Number(p.rn), lang);
      return { cipher: r.cipher, lang, k, answer: r.key, hidden: veiled() };
    };
    const subData = (): { cipher: string; alphabet: string | null } => {
      if (p.gq === 'eigen') {
        const own = ownCipher();
        if (own) return { cipher: own, alphabet: null };
      }
      const r = subRiddle(Number(p.sn), textLang());
      return { cipher: r.cipher, alphabet: r.alphabet };
    };
    /** `auto3` (Beispiel): die drei häufigsten Geheimbuchstaben stimmen schon. */
    const mapNow = (): string => {
      if (String(p.m).toLowerCase() === 'auto3') {
        const { cipher, alphabet } = subData();
        if (!alphabet) return EMPTY_MAP;
        const truth = solutionMap(alphabet);
        return letterList(cipher)
          .slice(0, 3)
          .reduce((m, { item }) => assign(m, item, truth[letterIndex(item)]!), EMPTY_MAP);
      }
      return parseMap(String(p.m));
    };
    const selected = () => (letterIndex(String(p.sc).toUpperCase()) >= 0 ? String(p.sc).toUpperCase() : '');
    const subState = (): SubState => ({ ...subData(), map: mapNow(), lang: textLang(), sel: selected(), note, hidden: veiled() });
    const limitState = (): LimitState => ({ source: p.gs as Source, n: Number(p.n), seed: Number(p.sd), hidden: veiled() });
    const counterState = (): CounterState => ({ text: plainText(), lang: textLang(), mode: p.gm as Counter, hidden: veiled() });
    const countState = (): CountState => ({
      text: plainText(),
      lang: textLang(),
      cmp: p.vg ? otherLang(textLang()) : textLang(),
      unit: p.u as Unit,
      sort: !!p.so,
      pos,
      hidden: veiled(),
      blocked,
    });
    const startPos = () => (veiled() ? 0 : letterTotal(plainText()));

    function goCount(next: number): void {
      // Verdeckt nicht weiter: Die Säulen zeigen sonst die Lösung
      if (veiled()) {
        blocked = true;
        ctx.announce(countMessage(tv, countState()).text);
        return;
      }
      pos = Math.max(0, Math.min(letterTotal(plainText()), next));
      if (pos >= letterTotal(plainText())) ctx.announce(countMessage(tv, countState()).text);
    }
    function setK(k: number): void {
      ctx.set({ k: mod(k) });
      ctx.announce(caesarMessage(tv, caesarState()).text);
    }

    /* ---------------- Substitution ---------------- */
    function setMap(next: string): void {
      const before = mapNow();
      if (next === before) return;
      history.push(before);
      if (history.length > 80) history.shift();
      ctx.set({ m: next });
    }
    function selectCipher(c: string): void {
      note = '';
      ctx.set({ sc: selected() === c ? '' : c });
      ctx.announce(subMessage(tv, subState()).text);
    }
    function insert(plain: string): void {
      const c = selected();
      if (!c) {
        note = tr('sPick');
        ctx.announce(note);
        return;
      }
      const map = mapNow();
      const i = letterIndex(c);
      const old = map[i]!;
      const next = assign(map, c, plain);
      const other = plain === '-' ? -1 : map.indexOf(plain);
      if (plain === '-') note = tr('sCleared', { c });
      else if (other >= 0 && other !== i && next[other] !== '-') note = tr('sSwap', { c, p: plain, d: ALPHABET[other]!, q: old });
      else note = tr('sSet', { c, p: plain });
      setMap(next);
      // Gelöst? Dann die Meldung dafür zeigen
      const d = subData();
      if (d.alphabet && !veiled() && solved(d.cipher, next, d.alphabet)) note = '';
      ctx.announce(subMessage(tv, subState()).text);
    }

    function tap(id: string): void {
      const rest = id.slice(1);
      if (id === 'sl' || id === 'sr') {
        ctx.clock.pause();
        setK(Number(p.k) + (id === 'sr' ? 1 : -1));
      } else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id.startsWith('k') && mode() === 'caesar') {
        ctx.clock.pause();
        setK(Number(rest));
      } else if (id.startsWith('c') && mode() === 'tausch') selectCipher(rest);
      else if (id.startsWith('p') && mode() === 'tausch') insert(rest);
      else if (id.startsWith('n') && mode() === 'grenzen') {
        ctx.clock.pause();
        ctx.set({ n: Number(rest) });
        ctx.announce(limitMessage(tv, limitState()).text);
      }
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
      const done = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid') ctx.announce(tr('qInvalid'));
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
    function updateReadouts(): void {
      const m = mode();
      if (m === 'zaehlen') {
        const s = countState();
        const top = letterList(s.text)[0];
        ctx.readout('info', countMessage(tv, s).text);
        ctx.readout('res', top ? `${top.item}: ${top.n} (${ctx.fmt.num(top.share, 1)}${ctx.lang === 'en' ? '%' : ' %'})` : '…');
      } else if (m === 'caesar') {
        const s = caesarState();
        ctx.readout('info', caesarMessage(tv, s).text);
        ctx.readout('res', `${tr('cBest', { k: bestShift(s.cipher, s.lang) })}. ${caesar(s.cipher, -s.k).slice(0, 80)}`);
      } else if (m === 'tausch') {
        const s = subState();
        ctx.readout('info', subMessage(tv, s).text);
        ctx.readout('res', decode(s.cipher, s.map).slice(0, 120));
      } else if (m === 'grenzen') {
        const s = limitState();
        ctx.readout('info', limitMessage(tv, s).text);
        ctx.readout('res', tr('gRate', { n: s.n, p: ctx.fmt.num(hitRate(s.source, s.n, s.seed), 0) }));
      } else if (m === 'gegen') {
        const s = counterState();
        const r = counterResult(s);
        ctx.readout('info', tr(s.hidden ? 'hHidden' : `hAfter_${s.mode}`));
        ctx.readout('res', tr('hMax', { p: ctx.fmt.num(r.shares[0] ?? 0, 1) }));
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
        ctx.readout('res', null);
      }
    }
    function refresh(): void {
      const k = { zaehlen: 'canvasCount', caesar: 'canvasCaesar', tausch: 'canvasSub', grenzen: 'canvasLimits', gegen: 'canvasCounter', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
      for (const id of ['best', 'tip', 'rank']) ctx.setAction(id, { enabled: !veiled() });
      ctx.setAction('undo', { enabled: history.length > 0 });
      updateReadouts();
      ctx.requestRender();
    }

    pos = startPos();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        // Neuer Geheimtext: Vermutungen beginnen von vorn (nur bei Eingaben, geteilte Links behalten sie)
        if (source === 'input' && any('sn', 'gq', 'ct', 'sp')) {
          history = [];
          note = '';
          ctx.set({ m: EMPTY_MAP, sc: '', k: 0 });
        }
        if (source === 'input' && changed.has('rn')) ctx.set({ k: 0 });
        if (fresh || changed.has('mode')) {
          ctx.clock.pause();
          history = [];
          note = '';
          clockT = 0;
        }
        if (fresh || any('mode', 'tx', 'tt', 'sp')) {
          pos = startPos();
          blocked = false;
          clockT = 0;
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        blocked = false;
        if (id === 'count10' || id === 'countall') {
          ctx.clock.pause();
          const total = letterTotal(plainText());
          goCount(id === 'countall' ? total : pos >= total ? 10 : pos + 10);
        } else if (id === 'best') {
          ctx.clock.pause();
          const s = caesarState();
          setK(bestShift(s.cipher, s.lang));
        } else if (id === 'rnext') {
          if (mode() === 'caesar') ctx.set({ rn: Number(p.rn) >= RIDDLES ? 1 : Number(p.rn) + 1, k: 0 });
          else {
            history = [];
            note = '';
            ctx.set({ sn: Number(p.sn) >= SUB_RIDDLES ? 1 : Number(p.sn) + 1, m: EMPTY_MAP, sc: '' });
          }
          return;
        } else if (id === 'undo') {
          const before = history.pop();
          note = tr(before === undefined ? 'sNoUndo' : 'sUndone');
          if (before !== undefined) ctx.set({ m: before });
          ctx.announce(note);
        } else if (id === 'tip' && !veiled()) {
          const d = subData();
          const t = tip(d.cipher, mapNow(), d.alphabet, textLang());
          if (!t) note = tr('sTipNone');
          else {
            note = tr(t.sure ? 'sTipSure' : 'sTipGuess', { c: t.c, p: t.p });
            setMap(assign(mapNow(), t.c, t.p));
            ctx.set({ sc: t.c });
            if (d.alphabet && solved(d.cipher, mapNow(), d.alphabet)) note = '';
          }
          ctx.announce(note || subMessage(tv, subState()).text);
        } else if (id === 'rank' && !veiled()) {
          setMap(rankMap(subData().cipher, textLang()));
          note = tr('sRank');
          ctx.announce(note);
        } else if (id === 'reset') {
          setMap(EMPTY_MAP);
          ctx.set({ sc: '' });
          note = tr('sReset');
          ctx.announce(note);
        } else if (id === 'roll') {
          ctx.clock.pause();
          ctx.set({ sd: Number(p.sd) >= 99 ? 1 : Number(p.sd) + 1 });
          ctx.announce(limitMessage(tv, limitState()).text);
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (m !== 'zaehlen' && m !== 'caesar' && m !== 'grenzen') {
          ctx.clock.pause();
          return;
        }
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (m === 'zaehlen' && veiled()) {
          clockT = 0;
          ctx.clock.pause();
          goCount(pos + 1);
          refresh();
          return;
        }
        const total = m === 'zaehlen' ? letterTotal(plainText()) : 0;
        if (m === 'zaehlen' && pos >= total && clockT === 0) pos = 0;
        if (m === 'caesar' && Number(p.k) >= 25 && clockT === 0) ctx.set({ k: 0 });
        if (m === 'grenzen' && Number(p.n) >= 640 && clockT === 0) ctx.set({ n: 10 });
        clockT += Math.min(dt, 0.2);
        const step = m === 'zaehlen' ? STEP_COUNT : m === 'caesar' ? STEP_KEY : STEP_LENGTH;
        if (clockT < step) return;
        const times = Math.floor(clockT / step);
        clockT -= times * step;
        let done: boolean;
        if (m === 'zaehlen') {
          goCount(pos + times);
          done = pos >= total;
        } else if (m === 'caesar') {
          ctx.set({ k: Math.min(25, Number(p.k) + 1) });
          done = Number(p.k) >= 25;
        } else {
          ctx.set({ n: LENGTHS.find((l) => l > Number(p.n)) ?? 640 });
          done = Number(p.n) >= 640;
        }
        if (done) {
          clockT = 0;
          ctx.clock.pause();
        }
        refresh();
      },
      resetTime() {
        clockT = 0;
        blocked = false;
        if (mode() === 'caesar') ctx.set({ k: 0 });
        else if (mode() === 'grenzen') ctx.set({ n: 10 });
        else pos = 0;
        refresh();
      },
      hiddenChange() {
        blocked = false;
        pos = startPos();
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
          still: false,
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'zaehlen') drawCount(v, r, countState());
        else if (m === 'caesar') drawCaesar(v, r, caesarState());
        else if (m === 'tausch') drawSub(v, r, subState());
        else if (m === 'grenzen') drawLimits(v, r, limitState());
        else if (m === 'gegen') drawCounter(v, r, counterState());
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
