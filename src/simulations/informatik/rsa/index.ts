import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { banner, paragraph, title, type View } from './common';
import { attackData, checkKey, clampInt, cryptRun, E_MAX, encryptText, fastPower, M_MAX, P_MAX, TARGET_IDS, TEXT_MAX, type KeyCheck, type SignAttack, type TargetId } from './model';
import { PRESETS } from './presets';
import { attackLength, attackMessage, drawAttack, type AttackState } from './scene-attack';
import { CRYPT_STEPS, cryptMessage, drawCrypt, drawText, textMessage, type CryptState, type TextState } from './scene-crypt';
import { drawKeys, keysLength, keysMessage, problemText, type KeysState } from './scene-keys';
import { drawMyths, mythLines, mythMessage, MYTHS, type MythState } from './scene-myths';
import { drawPower, powerLength, powerMessage, type PowerState } from './scene-power';
import { photos } from './fill-photos';
import { drawQuiz } from './scene-quiz';
import { drawSign, SIGN_STEPS, signMessage, type SignState } from './scene-sign';
import { STRINGS } from './strings';
import { checkTask, makeTask, type RsaTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'schluessel' | 'verschluesseln' | 'potenz' | 'signieren' | 'angriff' | 'irrtum' | 'ueben';

type Values = Record<string, unknown>;
/** Ansichten mit Schritten (vor, zurück, abspielen). */
const hasSteps = (v: Values) => v.mode === 'schluessel' || (v.mode === 'verschluesseln' && v.wy === 'zahl') || v.mode === 'potenz' || v.mode === 'signieren' || v.mode === 'angriff';
/** Ansichten, die p, q und e brauchen. */
const usesKey = (v: Values) => v.mode !== 'ueben';
const usesMessage = (v: Values) => (v.mode === 'verschluesseln' && v.wy === 'zahl') || v.mode === 'potenz' || v.mode === 'signieren' || v.mode === 'irrtum';

/** Sekunden je Schritt beim Abspielen. */
const stepSeconds = (mode: Mode) => (mode === 'angriff' ? 0.35 : mode === 'potenz' || mode === 'schluessel' ? 1.8 : 3.2);

/**
 * RSA am kleinen Beispiel: Schlüssel erzeugen, ver- und entschlüsseln,
 * schnell potenzieren, signieren, angreifen, Irrtümer, Aufgaben.
 */
export default defineSimulation({
  id: 'rsa',
  animated: true,
  animatedIf: (v) => hasSteps(v),
  layout: { aspect: 1.4, aspectNarrow: 0.6, aspectPhone: 0.6 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'schluessel', label: L('Schlüssel erzeugen', 'Make keys') },
        { value: 'verschluesseln', label: L('Ver- und Entschlüsseln', 'Encrypt and decrypt') },
        { value: 'potenz', label: L('Schnelles Potenzieren', 'Fast exponentiation') },
        { value: 'signieren', label: L('Signieren', 'Signing') },
        { value: 'angriff', label: L('Angriff', 'Attack') },
        { value: 'irrtum', label: L('Irrtümer', 'Misconceptions') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'schluessel',
    },
    {
      key: 'wy',
      type: 'choice',
      label: L('Nachricht', 'Message'),
      options: [
        { value: 'zahl', label: L('eine Zahl', 'a number') },
        { value: 'text', label: L('kurzer Text (nur zur Anschauung)', 'short text (illustration only)') },
      ],
      default: 'zahl',
      visibleIf: (v) => v.mode === 'verschluesseln',
    },
    { key: 'p', type: 'number', label: L('Primzahl p', 'Prime p'), min: 2, max: P_MAX, step: 1, default: 11, spoiler: true, visibleIf: usesKey },
    { key: 'q', type: 'number', label: L('Primzahl q', 'Prime q'), min: 2, max: P_MAX, step: 1, default: 13, spoiler: true, visibleIf: usesKey },
    { key: 'e', type: 'number', label: L('Öffentlicher Exponent e', 'Public exponent e'), min: 2, max: E_MAX, step: 1, default: 7, visibleIf: usesKey },
    { key: 'm', type: 'number', label: L('Zahl m', 'Number m'), min: 0, max: M_MAX, step: 1, default: 4, help: L('Gültig ist 0 bis n − 1. Größere Zahlen gehen schief, das darfst du ausprobieren.', 'Valid is 0 to n − 1. Larger numbers go wrong, try it.'), visibleIf: usesMessage },
    { key: 'tx', type: 'text', label: L('Kurzer Text', 'Short text'), default: 'ANNA', maxLength: TEXT_MAX + 4, visibleIf: (v) => v.mode === 'verschluesseln' && v.wy === 'text' },
    {
      key: 'ex',
      type: 'choice',
      label: L('Exponent', 'Exponent'),
      options: [
        { value: 'e', label: L('e (öffentlich)', 'e (public)') },
        { value: 'd', label: L('d (privat)', 'd (private)') },
        { value: 'frei', label: L('selbst wählen', 'choose yourself') },
      ],
      default: 'd',
      visibleIf: (v) => v.mode === 'potenz',
    },
    { key: 'x', type: 'number', label: L('Eigener Exponent', 'Own exponent'), min: 1, max: E_MAX, step: 1, default: 100, visibleIf: (v) => v.mode === 'potenz' && v.ex === 'frei' },
    {
      key: 'an',
      type: 'choice',
      label: L('Was macht Eve?', 'What does Eve do?'),
      options: [
        { value: 'keiner', label: L('nur mitlesen', 'only reads') },
        { value: 'text', label: L('Nachricht ändern', 'changes the message') },
        { value: 'sig', label: L('Unterschrift ändern', 'changes the signature') },
        { value: 'e', label: L('mit e „unterschreiben“', '“signs” with e') },
      ],
      default: 'keiner',
      visibleIf: (v) => v.mode === 'signieren',
    },
    {
      key: 'gz',
      type: 'choice',
      label: L('Welches n?', 'Which n?'),
      options: [
        { value: 'eigen', label: L('euer n = p · q', 'your n = p · q') },
        { value: 'c', label: L('5 Stellen', '5 digits') },
        { value: 'm', label: L('7 Stellen', '7 digits') },
        { value: 'g', label: L('9 Stellen', '9 digits') },
      ],
      default: 'eigen',
      visibleIf: (v) => v.mode === 'angriff',
    },
    { key: 'ir', type: 'number', label: L('Irrtum Nr.', 'Misconception no.'), min: 1, max: MYTHS, step: 1, default: 1, visibleIf: (v) => v.mode === 'irrtum' },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '99', maxLength: 3, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 8, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'schluessel'
      ? L('p, q und e ändern oder ein passendes e antippen. „Zurück“ zeigt die Tabelle Zeile für Zeile.', 'Change p, q and e or tap a suitable e. “Back” shows the table row by row.')
      : v.mode === 'irrtum'
        ? L('Behauptung antippen und das Gegenbeispiel prüfen.', 'Tap a claim and check the counterexample.')
        : v.mode === 'angriff'
          ? L('Abspielen: Eve probiert Teiler um Teiler. n antippen zum Wechseln.', 'Play: Eve tries divisor after divisor. Tap n to change.')
          : v.mode === 'ueben'
            ? L('Aufgabe lesen, antworten, dann „Prüfen“.', 'Read the task, answer, then “Check”.')
            : L('Mit „Nächster Schritt“ weitergehen oder abspielen.', 'Go on with “Next step” or press play.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 560);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang: ctx.lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit im laufenden Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;
    /** Verdeckt weitergeklickt: Die Meldung sagt, wie es weitergeht. */
    let blocked = false;
    let task: RsaTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    /** Hier verrät schon die Zahl der Schritte die Lösung (Versuche, Rechenschritte). */
    const countsSteps = () => mode() === 'potenz' || mode() === 'angriff';
    const check = (): KeyCheck => checkKey(clampInt(p.p, 2, P_MAX, 11), clampInt(p.q, 2, P_MAX, 13), clampInt(p.e, 2, E_MAX, 7));
    const num = () => clampInt(p.m, 0, M_MAX, 4);

    /** Schrittzahl der Ansicht. */
    function length(): number {
      const c = check();
      const m = mode();
      if (m === 'schluessel') return keysLength(c);
      if (!c.key) return 1;
      if (m === 'potenz') return powerLength(powerState());
      if (m === 'signieren') return SIGN_STEPS;
      if (m === 'angriff') return attackLength(attackState());
      return CRYPT_STEPS;
    }
    /** `st` darf größer sein als die Ansicht lang ist: dann gilt der letzte Schritt. */
    const step = (): number => Math.max(1, Math.min(length(), clampInt(p.st, 1, 999, 999)));

    const keysState = (): KeysState => ({ check: check(), step: Math.max(1, Math.min(keysLength(check()), clampInt(p.st, 1, 999, 999))), hidden: veiled() });
    const cryptState = (): CryptState => ({ key: check().key!, m: num(), step: step(), hidden: veiled() });
    const textState = (): TextState => ({ key: check().key!, text: String(p.tx), hidden: veiled() });
    const signState = (): SignState => ({ key: check().key!, m: num(), attack: p.an as SignAttack, step: step(), hidden: veiled() });
    const target = (): TargetId => (TARGET_IDS.includes(p.gz as TargetId) ? (p.gz as TargetId) : 'eigen');
    function attackState(): AttackState {
      const s = { key: check().key!, target: target() };
      return { ...s, step: Math.max(1, Math.min(attackLength(s), clampInt(p.st, 1, 999, 999))), hidden: veiled() };
    }
    function powerState(): PowerState {
      const key = check().key!;
      const exp = p.ex === 'e' ? key.e : p.ex === 'd' ? key.d : clampInt(p.x, 1, E_MAX, 100);
      const s = { base: num() % key.n, exp, n: key.n };
      const len = fastPower(s.base, s.exp, s.n).bits.length;
      return { ...s, secret: p.ex === 'd', step: Math.max(1, Math.min(len, clampInt(p.st, 1, 999, 999))), hidden: veiled() };
    }
    const mythState = (): MythState => ({ key: check().key!, m: num(), which: clampInt(p.ir, 1, MYTHS, 1), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      if (blocked && veiled()) return tr('locked');
      const m = mode();
      if (m === 'ueben') return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      const c = check();
      if (m === 'schluessel') return keysMessage(tv, keysState()).text;
      if (!c.key) return tr('invalidKey', { why: problemText(tv, c) });
      if (m === 'verschluesseln') return p.wy === 'text' ? textMessage(tv, textState()).text : cryptMessage(tv, cryptState()).text;
      if (m === 'potenz') return powerMessage(tv, powerState()).text;
      if (m === 'signieren') return signMessage(tv, signState()).text;
      if (m === 'angriff') return attackMessage(tv, attackState()).text;
      return mythMessage(tv, mythState());
    }

    /** Gesperrt, solange die Schritte die Lösung verraten würden. */
    function lock(): boolean {
      if (!veiled() || !countsSteps()) return false;
      blocked = true;
      ctx.clock.pause();
      clockT = null;
      ctx.announce(message());
      return true;
    }
    function goTo(k: number): void {
      if (lock()) return;
      const next = Math.max(1, Math.min(length(), k));
      if (next !== step() || Number(p.st) !== next) ctx.set({ st: String(next) });
      ctx.announce(`${tr('stepOf', { i: next, n: length() })}: ${message()}`);
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      blocked = false;
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id.startsWith('gz')) ctx.set({ gz: TARGET_IDS.find((t) => t === id.slice(2)) ?? 'eigen', st: '1' });
      else if (id.startsWith('ir')) ctx.set({ ir: Number(id.slice(2)) });
      else if (id.startsWith('e')) ctx.set({ e: Number(id.slice(1)), st: '99' });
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
    function result(): string | null {
      const m = mode();
      const c = check();
      if (m === 'ueben' || !c.key) return null;
      const key = c.key;
      if (m === 'schluessel') return keysState().step >= keysLength(c) || veiled() ? `n = ${key.n}, φ(n) = ${key.phi}, d = ${key.d}` : null;
      if (m === 'verschluesseln') {
        if (p.wy === 'text') return encryptText(key, String(p.tx)).map((l) => l.cipher).join(' ') || null;
        const run = cryptRun(key, num());
        return step() >= CRYPT_STEPS || veiled() ? `c = ${run.c}, cᵈ mod n = ${run.back}` : null;
      }
      if (m === 'potenz') {
        const s = powerState();
        const run = fastPower(s.base, s.exp, s.n);
        return s.step >= run.bits.length || veiled() ? tr('wRes', { r: run.result, k: run.ops.length }) : null;
      }
      if (m === 'signieren') return step() >= SIGN_STEPS || veiled() ? signMessage(tv, { ...signState(), step: SIGN_STEPS, hidden: false }).text : null;
      if (m === 'angriff') {
        const a = attackData(target(), key);
        return attackState().step >= attackLength(attackState()) || veiled() ? `p = ${a.p}, q = ${a.q}, d = ${a.d}` : null;
      }
      return mythLines(tv, { ...mythState(), hidden: false }).join(' ');
    }

    function updateReadouts(): void {
      ctx.readout('info', message());
      ctx.readout('res', result());
    }
    function refresh(): void {
      const m = mode();
      const k = { schluessel: 'canvasKeys', verschluesseln: p.wy === 'text' ? 'canvasText' : 'canvasCrypt', potenz: 'canvasPower', signieren: 'canvasSign', angriff: 'canvasAttack', irrtum: 'canvasMyths', ueben: 'canvasQuiz' }[m];
      surface.canvas.setAttribute('aria-label', ctx.t(k));
      updateReadouts();
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        blocked = false;
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        // Andere Ansicht oder andere Zahlen: Der Ablauf zeigt wieder das Ende
        if (source === 'input' && any('mode', 'wy', 'p', 'q', 'e', 'm', 'ex', 'x', 'gz', 'an') && !changed.has('st')) ctx.set({ st: '99' });
        if (fresh || any('mode', 'wy', 'gz', 'ex', 'an')) {
          ctx.clock.pause();
          clockT = null;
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
          clockT = null;
          // Vom Ende aus beginnt „Nächster Schritt“ wieder vorn
          goTo(id === 'first' ? 1 : id === 'last' ? length() : id === 'prev' ? step() - 1 : step() >= length() ? 1 : step() + 1);
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!hasSteps(p)) {
          ctx.clock.pause();
          return;
        }
        if (lock()) {
          refresh();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= length()) goTo(1);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= stepSeconds(mode())) {
          if (step() >= length()) {
            clockT = null;
            ctx.clock.pause();
          } else {
            clockT = 0;
            goTo(step() + 1);
          }
        }
        refresh();
      },
      resetTime() {
        blocked = false;
        clockT = null;
        if (hasSteps(p)) goTo(1);
        refresh();
      },
      hiddenChange(hidden) {
        blocked = false;
        // Aufgedeckt: das Ende zeigen, sonst fehlt das Ergebnis noch
        if (!hidden && hasSteps(p)) ctx.set({ st: '99' });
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
        const c = check();
        if (m === 'ueben') drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        else if (m === 'schluessel') drawKeys(v, r, keysState());
        else if (!c.key) {
          const y = title(v, v.tr('kTitle'), 8, r.w - 16);
          const h = banner(v, 8, y, r.w - 16, tr('invalidKey', { why: problemText(tv, c) }), 'bad');
          const used = paragraph(v, tr('kNoTable'), 8, y + h + 8, r.w - 16);
          photos(v, 8, y + h + used + 24, r.w - 16, r.h - 24, [
            { key: 'zahnraeder', caption: 'pGears' },
            { key: 'bund', caption: 'pKeys' },
          ]);
        } else if (m === 'verschluesseln') {
          if (p.wy === 'text') drawText(v, r, textState());
          else drawCrypt(v, r, cryptState());
        } else if (m === 'potenz') drawPower(v, r, powerState());
        else if (m === 'signieren') drawSign(v, r, signState());
        else if (m === 'angriff') drawAttack(v, r, attackState());
        else drawMyths(v, r, mythState());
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
