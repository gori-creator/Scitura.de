import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { View } from './common';
import { cleanText, DEFAULT_TEXT, E2E_MODES, E2E_STEPS, factorOf, FLOW_STEPS, HYBRID_STEPS, hybrid, MAX_TEXT, MYTHS, OBSERVERS, PAIR_IDS, PAIR_INPUT, pairId, PROTOCOLS, sizeAt, SIZES, times, visibility, ITEMS, PLACES, readableAt, type E2eMode, type Exchange, type Observer, type Protocol } from './model';
import { PRESETS } from './presets';
import { certMessage, drawCert, type CertState } from './scene-cert';
import { drawE2e, e2eMessage, type E2eState } from './scene-e2e';
import { drawFlow, flowMessage, type FlowState } from './scene-flow';
import { drawHybrid, hybridMessage, type HybridState } from './scene-hybrid';
import { drawMyths, mythIndex, mythText } from './scene-myths';
import { drawQuiz } from './scene-quiz';
import { drawSee, seeMessage, type SeeState } from './scene-see';
import { drawWhy, duration, whyMessage, type WhyState } from './scene-why';
import { STRINGS } from './strings';
import { checkTask, makeTask, type HtTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'prinzip' | 'warum' | 'ablauf' | 'zertifikat' | 'sicht' | 'e2e' | 'irrtum' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen. */
const SPEED = { prinzip: 4, ablauf: 4, e2e: 3 } as const;
const STEPS = { prinzip: HYBRID_STEPS, ablauf: FLOW_STEPS, e2e: E2E_STEPS } as const;
const hasSteps = (v: Values) => v.mode === 'prinzip' || v.mode === 'ablauf' || v.mode === 'e2e';
const only = (...modes: Mode[]) => (v: Values) => modes.includes(v.mode as Mode);

/**
 * Hybride Verschlüsselung und HTTPS: Sitzungsschlüssel, Zeitvergleich,
 * Verbindungsablauf, Zertifikat, Sichtbarkeit, Transport gegen Ende-zu-Ende,
 * Irrtümer und Aufgaben. Lernmodell mit kleinen Zahlen, rein defensiv.
 */
export default defineSimulation({
  id: 'https-hybrid',
  animated: true,
  animatedIf: (v) => hasSteps(v),
  layout: { aspect: 1.45, aspectNarrow: 0.58, aspectPhone: 0.45 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'prinzip', label: L('Hybrides Prinzip', 'Hybrid principle') },
        { value: 'warum', label: L('Warum hybrid?', 'Why hybrid?') },
        { value: 'ablauf', label: L('Gesicherte Verbindung', 'Secured connection') },
        { value: 'zertifikat', label: L('Zertifikat prüfen', 'Check the certificate') },
        { value: 'sicht', label: L('Wer sieht was?', 'Who sees what?') },
        { value: 'e2e', label: L('Transport oder Ende-zu-Ende', 'Transport or end-to-end') },
        { value: 'irrtum', label: L('Irrtümer', 'Misconceptions') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'prinzip',
    },
    { key: 'kp', type: 'choice', label: L('Bobs Schlüsselpaar', 'Bob’s key pair'), options: PAIR_IDS.map((id) => ({ value: id, label: L(`p = ${PAIR_INPUT[id].p}, q = ${PAIR_INPUT[id].q}`, `p = ${PAIR_INPUT[id].p}, q = ${PAIR_INPUT[id].q}`) })), default: 'a', visibleIf: only('prinzip') },
    { key: 'msg', type: 'text', label: L('Nachricht (höchstens 16 Zeichen)', 'Message (at most 16 characters)'), default: DEFAULT_TEXT, maxLength: MAX_TEXT, visibleIf: only('prinzip') },
    { key: 'sd', type: 'number', label: L('Sitzung Nr.', 'Session no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: only('prinzip') },
    {
      key: 'wt',
      type: 'choice',
      label: L('Vergleich', 'Comparison'),
      options: [
        { value: 'zeit', label: L('Zeit', 'Time') },
        { value: 'anzahl', label: L('Zahl der Schlüssel', 'Number of keys') },
      ],
      default: 'zeit',
      visibleIf: only('warum'),
    },
    { key: 'sz', type: 'number', label: L('Nachrichtengröße (1 = 100 B … 8 = 1 GB)', 'Message size (1 = 100 B … 8 = 1 GB)'), min: 1, max: SIZES.length, step: 1, default: 4, visibleIf: (v) => v.mode === 'warum' && v.wt === 'zeit' },
    {
      key: 'fk',
      type: 'choice',
      label: L('Asymmetrisch langsamer um Faktor', 'Asymmetric slower by factor'),
      options: [
        { value: '100', label: L('100', '100') },
        { value: '1000', label: L('1000', '1000') },
        { value: '10000', label: L('10 000', '10,000') },
      ],
      default: '1000',
      visibleIf: (v) => v.mode === 'warum' && v.wt === 'zeit',
    },
    { key: 'np', type: 'number', label: L('Personen n', 'People n'), min: 2, max: 30, step: 1, default: 10, visibleIf: (v) => v.mode === 'warum' && v.wt === 'anzahl' },
    {
      key: 'ke',
      type: 'choice',
      label: L('Art des Schlüsselaustauschs', 'Kind of key exchange'),
      options: [
        { value: 'dh', label: L('Diffie-Hellman (heute)', 'Diffie-Hellman (today)') },
        { value: 'rsa', label: L('mit RSA verpackt (älter)', 'wrapped with RSA (older)') },
      ],
      default: 'dh',
      visibleIf: only('ablauf'),
    },
    { key: 'nm', type: 'boolean', label: L('Name im Zertifikat passt', 'Name in certificate matches'), default: true, visibleIf: only('zertifikat') },
    { key: 'vl', type: 'boolean', label: L('Zertifikat noch gültig', 'Certificate still valid'), default: true, visibleIf: only('zertifikat') },
    { key: 'ie', type: 'boolean', label: L('Aussteller bekannt', 'Issuer known'), default: true, visibleIf: only('zertifikat') },
    { key: 'bt', type: 'boolean', label: L('Betrugsseite mit eigenem Namen', 'Fraudulent site with its own name'), default: false, visibleIf: only('zertifikat') },
    { key: 'pr', type: 'choice', label: L('Protokoll', 'Protocol'), options: PROTOCOLS.map((p) => ({ value: p, label: L(p, p) })), default: 'https', visibleIf: only('sicht') },
    {
      key: 'ob',
      type: 'choice',
      label: L('Beobachter', 'Observer'),
      options: [
        { value: 'wlan', label: L('WLAN', 'Wi-Fi') },
        { value: 'isp', label: L('Anbieter', 'Provider') },
        { value: 'server', label: L('Server', 'Server') },
      ],
      default: 'wlan',
      visibleIf: only('sicht'),
    },
    {
      key: 'en',
      type: 'choice',
      label: L('Verschlüsselung', 'Encryption'),
      options: [
        { value: 'none', label: L('keine', 'none') },
        { value: 'transport', label: L('Transportverschlüsselung', 'transport encryption') },
        { value: 'e2e', label: L('Ende-zu-Ende', 'end-to-end') },
      ],
      default: 'transport',
      visibleIf: only('e2e'),
    },
    { key: 'ir', type: 'number', label: L('Irrtum Nr.', 'Misconception no.'), min: 1, max: MYTHS, step: 1, default: 1, visibleIf: only('irrtum') },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '1', maxLength: 2, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: only('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: only('ueben') },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'session', label: L('Neue Sitzung', 'New session'), visibleIf: only('prinzip') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: only('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: only('ueben') },
  ],
  hint: (v) =>
    v.mode === 'prinzip'
      ? L('Mit „Nächster Schritt“ folgen. Mit „Neue Sitzung“ entsteht ein neuer Sitzungsschlüssel.', 'Follow with “Next step”. “New session” creates a new session key.')
      : v.mode === 'warum'
        ? L('Größe und Faktor ändern und die Balken vergleichen. Die Annahmen stehen im Bild.', 'Change size and factor and compare the bars. The assumptions are shown in the picture.')
        : v.mode === 'ablauf'
          ? L('Schrittweise durchgehen. Unten zwischen heutiger und älterer Art wählen.', 'Go through step by step. Choose between today’s and the older way below.')
          : v.mode === 'zertifikat'
            ? L('Prüfpunkte antippen: Wann warnt der Browser?', 'Tap the checks: when does the browser warn?')
            : v.mode === 'sicht'
              ? L('Protokoll und Stelle am Weg antippen.', 'Tap the protocol and a point on the way.')
              : v.mode === 'e2e'
                ? L('Art wählen und die Nachricht Station für Station verfolgen.', 'Choose the kind and follow the message station by station.')
                : v.mode === 'irrtum'
                  ? L('Nummer antippen.', 'Tap a number.')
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
    const tv = { tr, fmt: ctx.fmt };

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT: number | null = null;

    let task: HtTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const length = (): number => (hasSteps(p) ? STEPS[mode() as keyof typeof STEPS] : 1);
    const step = (): number => {
      const k = /^\d{1,2}$/.test(String(p.st)) ? Number(p.st) : 1;
      return Math.max(1, Math.min(length(), k));
    };

    const hybridState = (): HybridState => ({ h: hybrid(pairId(p.kp), Number(p.sd), cleanText(p.msg)), step: step(), hidden: veiled(), session: Number(p.sd) });
    const whyState = (): WhyState => ({ part: p.wt === 'anzahl' ? 'anzahl' : 'zeit', bytes: sizeAt(p.sz), factor: factorOf(p.fk), persons: Math.max(2, Math.min(30, Math.round(Number(p.np)) || 10)), hidden: veiled() });
    const flowState = (): FlowState => ({ step: step(), ke: (p.ke === 'rsa' ? 'rsa' : 'dh') as Exchange });
    const certState = (): CertState => ({ input: { name: Boolean(p.nm), valid: Boolean(p.vl), issuer: Boolean(p.ie) }, fraud: Boolean(p.bt), hidden: veiled() });
    const seeState = (): SeeState => ({
      pr: (PROTOCOLS as readonly string[]).includes(String(p.pr)) ? (p.pr as Protocol) : 'https',
      ob: (OBSERVERS as readonly string[]).includes(String(p.ob)) ? (p.ob as Observer) : 'wlan',
      hidden: veiled(),
    });
    const e2eState = (): E2eState => ({ mode: (E2E_MODES as readonly string[]).includes(String(p.en)) ? (p.en as E2eMode) : 'transport', step: step(), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'prinzip':
          return hybridMessage(tv, hybridState()).text;
        case 'warum':
          return whyMessage(tv, whyState()).text;
        case 'ablauf':
          return flowMessage(tv, flowState());
        case 'zertifikat':
          return certMessage(tv, certState());
        case 'sicht':
          return seeMessage(tv, seeState()).text;
        case 'e2e':
          return e2eMessage(tv, e2eState());
        case 'irrtum': {
          const t = mythText(tv, mythIndex(p.ir));
          return veiled() ? t.claim : `${t.claim} ${tr('mWrong')} ${t.why}`;
        }
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    function goTo(k: number): void {
      const next = Math.max(1, Math.min(length(), k));
      if (next !== step() || Number(p.st) !== next) ctx.set({ st: String(next) });
      ctx.announce(`${tr('stepOf', { i: next, n: length() })}: ${message()}`);
    }

    function tap(id: string): void {
      const tail = id.slice(id.indexOf('-') + 1);
      if (id.startsWith('chk-')) {
        const key = tail === 'name' ? 'nm' : tail === 'valid' ? 'vl' : 'ie';
        ctx.set({ [key]: !p[key] });
      } else if (id.startsWith('pr-')) ctx.set({ pr: tail as Protocol });
      else if (id.startsWith('ob-')) ctx.set({ ob: tail as Observer });
      else if (id.startsWith('en-')) ctx.set({ en: tail as E2eMode, st: '1' });
      else if (id.startsWith('ir-')) ctx.set({ ir: Number(tail) });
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
        return null;
      },
      onTap: tap,
    });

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

    /** Ergebnis für die Anzeige „Ergebnisse“ (verdeckt: „?“). */
    function result(): string | null {
      const m = mode();
      if (m === 'ueben' || m === 'ablauf') return null;
      if (veiled()) return '?';
      if (m === 'prinzip') {
        const h = hybridState().h;
        return step() >= 3 ? `K = ${h.k}, c = ${h.wrapped}` : `K = ${h.k}`;
      }
      if (m === 'warum') {
        const s = whyState();
        if (s.part === 'anzahl') return `${(s.persons * (s.persons - 1)) / 2} / ${2 * s.persons}`;
        const t = times(s.bytes, s.factor);
        return tr('rTimes', { a: duration(tv, t.asym), h: duration(tv, t.hybrid) });
      }
      if (m === 'zertifikat') return certMessage(tv, certState());
      if (m === 'sicht') {
        const s = seeState();
        const shut = ITEMS.filter((it) => visibility(s.pr, s.ob, it) === 'no');
        return shut.length ? tr('rShut', { x: shut.map((it) => tr(`it_${it}`)).join(', ') }) : tr('rAllOpen');
      }
      if (m === 'e2e') return tr('rReadable', { x: PLACES.filter((x) => readableAt(e2eState().mode, x)).map((x) => tr(`pl_${x}`)).join(', ') });
      return tr('mWrong');
    }
    function refresh(): void {
      const keys: Record<Mode, string> = { prinzip: 'canvasHybrid', warum: 'canvasWhy', ablauf: 'canvasFlow', zertifikat: 'canvasCert', sicht: 'canvasSee', e2e: 'canvasE2e', irrtum: 'canvasMyths', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(keys[mode()]));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        // Andere Ansicht oder andere Vorgaben: Der Ablauf beginnt von vorn
        if (source === 'input' && any('mode', 'kp', 'msg', 'sd', 'ke', 'en')) ctx.set({ st: '1' });
        if (fresh || any('mode', 'kp', 'msg', 'sd', 'ke', 'en')) {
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
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'last') {
          ctx.clock.pause();
          clockT = null;
          goTo(id === 'first' ? 1 : id === 'last' ? length() : id === 'prev' ? step() - 1 : step() >= length() ? 1 : step() + 1);
        } else if (id === 'session') {
          ctx.clock.pause();
          clockT = null;
          ctx.set({ sd: Number(p.sd) >= 999 ? 1 : Number(p.sd) + 1, st: '2' });
          ctx.announce(message());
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
        if (clockT === null) {
          clockT = 0;
          if (step() >= length()) goTo(1);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= SPEED[mode() as keyof typeof SPEED]) {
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
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        switch (mode()) {
          case 'prinzip':
            drawHybrid(v, r, hybridState());
            break;
          case 'warum':
            drawWhy(v, r, whyState());
            break;
          case 'ablauf':
            drawFlow(v, r, flowState());
            break;
          case 'zertifikat':
            drawCert(v, r, certState());
            break;
          case 'sicht':
            drawSee(v, r, seeState());
            break;
          case 'e2e':
            drawE2e(v, r, e2eState());
            break;
          case 'irrtum':
            drawMyths(v, r, Number(p.ir), veiled());
            break;
          default:
            drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        }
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
