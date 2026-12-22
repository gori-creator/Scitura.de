import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { ALPHABET, bruteForce, caesar, caesarAlphabet, discAngle, discHit, discTurn, keywordAlphabet, letterIndex, lettersOnly, mod, prepareText, shiftLetter, substitute, swapEntries, type KeyGuess } from '../../../sim-core/info';
import type { View } from './common';
import { cipherAlphabet, keyOf, message, mixedAlphabet, riddle, RIDDLES, SAMPLE, SAMPLE_CIPHER, type CipherId, type Knows } from './model';
import { PRESETS } from './presets';
import { crackMessage, drawCrack, type CrackState } from './scene-crack';
import { discGeometry, discMessage, drawDiscView, type Direction } from './scene-disc';
import { drawQuiz } from './scene-quiz';
import { CIPHERS, drawSafe, KNOWS, safeMessage, timeFor, type SafeState, type Topic } from './scene-safe';
import { drawSub, subMessage } from './scene-sub';
import { drawTextView, resultOf, stepPos, textMessage, type TextState } from './scene-text';
import { STRINGS } from './strings';
import { checkTask, makeTask, type CaesarTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'scheibe' | 'text' | 'knacken' | 'tausch' | 'sicher' | 'ueben';

/** Sekunden je Buchstabe (Text) bzw. je Schlüssel (Knacken) beim Abspielen. */
const STEP_TEXT = 0.7;
const STEP_KEY = 0.55;

const usesText = (m: unknown) => m === 'text' || m === 'tausch';

/**
 * Caesar-Verschlüsselung: Chiffrierscheibe, Ver- und Entschlüsseln, Brute Force,
 * beliebige Substitution, Schlüsselraum und Prinzip von Kerckhoffs, Aufgaben.
 */
export default defineSimulation({
  id: 'caesar',
  animated: true,
  animatedIf: (v) => v.mode === 'text' || v.mode === 'knacken',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'scheibe', label: L('Chiffrierscheibe', 'Cipher disc') },
        { value: 'text', label: L('Ver- und Entschlüsseln', 'Encrypt and decrypt') },
        { value: 'knacken', label: L('Knacken', 'Break it') },
        { value: 'tausch', label: L('Beliebige Substitution', 'Any substitution') },
        { value: 'sicher', label: L('Wie sicher?', 'How secure?') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'scheibe',
    },
    {
      key: 'th',
      type: 'choice',
      label: L('Frage', 'Question'),
      options: [
        { value: 'raum', label: L('Wie viele Schlüssel?', 'How many keys?') },
        { value: 'doppelt', label: L('Zweimal verschlüsseln?', 'Encrypt twice?') },
        { value: 'kerck', label: L('Was weiß Eve?', 'What does Eve know?') },
      ],
      default: 'raum',
      visibleIf: (v) => v.mode === 'sicher',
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
      visibleIf: (v) => v.mode === 'scheibe' || v.mode === 'text',
    },
    {
      key: 'k',
      type: 'number',
      label: L('Schlüssel', 'Key'),
      min: 0,
      max: 25,
      step: 1,
      default: 3,
      visibleIf: (v) => v.mode === 'scheibe' || v.mode === 'text' || (v.mode === 'sicher' && v.th === 'doppelt'),
    },
    { key: 'k2', type: 'number', label: L('Zweiter Schlüssel', 'Second key'), min: 0, max: 25, step: 1, default: 8, visibleIf: (v) => v.mode === 'sicher' && v.th === 'doppelt' },
    { key: 't', type: 'text', label: L('Text', 'Text'), default: '', maxLength: 60, placeholder: SAMPLE, visibleIf: (v) => usesText(v.mode) },
    { key: 'gr', type: 'boolean', label: L('Fünfergruppen ohne Satzzeichen', 'Groups of five without punctuation'), default: false, visibleIf: (v) => usesText(v.mode) },
    { key: 'nr', type: 'boolean', label: L('Nummern zeigen (A = 0)', 'Show numbers (A = 0)'), default: false, visibleIf: (v) => v.mode === 'text' },
    {
      key: 'gq',
      type: 'choice',
      label: L('Geheimtext', 'Ciphertext'),
      options: [
        { value: 'raetsel', label: L('Rätsel', 'Riddle') },
        { value: 'eigen', label: L('eigener', 'your own') },
      ],
      default: 'raetsel',
      visibleIf: (v) => v.mode === 'knacken',
    },
    { key: 'rn', type: 'number', label: L('Rätsel Nr.', 'Riddle no.'), min: 1, max: RIDDLES, step: 1, default: 1, visibleIf: (v) => v.mode === 'knacken' && v.gq === 'raetsel' },
    { key: 'ct', type: 'text', label: L('Eigener Geheimtext', 'Your own ciphertext'), default: '', maxLength: 60, placeholder: SAMPLE_CIPHER, visibleIf: (v) => v.mode === 'knacken' && v.gq === 'eigen' },
    { key: 'kk', type: 'number', label: L('Schlüssel probieren', 'Try a key'), min: 1, max: 25, step: 1, default: 1, visibleIf: (v) => v.mode === 'knacken' },
    { key: 'al', type: 'boolean', label: L('Alle Schlüssel auf einmal', 'All keys at once'), default: false, visibleIf: (v) => v.mode === 'knacken' },
    {
      key: 'ht',
      type: 'boolean',
      label: L('Tipp: Buchstabenhäufigkeit', 'Hint: letter frequencies'),
      default: false,
      help: L('Der Balken ist lang, wenn die Buchstaben so oft vorkommen wie sonst in der Sprache.', 'The bar is long if the letters occur as often as usual in the language.'),
      visibleIf: (v) => v.mode === 'knacken',
    },
    { key: 'kw', type: 'text', label: L('Schlüsselwort', 'Keyword'), default: '', maxLength: 20, placeholder: L('z. B. TIGER', 'e.g. TIGER'), visibleIf: (v) => v.mode === 'tausch' },
    { key: 'sa', type: 'text', label: L('Geheimtextalphabet', 'Cipher alphabet'), default: caesarAlphabet(3), maxLength: 26, control: false },
    { key: 'bu', type: 'text', label: L('Buchstabe', 'Letter'), default: 'E', maxLength: 1, control: false },
    {
      key: 'rt',
      type: 'number',
      label: L('Versuche pro Sekunde: 10 hoch', 'Attempts per second: 10 to the power of'),
      min: 0,
      max: 15,
      step: 1,
      default: 9,
      help: L('0 = ein Mensch mit Papier, 9 = eine Milliarde (Annahme für einen schnellen Rechner).', '0 = a person with paper, 9 = one billion (assumption for a fast computer).'),
      visibleIf: (v) => v.mode === 'sicher' && v.th === 'raum',
    },
    {
      key: 'vf',
      type: 'choice',
      label: L('Verfahren', 'Method'),
      options: [
        { value: 'caesar', label: L('Caesar', 'Caesar') },
        { value: 'tausch', label: L('Substitution', 'Substitution') },
        { value: 'modern', label: L('modern', 'modern') },
      ],
      default: 'caesar',
      visibleIf: (v) => v.mode === 'sicher' && v.th === 'kerck',
    },
    {
      key: 'wi',
      type: 'choice',
      label: L('Eve kennt', 'Eve knows'),
      options: [
        { value: 'nichts', label: L('nur den Geheimtext', 'only the ciphertext') },
        { value: 'verfahren', label: L('auch das Verfahren', 'the method as well') },
        { value: 'schluessel', label: L('auch den Schlüssel', 'the key as well') },
      ],
      default: 'verfahren',
      visibleIf: (v) => v.mode === 'sicher' && v.th === 'kerck',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: (v) => v.mode === 'text' },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: (v) => v.mode === 'text' },
    { id: 'next', label: L('Nächster Buchstabe', 'Next letter'), primary: true, visibleIf: (v) => v.mode === 'text' },
    { id: 'last', label: L('Ende', 'End'), visibleIf: (v) => v.mode === 'text' },
    { id: 'tocrack', label: L('Geheimtext knacken lassen', 'Let someone break the ciphertext'), visibleIf: (v) => v.mode === 'text' && v.di === 'ver' },
    { id: 'knext', label: L('Nächster Schlüssel', 'Next key'), visibleIf: (v) => v.mode === 'knacken' },
    { id: 'claim', label: L('Das ist der Klartext', 'This is the plaintext'), primary: true, visibleIf: (v) => v.mode === 'knacken' && v.gq === 'raetsel' },
    { id: 'rnext', label: L('Nächstes Rätsel', 'Next riddle'), visibleIf: (v) => v.mode === 'knacken' && v.gq === 'raetsel' },
    { id: 'mix', label: L('Alphabet mischen', 'Shuffle the alphabet'), primary: true, visibleIf: (v) => v.mode === 'tausch' },
    { id: 'useword', label: L('Schlüsselwort einsetzen', 'Use the keyword'), visibleIf: (v) => v.mode === 'tausch' },
    { id: 'shift', label: L('Zurück zu Caesar', 'Back to Caesar'), visibleIf: (v) => v.mode === 'tausch' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'scheibe'
      ? L('Innere Scheibe ziehen, um den Schlüssel zu ändern. Buchstabe antippen, um ihn zu übersetzen.', 'Drag the inner disc to change the key. Tap a letter to translate it.')
      : v.mode === 'text'
        ? L('Eigenen Text eingeben und Buchstabe für Buchstabe verfolgen.', 'Enter your own text and follow it letter by letter.')
        : v.mode === 'knacken'
          ? L('Schlüssel ausprobieren, bis der Text einen Sinn ergibt.', 'Try keys until the text makes sense.')
          : v.mode === 'tausch'
            ? L('Zwei Felder antippen: Ihre Geheimbuchstaben tauschen die Plätze.', 'Tap two fields: their cipher letters change places.')
            : v.mode === 'sicher'
              ? L('Erst vermuten, dann einstellen und vergleichen.', 'Guess first, then adjust and compare.')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Schlüssel', 'Key') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang: ctx.lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT = 0;
    /** Übersetzte Zeichen in „Ver- und Entschlüsseln“; am Anfang der ganze Text. */
    let pos = 0;
    /** Laufende Drehung beim Ziehen der Scheibe. */
    let drag: { start: number; from: number; turn: number; moved: boolean; x: number; y: number } | null = null;

    // Knacken
    let cipher = '';
    let answer: number | null = null;
    let guesses: KeyGuess[] = [];
    let tried = new Set<number>();
    let crackVerdict: 'ok' | 'wrong' | null = null;

    // Beliebige Substitution
    let picked: number | null = null;
    let mixes = 0;
    let note = '';

    // Üben
    let task: CaesarTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /* ---------------- Scheibe und Text ---------------- */
    const key = () => keyOf(p.k);
    const letter = () => (letterIndex(String(p.bu).toUpperCase()) >= 0 ? String(p.bu).toUpperCase() : 'E');
    const dir = () => p.di as Direction;
    const discState = () => ({ key: key(), turn: drag ? drag.turn : key(), letter: letter(), dir: dir() });
    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    /** Leseposition beim Öffnen: alles übersetzt oder, im Aufgabenlink, noch nichts. */
    const startPos = () => (veiled() ? 0 : msg().text.length);
    const msg = () => message(String(p.t), !!p.gr, ctx.lang);
    const textState = (): TextState => ({ msg: msg(), key: key(), dir: dir(), pos, numbers: !!p.nr });
    function setKey(k: number): void {
      ctx.set({ k: mod(k) });
      ctx.announce(discMessage(tv, { ...discState(), turn: key() }));
    }
    function goTo(k: number): void {
      const next = Math.max(0, Math.min(msg().text.length, k));
      if (next === pos) return;
      pos = next;
      ctx.announce(textMessage(tv, textState()));
    }

    /* ---------------- Knacken ---------------- */
    function loadCipher(): void {
      if (p.gq === 'raetsel') {
        const x = riddle(Number(p.rn), ctx.lang);
        cipher = x.cipher;
        answer = x.key;
      } else {
        cipher = message(String(p.ct), false, ctx.lang, SAMPLE_CIPHER).text;
        answer = null;
      }
      guesses = bruteForce(cipher, ctx.lang);
      tried = new Set(Array.from({ length: p.al ? 25 : Number(p.kk) }, (_, i) => i + 1));
      crackVerdict = null;
    }
    const crackState = (): CrackState => ({ cipher, guesses, key: Number(p.kk), tried, hint: !!p.ht, answer, verdict: crackVerdict });
    function tryKey(k: number): void {
      ctx.set({ kk: k });
      tried.add(k);
      crackVerdict = null;
      ctx.announce(tr('cRowSeen', { k, t: guesses[k - 1]!.text }));
    }

    /* ---------------- Substitution ---------------- */
    const alphabet = () => cipherAlphabet(String(p.sa));
    const subState = () => ({ msg: msg(), alphabet: alphabet(), picked, hidden: veiled() });
    function pick(i: number): void {
      note = '';
      if (picked === null || picked === i) {
        picked = picked === i ? null : i;
        if (picked !== null) ctx.announce(subMessage(tv, subState()).text);
        return;
      }
      const next = swapEntries(alphabet(), picked, i);
      note = tr('sSwapped', { a: ALPHABET[picked]!, x: next[picked]!, b: ALPHABET[i]!, y: next[i]! });
      picked = null;
      ctx.set({ sa: next });
      ctx.announce(note);
    }

    /* ---------------- Wie sicher? ---------------- */
    const safeState = (): SafeState => ({ topic: p.th as Topic, rate: Number(p.rt), k1: key(), k2: keyOf(p.k2), letter: letter(), cipher: p.vf as CipherId, knows: p.wi as Knows, hidden: veiled() });

    /* ---------------- Zeiger ---------------- */
    // Scheibe: Ziehen am inneren Ring oder in der Mitte dreht, Antippen wählt einen Buchstaben
    const geo = () => discGeometry(surface.width, surface.height, surface.width < 560);
    const onDisc = (x: number, y: number) => (mode() === 'scheibe' ? discHit(geo(), x, y, key()) : null);
    const discPointer: Parameters<typeof surface.addTarget>[0] = {
      contains: (x, y) => onDisc(x, y) !== null,
      pointerDown(q) {
        const h = onDisc(q.px, q.py);
        if (h === null) return false;
        drag = { start: key(), from: discAngle(geo(), q.px, q.py), turn: key(), moved: false, x: q.px, y: q.py };
        return true;
      },
      pointerMove(q) {
        if (!drag) return;
        if (!drag.moved && Math.hypot(q.px - drag.x, q.py - drag.y) < 5) return;
        drag.moved = true;
        const to = discAngle(geo(), q.px, q.py);
        // Schrittweise weiterdrehen, damit der Sprung von 25 auf 0 nicht stört
        drag.turn = discTurn(drag.turn, drag.from, to);
        drag.from = to;
        const k = mod(Math.round(drag.turn));
        if (k !== key()) ctx.set({ k });
        surface.setCursor('grabbing');
        refresh();
      },
      pointerUp() {
        const d = drag;
        drag = null;
        surface.setCursor('');
        if (d && !d.moved) {
          const h = onDisc(d.x, d.y);
          if (h !== null && h !== 'knob') chooseLetter(h.ring, h.index);
        } else if (d) ctx.announce(discMessage(tv, discState()));
        refresh();
      },
      hover: (q) => surface.setCursor(q && onDisc(q.px, q.py) ? 'grab' : ''),
      wheel: () => false,
    };
    surface.addTarget(discPointer);
    /** Außen angetippt: verschlüsseln; innen angetippt: entschlüsseln. */
    function chooseLetter(ring: 'outer' | 'inner', index: number): void {
      ctx.set({ bu: ALPHABET[ring === 'outer' ? index : mod(index - key())]!, di: ring === 'outer' ? 'ver' : 'ent' });
      ctx.announce(discMessage(tv, discState()));
    }

    function tap(id: string): void {
      const num = Number(id.replace(/^\D+/, ''));
      if (id === 'turn-' || id === 'turn+') setKey(key() + (id === 'turn+' ? 1 : -1));
      else if (id === 'letter-' || id === 'letter+') {
        ctx.set({ bu: shiftLetter(letter(), id === 'letter+' ? 1 : -1) });
        ctx.announce(discMessage(tv, discState()));
      } else if (id.startsWith('pos')) {
        ctx.clock.pause();
        goTo(num);
      } else if (id.startsWith('key')) {
        ctx.clock.pause();
        tryKey(num);
      } else if (id.startsWith('page')) {
        ctx.clock.pause();
        tryKey(num);
      } else if (id.startsWith('sub')) pick(num);
      else if (id.startsWith('way')) {
        ctx.set({ bu: ALPHABET[num]! });
        ctx.announce(tr('xCell', { a: ALPHABET[num]!, b: shiftLetter(ALPHABET[num]!, key()), c: shiftLetter(ALPHABET[num]!, key() + keyOf(p.k2)) }));
      } else if (id.startsWith('why-')) {
        const [, c, k] = id.split('-');
        ctx.set({ vf: CIPHERS.find((x) => x === c) ?? 'caesar', wi: KNOWS.find((x) => x === k) ?? 'verfahren' });
        ctx.announce(safeMessage(tv, safeState()).text);
      } else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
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
    function updateReadouts(): void {
      const m = mode();
      if (m === 'scheibe') {
        ctx.readout('info', discMessage(tv, discState()));
        ctx.readout('key', String(key()));
        ctx.readout('res', `${letter()} → ${shiftLetter(letter(), key())}`);
      } else if (m === 'text') {
        const s = textState();
        ctx.readout('info', textMessage(tv, s));
        ctx.readout('key', String(key()));
        ctx.readout('res', resultOf(s));
      } else if (m === 'knacken') {
        const s = crackState();
        ctx.readout('info', crackMessage(tv, s).text);
        ctx.readout('key', String(s.key));
        ctx.readout('res', tried.has(s.key) ? guesses[s.key - 1]!.text : '…');
      } else if (m === 'tausch') {
        const s = subState();
        ctx.readout('info', note || subMessage(tv, s).text);
        ctx.readout('key', s.alphabet);
        ctx.readout('res', substitute(s.msg.text, s.alphabet));
      } else if (m === 'sicher') {
        const s = safeState();
        ctx.readout('info', safeMessage(tv, s).text);
        ctx.readout('key', s.topic === 'doppelt' ? (s.hidden ? `${s.k1} + ${s.k2}` : `${s.k1} + ${s.k2} → ${mod(s.k1 + s.k2)}`) : null);
        ctx.readout('res', s.topic === 'raum' ? `26!: ${timeFor(3, s.rate, tv)}` : s.topic === 'doppelt' ? `${s.letter} → ${shiftLetter(s.letter, s.k1 + s.k2)}` : null);
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
        ctx.readout('key', null);
        ctx.readout('res', null);
      }
    }
    function refresh(): void {
      const k = { scheibe: 'canvasDisc', text: 'canvasText', knacken: 'canvasCrack', tausch: 'canvasSub', sicher: 'canvasSafe', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
      updateReadouts();
      ctx.requestRender();
    }

    loadCipher();
    pos = startPos();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Richtung gewechselt: Das Ergebnis wird zum neuen Eingabetext
          if (changed.has('di') && mode() === 'text') {
            const before = dir() === 'ver' ? 'ent' : 'ver';
            ctx.set({ t: resultOf({ msg: msg(), key: key(), dir: before }) });
          }
          // Neues Rätsel oder neuer Text: Suche beginnt von vorn
          if (any('rn', 'gq', 'ct')) ctx.set({ kk: 1 });
          if (changed.has('kw') && lettersOnly(prepareText(String(p.kw)).text)) {
            ctx.set({ sa: keywordAlphabet(String(p.kw)) });
            note = tr('sKeyword', { a: alphabet() });
          }
        }
        if (fresh || changed.has('mode')) {
          ctx.clock.pause();
          picked = null;
          note = '';
          clockT = 0;
        }
        if (fresh || any('mode', 't', 'gr', 'di', 'k')) {
          pos = startPos();
          clockT = 0;
        }
        if (fresh || any('mode', 'gq', 'rn', 'ct', 'al')) loadCipher();
        else if (changed.has('kk') && Number(p.kk) >= 1) {
          tried.add(Number(p.kk));
          crackVerdict = null;
        }
        if (fresh || changed.has('sa')) picked = null;
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        note = '';
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'last') {
          ctx.clock.pause();
          const t = msg().text;
          // Vom fertigen Text aus beginnt „Nächster Buchstabe“ wieder vorn
          if (id === 'next' && pos >= t.length) goTo(0);
          goTo(id === 'first' ? 0 : id === 'last' ? t.length : stepPos(t, pos, id === 'next' ? 1 : -1));
        } else if (id === 'tocrack') {
          ctx.set({ mode: 'knacken', gq: 'eigen', ct: caesar(msg().text, key()), kk: 1, al: false });
          return;
        } else if (id === 'knext') {
          ctx.clock.pause();
          tryKey(Number(p.kk) >= 25 ? 1 : Number(p.kk) + 1);
        } else if (id === 'claim') {
          ctx.clock.pause();
          crackVerdict = Number(p.kk) === answer ? 'ok' : 'wrong';
          ctx.announce(crackMessage(tv, crackState()).text);
        } else if (id === 'rnext') {
          ctx.set({ rn: Number(p.rn) >= RIDDLES ? 1 : Number(p.rn) + 1, kk: 1 });
          return;
        } else if (id === 'mix') {
          let a = alphabet();
          while (a === alphabet()) a = mixedAlphabet(++mixes);
          picked = null;
          ctx.set({ sa: a });
          ctx.announce(subMessage(tv, subState()).text);
        } else if (id === 'useword') {
          if (lettersOnly(prepareText(String(p.kw)).text)) {
            picked = null;
            ctx.set({ sa: keywordAlphabet(String(p.kw)) });
            note = tr('sKeyword', { a: alphabet() });
          } else note = tr('sNoWord');
          ctx.announce(note);
        } else if (id === 'shift') {
          picked = null;
          ctx.set({ sa: caesarAlphabet(3) });
          ctx.announce(subMessage(tv, subState()).text);
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (m !== 'text' && m !== 'knacken') {
          ctx.clock.pause();
          return;
        }
        const t = msg().text;
        if (m === 'text' && pos >= t.length && clockT === 0) pos = 0;
        if (m === 'knacken' && Number(p.kk) >= 25 && clockT === 0) tryKey(1);
        clockT += Math.min(dt, 0.2);
        const step = m === 'text' ? STEP_TEXT : STEP_KEY;
        if (clockT < step) return;
        clockT -= step;
        let done: boolean;
        if (m === 'text') {
          goTo(stepPos(t, pos, 1));
          done = pos >= t.length;
        } else {
          tryKey(Number(p.kk) + 1);
          done = Number(p.kk) >= 25;
        }
        if (done) {
          clockT = 0;
          ctx.clock.pause();
        }
        refresh();
      },
      resetTime() {
        clockT = 0;
        if (mode() === 'knacken') {
          ctx.set({ kk: 1 });
          loadCipher();
        } else pos = 0;
        refresh();
      },
      hiddenChange() {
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
        if (m === 'scheibe') drawDiscView(v, r, discState());
        else if (m === 'text') drawTextView(v, r, textState());
        else if (m === 'knacken') drawCrack(v, r, crackState());
        else if (m === 'tausch') drawSub(v, r, subState());
        else if (m === 'sicher') drawSafe(v, r, safeState());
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
