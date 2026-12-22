import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { View } from './common';
import { asymmetricKeys, NAMES, NOTES, openers, partner, PEOPLE, readers, FLOWS, symmetricKeys, TRY_KEYS, type Attack, type FlowId, type Person } from './model';
import { PRESETS } from './presets';
import { countMessage, drawCount, type CountState } from './scene-count';
import { drawFlow, flowLength, flowMessage, type FlowState } from './scene-flow';
import { drawTry, tryMessage, type TryState } from './scene-keys';
import { attackMessage, attackRow, clampMessage, drawAttack, drawMath, mathAt, mathLength, mathMessage, mathRun, TARGET_IDS, type MathState } from './scene-math';
import { keyLabel } from './scene-parts';
import { drawQuiz } from './scene-quiz';
import { drawSign, SIGN_STEPS, signMessage, type SignState } from './scene-sign';
import { STRINGS } from './strings';
import { checkTask, makeTask, type KeyTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'austausch' | 'anzahl' | 'schloss' | 'signatur' | 'echt' | 'zahlen' | 'ueben';

/** Sekunden je Schritt beim Abspielen: Abläufe brauchen Lesezeit, Rechnungen nicht. */
const STEP_FLOW = 4;
const STEP_MATH = 0.9;
/** Dauer einer Übertragung in Sekunden (Anfang des Schritts). */
const MOVE = 1.6;

type Values = Record<string, unknown>;
const isFlow = (v: Values) => v.mode === 'austausch' || v.mode === 'echt' || (v.mode === 'schloss' && v.sq === 'ablauf');
const isMath = (v: Values) => v.mode === 'zahlen' && v.zt === 'rechnen';
/** Ansichten mit Schritten (vor, zurück, abspielen). */
const hasSteps = (v: Values) => isFlow(v) || isMath(v) || v.mode === 'signatur';

/**
 * Asymmetrische Verschlüsselung: Problem des Schlüsselaustauschs, Schloss-Prinzip,
 * digitale Signatur, Echtheit von Schlüsseln, Rechnen mit kleinen Zahlen, Aufgaben.
 */
export default defineSimulation({
  id: 'asymmetrische-verschluesselung',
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
        { value: 'austausch', label: L('Schlüsselaustausch', 'Key exchange') },
        { value: 'anzahl', label: L('Schlüssel zählen', 'Count the keys') },
        { value: 'schloss', label: L('Schloss-Prinzip', 'Padlock principle') },
        { value: 'signatur', label: L('Digitale Signatur', 'Digital signature') },
        { value: 'echt', label: L('Wem gehört der Schlüssel?', 'Whose key is it?') },
        { value: 'zahlen', label: L('Kleine Zahlen', 'Small numbers') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'austausch',
    },
    {
      key: 'wg',
      type: 'choice',
      label: L('Wie kommt der Schlüssel zu Bob?', 'How does the key get to Bob?'),
      options: [
        { value: 'leitung', label: L('über die Leitung', 'over the line') },
        { value: 'treffen', label: L('beim Treffen', 'in person') },
      ],
      default: 'leitung',
      visibleIf: (v) => v.mode === 'austausch',
    },
    { key: 'n', type: 'number', label: L('Personen', 'People'), min: 2, max: 20, step: 1, default: 5, visibleIf: (v) => v.mode === 'anzahl' },
    { key: 'pe', type: 'text', label: L('Person', 'Person'), default: '0', maxLength: 2, control: false },
    {
      key: 'sq',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'ablauf', label: L('Ablauf', 'Sequence') },
        { value: 'test', label: L('Ausprobieren', 'Try it') },
      ],
      default: 'ablauf',
      visibleIf: (v) => v.mode === 'schloss',
    },
    { key: 'lk', type: 'text', label: L('Verschlüsseln mit', 'Encrypt with'), default: '1', maxLength: 2, control: false },
    { key: 'ok', type: 'text', label: L('Öffnen mit', 'Open with'), default: '0', maxLength: 2, control: false },
    {
      key: 'an',
      type: 'choice',
      label: L('Was macht Eve?', 'What does Eve do?'),
      options: [
        { value: 'keiner', label: L('nur mitlesen', 'only reads') },
        { value: 'text', label: L('Text ändern', 'changes the text') },
        { value: 'falsch', label: L('selbst unterschreiben', 'signs herself') },
      ],
      default: 'keiner',
      visibleIf: (v) => v.mode === 'signatur',
    },
    { key: 'nm', type: 'number', label: L('Nachricht Nr.', 'Message no.'), min: 1, max: NOTES.length, step: 1, default: 1, visibleIf: (v) => v.mode === 'signatur' },
    {
      key: 'zk',
      type: 'choice',
      label: L('Prüft Alice den Schlüssel?', 'Does Alice check the key?'),
      options: [
        { value: 'ohne', label: L('nein', 'no') },
        { value: 'mit', label: L('ja, mit Zertifikat', 'yes, with a certificate') },
      ],
      default: 'ohne',
      visibleIf: (v) => v.mode === 'echt',
    },
    {
      key: 'zt',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'rechnen', label: L('Rechnen', 'Calculate') },
        { value: 'angriff', label: L('Angriff auf n', 'Attack on n') },
      ],
      default: 'rechnen',
      visibleIf: (v) => v.mode === 'zahlen',
    },
    {
      key: 'wy',
      type: 'choice',
      label: L('Was tun?', 'What to do?'),
      options: [
        { value: 'ver', label: L('verschlüsseln', 'encrypt') },
        { value: 'sig', label: L('unterschreiben', 'sign') },
      ],
      default: 'ver',
      visibleIf: isMath,
    },
    {
      key: 'pq',
      type: 'choice',
      label: L('Primzahlen', 'Primes'),
      options: [
        { value: '22', label: L('2 · 11 = 22', '2 · 11 = 22') },
        { value: '33', label: L('3 · 11 = 33', '3 · 11 = 33') },
        { value: '55', label: L('5 · 11 = 55', '5 · 11 = 55') },
        { value: '85', label: L('5 · 17 = 85', '5 · 17 = 85') },
      ],
      default: '33',
      visibleIf: isMath,
    },
    {
      key: 'm',
      type: 'number',
      label: L('Nachricht als Zahl', 'Message as a number'),
      min: 0,
      max: 84,
      step: 1,
      default: 4,
      help: L('Die Zahl muss kleiner als n sein. 0 und 1 bleiben beim Potenzieren gleich.', 'The number must be less than n. 0 and 1 stay the same when raised to a power.'),
      visibleIf: isMath,
    },
    {
      key: 'gz',
      type: 'choice',
      label: L('n zerlegen', 'Factorise n'),
      options: TARGET_IDS.map((id) => ({ value: id, label: L(`${attackRow(id).digits} Stellen`, `${attackRow(id).digits} digits`) })),
      default: '33',
      visibleIf: (v) => v.mode === 'zahlen' && v.zt === 'angriff',
    },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '1', maxLength: 2, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'clear', label: L('Neu probieren', 'Try again'), visibleIf: (v) => v.mode === 'schloss' && v.sq === 'test' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    isFlow(v)
      ? L('Mit „Nächster Schritt“ weitergehen. Person antippen: Was kann sie lesen?', 'Go on with “Next step”. Tap a person: what can they read?')
      : v.mode === 'schloss'
        ? L('Oben einen Schlüssel zum Verschlüsseln wählen, unten einen zum Öffnen.', 'Choose a key for encrypting at the top and one for opening below.')
        : v.mode === 'anzahl'
          ? L('Zahl der Personen ändern. Person antippen: Welche Schlüssel braucht sie?', 'Change the number of people. Tap a person: which keys do they need?')
          : v.mode === 'signatur'
            ? L('Erst ohne Eingriff ansehen, dann Eve etwas ändern lassen.', 'Watch it without interference first, then let Eve change something.')
            : v.mode === 'zahlen'
              ? isMath(v)
                ? L('Schritt für Schritt multiplizieren und nur den Rest behalten.', 'Multiply step by step and keep only the remainder.')
                : L('Zeile antippen und die Zahl der Versuche vergleichen.', 'Tap a row and compare the number of tries.')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Schlüssel', 'Keys') },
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
    /** Zeit im laufenden Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;
    let picked: Person | null = null;

    // Üben
    let task: KeyTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Ganze Zahl aus dem Link, sonst der Ersatzwert. */
    const int = (x: unknown, lo: number, hi: number, otherwise: number) => (/^\d+$/.test(String(x)) && Number(x) >= lo && Number(x) <= hi ? Number(x) : otherwise);
    const lockKey = () => int(p.lk, 1, 4, 1) - 1;
    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const flow = (): FlowId => (mode() === 'austausch' ? (p.wg as FlowId) : mode() === 'echt' ? (p.zk as FlowId) : 'schloss');
    const length = (): number => (isFlow(p) ? flowLength(flow()) : isMath(p) ? mathLength(mathState()) : SIGN_STEPS);
    const step = (): number => Math.max(1, Math.min(length(), int(p.st, 1, 99, 1)));

    const flowState = (): FlowState => ({ flow: flow(), step: step(), move: clockT !== null && clockT < MOVE && !prefersReducedMotion() ? clockT / MOVE : null, picked, hidden: veiled() });
    const tryState = (): TryState => ({ lock: lockKey(), open: int(p.ok, 1, 4, 0) ? Number(p.ok) - 1 : null, hidden: veiled() });
    const countState = (): CountState => ({ n: Number(p.n), person: int(p.pe, 1, Number(p.n), 0) ? Number(p.pe) - 1 : null, hidden: veiled() });
    const signState = (): SignState => ({ note: Number(p.nm), attack: p.an as Attack, step: step(), hidden: veiled() });
    function mathState(): MathState {
      const s = { pair: String(p.pq), m: Number(p.m), way: p.wy as 'ver' | 'sig' };
      return { ...s, step: Math.max(1, Math.min(mathLength(s), int(p.st, 1, 99, 1))), hidden: veiled() };
    }
    const attackState = () => ({ target: String(p.gz), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      const m = mode();
      if (isFlow(p)) return flowMessage(tv, flowState()).text;
      if (m === 'schloss') return tryMessage(tv, tryState()).text;
      if (m === 'anzahl') return countMessage(tv, countState());
      if (m === 'signatur') return signMessage(tv, signState()).text;
      if (m === 'zahlen') return isMath(p) ? mathMessage(tv, mathState()).text : attackMessage(tv, attackState());
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    function goTo(k: number): void {
      const next = Math.max(1, Math.min(length(), k));
      picked = null;
      if (next !== step() || Number(p.st) !== next) ctx.set({ st: String(next) });
      ctx.announce(`${tr('stepOf', { i: next, n: length() })}: ${message()}`);
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const num = Number(id.replace(/^\D+/, ''));
      if (id.startsWith('who-')) {
        const who = PEOPLE.find((x) => x === id.slice(4)) ?? null;
        picked = picked === who ? null : who;
        ctx.clock.pause();
        clockT = null;
      } else if (id.startsWith('lock')) ctx.set({ lk: String(num + 1), ok: '0' });
      else if (id.startsWith('open')) ctx.set({ ok: String(num + 1) });
      else if (id.startsWith('seat')) ctx.set({ pe: Number(p.pe) === num + 1 ? '0' : String(num + 1) });
      else if (id.startsWith('num')) ctx.set({ gz: TARGET_IDS.find((x) => x === id.slice(3)) ?? '33' });
      else if (id.startsWith('opt')) {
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
        // Kleine Kreise bei vielen Personen: Der nächste im Umkreis zählt auch
        let best: string | null = null;
        let near = 24;
        for (const { id, r } of hits) {
          const d = Math.hypot(px - r.x - r.w / 2, py - r.y - r.h / 2);
          if (id.startsWith('seat') && d < near) [best, near] = [id, d];
        }
        return best;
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
      ctx.readout('info', message());
      let key: string | null = null;
      let res: string | null = null;
      if (isFlow(p)) {
        const list = readers(FLOWS[flow()], step());
        res = `${tr('readers')} ${list.map((x) => NAMES[x]).join(', ') || '–'}`;
      } else if (m === 'schloss') {
        const lock = TRY_KEYS[lockKey()]!;
        key = keyLabel(tv, lock);
        res = `${keyLabel(tv, partner(lock))} · ${openers(lock)
          .map((x) => NAMES[x])
          .join(', ')}`;
      } else if (m === 'anzahl') {
        const n = Number(p.n);
        res = `${tr('cSym')}: ${symmetricKeys(n)}, ${tr('cAsym')}: ${asymmetricKeys(n)}`;
      } else if (m === 'signatur') {
        const s = signMessage(tv, { ...signState(), step: SIGN_STEPS, hidden: false });
        res = step() === SIGN_STEPS || veiled() ? s.text : null;
      } else if (m === 'zahlen' && isMath(p)) {
        const run = mathRun(mathState());
        const at = mathAt(run, step());
        key = `n = ${run.key.n}, e = ${run.key.e}, d = ${run.key.d}`;
        res = veiled() || at.half === 2 || at.done === run.first ? `${run.m} → ${run.c} → ${run.back}` : null;
      } else if (m === 'zahlen') res = attackMessage(tv, { ...attackState(), hidden: false });
      ctx.readout('key', key);
      ctx.readout('res', res);
    }
    function refresh(): void {
      const m = mode();
      const k = isFlow(p) ? 'canvasFlow' : m === 'schloss' ? 'canvasTry' : m === 'anzahl' ? 'canvasCount' : m === 'signatur' ? 'canvasSign' : m === 'zahlen' ? (isMath(p) ? 'canvasMath' : 'canvasAttack') : 'canvasQuiz';
      surface.canvas.setAttribute('aria-label', ctx.t(k));
      updateReadouts();
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Andere Ansicht oder andere Zahlen: Der Ablauf beginnt von vorn
          if (any('mode', 'wg', 'sq', 'zk', 'zt', 'wy', 'pq', 'm')) ctx.set({ st: '1' });
          // Eves Eingriff erst ab dem Schritt sichtbar: nicht hinter den Anfang springen
          if (changed.has('an') && step() > 4) ctx.set({ st: '4' });
          if (any('pq', 'm')) {
            const n = mathRun(mathState()).key.n;
            if (Number(p.m) >= n) ctx.set({ m: clampMessage(Number(p.m), n) });
          }
          if (changed.has('n') && Number(p.pe) > Number(p.n)) ctx.set({ pe: '0' });
        }
        if (fresh || any('mode', 'wg', 'sq', 'zk', 'zt')) {
          ctx.clock.pause();
          clockT = null;
          picked = null;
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
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'last') {
          ctx.clock.pause();
          clockT = null;
          // Vom Ende aus beginnt „Nächster Schritt“ wieder vorn
          goTo(id === 'first' ? 1 : id === 'last' ? length() : id === 'prev' ? step() - 1 : step() >= length() ? 1 : step() + 1);
        } else if (id === 'clear') ctx.set({ ok: '0' });
        else if (id === 'check') runCheck();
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
        if (clockT === null) {
          clockT = 0;
          if (step() >= length()) goTo(1);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= (isMath(p) ? STEP_MATH : STEP_FLOW)) {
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
        clockT = null;
        if (hasSteps(p)) goTo(1);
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
          still: false,
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (isFlow(p)) drawFlow(v, r, flowState());
        else if (m === 'schloss') drawTry(v, r, tryState());
        else if (m === 'anzahl') drawCount(v, r, countState());
        else if (m === 'signatur') drawSign(v, r, signState());
        else if (m === 'zahlen') {
          if (isMath(p)) drawMath(v, r, mathState());
          else drawAttack(v, r, attackState());
        } else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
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
