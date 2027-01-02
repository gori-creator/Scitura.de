import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { distText } from './draw-graph';
import { dijkstra, FIELDS, indexOf, letter, naviGraph, names, negativeResult, nextGround, parseField, pathSum, queueOf, STREETS, writeJams, type FieldId, type Goal, type Method } from './graph';
import { PRESETS } from './presets';
import { backMessage, backView, drawBack, type BackView } from './scene-back';
import { drawField, fieldMessage, fieldView, type FieldView } from './scene-field';
import { drawLimits, limitsMessage, type Guess, type LimitsView } from './scene-limits';
import { arrived, drawNavi, naviMessage, naviView, type NaviView } from './scene-navi';
import { drawQuiz } from './scene-quiz';
import { drawTableScene, tableMessage, tableView, type TableView } from './scene-table';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['tabelle', 'weg', 'navi', 'gelaende', 'grenzen', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

/** Dauer eines Schritts beim Abspielen (Sekunden). */
const STEP_TIME: Partial<Record<Mode, number>> = { tabelle: 1.3, gelaende: 0.22 };

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const whole = (raw: unknown, fallback: number): number => (/^\d+$/.test(String(raw)) ? Number(raw) : fallback);
const same = (s: string) => L(s, s);

/**
 * Dijkstra: Tabelle Schritt für Schritt, Weg zurückverfolgen, Navigation,
 * Suche im Gelände und die Grenze bei negativen Kanten.
 */
export default defineSimulation({
  id: 'dijkstra',
  animated: true,
  animatedIf: is('tabelle', 'gelaende'),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'tabelle', label: L('Tabelle', 'Table') },
        { value: 'weg', label: L('Weg ablesen', 'Reading the path') },
        { value: 'navi', label: L('Navigation', 'Navigation') },
        { value: 'gelaende', label: L('Gelände', 'Terrain') },
        { value: 'grenzen', label: L('Grenzen', 'Limits') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'tabelle',
    },
    // Tabelle
    { key: 'tz', type: 'number', label: L('Netz Nr.', 'Network no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('tabelle') },
    { key: 'ts', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 2, control: false },
    // Weg ablesen
    { key: 'bz', type: 'number', label: L('Netz Nr.', 'Network no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('weg') },
    {
      key: 'bg',
      type: 'choice',
      label: L('Ziel', 'Goal'),
      options: [
        { value: 'B', label: same('B') },
        { value: 'C', label: same('C') },
        { value: 'D', label: same('D') },
        { value: 'E', label: same('E') },
        { value: 'F', label: same('F') },
        { value: 'G', label: same('G') },
        { value: 'H', label: same('H') },
      ],
      default: 'H',
      visibleIf: is('weg'),
    },
    { key: 'bt', type: 'text', label: L('Spur', 'Trail'), default: '', maxLength: 8, control: false },
    // Navigation
    {
      key: 'ng',
      type: 'choice',
      label: L('Gewicht', 'Weight'),
      options: [
        { value: 'km', label: L('Kilometer', 'kilometres') },
        { value: 'min', label: L('Minuten', 'minutes') },
        { value: 'kanten', label: L('immer 1', 'always 1') },
      ],
      default: 'km',
      visibleIf: is('navi'),
    },
    {
      key: 'nt',
      type: 'choice',
      label: L('Ziel', 'Goal'),
      options: [
        { value: 'D', label: same('D') },
        { value: 'E', label: same('E') },
        { value: 'F', label: same('F') },
        { value: 'G', label: same('G') },
        { value: 'H', label: same('H') },
      ],
      default: 'H',
      visibleIf: is('navi'),
    },
    { key: 'nj', type: 'text', label: L('Staus', 'Traffic jams'), default: '', maxLength: 40, control: false },
    { key: 'nw', type: 'text', label: L('Weg', 'Route'), default: '', maxLength: 8, control: false },
    // Gelände
    {
      key: 'fa',
      type: 'choice',
      label: L('Verfahren', 'Method'),
      options: [
        { value: 'breite', label: L('BFS', 'BFS') },
        { value: 'dijkstra', label: same('Dijkstra') },
        { value: 'astern', label: same('A*') },
      ],
      default: 'dijkstra',
      visibleIf: is('gelaende'),
    },
    {
      key: 'fo',
      type: 'choice',
      label: L('Gelände', 'Terrain'),
      options: [
        { value: 'sumpf', label: L('Sumpf', 'swamp') },
        { value: 'mauer', label: L('Mauer', 'wall') },
        { value: 'ebene', label: L('Ebene', 'plain') },
      ],
      default: 'sumpf',
      visibleIf: is('gelaende'),
    },
    { key: 'ff', type: 'text', label: L('Felder', 'Cells'), default: '', maxLength: 42, control: false },
    { key: 'fs', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 2, control: false },
    // Grenzen
    { key: 'kw', type: 'number', label: L('Gewicht von C → B', 'Weight of C → B'), min: -6, max: 4, step: 1, default: -4, visibleIf: is('grenzen') },
    { key: 'kp', type: 'boolean', label: L('Zuschlag auf jede Kante', 'Surcharge on every edge'), default: false, visibleIf: is('grenzen') },
    { key: 'kg', type: 'text', label: L('Vorhersage', 'Prediction'), default: '', maxLength: 1, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: is('tabelle', 'weg', 'navi') },
    { id: 'step', label: L('Ein Feld weiter', 'One cell further'), visibleIf: is('gelaende') },
    { id: 'end', label: L('Bis zum Ende', 'To the end'), visibleIf: is('tabelle', 'gelaende') },
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: (v) => !is('ueben')(v) },
    { id: 'fresh', label: L('Neues Netz', 'New network'), visibleIf: is('tabelle', 'weg') },
    { id: 'nojam', label: L('Staus auflösen', 'Clear the jams'), visibleIf: (v) => v.mode === 'navi' && v.ng === 'min' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      tabelle: L('Knoten antippen, dann für jeden offenen Nachbarn entscheiden. „Abspielen“ zeigt den Ablauf.', 'Tap a node, then decide for each open neighbour. “Play” shows the run.'),
      weg: L('Lies in der Tabelle den Vorgänger ab und tippe ihn im Graphen an.', 'Read the predecessor from the table and tap it in the graph.'),
      navi: L('Tippe die Orte deines Wegs der Reihe nach an. Bei Minuten kannst du Staus setzen.', 'Tap the places of your route one after the other. With minutes you can add traffic jams.'),
      gelaende: L('Felder antippen ändert den Boden. Vergleiche die drei Verfahren auf demselben Gelände.', 'Tapping cells changes the ground. Compare the three methods on the same terrain.'),
      grenzen: L('Gewicht einstellen, Vorhersage antippen, Begründung lesen.', 'Set the weight, tap your prediction, read the reason.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.tabelle;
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
    let time = 0;
    /** Letzter falscher Versuch (Kennung der Tippfläche); steht nicht im Link. */
    let miss: string | null = null;
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const missNo = () => (miss === null ? null : Number(miss.slice(2)));

    const stepView = (): TableView => ({ ...tableView(Number(p.tz), veiled() ? 0 : whole(p.ts, 0)), wrong: miss === 'r-take' ? 'take' : miss === 'r-keep' ? 'keep' : missNo(), hidden: veiled() });
    const trailView = (): BackView => ({ ...backView(Number(p.bz), indexOf(String(p.bg)), veiled() ? '' : String(p.bt)), wrong: missNo(), hidden: veiled() });
    const roadView = (): NaviView => ({ ...naviView(p.ng as Goal, indexOf(String(p.nt)), String(p.nj), veiled() ? '' : String(p.nw)), wrong: missNo(), hidden: veiled() });
    const ground = (): string => String(p.ff) || FIELDS[p.fo as FieldId];
    const areaView = (): FieldView => ({ ...fieldView(ground(), p.fa as Method, veiled() ? 0 : whole(p.fs, 0)), hidden: veiled() });
    const limitView = (): LimitsView => ({ w: Number(p.kw), plus: p.kp === true, guess: !veiled() && ['j', 'n'].includes(String(p.kg)) ? (p.kg as Guess) : '', hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'tabelle':
          return tableMessage(tv, stepView()).text;
        case 'weg':
          return backMessage(tv, trailView()).text;
        case 'navi':
          return naviMessage(tv, roadView()).text;
        case 'gelaende':
          return fieldMessage(tv, areaView()).text;
        case 'grenzen':
          return limitsMessage(tv, limitView()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tapTable(id: string): void {
      const s = stepView();
      const next = s.steps[s.step];
      if (!next) return;
      const right = next.act === 'relax' ? id === (next.better ? 'r-take' : 'r-keep') : id === `n-${queueOf(s.table)[0]}`;
      if (right) ctx.set({ ts: String(s.step + 1) });
      else miss = id;
    }
    function tapBack(id: string): void {
      const s = trailView();
      const k = Number(id.slice(2));
      if (s.table.prev[s.trail[s.trail.length - 1]!] === k) ctx.set({ bt: [...s.trail.slice(1), k].map(letter).join('') });
      else miss = id;
    }
    function tapRoad(id: string): void {
      const s = roadView();
      const k = Number(id.slice(2));
      if (id[0] === 'j') {
        ctx.set({ nj: writeJams(s.jams.includes(k) ? s.jams.filter((x) => x !== k) : [...s.jams, k]) });
        return;
      }
      const last = s.path[s.path.length - 1]!;
      const joined = STREETS.some((r) => (r.a === last && r.b === k) || (r.b === last && r.a === k));
      if (joined && !s.path.includes(k)) ctx.set({ nw: [...s.path.slice(1), k].map(letter).join('') });
      else miss = id;
    }
    function tapGround(id: string): void {
      const field = parseField(ground());
      const i = Number(id.slice(2));
      field[i] = nextGround(field[i]!);
      ctx.set({ ff: field.join(''), fs: '0' });
    }
    function tap(id: string): void {
      const m = mode();
      miss = null;
      halt();
      if (m === 'tabelle') tapTable(id);
      else if (m === 'weg') tapBack(id);
      else if (m === 'navi') tapRoad(id);
      else if (m === 'gelaende') tapGround(id);
      else if (m === 'grenzen') ctx.set({ kg: id.slice(2) });
      else if (id.startsWith('opt')) {
        // Nach der richtigen Antwort bleibt die Auswahl stehen
        if (qVerdict !== 'ok') ctx.set({ qa: id.slice(3) });
      }
      if (m !== 'ueben') ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      // Bei überlappenden Tippflächen zählt die nächste Mitte
      hit: (px, py) => {
        const inside = hits.filter(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
        const dist = ({ r }: { r: Rect }) => Math.hypot(px - r.x - r.w / 2, py - r.y - r.h / 2);
        return inside.sort((a, b) => dist(a) - dist(b))[0]?.id ?? null;
      },
      onTap: tap,
    });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa), lang);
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
      const veil = veiled();
      switch (mode()) {
        case 'tabelle': {
          const s = stepView();
          if (!veil && s.step < s.steps.length) return null;
          return tr('rTabelle', {
            a: dijkstra(s.graph, 0)
              .dist.map((d, k) => `${letter(k)} ${distText(d)}`)
              .join(', '),
          });
        }
        case 'weg': {
          const s = trailView();
          if (!veil && s.trail[s.trail.length - 1] !== 0) return null;
          return tr('rWeg', { a: names(s.way, '–'), s: s.table.dist[s.goal]! });
        }
        case 'navi': {
          const s = roadView();
          if (!veil && !arrived(s)) return null;
          return `${names(s.best, '–')}, ${tr(`u_${s.goal}`, { k: pathSum(naviGraph(s.goal, s.jams), s.best) })}`;
        }
        case 'gelaende': {
          const s = areaView();
          if (!veil && s.step < s.run.order.length) return null;
          return s.run.path ? tr('rGelaende', { k: s.run.order.length, c: s.run.cost }) : tr('rNoWay');
        }
        case 'grenzen': {
          const s = limitView();
          if (!veil && !s.guess) return null;
          const r = negativeResult(s.w, s.plus);
          return r.ok ? tr('rYes', { a: names(r.found, '–'), s: distText(r.sum) }) : tr('rNo', { s: distText(r.sum), t: distText(r.bestSum) });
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
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`i${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      time = 0;
    }
    function back(m: Mode): void {
      if (m === 'tabelle') ctx.set({ ts: String(Math.max(0, stepView().step - 1)) });
      else if (m === 'weg') ctx.set({ bt: trailView().trail.slice(1, -1).map(letter).join('') });
      else if (m === 'navi') ctx.set({ nw: roadView().path.slice(1, -1).map(letter).join('') });
    }
    function again(m: Mode): void {
      if (m === 'tabelle') ctx.set({ ts: '0' });
      else if (m === 'weg') ctx.set({ bt: '' });
      else if (m === 'navi') ctx.set({ nw: '' });
      else if (m === 'gelaende') ctx.set({ fs: '0' });
      else if (m === 'grenzen') ctx.set({ kg: '' });
    }
    /** Ein Schritt weiter (oder bis zum Ende); `false`, wenn nichts mehr kommt. */
    function forward(toEnd = false): boolean {
      if (veiled()) return false;
      miss = null;
      const m = mode();
      const s = m === 'tabelle' ? stepView() : areaView();
      const n = 'steps' in s ? s.steps.length : s.run.order.length;
      if (s.step >= n) return false;
      ctx.set({ [m === 'tabelle' ? 'ts' : 'fs']: String(toEnd ? n : s.step + 1) });
      return true;
    }
    const cycle = (x: unknown) => (Number(x) % 99) + 1;

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        miss = null;
        if (source === 'input') {
          if (changed.has('tz') && !changed.has('ts')) ctx.set({ ts: '0' });
          if (any('bz', 'bg') && !changed.has('bt')) ctx.set({ bt: '' });
          if (any('ng', 'nt') && !changed.has('nw')) ctx.set({ nw: '' });
          if (changed.has('fo') && !changed.has('ff')) ctx.set({ ff: '' });
          if (any('fo', 'fa') && !changed.has('fs')) ctx.set({ fs: '0' });
          if (any('kw', 'kp') && !changed.has('kg')) ctx.set({ kg: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || any('mode', 'tz', 'fo', 'fa')) halt();
        if (first || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        const m = mode();
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else {
          halt();
          // Nach einem falschen Versuch nimmt „Zurück“ nur die Meldung weg
          const cleared = miss !== null;
          miss = null;
          if (id === 'back' && !cleared) back(m);
          else if (id === 'again') again(m);
          else if (id === 'step' || id === 'end') forward(id === 'end');
          else if (id === 'nojam') ctx.set({ nj: '' });
          else if (id === 'fresh') ctx.set(m === 'tabelle' ? { tz: cycle(p.tz), ts: '0' } : { bz: cycle(p.bz), bt: '' });
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        const wait = STEP_TIME[mode()];
        if (!wait) {
          ctx.clock.pause();
          return;
        }
        time += Math.min(dt, 0.2);
        if (time < wait) return;
        time -= wait;
        const more = forward();
        if (!more) halt();
        if (!more || mode() === 'tabelle') ctx.announce(message());
        refresh();
      },
      resetTime() {
        time = 0;
        miss = null;
        again(mode());
        refresh();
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
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'tabelle') drawTableScene(v, r, stepView());
        else if (m === 'weg') drawBack(v, r, trailView());
        else if (m === 'navi') drawNavi(v, r, roadView());
        else if (m === 'gelaende') drawField(v, r, areaView());
        else if (m === 'grenzen') drawLimits(v, r, limitView());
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
