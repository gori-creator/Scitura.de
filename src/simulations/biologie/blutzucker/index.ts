import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import { fit, label, type PanelView } from '../../../sim-core/bio';
import {
  drinkCurve,
  GAME_MINUTES,
  gameAuto,
  gameStep,
  mmol,
  newGame,
  release,
  shareInRange,
  simulateDay,
  TYPES,
  type Series,
  type Typ,
} from './model';
import { drawHand } from './scene-hand';
import { drawHormone, HORMONES, type HormoneId } from './scene-hormone';
import { drawKreis, LEVEL, ZUSTAND, type Zustand } from './scene-kreis';
import { drawStoerung } from './scene-stoerung';
import { clockText, drawTag, type MealKey } from './scene-tag';
import { drawZelle } from './scene-zelle';
import { STRINGS } from './strings';
import { checkTask, figureCurves, makeTask, type Level, type SugarTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'kreis' | 'zelle' | 'tag' | 'hand' | 'stoerung' | 'hormone' | 'ueben';
/** Spielzeit: Minuten je Sekunde */
const GAME_SPEED = 10;

/**
 * Blutzucker und Hormone: Regelkreis im Körper, Zelle mit Rezeptor und Transportern,
 * ein Tag mit Mahlzeiten und Bewegung, selbst regeln, Störungen, Hormone und Aufgaben.
 */
export default defineSimulation({
  id: 'blutzucker',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: {
    messgeraet: 'messgeraet.webp',
    getraenk: 'zuckergetraenk.webp',
    saft: 'saft.webp',
    fruehstueck: 'fruehstueck.webp',
    brot: 'brot.webp',
    fahrrad: 'fahrrad.webp',
    zucker: 'zuckerwuerfel.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'kreis', label: L('Regelkreis im Körper', 'Control loop in the body') },
        { value: 'zelle', label: L('An der Zelle', 'At the cell') },
        { value: 'tag', label: L('Ein Tag', 'One day') },
        { value: 'hand', label: L('Du regelst', 'You are in control') },
        { value: 'stoerung', label: L('Störungen', 'Disorders') },
        { value: 'hormone', label: L('Hormone im Überblick', 'Hormones at a glance') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'kreis',
    },
    {
      key: 'zustand',
      type: 'choice',
      label: L('Blutzucker', 'Blood sugar'),
      options: [
        { value: 'hoch', label: L('hoch', 'high') },
        { value: 'normal', label: L('normal', 'normal') },
        { value: 'niedrig', label: L('niedrig', 'low') },
      ],
      default: 'hoch',
      visibleIf: (v) => v.mode === 'kreis',
    },
    { key: 'insulin', type: 'boolean', label: L('Insulin vorhanden', 'Insulin present'), default: true, visibleIf: (v) => v.mode === 'zelle' },
    { key: 'rezeptor', type: 'boolean', label: L('Passender Rezeptor', 'Matching receptor'), default: true, visibleIf: (v) => v.mode === 'zelle' },
    { key: 'frueh', type: 'number', label: L('Frühstück um (0 = keins)', 'Breakfast at (0 = none)'), min: 0, max: 23, step: 0.5, default: 7, unit: 'h', visibleIf: (v) => v.mode === 'tag' },
    { key: 'essen', type: 'number', label: L('Mittagessen um (0 = keins)', 'Lunch at (0 = none)'), min: 0, max: 23, step: 0.5, default: 12.5, unit: 'h', visibleIf: (v) => v.mode === 'tag' },
    { key: 'abend', type: 'number', label: L('Abendessen um (0 = keins)', 'Dinner at (0 = none)'), min: 0, max: 23, step: 0.5, default: 18.5, unit: 'h', visibleIf: (v) => v.mode === 'tag' },
    { key: 'sport', type: 'number', label: L('Bewegung (1 h) ab (0 = keine)', 'Exercise (1 h) from (0 = none)'), min: 0, max: 23, step: 0.5, default: 16, unit: 'h', visibleIf: (v) => v.mode === 'tag' },
    {
      key: 'typ',
      type: 'choice',
      label: L('Fall', 'Case'),
      options: [
        { value: 'ohne', label: L('ohne Störung', 'no disorder') },
        { value: 'typ1', label: L('Typ 1', 'type 1') },
        { value: 'typ2', label: L('Typ 2', 'type 2') },
      ],
      default: 'typ1',
      visibleIf: (v) => v.mode === 'stoerung',
    },
    {
      key: 'h',
      type: 'choice',
      label: L('Hormon', 'Hormone'),
      options: HORMONES.map((value) => ({ value, label: L(STRINGS.de[`p_${value}`]!, STRINGS.en[`p_${value}`]!) })),
      default: 'insulin',
      visibleIf: (v) => v.mode === 'hormone',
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
    { id: 'again', label: L('Noch einmal ablaufen', 'Run again'), visibleIf: (v) => v.mode === 'zelle' },
    { id: 'ins', label: L('Insulin freisetzen', 'Release insulin'), primary: true, visibleIf: (v) => v.mode === 'hand' },
    { id: 'glu', label: L('Glucagon freisetzen', 'Release glucagon'), visibleIf: (v) => v.mode === 'hand' },
    { id: 'skip', label: L('15 Minuten weiter', '15 minutes ahead'), visibleIf: (v) => v.mode === 'hand' },
    { id: 'neu', label: L('Neues Spiel', 'New game'), visibleIf: (v) => v.mode === 'hand' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'kreis'
      ? L('Wähle hoch, normal oder niedrig und folge den Pfeilen.', 'Choose high, normal or low and follow the arrows.')
      : v.mode === 'zelle'
        ? L('Schalte Insulin und Rezeptor an oder aus.', 'Turn insulin and receptor on or off.')
        : v.mode === 'tag'
          ? L('Zieh Teller und Fahrrad auf der Zeitleiste. Zieh im Diagramm, um eine Uhrzeit abzulesen.', 'Drag the plates and the bike on the timeline. Drag in the chart to read off a time.')
          : v.mode === 'hand'
            ? L('Spielmodell, nicht für echte Behandlung. Abspielen, dann Hormone freisetzen.', 'Game model, not for real treatment. Press play, then release hormones.')
            : v.mode === 'stoerung'
              ? L('Wähle ohne Störung, Typ 1 oder Typ 2.', 'Choose no disorder, type 1 or type 2.')
              : v.mode === 'hormone'
                ? L('Wähle ein Hormon.', 'Choose a hormone.')
                : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'bz', label: L('Blutzucker', 'Blood sugar'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'hoch', label: L('Nach dem Essen', 'After a meal'), values: { mode: 'kreis', zustand: 'hoch' } },
    { id: 'niedrig', label: L('Lange nichts gegessen', 'No food for a long time'), values: { mode: 'kreis', zustand: 'niedrig' } },
    { id: 'zelle', label: L('Insulin öffnet die Tür', 'Insulin opens the way'), values: { mode: 'zelle', insulin: true, rezeptor: true } },
    { id: 'ohneins', label: L('Zelle ohne Insulin', 'Cell without insulin'), values: { mode: 'zelle', insulin: false, rezeptor: true } },
    { id: 'ohnerez', label: L('Rezeptor fehlt', 'Receptor missing'), values: { mode: 'zelle', insulin: true, rezeptor: false } },
    { id: 'tag', label: L('Ein Tag mit drei Mahlzeiten', 'A day with three meals'), values: { mode: 'tag' } },
    { id: 'fasten', label: L('Ein Tag ohne Essen', 'A day without food'), values: { mode: 'tag', frueh: 0, essen: 0, abend: 0, sport: 0 } },
    { id: 'nachsport', label: L('Bewegung nach dem Mittagessen', 'Exercise after lunch'), values: { mode: 'tag', sport: 13 } },
    { id: 'hand', label: L('Selbst regeln', 'Control it yourself'), values: { mode: 'hand' } },
    { id: 'typ1', label: L('Insulin fehlt', 'Insulin is missing'), values: { mode: 'stoerung', typ: 'typ1' } },
    { id: 'typ2', label: L('Insulin wirkt schwächer', 'Insulin acts more weakly'), values: { mode: 'stoerung', typ: 'typ2' } },
    { id: 'adrenalin', label: L('Schreck: Adrenalin', 'Fright: adrenaline'), values: { mode: 'hormone', h: 'adrenalin' } },
    { id: 'thyroxin', label: L('Schilddrüse', 'Thyroid gland'), values: { mode: 'hormone', h: 'thyroxin' } },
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
    let active: string | null = null;
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => inside(h.r, x, y)));
    // zuletzt angemeldete Fläche liegt oben (Zeichen auf der Zeitleiste)
    const grabAt = (x: number, y: number) => (ctx.locked ? undefined : [...grabs].reverse().find((h) => inside(h.r, x, y)));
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
        active = g.id;
        g.move(e.px, e.py);
        ctx.requestRender();
        return true;
      },
      pointerMove(e) {
        if (!active) return;
        grabs.find((g) => g.id === active)?.move(e.px, e.py);
        ctx.requestRender();
      },
      pointerUp() {
        const g = active ? grabs.find((x) => x.id === active) : undefined;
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
    /** Fortschritt der Antwort der Zelle */
    let cellP = 0;
    /** Zeiger im Tagesverlauf (Stunden) und in der Getränkekurve (Minuten) */
    let hour = 13;
    let minute = 120;
    let game = newGame();
    let gameRest = 0;
    let auto: Series | null = null;
    let day: Series | null = null;
    let daySig = '';
    let drinks: Record<Typ, Series> | null = null;
    let task: SugarTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    const cellTarget = () => (p.insulin && p.rezeptor ? 1 : 0);
    const daySeries = (): Series => {
      const sig = [p.frueh, p.essen, p.abend, p.sport].join('|');
      if (!day || sig !== daySig) {
        daySig = sig;
        day = simulateDay({ frueh: p.frueh, essen: p.essen, abend: p.abend, sport: p.sport });
      }
      return day;
    };
    const drinkSeries = () => (drinks ??= Object.fromEntries(TYPES.map((t) => [t, drinkCurve(t)])) as Record<Typ, Series>);
    const autoSeries = () => (auto ??= gameAuto());

    function updateReadouts(): void {
      const m = mode();
      const text = (G: number) => `${fmt.num(G, 0)} mg/dL (${fmt.num(mmol(G), 1)} mmol/L)`;
      let bz: string | null = null;
      if (m === 'kreis') bz = text(LEVEL[p.zustand as Zustand]);
      else if (m === 'tag') bz = `${tr('clock', { t: clockText(hour) })}: ${text(daySeries().G[Math.round(hour * 60)]!)}`;
      else if (m === 'hand') bz = text(game.s.G);
      else if (m === 'stoerung') bz = text(drinkSeries()[p.typ as Typ].G[120]!);
      ctx.readout('bz', bz);
      ctx.readout('punkte', m === 'ueben' ? tr('qScore', { r: score.right, n: score.all }) : null);
    }

    function advance(minutes: number): void {
      const was = game.t;
      for (let i = 0; i < minutes; i++) gameStep(game);
      if (was < GAME_MINUTES && game.t >= GAME_MINUTES) {
        ctx.clock.pause();
        ctx.announce(tr('handDone', { p: Math.round(shareInRange(game.G) * 100), a: Math.round(shareInRange(autoSeries().G) * 100) }));
      }
    }

    function hormone(kind: 'insulin' | 'glucagon'): void {
      if (game.t >= GAME_MINUTES) return;
      release(game, kind);
      ctx.announce(ctx.t(kind === 'insulin' ? 'btnIns' : 'btnGlu'));
      if (still()) advance(15);
      else ctx.clock.play();
    }

    function tap(id: string): void {
      const cut = id.indexOf('_');
      const what = id.slice(0, cut);
      const a = id.slice(cut + 1);
      if (what === 'z') ctx.set({ zustand: ZUSTAND.find((z) => z === a)! });
      else if (what === 'in') ctx.set({ insulin: !p.insulin });
      else if (what === 'rz') ctx.set({ rezeptor: !p.rezeptor });
      else if (what === 't') ctx.set({ typ: a as Typ });
      else if (what === 'h') ctx.set({ h: a as HormoneId });
      else if (what === 'p') hormone(a as 'insulin' | 'glucagon');
      updateReadouts();
      ctx.requestRender();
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

    /** drei unbeschriftete Kurven A, B, C; die Buchstaben stehen am Ende jeder Kurve */
    function figure(v: PanelView, r: Rect, t: SugarTask): void {
      const g = v.g;
      label(v, ctx.t('curveFig'), r.x + 8, r.y + 10, { size: fit(v, ctx.t('curveFig'), 12, r.w - 12, 650), weight: 650 });
      const left = r.x + 36;
      const right = r.x + r.w - 24;
      const top = r.y + 24;
      const bottom = r.y + r.h - 18;
      const X = (m: number) => left + (m / 180) * (right - left);
      const Y = (q: number) => bottom - (q / 450) * (bottom - top);
      g.save();
      g.strokeStyle = v.th.grid;
      g.lineWidth = 1;
      for (const q of [0, 200, 400]) {
        g.beginPath();
        g.moveTo(left, Y(q));
        g.lineTo(right, Y(q));
        g.stroke();
        label(v, fmt.num(q), left - 6, Y(q), { size: 11, align: 'right', color: v.th.muted });
      }
      for (const m of [0, 60, 120]) label(v, fmt.num(m), X(m), bottom + 10, { size: 11, align: 'center', color: v.th.muted });
      label(v, '180 min', right + 10, bottom + 10, { size: 11, align: 'right', color: v.th.muted });
      g.strokeStyle = v.th.axis;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(left, top);
      g.lineTo(left, bottom);
      g.lineTo(right, bottom);
      g.stroke();
      g.restore();
      figureCurves(t.figure!).forEach((G, i) => {
        const color = v.th.series[[0, 4, 3][i]!]!;
        g.save();
        g.strokeStyle = color;
        g.lineWidth = 2.8;
        g.setLineDash([[], [9, 4], [3, 3]][i]!);
        g.beginPath();
        G.forEach((q, m) => g.lineTo(X(m), Y(q)));
        g.stroke();
        g.restore();
        label(v, 'ABC'[i]!, right + 12, Y(G[180]!), { size: 15, weight: 750, align: 'center', color });
      });
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const m = mode();
        if (fresh || changed.has('mode')) {
          cellP = still() ? cellTarget() : 0;
          hour = 13;
          minute = still() ? 120 : 0;
          game = newGame();
          gameRest = 0;
          if (m !== 'ueben' && m !== 'hand' && !still()) ctx.clock.play();
          else ctx.clock.pause();
        }
        if ((changed.has('insulin') || changed.has('rezeptor')) && still()) cellP = cellTarget();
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
        if (id === 'again') {
          cellP = still() ? cellTarget() : 0;
          if (!still()) ctx.clock.play();
        } else if (id === 'ins') hormone('insulin');
        else if (id === 'glu') hormone('glucagon');
        else if (id === 'skip') advance(15);
        else if (id === 'neu') {
          game = newGame();
          gameRest = 0;
          ctx.clock.pause();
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
        if (m === 'ueben') {
          ctx.clock.pause();
          return;
        }
        if (m === 'zelle') cellP += Math.max(-h * 0.8, Math.min(h * 0.28, cellTarget() - cellP));
        else if (m === 'tag') {
          hour = (hour + h * 1.5) % 24;
          updateReadouts();
        } else if (m === 'stoerung') minute = (minute + h * 25) % 180;
        else if (m === 'hand') {
          gameRest += h * GAME_SPEED;
          const n = Math.floor(gameRest);
          gameRest -= n;
          if (game.t >= GAME_MINUTES) ctx.clock.pause();
          else if (n) {
            advance(n);
            updateReadouts();
          }
        }
      },
      resetTime() {
        time = 0;
        cellP = 0;
        hour = 13;
        minute = 0;
        game = newGame();
        gameRest = 0;
        updateReadouts();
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
            figure: task.figure ? (r) => figure(v, r, task) : null,
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        if (m === 'kreis') drawKreis(v, r, { zustand: p.zustand as Zustand });
        else if (m === 'zelle') drawZelle(v, r, { insulin: p.insulin, rezeptor: p.rezeptor, p: cellP });
        else if (m === 'tag')
          drawTag(v, r, {
            day: { frueh: p.frueh, essen: p.essen, abend: p.abend, sport: p.sport },
            series: daySeries(),
            hour,
            move: (key: MealKey, x: number) => {
              ctx.set({ [key]: x });
              updateReadouts();
            },
            setHour: (x) => {
              hour = x;
              ctx.clock.pause();
              updateReadouts();
            },
          });
        else if (m === 'hand') drawHand(v, r, { game, auto: autoSeries() });
        else if (m === 'stoerung') drawStoerung(v, r, { typ: p.typ as Typ, curves: drinkSeries(), minute: still() ? 120 : minute });
        else drawHormone(v, r, { h: p.h as HormoneId });
        const targets: Hit[] = ctx.locked ? [] : hits.filter((h) => h.label);
        const sig = `${m}|${targets.length}|${W}x${H}`;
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
