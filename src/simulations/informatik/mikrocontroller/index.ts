import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { BlockEditor, decodeSource, encodeSource, fill, printProgram, type PaletteItem } from '../../../sim-core/info';
import { lit, TICKS } from './board';
import type { Lang, View } from './common';
import { LEVELS, levelById } from './levels';
import { CATEGORIES, categoryOf, fieldOptions, hintOf, paletteFor } from './palette';
import { PRESETS } from './presets';
import { controlMessage, controlView, drawControl } from './scene-control';
import { drawIot, iotMessage, iotView, lifetime } from './scene-iot';
import { drawLog, logMessage, logView } from './scene-log';
import { drawProgram, programMessage, programView, type ProgramView } from './scene-program';
import { drawPulse, percent, pulseMessage, pulseView } from './scene-pulse';
import { drawQuiz } from './scene-quiz';
import { drawSensor, sensorMessage, sensorView } from './scene-sensor';
import { CURVE, CURVES, FREQS, INTERVALS, SENSOR, SENSORS } from './signals';
import { SENDS } from './iot';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['programm', 'pulse', 'sensor', 'messen', 'regeln', 'iot', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, def: number, visibleIf: (v: Values) => boolean, more: { step?: number; unit?: string } = {}) => ({
  key,
  type: 'number' as const,
  label,
  min,
  max,
  step: 1,
  default: def,
  visibleIf,
  ...more,
});
/** Zeitpunkte je Sekunde beim Abspielen. */
const SPEED = 2.5;

/**
 * Mikrocontroller: ein virtuelles Board mit Blöcken programmieren, dazu Pulse,
 * Messwerte als Zahlen, Messreihen, Steuern und Regeln und das Internet der Dinge.
 */
export default defineSimulation({
  id: 'mikrocontroller',
  animated: true,
  animatedIf: (v) => v.mode === 'programm',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.46 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'programm', label: L('Programmieren', 'Programming') },
        { value: 'pulse', label: L('LED dimmen', 'Dimming an LED') },
        { value: 'sensor', label: L('Messwert als Zahl', 'Reading as a number') },
        { value: 'messen', label: L('Messreihe', 'Series of readings') },
        { value: 'regeln', label: L('Steuern und Regeln', 'Open and closed loop') },
        { value: 'iot', label: L('Internet der Dinge', 'Internet of Things') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'programm',
    },
    // Programmieren
    { key: 'lv', type: 'choice', label: L('Auftrag', 'Job'), options: LEVELS.map((l) => ({ value: l.id, label: L(`${l.no}. ${l.title.de}`, `${l.no}. ${l.title.en}`) })), default: 'herz', display: 'menu', visibleIf: is('programm') },
    {
      key: 'ed',
      type: 'choice',
      label: L('Programm als', 'Program as'),
      options: [
        { value: 'blocks', label: L('Blöcke', 'Blocks') },
        { value: 'text', label: L('Text', 'Text') },
      ],
      default: 'blocks',
      help: L('Beides ist dasselbe Programm. Eine Änderung gilt für beide.', 'Both are the same program. A change applies to both.'),
      visibleIf: is('programm'),
    },
    num('pt', L('Zeitpunkt', 'Moment'), 0, TICKS - 1, 0, is('programm')),
    num('pd', L('Tag', 'Day'), 1, 2, 1, (v) => v.mode === 'programm' && levelById(String(v.lv)).envs.length > 1),
    { key: 'prg', type: 'text', label: L('Programm', 'Program'), default: '', maxLength: 4000, control: false },
    // LED dimmen
    num('ad', L('Anteil „an“', 'Share of “on”'), 0, 100, 30, is('pulse'), { step: 5, unit: '%' }),
    { key: 'af', type: 'choice', label: L('Pulse je Sekunde', 'Pulses per second'), options: FREQS.map((f) => ({ value: String(f), label: L(String(f), String(f)) })), default: '100', visibleIf: is('pulse') },
    // Messwert als Zahl
    { key: 'ss', type: 'choice', label: L('Sensor', 'Sensor'), options: SENSORS.map((s) => ({ value: s, label: SENSOR[s].name })), default: 'licht', visibleIf: is('sensor') },
    num('sx', L('Messgröße (0 = kleinster, 100 = größter Wert)', 'Quantity (0 = lowest, 100 = highest value)'), 0, 100, 40, is('sensor')),
    num('sb', L('Bits', 'Bits'), 1, 10, 3, is('sensor')),
    // Messreihe
    { key: 'mc', type: 'choice', label: L('Ort', 'Place'), options: CURVES.map((c) => ({ value: c, label: CURVE[c].name })), default: 'zimmer', visibleIf: is('messen') },
    { key: 'me', type: 'choice', label: L('Messen alle … Minuten', 'Reading every … minutes'), options: INTERVALS.map((n) => ({ value: String(n), label: L(String(n), String(n)) })), default: '30', visibleIf: is('messen') },
    num('ml', L('Schwelle', 'Threshold'), 0, 30, 22, is('messen'), { unit: '°C' }),
    num('mi', L('Messwert Nr.', 'Reading no.'), 1, 73, 1, is('messen')),
    { key: 'mw', type: 'boolean', label: L('Wirklichen Verlauf zeigen', 'Show the real course'), default: false, visibleIf: is('messen') },
    // Steuern und Regeln
    {
      key: 'rm',
      type: 'choice',
      label: L('Verfahren', 'Method'),
      options: [
        { value: 'steuern', label: L('Steuern (Uhr)', 'Open loop (clock)') },
        { value: 'regeln', label: L('Regeln (Temperatur)', 'Closed loop (temperature)') },
      ],
      default: 'regeln',
      visibleIf: is('regeln'),
    },
    num('rt', L('Sollwert', 'Target value'), 16, 24, 20, (v) => v.mode === 'regeln' && v.rm !== 'steuern', { unit: '°C' }),
    num('rg', L('Abstand der Schwellen', 'Gap between thresholds'), 0, 4, 1, (v) => v.mode === 'regeln' && v.rm !== 'steuern', { step: 0.5, unit: '°C' }),
    num('rs', L('Heizung an je 10 Minuten', 'Heating on per 10 minutes'), 0, 10, 6, (v) => v.mode === 'regeln' && v.rm === 'steuern', { unit: 'min' }),
    num('ro', L('Außentemperatur', 'Outside temperature'), -10, 15, 5, is('regeln'), { unit: '°C' }),
    { key: 'rw', type: 'boolean', label: L('Fenster 20 Minuten öffnen', 'Open the window for 20 minutes'), default: false, visibleIf: is('regeln') },
    // Internet der Dinge
    {
      key: 'iw',
      type: 'choice',
      label: L('Wer entscheidet?', 'Who decides?'),
      options: [
        { value: 'server', label: L('Server im Internet', 'Server on the internet') },
        { value: 'lokal', label: L('Das Gerät selbst', 'The device itself') },
      ],
      default: 'server',
      visibleIf: is('iot'),
    },
    {
      key: 'ie',
      type: 'choice',
      label: L('Senden alle … Minuten', 'Sending every … minutes'),
      options: SENDS.map((n) => ({ value: String(n), label: L(String(n), String(n)) })),
      default: '15',
      visibleIf: (v) => v.mode === 'iot' && v.iw !== 'lokal',
    },
    {
      key: 'il',
      type: 'choice',
      label: L('Internet', 'Internet'),
      options: [
        { value: 'ok', label: L('verbunden', 'connected') },
        { value: 'aus', label: L('ausgefallen', 'down') },
      ],
      default: 'ok',
      visibleIf: is('iot'),
    },
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, 999, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'starter', label: L('Startprogramm', 'Starter program'), visibleIf: is('programm') },
    { id: 'solution', label: L('Musterlösung', 'Sample solution'), visibleIf: (v) => v.mode === 'programm' && v.lv !== 'frei' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      programm: L('Tippe Blöcke an oder ziehe sie. ▶ spielt die Zeit ab, in der Zeitleiste kannst du springen.', 'Tap or drag blocks. ▶ plays the time, you can jump in the timeline.'),
      pulse: L('Verändere den Anteil und die Zahl der Pulse.', 'Change the share and the number of pulses.'),
      sensor: L('Wähle Bits und tippe ins Diagramm.', 'Choose bits and tap the diagram.'),
      messen: L('Miss öfter oder seltener und tippe einen Messwert an.', 'Measure more or less often and tap a reading.'),
      regeln: L('Öffne das Fenster und vergleiche Uhr und Temperatur.', 'Open the window and compare clock and temperature.'),
      iot: L('Lass das Internet ausfallen: Wer kann noch entscheiden?', 'Let the internet fail: who can still decide?'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.programm;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Idee', 'Idea') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT = 0;
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const narrow = () => surface.width < 560;
    const source = () => (p.prg ? decodeSource(String(p.prg)) : levelById(String(p.lv)).starter);
    // Das Programm läuft nur neu, wenn sich Auftrag oder Text ändern
    let cached: { key: string; view: ProgramView } | null = null;
    function program() {
      const key = `${String(p.lv)}|${source()}`;
      if (cached?.key !== key) {
        cached = { key, view: programView(String(p.lv), source(), 1, 0) };
        const body = cached.view.program?.body;
        if (body) editor.setBody(body);
        palette.splice(0, palette.length, ...paletteFor(cached.view.level.palette, body ?? []));
        // Nur Gruppen mit Blöcken anbieten
        categories.splice(0, categories.length, ...CATEGORIES.filter((c) => palette.some((i) => i.category === c.id)));
      }
      const { view } = cached;
      return { ...view, day: Math.min(view.level.envs.length, Number(p.pd)) - 1, t: Number(p.pt), hidden: veiled() };
    }
    const pulses = () => ({ ...pulseView(Number(p.ad), Number(p.af)), hidden: veiled() });
    const sensor = () => ({ ...sensorView(String(p.ss), Number(p.sx), Number(p.sb)), hidden: veiled() });
    const log = () => ({ ...logView(String(p.mc), Number(p.me), Number(p.ml), Number(p.mi), Boolean(p.mw)), hidden: veiled() });
    const control = () => ({ ...controlView({ mode: String(p.rm), target: Number(p.rt), gap: Number(p.rg), outside: Number(p.ro), window: Boolean(p.rw), share: Number(p.rs) }), hidden: veiled() });
    const iot = () => ({ ...iotView(Number(p.ie), String(p.iw), String(p.il)), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'programm':
          return programMessage(tv, program()).text;
        case 'pulse':
          return pulseMessage(tv, pulses()).text;
        case 'sensor':
          return sensorMessage(tv, sensor()).text;
        case 'messen':
          return logMessage(tv, log()).text;
        case 'regeln':
          return controlMessage(tv, control()).text;
        case 'iot':
          return iotMessage(tv, iot()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Block-Editor und Textfeld ---------------- */
    const palette: PaletteItem[] = [];
    const categories = [...CATEGORIES];
    const editor = new BlockEditor({
      lang,
      palette,
      categories,
      categoryOf,
      fieldOptions: (role, stmt) => fieldOptions(cached?.view.program?.body ?? [], role, stmt),
      hintOf,
      onChange: (body) => ctx.set({ prg: encodeSource(printProgram(body)) }),
      requestRender: () => ctx.requestRender(),
      stage: ctx.stage,
      emptyText: { de: ctx.t('editorEmpty'), en: ctx.t('editorEmpty') },
      zoom: () => surface.zoom,
    });
    const blocksActive = () => mode() === 'programm' && p.ed !== 'text' && !program().syntax;
    const edPtr = editor.pointer();
    surface.addTarget({
      contains: (x, y) => blocksActive() && edPtr.contains(x, y),
      pointerDown: (e) => blocksActive() && edPtr.pointerDown(e),
      pointerMove: (e) => edPtr.pointerMove(e),
      pointerUp: (e) => edPtr.pointerUp(e),
      hover: (e) => edPtr.hover(blocksActive() ? e : null),
      wheel: (x, y, d) => blocksActive() && edPtr.wheel(x, y, d),
    });
    let area: HTMLTextAreaElement | null = null;
    function textArea(): HTMLTextAreaElement {
      if (area) return area;
      const a = document.createElement('textarea');
      a.spellcheck = false;
      a.setAttribute('autocapitalize', 'off');
      a.setAttribute('autocomplete', 'off');
      a.setAttribute('aria-label', ctx.t('areaLabel'));
      a.wrap = 'off';
      Object.assign(a.style, {
        position: 'absolute',
        zIndex: '2',
        resize: 'none',
        border: 'none',
        outline: 'none',
        background: 'transparent',
        padding: '10px 12px',
        boxSizing: 'border-box',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
        lineHeight: '1.45',
        touchAction: 'auto',
      });
      a.addEventListener('input', () => ctx.set({ prg: encodeSource(a.value) }));
      a.addEventListener('keydown', (ev) => {
        ev.stopPropagation();
        if (ev.key === 'Escape') a.blur();
        if (ev.key === 'Enter' && !ev.shiftKey && !ev.ctrlKey && !ev.metaKey) {
          // Einrückung übernehmen, nach „:“ eine Stufe mehr
          const pos = a.selectionStart;
          const before = a.value.slice(0, pos);
          const line = before.slice(before.lastIndexOf('\n') + 1);
          const ind = /^ */.exec(line)![0] + (/:\s*$/.test(line) ? '    ' : '');
          ev.preventDefault();
          a.setRangeText(`\n${ind}`, pos, a.selectionEnd, 'end');
          a.dispatchEvent(new Event('input'));
        }
      });
      a.addEventListener('pointerdown', (ev) => ev.stopPropagation());
      ctx.stage.append(a);
      area = a;
      return a;
    }
    function placeTextArea(r: Rect | null): void {
      if (!r) {
        if (area) area.style.display = 'none';
        return;
      }
      const a = textArea();
      const z = surface.zoom;
      Object.assign(a.style, {
        display: 'block',
        left: `${r.x * z}px`,
        top: `${r.y * z}px`,
        width: `${r.w * z}px`,
        height: `${r.h * z}px`,
        fontSize: `${Math.round((narrow() ? 14 : 15) * z)}px`,
        color: ctx.theme.text,
        caretColor: ctx.theme.series[0],
      });
      if (document.activeElement !== a && a.value !== source()) a.value = source();
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const n = Number(id.replace(/^\D+/, ''));
      const key = ({ t: 'pt', d: 'pd', x: 'sx', p: 'mi' } as const)[id[0]!];
      if (mode() === 'ueben') ctx.set({ qa: String(n) });
      else if (key) {
        ctx.clock.pause();
        ctx.set({ [key]: n });
        ctx.announce(message());
      }
      refresh();
    }
    const hitAt = (px: number, py: number): string | null => hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null;
    new TapTarget(surface, { hit: hitAt, onTap: tap });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const done = qVerdict === 'ok';
      qVerdict = res;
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
    /** Ergebnis je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const deg = (x: number) => `${ctx.fmt.fixed(x, 1)} °C`;
      switch (mode()) {
        case 'programm': {
          const s = program();
          if (s.syntax) return tr('resSyntax');
          const f = s.runs[s.day]!.frames[s.t]!;
          return s.level.check ? tr('resLevel', { k: s.solved, n: s.runs.length }) : tr('resFree', { n: lit(f.leds), m: percent(tv, f.motor) });
        }
        case 'pulse': {
          const s = pulses();
          return tr('resPulse', { u: ctx.fmt.num(s.mean, 2), n: s.value });
        }
        case 'sensor': {
          const s = sensor();
          return tr('resSensor', { n: s.number, m: s.levels - 1 });
        }
        case 'messen': {
          const s = log();
          return tr('resMessen', { n: s.points.length, a: deg(s.min), b: deg(s.max) });
        }
        case 'regeln': {
          const s = control();
          return tr('resRegeln', { a: deg(s.min), b: deg(s.max), k: s.switches });
        }
        case 'iot': {
          const s = iot();
          return tr('resIot', { n: s.messages, d: lifetime(tv, s.days) });
        }
        default:
          return null;
      }
    }
    const cap = (m: Mode) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      // Die Idee würde bei verdeckten Aufgaben oft schon die Antwort verraten
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`k${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    return {
      update(changed, src) {
        const first = src === 'init' || src === 'replace';
        if (src === 'input') {
          // Neuer Auftrag: Startprogramm, erster Tag, Anfang
          if (changed.has('lv')) ctx.set({ prg: '', pd: 1, pt: 0 });
          if (changed.has('mc') || changed.has('me')) ctx.set({ mi: 1 });
          if (changed.has('mc')) ctx.set({ ml: p.mc === 'kuehlschrank' ? 7 : 22 });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || changed.has('mode') || changed.has('ed')) {
          ctx.clock.pause();
          editor.closeOverlays();
        }
        if (first || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'starter' || id === 'solution') {
          ctx.set({ prg: id === 'starter' ? '' : encodeSource(levelById(String(p.lv)).solution), pt: 0 });
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        if (mode() !== 'programm') {
          ctx.clock.pause();
          return;
        }
        if (clockT === 0 && Number(p.pt) >= TICKS - 1) ctx.set({ pt: 0 });
        clockT += Math.min(dt, 0.2);
        if (clockT < 1 / SPEED) return;
        clockT = 0.001;
        ctx.set({ pt: Math.min(TICKS - 1, Number(p.pt) + 1) });
        if (Number(p.pt) >= TICKS - 1) {
          clockT = 0;
          ctx.clock.pause();
          ctx.announce(message());
        }
      },
      resetTime() {
        clockT = 0;
        ctx.set({ pt: 0 });
      },
      hiddenChange: refresh,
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
          still: prefersReducedMotion(),
          compact: narrow(),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        let textRect: Rect | null = null;
        if (m === 'programm') textRect = drawProgram(v, r, program(), editor, p.ed === 'text');
        else if (m === 'pulse') drawPulse(v, r, pulses());
        else if (m === 'sensor') drawSensor(v, r, sensor());
        else if (m === 'messen') drawLog(v, r, log());
        else if (m === 'regeln') drawControl(v, r, control());
        else if (m === 'iot') drawIot(v, r, iot());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        placeTextArea(textRect);
        const own: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const all = blocksActive() ? [...own, ...editor.keyTargets()] : own;
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => {
        editor.destroy();
        area?.remove();
        surface.destroy();
      },
    };
  },
});
