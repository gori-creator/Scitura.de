import { defineSimulation, prefersReducedMotion, seededRandom, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { drawSynapse, synapseLabels } from './draw-synapse';
import { DRUGS, E_MAX, I_MAX, PSP, shuffled, STEPS, sum, type DrugId, type StepId } from './model';
import { drawDrugs, drawFlow } from './scene-ablauf';
import { drawOrder } from './scene-ordnen';
import { drawKinds, drawSum, type Kind } from './scene-summe';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Level, type SynapseTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'ablauf' | 'ordnen' | 'art' | 'summe' | 'gift' | 'ueben';
/** Ansichten, in denen sich etwas bewegt */
const MOVING: readonly string[] = ['ablauf', 'art', 'summe', 'gift'];
/** Schritte je Sekunde */
const SPEED = 0.36;
/** Stelle im Schritt, an der ein Standbild am meisten zeigt */
const STILL = [0.75, 0.6, 0.78, 0.6, 0.68, 0.5, 0.35] as const;

/**
 * Chemische Synapse: Übertragung in sieben Schritten, Schritte ordnen, EPSP und IPSP,
 * Verrechnung am Axonhügel, Wirkorte von Giften und Medikamenten und Aufgaben.
 */
export default defineSimulation({
  id: 'synapse',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: { curare: 'curare-liane.webp', nikotin: 'tabakblatt.webp', atropin: 'tollkirsche.webp' },
  animated: true,
  animatedIf: (v) => MOVING.includes(v.mode as string),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ablauf', label: L('Übertragung', 'Transmission') },
        { value: 'ordnen', label: L('Reihenfolge legen', 'Put in order') },
        { value: 'art', label: L('Erregend oder hemmend', 'Excitatory or inhibitory') },
        { value: 'summe', label: L('Verrechnung', 'Summation') },
        { value: 'gift', label: L('Gifte und Medikamente', 'Poisons and medicines') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'ablauf',
    },
    { key: 's', type: 'number', label: L('Schritt', 'Step'), min: 1, max: 7, step: 1, default: 1, visibleIf: (v) => v.mode === 'ablauf' },
    { key: 'o', type: 'number', label: L('Mischung', 'Shuffle'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => v.mode === 'ordnen' },
    {
      key: 'typ',
      type: 'choice',
      label: L('Synapse', 'Synapse'),
      options: [
        { value: 'erreg', label: L('erregend', 'excitatory') },
        { value: 'hemm', label: L('hemmend', 'inhibitory') },
      ],
      default: 'erreg',
      visibleIf: (v) => v.mode === 'art',
    },
    { key: 'e', type: 'number', label: L('Erregende Signale', 'Excitatory signals'), min: 0, max: E_MAX, step: 1, default: 2, visibleIf: (v) => v.mode === 'summe' },
    { key: 'i', type: 'number', label: L('Hemmende Signale', 'Inhibitory signals'), min: 0, max: I_MAX, step: 1, default: 0, visibleIf: (v) => v.mode === 'summe' },
    { key: 'dt', type: 'number', label: L('Abstand der Signale (0 = gleichzeitig)', 'Interval of the signals (0 = simultaneous)'), min: 0, max: 10, step: 1, default: 0, unit: 'ms', visibleIf: (v) => v.mode === 'summe' },
    {
      key: 'g',
      type: 'choice',
      label: L('Stoff', 'Substance'),
      options: DRUGS.map((value) => ({ value, label: L(STRINGS.de[`gs_${value}`]!, STRINGS.en[`gs_${value}`]!) })),
      default: 'curare',
      visibleIf: (v) => v.mode === 'gift',
    },
    {
      key: 'niv',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'grund', label: L('Grundniveau', 'Basic') },
        { value: 'erhoeht', label: L('erhöhtes Niveau', 'Advanced') },
      ],
      default: 'grund',
      visibleIf: (v) => v.mode === 'ueben',
    },
    { key: 'nr', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'antwort', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'ablauf' },
    { id: 'order', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ordnen' },
    { id: 'mix', label: L('Neu mischen', 'Shuffle again'), visibleIf: (v) => v.mode === 'ordnen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'ablauf'
      ? L('Tippe eine Zahl von 1 bis 7 an oder lass die Übertragung ablaufen.', 'Tap a number from 1 to 7 or let the transmission run.')
      : v.mode === 'ordnen'
        ? L('Tippe die Karten der Reihe nach an, dann „Prüfen“.', 'Tap the cards one after another, then “Check”.')
        : v.mode === 'art'
          ? L('Tippe eine der beiden Synapsen an.', 'Tap one of the two synapses.')
          : v.mode === 'summe'
            ? L('Tippe Synapsen an und zieh den Abstand der Signale.', 'Tap synapses and drag the interval of the signals.')
            : v.mode === 'gift'
              ? L('Wähle einen Stoff und beobachte, welcher Schritt gestört ist.', 'Choose a substance and watch which step is disturbed.')
              : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'schritt', label: L('Schritt', 'Step'), spoiler: true },
    { key: 'u', label: L('Höchste Spannung', 'Highest voltage'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'vesikel', label: L('Vesikel verschmelzen', 'Vesicles fuse'), values: { mode: 'ablauf', s: 3 } },
    { id: 'binden', label: L('Botenstoff bindet', 'Transmitter binds'), values: { mode: 'ablauf', s: 5 } },
    { id: 'ordnen', label: L('Schritte ordnen', 'Put the steps in order'), values: { mode: 'ordnen', o: 1 } },
    { id: 'hemm', label: L('Hemmende Synapse', 'Inhibitory synapse'), values: { mode: 'art', typ: 'hemm' } },
    { id: 'raum', label: L('Drei Synapsen gleichzeitig', 'Three synapses at once'), values: { mode: 'summe', e: 3, i: 0, dt: 0 } },
    { id: 'gehemmt', label: L('Dazu eine hemmende', 'Plus an inhibitory one'), values: { mode: 'summe', e: 3, i: 1, dt: 0 } },
    { id: 'schnell', label: L('Eine Synapse, schnelle Folge', 'One synapse, fast sequence'), values: { mode: 'summe', e: 4, i: 0, dt: 2 } },
    { id: 'langsam', label: L('Eine Synapse, langsame Folge', 'One synapse, slow sequence'), values: { mode: 'summe', e: 4, i: 0, dt: 10 } },
    { id: 'curare', label: L('Curare', 'Curare'), values: { mode: 'gift', g: 'curare' } },
    { id: 'e605', label: L('Enzym blockiert', 'Enzyme blocked'), values: { mode: 'gift', g: 'e605' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(740, 475);
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ antwort: String(i + 1) }));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const mode = () => p.mode as Mode;
    const still = () => prefersReducedMotion();
    const tr = (key: string, vars: Record<string, string | number> = {}): string => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));

    /* ---------- Zeiger: Tippen und Ziehen ---------- */
    interface Hit {
      id: string;
      r: Rect;
      label?: string;
    }
    interface Grab {
      id: string;
      r: Rect;
      move: (x: number, y: number) => void;
      end?: () => void;
    }
    let hits: Hit[] = [];
    let grabs: Grab[] = [];
    let active: { id: string; moved: boolean } | null = null;
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => inside(h.r, x, y)));
    const grabAt = (x: number, y: number) => (ctx.locked ? undefined : grabs.find((h) => inside(h.r, x, y)));
    const pointer: Parameters<Surface['addTarget']>[0] = {
      contains: (x, y) => !!hitAt(x, y) || !!grabAt(x, y),
      pointerDown(e) {
        const h = hitAt(e.px, e.py);
        if (h) {
          tap(h.id);
          return true;
        }
        const g = grabAt(e.px, e.py);
        if (!g) return false;
        active = { id: g.id, moved: false };
        g.move(e.px, e.py);
        ctx.requestRender();
        return true;
      },
      pointerMove(e) {
        if (!active) return;
        active.moved = true;
        grabs.find((g) => g.id === active!.id)?.move(e.px, e.py);
        ctx.requestRender();
      },
      pointerUp() {
        const g = active && grabs.find((x) => x.id === active!.id);
        active = null;
        g?.end?.();
        ctx.requestRender();
      },
      hover(e) {
        surface.setCursor(e ? (hitAt(e.px, e.py) ? 'pointer' : grabAt(e.px, e.py) ? 'grab' : '') : '');
      },
      wheel: () => false,
    };
    surface.addTarget(pointer);

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    /** 0…7: Schritt und Fortschritt darin */
    let pos = 0;
    /** hier hält der Ablauf an (nach dem Antippen eines Schritts); null = läuft durch */
    let until: number | null = null;
    // Reihenfolge legen
    let cards: StepId[] = shuffled(seededRandom(1));
    let picked: (StepId | null)[] = [];
    let checked = false;
    // Üben
    let task: SynapseTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    /** einen Schritt zeigen: er läuft einmal ab und hält dann an */
    function showStep(i: number): void {
      ctx.set({ s: i + 1 });
      if (still()) {
        pos = i + STILL[i]!;
        until = null;
        ctx.clock.pause();
      } else {
        pos = i;
        until = i + (i === 6 ? 0.9 : 0.97);
        ctx.clock.play();
      }
      ctx.announce(tr('goStep', { n: i + 1, t: ctx.t(`st_${STEPS[i]!}`) }));
      updateReadouts();
    }

    function pickCard(id: StepId): void {
      if (checked && STEPS.every((x, i) => x === picked[i])) return;
      const at = picked.indexOf(id);
      const free = STEPS.findIndex((_, i) => !picked[i]);
      // zurücknehmen macht die Nummer frei; die nächste Karte bekommt die kleinste freie Nummer
      picked = STEPS.map((_, i) => (at >= 0 ? (i === at ? null : (picked[i] ?? null)) : i === free ? id : (picked[i] ?? null)));
      checked = false;
    }

    function tap(id: string): void {
      const cut = id.indexOf('_');
      const what = id.slice(0, cut);
      const a = id.slice(cut + 1);
      if (what === 's') showStep(Number(a));
      else if (what === 'o') pickCard(a as StepId);
      else if (what === 'k') ctx.set({ typ: a as Kind });
      else if (what === 'g') ctx.set({ g: DRUGS[Number(a)]! });
      else if (what === 'e') {
        const n = Number(a);
        // bei zeitlicher Folge zählt jedes Antippen einen Reiz weiter
        ctx.set({ e: p.dt > 0 ? (n === 1 ? (p.e % E_MAX) + 1 : p.e) : p.e === n ? n - 1 : n });
      } else if (what === 'i') {
        const n = Number(a);
        ctx.set({ i: p.i === n ? n - 1 : n });
      }
      updateReadouts();
      ctx.requestRender();
    }

    function updateReadouts(): void {
      const m = mode();
      const i = Math.min(6, Math.floor(pos));
      ctx.readout('schritt', m === 'ablauf' ? `${i + 1} · ${ctx.t(`st_${STEPS[i]!}`)}` : null);
      ctx.readout('u', m === 'summe' ? `${fmt.num(sum(p.e, p.i, p.dt).peak, 1)} mV` : m === 'art' ? `${fmt.num(PSP.rest + (p.typ === 'hemm' ? 0 : PSP.epsp), 0)} mV` : null);
      ctx.readout('punkte', m === 'ueben' ? tr('qScore', { r: score.right, n: score.all }) : null);
    }

    function runCheck(): void {
      const res = checkTask(task, p.antwort);
      if (res === null) {
        badInput = true;
        ctx.announce(ctx.t('qBad'));
        return;
      }
      badInput = false;
      if (verdict === true) return;
      verdict = res;
      tries++;
      if (tries === 1) score = { right: score.right + (res ? 1 : 0), all: score.all + 1 };
      ctx.announce(ctx.t(res ? 'qOk' : 'qNo'));
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const m = mode();
        if (source !== 'sim' && (fresh || changed.has('s'))) {
          pos = p.s > 1 || (still() && m === 'ablauf') ? p.s - 1 + STILL[p.s - 1]! : 0;
          until = null;
        }
        if (fresh || changed.has('mode')) {
          // Ein Link auf einen bestimmten Schritt bleibt dort stehen, sonst läuft das Bild
          const fixed = m === 'ablauf' && p.s > 1;
          if (m === 'gift') pos = still() ? 5.6 : 0;
          if (MOVING.includes(m) && !fixed && !still()) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input' && changed.has('s')) ctx.clock.pause();
        if (!fresh && changed.has('g') && !still()) pos = 0;
        if (fresh || changed.has('o')) {
          cards = shuffled(seededRandom(p.o * 31));
          picked = [];
          checked = false;
        }
        if (fresh || changed.has('nr') || changed.has('niv')) {
          task = makeTask(p.nr, (p.niv === 'erhoeht' ? 'erhoeht' : 'grund') as Level);
          verdict = null;
          badInput = false;
          tries = 0;
          if (source === 'input' && p.antwort !== '') ctx.set({ antwort: '' });
        }
        if (changed.has('antwort')) {
          badInput = false;
          if (verdict === false) verdict = null;
        }
        surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${m}`));
        updateReadouts();
      },
      action(id) {
        if (id === 'step') showStep((Math.min(6, Math.floor(pos)) + 1) % 7);
        else if (id === 'order') {
          if (!picked.some(Boolean)) ctx.announce(ctx.t('orderFew'));
          checked = picked.some(Boolean);
          if (checked) {
            const n = picked.filter((x, i) => x === STEPS[i]).length;
            ctx.announce(n === STEPS.length ? ctx.t('orderOk') : tr('orderNo', { n }));
          }
        } else if (id === 'mix') ctx.set({ o: p.o >= 99 ? 1 : p.o + 1 });
        else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ nr: p.nr >= 999 ? 1 : p.nr + 1, antwort: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        const m = mode();
        time += h;
        if (!MOVING.includes(m)) {
          ctx.clock.pause();
          return;
        }
        if (m === 'ablauf' || m === 'gift') {
          const before = Math.floor(pos);
          pos += h * SPEED * (m === 'gift' ? 1.5 : 1);
          if (until !== null && pos >= until) {
            pos = until;
            until = null;
            ctx.clock.pause();
          }
          if (pos >= 7) pos = 0;
          if (m === 'ablauf' && Math.floor(pos) !== before) {
            ctx.set({ s: Math.floor(pos) + 1 });
            updateReadouts();
          }
        }
      },
      resetTime() {
        time = 0;
        pos = 0;
        until = null;
      },
      hiddenChange: () => updateReadouts(),
      render() {
        const g = surface.begin();
        const W = surface.width;
        const H = surface.height;
        hits = [];
        grabs = [];
        const v: PanelView = {
          g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          grab: (id, r, move, end) => grabs.push({ id, r, move, end }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: still(),
          hide: ctx.hidden,
        };
        const m = mode();
        if (m === 'ueben') {
          keySig = '';
          const lang = ctx.lang === 'en' ? 'en' : 'de';
          const f = task.figure;
          sheet.draw(W, H, {
            n: p.nr,
            advanced: task.level === 'erhoeht',
            question: task.question[lang],
            choices: task.choices?.map((c) => c[lang]) ?? null,
            unit: task.unit,
            answer: p.antwort,
            badInput,
            verdict,
            tries,
            solution: task.solution[lang],
            score,
            figure:
              f === undefined
                ? null
                : (r) => {
                    drawSynapse({ ...v, still: true, time: 0.4 }, r, { pos: f, drug: 'ohne' });
                    synapseLabels(v, r, tr('muscle'));
                  },
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        if (m === 'ablauf') drawFlow(v, r, { pos });
        else if (m === 'ordnen') drawOrder(v, r, { cards, picked, checked });
        else if (m === 'art') drawKinds(v, r, { typ: p.typ as Kind });
        else if (m === 'summe') drawSum(v, r, { e: p.e, i: p.i, dt: p.dt, setDt: (x) => ctx.set({ dt: Math.round(x) }) });
        else drawDrugs(v, r, { pos, g: p.g as DrugId });
        const targets: Hit[] = ctx.locked ? [] : hits.filter((h) => h.label);
        const sig = `${m}|${targets.length}`;
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) })));
        }
      },
      destroy() {
        surface.destroy();
      },
    };
  },
});
