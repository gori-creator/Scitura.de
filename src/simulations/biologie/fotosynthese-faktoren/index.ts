import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { bubbles, gross, lightCompensation, limiting, net, respiration, surplus, type Factor, type LeafId, type LightColor } from './model';
import { C_MAX, drawCo2, drawLight, drawTemperature, I_MAX, optimumT, T_MAX, type LeafState } from './scene-blatt';
import { drawGreenhouse, drawLimit } from './scene-grenz';
import { drawTaskFigure } from './scene-quiz';
import { D_MAX, D_MIN, drawExperiment, RUN, type Measure } from './scene-versuch';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Level, type PhotoTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'versuch' | 'licht' | 'co2' | 'temp' | 'grenz' | 'haus' | 'ueben';
/** Ansichten mit einem einzelnen Blatt */
const LEAF: readonly string[] = ['licht', 'co2', 'temp'];
const WITH_I: readonly string[] = ['licht', 'co2', 'temp', 'grenz', 'haus'];
/** Beispielwerte im Diagramm, damit schon zu Beginn etwas zu vergleichen ist */
const EXAMPLES: readonly Measure[] = [80, 60].map((d) => ({ d, color: 'weiss' as const, n: bubbles(d), example: true }));

/**
 * Wovon die Fotosynthese abhängt: Versuch mit der Wasserpest, Lichtkurve, CO₂,
 * Temperatur, begrenzender Faktor, Gewächshaus und Aufgaben. Stoffkreislauf und
 * Gleichung: Simulation `zellatmung-fotosynthese`.
 */
export default defineSimulation({
  id: 'fotosynthese-faktoren',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: { bench: 'labortisch.webp', weed: 'wasserpest.webp', leaf: 'blatt.webp', sunLeaf: 'sonnenblatt.webp', shadeLeaf: 'schattenblatt.webp', lamp: 'pflanzenlampe.webp', greenhouse: 'gewaechshaus.webp' },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'versuch', label: L('Versuch: Wasserpest', 'Experiment: waterweed') },
        { value: 'licht', label: L('Licht', 'Light') },
        { value: 'co2', label: L('CO₂', 'CO₂') },
        { value: 'temp', label: L('Temperatur', 'Temperature') },
        { value: 'grenz', label: L('Was begrenzt?', 'What is limiting?') },
        { value: 'haus', label: L('Gewächshaus', 'Greenhouse') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'versuch',
    },
    { key: 'ab', type: 'number', label: L('Abstand der Lampe', 'Distance of the lamp'), min: D_MIN, max: D_MAX, step: 5, default: 40, unit: 'cm', visibleIf: (v) => v.mode === 'versuch' },
    {
      key: 'lf',
      type: 'choice',
      label: L('Lichtfarbe', 'Colour of light'),
      options: [
        { value: 'weiss', label: L('weiß', 'white') },
        { value: 'rot', label: L('rot', 'red') },
        { value: 'gruen', label: L('grün', 'green') },
        { value: 'blau', label: L('blau', 'blue') },
      ],
      default: 'weiss',
      visibleIf: (v) => v.mode === 'versuch',
    },
    { key: 'I', type: 'number', label: L('Licht in µmol/(m²·s)', 'Light in µmol/(m²·s)'), min: 0, max: I_MAX, step: 10, default: 500, visibleIf: (v) => WITH_I.includes(v.mode as string) },
    { key: 'C', type: 'number', label: L('CO₂ in ppm', 'CO₂ in ppm'), min: 50, max: C_MAX, step: 10, default: 420, visibleIf: (v) => v.mode === 'co2' || v.mode === 'grenz' || v.mode === 'haus' },
    { key: 'T', type: 'number', label: L('Temperatur', 'Temperature'), min: 0, max: T_MAX, step: 1, default: 25, unit: '°C', visibleIf: (v) => v.mode === 'temp' || v.mode === 'grenz' || v.mode === 'haus' },
    {
      key: 'blatt',
      type: 'choice',
      label: L('Blatt', 'Leaf'),
      options: [
        { value: 'sonne', label: L('Sonnenblatt', 'Sun leaf') },
        { value: 'schatten', label: L('Schattenblatt', 'Shade leaf') },
      ],
      default: 'sonne',
      visibleIf: (v) => v.mode === 'licht',
    },
    { key: 'gr', type: 'boolean', label: L('Schwaches Licht vergrößern', 'Enlarge weak light'), default: false, visibleIf: (v) => v.mode === 'licht' },
    { key: 'ein', type: 'boolean', label: L('Einfach: Worte statt Einheiten', 'Simple: words instead of units'), default: false, visibleIf: (v) => LEAF.includes(v.mode as string) || v.mode === 'grenz' || v.mode === 'haus' },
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
    { id: 'count', label: L('Eine Minute zählen', 'Count for one minute'), primary: true, visibleIf: (v) => v.mode === 'versuch' },
    { id: 'clear', label: L('Messwerte löschen', 'Clear measurements'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'winter', label: L('Zurück zum Wintertag', 'Back to the winter day'), visibleIf: (v) => v.mode === 'haus' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'versuch'
      ? L('Zieh die Lampe auf der Schiene und zähle dann eine Minute lang.', 'Drag the lamp along the rail, then count for one minute.')
      : LEAF.includes(v.mode as string)
        ? L('Zieh im Diagramm nach links und rechts.', 'Drag left and right in the graph.')
        : v.mode === 'ueben'
          ? L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.')
          : L('Zieh die drei Regler im Bild.', 'Drag the three sliders in the picture.'),
  readouts: [
    { key: 'brutto', label: L('Brutto-Fotosynthese', 'Gross photosynthesis'), spoiler: true },
    { key: 'atmung', label: L('Zellatmung', 'Respiration'), spoiler: true },
    { key: 'netto', label: L('Netto-Fotosynthese', 'Net photosynthesis'), spoiler: true },
    { key: 'komp', label: L('Lichtkompensationspunkt', 'Light compensation point'), spoiler: true },
    { key: 'opt', label: L('Temperaturoptimum (netto)', 'Temperature optimum (net)'), spoiler: true },
    { key: 'grenze', label: L('Es begrenzt', 'Limiting factor'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'nah', label: L('Lampe nah: 20 cm', 'Lamp close: 20 cm'), values: { mode: 'versuch', ab: 20, lf: 'weiss' } },
    { id: 'gruen', label: L('Grünes Licht', 'Green light'), values: { mode: 'versuch', ab: 20, lf: 'gruen' } },
    { id: 'dunkel', label: L('Blatt im Dunkeln', 'Leaf in the dark'), values: { mode: 'licht', I: 0, blatt: 'sonne' } },
    { id: 'komp', label: L('Lichtkompensationspunkt', 'Light compensation point'), values: { mode: 'licht', I: 30, blatt: 'sonne', gr: true } },
    { id: 'satt', label: L('Lichtsättigung', 'Light saturation'), values: { mode: 'licht', I: 1800, blatt: 'sonne' } },
    { id: 'schatten', label: L('Schattenblatt im Wald', 'Shade leaf in the forest'), values: { mode: 'licht', I: 50, blatt: 'schatten', gr: true } },
    { id: 'mehrco2', label: L('Mehr CO₂ bei starkem Licht', 'More CO₂ in strong light'), values: { mode: 'co2', I: 1000, C: 1000 } },
    { id: 'wenigco2', label: L('Mehr CO₂ bei schwachem Licht', 'More CO₂ in weak light'), values: { mode: 'co2', I: 50, C: 1000 } },
    { id: 'hitze', label: L('Hitzetag: 38 °C', 'Hot day: 38 °C'), values: { mode: 'temp', T: 38, I: 1000 } },
    { id: 'morgen', label: L('Kühler, heller Morgen', 'Cool, bright morning'), values: { mode: 'grenz', I: 1200, C: 420, T: 8 } },
    { id: 'wald', label: L('Warmer, dunkler Wald', 'Warm, dark forest'), values: { mode: 'grenz', I: 40, C: 420, T: 22 } },
    { id: 'mittag', label: L('Heller Sommertag', 'Bright summer day'), values: { mode: 'grenz', I: 1800, C: 420, T: 25 } },
    { id: 'winter', label: L('Gewächshaus im Winter', 'Greenhouse in winter'), values: { mode: 'haus', I: 400, C: 420, T: 16 } },
    { id: 'einfach', label: L('Einfach erklärt: Licht', 'Simply explained: light'), values: { mode: 'licht', I: 900, blatt: 'sonne', ein: true } },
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
    // Versuch: laufende Minute und Messwerte dieser Sitzung
    let run: number | null = null;
    let log: Measure[] = [...EXAMPLES];
    // Gewächshaus: bester Überschuss dieser Sitzung
    let best: number | null = null;
    // Üben
    let task: PhotoTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    const color = () => p.lf as LightColor;
    const leaf = (): LeafId => (mode() === 'licht' && p.blatt === 'schatten' ? 'schatten' : 'sonne');
    /** Bedingungen der Ansicht; nicht einstellbare Größen haben den Normalwert */
    const cond = () => {
      const m = mode();
      return { I: p.I, C: m === 'licht' || m === 'temp' ? 420 : p.C, T: m === 'licht' || m === 'co2' ? 25 : p.T };
    };

    function finishRun(): void {
      const n = bubbles(p.ab, color());
      log = [...log.filter((m) => m.d !== p.ab || m.color !== color()), { d: p.ab, color: color(), n }];
      run = null;
      ctx.announce(tr('sayRun', { n, d: fmt.num(p.ab, 0) }));
      ctx.requestRender();
    }

    function tap(_id: string): void {
      ctx.requestRender();
    }

    function updateReadouts(): void {
      const m = mode();
      const c = cond();
      const leafy = LEAF.includes(m) || m === 'grenz' || m === 'haus';
      const show = leafy && !p.ein;
      const val = (x: number) => `${fmt.num(x, 1)} ${ctx.t('unit')}`;
      ctx.readout('brutto', show ? val(gross(c, leaf())) : null);
      ctx.readout('atmung', show ? val(respiration(c.T, leaf())) : null);
      ctx.readout('netto', show ? val(net(c, leaf())) : null);
      const comp = lightCompensation(c.C, c.T, leaf());
      ctx.readout('komp', m === 'licht' && show ? (comp === null ? ctx.t('rdNever') : `${fmt.num(comp, 0)} ${ctx.t('unit')}`) : null);
      ctx.readout('opt', m === 'temp' && show && p.I > 0 ? `${fmt.num(optimumT({ ...c, leaf: leaf() }), 0)} °C` : null);
      const lim = limiting(c);
      ctx.readout('grenze', m === 'grenz' ? (lim ? ctx.t(`f_${lim}`) : '–') : null);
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
        if (fresh || changed.has('mode')) {
          run = null;
          if (m !== 'ueben' && !still()) ctx.clock.play();
          else ctx.clock.pause();
          if (m === 'haus' && source === 'input' && changed.has('mode')) {
            // Einstieg am trüben Wintertag mit etwas Heizung
            ctx.set({ I: 200, C: 420, T: 12 });
            best = null;
          }
        }
        if (changed.has('ab') || changed.has('lf')) run = null;
        if (m === 'haus') {
          const s = surplus(cond());
          if (best === null || s > best) best = s;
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
        if (id === 'count') {
          if (still()) finishRun();
          else {
            run = 0;
            ctx.clock.play();
          }
        } else if (id === 'clear') {
          run = null;
          log = [];
        } else if (id === 'winter') {
          best = null;
          ctx.set({ I: 200, C: 420, T: 12 });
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
        time += h;
        if (run !== null) {
          run += h / RUN;
          if (run >= 1) finishRun();
        } else if (still() || mode() === 'ueben') ctx.clock.pause();
      },
      resetTime() {
        time = 0;
        run = null;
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
            // ohne Foto bleibt die Gewächshaus-Aufgabe ohne Bild
            figure: f && (f.type !== 'haus' || ctx.images.get('greenhouse')) ? (r) => drawTaskFigure(v, r, f) : null,
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        const set = (key: Factor, value: number) => ctx.set({ [key]: value });
        const c = cond();
        if (m === 'versuch') drawExperiment(v, r, { d: p.ab, color: color(), run, log, setD: (d) => ctx.set({ ab: d }) });
        else if (m === 'grenz') drawLimit(v, r, { ...c, easy: p.ein, set });
        else if (m === 'haus') drawGreenhouse(v, r, { ...c, easy: p.ein, best, set });
        else {
          const s: LeafState = { ...c, leaf: leaf(), easy: p.ein, zoom: p.gr, set };
          if (m === 'licht') drawLight(v, r, s);
          else if (m === 'co2') drawCo2(v, r, s);
          else drawTemperature(v, r, s);
        }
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
