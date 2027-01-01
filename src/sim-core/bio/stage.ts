/**
 * Bühne der Biologie-Simulationen: Zeichenfläche, Tippen und Ziehen, Tastatur,
 * Zeichenumgebung (`PanelView`) und die ganze Übungsansicht. Eine Simulation liefert
 * nur noch ihre Ansichten.
 *
 * Erwartet die Parameter `mode` (Übungsansicht heißt `ueben`) und `QUIZ_PARAMS`, die
 * Knöpfe `QUIZ_ACTIONS` und Texte aus `bioStrings` mit `canvas` und `canvas_<Ansicht>`.
 */
import { prefersReducedMotion } from '../anim';
import { Surface, type Rect } from '../surface';
import { TaskSheet } from '../task-sheet';
import type { SimContext, SimInstance, UpdateSource } from '../types';
import type { PanelView } from './panel';
import { checkAnswer, type BioTask, type Level } from './tasks';

interface StageParams {
  mode: string;
  niv: string;
  nr: number;
  antwort: string;
}

export interface BioStageOptions<F> {
  /** Entwurfsgröße für `autoZoom` */
  size?: readonly [number, number];
  makeTask: (n: number, level: Level) => BioTask<F>;
  drawFigure?: (v: PanelView, r: Rect, f: F) => void;
  /** zeichnet die Ansicht `mode` (alle außer `ueben`) */
  draw: (v: PanelView, r: Rect, mode: string) => void;
  /** Tippfläche mit dieser Kennung wurde gewählt */
  tap?: (id: string) => void;
  /** läuft die Uhr in dieser Ansicht? Ohne Angabe: immer */
  moving?: (mode: string) => boolean;
  /** Zeitschritt in Sekunden, höchstens 0,05 */
  tick?: (dt: number) => void;
  /** `fresh`: Start oder geladener Link; `entered`: Ansicht gewechselt */
  update?: (changed: ReadonlySet<string>, source: UpdateSource, info: { fresh: boolean; entered: boolean }) => void;
  readouts?: (mode: string) => void;
  action?: (id: string) => void;
  reset?: () => void;
}

export function bioStage<V, F>(context: SimContext<V>, o: BioStageOptions<F>): SimInstance {
  // Die gemeinsamen Parameter sind in jeder Simulation dieselben
  const ctx = context as unknown as SimContext<StageParams>;
  const surface = new Surface(ctx, ctx.t('canvas'));
  surface.autoZoom(...(o.size ?? [740, 475]));
  const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ antwort: String(i + 1) }));
  const p = ctx.params;
  const still = () => prefersReducedMotion();
  const tr: PanelView['tr'] = (key, vars = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
  const runs = () => p.mode !== 'ueben' && !still() && (o.moving?.(p.mode) ?? true);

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
  let active: string | null = null;
  const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  // zuletzt Gezeichnetes liegt oben
  const at = <T extends { r: Rect }>(list: readonly T[], x: number, y: number): T | undefined => (ctx.locked ? undefined : [...list].reverse().find((h) => inside(h.r, x, y)));
  const tap = (id: string) => {
    o.tap?.(id);
    ctx.requestRender();
  };
  const pointer: Parameters<Surface['addTarget']>[0] = {
    contains: (x, y) => !!at(hits, x, y) || !!at(grabs, x, y),
    pointerDown(e) {
      const h = at(hits, e.px, e.py);
      if (h) {
        tap(h.id);
        return true;
      }
      const g = at(grabs, e.px, e.py);
      if (!g) return false;
      active = g.id;
      g.move(e.px, e.py);
      ctx.requestRender();
      return true;
    },
    pointerMove(e) {
      if (active === null) return;
      grabs.find((g) => g.id === active)?.move(e.px, e.py);
      ctx.requestRender();
    },
    pointerUp() {
      const g = grabs.find((x) => x.id === active);
      active = null;
      g?.end?.();
      ctx.requestRender();
    },
    hover(e) {
      surface.setCursor(e ? (at(hits, e.px, e.py) ? 'pointer' : at(grabs, e.px, e.py) ? 'grab' : '') : '');
    },
    wheel: () => false,
  };
  surface.addTarget(pointer);

  let time = 0;
  let task = o.makeTask(1, 'grund');
  let verdict: boolean | null = null;
  let badInput = false;
  let tries = 0;
  let score = { right: 0, all: 0 };
  let keySig = '';

  function readouts(): void {
    o.readouts?.(p.mode);
    ctx.readout('punkte', p.mode === 'ueben' ? tr('qScore', { r: score.right, n: score.all }) : null);
  }

  function check(): void {
    const res = checkAnswer(task, p.antwort);
    badInput = res === null;
    if (res === null) {
      ctx.announce(ctx.t('qBad'));
      return;
    }
    if (verdict === true) return;
    verdict = res;
    tries++;
    if (tries === 1) score = { right: score.right + (res ? 1 : 0), all: score.all + 1 };
    ctx.announce(ctx.t(res ? 'qOk' : 'qNo'));
  }

  function drawQuiz(v: PanelView, W: number, H: number): void {
    keySig = '';
    const f = task.figure;
    sheet.draw(W, H, {
      n: p.nr,
      advanced: task.level === 'erhoeht',
      question: task.question[v.lang],
      choices: task.choices?.map((c) => c[v.lang]) ?? null,
      unit: task.unit,
      answer: p.antwort,
      badInput,
      verdict,
      tries,
      solution: task.solution[v.lang],
      score,
      figure: f && o.drawFigure ? (r) => o.drawFigure!(v, r, f) : null,
    });
  }

  return {
    update(changed, source) {
      const fresh = source === 'init' || source === 'replace';
      const entered = fresh || changed.has('mode');
      o.update?.(changed, source, { fresh, entered });
      if (fresh || changed.has('nr') || changed.has('niv')) {
        task = o.makeTask(p.nr, p.niv === 'erhoeht' ? 'erhoeht' : 'grund');
        verdict = null;
        badInput = false;
        tries = 0;
        if (source === 'input' && p.antwort !== '') ctx.set({ antwort: '' });
      }
      if (changed.has('antwort')) {
        badInput = false;
        if (verdict === false) verdict = null;
      }
      if (runs()) {
        if (entered || changed.size > 0) ctx.clock.play();
      } else ctx.clock.pause();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${p.mode}`));
      readouts();
    },
    action(id) {
      if (id === 'check') check();
      else if (id === 'next') {
        ctx.set({ nr: p.nr >= 999 ? 1 : p.nr + 1, antwort: '' });
        return;
      } else o.action?.(id);
      if (runs()) ctx.clock.play();
      readouts();
      ctx.requestRender();
    },
    tick(dt) {
      const h = Math.min(dt, 0.05);
      time += h;
      o.tick?.(h);
    },
    resetTime() {
      time = 0;
      o.reset?.();
    },
    hiddenChange: readouts,
    render() {
      const g = surface.begin();
      const W = surface.width;
      const H = surface.height;
      hits = [];
      grabs = [];
      const v: PanelView = {
        g,
        th: ctx.theme,
        lang: ctx.lang === 'en' ? 'en' : 'de',
        fmt: ctx.fmt,
        tr,
        hit: (id, r, label) => hits.push({ id, r, label }),
        grab: (id, r, move, end) => grabs.push({ id, r, move, end }),
        image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
        time,
        still: still(),
        hide: ctx.hidden,
      };
      if (p.mode === 'ueben') {
        drawQuiz(v, W, H);
        return;
      }
      if (keySig === '') sheet.leave();
      o.draw(v, { x: 0, y: 0, w: W, h: H }, p.mode);
      const targets = ctx.locked ? [] : hits.filter((h) => h.label);
      const sig = `${p.mode}|${W}x${H}|${targets.map((h) => `${h.id}:${h.label}`).join('|')}`;
      if (sig !== keySig) {
        keySig = sig;
        ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) })));
      }
    },
    destroy() {
      surface.destroy();
    },
  };
}
