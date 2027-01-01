import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { breathAt, CYCLE, load, spiroAt, spiroDuration, STATIONS, type ArtId } from './model';
import { drawAir } from './scene-luft';
import { drawBreathing, tapMuscle, type MoveState } from './scene-bewegung';
import { drawTaskFigure } from './scene-quiz';
import { drawSport } from './scene-sport';
import { drawExchange, type Depth } from './scene-tausch';
import { drawVolume } from './scene-volumen';
import { drawWay } from './scene-weg';
import { STRINGS } from './strings';
import { checkTask, makeTask, type BreathTask, type Level } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'weg' | 'bewegung' | 'tausch' | 'luft' | 'volumen' | 'sport' | 'ueben';
/** Höchste Zahl der Atemzüge im Kalkwasserversuch */
const PUFFS = 10;

/**
 * Atmung und Lunge: Weg der Luft, Atembewegung mit Glockenmodell, Gasaustausch,
 * Ein- und Ausatemluft, Lungenvolumen, Belastung und Aufgaben.
 */
export default defineSimulation({
  id: 'atmung',
  layout: { aspect: 1.55, aspectNarrow: 0.56 },
  images: { bike: 'fahrrad.webp', bellJar: 'glockenmodell.webp', spirometer: 'spirometer.webp', flaskClear: 'waschflasche-klar.webp', flaskCloudy: 'waschflasche-trueb.webp' },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'weg', label: L('Weg der Luft', 'Path of the air') },
        { value: 'bewegung', label: L('Atembewegung', 'Breathing movement') },
        { value: 'tausch', label: L('Gasaustausch', 'Gas exchange') },
        { value: 'luft', label: L('Luft rein, Luft raus', 'Air in, air out') },
        { value: 'volumen', label: L('Lungenvolumen', 'Lung volume') },
        { value: 'sport', label: L('Belastung', 'Exercise') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'weg',
    },
    { key: 'ort', type: 'number', label: L('Station', 'Station'), min: 0, max: 5, step: 1, default: 0, visibleIf: (v) => v.mode === 'weg' },
    {
      key: 'art',
      type: 'choice',
      label: L('Atemmuskeln', 'Breathing muscles'),
      options: [
        { value: 'bauch', label: L('Bauchatmung', 'Belly breathing') },
        { value: 'brust', label: L('Brustatmung', 'Chest breathing') },
        { value: 'beide', label: L('beide', 'both') },
        { value: 'keine', label: L('keine', 'none') },
      ],
      default: 'bauch',
      visibleIf: (v) => v.mode === 'bewegung',
    },
    { key: 't', type: 'number', label: L('Stelle im Ablauf', 'Position in the cycle'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'bewegung' || v.mode === 'volumen' },
    {
      key: 'tiefe',
      type: 'choice',
      label: L('Wie nah?', 'How close?'),
      options: [
        { value: 'traube', label: L('Traube', 'Cluster') },
        { value: 'blaeschen', label: L('Bläschen', 'Air sac') },
        { value: 'wand', label: L('Wand', 'Wall') },
      ],
      default: 'blaeschen',
      visibleIf: (v) => v.mode === 'tausch',
    },
    { key: 'n', type: 'number', label: L('Atemzüge im Versuch', 'Breaths in the experiment'), min: 0, max: PUFFS, step: 1, default: 0, visibleIf: (v) => v.mode === 'luft' },
    { key: 'bel', type: 'number', label: L('Belastung', 'Exercise level'), min: 0, max: 100, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'volumen' || v.mode === 'sport' },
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
    { id: 'station', label: L('Nächste Station', 'Next station'), primary: true, visibleIf: (v) => v.mode === 'weg' },
    { id: 'halb', label: L('Ein- oder ausatmen', 'Breathe in or out'), primary: true, visibleIf: (v) => v.mode === 'bewegung' },
    { id: 'puff', label: L('Ein Atemzug', 'One breath'), primary: true, visibleIf: (v) => v.mode === 'luft' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'weg'
      ? L('Tippe eine Nummer am Weg oder einen Namen an.', 'Tap a number on the path or a name.')
      : v.mode === 'bewegung'
        ? L('Tippe Zwerchfell oder Rippenmuskeln an, um sie abzuschalten.', 'Tap the diaphragm or rib muscles to switch them off.')
        : v.mode === 'tausch'
          ? L('Wähle, wie nah du herangehst.', 'Choose how close you look.')
          : v.mode === 'luft'
            ? L('Atemzug für Atemzug: Welche Flasche wird trüb?', 'Breath by breath: which bottle turns cloudy?')
            : v.mode === 'volumen'
              ? L('Zieh in der Kurve oder ändere die Belastung.', 'Drag on the curve or change the exercise level.')
              : v.mode === 'sport'
                ? L('Zieh den Regler von Ruhe zu hoher Belastung.', 'Drag the slider from rest to heavy exercise.')
                : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'ort', label: L('Station', 'Station'), spoiler: true },
    { key: 'phase', label: L('Phase', 'Phase'), spoiler: true },
    { key: 'druck', label: L('Druck in der Lunge zu außen', 'Lung pressure vs. outside'), spoiler: true },
    { key: 'vol', label: L('Volumen', 'Volume'), spoiler: true },
    { key: 'amv', label: L('Atemminutenvolumen', 'Breathing volume per minute'), spoiler: true },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'nase', label: L('Luft in der Nase', 'Air in the nose'), values: { mode: 'weg', ort: 0 } },
    { id: 'kehlkopf', label: L('Kehldeckel beim Schlucken', 'Epiglottis while swallowing'), values: { mode: 'weg', ort: 1 } },
    { id: 'flimmer', label: L('Flimmerhärchen in der Luftröhre', 'Cilia in the windpipe'), values: { mode: 'weg', ort: 2 } },
    { id: 'bauch', label: L('Bauchatmung, eingeatmet', 'Belly breathing, breathed in'), values: { mode: 'bewegung', art: 'bauch', t: 45 } },
    { id: 'brust', label: L('Brustatmung, eingeatmet', 'Chest breathing, breathed in'), values: { mode: 'bewegung', art: 'brust', t: 45 } },
    { id: 'sog', label: L('Der Druck ist am tiefsten', 'The pressure is at its lowest'), values: { mode: 'bewegung', art: 'beide', t: 22 } },
    { id: 'ohne', label: L('Ohne Atemmuskeln', 'Without breathing muscles'), values: { mode: 'bewegung', art: 'keine' } },
    { id: 'traube', label: L('Traube mit Kapillarnetz', 'Cluster with capillaries'), values: { mode: 'tausch', tiefe: 'traube' } },
    { id: 'wand', label: L('Die dünne Wand', 'The thin wall'), values: { mode: 'tausch', tiefe: 'wand' } },
    { id: 'kalk', label: L('Kalkwasser nach 8 Atemzügen', 'Limewater after 8 breaths'), values: { mode: 'luft', n: 8 } },
    { id: 'tief', label: L('Ganz tief eingeatmet', 'Breathed all the way in'), values: { mode: 'volumen', t: 53 } },
    { id: 'leer', label: L('Ganz tief ausgeatmet', 'Breathed all the way out'), values: { mode: 'volumen', t: 64 } },
    { id: 'ruhe', label: L('Atmen in Ruhe', 'Breathing at rest'), values: { mode: 'sport', bel: 0 } },
    { id: 'sprint', label: L('Sehr hohe Belastung', 'Very heavy exercise'), values: { mode: 'sport', bel: 100 } },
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
    /** Atemzüge seit Beginn; der Nachkommateil ist die Stelle im Atemzug */
    let breaths = 0;
    /** Stelle auf der Spirometerkurve, 0…1 */
    let pos = 0;
    /** Zeit seit dem letzten Atemzug im Versuch */
    let puff = 0;
    /** Zeit seit dem letzten Nachführen der Regler */
    let sync = 0;
    // Üben
    let task: BreathTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    const x = () => breaths % 1;
    function setBreath(v: number): void {
      ctx.clock.pause();
      breaths = Math.floor(breaths) + Math.max(0, Math.min(0.999, v));
      ctx.set({ t: Math.round(x() * 100) });
      updateReadouts();
    }
    function setPos(v: number): void {
      ctx.clock.pause();
      pos = Math.max(0, Math.min(1, v));
      ctx.set({ t: Math.round(pos * 100) });
      updateReadouts();
    }
    const movement = (): MoveState => ({ art: p.art as ArtId, x: x(), setArt: (a) => ctx.set({ art: a }), setX: setBreath });
    function gotoStation(i: number): void {
      ctx.set({ ort: i });
      ctx.announce(ctx.t(`st_${STATIONS[i]!}`));
      updateReadouts();
    }

    function tap(id: string): void {
      const [what, a] = id.split('_');
      if (what === 'ort') gotoStation(Number(a));
      else if (what === 'm') {
        tapMuscle(movement(), a as 'diaphragm' | 'ribs');
        updateReadouts();
      } else if (what === 'tiefe') ctx.set({ tiefe: a as Depth });
      ctx.requestRender();
    }

    function updateReadouts(): void {
      const m = mode();
      const b = breathAt(x(), p.art as ArtId);
      const move = m === 'bewegung';
      ctx.readout('ort', m === 'weg' ? ctx.t(`st_${STATIONS[p.ort]!}`) : null);
      ctx.readout('phase', move ? ctx.t(`ph_${b.phase}`) : m === 'volumen' ? ctx.t(`vPart_${spiroAt(pos * spiroDuration(p.bel), p.bel).part}`) : null);
      ctx.readout('druck', move ? tr('rdValue', { x: fmt.num(Math.abs(b.pressure) < 0.05 ? 0 : b.pressure, 1) }) : null);
      ctx.readout('vol', move ? `${fmt.num(b.vol, 2)} L` : m === 'volumen' ? `${fmt.num(spiroAt(pos * spiroDuration(p.bel), p.bel).v, 1)} L` : null);
      ctx.readout('amv', m === 'sport' ? `${fmt.num(load(p.bel).minute, 1)} L/min` : null);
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
        if (source !== 'sim' && (fresh || changed.has('t') || changed.has('mode'))) {
          if (m === 'volumen') pos = p.t / 100;
          else breaths = Math.floor(breaths) + Math.min(0.999, p.t / 100);
        }
        if (fresh || changed.has('mode')) {
          puff = 0;
          // Ein Link oder Beispiel mit fester Stelle bleibt dort stehen, sonst läuft das Bild
          const fixed = fresh && (((m === 'bewegung' || m === 'volumen') && p.t > 0) || (m === 'luft' && p.n > 0));
          if (m !== 'ueben' && !fixed && !still()) ctx.clock.play();
          else ctx.clock.pause();
        } else if (source === 'input' && (changed.has('t') || changed.has('n'))) ctx.clock.pause();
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
        if (id === 'station') gotoStation((p.ort + 1) % STATIONS.length);
        else if (id === 'halb') setBreath(Math.abs(x() - 0.45) < 0.02 ? 0 : 0.45);
        else if (id === 'puff') {
          ctx.clock.pause();
          ctx.set({ n: p.n >= PUFFS ? 0 : p.n + 1 });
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
        if (m === 'sport') breaths += (h * load(p.bel).rate) / 60;
        else breaths += h / CYCLE;
        if (m === 'volumen') pos = (pos + h / spiroDuration(p.bel)) % 1;
        if (m === 'luft') {
          puff += h;
          if (puff >= CYCLE) {
            puff = 0;
            if (p.n < PUFFS) ctx.set({ n: p.n + 1 });
          }
        }
        // Regler und Werte gemächlich nachführen
        sync += h;
        if (sync > 0.2) {
          sync = 0;
          if (m === 'bewegung') ctx.set({ t: Math.round(x() * 100) });
          else if (m === 'volumen') ctx.set({ t: Math.round(pos * 100) });
          updateReadouts();
        }
      },
      resetTime() {
        time = 0;
        breaths = 0;
        pos = 0;
        puff = 0;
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
        if (m === 'weg') drawWay(v, r, { station: p.ort, setStation: gotoStation });
        else if (m === 'bewegung') drawBreathing(v, r, movement());
        else if (m === 'tausch') drawExchange(v, r, { depth: p.tiefe as Depth, setDepth: (d) => ctx.set({ tiefe: d }) });
        else if (m === 'luft') drawAir(v, r, { n: p.n });
        else if (m === 'volumen') drawVolume(v, r, { b: p.bel, x: pos, setB: (b) => ctx.set({ bel: Math.round(b) }), setX: setPos });
        else drawSport(v, r, { b: p.bel, breaths, setB: (b) => ctx.set({ bel: Math.round(b) }) });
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
