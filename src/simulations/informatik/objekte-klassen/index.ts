import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { BLUEPRINTS, literal, MAX_OBJECTS, MAX_OPS, writeOps } from './classes';
import type { Lang, View } from './common';
import { FAMILIES } from './family';
import { RELATIONS, toggleLink, writeLinks } from './links';
import { PRESETS } from './presets';
import { SCRIPTS } from './refs';
import { drawFactory, factoryMessage, factoryView, nameOf, type Look } from './scene-classes';
import { done, drawFamily, familyMessage, familyView, resultText } from './scene-family';
import { drawLinks, linksMessage, linksView } from './scene-links';
import { drawObjects, objectsMessage, objectsView, solved } from './scene-objects';
import { drawQuiz } from './scene-quiz';
import { drawRefs, refsMessage, refsView } from './scene-refs';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';
import { say } from './words';
import { attrsOf, callText as callOn, GOALS, MAX_CALLS, readCalls, START, writeCalls, type Op } from './world';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['objekte', 'klassen', 'beziehungen', 'referenzen', 'vererbung', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

/** Zeit zwischen zwei Schritten beim Abspielen (Sekunden). */
const PACE = 1.6;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const stepped = is('referenzen', 'vererbung');
const whole = (raw: unknown, fallback: number): number => (/^\d+$/.test(String(raw)) ? Number(raw) : fallback);
const pair = (de: string) => L(say(de, 'de'), say(de, 'en'));
/**
 * Objektorientierung: Objekte mit Zustand, Klassen als Bauplan, Beziehungen
 * mit Multiplizitäten, Verweise im Speicher und Vererbung.
 */
export default defineSimulation({
  id: 'objekte-klassen',
  animated: true,
  animatedIf: stepped,
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'objekte', label: L('Objekte', 'Objects') },
        { value: 'klassen', label: L('Klassen', 'Classes') },
        { value: 'beziehungen', label: L('Beziehungen', 'Relationships') },
        { value: 'referenzen', label: L('Referenzen', 'References') },
        { value: 'vererbung', label: L('Vererbung', 'Inheritance') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'objekte',
    },
    // Objekte: Auftrag, gewählte Figur, Aufrufe
    { key: 'om', type: 'choice', label: L('Auftrag', 'Job'), options: GOALS.map((g, i) => ({ value: String(i), label: g.name })), default: '0', visibleIf: is('objekte') },
    { key: 'ow', type: 'text', label: L('Gewählte Figur', 'Selected shape'), default: '0', maxLength: 1, control: false },
    { key: 'oc', type: 'text', label: L('Aufrufe', 'Calls'), default: '', maxLength: MAX_CALLS * 2, control: false },
    // Klassen: Bauplan, Darstellung, Verlauf, gewähltes Objekt
    { key: 'kk', type: 'choice', label: L('Klasse', 'Class'), options: BLUEPRINTS.map((b) => ({ value: b.key, label: pair(b.cls) })), default: 'konto', visibleIf: is('klassen') },
    {
      key: 'kl',
      type: 'choice',
      label: L('Bauplan als', 'Blueprint as'),
      options: [
        { value: 'diagramm', label: L('Klassendiagramm', 'Class diagram') },
        { value: 'code', label: L('Programmtext', 'Program text') },
      ],
      default: 'diagramm',
      visibleIf: is('klassen'),
    },
    { key: 'ks', type: 'text', label: L('Verlauf', 'History'), default: 'n', maxLength: MAX_OPS * 2, control: false },
    { key: 'ki', type: 'text', label: L('Gewähltes Objekt', 'Selected object'), default: '0', maxLength: 1, control: false },
    // Beziehungen: Beispiel, Verbindungen, angetipptes Objekt
    { key: 'bk', type: 'choice', label: L('Beispiel', 'Example'), options: RELATIONS.map((r) => ({ value: r.key, label: pair(`${r.a} – ${r.b}`) })), default: 'buecher', visibleIf: is('beziehungen') },
    { key: 'bl', type: 'text', label: L('Verbindungen', 'Links'), default: '', maxLength: 30, control: false },
    { key: 'bi', type: 'text', label: L('Angetippt', 'Tapped'), default: '', maxLength: 2, control: false },
    // Referenzen und Vererbung
    { key: 'rk', type: 'choice', label: L('Programm', 'Program'), options: SCRIPTS.map((s) => ({ value: s.key, label: s.name })), default: 'kopie', visibleIf: is('referenzen') },
    { key: 'rs', type: 'text', label: L('Schritt', 'Step'), default: '0', maxLength: 2, control: false },
    { key: 'vf', type: 'choice', label: L('Familie', 'Family'), options: FAMILIES.map((f) => ({ value: f.key, label: f.name })), default: 'figuren', visibleIf: is('vererbung') },
    { key: 'vk', type: 'text', label: L('Klasse des Objekts', 'Class of the object'), default: '3', maxLength: 1, control: false },
    { key: 'vm', type: 'text', label: L('Aufruf', 'Call'), default: '0', maxLength: 1, control: false },
    { key: 'vs', type: 'text', label: L('Suchschritt', 'Search step'), default: '0', maxLength: 1, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: stepped },
    { id: 'step', label: L('Nächster Schritt', 'Next step'), visibleIf: stepped },
    { id: 'end', label: L('Bis zum Ende', 'To the end'), visibleIf: stepped },
    { id: 'new', label: L('Neues Objekt', 'New object'), primary: true, visibleIf: is('klassen') },
    { id: 'undo', label: L('Letzten Aufruf zurücknehmen', 'Undo last call'), visibleIf: is('objekte', 'klassen') },
    { id: 'cut', label: L('Alle trennen', 'Separate all'), visibleIf: is('beziehungen') },
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: (v) => !is('ueben')(v) },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      objekte: L('Figur antippen, dann eine Methode. Beobachte die Karte.', 'Tap a shape, then a method. Watch the card.'),
      klassen: L('Erzeuge mehrere Objekte aus einer Klasse und rufe Methoden auf.', 'Create several objects from one class and call methods.'),
      beziehungen: L('Tippe links und rechts je ein Objekt an, um sie zu verbinden oder zu trennen.', 'Tap one object on the left and one on the right to connect or separate them.'),
      referenzen: L('„Nächster Schritt“ oder „Abspielen“. Achte auf die Pfeile.', '“Next step” or “Play”. Watch the arrows.'),
      vererbung: L('Klasse antippen, Aufruf wählen, dann „Nächster Schritt“.', 'Tap a class, choose a call, then “Next step”.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.objekte;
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
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    /** Verdeckt „Weiter“, „Ende“ oder Abspielen versucht: Die Meldung erklärt, warum nichts passiert. */
    let blocked = false;
    /** Zustand, der verdeckt gezeigt wurde: Nach dem Aufdecken bleibt sein Ergebnis stehen, auch vor dem letzten Schritt. */
    let asked = '';
    const topic = () => [p.mode, p.rk, p.vf, p.vk, p.vm].join();
    /** Bei Aufträgen bleibt das Bild sichtbar, nur die Musterlösung ist verdeckt. */
    const objects = () => ({ ...objectsView(String(p.oc), whole(p.ow, 0), Number(p.om)), hidden: veiled() && p.om === '0' });
    const factory = () => ({ ...factoryView(String(p.kk), String(p.ks), whole(p.ki, 0), p.kl as Look), hidden: veiled() });
    const linking = () => ({ ...linksView(String(p.bk), String(p.bl), String(p.bi)), hidden: veiled() });
    const memory = () => ({ ...refsView(String(p.rk), whole(p.rs, 0)), hidden: veiled(), blocked });
    const family = () => ({ ...familyView(String(p.vf), whole(p.vk, 3), whole(p.vm, 0), whole(p.vs, 0)), hidden: veiled(), blocked });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'objekte':
          return objectsMessage(tv, objects()).text;
        case 'klassen':
          return factoryMessage(tv, factory()).text;
        case 'beziehungen':
          return linksMessage(tv, linking()).text;
        case 'referenzen':
          return refsMessage(tv, memory()).text;
        case 'vererbung':
          return familyMessage(tv, family()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function call(op: Op): void {
      const s = objects();
      if (s.hidden || s.calls.length >= MAX_CALLS) return;
      ctx.set({ oc: writeCalls([...s.calls, { who: s.chosen, op }]) });
    }
    function create(): void {
      const s = factory();
      const n = s.state.objects.length;
      if (n >= MAX_OBJECTS || s.ops.length >= MAX_OPS) return;
      ctx.set({ ks: writeOps([...s.ops, { k: 'new' }]), ki: String(n) });
    }
    function invoke(m: number): void {
      const s = factory();
      if (!s.state.objects.length || s.ops.length >= MAX_OPS) return;
      ctx.set({ ks: writeOps([...s.ops, { k: 'call', who: s.chosen, m }]) });
    }
    /** Erstes Antippen wählt, das zweite auf der anderen Seite verbindet oder trennt. */
    function link(id: string): void {
      const s = linking();
      if (!s.held || s.held[0] === id[0]) {
        ctx.set({ bi: s.held === id ? '' : id });
        return;
      }
      const [a, b] = id[0] === 'a' ? [id, s.held] : [s.held, id];
      ctx.set({ bl: writeLinks(toggleLink(s.links, Number(a[1]), Number(b[1]))), bi: '' });
    }
    function tap(id: string): void {
      const m = mode();
      halt();
      blocked = false;
      const rest = id.slice(2);
      if (id.startsWith('f-')) ctx.set({ ow: rest });
      else if (id.startsWith('o-')) call(rest as Op);
      else if (id === 'new') create();
      else if (id.startsWith('k-')) ctx.set({ ki: rest });
      else if (id.startsWith('m-')) invoke(Number(rest));
      else if (id.startsWith('c-')) ctx.set({ vk: rest, vs: '0' });
      else if (id.startsWith('v-')) ctx.set({ vm: rest, vs: '0' });
      else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else link(id);
      if (m !== 'ueben') ctx.announce(message());
      refresh();
    }
    /** Tippfläche an dieser Stelle; bei überlappenden zählt die nächste Mitte. */
    function hitAt(px: number, py: number): string | null {
      const inside = hits.filter(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
      const dist = ({ r }: { r: Rect }) => Math.hypot(px - r.x - r.w / 2, py - r.y - r.h / 2);
      return inside.sort((a, b) => dist(a) - dist(b))[0]?.id ?? null;
    }
    new TapTarget(surface, { hit: hitAt, onTap: tap });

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
      if (veiled()) asked = topic();
      const veil = asked === topic();
      switch (mode()) {
        case 'objekte': {
          const s = objects();
          if (s.goal.want.length)
            return veil || solved(s)
              ? readCalls(s.goal.solution)
                  .map((c) => say(`${START[c.who]!.key}.${callOn(c.op)}`, lang))
                  .join(' ⏎ ')
              : null;
          const f = s.state.figures[s.chosen]!;
          return tr('resObj', {
            o: say(f.key, lang),
            l: say(
              attrsOf(f)
                .map(([a, x]) => `${a} = ${x}`)
                .join(', '),
              lang,
            ),
          });
        }
        case 'klassen': {
          const { plan, state } = factory();
          return state.objects.map((o, i) => tr('resObj', { o: say(nameOf(plan, i), lang), l: plan.attrs.map(([a]) => say(literal(o[a]!), lang)).join(', ') })).join(' · ') || '–';
        }
        case 'beziehungen': {
          const s = linking();
          return tr('resLinks', { n: s.links.length, f: s.faults.length });
        }
        case 'referenzen': {
          const s = memory();
          if (!veil && s.step < s.steps.length) return null;
          const end = s.steps[s.steps.length - 1]!;
          return tr('resRefs', { x: [...end.output.map((o) => say(o, lang)), ...(end.kind === 'fault' ? [tr('fError')] : [])].join(', ') });
        }
        case 'vererbung': {
          const s = family();
          if (!veil && !done(s)) return null;
          const c = say(s.fam.calls[s.call]![0], lang);
          return s.look.found < 0 ? tr('resFamNo', { c }) : tr('resFam', { c, k: say(s.fam.members[s.look.found]!.cls, lang), x: resultText(tv, s.fam, s.who, s.call) });
        }
        default:
          return null;
      }
    }
    const cap = (m: Mode) => m[0]!.toUpperCase() + m.slice(1);
    /** Unterstriche in Namen wie „ist_leer“ sollen im Ergebnisfeld nicht als Tiefstellung erscheinen. */
    const plain = (t: string | null) => t && t.replace(/_/g, '\\_');
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', plain(message()));
      // Die Idee würde bei verdeckten Aufgaben oft schon die Antwort verraten
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`i${cap(m)}`));
      ctx.readout('res', plain(result()));
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      time = 0;
    }
    /** Schrittzahl der Ansichten mit Abspielen. */
    const progress = () => {
      if (mode() === 'referenzen') {
        const s = memory();
        return { key: 'rs', at: s.step, max: s.steps.length };
      }
      const s = family();
      return { key: 'vs', at: s.step, max: s.look.path.length };
    };
    function goTo(step: number): void {
      const s = progress();
      ctx.set({ [s.key]: String(Math.min(Math.max(0, step), s.max)) });
    }
    /** Einen Schritt weiter; `false` am Ende. */
    function forward(): boolean {
      const s = progress();
      if (veiled()) {
        blocked = true;
        return false;
      }
      if (s.at >= s.max) return false;
      goTo(s.at + 1);
      return true;
    }
    const start = (m: Mode) => {
      if (m === 'objekte') ctx.set({ oc: '' });
      else if (m === 'klassen') ctx.set({ ks: '', ki: '0' });
      else if (m === 'beziehungen') ctx.set({ bl: '', bi: '' });
      else if (m === 'referenzen') ctx.set({ rs: '0' });
      else if (m === 'vererbung') ctx.set({ vs: '0' });
    };
    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        blocked = false;
        if (source === 'input') {
          if (changed.has('om') && !changed.has('oc'))
            ctx.set({
              oc: '',
              ow: String(
                Math.max(
                  0,
                  START.findIndex((f) => f.key === GOALS[Number(p.om)]!.want[0]?.[0]),
                ),
              ),
            });
          if (changed.has('kk') && !changed.has('ks')) ctx.set({ ks: 'n', ki: '0' });
          if (changed.has('bk') && !changed.has('bl')) ctx.set({ bl: '', bi: '' });
          if (changed.has('rk') && !changed.has('rs')) ctx.set({ rs: '0' });
          if (changed.has('vf') && !changed.has('vs')) ctx.set({ vs: '0' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || any('mode', 'rk', 'vf')) halt();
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
          blocked = false;
          if (id === 'step') forward();
          else if (id === 'back') goTo(progress().at - 1);
          else if (id === 'end' && veiled()) blocked = true;
          else if (id === 'end') goTo(Infinity);
          else if (id === 'again') start(m);
          else if (id === 'new') create();
          else if (id === 'cut') ctx.set({ bl: '-', bi: '' });
          else if (id === 'undo' && m === 'objekte') ctx.set({ oc: writeCalls(objects().calls.slice(0, -1)) });
          else if (id === 'undo') ctx.set({ ks: writeOps(factory().ops.slice(0, -1)) });
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        if (!stepped(p)) {
          ctx.clock.pause();
          return;
        }
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (veiled()) {
          halt();
          blocked = true;
          ctx.announce(message());
          refresh();
          return;
        }
        time += Math.min(dt, 0.2);
        if (time < PACE) return;
        time -= PACE;
        if (!forward()) {
          halt();
          ctx.announce(message());
        }
        refresh();
      },
      resetTime() {
        blocked = false;
        time = 0;
        start(mode());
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
          still: prefersReducedMotion(),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'objekte') drawObjects(v, r, objects());
        else if (m === 'klassen') drawFactory(v, r, factory());
        else if (m === 'beziehungen') drawLinks(v, r, linking());
        else if (m === 'referenzen') drawRefs(v, r, memory());
        else if (m === 'vererbung') drawFamily(v, r, family());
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
