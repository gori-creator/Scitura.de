import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import {
  assign,
  BARRIER_OF,
  CARD_ORDER,
  chromosomeCount,
  distance,
  DRIFT_GENS,
  DRIFT_SIZES,
  driftLines,
  EXAMPLES,
  FINCHES,
  GEN_MAX,
  greyShare,
  PAIR,
  PAIRS,
  PLANTS,
  rightCount,
  solvedAssign,
  WHEAT,
  WHEAT_STEPS,
  X_MAX,
  zoneOf,
  type Barrier,
  type Example,
  type Finch,
  type Offspring,
  type Pair,
} from './model';
import { drawSpecies } from './scene-art';
import { drawSeparation } from './scene-allo';
import { drawDrift } from './scene-drift';
import { drawFinches } from './scene-finken';
import { drawIsolation } from './scene-iso';
import { drawCrows } from './scene-kraehen';
import { drawTaskFigure } from './scene-quiz';
import { drawWheat } from './scene-weizen';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Level, type SpeciesTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });
const option = (value: string, key: keyof typeof STRINGS.de) => ({ value, label: L(STRINGS.de[key]!.replace('-|', '').replace('|', ' '), STRINGS.en[key]!.replace('|', ' ')) });

type Mode = 'art' | 'allo' | 'iso' | 'drift' | 'finken' | 'weizen' | 'kraehen' | 'ueben';
const MOVING: readonly Mode[] = ['allo', 'drift', 'finken', 'weizen'];
/** Generationen je Sekunde bei der Trennung */
const GEN_PER_S = 250;
/** Generationen je Sekunde beim Zufall */
const DRIFT_PER_S = 9;

/**
 * Artbildung: Artbegriff, Trennung durch eine Schlucht, Isolationsmechanismen,
 * Gründereffekt und Gendrift, Darwinfinken, Weizen durch Polyploidie, Krähen und Aufgaben.
 */
export default defineSimulation({
  id: 'artbildung',
  layout: { aspect: 1.55, aspectNarrow: 0.54 },
  images: {
    dogge: 'dogge.webp',
    dackel: 'dackel.webp',
    pferd: 'pferd.webp',
    esel: 'esel.webp',
    maultier: 'maultier.webp',
    amsel: 'amsel.webp',
    singdrossel: 'singdrossel.webp',
    rabenkraehe: 'rabenkraehe.webp',
    nebelkraehe: 'nebelkraehe.webp',
    zilpzalp: 'zilpzalp.webp',
    fitis: 'fitis.webp',
    emmer: 'aehre-emmer.webp',
    weizen: 'aehre-saatweizen.webp',
  },
  animated: true,
  animatedIf: (v) => MOVING.includes(v.mode as Mode),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'art', label: L('Gleiche Art?', 'Same species?') },
        { value: 'allo', label: L('Trennung', 'Separation') },
        { value: 'iso', label: L('Isolation', 'Isolation') },
        { value: 'drift', label: L('Gründer und Zufall', 'Founders and chance') },
        { value: 'finken', label: L('Darwinfinken', 'Darwin’s finches') },
        { value: 'weizen', label: L('Weizen', 'Wheat') },
        { value: 'kraehen', label: L('Raben- und Nebelkrähe', 'Carrion and hooded crow') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'art',
    },
    { key: 'paar', type: 'choice', label: L('Tierpaar', 'Pair of animals'), options: PAIRS.map((p) => option(p, `pp_${p}`)), default: 'dogge-dackel', visibleIf: (v) => v.mode === 'art' },
    {
      key: 'tipp',
      type: 'choice',
      label: L('Deine Vermutung', 'Your guess'),
      options: [{ value: 'offen', label: L('noch offen', 'not yet') }, option('ja', 'o_ja'), option('steril', 'o_steril'), option('nein', 'o_nein')],
      default: 'offen',
      visibleIf: (v) => v.mode === 'art',
    },
    { key: 'gen', type: 'number', label: L('Generationen der Trennung', 'Generations apart'), min: 0, max: GEN_MAX, step: 50, default: 0, visibleIf: (v) => v.mode === 'allo' },
    { key: 'kontakt', type: 'boolean', label: L('Brücke bauen', 'Build a bridge'), default: false, visibleIf: (v) => v.mode === 'allo' },
    { key: 'fluss', type: 'boolean', label: L('Genfluss während der Trennung', 'Gene flow while apart'), default: false, visibleIf: (v) => v.mode === 'allo' },
    { key: 'bsp', type: 'choice', label: L('Beispiel', 'Example'), options: [{ value: 'keins', label: L('keines', 'none') }, ...EXAMPLES.map((e) => ({ value: e, label: L(STRINGS.de[`cap_${e}`]!, STRINGS.en[`cap_${e}`]!) }))], default: 'keins', visibleIf: (v) => v.mode === 'iso' },
    { key: 'zu', type: 'text', label: L('Stand der Zuordnung', 'Matching so far'), default: '000000', maxLength: 6, visibleIf: (v) => v.mode === 'iso' && v.zu !== '000000' },
    { key: 'n', type: 'choice', label: L('Tiere auf der Insel', 'Animals on the island'), options: DRIFT_SIZES.map((n) => ({ value: String(n), label: L(String(n), String(n)) })), default: '10', visibleIf: (v) => v.mode === 'drift' },
    { key: 'seed', type: 'number', label: L('Startwert des Zufalls', 'Random seed'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'drift' },
    { key: 'dg', type: 'number', label: L('Generation', 'Generation'), min: 0, max: DRIFT_GENS, step: 1, default: 0, visibleIf: (v) => v.mode === 'drift' },
    { key: 'art', type: 'choice', label: L('Fink', 'Finch'), options: [{ value: 'keine', label: L('keiner', 'none') }, ...FINCHES.map((f) => option(f, `f_${f}`))], default: 'keine', visibleIf: (v) => v.mode === 'finken' },
    { key: 'z', type: 'number', label: L('Auffächerung', 'Radiation'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'finken' },
    { key: 'schritt', type: 'number', label: L('Schritt', 'Step'), min: 0, max: WHEAT_STEPS - 1, step: 1, default: 0, visibleIf: (v) => v.mode === 'weizen' },
    { key: 'x', type: 'number', label: L('Ort (West bis Ost)', 'Place (west to east)'), min: -X_MAX, max: X_MAX, step: 5, default: 0, unit: 'km', visibleIf: (v) => v.mode === 'kraehen' },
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
    { id: 'pair', label: L('Nächstes Paar', 'Next pair'), primary: true, visibleIf: (v) => v.mode === 'art' },
    { id: 'solve', label: L('Auflösen', 'Reveal'), visibleIf: (v) => v.mode === 'art' || v.mode === 'iso' },
    { id: 'bridge', label: L('Brücke bauen / abbauen', 'Build / remove bridge'), primary: true, visibleIf: (v) => v.mode === 'allo' },
    { id: 'clear', label: L('Karten zurücklegen', 'Take cards back'), visibleIf: (v) => v.mode === 'iso' },
    { id: 'founders', label: L('Neue Gründer', 'New founders'), primary: true, visibleIf: (v) => v.mode === 'drift' },
    { id: 'again', label: L('Noch einmal', 'Once more'), visibleIf: (v) => v.mode === 'allo' || v.mode === 'drift' || v.mode === 'finken' },
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'weizen' },
    { id: 'middle', label: L('Zur Mischzone', 'To the hybrid zone'), visibleIf: (v) => v.mode === 'kraehen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'art'
      ? L('Tippe ein Paar und dann deine Vermutung an.', 'Tap a pair and then your guess.')
      : v.mode === 'allo'
        ? L('Ziehe im Diagramm oder spiele ab. Tippe die Schlucht an, um eine Brücke zu bauen.', 'Drag in the chart or press play. Tap the gorge to build a bridge.')
        : v.mode === 'iso'
          ? L('Ziehe jede Karte zur passenden Schranke oder tippe erst die Karte, dann die Schranke an.', 'Drag each card to the matching barrier, or tap the card and then the barrier.')
          : v.mode === 'drift'
            ? L('Wähle die Größe der Gruppe und spiele ab.', 'Choose the group size and press play.')
            : v.mode === 'finken'
              ? L('Tippe einen Finken an.', 'Tap a finch.')
              : v.mode === 'weizen'
                ? L('Tippe einen Schritt an.', 'Tap a step.')
                : v.mode === 'kraehen'
                  ? L('Ziehe in der Landschaft oder in der Kurve den Ort.', 'Drag the place in the landscape or in the curve.')
                  : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'urteil', label: L('Urteil', 'Verdict'), spoiler: true },
    { key: 'abstand', label: L('Genetischer Abstand', 'Genetic distance'), spoiler: true },
    { key: 'ausgang', label: L('Beim Brückenbau', 'With a bridge'), spoiler: true },
    { key: 'richtig', label: L('Richtig zugeordnet', 'Matched correctly'), spoiler: true },
    { key: 'haeufig', label: L('Häufigkeit (Linie 1)', 'Frequency (line 1)'), spoiler: true },
    { key: 'chrom', label: L('Chromosomen', 'Chromosomes'), spoiler: true },
    { key: 'grau', label: L('Anteil grau', 'Grey share'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'hunde', label: L('Dogge und Dackel', 'Great Dane and dachshund'), values: { mode: 'art', paar: 'dogge-dackel', tipp: 'ja' } },
    { id: 'maultier', label: L('Das Maultier', 'The mule'), values: { mode: 'art', paar: 'pferd-esel', tipp: 'steril' } },
    { id: 'drosseln', label: L('Amsel und Singdrossel', 'Blackbird and song thrush'), values: { mode: 'art', paar: 'amsel-singdrossel' } },
    { id: 'frueh', label: L('Kurze Trennung', 'Short separation'), values: { mode: 'allo', gen: 300, kontakt: true } },
    { id: 'mittel', label: L('Mittlere Trennung', 'Medium separation'), values: { mode: 'allo', gen: 1200, kontakt: true } },
    { id: 'lang', label: L('Lange Trennung', 'Long separation'), values: { mode: 'allo', gen: 4000, kontakt: true } },
    { id: 'fluss', label: L('Mit Genfluss', 'With gene flow'), values: { mode: 'allo', gen: 4000, fluss: true } },
    { id: 'schranken', label: L('Schranken zuordnen', 'Match the barriers'), values: { mode: 'iso' } },
    { id: 'klein', label: L('10 Gründer', '10 founders'), values: { mode: 'drift', n: '10', seed: 3, dg: 100 } },
    { id: 'gross', label: L('500 Gründer', '500 founders'), values: { mode: 'drift', n: '500', seed: 3, dg: 100 } },
    { id: 'gruendung', label: L('Die Gründung', 'The founding'), values: { mode: 'drift', n: '10', seed: 3, dg: 1 } },
    { id: 'specht', label: L('Der Spechtfink', 'The woodpecker finch'), values: { mode: 'finken', art: 'specht', z: 100 } },
    { id: 'ab', label: L('Unfruchtbarer Mischling', 'Sterile hybrid'), values: { mode: 'weizen', schritt: 1 } },
    { id: 'saat', label: L('Saatweizen', 'Bread wheat'), values: { mode: 'weizen', schritt: 4 } },
    { id: 'mischzone', label: L('In der Mischzone', 'In the hybrid zone'), values: { mode: 'kraehen', x: 0 } },
    { id: 'osten', label: L('Weit im Osten', 'Far in the east'), values: { mode: 'kraehen', x: 150 } },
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

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    /** feine Werte zu gen, dg, z */
    let gen = 0;
    let dg = 0;
    let rad = 0;
    let hold = 0;
    let sync = 0;
    /** Sekunden seit dem Bau der Brücke bzw. seit dem Weizen-Schritt */
    let since = 99;
    let stepT = 1;
    let drag: { ex: Example; x: number; y: number } | null = null;
    let lines = driftLines(10, 1);
    // Üben
    let task: SpeciesTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    /* ---------- Zeiger ---------- */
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
    const within = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => within(h.r, x, y)));
    const grabAt = (x: number, y: number) => (ctx.locked ? undefined : grabs.find((h) => within(h.r, x, y)));
    let held: Grab | null = null;
    let down = { x: 0, y: 0, moved: false };
    surface.addTarget({
      contains: (x, y) => !!grabAt(x, y) || !!hitAt(x, y),
      pointerDown(e) {
        const gr = grabAt(e.px, e.py);
        if (gr) {
          held = gr;
          down = { x: e.px, y: e.py, moved: false };
          if (!gr.id.startsWith('karte_')) gr.move(e.px, e.py);
          return true;
        }
        const h = hitAt(e.px, e.py);
        if (h) tap(h.id);
        return !!h;
      },
      pointerMove(e) {
        if (!held) return;
        if (Math.hypot(e.px - down.x, e.py - down.y) > 6) down.moved = true;
        if (held.id.startsWith('karte_')) {
          if (down.moved) {
            drag = { ex: held.id.slice(6) as Example, x: e.px, y: e.py };
            ctx.requestRender();
          }
        } else held.move(e.px, e.py);
      },
      pointerUp() {
        const h = held;
        held = null;
        if (!h || !h.id.startsWith('karte_')) return;
        const ex = h.id.slice(6) as Example;
        if (drag) {
          const target = hits.find((t) => t.id.startsWith('slot_') && within(t.r, drag!.x, drag!.y));
          drag = null;
          if (target) place(ex, target.id.slice(5) as Barrier);
          else ctx.requestRender();
        } else if (!down.moved) tap(h.id);
      },
      hover(e) {
        surface.setCursor(e && (grabAt(e.px, e.py) || hitAt(e.px, e.py)) ? 'pointer' : '');
      },
      wheel: () => false,
    });

    function place(ex: Example, barrier: Barrier): void {
      const zu = assign(p.zu, ex, barrier);
      ctx.set({ zu, bsp: ex });
      if (!ctx.hidden) ctx.announce(BARRIER_OF[ex] === barrier ? tr(`is_${barrier}`) : tr('iso_no'));
      updateReadouts();
      ctx.requestRender();
    }

    function setBridge(on: boolean): void {
      ctx.set({ kontakt: on, gen: Math.round(gen / 50) * 50 });
      since = on && !still() ? 0 : 99;
      if (on && !still()) ctx.clock.play();
      updateReadouts();
      if (on && !ctx.hidden) ctx.announce(tr(`al_${zoneOf(distance(gen, p.fluss))}`));
    }

    function tap(id: string): void {
      const at = id.indexOf('_');
      const what = id.slice(0, at);
      const a = id.slice(at + 1);
      if (what === 'paar') ctx.set({ paar: a as Pair, tipp: 'offen' });
      else if (what === 'tipp') {
        ctx.set({ tipp: a as Offspring });
        if (!ctx.hidden) ctx.announce(`${tr(a === PAIR[p.paar as Pair].offspring ? 'right' : 'wrong')} ${tr(`v_${PAIR[p.paar as Pair].verdict}`)}`);
      } else if (what === 'bruecke') setBridge(!p.kontakt);
      else if (what === 'karte') {
        ctx.set({ bsp: a as Example });
        ctx.announce(tr(`cap_${a}`));
      } else if (what === 'slot') {
        const sel = p.bsp as Example | 'keins';
        if (sel !== 'keins') place(sel, a as Barrier);
      } else if (what === 'n') {
        ctx.set({ n: a, dg: 0 });
        restart();
      } else if (what === 'fink') ctx.set({ art: a as Finch });
      else if (what === 'schritt') {
        ctx.clock.pause();
        ctx.set({ schritt: Number(a) });
        stepT = 1;
      }
      updateReadouts();
      ctx.requestRender();
    }

    function restart(): void {
      hold = 0;
      const m = mode();
      if (m === 'allo') {
        gen = 0;
        since = 99;
        ctx.set({ gen: 0, kontakt: false });
      } else if (m === 'drift') {
        lines = driftLines(Number(p.n), p.seed);
        dg = still() ? DRIFT_GENS : 0;
        ctx.set({ dg: Math.round(dg) });
      } else if (m === 'finken') {
        rad = still() ? 1 : 0;
        ctx.set({ z: Math.round(rad * 100) });
      }
      if (!still()) ctx.clock.play();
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
      const pair = PAIR[p.paar as Pair];
      ctx.readout('urteil', m === 'art' && p.tipp !== 'offen' ? tr(`v_${pair.verdict}`) : null);
      ctx.readout('abstand', m === 'allo' ? `D = ${fmt.num(distance(gen, p.fluss), 0)}` : null);
      ctx.readout('ausgang', m === 'allo' ? tr(`z_${zoneOf(distance(gen, p.fluss))}`) : null);
      ctx.readout('richtig', m === 'iso' ? `${rightCount(p.zu)} / ${CARD_ORDER.length}` : null);
      ctx.readout('haeufig', m === 'drift' ? fmt.num(lines[0]![Math.floor(dg)]!, 2) : null);
      ctx.readout('chrom', m === 'weizen' ? `2n = ${chromosomeCount(PLANTS[WHEAT[p.schritt]!.result])}` : null);
      ctx.readout('grau', m === 'kraehen' ? `${fmt.num(100 * greyShare(p.x), 0)} %` : null);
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
          if (fresh || changed.has('gen')) gen = p.gen;
          if (fresh || changed.has('dg')) dg = p.dg;
          if (fresh || changed.has('z')) rad = p.z / 100;
          if (changed.has('kontakt') && source === 'input') {
            since = p.kontakt && !still() ? 0 : 99;
            if (p.kontakt && !still()) ctx.clock.play();
          }
        }
        if (fresh || changed.has('n') || changed.has('seed')) lines = driftLines(Number(p.n), p.seed);
        if (fresh || changed.has('mode')) {
          since = 99;
          stepT = 1;
          hold = 0;
          drag = null;
          // Ohne Bewegung oder mit festem Stand aus dem Link steht das Bild
          let run = !still() && MOVING.includes(m) && m !== 'weizen';
          if (m === 'allo') {
            if (fresh && (p.gen > 0 || p.kontakt)) run = run && !p.kontakt && p.gen === 0;
            if (!fresh) run = run && !p.kontakt;
          } else if (m === 'drift') {
            if (fresh && p.dg > 0) run = false;
            else if (still()) dg = p.dg || DRIFT_GENS;
            else dg = 0;
          } else if (m === 'finken') {
            if (fresh && p.z > 0) run = false;
            else rad = still() ? 1 : 0;
          }
          if (run) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input' && (changed.has('gen') || changed.has('dg') || changed.has('z') || changed.has('schritt'))) ctx.clock.pause();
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
        if (id === 'pair') ctx.set({ paar: PAIRS[(PAIRS.indexOf(p.paar as Pair) + 1) % PAIRS.length]!, tipp: 'offen' });
        else if (id === 'solve') {
          if (ctx.hidden) return;
          if (mode() === 'art') ctx.set({ tipp: PAIR[p.paar as Pair].offspring });
          else ctx.set({ zu: solvedAssign() });
        } else if (id === 'bridge') setBridge(!p.kontakt);
        else if (id === 'clear') ctx.set({ zu: '000000', bsp: 'keins' });
        else if (id === 'founders') {
          ctx.set({ seed: p.seed >= 999 ? 1 : p.seed + 1 });
          restart();
        } else if (id === 'again') restart();
        else if (id === 'step') {
          ctx.clock.pause();
          ctx.set({ schritt: (p.schritt + 1) % WHEAT_STEPS });
          stepT = 1;
        } else if (id === 'middle') ctx.set({ x: 0 });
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
        if (!MOVING.includes(m)) {
          ctx.clock.pause();
          return;
        }
        time += h;
        since += h;
        if (m === 'allo') {
          if (!p.kontakt && gen < GEN_MAX) gen = Math.min(GEN_MAX, gen + h * GEN_PER_S);
        } else if (m === 'drift') {
          if (dg < DRIFT_GENS) dg = Math.min(DRIFT_GENS, dg + h * DRIFT_PER_S);
          else if ((hold += h) > 3) {
            hold = 0;
            dg = 0;
          }
        } else if (m === 'finken') {
          if (rad < 1) rad = Math.min(1, rad + h / 5);
          else if ((hold += h) > 4) {
            hold = 0;
            rad = 0;
          }
        } else {
          stepT = Math.min(1, stepT + h * 1.8);
          if ((hold += h) > 4) {
            hold = 0;
            stepT = 0;
            ctx.set({ schritt: (p.schritt + 1) % WHEAT_STEPS });
            updateReadouts();
          }
        }
        // Regler und Werte gemächlich nachführen
        sync += h;
        if (sync > 0.2) {
          sync = 0;
          if (m === 'allo') ctx.set({ gen: Math.round(gen / 50) * 50 });
          else if (m === 'drift') ctx.set({ dg: Math.floor(dg) });
          else if (m === 'finken') ctx.set({ z: Math.round(rad * 100) });
          updateReadouts();
        }
      },
      resetTime() {
        time = 0;
        hold = 0;
        since = 99;
        gen = mode() === 'allo' ? 0 : gen;
        dg = mode() === 'drift' ? 0 : dg;
        rad = mode() === 'finken' ? 0 : rad;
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
            figure: f ? (r) => drawTaskFigure({ ...v, hide: true }, r, f) : null,
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        if (m === 'art') drawSpecies(v, r, { pair: p.paar as Pair, tipp: p.tipp as Offspring | 'offen' });
        else if (m === 'allo')
          drawSeparation(v, r, {
            gen,
            bridge: p.kontakt,
            flow: p.fluss,
            since: still() ? 99 : since,
            onGen: (value) => {
              ctx.clock.pause();
              gen = value;
              ctx.set({ gen: value });
              updateReadouts();
              ctx.requestRender();
            },
          });
        else if (m === 'iso') drawIsolation(v, r, { sel: p.bsp === 'keins' ? null : (p.bsp as Example), zu: p.zu, drag });
        else if (m === 'drift')
          drawDrift(v, r, {
            n: Number(p.n),
            gen: dg,
            lines,
            onGen: (value) => {
              ctx.clock.pause();
              dg = value;
              ctx.set({ dg: value });
              updateReadouts();
              ctx.requestRender();
            },
          });
        else if (m === 'finken') drawFinches(v, r, { sel: p.art === 'keine' ? null : (p.art as Finch), z: rad });
        else if (m === 'weizen') drawWheat(v, r, { step: p.schritt, t: stepT });
        else
          drawCrows(v, r, {
            x: p.x,
            onX: (value) => {
              ctx.set({ x: Math.max(-X_MAX, Math.min(X_MAX, value)) });
              updateReadouts();
              ctx.requestRender();
            },
          });
        const seen = new Set<string>();
        const targets = ctx.locked ? [] : hits.filter((h) => h.label && !seen.has(h.id) && !!seen.add(h.id));
        const sig = `${m}|${targets.length}|${Math.round(W)}|${m === 'iso' ? p.zu : ''}`;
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
