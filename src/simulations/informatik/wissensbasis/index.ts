import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { ANIMALS, FEATURES, featuresOf, formula, maskOf, QUERIES, type Order } from './kb';
import { PRESETS } from './presets';
import { derivedList, drawFacts, factMessage, type FactState } from './scene-facts';
import { answerText, drawQuery, queryMessage, queryResult, type QueryState } from './scene-query';
import { drawForward, forwardMessage, run, verdictText, type ForwardState } from './scene-forward';
import { compare, drawWays, waysMessage, WAYS, type Way, type WaysState } from './scene-ways';
import { drawLimits, limitMessage, limitResult, LIMITS, loopResult, type Limit, type LimitState } from './scene-limits';
import { drawQuiz, showSolution } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'fakten' | 'anfrage' | 'vorwaerts' | 'wege' | 'grenzen' | 'ueben';
type Values = Record<string, unknown>;
/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = 0.9;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const isLoop = (v: Values) => v.mode === 'grenzen' && v.gr === 'schleife';
const hasSteps = (v: Values) => v.mode === 'anfrage' || v.mode === 'vorwaerts' || isLoop(v);

/** Zahl aus einem Text im Link; leer oder unsinnig = letzter Wert. */
export const stepIn = (s: unknown, last: number): number => (/^\d{1,4}$/.test(String(s)) ? Math.min(last, Number(s)) : last);

/**
 * Wissensbasis und Schlussfolgern: Fakten und Regeln, Anfragen mit Suchbaum,
 * Vorwärtsverkettung, Vergleich beider Wege, Grenzen und Aufgaben.
 */
export default defineSimulation({
  id: 'wissensbasis',
  animated: true,
  animatedIf: hasSteps,
  layout: { aspect: 1.4, aspectNarrow: 0.55, aspectPhone: 0.45 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'fakten', label: L('Fakten und Regeln', 'Facts and rules') },
        { value: 'anfrage', label: L('Anfrage', 'Query') },
        { value: 'vorwaerts', label: L('Vorwärtsverkettung', 'Forward chaining') },
        { value: 'wege', label: L('Vorwärts oder rückwärts', 'Forward or backward') },
        { value: 'grenzen', label: L('Grenzen', 'Limits') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'fakten',
    },
    { key: 'off', type: 'text', label: L('Ausgeschaltete Fakten', 'Facts switched off'), default: '', maxLength: 6, placeholder: L('z. B. 3 oder 25', 'e.g. 3 or 25'), help: L('Nummern 1 bis 6 oder direkt auf die Fakten tippen.', 'Numbers 1 to 6, or tap the facts.'), visibleIf: is('fakten', 'anfrage') },
    { key: 'sel', type: 'number', label: L('Gewählte Aussage', 'Selected statement'), min: 1, max: 40, step: 1, default: 11, visibleIf: is('fakten') },
    { key: 'rz', type: 'boolean', label: L('Regeln zeigen', 'Show rules'), default: false, visibleIf: is('fakten') },
    {
      key: 'q',
      type: 'choice',
      label: L('Anfrage', 'Query'),
      options: QUERIES.map((g, i) => ({ value: String(i + 1), label: L(`?- ${formula(g, { lang: 'de' })}`, `?- ${formula(g, { lang: 'en' })}`) })),
      default: '5',
      visibleIf: is('anfrage'),
    },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '', maxLength: 4, control: false },
    { key: 'tier', type: 'choice', label: L('Tier', 'Animal'), options: ANIMALS.map((a) => ({ value: a.id, label: a.label })), default: 'pinguin', visibleIf: (v) => is('vorwaerts')(v) || (v.mode === 'wege' && v.fr === 'welches') },
    { key: 'm', type: 'text', label: L('Merkmale', 'Features'), default: '', maxLength: 12, control: false },
    { key: 'rd', type: 'text', label: L('Runde', 'Round'), default: '', maxLength: 2, control: false },
    { key: 'why', type: 'text', label: L('Begründung für', 'Explanation for'), default: '', maxLength: 16, control: false },
    { key: 'blind', type: 'boolean', label: L('Namen verfremden', 'Scramble names'), default: false, visibleIf: is('fakten', 'anfrage', 'vorwaerts') },
    {
      key: 'fr',
      type: 'choice',
      label: L('Frage', 'Question'),
      options: WAYS.map((w) => ({ value: w, label: L(STRINGS.de[`way_${w}`]!, STRINGS.en[`way_${w}`]!) })),
      default: 'pin',
      visibleIf: is('wege'),
    },
    { key: 'gr', type: 'choice', label: L('Grenze', 'Limit'), options: LIMITS.map((g) => ({ value: g, label: L(STRINGS.de[`gr_${g}`]!, STRINGS.en[`gr_${g}`]!) })), default: 'welt', visibleIf: is('grenzen') },
    { key: 'gx', type: 'number', label: L('Beispiel Nr.', 'Example no.'), min: 1, max: 3, step: 1, default: 1, visibleIf: (v) => v.mode === 'grenzen' && v.gr === 'welt' },
    { key: 'add', type: 'boolean', label: L('Ergänzen', 'Add'), default: false, visibleIf: (v) => v.mode === 'grenzen' && (v.gr === 'welt' || v.gr === 'mehr') },
    { key: 'ex', type: 'boolean', label: L('Ausnahmeregel', 'Exception rule'), default: true, visibleIf: (v) => v.mode === 'grenzen' && v.gr === 'ausnahme' },
    {
      key: 'ro',
      type: 'choice',
      label: L('Reihenfolge', 'Order'),
      options: [
        { value: 'gut', label: L('Anker zuerst', 'Base first') },
        { value: 'rek', label: L('Rekursion zuerst', 'Recursion first') },
        { value: 'links', label: L('Linksrekursion', 'Left recursion') },
      ],
      default: 'links',
      visibleIf: isLoop,
    },
    { key: 'tg', type: 'number', label: L('Tiefengrenze', 'Depth limit'), min: 3, max: 12, step: 1, default: 5, visibleIf: isLoop },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 3, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Weiter', 'Next'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'sol', label: L('Nächste Lösung', 'Next solution'), visibleIf: (v) => v.mode === 'anfrage' || isLoop(v) },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('fakten')(v)
      ? L('Schalte einen Fakt aus und sieh, was wegfällt. Tippe eine Aussage an, um zu sehen, warum sie gilt.', 'Switch a fact off and see what disappears. Tap a statement to see why it holds.')
      : is('anfrage')(v)
        ? L('Gehe die Suche Schritt für Schritt durch und sage vorher, was als Nächstes versucht wird.', 'Walk through the search and predict what is tried next.')
        : is('vorwaerts')(v)
          ? L('Wähle ein Tier, schalte Merkmale um und verfolge die Runden.', 'Choose an animal, toggle features and follow the rounds.')
          : is('wege')(v)
            ? L('Schätze vorher: Welcher Weg prüft weniger Regeln?', 'Guess first: which way checks fewer rules?')
            : is('grenzen')(v)
              ? L('Erst vorhersagen, dann umschalten.', 'Predict first, then switch.')
              : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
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
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang, fmt: ctx.fmt };

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let clockT: number | null = null;
    /** Gesperrter Schritt im verdeckten Zustand: Die Meldung sagt, wie es weitergeht. */
    let blocked = false;
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const offSet = () => String(p.off).replace(/[^1-6]/g, '');
    const qNo = () => Math.max(1, Math.min(QUERIES.length, Number(p.q) || 1));
    const loop = () => loopResult(p.ro as Order, Number(p.tg));
    const factState = (): FactState => ({ off: offSet(), sel: Number(p.sel), showRules: Boolean(p.rz), blind: Boolean(p.blind), hidden: veiled() });
    const queryState = (): QueryState => {
      const res = queryResult(offSet(), qNo());
      return { off: offSet(), q: qNo(), at: veiled() ? 0 : stepIn(p.st, res.steps.length - 1), blind: Boolean(p.blind), hidden: veiled() };
    };
    const forwardState = (): ForwardState => {
      const features = featuresOf(String(p.tier), String(p.m));
      return { tier: String(p.tier), features, round: stepIn(p.rd, run(features).rounds.length), why: String(p.why), blind: Boolean(p.blind), hidden: veiled() };
    };
    const waysState = (): WaysState => ({ way: p.fr as Way, tier: String(p.tier), hidden: veiled() });
    const limitState = (): LimitState => ({
      gr: p.gr as Limit,
      gx: Number(p.gx),
      added: Boolean(p.add),
      exception: Boolean(p.ex),
      order: p.ro as Order,
      depth: Number(p.tg),
      at: veiled() ? 0 : stepIn(p.st, loop().steps.length - 1),
      hidden: veiled(),
    });

    /* ---------------- Schritte ---------------- */
    /** Letzter Schritt und aktueller Schritt der Ansicht. */
    function position(): { at: number; last: number; key: 'st' | 'rd' } {
      if (mode() === 'vorwaerts') {
        const s = forwardState();
        return { at: s.round, last: run(s.features).rounds.length, key: 'rd' };
      }
      const res = mode() === 'anfrage' ? queryResult(offSet(), qNo()) : loop();
      return { at: stepIn(p.st, res.steps.length - 1), last: res.steps.length - 1, key: 'st' };
    }
    function goTo(n: number): void {
      const { last, key } = position();
      const next = String(Math.max(0, Math.min(last, n)));
      if (String(p[key]) !== next) ctx.set({ [key]: next });
      ctx.announce(message());
    }

    function message(): string {
      const m = mode();
      if (m === 'fakten') return factMessage(tv, factState());
      if (m === 'anfrage') return queryMessage(tv, queryState());
      if (m === 'vorwaerts') return forwardMessage(tv, forwardState());
      if (m === 'wege') return waysMessage(tv, waysState());
      if (m === 'grenzen') return limitMessage(tv, limitState());
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }
    function result(): string | null {
      const m = mode();
      if (m === 'fakten') return tr('fTabDerived', { n: derivedList(offSet()).length });
      if (m === 'anfrage') return `${tr('answer')} ${answerText(tv, qNo(), queryResult(offSet(), qNo()), undefined, Boolean(p.blind))}`;
      if (m === 'vorwaerts') return verdictText(tv, run(forwardState().features));
      if (m === 'wege') {
        const c = compare(p.fr as Way, String(p.tier));
        return tr('wResult', { f: c.checkedForward, b: c.checkedBackward });
      }
      if (m === 'grenzen') return limitResult(tv, limitState());
      return null;
    }
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', blocked && veiled() ? tr('locked') : message());
      ctx.readout('res', result());
      ctx.requestRender();
    }
    /** Verdeckt würde der Ablauf die Lösung zeigen: ansagen statt wortlos nichts zu tun. */
    function lock(): void {
      blocked = true;
      ctx.announce(tr('locked'));
    }
    function halt(): void {
      ctx.clock.pause();
      clockT = null;
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const cut = id.indexOf('-');
      const kind = id.slice(0, cut);
      const a = id.slice(cut + 1);
      blocked = false;
      if (ctx.locked) return;
      if (kind === 'off') {
        const off = offSet();
        ctx.set({ off: (off.includes(a) ? off.replace(new RegExp(a, 'g'), '') : [...off, a].sort().join('')).slice(0, 6) });
      } else if (kind === 'sel') ctx.set({ sel: Number(a) });
      else if (kind === 'rz') ctx.set({ rz: a === '1' });
      else if (kind === 'q') ctx.set({ q: a as '1', st: '' });
      else if (kind === 'tier') ctx.set({ tier: a as 'pinguin', m: '', rd: '', why: '' });
      else if (kind === 'm') {
        const now: string[] = featuresOf(String(p.tier), String(p.m));
        const next = now.includes(a) ? now.filter((f) => f !== a) : [...now, a];
        if ((FEATURES as readonly string[]).includes(a)) ctx.set({ m: maskOf(next), rd: '', why: '' });
      } else if (kind === 'mreset') ctx.set({ m: '', rd: '', why: '' });
      else if (kind === 'blind') ctx.set({ blind: !p.blind });
      else if (kind === 'w') ctx.set({ why: a });
      else if (kind === 'fr') ctx.set({ fr: a as Way });
      else if (kind === 'gr') ctx.set({ gr: a as Limit, st: '', add: false });
      else if (kind === 'gx') ctx.set({ gx: Number(a), add: false });
      else if (kind === 'add') ctx.set({ add: a === '1' });
      else if (kind === 'ex') ctx.set({ ex: a === '1' });
      else if (kind === 'ro') ctx.set({ ro: a as Order, st: '' });
      else if (kind === 'tg') ctx.set({ tg: Number(a), st: '' });
      else if (kind === 'opt' && verdict !== 'ok') ctx.set({ qa: a }); // Nach der richtigen Antwort bleibt die Auswahl stehen
      halt();
      if (mode() !== 'ueben') ctx.announce(message());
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
      const solved = verdict === 'ok';
      verdict = res;
      if (res === 'invalid') ctx.announce(tr('qInvalid'));
      if (res === 'invalid' || solved) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(`${tr(res === 'ok' ? 'qOk' : 'qNo')} ${showSolution({ verdict, tries }) ? task.solution[lang] : ''}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        blocked = false;
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          if (any('q', 'off', 'gr', 'ro', 'tg') && !changed.has('st')) ctx.set({ st: '' });
          if (changed.has('tier') && !changed.has('m')) ctx.set({ m: '' });
          if (any('tier', 'm') && !changed.has('rd')) ctx.set({ rd: '', why: '' });
          if ((changed.has('gx') || changed.has('gr')) && !changed.has('add')) ctx.set({ add: false });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (fresh || any('mode', 'q', 'off', 'gr', 'ro', 'tg', 'tier', 'm')) halt();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      action(id) {
        blocked = false;
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (veiled()) lock();
        else {
          halt();
          const { at, last } = position();
          if (id === 'sol') {
            const res = mode() === 'anfrage' ? queryResult(offSet(), qNo()) : loop();
            const next = res.steps.findIndex((s, i) => i > at && s.type === 'solution');
            goTo(next < 0 ? last : next);
          } else goTo(id === 'first' ? 0 : id === 'prev' ? at - 1 : id === 'next' ? at + 1 : last);
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!hasSteps(p) || veiled()) {
          ctx.clock.pause();
          if (hasSteps(p)) {
            lock();
            refresh();
          }
          return;
        }
        if (clockT === null) {
          clockT = 0;
          const { at, last } = position();
          if (at >= last) goTo(0);
        }
        clockT += Math.min(dt, 0.2);
        const slow = mode() === 'vorwaerts' ? 1.8 : 1;
        if (clockT < STEP_TIME * slow * (prefersReducedMotion() ? 1.5 : 1)) return;
        clockT = 0;
        const { at, last } = position();
        if (at >= last) halt();
        else goTo(at + 1);
        refresh();
      },
      resetTime() {
        clockT = null;
        blocked = false;
        if (hasSteps(p) && !veiled()) goTo(0);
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
          lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'fakten') drawFacts(v, r, factState());
        else if (m === 'anfrage') drawQuery(v, r, queryState());
        else if (m === 'vorwaerts') drawForward(v, r, forwardState());
        else if (m === 'wege') drawWays(v, r, waysState());
        else if (m === 'grenzen') drawLimits(v, r, limitState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score });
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
