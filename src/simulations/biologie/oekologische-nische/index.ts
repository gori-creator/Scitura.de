import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { activity, amount, BIRD_IDS, BODY_IDS, BUG_IDS, DAYS, FISH, FISH_IDS, GRASS_IDS, GW_MAX, inPreference, KONK_IDS, speciesOf, TREE_IDS, yieldAt, bodyTemp, zoneAt, type BirdId, type BodyId, type BugId, type FishId, type KonkId, type TreeId } from './model';
import { drawBaum } from './scene-baum';
import { drawGras } from './scene-gras';
import { drawKoerper } from './scene-koerper';
import { drawKonk } from './scene-konk';
import { drawCurve } from './scene-kurve';
import { drawOrgel } from './scene-orgel';
import { drawTaskFigure } from './scene-quiz';
import { drawSee } from './scene-see';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Level, type NicheTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });
const option = (value: string, key: string) => ({ value, label: L(STRINGS.de[key]!, STRINGS.en[key]!) });

type Mode = 'kurve' | 'orgel' | 'konk' | 'gras' | 'baum' | 'see' | 'koerper' | 'ueben';
/** Dauer eines Durchlaufs der Versuche in s */
const RUN = { orgel: 10, konk: 14 } as const;
/** Ruhezeit am Ende, bevor es von vorn beginnt, in s */
const HOLD = 3;

/**
 * Umweltfaktoren und ökologische Nische: Toleranzkurve, Temperaturorgel,
 * Pantoffeltierchen, Gräser im Beet, Ökogramm der Waldbäume, Wasservögel am See,
 * Körpertemperatur und Aufgaben.
 */
export default defineSimulation({
  id: 'oekologische-nische',
  layout: { aspect: 1.55, aspectNarrow: 0.54 },
  images: {
    forelle: 'bachforelle.webp',
    karpfen: 'karpfen.webp',
    eidechse: 'zauneidechse.webp',
    maus: 'maus.webp',
    reiherente: 'reiherente.webp',
    haubentaucher: 'haubentaucher.webp',
    schwan: 'hoeckerschwan.webp',
    stockente: 'stockente.webp',
    graureiher: 'graureiher.webp',
    w_buche: 'buchenwald.webp',
    w_eiche: 'eichenwald.webp',
    w_kiefer: 'kiefernwald.webp',
    w_erle: 'erlenbruch.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'baum',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'kurve', label: L('Toleranzkurve', 'Tolerance curve') },
        { value: 'orgel', label: L('Temperaturorgel', 'Temperature trough') },
        { value: 'konk', label: L('Pantoffeltierchen', 'Paramecia') },
        { value: 'gras', label: L('Gräser im Beet', 'Grasses in the bed') },
        { value: 'baum', label: L('Bäume im Wald', 'Trees in the forest') },
        { value: 'see', label: L('Nischen am See', 'Niches at the lake') },
        { value: 'koerper', label: L('Körpertemperatur', 'Body temperature') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'kurve',
    },
    { key: 'tier', type: 'choice', label: L('Fisch', 'Fish'), options: FISH_IDS.map((f) => option(f, `sp_${f}`)), default: 'forelle', visibleIf: (v) => v.mode === 'kurve' },
    { key: 'temp', type: 'number', label: L('Wassertemperatur', 'Water temperature'), min: 0, max: 40, step: 0.5, default: 8, unit: '°C', visibleIf: (v) => v.mode === 'kurve' },
    { key: 'zwei', type: 'boolean', label: L('Beide Fische zeigen', 'Show both fish'), default: false, visibleIf: (v) => v.mode === 'kurve' },
    { key: 'art', type: 'choice', label: L('Insekt', 'Insect'), options: BUG_IDS.map((b) => option(b, `sp_${b}`)), default: 'heimchen', visibleIf: (v) => v.mode === 'orgel' },
    { key: 'z', type: 'number', label: L('Zeitverlauf', 'Progress'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'orgel' },
    { key: 'mit', type: 'choice', label: L('Kultur', 'Culture'), options: KONK_IDS.map((k) => option(k, `m_${k}`)), default: 'allein', visibleIf: (v) => v.mode === 'konk' },
    { key: 't', type: 'number', label: L('Tag', 'Day'), min: 0, max: DAYS, step: 1, default: 0, visibleIf: (v) => v.mode === 'konk' },
    { key: 'zus', type: 'boolean', label: L('Gräser zusammen', 'Grasses together'), default: false, visibleIf: (v) => v.mode === 'gras' },
    { key: 'gw', type: 'number', label: L('Grundwasserabstand', 'Depth to water table'), min: 0, max: GW_MAX, step: 5, default: 30, unit: 'cm', visibleIf: (v) => v.mode === 'gras' },
    { key: 'art2', type: 'choice', label: L('Baum', 'Tree'), options: TREE_IDS.map((b) => option(b, `sp_${b}`)), default: 'buche', visibleIf: (v) => v.mode === 'baum' },
    { key: 'vogel', type: 'choice', label: L('Vogel', 'Bird'), options: BIRD_IDS.map((b) => option(b, `sp_${b}`)), default: 'graureiher', visibleIf: (v) => v.mode === 'see' },
    { key: 'tier2', type: 'choice', label: L('Tier', 'Animal'), options: BODY_IDS.map((b) => option(b, `sp_${b}`)), default: 'eidechse', visibleIf: (v) => v.mode === 'koerper' },
    { key: 'ut', type: 'number', label: L('Umgebungstemperatur', 'Surrounding temperature'), min: 0, max: 40, step: 1, default: 15, unit: '°C', visibleIf: (v) => v.mode === 'koerper' },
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
    { id: 'again', label: L('Von vorn', 'Start again'), visibleIf: (v) => v.mode === 'orgel' || v.mode === 'konk' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'kurve'
      ? L('Ziehe den Punkt auf der Kurve.', 'Drag the point on the curve.')
      : v.mode === 'orgel'
        ? L('Wähle ein Insekt und sieh zu, wo es sich sammelt.', 'Choose an insect and watch where it gathers.')
        : v.mode === 'konk'
          ? L('Ziehe die Linie im Diagramm, um einen Tag zu wählen.', 'Drag the line in the chart to choose a day.')
          : v.mode === 'gras'
            ? L('Ziehe die Linie im Beet oder im Diagramm.', 'Drag the line in the bed or in the chart.')
            : v.mode === 'baum'
              ? L('Tippe einen Baum an.', 'Tap a tree.')
              : v.mode === 'see'
                ? L('Tippe einen Vogel an.', 'Tap a bird.')
                : v.mode === 'koerper'
                  ? L('Ziehe den Punkt im Diagramm und vergleiche die beiden Tiere.', 'Drag the point in the chart and compare the two animals.')
                  : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'aktiv', label: L('Aktivität', 'Activity'), spoiler: true },
    { key: 'bereich', label: L('Bereich', 'Range'), spoiler: true },
    { key: 'vorzug', label: L('Im Vorzugsbereich', 'In preferred range'), spoiler: true },
    { key: 'menge', label: L('Menge (Anteil)', 'Amount (relative)'), spoiler: true },
    { key: 'ertrag', label: L('Ertrag (Anteil)', 'Yield (relative)'), spoiler: true },
    { key: 'koerper', label: L('Körpertemperatur', 'Body temperature'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'forelle', label: L('Forelle im Optimum', 'Trout at its optimum'), values: { mode: 'kurve', tier: 'forelle', temp: 13 } },
    { id: 'pessimum', label: L('Forelle im Pessimum', 'Trout in the pessimum'), values: { mode: 'kurve', tier: 'forelle', temp: 23 } },
    { id: 'karpfen', label: L('Karpfen im Optimum', 'Carp at its optimum'), values: { mode: 'kurve', tier: 'karpfen', temp: 24 } },
    { id: 'beide', label: L('Zwei Fische im Vergleich', 'Two fish compared'), values: { mode: 'kurve', tier: 'karpfen', zwei: true, temp: 13 } },
    { id: 'heimchen', label: L('Heimchen haben gewählt', 'Crickets have chosen'), values: { mode: 'orgel', art: 'heimchen', z: 100 } },
    { id: 'wanze', label: L('Feuerwanzen haben gewählt', 'Firebugs have chosen'), values: { mode: 'orgel', art: 'feuerwanze', z: 100 } },
    { id: 'allein', label: L('Jede Art allein', 'Each species alone'), values: { mode: 'konk', mit: 'allein', t: 24 } },
    { id: 'ausschluss', label: L('Konkurrenzausschluss', 'Competitive exclusion'), values: { mode: 'konk', mit: 'aurelia-caudatum', t: 24 } },
    { id: 'meiden', label: L('Konkurrenzvermeidung', 'Competition avoidance'), values: { mode: 'konk', mit: 'caudatum-bursaria', t: 24 } },
    { id: 'gras1', label: L('Gräser allein', 'Grasses alone'), values: { mode: 'gras', zus: false, gw: 30 } },
    { id: 'gras2', label: L('Gräser zusammen', 'Grasses together'), values: { mode: 'gras', zus: true, gw: 50 } },
    { id: 'buche', label: L('Die Rotbuche', 'The beech'), values: { mode: 'baum', art2: 'buche' } },
    { id: 'kiefer', label: L('Die Waldkiefer', 'The Scots pine'), values: { mode: 'baum', art2: 'kiefer' } },
    { id: 'reiher', label: L('Der Graureiher', 'The grey heron'), values: { mode: 'see', vogel: 'graureiher' } },
    { id: 'taucher', label: L('Der Haubentaucher', 'The great crested grebe'), values: { mode: 'see', vogel: 'haubentaucher' } },
    { id: 'kalt', label: L('Kalter Morgen', 'Cold morning'), values: { mode: 'koerper', tier2: 'maus', ut: 3 } },
    { id: 'warm', label: L('Warmer Tag', 'Warm day'), values: { mode: 'koerper', tier2: 'eidechse', ut: 30 } },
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
    }
    let hits: Hit[] = [];
    let grabs: Grab[] = [];
    let dragged: string | null = null;
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => inside(h.r, x, y)));
    const grabAt = (x: number, y: number) => (ctx.locked ? undefined : grabs.find((h) => inside(h.r, x, y)));
    surface.addTarget({
      contains: (x, y) => !!hitAt(x, y) || !!grabAt(x, y),
      pointerDown(e) {
        const h = hitAt(e.px, e.py);
        if (h) {
          tap(h.id);
          return true;
        }
        const g = grabAt(e.px, e.py);
        if (!g) return false;
        dragged = g.id;
        g.move(e.px, e.py);
        return true;
      },
      pointerMove(e) {
        grabs.find((g) => g.id === dragged)?.move(e.px, e.py);
      },
      pointerUp() {
        dragged = null;
      },
      hover(e) {
        surface.setCursor(e && hitAt(e.px, e.py) ? 'pointer' : e && grabAt(e.px, e.py) ? 'ew-resize' : '');
      },
      wheel: () => false,
    });

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    /** Fortschritt der Versuche 0 … 1 (fein), dazu Wartezeit am Ende */
    let prog = 0;
    let day = 0;
    let hold = 0;
    let sync = 0;
    let swim = 0.3;
    let beat = 0;
    // Üben
    let task: NicheTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    /** angezeigter Fortschritt; ohne Bewegung sofort das Ende, außer ein Link nennt eine Stelle */
    const shownZ = () => (still() && p.z === 0 ? 1 : prog);
    const shownDay = () => (still() && p.t === 0 ? DAYS : day);

    function restart(): void {
      prog = 0;
      day = 0;
      hold = 0;
      ctx.set(mode() === 'orgel' ? { z: 0 } : { t: 0 });
      if (!still()) ctx.clock.play();
      updateReadouts();
    }

    const choose = (values: Partial<typeof p>): void => {
      ctx.set(values);
      updateReadouts();
    };

    function tap(id: string): void {
      const i = id.indexOf('_');
      const what = i < 0 ? id : id.slice(0, i);
      const a = id.slice(i + 1);
      if (what === 'tier') choose({ tier: a as FishId });
      else if (what === 'zwei') choose({ zwei: !p.zwei });
      else if (what === 'art') {
        choose({ art: a as BugId });
        restart();
      } else if (what === 'mit') {
        choose({ mit: a as KonkId });
        restart();
      } else if (what === 'zus') choose({ zus: a === '1' });
      else if (what === 'art2') choose({ art2: a as TreeId });
      else if (what === 'vogel') {
        choose({ vogel: a as BirdId });
        ctx.announce(tr(`sp_${a}`));
      } else if (what === 'tier2') choose({ tier2: a as BodyId });
      ctx.requestRender();
    }

    const view = (g: CanvasRenderingContext2D): PanelView => ({
      g,
      th: ctx.theme,
      lang: ctx.lang,
      fmt,
      tr,
      hit: (id, r, label) => hits.push({ id, r, label }),
      grab: (id, r, move) => grabs.push({ id, r, move }),
      image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
      time,
      still: still(),
      hide: ctx.hidden,
    });

    function updateReadouts(): void {
      const m = mode();
      const fish = FISH[p.tier as FishId];
      ctx.readout('aktiv', m === 'kurve' ? `${fmt.num(activity(fish, p.temp) * 100, 0)} %` : null);
      ctx.readout('bereich', m === 'kurve' ? tr(`z_${zoneAt(fish, p.temp)}`) : null);
      ctx.readout('vorzug', m === 'orgel' ? `${inPreference(p.art as BugId, shownZ())} / 40` : null);
      const mit = p.mit as KonkId;
      ctx.readout('menge', m === 'konk' ? speciesOf(mit).map((id) => `${tr(`sp_${id}`)}: ${fmt.num(amount(mit, id, shownDay()), 0)}`).join(' · ') : null);
      ctx.readout('ertrag', m === 'gras' ? GRASS_IDS.map((id) => `${tr(`sp_${id}`)}: ${fmt.num(yieldAt(id, p.gw, p.zus), 0)}`).join(' · ') : null);
      ctx.readout('koerper', m === 'koerper' ? `${tr(`sp_${p.tier2}`)}: ${fmt.num(bodyTemp(p.tier2 as BodyId, p.ut), 0)} °C` : null);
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
          if (fresh || changed.has('z')) prog = p.z / 100;
          if (fresh || changed.has('t')) day = p.t;
        }
        // neue Auswahl: Versuch von vorn
        const chosen = source === 'input' && ((changed.has('art') && !changed.has('z')) || (changed.has('mit') && !changed.has('t')));
        if (chosen) {
          prog = 0;
          day = 0;
          hold = 0;
          ctx.set(m === 'orgel' ? { z: 0 } : { t: 0 });
        }
        if (fresh || changed.has('mode')) {
          // Ein Link oder Beispiel mit fester Stelle bleibt dort stehen, sonst läuft das Bild
          const fixed = fresh && ((m === 'orgel' && p.z > 0) || (m === 'konk' && p.t > 0));
          if (m !== 'ueben' && m !== 'baum' && !fixed && !still()) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input' && ((m === 'orgel' && changed.has('z')) || (m === 'konk' && changed.has('t')))) ctx.clock.pause();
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
        if (id === 'again') restart();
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
        if (m === 'ueben' || m === 'baum') {
          ctx.clock.pause();
          return;
        }
        time += h;
        if (m === 'kurve') {
          const a = activity(FISH[p.tier as FishId], p.temp);
          swim += h * (a <= 0 ? 0 : 0.04 + 0.3 * a);
          beat += h * (a <= 0 ? 0 : 1.5 + 9 * a);
          return;
        }
        if (m !== 'orgel' && m !== 'konk') return;
        const done = m === 'orgel' ? prog >= 1 : day >= DAYS;
        if (!done) {
          if (m === 'orgel') prog = Math.min(1, prog + h / RUN.orgel);
          else day = Math.min(DAYS, day + (h * DAYS) / RUN.konk);
        } else if ((hold += h) > HOLD) {
          prog = 0;
          day = 0;
          hold = 0;
        }
        // Regler und Werte gemächlich nachführen
        sync += h;
        if (sync > 0.2) {
          sync = 0;
          ctx.set(m === 'orgel' ? { z: Math.round(prog * 100) } : { t: Math.round(day) });
          updateReadouts();
        }
      },
      resetTime() {
        time = 0;
        prog = 0;
        day = 0;
        hold = 0;
        swim = 0.3;
        beat = 0;
      },
      hiddenChange: () => updateReadouts(),
      render() {
        const g = surface.begin();
        const W = surface.width;
        const H = surface.height;
        hits = [];
        grabs = [];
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
            figure: f ? (r) => drawTaskFigure({ ...v, hide: false, hit: () => {}, grab: () => {} }, r, f) : null,
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        const set = (values: Partial<typeof p>) => {
          ctx.set(values);
          updateReadouts();
          ctx.requestRender();
        };
        if (m === 'kurve') drawCurve(v, r, { fish: p.tier as FishId, temp: p.temp, both: p.zwei, swim: still() ? 0.3 : swim, beat: still() ? 0 : beat, move: (t) => set({ temp: Math.round(Math.max(0, Math.min(40, t)) * 2) / 2 }) });
        else if (m === 'orgel') drawOrgel(v, r, { art: p.art as BugId, z: shownZ() });
        else if (m === 'konk')
          drawKonk(v, r, {
            mit: p.mit as KonkId,
            t: shownDay(),
            move: (t) => {
              ctx.clock.pause();
              day = Math.round(Math.max(0, Math.min(DAYS, t)));
              set({ t: day });
            },
          });
        else if (m === 'gras') drawGras(v, r, { together: p.zus, gw: p.gw, move: (x) => set({ gw: Math.round(Math.max(0, Math.min(GW_MAX, x)) / 5) * 5 }) });
        else if (m === 'baum') drawBaum(v, r, { art: p.art2 as TreeId });
        else if (m === 'see') drawSee(v, r, { bird: p.vogel as BirdId });
        else drawKoerper(v, r, { animal: p.tier2 as BodyId, ut: p.ut, move: (t) => set({ ut: Math.round(Math.max(0, Math.min(40, t))) }) });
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
