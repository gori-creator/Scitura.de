import { defineSimulation, prefersReducedMotion, seededRandom, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { at, balance, run, STD, WILD, wild, YEARS, type Run, type Wild } from './model';
import { DATA_YEARS, drawData } from './scene-daten';
import { drawCurves, drawCut, drawFigure, drawLimit } from './scene-kurven';
import { drawWild } from './scene-raum';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Level, type PreyTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'raum' | 'kurven' | 'eingriff' | 'grenze' | 'daten' | 'ueben';
/** Jahre je Sekunde */
const SPEED: Partial<Record<Mode, number>> = { raum: 1.1, kurven: 4, eingriff: 4, grenze: 4, daten: 4 };
/** Jahr, in dem der Eingriff beginnt */
const CUT_AT = 20;
const curves = (m: unknown) => m === 'kurven' || m === 'eingriff' || m === 'grenze';

/**
 * Räuber und Beute: Lebensraum mit einzelnen Tieren, Kurven mit den Lotka-Volterra-Regeln,
 * Eingriff, begrenzte Nahrung, Vergleich mit Luchs und Schneeschuhhase, Aufgaben.
 */
export default defineSimulation({
  id: 'raeuber-beute',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: { meadow: 'wiese.webp', wood: 'wald.webp', hare: 'feldhase.webp', fox: 'fuchs.webp', hedge: 'verstecke-hecke.webp', ledger: 'kontorbuch.webp' },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'raum', label: L('Lebensraum', 'Habitat') },
        { value: 'kurven', label: L('Kurven und Regeln', 'Curves and rules') },
        { value: 'eingriff', label: L('Eingriff', 'Intervention') },
        { value: 'grenze', label: L('Nahrung ist begrenzt', 'Food is limited') },
        { value: 'daten', label: L('Modell und Wirklichkeit', 'Model and reality') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'raum',
    },
    { key: 'n0', type: 'number', label: L('Hasen am Start', 'Hares at the start'), min: 10, max: 160, step: 10, default: 60, visibleIf: (v) => v.mode === 'raum' || curves(v.mode) },
    { key: 'p0', type: 'number', label: L('Füchse am Start', 'Foxes at the start'), min: 0, max: 40, step: 1, default: 8, visibleIf: (v) => v.mode === 'raum' || curves(v.mode) },
    {
      key: 'ver',
      type: 'choice',
      label: L('Verstecke', 'Hiding places'),
      options: [
        { value: 'ja', label: L('mit Hecken', 'with hedges') },
        { value: 'nein', label: L('ohne Hecken', 'no hedges') },
      ],
      default: 'ja',
      visibleIf: (v) => v.mode === 'raum',
    },
    { key: 'r', type: 'number', label: L('Vermehrung der Beute (je Jahr)', 'Reproduction of prey (per year)'), min: 0.2, max: 0.8, step: 0.05, default: STD.r, visibleIf: (v) => v.mode === 'kurven' },
    { key: 'a', type: 'number', label: L('Jagderfolg der Räuber', 'Hunting success of predators'), min: 0.01, max: 0.04, step: 0.005, default: STD.a, visibleIf: (v) => v.mode === 'kurven' },
    { key: 'm', type: 'number', label: L('Sterberate der Räuber (je Jahr)', 'Death rate of predators (per year)'), min: 0.2, max: 0.8, step: 0.05, default: STD.m, visibleIf: (v) => v.mode === 'kurven' },
    { key: 'd', type: 'number', label: L('Zusätzliche Verluste (je Jahr)', 'Additional losses (per year)'), min: 0, max: 0.3, step: 0.05, default: 0.1, visibleIf: (v) => v.mode === 'eingriff' },
    { key: 'K', type: 'number', label: L('Nahrung reicht für … Hasen', 'Food is enough for … hares'), min: 100, max: 800, step: 50, default: 400, visibleIf: (v) => v.mode === 'grenze' },
    { key: 'j', type: 'number', label: L('Jahr', 'Year'), min: 0, max: YEARS, step: 1, default: 0, visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'sd', type: 'number', label: L('Zufall Nr.', 'Random no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => v.mode === 'raum' },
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
    { id: 'dice', label: L('Neu würfeln', 'Roll again'), primary: true, visibleIf: (v) => v.mode === 'raum' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'raum'
      ? L('Starte die Jahre. Vergleiche mit und ohne Hecken und ohne Füchse.', 'Start the years. Compare with and without hedges and without foxes.')
      : v.mode === 'kurven'
        ? L('Zieh an den Reglern. Tippe Regel 1 und Regel 2 an.', 'Drag the sliders. Tap rule 1 and rule 2.')
        : v.mode === 'eingriff'
          ? L('Zieh am Regler und vergleiche die Mittelwerte.', 'Drag the slider and compare the means.')
          : v.mode === 'grenze'
            ? L('Zieh am Regler und nimm die Füchse weg.', 'Drag the slider and remove the foxes.')
            : v.mode === 'daten'
              ? L('Tippe Felle, Versuch und Vergleich an.', 'Tap furs, experiment and comparison.')
              : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'hasen', label: L('Hasen', 'Hares'), spoiler: true },
    { key: 'fuechse', label: L('Füchse', 'Foxes'), spoiler: true },
    { key: 'mn', label: L('Mittel Beute', 'Mean prey'), spoiler: true },
    { key: 'mp', label: L('Mittel Räuber', 'Mean predators'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'hecken', label: L('Wiese mit Hecken', 'Meadow with hedges'), values: { mode: 'raum', n0: 60, p0: 8, ver: 'ja', sd: 1, j: 0 } },
    { id: 'offen', label: L('Wiese ohne Hecken', 'Meadow without hedges'), values: { mode: 'raum', n0: 60, p0: 8, ver: 'nein', sd: 1, j: 0 } },
    { id: 'ohne', label: L('Keine Füchse', 'No foxes'), values: { mode: 'raum', n0: 20, p0: 0, ver: 'ja', sd: 1, j: 0 } },
    { id: 'standard', label: L('Kurven im Modell', 'Curves in the model'), values: { mode: 'kurven', n0: 120, p0: 20, r: 0.5, a: 0.02, m: 0.4, j: 0 } },
    { id: 'schnell', label: L('Beute vermehrt sich schneller', 'Prey reproduces faster'), values: { mode: 'kurven', n0: 120, p0: 20, r: 0.8, a: 0.02, m: 0.4, j: 60 } },
    { id: 'gift', label: L('Gift gegen beide Arten', 'Poison against both species'), values: { mode: 'eingriff', n0: 100, p0: 25, d: 0.1, j: 0 } },
    { id: 'k400', label: L('Nahrung für 400 Hasen', 'Food for 400 hares'), values: { mode: 'grenze', n0: 120, p0: 20, K: 400, j: 0 } },
    { id: 'allein', label: L('Begrenzte Nahrung ohne Füchse', 'Limited food without foxes'), values: { mode: 'grenze', n0: 20, p0: 0, K: 400, j: 0 } },
    { id: 'luchs', label: L('Luchs und Schneeschuhhase', 'Lynx and snowshoe hare'), values: { mode: 'daten', j: 0 } },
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
    /** Jahr mit Nachkommastellen für die Bewegung */
    let pos = 0;
    let field: Wild = wild(60, 8, true, seededRandom(1));
    let line: Run = { n: [0], p: [0] };
    let rule: 1 | 2 = 1;
    let topic: 1 | 2 | 3 = 1;
    // Üben
    let task: PreyTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    const end = () => (mode() === 'raum' ? WILD.years : mode() === 'daten' ? DATA_YEARS : YEARS);
    /** Werte des Modells in der laufenden Ansicht */
    const setup = () => {
      const m = mode();
      return m === 'kurven' ? { r: p.r, a: p.a, m: p.m, K: 0 } : { r: STD.r, a: STD.a, m: STD.m, K: m === 'grenze' ? p.K : 0 };
    };
    function compute(): void {
      if (mode() === 'raum') field = wild(p.n0, p.p0, p.ver === 'ja', seededRandom(p.sd * 131 + 7));
      else line = run({ ...setup(), n0: p.n0, p0: p.p0, d: mode() === 'eingriff' ? p.d : 0, at: CUT_AT });
    }
    function setPos(x: number): void {
      ctx.clock.pause();
      pos = Math.round(x);
      ctx.set({ j: pos });
      updateReadouts();
    }
    /** von vorn laufen lassen; ohne Bewegung gleich das Ende zeigen */
    function restart(): void {
      pos = still() ? end() : 0;
      ctx.set({ j: pos });
      if (!still()) ctx.clock.play();
    }
    function slide(key: 'r' | 'a' | 'm' | 'd' | 'K', x: number, step: number): void {
      ctx.set({ [key]: Number((Math.round(x / step) * step).toFixed(3)) });
      if (pos === 0) setPos(end());
      compute();
      updateReadouts();
    }

    function tap(id: string): void {
      const [what, a] = id.split('_') as [string, string];
      if (what === 'v') {
        ctx.set({ ver: a as 'ja' | 'nein' });
        compute();
        restart();
      } else if (what === 'w') {
        ctx.set({ p0: a === 'ja' ? 20 : 0 });
        compute();
        restart();
      } else if (what === 'r') {
        rule = Number(a) as 1 | 2;
        ctx.announce(ctx.t(ctx.hidden ? 'curveAsk' : `ruleT${rule}`));
      } else if (what === 'q') {
        topic = Number(a) as 1 | 2 | 3;
        ctx.announce(ctx.t(ctx.hidden ? 'dataAsk' : `tpT${topic}`));
      }
      updateReadouts();
      ctx.requestRender();
    }

    function updateReadouts(): void {
      const m = mode();
      const src = m === 'raum' ? field : line;
      const live = m === 'raum' || curves(m);
      ctx.readout('hasen', live ? fmt.num(at(src.n, pos), 0) : null);
      ctx.readout('fuechse', live ? fmt.num(at(src.p, pos), 0) : null);
      const e = balance({ ...setup(), d: m === 'eingriff' && pos >= CUT_AT ? p.d : 0 });
      const mean = (m === 'kurven' || m === 'eingriff') && p.p0 > 0;
      ctx.readout('mn', mean ? fmt.num(e.n, 1) : null);
      ctx.readout('mp', mean ? fmt.num(e.p, 1) : null);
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
        const any = (...k: string[]) => fresh || k.some((x) => changed.has(x as never));
        if (any('mode', 'n0', 'p0', 'ver', 'r', 'a', 'm', 'd', 'K', 'sd')) compute();
        if (source !== 'sim' && any('j', 'mode')) {
          pos = Math.min(end(), p.j);
          if (source === 'input' && pos !== p.j) ctx.set({ j: pos });
        }
        if (any('mode')) {
          if (m === 'ueben') ctx.clock.pause();
          else if (source === 'input') restart();
          // Ein Link auf ein bestimmtes Jahr bleibt dort stehen, sonst laufen die Jahre
          else if (pos === 0 && !still()) ctx.clock.play();
          else {
            if (pos === 0) pos = end();
            ctx.clock.pause();
          }
        } else if (source === 'input') {
          if (changed.has('j')) ctx.clock.pause();
          else if (any('n0', 'p0', 'ver', 'sd', 'r', 'a', 'm', 'd', 'K') && pos === 0) restart();
        }
        if (any('nr', 'niv')) {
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
        if (id === 'dice') {
          ctx.set({ sd: p.sd >= 99 ? 1 : p.sd + 1 });
          compute();
          restart();
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ nr: p.nr >= 999 ? 1 : p.nr + 1, antwort: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        const speed = SPEED[mode()];
        time += h;
        if (!speed) {
          ctx.clock.pause();
          return;
        }
        const max = end();
        if (pos >= max) pos = 0;
        const before = Math.floor(pos);
        pos = Math.min(max, pos + h * speed);
        if (Math.floor(pos) !== before) {
          ctx.set({ j: Math.floor(pos) });
          updateReadouts();
        }
        if (pos >= max) ctx.clock.pause();
      },
      resetTime() {
        time = 0;
        pos = 0;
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
            figure: f === undefined ? null : (r) => drawFigure(v, r, f),
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        const base = setup();
        if (m === 'raum') drawWild(v, r, { w: field, t: pos, cover: p.ver === 'ja', p0: p.p0, setT: setPos });
        else if (m === 'kurven') drawCurves(v, r, { run: line, t: pos, r: p.r, a: p.a, m: p.m, rule, set: (key, x) => slide(key, x, key === 'a' ? 0.005 : 0.05), setT: setPos });
        else if (m === 'eingriff') drawCut(v, r, { run: line, t: pos, d: p.d, at: CUT_AT, before: balance(base), after: balance({ ...base, d: p.d }), setD: (x) => slide('d', x, 0.05), setT: setPos });
        else if (m === 'grenze') drawLimit(v, r, { run: line, t: pos, K: p.K, foxes: p.p0 > 0, end: p.p0 > 0 ? balance(base) : { n: p.K, p: 0 }, setK: (x) => slide('K', x, 50), setT: setPos });
        else drawData(v, r, { t: pos, topic, setT: setPos });
        const targets: Hit[] = ctx.locked ? [] : hits.filter((h) => h.label);
        const sig = `${m}|${targets.map((h) => h.id).join()}`;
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
