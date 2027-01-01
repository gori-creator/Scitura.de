import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { beanStage, fertStep, fruitStage, germinated, MAX_DAY, PARTS, SEEDS, TRAVEL_IDS, TRAVELS, weekOf, WEEKS, type Conditions, type PartId, type PollinationKind, type SeedKind, type TravelId } from './model';
import { drawBau } from './scene-bau';
import { drawBefr } from './scene-befr';
import { bestPhase, drawBest } from './scene-best';
import { drawBohne } from './scene-bohne';
import { drawFrucht } from './scene-frucht';
import { drawKeim } from './scene-keim';
import { drawTaskFigure } from './scene-quiz';
import { drawReise } from './scene-reise';
import { STRINGS } from './strings';
import { checkTask, makeTask, type FlowerTask, type Level } from './tasks';

const L = (de: string, en: string) => ({ de, en });
const option = (value: string, key: keyof typeof STRINGS.de) => ({ value, label: L(STRINGS.de[key]!, STRINGS.en[key]!.replace('-|', '').replace('|', ' ')) });

type Mode = 'bau' | 'best' | 'befr' | 'frucht' | 'keim' | 'bohne' | 'reise' | 'ueben';
/** Ansichten mit Fortschritt `t` und dessen Dauer in Sekunden */
const PROGRESS: Partial<Record<Mode, number>> = { best: 11, befr: 14, frucht: 16 };
/** Sekunden je Tag beim Abspielen der Keimung */
const PER_DAY: Partial<Record<Mode, number>> = { keim: 1.1, bohne: 1.2 };
/** Ruhezeit am Ende, bevor es von vorn beginnt, in s */
const HOLD = 3;
const COND_KEYS = ['wasser', 'luft', 'warm', 'licht'] as const;

/**
 * Von der Blüte zur Frucht: Bau der Kirschblüte, Bestäubung, Befruchtung, Fruchtbildung,
 * Keimungsversuch, Keimung der Bohne, Samenverbreitung und Aufgaben.
 */
export default defineSimulation({
  id: 'bluetenpflanzen',
  layout: { aspect: 1.55, aspectNarrow: 0.52 },
  images: { bee: 'honigbiene.webp', cotton: 'watte.webp', dog: 'hund.webp', dandelion: 'loewenzahn.webp', bur: 'klette.webp', coconut: 'kokosnuss.webp', blossomTwig: 'kirschzweig.webp', cherries: 'kirschen-reif.webp', hazel: 'haselkaetzchen.webp', beanSeeds: 'bohnensamen.webp' },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'bau',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bau', label: L('Bau der Blüte', 'Parts of the flower') },
        { value: 'best', label: L('Bestäubung', 'Pollination') },
        { value: 'befr', label: L('Befruchtung', 'Fertilisation') },
        { value: 'frucht', label: L('Von der Blüte zur Frucht', 'From flower to fruit') },
        { value: 'keim', label: L('Keimungsversuch', 'Germination experiment') },
        { value: 'bohne', label: L('Keimung der Bohne', 'Germination of a bean') },
        { value: 'reise', label: L('Samen reisen', 'Seeds on the move') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bau',
    },
    { key: 'teil', type: 'choice', label: L('Teil der Blüte', 'Part of the flower'), options: [{ value: 'alle', label: L('alle', 'all') }, ...PARTS.map((p) => option(p, `pn_${p}`))], default: 'alle', visibleIf: (v) => v.mode === 'bau' },
    { key: 'diag', type: 'boolean', label: L('Blütendiagramm (Vertiefung)', 'Floral diagram (extension)'), default: false, visibleIf: (v) => v.mode === 'bau' },
    { key: 'art', type: 'choice', label: L('Bestäubung durch', 'Pollinated by'), options: [option('insekt', 'art_insekt'), option('wind', 'art_wind')], default: 'insekt', visibleIf: (v) => v.mode === 'best' },
    { key: 't', type: 'number', label: L('Zeitverlauf', 'Progress'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => !!PROGRESS[v.mode as Mode] },
    { key: 'dopp', type: 'boolean', label: L('Doppelte Befruchtung (Vertiefung)', 'Double fertilisation (extension)'), default: false, visibleIf: (v) => v.mode === 'befr' },
    { key: 'sorte', type: 'choice', label: L('Samen', 'Seeds'), options: [option('kresse', 's_kresse'), option('bohne', 's_bohne')], default: 'kresse', visibleIf: (v) => v.mode === 'keim' },
    { key: 'wasser', type: 'boolean', label: L('Wasser', 'Water'), default: true, visibleIf: (v) => v.mode === 'keim' },
    { key: 'luft', type: 'boolean', label: L('Luft (Sauerstoff)', 'Air (oxygen)'), default: true, visibleIf: (v) => v.mode === 'keim' },
    { key: 'warm', type: 'boolean', label: L('Warm (20 °C statt 5 °C)', 'Warm (20 °C instead of 5 °C)'), default: true, visibleIf: (v) => v.mode === 'keim' },
    { key: 'licht', type: 'boolean', label: L('Licht', 'Light'), default: true, visibleIf: (v) => v.mode === 'keim' },
    { key: 'tag', type: 'number', label: L('Tag', 'Day'), min: 0, max: MAX_DAY, step: 1, default: 0, visibleIf: (v) => !!PER_DAY[v.mode as Mode] },
    { key: 'was', type: 'choice', label: L('Frucht oder Samen', 'Fruit or seed'), options: TRAVEL_IDS.map((id) => option(id, `tn_${id}`)), default: 'loewenzahn', visibleIf: (v) => v.mode === 'reise' },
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
    { id: 'part', label: L('Nächstes Teil', 'Next part'), primary: true, visibleIf: (v) => v.mode === 'bau' },
    { id: 'kind', label: L('Insekt oder Wind', 'Insect or wind'), primary: true, visibleIf: (v) => v.mode === 'best' },
    { id: 'again', label: L('Von vorn', 'Start over'), visibleIf: (v) => !!PROGRESS[v.mode as Mode] || !!PER_DAY[v.mode as Mode] },
    { id: 'day', label: L('Nächster Tag', 'Next day'), primary: true, visibleIf: (v) => !!PER_DAY[v.mode as Mode] },
    { id: 'travel', label: L('Nächste Frucht', 'Next fruit'), primary: true, visibleIf: (v) => v.mode === 'reise' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'bau'
      ? L('Tippe ein Teil der Blüte an.', 'Tap a part of the flower.')
      : v.mode === 'best'
        ? L('Vergleiche Insekten und Wind.', 'Compare insects and wind.')
        : v.mode === 'befr'
          ? L('Lass den Pollenschlauch wachsen.', 'Let the pollen tube grow.')
          : v.mode === 'frucht'
            ? L('Tippe eine Nummer an, um zu einer Stufe zu springen.', 'Tap a number to jump to a stage.')
            : v.mode === 'keim'
              ? L('Schalte nur eine Bedingung um und vergleiche.', 'Switch only one condition and compare.')
              : v.mode === 'bohne'
                ? L('Tippe auf die Zeitleiste.', 'Tap the timeline.')
                : v.mode === 'reise'
                  ? L('Tippe eine Frucht an.', 'Tap a fruit.')
                  : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'teil', label: L('Teil', 'Part'), spoiler: true },
    { key: 'schritt', label: L('Schritt', 'Step'), spoiler: true },
    { key: 'woche', label: L('Woche', 'Week') },
    { key: 'gekeimt', label: L('Gekeimt', 'Germinated'), spoiler: true },
    { key: 'weg', label: L('Ausbreitung', 'Dispersal'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'blute', label: L('Kirschblüte', 'Cherry flower'), values: { mode: 'bau' } },
    { id: 'narbe', label: L('Die Narbe', 'The stigma'), values: { mode: 'bau', teil: 'narbe' } },
    { id: 'diagramm', label: L('Blütendiagramm', 'Floral diagram'), values: { mode: 'bau', diag: true } },
    { id: 'biene', label: L('Biene sammelt', 'Bee collecting'), values: { mode: 'best', art: 'insekt', t: 20 } },
    { id: 'bestaeubt', label: L('Pollen auf der Narbe', 'Pollen on the stigma'), values: { mode: 'best', art: 'insekt', t: 90 } },
    { id: 'hasel', label: L('Hasel im Wind', 'Hazel in the wind'), values: { mode: 'best', art: 'wind', t: 55 } },
    { id: 'schlauch', label: L('Pollenschlauch wächst', 'Pollen tube growing'), values: { mode: 'befr', t: 45 } },
    { id: 'kerne', label: L('Befruchtung', 'Fertilisation'), values: { mode: 'befr', t: 100 } },
    { id: 'doppelt', label: L('Doppelte Befruchtung', 'Double fertilisation'), values: { mode: 'befr', t: 100, dopp: true } },
    { id: 'fallen', label: L('Kronblätter fallen', 'Petals falling'), values: { mode: 'frucht', t: 25 } },
    { id: 'reif', label: L('Reife Kirsche', 'Ripe cherry'), values: { mode: 'frucht', t: 100 } },
    { id: 'dunkel', label: L('Kresse im Dunkeln', 'Cress in the dark'), values: { mode: 'keim', licht: false, tag: 6 } },
    { id: 'kalt', label: L('Kresse bei 5 °C', 'Cress at 5 °C'), values: { mode: 'keim', warm: false, tag: 4 } },
    { id: 'trocken', label: L('Ohne Wasser', 'Without water'), values: { mode: 'keim', wasser: false, tag: 4 } },
    { id: 'oel', label: L('Ohne Sauerstoff', 'Without oxygen'), values: { mode: 'keim', luft: false, tag: 4 } },
    { id: 'bohne4', label: L('Bohne am 4. Tag', 'Bean on day 4'), values: { mode: 'bohne', tag: 4 } },
    { id: 'bohne14', label: L('Junge Bohnenpflanze', 'Young bean plant'), values: { mode: 'bohne', tag: 14 } },
    { id: 'klette', label: L('Klette im Fell', 'Bur in fur'), values: { mode: 'reise', was: 'klette' } },
    { id: 'kokos', label: L('Kokosnuss im Meer', 'Coconut at sea'), values: { mode: 'reise', was: 'kokos' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(740, 475);
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ antwort: String(i + 1) }));
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const still = () => prefersReducedMotion();
    const tr = (key: string, vars: Record<string, string | number> = {}): string => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));

    /* ---------- Zeiger: Tippen ---------- */
    interface Hit {
      id: string;
      r: Rect;
      label?: string;
    }
    let hits: Hit[] = [];
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h));
    surface.addTarget({
      contains: (x, y) => !!hitAt(x, y),
      pointerDown(e) {
        const h = hitAt(e.px, e.py);
        if (h) tap(h.id);
        return !!h;
      },
      pointerMove() {},
      pointerUp() {},
      hover(e) {
        surface.setCursor(e && hitAt(e.px, e.py) ? 'pointer' : '');
      },
      wheel: () => false,
    });

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    /** Fortschritt 0 … 1 (best, befr, frucht) */
    let prog = 0;
    /** Tag der Keimung, stetig */
    let day = 0;
    let hold = 0;
    let sync = 0;
    // Üben
    let task: FlowerTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    /** angezeigter Fortschritt; ohne Bewegung sofort das Ende, außer ein Link nennt eine Stelle */
    const shown = () => (still() && p.t === 0 ? 1 : prog);
    const shownDay = () => (still() && p.tag === 0 ? (mode() === 'bohne' ? 14 : 6) : day);
    const conditions = (): Conditions => ({ wasser: p.wasser, luft: p.luft, warm: p.warm, licht: p.licht });
    const chosenPart = (): PartId | null => (p.teil === 'alle' ? null : (p.teil as PartId));

    function restart(): void {
      prog = 0;
      day = 0;
      hold = 0;
      if (PROGRESS[mode()]) ctx.set({ t: 0 });
      else ctx.set({ tag: 0 });
      if (!still()) ctx.clock.play();
    }
    function setDay(d: number): void {
      ctx.clock.pause();
      day = d;
      hold = 0;
      ctx.set({ tag: d });
    }
    function setProgress(t: number): void {
      ctx.clock.pause();
      prog = t / 100;
      hold = 0;
      ctx.set({ t });
    }

    function tap(id: string): void {
      const [what, a] = id.split('_') as [string, string];
      if (what === 'part') ctx.set({ teil: a, diag: false });
      else if (what === 'diag') ctx.set({ diag: !p.diag });
      else if (what === 'dopp') ctx.set({ dopp: !p.dopp });
      else if (what === 't') setProgress(Number(a));
      else if (what === 'cond') {
        const k = a as (typeof COND_KEYS)[number];
        ctx.set({ [k]: !p[k] });
      } else if (what === 'sorte') ctx.set({ sorte: a as SeedKind });
      else if (what === 'day') setDay(Number(a));
      else if (what === 'trav') ctx.set({ was: a as TravelId });
      updateReadouts();
      ctx.requestRender();
    }

    const view = (g: CanvasRenderingContext2D): PanelView => ({
      g,
      th: ctx.theme,
      lang: ctx.lang,
      fmt: ctx.fmt,
      tr,
      hit: (id, r, label) => hits.push({ id, r, label }),
      grab: () => {},
      image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
      time,
      still: still(),
      hide: ctx.hidden,
    });

    function updateReadouts(): void {
      const m = mode();
      const part = chosenPart();
      ctx.readout('teil', m === 'bau' && part ? tr(`pn_${part}`) : null);
      ctx.readout(
        'schritt',
        m === 'befr'
          ? tr(`fs_${fertStep(shown())}`)
          : m === 'frucht'
            ? tr(`fr_${fruitStage(shown())}`)
            : m === 'bohne'
              ? tr(`bs_${beanStage(shownDay())}`)
              : m === 'best'
                ? tr(`b_${p.art}_${bestPhase(shown())}`)
                : null,
      );
      ctx.readout('woche', m === 'frucht' ? `${weekOf(shown())} / ${WEEKS}` : null);
      ctx.readout('gekeimt', m === 'keim' ? `${germinated(p.sorte as SeedKind, conditions(), Math.floor(shownDay()))} / ${SEEDS}` : null);
      ctx.readout('weg', m === 'reise' ? tr(`wy_${TRAVELS[p.was as TravelId]}`) : null);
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
        if (source !== 'sim') {
          if (fresh || changed.has('t')) prog = p.t / 100;
          if (fresh || changed.has('tag')) day = p.tag;
        }
        // neue Auswahl: von vorn
        const chosen = source === 'input' && ((changed.has('art') && !changed.has('t')) || (!changed.has('tag') && (changed.has('sorte') || COND_KEYS.some((k) => changed.has(k)))));
        if (chosen) {
          prog = 0;
          day = 0;
          hold = 0;
          if (changed.has('art')) ctx.set({ t: 0 });
          else ctx.set({ tag: 0 });
        }
        if (fresh || changed.has('mode')) {
          // Ein Link oder Beispiel mit fester Stelle bleibt dort stehen, sonst läuft das Bild
          const fixed = fresh && ((!!PROGRESS[m] && p.t > 0) || (!!PER_DAY[m] && p.tag > 0));
          if (!fresh) {
            prog = 0;
            day = 0;
            hold = 0;
            if (p.t !== 0 || p.tag !== 0) ctx.set({ t: 0, tag: 0 });
          }
          if (m !== 'ueben' && m !== 'bau' && !fixed && !still()) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input' && (changed.has('t') || changed.has('tag'))) ctx.clock.pause();
        else if (chosen && !still()) ctx.clock.play();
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
        if (id === 'part') ctx.set({ teil: PARTS[(PARTS.indexOf(p.teil as PartId) + 1) % PARTS.length]!, diag: false });
        else if (id === 'kind') ctx.set({ art: p.art === 'insekt' ? 'wind' : 'insekt', t: 0 });
        else if (id === 'again') restart();
        else if (id === 'day') setDay((Math.floor(day) + 1) % (MAX_DAY + 1));
        else if (id === 'travel') ctx.set({ was: TRAVEL_IDS[(TRAVEL_IDS.indexOf(p.was as TravelId) + 1) % TRAVEL_IDS.length]! });
        else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ nr: p.nr >= 999 ? 1 : p.nr + 1, antwort: '' });
          return;
        }
        if (id === 'kind') {
          prog = 0;
          hold = 0;
          if (!still()) ctx.clock.play();
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        const m = mode();
        time += h;
        if (m === 'ueben' || m === 'bau') {
          ctx.clock.pause();
          return;
        }
        const dur = PROGRESS[m];
        const per = PER_DAY[m];
        if (dur) {
          if (prog < 1) prog = Math.min(1, prog + h / dur);
          else if ((hold += h) > HOLD) {
            prog = 0;
            hold = 0;
          }
        }
        if (per) {
          if (day < MAX_DAY) day = Math.min(MAX_DAY, day + h / per);
          else if ((hold += h) > HOLD) {
            day = 0;
            hold = 0;
          }
        }
        // Regler und Werte gemächlich nachführen
        sync += h;
        if (sync > 0.2) {
          sync = 0;
          if (dur) ctx.set({ t: Math.round(prog * 100) });
          else if (per) ctx.set({ tag: Math.floor(day) });
          updateReadouts();
        }
      },
      resetTime() {
        time = 0;
        prog = 0;
        day = 0;
        hold = 0;
      },
      hiddenChange: () => updateReadouts(),
      render() {
        const g = surface.begin();
        const W = surface.width;
        const H = surface.height;
        hits = [];
        const v = view(g);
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
            figure: f ? (r) => drawTaskFigure({ ...v, hide: true, still: true }, r, f) : null,
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        if (m === 'bau') drawBau(v, r, { part: chosenPart(), diagram: p.diag });
        else if (m === 'best') drawBest(v, r, { kind: p.art as PollinationKind, z: shown() });
        else if (m === 'befr') drawBefr(v, r, { z: shown(), double: p.dopp });
        else if (m === 'frucht') drawFrucht(v, r, { z: shown() });
        else if (m === 'keim') drawKeim(v, r, { kind: p.sorte as SeedKind, cond: conditions(), day: shownDay() });
        else if (m === 'bohne') drawBohne(v, r, { day: shownDay() });
        else drawReise(v, r, { kind: p.was as TravelId });
        const seen = new Set<string>();
        const targets = ctx.locked ? [] : hits.filter((h) => h.label && !seen.has(h.id) && !!seen.add(h.id));
        const sig = `${m}|${targets.length}|${Math.round(W)}`;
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
