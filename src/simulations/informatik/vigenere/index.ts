import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { ALPHABET, fill, letterIndex, lettersOnly, mod, prepareText } from '../../../sim-core/info';
import type { View } from './common';
import { cleanKey, DEFAULT_KEY, encrypt, MAX_KEY, MAX_LENGTH, MAX_OWN, message, period, txt, type Direction, type Lang } from './model';
import { PRESETS } from './presets';
import { plainLetters, sampleAt, SAMPLE_COUNT } from './samples';
import { drawFreq, freqMessage, freqTexts, type FreqState } from './scene-freq';
import { analyse, drawKasiski, foundKey, groupedCipher, kasiskiMessage, lengthOf, selectedColumn, shiftFor, type Analysis, type KasiskiState } from './scene-kasiski';
import { drawQuiz } from './scene-quiz';
import { drawSquare, resultLetter, squareMessage, type SquareState } from './scene-square';
import { drawTextView, keyWarning, resultOf, sameMessage, stepPos, textMessage, type TextState } from './scene-text';
import { STRINGS } from './strings';
import { checkTask, makeTask, type VigTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

/** Ganze Zahl aus einem Textwert des Links; Unsinn ergibt die Vorgabe. */
export const whole = (v: unknown, min: number, max: number, fallback: number): number => {
  const n = Number(String(v).trim() || NaN);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
};

type Mode = 'text' | 'quadrat' | 'haeufig' | 'kasiski' | 'ueben';

/** Sekunden je Buchstabe (Verschlüsseln) bzw. je Schritt (Kasiski) beim Abspielen. */
const STEP_TEXT = 0.8;
const STEP_KASISKI = 3;
const OWN_SAMPLE = txt('Morgen treffen wir uns im Garten der Schule und bringen Kuchen mit. Die Klasse freut sich auf den Kuchen.', 'Tomorrow we meet in the garden of the school and bring cakes. The class looks forward to the cakes.');

/**
 * Vigenère: Schlüsselwort über dem Text, Vigenère-Quadrat, Häufigkeiten im
 * Vergleich mit Caesar, Kasiski-Test mit Spaltenanalyse, Aufgaben.
 */
export default defineSimulation({
  id: 'vigenere',
  animated: true,
  animatedIf: (v) => v.mode === 'text' || v.mode === 'kasiski',
  layout: { aspect: 1.45, aspectNarrow: 0.55, aspectPhone: 0.47 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'text', label: L('Verschlüsseln', 'Encrypt') },
        { value: 'quadrat', label: L('Vigenère-Quadrat', 'Vigenère square') },
        { value: 'haeufig', label: L('Häufigkeiten', 'Frequencies') },
        { value: 'kasiski', label: L('Kasiski-Test', 'Kasiski test') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'text',
    },
    {
      key: 'di',
      type: 'choice',
      label: L('Richtung', 'Direction'),
      options: [
        { value: 'ver', label: L('Verschlüsseln', 'Encrypt') },
        { value: 'ent', label: L('Entschlüsseln', 'Decrypt') },
      ],
      default: 'ver',
      visibleIf: (v) => v.mode === 'text' || v.mode === 'quadrat',
    },
    {
      key: 'src',
      type: 'choice',
      label: L('Geheimtext', 'Ciphertext'),
      options: [
        { value: 'beispiel', label: L('Beispieltext', 'Sample text') },
        { value: 'eigen', label: L('eigener', 'your own') },
      ],
      default: 'beispiel',
      visibleIf: (v) => v.mode === 'kasiski',
    },
    { key: 'tx', type: 'number', label: L('Beispieltext Nr.', 'Sample text no.'), min: 1, max: SAMPLE_COUNT, step: 1, default: 1, visibleIf: (v) => v.mode === 'haeufig' || (v.mode === 'kasiski' && v.src === 'beispiel') },
    { key: 'kw', type: 'text', label: L('Schlüsselwort', 'Keyword'), default: DEFAULT_KEY, maxLength: MAX_KEY, placeholder: L('z. B. ZITRONE', 'e.g. LEMON'), visibleIf: (v) => v.mode === 'text' || v.mode === 'haeufig' || (v.mode === 'kasiski' && v.src === 'eigen') },
    { key: 't', type: 'text', label: L('Text', 'Text'), default: '', maxLength: 60, placeholder: L('Heute treffen wir uns am See.', 'Today we meet at the lake.'), visibleIf: (v) => v.mode === 'text' },
    { key: 'ot', type: 'text', label: L('Eigener Klartext (wird verschlüsselt)', 'Your own plaintext (gets encrypted)'), default: '', maxLength: MAX_OWN, placeholder: L('Mindestens 200 Buchstaben klappen gut', 'At least 200 letters work well'), visibleIf: (v) => v.mode === 'kasiski' && v.src === 'eigen' },
    { key: 'hi', type: 'boolean', label: L('Gleiche Geheimbuchstaben markieren', 'Mark equal cipher letters'), default: false, visibleIf: (v) => v.mode === 'text' },
    { key: 'sb', type: 'text', label: L('Schlüsselbuchstabe', 'Key letter'), default: 'Z', maxLength: 1, visibleIf: (v) => v.mode === 'quadrat' },
    { key: 'bu', type: 'text', label: L('Klartextbuchstabe', 'Plaintext letter'), default: 'E', maxLength: 1, visibleIf: (v) => v.mode === 'quadrat' || v.mode === 'haeufig' },
    { key: 'ks', type: 'number', label: L('Schritt (1 bis 5)', 'Step (1 to 5)'), min: 1, max: 5, step: 1, default: 1, visibleIf: (v) => v.mode === 'kasiski' },
    {
      key: 'kn',
      type: 'number',
      label: L('Schlüssellänge (0 = Test)', 'Key length (0 = test)'),
      min: 0,
      max: MAX_LENGTH,
      step: 1,
      default: 0,
      help: L('0 übernimmt den Vorschlag des Tests. Probiere auch eine falsche Länge.', '0 takes the suggestion of the test. Try a wrong length too.'),
      visibleIf: (v) => v.mode === 'kasiski',
    },
    { key: 'sp', type: 'number', label: L('Spalte', 'Column'), min: 1, max: MAX_LENGTH, step: 1, default: 1, visibleIf: (v) => v.mode === 'kasiski' && Number(v.ks) >= 4 },
    { key: 'wh', type: 'text', label: L('Wiederholung', 'Repeat'), default: '0', maxLength: 2, control: false },
    { key: 'sh', type: 'text', label: L('Verschiebung', 'Shift'), default: '-1', maxLength: 2, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: (v) => v.mode === 'text' },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: (v) => v.mode === 'text' },
    { id: 'next', label: L('Nächster Buchstabe', 'Next letter'), primary: true, visibleIf: (v) => v.mode === 'text' },
    { id: 'last', label: L('Ende', 'End'), visibleIf: (v) => v.mode === 'text' },
    { id: 'tokasiski', label: L('Zum Kasiski-Test', 'To the Kasiski test'), visibleIf: (v) => v.mode === 'haeufig' },
    { id: 'longer', label: L('Längerer Schlüssel', 'Longer key'), primary: true, visibleIf: (v) => v.mode === 'haeufig' },
    { id: 'sback', label: L('Schritt zurück', 'Step back'), visibleIf: (v) => v.mode === 'kasiski' },
    { id: 'snext', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'kasiski' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'text'
      ? L('Jeder Buchstabe bekommt seine eigene Verschiebung aus dem Schlüsselwort. Ein Zeichen antippen, um dorthin zu springen.', 'Every letter gets its own shift from the keyword. Tap a character to jump there.')
      : v.mode === 'quadrat'
        ? L('Ein Feld antippen oder mit den Pfeilen Zeile und Spalte wählen.', 'Tap a field or choose row and column with the arrows.')
        : v.mode === 'haeufig'
          ? L('Einen Buchstaben unter den Balken antippen und vergleichen.', 'Tap a letter below the bars and compare.')
          : v.mode === 'kasiski'
            ? L('Oben die fünf Schritte durchgehen. Zeilen und Balken sind antippbar.', 'Go through the five steps above. Rows and bars can be tapped.')
            : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Schlüssel', 'Key'), spoiler: true },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 520);
    const p = ctx.params;
    const lang: Lang = ctx.lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT = 0;
    let pos = 0;
    /** Verdeckt: „Weiter“ oder Abspielen wurde versucht und ist gesperrt. */
    let blocked = false;
    let cache: { sig: string; a: Analysis } | null = null;

    let task: VigTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const dir = () => p.di as Direction;
    const key = () => cleanKey(String(p.kw));
    const letterOf = (v: unknown, fallback: string) => {
      const c = prepareText(String(v)).text.charAt(0);
      return letterIndex(c) >= 0 ? c : fallback;
    };

    /* ---------------- Verschlüsseln ---------------- */
    const msg = () => message(String(p.t), lang);
    const textState = (): TextState => ({ msg: msg(), key: key(), dir: dir(), pos, same: !!p.hi, hidden: veiled(), blocked });
    const startPos = () => (veiled() ? 0 : msg().text.length);
    function goTo(k: number): void {
      const next = Math.max(0, Math.min(msg().text.length, k));
      if (next === pos) return;
      // Verdeckt nicht weiter: Jeder Buchstabe zeigt mehr von der Lösung
      if (veiled() && next > pos) {
        blocked = true;
        ctx.announce(textMessage(tv, textState()));
        return;
      }
      pos = next;
      ctx.announce(textMessage(tv, textState()));
    }

    /* ---------------- Quadrat ---------------- */
    const squareState = (): SquareState => ({ row: letterOf(p.sb, 'Z'), col: letterOf(p.bu, 'E'), dir: dir(), hidden: veiled() });
    function setSquare(row: string, col: string): void {
      ctx.set({ sb: row, bu: col });
      ctx.announce(squareMessage(tv, squareState()));
    }

    /* ---------------- Häufigkeiten ---------------- */
    const freqState = (): FreqState => {
      const s = sampleAt(Number(p.tx), lang);
      return { plain: plainLetters(s.text), name: s.name[lang], key: key(), letter: letterOf(p.bu, 'E'), hidden: veiled() };
    };

    /* ---------------- Kasiski ---------------- */
    function analysis(): Analysis {
      const own = p.src === 'eigen';
      const sig = own ? `e|${String(p.ot)}|${key()}` : `b|${Number(p.tx)}`;
      if (cache?.sig === sig) return cache.a;
      let plain: string;
      let k: string;
      if (own) {
        plain = lettersOnly(message(String(p.ot), lang, MAX_OWN, OWN_SAMPLE).text);
        k = key();
      } else {
        const s = sampleAt(Number(p.tx), lang);
        plain = plainLetters(s.text);
        k = s.key;
      }
      cache = { sig, a: analyse({ cipher: encrypt(plain, k), truth: period(k), lang }) };
      return cache.a;
    }
    const kasState = (): KasiskiState => {
      const a = analysis();
      return { a, step: Number(p.ks), length: Number(p.kn), sel: whole(p.wh, 0, Math.max(0, a.reps.length - 1), 0), col: Number(p.sp), shift: whole(p.sh, -1, 25, -1), hidden: veiled(), blocked };
    };
    function setStep(k: number): void {
      const next = Math.max(1, Math.min(5, k));
      if (next === Number(p.ks)) return;
      // Verdeckt nicht weiter als bis Schritt 3, solange keine Länge gewählt ist: Schritt 4 nennt den Vorschlag
      if (veiled() && next > 3 && next > Number(p.ks) && Number(p.kn) === 0) {
        blocked = true;
        ctx.announce(kasiskiMessage(tv, kasState()).text);
        return;
      }
      ctx.set({ ks: next });
      ctx.announce(kasiskiMessage(tv, kasState()).text);
    }

    function tap(id: string): void {
      blocked = false;
      const num = Number(id.replace(/^\D+/, ''));
      if (id.startsWith('pos')) {
        ctx.clock.pause();
        goTo(num);
      } else if (id.startsWith('sq-')) {
        const [, row, col] = id.split('-');
        setSquare(ALPHABET[Number(row)]!, ALPHABET[Number(col)]!);
      } else if (id === 'row-' || id === 'row+' || id === 'col-' || id === 'col+') {
        const s = squareState();
        const step = id.endsWith('+') ? 1 : -1;
        const move = (c: string) => ALPHABET[mod(letterIndex(c) + step)]!;
        setSquare(id.startsWith('row') ? move(s.row) : s.row, id.startsWith('col') ? move(s.col) : s.col);
      } else if (id.startsWith('fl')) {
        ctx.set({ bu: id.slice(2) });
        ctx.announce(freqMessage(tv, freqState()));
      } else if (id === 'fprev' || id === 'fnext') {
        ctx.set({ bu: ALPHABET[mod(letterIndex(freqState().letter) + (id === 'fnext' ? 1 : -1))]! });
        ctx.announce(freqMessage(tv, freqState()));
      } else if (id.startsWith('step')) {
        ctx.clock.pause();
        setStep(num);
      } else if (id.startsWith('rep')) {
        ctx.set({ wh: String(num) });
      } else if (id.startsWith('len')) {
        ctx.set({ kn: num, sp: 1, sh: '-1' });
        ctx.announce(kasiskiMessage(tv, kasState()).text);
      } else if (id.startsWith('col')) {
        ctx.set({ sp: num, sh: '-1' });
      } else if (id === 'shift-' || id === 'shift+') {
        const s = kasState();
        ctx.set({ sh: String(mod(shiftFor(s, selectedColumn(s)) + (id === 'shift+' ? 1 : -1))) });
      } else if (id === 'shiftbest') ctx.set({ sh: '-1' });
      else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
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
      if (res === 'invalid') ctx.announce(tr('qInvalid'));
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
    function updateReadouts(): void {
      const m = mode();
      if (m === 'text') {
        const s = textState();
        const warn = keyWarning(tv, s);
        ctx.readout('info', [textMessage(tv, s), warn?.text, s.same ? sameMessage(tv, s) : ''].filter(Boolean).join(' '));
        ctx.readout('key', s.key);
        ctx.readout('res', resultOf(s));
      } else if (m === 'quadrat') {
        const s = squareState();
        ctx.readout('info', squareMessage(tv, s));
        ctx.readout('key', s.row);
        ctx.readout('res', s.dir === 'ver' ? resultLetter(s) : s.col);
      } else if (m === 'haeufig') {
        const s = freqState();
        ctx.readout('info', freqMessage(tv, s));
        ctx.readout('key', s.key);
        ctx.readout('res', freqTexts(s).vig);
      } else if (m === 'kasiski') {
        const s = kasState();
        ctx.readout('info', kasiskiMessage(tv, s).text);
        ctx.readout('key', s.step >= 5 ? foundKey(s) : String(lengthOf(s)));
        ctx.readout('res', groupedCipher(s.a));
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
        ctx.readout('key', null);
        ctx.readout('res', null);
      }
    }
    function refresh(): void {
      const k = { text: 'canvasText', quadrat: 'canvasSquare', haeufig: 'canvasFreq', kasiski: 'canvasKasiski', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
      updateReadouts();
      ctx.requestRender();
    }

    pos = startPos();

    return {
      update(changed, source) {
        blocked = false;
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Richtung gewechselt: Das Ergebnis wird zum neuen Eingabetext
          if (changed.has('di') && mode() === 'text' && !veiled()) {
            const before: Direction = dir() === 'ver' ? 'ent' : 'ver';
            ctx.set({ t: resultOf({ msg: msg(), key: key(), dir: before }) });
          }
          // Anderer Geheimtext: Auswahl beginnt von vorn
          if (any('tx', 'src', 'ot', 'kw') && mode() === 'kasiski') ctx.set({ wh: '0', kn: 0, sp: 1, sh: '-1' });
          if (changed.has('kn')) ctx.set({ sp: 1, sh: '-1' });
          if (changed.has('sp')) ctx.set({ sh: '-1' });
        }
        if (fresh || changed.has('mode')) {
          ctx.clock.pause();
          clockT = 0;
        }
        if (fresh || any('mode', 't', 'kw', 'di')) {
          pos = startPos();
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
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'last') {
          ctx.clock.pause();
          const t = msg().text;
          if (id === 'next' && pos >= t.length) goTo(0);
          goTo(id === 'first' ? 0 : id === 'last' ? t.length : stepPos(t, pos, id === 'next' ? 1 : -1));
        } else if (id === 'longer') {
          const ladder = ['D', 'RO', 'ROT', 'BLAU', 'GARTEN', 'ZITRONE', 'KLAVIERSPIEL'];
          const n = key().length;
          ctx.set({ kw: ladder.find((w) => w.length > n) ?? ladder[0]! });
          ctx.announce(freqMessage(tv, freqState()));
        } else if (id === 'tokasiski') {
          ctx.set({ mode: 'kasiski', src: 'eigen', ot: freqState().plain.slice(0, MAX_OWN), ks: 1, kn: 0, wh: '0', sp: 1, sh: '-1' });
          return;
        } else if (id === 'sback' || id === 'snext') {
          ctx.clock.pause();
          setStep(Number(p.ks) + (id === 'snext' ? 1 : -1));
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (m !== 'text' && m !== 'kasiski') {
          ctx.clock.pause();
          return;
        }
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (veiled() && (m === 'text' || (Number(p.ks) >= 3 && Number(p.kn) === 0))) {
          clockT = 0;
          ctx.clock.pause();
          if (m === 'text') goTo(pos + 1);
          else setStep(Number(p.ks) + 1);
          refresh();
          return;
        }
        const t = msg().text;
        if (m === 'text' && pos >= t.length && clockT === 0) pos = 0;
        if (m === 'kasiski' && Number(p.ks) >= 5 && clockT === 0) setStep(1);
        clockT += Math.min(dt, 0.2);
        const step = m === 'text' ? STEP_TEXT : STEP_KASISKI;
        if (clockT < step) return;
        clockT -= step;
        let done: boolean;
        if (m === 'text') {
          goTo(stepPos(t, pos, 1));
          done = pos >= t.length;
        } else {
          setStep(Number(p.ks) + 1);
          done = Number(p.ks) >= 5;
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
        if (mode() === 'kasiski') ctx.set({ ks: 1 });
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
          lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          still: false,
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'text') drawTextView(v, r, textState());
        else if (m === 'quadrat') drawSquare(v, r, squareState());
        else if (m === 'haeufig') drawFreq(v, r, freqState());
        else if (m === 'kasiski') drawKasiski(v, r, kasState());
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
