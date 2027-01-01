import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { CYCLE, heartAt, load, PHASES, phaseStarts, saturation, STATIONS, type VesselId } from './model';
import { drawVessels } from './scene-gefaess';
import { drawBeat, drawPressure, type BeatState } from './scene-herz';
import { drawTour } from './scene-kreis';
import { drawTaskFigure } from './scene-quiz';
import { drawSport } from './scene-sport';
import { STRINGS } from './strings';
import { checkTask, makeTask, type HeartTask, type Level } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'herz' | 'kreis' | 'gefaess' | 'druck' | 'sport' | 'ueben';
/** Ansichten, die einen Augenblick des Herzschlags zeigen */
const BEAT: readonly string[] = ['herz', 'druck'];
const SPEED: Record<string, number> = { zeitlupe: 0.15, langsam: 0.4, echt: 1 };
/** Dauer eines Umlaufs des Blutkörperchens im Bild, in s */
const ROUND = 36;

/**
 * Herz und Blutkreislauf: Herzschlag mit Klappen, Lungen- und Körperkreislauf,
 * Blutgefäße, Druck und Volumen der linken Kammer, Belastung und Aufgaben.
 */
export default defineSimulation({
  id: 'herz-kreislauf',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: { body: 'koerper.webp', cuff: 'blutdruckmessgeraet.webp', cells: 'blutkoerperchen.webp', stethoscope: 'stethoskop.webp', watch: 'pulsuhr.webp', ergometer: 'fahrradergometer.webp' },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'herz', label: L('Herzschlag', 'Heartbeat') },
        { value: 'kreis', label: L('Zwei Kreisläufe', 'Two circuits') },
        { value: 'gefaess', label: L('Blutgefäße', 'Blood vessels') },
        { value: 'sport', label: L('Belastung', 'Exercise') },
        { value: 'druck', label: L('Druck und Volumen', 'Pressure and volume') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'herz',
    },
    { key: 't', type: 'number', label: L('Zeit im Herzschlag', 'Time in the heartbeat'), min: 0, max: CYCLE, step: 0.01, default: 0, unit: 's', visibleIf: (v) => BEAT.includes(v.mode as string) },
    {
      key: 'tempo',
      type: 'choice',
      label: L('Tempo', 'Speed'),
      options: [
        { value: 'zeitlupe', label: L('Zeitlupe', 'Slow motion') },
        { value: 'langsam', label: L('langsam', 'slow') },
        { value: 'echt', label: L('echt (75/min)', 'real (75/min)') },
      ],
      default: 'zeitlupe',
      visibleIf: (v) => BEAT.includes(v.mode as string),
    },
    { key: 'ort', type: 'number', label: L('Ort auf dem Weg', 'Place on the way'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'kreis' },
    {
      key: 'gf',
      type: 'choice',
      label: L('Gefäß', 'Vessel'),
      options: [
        { value: 'arterie', label: L('Arterie', 'Artery') },
        { value: 'vene', label: L('Vene', 'Vein') },
        { value: 'kapillare', label: L('Kapillare', 'Capillary') },
      ],
      default: 'arterie',
      visibleIf: (v) => v.mode === 'gefaess',
    },
    { key: 'bel', type: 'number', label: L('Belastung', 'Exercise level'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'sport' },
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
    { id: 'step', label: L('Nächste Phase', 'Next phase'), primary: true, visibleIf: (v) => BEAT.includes(v.mode as string) },
    { id: 'station', label: L('Nächste Station', 'Next station'), primary: true, visibleIf: (v) => v.mode === 'kreis' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'herz'
      ? L('Zieh auf der Zeitleiste oder tippe eine Phase an.', 'Drag along the timeline or tap a phase.')
      : v.mode === 'kreis'
        ? L('Zieh das Blutkörperchen auf seinem Weg weiter.', 'Drag the blood cell along its path.')
        : v.mode === 'gefaess'
          ? L('Tippe im Diagramm einen Abschnitt an.', 'Tap a section in the chart.')
          : v.mode === 'druck'
            ? L('Zieh in den Diagrammen nach links und rechts.', 'Drag left and right in the graphs.')
            : v.mode === 'sport'
              ? L('Zieh den Regler von Ruhe zu hoher Belastung.', 'Drag the slider from rest to heavy exercise.')
              : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'phase', label: L('Phase', 'Phase'), spoiler: true },
    { key: 'pk', label: L('Druck linke Kammer', 'Pressure, left ventricle'), spoiler: true },
    { key: 'pa', label: L('Druck Aorta', 'Pressure, aorta'), spoiler: true },
    { key: 'vol', label: L('Volumen linke Kammer', 'Volume, left ventricle'), spoiler: true },
    { key: 'ort', label: L('Station', 'Station'), spoiler: true },
    { key: 'hmv', label: L('Herzminutenvolumen', 'Cardiac output'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'zu', label: L('Alle Klappen zu', 'All valves shut'), values: { mode: 'herz', t: 0.03 } },
    { id: 'aus', label: L('Blut strömt hinaus', 'Blood flows out'), values: { mode: 'herz', t: 0.18 } },
    { id: 'fuell', label: L('Die Kammern füllen sich', 'The ventricles fill'), values: { mode: 'herz', t: 0.55 } },
    { id: 'lunge', label: L('In der Lunge', 'In the lungs'), values: { mode: 'kreis', ort: 31 } },
    { id: 'lungenart', label: L('Arterie mit sauerstoffarmem Blut', 'Artery with oxygen-poor blood'), values: { mode: 'kreis', ort: 22 } },
    { id: 'muskel', label: L('Im Muskel', 'In the muscle'), values: { mode: 'kreis', ort: 80 } },
    { id: 'pumpe', label: L('Vene mit Muskelpumpe', 'Vein with muscle pump'), values: { mode: 'gefaess', gf: 'vene' } },
    { id: 'kapillare', label: L('Austausch in der Kapillare', 'Exchange in the capillary'), values: { mode: 'gefaess', gf: 'kapillare' } },
    { id: 'joggen', label: L('Beim Joggen', 'While jogging'), values: { mode: 'sport', bel: 50 } },
    { id: 'sprint', label: L('Sehr hohe Belastung', 'Very heavy exercise'), values: { mode: 'sport', bel: 100 } },
    { id: 'auf', label: L('Taschenklappe öffnet', 'Semilunar valve opens'), values: { mode: 'druck', t: 0.06 } },
    { id: 'rueck', label: L('Aortendruck höher als Kammerdruck', 'Aortic above ventricular pressure'), values: { mode: 'druck', t: 0.39 } },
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
    /** Herzschläge seit Beginn; der Nachkommateil ist der Augenblick im Zyklus */
    let beats = 0;
    /** Ort des Blutkörperchens, 0…1 */
    let place = 0;
    /** Zeit seit dem letzten Nachführen der Regler */
    let sync = 0;
    // Üben
    let task: HeartTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    const x = () => beats % 1;
    function setBeat(v: number): void {
      ctx.clock.pause();
      beats = Math.floor(beats) + Math.max(0, Math.min(0.999, v));
      ctx.set({ t: Math.round(x() * CYCLE * 100) / 100 });
      updateReadouts();
    }
    function setPlace(v: number): void {
      ctx.clock.pause();
      place = Math.max(0, Math.min(0.999, v));
      ctx.set({ ort: Math.round(place * 100) });
      updateReadouts();
    }
    /** zur Mitte einer Phase springen */
    function gotoPhase(i: number): void {
      const s = phaseStarts();
      const next = PHASES[i + 1];
      setBeat((s[PHASES[i]!] + (next ? s[next] : 1)) / 2);
      ctx.announce(ctx.t(`p_${PHASES[i]!}`));
    }
    function gotoStation(i: number): void {
      const s = STATIONS[i]!;
      setPlace((s.from + s.to) / 2);
      ctx.announce(ctx.t(`st_${s.id}`));
    }

    function tap(id: string): void {
      const [what, a] = id.split('_');
      if (what === 'phase') gotoPhase(Number(a));
      else if (what === 'ort') gotoStation(Number(a));
      else if (what === 'gf') ctx.set({ gf: a as VesselId });
      ctx.requestRender();
    }

    function updateReadouts(): void {
      const m = mode();
      const h = heartAt(x());
      const d = m === 'druck';
      ctx.readout('phase', BEAT.includes(m) ? ctx.t(`s_${h.phase}`) : null);
      ctx.readout('pk', d ? tr('rdMmhg', { x: fmt.num(h.pV, 0) }) : null);
      ctx.readout('pa', d ? tr('rdMmhg', { x: fmt.num(h.pAo, 0) }) : null);
      ctx.readout('vol', d ? `${fmt.num(h.vol, 0)} mL` : null);
      ctx.readout('ort', m === 'kreis' ? `${ctx.t(`st_${(STATIONS.find((s) => place < s.to) ?? STATIONS[0]!).id}`)}, ${fmt.num(saturation(place), 0)} %` : null);
      ctx.readout('hmv', m === 'sport' ? `${fmt.num(load(p.bel).output, 2)} L/min` : null);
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
          if (fresh || changed.has('t')) beats = Math.floor(beats) + Math.min(0.999, p.t / CYCLE);
          if (fresh || changed.has('ort')) place = Math.min(0.999, p.ort / 100);
        }
        if (fresh || changed.has('mode')) {
          // Ein Link oder Beispiel mit fester Stelle bleibt dort stehen, sonst läuft das Bild
          const fixed = fresh && ((BEAT.includes(m) && p.t > 0) || (m === 'kreis' && p.ort > 0));
          if (m !== 'ueben' && !fixed && !still()) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input' && (changed.has('t') || changed.has('ort'))) ctx.clock.pause();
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
        if (id === 'step') gotoPhase((PHASES.indexOf(heartAt(x()).phase) + 1) % PHASES.length);
        else if (id === 'station') gotoStation((STATIONS.findIndex((s) => place < s.to) + 1) % STATIONS.length);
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
        if (m === 'ueben') {
          ctx.clock.pause();
          return;
        }
        beats += BEAT.includes(m) ? (h * (SPEED[p.tempo] ?? 0.15)) / CYCLE : m === 'sport' ? (h * load(p.bel).rate) / 60 : h * 0.8;
        if (m === 'kreis') place = (place + h / ROUND) % 1;
        // Regler und Werte gemächlich nachführen
        sync += h;
        if (sync > 0.2) {
          sync = 0;
          if (BEAT.includes(m)) ctx.set({ t: Math.round(x() * CYCLE * 100) / 100 });
          else if (m === 'kreis') ctx.set({ ort: Math.round(place * 100) });
        }
      },
      resetTime() {
        time = 0;
        beats = 0;
        place = 0;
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
            figure: f ? (r) => drawTaskFigure(v, r, f) : null,
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        if (m === 'kreis') drawTour(v, r, { x: place, beats, setX: setPlace });
        else if (m === 'gefaess') drawVessels(v, r, { kind: p.gf as VesselId, beats });
        else if (m === 'sport') drawSport(v, r, { b: p.bel, beats, setB: (b) => ctx.set({ bel: Math.round(b) }) });
        else {
          const s: BeatState = { x: x(), beats, setX: setBeat };
          if (m === 'herz') drawBeat(v, r, s);
          else drawPressure(v, r, s);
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
