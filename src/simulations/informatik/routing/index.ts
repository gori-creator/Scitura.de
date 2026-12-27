import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { longestMatch } from '../../../sim-core/info';
import type { View } from './common';
import {
  arrived,
  BUILD,
  cutCode,
  cycleOwn,
  HEADER_BYTES,
  nameOf,
  ownCode,
  parseCut,
  parseOwn,
  pathCode,
  PREFIX_TABLE,
  readPath,
  routeBetween,
  ROUTERS,
  SAMPLE_IP,
  SAMPLE_TEXT,
  scoreOwn,
  splitMessage,
  type BuildCase,
  type LineCode,
  type NodeId,
  type RouterId,
  type WayId,
} from './model';
import { PRESETS } from './presets';
import { buildMessage, buildReason, buildSteps, drawBuild, type BuildState } from './scene-build';
import { cutList, cutMessage, drawCut, routeText, type CutState } from './scene-cut';
import { drawPackets, packetData, packetMessage, packetSteps, type PacketState } from './scene-packets';
import { drawPrefix, prefixMessage, type PrefixState } from './scene-prefix';
import { drawQuiz } from './scene-quiz';
import { drawFill, drawRead, fillMessage, readMessage, type FillState, type ReadState } from './scene-table';
import { STRINGS } from './strings';
import { checkTask, makeTask, type RouteTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'pakete' | 'leitung' | 'tabelle' | 'aufbau' | 'praefix' | 'ueben';

/** Sekunden je Schritt beim Abspielen und davon die Dauer der Bewegung. */
const STEP_TIME = 3;
const MOVE = 1.4;

type Values = Record<string, unknown>;
const isFill = (v: Values) => v.mode === 'tabelle' && v.tt === 'ausfuellen';
const isRead = (v: Values) => v.mode === 'tabelle' && v.tt !== 'ausfuellen';
/** Ansichten mit Schritten (vor, zurück, abspielen). */
const hasSteps = (v: Values) => v.mode === 'pakete' || v.mode === 'aufbau';

/**
 * Datenpakete und Routing: Nachricht in Paketen, gekappte Leitungen,
 * Routingtabellen lesen und ausfüllen, Austausch zwischen Nachbarn, längstes
 * Präfix, Aufgaben.
 */
export default defineSimulation({
  id: 'routing',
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
        { value: 'pakete', label: L('Nachricht in Paketen', 'Message in packets') },
        { value: 'leitung', label: L('Leitung kappen', 'Cut a line') },
        { value: 'tabelle', label: L('Routingtabellen', 'Routing tables') },
        { value: 'aufbau', label: L('Tabellen aufbauen', 'Build the tables') },
        { value: 'praefix', label: L('Adresse und Tabelle', 'Address and table') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'pakete',
    },
    {
      key: 'te',
      type: 'text',
      label: L('Nachricht', 'Message'),
      default: '',
      maxLength: 27,
      placeholder: SAMPLE_TEXT,
      help: L('Leer lassen für das Beispiel.', 'Leave empty for the example.'),
      visibleIf: (v) => v.mode === 'pakete',
    },
    { key: 'gr', type: 'number', label: L('Zeichen je Paket', 'Characters per packet'), min: 3, max: 9, step: 1, default: 3, visibleIf: (v) => v.mode === 'pakete' },
    {
      key: 'wg',
      type: 'choice',
      label: L('Wege', 'Routes'),
      options: [
        { value: 'ein', label: L('alle denselben Weg', 'all the same route') },
        { value: 'viele', label: L('verschiedene Wege', 'different routes') },
      ],
      default: 'ein',
      visibleIf: (v) => v.mode === 'pakete',
    },
    { key: 've', type: 'number', label: L('Paket geht verloren (0 = keins)', 'Packet gets lost (0 = none)'), min: 0, max: 9, step: 1, default: 0, visibleIf: (v) => v.mode === 'pakete' },
    {
      key: 'tt',
      type: 'choice',
      label: L('Teil', 'Part'),
      options: [
        { value: 'lesen', label: L('Lesen', 'Read') },
        { value: 'ausfuellen', label: L('Ausfüllen', 'Fill in') },
      ],
      default: 'lesen',
      visibleIf: (v) => v.mode === 'tabelle',
    },
    {
      key: 'zi',
      type: 'choice',
      label: L('Ziel', 'Destination'),
      options: [
        { value: 'b', label: L('Rechner B', 'Computer B') },
        { value: 'c', label: L('Rechner C', 'Computer C') },
      ],
      default: 'b',
      visibleIf: (v) => v.mode === 'leitung' || v.mode === 'tabelle',
    },
    { key: 'ka', type: 'text', label: L('Gekappte Leitungen', 'Cut lines'), default: '', maxLength: 9, control: false },
    { key: 'pf', type: 'text', label: L('Bisheriger Weg', 'Route so far'), default: '', maxLength: 8, control: false },
    { key: 'et', type: 'text', label: L('Eigene Tabellen', 'Own tables'), default: '', maxLength: 6, control: false },
    {
      key: 'bf',
      type: 'choice',
      label: L('Was ist passiert?', 'What has happened?'),
      options: [
        { value: 'start', label: L('Netz neu gestartet', 'network just started') },
        { value: 'ausfall', label: L('Leitung R4–R5 fällt aus', 'line R4–R5 fails') },
        { value: 'zaehlen', label: L('Zählen bis unendlich', 'counting to infinity') },
      ],
      default: 'start',
      visibleIf: (v) => v.mode === 'aufbau',
    },
    {
      key: 'zr',
      type: 'choice',
      label: L('Rechnung zeigen für das Ziel', 'Show the calculation for the destination'),
      options: ROUTERS.map((r) => ({ value: r, label: L(r.toUpperCase(), r.toUpperCase()) })),
      default: 'r6',
      visibleIf: (v) => v.mode === 'aufbau' && v.bf !== 'zaehlen',
    },
    { key: 'ro', type: 'text', label: L('Gewählter Router', 'Selected router'), default: '1', maxLength: 1, control: false },
    {
      key: 'ip',
      type: 'text',
      label: L('Zieladresse (IPv4)', 'Destination address (IPv4)'),
      default: '',
      maxLength: 15,
      placeholder: L(SAMPLE_IP, SAMPLE_IP),
      help: L('Leer lassen für das Beispiel.', 'Leave empty for the example.'),
      visibleIf: (v) => v.mode === 'praefix',
    },
    { key: 'ze', type: 'text', label: L('Gewählte Zeile', 'Selected row'), default: '1', maxLength: 1, control: false },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '1', maxLength: 2, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'test', label: L('Testen', 'Test'), primary: true, visibleIf: isFill },
    { id: 'clear', label: L('Tabellen leeren', 'Clear the tables'), visibleIf: isFill },
    { id: 'restart', label: L('Paket zurück zu R1', 'Packet back to R1'), visibleIf: isRead },
    { id: 'repair', label: L('Alle Leitungen reparieren', 'Repair all lines'), visibleIf: (v) => (v.mode === 'leitung' || v.mode === 'tabelle') && v.ka !== '' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'leitung'
      ? L('Zahl auf einer Leitung antippen: Sie ist gekappt. Noch einmal antippen repariert sie.', 'Tap the number on a line: it is cut. Tap it again to repair it.')
      : isFill(v)
        ? L('Router antippen, bis der Pfeil stimmt. Dann „Testen“.', 'Tap a router until its arrow is right. Then “Test”.')
        : v.mode === 'tabelle'
          ? L('Tabelle lesen und die nächste Station im Plan antippen.', 'Read the table and tap the next station on the map.')
          : v.mode === 'aufbau'
            ? L('Router antippen, um seine Rechnung zu sehen. „Nächster Schritt“ startet die nächste Runde.', 'Tap a router to see its calculation. “Next step” starts the next round.')
            : v.mode === 'praefix'
              ? L('Zeile antippen und die Bits vergleichen. Eigene Adresse eingeben.', 'Tap a row and compare the bits. Enter an address of your own.')
              : v.mode === 'ueben'
                ? L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.')
                : L('Mit „Nächster Schritt“ weitergehen oder abspielen. Dann verschiedene Wege wählen.', 'Go on with “Next step” or press play. Then choose different routes.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Angaben', 'Details') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) =>
      ctx
        .t(key)
        .replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m))
        .replace(/(\d) (ms|Byte|bytes|Bit|bits)(?![\wäöü])/g, '$1\u00a0$2');
    const tv = { tr, lang: ctx.lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit im laufenden Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;
    /** Zuletzt falsch getippte Station beim Lesen. */
    let wrong: NodeId | null = null;
    let tested = false;

    // Üben
    let task: RouteTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    /** Nachricht ohne Rand-Leerzeichen; leer gilt das Beispiel. */
    const messageText = () => String(p.te).trim() || SAMPLE_TEXT[ctx.lang];
    const cut = () => parseCut(String(p.ka));
    const target = () => p.zi as 'b' | 'c';
    const packets = (step = 1): PacketState => ({ message: messageText(), size: Number(p.gr), way: p.wg as WayId, lost: Number(p.ve), step, move: null, hidden: veiled() });
    const length = (): number => (p.mode === 'pakete' ? packetSteps(packets()) : buildSteps(p.bf as BuildCase));
    const step = (): number => Math.max(1, Math.min(length(), /^\d+$/.test(String(p.st)) ? Number(p.st) : 1));
    const move = () => (clockT !== null && clockT < MOVE && !prefersReducedMotion() ? clockT / MOVE : null);
    const packetState = (): PacketState => ({ ...packets(step()), move: move() });
    const cutState = (): CutState => ({ target: target(), cut: cut(), hidden: veiled() });
    const readState = (): ReadState => ({ target: target(), cut: cut(), code: String(p.pf), wrong });
    const fillState = (): FillState => ({ target: target(), cut: cut(), own: parseOwn(String(p.et)), tested });
    const buildState = (): BuildState => {
      const chain = p.bf === 'zaehlen';
      const r = `r${p.ro}`;
      const ids: readonly string[] = chain ? ['r1', 'r2', 'r3'] : ROUTERS;
      return { kind: p.bf as BuildCase, step: step(), move: move(), router: (ids.includes(r) ? r : 'r1') as RouterId, target: chain ? 'r1' : (p.zr as RouterId), hidden: veiled() };
    };
    const ipText = () => String(p.ip).trim() || SAMPLE_IP;
    const prefixState = (): PrefixState => ({ ip: ipText(), row: /^[1-5]$/.test(String(p.ze)) ? Number(p.ze) - 1 : 0, hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'pakete':
          return packetMessage(tv, packetState()).text;
        case 'leitung':
          return cutMessage(tv, cutState()).text;
        case 'tabelle':
          return isFill(p) ? fillMessage(tv, fillState()).text : readMessage(tv, readState()).text;
        case 'aufbau':
          return buildMessage(tv, buildState()).text;
        case 'praefix':
          return prefixMessage(tv, prefixState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }
    function goTo(k: number): void {
      const next = Math.max(1, Math.min(length(), k));
      if (String(p.st) !== String(next)) ctx.set({ st: String(next) });
      ctx.announce(veiled() ? message() : `${tr('stepOf', { i: next, n: length() })}: ${message()}`);
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const rest = id.slice(id.indexOf('-') + 1);
      if (id.startsWith('line-')) {
        const c = cut();
        const code = rest as LineCode;
        if (!c.delete(code)) c.add(code);
        ctx.set({ ka: cutCode(c) });
      } else if (id.startsWith('router-')) {
        if (mode() === 'aufbau') ctx.set({ ro: rest[1]! });
        else if (isFill(p)) {
          tested = false;
          ctx.set({ et: ownCode(cycleOwn(parseOwn(String(p.et)), rest as RouterId)) });
        } else {
          const path = readPath(String(p.pf), target(), cut());
          const next = [...path, rest as NodeId];
          const ok = readPath(pathCode(next), target(), cut()).length === next.length;
          wrong = ok ? null : (rest as NodeId);
          if (ok) ctx.set({ pf: pathCode(next) });
        }
      } else if (id.startsWith('row-')) ctx.set({ ze: String(Number(rest) + 1) });
      else if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        refresh();
        return;
      }
      ctx.announce(mode() === 'aufbau' ? buildReason(tv, buildState()) : message());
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
    /** Zusatzangaben und Ergebnis je Ansicht. */
    function details(): { key: string | null; res: string | null } {
      switch (mode()) {
        case 'pakete': {
          const s = packetState();
          const { parts, events } = packetData(s);
          const bytes = parts.reduce((n, x) => n + [...x].length, 0) + parts.length * HEADER_BYTES;
          return { key: s.hidden ? null : tr(parts.length === 1 ? 'pInfoOne' : 'pInfo', { n: parts.length, b: bytes }), res: tr('pOrder', { l: arrived(events).join(', ') }) };
        }
        case 'leitung': {
          const s = cutState();
          const r = routeBetween('a', s.target, s.cut);
          return { key: s.cut.size ? tr('cutNow', { l: cutList(s.cut) }) : tr('cKeyNone'), res: r ? tr('cRes', { p: routeText(r.path), t: r.ms }) : tr('cResNone') };
        }
        case 'tabelle': {
          const s = cut();
          const key = s.size ? tr('cutNow', { l: cutList(s) }) : tr('cKeyNone');
          if (!isFill(p)) return { key, res: null };
          const f = fillState();
          const { reach, best } = scoreOwn(f.own, f.target, f.cut);
          return { key, res: tested ? tr('fRes', { k: reach, b: best }) : null };
        }
        case 'aufbau': {
          const s = buildState();
          return { key: s.hidden ? null : buildReason(tv, s), res: tr('bRes', { n: BUILD[s.kind].length - 1 }) };
        }
        case 'praefix': {
          const i = longestMatch(
            ipText(),
            PREFIX_TABLE.map((x) => x.net),
          );
          return { key: `${tr('xGoal')}: ${ipText()}`, res: i < 0 ? null : tr('xRes', { p: PREFIX_TABLE[i]!.net, n: PREFIX_TABLE[i]!.next }) };
        }
        default:
          return { key: null, res: null };
      }
    }
    function refresh(): void {
      const names: Record<Mode, string> = { pakete: 'canvasPackets', leitung: 'canvasCut', tabelle: isFill(p) ? 'canvasFill' : 'canvasRead', aufbau: 'canvasBuild', praefix: 'canvasPrefix', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(names[mode()]));
      const d = details();
      ctx.readout('info', message());
      ctx.readout('key', d.key);
      ctx.readout('res', d.res);
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        const flow = ['mode', 'te', 'gr', 'wg', 've', 'bf'];
        // Andere Ansicht oder anderer Fall: Der Ablauf beginnt von vorn
        if (source === 'input' && any(...flow)) ctx.set({ st: '1' });
        if (source === 'input' && any('mode', 'zi', 'tt')) ctx.set({ pf: '' });
        if (fresh || any(...flow)) {
          ctx.clock.pause();
          clockT = null;
        }
        if (fresh || any('mode', 'zi', 'tt', 'ka', 'et', 'pf')) {
          wrong = null;
          tested = false;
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
        } else if (id === 'repair') {
          ctx.set({ ka: '', pf: '' });
          ctx.announce(message());
        } else if (id === 'restart') {
          wrong = null;
          ctx.set({ pf: '' });
          ctx.announce(message());
        } else if (id === 'clear') {
          tested = false;
          ctx.set({ et: '' });
          ctx.announce(message());
        } else if (id === 'test') {
          tested = true;
          ctx.announce(message());
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!hasSteps(p) || veiled()) {
          ctx.clock.pause();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= length()) goTo(1);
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
        if (m === 'pakete') drawPackets(v, r, packetState());
        else if (m === 'leitung') drawCut(v, r, cutState());
        else if (m === 'tabelle') {
          if (isFill(p)) drawFill(v, r, fillState());
          else drawRead(v, r, readState());
        } else if (m === 'aufbau') drawBuild(v, r, buildState());
        else if (m === 'praefix') drawPrefix(v, r, prefixState());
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
