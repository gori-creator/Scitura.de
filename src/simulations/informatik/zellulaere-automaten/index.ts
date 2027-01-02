import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { alive, encodeCells, MAX_DRAW, MAX_GEN, MAX_LINE, MAX_ROAD, MAX_TRY, PATTERNS, RULES, type Edge, type LineStart, type PatternId } from './model';
import { PRESETS } from './presets';
import { drawDraw, drawMessage, drawState } from './scene-draw';
import { drawLife, lifeMessage, lifeState } from './scene-life';
import { drawLine, LINE_CHIPS, lineMessage, lineState } from './scene-line';
import { drawQuiz } from './scene-quiz';
import { DENSITIES, drawRoadView, roadMessage, roadResult, roadState } from './scene-road';
import { drawRule, ruleMessage, ruleState, START_CELLS, toggleCell, toggleDigit } from './scene-rule';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['leben', 'regel', 'zeichnen', 'reihe', 'stau', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, def: number, mode: Mode, step = 1) => ({
  key,
  type: 'number' as const,
  label,
  min,
  max,
  step,
  default: def,
  visibleIf: is(mode),
});
const DE = STRINGS.de as Record<string, string>;
const EN = STRINGS.en as Record<string, string>;
const choices = (list: readonly string[], prefix: string) => list.map((value) => ({ value, label: L(DE[prefix + value]!, EN[prefix + value]!) }));

/** Zähler je Ansicht: Schlüssel und größter Wert. */
const COUNTER: Partial<Record<Mode, { key: 'n' | 'rn' | 'zn' | 'ln' | 'st'; max: number }>> = {
  leben: { key: 'n', max: MAX_GEN },
  regel: { key: 'rn', max: MAX_TRY },
  zeichnen: { key: 'zn', max: MAX_DRAW },
  reihe: { key: 'ln', max: MAX_LINE },
  stau: { key: 'st', max: MAX_ROAD },
};
/** Sekunden je Generation beim Abspielen. */
const STEP_TIME = 0.25;
const stepping = is('leben', 'regel', 'zeichnen', 'reihe', 'stau');

/** Zelluläre Automaten: Lebensspiel, eigene Regeln und Muster, Regeln 0 bis 255 und ein Staumodell. */
export default defineSimulation({
  id: 'zellulaere-automaten',
  animated: true,
  animatedIf: stepping,
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.46 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'leben', label: L('Lebensspiel', 'Game of Life') },
        { value: 'regel', label: L('Regel', 'Rule') },
        { value: 'zeichnen', label: L('Muster zeichnen', 'Draw a pattern') },
        { value: 'reihe', label: L('Eine Reihe', 'One row') },
        { value: 'stau', label: L('Stau', 'Traffic jam') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'leben',
    },
    // Lebensspiel
    { key: 'mu', type: 'choice', label: L('Startmuster', 'Start pattern'), options: choices(PATTERNS, 'mu_'), default: 'gleiter', visibleIf: is('leben') },
    {
      key: 'ra',
      type: 'choice',
      label: L('Rand', 'Edge'),
      options: [
        { value: 'ring', label: L('Ring (rechts geht es links weiter)', 'ring (right continues left)') },
        { value: 'tot', label: L('außen ist alles tot', 'everything outside is dead') },
      ],
      default: 'ring',
      visibleIf: is('leben'),
    },
    num('n', L('Generation', 'Generation'), 0, MAX_GEN, 0, 'leben'),
    // Regel
    { key: 'nb', type: 'text', label: L('Neun Zellen', 'Nine cells'), default: START_CELLS, maxLength: 9, control: false, visibleIf: is('regel') },
    { key: 'gb', type: 'text', label: L('Geburt bei', 'Birth with'), default: '3', maxLength: 9, visibleIf: is('regel') },
    { key: 'gs', type: 'text', label: L('Überleben bei', 'Survival with'), default: '23', maxLength: 9, visibleIf: is('regel') },
    num('rn', L('Generation', 'Generation'), 0, MAX_TRY, 0, 'regel'),
    // Muster zeichnen
    { key: 'mz', type: 'text', label: L('Startmuster', 'Start pattern'), default: '00000818080000', maxLength: 14, control: false, visibleIf: is('zeichnen') },
    num('zn', L('Generation', 'Generation'), 0, MAX_DRAW, 0, 'zeichnen'),
    // Eine Reihe
    num('rr', L('Regel', 'Rule'), 0, 255, 90, 'reihe'),
    {
      key: 'ls',
      type: 'choice',
      label: L('Start', 'Start'),
      options: [
        { value: 'eine', label: L('eine Zelle', 'one cell') },
        { value: 'zufall', label: L('zufällig', 'random') },
      ],
      default: 'eine',
      visibleIf: is('reihe'),
    },
    num('ln', L('Reihe', 'Row'), 0, MAX_LINE, 15, 'reihe'),
    // Stau
    num('sd', L('Dichte (%)', 'Density (%)'), 10, 90, 40, 'stau', 10),
    num('st', L('Takt', 'Tick'), 0, MAX_ROAD, 0, 'stau'),
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, 999, 1, 'ueben'),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: stepping },
    { id: 'five', label: L('5 Schritte', '5 steps'), visibleIf: stepping },
    { id: 'restart', label: L('Von vorn', 'Start again'), visibleIf: stepping },
    { id: 'clear', label: L('Feld leeren', 'Clear field'), visibleIf: is('zeichnen') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      leben: L('Wähle ein Startmuster. Geh Schritt für Schritt weiter oder spiel es ab.', 'Choose a start pattern. Go on step by step or play it.'),
      regel: L('Tippe Zellen an und stelle ein, wann eine Zelle geboren wird oder überlebt.', 'Tap cells and set when a cell is born or survives.'),
      zeichnen: L('Zeichne ein Startmuster und vermute, was daraus wird.', 'Draw a start pattern and guess what becomes of it.'),
      reihe: L('Tippe die Tabelle an oder wähle eine Regelnummer.', 'Tap the table or choose a rule number.'),
      stau: L('Stelle die Dichte ein und lass die Autos fahren.', 'Set the density and let the cars drive.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.leben;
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
    const mode = (): Mode => MODES.find((m) => m === p.mode) ?? 'leben';
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    /** Zeit seit dem letzten Schritt beim Abspielen. */
    let wait = 0;
    /** Weiter oder Abspielen im verdeckten Zustand versucht. */
    let held = false;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const life = () => ({ ...lifeState(p.mu as PatternId, p.ra as Edge, Number(p.n), veiled()), held });
    const rule = () => ({ ...ruleState(p.nb, p.gb, p.gs, Number(p.rn), veiled()), held });
    const own = () => ({ ...drawState(p.mz, Number(p.zn), veiled()), held });
    const line = () => ({ ...lineState(Number(p.rr), p.ls as LineStart, Number(p.ln), veiled()), held });
    const road = () => ({ ...roadState(Number(p.sd), Number(p.st), veiled()), held });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'leben':
          return lifeMessage(tv, life()).text;
        case 'regel':
          return ruleMessage(tv, rule()).text;
        case 'zeichnen':
          return drawMessage(tv, own()).text;
        case 'reihe':
          return lineMessage(tv, line()).text;
        case 'stau':
          return roadMessage(tv, road()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      held = false;
      const n = Number(id.replace(/^\D+/, ''));
      switch (mode()) {
        case 'leben':
          ctx.set({ mu: PATTERNS[n]!, n: 0 });
          break;
        case 'regel': {
          const s = rule();
          if (id[0] === 'c') ctx.set({ nb: toggleCell(s.cells, n) });
          else if (id[0] === 'b') ctx.set({ gb: toggleDigit(s.rule.birth, n) });
          else if (id[0] === 's') ctx.set({ gs: toggleDigit(s.rule.stay, n) });
          else ctx.set({ gb: RULES[n]!.birth, gs: RULES[n]!.stay });
          break;
        }
        case 'zeichnen': {
          const g = own().start;
          g.cells[n] = g.cells[n] ? 0 : 1;
          ctx.set({ mz: encodeCells(g), zn: 0 });
          break;
        }
        case 'reihe':
          if (id[0] === 't') ctx.set({ rr: Number(p.rr) ^ (1 << n) });
          else if (id[0] === 'k') ctx.set({ rr: LINE_CHIPS[n]! });
          else ctx.set({ rr: (Number(p.rr) + (id.endsWith('+') ? 1 : 255)) % 256 });
          break;
        case 'stau':
          ctx.set({ sd: Math.min(DENSITIES.at(-1)!, Math.max(DENSITIES[0], Number(p.sd) + (id.endsWith('+') ? 10 : -10))), st: 0 });
          break;
        default:
          // Nach der richtigen Antwort bleibt die Auswahl stehen
          if (qVerdict !== 'ok') ctx.set({ qa: String(n) });
      }
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    /** Zähler der Ansicht um `d` weiter, bei 0 zurück auf den Anfang; `false`, wenn das Ende erreicht ist. */
    function forward(d: number): boolean {
      const c = COUNTER[mode()];
      if (!c) return false;
      const next = d ? Math.min(c.max, Number(p[c.key]) + d) : 0;
      ctx.set({ [c.key]: next });
      return next < c.max;
    }
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    new TapTarget(surface, { hit: (px, py) => hits.find((h) => inside(h.r, px, py))?.id ?? null, onTap: tap });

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
      switch (mode()) {
        case 'leben': {
          const s = life();
          const k = alive(s.list[s.n]!);
          return tr(k === 1 ? 'resLeben1' : 'resLeben', { n: s.n, k });
        }
        case 'regel':
          return tr('resRegel', { s: tr(rule().next ? 'on' : 'off') });
        case 'zeichnen': {
          const s = own();
          const k = s.list[s.n]!.size;
          return tr(k === 1 ? 'resLeben1' : 'resLeben', { n: s.n, k });
        }
        case 'reihe': {
          const s = line();
          const k = s.rows[s.n]!.reduce((a, b) => a + b, 0);
          return tr(k === 1 ? 'resReihe1' : 'resReihe', { n: s.n, k });
        }
        case 'stau': {
          const s = road();
          return roadResult(tv, s);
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
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`k${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    return {
      update(changed, src) {
        const first = src === 'init' || src === 'replace';
        held = false;
        if (src === 'input') {
          if (changed.has('mu') && !changed.has('n')) ctx.set({ n: 0 });
          if (changed.has('sd') && !changed.has('st')) ctx.set({ st: 0 });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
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
        } else if (id === 'clear') {
          ctx.clock.pause();
          ctx.set({ mz: '0'.repeat(14), zn: 0 });
        } else {
          ctx.clock.pause();
          // Verdeckt nicht weiter: Jeder Schritt ändert, was beim Aufdecken steht
          held = id !== 'restart' && veiled();
          if (!held) forward(id === 'restart' ? 0 : id === 'five' ? 5 : 1);
          ctx.announce(message());
        }
        refresh();
      },
      hiddenChange() {
        held = false;
        refresh();
      },
      tick(dt) {
        const c = COUNTER[mode()];
        if (!c) return ctx.clock.pause();
        if (veiled()) {
          held = true;
          ctx.clock.pause();
          ctx.announce(message());
          return refresh();
        }
        // Am Ende beginnt „Abspielen“ von vorn
        if (Number(p[c.key]) >= c.max && wait === 0) forward(0);
        wait += Math.min(dt, 0.3);
        if (wait < STEP_TIME) return;
        wait -= STEP_TIME;
        if (!forward(1)) {
          wait = 0;
          ctx.clock.pause();
          ctx.announce(message());
        }
        refresh();
      },
      resetTime() {
        wait = 0;
        forward(0);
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
          still: prefersReducedMotion(),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'leben') drawLife(v, r, life());
        else if (m === 'regel') drawRule(v, r, rule());
        else if (m === 'zeichnen') drawDraw(v, r, own());
        else if (m === 'reihe') drawLine(v, r, line());
        else if (m === 'stau') drawRoadView(v, r, road());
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
