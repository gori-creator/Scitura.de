import { defineSimulation, prefersReducedMotion, seededRandom, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { at, birdPick, course, darkShare, dish, distribution, drift, firstMoths, FORM_GENS, GENS, HUNT_EAT, isDark, offspring, stats, type Form, type Moth, type Phase } from './model';
import { drawCourse, drawHunt, drawTree } from './scene-falter';
import { drawDrift, drawFormFigure, drawForms } from './scene-form';
import { drawDishView } from './scene-mittel';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Level, type SelectionTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'jagd' | 'verlauf' | 'bakt' | 'form' | 'drift' | 'ueben';
/** Ansichten, in denen sich etwas bewegt */
const MOVING: readonly string[] = ['jagd', 'verlauf', 'bakt', 'form', 'drift'];
/** Generationen je Sekunde */
const SPEED: Partial<Record<Mode, number>> = { verlauf: 4, drift: 4, form: 1.4 };
/** Phasen der Behandlung je Sekunde */
const PHASE_SPEED = 0.36;

/**
 * Natürliche Selektion: Falter jagen, Häufigkeiten über Generationen, Antibiotikum,
 * Formen der Selektion, Gendrift und Aufgaben.
 */
export default defineSimulation({
  id: 'selektion',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: { dish: 'petrischale.webp', mothLight: 'birkenspanner-hell.webp', mothDark: 'birkenspanner-dunkel.webp', tit: 'kohlmeise.webp', finch: 'grundfink.webp', barkLight: 'birkenrinde-hell.webp', barkDark: 'birkenrinde-dunkel.webp' },
  animated: true,
  animatedIf: (v) => MOVING.includes(v.mode as string),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'jagd', label: L('Räuber spielen', 'Play the predator') },
        { value: 'verlauf', label: L('Generationen', 'Generations') },
        { value: 'bakt', label: L('Antibiotikum', 'Antibiotic') },
        { value: 'form', label: L('Formen der Selektion', 'Forms of selection') },
        { value: 'drift', label: L('Zufall', 'Chance') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'jagd',
    },
    {
      key: 'stamm',
      type: 'choice',
      label: L('Baumstamm', 'Tree trunk'),
      options: [
        { value: 'hell', label: L('hell', 'light') },
        { value: 'dunkel', label: L('dunkel', 'dark') },
      ],
      default: 'dunkel',
      visibleIf: (v) => v.mode === 'jagd',
    },
    { key: 'wh', type: 'number', label: L('Helle Falter überleben', 'Light moths survive'), min: 10, max: 100, step: 5, default: 60, unit: '%', visibleIf: (v) => v.mode === 'verlauf' },
    { key: 'wd', type: 'number', label: L('Dunkle Falter überleben', 'Dark moths survive'), min: 10, max: 100, step: 5, default: 100, unit: '%', visibleIf: (v) => v.mode === 'verlauf' },
    { key: 'p', type: 'number', label: L('Dunkles Allel am Start', 'Dark allele at the start'), min: 0, max: 100, step: 5, default: 5, unit: '%', visibleIf: (v) => v.mode === 'verlauf' },
    { key: 'w', type: 'number', label: L('Umwelt wechselt in Generation (0 = nie)', 'Environment changes in generation (0 = never)'), min: 0, max: 35, step: 5, default: 0, visibleIf: (v) => v.mode === 'verlauf' },
    {
      key: 'n',
      type: 'choice',
      label: L('Größe der Population', 'Population size'),
      options: [
        { value: 'gross', label: L('sehr groß', 'very large') },
        { value: '500', label: L('500 Tiere', '500 animals') },
        { value: '50', label: L('50 Tiere', '50 animals') },
      ],
      default: 'gross',
      visibleIf: (v) => v.mode === 'verlauf',
    },
    { key: 'gen', type: 'number', label: L('Generation', 'Generation'), min: 0, max: GENS, step: 1, default: 0, visibleIf: (v) => v.mode === 'verlauf' || v.mode === 'drift' },
    { key: 'res', type: 'number', label: L('Resistente Zellen am Start', 'Resistant cells at the start'), min: 0, max: 10, step: 1, default: 4, visibleIf: (v) => v.mode === 'bakt' },
    {
      key: 'mittel',
      type: 'choice',
      label: L('Antibiotikum', 'Antibiotic'),
      options: [
        { value: 'ja', label: L('mit', 'with') },
        { value: 'nein', label: L('ohne', 'without') },
      ],
      default: 'ja',
      visibleIf: (v) => v.mode === 'bakt',
    },
    { key: 'ph', type: 'number', label: L('Phase', 'Phase'), min: 1, max: 3, step: 1, default: 1, visibleIf: (v) => v.mode === 'bakt' },
    {
      key: 'f',
      type: 'choice',
      label: L('Form', 'Form'),
      options: [
        { value: 'stab', label: L('stabilisierend', 'stabilising') },
        { value: 'richt', label: L('gerichtet', 'directional') },
        { value: 'auf', label: L('aufspaltend', 'disruptive') },
      ],
      default: 'richt',
      visibleIf: (v) => v.mode === 'form',
    },
    { key: 'st', type: 'number', label: L('Stärke der Selektion', 'Strength of selection'), min: 1, max: 3, step: 1, default: 2, visibleIf: (v) => v.mode === 'form' },
    { key: 'gf', type: 'number', label: L('Generation', 'Generation'), min: 0, max: FORM_GENS, step: 1, default: 0, visibleIf: (v) => v.mode === 'form' },
    {
      key: 'nd',
      type: 'choice',
      label: L('Tiere je Insel', 'Animals per island'),
      options: [
        { value: '10', label: L('10', '10') },
        { value: '50', label: L('50', '50') },
        { value: '500', label: L('500', '500') },
      ],
      default: '10',
      visibleIf: (v) => v.mode === 'drift',
    },
    { key: 'sd', type: 'number', label: L('Zufall Nr.', 'Random no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => v.mode === 'jagd' || v.mode === 'drift' || (v.mode === 'verlauf' && v.n !== 'gross') },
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
    { id: 'nextgen', label: L('Nächste Generation', 'Next generation'), primary: true, visibleIf: (v) => v.mode === 'jagd' },
    { id: 'bird', label: L('Vogel jagt für dich', 'Bird hunts for you'), visibleIf: (v) => v.mode === 'jagd' },
    { id: 'again', label: L('Neu anfangen', 'Start again'), visibleIf: (v) => v.mode === 'jagd' },
    { id: 'phase', label: L('Nächste Phase', 'Next phase'), primary: true, visibleIf: (v) => v.mode === 'bakt' },
    { id: 'dice', label: L('Neu würfeln', 'Roll again'), primary: true, visibleIf: (v) => v.mode === 'drift' || (v.mode === 'verlauf' && v.n !== 'gross') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'jagd'
      ? L('Tippe die Falter an, die dir zuerst auffallen. Nach 15 folgt die nächste Generation.', 'Tap the moths you notice first. After 15 comes the next generation.')
      : v.mode === 'verlauf'
        ? L('Zieh an den Reglern und im Diagramm.', 'Drag the sliders and in the chart.')
        : v.mode === 'bakt'
          ? L('Tippe die drei Phasen an und vergleiche mit und ohne Mittel.', 'Tap the three phases and compare with and without the drug.')
          : v.mode === 'form'
            ? L('Wähle eine Form der Selektion und starte die Generationen.', 'Choose a form of selection and start the generations.')
            : v.mode === 'drift'
              ? L('Vergleiche 10, 50 und 500 Tiere. Zieh im Diagramm.', 'Compare 10, 50 and 500 animals. Drag in the chart.')
              : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'dunkel', label: L('Dunkle Falter', 'Dark moths'), spoiler: true },
    { key: 'allel', label: L('Dunkles Allel', 'Dark allele'), spoiler: true },
    { key: 'resi', label: L('Resistente Zellen', 'Resistant cells'), spoiler: true },
    { key: 'mittelwert', label: L('Mittlere Schnabelhöhe', 'Mean beak depth'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'hell', label: L('Jagd am hellen Stamm', 'Hunt on a light trunk'), values: { mode: 'jagd', stamm: 'hell', sd: 1 } },
    { id: 'russ', label: L('Rußige Stämme', 'Sooty trunks'), values: { mode: 'verlauf', wh: 60, wd: 100, p: 5, w: 0, n: 'gross', gen: 0 } },
    { id: 'sauber', label: L('Die Luft wird wieder sauber', 'The air becomes clean again'), values: { mode: 'verlauf', wh: 60, wd: 100, p: 5, w: 20, n: 'gross', gen: 0 } },
    { id: 'ohne', label: L('Keine dunkle Variante', 'No dark variant'), values: { mode: 'verlauf', wh: 60, wd: 100, p: 0, w: 0, n: 'gross', gen: 0 } },
    { id: 'resistent', label: L('Vier resistente Zellen', 'Four resistant cells'), values: { mode: 'bakt', res: 4, mittel: 'ja', ph: 3 } },
    { id: 'keine', label: L('Keine resistente Zelle', 'No resistant cell'), values: { mode: 'bakt', res: 0, mittel: 'ja', ph: 2 } },
    { id: 'stab', label: L('Stabilisierende Selektion', 'Stabilising selection'), values: { mode: 'form', f: 'stab', st: 2, gf: 0 } },
    { id: 'auf', label: L('Aufspaltende Selektion', 'Disruptive selection'), values: { mode: 'form', f: 'auf', st: 3, gf: 0 } },
    { id: 'klein', label: L('Zufall bei 10 Tieren', 'Chance with 10 animals'), values: { mode: 'drift', nd: '10', sd: 1, gen: 0 } },
    { id: 'gross', label: L('Zufall bei 500 Tieren', 'Chance with 500 animals'), values: { mode: 'drift', nd: '500', sd: 1, gen: 0 } },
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
    /** Generation (verlauf, drift, form) mit Nachkommastellen für die Bewegung */
    let pos = 0;
    /** Antibiotikum: 0…3, Phase und Fortschritt; hält am Ende der Phase an */
    let dpos = 0.5;
    // Räuber spielen
    let rand = seededRandom(1);
    let moths: Moth[] = firstMoths(rand);
    let history: number[] = [0.5];
    let gen = 0;
    let last: { i: number; t: number } | null = null;
    /** der Vogel frisst von selbst */
    let auto = false;
    let wait = 0;
    // berechnete Verläufe
    let line: number[] = [0];
    let lines: number[][] = [];
    // Üben
    let task: SelectionTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    const eaten = () => moths.filter((m) => m.eaten).length;
    const share = (list: readonly Moth[]) => list.filter(isDark).length / list.length;
    const genKey = () => (mode() === 'form' ? 'gf' : 'gen');
    const genMax = () => (mode() === 'form' ? FORM_GENS : GENS);

    function restartHunt(): void {
      rand = seededRandom(p.sd * 97 + 5);
      moths = firstMoths(rand);
      history = [share(moths)];
      gen = 0;
      last = null;
      auto = false;
    }
    function compute(): void {
      line = course({ p0: p.p / 100, wL: p.wh / 100, wD: p.wd / 100, change: p.w, N: p.n === 'gross' ? 0 : Number(p.n) }, seededRandom(p.sd * 131 + 3));
      lines = drift(Number(p.nd), seededRandom(p.sd * 59 + Number(p.nd)));
    }
    function eat(i: number): void {
      if (eaten() >= HUNT_EAT || !moths[i] || moths[i]!.eaten) return;
      moths[i]!.eaten = true;
      last = { i, t: 0 };
      ctx.announce(tr('goEat', { n: eaten() }));
      if (!still()) ctx.clock.play();
    }
    function nextGeneration(): void {
      auto = false;
      last = null;
      if (eaten() === 0) return;
      moths = offspring(moths, rand);
      gen++;
      history.push(share(moths));
      const d = moths.filter(isDark).length;
      ctx.announce(ctx.hidden ? tr('genN', { n: gen + 1 }) : tr('goGen', { h: moths.length - d, d }));
    }
    function bird(): void {
      if (eaten() >= HUNT_EAT) nextGeneration();
      if (still()) {
        while (eaten() < HUNT_EAT) moths[birdPick(moths, p.stamm === 'dunkel', rand)]!.eaten = true;
        return;
      }
      auto = true;
      wait = 0;
      ctx.clock.play();
    }
    /** eine Phase zeigen: sie läuft einmal ab und hält dann an */
    function showPhase(k: number): void {
      ctx.set({ ph: k });
      if (still() || k === 1) {
        dpos = k === 1 ? 0.5 : k - 0.001;
        ctx.clock.pause();
      } else {
        dpos = k - 1;
        ctx.clock.play();
      }
      ctx.announce(ctx.t(`ph_${k}`));
    }
    function setPos(x: number): void {
      ctx.clock.pause();
      pos = Math.round(x);
      ctx.set(mode() === 'form' ? { gf: pos } : { gen: pos });
      updateReadouts();
    }

    function tap(id: string): void {
      const cut = id.indexOf('_');
      const what = cut < 0 ? id : id.slice(0, cut);
      const a = id.slice(cut + 1);
      if (what === 'm') eat(Number(a));
      else if (what === 'next') nextGeneration();
      else if (what === 'p') showPhase(Number(a));
      else if (what === 'd') ctx.set({ mittel: a as 'ja' | 'nein' });
      else if (what === 'f') {
        ctx.set({ f: a as Form });
        restart();
      } else if (what === 'n') {
        ctx.set({ nd: a as '10' | '50' | '500' });
        compute();
        restart();
      }
      updateReadouts();
      ctx.requestRender();
    }
    /** Generationen von vorn laufen lassen; ohne Bewegung gleich das Ende zeigen */
    function restart(): void {
      pos = still() ? genMax() : 0;
      ctx.set(mode() === 'form' ? { gf: pos } : { gen: pos });
      if (!still()) ctx.clock.play();
    }

    function updateReadouts(): void {
      const m = mode();
      const pc = (x: number) => `${fmt.num(x * 100, 0)} %`;
      ctx.readout('dunkel', m === 'jagd' ? pc(share(moths.filter((x) => !x.eaten))) : m === 'verlauf' ? pc(darkShare(at(line, pos))) : null);
      ctx.readout('allel', m === 'verlauf' ? pc(at(line, pos)) : null);
      const d = dish(p.res, p.mittel === 'ja', p.ph as Phase);
      ctx.readout('resi', m === 'bakt' ? (d.res + d.sens ? `${fmt.num((100 * d.res) / (d.res + d.sens), 1)} %` : ctx.t('noneLeft')) : null);
      ctx.readout('mittelwert', m === 'form' ? `${fmt.num(stats(distribution(p.f as Form, p.st, pos)).mean, 1)} mm` : null);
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
        if (any('wh', 'wd', 'p', 'w', 'n', 'nd', 'sd')) compute();
        if (any('sd', 'stamm')) restartHunt();
        if (source !== 'sim') {
          if (any('gen', 'gf')) pos = m === 'form' ? p.gf : p.gen;
          if (any('ph') || changed.has('mittel') || changed.has('res')) dpos = p.ph === 1 ? 0.5 : p.ph - 0.001;
        }
        if (any('mode')) {
          const runs = m === 'verlauf' || m === 'drift' || m === 'form';
          if (source === 'input' && runs) restart();
          // Ein Link auf eine bestimmte Generation bleibt dort stehen, sonst läuft das Bild
          else if (runs && pos === 0 && !still()) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input' && (changed.has('gen') || changed.has('gf') || changed.has('ph'))) ctx.clock.pause();
        else if (source === 'input' && (changed.has('f') || changed.has('nd'))) restart();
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
        if (id === 'nextgen') {
          // ohne Jagd gibt es keine Auslese: Dann frisst zuerst der Vogel
          if (eaten() < HUNT_EAT) while (eaten() < HUNT_EAT) moths[birdPick(moths, p.stamm === 'dunkel', rand)]!.eaten = true;
          nextGeneration();
        } else if (id === 'bird') bird();
        else if (id === 'again') restartHunt();
        else if (id === 'phase') showPhase((p.ph % 3) + 1);
        else if (id === 'dice') {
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
        const m = mode();
        time += h;
        if (m === 'jagd') {
          if (last) {
            last.t += h;
            if (last.t < 0.45 && !auto) return;
            if (!auto) {
              last = null;
              ctx.clock.pause();
              return;
            }
          }
          // Start-Knopf: der Vogel jagt
          if (eaten() >= HUNT_EAT) {
            if (!last || last.t >= 0.45) {
              auto = false;
              last = null;
              ctx.clock.pause();
            }
            return;
          }
          auto = true;
          wait -= h;
          if (wait <= 0) {
            wait = 0.28;
            eat(birdPick(moths, p.stamm === 'dunkel', rand));
            updateReadouts();
          }
          return;
        }
        if (m === 'bakt') {
          const end = p.ph - 0.001;
          if (p.ph === 1) return;
          dpos = Math.min(end, dpos + h * PHASE_SPEED);
          if (dpos >= end) ctx.clock.pause();
          return;
        }
        const speed = SPEED[m];
        if (!speed) {
          ctx.clock.pause();
          return;
        }
        const max = genMax();
        if (pos >= max) pos = 0;
        const before = Math.floor(pos);
        pos = Math.min(max, pos + h * speed);
        if (Math.floor(pos) !== before) {
          ctx.set(genKey() === 'gf' ? { gf: Math.floor(pos) } : { gen: Math.floor(pos) });
          updateReadouts();
        }
        if (pos >= max) ctx.clock.pause();
      },
      resetTime() {
        time = 0;
        pos = 0;
        dpos = p.ph === 1 ? 0.5 : p.ph - 1;
        restartHunt();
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
                    if ('tree' in f) drawTree({ ...v, still: true }, r, f.tree);
                    else drawFormFigure(v, r, f.form);
                  },
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        if (m === 'jagd') drawHunt(v, r, { moths, dark: p.stamm === 'dunkel', gen, history, last });
        else if (m === 'verlauf') drawCourse(v, r, { p: line, pos, wL: p.wh / 100, wD: p.wd / 100, change: p.w, set: (key, x) => { ctx.set({ [key]: Math.round(x / 5) * 5 }); compute(); updateReadouts(); }, setPos });
        else if (m === 'bakt') drawDishView(v, r, { res: p.res, drug: p.mittel === 'ja', pos: dpos });
        else if (m === 'form') drawForms(v, r, { f: p.f as Form, st: p.st, gen: pos });
        else drawDrift(v, r, { lines, pos, N: Number(p.nd), setPos });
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
