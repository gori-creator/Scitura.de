import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import type { Pt } from './common';
import {
  addArrow, ALL_SPECIES, cards, cascade, chainSolved, DEFAULT_GONE, energy, ETA_DEFAULT, ETA_MAX, ETA_MIN, formatArrows, formatChain, habitatOf, judge, parseArrows, parseChain, place, rightArrows, solvedArrows, solvedChain,
  speciesOf, START_DEFAULT, WEBS, type Arrow, type Habitat, type PyramidType, type SpeciesId,
} from './model';
import { drawChain } from './scene-kette';
import { drawCycle } from './scene-kreis';
import { drawEnergy, kj } from './scene-energie';
import { drawNet } from './scene-netz';
import { drawPyramid } from './scene-pyr';
import { drawTaskFigure } from './scene-quiz';
import { drawGone } from './scene-weg';
import { goneTitle, name, NAMES, STRINGS } from './strings';
import { checkTask, makeTask, type Level, type WebTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'kette' | 'netz' | 'weg' | 'energie' | 'pyr' | 'kreis' | 'ueben';
/** Dauer des Fortschritts `z` in Sekunden je Ansicht */
const DURATION: Partial<Record<Mode, number>> = { weg: 5, kreis: 12 };
/** Ruhezeit am Ende, bevor es von vorn beginnt, in s */
const HOLD = 4;

/**
 * Nahrungsnetz und Energiefluss: Kette legen, Netz knüpfen, eine Art entfernen,
 * Energiefluss, Pyramiden, Stoffkreislauf und Aufgaben.
 */
export default defineSimulation({
  id: 'nahrungsnetz',
  layout: { aspect: 1.55, aspectNarrow: 0.54 },
  images: {
    bgWald: 'wald.webp',
    ...Object.fromEntries(
      [...ALL_SPECIES, 'regenwurm', 'pilze'].map((s) => [s, `${s}.webp`]),
    ),
  } as Record<string, string>,
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'pyr',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'kette', label: L('Nahrungskette', 'Food chain') },
        { value: 'netz', label: L('Netz knüpfen', 'Weave the web') },
        { value: 'weg', label: L('Eine Art fehlt', 'A species is missing') },
        { value: 'energie', label: L('Energiefluss', 'Energy flow') },
        { value: 'pyr', label: L('Pyramiden', 'Pyramids') },
        { value: 'kreis', label: L('Kreislauf und Fluss', 'Cycle and flow') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'kette',
    },
    {
      key: 'ort',
      type: 'choice',
      label: L('Lebensraum', 'Habitat'),
      options: [
        { value: 'wald', label: L('Wald', 'Forest') },
        { value: 'see', label: L('See', 'Lake') },
        { value: 'wiese', label: L('Wiese', 'Meadow') },
      ],
      default: 'wald',
      visibleIf: (v) => v.mode === 'kette' || v.mode === 'netz' || v.mode === 'weg' || v.mode === 'energie',
    },
    { key: 'art', type: 'choice', label: L('Diese Art fehlt', 'Missing species'), options: ALL_SPECIES.map((s) => ({ value: s, label: L(NAMES[s][0], NAMES[s][3]) })), default: 'blaumeise', visibleIf: (v) => v.mode === 'weg' },
    { key: 'k', type: 'text', label: L('Kette (Karten auf den Plätzen)', 'Chain (cards in the slots)'), default: '', maxLength: 4, placeholder: L('leer', 'empty'), visibleIf: (v) => v.mode === 'kette' },
    { key: 'pf', type: 'text', label: L('Pfeile im Netz', 'Arrows in the web'), default: '', maxLength: 90, placeholder: L('leer', 'empty'), visibleIf: (v) => v.mode === 'netz' },
    { key: 'z', type: 'number', label: L('Zeitverlauf', 'Progress'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'weg' || (v.mode === 'kreis' && !v.dest) },
    { key: 'eta', type: 'number', label: L('Weitergabe je Stufe', 'Passed on per level'), min: ETA_MIN, max: ETA_MAX, step: 1, default: ETA_DEFAULT, unit: '%', visibleIf: (v) => v.mode === 'energie' || (v.mode === 'pyr' && v.typ === 'energie') },
    { key: 'start', type: 'number', label: L('Energie bei den Produzenten', 'Energy of the producers'), min: 1000, max: 100_000, step: 1000, default: START_DEFAULT, unit: 'kJ', visibleIf: (v) => v.mode === 'energie' || (v.mode === 'pyr' && v.typ === 'energie') },
    {
      key: 'typ',
      type: 'choice',
      label: L('Art der Pyramide', 'Kind of pyramid'),
      options: [
        { value: 'energie', label: L('Energie', 'Energy') },
        { value: 'masse', label: L('Biomasse', 'Biomass') },
        { value: 'zahl', label: L('Anzahl', 'Numbers') },
      ],
      default: 'energie',
      visibleIf: (v) => v.mode === 'pyr',
    },
    { key: 'um', type: 'boolean', label: L('Beispiel mit Umkehr', 'Inverted example'), default: false, visibleIf: (v) => v.mode === 'pyr' && v.typ !== 'energie' },
    { key: 'dest', type: 'boolean', label: L('Destruenten arbeiten', 'Decomposers at work'), default: true, visibleIf: (v) => v.mode === 'kreis' },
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
    { id: 'wrong', label: L('Falsche Pfeile entfernen', 'Remove wrong arrows'), visibleIf: (v) => v.mode === 'netz' },
    { id: 'clear', label: L('Alles zurück', 'Clear all'), visibleIf: (v) => v.mode === 'netz' || v.mode === 'kette' },
    { id: 'solve', label: L('Lösung zeigen', 'Show solution'), visibleIf: (v) => v.mode === 'netz' || v.mode === 'kette' },
    { id: 'nextSpecies', label: L('Nächste Art', 'Next species'), primary: true, visibleIf: (v) => v.mode === 'weg' },
    { id: 'again', label: L('Noch einmal', 'Once more'), visibleIf: (v) => v.mode === 'weg' || (v.mode === 'kreis' && !v.dest) },
    { id: 'toggle', label: L('Destruenten an oder aus', 'Decomposers on or off'), primary: true, visibleIf: (v) => v.mode === 'kreis' },
    { id: 'nextPyr', label: L('Nächste Pyramide', 'Next pyramid'), primary: true, visibleIf: (v) => v.mode === 'pyr' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'kette'
      ? L('Tippe eine Karte an oder ziehe sie auf einen Platz.', 'Tap a card or drag it onto a slot.')
      : v.mode === 'netz'
        ? L('Ziehe von der Nahrung zum Fresser oder tippe beide nacheinander an.', 'Drag from the food to the eater or tap both one after the other.')
        : v.mode === 'weg'
          ? L('Tippe eine Art an, die fehlen soll.', 'Tap a species that is to be removed.')
          : v.mode === 'energie'
            ? L('Ändere am Regler, wie viel in die nächste Stufe gelangt.', 'Use the slider to change how much reaches the next level.')
            : v.mode === 'pyr'
              ? L('Wähle die Art der Pyramide.', 'Choose the kind of pyramid.')
              : v.mode === 'kreis'
                ? L('Schalte die Destruenten aus und beobachte.', 'Switch the decomposers off and watch.')
                : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'kette', label: L('Kette', 'Chain'), spoiler: true },
    { key: 'netz', label: L('Richtige Pfeile', 'Correct arrows'), spoiler: true },
    { key: 'folgen', label: L('Folgen', 'Effects'), spoiler: true },
    { key: 'energie', label: L('Konsumenten 2. Ordnung', 'Secondary consumers'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'kette', label: L('Kette im Wald legen', 'Build a forest chain'), values: { mode: 'kette', ort: 'wald' } },
    { id: 'kettesee', label: L('Kette im See (gelöst)', 'Lake chain (solved)'), values: { mode: 'kette', ort: 'see', k: solvedChain('see') } },
    { id: 'netz', label: L('Netz im Wald knüpfen', 'Weave the forest web'), values: { mode: 'netz', ort: 'wald' } },
    { id: 'netzfertig', label: L('Fertiges Wiesennetz', 'Finished meadow web'), values: { mode: 'netz', ort: 'wiese', pf: solvedArrows('wiese') } },
    { id: 'netzsee', label: L('Netz im See', 'Lake web'), values: { mode: 'netz', ort: 'see' } },
    { id: 'meise', label: L('Ohne Blaumeise', 'Without the blue tit'), values: { mode: 'weg', ort: 'wald', art: 'blaumeise', z: 100 } },
    { id: 'sperber', label: L('Ohne Sperber', 'Without the sparrowhawk'), values: { mode: 'weg', ort: 'wald', art: 'sperber', z: 100 } },
    { id: 'rotauge', label: L('See ohne Rotauge', 'Lake without roach'), values: { mode: 'weg', ort: 'see', art: 'rotauge', z: 100 } },
    { id: 'eiche', label: L('Ohne die Eiche', 'Without the oak'), values: { mode: 'weg', ort: 'wald', art: 'eiche', z: 100 } },
    { id: 'fuchs', label: L('Ohne Fuchs: offen', 'Without the fox: open'), values: { mode: 'weg', ort: 'wald', art: 'fuchs', z: 100 } },
    { id: 'zehn', label: L('10 % je Stufe', '10 % per level'), values: { mode: 'energie', eta: 10, start: 10_000 } },
    { id: 'zwanzig', label: L('20 % je Stufe', '20 % per level'), values: { mode: 'energie', eta: 20, start: 10_000 } },
    { id: 'penergie', label: L('Energiepyramide', 'Pyramid of energy'), values: { mode: 'pyr', typ: 'energie' } },
    { id: 'pbaum', label: L('Ein Baum, viele Raupen', 'One tree, many caterpillars'), values: { mode: 'pyr', typ: 'zahl', um: true } },
    { id: 'pplankton', label: L('Plankton: umgekehrte Biomasse', 'Plankton: inverted biomass'), values: { mode: 'pyr', typ: 'masse', um: true } },
    { id: 'kreis', label: L('Stoffe im Kreis', 'Matter cycles'), values: { mode: 'kreis', dest: true } },
    { id: 'ohnedest', label: L('Ohne Destruenten', 'Without decomposers'), values: { mode: 'kreis', dest: false, z: 100 } },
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
    const ort = () => p.ort as Habitat;
    const gone = () => (habitatOf(p.art as SpeciesId) === ort() ? (p.art as SpeciesId) : DEFAULT_GONE[ort()]);
    const still = () => prefersReducedMotion();
    const tr = (key: string, vars: Record<string, string | number> = {}): string => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const lang = () => (ctx.lang === 'en' ? 'en' : 'de');

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    let prog = 0;
    let hold = 0;
    let sync = 0;
    /** angetippte Art im Netz bzw. hervorgehobene Folge */
    let sel: SpeciesId | null = null;
    let task: WebTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    /* ---------- Zeiger: Tippen und Ziehen ---------- */
    interface Hit {
      id: string;
      r: Rect;
      label?: string;
    }
    let hits: Hit[] = [];
    interface Press {
      id: string;
      start: Pt;
      at: Pt;
      moved: boolean;
    }
    let press: Press | null = null;
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : [...hits].reverse().find((h) => x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h));

    /** Lebewesen, das an einer Trefferfläche hängt (Karte, belegter Platz oder Knoten) */
    function holder(id: string): SpeciesId | null {
      const [what, a] = id.split('_') as [string, string];
      if (what === 'n') return a as SpeciesId;
      if (what === 'card') return cards(ort())[Number(a)] ?? null;
      if (what === 'slot') return parseChain(ort(), p.k)[Number(a)] ?? null;
      return null;
    }
    const draggable = (id: string) => (mode() === 'netz' || mode() === 'kette') && !!holder(id);

    surface.addTarget({
      contains: (x, y) => !!hitAt(x, y),
      pointerDown(e) {
        const h = hitAt(e.px, e.py);
        if (!h) return false;
        press = { id: h.id, start: { x: e.px, y: e.py }, at: { x: e.px, y: e.py }, moved: false };
        if (!draggable(h.id)) {
          press = null;
          tap(h.id);
        }
        return true;
      },
      pointerMove(e) {
        if (!press) return;
        press.at = { x: e.px, y: e.py };
        if (Math.hypot(e.px - press.start.x, e.py - press.start.y) > 8) press.moved = true;
        if (press.moved) {
          surface.setCursor('grabbing');
          ctx.requestRender();
        }
      },
      pointerUp(e) {
        const d = press;
        press = null;
        if (!d) return;
        surface.setCursor('');
        if (!d.moved) tap(d.id);
        else drop(d.id, e.px, e.py);
        ctx.requestRender();
      },
      hover(e) {
        const h = e ? hitAt(e.px, e.py) : undefined;
        surface.setCursor(h ? (draggable(h.id) ? 'grab' : 'pointer') : '');
      },
      wheel: () => false,
    });

    function drop(id: string, x: number, y: number): void {
      const s = holder(id);
      const h = hitAt(x, y);
      if (!s) return;
      if (mode() === 'netz') {
        const t = h ? holder(h.id) : null;
        if (t && t !== s) connect(s, t);
      } else if (mode() === 'kette') {
        const slots = parseChain(ort(), p.k);
        const to = h?.id.startsWith('slot_') ? Number(h.id.slice(5)) : -1;
        if (to >= 0) setChain(place(slots, s, to));
        else if (id.startsWith('slot_')) setChain(slots.map((x2) => (x2 === s ? null : x2)));
      }
    }

    function setChain(slots: readonly (SpeciesId | null)[]): void {
      ctx.set({ k: formatChain(ort(), slots) });
      if (!ctx.hidden && slots.every(Boolean)) ctx.announce(tr(chainSolved(ort(), slots) ? 'kDone' : 'kSome'));
      updateReadouts();
    }

    function setArrows(a: readonly Arrow[]): void {
      ctx.set({ pf: formatArrows(ort(), a) });
      updateReadouts();
    }

    function connect(from: SpeciesId, to: SpeciesId): void {
      sel = null;
      setArrows(addArrow(parseArrows(ort(), p.pf), from, to));
      if (!ctx.hidden) {
        const what = judge(ort(), from, to);
        ctx.announce(what === 'richtig' ? tr('nOk', { a: name(from, lang()), b: name(to, lang()) }) : what === 'falschherum' ? tr('nTurn') : tr('nHelp'));
      }
    }

    function restart(): void {
      prog = 0;
      hold = 0;
      ctx.set({ z: 0 });
      if (!still()) ctx.clock.play();
    }

    function tap(id: string): void {
      if (ctx.locked) return;
      const [what, a] = id.split('_') as [string, string];
      if (what === 'ort') {
        sel = null;
        ctx.set({ ort: a as Habitat, k: '', pf: '', art: DEFAULT_GONE[a as Habitat] });
        if (mode() === 'weg') restart();
      } else if (what === 'card') {
        const s = cards(ort())[Number(a)]!;
        const slots = parseChain(ort(), p.k);
        const free = slots.indexOf(null);
        if (free >= 0 && !slots.includes(s)) setChain(place(slots, s, free));
      } else if (what === 'slot') {
        const slots = parseChain(ort(), p.k);
        setChain(slots.map((x, i) => (i === Number(a) ? null : x)));
      } else if (what === 'n') {
        const s = a as SpeciesId;
        if (mode() === 'netz') {
          if (!sel) {
            sel = s;
            ctx.announce(tr('nPick', { a: name(s, lang()) }));
          } else if (sel === s) sel = null;
          else connect(sel, s);
        } else {
          sel = null;
          ctx.set({ art: s });
          restart();
          ctx.announce(goneTitle(s, lang()));
        }
      } else if (what === 'eff') sel = a as SpeciesId;
      else if (what === 'typ') ctx.set({ typ: a as PyramidType });
      else if (what === 'um') ctx.set({ um: a === '1' });
      updateReadouts();
      ctx.requestRender();
    }

    function updateReadouts(): void {
      const m = mode();
      const h = ort();
      let chainTxt: string | null = null;
      if (m === 'kette') {
        const slots = parseChain(h, p.k);
        chainTxt = slots.every(Boolean) ? tr(chainSolved(h, slots) ? 'kDone' : 'kSome') : `${slots.filter(Boolean).length}/${slots.length}`;
      }
      ctx.readout('kette', chainTxt);
      ctx.readout('netz', m === 'netz' ? tr('nCount', { r: rightArrows(h, parseArrows(h, p.pf)), n: WEBS[h].links.length }) : null);
      let effects: string | null = null;
      if (m === 'weg') {
        const all = cascade(h, gone());
        effects = (['mehr', 'weniger', 'unklar'] as const)
          .map((t) => ({ t, n: all.filter((e) => e.tendency === t).length }))
          .filter((x) => x.n)
          .map((x) => `${x.n} ${tr(x.t === 'mehr' ? 'gMore' : x.t === 'weniger' ? 'gLess' : 'gOpen')}`)
          .join(', ') || tr('gNone');
      }
      ctx.readout('folgen', effects);
      ctx.readout('energie', m === 'energie' ? kj(view(surface.g), energy(p.start, p.eta)[2]!) : null);
      ctx.readout('punkte', m === 'ueben' ? tr('qScore', { r: score.right, n: score.all }) : null);
    }

    const view = (g: CanvasRenderingContext2D): PanelView => ({
      g,
      th: ctx.theme,
      lang: lang(),
      fmt,
      tr,
      hit: (id, r, label) => hits.push({ id, r, label }),
      grab: () => {},
      image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
      time,
      still: still(),
      hide: ctx.hidden,
    });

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
        // Art aus der Auswahlliste bestimmt den Lebensraum
        if (source === 'input' && changed.has('art') && !changed.has('ort') && habitatOf(p.art as SpeciesId) !== ort()) ctx.set({ ort: habitatOf(p.art as SpeciesId), k: '', pf: '' });
        // Kette und Pfeile gehören zum alten Lebensraum
        else if (source === 'input' && changed.has('ort')) ctx.set({ k: '', pf: '', ...(habitatOf(p.art as SpeciesId) !== ort() ? { art: DEFAULT_GONE[ort()] } : {}) });
        if (source !== 'sim' && (fresh || changed.has('z'))) prog = p.z / 100;
        const chosen = source === 'input' && (changed.has('art') || changed.has('ort') || changed.has('dest')) && !changed.has('z');
        if (chosen) {
          prog = 0;
          hold = 0;
          ctx.set({ z: 0 });
        }
        if (fresh || changed.has('mode') || changed.has('ort') || changed.has('art')) {
          sel = null;
          press = null;
        }
        if (fresh || changed.has('mode')) {
          // Ein Link oder Beispiel mit fester Stelle bleibt dort stehen, sonst läuft das Bild
          const fixed = fresh && !!DURATION[m] && p.z > 0;
          if (m !== 'ueben' && m !== 'pyr' && !fixed && !still()) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input' && changed.has('z')) ctx.clock.pause();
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
        const h = ort();
        if (id === 'wrong') setArrows(parseArrows(h, p.pf).filter(([a, b]) => judge(h, a, b) === 'richtig'));
        else if (id === 'clear') {
          sel = null;
          ctx.set(mode() === 'netz' ? { pf: '' } : { k: '' });
        } else if (id === 'solve' && !ctx.hidden) {
          sel = null;
          ctx.set(mode() === 'netz' ? { pf: solvedArrows(h) } : { k: solvedChain(h) });
        } else if (id === 'nextSpecies') {
          const list = speciesOf(h);
          ctx.set({ art: list[(list.indexOf(gone()) + 1) % list.length]! });
          sel = null;
          restart();
        } else if (id === 'again') restart();
        else if (id === 'toggle') {
          ctx.set({ dest: !p.dest });
          restart();
        } else if (id === 'nextPyr') {
          const order: readonly [PyramidType, boolean][] = [['energie', false], ['masse', false], ['masse', true], ['zahl', false], ['zahl', true]];
          const i = order.findIndex(([t, u]) => t === p.typ && (t === 'energie' || u === p.um));
          const [t, u] = order[(i + 1) % order.length]!;
          ctx.set({ typ: t, um: u });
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
        if (m === 'ueben' || m === 'pyr') {
          ctx.clock.pause();
          return;
        }
        const dur = m === 'kreis' && p.dest ? undefined : DURATION[m];
        if (dur) {
          if (prog < 1) prog = Math.min(1, prog + h / dur);
          else if ((hold += h) > HOLD) {
            prog = 0;
            hold = 0;
          }
          sync += h;
          if (sync > 0.2) {
            sync = 0;
            ctx.set({ z: Math.round(prog * 100) });
          }
        }
      },
      resetTime() {
        time = 0;
        prog = 0;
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
          const f = task.figure;
          sheet.draw(W, H, {
            n: p.nr,
            advanced: task.level === 'erhoeht',
            question: task.question[lang()],
            choices: task.choices?.map((c) => c[lang()]) ?? null,
            unit: task.unit,
            answer: p.antwort,
            badInput,
            verdict,
            tries,
            solution: task.solution[lang()],
            score,
            figure: f ? (r) => drawTaskFigure({ ...v, hide: true }, r, f) : null,
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        const drag = press?.moved ? { id: holder(press.id)!, at: press.at } : null;
        const z = still() && p.z === 0 ? 1 : prog;
        const h = ort();
        if (m === 'kette') drawChain(v, r, { ort: h, slots: parseChain(h, p.k), drag: drag ? { id: drag.id, at: drag.at } : null });
        else if (m === 'netz') drawNet(v, r, { ort: h, arrows: parseArrows(h, p.pf), sel, drag: drag ? { from: drag.id, at: drag.at } : null });
        else if (m === 'weg') drawGone(v, r, { ort: h, gone: gone(), z, sel });
        else if (m === 'energie') drawEnergy(v, r, { ort: h, eta: p.eta, start: p.start });
        else if (m === 'pyr') drawPyramid(v, r, { typ: p.typ as PyramidType, turned: p.um, eta: p.eta, start: p.start });
        else drawCycle(v, r, { dest: p.dest, z: p.dest ? 0 : still() && p.z === 0 ? 1 : prog });
        const seen = new Set<string>();
        const targets = ctx.locked ? [] : hits.filter((x) => x.label && !seen.has(x.id) && !!seen.add(x.id));
        const sig = `${m}|${targets.map((t) => t.id).join(',')}|${Math.round(W)}|${Math.round(H)}`;
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((t) => ({ id: t.id, label: t.label!, rect: t.r, activate: () => tap(t.id) })));
        }
      },
      destroy() {
        surface.destroy();
      },
    };
  },
});
