import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { View } from './common';
import {
  APPS,
  appById,
  buildWrap,
  cleanText,
  compare,
  frame,
  HEADER_IDS,
  MAX_BYTES,
  MAX_TEXT,
  overhead,
  parseLosses,
  parsePlacement,
  placementText,
  runTcp,
  scoreSort,
  sortRound,
  lossText,
  useById,
  USES,
  type HeaderId,
  type SortSet,
  type Transport,
  type WrapStep,
} from './model';
import { PRESETS } from './presets';
import { boardMessage, drawBoard, type BoardState } from './scene-board';
import { compareMessage, drawCompare, summary, type CompareState } from './scene-compare';
import { drawOver, overMessage, type OverState } from './scene-over';
import { drawQuiz } from './scene-quiz';
import { drawTcp, tcpMessage, type TcpState } from './scene-tcp';
import { drawWrapView, partName, shownPart, wrapMessage, type WrapState } from './scene-wrap';
import { STRINGS } from './strings';
import { checkTask, makeTask, type LayerTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'packen' | 'schichten' | 'tcp' | 'vergleich' | 'overhead' | 'ueben';

/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = 2.4;

type Values = Record<string, unknown>;
const isWrap = (v: Values) => v.mode === 'packen' && v.vt !== 'zuordnen';
const isBoard = (v: Values) => v.mode === 'schichten' || (v.mode === 'packen' && v.vt === 'zuordnen');
/** Ansichten mit Schritten (vor, zurück, abspielen). */
const hasSteps = (v: Values) => isWrap(v) || v.mode === 'tcp';

/**
 * Protokolle und Schichtenmodell: Verpacken und Auspacken, Aufgaben der
 * Schichten, TCP als Zeitdiagramm, TCP gegen UDP, Overhead, Aufgaben.
 */
export default defineSimulation({
  id: 'schichtenmodell',
  animated: true,
  animatedIf: (v) => hasSteps(v),
  layout: { aspect: 1.45, aspectNarrow: 0.62, aspectPhone: 0.54 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'packen', label: L('Verpacken', 'Wrapping') },
        { value: 'schichten', label: L('Aufgaben der Schichten', 'Jobs of the layers') },
        { value: 'tcp', label: L('TCP', 'TCP') },
        { value: 'vergleich', label: L('TCP gegen UDP', 'TCP versus UDP') },
        { value: 'overhead', label: L('Overhead', 'Overhead') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'packen',
    },
    {
      key: 'vt',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'zeigen', label: L('Zusehen', 'Watch') },
        { value: 'zuordnen', label: L('Zuordnen', 'Sort') },
      ],
      default: 'zeigen',
      visibleIf: (v) => v.mode === 'packen',
    },
    {
      key: 'an',
      type: 'choice',
      label: L('Anwendung', 'Application'),
      options: APPS.map((a) => ({ value: a.id, label: a.name })),
      default: 'web',
      visibleIf: isWrap,
    },
    {
      key: 'te',
      type: 'text',
      label: L('Nachricht', 'Message'),
      default: '',
      maxLength: MAX_TEXT,
      placeholder: L('GET /kurs.html', 'GET /course.html'),
      help: L('Leer lassen für das Beispiel.', 'Leave empty for the example.'),
      visibleIf: isWrap,
    },
    { key: 'ro', type: 'number', label: L('Router auf dem Weg', 'Routers on the way'), min: 1, max: 2, step: 1, default: 1, visibleIf: isWrap },
    {
      key: 'sch',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'prot', label: L('Protokolle und Fragen', 'Protocols and questions') },
        { value: 'osi', label: L('OSI und TCP/IP', 'OSI and TCP/IP') },
      ],
      default: 'prot',
      visibleIf: (v) => v.mode === 'schichten',
    },
    { key: 'rn', type: 'number', label: L('Kartensatz Nr.', 'Card set no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => isBoard(v) && !(v.mode === 'schichten' && v.sch === 'osi') },
    { key: 'np', type: 'number', label: L('Datenpakete', 'Data packets'), min: 1, max: 4, step: 1, default: 3, visibleIf: (v) => v.mode === 'tcp' },
    {
      key: 'fn',
      type: 'choice',
      label: L('Ohne Bestätigung unterwegs', 'In flight without acknowledgement'),
      options: [
        { value: '1', label: L('1 Paket', '1 packet') },
        { value: '2', label: L('2 Pakete', '2 packets') },
        { value: '4', label: L('4 Pakete', '4 packets') },
      ],
      default: '4',
      visibleIf: (v) => v.mode === 'tcp',
    },
    { key: 'au', type: 'choice', label: L('Anwendung', 'Application'), options: USES.map((u) => ({ value: u.id, label: u.name })), default: 'anruf', visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'pv', type: 'number', label: L('Verlust in Prozent', 'Loss in percent'), min: 0, max: 40, step: 5, default: 20, visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'sw', type: 'number', label: L('Startwert der Verluste', 'Seed of the losses'), min: 1, max: 99, step: 1, default: 8, visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'wa', type: 'text', label: L('Deine Wahl', 'Your choice'), default: '', maxLength: 3, control: false },
    { key: 'nl', type: 'number', label: L('Nutzdaten in Byte', 'Payload in bytes'), min: 1, max: MAX_BYTES, step: 1, default: 100, visibleIf: (v) => v.mode === 'overhead' },
    {
      key: 'tr',
      type: 'choice',
      label: L('Transport', 'Transport'),
      options: [
        { value: 'tcp', label: L('TCP', 'TCP') },
        { value: 'udp', label: L('UDP', 'UDP') },
      ],
      default: 'tcp',
      visibleIf: (v) => v.mode === 'overhead',
    },
    { key: 'vl', type: 'text', label: L('Verlorene Sendungen', 'Lost transmissions'), default: '', maxLength: 40, control: false },
    { key: 'zu', type: 'text', label: L('Zuordnung', 'Placement'), default: '', maxLength: 8, control: false },
    { key: 'si', type: 'text', label: L('Gewählte Karte', 'Selected card'), default: '', maxLength: 1, control: false },
    { key: 'kp', type: 'text', label: L('Gewählter Kopf', 'Selected header'), default: '', maxLength: 1, control: false },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '', maxLength: 2, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'arrive', label: L('Alles kommt an', 'Everything arrives'), visibleIf: (v) => v.mode === 'tcp' && v.vl !== '' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => isBoard(v) || v.mode === 'ueben' },
    { id: 'clear', label: L('Karten zurücklegen', 'Put cards back'), visibleIf: isBoard },
    { id: 'round', label: L('Neue Karten', 'New cards'), visibleIf: (v) => isBoard(v) && !(v.mode === 'schichten' && v.sch === 'osi') },
    { id: 'seed', label: L('Neue Verlustfolge', 'New loss pattern'), visibleIf: (v) => v.mode === 'vergleich' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    isBoard(v)
      ? L('Karte antippen, dann die Schicht antippen. Danach „Prüfen“.', 'Tap a card, then tap the layer. Then “Check”.')
      : v.mode === 'packen'
        ? L('Mit „Nächster Schritt“ weitergehen. Jeden Teil des Rahmens kannst du antippen.', 'Go on with “Next step”. You can tap every part of the frame.')
        : v.mode === 'tcp'
          ? L('Zeile antippen: Diese Sendung geht verloren. Noch einmal antippen: Sie kommt an.', 'Tap a row: this transmission is lost. Tap again: it arrives.')
          : v.mode === 'vergleich'
            ? L('Anwendung wählen, Ergebnisse vergleichen, dann TCP oder UDP antippen.', 'Choose an application, compare the results, then tap TCP or UDP.')
            : v.mode === 'overhead'
              ? L('Datenmenge ändern und beobachten, wie viel Platz die Köpfe brauchen.', 'Change the data amount and watch how much room the headers need.')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Angaben', 'Details') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 520);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars).replace(/(\d) (ms|B)(?![\wäöü])/g, '$1\u00a0$2');
    const tv = { tr, lang: ctx.lang, fmt: ctx.fmt, th: ctx.theme };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit seit dem letzten Schritt beim Abspielen; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;
    let boardChecked = false;
    /** Verdeckt: „Weiter“ oder Abspielen wurde versucht und ist gesperrt. */
    let blocked = false;

    // Üben
    let task: LayerTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');

    /* ---------------- Abgeleitet ---------------- */
    const app = () => appById(String(p.an));
    const wrapSteps = (): WrapStep[] => buildWrap(app(), cleanText(String(p.te), app(), ctx.lang), Number(p.ro));
    const run = () => {
      const lost = parseLosses(String(p.vl));
      return runTcp(Number(p.np), Number(p.fn), (m) => lost.has(m.key));
    };
    const length = (): number => (p.mode === 'tcp' ? run().events.length : wrapSteps().length);
    /** Schritt als Zahl; beim TCP-Diagramm heißt 0 „alles“. */
    const step = (): number => {
      const min = p.mode === 'tcp' ? 0 : 1;
      const n = /^\d+$/.test(String(p.st)) ? Number(p.st) : min;
      return Math.max(min, Math.min(length(), n));
    };
    const wrapState = (): WrapState => {
      const kp = String(p.kp) as HeaderId;
      return { steps: wrapSteps(), step: step(), routers: Number(p.ro), part: HEADER_IDS.includes(kp) ? kp : '', hidden: veiled(), blocked };
    };
    const tcpState = (): TcpState => ({ run: run(), count: Number(p.np), step: step(), hidden: veiled() });
    const sortSet = (): SortSet => (p.mode === 'packen' ? 'feld' : (p.sch as SortSet));
    const boardState = (): BoardState => {
      const set = sortSet();
      const items = sortRound(set, Number(p.rn));
      const si = /^\d$/.test(String(p.si)) ? Number(p.si) : -1;
      return { set, items, placement: parsePlacement(String(p.zu), items.length), selected: si < items.length ? si : -1, checked: boardChecked, hidden: veiled(), round: Number(p.rn) };
    };
    const compareState = (): CompareState => {
      const use = useById(String(p.au));
      const wa = String(p.wa);
      return { use, result: compare(use, Number(p.sw), Number(p.pv)), percent: Number(p.pv), seed: Number(p.sw), choice: wa === 'tcp' || wa === 'udp' ? wa : '', hidden: veiled() };
    };
    const overState = (): OverState => ({ bytes: Number(p.nl), transport: p.tr as Transport, hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      if (isBoard(p)) return boardMessage(tv, boardState()).text;
      switch (mode()) {
        case 'packen':
          return wrapMessage(tv, wrapState());
        case 'tcp':
          return tcpMessage(tv, tcpState()).text;
        case 'vergleich':
          return compareMessage(tv, compareState()).text;
        case 'overhead':
          return overMessage(tv, overState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }
    function goTo(k: number): void {
      const min = p.mode === 'tcp' ? 0 : 1;
      const next = Math.max(min, Math.min(length(), k));
      // Verdeckt nicht weiter: Jeder Schritt zeigt mehr von der Lösung
      if (p.mode === 'packen' && veiled() && next > step()) {
        blocked = true;
        ctx.announce(message());
        return;
      }
      if (String(p.st) !== String(next)) ctx.set({ st: String(next), ...(p.mode === 'packen' ? { kp: '' } : {}) });
      ctx.announce(next > 0 ? `${tr('stepOf', { i: next, n: length() })}: ${message()}` : message());
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const rest = id.slice(id.indexOf('-') + 1);
      blocked = false;
      if (id.startsWith('part-')) ctx.set({ kp: rest });
      else if (id.startsWith('msg-')) {
        const lost = parseLosses(String(p.vl));
        if (!lost.delete(rest)) lost.add(rest);
        // Danach den ganzen Ablauf zeigen, damit die Folge sichtbar ist
        ctx.set({ vl: lossText(parseLosses(lossText(lost))), st: '0' });
      } else if (id.startsWith('card-')) {
        ctx.set({ si: String(p.si) === rest ? '' : rest });
      } else if (id.startsWith('band-')) {
        const s = boardState();
        if (s.selected < 0) return;
        const placement = [...s.placement];
        placement[s.selected] = Number(rest) + 1;
        boardChecked = false;
        ctx.set({ zu: placementText(placement), si: '' });
      } else if (id.startsWith('wa-')) ctx.set({ wa: rest });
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

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = qVerdict === 'ok';
      qVerdict = res;
      if (veiled() || res === 'invalid') {
        ctx.announce(tr(veiled() ? 'qHidden' : 'qInvalid'));
        return;
      }
      if (solved) return;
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
    /** Zusatzangaben und Ergebnis je Ansicht. */
    function details(): { key: string | null; res: string | null } {
      if (isBoard(p)) {
        const s = boardState();
        const { right, placed } = scoreSort(s.items, s.placement);
        return { key: `${placed} / ${s.items.length}`, res: boardChecked ? tr('bScore', { k: right, n: s.items.length }) : null };
      }
      switch (mode()) {
        case 'packen': {
          const s = wrapState();
          const pkt = s.steps[s.step - 1]!.packet;
          const bytes = new TextEncoder().encode(pkt.text).length;
          return { key: partName(tv, shownPart(s), pkt), res: `${frame(bytes, pkt.app.transport).total}\u00a0B` };
        }
        case 'tcp': {
          const s = tcpState();
          return { key: tr('stepShort', { i: s.step || s.run.events.length, n: s.run.events.length }), res: `${s.run.end}\u00a0ms, ${tr('cAgain', { k: s.run.retransmits })}` };
        }
        case 'vergleich': {
          const s = compareState();
          const line = (name: string, r: typeof s.result.tcp, late: number[]) => `${name}: ${summary(tv, r, late, s.use.count, s.use.deadline !== null)}`;
          return { key: s.use.name[ctx.lang], res: `${line('TCP', s.result.tcp, s.result.lateTcp)} | ${line('UDP', s.result.udp, s.result.lateUdp)}` };
        }
        case 'overhead': {
          const s = overState();
          const o = overhead(s.bytes, s.transport);
          return { key: `${ctx.fmt.num(o.data)}\u00a0B`, res: `${ctx.fmt.num(o.total)}\u00a0B · ${ctx.fmt.num(Math.round(o.share * 1000) / 10)}${ctx.lang === 'en' ? '%' : '\u00a0%'}` };
        }
        default:
          return { key: null, res: null };
      }
    }
    function refresh(): void {
      const names: Record<Mode, string> = { packen: 'canvasWrap', schichten: 'canvasBoard', tcp: 'canvasTcp', vergleich: 'canvasCompare', overhead: 'canvasOver', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(isBoard(p) ? 'canvasBoard' : names[mode()]));
      const d = details();
      ctx.readout('info', mode() === 'packen' && !isBoard(p) ? `${tr('stepOf', { i: step(), n: length() })}: ${message()}` : message());
      ctx.readout('key', d.key);
      ctx.readout('res', d.res);
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        blocked = false;
        const flow = ['mode', 'vt', 'an', 'te', 'ro', 'np', 'fn'];
        // Andere Ansicht oder anderer Fall: Der Ablauf beginnt von vorn
        if (source === 'input' && any(...flow)) ctx.set({ st: '', kp: '' });
        if (source === 'input' && any('mode', 'np', 'fn')) ctx.set({ vl: '' });
        if (source === 'input' && any('mode', 'vt', 'sch', 'rn')) ctx.set({ zu: '', si: '' });
        if (source === 'input' && any('au')) ctx.set({ wa: '' });
        if (fresh || any(...flow)) {
          ctx.clock.pause();
          clockT = null;
        }
        if (fresh || any('mode', 'vt', 'sch', 'rn')) boardChecked = false;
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
          const k = step();
          const end = length();
          // Vom Ende aus (und vom ganzen Diagramm aus) beginnt „Nächster Schritt“ vorn
          if (id === 'first') goTo(1);
          else if (id === 'last') goTo(p.mode === 'tcp' ? 0 : end);
          else if (id === 'prev') goTo(p.mode === 'tcp' && k === 0 ? end - 1 : Math.max(1, k - 1));
          else goTo(k >= end || (p.mode === 'tcp' && k === 0) ? 1 : k + 1);
        } else if (id === 'arrive') {
          ctx.set({ vl: '', st: '0' });
          ctx.announce(message());
        } else if (id === 'check') {
          if (mode() === 'ueben') runCheck();
          else {
            boardChecked = !veiled();
            ctx.set({ si: '' });
            ctx.announce(message());
          }
        } else if (id === 'clear') {
          boardChecked = false;
          ctx.set({ zu: '', si: '' });
          ctx.announce(message());
        } else if (id === 'round') {
          boardChecked = false;
          ctx.set({ rn: Number(p.rn) >= 99 ? 1 : Number(p.rn) + 1, zu: '', si: '' });
          return;
        } else if (id === 'seed') {
          ctx.set({ sw: Number(p.sw) >= 99 ? 1 : Number(p.sw) + 1 });
          ctx.announce(message());
        } else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!hasSteps(p) || veiled()) {
          ctx.clock.pause();
          if (hasSteps(p)) {
            blocked = true;
            ctx.announce(message());
            refresh();
          }
          return;
        }
        const tcp = p.mode === 'tcp';
        if (clockT === null) {
          clockT = 0;
          if (step() >= length() || (tcp && step() === 0)) goTo(1);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= STEP_TIME) {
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
        blocked = false;
        if (hasSteps(p)) goTo(1);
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
        if (isBoard(p)) drawBoard(v, r, boardState());
        else {
          const m = mode();
          if (m === 'packen') drawWrapView(v, r, wrapState());
          else if (m === 'tcp') drawTcp(v, r, tcpState());
          else if (m === 'vergleich') drawCompare(v, r, compareState());
          else if (m === 'overhead') drawOver(v, r, overState());
          else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score, hidden: veiled() });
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
