import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { caesar, fill } from '../../../sim-core/info';
import type { View } from './common';
import {
  clampInt,
  columnar,
  columnKeys,
  columnOrder,
  CRACK_COLS,
  crackKeys,
  decrypt,
  decryptAssumingFull,
  encrypt,
  keyword,
  MAX_TEXT,
  message,
  nextPermutation,
  pad,
  permutation,
  railFence,
  rankPermutation,
  riddle,
  RIDDLES,
  SAMPLE,
  skytale,
  STICK_MAX,
  STICK_MIN,
  swapColumns,
  twice,
  txt,
  type Arrangement,
  type Method,
} from './model';
import { PRESETS } from './presets';
import { drawCompare, type CompareState, type Stage } from './scene-compare';
import { drawCrack, tryKeyText, type CrackState } from './scene-crack';
import { drawDouble, type DoubleState } from './scene-double';
import { drawGridView, type GridState } from './scene-grid';
import { drawQuiz } from './scene-quiz';
import { drawSkytale, type Look, type SkytaleState } from './scene-skytale';
import { STRINGS } from './strings';
import { checkTask, makeTask, type TransTask } from './tasks';
import { IMAGES } from './tiles';
import { walk, type Direction, type Walk } from './walk';

const L = txt;

type Mode = 'skytale' | 'spalten' | 'zaun' | 'knacken' | 'vergleich' | 'doppelt' | 'ueben';

/** Sekunden je Schritt beim Abspielen. */
const STEP_WALK = 0.45;
const STEP_CRACK = 0.8;
const STEP_STAGE = 2.2;

const isWalk = (m: unknown): boolean => m === 'skytale' || m === 'spalten' || m === 'zaun';
const usesText = (m: unknown): boolean => isWalk(m) || m === 'vergleich' || m === 'doppelt';

const STAGES: readonly Stage[] = ['klar', 'trans', 'caesar'];

/**
 * Transposition: Skytale, Zeilen und Spalten, Gartenzaun, Knacken, Vergleich
 * mit Caesar, zweimal verschlüsseln und Aufgaben.
 */
export default defineSimulation({
  id: 'transposition',
  animated: true,
  animatedIf: (v) => isWalk(v.mode) || v.mode === 'knacken' || v.mode === 'vergleich',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.54 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'skytale', label: L('Skytale', 'Scytale') },
        { value: 'spalten', label: L('Zeilen und Spalten', 'Rows and columns') },
        { value: 'zaun', label: L('Gartenzaun (Rail Fence)', 'Rail Fence') },
        { value: 'knacken', label: L('Knacken', 'Break it') },
        { value: 'vergleich', label: L('Vergleich mit Substitution', 'Compare with substitution') },
        { value: 'doppelt', label: L('Zweimal verschlüsseln', 'Encrypt twice') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'skytale',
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
      visibleIf: (v) => isWalk(v.mode),
    },
    { key: 't', type: 'text', label: L('Klartext', 'Plaintext'), default: '', maxLength: 60, placeholder: SAMPLE, visibleIf: (v) => usesText(v.mode) },
    {
      key: 'vm',
      type: 'choice',
      label: L('Transposition mit', 'Transposition with'),
      options: [
        { value: 'skytale', label: L('Skytale', 'Scytale') },
        { value: 'spalten', label: L('Spalten', 'Columns') },
      ],
      default: 'skytale',
      visibleIf: (v) => v.mode === 'vergleich',
    },
    {
      key: 'u',
      type: 'number',
      label: L('Stabdicke: Buchstaben je Umfang', 'Stick size: letters around'),
      min: STICK_MIN,
      max: STICK_MAX,
      step: 1,
      default: 4,
      visibleIf: (v) => v.mode === 'skytale' || v.mode === 'doppelt' || (v.mode === 'vergleich' && v.vm === 'skytale'),
    },
    { key: 'b', type: 'number', label: L('Bobs Stab: Buchstaben je Umfang', 'Bob’s stick: letters around'), min: STICK_MIN, max: STICK_MAX, step: 1, default: 4, visibleIf: (v) => v.mode === 'skytale' && v.di === 'ent' },
    { key: 'v2', type: 'number', label: L('Zweiter Stab', 'Second stick'), min: STICK_MIN, max: STICK_MAX, step: 1, default: 5, visibleIf: (v) => v.mode === 'doppelt' },
    {
      key: 'lo',
      type: 'choice',
      label: L('Stab aus', 'Stick made of'),
      options: [
        { value: 'holz', label: L('Holz', 'wood') },
        { value: 'messing', label: L('Messing', 'brass') },
        { value: 'stift', label: L('Bleistift', 'pencil') },
      ],
      default: 'holz',
      help: L('Das Material ändert nichts. Nur die Dicke zählt.', 'The material changes nothing. Only the thickness counts.'),
      visibleIf: (v) => v.mode === 'skytale',
    },
    { key: 'kw', type: 'text', label: L('Schlüsselwort', 'Keyword'), default: '', maxLength: 10, placeholder: L('ZAUBER', 'PLANET'), visibleIf: (v) => v.mode === 'spalten' || (v.mode === 'vergleich' && v.vm === 'spalten') },
    { key: 'fu', type: 'boolean', label: L('Letzte Zeile mit X auffüllen', 'Pad the last row with X'), default: false, visibleIf: (v) => v.mode === 'spalten' },
    { key: 'r', type: 'number', label: L('Zeilen des Zauns', 'Rows of the fence'), min: 2, max: 6, step: 1, default: 3, visibleIf: (v) => v.mode === 'zaun' },
    {
      key: 'ka',
      type: 'choice',
      label: L('Verfahren', 'Method'),
      options: [
        { value: 'skytale', label: L('Skytale', 'Scytale') },
        { value: 'zaun', label: L('Gartenzaun', 'Rail fence') },
        { value: 'spalten', label: L('Spalten', 'Columns') },
      ],
      default: 'skytale',
      visibleIf: (v) => v.mode === 'knacken',
    },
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
    { key: 'ct', type: 'text', label: L('Eigener Geheimtext', 'Your own ciphertext'), default: '', maxLength: 60, placeholder: L('leer: Beispiel', 'empty: example'), visibleIf: (v) => v.mode === 'knacken' && v.gq === 'eigen' },
    { key: 'kk', type: 'number', label: L('Schlüssel probieren', 'Try a key'), min: 2, max: 12, step: 1, default: 2, visibleIf: (v) => v.mode === 'knacken' && v.ka !== 'spalten' },
    { key: 'al', type: 'boolean', label: L('Alle Schlüssel auf einmal', 'All keys at once'), default: false, visibleIf: (v) => v.mode === 'knacken' && v.ka !== 'spalten' },
    { key: 'cn', type: 'number', label: L('Zahl der Spalten', 'Number of columns'), min: 2, max: CRACK_COLS, step: 1, default: 5, visibleIf: (v) => v.mode === 'knacken' && v.ka === 'spalten' },
    { key: 'po', type: 'text', label: L('Reihenfolge', 'Order'), default: '', maxLength: 7, control: false },
    {
      key: 'cm',
      type: 'choice',
      label: L('Gezeigt', 'Shown'),
      options: [
        { value: 'klar', label: L('Klartext', 'plaintext') },
        { value: 'trans', label: L('Transposition', 'transposition') },
        { value: 'caesar', label: L('Caesar', 'Caesar') },
      ],
      default: 'trans',
      visibleIf: (v) => v.mode === 'vergleich',
    },
    { key: 'k', type: 'number', label: L('Caesar-Schlüssel', 'Caesar key'), min: 1, max: 25, step: 1, default: 3, visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: (v) => isWalk(v.mode) },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: (v) => isWalk(v.mode) },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => isWalk(v.mode) },
    { id: 'last', label: L('Ende', 'End'), visibleIf: (v) => isWalk(v.mode) },
    { id: 'turn', label: L('Stab drehen', 'Turn the stick'), visibleIf: (v) => v.mode === 'skytale' },
    { id: 'knext', label: L('Nächster Schlüssel', 'Next key'), visibleIf: (v) => v.mode === 'knacken' && v.ka !== 'spalten' },
    { id: 'onext', label: L('Nächste Reihenfolge', 'Next order'), visibleIf: (v) => v.mode === 'knacken' && v.ka === 'spalten' },
    { id: 'claim', label: L('Das ist der Klartext', 'This is the plaintext'), primary: true, visibleIf: (v) => v.mode === 'knacken' },
    { id: 'rnext', label: L('Nächstes Rätsel', 'Next riddle'), visibleIf: (v) => v.mode === 'knacken' && v.gq === 'raetsel' },
    { id: 'stage', label: L('Weiter vergleichen', 'Compare next'), primary: true, visibleIf: (v) => v.mode === 'vergleich' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'skytale'
      ? L('Schritt für Schritt schreiben und abwickeln. Auf den Stab tippen dreht ihn.', 'Write and unwind step by step. Tap the stick to turn it.')
      : v.mode === 'spalten'
        ? L('Erst zeilenweise eintragen, dann spaltenweise lesen. Mit „Entschlüsseln“ geht es rückwärts.', 'First write row by row, then read column by column. “Decrypt” works the other way round.')
        : v.mode === 'zaun'
          ? L('Zickzack schreiben, Zeile für Zeile lesen.', 'Write in a zigzag, read row by row.')
          : v.mode === 'knacken'
            ? L('Schlüssel ausprobieren oder Spalten tauschen, bis der Text Sinn ergibt.', 'Try keys or swap columns until the text makes sense.')
            : v.mode === 'vergleich'
              ? L('Erst Transposition, dann Caesar: Was passiert mit den Säulen?', 'First transposition, then Caesar: what happens to the bars?')
              : v.mode === 'doppelt'
                ? L('Zwei Stäbe wählen oder ein Feld der Tafel antippen.', 'Choose two sticks or tap a field of the grid.')
                : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Schlüssel', 'Key') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasSkytale'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const mode = (): Mode => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}): string => fill(ctx.t(key), vars);

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT = 0;
    /** Ausgeführte Schritte beim Schreiben und Ablesen. */
    let pos = 0;
    let rot = 0;
    /** Verdeckt: „Weiter“ oder Abspielen wurde versucht und ist gesperrt. */
    let blocked = false;
    let tried = new Set<number>();
    let verdict: 'ok' | 'wrong' | 'own' | null = null;
    let picked: number | null = null;
    let task: TransTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /* ---------------- Text und Verfahren ---------------- */
    const msg = () => message(String(p.t), ctx.lang);
    const veiled = () => ctx.isHidden('res');
    const word = () => keyword(String(p.kw), ctx.lang);
    const dir = (): Direction => (p.di === 'ent' ? 'ent' : 'ver');
    const stickA = () => clampInt(p.u, STICK_MIN, STICK_MAX, 4);
    const stickB = () => clampInt(p.b, STICK_MIN, STICK_MAX, 4);
    const rails = () => clampInt(p.r, 2, 6, 3);
    /** Klartext, wie er verschlüsselt wird (mit Füllzeichen). */
    const plainText = () => (mode() === 'spalten' && p.fu ? pad(msg().text, word().length) : msg().text);

    interface Run {
      plain: string;
      cipher: string;
      /** Tabelle, die gefüllt wird. */
      a: Arrangement;
      walk: Walk;
      /** Entschlüsselt der Empfänger richtig? */
      right: boolean;
    }
    function run(): Run {
      const plain = plainText();
      const n = plain.length;
      const own = mode() === 'skytale' ? skytale(n, stickA()) : mode() === 'zaun' ? railFence(n, rails()) : columnar(n, columnOrder(word()));
      const cipher = encrypt(plain, own);
      const a = mode() === 'skytale' && dir() === 'ent' ? skytale(n, stickB()) : own;
      const input = dir() === 'ver' ? plain : cipher;
      return { plain, cipher, a, walk: walk(a, input, dir(), pos), right: dir() === 'ver' || decrypt(cipher, a) === plain };
    }
    const length = () => plainText().length;
    const startPos = () => (veiled() ? 0 : 2 * length());

    function walkMessage(r: Run): { text: string; tone: 'info' | 'ok' | 'no' } {
      if (blocked && veiled()) return { text: tr('locked'), tone: 'info' };
      const w = r.walk;
      const n = w.n;
      const c = w.current;
      const cell = c ? r.a.cells[c.i]! : null;
      const vars = { i: w.phase === 1 ? w.pos : w.pos - n, n, c: c?.ch ?? '', r: cell ? cell.row + 1 : 0, w: cell ? cell.col + 1 : 0, k: cell ? cell.col + 1 : 0, u: mode() === 'skytale' && dir() === 'ent' ? stickB() : stickA(), b: stickB() };
      const done = w.pos >= 2 * n;
      if (mode() === 'skytale') {
        if (dir() === 'ver') {
          if (w.phase === 0) return { text: veiled() ? tr('sHidden') : tr('sStart', vars), tone: 'info' };
          if (done) return { text: tr('sDone'), tone: 'ok' };
          return { text: tr(w.phase === 1 ? 'sWrite' : 'sUnwind', vars), tone: 'info' };
        }
        if (w.phase === 0) return { text: tr('sBobStart', vars), tone: 'info' };
        if (done) {
          if (!r.right) return { text: tr('sBobNo', { b: stickB(), u: stickA() }), tone: 'no' };
          return { text: tr(stickB() === stickA() ? 'sBobOk' : 'sBobLucky'), tone: 'ok' };
        }
        return { text: tr(w.phase === 1 ? 'sBobWind' : 'sBobRead', vars), tone: 'info' };
      }
      const rail = mode() === 'zaun';
      if (w.phase === 0) {
        if (rail) return { text: tr(dir() === 'ver' ? 'rStart' : 'rStartDec', { r: rails() }), tone: 'info' };
        return { text: tr(dir() === 'ver' ? 'gStart' : 'gStartDec', { w: word() }), tone: 'info' };
      }
      if (done) return { text: tr(dir() === 'ver' ? 'gDone' : rail ? 'rDoneDec' : 'gDoneDec'), tone: 'ok' };
      return { text: tr(w.phase === 1 ? 'gWrite' : 'gRead', vars), tone: 'info' };
    }

    /* ---------------- Knacken ---------------- */
    const method = (): Method => (p.ka === 'zaun' ? 'zaun' : p.ka === 'spalten' ? 'spalten' : 'skytale');
    const cols = () => clampInt(p.cn, 2, CRACK_COLS, 5);
    function crackData(): { cipher: string; plain: string | null } {
      if (p.gq === 'raetsel') {
        const x = riddle(Number(p.rn), method(), ctx.lang, cols());
        return { cipher: x.cipher, plain: x.plain };
      }
      const own = String(p.ct).trim();
      if (own) return { cipher: message(own, ctx.lang).text, plain: null };
      const sample = message('', ctx.lang).text;
      return { cipher: encrypt(sample, skytale(sample.length, 4)), plain: null };
    }
    const order = () => permutation(String(p.po), cols());
    function keyList(cipher: string): number[] {
      return crackKeys(cipher.length, method() === 'zaun' ? 9 : 12);
    }
    function currentKey(cipher: string): number {
      const keys = keyList(cipher);
      return clampInt(p.kk, keys[0]!, keys[keys.length - 1]!, keys[0]!);
    }
    function candidate(cipher: string): string {
      return method() === 'spalten' ? decrypt(cipher, columnar(cipher.length, order())) : tryKeyText(method(), cipher, currentKey(cipher));
    }
    function crackMessage(): { text: string; tone: 'info' | 'ok' | 'no' } {
      const { cipher } = crackData();
      if (verdict === 'ok') return { text: tr('cWon'), tone: 'ok' };
      if (verdict === 'wrong') return { text: tr('cLost'), tone: 'no' };
      if (verdict === 'own') return { text: tr('cOwnWon'), tone: 'info' };
      if (method() === 'spalten') {
        const k = cols();
        if (picked !== null) return { text: tr('cPicked', { k: picked + 1 }), tone: 'info' };
        return { text: tr('cStartCols', { k: ctx.fmt.num(rankPermutation(order()) + 1), n: ctx.fmt.num(columnKeys(k)) }), tone: 'info' };
      }
      const key = currentKey(cipher);
      const what = tr(method() === 'zaun' ? 'cRows' : 'cStick', { k: key });
      return { text: tried.has(key) ? tr('cTried', { what, t: tryKeyText(method(), cipher, key) }) : tr('cStart'), tone: 'info' };
    }
    function crackState(): CrackState {
      const { cipher } = crackData();
      const m = crackMessage();
      return { method: method(), cipher, key: currentKey(cipher), keys: keyList(cipher), tried: p.al ? new Set(keyList(cipher)) : tried, order: order(), picked, message: m.text, tone: m.tone };
    }
    function loadCrack(): void {
      verdict = null;
      picked = null;
      tried = new Set();
      if (method() !== 'spalten') tried.add(currentKey(crackData().cipher));
    }
    function tryKey(k: number): void {
      ctx.set({ kk: k });
      tried.add(k);
      verdict = null;
      ctx.announce(crackMessage().text);
    }
    function setOrder(next: number[]): void {
      verdict = null;
      ctx.set({ po: next.join('') });
    }

    /* ---------------- Vergleich und Zweimal ---------------- */
    const stage = (): Stage => STAGES.find((s) => s === p.cm) ?? 'trans';
    function compareState(): CompareState {
      const plain = msg().text;
      const byWord = p.vm === 'spalten';
      const a = byWord ? columnar(plain.length, columnOrder(word())) : skytale(plain.length, stickA());
      const k = clampInt(p.k, 1, 25, 3);
      const s = stage();
      const message = veiled() && s !== 'klar' ? tr('vStageHidden') : tr(s === 'klar' ? 'vStageKlar' : s === 'trans' ? 'vStageTrans' : 'vStageCaesar', { k });
      return { stage: s, plain, trans: encrypt(plain, a), caesar: caesar(plain, k), transName: byWord ? tr('vCols', { w: word() }) : tr('vSky', { u: stickA() }), shift: k, hidden: veiled(), message, tone: s === 'trans' && !veiled() ? 'ok' : 'info' };
    }
    function doubleState(): DoubleState {
      const plain = msg().text;
      const u = stickA();
      const v = clampInt(p.v2, STICK_MIN, STICK_MAX, 5);
      const back = twice(plain, u, v).back;
      const hidden = veiled();
      return { plain, u, v, hidden, message: tr(hidden ? 'dMsgHidden' : back ? 'dMsgBack' : 'dMsgOther', { u, v }), tone: 'info' };
    }

    /* ---------------- Antippen ---------------- */
    function goTo(k: number, announce = true): void {
      const next = Math.max(0, Math.min(2 * length(), k));
      // Verdeckt nicht weiter: Jeder Schritt zeigt mehr von der Lösung
      if (veiled() && next > pos) {
        blocked = true;
        if (announce) ctx.announce(walkMessage(run()).text);
        return;
      }
      if (next === pos) return;
      pos = next;
      if (announce) ctx.announce(walkMessage(run()).text);
    }
    function turn(): void {
      const u = mode() === 'skytale' && dir() === 'ent' ? stickB() : stickA();
      rot = (rot + 1) % u;
      refresh();
    }
    function tap(id: string): void {
      const num = Number(id.replace(/^\D+/, ''));
      if (id === 'turn') turn();
      else if (id.startsWith('key')) {
        ctx.clock.pause();
        tryKey(num);
      } else if (id.startsWith('col')) {
        verdict = null;
        if (picked === null) picked = num;
        else if (picked === num) picked = null;
        else {
          const next = swapColumns(order(), picked, num);
          picked = null;
          setOrder(next);
        }
        ctx.announce(crackMessage().text);
      } else if (id.startsWith('stage-')) {
        ctx.clock.pause();
        ctx.set({ cm: STAGES.find((s) => id.endsWith(s)) ?? 'trans' });
        ctx.announce(compareState().message);
      } else if (id.startsWith('pair-')) {
        const [, a, b] = id.split('-');
        ctx.set({ u: Number(a), v2: Number(b) });
        ctx.announce(doubleState().message);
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
      const res = checkTask(task, String(p.qa), ctx.lang);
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
      if (isWalk(m)) {
        const r = run();
        // Eigener Text: sagen, was beim Vorbereiten verändert wurde
        const own = String(p.t).trim() ? msg() : null;
        const notes: string[] = [walkMessage(r).text];
        if (own && !veiled()) {
          if (own.replaced.length) notes.push(tr('nReplaced', { list: own.replaced.map((x) => `${x.from} → ${x.to}`).join(', ') }));
          if (own.dropped) notes.push(tr('nDropped'));
          if (own.cut) notes.push(tr('nCut', { n: MAX_TEXT }));
        }
        ctx.readout('info', notes.join(' '));
        ctx.readout('key', m === 'skytale' ? String(dir() === 'ent' ? stickB() : stickA()) : m === 'zaun' ? String(rails()) : word());
        ctx.readout('res', dir() === 'ver' ? r.cipher : decrypt(r.cipher, r.a));
      } else if (m === 'knacken') {
        const { cipher } = crackData();
        ctx.readout('info', crackMessage().text);
        ctx.readout('key', method() === 'spalten' ? order().map((c) => c + 1).join(' ') : String(currentKey(cipher)));
        ctx.readout('res', candidate(cipher));
      } else if (m === 'vergleich') {
        const s = compareState();
        ctx.readout('info', s.message);
        ctx.readout('key', s.stage === 'caesar' ? String(s.shift) : s.stage === 'trans' ? s.transName : null);
        ctx.readout('res', s.stage === 'trans' ? s.trans : s.stage === 'caesar' ? s.caesar : s.plain);
      } else if (m === 'doppelt') {
        const s = doubleState();
        ctx.readout('info', s.message);
        ctx.readout('key', `${s.u}, ${s.v}`);
        ctx.readout('res', twice(s.plain, s.u, s.v).second);
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
        ctx.readout('key', null);
        ctx.readout('res', null);
      }
    }
    function refresh(): void {
      const k = { skytale: 'canvasSkytale', spalten: 'canvasColumns', zaun: 'canvasRail', knacken: 'canvasCrack', vergleich: 'canvasCompare', doppelt: 'canvasDouble', ueben: 'canvasQuiz' }[mode()];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
      updateReadouts();
      ctx.requestRender();
    }

    loadCrack();
    pos = startPos();

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Neues Rätsel, neues Verfahren oder neue Spaltenzahl: von vorn
          if (any('rn', 'ka', 'gq', 'ct', 'cn') && String(p.po) !== '') ctx.set({ po: '' });
          if (any('rn', 'ka', 'gq', 'ct')) ctx.set({ kk: 2 });
          // Bob bekommt zuerst den gleichen Stab; danach lässt er sich ändern
          if (any('u', 'di') && stickB() !== stickA()) ctx.set({ b: stickA() });
        }
        if (fresh || changed.has('mode')) {
          ctx.clock.pause();
          clockT = 0;
        }
        if (fresh || any('mode', 't', 'di', 'u', 'b', 'kw', 'fu', 'r')) {
          pos = startPos();
          blocked = false;
          clockT = 0;
          rot = 0;
        }
        if (fresh || any('mode', 'ka', 'gq', 'rn', 'ct', 'cn', 'al')) loadCrack();
        else if (changed.has('kk')) {
          tried.add(currentKey(crackData().cipher));
          verdict = null;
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
          const end = 2 * length();
          // Vom fertigen Stand aus beginnt „Nächster Schritt“ wieder vorn
          if (id === 'next' && pos >= end) goTo(0, false);
          goTo(id === 'first' ? 0 : id === 'last' ? end : pos + (id === 'next' ? 1 : -1));
        } else if (id === 'turn') turn();
        else if (id === 'knext') {
          ctx.clock.pause();
          const keys = keyList(crackData().cipher);
          const k = currentKey(crackData().cipher);
          tryKey(k >= keys[keys.length - 1]! ? keys[0]! : k + 1);
        } else if (id === 'onext') {
          ctx.clock.pause();
          picked = null;
          setOrder(nextPermutation(order()));
          ctx.announce(crackMessage().text);
        } else if (id === 'claim') {
          ctx.clock.pause();
          picked = null;
          const { cipher, plain } = crackData();
          verdict = plain === null ? 'own' : candidate(cipher) === plain ? 'ok' : 'wrong';
          ctx.announce(crackMessage().text);
        } else if (id === 'rnext') {
          ctx.set({ rn: Number(p.rn) >= RIDDLES ? 1 : Number(p.rn) + 1, kk: 2, po: '' });
          return;
        } else if (id === 'stage') {
          ctx.clock.pause();
          ctx.set({ cm: STAGES[(STAGES.indexOf(stage()) + 1) % STAGES.length]! });
          ctx.announce(compareState().message);
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (m === 'doppelt' || m === 'ueben') {
          ctx.clock.pause();
          return;
        }
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (isWalk(m) && veiled()) {
          clockT = 0;
          ctx.clock.pause();
          goTo(pos + 1);
          refresh();
          return;
        }
        if (isWalk(m) && pos >= 2 * length() && clockT === 0) pos = 0;
        clockT += Math.min(dt, 0.2);
        const step = isWalk(m) ? STEP_WALK : m === 'knacken' ? STEP_CRACK : STEP_STAGE;
        if (clockT < step) return;
        clockT -= step;
        let done = false;
        if (isWalk(m)) {
          goTo(pos + 1);
          done = pos >= 2 * length();
        } else if (m === 'knacken') {
          if (method() === 'spalten') {
            picked = null;
            setOrder(nextPermutation(order()));
            done = rankPermutation(order()) >= columnKeys(cols()) - 1;
          } else {
            const keys = keyList(crackData().cipher);
            const k = currentKey(crackData().cipher);
            tryKey(k >= keys[keys.length - 1]! ? keys[0]! : k + 1);
            done = currentKey(crackData().cipher) >= keys[keys.length - 1]!;
          }
        } else {
          const next = (STAGES.indexOf(stage()) + 1) % STAGES.length;
          ctx.set({ cm: STAGES[next]! });
          done = next === STAGES.length - 1;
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
        const m = mode();
        if (isWalk(m)) pos = 0;
        else if (m === 'knacken') {
          ctx.set({ kk: 2, po: '' });
          loadCrack();
        } else if (m === 'vergleich') ctx.set({ cm: 'klar' });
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
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'skytale') {
          const x = run();
          const msgx = walkMessage(x);
          const s: SkytaleState = { dir: dir(), walk: x.walk, a: x.a, u: dir() === 'ent' ? stickB() : stickA(), look: p.lo as Look, rot, message: msgx.text, tone: msgx.tone };
          drawSkytale(v, r, s);
        } else if (m === 'spalten' || m === 'zaun') {
          const x = run();
          const msgx = walkMessage(x);
          const w = word();
          const incomplete = m === 'spalten' && !p.fu && x.plain.length % w.length !== 0;
          const wrongGuess = incomplete ? decryptAssumingFull(x.cipher, columnOrder(w)) : '';
          const s: GridState = {
            kind: m,
            dir: dir(),
            walk: x.walk,
            a: x.a,
            word: w,
            rails: rails(),
            filled: m === 'spalten' && !!p.fu,
            // Nur zeigen, wenn die falsche Annahme wirklich etwas anderes ergibt
            naive: incomplete && x.walk.pos >= 2 * x.walk.n && wrongGuess !== x.plain ? wrongGuess : '',
            message: msgx.text,
            tone: msgx.tone,
          };
          drawGridView(v, r, s);
        } else if (m === 'knacken') drawCrack(v, r, crackState());
        else if (m === 'vergleich') drawCompare(v, r, compareState());
        else if (m === 'doppelt') drawDouble(v, r, doubleState());
        else drawQuiz(v, r, { n: clampInt(p.qn, 1, 999, 1), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score, hidden: veiled() });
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
